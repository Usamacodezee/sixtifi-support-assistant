"use client";

import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import type { EscalationSummary } from "@/types/assistant";

export type EscalationCardProps = {
  summary: EscalationSummary;
  onChatWithAgent: () => void;
  onRaiseRequest: () => void;
  onContinueChat: () => void;
};

export const EscalationCard = ({
  summary,
  onChatWithAgent,
  onRaiseRequest,
  onContinueChat,
}: EscalationCardProps) => {
  const theme = useTheme();
  const { assistantAccent, borderSubtle, surfaceSubtle } = theme.palette.app;

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        borderRadius: 1.5,
        borderColor: borderSubtle,
        bgcolor: surfaceSubtle,
      }}
    >
      <Stack spacing={1.25}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <AssignmentOutlinedIcon sx={{ fontSize: 17, color: assistantAccent }} />
            <Typography variant="subtitle2" fontSize={13}>
              Prepared Support Summary
            </Typography>
          </Box>

          <Chip
            label={summary.suggestedCategory}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ height: 22, fontSize: 11 }}
          />
        </Box>

        <Box>
          <Typography variant="caption" color="text.secondary" display="block">
            Subject
          </Typography>
          <Typography variant="body2" fontWeight={600} fontSize={12.5}>
            {summary.suggestedSubject}
          </Typography>
        </Box>

        <Box>
          <Typography variant="caption" color="text.secondary" display="block">
            Summary
          </Typography>
          <Typography variant="caption" color="text.primary" sx={{ lineHeight: 1.45 }}>
            {summary.botSummary}
          </Typography>
        </Box>

        {summary.troubleshootingSteps.length > 0 && (
          <Box>
            <Typography variant="caption" color="text.secondary" display="block">
              Attempted Steps
            </Typography>
            <Stack spacing={0.25} sx={{ mt: 0.25 }}>
              {summary.troubleshootingSteps.slice(0, 3).map((step, index) => (
                <Typography
                  key={`${index}-${step.slice(0, 12)}`}
                  variant="caption"
                  color="text.secondary"
                >
                  • {step}
                </Typography>
              ))}
            </Stack>
          </Box>
        )}

        <Stack spacing={0.75} sx={{ pt: 0.5 }}>
          <Button
            variant="contained"
            color="primary"
            size="small"
            onClick={onChatWithAgent}
            sx={{ fontSize: 12 }}
          >
            Chat with Live Agent (No Ticket)
          </Button>

          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              size="small"
              onClick={onRaiseRequest}
              sx={{ flex: 1, fontSize: 12 }}
            >
              Raise Request
            </Button>

            <Button
              variant="text"
              size="small"
              onClick={onContinueChat}
              sx={{ fontSize: 12 }}
            >
              Continue Chat
            </Button>
          </Stack>
        </Stack>
      </Stack>
    </Paper>
  );
};
