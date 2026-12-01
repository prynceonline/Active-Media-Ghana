# Secure Station Activation Centre — 2026-12-01

## Production release
Added the Station Activation Centre inside the ACTIVE MEDIA GHANA media player.

## Features
- Supabase Auth email/password sign-in.
- Access requires trusted JWT app_metadata role admin/super_admin or app_metadata permissions containing media:manage.
- Candidate queue shows TV/radio type, region, discovery source, verification, rights, review state and notes.
- Candidate direct streams can be tested locally inside the player when a direct HTTPS URL exists.
- No external station destination links are displayed.
- No candidate is automatically promoted or published.

## Database security
Enabled RLS on public.media_station_candidates. Added an authenticated SELECT policy requiring trusted app_metadata admin role or media:manage permission. No INSERT, UPDATE or DELETE policy is granted; promotion remains server-controlled. The migration is preserved in supabase/migrations/202612010001_secure_media_station_candidates.sql.

## Current limitations
- The review interface is intentionally read-only.
- Staff accounts must have trusted app_metadata role/permission assigned through a secure administrative process.
- Candidates whose direct stream URL is absent cannot be playback-tested.
- Rights status must be confirmed before any station can be promoted to the public player.
