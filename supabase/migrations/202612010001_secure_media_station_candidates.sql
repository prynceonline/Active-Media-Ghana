-- Secure the station candidate register.
-- Only trusted Supabase app_metadata administrators may read candidate records.
-- This SELECT policy is additive; all pre-existing candidate policies are preserved unchanged.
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
'Only authenticated users with a trusted app_metadata admin role or media:manage permission may read station candidates. This SELECT policy is additive; all pre-existing candidate policies are preserved unchanged.';
