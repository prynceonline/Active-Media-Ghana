# In-app media engine diagnostics — 2026-12-01

## Production changes
- Added a diagnostics panel directly inside the TV/radio player.
- Device checks: online status, HLS.js Media Source Extensions support, native HLS support, audio codec support and video codec support.
- Backend checks: read-only counts of published, rights-confirmed radio stations and TV channels.
- Clearly reports when no playable station is activated; does not invent streams or claim playback.
- Removed obsolete official outbound directory styles from the player stylesheet.
- No external station links or navigation are included in this panel.

## Production verification
Wix file patch returned published=true. Read-back confirmed diagnostics function, HLS test, approved station database check, responsive styling and removal of obsolete directory styles.

## Current activation state
The database audit returned zero published rights-confirmed TV channels, zero radio stations and zero live streams. Direct station activation therefore remains pending authorized, verified stream sources.
