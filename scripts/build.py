"""Package the integrated DEIMOS site, not the entire Git repository."""
import argparse
import json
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
    "index.html", "assets/logo.png", "assets/mars.png", "css/styles.css",
    "js/theme.js", "js/navigation.js", "js/integration.js",
    "js/i18n.js", "js/i18n-dictionary.js", "mars-explorer/data/rad/radiation.csv",
    "mars-explorer/index.html", "mars-explorer/js/map.js",
    "mars-explorer/vendor/cesium/Cesium.js",
    "mars-explorer/vendor/cesium/Widgets/widgets.css",
    "mars-explorer/vendor/cesium/LICENSE.md",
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

def build(source, output, token, approved, preview=False):
    if not preview and (not approved or not token):
        raise ValueError("Release blocked: confirm team authorization and configure a new restricted Cesium browser token.")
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
        for relative in ("index.html", "mars-explorer/index.html", "mars-explorer/data/rad/radiation.csv"):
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
        # Browser token is public by design: never commit it or copy the historical token.
        config = staged / "mars-explorer/js/ion-config.js"
        config.write_text("window.DEIMOS_ION_TOKEN = " + json.dumps(token) + ";\n", encoding="utf-8")
        (staged / "_headers").write_text(
            "/*\n  X-Content-Type-Options: nosniff\n"
            "  Referrer-Policy: strict-origin-when-cross-origin\n"
            "  Permissions-Policy: microphone=(self), camera=(), geolocation=()\n"
            "  X-Frame-Options: SAMEORIGIN\n"
            "  Content-Security-Policy: frame-ancestors 'self'\n",
            encoding="utf-8",
        )
        if preview:
            with (staged / "_headers").open("a", encoding="utf-8") as stream:
                stream.write("  X-Robots-Tag: noindex, nofollow\n")
        if output.exists():
            shutil.rmtree(output)
        staged.rename(output)
    print(f"Built {sum(p.is_file() for p in output.rglob('*'))} web assets in {output.name}.")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview", action="store_true", help="Local review without team approval; output is preview-dist, never dist.")
    args = parser.parse_args()
    try:
        build(SOURCE, ROOT / ("preview-dist" if args.preview else "dist"),
              os.environ.get("DEIMOS_ION_TOKEN", "").strip(),
              os.environ.get("DEIMOS_RELEASE_APPROVED") == "1", args.preview)
    except (ValueError, OSError) as exc:
        parser.exit(1, f"Build failed: {exc}\n")

if __name__ == "__main__":
    main()
