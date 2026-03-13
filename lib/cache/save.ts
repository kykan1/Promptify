import "server-only";

import { insertPrompt } from "@/lib/supabase/queries";
import type { Domain, Prompt } from "@/types";

export async function saveNewPrompt(
  userIntent: string,
  domain: Domain,
  masterPrompt: string,
  embedding: number[]
): Promise<Prompt> {
  const prompt = await insertPrompt({
    userIntent,
    domain,
    masterPrompt,
    embedding,
  });

  return prompt;
}
