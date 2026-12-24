"use client";

import { DateTime } from "luxon";
import { useCallback, useEffect, useReducer } from "react";
import { INITIAL_MOCK_CHAT_HISTORY } from "@/data/mockChatSessions";
import { APP_CONTEXTS, CONTEXTUAL_PROMPTS, DEMO_SCENARIOS } from "@/data/suggestions";
import { TROUBLESHOOTING_TREES } from "@/data/troubleshooting";
import {
  buildAgentGreeting,
  generateAgentReply,
  getAgentForModule,
  getDefaultTicketCategoryForModule,
  getTicketCategoryById,
} from "@/services/agentChatEngine";
import { getArticleById, getArticlesByModule } from "@/services/articleSearch";
import {
  createEmployeeMessage,
  createEscalationOfferMessage,
  createGreetingMessage,
  createMessageId,
  createTroubleshootingMessage,
  currentTimestampLabel,
} from "@/services/conversationEngine";
import { processEmployeeQuery } from "@/services/responseEngine";
import { generateEscalationSummary } from "@/services/summaryGenerator";
import type { HrmsModuleId, KnowledgeArticle, RankedArticle } from "@/types/article";
import type {
  AgentProfile,
  AppContext,
  AwaitingReplyFrom,
  ChatMessage,
  ChatMode,
  ClarificationOption,
  CloseReason,
  ConversationState,
  EmployeeChatSession,
  EscalationSummary,
  FeedbackStatus,
  IntentDetectionResult,
  IntentId,
  LiveChatStatus,
  TroubleshootingNode,
  TroubleshootingOption,
} from "@/types/assistant";
import type { RaiseRequestFormValues, SimulatedTicket } from "@/types/ticket";

const STORAGE_KEY = "sixtifi-support-assistant-demo-v1";

const INACTIVITY_WARNING_MS = 25 * 60 * 1000;
const INACTIVITY_CLOSE_MS = 30 * 60 * 1000;
const QUEUE_WAIT_TIMEOUT_MS = 5 * 60 * 1000;
const TIMEOUT_SWEEP_INTERVAL_MS = 15 * 1000;

const isLiveChatEnded = (status: LiveChatStatus): boolean =>
  status === "resolved" || status === "converted" || status === "closed";

type AssistantStoreState = {
  isOpen: boolean;
  chatMode: ChatMode;
  assignedAgent: AgentProfile | null;
  liveChatStatus: LiveChatStatus;
  closeReason: CloseReason | null;
  closedAt: string | null;
  awaitingReplyFrom: AwaitingReplyFrom | null;
  inactivityWarningSent: boolean;
  inactivityDeadlineAt: number | null;
  queueStartedAt: number | null;
  queueWaitTimedOut: boolean;
  liveChatCategoryId: string;
  liveChatCategoryName: string;
  liveChatTeamName: string;
  liveChatTeamAgents: AgentProfile[];
  agentOnline: boolean;
  agentAutoReplyEnabled: boolean;
  linkedTicketId: string | null;
  lastReadArticleTitle: string | null;
  tickets: SimulatedTicket[];
  chatHistory: EmployeeChatSession[];
  conversationState: ConversationState;
  messages: ChatMessage[];
  agentMessages: ChatMessage[];
  isAgentTyping: boolean;
  context: AppContext;
  currentIntent: IntentId;
  lastDetection: IntentDetectionResult | null;
  retrievedArticles: RankedArticle[];
  currentTroubleshootingNode: TroubleshootingNode | null;
  troubleshootingHistory: string[];
  feedbackStatus: FeedbackStatus;
  escalationSummary: EscalationSummary | null;
  escalationEnabled: boolean;
  lastUserQuery: string;
  sessionReference: string;
  activeArticle: KnowledgeArticle | null;
  isRaiseRequestOpen: boolean;
  submittedTicket: SimulatedTicket | null;
  ticketCounter: number;
  activeScenarioId: string | null;
};

type AssistantAction =
  | { type: "SET_OPEN"; isOpen: boolean }
  | { type: "SET_CONTEXT"; module: HrmsModuleId }
  | { type: "START_PROCESSING"; query: string; userMessage: ChatMessage }
  | {
      type: "APPLY_RESPONSE";
      conversationState: ConversationState;
      message: ChatMessage;
      detection: IntentDetectionResult;
      articles: RankedArticle[];
      escalationSummary: EscalationSummary | null;
      escalationEnabled: boolean;
    }
  | {
      type: "SET_FEEDBACK";
      messageId: string;
      feedback: FeedbackStatus;
      followUpMessage: ChatMessage;
      nextState: ConversationState;
      escalationSummary?: EscalationSummary;
    }
  | {
      type: "START_TROUBLESHOOTING";
      node: TroubleshootingNode;
      message: ChatMessage;
    }
  | {
      type: "ADVANCE_TROUBLESHOOTING";
      userMessage: ChatMessage;
      assistantMessage: ChatMessage;
      nextNode: TroubleshootingNode | null;
      nextState: ConversationState;
      historyEntry: string;
      escalationSummary?: EscalationSummary;
      escalationEnabled?: boolean;
    }
  | {
      type: "OFFER_ESCALATION";
      message: ChatMessage;
      summary: EscalationSummary;
    }
  | { type: "OPEN_ARTICLE"; article: KnowledgeArticle | null }
  | { type: "SET_RAISE_REQUEST_OPEN"; isOpen: boolean }
  | { type: "SUBMIT_TICKET"; ticket: SimulatedTicket }
  | { type: "CLEAR_TICKET_CONFIRMATION" }
  | { type: "SET_SCENARIO"; scenarioId: string | null }
  | {
      type: "START_AGENT_CHAT";
      categoryId: string;
      categoryName: string;
      teamName: string;
      teamAgents: AgentProfile[];
      handoffMessage: ChatMessage;
      initialQuery?: string;
      initialUserMessage?: ChatMessage;
    }
  | {
      type: "AGENT_JOINED";
      agent: AgentProfile;
      greetingMessage: ChatMessage;
    }
  | {
      type: "START_AGENT_MESSAGE";
      userMessage: ChatMessage;
    }
  | {
      type: "AGENT_REPLY";
      replyMessage: ChatMessage;
    }
  | { type: "SET_AGENT_ONLINE"; online: boolean }
  | { type: "SET_AGENT_AUTO_REPLY"; enabled: boolean }
  | { type: "ACCEPT_LIVE_CHAT"; agent: AgentProfile; systemMessage: ChatMessage }
  | {
      type: "HANDOVER_LIVE_CHAT";
      categoryId: string;
      categoryName: string;
      teamName: string;
      teamAgents: AgentProfile[];
      systemMessage: ChatMessage;
    }
  | { type: "SEND_AGENT_CONSOLE_MESSAGE"; message: ChatMessage }
  | { type: "RESOLVE_LIVE_CHAT"; systemMessage: ChatMessage; closedAt: string }
  | {
      type: "CONVERT_CHAT_TO_TICKET";
      ticket: SimulatedTicket;
      systemMessage: ChatMessage;
      closedAt: string;
    }
  | { type: "SEND_INACTIVITY_WARNING"; systemMessage: ChatMessage }
  | {
      type: "CLOSE_LIVE_CHAT_TIMEOUT";
      systemMessage: ChatMessage;
      closedAt: string;
    }
  | { type: "MARK_QUEUE_WAIT_TIMEOUT"; systemMessage: ChatMessage }
  | { type: "START_NEW_AGENT_CHAT" }
  | { type: "OPEN_AGENT_TAB" }
  | {
      type: "SWITCH_TO_ASSISTANT";
    }
  | { type: "RESET_CONVERSATION" }
  | { type: "HYDRATE"; state: Partial<AssistantStoreState> };

