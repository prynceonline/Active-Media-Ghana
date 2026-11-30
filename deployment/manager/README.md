# ACTIVE MEDIA GHANA service manager

A small Python 3 standard-library tool and JSON registry. It has no third-party dependencies and does not deploy, restart, modify, or expose services.

## Commands

Run from the repository root:

```bash
python3 deployment/manager/servicectl.py validate
python3 deployment/manager/servicectl.py list
python3 deployment/manager/servicectl.py health
```

To check configured endpoints, set `health_url` to a real HTTP(S) health endpoint in `config/services.json`, then run:

```bash
python3 deployment/manager/servicectl.py health --timeout 5
```

The checker only makes outbound HTTP requests to explicitly configured health URLs. It never guesses domains or probes arbitrary hosts. With the current null endpoint values, it reports NOT CONFIGURED and exits successfully because no production endpoint exists yet.

## Administration control centre

See [ADMIN.md](ADMIN.md). Generate the local read-only media overview with `python3 deployment/manager/admin.py`; by default it writes `reports/admin/index.html`. This is not a deployed or authenticated control plane.

## Incident and alert management

See [ALERTS.md](ALERTS.md) for threshold-based incident detection. Evaluate with `python3 deployment/manager/alerts.py` (dry run); add `--apply` only to record incident transitions. External notifications remain disabled.

## Monitoring and operations report

See [MONITORING.md](MONITORING.md) for the event-history collector, observed-check reporting and local static admin report. These commands remain server-independent and do not create a public admin endpoint.

## Registry policy

- `configuration_committed` means deployment files are in Git; it does not mean a service is running.
- `runbook_ready` means documented deployment instructions exist.
- `planned` means no deployment implementation has been approved.
- `preserve_existing` means retain the current external service and do not replace it.
- `healthy`, `degraded`, `offline`, and `deployed_unverified` are reserved for future evidence-backed operational updates.

Only assign public and health URLs after the user controls the endpoint and it has been verified. Never store passwords, stream keys, API tokens or private URLs with credentials in this registry.

## Test

```bash
python3 -m unittest discover -s deployment/manager/tests -v
```
