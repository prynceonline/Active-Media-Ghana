# PeerTube operations

Run from this directory on the dedicated PeerTube host.

## Start and inspect

    docker compose --env-file .env config --quiet
    docker compose --env-file .env pull
    docker compose --env-file .env up -d
    docker compose --env-file .env ps
    docker compose --env-file .env logs --tail=100 peertube webserver postgres redis

## Health check

    set -a
    . ./.env
    set +a
    sh ./health-check.sh

This checks the public HTTPS API config endpoint only; it does not prove upload, transcoding, playback, federation, email or live ingest.

## PostgreSQL backup

    mkdir -p backups
    docker compose --env-file .env exec -T postgres sh -c 'PGUSER="$POSTGRES_USER" PGPASSWORD="$POSTGRES_PASSWORD" pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > "backups/peertube-$(date -u +%Y%m%dT%H%M%SZ).sql"

Also back up matching media data, config and certificate directories. Coordinate a maintenance window or stop writes during full snapshots. Encrypt and copy backups off-server; test restoration before upgrades.

## Upgrade

Read the official changelog and version-specific upgrade notes first. Back up PostgreSQL and persistent media/configuration. Change the pinned PeerTube image deliberately, pull, and follow the official Docker upgrade procedure. Never use docker compose down -v on production unless you understand which volumes it removes and have verified backups.
