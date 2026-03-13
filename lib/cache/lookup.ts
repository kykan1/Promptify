import "server-only";

import { generateEmbedding } from "@/lib/openai/embeddings";
import { matchPrompts, updateUsageCount } from "@/lib/supabase/queries";
import { SIMILARITY_THRESHOLD } from "@/lib/constants";
import type { Domain, Prompt } from "@/types";

export async function lookupCachedPrompt(
  userIntent: string,
  domain?: Domain
): Promise<Prompt | null> {
  const embedding = await generateEmbedding(userIntent);

  const matches = await matchPrompts({
    queryEmbedding: embedding,
    matchThreshold: SIMILARITY_THRESHOLD,
    matchCount: 1,
    filterDomain: domain,
  });

  if (matches.length === 0) {
    return null;
  }

  const topMatch = matches[0];

  if (topMatch.similarity < SIMILARITY_THRESHOLD) {
    return null;
  }

  await updateUsageCount(topMatch.id);

  return {
    id: topMatch.id,
    userIntent: topMatch.userIntent,
    domain: topMatch.domain,
    masterPrompt: topMatch.masterPrompt,
    embedding: [],
    usageCount: topMatch.usageCount + 1,
    rating: topMatch.rating,
    successScore: topMatch.successScore,
    createdAt: topMatch.createdAt,
  };
}
