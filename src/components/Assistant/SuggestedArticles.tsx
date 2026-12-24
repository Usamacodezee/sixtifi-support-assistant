"use client";

import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import type { KnowledgeArticle } from "@/types/article";

export type SuggestedArticlesProps = {
  title?: string;
  articles: KnowledgeArticle[];
  onSelectArticle: (articleId: string) => void;
};

export const SuggestedArticles = ({
  title = "Suggested articles",
  articles,
  onSelectArticle,
}: SuggestedArticlesProps) => {
  const theme = useTheme();
  const { assistantAccent, assistantBorder, assistantSurface } =
    theme.palette.app;

  if (!articles.length) {
    return null;
  }

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.75 }}>
        <AutoAwesomeOutlinedIcon
          sx={{ fontSize: 13, color: assistantAccent }}
        />
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          {title}
        </Typography>
      </Box>

      <Stack spacing={0.75}>
        {articles.map((article) => (
          <Paper
            key={article.id}
            variant="outlined"
            role="button"
            tabIndex={0}
            onClick={() => onSelectArticle(article.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelectArticle(article.id);
              }
            }}
            sx={{
              px: 1.25,
              py: 0.9,
              borderRadius: 1.5,
              cursor: "pointer",
              bgcolor: assistantSurface,
              borderColor: assistantBorder,
              transition: "border-color 0.15s ease",
              "&:hover": {
                borderColor: assistantAccent,
              },
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <ArticleOutlinedIcon
                sx={{ fontSize: 16, color: assistantAccent, flexShrink: 0 }}
              />
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  variant="body2"
                  fontSize={12.5}
                  fontWeight={600}
                  noWrap
                >
                  {article.title}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontSize={11}
                  noWrap
                  sx={{ display: "block" }}
                >
                  {article.subcategory} · {article.readTimeMinutes} min read
                </Typography>
              </Box>
            </Stack>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
};
