# ACTIVE MEDIA GHANA — Wix official station directory release

Date: 2026-12-01

Production site: https://headless-dxufikficgw-prynceonline-140c.wix-site-host.com/

This backup preserves the exact published Wix player files after the verified official Ghana station directory was added:

- `assets/js/media-player.js` → `wix/media-player.js`
- `assets/css/media-player.css` → `wix/media-player.css`

The directory reads from the Supabase RPC `public.get_public_station_directory()`. It displays verified broadcaster-owned listening destinations as outbound links. It does not expose direct stream URLs, embed third-party streams, or grant rebroadcast rights.

The existing HLS/audio player and rights-confirmed catalogue query were preserved. TV and radio pages display only their corresponding station type.

The Supabase directory currently returns 12 official destinations: 9 radio stations and 3 television destinations. Direct stream playback and rebroadcast rights remain unverified unless separately approved in the editorial workflow.

GitHub Pages and Wix are separate deployments. This folder is a source backup; it does not itself deploy changes to Wix.
