import "server-only";

import { getOpenAIClient } from "@/lib/openai";

const EMBEDDING_MODEL = "text-embedding-3-small";

export async function generateEmbedding(text: string): Promise<number[]> {
  const trimmedText = text.trim();

  if (!trimmedText) {
    throw new Error("Input text is required to generate an embedding.");
  }

  const openai = getOpenAIClient();
  const response = await openai.embeddings.create({
    model: EMBEDDING_MODEL,
    input: trimmedText,
  });

  const embedding = response.data[0]?.embedding;

  if (!embedding) {
    throw new Error("OpenAI did not return an embedding vector.");
  }

  return embedding;
}
