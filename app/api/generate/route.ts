import { NextRequest, NextResponse } from "next/server";
import { lookupCachedPrompt } from "@/lib/cache/lookup";
import { saveNewPrompt } from "@/lib/cache/save";
import { generateMasterPrompt } from "@/lib/prompts/generator";
import { generateEmbedding } from "@/lib/openai/embeddings";
import type { Domain } from "@/types";

type GenerateRequestBody = {
  userIntent: string;
  domain: Domain;
};

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as GenerateRequestBody;

    if (!body.userIntent || typeof body.userIntent !== "string") {
      return NextResponse.json(
        { error: "userIntent is required and must be a string" },
        { status: 400 }
      );
    }

    if (!body.domain || typeof body.domain !== "string") {
      return NextResponse.json(
        { error: "domain is required and must be a string" },
        { status: 400 }
      );
    }

    const cachedPrompt = await lookupCachedPrompt(body.userIntent, body.domain);

    if (cachedPrompt) {
      return NextResponse.json({
        cached: true,
        promptId: cachedPrompt.id,
        masterPrompt: cachedPrompt.masterPrompt,
        domain: cachedPrompt.domain,
        usageCount: cachedPrompt.usageCount,
        rating: cachedPrompt.rating,
      });
    }

    const masterPrompt = await generateMasterPrompt(body.userIntent, body.domain);
    const embedding = await generateEmbedding(body.userIntent);

    const savedPrompt = await saveNewPrompt(
      body.userIntent,
      body.domain,
      masterPrompt,
      embedding
    );

    return NextResponse.json({
      cached: false,
      promptId: savedPrompt.id,
      masterPrompt: savedPrompt.masterPrompt,
      domain: savedPrompt.domain,
      usageCount: savedPrompt.usageCount,
      rating: savedPrompt.rating,
    });
  } catch (error) {
    console.error("Error in /api/generate:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate or retrieve prompt",
      },
      { status: 500 }
    );
  }
}
