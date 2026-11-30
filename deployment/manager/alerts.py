#!/usr/bin/env python3
"""Dry-run incident detection for ACTIVE MEDIA GHANA monitoring events."""
from __future__ import annotations

import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import sys
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_RULES = ROOT / "config" / "alert-rules.json"
DEFAULT_EVENTS = ROOT / "data" / "monitoring" / "events.jsonl"
DEFAULT_INCIDENTS = ROOT / "data" / "monitoring" / "incidents.jsonl"
VALID_SEVERITIES = {"info", "warning", "critical"}


def load_json(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as handle:
        value = json.load(handle)
    if not isinstance(value, dict):
        raise ValueError(f"{path} must contain a JSON object")
    return value


def validate_rules(rules: dict[str, Any]) -> list[str]:
    errors = []
    if rules.get("schema_version") != 1:
        errors.append("schema_version must be 1")
    defaults = rules.get("defaults", {})
    if not isinstance(defaults, dict):
        return errors + ["defaults must be an object"]
    for field in ("failure_threshold", "recovery_threshold"):
        if not isinstance(defaults.get(field), int) or isinstance(defaults.get(field), bool) or defaults[field] < 1:
            errors.append(f"defaults.{field} must be a positive integer")
    if defaults.get("severity") not in VALID_SEVERITIES:
        errors.append("defaults.severity must be info, warning or critical")
    notifications = rules.get("notifications", {})
    if not isinstance(notifications, dict) or not isinstance(notifications.get("enabled"), bool):
        errors.append("notifications.enabled must be a boolean")
    elif notifications["enabled"] and not notifications.get("channels"):
        errors.append("notifications.channels must be configured before notifications are enabled")
    overrides = rules.get("overrides", {})
    if not isinstance(overrides, dict):
        errors.append("overrides must be an object")
    else:
        for service_id, override in overrides.items():
            if not isinstance(service_id, str) or not isinstance(override, dict):
                errors.append("each override must map a service id to an object")
                continue
            if "severity" in override and override["severity"] not in VALID_SEVERITIES:
                errors.append(f"override {service_id} has invalid severity")
    return errors


def read_jsonl(path: Path) -> list[dict[str, Any]]:
    if not path.exists():
        return []
    records = []
    with path.open("r", encoding="utf-8") as handle:
        for line in handle:
            try:
                record = json.loads(line)
                if isinstance(record, dict):
                    records.append(record)
            except json.JSONDecodeError:
                continue
    return records


def current_open_incidents(records: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    open_items: dict[str, dict[str, Any]] = {}
    for record in records:
        service_id = record.get("service_id")
        if not isinstance(service_id, str):
            continue
        if record.get("event") == "opened":
            open_items[service_id] = record
        elif record.get("event") == "resolved":
            open_items.pop(service_id, None)
    return open_items


def evaluate_alerts(events: list[dict[str, Any]], incidents: list[dict[str, Any]],
                    rules: dict[str, Any]) -> list[dict[str, Any]]:
    if not rules.get("detection_enabled", False):
        return []
    defaults = rules["defaults"]
    overrides = rules.get("overrides", {})
    by_service: dict[str, list[dict[str, Any]]] = {}
    for event in events:
        service_id = event.get("service_id")
        if isinstance(service_id, str) and event.get("outcome") in ("healthy", "failed"):
            by_service.setdefault(service_id, []).append(event)
    opened = current_open_incidents(incidents)
    actions = []
    for service_id, records in sorted(by_service.items()):
        ordered = sorted(records, key=lambda item: item.get("timestamp", ""))
        failure_threshold = defaults["failure_threshold"]
        recovery_threshold = defaults["recovery_threshold"]
        override = overrides.get(service_id, {})
        severity = override.get("severity", defaults["severity"])
        tail = []
        for item in reversed(ordered):
            if not tail or item.get("outcome") == tail[-1].get("outcome"):
                tail.append(item)
            else:
                break
        latest = ordered[-1]
        if latest.get("outcome") == "failed" and len(tail) >= failure_threshold and service_id not in opened:
            actions.append({
                "event": "opened", "service_id": service_id, "severity": severity,
                "reason": f"{len(tail)} consecutive failed health checks",
                "timestamp": latest.get("timestamp") or datetime.now(timezone.utc).isoformat(timespec="seconds"),
                "status": "open"
            })
        elif latest.get("outcome") == "healthy" and len(tail) >= recovery_threshold and service_id in opened:
            actions.append({
                "event": "resolved", "service_id": service_id,
                "severity": opened[service_id].get("severity", severity),
                "reason": "Health check recovered",
                "timestamp": latest.get("timestamp") or datetime.now(timezone.utc).isoformat(timespec="seconds"),
                "status": "resolved"
            })
    return actions


def append_incidents(path: Path, actions: list[dict[str, Any]]) -> None:
    if not actions:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as handle:
        for action in actions:
            handle.write(json.dumps(action, sort_keys=True) + "\n")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rules", type=Path, default=DEFAULT_RULES)
    parser.add_argument("--events", type=Path, default=DEFAULT_EVENTS)
    parser.add_argument("--incidents", type=Path, default=DEFAULT_INCIDENTS)
    parser.add_argument("--apply", action="store_true",
                        help="Append proposed incident state changes; default is dry-run.")
    args = parser.parse_args()
    try:
        rules = load_json(args.rules)
        errors = validate_rules(rules)
        if errors:
            for error in errors:
                print(f"ERROR: {error}", file=sys.stderr)
            return 2
        actions = evaluate_alerts(
            read_jsonl(args.events), read_jsonl(args.incidents), rules
        )
        print("Incident evaluation: " + ("APPLY" if args.apply else "DRY RUN"))
        if not actions:
            print("No incident state changes required.")
        for action in actions:
            print(f'[{action["severity"].upper()}] {action["event"]}: {action["service_id"]} — {action["reason"]}')
        if args.apply:
            append_incidents(args.incidents, actions)
            print(f"Recorded {len(actions)} incident state change(s).")
        else:
            print("No incident data was changed. Re-run with --apply to record these changes.")
        print("External notifications: DISABLED")
        return 0
    except (OSError, json.JSONDecodeError, ValueError, KeyError) as exc:
        print(f"Alert evaluation error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
