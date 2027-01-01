"""The letters of the screens made by Unity itself: one weight to a file, with every Vietnamese letter in it.
   python3 unity/tools/ui-fonts.py   (needs fonttools and brotli)"""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
art = os.path.join(root, 'public/art/')
to = os.path.join(root, 'unity/Assets/Resources/Ui/')


def add(font, more):
    """Copies the letters `font` lacks. Kerning of the second file is left out."""
    have, glyphs, cmap = font.getBestCmap(), more.getGlyphSet(), more.getBestCmap()
    k = font['head'].unitsPerEm / more['head'].unitsPerEm
    order = font.getGlyphOrder()
    for code, name in cmap.items():
        if code in have:
            continue
        new = 'u%04X' % code
        plain, pen = DecomposingRecordingPen(glyphs), TTGlyphPen(None)
        glyphs[name].draw(plain)
        plain.replay(TransformPen(Cu2QuPen(pen, 1, reverse_direction='glyf' not in more), (k, 0, 0, k, 0, 0)))
        glyph = pen.glyph()
        order.append(new)
        font['glyf'].glyphs[new] = glyph
        glyph.recalcBounds(font['glyf'])
        font['hmtx'].metrics[new] = (round(more['hmtx'][name][0] * k), getattr(glyph, 'xMin', 0))
        for table in font['cmap'].tables:
            if table.isUnicode() and (code < 0x10000 or table.format == 12):
                table.cmap[code] = new
        have[code] = new
    font.setGlyphOrder(order)
    font['glyf'].glyphOrder = order
    font['maxp'].numGlyphs = len(order)


def make(name, weight):
    parts = [instantiateVariableFont(TTFont(art + f), {'wght': weight}) for f in ('nunito-variable.woff2', 'nunito-vi.woff2', 'nunito-ext.woff2')]
    font = parts[0]
    for more in parts[1:] + [TTFont(art + 'signs.woff2')]:
        add(font, more)
    save(font, name)


def save(font, name):
    for table in ('GSUB', 'GDEF', 'DSIG', 'HVAR', 'MVAR', 'STAT', 'avar', 'gasp', 'prep', 'fpgm', 'cvt '):
        if table in font:
            del font[table]
    font.flavor = None
    for record in font['name'].names:
        if record.nameID in (1, 4, 16):
            record.string = 'Anh3 ' + name
    font.save(to + name + '.ttf')
    print(name, len(font.getBestCmap()), os.path.getsize(to + name + '.ttf'))


make('Words', 700)
make('Strong', 850)
title = TTFont(art + 'titan.woff2')
add(title, instantiateVariableFont(TTFont(art + 'nunito-variable.woff2'), {'wght': 900}))
save(title, 'Title')
