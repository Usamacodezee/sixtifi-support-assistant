import { KNOWLEDGE_ARTICLES } from "@/data/articles";
import type { HrmsModuleId, KnowledgeArticle, RankedArticle } from "@/types/article";
import {
  MIN_ARTICLE_RELEVANCE_SCORE,
  scoreArticleRelevance,
} from "@/utils/relevanceScoring";

export type SearchArticlesArgs = {
  query: string;
  currentModule?: HrmsModuleId;
  preferredArticleIds?: string[];
  limit?: number;
  minScore?: number;
};

export const searchArticles = ({
  query,
  currentModule,
  preferredArticleIds = [],
  limit = 3,
  minScore = MIN_ARTICLE_RELEVANCE_SCORE,
}: SearchArticlesArgs): RankedArticle[] => {
  const preferredSet = new Set(preferredArticleIds);

  const ranked = KNOWLEDGE_ARTICLES.map((article) => {
    const scored = scoreArticleRelevance({ article, query, currentModule });
    const intentBoost = preferredSet.has(article.id) && scored.score > 0 ? 18 : 0;
    return {
      ...scored,
      score: scored.score + intentBoost,
      matchedSignals:
        intentBoost > 0
          ? [...scored.matchedSignals, "Intent mapping"]
          : scored.matchedSignals,
    };
  })
    .filter((entry) => entry.score >= minScore)
    .sort((a, b) => b.score - a.score);

  if (ranked.length === 0 && preferredArticleIds.length > 0) {
    return preferredArticleIds
      .map((id) => KNOWLEDGE_ARTICLES.find((article) => article.id === id))
      .filter((article): article is KnowledgeArticle => Boolean(article))
      .slice(0, limit)
      .map((article) => ({
        article,
        score: 35,
        matchedSignals: ["Intent direct mapping"],
      }));
  }

  return ranked.slice(0, limit);
};

export const getArticleById = (id: string): KnowledgeArticle | undefined =>
  KNOWLEDGE_ARTICLES.find((article) => article.id === id);

export const getArticlesByModule = (module: HrmsModuleId): KnowledgeArticle[] => {
  if (module === "help-center") {
    return KNOWLEDGE_ARTICLES;
  }
  return KNOWLEDGE_ARTICLES.filter((article) => article.module === module);
};
