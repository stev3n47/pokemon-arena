#!/usr/bin/env python3
"""Turn the HeartGold/SoulSilver walking Pokemon (veekun's overworld pack) into the sheets the Battle Royale draws.

  python3 -I tools/ow/import_hgss_overworld.py <pack>/pokemon/overworld            Gen 1 (#1-151), the Royale's species
  python3 -I tools/ow/import_hgss_overworld.py <pack>/pokemon/overworld 1 251      another range

The pack holds, for each Pokemon N, down/N.png, up/N.png, left/N.png and right/N.png (the first step of its walk) and
the same under frame2/ (the second step), each 32x32 (a few later Pokemon are 64x64). Each Pokemon becomes one sheet,
assets/ow/pokemon/N.png: two frames across and eight facings down, in the order the game's sprites use (down,
down-right, right, up-right, up, up-left, left, down-left). The games have only four facings, so each diagonal shows
the side view (down-right and up-right face right, down-left and up-left face left).

assets/ow/pokemon/index.json lists the numbers there are sheets for, and their frame size. The game reads that, and
draws a Royale Pokemon from its sheet once it has loaded (until then, and in 1v1 battles and menus, it keeps the
Mystery Dungeon sprite). The walk has only two frames, so the game makes up the rest: a lunge for an attack, a shake
and a flash when it is hurt, a slow step in place when it stands, and a hop.

Downloaded files are data: run this with python3 -I. Needs Pillow.
"""
import json
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'assets', 'ow', 'pokemon')
ROWS = ('down', 'right', 'right', 'right', 'up', 'left', 'left', 'left')  # the eight facings, from the four there are


def frame(src, facing, step, n):
    p = os.path.join(src, facing, *(['frame2'] if step else []), '%d.png' % n)
    if not os.path.isfile(p) or os.path.islink(p):
        return None
    im = Image.open(p)
    im.load()
    return im.convert('RGBA')


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    src = os.path.realpath(sys.argv[1])
    lo = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    hi = int(sys.argv[3]) if len(sys.argv) > 3 else 151
    os.makedirs(OUT, exist_ok=True)
    done, sizes, missing = [], {}, []
    for n in range(lo, hi + 1):
        fr = {}
        for facing in ('down', 'up', 'left', 'right'):
            for step in (0, 1):
                fr[facing, step] = frame(src, facing, step, n)
        if any(v is None for v in fr.values()):
            missing.append(n)
            continue
        w, h = fr['down', 0].size
        if any(v.size != (w, h) for v in fr.values()):
            missing.append(n)
            continue
        sheet = Image.new('RGBA', (w * 2, h * 8), (0, 0, 0, 0))
        for r, facing in enumerate(ROWS):
            for step in (0, 1):
                sheet.paste(fr[facing, step], (step * w, r * h))
        # a fully clear pixel carries no colour: zero it so the PNG packs well and nothing bleeds when scaled
        px = sheet.load()
        for y in range(sheet.size[1]):
            for x in range(sheet.size[0]):
                if px[x, y][3] == 0:
                    px[x, y] = (0, 0, 0, 0)
        sheet.save(os.path.join(OUT, '%d.png' % n), optimize=True)
        done.append(n)
        if w != 32:
            sizes[str(n)] = w
    with open(os.path.join(OUT, 'index.json'), 'w') as f:
        json.dump({'fw': 32, 'big': sizes, 'dex': done}, f, separators=(',', ':'))
        f.write('\n')
    print('%d sheets in %s' % (len(done), os.path.relpath(OUT, ROOT)) + (' (%d of them %s)' % (len(sizes), 'larger') if sizes else ''))
    if missing:
        print('no complete set of frames for: ' + ' '.join(map(str, missing)))


if __name__ == '__main__':
    main()
