#!/usr/bin/env bash
# Restore into a NEW or EMPTY Docker volume only. Never overwrites a populated volume.
set -Eeuo pipefail

if [ "$#" -ne 2 ]; then
  echo "Usage: $0 /absolute/path/to/owncast-backup.tar.gz NEW_EMPTY_VOLUME_NAME" >&2
  exit 2
fi

ARCHIVE="$1"
TARGET_VOLUME="$2"

[ -f "$ARCHIVE" ] || { echo "Backup archive not found: $ARCHIVE" >&2; exit 1; }
case "$TARGET_VOLUME" in
  ""|*[!a-zA-Z0-9_.-]*) echo "Invalid Docker volume name." >&2; exit 2 ;;
esac
command -v docker >/dev/null 2>&1 || { echo "Docker is required." >&2; exit 1; }
docker info >/dev/null 2>&1 || { echo "Docker daemon is not reachable." >&2; exit 1; }

gzip -t "$ARCHIVE"
if docker volume inspect "$TARGET_VOLUME" >/dev/null 2>&1; then
  HAS_CONTENT="$(docker run --rm -v "$TARGET_VOLUME:/target:ro" alpine:3.20 sh -c 'find /target -mindepth 1 -print -quit')"
  [ -z "$HAS_CONTENT" ] || {
    echo "Refusing restore: target volume is not empty: $TARGET_VOLUME" >&2
    exit 1
  }
else
  docker volume create "$TARGET_VOLUME" >/dev/null
fi

printf 'This will populate the EMPTY volume "%s" from "%s".\n' "$TARGET_VOLUME" "$ARCHIVE"
printf 'Type RESTORE to continue: '
read -r CONFIRM
[ "$CONFIRM" = "RESTORE" ] || { echo "Cancelled."; exit 1; }

docker run --rm \
  -v "$TARGET_VOLUME:/target" \
  -v "$(cd "$(dirname "$ARCHIVE")" && pwd):/backup:ro" \
  alpine:3.20 \
  sh -eu -c 'tar -xzf "/backup/$1" -C /target' sh "$(basename "$ARCHIVE")"

echo "Restore extraction completed into $TARGET_VOLUME."
echo "Do not point production traffic at this volume until the restored service is started and verified."
