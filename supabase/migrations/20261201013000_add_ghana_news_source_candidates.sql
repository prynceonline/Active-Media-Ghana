-- Add two Ghana-first publisher feeds to the private review queue.
-- Candidates remain unverified and unapproved; no feed is activated or republished.
insert into public.media_news_source_candidates
  (publisher_name, site_url, feed_url, source_type, region, language, topic_tags,
   discovery_method, verification_status, permission_status, editorial_status, verification_notes)
select v.publisher_name, v.site_url, v.feed_url, 'Publisher', 'Ghana', 'en', v.topic_tags,
       'publisher_directory', 'pending', 'unknown', 'pending_review', v.notes
from (values
  ('MyJoyOnline',
   'https://www.myjoyonline.com',
   'https://www.myjoyonline.com/feed',
   array['Ghana','National News','Politics','Business','Sports','Entertainment']::text[],
   'Feed URL surfaced in a public publisher feed directory. An external fetch returned RSS content-type; application-level verification and editorial permission review remain pending. No republication rights are assumed.'),
  ('3News',
   'https://3news.com',
   'https://3news.com/feed/',
   array['Ghana','National News','Politics','Business','Sports']::text[],
   'Feed URL surfaced in a public publisher feed directory. An external fetch returned RSS content-type; application-level verification and editorial permission review remain pending. No republication rights are assumed.')
) as v(publisher_name, site_url, feed_url, topic_tags, notes)
where not exists (
  select 1 from public.media_news_source_candidates c
  where lower(c.site_url) = lower(v.site_url)
     or lower(c.feed_url) = lower(v.feed_url)
);
