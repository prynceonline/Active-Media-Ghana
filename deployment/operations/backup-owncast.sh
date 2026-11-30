#!/usr/bin/env bash
# Create a compressed, read-only snapshot of the Owncast Docker volume.
set -Eeuo pipefail

: "${OWNCAST_VOLUME:?Set OWNCAST_VOLUME to the exact Docker volume name}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
ARCHIVE="$BACKUP_DIR/owncast-$STAMP.tar.gz"

command -v docker >/dev/null 2>&1 || { echo "Docker is required." >&2; exit 1; }
docker info >/dev/null 2>&1 || { echo "Docker daemon is not reachable." >&2; exit 1; }
docker volume inspect "$OWNCAST_VOLUME" >/dev/null 2>&1 || {
  echo "Docker volume not found: $OWNCAST_VOLUME" >&2
  exit 1
}

mkdir -p "$BACKUP_DIR"
BACKUP_ABS="$(cd "$BACKUP_DIR" && pwd)"
ARCHIVE="$BACKUP_ABS/$(basename "$ARCHIVE")"

echo "Backing up volume: $OWNCAST_VOLUME"
echo "Archive: $ARCHIVE"
docker run --rm \
  -v "$OWNCAST_VOLUME:/source:ro" \
  -v "$BACKUP_ABS:/backup" \
  alpine:3.20 \
  sh -eu -c 'tar -czf "/backup/$1" -C /source .' sh "$(basename "$ARCHIVE")"

gzip -t "$ARCHIVE"
sha256sum "$ARCHIVE" > "$ARCHIVE.sha256"
echo "Backup created and gzip-verified."
echo "Checksum: $ARCHIVE.sha256"
echo "Copy both files to encrypted off-host storage. Do not leave the only backup on this server."
