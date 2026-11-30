-- Editorial image metadata for public newsroom stories.
-- Additive only: existing articles and publishing permissions are preserved.
alter table public.news_articles
  add column if not exists thumbnail_url text,
  add column if not exists thumbnail_alt text,
  add column if not exists thumbnail_credit text,
  add column if not exists thumbnail_rights_confirmed boolean not null default false;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'news_articles_thumbnail_url_https'
      and conrelid = 'public.news_articles'::regclass
  ) then
    alter table public.news_articles
      add constraint news_articles_thumbnail_url_https
      check (thumbnail_url is null or thumbnail_url ~ '^https://');
  end if;
end $$;

comment on column public.news_articles.thumbnail_url is
  'HTTPS URL for the editorial thumbnail. Public display requires thumbnail_rights_confirmed=true.';
comment on column public.news_articles.thumbnail_alt is
  'Accessible alternative text describing the editorial thumbnail.';
comment on column public.news_articles.thumbnail_credit is
  'Photographer, publisher, or rights-holder credit for the thumbnail.';
comment on column public.news_articles.thumbnail_rights_confirmed is
  'Editor confirmation that the newsroom has permission or a valid basis to display the thumbnail.';
