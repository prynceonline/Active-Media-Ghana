-- Support lookups and joins on the newsroom's independent approval foreign key.
create index if not exists news_articles_approved_by_idx
  on public.news_articles (approved_by);
