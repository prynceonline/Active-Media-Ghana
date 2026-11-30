# Owncast operations

Run commands from this directory on the server.

## Start and inspect

```sh
docker compose config
docker compose pull
docker compose up -d
docker compose ps
docker compose logs --tail=100 owncast caddy
```

## Health checks

After DNS and HTTPS are configured, run:

```sh
set -a
. ./.env
set +a
sh ./health-check.sh
```

The check verifies the public HTTPS viewer endpoint and RTMP TCP reachability. It does not prove that a broadcast is being encoded or that a player can decode a live stream; perform a real OBS rehearsal for that.

## Backups

```sh
sh ./backup.sh
```

The script briefly stops Owncast to create a consistent archive of its persistent data, verifies the archive, then restarts the service if it was running. This causes a short broadcast interruption. Copy verified archives off-server and encrypt them before external storage.

## Recovery

1. Stop Owncast: `docker compose stop owncast`.
2. Preserve the current `owncast-data/` directory by renaming or copying it.
3. Extract a verified backup archive in this directory.
4. Start Owncast: `docker compose up -d owncast`.
5. Review logs and perform the HTTPS/RTMP and real-stream tests.

Never overwrite the only copy of production data. Test restoration on a separate server or staging instance first.

## Security reminders

- Keep `.env`, stream keys, admin credentials, and data directories out of Git.
- Do not publish Owncast's internal web port 8080.
- Change the default Owncast administrator password and stream key before broadcasting.
- Limit RTMP ingress at the firewall to known encoder IPs where feasible.
- Keep the host OS, Docker Engine, Compose plugin and pinned service images patched.
