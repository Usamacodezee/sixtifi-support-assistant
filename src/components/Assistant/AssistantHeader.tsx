"use client";

import CloseIcon from "@mui/icons-material/Close";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SmartToyOutlinedIcon from "@mui/icons-material/SmartToyOutlined";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import type { AgentProfile, ChatMode } from "@/types/assistant";

export type AssistantHeaderProps = {
  contextLabel: string;
  chatMode: ChatMode;
  assignedAgent: AgentProfile | null;
  onStartAgentChat: () => void;
  onSwitchToAssistant: () => void;
  onReset: () => void;
  onClose: () => void;
};

export const AssistantHeader = ({
  contextLabel,
  chatMode,
  assignedAgent,
  onStartAgentChat,
  onSwitchToAssistant,
  onReset,
  onClose,
}: AssistantHeaderProps) => {
  const theme = useTheme();
  const { assistantAccent, assistantAccentDark, statusSuccess } = theme.palette.app;
  const isAgentMode = chatMode === "agent" && Boolean(assignedAgent);

  return (
    <Box
      sx={{
        px: 2,
        py: 1.5,
        bgcolor: isAgentMode ? theme.palette.primary.dark : assistantAccentDark,
        color: "#FFFFFF",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 1.5,
            bgcolor: isAgentMode ? theme.palette.primary.main : assistantAccent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            border: "1px solid rgba(255,255,255,0.22)",
          }}
        >
          {isAgentMode ? (
            <PersonOutlineIcon fontSize="small" />
          ) : (
            <SupportAgentIcon fontSize="small" />
          )}
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <Typography variant="subtitle2" fontSize={14} noWrap>
              {isAgentMode ? assignedAgent?.name : "Sixtifi Assistant"}
            </Typography>
            <Box
              sx={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                bgcolor: statusSuccess,
                boxShadow: "0 0 0 2px rgba(255,255,255,0.25)",
              }}
            />
          </Stack>

          <Stack direction="row" alignItems="center" spacing={0.75}>
            <Typography variant="caption" sx={{ opacity: 0.88, fontSize: 11 }} noWrap>
              {isAgentMode ? assignedAgent?.role : "Online"}
            </Typography>
            {!isAgentMode && (
              <Chip
                label={contextLabel}
                size="small"
                sx={{
                  height: 18,
                  fontSize: 10,
                  bgcolor: "rgba(255,255,255,0.16)",
                  color: "#FFFFFF",
                }}
              />
            )}
          </Stack>
        </Box>
      </Box>

      <Stack direction="row" spacing={0.5} alignItems="center">
        {isAgentMode ? (
          <Tooltip title="Switch back to Sixtifi Assistant">
            <Button
              size="small"
              startIcon={<SmartToyOutlinedIcon sx={{ fontSize: 14 }} />}
              onClick={onSwitchToAssistant}
              sx={{
                color: "#FFFFFF",
                bgcolor: "rgba(255,255,255,0.14)",
                fontSize: 11,
                px: 1,
                py: 0.3,
                "&:hover": { bgcolor: "rgba(255,255,255,0.24)" },
              }}
            >
              Bot
            </Button>
          </Tooltip>
        ) : (
          <Tooltip title="Chat directly with a live support agent (no ticket required)">
            <Button
              size="small"
              startIcon={<PersonOutlineIcon sx={{ fontSize: 14 }} />}
              onClick={onStartAgentChat}
              sx={{
                color: "#FFFFFF",
                bgcolor: "rgba(255,255,255,0.14)",
                fontSize: 11,
                px: 1,
                py: 0.3,
                "&:hover": { bgcolor: "rgba(255,255,255,0.24)" },
              }}
            >
              Agent
            </Button>
          </Tooltip>
        )}

        <Tooltip title="Reset conversation">
          <IconButton
            size="small"
            aria-label="Reset conversation"
            onClick={onReset}
            sx={{ color: "#FFFFFF" }}
          >
            <RestartAltIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        <Tooltip title="Close assistant">
          <IconButton
            size="small"
            aria-label="Close assistant"
            onClick={onClose}
            sx={{ color: "#FFFFFF" }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
};
