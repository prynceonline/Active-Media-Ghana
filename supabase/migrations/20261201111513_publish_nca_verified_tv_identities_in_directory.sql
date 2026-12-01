-- Public broadcaster directory may show NCA-verified station identities
-- even when no official online listening page has been confirmed.
grant select (
  id, media_type, station_name, broadcaster_group, region, frequency,
  official_site_url, official_listen_url, verification_status, candidate_status, rights_status
) on public.media_station_candidates to anon;

drop policy if exists media_station_candidates_public_directory_read
  on public.media_station_candidates;
create policy media_station_candidates_public_directory_read
  on public.media_station_candidates
  for select to anon
  using (
    verification_status = 'verified'
    and candidate_status in ('reviewing', 'ready_to_promote', 'promoted')
    and rights_status not in ('denied', 'restricted')
  );

-- These identities are listed by the NCA Q2-2026 authorised TV register.
-- Identity verification does NOT imply a live web stream or rebroadcast rights.
update public.media_station_candidates
set verification_status='verified',
    candidate_status='reviewing',
    review_notes=concat_ws(' ', nullif(review_notes,''), 'Identity verified against NCA Q2 2026 authorised TV register; online viewing link and rebroadcast rights remain unconfirmed.'),
    updated_at=now()
where media_type='tv'
  and station_name in (
    'GTV','GTV 24','GTV Govern','GTV Life','GTV Sports+','TV3','Metro TV',
    'Net 2 TV','3ABN','Light TV','Kantanka TV','Bryt TV','U TV',
    'Angel TV','Channel 247','C TV (City TV)','XYZ TV','Soul TV',
    'Pan African TV','Pent TV','Original TV','Sporty TV','Max TV',
    'Onua TV','Adom TV','Channel One TV','Atinka TV'
  );

insert into public.media_station_candidates
(media_type,station_name,broadcaster_group,region,official_site_url,regulatory_reference_url,discovery_source,verification_status,rights_status,candidate_status,review_notes)
values
('tv','Second Chance TV','Second Chance Community Media','Ghana',null,'https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 nationwide FTA register; no official online viewing page or direct stream confirmed.'),
('tv','3Music TV','Bahamus Television Network Limited','Ghana',null,'https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 nationwide FTA register; no official online viewing page or direct stream confirmed.'),
('tv','Wontumi TV','Wontumi Multimedia Company Limited','Ghana',null,'https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 nationwide FTA register; no official online viewing page or direct stream confirmed.'),
('tv','Ghana Police TV','Ghana Police TV LBG','Ghana',null,'https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 nationwide FTA register; no official online viewing page or direct stream confirmed.'),
('tv','Movement TV','Movement Media Limited','Ghana',null,'https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 nationwide FTA register; no official online viewing page or direct stream confirmed.'),
('tv','ABC News GH TV','Brand Phoenix Ltd','Ghana',null,'https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 nationwide FTA register; no official online viewing page or direct stream confirmed.'),
('tv','Alpha TV','Grace Broadcasting Limited','Ghana',null,'https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 nationwide FTA register; no official online viewing page or direct stream confirmed.'),
('tv','Obonu TV','Ghana Broadcasting Corporation','Greater Accra Region','https://www.gbcghanaonline.com/','https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 regional FTA register; official online viewing page and direct stream not confirmed.'),
('tv','OTV','OTV Broadcasting Limited','Ghana',null,'https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 regional FTA register; no official online viewing page or direct stream confirmed.'),
('tv','Royal TV','Royal Image Broadcasting Limited','Ghana',null,'https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 regional FTA register; no official online viewing page or direct stream confirmed.'),
('tv','Tosh TV','Tony D. Company','Ghana',null,'https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 regional FTA register; no official online viewing page or direct stream confirmed.'),
('tv','Kyirifo TV','Kyirifo Multimedia Broadcasting Limited','Ghana',null,'https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 regional FTA register; no official online viewing page or direct stream confirmed.'),
('tv','CAFDIL TV','The Cardinal Foundation for Distance Learning','Ghana',null,'https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 regional FTA register; direct online stream not confirmed.'),
('tv','Coastal TV','Centre for Intercultural Learning and Talent Development','Ghana',null,'https://nca.org.gh/television/','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','Identity verified in NCA Q2 2026 regional FTA register; no official online viewing page or direct stream confirmed.')
on conflict (media_type, station_name) do nothing;