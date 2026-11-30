# Owncast operations: health, backup and restore

These scripts operate on the Owncast Docker volume and containers. Run them only on the Linux host where this Compose project is deployed.

## Health snapshot

```bash
bash deployment/operations/owncast-health.sh
```

Checks container state and the configured HTTPS homepage. It does not certify RTMP ingest, playback, security, or backup recoverability.

## Identify the actual Docker volume

Compose may prefix named volumes depending on project naming. Never guess the volume name:

```bash
docker volume ls
docker compose -f deployment/owncast/docker-compose.yml -p active-media-owncast config
```

Inspect the volume labels and confirm the exact volume attached to `/app/data`.

## Create a backup

```bash
OWNCAST_VOLUME='EXACT_VOLUME_NAME' BACKUP_DIR='./backups' bash deployment/operations/backup-owncast.sh
```

The script reads the volume, creates a gzip archive and SHA-256 checksum. Store the archive and checksum in encrypted off-host storage. A backup left only on the media server is not a disaster-recovery backup.

For application-consistent backup, schedule a maintenance window and stop Owncast before taking the volume snapshot; then restart it after the backup. This reduces the risk of capturing database files mid-write. The script itself does not stop services.

## Restore to a separate empty volume

First verify the checksum:

```bash
sha256sum -c owncast-TIMESTAMP.tar.gz.sha256
```

Then restore to a new or empty volume:

```bash
bash deployment/operations/restore-owncast.sh /absolute/path/owncast-TIMESTAMP.tar.gz active-media-owncast-restore-test
```

The restore script refuses to populate an existing non-empty volume and requires typing `RESTORE`. It does not change the Compose file or redirect production traffic. Test the restored volume with an isolated test deployment before considering a recovery complete.

## Safety

- Never run `docker compose down -v` as a routine stop command.
- Do not commit backups, archives, credentials, or real `.env` files to Git.
- Keep at least one encrypted backup off-host and periodically test restoration.
- Confirm disk capacity before creating or extracting large archives.