const createSessionReference = (): string =>
  `SESS-${DateTime.now().toFormat("yyyyLLdd-HHmm")}`;

const createInitialState = (): AssistantStoreState => ({
  isOpen: false,
  chatMode: "assistant",
  assignedAgent: null,
  liveChatStatus: "idle",
  closeReason: null,
  closedAt: null,
  awaitingReplyFrom: null,
  inactivityWarningSent: false,
  inactivityDeadlineAt: null,
  queueStartedAt: null,
  queueWaitTimedOut: false,
  liveChatCategoryId: "cat-profile",
  liveChatCategoryName: "Employee Profile & HR",
  liveChatTeamName: "HR Operations Team",
  liveChatTeamAgents: [],
  agentOnline: true,
  agentAutoReplyEnabled: false,
  linkedTicketId: null,
  lastReadArticleTitle: null,
  tickets: [],
  chatHistory: INITIAL_MOCK_CHAT_HISTORY,
  conversationState: "GREETING",
  messages: [createGreetingMessage()],
  agentMessages: [],
  isAgentTyping: false,
  context: APP_CONTEXTS["help-center"],
  currentIntent: "UNKNOWN",
  lastDetection: null,
  retrievedArticles: [],
  currentTroubleshootingNode: null,
  troubleshootingHistory: [],
  feedbackStatus: "none",
  escalationSummary: null,
  escalationEnabled: false,
  lastUserQuery: "",
  sessionReference: createSessionReference(),
  activeArticle: null,
  isRaiseRequestOpen: false,
  submittedTicket: null,
  ticketCounter: 124,
  activeScenarioId: null,
});

