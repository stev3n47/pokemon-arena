#!/usr/bin/env python3
"""The towns' street furniture (since 1.46.0), packed into a strip under the old atlas in assets/arena.png.

What goes in the strip, each under its name in ATL (js/core/assets.js):
  tw_mail, tw_sign, tw_lamp, tw_bench, tw_plant   drawn with sprite-gen (props-spec.json; its chosen frames are in props-grid.txt)
  tw_fount                                        sprite-gen's fountain (fountain-grid.txt) if there is one, else the one drawn below
  tw_fw, tw_fb, tw_fs                             fences two cells (16 px) wide that join end to end: white pickets, brown rails, a stone wall
  tw_fh                                           a hedge, two cells wide, drawn by the code below

The old atlas is everything above the strip (down to the lowest piece in ATL not named tw_, BASE_H rows: 314 when this
was written); the strip is built afresh under it each run, so running it twice changes nothing. (Since 1.101.0 BASE_H is
worked out from ATL, so a taller HGSS strip from tools/hgss/build_hgss_strip.py is not cut off.)
Run from the repository root:

    python3 tools/town/town_sprites.py                  # write the strip into assets/arena.png and the names into js/core/assets.js
    python3 tools/town/town_sprites.py --preview out.png  # also save an enlarged sheet of them on grass to look at
"""
import json, math, os, re, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
BASE_H = 314  # the height of the atlas before the strip, when this was written (main() works it out from ATL)

PAL = {'k': '#2a2230', 'w': '#ffffff', 'l': '#d8dce6', 'g': '#8a90a0', 'd': '#555a6a', 'h': '#b6bcc8',
       't': '#bd8a55', 'm': '#875a34', 'o': '#4a2f1c'}
GRASS = ['#24533f', '#2f6c47', '#40874f', '#57a257', '#76bb5f', '#a0d36e']  # the ground painter's grass, dark to light

# fences: one 8 px repeat each, drawn twice to make a 16 px piece; a piece's right end runs into the next one's post
PICKET = [  # white pickets on two rails (Pallet, Viridian, Celadon...)
    '..k.....',
    '.kwk....',
    'kwwlk...',
    'kwwlk...',
    'kwwlkkkk',
    'kwwlkwww',
    'kwwlklll',
    'kwwlkkkk',
    'kwwlk...',
    'kwwlkkkk',
    'kwwlkwww',
    'kwwlklll',
    'kwwlkkkk',
    'kkkkk...',
]
RAILS = [  # brown posts and rails (the routes' wooden fence)
    'kkkk....',
    'ktmk....',
    'ktmkkkkk',
    'ktmktttt',
    'ktmkmmmm',
    'ktmkkkkk',
    'ktmk....',
    'ktmkkkkk',
    'ktmktttt',
    'ktmkmmmm',
    'ktmkkkkk',
    'kmok....',
    'kkkk....',
]
WALL = [  # a low stone wall (Pewter, Saffron, Cinnabar)
    'kkkkkkkkkkkkkkkk',
    'wlllllllwlllllll',
    'hhhhhhhhhhhhhhhh',
    'dddddddddddddddd',
    'dlllllllhdllllll',
    'dhhhhhhhgdhhhhhh',
    'dgggggggddgggggg',
    'dddddddddddddddd',
    'llllldlllllllldl',
    'hhhhhdhhhhhhhhdh',
    'gggggdggggggggdg',
    'kkkkkkkkkkkkkkkk',
]


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def from_rows(rows, pal):
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        for x, c in enumerate(row):
            if c != '.':
                im.putpixel((x, y), rgb(pal[c]) + (255,))
    return im


def twice(rows):
    return [r + r for r in rows]


