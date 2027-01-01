# The small font of signs (arrows, hearts, stars, ticks) that Nunito does not have.
# Without it an app or a phone with other fonts shows an empty gap beside the words.
# Run: python3 scripts/signs.py  (needs fonttools, brotli and the DejaVu Sans Bold font)
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

SIGNS = '✦✧✹★☆♥♡♪✓✕➜→←↑↓↔↕↖↗↘↙↶↺↻⇄▾▸▲▼⌄⋯⚑○◆◌'
source = sys.argv[1] if len(sys.argv) > 1 else '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font = TTFont(source)
cmap = font.getBestCmap()
for table in font['cmap'].tables:
    if table.isUnicode():
        table.cmap[0xff0b] = cmap[ord('+')]
missing = [c for c in SIGNS if ord(c) not in cmap]
assert not missing, missing
cut = subset.Subsetter(subset.Options(hinting=False, layout_features=[], name_IDs=['*'], notdef_outline=True))
cut.populate(unicodes=[ord(c) for c in SIGNS] + [0xff0b])
cut.subset(font)
# The licence asks for another name once the font is changed.
for record in font['name'].names:
    if record.nameID in (1, 3, 4, 6, 16):
        record.string = 'Anh3Signs'
font.flavor = 'woff2'
font.save('public/art/signs.woff2')
codes = sorted({ord(c) for c in SIGNS} | {0xff0b})
print('unicode-range:' + ','.join('U+%X' % c for c in codes))
