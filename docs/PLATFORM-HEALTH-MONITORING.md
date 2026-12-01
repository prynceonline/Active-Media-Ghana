# MEDIA ACTIVE GHANA — Platform health monitoring

The public, read-only health endpoint is:

`https://mftbsztcfxydadcyedup.supabase.co/functions/v1/media-platform-health`

## What it checks

The Supabase Edge Function performs server-side, count-only HEAD requests against the platform's newsroom, station discovery, TV, radio, cinema, live-stream and staff-profile tables. It returns aggregate record counts and module readiness flags. It does not return story content, station URLs, user records, credentials or other row data.

A successful HTTP 200 with `status: healthy` means the database tables are reachable. It does **not** mean every media service is populated or that any broadcaster stream is live. Empty catalogues are reported separately as `content_status: empty`.

## Automated verification

GitHub Actions runs `scripts/check-platform-health.mjs` every 15 minutes, on relevant source changes and on manual dispatch. The check fails when the endpoint is unavailable, the database is degraded, the response shape changes or a module query fails.

## Security

- The service-role key remains server-side in Supabase Edge Function environment variables.
- The public endpoint exposes aggregate health and counts only.
- No public write operations are provided.
- Staff access remains protected by the existing Supabase Auth and RLS policies.
- Do not treat technical stream reachability as permission to rebroadcast; rights approval remains a separate editorial/legal gate.

## Current readiness interpretation

The first verified live response reported a reachable database, 103 collected news leads and 50 broadcaster candidates. TV, radio, cinema, live-stream and staff-profile catalogues were empty at the time of that check. These are content and onboarding tasks, not database connectivity failures.
