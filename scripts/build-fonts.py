#!/usr/bin/env python3
"""Builds TipidLitro's self-hosted fonts (run once; outputs are committed).

Gabarito, Onest and Martian Mono (SIL OFL 1.1) have no Philippine peso sign (U+20B1) and no
▲ ▼ triangles, which this app shows next to almost every number. This script:
  1. takes the static TTFs from the @expo-google-fonts/* devDependencies,
  2. adds ₱ (the font's own "P" with two crossbars at its stroke weight), ▲, ▼ and ₂,
  3. subsets to Latin + Latin Extended + punctuation/currency/arrows, keeping OpenType features (tnum),
  4. renames the families "Gabarito TL", "Onest TL", "Martian Mono TL" (the OFL asks modified
     fonts to carry a different name),
  5. writes mobile/assets/fonts/*.ttf and build/fonts/*.ttf (scripts/fonts-woff2.mjs turns the
     latter into public/fonts/*.woff2).

Requires: python -m pip show fonttools  (fontTools >= 4).  Usage: npm run fonts
"""
import sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'node_modules' / '@expo-google-fonts'
OUT_TTF = ROOT / 'build' / 'fonts'
OUT_MOBILE = ROOT / 'mobile' / 'assets' / 'fonts'
LICENSES = ROOT / 'public' / 'fonts'

# (package, folder, file stem, new family, style name, mono?)
FONTS = [
    ('gabarito', '600SemiBold', 'Gabarito_600SemiBold', 'Gabarito TL', 'SemiBold', False),
    ('gabarito', '700Bold', 'Gabarito_700Bold', 'Gabarito TL', 'Bold', False),
    ('gabarito', '800ExtraBold', 'Gabarito_800ExtraBold', 'Gabarito TL', 'ExtraBold', False),
    ('gabarito', '900Black', 'Gabarito_900Black', 'Gabarito TL', 'Black', False),
    ('onest', '400Regular', 'Onest_400Regular', 'Onest TL', 'Regular', False),
    ('onest', '500Medium', 'Onest_500Medium', 'Onest TL', 'Medium', False),
    ('onest', '600SemiBold', 'Onest_600SemiBold', 'Onest TL', 'SemiBold', False),
    ('martian-mono', '400Regular', 'MartianMono_400Regular', 'Martian Mono TL', 'Regular', True),
    ('martian-mono', '600SemiBold', 'MartianMono_600SemiBold', 'Martian Mono TL', 'SemiBold', True),
]

UNICODES = (
    list(range(0x20, 0x7F)) + list(range(0xA0, 0x250)) + [0x259, 0x2BB, 0x2BC, 0x2C6, 0x2DA, 0x2DC]
    + list(range(0x1E00, 0x1F00)) + list(range(0x2000, 0x2070)) + list(range(0x2070, 0x20A0))
    + list(range(0x20A0, 0x20D0)) + list(range(0x2100, 0x2150)) + list(range(0x2190, 0x2200))
    + [0x2212, 0x2215, 0x2219, 0x221E, 0x2248, 0x2260, 0x2264, 0x2265, 0x25B2, 0x25BC, 0x25CF, 0x2605, 0x2713, 0xFEFF, 0xFFFD]
)


def rect(pen, x0, y0, x1, y1):
    """Clockwise rectangle (TrueType outer contour direction)."""
    pen.moveTo((x0, y0)); pen.lineTo((x0, y1)); pen.lineTo((x1, y1)); pen.lineTo((x1, y0)); pen.closePath()


def add_glyph(font, name, codepoint, glyph, advance, lsb):
    font['glyf'][name] = glyph
    if name not in font.getGlyphOrder():
        font.setGlyphOrder(font.getGlyphOrder() + [name])
    font['hmtx'][name] = (advance, lsb)
    for table in font['cmap'].tables:
        if table.isUnicode():
            table.cmap[codepoint] = name


def build_peso(font, mono):
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    p = cmap[ord('P')]
    adv, lsb = font['hmtx'][p]
    gP = font['glyf'][p]
    gP.recalcBounds(font['glyf'])
    x_min, x_max, y_min, y_max = gP.xMin, gP.xMax, gP.yMin, gP.yMax
    hy = font['glyf'][cmap[ord('-')]]
    thick = round((hy.yMax - hy.yMin) * 0.78)
    width = x_max - x_min
    over_l = min(round(width * 0.16), lsb - 10) if mono else round(width * 0.16)
    over_r = round(width * 0.06)
    shift = 0 if mono else max(0, over_l - lsb + 20)
    pen = TTGlyphPen(gs)
    gs[p].draw(TransformPen(pen, (1, 0, 0, 1, shift, 0)))
    cap = y_max - y_min
    for frac in (0.60, 0.80):
        cy = y_min + cap * frac
        rect(pen, x_min + shift - over_l, round(cy - thick / 2), x_max + shift + over_r, round(cy + thick / 2))
    g = pen.glyph()
    new_adv = adv if mono else adv + shift + max(0, over_r - (adv - x_max) + 20)
    add_glyph(font, 'uni20B1', 0x20B1, g, new_adv, x_min + shift - over_l)


