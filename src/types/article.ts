export type HrmsModuleId =
  | "help-center"
  | "attendance"
  | "leave"
  | "payroll"
  | "profile"
  | "expenses";

export type ArticleCategory =
  | "Attendance"
  | "Leave Management"
  | "Payroll"
  | "Employee Profile"
  | "Expenses";

export type ArticleContentBlock = {
  heading: string;
  body: string;
};

export type KnowledgeArticle = {
  id: string;
  title: string;
  description: string;
  category: ArticleCategory;
  subcategory: string;
  module: HrmsModuleId;
  tags: string[];
  status: "Published";
  updatedAt: string;
  readTimeMinutes: number;
  featured?: boolean;
  recent?: boolean;
  contentBlocks: ArticleContentBlock[];
  steps: string[];
  importantNotes: string[];
  relatedArticleIds: string[];
};

export type RankedArticle = {
  article: KnowledgeArticle;
  score: number;
  matchedSignals: string[];
  isCurrentModule?: boolean;
};

export type ArticleSearchScope = "global" | "module";

export type ArticleSearchMeta = {
  currentModule: HrmsModuleId;
  matchedInCurrentModule: number;
  matchedInOtherModules: number;
  scopeUsed: ArticleSearchScope;
  fallbackToGlobal: boolean;
};

export type ArticleSearchResponse = {
  data: RankedArticle[];
  meta: ArticleSearchMeta;
};
