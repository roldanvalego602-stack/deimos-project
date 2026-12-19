"""Run the release suite, then build and verify a candidate. Never deploy."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys

import build

ROOT = build.ROOT
SHA = re.compile(r"[0-9a-f]{40}")
MOLA_DIR = Path("mars-explorer/data/mola")


def git_revision():
    result = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT,
                            capture_output=True, text=True)
    value = result.stdout.strip()
    return value if result.returncode == 0 and SHA.fullmatch(value) else None


def authorize(production, revision, env):
    if not production:
        return
    if not revision or not SHA.fullmatch(revision) or env.get("DEIMOS_RELEASE_COMMIT") != revision:
        raise ValueError("Release blocked: DEIMOS_RELEASE_COMMIT must match the exact reviewed Git HEAD.")
    if env.get("WORKERS_CI_COMMIT_SHA", revision) != revision:
        raise ValueError("Release blocked: Cloudflare commit does not match Git HEAD.")
    if env.get("DEIMOS_RELEASE_APPROVED") != "1" or env.get("DEIMOS_RIGHTS_APPROVED") != "1":
        raise ValueError("Release blocked: general and third-party rights approval are required.")
    if not env.get("DEIMOS_ION_TOKEN", "").strip():
        raise ValueError("Release blocked: restricted Cesium browser token is required.")


def assert_reviewed_sources():
    """Prevent ignored/untracked material from sneaking into a reviewed release."""
    dirty = subprocess.check_output(["git", "status", "--porcelain", "--untracked-files=all"], cwd=ROOT, text=True)
    if dirty.strip():
        raise ValueError("Release blocked: working tree differs from the reviewed commit.")
    tracked = set(subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).decode().split("\0"))
    for folder in build.PUBLIC_DIRS:
        for path in (build.SOURCE / folder).rglob("*"):
            if path.is_file() and build.is_public(path.relative_to(build.SOURCE)):
                if path.relative_to(ROOT).as_posix() not in tracked:
                    raise ValueError("Release blocked: untracked public source asset.")


def run_tests():
    for script in sorted((ROOT / "tests").glob("*.cjs")):
        subprocess.run(["node", str(script)], cwd=ROOT, check=True)
    subprocess.run([sys.executable, "-m", "unittest", "discover", "-s", "tests", "-v"], cwd=ROOT, check=True)
    subprocess.run(["node", str(build.SOURCE / "simulator/tests/smoke.mjs")], cwd=ROOT, check=True)


def verify(output, *, preview, revision, token):
    """Verify the staged artifact, not a live site. Do not print token contents."""
    files = [p for p in output.rglob("*") if p.is_file()]
    if len(files) > 20000:
        raise ValueError("Cloudflare Free static asset count limit exceeded.")
    for file in files:
        relative = file.relative_to(output)
        if file.is_symlink() or file.stat().st_size > 25 * 1024 * 1024:
            raise ValueError(f"Unsafe or oversized asset: {relative}")
        if any(part.startswith(".") for part in relative.parts) or file.name in build.BLOCK_NAMES - {"ion-config.js"}:
            raise ValueError(f"Unexpected private asset: {relative}")
        with file.open("rb") as stream:
            if stream.read(48).startswith(b"version https://git-lfs.github.com/spec/v1"):
                raise ValueError(f"Unmaterialized LFS asset: {relative}")
    for name in (*build.REQUIRED, "_headers", "release.json", "mars-explorer/js/ion-config.js"):
        if not (output / name).is_file():
            raise ValueError(f"Missing release asset: {name}")
    meta = json.loads((output / "release.json").read_text())
    spec = json.loads((output / MOLA_DIR / "manifest.json").read_text())
    if meta != {"schema": 1, "project": "DEIMOS PROJECT", "mode": "preview" if preview else "production",
                "commit": revision, "mola_available": spec["available"]}:
        raise ValueError("Release metadata does not match the candidate.")
    if not preview and not spec["available"]:
        raise ValueError("Production MOLA tiles unavailable.")
    if spec["available"]:
        expected = {}
        for row in range(0, spec["rows"], spec["tile_size"]):
            for col in range(0, spec["columns"], spec["tile_size"]):
                size = min(spec["tile_size"], spec["rows"] - row) * min(spec["tile_size"], spec["columns"] - col) * 2
                expected[f"r{row // spec['tile_size']}_c{col // spec['tile_size']}.bin"] = size
        actual = {p.name: p.stat().st_size for p in (output / MOLA_DIR / "tiles").glob("*.bin")}
        if actual != expected:
            raise ValueError("MOLA tile inventory or lengths are incorrect.")
    elif (output / MOLA_DIR / "tiles").exists():
        raise ValueError("Unexpected MOLA tiles in an unavailable preview.")
    headers = (output / "_headers").read_text()
    if "X-Content-Type-Options: nosniff" not in headers or "Cache-Control: no-store" not in headers:
        raise ValueError("Required security/cache headers missing.")
    if ("X-Robots-Tag: noindex, nofollow" in headers) != preview:
        raise ValueError("Unexpected indexing policy.")
    config = (output / "mars-explorer/js/ion-config.js").read_text()
    if config != "window.DEIMOS_ION_TOKEN = " + json.dumps(token) + ";\n":
        raise ValueError("Browser token configuration mismatch.")
    print(f"Candidate verified: {len(files)} files, {sum(p.stat().st_size for p in files):,} bytes; MOLA available: {spec['available']}.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--preview", action="store_true")
    mode.add_argument("--production", action="store_true")
    args = parser.parse_args()
    try:
        revision = git_revision()
        authorize(args.production, revision, os.environ)
        if args.production:
            assert_reviewed_sources()
        run_tests()
        token = os.environ.get("DEIMOS_ION_TOKEN", "").strip()
        output = ROOT / ("preview-dist" if args.preview else "dist")
        build.build(build.SOURCE, output, token, args.production, preview=args.preview,
                    rights_approved=args.production, revision=revision)
        verify(output, preview=args.preview, revision=revision, token=token)
        print("No deployment performed.")
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        parser.exit(1, f"Candidate rejected: {exc}\n")


if __name__ == "__main__":
    main()
