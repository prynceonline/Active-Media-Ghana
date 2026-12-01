# AzuraCast radio integration

## Purpose
Use the official AzuraCast public Now Playing API to list stations operated by ACTIVE MEDIA GHANA. AzuraCast is a free/open-source self-hosted radio automation and management suite (AGPL-3.0).

## Source integration
- Frontend adapter: `src/media-hub.js`
- API: `GET {AZURACAST_URL}/api/nowplaying`
- Official API documentation: https://www.azuracast.com/docs/developers/now-playing-data/
- Only station IDs explicitly configured in `VITE_AZURACAST_STATION_IDS` are eligible to appear. This prevents arbitrary public stations from being pulled into the catalogue.
- The API supplies station metadata and `station.listen_url`; the public player uses the browser audio element.
- The adapter does not send an API key and does not call management endpoints.

## Required deployment configuration
Set these public, non-secret Vite variables when building the website:
- `VITE_AZURACAST_URL=https://radio.example.org`
- `VITE_AZURACAST_STATION_IDS=1,2` (replace with the station IDs created and approved by the MEDIA GHANA radio administrator)

The AzuraCast server must be HTTPS, allow browser CORS requests from the website origin, and publish a valid compatible mount-point URL. The station operator must confirm music, programme and rebroadcast rights before adding each station ID to the allow-list.

## Not yet deployed/active
No AzuraCast server URL or approved station-ID allow-list has been supplied/configured for this project. Therefore this adapter remains dormant on the public site until an operator-owned AzuraCast instance is deployed and configured. Do not claim that radio automation or live radio is running yet.

## Deployment and validation
After configuration, build with the pinned repository lockfile and run a browser playback test against a test station. Verify online/offline status, HTTPS, CORS, audio playback, mobile Safari/Chrome, and error states before declaring it operational.
