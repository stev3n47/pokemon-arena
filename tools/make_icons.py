#!/usr/bin/env python3
"""Draw the game's own app icon (an arena ring with a spark) and write it at
the sizes a phone and a browser ask for: assets/icons/icon-{512,192,180,32}.png.

The design is original: a stadium ring seen from above, in the Royale
button's purple, with a yellow lightning spark across it, on the game's navy.
It is drawn large and scaled down, so the edges are smooth at every size.
The ring and spark stay inside the middle 80%, so Android can crop it to a
circle or a rounded square ("maskable") without cutting them.

Run from the repository root:  python3 tools/make_icons.py
"""
import math
import os

from PIL import Image, ImageDraw, ImageFilter

N = 2048  # drawing size
OUT = os.path.join('assets', 'icons')
SIZES = [512, 192, 180, 32]


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def background():
    """A navy square that lightens towards a purple glow in the middle."""
    img = Image.new('RGB', (N, N))
    px = img.load()
    inner, outer = (52, 32, 112), (14, 19, 40)
    c = N / 2
    for y in range(N):
        for x in range(N):
            d = math.hypot(x - c, y - c) / (N * 0.62)
            px[x, y] = lerp(inner, outer, min(1.0, d) ** 0.85)
    return img


def ring(img):
    """The arena: a thick ring, with a soft glow behind it."""
    c, r, w = N / 2, N * 0.33, N * 0.07
    glow = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse([c - r - w, c - r - w, c + r + w, c + r + w], outline=(170, 110, 255, 150), width=int(w * 2))
    glow = glow.filter(ImageFilter.GaussianBlur(N * 0.03))
    img.paste(glow, (0, 0), glow)
    d = ImageDraw.Draw(img)
    d.ellipse([c - r - w / 2, c - r - w / 2, c + r + w / 2, c + r + w / 2], outline=(143, 123, 255), width=int(w))
    d.ellipse([c - r - w * 0.18, c - r - w * 0.18, c + r + w * 0.18, c + r + w * 0.18], outline=(236, 232, 255), width=int(w * 0.36))
    # four marks on the ring, as on a stadium floor
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        x, y = c + math.cos(a) * r, c + math.sin(a) * r
        s = w * 0.42
        d.ellipse([x - s, y - s, x + s, y + s], fill=(255, 210, 63))


def spark(img):
    """A lightning spark across the ring: dark outline, yellow body, light edge."""
    c = N / 2
    u = N / 100.0
    pts = [(-9, -30), (13, -30), (3, -6), (16, -6), (-12, 31), (-3, 4), (-15, 4)]
    tilt = math.radians(8)

    def tf(p, k=1.0):
        x, y = p[0] * k, p[1] * k
        return (c + (x * math.cos(tilt) - y * math.sin(tilt)) * u, c + (x * math.sin(tilt) + y * math.cos(tilt)) * u)

    d = ImageDraw.Draw(img)
    shadow = [(x + 1.2 * u, y + 1.6 * u) for x, y in (tf(p, 1.08) for p in pts)]
    d.polygon(shadow, fill=(8, 10, 24))
    d.polygon([tf(p, 1.08) for p in pts], fill=(22, 32, 58))
    d.polygon([tf(p) for p in pts], fill=(255, 210, 63))
    d.polygon([tf(p, 0.62) for p in pts], fill=(255, 236, 150))


def main():
    img = background()
    ring(img)
    spark(img)
    os.makedirs(OUT, exist_ok=True)
    for s in SIZES:
        img.resize((s, s), Image.LANCZOS).save(os.path.join(OUT, 'icon-%d.png' % s), optimize=True)
        print('wrote', os.path.join(OUT, 'icon-%d.png' % s))


if __name__ == '__main__':
    main()
