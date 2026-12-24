"use client";

import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import type {
  AgentProfile,
  ChatMessage,
  ClarificationOption,
  TroubleshootingOption,
} from "@/types/assistant";
import { ArticleSourceCard } from "./ArticleSourceCard";
import { EscalationCard } from "./EscalationCard";
import { FeedbackActions } from "./FeedbackActions";
import { TroubleshootingFlow } from "./TroubleshootingFlow";

export type MessageBubbleProps = {
  message: ChatMessage;
  assignedAgent: AgentProfile | null;
  isLatestTroubleshooting: boolean;
  onReadArticle: (articleId: string) => void;
  onSelectClarification: (option: ClarificationOption) => void;
  onFeedback: (messageId: string, feedback: "helpful" | "not_helpful") => void;
  onStartTroubleshooting: () => void;
  onTalkToSupport: () => void;
  onStartAgentChat: () => void;
  onSelectTroubleshootingOption: (option: TroubleshootingOption) => void;
  onRaiseRequest: () => void;
  onContinueChat: () => void;
};

export const MessageBubble = ({
  message,
  assignedAgent,
  isLatestTroubleshooting,
  onReadArticle,
  onSelectClarification,
  onFeedback,
  onStartTroubleshooting,
  onTalkToSupport,
  onStartAgentChat,
  onSelectTroubleshootingOption,
  onRaiseRequest,
  onContinueChat,
}: MessageBubbleProps) => {
  const theme = useTheme();
  const { borderSubtle, surfaceSubtle } = theme.palette.app;
  const isEmployee = message.sender === "employee";
  const isAgent = message.sender === "agent";
  const isSystem = message.sender === "system";

  if (isSystem) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", my: 0.5 }}>
        <Chip
          label={message.text}
          size="small"
          variant="outlined"
          sx={{
            height: "auto",
            py: 0.4,
            px: 0.75,
            fontSize: 11,
            bgcolor: surfaceSubtle,
            borderColor: borderSubtle,
            "& .MuiChip-label": { whiteSpace: "normal", textAlign: "center" },
          }}
        />
      </Box>
    );
  }

  if (isEmployee) {
    return (
      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
        <Box sx={{ maxWidth: "82%" }}>
          <Paper
            elevation={0}
            sx={{
              px: 1.5,
              py: 1,
              borderRadius: 2,
              borderBottomRightRadius: 4,
              bgcolor: theme.palette.primary.main,
              color: theme.palette.primary.contrastText,
            }}
          >
            <Typography variant="body2" fontSize={13.5} sx={{ whiteSpace: "pre-line" }}>
              {message.text}
            </Typography>
          </Paper>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", textAlign: "right", mt: 0.25, fontSize: 10.5 }}
          >
            {message.timestamp}
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
      <Stack spacing={1} sx={{ maxWidth: "94%", width: "100%" }}>
        <Paper
          variant="outlined"
          sx={{
            px: 1.5,
            py: 1.25,
            borderRadius: 2,
            borderTopLeftRadius: 4,
            borderColor: isAgent ? theme.palette.primary.main : borderSubtle,
            borderLeftWidth: isAgent ? 3 : 1,
            bgcolor: theme.palette.background.paper,
          }}
        >
          <Stack spacing={1.25}>
            {isAgent && (
              <Stack direction="row" spacing={0.75} alignItems="center">
                <PersonOutlineIcon
                  sx={{ fontSize: 15, color: theme.palette.primary.main }}
                />
                <Typography
                  variant="caption"
                  fontWeight={700}
                  color="primary"
                  fontSize={11.5}
                >
                  {assignedAgent?.name ?? "Support Agent"} · Live Support
                </Typography>
              </Stack>
            )}

            <Typography
              variant="body2"
              fontSize={13.5}
              sx={{ whiteSpace: "pre-line", lineHeight: 1.55 }}
            >
              {message.text}
            </Typography>

            {message.steps && message.steps.length > 0 && (
              <Box sx={{ bgcolor: surfaceSubtle, p: 1.25, borderRadius: 1.5 }}>
                <Typography variant="caption" fontWeight={700} color="text.primary">
                  Steps to follow
                </Typography>

                <Stack spacing={0.6} sx={{ mt: 0.75 }}>
                  {message.steps.map((step, index) => (
                    <Typography
                      key={`${index}-${step.slice(0, 16)}`}
                      variant="caption"
                      color="text.primary"
                      sx={{ lineHeight: 1.45, display: "block" }}
                    >
                      {index + 1}. {step}
                    </Typography>
                  ))}
                </Stack>
              </Box>
            )}

            {message.notes && message.notes.length > 0 && (
              <Box
                sx={{
                  display: "flex",
                  gap: 0.75,
                  alignItems: "flex-start",
                  p: 1,
                  borderRadius: 1.25,
                  bgcolor: surfaceSubtle,
                }}
              >
                <InfoOutlinedIcon
                  sx={{ fontSize: 15, color: theme.palette.primary.main, mt: 0.15 }}
                />
                <Stack spacing={0.35}>
                  {message.notes.map((note, index) => (
                    <Typography
                      key={`${index}-${note.slice(0, 12)}`}
                      variant="caption"
                      color="text.secondary"
                      sx={{ lineHeight: 1.4 }}
                    >
                      {note}
                    </Typography>
                  ))}
                </Stack>
              </Box>
            )}

            {message.clarificationOptions && message.clarificationOptions.length > 0 && (
              <Stack spacing={0.75}>
                {message.clarificationOptions.map((option) => (
                  <Button
                    key={option.id}
                    size="small"
                    variant="outlined"
                    onClick={() => onSelectClarification(option)}
                    sx={{
                      justifyContent: "flex-start",
                      textAlign: "left",
                      fontSize: 12.5,
                      py: 0.7,
                    }}
                  >
                    {option.label}
                  </Button>
                ))}
              </Stack>
            )}

            {message.showFeedback && (
              <FeedbackActions
                feedbackGiven={message.feedbackGiven ?? "none"}
                onFeedback={(fb) => onFeedback(message.id, fb)}
                onStartTroubleshooting={onStartTroubleshooting}
                onTalkToSupport={onTalkToSupport}
              />
            )}
          </Stack>
        </Paper>

        {message.articles && message.articles.length > 0 && (
          <Stack spacing={0.75}>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              {message.articles.length === 1
                ? "Help Center article"
                : "Related Help Center articles"}
            </Typography>

            {message.articles.map(({ article }) => (
              <ArticleSourceCard
                key={article.id}
                article={article}
                onReadArticle={onReadArticle}
              />
            ))}
          </Stack>
        )}

        {message.troubleshootingNode && (
          <TroubleshootingFlow
            node={message.troubleshootingNode}
            disabled={!isLatestTroubleshooting}
            onSelectOption={onSelectTroubleshootingOption}
          />
        )}

        {message.escalationSummary && (
          <EscalationCard
            summary={message.escalationSummary}
            onChatWithAgent={onStartAgentChat}
            onRaiseRequest={onRaiseRequest}
            onContinueChat={onContinueChat}
          />
        )}

        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10.5 }}>
          {message.timestamp}
        </Typography>
      </Stack>
    </Box>
  );
};
