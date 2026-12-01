-- Add broadcaster-owned viewing pages to the public station directory.
-- These are external official pages, not direct stream URLs and not in-app playback rights.
update public.media_station_candidates
set official_site_url='https://www.adomonline.com/',
    official_listen_url='https://www.adomonline.com/adom-tv-live/',
    review_notes=concat_ws(' ', nullif(review_notes,''), 'Official Adom TV live page confirmed on AdomOnline; opens broadcaster-hosted page, not a direct stream.'),
    updated_at=now()
where media_type='tv' and station_name='Adom TV';

update public.media_station_candidates
set official_site_url='https://www.multitvworld.com/',
    official_listen_url='https://www.multitvworld.com/joynews/',
    review_notes=concat_ws(' ', nullif(review_notes,''), 'Official Joy News channel page on MultiTV includes its live player; opens broadcaster-hosted page, not a direct stream.'),
    updated_at=now()
where media_type='tv' and station_name='Joy News';

update public.media_station_candidates
set official_site_url='https://www.multitvworld.com/',
    official_listen_url='https://www.multitvworld.com/joyprime-3/',
    review_notes=concat_ws(' ', nullif(review_notes,''), 'Official Joy Prime channel page on MultiTV; opens broadcaster-hosted page, not a direct stream.'),
    updated_at=now()
where media_type='tv' and station_name='Joy Prime';

update public.media_station_candidates
set official_site_url='https://3news.com/',
    official_listen_url='https://3news.com/live/tv3',
    review_notes=concat_ws(' ', nullif(review_notes,''), 'Official TV3 live page confirmed on 3News; opens broadcaster-hosted player, not a direct stream.'),
    updated_at=now()
where media_type='tv' and station_name='TV3';