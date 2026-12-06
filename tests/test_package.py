"""Universal package and native compatibility contract."""
import json
import os
import struct
import hashlib
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
P = Path(os.environ.get("READSTATS_PAYLOAD",ROOT / "reading-statistics.crosspoint-plugin"))
M = json.loads((P / "manifest.json").read_text(encoding="utf-8"))
D = json.loads((P / "device.json").read_text(encoding="utf-8"))

class PackageTests(unittest.TestCase):
    def test_manifest_matches_payload(self):
        actual = {p.relative_to(P).as_posix() for p in P.rglob("*") if p.is_file()}
        self.assertEqual(set(M["files"]), actual)
        self.assertEqual(len(M["files"]), len(actual))
        self.assertEqual(M["name"], M["id"])
        self.assertEqual(M["version"], D["version"])
        self.assertEqual(M["description"], D["description"])
    def test_discovery(self):
        self.assertEqual(M["compatibility"], {"firmware_family": ["crosspoint"], "plugin_api_min": 1})
        self.assertTrue({"plugin.js", "web-core.js", "web-overlay.js", "style.css", "app.bin"} <= set(M["files"]))
    def test_verified_native_binary(self):
        data = (P / "app.bin").read_bytes()
        allocation=struct.unpack_from("<I",data,4)[0]
        verified={103424: '0b22067bf9d9d033838d46aeef4c7bba819052ada6f5456c872f317467c3b6c5', 458752: '394f57dd40a2b262a8fe6d2f3cecd8079558eab124b4ca93f41f8343919e003c'}
        self.assertIn(allocation,verified)
        self.assertEqual(hashlib.sha256(data).hexdigest(),verified[allocation])
    def test_variant_identity_and_shared_webui(self):
        fallback=ROOT / "reading-statistics.crosspoint-plugin"
        full=ROOT / "variants/full/reading-statistics.crosspoint-plugin"
        u=json.loads((fallback/"manifest.json").read_text(encoding="utf-8"))
        f=json.loads((full/"manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(u["variants"], [{"id":"full","asset":f"reading-statistics-full-{u['version']}.crosspoint-plugin.zip","priority":100,"min_psram_mb":2}])
        self.assertNotIn("variants",f)
        for key in ("name","id","version","title","description","author","compatibility"):
            self.assertEqual(u[key],f[key])
        self.assertEqual(set(f["files"]), set(u["files"]))
        self.assertEqual((fallback/"metalio-fonts.bin").read_bytes().strip(), b"UNIVERSAL: no font payload")
        self.assertLessEqual((fallback/"metalio-fonts-OFL.txt").stat().st_size, 256)
        pack = (full/"metalio-fonts.bin").read_bytes()
        self.assertEqual(pack[:4], b"RSF2")
        self.assertEqual(struct.unpack_from("<I", pack, 4)[0], len(pack))
        self.assertLessEqual(len(pack), 280*1024)
        self.assertEqual(hashlib.sha256(pack).hexdigest(), "d01675d1e5958fe39abb2baa67d1d41f02e6957fe7eecaf6bab04f795d8b766e")
        self.assertEqual(struct.unpack_from("<I",(fallback/"app.bin").read_bytes(),4)[0],101*1024)
        self.assertEqual(struct.unpack_from("<I",(full/"app.bin").read_bytes(),4)[0],448*1024)
        for file in u["files"]:
            if file not in ("manifest.json","app.bin","README.md","DETAILS.md","metalio-fonts.bin","metalio-fonts-OFL.txt"):
                self.assertEqual((fallback/file).read_bytes(),(full/file).read_bytes(),file)

    def test_legacy_catalog_disabled(self):
        self.assertFalse({"browse","auth","token","events","events_fallback_only"} & D.keys())
        self.assertEqual(D["dessen"], {"entry":"app.bin"})
    def test_native_home_shortcut_preserved(self):
        self.assertTrue(M["home"])
        self.assertEqual(M["home_shortcut"]["target"], "dashboard")
        self.assertEqual(D["dashboard"]["source"], "reading-stats.v1")
        self.assertEqual(len(D["dashboard"]["pages"]), 5)
    def test_manifest_limits(self):
        self.assertLessEqual((P/"manifest.json").stat().st_size,4096)
        self.assertLessEqual((P/"device.json").stat().st_size,8192)
        self.assertLessEqual((P/"README.md").stat().st_size,16384)
    def test_icons(self):
        for f in (P/"icons").glob("*.pbm"):
            self.assertTrue(f.read_bytes().startswith(b"P4\n80 80\n"))
            self.assertEqual(f.stat().st_size,809)
    def test_native_network_permissions_preserved(self):
        self.assertEqual(M["permissions"]["network"], {"origins":["https://sync.techy-notes.com"],"handoff":True})
        self.assertTrue(M["optional_permissions"]["history_identity"])
        fs=M["permissions"]["filesystem"]
        allocation=struct.unpack_from("<I",(P/"app.bin").read_bytes(),4)[0]
        expected=["/sleep.bmp"]
        if allocation==448*1024:
            expected.append("/sleep-overlay.png")
            self.assertIn("/sleep-overlay.bmp",fs["read"])
            self.assertIn("/sleep-overlay.png",fs["delete"])
        expected.extend(["/rs-sleep-backup.bmp","/rs-sleep-owner"])
        if allocation==448*1024:
            expected.extend(["/rs-overlay-owner.png","/rs-overlay-pending.png"])
            for op in ("read","write","delete"):
                for path in ("/rs-overlay-owner.png","/rs-overlay-pending.png"):
                    self.assertIn(path,fs[op])
        self.assertEqual(fs["write"],expected)
        for path in ("/sleep.bmp","/rs-sleep-backup.bmp","/rs-sleep-owner"):
            self.assertIn(path,fs["read"])
            self.assertIn(path,fs["write"])
            self.assertIn(path,fs["delete"])
        self.assertIn("/sleep-backup.bmp",fs["read"])
        self.assertIn("/sleep-backup.bmp",fs["delete"])
        self.assertNotIn("/sleep-backup.bmp",fs["write"])
        if allocation==101*1024:
            self.assertLessEqual(1+sum(len(fs[x]) for x in ("read","write","delete"))+len(M["permissions"]["credentials"]["shared"]),16)
    def test_documentation(self):
        text=(P/"README.md").read_text(encoding="utf-8")
        for term in ["File Transfer","Refresh Sleep","transparent sleep mode","Dessen","not yet enabled"]:
            self.assertIn(term,text)
