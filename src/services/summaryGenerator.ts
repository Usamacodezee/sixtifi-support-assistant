import type { HrmsModuleId, RankedArticle } from "@/types/article";
import type { EscalationSummary, IntentId } from "@/types/assistant";

const MODULE_TO_CATEGORY: Record<HrmsModuleId, string> = {
  "help-center": "General HR Support",
  attendance: "Attendance & Shifts",
  leave: "Leave Management",
  payroll: "Payroll & Tax",
  profile: "Employee Profile & Bank",
  expenses: "Expenses & Reimbursements",
};

export type GenerateSummaryArgs = {
  originalQuery: string;
  intent: IntentId;
  currentModule: HrmsModuleId;
  troubleshootingSteps: string[];
  retrievedArticles: RankedArticle[];
  sessionReference: string;
};

export const generateEscalationSummary = ({
  originalQuery,
  intent,
  currentModule,
  troubleshootingSteps,
  retrievedArticles,
  sessionReference,
}: GenerateSummaryArgs): EscalationSummary => {
  const isHardware =
    originalQuery.toLowerCase().includes("biometric") ||
    originalQuery.toLowerCase().includes("server") ||
    originalQuery.toLowerCase().includes("sync");

  const suggestedCategory = isHardware
    ? "IT & Biometric Hardware"
    : MODULE_TO_CATEGORY[currentModule];

  const suggestedPriority =
    currentModule === "payroll" || isHardware ? "High" : "Medium";

  const cleanQuery = originalQuery.trim() || "Employee HRMS Support Request";
  const suggestedSubject =
    cleanQuery.length > 72 ? `${cleanQuery.slice(0, 69)}...` : cleanQuery;

  const botSummary =
    intent === "UNKNOWN"
      ? `Employee asked "${cleanQuery}". No reliable Knowledge Base article matched this request, so human support review is recommended.`
      : `Employee reported "${cleanQuery}" (detected intent: ${intent}). Self-service guidance did not fully resolve the issue.`;

  const stepsList =
    troubleshootingSteps.length > 0
      ? troubleshootingSteps
      : ["Reviewed Knowledge Base guidance; employee requested human assistance."];

  const articleRefs =
    retrievedArticles.length > 0
      ? retrievedArticles.map(
          ({ article }) => `${article.title} (${article.id})`
        )
      : ["No matching Knowledge Base articles"];

  const formattedDescription = [
    "Issue:",
    cleanQuery,
    "",
    "Bot Summary:",
    botSummary,
    "",
    "Troubleshooting:",
    ...stepsList.map((step, index) => `${index + 1}. ${step}`),
    "",
    "Knowledge Base:",
    ...articleRefs.map((ref) => `- ${ref}`),
    "",
    "Conversation:",
    sessionReference,
  ].join("\n");

  return {
    suggestedCategory,
    suggestedPriority,
    suggestedSubject,
    originalQuery: cleanQuery,
    botSummary,
    troubleshootingSteps: stepsList,
    articleReferences: articleRefs,
    sessionReference,
    formattedDescription,
  };
};
