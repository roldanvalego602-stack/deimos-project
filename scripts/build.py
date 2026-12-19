"""Package the integrated DEIMOS site, not the entire Git repository."""
import argparse
import json
import hashlib
import os
from pathlib import Path
import shutil
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado"
PUBLIC_DIRS = (
    "assets", "css", "js",
    "mars-explorer/css", "mars-explorer/js", "mars-explorer/vendor/cesium",
    "mission-archives", "simulator/web",
)
REQUIRED = (
    "index.html", "404.html", "assets/logo.png", "assets/mars.png", "css/styles.css",
    "js/theme.js", "js/navigation.js", "js/integration.js",
    "js/accessibility.js", "css/accessibility.css", "js/reading.js", "mars-explorer/js/locations.js",
    "js/i18n.js", "js/i18n-dictionary.js", "mars-explorer/data/rad/radiation.csv",
    "mars-explorer/index.html", "mars-explorer/js/map.js",
    "mars-explorer/data/mola/megt00n090hb.xml",
    "mars-explorer/vendor/cesium/Cesium.js",
    "mars-explorer/vendor/cesium/Widgets/widgets.css",
    "mars-explorer/vendor/cesium/LICENSE.md", "mars-explorer/vendor/cesium/ThirdParty.json", "mars-explorer/vendor/cesium/ThirdParty.extra.json",
    "mission-archives/index.html", "mission-archives/styles.css", "mission-archives/app.js",
    "simulator/web/eva.html", "simulator/web/vendor/phaser.min.js",
    "simulator/web/vendor/LICENSE-phaser.txt", "simulator/web/vendor/LICENSE-leaflet.txt",
    "simulator/web/vendor/LICENSE-chartjs.txt",
    "simulator/web/src/eva/main.js", "simulator/web/src/eva/touch-input.js", "simulator/web/public/data/simulation.json",
    "simulator/web/public/data/waypoints.json", "simulator/web/public/data/route.geojson",
    "simulator/web/public/data/safety.json",
)
BLOCK_DIRS = {"node_modules", "__pycache__", "tests", "test", "docs", ".git"}
BLOCK_NAMES = {"package.json", "package-lock.json", "yarn.lock", "pnpm-lock.yaml",
               "ion-config.js", "credits-private.json", "README.md"}
EXTS = {".html", ".htm", ".css", ".js", ".mjs", ".json", ".geojson", ".topojson",
        ".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".ico", ".avif",
        ".wasm", ".bin", ".ktx", ".ktx2", ".glb", ".gltf", ".b3dm", ".pnts",
        ".crn", ".dds", ".woff", ".woff2", ".ttf", ".otf", ".xml", ".txt",
        ".mp3", ".ogg", ".wav", ".mp4", ".webm", ".md", ".webmanifest"}

def is_public(path):
    # The app loads the standalone Cesium.js bundle, not the duplicate ESM entry.
    if path.as_posix() == "mars-explorer/vendor/cesium/index.js":
        return False
    if any(part.startswith(".") or part in BLOCK_DIRS for part in path.parts):
        return False
    if path.name in BLOCK_NAMES or path.suffix.lower() not in EXTS:
        return False
    if path.suffix.lower() in {".md", ".txt"}:
        return path.name.lower().startswith(("license", "notice", "copyright", "thirdparty"))
    return True

def copy_asset(src, dst):
    if src.is_symlink():
        raise ValueError(f"Symlink not allowed: {src.name}")
    if src.stat().st_size > 25 * 1024 * 1024:
        raise ValueError(f"Asset exceeds 25 MiB: {src.name}")
    with src.open("rb") as stream:
        if stream.read(48).startswith(b"version https://git-lfs.github.com/spec/v1"):
            raise ValueError(f"Git LFS object not downloaded: {src.name}")
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

MOLA_SPEC = {
    "version": 1, "product": "megt00n090hb",
    "source_sha256": "764946162d4c650abfb22aa284595a15374a7185f302a639c19e6602c67a1d6e",
    "rows": 5632, "columns": 11520, "pixels_per_degree": 128,
    "north": 0, "south": -44, "west": 90, "east": 180,
    "tile_size": 512, "encoding": "int16be",
}

def split_mola(src, dest, rows, columns, tile_size):
    """Copy original big-endian cells into bounded row-major tiles."""
    dest.mkdir(parents=True, exist_ok=True)
    with src.open("rb") as stream:
        for row in range(0, rows, tile_size):
            height = min(tile_size, rows - row)
            for col in range(0, columns, tile_size):
                width = min(tile_size, columns - col)
                target = dest / f"r{row // tile_size}_c{col // tile_size}.bin"
                with target.open("wb") as out:
                    for y in range(row, row + height):
                        stream.seek((y * columns + col) * 2)
                        data = stream.read(width * 2)
                        if len(data) != width * 2:
                            raise ValueError("Truncated MOLA raster.")
                        out.write(data)

