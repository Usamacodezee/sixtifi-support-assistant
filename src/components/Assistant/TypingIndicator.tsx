"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { keyframes, useTheme } from "@mui/material/styles";

const bounce = keyframes`
  0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
  40% { transform: translateY(-4px); opacity: 1; }
`;

export const TypingIndicator = () => {
  const theme = useTheme();
  const { assistantAccent, assistantBorder, assistantSurface } = theme.palette.app;

  return (
    <Box
      aria-label="Sixtifi Assistant is typing"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1,
        px: 1.5,
        py: 1,
        borderRadius: 2,
        bgcolor: assistantSurface,
        border: `1px solid ${assistantBorder}`,
      }}
    >
      <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
        {[0, 1, 2].map((index) => (
          <Box
            key={index}
            sx={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              bgcolor: assistantAccent,
              animation: `${bounce} 1.2s infinite ease-in-out`,
              animationDelay: `${index * 0.16}s`,
            }}
          />
        ))}
      </Box>

      <Typography variant="caption" color="text.secondary">
        Checking Knowledge Base...
      </Typography>
    </Box>
  );
};
