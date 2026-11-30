# ACTIVE MEDIA GHANA administration overview

The admin overview is generated as a local, static, read-only HTML report. It uses Python's standard library; no frontend framework, external CDN, JavaScript bundle, credentials or paid service is required.

## Build

From the repository root:

```bash
python3 deployment/manager/admin.py
```

Default output: `reports/admin/index.html`.

Optional custom output:

```bash
python3 deployment/manager/admin.py --output /tmp/active-media-control-centre.html
```

The page combines:
- Media department catalogue from `config/modules.json`
- Infrastructure service registry from `config/services.json`
- Latest local health observations from `data/monitoring/events.jsonl`
- Current open incident state from `data/monitoring/incidents.jsonl`

## Important security and scope boundary

This is a generated local report, not a hosted control plane, not an authenticated admin portal and not a live control interface. It has no write controls and cannot publish stories, start broadcasts, change configuration or send messages. Do not expose the generated file on a public website.

A real multi-user admin application requires a provisioned host, identity provider or secure authentication design, role-based permissions, audit logging, backups and a threat review. Those are deliberate gates before enabling production controls.

## Module status

Department statuses are architecture/planning records, not proof of a deployed feature. Update them only when the corresponding workflow has been implemented and verified. Existing Wix front door is preserved.
