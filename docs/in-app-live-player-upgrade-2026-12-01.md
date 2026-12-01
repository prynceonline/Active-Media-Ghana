# ACTIVE MEDIA GHANA — in-app live player upgrade

Date: 2026-12-01

## User requirement
Playback and station interaction remain inside the ACTIVE MEDIA GHANA website/app. No external broadcaster links or directory destinations are shown.

## Changes
- Removed official station outbound-link directory from Wix production player.
- Added in-app station readiness section; only approved records with direct playable URLs appear.
- Added retry button after playback errors.
- Added buffering, playing and stalled connection status.
- HLS retry configuration and fatal network/media recovery.
- Existing Supabase approved/rights-confirmed queries remain in place.
- Existing player controls, catalogue filters and video/audio playback preserved.

## Files
- `wix/media-player.js`: exact Wix production player source.
- `wix/media-player.css`: exact Wix production styles.
- `src/media-hub.js` and `src/media-showcase.css`: GitHub Pages implementation.

## Limitation
The approved TV and radio tables currently have no rights-confirmed direct stream records. The player upgrade is live, but no station is fabricated or activated. Direct streams must be tested and rights-confirmed before they are enabled.
