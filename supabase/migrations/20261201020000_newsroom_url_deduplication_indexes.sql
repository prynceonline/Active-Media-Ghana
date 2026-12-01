-- Improve newsroom URL deduplication and ingestion history lookups.
-- Non-destructive: adds indexes only; existing rows and workflows are preserved.
create index if not exists media_news_items_canonical_url_idx
  on public.media_news_items (canonical_url)
  where canonical_url is not null;

create index if not exists media_news_ingestion_runs_started_at_idx
  on public.media_news_ingestion_runs (started_at desc);
