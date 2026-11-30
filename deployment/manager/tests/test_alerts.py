import importlib.util
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
MODULE_PATH = ROOT / "deployment" / "manager" / "alerts.py"
SPEC = importlib.util.spec_from_file_location("alerts", MODULE_PATH)
alerts = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(alerts)


def rules():
    return {
        "schema_version": 1, "detection_enabled": True,
        "notifications": {"enabled": False, "channels": []},
        "defaults": {"failure_threshold": 2, "recovery_threshold": 1, "severity": "warning"},
        "overrides": {"owncast": {"severity": "critical"}}
    }


class AlertTests(unittest.TestCase):
    def test_rules_validate(self):
        self.assertEqual(alerts.validate_rules(rules()), [])

    def test_invalid_threshold_rejected(self):
        config = rules()
        config["defaults"]["failure_threshold"] = 0
        self.assertTrue(alerts.validate_rules(config))

    def test_two_consecutive_failures_open_incident(self):
        events = [
            {"timestamp": "2026-11-30T10:00:00+00:00", "service_id": "owncast", "outcome": "failed"},
            {"timestamp": "2026-11-30T10:01:00+00:00", "service_id": "owncast", "outcome": "failed"},
        ]
        actions = alerts.evaluate_alerts(events, [], rules())
        self.assertEqual(len(actions), 1)
        self.assertEqual(actions[0]["event"], "opened")
        self.assertEqual(actions[0]["severity"], "critical")

    def test_single_failure_does_not_open_incident(self):
        events = [{"timestamp": "2026-11-30T10:00:00+00:00", "service_id": "owncast", "outcome": "failed"}]
        self.assertEqual(alerts.evaluate_alerts(events, [], rules()), [])

    def test_existing_incident_is_not_duplicated(self):
        events = [
            {"timestamp": "2026-11-30T10:00:00+00:00", "service_id": "radio", "outcome": "failed"},
            {"timestamp": "2026-11-30T10:01:00+00:00", "service_id": "radio", "outcome": "failed"},
        ]
        existing = [{"event": "opened", "service_id": "radio", "status": "open"}]
        self.assertEqual(alerts.evaluate_alerts(events, existing, rules()), [])

    def test_recovery_resolves_existing_incident(self):
        events = [{"timestamp": "2026-11-30T10:02:00+00:00", "service_id": "owncast", "outcome": "healthy"}]
        existing = [{"event": "opened", "service_id": "owncast", "status": "open", "severity": "critical"}]
        actions = alerts.evaluate_alerts(events, existing, rules())
        self.assertEqual(actions[0]["event"], "resolved")

    def test_dry_run_does_not_write(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "incidents.jsonl"
            alerts.append_incidents(path, [])
            self.assertFalse(path.exists())


if __name__ == "__main__":
    unittest.main()