def hedge():
    """A clipped hedge 16 x 14: two round tops a piece, the leaves in clumps, lit from the top left, a dark green edge along the top and foot."""
    W, H = 16, 14
    top = lambda x: 1 + round(2.4 * (1 - math.sin(math.pi * ((x % 8) + 0.5) / 8)))  # (two bumps a piece, a notch where they meet)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for x in range(W):
        t = top(x)
        im.putpixel((x, t - 1), rgb(GRASS[0]) + (255,))  # (the edge over the top)
        for y in range(t, H - 1):
            d = (y - t) / (H - 2 - t)  # 0 at the top of a bump, 1 at its foot
            leaf = (x * 5 + y * 3) % 7 == 0 or (x * 3 + y * 5) % 11 == 0  # (a few glints and shadows in a fixed scatter)
            v = 4.6 - d * 3.2 + (0.7 if x % 8 < 3 else 0) + ((0.9 if d < 0.6 else -0.9) if leaf else 0)
            im.putpixel((x, y), rgb(GRASS[max(1, min(5, int(round(v))))]) + (255,))
        im.putpixel((x, H - 1), rgb(GRASS[0]) + (255,))
    return im


def fountain():
    """A round stone fountain, 44 x 34: the basin's rim as an oval, water inside, its front wall, a pedestal with a small bowl and spray."""
    W, H, cx = 44, 34, 21.5
    P = {k: rgb(v) for k, v in {'k': '#2a2230', 'w': '#ffffff', 'l': '#d8dce6', 'h': '#b6bcc8', 'g': '#8a90a0', 'd': '#555a6a',
                                'f': '#c8e6f6', 's': '#86c3f4', 'a': '#4690e2', 'b': '#2b72cb', 'n': '#225bb0'}.items()}
    px = {}
    ey, erx, ery = 23, 21, 6.5  # the rim's oval
    for y in range(H):
        for x in range(W):
            u, v = (x + 0.5 - cx) / erx, (y + 0.5 - ey) / ery
            if u * u + v * v <= 1:
                iu, iv = (x + 0.5 - cx) / (erx - 2.5), (y + 0.5 - ey) / (ery - 2)
                if iu * iu + iv * iv <= 1:  # the water: darker at the back, ripples
                    px[(x, y)] = 'n' if iv < -0.55 else 'b' if iv < -0.1 else 'a'
                    if (x + 2 * y) % 9 == 0 and iv > -0.4:
                        px[(x, y)] = 's'
                else:
                    px[(x, y)] = 'w' if v < -0.6 and u < 0 else 'l' if v < 0 else 'h'
            elif y >= ey and abs(x + 0.5 - cx) <= erx and y < ey + 8:  # the front wall below the rim
                px[(x, y)] = 'h' if y < ey + 2 else 'g' if y < ey + 6 else 'd'
                if (y - ey) in (4,) or (y >= ey + 2 and (x + (3 if (y - ey) > 4 else 0)) % 8 == 0):
                    px[(x, y)] = 'd' if y < ey + 7 else 'd'
    for y in range(12, int(ey) + 1):  # the pedestal
        for x in range(19, 25):
            px[(x, y)] = 'l' if x < 21 else 'h' if x < 23 else 'g'
    for y in range(9, 13):  # its bowl
        for x in range(14, 30):
            u, v = (x + 0.5 - cx) / 8, (y + 0.5 - 10.5) / 2
            if u * u + v * v <= 1:
                px[(x, y)] = 'w' if v < -0.3 else 'l' if v < 0.4 else 'h'
    for i in range(30):  # the spray: a jet up out of the bowl, falling either side into the basin
        t = i / 29
        for sgn in (-1, 1):
            x = cx + sgn * (2 + 15 * t)
            y = 9 - 7 * math.sin(math.pi * min(1, t * 1.35)) + 14 * max(0, t - 0.55) ** 1.5 * 3
            if y < ey - 2:
                px[(int(x), int(y))] = 'f' if t < 0.5 else 's'
                px[(int(x), int(y) + 1)] = 's' if t < 0.5 else 'a'
    for y in range(1, 10):
        px[(21, y)] = 'w'; px[(22, y)] = 'f'
    px[(21, 0)] = 'f'
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for (x, y), c in px.items():
        if 0 <= x < W and 0 <= y < H:
            im.putpixel((x, y), P[c] + (255,))
    return outline(im, P['k'])


