-- Align identity verification with the NCA Q2-2026 TV register.
-- NCA listing verifies station identity/licensing only; it does not verify
-- online playback, a direct stream, or redistribution rights.
update public.media_station_candidates
set verification_status='pending',
    candidate_status='discovered',
    review_notes=concat_ws(' ', nullif(review_notes,''), 'Not found as a distinct trade name in the NCA Q2 2026 authorised TV station tables; retain as a research lead pending independent broadcaster evidence.'),
    updated_at=now()
where media_type='tv'
  and station_name in ('Joy News','Garden City TV');

insert into public.media_station_candidates
(media_type,station_name,broadcaster_group,region,official_site_url,regulatory_reference_url,discovery_source,verification_status,rights_status,candidate_status,review_notes)
values
('tv','Viasat 1','Kwese Free TV (GH) Limited','Ghana','https://nca.org.gh/television/','https://nca.org.gh/wp-content/uploads/2026/08/Authorised-TV-Station-Q2-2026.pdf','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','NCA Q2 2026 nationwide FTA table lists Viasat 1 as ON AIR. Official online viewing page, direct stream and redistribution rights remain unconfirmed.'),
('tv','CLOG TV','CLOGSAG Media Limited','Ghana',null,'https://nca.org.gh/wp-content/uploads/2026/08/Authorised-TV-Station-Q2-2026.pdf','nca_q2_2026_authorised_tv_register','verified','unknown','reviewing','NCA Q2 2026 nationwide FTA table lists CLOG TV (formerly E-TV) as ON AIR. Official online viewing page, direct stream and redistribution rights remain unconfirmed.')
on conflict (media_type, station_name) do nothing;

update public.media_station_candidates
set regulatory_reference_url='https://nca.org.gh/wp-content/uploads/2026/08/Authorised-TV-Station-Q2-2026.pdf',
    discovery_source='nca_q2_2026_authorised_tv_register',
    review_notes=concat_ws(' ', nullif(review_notes,''), 'Identity cross-checked against the NCA Q2 2026 authorised TV register. This does not confirm an online stream or grant rebroadcast rights.'),
    updated_at=now()
where media_type='tv'
and station_name in (
'GTV','GTV 24','GTV Govern','GTV Life','GTV Sports+','TV3','Metro TV',
'Net 2 TV','3ABN','Light TV','Kantanka TV','Bryt TV','U TV','Angel TV',
'Channel 247','C TV (City TV)','XYZ TV','Soul TV','Pan African TV','Pent TV',
'Original TV','Sporty TV','Max TV','Onua TV','Adom TV','Channel One TV',
'Atinka TV','Second Chance TV','3Music TV','Wontumi TV','Ghana Police TV',
'Movement TV','ABC News GH TV','Alpha TV','Obonu TV','OTV','Royal TV',
'Tosh TV','Kyirifo TV','CAFDIL TV','Coastal TV'
);