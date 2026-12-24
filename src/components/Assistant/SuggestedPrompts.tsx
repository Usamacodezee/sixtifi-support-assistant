"use client";

import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";

export type SuggestedPromptsProps = {
  title?: string;
  prompts: string[];
  onSelectPrompt: (prompt: string) => void;
};

export const SuggestedPrompts = ({
  title = "Suggested questions",
  prompts,
  onSelectPrompt,
}: SuggestedPromptsProps) => {
  const theme = useTheme();
  const { assistantAccent, assistantBorder, assistantSurface } = theme.palette.app;

  if (!prompts.length) {
    return null;
  }

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.75 }}>
        <AutoAwesomeOutlinedIcon sx={{ fontSize: 13, color: assistantAccent }} />
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          {title}
        </Typography>
      </Box>

      <Stack direction="row" flexWrap="wrap" gap={0.75}>
        {prompts.map((prompt) => (
          <Chip
            key={prompt}
            label={prompt}
            size="small"
            clickable
            onClick={() => onSelectPrompt(prompt)}
            sx={{
              height: "auto",
              py: 0.5,
              px: 0.25,
              fontSize: 12,
              bgcolor: assistantSurface,
              border: `1px solid ${assistantBorder}`,
              "& .MuiChip-label": {
                whiteSpace: "normal",
                lineHeight: 1.3,
              },
              "&:hover": {
                borderColor: assistantAccent,
              },
            }}
          />
        ))}
      </Stack>
    </Box>
  );
};
