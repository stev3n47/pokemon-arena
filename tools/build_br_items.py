#!/usr/bin/env python3
"""Build assets/br_items.png, the Royale's item sprite sheet, from PokeAPI's item sprites.

Each item is one 32 px cell, in the order of NAMES below; the cell index is the second
field of the item's entry in BR_IT (js/royale/items.js). Cells already in the sheet are kept as
they are (the first sheet's Link Cable came from a sprite PokeAPI no longer serves);
only names past the sheet's end are fetched and appended. Add new items at the end of
NAMES, run this, then bump BR_IT_V there.

Sprites: https://github.com/PokeAPI/sprites (sprites/items/<name>.png)

  python3 tools/build_br_items.py [--cache DIR]
"""
import argparse, os, sys, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'br_items.png')
URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/%s.png'
NAMES = [
    # bag items
    'poke-ball', 'great-ball', 'ultra-ball', 'master-ball', 'potion', 'super-potion', 'hyper-potion', 'full-heal',
    'revive', 'max-revive', 'rare-candy', 'fire-stone', 'water-stone', 'thunder-stone', 'leaf-stone', 'moon-stone',
    'link-cable', 'x-attack', 'x-speed',
    # held items (cells 19-25)
    'leftovers', 'shell-bell', 'quick-claw', 'focus-band', 'lucky-egg', 'sitrus-berry', 'lum-berry',
    # type boosters (cells 26-43), in the game's type order
    'silk-scarf', 'black-belt', 'sharp-beak', 'poison-barb', 'soft-sand', 'hard-stone', 'silver-powder', 'spell-tag',
    'metal-coat', 'charcoal', 'mystic-water', 'miracle-seed', 'magnet', 'twisted-spoon', 'never-melt-ice', 'dragon-fang',
    'black-glasses', 'pixie-plate',
    # more medicine and the vitamins (cells 44-51)
    'full-restore', 'max-potion', 'hp-up', 'protein', 'iron', 'calcium', 'zinc', 'carbos',
    # drinks that heal the trainer (cells 52-54, since 1.47.0)
    'fresh-water', 'soda-pop', 'lemonade',
    # Mega Evolves the Pokemon that is out (cell 55, since 1.127.0)
    'key-stone',
]


def fetch(name, cache):
    path = os.path.join(cache, name + '.png')
    if not os.path.exists(path):
        urllib.request.urlretrieve(URL % name, path)
    return Image.open(path).convert('RGBA')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cache', default=os.path.join(ROOT, '.cache', 'items'), help='where downloaded sprites are kept')
    a = ap.parse_args()
    os.makedirs(a.cache, exist_ok=True)
    sheet = Image.new('RGBA', (32 * len(NAMES), 32), (0, 0, 0, 0))
    have = 0
    if os.path.exists(OUT):
        old = Image.open(OUT).convert('RGBA')
        have = min(len(NAMES), old.width // 32)
        sheet.alpha_composite(old.crop((0, 0, have * 32, 32)), (0, 0))
    for i, n in enumerate(NAMES):
        if i < have:
            continue
        im = fetch(n, a.cache)
        bb = im.getbbox()
        if bb:
            im = im.crop(bb)
        if im.width > 32 or im.height > 32:
            k = 32 / max(im.width, im.height)
            im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.NEAREST)
        sheet.alpha_composite(im, (i * 32 + (32 - im.width) // 2, (32 - im.height) // 2))
    sheet.save(OUT, optimize=True)
    print('wrote %s: %d items (%d kept, %d added)' % (OUT, len(NAMES), have, len(NAMES) - have))


if __name__ == '__main__':
    sys.exit(main())
