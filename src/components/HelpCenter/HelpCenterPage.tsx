"use client";

import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import FlightTakeoffOutlinedIcon from "@mui/icons-material/FlightTakeoffOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import SearchIcon from "@mui/icons-material/Search";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Grid from "@mui/material/Grid2";
import InputAdornment from "@mui/material/InputAdornment";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { type ReactNode, useMemo, useState } from "react";
import { KNOWLEDGE_ARTICLES } from "@/data/articles";
import { getArticleById, searchArticlesWithMeta } from "@/services/articleSearch";
import type {
  ArticleCategory,
  ArticleSearchScope,
  HrmsModuleId,
  KnowledgeArticle,
} from "@/types/article";
import { ArticleReader } from "./ArticleReader";
import { CategoryCard } from "./CategoryCard";

const CATEGORY_META: Array<{
  category: ArticleCategory;
  description: string;
  icon: ReactNode;
}> = [
  {
    category: "Attendance",
    description: "Daily punches, shift rules, missing punches, and regularization.",
    icon: <EventAvailableOutlinedIcon fontSize="small" />,
  },
  {
    category: "Leave Management",
    description: "Applying for time off, leave balances, approvals, and cancellations.",
    icon: <FlightTakeoffOutlinedIcon fontSize="small" />,
  },
  {
    category: "Payroll",
    description: "Monthly payslips, salary structure, TDS, PF, and LOP calculations.",
    icon: <AccountBalanceWalletOutlinedIcon fontSize="small" />,
  },
  {
    category: "Employee Profile",
    description: "Personal contact updates, emergency info, and bank account changes.",
    icon: <BadgeOutlinedIcon fontSize="small" />,
  },
  {
    category: "Expenses",
    description: "Travel & meal claims, receipt uploads, and reimbursement payouts.",
    icon: <ReceiptLongOutlinedIcon fontSize="small" />,
  },
];

export type HelpCenterPageProps = {
  onOpenAssistantWithQuery: (query: string) => void;
};