def build_triangles(font, mono):
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    xh = font['OS/2'].sxHeight
    digit_adv = font['hmtx'][cmap[ord('0')]][0]
    h = round(xh * 0.86)
    w = round(h * 1.12)
    adv = digit_adv if mono else round(w * 1.3)
    x0 = round((adv - w) / 2)
    y0 = round(xh * 0.02)
    for name, cp, up in (('uni25B2', 0x25B2, True), ('uni25BC', 0x25BC, False)):
        pen = TTGlyphPen(gs)
        if up:   # clockwise: bottom-left → apex → bottom-right
            pen.moveTo((x0, y0)); pen.lineTo((x0 + w / 2, y0 + h)); pen.lineTo((x0 + w, y0))
        else:    # clockwise: top-left → top-right → bottom apex
            pen.moveTo((x0, y0 + h)); pen.lineTo((x0 + w, y0 + h)); pen.lineTo((x0 + w / 2, y0))
        pen.closePath()
        add_glyph(font, name, cp, pen.glyph(), adv, x0)


def build_subscript_two(font):
    if 0x2082 in font.getBestCmap():
        return
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    two = cmap[ord('2')]
    adv, _ = font['hmtx'][two]
    s = 0.62
    drop = round(font['OS/2'].sCapHeight * 0.16)
    pen = TTGlyphPen(gs)
    gs[two].draw(TransformPen(pen, (s, 0, 0, s, 20, -drop)))
    g = pen.glyph()
    g.recalcBounds(font['glyf'])
    add_glyph(font, 'uni2082', 0x2082, g, round(adv * s) + 40, g.xMin)


def rename(font, family, style):
    ps_family = family.replace(' ', '')
    full = f'{family} {style}'
    ps = f'{ps_family}-{style}'
    name = font['name']
    legacy_style = style if style in ('Regular', 'Bold') else 'Regular'
    legacy_family = family if style in ('Regular', 'Bold') else f'{family} {style}'
    for rec in list(name.names):
        if rec.nameID in (1, 2, 3, 4, 6, 16, 17, 21, 22, 25):
            name.removeNames(nameID=rec.nameID)
    for nid, val in ((1, legacy_family), (2, legacy_style), (3, f'{ps};TipidLitro'), (4, full), (6, ps), (16, family), (17, style)):
        name.setName(val, nid, 3, 1, 0x409)
        name.setName(val, nid, 1, 0, 0)
    desc = name.getDebugName(10) or ''
    name.setName((desc + ' Modified for TipidLitro: added U+20B1 ₱, ▲ ▼ and ₂; subset to Latin.').strip(), 10, 3, 1, 0x409)
    return ps


def main():
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')  # Windows consoles default to cp1252
    OUT_TTF.mkdir(parents=True, exist_ok=True)
    OUT_MOBILE.mkdir(parents=True, exist_ok=True)
    LICENSES.mkdir(parents=True, exist_ok=True)
    for pkg, folder, stem, family, style, mono in FONTS:
        src = SRC / pkg / folder / f'{stem}.ttf'
        font = TTFont(src)
        build_peso(font, mono)
        build_triangles(font, mono)
        build_subscript_two(font)
        opts = subset.Options()
        opts.layout_features = ['*']
        opts.name_IDs = ['*']
        opts.name_languages = ['*']
        opts.notdef_outline = True
        opts.glyph_names = False
        opts.hinting = False
        opts.drop_tables += ['DSIG']
        sub = subset.Subsetter(opts)
        sub.populate(unicodes=UNICODES)
        sub.subset(font)
        ps = rename(font, family, style)
        font['head'].fontRevision = font['head'].fontRevision
        out = OUT_TTF / f'{ps}.ttf'
        font.save(out)
        font.save(OUT_MOBILE / f'{ps}.ttf')
        print(f'{ps:28} {out.stat().st_size // 1024:4} KB  ₱▲▼₂ added')
        lic = SRC / pkg / 'LICENSE_FONT'
        if lic.exists():
            (LICENSES / f'OFL-{pkg}.txt').write_text(lic.read_text(encoding='utf-8'), encoding='utf-8')


if __name__ == '__main__':
    main()
