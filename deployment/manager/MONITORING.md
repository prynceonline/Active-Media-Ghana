# ACTIVE MEDIA GHANA monitoring and local operations report

This module adds server-independent monitoring history using Python's standard library only. It does not install, deploy, restart, or schedule services.

## Commands

From the repository root:

```bash
# Check only service endpoints explicitly set in config/services.json
python3 deployment/manager/monitor.py check

# Review recorded observations from the last 24 hours
python3 deployment/manager/monitor.py report

# Generate a static local admin/operations report
python3 deployment/manager/monitor.py dashboard
```

Optional controls:

```bash
python3 deployment/manager/monitor.py check --timeout 8
python3 deployment/manager/monitor.py report --since-hours 168
python3 deployment/manager/monitor.py dashboard --since-hours 168 --output /tmp/active-media-ops.html
```

## Data and safety

- Event history defaults to `data/monitoring/events.jsonl`; this generated operational data is excluded from Git.
- Each record stores UTC timestamp, service ID, outcome, response latency and HTTP status where available.
- Exception text and endpoint URLs are deliberately not written to the event log.
- Only non-null `health_url` values from the service registry are checked. No host discovery, port scanning or guessed domains.
- `not_configured` is recorded as a configuration state, not as a failure.
- The report calls its percentage an **observed successful-check rate**, not guaranteed uptime. Sampling gaps and unrun checks are not counted as downtime.
- The HTML output is a local static report, not an authenticated web console and must not be published publicly as an admin panel.
- This first version does not run on a schedule or send alerts. Add scheduling and notification channels only after a real host and explicit configuration/approval exist.

## Tests

```bash
python3 -m unittest discover -s deployment/manager/tests -v
```

Keep event logs and generated reports backed up securely on the eventual operations host. Do not put secrets, access tokens, stream keys or credentials in event records or Git.
