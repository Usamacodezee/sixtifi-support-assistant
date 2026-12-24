import { DateTime } from "luxon";
import type { ChatMessage, EscalationSummary, TroubleshootingNode } from "@/types/assistant";

let messageCounter = 0;

export const createMessageId = (prefix = "msg"): string => {
  messageCounter += 1;
  return `${prefix}-${DateTime.now().toMillis()}-${messageCounter}`;
};

export const currentTimestampLabel = (): string =>
  DateTime.now().toFormat("hh:mm a");

export const createGreetingMessage = (): ChatMessage => ({
  id: createMessageId("greet"),
  sender: "assistant",
  type: "text",
  text: [
    "Hi! I'm your Sixtifi Assistant.",
    "",
    "I can help you with HRMS-related questions, guide you through common issues, and connect you with our support team whenever needed.",
    "",
    "What can I help you with today?",
  ].join("\n"),
  timestamp: currentTimestampLabel(),
});

export const createEmployeeMessage = (text: string): ChatMessage => ({
  id: createMessageId("emp"),
  sender: "employee",
  type: "text",
  text,
  timestamp: currentTimestampLabel(),
});

export const createTroubleshootingMessage = (
  node: TroubleshootingNode
): ChatMessage => ({
  id: createMessageId("ts"),
  sender: "assistant",
  type: "troubleshooting",
  text: node.question,
  troubleshootingNode: node,
  timestamp: currentTimestampLabel(),
});

export const createEscalationOfferMessage = (
  summary: EscalationSummary
): ChatMessage => ({
  id: createMessageId("esc"),
  sender: "assistant",
  type: "escalation",
  text: [
    "I couldn't fully resolve your issue. I can help you connect with our support team.",
    "",
    "I've already prepared a summary of our conversation, so you won't need to explain everything again.",
  ].join("\n"),
  escalationSummary: summary,
  timestamp: currentTimestampLabel(),
});
