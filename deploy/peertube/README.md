# MEDIA GHANA — PeerTube video platform

Production-oriented deployment package based on PeerTube's official Docker Compose stack. PeerTube application image is pinned to v8.3.2.

## Host requirement

Deploy on a dedicated Linux server with its own public IP. This stack binds TCP ports 80, 443 and 1935. The existing Owncast package also binds 80/443; do not run both default proxy stacks on the same IP. A shared reverse-proxy architecture must be designed separately, not improvised by changing existing ports.

Requirements: Docker Engine, Docker Compose v2, persistent disk, a domain/subdomain with public DNS A/AAAA records, and adequate upload bandwidth. PeerTube's hostname is effectively permanent after its first start.

## Configure

1. Copy .env.example to .env.
2. Set PEERTUBE_WEBSERVER_HOSTNAME and POSTFIX_myhostname to the real hostname.
3. Set PEERTUBE_ADMIN_EMAIL and PEERTUBE_SMTP_FROM to addresses you control.
4. Generate a secret with openssl rand -hex 32 and a separate strong random PostgreSQL password. Store both only in .env.
5. Prepare directories and download the official v8.3.2 Nginx template:

    mkdir -p docker-volume/{nginx,nginx-logs,certbot/conf,data,config,db,redis,opendkim/keys}
    curl -fsSL https://raw.githubusercontent.com/Chocobozzz/PeerTube/v8.3.2/support/nginx/peertube -o docker-volume/nginx/peertube

6. Validate and start:

    docker compose --env-file .env config --quiet
    docker compose --env-file .env pull
    docker compose --env-file .env up -d

The official Nginx template expects Let's Encrypt certificates. Before production startup, obtain the initial certificate for the hostname using the official Docker guide's Certbot standalone procedure (temporarily free port 80), then start the full stack. The Certbot sidecar renews certificates thereafter.

## Network and security

- Allow inbound TCP 80 and 443 for web/HTTPS and TCP 1935 only if RTMP live ingest is required.
- Do not expose PostgreSQL, Redis or PeerTube's internal API port 9000.
- Keep credentials, .env, database and media storage out of Git.
- Configure moderation, registration policy, federation policy, upload limits and storage quotas before opening public registration.
- Publish only media you own or are authorised to distribute.

## Verification

    docker compose --env-file .env ps
    docker compose --env-file .env logs --tail=100 peertube webserver postgres
    curl -fsS https://YOUR_HOSTNAME/api/v1/config >/dev/null

This endpoint is only an API smoke test. Also verify admin login, upload/transcoding, playback, federation policy, email and real RTMP ingest before calling the instance production-ready.

## Backups and cost

Back up PostgreSQL and the matching docker-volume/data, docker-volume/config, and certificate/configuration directories. Encrypt off-server copies and test restoration before upgrades. Large video libraries need substantial disk space and outbound bandwidth.

PeerTube is free/open-source software, but public hosting, storage, backups, bandwidth and a domain may cost money. This repository contains deployment source only: no server, domain, certificate or live instance has been provisioned by this commit.
