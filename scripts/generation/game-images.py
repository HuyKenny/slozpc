#!/usr/bin/env python3
"""Game header images for the FPS cards: Steam store header (460x215) -> public/images/games/<slug>.webp (300x140).
Run locally when games are added (outputs are committed):  python3 scripts/generation/game-images.py
App ids are verified in data/games/steam-ids.json. The header URL is taken from Steam's appdetails API (header_image),
because some apps keep it under a hash folder. Images are stored in the repo so pages load nothing from Steam."""
import io
import json
import sys
import urllib.request
from pathlib import Path

from PIL import Image

APP = Path(__file__).resolve().parents[2]
IDS = json.loads((APP / "data/games/steam-ids.json").read_text())
FPS = APP / "data/games/fps.json"
OUT = APP / "public/images/games"
UA = {"User-Agent": "Mozilla/5.0 (SlozPC image fetch; +https://slozpc.cz)"}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    data = json.loads(FPS.read_text())
    for g in data["games"]:
        info = IDS.get(g["slug"])
        if not info:
            g.pop("img", None)
            continue
        app = info["appid"]
        try:
            d = json.loads(get(f"https://store.steampowered.com/api/appdetails?appids={app}&filters=basic"))[str(app)]["data"]
            url = d["header_image"].split("?")[0]
        except Exception:
            url = info["header"]
        im = Image.open(io.BytesIO(get(url))).convert("RGB").resize((300, 140), Image.LANCZOS)
        im.save(OUT / f"{g['slug']}.webp", "WEBP", quality=80, method=6)
        g["steamAppId"] = app
        g["img"] = f"/images/games/{g['slug']}.webp"
        print(g["slug"], app, (OUT / f"{g['slug']}.webp").stat().st_size)
    data["_doc"] = data["_doc"].split(" Images:")[0] + " Images: Steam store header of the game (steamAppId), resized; © publishers."
    FPS.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")


if __name__ == "__main__":
    sys.exit(main())
