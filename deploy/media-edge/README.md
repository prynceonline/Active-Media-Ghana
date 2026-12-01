# MEDIA ACTIVE GHANA — shared media edge gateway

One Caddy HTTPS entry point for the separate Owncast, PeerTube and AzuraCast engines. This avoids competing host bindings on TCP 80/443. It is a gateway package, not a claim that any backend is installed or live.

## Topology

- `live.example.com` → Owncast internal HTTP service
- `video.example.com` → PeerTube's internal webserver
- `radio.example.com` → AzuraCast's internal web interface
- Public host ports 80/443 are owned only by this gateway. UDP 443 is optional HTTP/3.
- Each engine keeps its own database, media storage, admin account and backup lifecycle.

## Prerequisites

A persistent Linux server with Docker Engine and Compose v2, DNS control for all three hostnames, public TCP 80/443, persistent disk, and sufficient upload bandwidth. These hosting resources and domain registration may cost money even though the software is open source.

Before starting this gateway, stop the standalone Caddy service in `deploy/owncast` and the host-published PeerTube webserver in `deploy/peertube`. Do not run two services that bind host 80/443. Keep Owncast RTMP TCP 1935 and PeerTube RTMP TCP 1935 disabled or assign separate ingest ports if both are needed; they cannot share the same host port.

## Configure and start gateway

```sh
cd deploy/media-edge
cp .env.example .env
# Edit all three domains and upstreams to match the real deployment.
docker network create media-edge 2>/dev/null || true
docker compose config --quiet
docker compose pull
docker compose up -d
```

The Compose file creates the named `media-edge` network. Attach each backend's web container to this network after identifying its actual container name:

```sh
docker network connect media-edge <owncast-web-container>
docker network connect media-edge <peertube-webserver-container>
docker network connect media-edge <azuracast-web-container>
```

Set the upstream values in `.env` to the matching Docker DNS name and internal HTTP port. Use `docker inspect` and the engine's official documentation to confirm these values; do not guess container names or expose database/Redis/admin-only ports. The upstream containers must be reachable on `media-edge`.

## Safe migration order

1. Back up each engine's database, media and configuration first.
2. Verify all three DNS records point to this server.
3. Identify each actual container and internal HTTP port; test reachability from a temporary container on `media-edge`.
4. Stop the existing standalone Caddy and PeerTube host web bindings in a planned maintenance window.
5. Start this gateway and validate HTTPS, redirects, WebSockets, uploads and playback on each hostname.
6. Keep RTMP ingest separate; only expose it when needed and assign unique host ports.
7. Verify automatic certificate renewal and restore backups before production sign-off.

Do not use this generic gateway unchanged if the PeerTube webserver's configured redirects or TLS mode require HTTPS upstream. Confirm its generated Nginx configuration first. AzuraCast's streaming listener ports are separate from its web UI and must be published/routed according to its official deployment configuration. Do not proxy station streaming ports through these web routes.

## Checks and rollback

```sh
docker compose config --quiet
docker compose ps
docker compose logs --tail=100 caddy
```

For rollback, stop this gateway, restore the previous proxy and host bindings, then restore engine data only if the migration altered it. Do not delete volumes or media directories during rollback.

## Current deployment status

**Gateway source package only.** No server, domains, firewall or running engines were provisioned by this repository change. The gateway becomes operational only after a host operator completes the steps above and tests each hostname.
