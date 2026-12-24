const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "was",
  "were",
  "am",
  "be",
  "been",
  "being",
  "i",
  "my",
  "me",
  "we",
  "our",
  "you",
  "your",
  "it",
  "its",
  "to",
  "of",
  "in",
  "on",
  "at",
  "for",
  "from",
  "with",
  "by",
  "about",
  "as",
  "can",
  "could",
  "would",
  "should",
  "do",
  "does",
  "did",
  "have",
  "has",
  "had",
  "how",
  "what",
  "why",
  "where",
  "when",
  "which",
  "who",
  "this",
  "that",
  "these",
  "those",
  "and",
  "or",
  "but",
  "if",
  "even",
  "though",
  "please",
  "help",
]);

const SYNONYM_MAP: Record<string, string> = {
  payslips: "payslip",
  salaryslip: "payslip",
  "salary slip": "payslip",
  paystub: "payslip",
  "pay stub": "payslip",
  "wage slip": "payslip",
  leaves: "leave",
  pto: "leave",
  vacation: "leave",
  "time off": "leave",
  dayoff: "leave",
  "day off": "leave",
  punches: "punch",
  punched: "punch",
  "clock in": "punch",
  "clock out": "punch",
  checkin: "punch",
  checkout: "punch",
  "check in": "punch",
  "check out": "punch",
  biometric: "punch",
  regularise: "regularize",
  regularisation: "regularization",
  correct: "regularize",
  fix: "regularize",
  wrong: "incorrect",
  mismatch: "incorrect",
  deduction: "deductions",
  tax: "deductions",
  tds: "deductions",
  pf: "deductions",
  reimbursements: "reimbursement",
  claims: "claim",
  expenses: "expense",
  account: "bank",
  ifsc: "bank",
  iban: "bank",
  details: "information",
  profile: "personal",
  address: "personal",
  phone: "personal",
};

export type NormalizeTextArgs = {
  input: string;
};

export const normalizeText = ({ input }: NormalizeTextArgs): string => {
  const lower = input
    .toLowerCase()
    .replaceAll(/['’]/g, "")
    .replaceAll(/[^a-z0-9\s]/g, " ")
    .replaceAll(/\s+/g, " ")
    .trim();

  const replacedPhrases = Object.entries(SYNONYM_MAP).reduce(
    (acc, [source, target]) => {
      if (source.includes(" ")) {
        return acc.replaceAll(source, target);
      }
      return acc;
    },
    lower
  );

  return replacedPhrases
    .split(" ")
    .map((token) => SYNONYM_MAP[token] ?? token)
    .join(" ")
    .trim();
};

export type TokenizeArgs = {
  input: string;
  removeStopWords?: boolean;
};

export const tokenizeText = ({
  input,
  removeStopWords = true,
}: TokenizeArgs): string[] => {
  const normalized = normalizeText({ input });
  if (!normalized) {
    return [];
  }

  const tokens = normalized.split(" ").filter(Boolean);
  if (!removeStopWords) {
    return Array.from(new Set(tokens));
  }

  return Array.from(new Set(tokens.filter((token) => !STOP_WORDS.has(token))));
};
