create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

create table if not exists public.prompts (
  id uuid primary key default gen_random_uuid(),
  user_intent text not null,
  domain text not null check (domain in (
    'legal',
    'coding',
    'marketing',
    'startup',
    'academic',
    'contracts',
    'resume',
    'product'
  )),
  master_prompt text not null,
  embedding vector(1536) not null,
  usage_count integer not null default 0,
  rating double precision not null default 0,
  success_score double precision not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists prompts_embedding_hnsw_idx
  on public.prompts
  using hnsw (embedding vector_cosine_ops);

create index if not exists prompts_domain_gin_idx
  on public.prompts
  using gin (domain gin_trgm_ops);
