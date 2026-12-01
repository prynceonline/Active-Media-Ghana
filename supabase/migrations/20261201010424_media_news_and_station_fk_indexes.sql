create index if not exists media_news_items_duplicate_of_idx
  on public.media_news_items (duplicate_of)
  where duplicate_of is not null;

create index if not exists media_news_items_reviewed_by_idx
  on public.media_news_items (reviewed_by)
  where reviewed_by is not null;

create index if not exists media_news_source_candidates_created_by_idx
  on public.media_news_source_candidates (created_by)
  where created_by is not null;

create index if not exists media_news_source_candidates_promoted_source_id_idx
  on public.media_news_source_candidates (promoted_source_id)
  where promoted_source_id is not null;

create index if not exists media_news_sources_created_by_idx
  on public.media_news_sources (created_by)
  where created_by is not null;

create index if not exists media_station_candidates_created_by_idx
  on public.media_station_candidates (created_by)
  where created_by is not null;

create index if not exists media_station_candidates_promoted_radio_station_id_idx
  on public.media_station_candidates (promoted_radio_station_id)
  where promoted_radio_station_id is not null;

create index if not exists media_station_candidates_promoted_tv_channel_id_idx
  on public.media_station_candidates (promoted_tv_channel_id)
  where promoted_tv_channel_id is not null;
