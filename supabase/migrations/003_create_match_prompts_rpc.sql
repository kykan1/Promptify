create or replace function public.match_prompts(
  query_embedding vector(1536),
  match_threshold float default 0.85,
  match_count int default 5,
  filter_domain text default null
)
returns table (
  id uuid,
  user_intent text,
  domain text,
  master_prompt text,
  usage_count int,
  rating float,
  success_score float,
  created_at timestamptz,
  similarity float,
  composite_score float
)
language sql
stable
as $$
  with scored_prompts as (
    select
      p.id,
      p.user_intent,
      p.domain,
      p.master_prompt,
      p.usage_count,
      p.rating,
      p.success_score,
      p.created_at,
      (1 - (p.embedding <=> query_embedding))::float as similarity,
      (
        (p.usage_count * 0.4) +
        (p.rating * 0.4) +
        (
          greatest(
            0,
            least(
              1,
              1 - (extract(epoch from (now() - p.created_at)) / 2592000)
            )
          ) * 0.2
        )
      )::float as composite_score
    from public.prompts p
    where (filter_domain is null or p.domain = filter_domain)
  )
  select
    sp.id,
    sp.user_intent,
    sp.domain,
    sp.master_prompt,
    sp.usage_count,
    sp.rating,
    sp.success_score,
    sp.created_at,
    sp.similarity,
    sp.composite_score
  from scored_prompts sp
  where sp.similarity >= match_threshold
  order by sp.similarity desc, sp.composite_score desc
  limit match_count;
$$;
