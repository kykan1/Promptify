import "server-only";

import { openai } from "@ai-sdk/openai";
import { streamText, StreamData } from "ai";

const STREAMING_MODEL = "gpt-4o";

type StreamMasterPromptParams = {
  masterPrompt: string;
  userIntent: string;
  promptId: string;
  cached: boolean;
  domain: string;
};

export async function streamMasterPrompt({
  masterPrompt,
  userIntent,
  promptId,
  cached,
  domain,
}: StreamMasterPromptParams) {
  const data = new StreamData();

  data.append({
    promptId,
    cached,
    domain,
  });

  const result = await streamText({
    model: openai(STREAMING_MODEL),
    system: masterPrompt,
    prompt: userIntent,
    temperature: 0.7,
    maxTokens: 2000,
    onFinish() {
      data.close();
    },
  });

  return result.toDataStreamResponse({ data });
}
