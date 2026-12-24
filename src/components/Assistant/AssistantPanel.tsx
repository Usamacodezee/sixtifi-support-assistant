"use client";

import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SmartToyOutlinedIcon from "@mui/icons-material/SmartToyOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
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
  CloseReason,
  ConversationState,
  EmployeeChatSession,
  LiveChatStatus,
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
  liveChatStatus: LiveChatStatus;
  closeReason: CloseReason | null;
  queueWaitTimedOut: boolean;
  messages: ChatMessage[];
  agentMessages: ChatMessage[];
  chatHistory: EmployeeChatSession[];
  isAgentTyping: boolean;
  suggestedArticles: KnowledgeArticle[];
  conversationState: ConversationState;
  currentTroubleshootingNode: TroubleshootingNode | null;
  activeArticle: KnowledgeArticle | null;
  onClose: () => void;
  onReset: () => void;
  onOpenAgentTab: () => void;
  onStartAgentChat: (categoryId: string, initialQuery?: string) => void;
  onStartNewAgentChat: () => void;
  onConvertToTicket: () => void;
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
  liveChatStatus,
  closeReason,
  queueWaitTimedOut,
  messages,
  agentMessages,
  chatHistory = [],
  isAgentTyping,
  suggestedArticles,
  conversationState,
  currentTroubleshootingNode,
  activeArticle,
  onClose,
  onReset,
  onOpenAgentTab,
  onStartAgentChat,
  onStartNewAgentChat,
  onConvertToTicket,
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
  const [viewingHistoryId, setViewingHistoryId] = useState<string | null>(null);
  const [showHistoryList, setShowHistoryList] = useState(false);

  if (!isOpen) {
    return null;
  }

  const viewingHistorySession =
    chatMode === "agent" && viewingHistoryId
      ? chatHistory.find((s) => s.id === viewingHistoryId) ?? null
      : null;

  const isAgentChatEnded =
    chatMode === "agent" &&
    !viewingHistorySession &&
    (liveChatStatus === "resolved" ||
      liveChatStatus === "converted" ||
      liveChatStatus === "closed");

  const endedLabel =
    liveChatStatus === "closed"
      ? closeReason === "user_inactivity_timeout"
        ? "This chat was closed due to 30 minutes of inactivity."
        : "This chat has been closed."
      : liveChatStatus === "converted"
        ? "This chat was converted to a support ticket."
        : "This chat has been resolved.";

  const isProcessing =
    chatMode === "agent"
      ? !viewingHistorySession && isAgentTyping
      : conversationState === "PROCESSING";
  const activeMessages =
    chatMode === "agent"
      ? viewingHistorySession
        ? viewingHistorySession.messages
        : agentMessages
      : messages;

  const getHistoryChipColor = (
    status: LiveChatStatus
  ): "success" | "error" | "primary" | "info" | "warning" | "default" => {
    if (status === "resolved") {
      return "success";
    }
    if (status === "closed") {
      return "error";
    }
    if (status === "converted") {
      return "primary";
    }
    if (status === "active") {
      return "info";
    }
    if (status === "waiting") {
      return "warning";
    }
    return "default";
  };

  const getHistoryStatusLabel = (session: EmployeeChatSession): string => {
    if (session.status === "closed") {
      return session.closeReason === "user_inactivity_timeout"
        ? "Timed Out"
        : "Closed";
    }
    if (session.status === "converted") {
      return session.linkedTicketId
        ? `Ticket ${session.linkedTicketId}`
        : "Converted";
    }
    if (session.status === "resolved") {
      return "Resolved";
    }
    return session.status;
  };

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
          {chatMode === "agent" && (
            <Box
              sx={{
                px: 2,
                py: 0.75,
                borderBottom: `1px solid ${theme.palette.app.borderSubtle}`,
                bgcolor: theme.palette.background.paper,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
              }}
            >
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                {viewingHistorySession
                  ? `Past Chat · ${viewingHistorySession.id}`
                  : showHistoryList
                    ? `Past Chats (${chatHistory.length})`
                    : "Current Live Chat"}
              </Typography>

              <Button
                size="small"
                variant="text"
                startIcon={<HistoryOutlinedIcon sx={{ fontSize: 15 }} />}
                onClick={() => {
                  if (viewingHistorySession) {
                    setViewingHistoryId(null);
                    setShowHistoryList(true);
                    return;
                  }
                  setShowHistoryList((prev) => !prev);
                }}
                sx={{ fontSize: 11.5, textTransform: "none", py: 0.25 }}
              >
                {viewingHistorySession
                  ? "Back to History"
                  : showHistoryList
                    ? "Back to Chat"
                    : `Past Chats (${chatHistory.length})`}
              </Button>
            </Box>
          )}

          {chatMode === "agent" && showHistoryList && !viewingHistorySession ? (
            <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
              <Stack spacing={1.25}>
                {chatHistory.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No past chat sessions yet.
                  </Typography>
                ) : (
                  chatHistory.map((session) => (
                    <Paper
                      key={session.id}
                      variant="outlined"
                      onClick={() => {
                        setViewingHistoryId(session.id);
                        setShowHistoryList(false);
                      }}
                      sx={{
                        p: 1.5,
                        borderRadius: 1.75,
                        cursor: "pointer",
                        borderColor: theme.palette.app.borderSubtle,
                        "&:hover": {
                          borderColor: theme.palette.primary.main,
                        },
                      }}
                    >
                      <Stack spacing={0.5}>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          gap={1}
                        >
                          <Typography variant="caption" fontWeight={700}>
                            {session.categoryName}
                          </Typography>
                          <Chip
                            size="small"
                            label={getHistoryStatusLabel(session)}
                            color={getHistoryChipColor(session.status)}
                            variant="outlined"
                            sx={{ height: 20, fontSize: 10.5 }}
                          />
                        </Stack>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                          noWrap
                        >
                          {session.lastMessage}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.disabled"
                          fontSize={10.5}
                        >
                          {session.createdAt}
                          {session.assignedAgent
                            ? ` · ${session.assignedAgent.name}`
                            : ""}
                        </Typography>
                      </Stack>
                    </Paper>
                  ))
                )}
              </Stack>
            </Box>
          ) : (
            <>
              {chatMode === "agent" &&
                !viewingHistorySession &&
                agentMessages.length === 0 && (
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
                assignedAgent={
                  viewingHistorySession
                    ? viewingHistorySession.assignedAgent
                    : assignedAgent
                }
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

              {chatMode === "agent" &&
                !viewingHistorySession &&
                liveChatStatus === "waiting" &&
                queueWaitTimedOut && (
                  <Box
                    sx={{
                      px: 2,
                      py: 1.25,
                      borderTop: `1px solid ${theme.palette.app.borderSubtle}`,
                      bgcolor: theme.palette.app.surfaceSubtle,
                    }}
                  >
                    <Stack spacing={1}>
                      <Typography variant="caption" color="text.secondary">
                        No specialist is available right now (5 min wait). You can
                        keep waiting or convert this chat to a ticket.
                      </Typography>

                      <Button
                        size="small"
                        variant="contained"
                        onClick={onConvertToTicket}
                      >
                        Convert to Ticket
                      </Button>
                    </Stack>
                  </Box>
                )}

              {viewingHistorySession ? (
                <Box
                  sx={{
                    px: 2,
                    py: 1.5,
                    borderTop: `1px solid ${theme.palette.app.borderSubtle}`,
                    bgcolor: theme.palette.app.surfaceSubtle,
                  }}
                >
                  <Stack spacing={1}>
                    <Typography variant="caption" color="text.secondary">
                      Viewing read-only past transcript (
                      {getHistoryStatusLabel(viewingHistorySession)}).
                    </Typography>

                    <Button
                      size="small"
                      variant="outlined"
                      fullWidth
                      onClick={() => {
                        setViewingHistoryId(null);
                        setShowHistoryList(false);
                      }}
                    >
                      Return to Current Chat
                    </Button>
                  </Stack>
                </Box>
              ) : isAgentChatEnded ? (
                <Box
                  sx={{
                    px: 2,
                    py: 1.5,
                    borderTop: `1px solid ${theme.palette.app.borderSubtle}`,
                    bgcolor: theme.palette.app.surfaceSubtle,
                  }}
                >
                  <Stack spacing={1}>
                    <Typography variant="caption" color="text.secondary">
                      {endedLabel} The transcript above is read-only.
                    </Typography>

                    <Button
                      size="small"
                      variant="contained"
                      fullWidth
                      onClick={() => {
                        setViewingHistoryId(null);
                        setShowHistoryList(false);
                        onStartNewAgentChat();
                      }}
                    >
                      Start New Chat
                    </Button>
                  </Stack>
                </Box>
              ) : (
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
              )}
            </>
          )}
        </>
      )}
    </Paper>
  );
};
