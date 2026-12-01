-- Expand the Ghana broadcaster discovery catalogue.
-- Candidate records are intentionally pending and rights-unknown.
-- This migration never publishes streams or invents direct playback URLs.
WITH candidates(media_type,station_name,broadcaster_group,region,official_site_url,official_listen_url,regulatory_reference_url,discovery_source,review_notes) AS (
 VALUES
 ('tv','TV3','Media General Ghana Limited','Ghana','https://3news.com/','https://3news.com/live/tv3','https://nca.org.gh/television/','official_broadcaster_directory','3News official live page lists TV3 as a television service; direct stream and rights not yet tested or cleared.'),
 ('tv','Onua TV','Media General Ghana Limited','Ghana','https://onuaonline.com/','https://3news.com/live','https://nca.org.gh/television/','official_broadcaster_directory','Media General live page lists TV3 and its radio services; Onua TV is confirmed in Media General group and NCA register. Use official live directory as a starting destination; direct Onua TV playback not tested.'),
 ('tv','Joy Prime','The Multimedia Group','Ghana','https://www.multimediaghana.com/','https://www.myjoyonline.com/live/','https://nca.org.gh/television/','official_broadcaster_directory','The Multimedia Group identifies Joy Prime as a TV division brand; live destination is a group directory, not a confirmed direct player for this channel.'),
 ('tv','GTV','Ghana Broadcasting Corporation','Ghana','https://www.gbcghanaonline.com/',NULL,'https://nca.org.gh/television/','official_broadcaster_directory','GBC is Ghana public broadcaster; GTV is a GBC channel. Official website recorded; direct online stream not confirmed.'),
 ('tv','GTV Sports+','Ghana Broadcasting Corporation','Ghana','https://www.gbcghanaonline.com/',NULL,'https://nca.org.gh/television/','official_broadcaster_directory','GBC identifies GTV Sports+ as its sports channel. Direct online stream not confirmed; sports rights require separate verification.'),
 ('tv','GBC 24','Ghana Broadcasting Corporation','Ghana','https://www.gbcghanaonline.com/',NULL,'https://nca.org.gh/television/','official_broadcaster_directory','GBC identifies GBC 24 as its 24-hour news channel. Direct online stream not confirmed.'),
 ('tv','GTV Life','Ghana Broadcasting Corporation','Ghana','https://www.gbcghanaonline.com/',NULL,'https://nca.org.gh/television/','official_broadcaster_directory','GBC identifies GTV Life as a religion and culture channel. Direct online stream not confirmed.'),
 ('radio','3FM','Media General Ghana Limited','Greater Accra Region','https://3news.com/','https://3news.com/live','https://nca.org.gh/authorised-radio/','official_broadcaster_directory','3News official live directory lists 3FM 92.7. Direct audio endpoint and rights not yet verified.'),
 ('radio','Onua FM','Media General Ghana Limited','Greater Accra Region','https://3news.com/','https://3news.com/live','https://nca.org.gh/authorised-radio/','official_broadcaster_directory','3News official live directory lists Onua FM 95.1. Direct audio endpoint and rights not yet verified.'),
 ('radio','Connect FM','Media General Ghana Limited','Western Region','https://3news.com/','https://3news.com/live','https://nca.org.gh/authorised-radio/','official_broadcaster_directory','3News official live directory lists Connect FM 97.1. Direct audio endpoint and rights not yet verified.'),
 ('radio','Akoma FM','Media General Ghana Limited','Ashanti Region','https://3news.com/','https://3news.com/live','https://nca.org.gh/authorised-radio/','official_broadcaster_directory','3News official live directory lists Akoma FM 87.9. Direct audio endpoint and rights not yet verified.')
)
INSERT INTO public.media_station_candidates
(media_type,station_name,broadcaster_group,region,official_site_url,official_listen_url,regulatory_reference_url,discovery_source,verification_status,rights_status,candidate_status,review_notes)
SELECT c.media_type,c.station_name,c.broadcaster_group,c.region,c.official_site_url,c.official_listen_url,c.regulatory_reference_url,c.discovery_source,'pending','unknown','discovered',c.review_notes
FROM candidates c
WHERE NOT EXISTS (
 SELECT 1 FROM public.media_station_candidates x
 WHERE lower(x.station_name)=lower(c.station_name) AND x.media_type=c.media_type
);
