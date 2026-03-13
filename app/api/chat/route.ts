import { NextRequest } from "next/server";
import { lookupCachedPrompt } from "@/lib/cache/lookup";
import { saveNewPrompt } from "@/lib/cache/save";
import { generateMasterPrompt } from "@/lib/prompts/generator";
import { generateEmbedding } from "@/lib/openai/embeddings";
import { streamMasterPrompt } from "@/lib/ai/stream";
import type { Domain } from "@/types";

type Message = {
  role: "user" | "assistant" | "system";
  content: string;
};

type ChatRequestBody = {
  messages: Message[];
  domain?: Domain;
};

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ChatRequestBody;

    const messages = body.messages ?? [];
    const lastUserMessage = [...messages].reverse().find((m) => m.role === "user");
    const userIntent = lastUserMessage?.content?.trim() ?? "";
    const domain = body.domain ?? "coding";

    if (!userIntent) {
      return new Response(
        JSON.stringify({ error: "A user message is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const cachedPrompt = await lookupCachedPrompt(userIntent, domain);

    if (cachedPrompt) {
      return streamMasterPrompt({
        masterPrompt: cachedPrompt.masterPrompt,
        userIntent,
        promptId: cachedPrompt.id,
        cached: true,
        domain: cachedPrompt.domain,
      });
    }

    const masterPrompt = await generateMasterPrompt(userIntent, domain);
    const embedding = await generateEmbedding(userIntent);

    const savedPrompt = await saveNewPrompt(
      userIntent,
      domain,
      masterPrompt,
      embedding
    );

    return streamMasterPrompt({
      masterPrompt: savedPrompt.masterPrompt,
      userIntent,
      promptId: savedPrompt.id,
      cached: false,
      domain: savedPrompt.domain,
    });
  } catch (error) {
    console.error("Error in /api/chat:", error);
    return new Response(
      JSON.stringify({
        error:
          error instanceof Error
            ? error.message
            : "Failed to process chat request",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
