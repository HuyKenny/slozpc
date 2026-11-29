#!/usr/bin/env python3
"""Featured photos for /poradna/ articles from Pexels (free licence, credit shown under the photo).
Runs locally on the Pi; the key is read from ~/ai/credentials and never stored in the repo.
    python3 scripts/generation/article-photos.py search "graphics card" [out_dir]   # 8 candidates + small previews to review
    python3 scripts/generation/article-photos.py get <slug> <pexels_id>              # public/images/poradna/<slug>-{640,1200}.webp
`get` prints the frontmatter block for the article (image: src, alt, author, authorUrl, source, pageUrl)."""
import io
import json
import sys
import urllib.request
from pathlib import Path

from PIL import Image

APP = Path(__file__).resolve().parents[2]
CRED = Path.home() / "ai/credentials/.alkoholicky-credentials.env"
OUT = APP / "public/images/poradna"


def key():
    for line in CRED.read_text().splitlines():
        if line.startswith("PEXELS_API_KEY="):
            return line.split("=", 1)[1].strip().strip('"')
    sys.exit("PEXELS_API_KEY not found")


def api(path):
    req = urllib.request.Request("https://api.pexels.com/v1/" + path, headers={"Authorization": key(), "User-Agent": "slozpc-build/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "slozpc-build/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def search(q, out=None):
    d = api("search?per_page=8&orientation=landscape&query=" + urllib.parse.quote(q))
    for p in d.get("photos", []):
        print(p["id"], p["width"], "x", p["height"], "|", p["photographer"], "|", p.get("alt", "")[:90])
        if out:
            Path(out).mkdir(parents=True, exist_ok=True)
            (Path(out) / f"{p['id']}.jpg").write_bytes(fetch(p["src"]["small"]))


def get(slug, pid):
    p = api(f"photos/{pid}")
    raw = Image.open(io.BytesIO(fetch(p["src"]["original"] + "?auto=compress&w=1600"))).convert("RGB")
    OUT.mkdir(parents=True, exist_ok=True)
    for w in (640, 1200):
        h = round(w * 9 / 16)
        im = raw.copy()
        # centre crop to 16:9
        r = im.width / im.height
        if r > 16 / 9:
            nw = round(im.height * 16 / 9)
            im = im.crop(((im.width - nw) // 2, 0, (im.width - nw) // 2 + nw, im.height))
        else:
            nh = round(im.width * 9 / 16)
            im = im.crop((0, (im.height - nh) // 2, im.width, (im.height - nh) // 2 + nh))
        im.resize((w, h), Image.LANCZOS).save(OUT / f"{slug}-{w}.webp", "WEBP", quality=80, method=6)
    print(f"""image:
  src: /images/poradna/{slug}-1200.webp
  alt: '{(p.get("alt") or "").replace("'", "''")}'
  author: '{p["photographer"].replace("'", "''")}'
  authorUrl: {p["photographer_url"]}
  source: Pexels
  pageUrl: {p["url"]}""")


if __name__ == "__main__":
    import urllib.parse
    if sys.argv[1] == "search":
        search(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
    elif sys.argv[1] == "get":
        get(sys.argv[2], sys.argv[3])
