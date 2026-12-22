#!/usr/bin/env python3
"""Draw the app icon and write it at the sizes a phone and a browser ask for:
assets/icons/icon-{512,192,180,32}.png.

It is pixel art on a grid of 32 by 32, as the game is: an island with a flag on
it, the sea round it, and the storm outside its circle. Every size but 180 is a
whole number of times the grid, so the pixels stay square; 180 is the 192 one
with half a pixel of storm less on each side. The circle keeps inside the middle
80%, so that a phone can crop the icon to a circle without cutting it.

Run from the repository's root:  python3 tools/make_icons.py   (needs Pillow)
"""
import math
import os

from PIL import Image

N = 32
OUT = os.path.join('assets', 'icons')
C = {
    '.': None,
    'o': (34, 84, 176), 'w': (52, 118, 218), 'v': (108, 170, 246), 'h': (126, 206, 244), 'f': (236, 250, 255),  # sea: deep, open, a wave, shallows, foam
    's': (240, 218, 158), 'd': (206, 172, 108),  # sand, and its edge
    'g': (98, 188, 74), 'l': (150, 220, 92), 'k': (58, 140, 66),  # grass: middle, light, dark
    't': (32, 104, 62), 'T': (62, 156, 76), 'b': (110, 72, 44),  # a tree: dark, light, its trunk
    'p': (255, 255, 255), 'y': (255, 210, 63), 'Y': (236, 158, 36), 'q': (24, 30, 62),  # the flag's pole, the flag, its fold, a dark line
}
# the island and what stands on it; the top left corner goes to AT
AT = (6, 6)
ISLE = """
.........q..........
........qpqqqqqqqq..
........qpyyyyyyYq..
........qpyyyyyYq...
........qpyyyyYq....
.....q..qpyyyyyYq...
....qTq.qpYYYYYYYq..
...qTTtqqpqqqqqqqq..
...qTttqllllll......
..qTTTttqllllglls...
..qTttttqllggggggs..
.slqqbqqlggggggggss.
.sglqbqggggqqggggks.
ssggggggggqTTqggkkss
.sskggggggqTTtqkkss.
.dsskkgggqTTtttqssd.
..ddsskkkkqqbqqssd..
....ddssssssssssd...
......dddddddddd....
"""


def storm(x, y):
    """Outside the circle: bands of cloud that wind round it."""
    dx, dy = x - 15.5, y - 15.5
    r, a = math.hypot(dx, dy), math.atan2(dy, dx)
    v = math.sin(a * 3 + r * 0.85) + 0.5 * math.sin(a * 5 - r * 0.6 + 1)
    return (92, 58, 168) if v > 0.75 else (66, 40, 130) if v > -0.1 else (46, 27, 98) if v > -0.9 else (32, 19, 72)


def picture():
    im = Image.new('RGB', (N, N))
    px = im.load()
    for y in range(N):
        for x in range(N):
            r = math.hypot(x - 15.5, y - 15.5)
            if r > 12.7:
                px[x, y] = storm(x, y)
            elif r > 11.6:  # the storm's edge, lit from the upper left
                px[x, y] = (246, 236, 255) if x + y < 22 else (206, 164, 255) if x + y < 38 else (160, 108, 240)
            else:
                px[x, y] = C['w'] if r < 10.4 else C['o']
    rows = ISLE.strip('\n').split('\n')
    solid = {(AT[0] + i, AT[1] + j) for j, row in enumerate(rows) for i, c in enumerate(row) if c in 'sdglk'}
    inside = lambda x, y: math.hypot(x - 15.5, y - 15.5) <= 11.6
    for (x, y) in solid:  # shallows round the shore, and foam on the side that faces us
        for i in range(-2, 3):
            for j in range(-2, 3):
                if abs(i) + abs(j) <= 2 and (x + i, y + j) not in solid and inside(x + i, y + j):
                    px[x + i, y + j] = C['h']
    for (x, y) in solid:
        if (x, y + 1) not in solid and inside(x, y + 1):
            px[x, y + 1] = C['f']
    for x, y in ((8, 11), (9, 11), (22, 9), (23, 9), (24, 12)):
        px[x, y] = C['v']
    for j, row in enumerate(rows):
        for i, c in enumerate(row):
            if C[c]:
                px[AT[0] + i, AT[1] + j] = C[c]
    return im


def main():
    im = picture()
    os.makedirs(OUT, exist_ok=True)
    for s in (512, 192, 180, 32):
        k = 192 if s == 180 else s
        out = im.resize((k, k), Image.NEAREST)
        if s == 180:
            out = out.crop((6, 6, 186, 186))
        out.save(os.path.join(OUT, 'icon-%d.png' % s), optimize=True)
        print('wrote', os.path.join(OUT, 'icon-%d.png' % s), os.path.getsize(os.path.join(OUT, 'icon-%d.png' % s)), 'bytes')


if __name__ == '__main__':
    main()
