-- Public directory exposes verified official destinations only.
-- It deliberately does not expose direct stream URLs or grant rebroadcast rights.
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
security definer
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
  'Returns verified official HTTPS listening destinations only. Outbound links are not permission to rebroadcast or embed streams.';
