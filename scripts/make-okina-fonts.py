"""Builds the tiny "okina patch" fonts in app/fonts/.

Golos Text has no glyph for U+02BB (ʻ, used in Uzbek oʻ / gʻ). The patch font maps U+02BB to
the font's own U+2018 (‘) glyph, keeps variable weights, and contains nothing else. The CSS font
stack lists the patch first with unicode-range U+02BB, so the browser takes only ʻ from it.
(Fira Sans Extra Condensed has ʻ itself; JetBrains Mono shows only numbers and codes.)

  pip install fonttools brotli
  python scripts/make-okina-fonts.py GolosText.woff2:golos   # variable latin subset from Google Fonts
"""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

for arg in sys.argv[1:]:
    src, fam = arg.rsplit(':', 1)
    font = TTFont(src)
    glyph = font.getBestCmap()[0x2018]
    for table in font['cmap'].tables:
        if table.isUnicode():
            table.cmap[0x02BB] = glyph
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = []
    opts.name_IDs = ['*']
    opts.notdef_outline = False
    subsetter = subset.Subsetter(opts)
    subsetter.populate(unicodes=[0x02BB])
    subsetter.subset(font)
    for rec in font['name'].names:  # OFL: a modified font must not keep the reserved name
        if rec.nameID in (1, 4, 16):
            rec.string = f'{fam.capitalize()} Okina Patch'
    out = f'app/fonts/{fam}-okina.woff2'
    font.save(out)
    print(out, 'axes:', [a.axisTag for a in font['fvar'].axes] if 'fvar' in font else 'static')
