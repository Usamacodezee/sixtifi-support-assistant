"use client";

import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import { useTheme } from "@mui/material/styles";

export type AssistantLauncherProps = {
  isOpen: boolean;
  onOpen: () => void;
};

export const AssistantLauncher = ({ isOpen, onOpen }: AssistantLauncherProps) => {
  const theme = useTheme();
  const { assistantAccent, assistantAccentDark } = theme.palette.app;

  if (isOpen) {
    return null;
  }

  return (
    <Tooltip title="Open Sixtifi Assistant" placement="left">
      <Button
        variant="contained"
        aria-label="Open Sixtifi Support Assistant"
        startIcon={<SupportAgentIcon />}
        onClick={onOpen}
        sx={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 1250,
          px: 2.25,
          py: 1.25,
          borderRadius: 2.5,
          bgcolor: assistantAccent,
          color: "#FFFFFF",
          boxShadow: theme.shadows[6],
          "&:hover": {
            bgcolor: assistantAccentDark,
          },
        }}
      >
        Sixtifi Assistant
      </Button>
    </Tooltip>
  );
};
