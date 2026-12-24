import type { HrmsModuleId, RankedArticle } from "@/types/article";
import type {
  ClarificationOption,
  EscalationSummary,
  IntentDetectionResult,
} from "@/types/assistant";
import { searchArticles } from "./articleSearch";
import { detectIntent, getIntentDefinition } from "./intentDetection";
import { generateEscalationSummary } from "./summaryGenerator";

export type EngineResponse = {
  kind: "clarification" | "answer" | "no_match";
  detection: IntentDetectionResult;
  text: string;
  steps?: string[];
  notes?: string[];
  articles: RankedArticle[];
  followUpSuggestions: string[];
  clarificationOptions?: ClarificationOption[];
  troubleshootingTreeId?: string;
  escalationSummary?: EscalationSummary;
};

export type ProcessQueryArgs = {
  query: string;
  currentModule: HrmsModuleId;
  sessionReference: string;
  overrideIntent?: IntentDetectionResult["intent"];
};

export const processEmployeeQuery = ({
  query,
  currentModule,
  sessionReference,
  overrideIntent,
}: ProcessQueryArgs): EngineResponse => {
  const detection = overrideIntent
    ? {
        intent: overrideIntent,
        confidence: 95,
        matchedKeywords: ["clarification"],
        matchedPhrases: [],
        moduleMatch: true,
        isAmbiguous: false,
      }
    : detectIntent({ query, currentModule });

  const intentDef = getIntentDefinition(detection.intent);

  if (detection.isAmbiguous && intentDef?.clarificationOptions) {
    return {
      kind: "clarification",
      detection,
      text:
        intentDef.clarificationPrompt ??
        "I can help you with that. What exactly is happening?",
      articles: [],
      followUpSuggestions: [],
      clarificationOptions: intentDef.clarificationOptions,
    };
  }

  const articles = searchArticles({
    query,
    currentModule,
    preferredArticleIds: intentDef?.articleIds ?? [],
    limit: 3,
  });

  if (detection.intent === "UNKNOWN" || articles.length === 0) {
    const escalationSummary = generateEscalationSummary({
      originalQuery: query,
      intent: "UNKNOWN",
      currentModule,
      troubleshootingSteps: [
        "Searched Sixtifi Knowledge Base — no reliable matching article found.",
      ],
      retrievedArticles: [],
      sessionReference,
    });

    return {
      kind: "no_match",
      detection,
      text: "I couldn't find a reliable Knowledge Base article for that specific question. I can connect you with our support team and prefill a support request with your question so you don't have to repeat it.",
      articles: [],
      followUpSuggestions: [],
      escalationSummary,
    };
  }

  const primaryArticle = articles[0]?.article;
  const responseText =
    intentDef?.responseTemplate ??
    `Here is what I found in the Sixtifi Help Center for "${primaryArticle?.title ?? query}".`;

  return {
    kind: "answer",
    detection,
    text: responseText,
    steps: primaryArticle?.steps ?? [],
    notes: primaryArticle?.importantNotes ?? [],
    articles,
    followUpSuggestions: intentDef?.followUpSuggestions ?? [],
    troubleshootingTreeId: intentDef?.troubleshootingTreeId,
  };
};
