create table if not exists public.media_news_source_candidates (
  id uuid primary key default gen_random_uuid(),
  publisher_name text not null check (length(trim(publisher_name)) between 2 and 160),
  site_url text not null,
  feed_url text not null,
  source_type text not null default 'Publisher',
  region text not null default 'Ghana',
  language text not null default 'en',
  topic_tags text[] not null default '{}',
  discovery_method text not null default 'manual'
    check (discovery_method in ('manual','official_site','publisher_directory','other')),
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','failed')),
  permission_status text not null default 'unknown'
    check (permission_status in ('unknown','link_only_reviewed','permission_confirmed','restricted','denied')),
  editorial_status text not null default 'pending_review'
    check (editorial_status in ('pending_review','approved','rejected')),
  verification_notes text,
  feed_verified_at timestamptz,
  last_checked_at timestamptz,
  promoted_source_id uuid references public.media_news_sources(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists media_news_source_candidates_feed_url_uq
  on public.media_news_source_candidates (lower(feed_url));
create index if not exists media_news_source_candidates_review_idx
  on public.media_news_source_candidates (editorial_status, verification_status, permission_status);
create index if not exists media_news_source_candidates_region_idx
  on public.media_news_source_candidates (region);

alter table public.media_news_source_candidates enable row level security;

drop policy if exists "media_news_candidates_read_staff" on public.media_news_source_candidates;
create policy "media_news_candidates_read_staff"
  on public.media_news_source_candidates for select to authenticated
  using (public.media_has_role(array['admin','editor','producer']::text[]));

drop policy if exists "media_news_candidates_insert_editors" on public.media_news_source_candidates;
create policy "media_news_candidates_insert_editors"
  on public.media_news_source_candidates for insert to authenticated
  with check (public.media_has_role(array['admin','editor']::text[]));

drop policy if exists "media_news_candidates_update_editors" on public.media_news_source_candidates;
create policy "media_news_candidates_update_editors"
  on public.media_news_source_candidates for update to authenticated
  using (public.media_has_role(array['admin','editor']::text[]))
  with check (public.media_has_role(array['admin','editor']::text[]));

drop policy if exists "media_news_candidates_delete_admins" on public.media_news_source_candidates;
create policy "media_news_candidates_delete_admins"
  on public.media_news_source_candidates for delete to authenticated
  using (public.media_has_role(array['admin']::text[]));

comment on table public.media_news_source_candidates is
  'Private editorial registry for discovered RSS/Atom source candidates. Candidates are never ingested until verified, rights-reviewed, approved, and promoted to media_news_sources.';
comment on column public.media_news_source_candidates.permission_status is
  'Reuse clearance: unknown, link_only_reviewed, permission_confirmed, restricted, or denied. Not a legal determination.';
