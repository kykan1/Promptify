import "server-only";

import { getOpenAIClient } from "@/lib/openai";
import { getMetaPromptTemplate } from "@/lib/prompts/templates";
import type { Domain } from "@/types";

const GENERATION_MODEL = "gpt-4o-mini";

export async function generateMasterPrompt(
  userIntent: string,
  domain: Domain
): Promise<string> {
  const openai = getOpenAIClient();
  const metaPrompt = getMetaPromptTemplate(domain, userIntent);

  const response = await openai.chat.completions.create({
    model: GENERATION_MODEL,
    messages: [
      {
        role: "system",
        content:
          "You are an expert prompt engineer. Generate master prompts that are clear, comprehensive, and highly effective.",
      },
      {
        role: "user",
        content: metaPrompt,
      },
    ],
    temperature: 0.7,
    max_tokens: 1500,
  });

  const masterPrompt = response.choices[0]?.message?.content?.trim();

  if (!masterPrompt) {
    throw new Error("Failed to generate master prompt from GPT-4o-mini");
  }

  return masterPrompt;
}
