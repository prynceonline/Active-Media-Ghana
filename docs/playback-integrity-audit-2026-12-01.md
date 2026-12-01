# ACTIVE MEDIA GHANA — Playback Integrity Audit (2026-12-01)

## User requirement
Only real, reachable, rights-cleared TV, radio and cinema media may be presented as playable. No fabricated channels, fake video URLs, copied third-party stream endpoints, placeholder media promoted as real content, or claims of live broadcasting without verification.

## Live-page inspection
The published Wix routes resolve:
- https://headless-dxufikficgw-prynceonline-140c.wix-site-host.com/tv.html
- https://headless-dxufikficgw-prynceonline-140c.wix-site-host.com/radio.html
- https://headless-dxufikficgw-prynceonline-140c.wix-site-host.com/cinema.html

Their public text describes a verified-channel directory, radio station discovery, and a rights-aware cinema catalogue. It explicitly states that player availability depends on verified URLs and rights.

## Supabase catalogue audit
Queried the live project tables on 2026-12-01:
- `tv_channels`: 0 records
- `radio_stations`: 0 records
- `cinema_titles`: 0 records
- `live_streams`: 0 records
- `media_station_candidates`: 2 TV candidates and 38 radio candidates in discovered/pending state

The pending candidate records are not playable catalogue records. Example candidates may have official broadcaster listen pages but no direct stream URL; direct playback and rebroadcast permission remain unconfirmed.

## Playback integrity behaviour
The player source:
- reads public catalogue records only when `status = published` and `rights_confirmed = true`;
- validates stream URLs as HTTPS (except local development hosts);
- uses Hls.js for HLS where supported and native browser media for compatible audio/video;
- only loads PeerTube videos from the configured instance;
- only reads AzuraCast stations whose IDs are explicitly allow-listed;
- displays an honest empty-catalogue message when no approved playable records exist.

## Build verification
GitHub Actions runs on commit `abf9a77ec3a760db2d906494315b69fd6e0e6f2b`:
- `ACTIVE MEDIA GHANA build and checks`: success (including staff-desk, media-integrity checks and production build).
- `MEDIA ACTIVE build`: success.
- GitHub Pages deploy job: failed. This is separate from the existing Wix-hosted public site; do not claim a new GitHub Pages deployment.
- Existing Wix public TV/Radio/Cinema pages were fetched successfully, but a signed-in end-to-end browser playback test has not been completed.

## Current operational status
- UI/player code exists; code-level automated checks and production build pass.
- No TV channels, radio stations, cinema titles or live streams are currently populated in the public playable catalogue.
- No AzuraCast or PeerTube server endpoint is configured in the deployed Wix site.
- Therefore there is currently no verified in-site live TV, radio or cinema playback to claim.

## Safe next steps
1. Confirm the operator's chosen streaming host/server and capacity.
2. Install and secure AzuraCast for MEDIA GHANA radio and create operator-owned stations.
3. Install Owncast only when a real live broadcast encoder/source and hosting are available.
4. Use PeerTube only after the instance is deployed and actual licensed video assets are uploaded.
5. Verify every station/video URL by playback from desktop and mobile browsers, and record rights/territory approvals before publishing records.
6. Re-run CI and Wix smoke tests after deployment. Never seed demo streams or label a placeholder as live content.
