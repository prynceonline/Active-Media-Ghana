import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from urllib.error import URLError

ROOT = Path(__file__).resolve().parents[3]
MODULE_PATH = ROOT / "deployment" / "manager" / "monitor.py"
import importlib.util
SPEC = importlib.util.spec_from_file_location("monitor", MODULE_PATH)
monitor = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(monitor)


class MonitoringTests(unittest.TestCase):
    def test_event_append_and_read(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "events.jsonl"
            event = {"timestamp": "2026-11-30T12:00:00+00:00", "service_id": "owncast", "outcome": "healthy"}
            monitor.append_events(path, [event])
            events, malformed = monitor.read_events(path)
            self.assertEqual(events, [event])
            self.assertEqual(malformed, 0)

    def test_malformed_lines_are_counted_and_skipped(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "events.jsonl"
            path.write_text('not-json\n{"service_id":"x"}\n', encoding="utf-8")
            events, malformed = monitor.read_events(path)
            self.assertEqual(events, [])
            self.assertEqual(malformed, 2)

    def test_summary_calculates_observed_success_rate(self):
        now = monitor.utc_now().isoformat()
        events = [
            {"timestamp": now, "service_id": "owncast", "outcome": "healthy"},
            {"timestamp": now, "service_id": "owncast", "outcome": "failed"},
            {"timestamp": now, "service_id": "owncast", "outcome": "not_configured"},
        ]
        summary = monitor.summarize(events, 24)
        self.assertEqual(summary["services"][0]["observed_success_rate"], 50.0)
        self.assertEqual(summary["services"][0]["checks"], 2)

    def test_unconfigured_endpoint_does_not_make_network_request(self):
        with patch.object(monitor.urllib.request, "urlopen") as request:
            event = monitor.check_endpoint({"id": "wix", "health_url": None}, 1)
            request.assert_not_called()
        self.assertEqual(event["outcome"], "not_configured")

    def test_failure_event_does_not_store_private_error_text(self):
        with patch.object(monitor.urllib.request, "urlopen", side_effect=URLError("private-hostname.example")):
            event = monitor.check_endpoint({"id": "radio", "health_url": "https://example.test/health"}, 1)
        self.assertEqual(event["outcome"], "failed")
        self.assertNotIn("private-hostname", json.dumps(event))

    def test_dashboard_escapes_service_names(self):
        html = monitor.render_dashboard(
            {"window_hours": 24, "services": [{
                "service_id": "<script>", "checks": 1, "failed": 0,
                "observed_success_rate": 100.0, "latest_outcome": "healthy",
                "latest": "2026-11-30T12:00:00+00:00"
            }]},
            "2026-11-30T12:00:00+00:00",
        )
        self.assertNotIn("<script>", html)
        self.assertIn("&lt;script&gt;", html)


if __name__ == "__main__":
    unittest.main()
