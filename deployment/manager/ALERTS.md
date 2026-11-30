# ACTIVE MEDIA GHANA incident and alert management

This stage adds local incident-state detection on top of the monitoring event history. It uses Python's standard library and is safe to use before a server exists.

## Commands

```bash
# Evaluate rules without changing files (default)
python3 deployment/manager/alerts.py

# Record proposed open/resolved incident transitions
python3 deployment/manager/alerts.py --apply
```

## Default policy

- Two consecutive failed checks propose an incident.
- One healthy check proposes recovery.
- Owncast and AzuraCast are marked critical; other services inherit warning severity.
- Repeated evaluation does not duplicate an already-open incident.
- The default run is a dry run. Use `--apply` to append incident transitions to `data/monitoring/incidents.jsonl`.
- Notifications are disabled. No email, SMS, WhatsApp, webhook or external message is sent.
- No checks are scheduled automatically; the operator runs monitoring and alert commands explicitly.

## Configuration

Rules live in `config/alert-rules.json`. Adjust thresholds and service severity overrides after operational requirements are known. Do not enable notifications until a secure destination, secret handling, access control and explicit approval are in place.

## Tests

```bash
python3 -m unittest discover -s deployment/manager/tests -v
```

Incident logs are operational data and are excluded from Git. Keep them on the operations host and back them up securely. Never store credentials, endpoint URLs or private error messages in incident records.
