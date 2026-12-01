-- Replace SECURITY DEFINER with an invoker-safe public station directory.
-- Anonymous access is column-limited and row-limited to verified destinations.
grant select (
  id, media_type, station_name, broadcaster_group, region, frequency,
  official_listen_url, verification_status, candidate_status, rights_status
) on public.media_station_candidates to anon;

drop policy if exists media_station_candidates_public_directory_read
  on public.media_station_candidates;
create policy media_station_candidates_public_directory_read
  on public.media_station_candidates
  for select to anon
  using (
    verification_status = 'verified'
    and candidate_status in ('reviewing', 'ready_to_promote', 'promoted')
    and official_listen_url is not null
    and official_listen_url ~ '^https://'
    and rights_status not in ('denied', 'restricted')
  );

create or replace function public.get_public_station_directory()
returns table (
  id uuid,
  media_type text,
  station_name text,
  broadcaster_group text,
  region text,
  frequency text,
  official_listen_url text
)
language sql
stable
security invoker
set search_path = pg_catalog, public
as $function$
  select c.id, c.media_type, c.station_name, c.broadcaster_group,
         c.region, c.frequency, c.official_listen_url
  from public.media_station_candidates as c
  where c.verification_status = 'verified'
    and c.candidate_status in ('reviewing', 'ready_to_promote', 'promoted')
    and c.official_listen_url is not null
    and c.official_listen_url ~ '^https://'
    and c.rights_status not in ('denied', 'restricted')
  order by c.media_type, c.station_name;
$function$;

revoke all on function public.get_public_station_directory() from public;
grant execute on function public.get_public_station_directory() to anon, authenticated;

comment on function public.get_public_station_directory() is
  'Returns verified official HTTPS destinations with invoker privileges and a column-limited anonymous RLS policy. Outbound links are not rebroadcast permission.';
