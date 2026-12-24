import { INTENT_DEFINITIONS } from "@/data/intents";
import type { HrmsModuleId } from "@/types/article";
import type { IntentDefinition, IntentDetectionResult } from "@/types/assistant";
import { normalizeText, tokenizeText } from "@/utils/textNormalization";

const INFRASTRUCTURE_FALLBACK_TERMS = [
  "server",
  "syncing",
  "sync",
  "hardware",
  "network",
  "firmware",
  "vpn",
  "wifi",
];

export type DetectIntentArgs = {
  query: string;
  currentModule: HrmsModuleId;
};

export const detectIntent = ({
  query,
  currentModule,
}: DetectIntentArgs): IntentDetectionResult => {
  const normalizedQuery = normalizeText({ input: query });
  const queryTokens = tokenizeText({ input: query });
  const rawLower = query.toLowerCase();

  if (!normalizedQuery || !queryTokens.length) {
    return {
      intent: "UNKNOWN",
      confidence: 0,
      matchedKeywords: [],
      matchedPhrases: [],
      moduleMatch: false,
      isAmbiguous: false,
    };
  }

  const hasInfrastructureTerm = INFRASTRUCTURE_FALLBACK_TERMS.some((term) =>
    rawLower.includes(term)
  );
  if (hasInfrastructureTerm) {
    return {
      intent: "UNKNOWN",
      confidence: 12,
      matchedKeywords: [],
      matchedPhrases: [],
      moduleMatch: false,
      isAmbiguous: false,
    };
  }

  let bestScore = 0;
  let bestIntent: IntentDefinition | null = null;
  let bestKeywords: string[] = [];
  let bestPhrases: string[] = [];

  for (const definition of INTENT_DEFINITIONS) {
    const matchedPhrases = definition.phrases.filter((phrase) => {
      const normalizedPhrase = normalizeText({ input: phrase });
      return (
        normalizedQuery.includes(normalizedPhrase) ||
        rawLower.includes(phrase.toLowerCase())
      );
    });

    const matchedKeywords = definition.keywords.filter((keyword) => {
      const normalizedKeyword = normalizeText({ input: keyword });
      return queryTokens.some(
        (token) =>
          token === normalizedKeyword ||
          token.includes(normalizedKeyword) ||
          normalizedKeyword.includes(token)
      );
    });

    const moduleMatch =
      currentModule !== "help-center" && definition.module === currentModule;

    let score =
      matchedPhrases.length * 45 + matchedKeywords.length * 16 + (moduleMatch ? 8 : 0);

    if (definition.ambiguous && matchedPhrases.length > 0) {
      score += 35;
    }

    if (score > bestScore) {
      bestScore = score;
      bestIntent = definition;
      bestKeywords = matchedKeywords;
      bestPhrases = matchedPhrases;
    }
  }

  if (!bestIntent || bestScore < 20) {
    return {
      intent: "UNKNOWN",
      confidence: Math.min(bestScore, 19),
      matchedKeywords: [],
      matchedPhrases: [],
      moduleMatch: false,
      isAmbiguous: false,
    };
  }

  return {
    intent: bestIntent.id,
    confidence: Math.min(bestScore, 100),
    matchedKeywords: bestKeywords,
    matchedPhrases: bestPhrases,
    moduleMatch:
      currentModule !== "help-center" && bestIntent.module === currentModule,
    isAmbiguous: Boolean(bestIntent.ambiguous),
  };
};

export const getIntentDefinition = (
  intentId: IntentDetectionResult["intent"]
): IntentDefinition | undefined =>
  INTENT_DEFINITIONS.find((definition) => definition.id === intentId);
