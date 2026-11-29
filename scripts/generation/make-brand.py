#!/usr/bin/env python3
"""SložPC brand assets: wordmark as vector outlines of Geist (SIL OFL), symbol, favicons, touch icons and the OG image.
Run once locally (outputs are committed):  python3 scripts/generation/make-brand.py
PNG files are rendered by headless Chromium (no Cairo on the Pi).

Symbol (design v4.1, 29. 11. 2026, Kenny: "the S has nothing to do with computers"): a processor seen from above — green package
with an ink frame, three yellow pins per side, mint die with the letters SP. Favicons at 16–48 px drop the letters (unreadable).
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
FONT = APP / "public/fonts/bricolage-1.woff2"
INK, ACCENT, WHITE, DARK_BG, DARK_INK = "#14181F", "#0E8A5F", "#FFFFFF", "#0B0F0D", "#EDF2EE"
SUN = "#FFD23F"


def font():
    f = instancer.instantiateVariableFont(TTFont(FONT), {"wght": 800})
    buf = io.BytesIO()
    f.save(buf)
    buf.seek(0)
    return TTFont(buf)


LAT = font()


def glyph(ch):
    cmap = LAT.getBestCmap()
    return LAT, cmap[ord(ch)]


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


MINT = "#E7F5EE"


def sp_letters(cx, cy, size, ink):
    """'SP' as outlined Bricolage 800 glyphs centred at (cx, cy) in the symbol's 32-unit space."""
    parts, w = word("SP", size, tracking=-0.02)
    cap = size * 0.7  # Bricolage cap height ≈ 0.7 em
    x0, base = cx - w / 2, cy + cap / 2
    return "".join(f'<path d="{d}" transform="translate({x0:.3f} {base:.3f})" fill="{ink}"/>' for d in parts)


def symbol(x, y, size, tile=ACCENT, pin=SUN, ink=INK, square=False, letters=True):
    """The mark in a 32-unit box: a processor seen from above — green package with an ink frame, three yellow pins on each
    side and a mint die with the letters SP (design v4.1, 29. 11. 2026). Same markup is inlined by Logo.astro
    (src/components/layout/logo-mark.svg). square=True: full-bleed mint tile (iOS icon)."""
    k = size / 32
    out = []
    if square:
        out.append(f'<rect width="32" height="32" fill="{MINT}"/>')
        out.append('<g transform="translate(3.2 3.2) scale(0.8)">')
    for c in (10.5, 16, 21.5):  # pins under the package edge
        for (px, py, w, h) in ((c - 1.5, 0.9, 3, 5.5), (c - 1.5, 25.6, 3, 5.5), (0.9, c - 1.5, 5.5, 3), (25.6, c - 1.5, 5.5, 3)):
            out.append(f'<rect x="{px}" y="{py}" width="{w}" height="{h}" rx="1" fill="{pin}" stroke="{ink}" stroke-width="1.4"/>')
    out.append(f'<rect x="5" y="5" width="22" height="22" rx="4.5" fill="{tile}" stroke="{ink}" stroke-width="2"/>')
    out.append(f'<rect x="8.6" y="8.6" width="14.8" height="14.8" rx="2.6" fill="{MINT}" stroke="{ink}" stroke-width="1.5"/>')
    out.append(f'<circle cx="7.6" cy="7.6" r="0.95" fill="{ink}"/>')  # pin-1 marker
    if letters:
        out.append(sp_letters(16, 16, 9.6, ink))
    if square:
        out.append("</g>")
    return f'<g transform="translate({x:.2f} {y:.2f}) scale({k:.4f})">{"".join(out)}</g>'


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
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h}" width="{w:.0f}" height="{h}">{bgr}{symbol(0, 4, sym)}{body}</svg>\n'


def square_icon(size=512, square=False, letters=True):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">{symbol(0, 0, size, square=square, letters=letters)}</svg>\n'


