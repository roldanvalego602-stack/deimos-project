import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import release
import check_live


class ReleaseTests(unittest.TestCase):
    SHA = "a" * 40

    def test_approval_is_commit_bound(self):
        env = {"DEIMOS_RELEASE_COMMIT": self.SHA, "DEIMOS_RELEASE_APPROVED": "1",
               "DEIMOS_RIGHTS_APPROVED": "1", "DEIMOS_ION_TOKEN": "test-token"}
        release.authorize(True, self.SHA, env)
        release.authorize(False, None, {})
        for changes in ({"DEIMOS_RELEASE_COMMIT": "b" * 40}, {"DEIMOS_RELEASE_APPROVED": "0"},
                        {"DEIMOS_RIGHTS_APPROVED": "0"}, {"DEIMOS_ION_TOKEN": ""},
                        {"WORKERS_CI_COMMIT_SHA": "b" * 40}):
            with self.assertRaises(ValueError):
                release.authorize(True, self.SHA, {**env, **changes})
        with self.assertRaises(ValueError):
            release.authorize(True, None, env)

    def test_untracked_public_source_rejected(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            source = root / "source"
            (source / "assets").mkdir(parents=True)
            (source / "assets" / "unexpected.png").write_bytes(b"fixture")
            with patch.object(release, "ROOT", root), patch.object(release.build, "SOURCE", source), patch.object(release.build, "PUBLIC_DIRS", ("assets",)), patch.object(release.subprocess, "check_output", side_effect=["", b""]):
                with self.assertRaisesRegex(ValueError, "untracked public"):
                    release.assert_reviewed_sources()

    def test_preview_and_manifest_validation(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            source, output = root / "source", root / "preview-dist"
            for folder in release.build.PUBLIC_DIRS:
                (source / folder).mkdir(parents=True, exist_ok=True)
            for name in release.build.REQUIRED:
                dest = source / name
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_text("fixture")
            release.build.build(source, output, "", False, preview=True, revision=self.SHA)
            release.verify(output, preview=True, revision=self.SHA, token="")
            with self.assertRaises(ValueError):
                release.verify(output, preview=False, revision=self.SHA, token="")
            with self.assertRaises(ValueError):
                release.verify(output, preview=True, revision="b" * 40, token="")
            (output / ".env").write_text("private")
            with self.assertRaisesRegex(ValueError, "private asset"):
                release.verify(output, preview=True, revision=self.SHA, token="")

    def test_live_checks(self):
        def get(path):
            if path == "/release.json":
                return 200, {"Cache-Control": "no-store"}, json.dumps({"schema": 1, "project": "DEIMOS PROJECT", "mode": "production", "commit": self.SHA, "mola_available": True}).encode()
            if path.endswith("ion-config.js"):
                return 200, {"Cache-Control": "no-store"}, b'window.DEIMOS_ION_TOKEN = "test-token";'
            if path in ("/", "/mars-explorer/index.html", "/simulator/web/eva.html", "/mission-archives/index.html"):
                return 200, {"Content-Type": "text/html", "X-Content-Type-Options": "nosniff"}, b"<html>"
            return 404, {}, b""
        check_live.check(self.SHA, get=get)
        with self.assertRaises(ValueError):
            check_live.check("b" * 40, get=get)
        def exposed(path):
            return (200, {}, b"private") if path == "/.git/config" else get(path)
        with self.assertRaisesRegex(ValueError, "non-public"):
            check_live.check(self.SHA, get=exposed)


if __name__ == "__main__":
    unittest.main()
