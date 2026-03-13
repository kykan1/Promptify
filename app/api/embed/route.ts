import { NextResponse } from "next/server";

import { generateEmbedding } from "@/lib/openai/embeddings";
import type { EmbeddingResponse } from "@/types";

type EmbedRequestBody = {
  text?: string;
};

export async function POST(request: Request): Promise<NextResponse<EmbeddingResponse | { error: string }>> {
  try {
    const body = (await request.json()) as EmbedRequestBody;

    if (typeof body.text !== "string" || body.text.trim().length === 0) {
      return NextResponse.json({ error: "Request body must include a non-empty 'text' string." }, { status: 400 });
    }

    const embedding = await generateEmbedding(body.text);

    return NextResponse.json({ embedding });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate embedding.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
