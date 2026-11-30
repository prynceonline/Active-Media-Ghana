# ACTIVE MEDIA GHANA — AzuraCast radio deployment runbook

AzuraCast is selected for radio operations: station management, playlists, AutoDJ, web streams and its management interface.

## Important topology decision

Do not append AzuraCast blindly to the Owncast Compose stack. AzuraCast is a full radio stack with its own bundled services and ports. The official project recommends a clean minimal Linux installation. Deploy it on a separate clean host or dedicated server allocation unless a reviewed network, storage, port and resource plan approves co-location.

## Official baseline requirements

The AzuraCast documentation currently lists:
- Minimum: 64-bit x86_64 or ARM64, 2 GB RAM, 20 GB disk, Docker or Podman-capable host.
- Recommended for a small 5–10 station hobby setup: 4 CPU cores, 4 GB RAM and 40 GB disk.

These are starting figures. Production capacity must account for listener concurrency, audio formats, media library size, backups and other services.

## Installation procedure

Follow the official, current Docker installation instructions rather than copying a stale Compose file:

https://www.azuracast.com/docs/getting-started/installation/docker/

The documented installer workflow is:
1. Connect to the selected clean Linux host with an administrator account.
2. Create the installation directory recommended by the official documentation.
3. Download the official AzuraCast Docker utility script from its own repository.
4. Run the installer and follow its prompts.
5. Open the resulting HTTPS site and create the super-administrator account.
6. Configure stations, mount points, playlists, AutoDJ and stream metadata.
7. Test live source ingest, scheduled playback, listener playback and restart persistence.

Use the official stable release channel for production unless there is a specific tested reason to use rolling releases.

## Acceptance checklist

- [ ] DNS and HTTPS work.
- [ ] Admin login is protected with a strong unique password.
- [ ] A test station is created.
- [ ] A licensed test audio file plays through AutoDJ.
- [ ] A live source can connect and disconnect cleanly.
- [ ] Listener playback works on mobile and desktop.
- [ ] Metadata and now-playing information update.
- [ ] Restart does not lose station configuration or media.
- [ ] Backups are stored off-host and a restore is tested.

## Rights and licensing

AzuraCast software is free/open source, but that does not grant rights to broadcast music or other copyrighted recordings. Obtain the required permissions and comply with Ghanaian copyright and applicable collecting-society requirements before public broadcasting.
