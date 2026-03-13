import "server-only";

import { SIMILARITY_THRESHOLD } from "@/lib/constants";
import { getSupabaseClient } from "@/lib/supabase/server";
import type { Domain, MatchResult, Prompt } from "@/types";

type PromptRow = {
  id: string;
  user_intent: string;
  domain: Domain;
  master_prompt: string;
  embedding: number[];
  usage_count: number;
  rating: number;
  success_score: number;
  created_at: string;
};

type MatchRow = Omit<PromptRow, "embedding"> & {
  similarity: number;
  composite_score: number;
};

type MatchPromptsParams = {
  queryEmbedding: number[];
  matchThreshold?: number;
  matchCount?: number;
  filterDomain?: Domain;
};

type InsertPromptParams = {
  userIntent: string;
  domain: Domain;
  masterPrompt: string;
  embedding: number[];
};

function formatEmbeddingVector(embedding: number[]): string {
  return `[${embedding.join(",")}]`;
}

function mapPromptRow(row: PromptRow): Prompt {
  return {
    id: row.id,
    userIntent: row.user_intent,
    domain: row.domain,
    masterPrompt: row.master_prompt,
    embedding: row.embedding,
    usageCount: row.usage_count,
    rating: row.rating,
    successScore: row.success_score,
    createdAt: row.created_at,
  };
}

function mapMatchRow(row: MatchRow): MatchResult {
  return {
    id: row.id,
    userIntent: row.user_intent,
    domain: row.domain,
    masterPrompt: row.master_prompt,
    usageCount: row.usage_count,
    rating: row.rating,
    successScore: row.success_score,
    createdAt: row.created_at,
    similarity: row.similarity,
    compositeScore: row.composite_score,
  };
}

export async function matchPrompts({
  queryEmbedding,
  matchThreshold = SIMILARITY_THRESHOLD,
  matchCount = 5,
  filterDomain,
}: MatchPromptsParams): Promise<MatchResult[]> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase.rpc("match_prompts", {
    query_embedding: formatEmbeddingVector(queryEmbedding),
    match_threshold: matchThreshold,
    match_count: matchCount,
    filter_domain: filterDomain ?? null,
  });

  if (error) {
    throw new Error(`Failed to match prompts: ${error.message}`);
  }

  return ((data ?? []) as MatchRow[]).map(mapMatchRow);
}

export async function insertPrompt(params: InsertPromptParams): Promise<Prompt> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from("prompts")
    .insert({
      user_intent: params.userIntent,
      domain: params.domain,
      master_prompt: params.masterPrompt,
      embedding: formatEmbeddingVector(params.embedding),
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to insert prompt: ${error.message}`);
  }

  return mapPromptRow(data as PromptRow);
}

export async function updateUsageCount(promptId: string): Promise<void> {
  const supabase = getSupabaseClient();

  const { data: existing, error: fetchError } = await supabase
    .from("prompts")
    .select("usage_count")
    .eq("id", promptId)
    .single();

  if (fetchError) {
    throw new Error(`Failed to read usage count: ${fetchError.message}`);
  }

  const nextUsageCount = (existing?.usage_count ?? 0) + 1;

  const { error: updateError } = await supabase
    .from("prompts")
    .update({ usage_count: nextUsageCount })
    .eq("id", promptId);

  if (updateError) {
    throw new Error(`Failed to update usage count: ${updateError.message}`);
  }
}

export async function updateRating(promptId: string, rating: number): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await supabase
    .from("prompts")
    .update({ rating })
    .eq("id", promptId);

  if (error) {
    throw new Error(`Failed to update rating: ${error.message}`);
  }
}

export async function updatePromptRating(
  promptId: string,
  ratingValue: number
): Promise<void> {
  const supabase = getSupabaseClient();

  const { data: existing, error: fetchError } = await supabase
    .from("prompts")
    .select("rating, usage_count, created_at")
    .eq("id", promptId)
    .single();

  if (fetchError) {
    throw new Error(`Failed to read prompt: ${fetchError.message}`);
  }

  const oldRating = existing?.rating ?? 0;
  const usageCount = existing?.usage_count ?? 1;

  const newRating = ((oldRating * usageCount) + ratingValue) / (usageCount + 1);

  const createdAt = new Date(existing?.created_at ?? Date.now());
  const ageInDays = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
  const maxAgeDays = 30;
  const recency = Math.max(0, Math.min(1, 1 - ageInDays / maxAgeDays));

  const successScore = (usageCount * 0.4) + (newRating * 0.4) + (recency * 0.2);

  const { error: updateError } = await supabase
    .from("prompts")
    .update({
      rating: newRating,
      success_score: successScore,
    })
    .eq("id", promptId);

  if (updateError) {
    throw new Error(`Failed to update rating: ${updateError.message}`);
  }
}