const assistantReducer = (
  state: AssistantStoreState,
  action: AssistantAction
): AssistantStoreState => {
  switch (action.type) {
    case "SET_OPEN":
      return { ...state, isOpen: action.isOpen };
    case "SET_CONTEXT":
      return {
        ...state,
        context: APP_CONTEXTS[action.module],
      };
    case "START_PROCESSING":
      return {
        ...state,
        conversationState: "PROCESSING",
        lastUserQuery: action.query,
        messages: [...state.messages, action.userMessage],
        feedbackStatus: "none",
      };
    case "APPLY_RESPONSE":
      return {
        ...state,
        conversationState: action.conversationState,
        messages: [...state.messages, action.message],
        currentIntent: action.detection.intent,
        lastDetection: action.detection,
        retrievedArticles: action.articles,
        escalationSummary: action.escalationSummary,
        escalationEnabled: action.escalationEnabled,
        lastReadArticleTitle:
          action.articles[0]?.article.title ?? state.lastReadArticleTitle,
      };
    case "SET_FEEDBACK":
      return {
        ...state,
        conversationState: action.nextState,
        feedbackStatus: action.feedback,
        escalationSummary: action.escalationSummary ?? state.escalationSummary,
        escalationEnabled:
          action.feedback === "not_helpful" ? true : state.escalationEnabled,
        messages: [
          ...state.messages.map((msg) =>
            msg.id === action.messageId
              ? { ...msg, feedbackGiven: action.feedback }
              : msg
          ),
          action.followUpMessage,
        ],
      };
    case "START_TROUBLESHOOTING":
      return {
        ...state,
        conversationState: "TROUBLESHOOTING",
        currentTroubleshootingNode: action.node,
        troubleshootingHistory: [],
        messages: [...state.messages, action.message],
      };
    case "ADVANCE_TROUBLESHOOTING":
      return {
        ...state,
        conversationState: action.nextState,
        currentTroubleshootingNode: action.nextNode,
        troubleshootingHistory: [
          ...state.troubleshootingHistory,
          action.historyEntry,
        ],
        escalationSummary: action.escalationSummary ?? state.escalationSummary,
        escalationEnabled:
          action.escalationEnabled ?? state.escalationEnabled,
        messages: [
          ...state.messages,
          action.userMessage,
          action.assistantMessage,
        ],
      };
    case "OFFER_ESCALATION":
      return {
        ...state,
        conversationState: "ESCALATION_OFFER",
        escalationSummary: action.summary,
        escalationEnabled: true,
        messages: [...state.messages, action.message],
      };
    case "OPEN_ARTICLE":
      return {
        ...state,
        activeArticle: action.article,
        lastReadArticleTitle:
          action.article?.title ?? state.lastReadArticleTitle,
      };
    case "SET_RAISE_REQUEST_OPEN":
      return {
        ...state,
        isRaiseRequestOpen: action.isOpen,
        conversationState: action.isOpen
          ? "ESCALATION_FORM"
          : state.conversationState === "ESCALATION_FORM"
            ? "ESCALATION_OFFER"
            : state.conversationState,
      };
    case "SUBMIT_TICKET":
      return {
        ...state,
        submittedTicket: action.ticket,
        tickets: [action.ticket, ...state.tickets],
        isRaiseRequestOpen: false,
        conversationState: "CLOSED",
        ticketCounter: state.ticketCounter + 1,
      };
    case "CLEAR_TICKET_CONFIRMATION":
      return {
        ...state,
        submittedTicket: null,
      };
    case "SET_SCENARIO":
      return { ...state, activeScenarioId: action.scenarioId };
    case "START_AGENT_CHAT": {
      const isFresh = state.liveChatStatus === "idle";
      return {
        ...state,
        chatMode: "agent",
        assignedAgent: isFresh ? null : state.assignedAgent,
        liveChatCategoryId: action.categoryId,
        liveChatCategoryName: action.categoryName,
        liveChatTeamName: action.teamName,
        liveChatTeamAgents: action.teamAgents,
        lastUserQuery: action.initialQuery || state.lastUserQuery,
        liveChatStatus: isFresh ? "waiting" : state.liveChatStatus,
        ...(isFresh && {
          closeReason: null,
          closedAt: null,
          awaitingReplyFrom: "agent",
          inactivityWarningSent: false,
          inactivityDeadlineAt: null,
          queueStartedAt: DateTime.now().toMillis(),
          queueWaitTimedOut: false,
        }),
        isAgentTyping: state.agentAutoReplyEnabled,
        agentMessages:
          state.agentMessages.length === 0
            ? [
                action.handoffMessage,
                ...(action.initialUserMessage
                  ? [action.initialUserMessage]
                  : []),
              ]
            : state.agentMessages,
      };
    }
    case "AGENT_JOINED":
      return {
        ...state,
        assignedAgent: action.agent,
        liveChatStatus: "active",
        awaitingReplyFrom: "employee",
        inactivityWarningSent: false,
        inactivityDeadlineAt: DateTime.now().toMillis() + INACTIVITY_CLOSE_MS,
        queueStartedAt: null,
        queueWaitTimedOut: false,
        isAgentTyping: false,
        agentMessages: [...state.agentMessages, action.greetingMessage],
      };
    case "START_AGENT_MESSAGE":
      return {
        ...state,
        awaitingReplyFrom: "agent",
        inactivityWarningSent: false,
        inactivityDeadlineAt: null,
        isAgentTyping: state.agentAutoReplyEnabled,
        agentMessages: [...state.agentMessages, action.userMessage],
      };
    case "AGENT_REPLY":
      return {
        ...state,
        liveChatStatus: "active",
        awaitingReplyFrom: "employee",
        inactivityWarningSent: false,
        inactivityDeadlineAt: DateTime.now().toMillis() + INACTIVITY_CLOSE_MS,
        queueStartedAt: null,
        queueWaitTimedOut: false,
        isAgentTyping: false,
        agentMessages: [...state.agentMessages, action.replyMessage],
      };
    case "SET_AGENT_ONLINE":
      return {
        ...state,
        agentOnline: action.online,
      };
    case "SET_AGENT_AUTO_REPLY":
      return {
        ...state,
        agentAutoReplyEnabled: action.enabled,
      };
    case "ACCEPT_LIVE_CHAT":
      return {
        ...state,
        assignedAgent: action.agent,
        liveChatStatus: "active",
        awaitingReplyFrom: "employee",
        inactivityWarningSent: false,
        inactivityDeadlineAt: DateTime.now().toMillis() + INACTIVITY_CLOSE_MS,
        queueStartedAt: null,
        queueWaitTimedOut: false,
        isAgentTyping: false,
        agentMessages: [...state.agentMessages, action.systemMessage],
      };
    case "HANDOVER_LIVE_CHAT":
      return {
        ...state,
        assignedAgent: null,
        liveChatStatus: "waiting",
        awaitingReplyFrom: "agent",
        inactivityWarningSent: false,
        inactivityDeadlineAt: null,
        queueStartedAt: DateTime.now().toMillis(),
        queueWaitTimedOut: false,
        liveChatCategoryId: action.categoryId,
        liveChatCategoryName: action.categoryName,
        liveChatTeamName: action.teamName,
        liveChatTeamAgents: action.teamAgents,
        isAgentTyping: false,
        agentMessages: [...state.agentMessages, action.systemMessage],
      };
    case "SEND_AGENT_CONSOLE_MESSAGE":
      return {
        ...state,
        liveChatStatus: "active",
        awaitingReplyFrom: "employee",
        inactivityWarningSent: false,
        inactivityDeadlineAt: DateTime.now().toMillis() + INACTIVITY_CLOSE_MS,
        queueStartedAt: null,
        queueWaitTimedOut: false,
        isAgentTyping: false,
        agentMessages: [...state.agentMessages, action.message],
      };
    case "RESOLVE_LIVE_CHAT":
      return {
        ...state,
        liveChatStatus: "resolved",
        closeReason: "agent_resolved",
        closedAt: action.closedAt,
        awaitingReplyFrom: null,
        inactivityWarningSent: false,
        inactivityDeadlineAt: null,
        queueStartedAt: null,
        queueWaitTimedOut: false,
        isAgentTyping: false,
        agentMessages: [...state.agentMessages, action.systemMessage],
      };
    case "CONVERT_CHAT_TO_TICKET":
      return {
        ...state,
        liveChatStatus: "converted",
        closeReason: "converted_to_ticket",
        closedAt: action.closedAt,
        awaitingReplyFrom: null,
        inactivityWarningSent: false,
        inactivityDeadlineAt: null,
        queueStartedAt: null,
        queueWaitTimedOut: false,
        linkedTicketId: action.ticket.id,
        tickets: [action.ticket, ...state.tickets],
        ticketCounter: state.ticketCounter + 1,
        isAgentTyping: false,
        agentMessages: [...state.agentMessages, action.systemMessage],
      };
    case "SEND_INACTIVITY_WARNING":
      return {
        ...state,
        inactivityWarningSent: true,
        agentMessages: [...state.agentMessages, action.systemMessage],
      };
    case "CLOSE_LIVE_CHAT_TIMEOUT":
      return {
        ...state,
        liveChatStatus: "closed",
        closeReason: "user_inactivity_timeout",
        closedAt: action.closedAt,
        awaitingReplyFrom: null,
        inactivityWarningSent: false,
        inactivityDeadlineAt: null,
        queueStartedAt: null,
        queueWaitTimedOut: false,
        isAgentTyping: false,
        agentMessages: [...state.agentMessages, action.systemMessage],
      };
    case "MARK_QUEUE_WAIT_TIMEOUT":
      return {
        ...state,
        queueWaitTimedOut: true,
        agentMessages: [...state.agentMessages, action.systemMessage],
      };
    case "START_NEW_AGENT_CHAT": {
      const archivedSession: EmployeeChatSession | null =
        state.agentMessages.length > 0 && state.liveChatStatus !== "idle"
          ? {
              id: state.sessionReference,
              categoryId: state.liveChatCategoryId,
              categoryName: state.liveChatCategoryName,
              teamName: state.liveChatTeamName,
              assignedAgent: state.assignedAgent,
              status: state.liveChatStatus,
              closeReason: state.closeReason,
              createdAt:
                state.agentMessages[0]?.timestamp ??
                DateTime.now().toFormat("dd LLL yyyy, hh:mm a"),
              closedAt: state.closedAt,
              moduleLabel: state.context.label,
              linkedTicketId: state.linkedTicketId,
              lastMessage:
                state.agentMessages.at(-1)?.text ?? "Chat session ended.",
              messages: state.agentMessages,
            }
          : null;

      const nextHistory = archivedSession
        ? [
            archivedSession,
            ...state.chatHistory.filter((s) => s.id !== archivedSession.id),
          ]
        : state.chatHistory;

      return {
        ...state,
        chatMode: "agent",
        assignedAgent: null,
        liveChatStatus: "idle",
        closeReason: null,
        closedAt: null,
        awaitingReplyFrom: null,
        inactivityWarningSent: false,
        inactivityDeadlineAt: null,
        queueStartedAt: null,
        queueWaitTimedOut: false,
        linkedTicketId: null,
        isAgentTyping: false,
        agentMessages: [],
        chatHistory: nextHistory,
        sessionReference: createSessionReference(),
      };
    }
    case "OPEN_AGENT_TAB":
      return {
        ...state,
        chatMode: "agent",
      };
    case "SWITCH_TO_ASSISTANT":
      return {
        ...state,
        chatMode: "assistant",
      };
    case "RESET_CONVERSATION":
      return {
        ...createInitialState(),
        isOpen: state.isOpen,
        context: state.context,
        ticketCounter: state.ticketCounter,
      };
    case "HYDRATE":
      return {
        ...state,
        ...action.state,
        chatHistory: Array.isArray(action.state.chatHistory)
          ? action.state.chatHistory
          : state.chatHistory,
      };
    default:
      return state;
  }
};

