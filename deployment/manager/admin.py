#!/usr/bin/env python3
"""Build a local, read-only ACTIVE MEDIA GHANA administration overview."""
from __future__ import annotations

import argparse
from datetime import datetime, timezone
from html import escape
import json
from pathlib import Path
import sys
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_MODULES = ROOT / "config" / "modules.json"
DEFAULT_SERVICES = ROOT / "config" / "services.json"
DEFAULT_EVENTS = ROOT / "data" / "monitoring" / "events.jsonl"
DEFAULT_INCIDENTS = ROOT / "data" / "monitoring" / "incidents.jsonl"
DEFAULT_OUTPUT = ROOT / "reports" / "admin" / "index.html"


def read_json(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as handle:
        value = json.load(handle)
    if not isinstance(value, dict):
        raise ValueError(f"{path} must contain a JSON object")
    return value


def read_jsonl(path: Path) -> list[dict[str, Any]]:
    records = []
    if not path.exists():
        return records
    with path.open("r", encoding="utf-8") as handle:
        for line in handle:
            try:
                item = json.loads(line)
                if isinstance(item, dict):
                    records.append(item)
            except json.JSONDecodeError:
                continue
    return records


def open_incidents(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    state: dict[str, dict[str, Any]] = {}
    for record in records:
        service_id = record.get("service_id")
        if not isinstance(service_id, str):
            continue
        if record.get("event") == "opened":
            state[service_id] = record
        elif record.get("event") == "resolved":
            state.pop(service_id, None)
    return sorted(state.values(), key=lambda item: item.get("timestamp", ""), reverse=True)


def validate_data(modules: dict[str, Any], services: dict[str, Any]) -> list[str]:
    errors = []
    module_items = modules.get("modules")
    service_items = services.get("services")
    if not isinstance(module_items, list) or not module_items:
        errors.append("modules must be a non-empty array")
    else:
        ids = [item.get("id") for item in module_items if isinstance(item, dict)]
        if len(ids) != len(module_items) or any(not isinstance(item, str) or not item for item in ids):
            errors.append("each module must have a non-empty string id")
        elif len(ids) != len(set(ids)):
            errors.append("module ids must be unique")
    if not isinstance(service_items, list):
        errors.append("services must be an array")
    return errors


def build_html(modules: dict[str, Any], services: dict[str, Any],
               events: list[dict[str, Any]], incidents: list[dict[str, Any]],
               generated_at: str) -> str:
    module_items = modules["modules"]
    service_items = services["services"]
    active_incidents = open_incidents(incidents)
    health = {}
    for event in events:
        sid = event.get("service_id")
        if isinstance(sid, str) and event.get("outcome") in ("healthy", "failed", "not_configured"):
            if sid not in health or event.get("timestamp", "") >= health[sid].get("timestamp", ""):
                health[sid] = event

    def pill(status: str) -> str:
        safe = escape(str(status).replace("_", " "))
        return '<span class="status">' + safe + '</span>'

    module_cards = []
    for item in module_items:
        module_cards.append(
            '<article class="module"><div class="eyebrow">' + escape(item.get("category", "media")) +
            '</div><div class="module-head"><h3>' + escape(item["name"]) + '</h3>' +
            pill(item.get("status", "unknown")) + '</div><p>' + escape(item.get("description", "")) +
            '</p><div class="next"><b>Next:</b> ' + escape(item.get("next_step", "To be defined")) + '</div>' +
            ('<a class="evidence" href="https://github.com/prynceonline/Active-Media-Ghana/blob/main/' +
             escape(item.get("evidence", "")) + '" target="_blank" rel="noopener noreferrer">View implementation / evidence ↗</a>') +
            '</article>'
        )

    service_rows = []
    for item in service_items:
        observation = health.get(item["id"])
        latest = observation.get("outcome", "no observation") if observation else "no observation"
        service_rows.append(
            '<tr><td><b>' + escape(item["name"]) + '</b><small>' + escape(item["id"]) +
            '</small></td><td>' + escape(item.get("category", "")) + '</td><td>' +
            pill(item.get("status", "unknown")) + '</td><td>' + pill(latest) +
            '</td><td>' + escape(item.get("host_group", "unassigned")) + '</td></tr>'
        )
    incident_rows = []
    for item in active_incidents:
        incident_rows.append(
            '<tr><td>' + escape(item.get("service_id", "unknown")) + '</td><td>' +
            pill(item.get("severity", "warning")) + '</td><td>' +
            escape(item.get("reason", "No reason recorded")) + '</td><td>' +
            escape(item.get("timestamp", "")) + '</td></tr>'
        )
    if not incident_rows:
        incident_rows.append('<tr><td colspan="4">No open incidents recorded.</td></tr>')

    return """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Local read-only administration overview for ACTIVE MEDIA GHANA">
<title>ACTIVE MEDIA GHANA | Control Centre</title>
<style>
:root{font-family:Inter,ui-sans-serif,system-ui,-apple-system,sans-serif;color:#17202c;background:#f3f5f8}
*{box-sizing:border-box}body{margin:0}.wrap{max-width:1240px;margin:auto;padding:28px}
header{background:#121c2b;color:white;padding:30px;border-radius:18px;display:flex;justify-content:space-between;gap:20px;align-items:flex-end}
h1{font-size:clamp(1.6rem,4vw,2.4rem);margin:0 0 8px;letter-spacing:-.04em}header p{margin:0;color:#c6d0df}.stamp{font-size:.82rem;color:#c6d0df;text-align:right}
.metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:18px 0}
.metric,.panel,.module{background:white;border:1px solid #e5e9ef;border-radius:14px;padding:18px}
.metric b{display:block;font-size:1.8rem;margin-bottom:3px}.metric span,.muted{color:#687486;font-size:.88rem}
h2{font-size:1.2rem;margin:28px 0 12px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.module-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.module h3{font-size:1rem;margin:6px 0}.module p{color:#566273;font-size:.9rem;line-height:1.5;margin:8px 0}
.eyebrow{text-transform:uppercase;letter-spacing:.09em;font-size:.7rem;color:#687486}.next{font-size:.82rem;color:#526071;padding-top:10px;border-top:1px solid #edf0f3}.evidence{display:inline-block;margin-top:12px;font-size:.8rem;font-weight:700;color:#345c9c;text-decoration:none}.evidence:hover{text-decoration:underline}
.status{display:inline-block;border:1px solid #dfe4ea;background:#f7f8fa;border-radius:999px;padding:4px 8px;font-size:.72rem;color:#455164;white-space:nowrap}
table{width:100%;border-collapse:collapse;font-size:.88rem}th,td{text-align:left;padding:12px 10px;border-bottom:1px solid #edf0f3;vertical-align:middle}th{color:#687486;font-weight:600}td small{display:block;color:#7b8593;margin-top:3px}
.panel{overflow:auto}.note{background:#fff9e9;border:1px solid #f1dfae;color:#6c5726;border-radius:12px;padding:14px;margin-top:18px;font-size:.86rem;line-height:1.5}
footer{padding:20px 4px;color:#758091;font-size:.8rem}
@media(max-width:700px){.wrap{padding:14px}header{display:block}.stamp{text-align:left;margin-top:16px}.metrics{grid-template-columns:1fr}.grid{grid-template-columns:1fr}table{min-width:650px}}
</style></head><body><main class="wrap">
<header><div><h1>ACTIVE MEDIA GHANA</h1><p>Media Administration & Control Centre</p></div>
<div class="stamp">LOCAL READ-ONLY OVERVIEW<br>Generated """ + escape(generated_at) + """ UTC</div></header>
<div class="metrics">
<div class="metric"><b>""" + str(len(module_items)) + """</b><span>Media departments registered</span></div>
<div class="metric"><b>""" + str(len(service_items)) + """</b><span>Infrastructure services registered</span></div>
<div class="metric"><b>""" + str(len(active_incidents)) + """</b><span>Open incidents recorded</span></div>
</div>
<h2>Media departments</h2><div class="grid">""" + "".join(module_cards) + """</div>
<h2>Infrastructure and service status</h2><section class="panel"><table><thead><tr><th>Service</th><th>Category</th><th>Configured state</th><th>Latest observation</th><th>Host group</th></tr></thead><tbody>""" + "".join(service_rows) + """</tbody></table></section>
<h2>Open incidents</h2><section class="panel"><table><thead><tr><th>Service</th><th>Severity</th><th>Reason</th><th>Recorded (UTC)</th></tr></thead><tbody>""" + "".join(incident_rows) + """</tbody></table></section>
<div class="note"><b>Operational boundary:</b> This is a generated local report, not a deployed or authenticated admin application. It does not start streams, publish content, alter services or send notifications. All statuses reflect committed configuration or locally recorded observations; planned departments are not presented as live.</div>
<footer>ACTIVE MEDIA GHANA · Preserve the existing Wix public front door · No credentials are embedded in this report.</footer>
</main></body></html>"""


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--modules", type=Path, default=DEFAULT_MODULES)
    parser.add_argument("--services", type=Path, default=DEFAULT_SERVICES)
    parser.add_argument("--events", type=Path, default=DEFAULT_EVENTS)
    parser.add_argument("--incidents", type=Path, default=DEFAULT_INCIDENTS)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    try:
        modules = read_json(args.modules)
        services = read_json(args.services)
        errors = validate_data(modules, services)
        if errors:
            for error in errors:
                print("ERROR: " + error, file=sys.stderr)
            return 2
        html = build_html(
            modules, services, read_jsonl(args.events), read_jsonl(args.incidents),
            datetime.now(timezone.utc).isoformat(timespec="seconds")
        )
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(html, encoding="utf-8")
        print(f"Local control-centre report generated: {args.output}")
        print(f"Modules: {len(modules['modules'])}; services: {len(services['services'])}; open incidents: {len(open_incidents(read_jsonl(args.incidents)))}")
        return 0
    except (OSError, json.JSONDecodeError, ValueError, KeyError) as exc:
        print(f"Admin report error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
