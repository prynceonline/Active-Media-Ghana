# ACTIVE MEDIA GHANA — no-server deployment path

**Current environment:** no VPS, Linux host, spare server, or Docker deployment environment has been supplied.

## What is ready

- Public Wix front door is retained.
- GitHub source repository is retained: https://github.com/prynceonline/Active-Media-Ghana
- Owncast deployment template and reverse-proxy configuration are committed under `deployment/owncast/`.
- Open-source stack architecture and AzuraCast deployment runbook are committed.
- A read-only host preflight check is provided under `deployment/preflight/`.\n- A machine-readable service registry and dependency-free manager are provided under `config/services.json` and `deployment/manager/`.\n- Backup, restore and health-check scripts are provided under `deployment/operations/`.

## What is not live

Owncast and AzuraCast are not deployed or running. No streaming URL, ingest endpoint, radio stream, or production status should be advertised yet. A GitHub repository stores source and configuration; it is not a media server and does not provide persistent live-streaming capacity.

## Repository checks available now\n\nThese checks can be run without a server using Python 3 and Bash:\n\n\`\`\`bash\npython3 deployment/manager/servicectl.py validate\npython3 deployment/manager/servicectl.py list\npython3 -m unittest discover -s deployment/manager/tests -v\n\`\`\`\n\nThe manager reports endpoints as not configured until real health URLs are supplied.\n\n## Deployment sequence when a host becomes available

1. Confirm ownership/control of the Linux host, SSH access, public IP, DNS control, and backup destination.
2. Run `bash deployment/preflight/check-host.sh` and review every warning.
3. Size and isolate services. Owncast and AzuraCast should not be combined casually; AzuraCast's bundled stack and port/resource requirements need a dedicated allocation or an explicit architecture review.
4. Install Docker Engine and the Compose plugin using the official instructions for the exact Linux distribution. Prefer the distribution-specific package repository for maintained hosts; the convenience script is for development/testing rather than production.
5. Configure DNS and firewall rules deliberately. Expose only required public endpoints; keep administration private or protected.
6. Deploy Owncast first using `deployment/owncast/README.md`, then verify HTTPS, RTMP ingest, playback, administration access, persistence, backup, and restore.
7. Deploy AzuraCast on its reviewed host/allocation using `deployment/azuracast/README.md`.
8. Add PeerTube and the remaining services only after the preceding stage passes its acceptance checks.
9. Connect verified public service URLs to Wix. Do not publish placeholders as working services.

## Cost and availability reality

The software in this repository is open source, but reliable public media delivery still needs compute, storage, bandwidth, DNS, and a stable internet connection. Free tiers may impose sleep, bandwidth, storage, or usage limits and are not assumed to be suitable for continuous live streaming. Do not enter payment details or create paid resources without explicit approval.

## Required inputs before production deployment

- Linux host or VPS details and proof of administrative access
- Host distribution/version, CPU architecture, RAM, and available disk
- Public IP and domain/subdomain DNS control
- Available network ports and firewall policy
- Backup destination and recovery contact/process

Until these exist, continue building and validating repository assets locally/through CI; do not claim production deployment.
