import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
MODULE_PATH = ROOT / "deployment" / "manager" / "admin.py"
SPEC = importlib.util.spec_from_file_location("admin", MODULE_PATH)
admin = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(admin)


class AdminTests(unittest.TestCase):
    def setUp(self):
        self.modules = {"modules": [
            {"id": "news", "name": "Newsroom", "category": "publishing",
             "status": "planned", "description": "<script>alert(1)</script>",
             "next_step": "Define workflow"}
        ]}
        self.services = {"services": [
            {"id": "owncast", "name": "Owncast", "category": "live_video",
             "status": "configuration_committed", "host_group": "media-live"}
        ]}

    def test_validate_accepts_valid_catalogues(self):
        self.assertEqual(admin.validate_data(self.modules, self.services), [])

    def test_duplicate_module_ids_rejected(self):
        self.modules["modules"].append(dict(self.modules["modules"][0]))
        self.assertIn("module ids must be unique", admin.validate_data(self.modules, self.services))

    def test_dashboard_escapes_untrusted_content(self):
        html = admin.build_html(self.modules, self.services, [], [], "2026-11-30T00:00:00+00:00")
        self.assertNotIn("<script>", html)
        self.assertIn("&lt;script&gt;", html)

    def test_open_incidents_are_reduced_to_current_state(self):
        records = [
            {"event": "opened", "service_id": "owncast", "severity": "critical"},
            {"event": "resolved", "service_id": "owncast"},
            {"event": "opened", "service_id": "radio", "severity": "warning"}
        ]
        open_items = admin.open_incidents(records)
        self.assertEqual([item["service_id"] for item in open_items], ["radio"])

    def test_module_evidence_link_is_visible(self):
        self.modules["modules"][0]["evidence"] = "docs/example.md"
        html = admin.build_html(self.modules, self.services, [], [], "2026-11-30T00:00:00+00:00")
        self.assertIn("View implementation / evidence", html)
        self.assertIn("blob/main/docs/example.md", html)

    def test_generated_report_is_written(self):
        with tempfile.TemporaryDirectory() as temp:
            output = Path(temp) / "admin" / "index.html"
            html = admin.build_html(self.modules, self.services, [], [], "2026-11-30T00:00:00+00:00")
            output.parent.mkdir(parents=True)
            output.write_text(html, encoding="utf-8")
            self.assertTrue(output.exists())
            self.assertIn("Control Centre", output.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
