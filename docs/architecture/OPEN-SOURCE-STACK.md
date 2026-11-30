# ACTIVE MEDIA GHANA — Open-source platform architecture

## Operating principles

- Prefer free, self-hostable open-source software.
- Keep each major media service independently deployable and upgradeable.
- Keep persistent data in named volumes or documented external storage.
- Keep secrets out of Git; commit only safe example configuration.
- Preserve the Wix public front door and connect services through documented links or embeds.
- Back up data before upgrades and test restores.
- Do not call a service production-ready until deployment, security, playback and recovery tests pass.

## Service map

| Capability | Selected software | Role | Status |
|---|---|---|---|
| Live video | Owncast | Live streaming and audience playback | Deployment files committed; server deployment pending |
| Radio | AzuraCast | Web radio, AutoDJ, playlists and station management | Runbook planned; deployment pending |
| On-demand video | PeerTube | Video library and publishing | Planned |
| Media transport | MediaMTX | RTMP, SRT, WebRTC and other media routing | Planned |
| Edge HTTPS | Caddy | TLS termination and reverse proxy | Owncast configuration committed |
| Source control | GitHub | Version history and deployment source | Existing repository |
| Public front door | Wix | Public brand, navigation and service discovery | Preserve existing site |

## Central service registry\n\nThe machine-readable registry is `config/services.json`. Validate and inspect it with the dependency-free Python manager:\n\n\`\`\`bash\npython3 deployment/manager/servicectl.py validate\npython3 deployment/manager/servicectl.py list\npython3 deployment/manager/servicectl.py health\n\`\`\`\n\nOnly configure a `health_url` after a real endpoint exists and is controlled by the project. The manager checks only explicitly registered HTTP(S) endpoints. It does not deploy or restart services.\n\n## Deployment topology

The media services should be isolated by workload and resource needs. Owncast and Caddy are the first deployment unit. AzuraCast should be deployed using its official installer on a separate clean host or isolated server allocation, unless a later capacity and port review explicitly approves co-location. PeerTube requires its own database, cache, storage and media-processing capacity. Do not combine every service into one large Compose file.

## Production gates

1. Confirm server OS, CPU architecture, RAM, disk, public IP and Docker/Podman compatibility.
2. Confirm DNS and firewall rules for each service.
3. Deploy one service at a time.
4. Verify health, HTTPS, admin access, ingest, playback and restart persistence.
5. Configure off-host backups and perform a restore test.
6. Record versions, configuration changes and rollback steps.
7. Connect the tested service to Wix only after acceptance.

## Resource planning

AzuraCast documentation gives a minimum of 2 GB RAM and 20 GB disk, with 4 CPU cores, 4 GB RAM and 40 GB disk recommended for a small 5–10 station setup. These are AzuraCast-specific baseline figures, not a capacity estimate for the entire MEDIA platform. Add capacity for Owncast, video transcoding, concurrent listeners/viewers, storage and backups.

## Security

- Do not expose internal admin ports directly unless explicitly required.
- Use unique strong administrator credentials and MFA where supported.
- Keep SSH restricted to trusted operators.
- Use TLS for public web endpoints.
- Restrict RTMP ingest and protect stream keys.
- Never commit .env files, API keys, stream keys, passwords or private certificates.
- Patch the host OS and update containers with backups and rollback plans.
