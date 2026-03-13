import type { DOMAIN_LIST } from "@/lib/constants";

export type Domain = (typeof DOMAIN_LIST)[number];

export type Prompt = {
  id: string;
  userIntent: string;
  domain: Domain;
  masterPrompt: string;
  embedding: number[];
  usageCount: number;
  rating: number;
  successScore: number;
  createdAt: string;
};

export type EmbeddingResponse = {
  embedding: number[];
};

export type MatchResult = {
  id: string;
  userIntent: string;
  domain: Domain;
  masterPrompt: string;
  usageCount: number;
  rating: number;
  successScore: number;
  createdAt: string;
  similarity: number;
  compositeScore: number;
};
