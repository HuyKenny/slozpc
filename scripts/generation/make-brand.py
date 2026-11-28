#!/usr/bin/env python3
"""SložPC brand assets: wordmark as vector outlines of Geist (SIL OFL), symbol, favicons, touch icons and the OG image.
Run once locally (outputs are committed):  python3 scripts/generation/make-brand.py
PNG files are rendered by headless Chromium (no Cairo on the Pi).

Symbol = four component slots in a rounded frame; the last slot is the accent ("the part that clicks into place").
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
FONTS = APP / "node_modules/@fontsource-variable/geist/files"
INK, ACCENT, WHITE, DARK_BG, DARK_INK = "#111827", "#2563EB", "#FFFFFF", "#0B0F17", "#E6EBF2"


def font(name):
    f = instancer.instantiateVariableFont(TTFont(FONTS / name), {"wght": 640})
    buf = io.BytesIO()
    f.save(buf)
    buf.seek(0)
    return TTFont(buf)


LAT, EXT = font("geist-latin-wght-normal.woff2"), font("geist-latin-ext-wght-normal.woff2")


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


def symbol(x, y, size, ink, accent, stroke=True):
    k = size / 32
    r = lambda a, b, w, h, rx, fill: f'<rect x="{x + a * k:.2f}" y="{y + b * k:.2f}" width="{w * k:.2f}" height="{h * k:.2f}" rx="{rx * k:.2f}" fill="{fill}"/>'
    frame = f'<rect x="{x + 1.75 * k:.2f}" y="{y + 1.75 * k:.2f}" width="{28.5 * k:.2f}" height="{28.5 * k:.2f}" rx="{6.5 * k:.2f}" fill="none" stroke="{ink}" stroke-width="{2.5 * k:.2f}"/>'
    return frame + r(7.5, 7.5, 7.5, 7.5, 1.5, ink) + r(17, 7.5, 7.5, 7.5, 1.5, ink) + r(7.5, 17, 7.5, 7.5, 1.5, ink) + r(17, 17, 7.5, 7.5, 1.5, accent)


def horizontal(ink, accent, bg=None):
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
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h}" width="{w:.0f}" height="{h}">{bgr}{symbol(0, 4, sym, ink, accent)}{body}</svg>\n'


def square_icon(bg, ink, accent, pad=0.18, size=512, radius=0.22):
    inner = size * (1 - 2 * pad)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">'
        f'<rect width="{size}" height="{size}" rx="{size * radius:.0f}" fill="{bg}"/>{symbol(size * pad, size * pad, inner, ink, accent)}</svg>\n'
    )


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
    (PUB / "brand/logo-dark.svg").write_text(horizontal(DARK_INK, "#6EA2FF"))
    (PUB / "brand/logo-mono.svg").write_text(horizontal(INK, INK))
    (PUB / "brand/logo-mono-white.svg").write_text(horizontal(WHITE, WHITE))
    (PUB / "brand/app-icon.svg").write_text(square_icon(WHITE, INK, ACCENT))
    icon = square_icon(WHITE, INK, ACCENT)
    for name, px in [("icon-512.png", 512), ("icon-192.png", 192), ("apple-touch-icon.png", 180), ("favicon-32.png", 32)]:
        svg = icon.replace('width="512" height="512"', f'width="{px}" height="{px}"')
        render_png(svg, PUB / "icons" / name, px, px)
    # OG image 1200×630: logo, claim, optional Canva illustration on the right.
    hero = PUB / "images/social/hero.webp"
    hero_tag = f'<img src="{hero.as_uri()}" style="position:absolute;right:0;top:0;height:630px;width:720px;object-fit:cover;object-position:left center">' if hero.exists() else ""
    html = f"""<html><head><style>
      @font-face {{ font-family: G; src: url('{(FONTS / "geist-latin-wght-normal.woff2").as_uri()}'); }}
      @font-face {{ font-family: G; src: url('{(FONTS / "geist-latin-ext-wght-normal.woff2").as_uri()}'); unicode-range: U+0100-024F; }}
      body {{ margin:0; width:1200px; height:630px; background:#fff; font-family:G, sans-serif; position:relative; overflow:hidden; }}
      .l {{ position:absolute; left:72px; top:72px; }}
      h1 {{ position:absolute; left:72px; top:230px; margin:0; font-size:64px; line-height:1.05; letter-spacing:-0.035em; color:{INK}; font-weight:650; width:560px; }}
      p {{ position:absolute; left:72px; top:420px; margin:0; font-size:26px; color:#475569; width:520px; line-height:1.35; }}
      .bar {{ position:absolute; left:0; bottom:0; width:1200px; height:10px; background:{ACCENT}; }}
    </style></head><body>{hero_tag}<div class="l">{horizontal(INK, ACCENT).replace('<svg ', '<svg style="height:64px;width:auto" ')}</div>
      <h1>Slož si vlastní počítač</h1><p>Kontrola kompatibility a ceny komponent z českých obchodů.</p><div class="bar"></div></body></html>"""
    render_png(html, PUB / "images/social/og-default.png", 1200, 630, html=True)
    print("brand assets written")


if __name__ == "__main__":
    main()
