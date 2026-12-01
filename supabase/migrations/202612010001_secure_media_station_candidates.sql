-- Secure the station candidate register.
-- Only trusted Supabase app_metadata administrators may read candidate records.
-- No client write policy is created: review/promotion writes remain server-controlled.
alter table public.media_station_candidates enable row level security;

drop policy if exists "media_station_candidates_admin_read"
on public.media_station_candidates;

create policy "media_station_candidates_admin_read"
on public.media_station_candidates
for select
to authenticated
using (
  coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('admin', 'super_admin')
  or coalesce((auth.jwt() -> 'app_metadata' -> 'permissions') ? 'media:manage', false)
);

comment on policy "media_station_candidates_admin_read"
on public.media_station_candidates is
'Only authenticated users with a trusted app_metadata admin role or media:manage permission may read station candidates. Writes remain service-role/server controlled.';
