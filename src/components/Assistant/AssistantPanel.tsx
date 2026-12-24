"use client";

import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SmartToyOutlinedIcon from "@mui/icons-material/SmartToyOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { useRef, useState } from "react";
import { ArticleReader } from "@/components/HelpCenter/ArticleReader";
import {
  DEMO_TICKET_CATEGORIES,
} from "@/services/agentChatEngine";
import type { KnowledgeArticle } from "@/types/article";
import type {
  AgentProfile,
  ChatMessage,
  ChatMode,
  ClarificationOption,
  ConversationState,
  TroubleshootingNode,
  TroubleshootingOption,
} from "@/types/assistant";
import { AssistantHeader } from "./AssistantHeader";
import { ConversationView } from "./ConversationView";
import { MessageInput } from "./MessageInput";

export type AssistantPanelProps = {
  isOpen: boolean;
  contextLabel: string;
  chatMode: ChatMode;
  assignedAgent: AgentProfile | null;
  messages: ChatMessage[];
  agentMessages: ChatMessage[];
  isAgentTyping: boolean;
  suggestedArticles: KnowledgeArticle[];
  conversationState: ConversationState;
  currentTroubleshootingNode: TroubleshootingNode | null;
  activeArticle: KnowledgeArticle | null;
  onClose: () => void;
  onReset: () => void;
  onOpenAgentTab: () => void;
  onStartAgentChat: (categoryId: string, initialQuery?: string) => void;
  onSwitchToAssistant: () => void;
  onSendQuery: (query: string) => void;
  onSelectSuggestedArticle: (articleId: string) => void;
  onReadArticle: (articleId: string) => void;
  onCloseArticle: () => void;
  onSelectClarification: (option: ClarificationOption) => void;
  onFeedback: (messageId: string, feedback: "helpful" | "not_helpful") => void;
  onStartTroubleshooting: () => void;
  onSelectTroubleshootingOption: (option: TroubleshootingOption) => void;
  onOfferEscalation: () => void;
  onOpenRaiseRequest: () => void;
};

