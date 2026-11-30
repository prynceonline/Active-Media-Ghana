-- ACTIVE MEDIA GHANA.COM — Global News Intelligence
-- Adds an isolated RSS intake subsystem. Existing media tables and workflows are untouched.

create schema if not exists extensions;
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

create table if not exists public.media_news_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  site_url text not null check (site_url ~ '^https://'),
  feed_url text not null unique check (feed_url ~ '^https://'),
  region text not null default 'Ghana' check (region in ('Ghana','West Africa','Africa','Global','International agency','Official / primary source')),
  source_type text not null default 'Publisher' check (source_type in ('Publisher','News agency','Government / official','Research / data','Broadcaster','Other')),
  language text not null default 'en',
  is_active boolean not null default true,
  last_fetched_at timestamptz,
  last_status text,
  last_error text,
  etag text,
  last_modified text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.media_news_items (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.media_news_sources(id) on delete cascade,
  guid text,
  canonical_url text,
  title text not null,
  summary text,
  author text,
  published_at timestamptz,
  discovered_at timestamptz not null default now(),
  content_hash text not null,
  region text not null default 'Ghana' check (region in ('Ghana','West Africa','Africa','Global')),
  topic text not null default 'Other',
  review_status text not null default 'New lead' check (review_status in ('New lead','Needs verification','Ready for editor','Rejected / duplicate','Archived')),
  duplicate_of uuid references public.media_news_items(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  raw_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique(source_id, guid)
);

create table if not exists public.media_news_ingestion_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running' check (status in ('running','completed','partial','failed')),
  sources_checked integer not null default 0,
  items_seen integer not null default 0,
  items_inserted integer not null default 0,
  duplicates_flagged integer not null default 0,
  errors_count integer not null default 0,
  details jsonb not null default '{}'::jsonb
);

create index if not exists media_news_sources_active_idx on public.media_news_sources(is_active) where is_active;
create index if not exists media_news_items_discovered_idx on public.media_news_items(discovered_at desc);
create index if not exists media_news_items_review_idx on public.media_news_items(review_status, discovered_at desc);
create index if not exists media_news_items_hash_idx on public.media_news_items(content_hash);
create index if not exists media_news_items_source_idx on public.media_news_items(source_id, published_at desc);

alter table public.media_news_sources enable row level security;
alter table public.media_news_items enable row level security;
alter table public.media_news_ingestion_runs enable row level security;

drop policy if exists media_news_sources_staff_read on public.media_news_sources;
create policy media_news_sources_staff_read on public.media_news_sources
for select to authenticated using (public.media_has_role(array['admin','editor','producer']));

drop policy if exists media_news_sources_editors_manage on public.media_news_sources;
drop policy if exists media_news_sources_editors_insert on public.media_news_sources;
create policy media_news_sources_editors_insert on public.media_news_sources
for insert to authenticated with check (public.media_has_role(array['admin','editor']));

drop policy if exists media_news_sources_editors_update on public.media_news_sources;
create policy media_news_sources_editors_update on public.media_news_sources
for update to authenticated using (public.media_has_role(array['admin','editor']))
with check (public.media_has_role(array['admin','editor']));

drop policy if exists media_news_sources_editors_delete on public.media_news_sources;
create policy media_news_sources_editors_delete on public.media_news_sources
for delete to authenticated using (public.media_has_role(array['admin','editor']));

drop policy if exists media_news_items_staff_read on public.media_news_items;
create policy media_news_items_staff_read on public.media_news_items
for select to authenticated using (public.media_has_role(array['admin','editor','producer']));

drop policy if exists media_news_items_editors_update on public.media_news_items;
create policy media_news_items_editors_update on public.media_news_items
for update to authenticated using (public.media_has_role(array['admin','editor']))
with check (public.media_has_role(array['admin','editor']));

drop policy if exists media_news_runs_staff_read on public.media_news_ingestion_runs;
create policy media_news_runs_staff_read on public.media_news_ingestion_runs
for select to authenticated using (public.media_has_role(array['admin','editor']));

grant select, insert, update, delete on public.media_news_sources to authenticated;
grant select, update on public.media_news_items to authenticated;
grant select on public.media_news_ingestion_runs to authenticated;
grant all on public.media_news_sources, public.media_news_items, public.media_news_ingestion_runs to service_role;

create table if not exists public.media_news_ingest_lock (
  singleton boolean primary key default true check (singleton),
  locked_until timestamptz,
  lock_token uuid
);
insert into public.media_news_ingest_lock(singleton) values (true) on conflict (singleton) do nothing;
alter table public.media_news_ingest_lock enable row level security;
revoke all on public.media_news_ingest_lock from public, anon, authenticated;
grant all on public.media_news_ingest_lock to service_role;

create or replace function public.media_acquire_news_ingest_lock(p_token uuid)
returns boolean language sql security definer set search_path = ''
as $$
  with updated as (
    update public.media_news_ingest_lock
    set lock_token = p_token, locked_until = now() + interval '8 minutes'
    where singleton = true and (locked_until is null or locked_until < now())
    returning 1
  )
  select exists(select 1 from updated)
$$;
revoke all on function public.media_acquire_news_ingest_lock(uuid) from public, anon, authenticated;
grant execute on function public.media_acquire_news_ingest_lock(uuid) to service_role;

create or replace function public.media_release_news_ingest_lock(p_token uuid)
returns boolean language sql security definer set search_path = ''
as $$
  with updated as (
    update public.media_news_ingest_lock
    set lock_token = null, locked_until = null
    where singleton = true and lock_token = p_token
    returning 1
  )
  select exists(select 1 from updated)
$$;
revoke all on function public.media_release_news_ingest_lock(uuid) from public, anon, authenticated;
grant execute on function public.media_release_news_ingest_lock(uuid) to service_role;

create or replace function public.media_get_news_ingest_secret()
returns text language sql stable security definer set search_path = ''
as $$
  select decrypted_secret from vault.decrypted_secrets
  where name = 'media_news_ingest_secret'
  limit 1
$$;
revoke all on function public.media_get_news_ingest_secret() from public, anon, authenticated;
grant execute on function public.media_get_news_ingest_secret() to service_role;
