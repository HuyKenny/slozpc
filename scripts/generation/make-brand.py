#!/usr/bin/env python3
"""SložPC brand assets: wordmark as vector outlines of Geist (SIL OFL), symbol, favicons, touch icons and the OG image.
Run once locally (outputs are committed):  python3 scripts/generation/make-brand.py
PNG files are rendered by headless Chromium (no Cairo on the Pi).

Symbol = green rounded tile with a white rounded-stroke "S" (design 28. 11. 2026, replaces the processor + check mark).
"""
import io
import subprocess
import tempfile
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

APP = Path(__file__).resolve().parents[2]
PUB = APP / "public"
FONTS = APP / "node_modules/@fontsource-variable/plus-jakarta-sans/files"
INK, ACCENT, WHITE, DARK_BG, DARK_INK = "#17201B", "#0FA968", "#FFFFFF", "#0E1411", "#E8EFE9"
SUN = "#FFD23F"


def font(name):
    f = instancer.instantiateVariableFont(TTFont(FONTS / name), {"wght": 800})
    buf = io.BytesIO()
    f.save(buf)
    buf.seek(0)
    return TTFont(buf)


LAT, EXT = font("plus-jakarta-sans-latin-wght-normal.woff2"), font("plus-jakarta-sans-latin-ext-wght-normal.woff2")


def glyph(ch):
    for f in (LAT, EXT):
        cmap = f.getBestCmap()
        if ord(ch) in cmap:
            return f, cmap[ord(ch)]
    raise KeyError(ch)


def word(text, size, tracking=-0.03):
    """Return [(path_d, x_advance_start)], total width, ascender/descender box for `text` at font `size` px."""
    parts, x = [], 0.0
    upm = LAT["head"].unitsPerEm
    s = size / upm
    for ch in text:
        f, g = glyph(ch)
        gs = f.getGlyphSet()
        pen = SVGPathPen(gs)
        gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x, 0)))
        parts.append(pen.getCommands())
        x += gs[g].width * s + tracking * size
    bp = BoundsPen(LAT.getGlyphSet())
    return parts, x - tracking * size


S_PATH = "M22 10h-8.5a3.2 3.2 0 0 0 0 6.4h5a3.2 3.2 0 0 1 0 6.4H10"


def symbol(x, y, size, tile, mark=WHITE, radius=8):
    """Green rounded tile with a rounded-stroke S (see src/components/layout/Logo.astro). Readable at 16 px."""
    k = size / 32
    return (
        f'<g transform="translate({x:.2f} {y:.2f}) scale({k:.4f})"><rect width="32" height="32" rx="{radius}" fill="{tile}"/>'
        f'<path d="{S_PATH}" fill="none" stroke="{mark}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/></g>'
    )


def horizontal(ink, accent, bg=None, mark=WHITE):
    size = 64
    a, wa = word("Slož", size)
    b, wb = word("PC", size)
    sym = 72
    gap = 20
    w = sym + gap + wa + wb + 4
    h = 80
    base = 60
    body = "".join(f'<path d="{d}" transform="translate({sym + gap},{base})" fill="{ink}"/>' for d in a)
    body += "".join(f'<path d="{d}" transform="translate({sym + gap + wa},{base})" fill="{accent}"/>' for d in b)
    bgr = f'<rect width="{w:.0f}" height="{h}" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h}" width="{w:.0f}" height="{h}">{bgr}{symbol(0, 4, sym, accent, mark)}{body}</svg>\n'


def square_icon(size=512, radius=8):
    """App/fav icon: the symbol filling the whole canvas (radius in 32-unit tile space, 0 = square for iOS)."""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">{symbol(0, 0, size, ACCENT, WHITE, radius)}</svg>\n'


def render_png(svg_or_html, out, w, h, html=False):
    with tempfile.TemporaryDirectory() as d:
        src = Path(d) / ("page.html" if html else "img.svg")
        page = svg_or_html if html else f'<html><body style="margin:0;background:transparent">{svg_or_html}</body></html>'
        src.write_text(page, encoding="utf-8")
        subprocess.run(
            ["chromium", "--headless=new", "--disable-gpu", "--hide-scrollbars", "--default-background-color=00000000", f"--window-size={w},{h}", f"--screenshot={out}", src.as_uri()],
            check=True,
            capture_output=True,
        )


