#!/usr/bin/env python3
"""Pack the Battle stadium's spectators into one small sheet (assets/crowd.png).

They are 26 trainers (trainers/sprite/ of stev3n47/IsleMon, where they went with the Royale in 1.132.0) and 26 small Pokemon (assets/ow/pokemon/), standing, in the four
directions a stand needs: facing you (the far stand), right and left (the side stands) and away (the near stand). Each
trainer comes a second time in other clothes, so the rows do not repeat so soon. Only strongly coloured pixels change
hue; skin, hair, black, white and grey stay.

Layout: cells of CW x CH, one character a column. Rows: trainers down, right, up, left; the same in other clothes; the
Pokemon. usage: python3 tools/build_crowd.py <a checkout of IsleMon>   (needs Pillow; writes assets/crowd.png and prints its size and cells, which js/battle/arenas.js draws it by)
"""
import colorsys
import os
import sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CW, CH = 26, 28
DIRS = [0, 2, 4, 6]  # rows of a SpriteCollab-style sheet: down, right, up, left
SWAP = {30024: (30002, 0.55)}  # the Tuber is drawn in the water, only head and ring: the Lass stands in, in other clothes
POKE = [25, 35, 39, 52, 54, 133, 1, 4, 7, 66, 104, 58, 37, 43, 60, 27, 50, 69, 79, 96, 116, 132, 137, 140, 147, 151]


def cell(im, row):
    """The standing frame of one direction, feet on the cell's bottom row, centred on the body."""
    f = im.crop((0, row * 32, 32, row * 32 + 32))
    b = f.getbbox()
    if not b:
        return Image.new('RGBA', (CW, CH))
    f = f.crop(b)
    if f.size[0] > CW or f.size[1] > CH:  # (a hat brim or an ear past the cell is trimmed, the same on both sides)
        x = max(0, (f.size[0] - CW) // 2)
        f = f.crop((x, max(0, f.size[1] - CH), x + min(CW, f.size[0]), f.size[1]))
    c = Image.new('RGBA', (CW, CH))
    c.alpha_composite(f, ((CW - f.size[0]) // 2, CH - f.size[1]))
    return c


def redress(im, turn):
    """Clothes in another hue: saturated pixels that are not skin or brown hair."""
    im = im.copy()
    px = im.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            r, g, b, a = px[x, y]
            if not a:
                continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            warm = 0.02 < h < 0.14 and (s < 0.62 or v < 0.72)
            if s < 0.3 or v < 0.2 or warm:
                continue
            r2, g2, b2 = colorsys.hsv_to_rgb((h + turn) % 1, s, v)
            px[x, y] = (round(r2 * 255), round(g2 * 255), round(b2 * 255), a)
    return im


def main():
    if len(sys.argv) != 2 or not os.path.isdir(os.path.join(sys.argv[1], 'trainers', 'sprite')):
        sys.exit('usage: python3 tools/build_crowd.py <a checkout of stev3n47/IsleMon, for its trainers/>')
    ids = [30001 + i for i in range(26)]
    out = Image.new('RGBA', (26 * CW, 12 * CH))
    for i, d in enumerate(ids):
        src, turn = SWAP.get(d, (d, 0))
        im = Image.open(os.path.join(sys.argv[1], 'trainers', 'sprite', str(src), 'Idle-Anim.png')).convert('RGBA')
        if turn:
            im = redress(im, turn)
        alt = redress(im, [0.33, 0.5, 0.62, 0.2][i % 4])
        for k, r in enumerate(DIRS):
            out.alpha_composite(cell(im, r), (i * CW, k * CH))
            out.alpha_composite(cell(alt, r), (i * CW, (4 + k) * CH))
    for i, d in enumerate(POKE):
        im = Image.open(os.path.join(ROOT, 'assets', 'ow', 'pokemon', '%d.png' % d)).convert('RGBA')
        for k, r in enumerate(DIRS):
            out.alpha_composite(cell(im, r), (i * CW, (8 + k) * CH))
    path = os.path.join(ROOT, 'assets', 'crowd.png')
    q = out.quantize(colors=255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    q.save(path, optimize=True)
    print('wrote', path, out.size, os.path.getsize(path), 'bytes; cells', CW, 'x', CH)


if __name__ == '__main__':
    main()
