-- Record verified broadcaster identity and official destinations for Media General.
-- Direct streams and rebroadcast rights remain unverified; these are outbound links only.
with target(media_type, station_name, listen_url, note) as (
  values
    ('radio','3FM','https://3news.com/live','Official 3News Live directory inspected 2026-12-01; station is listed by Media General. Direct stream playback and rebroadcast rights remain unverified.'),
    ('radio','Onua FM','https://3news.com/live','Official 3News Live directory inspected 2026-12-01; station is listed by Media General. Direct stream playback and rebroadcast rights remain unverified.'),
    ('radio','Connect FM','https://3news.com/live','Official 3News Live directory inspected 2026-12-01; station is listed by Media General. Direct stream playback and rebroadcast rights remain unverified.'),
    ('tv','TV3','https://3news.com/live/tv3','Official TV3 live page inspected 2026-12-01. Direct stream playback and rebroadcast rights remain unverified.')
)
update public.media_station_candidates as c
set official_site_url = 'https://3news.com/',
    official_listen_url = target.listen_url,
    verification_status = 'verified',
    candidate_status = 'reviewing',
    review_notes = case
      when position(target.note in coalesce(c.review_notes,'')) > 0 then c.review_notes
      else concat_ws(' ', nullif(c.review_notes,''), target.note)
    end,
    updated_at = now()
from target
where c.media_type = target.media_type
  and c.station_name = target.station_name;

-- Append audit evidence once per candidate/check/evidence combination.
insert into public.media_station_verification_checks
  (candidate_id, check_type, outcome, checked_url, checker_note, evidence_url)
select c.id, 'identity', 'pass', c.official_site_url,
       'Broadcaster identity is listed by Media General / 3News official live directory.',
       c.official_site_url
from public.media_station_candidates c
where (c.media_type, c.station_name) in (
  ('radio','3FM'), ('radio','Onua FM'), ('radio','Connect FM'), ('tv','TV3')
)
and not exists (
  select 1 from public.media_station_verification_checks v
  where v.candidate_id = c.id and v.check_type = 'identity'
    and v.outcome = 'pass' and v.evidence_url = c.official_site_url
);

insert into public.media_station_verification_checks
  (candidate_id, check_type, outcome, checked_url, checker_note, evidence_url)
select c.id, 'official_page', 'pass', c.official_listen_url,
       'Official broadcaster listening page or directory is live and identifies the station. This does not verify a direct stream endpoint.',
       c.official_listen_url
from public.media_station_candidates c
where (c.media_type, c.station_name) in (
  ('radio','3FM'), ('radio','Onua FM'), ('radio','Connect FM'), ('tv','TV3')
)
and not exists (
  select 1 from public.media_station_verification_checks v
  where v.candidate_id = c.id and v.check_type = 'official_page'
    and v.outcome = 'pass' and v.evidence_url = c.official_listen_url
);

insert into public.media_station_verification_checks
  (candidate_id, check_type, outcome, checker_note)
select c.id, 'direct_stream', 'inconclusive',
       'Official destination identified; a direct playable stream URL has not been verified.'
from public.media_station_candidates c
where (c.media_type, c.station_name) in (
  ('radio','3FM'), ('radio','Onua FM'), ('radio','Connect FM'), ('tv','TV3')
)
and not exists (
  select 1 from public.media_station_verification_checks v
  where v.candidate_id = c.id and v.check_type = 'direct_stream'
    and v.outcome = 'inconclusive'
    and v.checker_note = 'Official destination identified; a direct playable stream URL has not been verified.'
);

insert into public.media_station_verification_checks
  (candidate_id, check_type, outcome, checker_note)
select c.id, 'rights', 'not_tested',
       'No rebroadcast or embedding permission has been confirmed; only an outbound official link is eligible.'
from public.media_station_candidates c
where (c.media_type, c.station_name) in (
  ('radio','3FM'), ('radio','Onua FM'), ('radio','Connect FM'), ('tv','TV3')
)
and not exists (
  select 1 from public.media_station_verification_checks v
  where v.candidate_id = c.id and v.check_type = 'rights'
    and v.outcome = 'not_tested'
    and v.checker_note = 'No rebroadcast or embedding permission has been confirmed; only an outbound official link is eligible.'
);
