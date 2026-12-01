# Live Media Operations Dashboard — 2026-12-01

## Production release
Added an administrator-only Live Media Operations dashboard inside the ACTIVE MEDIA GHANA media player, adjacent to the Station Activation Centre.

## Dashboard metrics
- Station candidate total and TV/radio split.
- Verified candidates, rights-confirmed candidates and candidates awaiting review.
- Published, rights-confirmed TV and radio catalogue counts.
- Live broadcasts with confirmed rights.
- Recent stream verification results (latest eight), including outcome, format and latency.

## Access and behavior
- Dashboard visibility/data queries require trusted Supabase JWT app_metadata role admin/super_admin or app_metadata permissions containing media:manage.
- Dashboard is read-only and refreshes on demand.
- It does not edit station records, approve rights, publish streams, or create live events.
- Existing player, diagnostics, station activation and stream test code remains in place.

## Current data at release
- 50 candidate records.
- 0 recorded stream tests.
- 0 published rights-confirmed TV channels.
- 0 published rights-confirmed radio stations.
- 0 rights-confirmed live broadcasts.

## Limitations
Dashboard metrics are limited to records visible under the signed-in administrator's RLS policies. A successful stream test does not establish broadcasting rights or guarantee public availability.


## Programme & Broadcast Scheduler — 2026-12-01

Added a visible in-player admin workspace for network-wide programme scheduling. Staff can create programmes with start/end times, add production notes, view a timeline and move entries through scheduled, on_air, completed and cancelled statuses. This does not start a media stream. No TV or radio station is assigned unless separately verified; the current approved playable station inventory is zero, so the workspace is network-only. Database table `public.media_program_schedule` is protected by RLS and trusted JWT app_metadata admin/super_admin or media:manage policies. Scheduling table currently contains zero records at release.
