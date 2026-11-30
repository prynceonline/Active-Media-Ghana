#!/usr/bin/env bash
# Basic Owncast/Caddy health snapshot. Read-only.
set -u

COMPOSE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../owncast" && pwd)"
cd "$COMPOSE_DIR" || exit 2

if ! command -v docker >/dev/null 2>&1 || ! docker info >/dev/null 2>&1; then
  echo "[FAIL] Docker daemon is unavailable."
  exit 2
fi

echo "ACTIVE MEDIA GHANA — Owncast health"
docker compose ps

OWNCAST_STATE="$(docker inspect --format '{{.State.Status}}' active-media-owncast 2>/dev/null || true)"
CADDY_STATE="$(docker inspect --format '{{.State.Status}}' active-media-caddy 2>/dev/null || true)"
[ "$OWNCAST_STATE" = "running" ] && echo "[PASS] Owncast container running" || { echo "[FAIL] Owncast container state: ${OWNCAST_STATE:-missing}"; exit 1; }
[ "$CADDY_STATE" = "running" ] && echo "[PASS] Caddy container running" || { echo "[FAIL] Caddy container state: ${CADDY_STATE:-missing}"; exit 1; }

if [ -f .env ]; then
  # shellcheck disable=SC1091
  set -a
  . ./.env
  set +a
else
  echo "[WARN] .env is missing; HTTPS check skipped."
  exit 1
fi

if [ -n "${MEDIA_DOMAIN:-}" ] && command -v curl >/dev/null 2>&1; then
  if curl --fail --silent --show-error --max-time 10 "https://$MEDIA_DOMAIN/" -o /dev/null; then
    echo "[PASS] HTTPS endpoint responded successfully"
  else
    echo "[FAIL] HTTPS endpoint check failed for $MEDIA_DOMAIN"
    exit 1
  fi
else
  echo "[WARN] MEDIA_DOMAIN or curl unavailable; HTTPS check skipped."
  exit 1
fi

echo "[NOTE] This check does not prove RTMP ingest, encoder compatibility, viewer playback, backups, or restore. Test those separately."
