#!/usr/bin/env bash
# Read-only host readiness check for ACTIVE MEDIA GHANA.
# This script does not install packages, open ports, or modify the host.
set -u

PASS=0
WARN=0
FAIL=0

ok()   { printf '[PASS] %s\n' "$1"; PASS=$((PASS + 1)); }
warn() { printf '[WARN] %s\n' "$1"; WARN=$((WARN + 1)); }
fail() { printf '[FAIL] %s\n' "$1"; FAIL=$((FAIL + 1)); }

printf '\nACTIVE MEDIA GHANA — host preflight\n'
printf '%s\n' 'Read-only checks only; no changes will be made.'
printf '%s\n\n' '--------------------------------------'

if [ "$(uname -s 2>/dev/null || true)" = "Linux" ]; then
  ok "Linux operating system detected"
else
  warn "Not running Linux. Use a supported Linux host for the production self-hosted stack."
fi

if [ -r /etc/os-release ]; then
  . /etc/os-release
  printf 'OS: %s %s\n' "${PRETTY_NAME:-unknown}" "${VERSION_ID:-}"
else
  warn "Could not identify Linux distribution (/etc/os-release unavailable)"
fi

ARCH="$(uname -m 2>/dev/null || echo unknown)"
printf 'Architecture: %s\n' "$ARCH"
case "$ARCH" in
  x86_64|aarch64|arm64) ok "64-bit x86/ARM architecture detected" ;;
  *) warn "Architecture needs compatibility review before deployment" ;;
esac

if command -v nproc >/dev/null 2>&1; then
  CPU="$(nproc)"
  printf 'CPU cores visible: %s\n' "$CPU"
  [ "$CPU" -ge 2 ] && ok "At least 2 CPU cores visible" || warn "Fewer than 2 CPU cores visible"
else
  warn "Could not determine CPU count"
fi

if command -v free >/dev/null 2>&1; then
  MEM_KB="$(awk '/MemTotal/ {print $2}' /proc/meminfo 2>/dev/null || echo 0)"
  MEM_GB="$(awk -v k="$MEM_KB" 'BEGIN {printf "%.1f", k/1048576}')"
  printf 'RAM: %s GiB (approx.)\n' "$MEM_GB"
  awk -v k="$MEM_KB" 'BEGIN {exit !(k >= 2097152)}' && ok "At least 2 GiB RAM visible" || warn "Less than 2 GiB RAM; streaming services may not be viable"
else
  warn "Could not inspect available RAM"
fi

if command -v df >/dev/null 2>&1; then
  DISK_KB="$(df -Pk . 2>/dev/null | awk 'NR==2 {print $4}')"
  DISK_KB="${DISK_KB:-0}"
  DISK_GB="$(awk -v k="$DISK_KB" 'BEGIN {printf "%.1f", k/1048576}')"
  printf 'Free space on current filesystem: %s GiB\n' "$DISK_GB"
  awk -v k="$DISK_KB" 'BEGIN {exit !(k >= 20480*1024)}' && ok "At least 20 GiB free on current filesystem" || warn "Less than 20 GiB free; storage planning required"
else
  warn "Could not inspect free disk space"
fi

if command -v docker >/dev/null 2>&1; then
  ok "Docker CLI installed: $(docker --version 2>/dev/null || echo version unavailable)"
  if docker info >/dev/null 2>&1; then
    ok "Docker daemon is reachable for the current user"
  elif sudo -n docker info >/dev/null 2>&1; then
    ok "Docker daemon is reachable through passwordless sudo"
  else
    warn "Docker daemon is not reachable for the current user"
  fi
else
  warn "Docker is not installed"
fi

if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
  ok "Docker Compose plugin available: $(docker compose version --short 2>/dev/null || true)"
else
  warn "Docker Compose plugin is not available"
fi

for port in 80 443 1935; do
  if command -v ss >/dev/null 2>&1; then
    if ss -ltn 2>/dev/null | awk '{print $4}' | grep -Eq "[:.]$port$"; then
      warn "TCP port $port appears to be listening already; review before deployment"
    else
      ok "TCP port $port does not appear to be listening"
    fi
  else
    warn "Cannot inspect port $port because ss is unavailable"
    break
  fi
done

printf '\n--------------------------------------\n'
printf 'Summary: %s passed, %s warnings, %s failures\n' "$PASS" "$WARN" "$FAIL"
if [ "$FAIL" -gt 0 ]; then
  printf '%s\n' 'Result: NOT READY — resolve failures and rerun.'
  exit 2
elif [ "$WARN" -gt 0 ]; then
  printf '%s\n' 'Result: REVIEW REQUIRED — warnings are not automatic approval.'
  exit 1
else
  printf '%s\n' 'Result: BASIC HOST CHECKS PASSED — complete service-specific sizing, security, DNS and backup reviews before deployment.'
fi
