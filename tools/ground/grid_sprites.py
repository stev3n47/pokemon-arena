#!/usr/bin/env python3
"""Our own small sprites, drawn by hand as grids of palette keys, written into slots of assets/arena.png.

A sprite is rows of one-character keys: a digit is a tone of a ramp (the same ramps as the ground painter, GRD in js/royale/ground.js),
'.' is transparent. Each sprite goes into an existing slot of the atlas (its name in ATL, js/core/assets.js), which must be its size,
so nothing that draws the slot changes. Run from the repository root:

    python3 tools/ground/grid_sprites.py            # write the sprites into assets/arena.png
    python3 tools/ground/grid_sprites.py --preview out.png   # also save an enlarged sheet of them to look at
"""
import json, re, sys
from PIL import Image

GRASS = ['#24533f', '#2f6c47', '#40874f', '#57a257', '#76bb5f', '#a0d36e']  # GRD's grass ramp, dark to light

SPRITES = {
    # two small clumps of grass blades (13 x 11), lit from the top left; they sway in the wind (islSwayAmp)
    'hg_tuft': (GRASS, [
        '.....5.......',
        '..4..4.5.....',
        '..44.443.....',
        '.4343432.....',
        '.33233321...5',
        '..2212221.4.4',
        '...........44',
        '........4.434',
        '........34333',
        '........32322',
        '.........121.',
    ]),
}


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def atlas_slots(src):
    m = re.search(r'const ATL = (\{.*?\});', src)
    return json.loads(m.group(1))


def main():
    slots = atlas_slots(open('js/core/assets.js', encoding='utf-8').read())
    im = Image.open('assets/arena.png').convert('RGBA')
    tiles = []
    for name, (ramp, rows) in SPRITES.items():
        x, y, w, h = slots[name]
        assert len(rows) == h and all(len(r) == w for r in rows), f'{name}: rows must be {w} x {h}'
        sp = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        for j, row in enumerate(rows):
            for i, k in enumerate(row):
                if k != '.':
                    sp.putpixel((i, j), rgb(ramp[int(k)]) + (255,))
        im.paste(sp, (x, y))  # (replaces the slot, transparent pixels included)
        tiles.append(sp)
    im.save('assets/arena.png', optimize=True)
    if '--preview' in sys.argv:
        out = sys.argv[sys.argv.index('--preview') + 1]
        Z = 12
        sheet = Image.new('RGBA', (sum(t.width * Z + Z for t in tiles), max(t.height for t in tiles) * Z), (87, 162, 87, 255))
        x = 0
        for t in tiles:
            sheet.alpha_composite(t.resize((t.width * Z, t.height * Z), Image.NEAREST), (x, 0))
            x += t.width * Z + Z
        sheet.save(out)
    print('wrote', ', '.join(SPRITES))


if __name__ == '__main__':
    main()
