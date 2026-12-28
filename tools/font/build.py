#!/usr/bin/env python3
"""The game's own lettering (since 1.131.0): reads letters.txt and writes assets/fonts/arena-dot.woff2 for the page and the table of
letters in js/battle/pixel.js for the canvas, so both always draw the same shapes.

    pip install fonttools brotli
    python3 tools/font/build.py

A dot is a tenth of the font size: at 10, 20 or 30 px every dot is a whole number of pixels, so only use it at those."""
import os, re
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
DOT, TOP = 100, 7  # font units to a dot; rows above the line
B32 = '0123456789abcdefghijklmnopqrstuv'
ALSO = {'’': "'", '‘': "'", '“': '"', '”': '"', '—': '–', '−': '–'}  # signs that share another's shape


def read():
    glyphs, name = {}, None
    for line in open(os.path.join(HERE, 'letters.txt'), encoding='utf-8'):
        line = line.rstrip('\n')
        if line.startswith('= '):
            name = line[2:]
            glyphs[name] = []
        elif name and line and set(line) <= set('.#'):
            glyphs[name].append(line)
    return glyphs


def outline(rows):
    """The edge of the dots as closed paths, so that no seam shows between two of them."""
    on = {(x, y) for y, r in enumerate(rows) for x, c in enumerate(r) if c == '#'}
    nxt = {}
    for x, y in on:
        for a, b, side in (((x, y), (x + 1, y), (x, y - 1)), ((x + 1, y), (x + 1, y + 1), (x + 1, y)),
                           ((x + 1, y + 1), (x, y + 1), (x, y + 1)), ((x, y + 1), (x, y), (x - 1, y))):
            if side not in on:
                nxt.setdefault(a, []).append(b)
    paths = []
    while nxt:
        a = start = min(nxt)
        path, d = [], None
        while True:
            ways = nxt[a]
            if len(ways) > 1 and d:  # two corners touch: keep to the right, so that they stay two shapes
                ways.sort(key=lambda b: (b[0] - a[0], b[1] - a[1]) != (-d[1], d[0]))
            b = ways.pop(0)
            if not ways:
                del nxt[a]
            e = (b[0] - a[0], b[1] - a[1])
            if e != d:
                path.append(a)
            a, d = b, e
            if a == start:
                break
        paths.append(path)
    return paths


def main():
    glyphs = read()
    order, cmap, shapes, wide = ['.notdef', 'space'], {32: 'space', 160: 'space'}, {}, {'.notdef': 5, 'space': 4}
    shapes['.notdef'] = shapes['space'] = TTGlyphPen(None).glyph()
    for c, rows in glyphs.items():
        n = 'u%04X' % ord(c)
        order.append(n)
        cmap[ord(c)] = n
        pen = TTGlyphPen(None)
        for path in outline(rows):
            for i, (x, y) in enumerate(path):
                (pen.lineTo if i else pen.moveTo)((x * DOT, (TOP - y) * DOT))
            pen.closePath()
        shapes[n], wide[n] = pen.glyph(), len(rows[0]) + 1
    for a, b in ALSO.items():
        cmap[ord(a)] = 'u%04X' % ord(b)
    fb = FontBuilder(DOT * 10, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(shapes)
    fb.setupHorizontalMetrics({n: (wide[n] * DOT, getattr(shapes[n], 'xMin', 0) or 0) for n in order})
    fb.setupHorizontalHeader(ascent=8 * DOT, descent=-2 * DOT)
    fb.setupNameTable({'familyName': 'Arena Dot', 'styleName': 'Regular'})
    fb.setupOS2(sTypoAscender=8 * DOT, sTypoDescender=-2 * DOT, sTypoLineGap=0, usWinAscent=8 * DOT, usWinDescent=2 * DOT, sxHeight=5 * DOT, sCapHeight=7 * DOT)
    fb.setupPost()
    fb.font['head'].created = fb.font['head'].modified = 0  # (the same letters always give the same file)
    fb.font.recalcTimestamp = False
    fb.font.flavor = 'woff2'
    os.makedirs(os.path.join(ROOT, 'assets', 'fonts'), exist_ok=True)
    out = os.path.join(ROOT, 'assets', 'fonts', 'arena-dot.woff2')
    fb.save(out)

    # for the canvas: each letter, then its columns from the left, two base-32 digits a column (the top dot is the lowest bit)
    tab = []
    for c, rows in glyphs.items():
        cols = [sum(1 << y for y, r in enumerate(rows) if r[x] == '#') for x in range(len(rows[0]))]
        tab.append(c + ''.join(B32[v >> 5] + B32[v & 31] for v in cols))
    js = os.path.join(ROOT, 'js', 'battle', 'pixel.js')
    if os.path.exists(js):
        src = open(js, encoding='utf-8').read()
        new, n = re.subn(r'(const BX_LET = )"(?:[^"\\]|\\.)*"', lambda m: m.group(1) + '"' + ' '.join(tab).replace('\\', '\\\\').replace('"', '\\"') + '"', src)
        if n != 1:
            raise SystemExit('js/battle/pixel.js has no BX_LET line')
        open(js, 'w', encoding='utf-8').write(new)
    print('%d letters, %d bytes' % (len(glyphs), os.path.getsize(out)))


main()
