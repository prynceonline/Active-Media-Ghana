create table if not exists public.media_station_candidates (
  id uuid primary key default gen_random_uuid(),
  media_type text not null check (media_type in ('tv','radio')),
  station_name text not null,
  broadcaster_group text,
  frequency text,
  region text not null default 'Ghana',
  official_site_url text,
  official_listen_url text,
  stream_url text,
  regulatory_reference_url text,
  discovery_source text not null default 'manual',
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','rejected','needs_follow_up')),
  rights_status text not null default 'unknown'
    check (rights_status in ('unknown','requested','granted','denied','restricted')),
  candidate_status text not null default 'discovered'
    check (candidate_status in ('discovered','reviewing','ready_to_promote','promoted','rejected')),
  review_notes text,
  promoted_tv_channel_id uuid references public.tv_channels(id) on delete set null,
  promoted_radio_station_id uuid references public.radio_stations(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint media_station_candidates_promoted_type_check check (
    (media_type='tv' and promoted_radio_station_id is null) or
    (media_type='radio' and promoted_tv_channel_id is null)
  ),
  constraint media_station_candidates_https_urls check (
    (official_site_url is null or official_site_url ~ '^https://') and
    (official_listen_url is null or official_listen_url ~ '^https://') and
    (stream_url is null or stream_url ~ '^https://')
  ),
  unique (media_type, station_name)
);

create index if not exists media_station_candidates_review_idx
  on public.media_station_candidates (candidate_status, verification_status, media_type);

alter table public.media_station_candidates enable row level security;
revoke all on public.media_station_candidates from anon;
revoke truncate, references, trigger on public.media_station_candidates from authenticated;
grant select, insert, update, delete on public.media_station_candidates to authenticated;

drop policy if exists media_station_candidates_staff_read on public.media_station_candidates;
create policy media_station_candidates_staff_read on public.media_station_candidates
  for select to authenticated
  using (public.media_has_role(array['admin','editor','producer']));

drop policy if exists media_station_candidates_editors_insert on public.media_station_candidates;
create policy media_station_candidates_editors_insert on public.media_station_candidates
  for insert to authenticated
  with check (public.media_has_role(array['admin','editor']));

drop policy if exists media_station_candidates_editors_update on public.media_station_candidates;
create policy media_station_candidates_editors_update on public.media_station_candidates
  for update to authenticated
  using (public.media_has_role(array['admin','editor']))
  with check (public.media_has_role(array['admin','editor']));

drop policy if exists media_station_candidates_admin_delete on public.media_station_candidates;
create policy media_station_candidates_admin_delete on public.media_station_candidates
  for delete to authenticated
  using (public.media_has_role(array['admin']));

insert into public.media_station_candidates
(media_type,station_name,broadcaster_group,frequency,region,official_site_url,official_listen_url,regulatory_reference_url,discovery_source,verification_status,rights_status,candidate_status,review_notes)
values
('radio','Joy FM','The Multimedia Group','99.7 FM','Accra','https://www.multimediaghana.com/','https://www.myjoyonline.com/media/joy-fm-live/','https://nca.org.gh/wp-content/uploads/2026/04/Q4-2025-FM-DATA.pdf','official_broadcaster_directory','pending','unknown','discovered','Official listening page identified. Direct stream endpoint and rebroadcast permission not established.'),
('radio','Adom FM','The Multimedia Group','106.3 FM','Accra','https://www.multimediaghana.com/','https://www.myjoyonline.com/media/adom-fm-live/','https://nca.org.gh/wp-content/uploads/2026/04/Q4-2025-FM-DATA.pdf','official_broadcaster_directory','pending','unknown','discovered','Official listening page identified. Direct stream endpoint and rebroadcast permission not established.'),
('radio','Hitz FM','The Multimedia Group','103.9 FM','Accra','https://www.multimediaghana.com/','https://www.myjoyonline.com/media/hitz-fm-live/','https://nca.org.gh/wp-content/uploads/2026/04/Q4-2025-FM-DATA.pdf','official_broadcaster_directory','pending','unknown','discovered','Official listening page identified. Direct stream endpoint and rebroadcast permission not established.'),
('radio','Asempa FM','The Multimedia Group','94.7 FM','Accra','https://www.multimediaghana.com/','https://www.myjoyonline.com/media/asempa-fm-live/','https://nca.org.gh/wp-content/uploads/2026/04/Q4-2025-FM-DATA.pdf','official_broadcaster_directory','pending','unknown','discovered','Official listening page identified. Direct stream endpoint and rebroadcast permission not established.'),
('radio','Luv FM','The Multimedia Group','99.5 FM','Kumasi','https://www.multimediaghana.com/','https://www.myjoyonline.com/media/luv-fm-live/','https://nca.org.gh/wp-content/uploads/2026/04/Q4-2025-FM-DATA.pdf','official_broadcaster_directory','pending','unknown','discovered','Official listening page identified. Direct stream endpoint and rebroadcast permission not established.'),
('radio','Nhyira FM','The Multimedia Group','104.5 FM','Kumasi','https://www.multimediaghana.com/','https://www.myjoyonline.com/media/nhyira-fm-live/','https://nca.org.gh/wp-content/uploads/2026/04/Q4-2025-FM-DATA.pdf','official_broadcaster_directory','pending','unknown','discovered','Official listening page identified. Direct stream endpoint and rebroadcast permission not established.'),
('tv','Joy News','The Multimedia Group',null,'Ghana','https://www.multimediaghana.com/','https://www.myjoyonline.com/live/','https://nca.org.gh/television/','official_broadcaster_directory','pending','unknown','discovered','Official live directory lists Joy News Live. Specific playable stream endpoint and rebroadcast permission not established.'),
('tv','Adom TV','The Multimedia Group',null,'Ghana','https://www.multimediaghana.com/','https://www.myjoyonline.com/live/','https://nca.org.gh/television/','official_broadcaster_directory','pending','unknown','discovered','Official live directory lists Adom TV Live. Specific playable stream endpoint and rebroadcast permission not established.')
on conflict (media_type,station_name) do nothing;
