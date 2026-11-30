# Host preflight checks

The preflight script checks a Linux host without changing it. It does not install software, open firewall ports, create users, or start containers.

## Run

From the repository root:

```bash
bash deployment/preflight/check-host.sh
```

Or make it executable and run it directly:

```bash
chmod +x deployment/preflight/check-host.sh
./deployment/preflight/check-host.sh
```

## What it checks

- Operating system and CPU architecture
- Visible CPU cores and RAM
- Free disk space on the current filesystem
- Docker CLI and daemon access
- Docker Compose availability
- Whether TCP ports 80, 443, and 1935 appear to be listening

The script is deliberately read-only. A warning means a human should review the condition; it is not a deployment approval. Port checks are a snapshot and do not replace firewall or network review.

## Important

A successful preflight is not proof that Owncast, AzuraCast, or the complete platform will run reliably. Check each service's current official requirements, storage growth, bandwidth, backups, TLS, DNS, and security before deployment. Do not expose admin interfaces publicly without access controls.
