import type { HrmsModuleId, KnowledgeArticle, RankedArticle } from "@/types/article";
import { normalizeText, tokenizeText } from "./textNormalization";

export const RELEVANCE_WEIGHTS = {
  EXACT_TITLE_MATCH: 40,
  TITLE_KEYWORD_MATCH: 25,
  TAG_MATCH: 15,
  DESCRIPTION_MATCH: 10,
  CONTENT_MATCH: 10,
  CATEGORY_MATCH: 12,
  CURRENT_MODULE_MATCH: 10,
} as const;

export const MIN_ARTICLE_RELEVANCE_SCORE = 20;

export type ScoreArticleArgs = {
  article: KnowledgeArticle;
  query: string;
  currentModule?: HrmsModuleId;
};

export const scoreArticleRelevance = ({
  article,
  query,
  currentModule,
}: ScoreArticleArgs): RankedArticle => {
  const normalizedQuery = normalizeText({ input: query });
  const queryTokens = tokenizeText({ input: query });

  if (!normalizedQuery || !queryTokens.length) {
    return { article, score: 0, matchedSignals: [] };
  }

  const normalizedTitle = normalizeText({ input: article.title });
  const normalizedCategory = normalizeText({
    input: `${article.category} ${article.subcategory}`,
  });
  const normalizedTags = article.tags.map((tag) => normalizeText({ input: tag }));
  const normalizedContent = normalizeText({
    input: [
      ...article.contentBlocks.map((block) => `${block.heading} ${block.body}`),
      ...article.steps,
      ...article.importantNotes,
    ].join(" "),
  });

  const matchedSignals: string[] = [];
  let totalScore = 0;

  if (normalizedTitle === normalizedQuery || normalizedTitle.includes(normalizedQuery)) {
    totalScore += RELEVANCE_WEIGHTS.EXACT_TITLE_MATCH;
    matchedSignals.push("Exact title match");
  }

  const titleTokens = new Set(tokenizeText({ input: article.title }));
  const matchedTitleTokens = queryTokens.filter((token) => titleTokens.has(token));
  if (matchedTitleTokens.length > 0) {
    totalScore += matchedTitleTokens.length * RELEVANCE_WEIGHTS.TITLE_KEYWORD_MATCH;
    matchedSignals.push(`Title keywords (${matchedTitleTokens.join(", ")})`);
  }

  const matchedTags = normalizedTags.filter((tag) =>
    queryTokens.some((token) => tag.includes(token) || token.includes(tag))
  );
  if (matchedTags.length > 0) {
    totalScore += matchedTags.length * RELEVANCE_WEIGHTS.TAG_MATCH;
    matchedSignals.push(`Tags (${matchedTags.slice(0, 3).join(", ")})`);
  }

  const descriptionTokens = new Set(tokenizeText({ input: article.description }));
  const matchedDescTokens = queryTokens.filter((token) => descriptionTokens.has(token));
  if (matchedDescTokens.length > 0) {
    totalScore += matchedDescTokens.length * RELEVANCE_WEIGHTS.DESCRIPTION_MATCH;
    matchedSignals.push("Description match");
  }

  const categoryMatch = queryTokens.some((token) => normalizedCategory.includes(token));
  if (categoryMatch) {
    totalScore += RELEVANCE_WEIGHTS.CATEGORY_MATCH;
    matchedSignals.push("Category match");
  }

  const contentTokens = new Set(tokenizeText({ input: normalizedContent }));
  const matchedContentTokens = queryTokens.filter((token) => contentTokens.has(token));
  if (matchedContentTokens.length > 0) {
    totalScore += Math.min(matchedContentTokens.length, 3) * RELEVANCE_WEIGHTS.CONTENT_MATCH;
    matchedSignals.push("Content match");
  }

  if (
    currentModule &&
    currentModule !== "help-center" &&
    article.module === currentModule &&
    totalScore > 0
  ) {
    totalScore += RELEVANCE_WEIGHTS.CURRENT_MODULE_MATCH;
    matchedSignals.push(`Active module (${currentModule})`);
  }

  return {
    article,
    score: totalScore,
    matchedSignals,
  };
};
