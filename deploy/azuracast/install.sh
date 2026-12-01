#!/usr/bin/env bash
set -Eeuo pipefail

INSTALL_DIR="${AZURACAST_INSTALL_DIR:-/var/azuracast}"
UPSTREAM_INSTALLER="https://raw.githubusercontent.com/AzuraCast/AzuraCast/main/docker.sh"

fail() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }
info() { printf '\n[MEDIA GHANA / AZURACAST] %s\n' "$*"; }

case "$(uname -m)" in
  x86_64|aarch64|arm64) ;;
  *) fail "Unsupported CPU architecture: $(uname -m). AzuraCast supports x86_64 and ARM64." ;;
esac

command -v curl >/dev/null 2>&1 || fail "curl is required. Install curl and rerun."
command -v df >/dev/null 2>&1 || fail "df is required."

if [[ -r /proc/meminfo ]]; then
  mem_kb="$(awk '/MemTotal:/ {print $2}' /proc/meminfo)"
  if [[ "${mem_kb:-0}" -lt 2097152 ]]; then
    fail "At least 2 GiB RAM is required. 4 GiB is recommended for a small multi-station setup."
  fi
fi

available_kb="$(df -Pk "$(dirname "$INSTALL_DIR")" 2>/dev/null | awk 'NR==2 {print $4}')"
if [[ -n "${available_kb:-}" && "$available_kb" -lt 20971520 ]]; then
  fail "At least 20 GiB free disk space is required at $(dirname "$INSTALL_DIR")."
fi

if [[ -e "$INSTALL_DIR/docker-compose.yml" || -e "$INSTALL_DIR/.env" || -e "$INSTALL_DIR/azuracast.env" ]]; then
  fail "An AzuraCast installation already exists at $INSTALL_DIR. This installer will not overwrite it."
fi

info "Installing into $INSTALL_DIR"
info "The official AzuraCast Docker Utility Script will handle Docker/Compose setup and service installation."
info "This requires a persistent Linux host and may publish web and radio ports. Review port conflicts before proceeding."

mkdir -p "$INSTALL_DIR"
cd "$INSTALL_DIR"

curl --fail --silent --show-error --location "$UPSTREAM_INSTALLER" --output docker.sh
chmod 0755 docker.sh

[[ -s docker.sh ]] || fail "The official AzuraCast installer download was empty."
bash -n docker.sh || fail "The downloaded official installer did not pass Bash syntax validation."

info "Starting the official interactive AzuraCast installer."
info "Follow its prompts. Do not expose the admin interface before setting a strong administrator password."
./docker.sh install

info "Installer command finished. Verify the services with: cd '$INSTALL_DIR' && docker compose ps"
info "Complete the first-run setup and confirm HTTPS, station mount points, stream ports, backups and music licensing before public launch."
