#!/usr/bin/env python3
"""Add Pokemon HeartGold/SoulSilver ground textures and scenery to the scenery atlas the Royale's island is drawn from.

  python3 -I tools/hgss/build_hgss_strip.py <folder with the HGSS map rips>

The folder is searched (with its subfolders) for the texture files named below, which come with The Models Resource's
HGSS location rips (Route 29, New Bark Town and Olivine City, by Kuramapika1). They are packed into a strip under the
LimeZu and Cainos pieces of assets/arena.png (whose first BASE_H rows are kept exactly as they are, so running this
again replaces the strip and nothing else), and their places are written into the ATL table in index.html as hg_* keys.

  hg_tree, hg_rock, hg_tuft, hg_fl1, hg_fl2    scenery, cut to their visible pixels so they stand on their bottom edge
  hg_g_*                                       whole ground tiles, which the island's ground is painted with

The island's chunks sample the hg_g_ tiles at one texel to two world pixels (the scale the ground is baked at), and
stand the scenery up as cards in the 3D view like the rest of the atlas. 1v1 arenas never use the hg_ keys.

Downloaded files are data: run this with python3 -I. Needs Pillow.
"""
import json
import os
import re
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ATLAS = os.path.join(ROOT, 'assets', 'arena.png')
PAGE = os.path.join(ROOT, 'index.html')
BASE_H = 249  # the LimeZu and Cainos pieces; the strip goes under them
PROPS = [('hg_tree', 'tree01gs'), ('hg_rock', 'rock01'), ('hg_tuft', 'grass02_a'), ('hg_fl1', 'flower01.1'), ('hg_fl2', 'flower02.1')]
GROUND = [('hg_g_grass', 'grass01gs'), ('hg_g_grass2', 'grass02'), ('hg_g_tall', 'egrass'), ('hg_g_path', 'road01'),
          ('hg_g_beach', 'beach01'), ('hg_g_rock', 'cliff01gs'), ('hg_g_town', 'as_fe01'), ('hg_g_sea', 'sea_un')]


def find(root):
    got = {}
    for dp, dn, fn in os.walk(root, followlinks=False):
        for f in sorted(fn):
            p = os.path.join(dp, f)
            if f.lower().endswith('.png') and not os.path.islink(p) and os.path.isfile(p):
                got.setdefault(f[:-4], p)
    return got


def load(p):
    im = Image.open(p)
    im.load()
    return im.convert('RGBA')


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    files = find(os.path.realpath(sys.argv[1]))
    pieces = []
    for key, name in PROPS + GROUND:
        if name not in files:
            sys.exit('not found: %s.png' % name)
        im = load(files[name])
        if key in dict(PROPS):
            box = im.getchannel('A').point(lambda a: 255 if a > 0 else 0).getbbox()
            im = im.crop(box)
        pieces.append((key, name, im))
    # shelf packing, tallest first, one clear pixel between pieces
    W, x, y, row, places = 512, 0, BASE_H + 1, 0, {}
    for key, name, im in sorted(pieces, key=lambda t: -t[2].size[1]):
        w, h = im.size
        if x + w > W:
            x, y, row = 0, y + row + 1, 0
        places[key] = (x, y, w, h)
        x, row = x + w + 1, max(row, h)
    H = y + row
    base = load(ATLAS)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    out.paste(base.crop((0, 0, W, BASE_H)), (0, 0))
    for key, name, im in pieces:
        out.paste(im, places[key][:2])
    out.save(ATLAS, optimize=True)
    # the ATL table: drop old hg_ keys, add these
    page = open(PAGE, encoding='utf-8').read()
    m = re.search(r'^const ATL = (\{.*?\});$', page, re.M)
    if not m:
        sys.exit('no ATL table in index.html')
    atl = json.loads(m.group(1))
    atl = {k: v for k, v in atl.items() if not k.startswith('hg_')}
    for key, _, _ in pieces:
        atl[key] = list(places[key])
    page = page[:m.start(1)] + json.dumps(atl, separators=(',', ':')) + page[m.end(1):]
    open(PAGE, 'w', encoding='utf-8').write(page)
    print('assets/arena.png is now %dx%d; %d hg_ pieces in ATL' % (W, H, len(pieces)))
    for key, name, im in pieces:
        print('  %-12s %-10s %dx%d at %d,%d' % (key, name, im.size[0], im.size[1], places[key][0], places[key][1]))


if __name__ == '__main__':
    main()
