"""Read-only HTTPS smoke test of DEIMOS after an authorized deployment."""
import argparse
import json
import re
import urllib.error
import urllib.parse
import urllib.request

BASE = "https://deimos.quorumhex.com"


class SameOriginRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        parsed = urllib.parse.urlsplit(newurl)
        if parsed.scheme != "https" or parsed.netloc != "deimos.quorumhex.com":
            raise ValueError("Unexpected external redirect.")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(path):
    request = urllib.request.Request(BASE + path, headers={"User-Agent": "DEIMOS-release-smoke/1"})
    opener = urllib.request.build_opener(SameOriginRedirect())
    try:
        response = opener.open(request, timeout=20)
    except urllib.error.HTTPError as exc:
        response = exc
    with response:
        return response.status, response.headers, response.read(1024 * 1024)


def check(commit, get=fetch):
    for path in ("/", "/mars-explorer/index.html", "/simulator/web/eva.html", "/mission-archives/index.html"):
        status, headers, body = get(path)
        if status != 200 or "text/html" not in headers.get("Content-Type", "").lower() or not body:
            raise ValueError(f"Unexpected HTML response: {path}")
        if headers.get("X-Content-Type-Options", "").lower() != "nosniff":
            raise ValueError(f"Security header missing: {path}")
    status, headers, body = get("/release.json")
    if status != 200 or "no-store" not in headers.get("Cache-Control", ""):
        raise ValueError("Release metadata unavailable or cached.")
    meta = json.loads(body)
    if meta != {"schema": 1, "project": "DEIMOS PROJECT", "mode": "production", "commit": commit, "mola_available": True}:
        raise ValueError("Live release does not match the approved commit.")
    status, headers, body = get("/mars-explorer/js/ion-config.js")
    if status != 200 or "no-store" not in headers.get("Cache-Control", "") or not body.startswith(b"window.DEIMOS_ION_TOKEN = "):
        raise ValueError("Token configuration unavailable or missing no-store header.")
    # Never print response body from the browser token endpoint.
    for path in ("/.git/config", "/README.md", "/scripts/build.py", "/this-page-does-not-exist-deimos"):
        status, _, _ = get(path)
        if status != 404:
            raise ValueError(f"Unexpected response for non-public path: {path}")
    print("HTTPS checks passed: expected release, four HTML entries, token cache policy and 404 responses.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--commit", required=True, help="Full SHA of the authorized production release")
    args = parser.parse_args()
    if not re.fullmatch(r"[0-9a-f]{40}", args.commit):
        parser.error("Specify a full lowercase Git SHA.")
    try:
        check(args.commit)
    except (ValueError, OSError) as exc:
        parser.exit(1, f"Live check failed: {exc}\n")
