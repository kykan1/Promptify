import { config } from "dotenv";
import { resolve, join } from "path";
import { readFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";
import OpenAI from "openai";

config({ path: resolve(process.cwd(), ".env.local") });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const openaiKey = process.env.OPENAI_API_KEY;

if (!supabaseUrl || !supabaseKey || !openaiKey) {
  console.error("Missing required environment variables:");
  console.error("- SUPABASE_URL:", !!supabaseUrl);
  console.error("- SUPABASE_SERVICE_ROLE_KEY:", !!supabaseKey);
  console.error("- OPENAI_API_KEY:", !!openaiKey);
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const openai = new OpenAI({ apiKey: openaiKey });

type SeedPrompt = {
  user_intent: string;
  domain: string;
  master_prompt: string;
};

const DOMAINS = [
  "legal",
  "coding",
  "marketing",
  "startup",
  "academic",
  "contracts",
  "resume",
  "product",
];

async function generateEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return response.data[0].embedding;
}

async function checkIfPromptExists(userIntent: string, domain: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("prompts")
    .select("id")
    .eq("user_intent", userIntent)
    .eq("domain", domain)
    .maybeSingle();

  if (error) {
    console.error(`Error checking prompt existence: ${error.message}`);
    return false;
  }

  return !!data;
}

async function insertPrompt(prompt: SeedPrompt, embedding: number[]): Promise<void> {
  const { error } = await supabase.from("prompts").insert({
    user_intent: prompt.user_intent,
    domain: prompt.domain,
    master_prompt: prompt.master_prompt,
    embedding: `[${embedding.join(",")}]`,
  });

  if (error) {
    throw new Error(`Failed to insert prompt: ${error.message}`);
  }
}

async function seedDomain(domain: string): Promise<void> {
  console.log(`\n📦 Seeding domain: ${domain}`);

  const filePath = join(process.cwd(), "scripts", "seed-data", `${domain}.json`);
  const fileContent = readFileSync(filePath, "utf-8");
  const prompts: SeedPrompt[] = JSON.parse(fileContent);

  console.log(`   Found ${prompts.length} prompts in ${domain}.json`);

  let inserted = 0;
  let skipped = 0;

  for (const prompt of prompts) {
    const exists = await checkIfPromptExists(prompt.user_intent, prompt.domain);

    if (exists) {
      console.log(`   ⏭️  Skipped: "${prompt.user_intent.slice(0, 50)}..." (already exists)`);
      skipped++;
      continue;
    }

    console.log(`   🔄 Generating embedding for: "${prompt.user_intent.slice(0, 50)}..."`);
    const embedding = await generateEmbedding(prompt.user_intent);

    console.log(`   💾 Inserting prompt...`);
    await insertPrompt(prompt, embedding);

    inserted++;
    console.log(`   ✅ Inserted: "${prompt.user_intent.slice(0, 50)}..."`);

    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  console.log(`   📊 Domain summary: ${inserted} inserted, ${skipped} skipped`);
}

async function main() {
  console.log("🚀 Starting seed process...\n");

  let totalInserted = 0;
  let totalSkipped = 0;

  for (const domain of DOMAINS) {
    try {
      await seedDomain(domain);
      const filePath = join(process.cwd(), "scripts", "seed-data", `${domain}.json`);
      const fileContent = readFileSync(filePath, "utf-8");
      const prompts: SeedPrompt[] = JSON.parse(fileContent);
      
      const inserted = prompts.length;
      totalInserted += inserted;
    } catch (error) {
      console.error(`\n❌ Error seeding ${domain}:`, error);
      process.exit(1);
    }
  }

  console.log("\n✅ Seed process complete!");
  console.log(`📊 Total: ${totalInserted} prompts processed across ${DOMAINS.length} domains`);
}

main().catch((error) => {
  console.error("\n❌ Fatal error:", error);
  process.exit(1);
});
