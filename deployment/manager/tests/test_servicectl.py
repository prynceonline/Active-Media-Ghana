import importlib.util
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
MODULE_PATH = ROOT / "deployment" / "manager" / "servicectl.py"
SPEC = importlib.util.spec_from_file_location("servicectl", MODULE_PATH)
servicectl = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(servicectl)


class RegistryValidationTests(unittest.TestCase):
    def test_committed_registry_is_valid(self):
        registry = servicectl.load_registry()
        self.assertEqual(servicectl.validate_registry(registry), [])

    def test_duplicate_ids_are_rejected(self):
        registry = servicectl.load_registry()
        registry["services"].append(dict(registry["services"][0]))
        errors = servicectl.validate_registry(registry)
        self.assertTrue(any("Duplicate service id" in error for error in errors))

    def test_unknown_dependencies_are_rejected(self):
        registry = servicectl.load_registry()
        registry["services"][0]["depends_on"] = ["missing-service"]
        errors = servicectl.validate_registry(registry)
        self.assertTrue(any("unknown service" in error for error in errors))

    def test_dependency_cycles_are_rejected(self):
        registry = servicectl.load_registry()
        registry["services"][0]["depends_on"] = ["caddy"]
        registry["services"][1]["depends_on"] = ["owncast"]
        errors = servicectl.validate_registry(registry)
        self.assertTrue(any("Dependency cycle detected" in error for error in errors))

    def test_invalid_url_is_rejected(self):
        registry = servicectl.load_registry()
        registry["services"][0]["health_url"] = "not-a-url"
        errors = servicectl.validate_registry(registry)
        self.assertTrue(any("health_url" in error for error in errors))

    def test_peertube_registry_matches_committed_compose_package(self):
        registry = servicectl.load_registry()
        service = next(item for item in registry["services"] if item["id"] == "peertube")
        self.assertEqual(service["deployment"], "compose")
        self.assertEqual(service["status"], "configuration_committed")
        self.assertTrue((ROOT / "deploy" / "peertube" / "compose.yaml").is_file())
        self.assertIsNone(service["public_url"])
        self.assertIsNone(service["health_url"])

    def test_unprovisioned_environment_is_not_reported_as_live(self):
        registry = servicectl.load_registry()
        self.assertEqual(registry["environment"], "not_provisioned")
        for service in registry["services"]:
            if service["id"] in {"owncast", "caddy", "azuracast", "peertube"}:
                self.assertIsNone(service["public_url"])
                self.assertIsNone(service["health_url"])


if __name__ == "__main__":
    unittest.main()