def prepare_mola(source, staged, preview):
    spec = MOLA_SPEC
    folder = Path("mars-explorer/data/mola")
    src = source / folder / (spec["product"] + ".img")
    dest = staged / folder
    copy_asset(source / folder / "megt00n090hb.xml", dest / "megt00n090hb.xml")
    available = False
    if src.is_symlink():
        raise ValueError("MOLA source must not be a symlink.")
    if src.is_file():
        with src.open("rb") as stream:
            pointer = stream.read(48).startswith(b"version https://git-lfs.github.com/spec/v1")
            if not pointer:
                if src.stat().st_size != spec["rows"] * spec["columns"] * 2:
                    raise ValueError("Invalid MOLA raster size.")
                stream.seek(0)
                sha = hashlib.sha256()
                for chunk in iter(lambda: stream.read(1024 * 1024), b""):
                    sha.update(chunk)
                if sha.hexdigest() != spec["source_sha256"]:
                    raise ValueError("MOLA raster SHA-256 mismatch.")
                available = True
    if not available and not preview:
        raise ValueError("Release blocked: download the original MOLA Git LFS raster before building.")
    if available:
        split_mola(src, dest / "tiles", spec["rows"], spec["columns"], spec["tile_size"])
    else:
        print("Preview: MOLA elevation analysis unavailable (original raster missing).")
    (dest / "manifest.json").write_text(json.dumps({**spec, "available": available}) + "\n", encoding="utf-8")


def build(source, output, token, approved, preview=False, rights_approved=False, revision=None):
    if not preview and (not approved or not token):
        raise ValueError("Release blocked: confirm team authorization and configure a new restricted Cesium browser token.")
    if not preview and not rights_approved:
        raise ValueError("Release blocked: confirm third-party data and service rights (DEIMOS_RIGHTS_APPROVED).")
    if not source.is_dir():
        raise ValueError("Integrated DEIMOS folder not found.")
    missing = [name for name in REQUIRED if not (source / name).is_file()]
    if missing:
        raise ValueError("Missing required assets: " + ", ".join(missing))
    if output.is_symlink() or output.resolve() == source.resolve():
        raise ValueError("Unsafe output path.")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="deimos-build-", dir=output.parent) as tmp:
        staged = Path(tmp) / "site"
        staged.mkdir()
        for relative in ("index.html", "404.html", "mars-explorer/index.html", "mars-explorer/data/rad/radiation.csv"):
            copy_asset(source / relative, staged / relative)
        for folder in PUBLIC_DIRS:
            directory = source / folder
            if not directory.is_dir() or directory.is_symlink():
                raise ValueError(f"Missing or unsafe directory: {folder}")
            for src in sorted(directory.rglob("*")):
                relative = src.relative_to(source)
                if src.is_symlink():
                    raise ValueError(f"Symlink not allowed: {relative}")
                if src.is_file() and is_public(relative):
                    copy_asset(src, staged / relative)
        prepare_mola(source, staged, preview)
        # Browser token is public by design: never commit it or copy the historical token.
        config = staged / "mars-explorer/js/ion-config.js"
        config.write_text("window.DEIMOS_ION_TOKEN = " + json.dumps(token) + ";\n", encoding="utf-8")
        (staged / "_headers").write_text(
            "/*\n  X-Content-Type-Options: nosniff\n"
            "  Referrer-Policy: strict-origin-when-cross-origin\n"
            "  Permissions-Policy: microphone=(self), camera=(), geolocation=()\n"
            "  X-Frame-Options: SAMEORIGIN\n"
            "  Content-Security-Policy: frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'none'\n",
            encoding="utf-8",
        )
        if preview:
            with (staged / "_headers").open("a", encoding="utf-8") as stream:
                stream.write("  X-Robots-Tag: noindex, nofollow\n")
        with (staged / "_headers").open("a", encoding="utf-8") as stream:
            stream.write("\n/mars-explorer/js/ion-config.js\n  ! Cache-Control\n  Cache-Control: no-store\n")
        if revision is not None and (len(revision) != 40 or any(c not in "0123456789abcdef" for c in revision)):
            raise ValueError("Invalid release revision.")
        (staged / "release.json").write_text(json.dumps({
            "schema": 1, "project": "DEIMOS PROJECT",
            "mode": "preview" if preview else "production",
            "commit": revision,
            "mola_available": json.loads((staged / "mars-explorer/data/mola/manifest.json").read_text())["available"],
        }, indent=2) + "\n", encoding="utf-8")
        with (staged / "_headers").open("a", encoding="utf-8") as stream:
            stream.write("\n/release.json\n  ! Cache-Control\n  Cache-Control: no-store\n")
        if output.exists():
            shutil.rmtree(output)
        staged.rename(output)
    print(f"Built {sum(p.is_file() for p in output.rglob('*'))} web assets in {output.name}.")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview", action="store_true", help="Local review without team approval; output is preview-dist, never dist.")
    args = parser.parse_args()
    if not args.preview:
        parser.exit(1, "Production requires scripts/release.py --production (commit-bound approval).\n")
    try:
        build(SOURCE, ROOT / "preview-dist",
              os.environ.get("DEIMOS_ION_TOKEN", "").strip(),
              os.environ.get("DEIMOS_RELEASE_APPROVED") == "1", args.preview,
              rights_approved=os.environ.get("DEIMOS_RIGHTS_APPROVED") == "1")
    except (ValueError, OSError) as exc:
        parser.exit(1, f"Build failed: {exc}\n")

if __name__ == "__main__":
    main()

