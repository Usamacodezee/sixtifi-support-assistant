"use client";

import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { getArticleById } from "@/services/articleSearch";
import type { KnowledgeArticle } from "@/types/article";

export type ArticleReaderProps = {
  article: KnowledgeArticle;
  backLabel?: string;
  onBack: () => void;
  onSelectArticle: (articleId: string) => void;
};

export const ArticleReader = ({
  article,
  backLabel = "Back to conversation",
  onBack,
  onSelectArticle,
}: ArticleReaderProps) => {
  const theme = useTheme();
  const { borderSubtle, surfaceSubtle } = theme.palette.app;

  const relatedArticles = article.relatedArticleIds
    .map((id) => getArticleById(id))
    .filter((item): item is KnowledgeArticle => Boolean(item));

  return (
    <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
      <Stack spacing={2}>
        <Box>
          <Button
            size="small"
            startIcon={<ArrowBackIcon />}
            onClick={onBack}
            sx={{ mb: 1, px: 0.75 }}
          >
            {backLabel}
          </Button>

          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
            <Chip label={article.category} size="small" color="primary" variant="outlined" />
            <Chip label={article.subcategory} size="small" variant="outlined" />
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.4, ml: "auto" }}>
              <AccessTimeIcon sx={{ fontSize: 14, color: "text.secondary" }} />
              <Typography variant="caption" color="text.secondary">
                {article.readTimeMinutes} min read
              </Typography>
            </Box>
          </Stack>

          <Typography variant="h6" fontSize={18} gutterBottom>
            {article.title}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {article.description}
          </Typography>
        </Box>

        <Divider />

        {article.contentBlocks.map((block) => (
          <Box key={block.heading}>
            <Typography variant="subtitle2" gutterBottom>
              {block.heading}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
              {block.body}
            </Typography>
          </Box>
        ))}

        {article.steps.length > 0 && (
          <Paper
            variant="outlined"
            sx={{ p: 1.75, borderRadius: 1.5, bgcolor: surfaceSubtle, borderColor: borderSubtle }}
          >
            <Typography variant="subtitle2" gutterBottom>
              Step-by-step instructions
            </Typography>
            <Stack spacing={0.85}>
              {article.steps.map((step, index) => (
                <Typography key={`${index}-${step.slice(0, 14)}`} variant="body2" fontSize={13}>
                  {index + 1}. {step}
                </Typography>
              ))}
            </Stack>
          </Paper>
        )}

        {article.importantNotes.length > 0 && (
          <Paper
            variant="outlined"
            sx={{ p: 1.5, borderRadius: 1.5, borderColor: borderSubtle }}
          >
            <Stack direction="row" spacing={1} alignItems="flex-start">
              <InfoOutlinedIcon color="primary" fontSize="small" sx={{ mt: 0.2 }} />
              <Stack spacing={0.5}>
                <Typography variant="subtitle2" fontSize={13}>
                  Important Notes
                </Typography>
                {article.importantNotes.map((note, index) => (
                  <Typography
                    key={`${index}-${note.slice(0, 12)}`}
                    variant="caption"
                    color="text.secondary"
                    sx={{ lineHeight: 1.5 }}
                  >
                    • {note}
                  </Typography>
                ))}
              </Stack>
            </Stack>
          </Paper>
        )}

        {relatedArticles.length > 0 && (
          <Box>
            <Typography variant="subtitle2" fontSize={13} gutterBottom>
              Related Articles
            </Typography>
            <Stack spacing={0.75}>
              {relatedArticles.map((related) => (
                <Button
                  key={related.id}
                  variant="outlined"
                  size="small"
                  onClick={() => onSelectArticle(related.id)}
                  sx={{ justifyContent: "flex-start", textAlign: "left" }}
                >
                  {related.title}
                </Button>
              ))}
            </Stack>
          </Box>
        )}
      </Stack>
    </Box>
  );
};
