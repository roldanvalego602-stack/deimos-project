import importlib.util
import hashlib
import json
import struct
from unittest.mock import patch
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("builder", Path(__file__).resolve().parents[1] / "scripts/build.py")
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)

class BuildTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.source = self.root / "source"
        self.output = self.root / "dist"
        for folder in builder.PUBLIC_DIRS:
            (self.source / folder).mkdir(parents=True, exist_ok=True)
        for name in builder.REQUIRED:
            self.write(name, "fixture")

    def write(self, name, content):
        path = self.source / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")

    def test_preview_filters_and_replaces_token(self):
        self.write("mars-explorer/js/ion-config.js", "historical-token")
        self.write("mars-explorer/vendor/cesium/index.js", "unused duplicate ESM")
        self.write("mars-explorer/vendor/cesium/Workers/index.js", "worker fixture")
        self.write("mars-explorer/js/.env", "hidden")
        self.write("OneDrive/private.txt", "private")
        self.write("simulator/web/tests/example.js", "not public")
        builder.build(self.source, self.output, "", False, True)
        self.assertEqual((self.output / "mars-explorer/js/ion-config.js").read_text(), 'window.DEIMOS_ION_TOKEN = "";\n')
        self.assertFalse((self.output / "mars-explorer/js/.env").exists())
        self.assertFalse((self.output / "mars-explorer/vendor/cesium/index.js").exists())
        self.assertTrue((self.output / "mars-explorer/vendor/cesium/Workers/index.js").exists())
        self.assertFalse((self.output / "OneDrive").exists())
        headers = (self.output / "_headers").read_text()
        self.assertIn("object-src 'none'; form-action 'none'", headers)
        self.assertIn("base-uri 'self'", headers)
        self.assertIn("X-Robots-Tag: noindex, nofollow", headers)
        self.assertIn("/mars-explorer/js/ion-config.js\n  ! Cache-Control\n  Cache-Control: no-store", headers)
        self.assertFalse((self.output / "simulator/web/tests").exists())
        for path in ("mars-explorer/vendor/cesium/LICENSE.md", "mars-explorer/vendor/cesium/ThirdParty.json", "mars-explorer/vendor/cesium/ThirdParty.extra.json", "simulator/web/vendor/LICENSE-phaser.txt", "simulator/web/vendor/LICENSE-leaflet.txt", "simulator/web/vendor/LICENSE-chartjs.txt"):
            self.assertTrue((self.output / path).is_file(), path)

    def test_production_requires_confirmation_and_token(self):
        for token, approved in [("", True), ("new-token", False), ("", False)]:
            with self.assertRaises(ValueError):
                builder.build(self.source, self.output, token, approved)
        with self.assertRaisesRegex(ValueError, "third-party data and service rights"):
            builder.build(self.source, self.output, "new-token", True)
        with self.assertRaisesRegex(ValueError, "original MOLA"):
            builder.build(self.source, self.output, "new-token", True, rights_approved=True)
        self.assertFalse(self.output.exists())

    def test_mola_lossless_and_release_gate(self):
        raw = struct.pack(">15h", *range(-7, 8))
        spec = {**builder.MOLA_SPEC, "rows": 3, "columns": 5, "tile_size": 2,
                "source_sha256": hashlib.sha256(raw).hexdigest()}
        src = self.source / "mars-explorer/data/mola/megt00n090hb.img"
        src.write_bytes(raw)
        with patch.object(builder, "MOLA_SPEC", spec):
            builder.build(self.source, self.output, "new-token", True, rights_approved=True)
            dest = self.output / "mars-explorer/data/mola"
            self.assertTrue(json.loads((dest / "manifest.json").read_text())["available"])
            self.assertEqual(len(list((dest / "tiles").glob("*.bin"))), 6)
            self.assertEqual(struct.unpack(">4h", (dest / "tiles/r0_c0.bin").read_bytes()), (-7,-6,-2,-1))
            self.assertEqual(struct.unpack(">h", (dest / "tiles/r1_c2.bin").read_bytes()), (7,))
            self.assertFalse((dest / src.name).exists())
            self.assertIn("new-token", (self.output / "mars-explorer/js/ion-config.js").read_text())
            src.write_bytes(b"x" * len(raw))
            with self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
                builder.build(self.source, self.output, "", False, True)

    def test_mola_pointer_preview(self):
        self.write("mars-explorer/data/mola/megt00n090hb.img", "version https://git-lfs.github.com/spec/v1\n")
        builder.build(self.source, self.output, "", False, True)
        dest = self.output / "mars-explorer/data/mola"
        self.assertFalse(json.loads((dest / "manifest.json").read_text())["available"])
        self.assertFalse((dest / "tiles").exists())
        with self.assertRaisesRegex(ValueError, "original MOLA"):
            builder.build(self.source, self.output, "new-token", True, rights_approved=True)

    def test_missing_asset_and_lfs_pointer(self):
        path = self.source / "assets/logo.png"
        path.unlink()
        with self.assertRaises(ValueError):
            builder.build(self.source, self.output, "", False, True)
        self.write("assets/logo.png", "version https://git-lfs.github.com/spec/v1\n")
        with self.assertRaises(ValueError):
            builder.build(self.source, self.output, "", False, True)

if __name__ == "__main__":
    unittest.main()

