"use client";

import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import type { ReactNode } from "react";
import type { ArticleCategory } from "@/types/article";

export type CategoryCardProps = {
  category: ArticleCategory;
  description: string;
  articleCount: number;
  icon: ReactNode;
  selected?: boolean;
  onSelect: (category: ArticleCategory) => void;
};

export const CategoryCard = ({
  category,
  description,
  articleCount,
  icon,
  selected = false,
  onSelect,
}: CategoryCardProps) => {
  const theme = useTheme();
  const { borderSubtle, surfaceSubtle } = theme.palette.app;

  return (
    <Paper
      variant="outlined"
      role="button"
      tabIndex={0}
      onClick={() => onSelect(category)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(category);
        }
      }}
      sx={{
        p: 2,
        borderRadius: 2,
        cursor: "pointer",
        borderColor: selected ? theme.palette.primary.main : borderSubtle,
        bgcolor: selected ? surfaceSubtle : theme.palette.background.paper,
        transition: "border-color 0.15s ease, box-shadow 0.15s ease",
        "&:hover": {
          borderColor: theme.palette.primary.main,
          boxShadow: theme.shadows[2],
        },
      }}
    >
      <Stack spacing={1.25}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 1.5,
              bgcolor: surfaceSubtle,
              color: theme.palette.primary.main,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {icon}
          </Box>

          <Chip label={`${articleCount} articles`} size="small" variant="outlined" />
        </Box>

        <Box>
          <Typography variant="subtitle1" fontSize={15}>
            {category}
          </Typography>
          <Typography variant="body2" color="text.secondary" fontSize={13} sx={{ mt: 0.35 }}>
            {description}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: theme.palette.primary.main }}>
          <Typography variant="caption" fontWeight={600}>
            Browse articles
          </Typography>
          <ArrowForwardIcon sx={{ fontSize: 14 }} />
        </Box>
      </Stack>
    </Paper>
  );
};
