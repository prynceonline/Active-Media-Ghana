#!/usr/bin/env sh
set -eu

cd "$(dirname "$0")"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
ARCHIVE="${BACKUP_DIR}/owncast-data-${STAMP}.tar.gz"
WAS_RUNNING=0

mkdir -p "$BACKUP_DIR"
if docker compose ps --status running --services | grep -qx owncast; then
  WAS_RUNNING=1
fi

restart_service() {
  if [ "$WAS_RUNNING" -eq 1 ]; then
    docker compose start owncast >/dev/null
  fi
}
trap restart_service EXIT INT TERM

# Stop Owncast briefly so its database and media files are captured consistently.
if [ "$WAS_RUNNING" -eq 1 ]; then
  docker compose stop owncast
fi

if [ ! -d ./owncast-data ]; then
  echo "ERROR: ./owncast-data does not exist; refusing to create an empty backup." >&2
  exit 1
fi

tar -czf "$ARCHIVE" -C . owncast-data
tar -tzf "$ARCHIVE" >/dev/null
printf 'Backup verified: %s\n' "$ARCHIVE"