export const HelpCenterPage = ({
  onOpenAssistantWithQuery,
}: HelpCenterPageProps) => {
  const theme = useTheme();
  const { borderSubtle, surfaceSubtle } = theme.palette.app;
  const [searchQuery, setSearchQuery] = useState("");
  const [searchScope, setSearchScope] = useState<ArticleSearchScope>("global");
  const [selectedCategory, setSelectedCategory] = useState<ArticleCategory | null>(null);
  const [readingArticle, setReadingArticle] = useState<KnowledgeArticle | null>(null);

  const categoryToModule: Record<ArticleCategory, HrmsModuleId> = {
    Attendance: "attendance",
    "Leave Management": "leave",
    Payroll: "payroll",
    "Employee Profile": "profile",
    Expenses: "expenses",
  };

  const activeModule: HrmsModuleId = selectedCategory
    ? categoryToModule[selectedCategory]
    : "help-center";

  const searchResponse = useMemo(() => {
    if (!searchQuery.trim()) {
      return null;
    }
    return searchArticlesWithMeta({
      query: searchQuery,
      currentModule: activeModule,
      scope: searchScope,
      limit: 6,
      minScore: 10,
    });
  }, [activeModule, searchQuery, searchScope]);

  const searchResults = searchResponse?.data ?? [];
  const searchMeta = searchResponse?.meta ?? null;

  const featuredArticles = useMemo(
    () => KNOWLEDGE_ARTICLES.filter((article) => article.featured),
    []
  );

  const recentArticles = useMemo(
    () => KNOWLEDGE_ARTICLES.filter((article) => article.recent),
    []
  );

  const categoryArticles = useMemo(() => {
    if (!selectedCategory) {
      return [];
    }
    return KNOWLEDGE_ARTICLES.filter(
      (article) => article.category === selectedCategory
    );
  }, [selectedCategory]);

  const openById = (articleId: string) => {
    const found = getArticleById(articleId);
    if (found) {
      setReadingArticle(found);
    }
  };

  return (
    <Box sx={{ py: 4, px: { xs: 2, md: 4 }, maxWidth: 1180, mx: "auto" }}>
      <Stack spacing={4}>
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 2.5, md: 4 },
            borderRadius: 2.5,
            borderColor: borderSubtle,
            bgcolor: theme.palette.background.paper,
          }}
        >
          <Stack spacing={2} maxWidth={720}>
            <Chip
              label="Sixtifi Knowledge Base"
              size="small"
              color="primary"
              variant="outlined"
              sx={{ alignSelf: "flex-start" }}
            />

            <Typography variant="h4" fontSize={{ xs: 24, md: 30 }}>
              How can we help you today?
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Search Sixtifi HRMS guides, browse policies by module, or ask Sixtifi
              Assistant in the bottom-right corner for guided troubleshooting.
            </Typography>

            <TextField
              fullWidth
              placeholder="Search articles (e.g., apply leave, missing punch, payslip, bank details)..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />

            {searchQuery.trim() && (
              <Paper
                variant="outlined"
                sx={{ p: 1.5, borderRadius: 1.5, bgcolor: surfaceSubtle }}
              >
                {searchResults.length > 0 ? (
                  <Stack spacing={1}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      flexWrap="wrap"
                      gap={1}
                    >
                      <Typography variant="caption" fontWeight={600} color="text.secondary">
                        {searchMeta?.fallbackToGlobal && selectedCategory
                          ? `No results in ${selectedCategory} — showing results from all modules (${searchResults.length})`
                          : `Matching articles (${searchResults.length})`}
                      </Typography>

                      {selectedCategory && (
                        <Stack direction="row" spacing={0.5}>
                          <Chip
                            size="small"
                            label="All Modules"
                            color={searchScope === "global" ? "primary" : "default"}
                            variant={searchScope === "global" ? "filled" : "outlined"}
                            onClick={() => setSearchScope("global")}
                          />
                          <Chip
                            size="small"
                            label={`${selectedCategory} Only`}
                            color={searchScope === "module" ? "primary" : "default"}
                            variant={searchScope === "module" ? "filled" : "outlined"}
                            onClick={() => setSearchScope("module")}
                          />
                        </Stack>
                      )}
                    </Stack>

                    {searchResults.map(({ article, isCurrentModule }) => (
                      <Button
                        key={article.id}
                        variant="text"
                        onClick={() => setReadingArticle(article)}
                        sx={{ justifyContent: "space-between", textAlign: "left", gap: 1 }}
                      >
                        <span>{article.title}</span>
                        <Chip
                          label={
                            selectedCategory && !isCurrentModule
                              ? `Also in ${article.category}`
                              : article.category
                          }
                          size="small"
                          color={selectedCategory && !isCurrentModule ? "warning" : "default"}
                          variant="outlined"
                        />
                      </Button>
                    ))}
                  </Stack>
                ) : (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                      flexWrap: "wrap",
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      No exact articles matched &ldquo;{searchQuery}&rdquo;.
                    </Typography>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => onOpenAssistantWithQuery(searchQuery)}
                    >
                      Ask Sixtifi Assistant
                    </Button>
                  </Box>
                )}
              </Paper>
            )}
          </Stack>
        </Paper>

        <Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
            }}
          >
            <Typography variant="h6">Knowledge Base Categories</Typography>
            {selectedCategory && (
              <Button size="small" onClick={() => setSelectedCategory(null)}>
                Show all categories
              </Button>
            )}
          </Box>

          <Grid container spacing={2}>
            {CATEGORY_META.map((item) => {
              const count = KNOWLEDGE_ARTICLES.filter(
                (article) => article.category === item.category
              ).length;

              return (
                <Grid key={item.category} size={{ xs: 12, sm: 6, md: 4 }}>
                  <CategoryCard
                    category={item.category}
                    description={item.description}
                    articleCount={count}
                    icon={item.icon}
                    selected={selectedCategory === item.category}
                    onSelect={(cat) =>
                      setSelectedCategory((prev) => (prev === cat ? null : cat))
                    }
                  />
                </Grid>
              );
            })}
          </Grid>
        </Box>

        {selectedCategory && (
          <Box>
            <Typography variant="h6" gutterBottom>
              {selectedCategory} Articles
            </Typography>
            <Grid container spacing={2}>
              {categoryArticles.map((article) => (
                <Grid key={article.id} size={{ xs: 12, md: 6 }}>
                  <Paper
                    variant="outlined"
                    onClick={() => setReadingArticle(article)}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      cursor: "pointer",
                      borderColor: borderSubtle,
                      "&:hover": { borderColor: theme.palette.primary.main },
                    }}
                  >
                    <Stack spacing={0.75}>
                      <Typography variant="subtitle1" fontSize={15}>
                        {article.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" fontSize={13}>
                        {article.description}
                      </Typography>
                    </Stack>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Typography variant="h6" gutterBottom>
              Featured Articles
            </Typography>
            <Stack spacing={1.5}>
              {featuredArticles.map((article) => (
                <Paper
                  key={article.id}
                  variant="outlined"
                  onClick={() => setReadingArticle(article)}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    cursor: "pointer",
                    borderColor: borderSubtle,
                    "&:hover": { borderColor: theme.palette.primary.main },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                    <ArticleOutlinedIcon color="primary" sx={{ mt: 0.25 }} />
                    <Box sx={{ flex: 1 }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 1,
                        }}
                      >
                        <Typography variant="subtitle2">{article.title}</Typography>
                        <Chip label={article.category} size="small" variant="outlined" />
                      </Box>
                      <Typography variant="body2" color="text.secondary" fontSize={13} sx={{ mt: 0.5 }}>
                        {article.description}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <Typography variant="h6" gutterBottom>
              Recently Updated
            </Typography>
            <Stack spacing={1.5}>
              {recentArticles.map((article) => (
                <Paper
                  key={article.id}
                  variant="outlined"
                  onClick={() => setReadingArticle(article)}
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    cursor: "pointer",
                    borderColor: borderSubtle,
                    "&:hover": { borderColor: theme.palette.primary.main },
                  }}
                >
                  <Typography variant="subtitle2" fontSize={14}>
                    {article.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.35 }}>
                    {article.category} · Updated {article.updatedAt}
                  </Typography>
                </Paper>
              ))}
            </Stack>
          </Grid>
        </Grid>
      </Stack>

      <Dialog
        open={Boolean(readingArticle)}
        onClose={() => setReadingArticle(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogContent sx={{ p: 0, display: "flex", flexDirection: "column", minHeight: 460 }}>
          {readingArticle && (
            <ArticleReader
              article={readingArticle}
              backLabel="Back to Help Center"
              onBack={() => setReadingArticle(null)}
              onSelectArticle={openById}
            />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};
