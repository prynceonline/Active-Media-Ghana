#!/usr/bin/env sh
set -eu

: "${MEDIA_STREAM_DOMAIN:?Set MEDIA_STREAM_DOMAIN in deploy/owncast/.env}"
: "${RTMP_HOST:=${MEDIA_STREAM_DOMAIN}}"
: "${RTMP_PORT:=1935}"

BASE_URL="https://${MEDIA_STREAM_DOMAIN}"
echo "Checking HTTPS endpoint: ${BASE_URL}"
HTTP_CODE="$(curl --silent --show-error --location --output /dev/null --write-out '%{http_code}' --max-time 15 "${BASE_URL}/")"
case "$HTTP_CODE" in
  2??|3??) echo "PASS: HTTPS endpoint returned ${HTTP_CODE}" ;;
  *) echo "FAIL: HTTPS endpoint returned ${HTTP_CODE}" >&2; exit 1 ;;
esac

echo "Checking RTMP TCP port: ${RTMP_HOST}:${RTMP_PORT}"
if command -v nc >/dev/null 2>&1; then
  nc -z -w 5 "${RTMP_HOST}" "${RTMP_PORT}"
elif command -v timeout >/dev/null 2>&1; then
  timeout 5 sh -c ':</dev/tcp/"$1"/"$2"' sh "${RTMP_HOST}" "${RTMP_PORT}"
else
  echo "SKIP: install netcat (nc) or timeout to test RTMP connectivity"
  exit 2
fi
echo "PASS: RTMP TCP port is reachable"
