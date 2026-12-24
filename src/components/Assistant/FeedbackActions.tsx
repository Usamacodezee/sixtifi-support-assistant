"use client";

import BuildOutlinedIcon from "@mui/icons-material/BuildOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import ThumbDownAltOutlinedIcon from "@mui/icons-material/ThumbDownAltOutlined";
import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import type { FeedbackStatus } from "@/types/assistant";

export type FeedbackActionsProps = {
  feedbackGiven: FeedbackStatus;
  onFeedback: (feedback: "helpful" | "not_helpful") => void;
  onStartTroubleshooting?: () => void;
  onTalkToSupport?: () => void;
};

export const FeedbackActions = ({
  feedbackGiven,
  onFeedback,
  onStartTroubleshooting,
  onTalkToSupport,
}: FeedbackActionsProps) => {
  const theme = useTheme();
  const { statusSuccess, statusError, borderSubtle } = theme.palette.app;

  if (feedbackGiven === "none") {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          pt: 1,
          mt: 0.5,
          borderTop: `1px solid ${borderSubtle}`,
        }}
      >
        <Typography variant="caption" color="text.secondary">
          Was this helpful?
        </Typography>

        <Stack direction="row" spacing={0.75}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<ThumbUpAltOutlinedIcon sx={{ fontSize: 14 }} />}
            onClick={() => onFeedback("helpful")}
            sx={{ fontSize: 11.5, py: 0.25, px: 1, borderColor: borderSubtle }}
          >
            Helpful
          </Button>

          <Button
            size="small"
            variant="outlined"
            startIcon={<ThumbDownAltOutlinedIcon sx={{ fontSize: 14 }} />}
            onClick={() => onFeedback("not_helpful")}
            sx={{ fontSize: 11.5, py: 0.25, px: 1, borderColor: borderSubtle }}
          >
            Not helpful
          </Button>
        </Stack>
      </Box>
    );
  }

  if (feedbackGiven === "helpful") {
    return (
      <Typography
        variant="caption"
        sx={{ color: statusSuccess, fontWeight: 600, display: "block", pt: 0.5 }}
      >
        Marked as helpful
      </Typography>
    );
  }

  return (
    <Stack spacing={1} sx={{ pt: 1, borderTop: `1px solid ${borderSubtle}` }}>
      <Typography variant="caption" sx={{ color: statusError, fontWeight: 600 }}>
        Marked as not helpful
      </Typography>

      <Stack direction="row" flexWrap="wrap" gap={0.75}>
        {onStartTroubleshooting && (
          <Button
            size="small"
            variant="contained"
            color="secondary"
            startIcon={<BuildOutlinedIcon sx={{ fontSize: 14 }} />}
            onClick={onStartTroubleshooting}
            sx={{ fontSize: 11.5 }}
          >
            Try another solution
          </Button>
        )}

        {onTalkToSupport && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<SupportAgentOutlinedIcon sx={{ fontSize: 14 }} />}
            onClick={onTalkToSupport}
            sx={{ fontSize: 11.5 }}
          >
            Talk to Support
          </Button>
        )}
      </Stack>
    </Stack>
  );
};
