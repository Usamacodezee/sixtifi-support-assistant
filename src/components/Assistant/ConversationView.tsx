"use client";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import { useEffect, useRef } from "react";
import type { KnowledgeArticle } from "@/types/article";
import type {
  AgentProfile,
  ChatMessage,
  ClarificationOption,
  TroubleshootingOption,
} from "@/types/assistant";
import { MessageBubble } from "./MessageBubble";
import { SuggestedArticles } from "./SuggestedArticles";
import { TypingIndicator } from "./TypingIndicator";

export type ConversationViewProps = {
  messages: ChatMessage[];
  assignedAgent: AgentProfile | null;
  suggestedArticles: KnowledgeArticle[];
  isProcessing: boolean;
  activeTroubleshootingNodeId: string | null;
  onSelectSuggestedArticle: (articleId: string) => void;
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

export const ConversationView = ({
  messages,
  assignedAgent,
  suggestedArticles,
  isProcessing,
  activeTroubleshootingNodeId,
  onSelectSuggestedArticle,
  onReadArticle,
  onSelectClarification,
  onFeedback,
  onStartTroubleshooting,
  onTalkToSupport,
  onStartAgentChat,
  onSelectTroubleshootingOption,
  onRaiseRequest,
  onContinueChat,
}: ConversationViewProps) => {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isProcessing]);

  const showInitialPrompts = messages.length <= 1 && !isProcessing;

  return (
    <Box
      sx={{
        flex: 1,
        overflowY: "auto",
        px: 2,
        py: 1.75,
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
      }}
    >
      <Stack spacing={1.5}>
        {messages.map((message, index) => {
          const isLatestTroubleshooting =
            Boolean(message.troubleshootingNode) &&
            message.troubleshootingNode?.id === activeTroubleshootingNodeId &&
            index === messages.length - 1;

          return (
            <MessageBubble
              key={message.id}
              message={message}
              assignedAgent={assignedAgent}
              isLatestTroubleshooting={isLatestTroubleshooting}
              onReadArticle={onReadArticle}
              onSelectClarification={onSelectClarification}
              onFeedback={onFeedback}
              onStartTroubleshooting={onStartTroubleshooting}
              onTalkToSupport={onTalkToSupport}
              onStartAgentChat={onStartAgentChat}
              onSelectTroubleshootingOption={onSelectTroubleshootingOption}
              onRaiseRequest={onRaiseRequest}
              onContinueChat={onContinueChat}
            />
          );
        })}

        {showInitialPrompts && (
          <SuggestedArticles
            title="Suggested articles for this module"
            articles={suggestedArticles}
            onSelectArticle={onSelectSuggestedArticle}
          />
        )}

        {isProcessing && (
          <Box>
            <TypingIndicator />
          </Box>
        )}
      </Stack>

      <div ref={bottomRef} />
    </Box>
  );
};
