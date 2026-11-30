#!/usr/bin/env python3
"""Evidence-based health check history and local admin report for ACTIVE MEDIA GHANA.

Uses only Python's standard library and checks only explicitly configured health_url values.
"""
from __future__ import annotations

import argparse
from datetime import datetime, timedelta, timezone
from html import escape
import json
from pathlib import Path
import sys
import time
import urllib.error
import urllib.request
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_REGISTRY = ROOT / "config" / "services.json"
DEFAULT_EVENTS = ROOT / "data" / "monitoring" / "events.jsonl"


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def parse_time(value: str) -> datetime:
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if parsed.tzinfo is None:
        raise ValueError("timestamp must include a timezone")
    return parsed.astimezone(timezone.utc)


def load_services(registry_path: Path) -> list[dict[str, Any]]:
    with registry_path.open("r", encoding="utf-8") as handle:
        data = json.load(handle)
    services = data.get("services")
    if not isinstance(services, list):
        raise ValueError("registry services must be an array")
    return services


def check_endpoint(service: dict[str, Any], timeout: float) -> dict[str, Any]:
    url = service.get("health_url")
    started = time.monotonic()
    event: dict[str, Any] = {
        "timestamp": utc_now().isoformat(timespec="seconds"),
        "service_id": service["id"],
        "outcome": "unknown",
        "latency_ms": None,
        "http_status": None,
    }
    if not url:
        event["outcome"] = "not_configured"
        return event
    request = urllib.request.Request(
        url, headers={"User-Agent": "active-media-monitor/1.0"}
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            event["http_status"] = response.status
            event["outcome"] = "healthy" if 200 <= response.status < 400 else "failed"
    except urllib.error.HTTPError as exc:
        event["http_status"] = exc.code
        event["outcome"] = "failed"
    except (urllib.error.URLError, TimeoutError, ValueError, OSError):
        # Do not persist exception text: it can contain private endpoint details.
        event["outcome"] = "failed"
    event["latency_ms"] = round((time.monotonic() - started) * 1000, 2)
    return event


def append_events(path: Path, events: list[dict[str, Any]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as handle:
        for event in events:
            handle.write(json.dumps(event, sort_keys=True) + "\n")


def read_events(path: Path) -> tuple[list[dict[str, Any]], int]:
    if not path.exists():
        return [], 0
    events: list[dict[str, Any]] = []
    malformed = 0
    with path.open("r", encoding="utf-8") as handle:
        for line in handle:
            try:
                item = json.loads(line)
                if isinstance(item, dict) and all(
                    key in item for key in ("timestamp", "service_id", "outcome")
                ):
                    events.append(item)
                else:
                    malformed += 1
            except json.JSONDecodeError:
                malformed += 1
    return events, malformed


def summarize(events: list[dict[str, Any]], since_hours: float) -> dict[str, Any]:
    cutoff = utc_now() - timedelta(hours=since_hours)
    selected = []
    for event in events:
        try:
            if parse_time(event["timestamp"]) >= cutoff:
                selected.append(event)
        except (ValueError, TypeError, KeyError):
            continue
    by_service: dict[str, list[dict[str, Any]]] = {}
    for event in selected:
        by_service.setdefault(str(event["service_id"]), []).append(event)
    summaries = []
    for service_id, records in sorted(by_service.items()):
        checks = [r for r in records if r.get("outcome") in ("healthy", "failed")]
        healthy = sum(r.get("outcome") == "healthy" for r in checks)
        summaries.append({
            "service_id": service_id,
            "checks": len(checks),
            "healthy": healthy,
            "failed": len(checks) - healthy,
            "observed_success_rate": round(healthy / len(checks) * 100, 2) if checks else None,
            "latest": max(records, key=lambda r: r.get("timestamp", ""))["timestamp"],
            "latest_outcome": max(records, key=lambda r: r.get("timestamp", "")).get("outcome"),
        })
    return {"window_hours": since_hours, "events": len(selected), "services": summaries}


def render_dashboard(summary: dict[str, Any], generated_at: str) -> str:
    rows = []
    for item in summary["services"]:
        rate = "No endpoint checks recorded" if item["observed_success_rate"] is None else f'{item["observed_success_rate"]:.2f}% observed successful checks'
        rows.append(
            "<tr><td>" + escape(item["service_id"]) + "</td><td>" +
            str(item["checks"]) + "</td><td>" + str(item["failed"]) +
            "</td><td>" + escape(rate) + "</td><td>" +
            escape(item["latest_outcome"]) + "</td><td>" +
            escape(item["latest"]) + "</td></tr>"
        )
    body = "\n".join(rows) or '<tr><td colspan="6">No monitoring events in this window.</td></tr>'
    return """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ACTIVE MEDIA GHANA — Operations</title>
<style>
:root{color-scheme:light;font-family:system-ui,sans-serif;background:#f4f5f7;color:#18202b}
body{margin:0;padding:2rem;max-width:1100px;margin-inline:auto}header{background:#18202b;color:#fff;padding:1.5rem;border-radius:14px}
h1{margin:0 0 .4rem;font-size:1.5rem}small,.muted{color:#687386}header small{color:#d5dbe5}
section{background:#fff;margin-top:1.2rem;padding:1.2rem;border-radius:14px;overflow:auto}
table{border-collapse:collapse;width:100%;font-size:.92rem}th,td{text-align:left;padding:.8rem;border-bottom:1px solid #e8ebef;white-space:nowrap}
th{color:#526071}footer{margin-top:1rem;color:#687386;font-size:.85rem}
</style></head><body>
<header><h1>ACTIVE MEDIA GHANA</h1><div>Operations & service monitoring</div>
<small>Local report · Generated """ + escape(generated_at) + """ · """ + str(summary["window_hours"]) + """ hour window</small></header>
<section><h2>Service observations</h2><p class="muted">Observed successful checks are not a contractual uptime/SLA measurement. No checks are run automatically by this report.</p>
<table><thead><tr><th>Service</th><th>Checks</th><th>Failures</th><th>Observed result</th><th>Latest status</th><th>Latest event (UTC)</th></tr></thead>
<tbody>""" + body + """</tbody></table></section>
<footer>Generated from local JSONL event history. Only explicitly configured health endpoints are eligible for checks. This file is not a public or deployed admin console.</footer>
</body></html>
"""


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--registry", type=Path, default=DEFAULT_REGISTRY)
    parser.add_argument("--events", type=Path, default=DEFAULT_EVENTS)
    commands = parser.add_subparsers(dest="command", required=True)
    check = commands.add_parser("check", help="Check configured endpoints and append events.")
    check.add_argument("--timeout", type=float, default=5.0)
    report = commands.add_parser("report", help="Summarize recorded observations.")
    report.add_argument("--since-hours", type=float, default=24.0)
    dashboard = commands.add_parser("dashboard", help="Generate a local static HTML admin report.")
    dashboard.add_argument("--since-hours", type=float, default=24.0)
    dashboard.add_argument("--output", type=Path, default=ROOT / "reports" / "operations.html")
    args = parser.parse_args()
    try:
        services = load_services(args.registry)
        if args.command == "check":
            if args.timeout <= 0:
                raise ValueError("timeout must be greater than zero")
            events = [check_endpoint(s, args.timeout) for s in services]
            append_events(args.events, events)
            for event in events:
                print(f'[{event["outcome"].upper()}] {event["service_id"]}')
            configured = sum(e["outcome"] != "not_configured" for e in events)
            print(f"Recorded {len(events)} service observations; {configured} endpoint(s) configured.")
            return 0
        if args.since_hours <= 0:
            raise ValueError("since-hours must be greater than zero")
        events, malformed = read_events(args.events)
        summary = summarize(events, args.since_hours)
        if args.command == "report":
            print(json.dumps({**summary, "malformed_lines_skipped": malformed}, indent=2))
            return 0
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(
            render_dashboard(summary, utc_now().isoformat(timespec="seconds")),
            encoding="utf-8",
        )
        print(f"Local operations report written to {args.output}")
        if malformed:
            print(f"Warning: skipped {malformed} malformed event line(s).")
        return 0
    except (OSError, json.JSONDecodeError, ValueError, KeyError) as exc:
        print(f"Monitoring error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