def outline(im, col):
    """A one-pixel dark edge round whatever is opaque (spray and water excepted inside)."""
    W, H = im.size
    src = im.copy()
    for y in range(H):
        for x in range(W):
            if src.getpixel((x, y))[3]:
                continue
            if any(0 <= x + dx < W and 0 <= y + dy < H and src.getpixel((x + dx, y + dy))[3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                im.putpixel((x, y), col + (255,))
    return im


def grid_frames(path):
    pal, fr, cur = {}, {}, None
    for ln in open(path).read().splitlines():
        if ln == 'PALETTE':
            cur = 'P'
            continue
        if ln == 'END':
            cur = None
            continue
        if ln.startswith('FRAME '):
            cur = ln[6:]
            fr[cur] = []
            continue
        if cur == 'P' and ln.strip():
            k, v = ln.split(' ', 1)
            pal[k] = None if v == 'transparent' else v
        elif cur and cur != 'P' and ln:
            fr[cur].append(ln)
    out = {}
    for n, rows in fr.items():
        im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0))
        for y, row in enumerate(rows):
            for x, c in enumerate(row):
                if pal.get(c):
                    im.putpixel((x, y), rgb(pal[c]) + (255,))
        out[n] = im.crop(im.getbbox())  # (cropped to the object: its bottom row is its foot)
    return out


def sprites():
    g = grid_frames(os.path.join(HERE, 'props-grid.txt'))
    S = {'tw_mail': g['mailbox'], 'tw_sign': g['signpost'], 'tw_lamp': g['lamp'], 'tw_bench': g['bench'], 'tw_plant': g['planter']}
    fg = os.path.join(HERE, 'fountain-grid.txt')
    S['tw_fount'] = grid_frames(fg)['fountain'] if os.path.exists(fg) else fountain()
    S['tw_fw'] = from_rows(twice(PICKET), PAL)
    S['tw_fb'] = from_rows(twice(RAILS), PAL)
    S['tw_fs'] = from_rows(WALL, PAL)
    S['tw_fh'] = hedge()
    return S


def main():
    src = open('js/core/assets.js', encoding='utf-8').read()
    m = re.search(r'const ATL = (\{.*?\});', src)
    atl = {k: v for k, v in json.loads(m.group(1)).items() if not k.startswith('tw_')}
    BASE_H = max(v[1] + v[3] for v in atl.values())  # the old atlas ends with its lowest piece
    base = Image.open('assets/arena.png').convert('RGBA').crop((0, 0, 512, BASE_H))
    S = sprites()
    x, y, rowh, slots = 0, BASE_H + 1, 0, {}
    for n, im in S.items():  # left to right in one or more rows under the old atlas, a pixel apart
        if x + im.width > 512:
            x, y, rowh = 0, y + rowh + 1, 0
        slots[n] = [x, y, im.width, im.height]
        x += im.width + 1
        rowh = max(rowh, im.height)
    out = Image.new('RGBA', (512, y + rowh), (0, 0, 0, 0))
    out.paste(base, (0, 0))
    for n, im in S.items():
        out.paste(im, tuple(slots[n][:2]))
    out.save('assets/arena.png', optimize=True)
    atl.update(slots)
    src = src[:m.start(1)] + json.dumps(atl, separators=(',', ':')) + src[m.end(1):]
    open('js/core/assets.js', 'w', encoding='utf-8').write(src)
    if '--preview' in sys.argv:
        Z = 6
        sheet = Image.new('RGBA', (sum(im.width * Z + Z * 4 for im in S.values()), max(im.height for im in S.values()) * Z + Z * 4), rgb(GRASS[3]) + (255,))
        x = Z * 2
        for im in S.values():
            sheet.alpha_composite(im.resize((im.width * Z, im.height * Z), Image.NEAREST), (x, sheet.height - Z * 2 - im.height * Z))
            x += im.width * Z + Z * 4
        sheet.save(sys.argv[sys.argv.index('--preview') + 1])
    print('atlas', out.size, ', '.join('%s %dx%d' % (n, s[2], s[3]) for n, s in slots.items()))


if __name__ == '__main__':
    main()
