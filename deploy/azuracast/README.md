# MEDIA GHANA — AzuraCast radio automation

AzuraCast is the selected open-source radio automation and station-management engine for MEDIA ACTIVE GHANA. It provides station administration, playlists, scheduling, streaming, public Now Playing metadata and listener statistics.

- Official project: https://github.com/AzuraCast/AzuraCast
- Official Docker installation guide: https://azuracast.com/docs/getting-started/installation/docker/
- Official requirements: https://azuracast.com/docs/getting-started/requirements/
- Licence: AGPL-3.0

## What this package provides

- A guarded installer wrapper that downloads and runs the official AzuraCast Docker Utility Script.
- Preflight checks for supported CPU architecture, minimum RAM and free disk.
- A non-destructive guard that refuses to overwrite an existing AzuraCast installation.
- A documented connection to the existing MEDIA GHANA player through its read-only Now Playing API.

The wrapper does not fork or replace the official AzuraCast installer or compose stack.

## Requirements and real costs

AzuraCast software is free/open source. The machine, electricity, public IP, domain, storage and internet upload bandwidth are not necessarily free.

Official minimum host requirements are 64-bit x86_64 or ARM64, 2 GiB RAM and 20 GiB disk. The official recommendation for a small hobby setup (around 5–10 stations) is 4 CPU cores, 4 GiB RAM and 40 GiB disk. More stations and listeners require more resources.

A persistent Linux host with Docker/Podman support, administrator privileges, stable internet and a public network connection is required. GitHub Pages and Supabase Edge Functions are not radio-streaming hosts and cannot run AzuraCast.

## Port and server-conflict warning

AzuraCast's default installation uses web ports 80/443 and a radio port range (normally 8000–8500). The repository's Owncast package also uses 80/443, and the PeerTube package binds 80/443/1935.

**Do not install all three default stacks on the same server/IP as-is.** They will conflict for web ports. A shared reverse-proxy and port plan must be designed first, or the engines must use separate hosts/IPs. Do not change ports blindly: station mount-point URLs and the existing player integration must match the actual configured ports.

## Install on a dedicated host

On a fresh, supported Linux host, clone the repository and run:

```bash
git clone https://github.com/prynceonline/Active-Media-Ghana.git
cd Active-Media-Ghana/deploy/azuracast
sudo env AZURACAST_INSTALL_DIR=/var/azuracast ./install.sh
```

The script downloads the current official AzuraCast `docker.sh`, validates its shell syntax, then runs the official interactive installation. Review the official installer prompts and installation output. Do not run this on the same IP as the existing Owncast or PeerTube deployment packages until the shared ingress design is complete.

After installation:

1. Complete first-run setup and create a strong unique super-administrator password.
2. Create only stations that MEDIA GHANA operates or is authorised to manage.
3. Configure mount points, playlists and schedules with properly licensed audio.
4. Verify the station's Now Playing API at `https://YOUR_RADIO_HOST/api/nowplaying`.
5. Record the actual station ID and stream URL. Never guess IDs or extract hidden streams from third-party sites.
6. Confirm HTTPS, CORS, audio playback, mobile playback, backup/restore and monitoring.

## Connect the existing public player

The frontend already supports AzuraCast's public Now Playing endpoint. Configure these GitHub Actions repository variables for the Vite build only after the operator-owned instance is deployed and the station has been reviewed:

- `VITE_AZURACAST_URL`: the HTTPS base URL of the operator-owned AzuraCast instance.
- `VITE_AZURACAST_STATION_IDS`: comma-separated IDs of only the MEDIA GHANA-operated or explicitly authorised stations.

The integration does not send an API key. It only lists the explicit station-ID allow-list and uses the station's public `listen_url`. It must not be used to scrape or rebroadcast other stations without permission.

## Current deployment status

**Installer package committed; AzuraCast is not installed or running yet.** No persistent server hostname, IP, SSH session or firewall control is connected to this ChatGPT workspace. A GitHub commit cannot install a Docker service on a server it does not control.

This repository does not add a fake radio station, guessed stream URL, administrator account or secret. The actual install must run on a persistent host and pass the go-live checks above.

## Backups and updates

Use the official AzuraCast backup and update procedures. Back up the complete installation and station media to a separate location, encrypt backups, and test restoration. Before updates, review the official release notes and take a fresh backup.
