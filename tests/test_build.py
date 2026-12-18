import importlib.util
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
        self.write("mars-explorer/js/.env", "hidden")
        self.write("OneDrive/private.txt", "private")
        self.write("simulator/web/tests/example.js", "not public")
        builder.build(self.source, self.output, "", False, True)
        self.assertEqual((self.output / "mars-explorer/js/ion-config.js").read_text(), 'window.DEIMOS_ION_TOKEN = "";\n')
        self.assertFalse((self.output / "mars-explorer/js/.env").exists())
        self.assertFalse((self.output / "OneDrive").exists())
        self.assertFalse((self.output / "simulator/web/tests").exists())
        self.assertTrue((self.output / "mars-explorer/vendor/cesium/LICENSE.md").exists())

    def test_production_requires_confirmation_and_token(self):
        for token, approved in [("", True), ("new-token", False), ("", False)]:
            with self.assertRaises(ValueError):
                builder.build(self.source, self.output, token, approved)
        builder.build(self.source, self.output, "new-token", True)
        self.assertIn("new-token", (self.output / "mars-explorer/js/ion-config.js").read_text())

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
