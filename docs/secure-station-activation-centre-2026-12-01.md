# Secure Station Activation Centre — 2026-12-01

- Supabase Auth-protected Station Activation Centre embedded in the ACTIVE MEDIA GHANA player.
- Access requires trusted JWT app_metadata role admin/super_admin or permissions containing media:manage.
- Displays station candidates, region, discovery source, verification, rights and review status.
- Available direct HTTPS stream candidates can be tested inside the player.
- No external station destinations are exposed.
- Read-only release: no candidate promotion or publication without confirmed stream and rebroadcast rights.
- RLS enabled on public.media_station_candidates with admin-only SELECT; no client write policies.
- Staff accounts must be assigned trusted app_metadata permissions securely.
