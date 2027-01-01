# MEDIA Ghana — production host allocation and installation plan

## Decision

Keep the four selected open-source services, but deploy them as isolated services on host groups. Do not combine the current Compose files on one IP: both Owncast's Caddy service and PeerTube's Nginx webserver publish TCP 80/443, and both publish RTMP TCP 1935. Starting both stacks unchanged on one host causes port collisions.

## Selected deployment allocation

| Service | Host group | Deployment | Public ingress |
|---|---|---|---|
| AzuraCast | radio-dedicated | Official Docker installer | Dedicated radio hostname; documented web and streaming ports |
| Owncast + Caddy | media-live | Existing Compose package | 80/443 web; 1935 RTMP ingest |
| PeerTube | video-platform | Existing Compose package | 80/443 web; 1935 only if RTMP ingest is enabled |

Each host must have its own public IP or a separately engineered shared reverse-proxy/network design. Do not change port mappings without testing a complete proxy architecture.

## Installation gates
1. Confirm that the account owner controls the server and domain.
2. Run deployment/preflight/check-host.sh and review CPU, RAM, disk, Docker, Compose and occupied ports.
3. Confirm DNS A/AAAA records and firewall rules.
4. Generate unique secrets on the host. Keep .env, passwords, stream keys and API tokens out of Git.
5. Validate Compose configuration and pull pinned images.
6. Start one service group at a time; inspect container health and logs.
7. Configure admin credentials, registration/moderation policies, upload limits, backups and update procedures.
8. Test real end-to-end ingest and audience playback from an external device/network.
9. Add public and health URLs to config/services.json only after successful verification.

## Service-specific gates

### AzuraCast
- Use the official installer and current official deployment documentation.
- Confirm sufficient RAM, CPU, disk, open ports and outbound bandwidth.
- Configure a station and AutoDJ only with audio the project owns or is licensed to broadcast.
- Test ingest, listener output, metadata, mobile playback and restart recovery.

### Owncast
- Use deploy/owncast/compose.yaml on its isolated host.
- Set MEDIA_STREAM_DOMAIN to a hostname whose DNS points to that host.
- Verify Caddy TLS, change default admin password and stream key, test RTMP ingest and HTTPS playback.
- Ensure Owncast's internal port 8080 is not exposed publicly.

### PeerTube
- Use deploy/peertube/compose.yaml on its isolated host.
- Set its permanent hostname, strong DB password, application secret and controlled SMTP settings.
- Follow the documented initial certificate process before starting the full stack.
- Test upload, transcoding, playback, email, moderation and backup restoration.

## Truthful service status
- configuration_committed: deployment source exists in Git; no runtime claim.
- runbook_ready: instructions exist; no runtime claim.
- deployed_unverified: deployment started but end-to-end test has not passed.
- healthy: host health and service-specific end-to-end tests passed.
- A broadcaster page link is not an in-app stream and does not prove rebroadcast rights.
- Never mark a channel LIVE based on a configured URL, HTTP 200, or HLS manifest alone. Require a real playback event and keep rights review separate.

## Current state

As of this plan, the repository contains deployment source and runbooks, but no production host, DNS hostname, service URL, or verified broadcast endpoint is provisioned. GitHub Pages remains the static website host and cannot run these Docker services. Supabase is the active metadata/backend project, not a media transcoding or streaming host.

No paid resource should be created without explicit approval. This plan does not bypass DRM, authentication, access controls, broadcaster terms, or copyright restrictions.