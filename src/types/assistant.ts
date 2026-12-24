import type { HrmsModuleId, RankedArticle } from "./article";

export type IntentId =
  | "APPLY_LEAVE"
  | "LEAVE_BALANCE"
  | "CANCEL_LEAVE"
  | "LEAVE_APPROVAL"
  | "ATTENDANCE_VIEW"
  | "ATTENDANCE_MISSING_PUNCH"
  | "ATTENDANCE_ABSENT"
  | "ATTENDANCE_REGULARIZATION"
  | "DOWNLOAD_PAYSLIP"
  | "SALARY_COMPONENTS"
  | "PAYROLL_DEDUCTIONS"
  | "UPDATE_PROFILE"
  | "UPDATE_BANK_DETAILS"
  | "EXPENSE_REIMBURSEMENT"
  | "RECRUITMENT_CANDIDATE"
  | "LEAVE_AMBIGUOUS"
  | "UNKNOWN";

export type ConversationState =
  | "INITIALIZING"
  | "GREETING"
  | "SUGGESTIONS"
  | "AWAITING_QUERY"
  | "PROCESSING"
  | "CLARIFICATION"
  | "ANSWER"
  | "FEEDBACK"
  | "TROUBLESHOOTING"
  | "ESCALATION_OFFER"
  | "ESCALATION_FORM"
  | "RESOLVED"
  | "CLOSED";

export type MessageSender = "assistant" | "agent" | "employee" | "system";

export type ChatMode = "assistant" | "agent";

export type LiveChatStatus =
  | "idle"
  | "waiting"
  | "active"
  | "resolved"
  | "converted"
  | "closed";

export type CloseReason =
  | "agent_resolved"
  | "user_inactivity_timeout"
  | "converted_to_ticket"
  | "employee_closed";

export type AwaitingReplyFrom = "employee" | "agent";

export type EmployeeChatSession = {
  id: string;
  categoryId: string;
  categoryName: string;
  teamName: string;
  assignedAgent: AgentProfile | null;
  status: LiveChatStatus;
  closeReason: CloseReason | null;
  createdAt: string;
  closedAt: string | null;
  moduleLabel: string;
  linkedTicketId: string | null;
  lastMessage: string;
  messages: ChatMessage[];
};

export type AgentProfile = {
  id: string;
  name: string;
  role: string;
  initials: string;
  specialty: string;
};

export type MessageType =
  | "text"
  | "answer"
  | "article"
  | "clarification"
  | "troubleshooting"
  | "escalation"
  | "system";

export type FeedbackStatus = "none" | "helpful" | "not_helpful";

export type AppContext = {
  source: "help-center" | "hrms";
  module: HrmsModuleId;
  page: string;
  route: string;
  label: string;
};

export type ClarificationOption = {
  id: string;
  label: string;
  targetIntent: IntentId;
  followUpQuery: string;
};

export type TroubleshootingOption = {
  id: string;
  label: string;
  nextNodeId: string | null;
  outcome?: "resolved" | "escalate";
  resolutionNote?: string;
};

export type TroubleshootingNode = {
  id: string;
  treeId: string;
  question: string;
  helperText?: string;
  options: TroubleshootingOption[];
};

export type TroubleshootingTree = {
  id: string;
  title: string;
  intentIds: IntentId[];
  startNodeId: string;
  nodes: Record<string, TroubleshootingNode>;
};

export type EscalationSummary = {
  suggestedCategory: string;
  suggestedPriority: "Low" | "Medium" | "High" | "Urgent";
  suggestedSubject: string;
  originalQuery: string;
  botSummary: string;
  troubleshootingSteps: string[];
  articleReferences: string[];
  sessionReference: string;
  formattedDescription: string;
};

export type ChatMessage = {
  id: string;
  sender: MessageSender;
  type: MessageType;
  text: string;
  timestamp: string;
  steps?: string[];
  notes?: string[];
  articles?: RankedArticle[];
  followUpSuggestions?: string[];
  clarificationOptions?: ClarificationOption[];
  troubleshootingNode?: TroubleshootingNode;
  escalationSummary?: EscalationSummary;
  showFeedback?: boolean;
  feedbackGiven?: FeedbackStatus;
};

export type IntentDefinition = {
  id: IntentId;
  label: string;
  module: HrmsModuleId;
  keywords: string[];
  phrases: string[];
  articleIds: string[];
  responseTemplate: string;
  followUpSuggestions: string[];
  troubleshootingTreeId?: string;
  ambiguous?: boolean;
  clarificationPrompt?: string;
  clarificationOptions?: ClarificationOption[];
};

export type IntentDetectionResult = {
  intent: IntentId;
  confidence: number;
  matchedKeywords: string[];
  matchedPhrases: string[];
  moduleMatch: boolean;
  isAmbiguous: boolean;
};

export type DemoScenario = {
  id: string;
  code: "A" | "B" | "C" | "D" | "E" | "F";
  title: string;
  subtitle: string;
  contextModule: HrmsModuleId;
  contextSource: "help-center" | "hrms";
  initialQuery?: string;
  expectedOutcome: string;
};
