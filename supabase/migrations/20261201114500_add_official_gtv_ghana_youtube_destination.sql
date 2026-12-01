-- GTV's verified broadcaster-owned YouTube channel is an official
-- online destination. It is not a guaranteed continuous live stream.
update public.media_station_candidates
set official_listen_url='https://www.youtube.com/@gtvghana',
    review_notes=concat_ws(' ', nullif(review_notes,''), 'Official GTV Ghana YouTube channel linked as broadcaster-owned online destination; live availability varies and this is not a direct stream or rebroadcast permission.'),
    updated_at=now()
where media_type='tv' and station_name='GTV';