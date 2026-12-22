"""Add the Vietnamese letters that Titan One lacks, built from its own shapes.

Titan One is (c) 2011 Rodrigo Fuenzalida, SIL Open Font License 1.1, with a
reserved font name, so the result carries another internal name.
Run: pip install fonttools brotli; python3 scripts/titan_vietnamese.py
"""
import unicodedata
from fontTools.misc.transform import Transform
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

SOURCE, OUT = 'art-source/titan-one.woff2', 'public/art/titan.woff2'
font = TTFont(SOURCE)
cmap, shapes = font.getBestCmap(), font.getGlyphSet()
ACUTE, GRAVE, TILDE, HOOK, DOT, HORN = '\u0301', '\u0300', '\u0303', '\u0309', '\u0323', '\u031b'
MARKS = {ACUTE: '´', GRAVE: '`', TILDE: '˜', HOOK: '?', DOT: '.', HORN: '’'}


def box(name, part=None):
    pen = BoundsPen(shapes)
    draw(name, pen, Transform(), part)
    return pen.bounds


def draw(name, pen, shift, part=None):
    """Draw one glyph, or only its first contour (the hook of a question mark)."""
    record = DecomposingRecordingPen(shapes)
    shapes[name].draw(record)
    contours, current = [], []
    for step in record.value:
        current.append(step)
        if step[0] in ('closePath', 'endPath'):
            contours.append(current)
            current = []
    if part == 'hook':
        contours = [max(contours, key=lambda c: max(p[1] for s in c for p in s[1] if p))]
    out = TransformPen(pen, shift)
    for contour in contours:
        for op, points in contour:
            getattr(out, op)(*points)


def place(pen, mark, left, bottom, wide, tall):
    part = 'hook' if mark == HOOK else None
    name = cmap[ord(MARKS.get(mark, mark))]
    x0, y0, x1, y1 = box(name, part)
    sx, sy = wide / (x1 - x0), tall / (y1 - y0)
    draw(name, pen, Transform(sx, 0, 0, sy, left - x0 * sx, bottom - y0 * sy), part)


def build(char):
    parts = unicodedata.normalize('NFD', char)
    letter, marks = parts[0], parts[1:]
    upper = letter.isupper()
    hat = next((m for m in marks if m in '\u0302\u0306'), None)
    tone = next((m for m in marks if m in (ACUTE, GRAVE, TILDE, HOOK)), None)
    base = cmap[ord({'i': 'ı'}.get(letter, letter))]
    if hat and not tone:
        base = cmap[ord(unicodedata.normalize('NFC', letter + hat))]
    pen = TTGlyphPen(None)
    draw(base, pen, Transform())
    x0, _, x1, _ = box(base)
    mid, width = (x0 + x1) / 2, font['hmtx'][base][0]
    floor = 735 if upper else 612
    if hat and tone:
        # The tone sits beside the hat, a little higher, so a capital still
        # fits the line and is not cut off by a heading's box.
        hats = '\u02c6' if hat == '\u0302' else '\u02d8'
        wide, slim = 270, 185
        if tone == TILDE:
            place(pen, hats, mid - 150, floor, 300, 118)
            place(pen, tone, mid - 165, floor + 128, 330, 105)
        else:
            # A grave leans on the left shoulder of the hat, the others on
            # the right, so the two stay apart at heading size.
            left, both = mid - (wide + slim - 20) / 2, wide + slim - 20
            before = tone == GRAVE
            place(pen, hats, left + (both - wide if before else 0), floor, wide, 140)
            place(pen, tone, left if before else left + both - slim, floor + 78, slim, 165)
    elif tone:
        wide, tall = {TILDE: (400, 165), HOOK: (200, 205)}.get(tone, (270, 170))
        place(pen, tone, mid - wide / 2, floor + (0 if upper else 3), wide, tall)
    if HORN in marks:
        top = 712 if upper else 590
        place(pen, HORN, x1 - 88, top - 165, 165, 235)
        width += 62
    if DOT in marks:
        shift = 215 if letter == 'y' else 0
        place(pen, DOT, mid - 78 + shift, -178, 156, 146)
    return pen.glyph(), width


vowels = 'aăâeêioôơuưy'
wanted = [unicodedata.normalize('NFC', v + t) for v in vowels for t in ('', GRAVE, HOOK, TILDE, ACUTE, DOT)]
wanted += [c.upper() for c in wanted]
glyf, order = font['glyf'], font.getGlyphOrder()
added = []
for char in wanted:
    if ord(char) in cmap:
        continue
    glyph, width = build(char)
    name = 'uni%04X' % ord(char)
    glyf[name] = glyph
    glyph.recalcBounds(glyf)
    font['hmtx'][name] = (round(width), glyph.xMin)
    added.append((char, name))
font.setGlyphOrder(list(dict.fromkeys(order + [name for _, name in added])))
for table in font['cmap'].tables:
    if table.isUnicode():
        table.cmap.update({ord(char): name for char, name in added})
for record in font['name'].names:
    if record.nameID in (1, 3, 4, 6, 16):
        record.string = 'DaoBiAnDisplay' if record.nameID == 6 else 'Dao Bi An Display'
font.flavor = 'woff2'
font.save(OUT)
print('Thêm', len(added), 'chữ:', ''.join(c for c, _ in added))
