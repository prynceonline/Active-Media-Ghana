# MEDIA GHANA — Owncast live streaming

This deployment adds a self-hosted live video service behind Caddy HTTPS. It is an infrastructure module for ACTIVE MEDIA GHANA, not a replacement for the existing Wix front door, staff desk, or Supabase modules.

## Included services

- Owncast `0.3.0`: live video, HLS playback, chat and administration.
- Caddy `2-alpine`: automatic HTTPS certificates and reverse proxy.
- Persistent Owncast data at `./owncast-data`.
- Persistent Caddy certificate/configuration volumes.

The Owncast web interface is exposed only to the private Docker network. RTMP ingest is published on TCP port 1935. The reverse proxy forwards web traffic and WebSocket connections over HTTPS.

## Requirements before deployment

1. A persistent Linux server with Docker Engine and the Docker Compose plugin.
2. A DNS hostname dedicated to the live service, for example `live.your-domain.example`, pointing to the server's public IP.
3. Inbound TCP ports 80, 443 and 1935 allowed by the server/cloud firewall. UDP 443 is optional for HTTP/3.
4. Enough persistent disk space and a backup plan for the Owncast data directory.
5. Control of the hostname's DNS records.

Do not expose Owncast's port 8080 publicly. Keep the server's administrative access protected. RTMP ingest uses a stream key; use a strong unique key and restrict port 1935 at the firewall where practical.

## Deploy

From the repository root:

```sh
cd deploy/owncast
cp .env.example .env
```

Edit `.env` and set `MEDIA_STREAM_DOMAIN` to the real DNS hostname. Then validate and start:

```sh
docker compose config
docker compose pull
docker compose up -d
docker compose ps
```

Check service logs:

```sh
docker compose logs --tail=100 owncast
docker compose logs --tail=100 caddy
```

Once DNS resolves and ports 80/443 are reachable, Caddy obtains and renews the HTTPS certificate. Open `https://YOUR_HOSTNAME/admin` to complete Owncast setup.

## First-login security

Owncast's documented default admin credentials are `admin` / `abc123`. Change the admin password immediately. Also replace the default stream key with a long, unique secret before any broadcast. Do not commit real passwords, stream keys, or production `.env` files to Git.

## Broadcasting

In OBS or compatible broadcast software:

- Server: `rtmp://YOUR_HOSTNAME/live`
- Stream key: the unique key configured in Owncast

Audience playback is available at `https://YOUR_HOSTNAME`. Test with a private/unlisted rehearsal before promoting the channel publicly.

## Backups and updates

Back up `owncast-data/` before upgrades and on a regular schedule. Preserve the Caddy Docker volumes so certificates and proxy state survive server maintenance. Never delete the data directory as part of a routine restart.

To pull the pinned image and recreate the services:

```sh
docker compose pull
docker compose up -d
docker compose ps
```

Review Owncast release notes before changing the pinned version. Test upgrades and restore procedures before production use.

## Go-live verification checklist

- [ ] DNS hostname resolves to the intended server.
- [ ] TCP 80 and 443 are reachable and HTTPS certificate is valid.
- [ ] Owncast admin login works and default password has been changed.
- [ ] Default stream key has been replaced with a unique secret.
- [ ] TCP 1935 is reachable by the authorised broadcaster.
- [ ] A test broadcast reaches Owncast and plays over HTTPS on desktop and mobile.
- [ ] Chat/WebSocket works through Caddy.
- [ ] Owncast port 8080 is not publicly reachable.
- [ ] Data survives a container restart and a backup has been tested.

## Reverse-proxy security headers

The included Caddy site adds HSTS, `X-Content-Type-Options: nosniff`, a strict referrer policy and a permissions policy disabling camera, microphone and geolocation access. HSTS is enabled only for the configured hostname; do not add `includeSubDomains` unless every subdomain is HTTPS-ready.

## Current status

**Source configuration committed; production deployment not yet performed.** A server, DNS hostname and firewall access are required to run the service. Do not describe Owncast as live until the go-live checks above pass.