export const useSupportAssistant = () => {
  const [state, dispatch] = useReducer(assistantReducer, undefined, createInitialState);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return;
      }
      const parsed = JSON.parse(saved) as Partial<AssistantStoreState>;
      if (parsed.messages && parsed.messages.length > 0) {
        dispatch({
          type: "HYDRATE",
          state: {
            ...parsed,
            activeArticle: null,
            isRaiseRequestOpen: false,
          },
        });
      }
    } catch {
      // Ignore invalid localStorage state
    }
  }, []);

  useEffect(() => {
    try {
      const persistable: Partial<AssistantStoreState> = {
        isOpen: state.isOpen,
        chatMode: state.chatMode,
        assignedAgent: state.assignedAgent,
        liveChatStatus: state.liveChatStatus,
        closeReason: state.closeReason,
        closedAt: state.closedAt,
        awaitingReplyFrom: state.awaitingReplyFrom,
        inactivityWarningSent: state.inactivityWarningSent,
        inactivityDeadlineAt: state.inactivityDeadlineAt,
        queueStartedAt: state.queueStartedAt,
        queueWaitTimedOut: state.queueWaitTimedOut,
        liveChatCategoryId: state.liveChatCategoryId,
        liveChatCategoryName: state.liveChatCategoryName,
        liveChatTeamName: state.liveChatTeamName,
        liveChatTeamAgents: state.liveChatTeamAgents,
        agentOnline: state.agentOnline,
        agentAutoReplyEnabled: state.agentAutoReplyEnabled,
        linkedTicketId: state.linkedTicketId,
        lastReadArticleTitle: state.lastReadArticleTitle,
        tickets: state.tickets,
        chatHistory: state.chatHistory,
        conversationState:
          state.conversationState === "PROCESSING"
            ? "AWAITING_QUERY"
            : state.conversationState,
        messages: state.messages,
        agentMessages: state.agentMessages,
        context: state.context,
        currentIntent: state.currentIntent,
        lastDetection: state.lastDetection,
        retrievedArticles: state.retrievedArticles,
        currentTroubleshootingNode: state.currentTroubleshootingNode,
        troubleshootingHistory: state.troubleshootingHistory,
        feedbackStatus: state.feedbackStatus,
        escalationSummary: state.escalationSummary,
        escalationEnabled: state.escalationEnabled,
        lastUserQuery: state.lastUserQuery,
        sessionReference: state.sessionReference,
        ticketCounter: state.ticketCounter,
        activeScenarioId: state.activeScenarioId,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setOpen = useCallback((isOpen: boolean) => {
    dispatch({ type: "SET_OPEN", isOpen });
  }, []);

  const setContextModule = useCallback((module: HrmsModuleId) => {
    dispatch({ type: "SET_CONTEXT", module });
  }, []);

  const sendQuery = useCallback(
    (rawQuery: string, overrideIntent?: IntentId) => {
      const trimmed = rawQuery.trim();
      if (!trimmed || state.conversationState === "PROCESSING") {
        return;
      }

      const userMessage = createEmployeeMessage(trimmed);

      if (state.chatMode === "agent" && !overrideIntent) {
        if (state.isAgentTyping || isLiveChatEnded(state.liveChatStatus)) {
          return;
        }
        dispatch({ type: "START_AGENT_MESSAGE", userMessage });
        if (!state.agentAutoReplyEnabled) {
          return;
        }
        const agent = state.assignedAgent ?? getAgentForModule(state.context.module);
        window.setTimeout(() => {
          const replyText = generateAgentReply({
            message: trimmed,
            agent,
            module: state.context.module,
          });
          dispatch({
            type: "AGENT_REPLY",
            replyMessage: {
              id: createMessageId("agent"),
              sender: "agent",
              type: "text",
              text: replyText,
              timestamp: currentTimestampLabel(),
            },
          });
        }, 650);
        return;
      }

      dispatch({ type: "START_PROCESSING", query: trimmed, userMessage });

      window.setTimeout(() => {
        const response = processEmployeeQuery({
          query: trimmed,
          currentModule: state.context.module,
          sessionReference: state.sessionReference,
          overrideIntent,
        });

        if (response.kind === "clarification") {
          const message: ChatMessage = {
            id: createMessageId("clarify"),
            sender: "assistant",
            type: "clarification",
            text: response.text,
            clarificationOptions: response.clarificationOptions,
            timestamp: currentTimestampLabel(),
          };

          dispatch({
            type: "APPLY_RESPONSE",
            conversationState: "CLARIFICATION",
            message,
            detection: response.detection,
            articles: [],
            escalationSummary: null,
            escalationEnabled: false,
          });
          return;
        }

        if (response.kind === "no_match" && response.escalationSummary) {
          const message: ChatMessage = {
            id: createMessageId("nomatch"),
            sender: "assistant",
            type: "escalation",
            text: response.text,
            escalationSummary: response.escalationSummary,
            timestamp: currentTimestampLabel(),
          };

          dispatch({
            type: "APPLY_RESPONSE",
            conversationState: "ESCALATION_OFFER",
            message,
            detection: response.detection,
            articles: [],
            escalationSummary: response.escalationSummary,
            escalationEnabled: true,
          });
          return;
        }

        const message: ChatMessage = {
          id: createMessageId("ans"),
          sender: "assistant",
          type: "answer",
          text: response.text,
          steps: response.steps,
          notes: response.notes,
          articles: response.articles,
          followUpSuggestions: response.followUpSuggestions,
          showFeedback: true,
          feedbackGiven: "none",
          timestamp: currentTimestampLabel(),
        };

        dispatch({
          type: "APPLY_RESPONSE",
          conversationState: "ANSWER",
          message,
          detection: response.detection,
          articles: response.articles,
          escalationSummary: null,
          escalationEnabled: false,
        });
      }, 550);
    },
    [
      state.agentAutoReplyEnabled,
      state.assignedAgent,
      state.chatMode,
      state.context.module,
      state.conversationState,
      state.isAgentTyping,
      state.liveChatStatus,
      state.sessionReference,
    ]
  );

  const startAgentChat = useCallback(
    (categoryId?: string, initialQuery?: string) => {
      const category = categoryId
        ? getTicketCategoryById(categoryId)
        : getDefaultTicketCategoryForModule(state.context.module);
      const firstAgent = category.agents[0];
      const existingFirst = state.agentMessages[0];
      const trimmedQuery = initialQuery?.trim() ?? "";

      if (existingFirst) {
        dispatch({
          type: "START_AGENT_CHAT",
          categoryId: category.id,
          categoryName: category.name,
          teamName: category.teamName,
          teamAgents: category.agents,
          handoffMessage: existingFirst,
        });
        return;
      }

      const handoffMessage: ChatMessage = {
        id: createMessageId("sys-handoff"),
        sender: "system",
        type: "system",
        text: `Your request has been routed to the ${category.teamName} (${category.name}). As soon as a specialist joins, your chat will continue privately with them.`,
        timestamp: currentTimestampLabel(),
      };

      const initialUserMessage = trimmedQuery
        ? createEmployeeMessage(trimmedQuery)
        : undefined;

      dispatch({
        type: "START_AGENT_CHAT",
        categoryId: category.id,
        categoryName: category.name,
        teamName: category.teamName,
        teamAgents: category.agents,
        handoffMessage,
        initialQuery: trimmedQuery || undefined,
        initialUserMessage,
      });

      if (!state.agentAutoReplyEnabled || !firstAgent) {
        return;
      }

      window.setTimeout(() => {
        const greetingText = buildAgentGreeting({
          agent: firstAgent,
          lastUserQuery: state.lastUserQuery,
          moduleLabel: state.context.label,
        });

        dispatch({
          type: "AGENT_JOINED",
          agent: firstAgent,
          greetingMessage: {
            id: createMessageId("agent-greet"),
            sender: "agent",
            type: "text",
            text: greetingText,
            timestamp: currentTimestampLabel(),
          },
        });
      }, 650);
    },
    [
      state.agentAutoReplyEnabled,
      state.agentMessages,
      state.context.label,
      state.context.module,
      state.lastUserQuery,
    ]
  );

  const setAgentOnline = useCallback((online: boolean) => {
    dispatch({ type: "SET_AGENT_ONLINE", online });
  }, []);

  const setAgentAutoReplyEnabled = useCallback((enabled: boolean) => {
    dispatch({ type: "SET_AGENT_AUTO_REPLY", enabled });
  }, []);

  const acceptLiveChat = useCallback(
    (agentId?: string) => {
      const category = getTicketCategoryById(state.liveChatCategoryId);
      const agent =
        category.agents.find((member) => member.id === agentId) ??
        category.agents[0] ??
        getAgentForModule(state.context.module);
      const greeting = buildAgentGreeting({
        agent,
        lastUserQuery: state.lastUserQuery,
        moduleLabel: state.context.label,
      });
      dispatch({
        type: "ACCEPT_LIVE_CHAT",
        agent,
        systemMessage: {
          id: createMessageId("agent-accept"),
          sender: "agent",
          type: "text",
          text: greeting,
          timestamp: currentTimestampLabel(),
        },
      });
    },
    [
      state.context.label,
      state.context.module,
      state.lastUserQuery,
      state.liveChatCategoryId,
    ]
  );

  const handoverLiveChat = useCallback(
    (newCategoryId: string) => {
      const nextCategory = getTicketCategoryById(newCategoryId);
      const fromName = state.liveChatCategoryName;
      const byAgent = state.assignedAgent?.name ?? "Agent";

      dispatch({
        type: "HANDOVER_LIVE_CHAT",
        categoryId: nextCategory.id,
        categoryName: nextCategory.name,
        teamName: nextCategory.teamName,
        teamAgents: nextCategory.agents,
        systemMessage: {
          id: createMessageId("agent-handover"),
          sender: "system",
          type: "system",
          text: `${byAgent} handed over this chat from "${fromName}" to "${nextCategory.name}" (${nextCategory.teamName}). Broadcast to ${nextCategory.agents.map((a) => a.name).join(", ")}.`,
          timestamp: currentTimestampLabel(),
        },
      });
    },
    [state.assignedAgent?.name, state.liveChatCategoryName]
  );

  const sendAgentConsoleMessage = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      return;
    }
    dispatch({
      type: "SEND_AGENT_CONSOLE_MESSAGE",
      message: {
        id: createMessageId("agent-msg"),
        sender: "agent",
        type: "text",
        text: trimmed,
        timestamp: currentTimestampLabel(),
      },
    });
  }, []);

  const resolveLiveChat = useCallback(() => {
    const agent = state.assignedAgent ?? getAgentForModule(state.context.module);
    dispatch({
      type: "RESOLVE_LIVE_CHAT",
      closedAt: DateTime.now().toISO() ?? "",
      systemMessage: {
        id: createMessageId("agent-resolve"),
        sender: "system",
        type: "system",
        text: `Chat resolved by ${agent.name} without creating a support ticket.`,
        timestamp: currentTimestampLabel(),
      },
    });
  }, [state.assignedAgent, state.context.module]);

  const convertLiveChatToTicket = useCallback(() => {
    const nextNumber = state.ticketCounter + 1;
    const ticketId = `TKT-${nextNumber}`;
    const summary =
      state.escalationSummary ??
      generateEscalationSummary({
        originalQuery: state.lastUserQuery || "Live chat support request",
        intent: state.currentIntent,
        currentModule: state.context.module,
        troubleshootingSteps: state.troubleshootingHistory,
        retrievedArticles: state.retrievedArticles,
        sessionReference: state.sessionReference,
      });

    const transcript = state.agentMessages
      .map((msg) => `[${msg.timestamp}] ${msg.sender.toUpperCase()}: ${msg.text}`)
      .join("\n");

    const ticket: SimulatedTicket = {
      id: ticketId,
      category: summary.suggestedCategory,
      priority: summary.suggestedPriority,
      subject: summary.suggestedSubject,
      description: `${summary.formattedDescription}\n\n--- Live Chat Transcript ---\n${transcript}`,
      attachments: [],
      status: "Open (Demo)",
      createdAt: DateTime.now().toFormat("dd LLL yyyy, hh:mm a"),
      module: state.context.module,
    };

    dispatch({
      type: "CONVERT_CHAT_TO_TICKET",
      ticket,
      closedAt: DateTime.now().toISO() ?? "",
      systemMessage: {
        id: createMessageId("agent-ticket"),
        sender: "system",
        type: "system",
        text: `Converted to Support Ticket ${ticketId} (${ticket.category}). Future follow-ups will use Ticket Chat & SLA tracking.`,
        timestamp: currentTimestampLabel(),
      },
    });
  }, [
    state.agentMessages,
    state.context.module,
    state.currentIntent,
    state.escalationSummary,
    state.lastUserQuery,
    state.retrievedArticles,
    state.sessionReference,
    state.ticketCounter,
    state.troubleshootingHistory,
  ]);

  const startNewAgentChat = useCallback(() => {
    dispatch({ type: "START_NEW_AGENT_CHAT" });
  }, []);

  useEffect(() => {
    const shouldCheckInactivity =
      state.liveChatStatus === "active" &&
      state.awaitingReplyFrom === "employee" &&
      state.inactivityDeadlineAt !== null;

    const shouldCheckQueueTimeout =
      state.liveChatStatus === "waiting" &&
      state.queueStartedAt !== null &&
      !state.queueWaitTimedOut;

    if (!shouldCheckInactivity && !shouldCheckQueueTimeout) {
      return;
    }

    const evaluateTimeouts = () => {
      const now = DateTime.now().toMillis();

      if (shouldCheckInactivity && state.inactivityDeadlineAt !== null) {
        const elapsedSinceAgentReply =
          now - (state.inactivityDeadlineAt - INACTIVITY_CLOSE_MS);

        if (now >= state.inactivityDeadlineAt) {
          dispatch({
            type: "CLOSE_LIVE_CHAT_TIMEOUT",
            closedAt: DateTime.now().toISO() ?? "",
            systemMessage: {
              id: createMessageId("sys-timeout-close"),
              sender: "system",
              type: "system",
              text: "Chat closed due to 30 minutes of inactivity. Start a new chat anytime if you still need help.",
              timestamp: currentTimestampLabel(),
            },
          });
          return;
        }

        if (
          elapsedSinceAgentReply >= INACTIVITY_WARNING_MS &&
          !state.inactivityWarningSent
        ) {
          dispatch({
            type: "SEND_INACTIVITY_WARNING",
            systemMessage: {
              id: createMessageId("sys-timeout-warn"),
              sender: "system",
              type: "system",
              text: "Are you still there? This chat will automatically close in 5 minutes if we don't hear back.",
              timestamp: currentTimestampLabel(),
            },
          });
        }
      }

      if (
        shouldCheckQueueTimeout &&
        state.queueStartedAt !== null &&
        now - state.queueStartedAt >= QUEUE_WAIT_TIMEOUT_MS
      ) {
        dispatch({
          type: "MARK_QUEUE_WAIT_TIMEOUT",
          systemMessage: {
            id: createMessageId("sys-queue-timeout"),
            sender: "system",
            type: "system",
            text: "No specialist is available right now (5 min wait). You can continue waiting or convert this chat to a support ticket.",
            timestamp: currentTimestampLabel(),
          },
        });
      }
    };

    evaluateTimeouts();
    const intervalId = window.setInterval(
      evaluateTimeouts,
      TIMEOUT_SWEEP_INTERVAL_MS
    );

    return () => window.clearInterval(intervalId);
  }, [
    state.awaitingReplyFrom,
    state.inactivityDeadlineAt,
    state.inactivityWarningSent,
    state.liveChatStatus,
    state.queueStartedAt,
    state.queueWaitTimedOut,
  ]);

  const openAgentTab = useCallback(() => {
    dispatch({ type: "OPEN_AGENT_TAB" });
  }, []);

  const switchToAssistantMode = useCallback(() => {
    dispatch({ type: "SWITCH_TO_ASSISTANT" });
  }, []);

  const selectClarificationOption = useCallback(
    (option: ClarificationOption) => {
      sendQuery(option.followUpQuery, option.targetIntent);
    },
    [sendQuery]
  );

  const submitFeedback = useCallback(
    (messageId: string, feedback: "helpful" | "not_helpful") => {
      if (feedback === "helpful") {
        const followUpMessage: ChatMessage = {
          id: createMessageId("fb-ok"),
          sender: "assistant",
          type: "text",
          text: "Glad I could help! Is there anything else I can assist you with?",
          timestamp: currentTimestampLabel(),
        };

        dispatch({
          type: "SET_FEEDBACK",
          messageId,
          feedback,
          followUpMessage,
          nextState: "RESOLVED",
        });
        return;
      }

      const followUpMessage: ChatMessage = {
        id: createMessageId("fb-no"),
        sender: "assistant",
        type: "system",
        text: "Sorry about that. Let's try to resolve your issue.",
        timestamp: currentTimestampLabel(),
      };

      const summary = generateEscalationSummary({
        originalQuery: state.lastUserQuery,
        intent: state.currentIntent,
        currentModule: state.context.module,
        troubleshootingSteps: state.troubleshootingHistory,
        retrievedArticles: state.retrievedArticles,
        sessionReference: state.sessionReference,
      });

      dispatch({
        type: "SET_FEEDBACK",
        messageId,
        feedback,
        followUpMessage,
        nextState: "FEEDBACK",
        escalationSummary: summary,
      });
    },
    [
      state.context.module,
      state.currentIntent,
      state.lastUserQuery,
      state.retrievedArticles,
      state.sessionReference,
      state.troubleshootingHistory,
    ]
  );

  const startTroubleshooting = useCallback(() => {
    const matchingTree =
      Object.values(TROUBLESHOOTING_TREES).find((tree) =>
        tree.intentIds.includes(state.currentIntent)
      ) ??
      (state.context.module === "leave"
        ? TROUBLESHOOTING_TREES["tree-leave-issue"]
        : state.context.module === "payroll"
          ? TROUBLESHOOTING_TREES["tree-payroll-issue"]
          : TROUBLESHOOTING_TREES["tree-attendance-absent"]);

    if (!matchingTree) {
      return;
    }

    const startNode = matchingTree.nodes[matchingTree.startNodeId];
    if (!startNode) {
      return;
    }

    const message = createTroubleshootingMessage(startNode);
    dispatch({ type: "START_TROUBLESHOOTING", node: startNode, message });
  }, [state.context.module, state.currentIntent]);

  const selectTroubleshootingOption = useCallback(
    (option: TroubleshootingOption) => {
      const currentNode = state.currentTroubleshootingNode;
      if (!currentNode) {
        return;
      }

      const userMessage = createEmployeeMessage(option.label);
      const historyEntry = `${currentNode.question} -> ${option.label}`;
      const updatedHistory = [...state.troubleshootingHistory, historyEntry];

      if (option.nextNodeId) {
        const tree = TROUBLESHOOTING_TREES[currentNode.treeId];
        const nextNode = tree?.nodes[option.nextNodeId];
        if (nextNode) {
          const assistantMessage = createTroubleshootingMessage(nextNode);
          dispatch({
            type: "ADVANCE_TROUBLESHOOTING",
            userMessage,
            assistantMessage,
            nextNode,
            nextState: "TROUBLESHOOTING",
            historyEntry,
          });
          return;
        }
      }

      if (option.outcome === "resolved") {
        const resolvedMessage: ChatMessage = {
          id: createMessageId("ts-res"),
          sender: "assistant",
          type: "text",
          text: `${option.resolutionNote ?? "Great, it looks like we identified the next step!"} Let me know if you need anything else.`,
          timestamp: currentTimestampLabel(),
        };

        dispatch({
          type: "ADVANCE_TROUBLESHOOTING",
          userMessage,
          assistantMessage: resolvedMessage,
          nextNode: null,
          nextState: "RESOLVED",
          historyEntry,
          escalationEnabled: false,
        });
        return;
      }

      const finalHistory = option.resolutionNote
        ? [...updatedHistory, option.resolutionNote]
        : updatedHistory;

      const summary = generateEscalationSummary({
        originalQuery: state.lastUserQuery,
        intent: state.currentIntent,
        currentModule: state.context.module,
        troubleshootingSteps: finalHistory,
        retrievedArticles: state.retrievedArticles,
        sessionReference: state.sessionReference,
      });

      const escalationMessage = createEscalationOfferMessage(summary);

      dispatch({
        type: "ADVANCE_TROUBLESHOOTING",
        userMessage,
        assistantMessage: escalationMessage,
        nextNode: null,
        nextState: "ESCALATION_OFFER",
        historyEntry,
        escalationSummary: summary,
        escalationEnabled: true,
      });
    },
    [
      state.context.module,
      state.currentIntent,
      state.currentTroubleshootingNode,
      state.lastUserQuery,
      state.retrievedArticles,
      state.sessionReference,
      state.troubleshootingHistory,
    ]
  );

  const offerEscalation = useCallback(() => {
    const summary = generateEscalationSummary({
      originalQuery: state.lastUserQuery || "Support Assistance Needed",
      intent: state.currentIntent,
      currentModule: state.context.module,
      troubleshootingSteps: state.troubleshootingHistory,
      retrievedArticles: state.retrievedArticles,
      sessionReference: state.sessionReference,
    });

    const message = createEscalationOfferMessage(summary);
    dispatch({ type: "OFFER_ESCALATION", message, summary });
  }, [
    state.context.module,
    state.currentIntent,
    state.lastUserQuery,
    state.retrievedArticles,
    state.sessionReference,
    state.troubleshootingHistory,
  ]);

  const openArticle = useCallback((articleId: string) => {
    const article = getArticleById(articleId) ?? null;
    dispatch({ type: "OPEN_ARTICLE", article });
  }, []);

  const closeArticle = useCallback(() => {
    dispatch({ type: "OPEN_ARTICLE", article: null });
  }, []);

  const openRaiseRequest = useCallback(() => {
    dispatch({ type: "SET_RAISE_REQUEST_OPEN", isOpen: true });
  }, []);

  const closeRaiseRequest = useCallback(() => {
    dispatch({ type: "SET_RAISE_REQUEST_OPEN", isOpen: false });
  }, []);

  const submitSimulatedTicket = useCallback(
    (values: RaiseRequestFormValues) => {
      const paddedNumber = String(state.ticketCounter).padStart(5, "0");
      const ticket: SimulatedTicket = {
        id: `SIX-2026-${paddedNumber}`,
        category: values.category,
        priority: values.priority,
        subject: values.subject,
        description: values.description,
        attachments: values.attachments,
        status: "Open (Demo)",
        createdAt: DateTime.now().toFormat("dd LLL yyyy, hh:mm a"),
        module: state.context.label,
      };
      dispatch({ type: "SUBMIT_TICKET", ticket });
    },
    [state.context.label, state.ticketCounter]
  );

  const clearTicketConfirmation = useCallback(() => {
    dispatch({ type: "CLEAR_TICKET_CONFIRMATION" });
  }, []);

  const resetConversation = useCallback(() => {
    dispatch({ type: "RESET_CONVERSATION" });
  }, []);

  const runDemoScenario = useCallback(
    (scenarioId: string) => {
      const scenario = DEMO_SCENARIOS.find((item) => item.id === scenarioId);
      if (!scenario) {
        return;
      }

      dispatch({ type: "RESET_CONVERSATION" });
      dispatch({ type: "SET_CONTEXT", module: scenario.contextModule });
      dispatch({ type: "SET_OPEN", isOpen: true });
      dispatch({ type: "SET_SCENARIO", scenarioId });

      if (scenario.initialQuery) {
        const query = scenario.initialQuery;
        window.setTimeout(() => {
          const userMessage = createEmployeeMessage(query);
          dispatch({ type: "START_PROCESSING", query, userMessage });

          window.setTimeout(() => {
            const response = processEmployeeQuery({
              query,
              currentModule: scenario.contextModule,
              sessionReference: state.sessionReference,
            });

            if (response.kind === "clarification") {
              dispatch({
                type: "APPLY_RESPONSE",
                conversationState: "CLARIFICATION",
                message: {
                  id: createMessageId("clarify"),
                  sender: "assistant",
                  type: "clarification",
                  text: response.text,
                  clarificationOptions: response.clarificationOptions,
                  timestamp: currentTimestampLabel(),
                },
                detection: response.detection,
                articles: [],
                escalationSummary: null,
                escalationEnabled: false,
              });
              return;
            }

            if (response.kind === "no_match" && response.escalationSummary) {
              dispatch({
                type: "APPLY_RESPONSE",
                conversationState: "ESCALATION_OFFER",
                message: {
                  id: createMessageId("nomatch"),
                  sender: "assistant",
                  type: "escalation",
                  text: response.text,
                  escalationSummary: response.escalationSummary,
                  timestamp: currentTimestampLabel(),
                },
                detection: response.detection,
                articles: [],
                escalationSummary: response.escalationSummary,
                escalationEnabled: true,
              });
              return;
            }

            dispatch({
              type: "APPLY_RESPONSE",
              conversationState: "ANSWER",
              message: {
                id: createMessageId("ans"),
                sender: "assistant",
                type: "answer",
                text: response.text,
                steps: response.steps,
                notes: response.notes,
                articles: response.articles,
                followUpSuggestions: response.followUpSuggestions,
                showFeedback: true,
                feedbackGiven: "none",
                timestamp: currentTimestampLabel(),
              },
              detection: response.detection,
              articles: response.articles,
              escalationSummary: null,
              escalationEnabled: false,
            });
          }, 500);
        }, 120);
      }
    },
    [state.sessionReference]
  );

  const selectSuggestedArticle = useCallback(
    (articleId: string) => {
      const article = getArticleById(articleId);
      if (!article) {
        return;
      }

      const userMessage = createEmployeeMessage(article.title);

      const answerMessage: ChatMessage = {
        id: createMessageId("article-summary"),
        sender: "assistant",
        type: "answer",
        text: article.description,
        articles: [
          {
            article,
            score: 100,
            matchedSignals: ["Selected article"],
          },
        ],
        showFeedback: true,
        feedbackGiven: "none",
        timestamp: currentTimestampLabel(),
      };

      dispatch({ type: "START_PROCESSING", query: article.title, userMessage });
      dispatch({
        type: "APPLY_RESPONSE",
        conversationState: "ANSWER",
        message: answerMessage,
        detection: {
          intent: "UNKNOWN",
          confidence: 1,
          matchedKeywords: [article.title],
          matchedPhrases: [],
          moduleMatch: true,
          isAmbiguous: false,
        },
        articles: [
          {
            article,
            score: 100,
            matchedSignals: ["Selected article"],
          },
        ],
        escalationSummary: null,
        escalationEnabled: false,
      });
    },
    []
  );

  const contextualPrompts = CONTEXTUAL_PROMPTS[state.context.module];

  const suggestedArticles = getArticlesByModule(state.context.module).slice(
    0,
    4
  );

  return {
    ...state,
    contextualPrompts,
    suggestedArticles,
    selectSuggestedArticle,
    setOpen,
    setContextModule,
    sendQuery,
    startAgentChat,
    openAgentTab,
    switchToAssistantMode,
    selectClarificationOption,
    submitFeedback,
    startTroubleshooting,
    selectTroubleshootingOption,
    offerEscalation,
    openArticle,
    closeArticle,
    openRaiseRequest,
    closeRaiseRequest,
    submitSimulatedTicket,
    clearTicketConfirmation,
    resetConversation,
    runDemoScenario,
    setAgentOnline,
    setAgentAutoReplyEnabled,
    acceptLiveChat,
    handoverLiveChat,
    sendAgentConsoleMessage,
    resolveLiveChat,
    convertLiveChatToTicket,
    startNewAgentChat,
  };
};
