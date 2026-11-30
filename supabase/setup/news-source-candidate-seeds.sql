-- Initial official institutional feed candidates for ACTIVE MEDIA GHANA.COM.
-- These are staging records only. They are NOT live collection sources.
-- Verify the feed in the Staff Media Desk, review publisher reuse terms,
-- and obtain editorial approval before promotion into media_news_sources.

insert into public.media_news_source_candidates
  (publisher_name,site_url,feed_url,source_type,region,language,topic_tags,discovery_method,verification_status,permission_status,editorial_status,verification_notes)
values
  ('UN News — Africa','https://news.un.org/en/rss-feeds','https://news.un.org/feed/subscribe/en/news/region/africa/feed/rss.xml','News agency','Africa','en',array['Africa','international','humanitarian','development'],'official_site','pending','unknown','pending_review','Listed on the official UN News RSS Feeds page. Technical verification, reuse terms review and editorial approval remain pending.'),
  ('WHO Regional Office for Africa — Press Releases','https://www.afro.who.int/rss-feeds','https://www.afro.who.int/rss/featured-news.xml','Government / official','Africa','en',array['health','public health','Africa'],'official_site','pending','unknown','pending_review','Listed on the official WHO Africa RSS Feeds page. WHO states RSS use is subject to its copyright notice. Technical verification and rights review remain pending.'),
  ('WHO Regional Office for Africa — Emergencies','https://www.afro.who.int/rss-feeds','https://www.afro.who.int/rss/emergencies.xml','Government / official','Africa','en',array['health','emergencies','outbreaks'],'official_site','pending','unknown','pending_review','Listed on the official WHO Africa RSS Feeds page. WHO states RSS use is subject to its copyright notice. Technical verification and rights review remain pending.')
on conflict (lower(feed_url)) do nothing;
