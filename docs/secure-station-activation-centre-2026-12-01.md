# Secure Station Activation Centre — 2026-12-01

## Production release
Added the Station Activation Centre inside the ACTIVE MEDIA GHANA media player.

## Features
- Supabase Auth email/password sign-in.
- The interface requires a trusted JWT app_metadata role of admin/super_admin or app_metadata permissions containing media:manage.
- Candidate queue shows TV/radio type, region, discovery source, verification, rights, review state and notes.
- Candidate direct streams can be tested locally inside the player when a direct HTTPS URL exists.
- No external station destination links are displayed.
- The interface is read-only; no candidate is automatically promoted or published.

## Database security
Enabled RLS on public.media_station_candidates and added an authenticated SELECT policy for trusted app_metadata administrators. Existing policies (including established staff and public-directory policies) were preserved unchanged. This release does not add any client-side candidate write or promotion action. Existing database policies continue to govern other workflows.

## Current limitations
- Staff accounts must have trusted app_metadata role/permission assigned through a secure administrative process.
- Candidates whose direct stream URL is absent cannot be playback-tested.
- Rights status must be confirmed before any station can be promoted to the public player.
