#!/bin/sh
set -eu
: "${PEERTUBE_WEBSERVER_HOSTNAME:?Set PEERTUBE_WEBSERVER_HOSTNAME in .env}"
command -v curl >/dev/null 2>&1 || { echo "curl is required" >&2; exit 2; }
url="https://$PEERTUBE_WEBSERVER_HOSTNAME/api/v1/config"
curl --fail --silent --show-error --max-time 20 "$url" >/dev/null
echo "PeerTube public API endpoint responded: $url"
