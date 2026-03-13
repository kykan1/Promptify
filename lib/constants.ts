export const SIMILARITY_THRESHOLD = 0.85;

export const SCORING_WEIGHTS = {
  usageCount: 0.4,
  rating: 0.4,
  recency: 0.2,
} as const;

export const DOMAIN_LIST = [
  "legal",
  "coding",
  "marketing",
  "startup",
  "academic",
  "contracts",
  "resume",
  "product",
] as const;
