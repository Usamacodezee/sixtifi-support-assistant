import { KNOWLEDGE_ARTICLES } from "@/data/articles";
import type {
  ArticleSearchResponse,
  ArticleSearchScope,
  HrmsModuleId,
  KnowledgeArticle,
  RankedArticle,
} from "@/types/article";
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
  scope?: ArticleSearchScope;
};

export const searchArticlesWithMeta = ({
  query,
  currentModule = "help-center",
  preferredArticleIds = [],
  limit = 6,
  minScore = MIN_ARTICLE_RELEVANCE_SCORE,
  scope = "global",
}: SearchArticlesArgs): ArticleSearchResponse => {
  const preferredSet = new Set(preferredArticleIds);
  const hasSpecificModule = currentModule !== "help-center";

  const scorePool = (pool: KnowledgeArticle[]): RankedArticle[] =>
    pool
      .map((article) => {
        const scored = scoreArticleRelevance({ article, query, currentModule });
        const intentBoost =
          preferredSet.has(article.id) && scored.score > 0 ? 18 : 0;
        const isCurrentModule =
          !hasSpecificModule || article.module === currentModule;

        return {
          ...scored,
          score: scored.score + intentBoost,
          isCurrentModule,
          matchedSignals:
            intentBoost > 0
              ? [...scored.matchedSignals, "Intent mapping"]
              : scored.matchedSignals,
        };
      })
      .filter((entry) => entry.score >= minScore)
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        return Number(Boolean(b.isCurrentModule)) - Number(Boolean(a.isCurrentModule));
      });

  const moduleOnlyPool = hasSpecificModule
    ? KNOWLEDGE_ARTICLES.filter((article) => article.module === currentModule)
    : KNOWLEDGE_ARTICLES;

  if (scope === "module" && hasSpecificModule) {
    const moduleHits = scorePool(moduleOnlyPool);
    if (moduleHits.length > 0) {
      return {
        data: moduleHits.slice(0, limit),
        meta: {
          currentModule,
          matchedInCurrentModule: moduleHits.length,
          matchedInOtherModules: 0,
          scopeUsed: "module",
          fallbackToGlobal: false,
        },
      };
    }

    const globalFallback = scorePool(KNOWLEDGE_ARTICLES);
    return {
      data: globalFallback.slice(0, limit),
      meta: {
        currentModule,
        matchedInCurrentModule: 0,
        matchedInOtherModules: globalFallback.length,
        scopeUsed: "global",
        fallbackToGlobal: globalFallback.length > 0,
      },
    };
  }

  const globalHits = scorePool(KNOWLEDGE_ARTICLES);
  const matchedInCurrentModule = globalHits.filter(
    (item) => item.isCurrentModule
  ).length;
  const matchedInOtherModules = globalHits.length - matchedInCurrentModule;

  return {
    data: globalHits.slice(0, limit),
    meta: {
      currentModule,
      matchedInCurrentModule,
      matchedInOtherModules,
      scopeUsed: "global",
      fallbackToGlobal:
        hasSpecificModule &&
        matchedInCurrentModule === 0 &&
        matchedInOtherModules > 0,
    },
  };
};

export const searchArticles = ({
  query,
  currentModule,
  preferredArticleIds = [],
  limit = 3,
  minScore = MIN_ARTICLE_RELEVANCE_SCORE,
}: SearchArticlesArgs): RankedArticle[] => {
  const { data } = searchArticlesWithMeta({
    query,
    currentModule,
    preferredArticleIds,
    limit,
    minScore,
    scope: "global",
  });

  if (data.length === 0 && preferredArticleIds.length > 0) {
    return preferredArticleIds
      .map((id) => KNOWLEDGE_ARTICLES.find((article) => article.id === id))
      .filter((article): article is KnowledgeArticle => Boolean(article))
      .slice(0, limit)
      .map((article) => ({
        article,
        score: 35,
        isCurrentModule:
          !currentModule ||
          currentModule === "help-center" ||
          article.module === currentModule,
        matchedSignals: ["Intent direct mapping"],
      }));
  }

  return data;
};

export const getArticleById = (id: string): KnowledgeArticle | undefined =>
  KNOWLEDGE_ARTICLES.find((article) => article.id === id);

export const getArticlesByModule = (module: HrmsModuleId): KnowledgeArticle[] => {
  if (module === "help-center") {
    return KNOWLEDGE_ARTICLES;
  }
  return KNOWLEDGE_ARTICLES.filter((article) => article.module === module);
};
