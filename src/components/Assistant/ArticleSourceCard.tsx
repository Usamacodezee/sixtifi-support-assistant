"use client";

import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import type { KnowledgeArticle } from "@/types/article";

export type ArticleSourceCardProps = {
  article: KnowledgeArticle;
  onReadArticle: (articleId: string) => void;
};

export const ArticleSourceCard = ({
  article,
  onReadArticle,
}: ArticleSourceCardProps) => {
  const theme = useTheme();
  const { assistantAccent, assistantSurface, borderSubtle } = theme.palette.app;

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.25,
        borderRadius: 1.5,
        borderColor: borderSubtle,
        transition: "border-color 0.15s ease, background-color 0.15s ease",
        "&:hover": {
          borderColor: assistantAccent,
        },
      }}
    >
      <Stack spacing={0.75}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
          <Box
            sx={{
              p: 0.6,
              borderRadius: 1,
              bgcolor: assistantSurface,
              color: assistantAccent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              mt: 0.25,
            }}
          >
            <ArticleOutlinedIcon fontSize="small" />
          </Box>

          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
                mb: 0.25,
              }}
            >
              <Typography variant="subtitle2" fontSize={13} noWrap>
                {article.title}
              </Typography>

              <Chip
                label={article.category}
                size="small"
                variant="outlined"
                sx={{ height: 20, fontSize: 10.5, flexShrink: 0 }}
              />
            </Box>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                lineHeight: 1.4,
              }}
            >
              {article.description}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <Button
            size="small"
            endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
            onClick={() => onReadArticle(article.id)}
            sx={{
              fontSize: 12,
              py: 0.25,
              px: 1,
              color: assistantAccent,
            }}
          >
            Read article
          </Button>
        </Box>
      </Stack>
    </Paper>
  );
};
