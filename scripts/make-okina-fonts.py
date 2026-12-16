"""Builds the tiny "okina patch" fonts in app/fonts/.

Manrope and Caveat have no glyph for U+02BB (ʻ, used in Uzbek oʻ / gʻ). Each patch font maps
U+02BB to the font's own U+2018 (‘) glyph, keeps variable weights, and contains nothing else.
The CSS font stacks list the patch right after the real font, so the browser takes only ʻ from it.

  pip install fonttools brotli
  python scripts/make-okina-fonts.py Manrope.woff2 Caveat.woff2   # variable latin subsets from Google Fonts
"""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

for src, fam in zip(sys.argv[1:3], ('manrope', 'caveat')):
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
        if rec.nameID == 6:
            rec.string = f'{fam.capitalize()}OkinaPatch'
    font.flavor = 'woff2'
    font.save(f'app/fonts/{fam}-okina.woff2')
