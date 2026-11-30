# ACTIVE MEDIA GHANA — Owncast deployment

This deployment adds Owncast as the first self-hosted live-streaming service.
It is isolated under this directory and does not modify the existing Wix site
or other media services.

## Requirements

- A Linux server with a public IPv4/IPv6 address
- Docker Engine and the Docker Compose plugin
- A domain/subdomain whose DNS points to the server
- TCP ports 80, 443 and 1935 reachable from the internet
- Enough disk space for live-stream storage and backups

## Configure

```sh
cd deployment/owncast
cp .env.example .env
```

Edit `.env` and set `MEDIA_DOMAIN` to the real streaming hostname.
Do not commit the real `.env` file.

## Start

```sh
docker compose config
docker compose pull
docker compose up -d
docker compose ps
docker compose logs --tail=100 owncast caddy
```

Caddy obtains and renews HTTPS certificates automatically when the domain
resolves to this server and ports 80/443 are publicly reachable.

## Ports and persistence

- TCP 80/443: public HTTP/HTTPS through Caddy
- TCP 1935: RTMP ingest for OBS and compatible encoders
- Owncast web/admin interface: private to the Docker network, exposed through Caddy
- `owncast-data`: persistent Owncast configuration, database and media data
- `caddy-data` and `caddy-config`: persistent TLS certificates and Caddy state

The Owncast admin interface still requires its own strong administrator
credentials. Keep the Docker host and operating system patched. Restrict SSH
to trusted administrators and configure firewall rules before launch.

## Backup

Stop writes or use a consistent volume backup method before copying the
`owncast-data` volume. Store encrypted backups outside this server and test
restoration before relying on them.

## Rollback

```sh
docker compose down
```

This stops the containers but preserves named volumes. Do not use
`docker compose down -v` unless you intentionally want to delete persistent
media data.

## Production gate

Do not announce the stream as live until DNS, HTTPS, RTMP ingest, playback,
administrator access, restart persistence and backup restoration have all
been tested on the actual server.