export const AssistantPanel = ({
  isOpen,
  contextLabel,
  chatMode,
  assignedAgent,
  messages,
  agentMessages,
  isAgentTyping,
  suggestedArticles,
  conversationState,
  currentTroubleshootingNode,
  activeArticle,
  onClose,
  onReset,
  onOpenAgentTab,
  onStartAgentChat,
  onSwitchToAssistant,
  onSendQuery,
  onSelectSuggestedArticle,
  onReadArticle,
  onCloseArticle,
  onSelectClarification,
  onFeedback,
  onStartTroubleshooting,
  onSelectTroubleshootingOption,
  onOfferEscalation,
  onOpenRaiseRequest,
}: AssistantPanelProps) => {
  const theme = useTheme();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [initialQuery, setInitialQuery] = useState("");

  if (!isOpen) {
    return null;
  }

  const isProcessing =
    chatMode === "agent"
      ? isAgentTyping
      : conversationState === "PROCESSING";
  const activeMessages = chatMode === "agent" ? agentMessages : messages;

  return (
    <Paper
      elevation={8}
      role="dialog"
      aria-label="Sixtifi Support Assistant"
      sx={{
        position: "fixed",
        bottom: { xs: 0, sm: 24 },
        right: { xs: 0, sm: 24 },
        width: { xs: "100vw", sm: 420 },
        height: { xs: "100dvh", sm: "min(640px, calc(100dvh - 48px))" },
        borderRadius: { xs: 0, sm: 2.5 },
        border: `1px solid ${theme.palette.app.borderSubtle}`,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        zIndex: 1300,
      }}
    >
      <AssistantHeader
        contextLabel={contextLabel}
        chatMode={chatMode}
        assignedAgent={assignedAgent}
        onStartAgentChat={onOpenAgentTab}
        onSwitchToAssistant={onSwitchToAssistant}
        onReset={onReset}
        onClose={onClose}
      />

      {!activeArticle && (
        <Tabs
          value={chatMode}
          onChange={(_event, nextMode: ChatMode) => {
            if (nextMode === "agent") {
              onOpenAgentTab();
            } else {
              onSwitchToAssistant();
            }
          }}
          variant="fullWidth"
          sx={{
            minHeight: 38,
            borderBottom: `1px solid ${theme.palette.app.borderSubtle}`,
            "& .MuiTab-root": {
              minHeight: 38,
              py: 0.5,
              fontSize: 12.5,
              textTransform: "none",
              fontWeight: 600,
            },
          }}
        >
          <Tab
            value="assistant"
            icon={<SmartToyOutlinedIcon sx={{ fontSize: 16 }} />}
            iconPosition="start"
            label="Assistant Chat"
          />
          <Tab
            value="agent"
            icon={<PersonOutlineIcon sx={{ fontSize: 16 }} />}
            iconPosition="start"
            label={
              assignedAgent
                ? `Agent · ${assignedAgent.name.split(" ")[0]}`
                : "Live Agent Chat"
            }
          />
        </Tabs>
      )}

      {activeArticle ? (
        <ArticleReader
          article={activeArticle}
          backLabel="Back to conversation"
          onBack={onCloseArticle}
          onSelectArticle={onReadArticle}
        />
      ) : (
        <>
          {chatMode === "agent" && agentMessages.length === 0 && (
            <Box
              sx={{
                px: 2,
                py: 1.5,
                borderBottom: `1px solid ${theme.palette.app.borderSubtle}`,
                bgcolor: theme.palette.app.surfaceSubtle,
              }}
            >
              <Stack spacing={1.25}>
                <Typography variant="caption" fontWeight={700} color="text.secondary">
                  Start Live Support Chat
                </Typography>

                <FormControl size="small" fullWidth required>
                  <InputLabel id="emp-cat-label">Support Category</InputLabel>
                  <Select
                    labelId="emp-cat-label"
                    label="Support Category *"
                    value={selectedCategoryId}
                    onChange={(e) => setSelectedCategoryId(e.target.value)}
                    sx={{ fontSize: 12.5 }}
                  >
                    {DEMO_TICKET_CATEGORIES.map((cat) => (
                      <MenuItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  size="small"
                  fullWidth
                  required
                  multiline
                  minRows={2}
                  maxRows={3}
                  label="Your Query / Issue"
                  placeholder="Briefly describe what you need help with..."
                  value={initialQuery}
                  onChange={(e) => setInitialQuery(e.target.value)}
                  InputProps={{ sx: { fontSize: 12.5 } }}
                />

                <Button
                  size="small"
                  variant="contained"
                  fullWidth
                  disabled={!selectedCategoryId || !initialQuery.trim()}
                  onClick={() => {
                    onStartAgentChat(selectedCategoryId, initialQuery.trim());
                    setInitialQuery("");
                  }}
                >
                  Start Chat
                </Button>
              </Stack>
            </Box>
          )}

          <ConversationView
            messages={activeMessages}
            assignedAgent={assignedAgent}
            suggestedArticles={chatMode === "assistant" ? suggestedArticles : []}
            isProcessing={isProcessing}
            activeTroubleshootingNodeId={currentTroubleshootingNode?.id ?? null}
            onSelectSuggestedArticle={onSelectSuggestedArticle}
            onReadArticle={onReadArticle}
            onSelectClarification={onSelectClarification}
            onFeedback={onFeedback}
            onStartTroubleshooting={onStartTroubleshooting}
            onTalkToSupport={onOfferEscalation}
            onStartAgentChat={onOpenAgentTab}
            onSelectTroubleshootingOption={onSelectTroubleshootingOption}
            onRaiseRequest={onOpenRaiseRequest}
            onContinueChat={() => inputRef.current?.focus()}
          />

          <MessageInput
            disabled={
              isProcessing ||
              (chatMode === "agent" && agentMessages.length === 0)
            }
            chatMode={chatMode}
            assignedAgent={assignedAgent}
            inputRef={inputRef}
            onSend={onSendQuery}
            onStartAgentChat={onOpenAgentTab}
            onSwitchToAssistant={onSwitchToAssistant}
            onRequestHumanSupport={onOfferEscalation}
          />
        </>
      )}
    </Paper>
  );
};
