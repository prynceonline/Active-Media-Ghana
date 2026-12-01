# In-App Stream Verification Engine — 2026-12-01

## Release
Added browser-based stream verification to the ACTIVE MEDIA GHANA Station Activation Centre.

## Checks
- Accepts HTTPS stream URLs only.
- Detects common HLS, MP3, AAC, OGG/Opus, M4A, MP4 and WebM URL formats.
- Uses HLS.js when supported and native HTML media playback otherwise.
- Measures time to media metadata and enforces an 18-second timeout.
- Reports playable, unavailable, unsupported, timeout or error outcomes.
- Saves browser-observed results to public.media_stream_test_runs for the authenticated administrator.
- Successful checks expose a separate action to play the stream in the main in-app player.

## Security and limitations
- Test history has RLS; only trusted admin/super_admin or media:manage users can read it, and authenticated admins can insert their own test results.
- Browser media checks may be limited by cross-origin (CORS), network restrictions, codec support and source-server behavior.
- A successful playback test does not establish ownership, licensing or rebroadcast rights. The system does not auto-approve or publish candidates.
- At release time the candidate database has 50 records, 0 HTTPS direct stream URLs, 12 marked verified, and 0 with confirmed rights. No station could be meaningfully tested until authorized stream URLs are supplied.