def main():
    (PUB / "brand").mkdir(parents=True, exist_ok=True)
    (PUB / "icons").mkdir(parents=True, exist_ok=True)
    (PUB / "images/social").mkdir(parents=True, exist_ok=True)
    (PUB / "brand/logo.svg").write_text(horizontal(INK, ACCENT))
    (PUB / "brand/logo-dark.svg").write_text(horizontal(DARK_INK, "#3DDC97", mark=DARK_BG))
    (PUB / "brand/logo-mono.svg").write_text(horizontal(INK, INK))
    (PUB / "brand/logo-mono-white.svg").write_text(horizontal(WHITE, WHITE, mark=INK))
    (PUB / "brand/symbol.svg").write_text(square_icon(32))
    (PUB / "brand/app-icon.svg").write_text(square_icon())
    (PUB / "favicon.svg").write_text(square_icon(32))
    for name, px, r in [("icon-512.png", 512, 7), ("icon-192.png", 192, 7), ("apple-touch-icon.png", 180, 0), ("favicon-32.png", 32, 8), ("favicon-48.png", 48, 8), ("favicon-16.png", 16, 7)]:
        render_png(square_icon(px, r), PUB / "icons" / name, px, px)
    from PIL import Image  # favicon.ico for clients that ignore <link rel=icon> (16/32/48)
    ico = [Image.open(PUB / "icons" / f"favicon-{n}.png").convert("RGBA") for n in (48, 32, 16)]
    ico[0].save(PUB / "favicon.ico", sizes=[(48, 48), (32, 32), (16, 16)], append_images=ico[1:])
    (PUB / "icons/favicon-16.png").unlink()
    # OG image 1200×630: logo, claim, optional Canva illustration on the right.
    tiles = ["gpu", "cpu", "motherboard", "ram", "case", "ssd"]
    rot = [-4, 3, -2, 2, -3, 4]
    hero_tag = '<div style="position:absolute;right:64px;top:80px;display:grid;grid-template-columns:repeat(3,150px);gap:18px">' + "".join(
        f'<div style="background:#fff;border:1px solid #e6e9e3;border-radius:22px;box-shadow:0 6px 16px rgba(23,32,27,.08);padding:14px;transform:rotate({rot[i]}deg)"><img src="{(PUB / "images/categories" / (t + ".webp")).as_uri()}" style="width:122px;height:122px"></div>'
        for i, t in enumerate(tiles)) + "</div>"
    html = f"""<html><head><style>
      @font-face {{ font-family: G; src: url('{(FONTS / "plus-jakarta-sans-latin-wght-normal.woff2").as_uri()}'); }}
      @font-face {{ font-family: G; src: url('{(FONTS / "plus-jakarta-sans-latin-ext-wght-normal.woff2").as_uri()}'); unicode-range: U+0100-024F; }}
      body {{ margin:0; width:1200px; height:630px; background:#fff; font-family:G, sans-serif; position:relative; overflow:hidden; }}
      .l {{ position:absolute; left:72px; top:72px; }}
      h1 {{ position:absolute; left:72px; top:220px; margin:0; font-size:62px; line-height:1.05; letter-spacing:-0.035em; color:{INK}; font-weight:800; width:560px; }}
      p {{ position:absolute; left:72px; top:420px; margin:0; font-size:26px; color:#475569; width:520px; line-height:1.35; }}
      .bar {{ position:absolute; left:0; bottom:0; width:1200px; height:12px; background:{SUN}; }}
    </style></head><body>{hero_tag}<div class="l">{horizontal(INK, ACCENT).replace('<svg ', '<svg style="height:64px;width:auto" ')}</div>
      <h1>Slož si počítač, který dává smysl</h1><p>Průvodce krok po kroku, kontrola kompatibility a ceny z českých obchodů.</p><div class="bar"></div></body></html>"""
    render_png(html, PUB / "images/social/og-default.png", 1200, 630, html=True)
    print("brand assets written")


if __name__ == "__main__":
    main()
