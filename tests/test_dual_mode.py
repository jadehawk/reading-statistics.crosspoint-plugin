"""Browser mode must not re-enable legacy catalog synchronization."""
import json
import os
import unittest
from pathlib import Path
P=Path(os.environ.get("READSTATS_PAYLOAD",Path(__file__).resolve().parents[1]/"reading-statistics.crosspoint-plugin"))
class ModeTests(unittest.TestCase):
    def test_web_entry(self):
        self.assertIn("CrossPoint.registerPlugin(mount)",(P/"plugin.js").read_text(encoding="utf-8"))
    def test_no_legacy_server_events(self):
        d=json.loads((P/"device.json").read_text(encoding="utf-8"))
        self.assertNotIn("events",d)
        self.assertNotIn("browse",d)
    def test_all_presets(self):
        s=(P/"web-core.js").read_text(encoding="utf-8")
        for preset in ["Plain","Ripped paper","Receipt","Tiny books","Flowers","Cats","Dogs","Birds","Airplanes","None"]:
            self.assertIn(preset,s)
