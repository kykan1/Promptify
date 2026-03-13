import { SCORING_WEIGHTS } from "@/lib/constants";
import type { Prompt } from "@/types";

export function computeCompositeScore(prompt: Prompt): number {
  const createdAt = new Date(prompt.createdAt);
  const ageInDays = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
  const maxAgeDays = 30;
  const recency = Math.max(0, Math.min(1, 1 - ageInDays / maxAgeDays));

  const score =
    prompt.usageCount * SCORING_WEIGHTS.usageCount +
    prompt.rating * SCORING_WEIGHTS.rating +
    recency * SCORING_WEIGHTS.recency;

  return score;
}
