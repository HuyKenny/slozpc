#!/usr/bin/env python3
"""Slice a Canva illustration sheet (grid on a white background) into separate WebP images.
    python3 scripts/generation/slice-sheet.py <sheet.png> <cols> <rows> <out_dir> <size> name1 name2 …   ('-' skips a cell)
Each cell is trimmed to its content (near-white = background), padded to a square and resized. Near-white pixels become pure white
so the images sit cleanly on white cards."""
import sys
from pathlib import Path
from PIL import Image

src, cols, rows, out, size = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), Path(sys.argv[4]), int(sys.argv[5])
names = sys.argv[6:]
out.mkdir(parents=True, exist_ok=True)
im = Image.open(src).convert("RGB")
W, H = im.size[0] / cols, im.size[1] / rows
for i, name in enumerate(names):
    if name == "-":
        continue
    r, c = divmod(i, cols)
    cell = im.crop((int(c * W), int(r * H), int((c + 1) * W), int((r + 1) * H)))
    mask = cell.convert("L").point(lambda v: 255 if v < 238 else 0)
    box = mask.getbbox() or (0, 0, cell.size[0], cell.size[1])
    t = cell.crop(box)
    px = t.load()
    for y in range(t.size[1]):
        for x in range(t.size[0]):
            p = px[x, y]
            if p[0] > 242 and p[1] > 242 and p[2] > 242:
                px[x, y] = (255, 255, 255)
    side = int(max(t.size) * 1.08)
    sq = Image.new("RGB", (side, side), (255, 255, 255))
    sq.paste(t, ((side - t.size[0]) // 2, (side - t.size[1]) // 2))
    sq.resize((size, size), Image.LANCZOS).save(out / f"{name}.webp", "WEBP", quality=88, method=6)
    print(name, t.size)
