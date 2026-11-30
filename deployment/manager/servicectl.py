#!/usr/bin/env python3
"""Small standard-library service registry and health checker for ACTIVE MEDIA GHANA."""
from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_REGISTRY = ROOT / "config" / "services.json"
ALLOWED_STATUSES = {
    "configuration_committed", "runbook_ready", "planned",
    "preserve_existing", "deployed_unverified", "healthy", "degraded", "offline"
}
REQUIRED_FIELDS = {
    "id", "name", "category", "role", "deployment", "status",
    "host_group", "public_url", "health_url", "depends_on", "notes"
}


def load_registry(path: Path = DEFAULT_REGISTRY) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def validate_registry(data: dict[str, Any]) -> list[str]:
    errors: list[str] = []
    if not isinstance(data, dict):
        return ["Registry root must be a JSON object."]
    if data.get("schema_version") != 1:
        errors.append("schema_version must be 1.")
    if not isinstance(data.get("project"), str) or not data["project"].strip():
        errors.append("project must be a non-empty string.")
    services = data.get("services")
    if not isinstance(services, list) or not services:
        return errors + ["services must be a non-empty array."]
    seen: set[str] = set()
    ids: set[str] = set()
    for index, service in enumerate(services):
        prefix = f"services[{index}]"
        if not isinstance(service, dict):
            errors.append(f"{prefix} must be an object.")
            continue
        missing = REQUIRED_FIELDS - service.keys()
        if missing:
            errors.append(f"{prefix} missing fields: {', '.join(sorted(missing))}.")
            continue
        service_id = service["id"]
        if not isinstance(service_id, str) or not service_id.strip():
            errors.append(f"{prefix}.id must be a non-empty string.")
        elif service_id in seen:
            errors.append(f"Duplicate service id: {service_id}.")
        else:
            seen.add(service_id)
            ids.add(service_id)
        if not isinstance(service["status"], str) or service["status"] not in ALLOWED_STATUSES:
            errors.append(f"{prefix}.status is not an allowed status.")
        if not isinstance(service["depends_on"], list) or not all(
            isinstance(item, str) for item in service["depends_on"]
        ):
            errors.append(f"{prefix}.depends_on must be an array of service ids.")
        for field in ("public_url", "health_url"):
            value = service[field]
            if value is not None and (
                not isinstance(value, str) or not value.startswith(("https://", "http://"))
            ):
                errors.append(f"{prefix}.{field} must be null or an HTTP(S) URL.")
    dependency_map = {}
    for service in services:
        if isinstance(service, dict) and isinstance(service.get("id"), str):
            dependencies = service.get("depends_on", [])
            if isinstance(dependencies, list):
                dependency_map[service["id"]] = dependencies
                for dependency in dependencies:
                    if dependency not in ids:
                        errors.append(f"{service.get('id', '<unknown>')} depends on unknown service {dependency}.")

    visiting: set[str] = set()
    visited: set[str] = set()

    def visit(service_id: str) -> None:
        if service_id in visiting:
            errors.append(f"Dependency cycle detected at service {service_id}.")
            return
        if service_id in visited:
            return
        visiting.add(service_id)
        for dependency in dependency_map.get(service_id, []):
            if dependency in dependency_map:
                visit(dependency)
        visiting.remove(service_id)
        visited.add(service_id)

    for service_id in dependency_map:
        visit(service_id)
    return errors


def command_list(data: dict[str, Any]) -> int:
    print(f"{data['project']} — service registry")
    print(f"Environment: {data.get('environment', 'unspecified')}")
    print("-" * 92)
    for service in data["services"]:
        print(f"{service['id']:<18} {service['name']:<24} {service['status']}")
    return 0


def command_health(data: dict[str, Any], timeout: float) -> int:
    configured = 0
    failed = 0
    print(f"{data['project']} — configured endpoint checks")
    for service in data["services"]:
        url = service.get("health_url")
        if not url:
            print(f"[NOT CONFIGURED] {service['id']}: no health_url has been assigned")
            continue
        configured += 1
        request = urllib.request.Request(url, headers={"User-Agent": "active-media-service-check/1.0"})
        try:
            with urllib.request.urlopen(request, timeout=timeout) as response:
                if 200 <= response.status < 400:
                    print(f"[PASS] {service['id']}: HTTP {response.status}")
                else:
                    failed += 1
                    print(f"[FAIL] {service['id']}: HTTP {response.status}")
        except (urllib.error.URLError, TimeoutError, ValueError) as exc:
            failed += 1
            print(f"[FAIL] {service['id']}: {exc}")
    print(f"Summary: {configured} endpoint(s) checked, {failed} failed.")
    if configured == 0:
        print("No live endpoints configured. This is expected before server deployment.")
    return 1 if failed else 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--registry", type=Path, default=DEFAULT_REGISTRY,
                        help="Path to services.json (defaults to repository config).")
    subparsers = parser.add_subparsers(dest="command", required=True)
    subparsers.add_parser("validate", help="Validate registry structure and references.")
    subparsers.add_parser("list", help="List registered services and declared status.")
    health_parser = subparsers.add_parser("health", help="Check only explicitly configured HTTP(S) health URLs.")
    health_parser.add_argument("--timeout", type=float, default=5.0,
                               help="Per-endpoint timeout in seconds (default: 5).")
    args = parser.parse_args()
    try:
        data = load_registry(args.registry)
    except (OSError, json.JSONDecodeError) as exc:
        print(f"Could not load registry: {exc}", file=sys.stderr)
        return 2
    errors = validate_registry(data)
    if errors:
        for error in errors:
            print(f"ERROR: {error}", file=sys.stderr)
        return 2
    if args.command == "validate":
        print(f"Registry valid: {len(data['services'])} services.")
        return 0
    if args.command == "list":
        return command_list(data)
    if args.command == "health":
        if args.timeout <= 0:
            print("Timeout must be greater than zero.", file=sys.stderr)
            return 2
        return command_health(data, args.timeout)
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
