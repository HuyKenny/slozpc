#!/usr/bin/env python3
"""Slice a Canva illustration sheet (grid on a white background) into separate transparent WebP images.
    python3 scripts/generation/slice-sheet.py <sheet.png> <cols> <rows> <out_dir> <size> name1 name2 …   ('-' skips a cell)
Each cell is trimmed to its content, padded to a square and resized. The white background connected to the cell border becomes
transparent (flood fill), so the icons sit on tinted tiles and in dark mode; white areas enclosed by ink outlines (screens,
discs) stay white on purpose. Anti-aliased edge pixels next to the background get partial alpha (no white halo)."""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

BG = 236  # lightness above which a pixel can belong to the background


def cut_out(cell: Image.Image) -> Image.Image:
    rgb = cell.convert("RGB")
    light = rgb.convert("L")
    # candidate background = near-white; flood fill from every border pixel marks the connected background with 128
    cand = light.point(lambda v: 255 if v >= BG else 0)
    w, h = cand.size
    for x in range(0, w, 4):
        for y in (0, h - 1):
            if cand.getpixel((x, y)) == 255:
                ImageDraw.floodfill(cand, (x, y), 128)
    for y in range(0, h, 4):
        for x in (0, w - 1):
            if cand.getpixel((x, y)) == 255:
                ImageDraw.floodfill(cand, (x, y), 128)
    bg = cand.point(lambda v: 255 if v == 128 else 0)
    # edge ring = pixels within 2 px of the background: alpha from darkness (white -> 0, ink -> 255)
    ring = ImageChops.subtract(bg.filter(ImageFilter.MaxFilter(5)), bg)
    soft = light.point(lambda v: max(0, min(255, int((255 - v) * 3.2))))
    alpha = Image.new("L", (w, h), 255)
    alpha.paste(0, mask=bg)
    alpha.paste(soft, mask=ring)
    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    return out


def main():
    src, cols, rows, out, size = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), Path(sys.argv[4]), int(sys.argv[5])
    names = sys.argv[6:]
    out.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert("RGB")
    W, H = im.size[0] / cols, im.size[1] / rows
    for i, name in enumerate(names):
        if name == "-":
            continue
        r, c = divmod(i, cols)
        # inset 1 % so grid gutters/neighbours never leak in
        dx, dy = W * 0.01, H * 0.01
        cell = cut_out(im.crop((int(c * W + dx), int(r * H + dy), int((c + 1) * W - dx), int((r + 1) * H - dy))))
        box = cell.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox() or (0, 0, *cell.size)
        t = cell.crop(box)
        side = int(max(t.size) * 1.06)
        sq = Image.new("RGBA", (side, side), (255, 255, 255, 0))
        sq.paste(t, ((side - t.size[0]) // 2, (side - t.size[1]) // 2))
        sq.resize((size, size), Image.LANCZOS).save(out / f"{name}.webp", "WEBP", quality=85, method=6)
        print(name, t.size)


if __name__ == "__main__":
    main()