def render_png(svg_or_html, out, w, h, html=False):
    with tempfile.TemporaryDirectory() as d:
        src = Path(d) / ("page.html" if html else "img.svg")
        page = svg_or_html if html else f'<html><body style="margin:0;background:transparent">{svg_or_html}</body></html>'
        src.write_text(page, encoding="utf-8")
        subprocess.run(
            ["chromium", "--headless=new", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=3000", "--default-background-color=00000000", f"--window-size={w},{h}", f"--screenshot={out}", src.as_uri()],
            check=True,
            capture_output=True,
        )


def main():
    (PUB / "brand").mkdir(parents=True, exist_ok=True)
    (PUB / "icons").mkdir(parents=True, exist_ok=True)
    (PUB / "images/social").mkdir(parents=True, exist_ok=True)
    (PUB / "brand/logo.svg").write_text(horizontal(INK, ACCENT))
    (PUB / "brand/logo-dark.svg").write_text(horizontal(DARK_INK, "#3DDC97"))
    (PUB / "brand/logo-mono.svg").write_text(horizontal(INK, INK))
    (PUB / "brand/logo-mono-white.svg").write_text(horizontal(WHITE, WHITE))
    (PUB / "brand/symbol.svg").write_text(square_icon(32))
    (PUB / "brand/app-icon.svg").write_text(square_icon())
    (PUB / "favicon.svg").write_text(square_icon(32, letters=False))
    (APP / "src/components/layout/logo-mark.svg").write_text(square_icon(32).replace(' width="32" height="32"', ''))
    for name, px, sq, lt in [("icon-512.png", 512, False, True), ("icon-192.png", 192, False, True), ("apple-touch-icon.png", 180, True, True), ("favicon-32.png", 32, False, False), ("favicon-48.png", 48, False, False), ("favicon-16.png", 16, False, False)]:
        render_png(square_icon(px, sq, lt), PUB / "icons" / name, px, px)
    from PIL import Image  # favicon.ico for clients that ignore <link rel=icon> (16/32/48)
    ico = [Image.open(PUB / "icons" / f"favicon-{n}.png").convert("RGBA") for n in (48, 32, 16)]
    ico[0].save(PUB / "favicon.ico", sizes=[(48, 48), (32, 32), (16, 16)], append_images=ico[1:])
    (PUB / "icons/favicon-16.png").unlink()
    # OG image 1200×630 in the „Dílna“ look: mint + circuit traces, logo, headline with a yellow marker, Canva hero.
    fig = (PUB / "fonts/figtree-1.woff2").as_uri()
    hero = (PUB / "images/editorial/hero-720.webp").as_uri()
    pcb = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='120' fill='none' stroke='%230e8a5f' "
           "stroke-opacity='.16' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M0 20h40l14 14h40M94 34h30l12-12h24M20 120V86l16-16h40l12 12h30M118 82V60M60 0v14M140 120v-20l10-10h10'/%3E%3C/svg%3E")
    html = f"""<html><head><style>
      @font-face {{ font-family: B; src: url('{FONT.as_uri()}'); font-weight: 650 800; }}
      @font-face {{ font-family: F; src: url('{fig}'); font-weight: 400 700; }}
      body {{ margin:0; width:1200px; height:630px; background:#e7f5ee url("{pcb}"); background-size:160px 120px; font-family:F, sans-serif; position:relative; overflow:hidden; border-bottom:14px solid {SUN}; box-sizing:border-box; }}
      .l {{ position:absolute; left:70px; top:64px; }}
      h1 {{ position:absolute; left:70px; top:180px; margin:0; font:800 68px/1.02 B; letter-spacing:-0.03em; color:{INK}; width:600px; }}
      h1 span {{ background: linear-gradient(transparent 64%, {SUN} 64%); }}
      p {{ position:absolute; left:70px; top:420px; margin:0; font-size:26px; color:#39414a; width:540px; line-height:1.35; }}
      img {{ position:absolute; right:40px; top:90px; width:520px; }}
    </style></head><body><img src="{hero}"><div class="l">{horizontal(INK, ACCENT).replace('<svg ', '<svg style="height:64px;width:auto" ')}</div>
      <h1>Slož si <span>počítač</span>, který do sebe zapadne</h1><p>Konfigurátor s kontrolou kompatibility a ceny komponent z českých obchodů.</p></body></html>"""
    render_png(html, PUB / "images/social/og-default.png", 1200, 630, html=True)
    print("brand assets written")


if __name__ == "__main__":
    main()
