"""Cut the crossover fighters' own attacks out of the sheets their sprites came from.

A Street Fighter sheet has the Hadoken on it as well as Ryu. Each strip in STRIPS is one effect: which sheet, which
of its cut-out frames (cutframes.py numbers them; '176.2' is the third piece, left to right, of a frame that is
several things in a row), how much smaller it is drawn, and how its frames line up. All are packed, facing right,
into assets/crossfx.png, and where each is goes into js/battle/crossart.js as MX_AT (name:x,y,width,height,frames).

python3 tools/cross/crossfx.py            write both files
python3 tools/cross/crossfx.py look <sheet> <ids> <out.png>   the frames of a sheet, numbered, piece by piece
Needs Pillow and numpy.
"""
import os
import re
import sys
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
from build import save, scale  # noqa: E402
from cutframes import crop, cut  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CAP, SEGA = 'capcom/', 'sega/sonic-battle/'
SHEETS = {  # short name: [file under assets/roster, smallest piece in pixels, are its frames in boxes edge to edge]
    'mm0': [CAP + 'megaman/Classic/PowerBF/Wep/Weapon0-BF.gif', 10, False],
    'mm1': [CAP + 'megaman/Classic/PowerB/Wep/pbweapon1sheet.gif', 10, False],
    'mm2': [CAP + 'megaman/Classic/PowerB/Wep/pbweapon2sheet.gif', 10, False],
    'mm3': [CAP + 'megaman/Classic/PowerB/Wep/pbweapon3sheet.gif', 10, False],
    'mm4': [CAP + 'megaman/Classic/PowerBF/Wep/Weapon4a-BF.gif', 10, False],
    'mvc': [CAP + 'megaman/Classic/Megaman/MvC/m-mvcbuster.gif', 10, False],
    'zsp': [CAP + 'megaman/Zero/Zero/Zero1Specials/zero_z1specials.gif', 10, False],
    'zsa': [CAP + 'megaman/Zero/Zero/Saber/zero_z1sabresheet.gif', 10, False],
}
for n in ['Ryu', 'Akuma', 'Chun-Li', 'Sakura', 'Rose', 'Sagat', 'Dhalsim', 'M. Bison', 'Charlie', 'Rolento', 'Gen', 'Adon', 'Zangief', 'E. Honda']:
    SHEETS[n] = [CAP + 'street-fighter-alpha-3/' + n + '.png', 12, True]
for n, f in [('Sonic', 'Sonic the Hedgehog'), ('Cream', 'Cream the Rabbit'), ('Knuckles', 'Knuckles the Echidna'), ('Rouge', 'Rouge the Bat'), ('Tails', 'Miles _Tails_ Prower'), ('Amy', 'Amy Rose'), ('Shadow', 'Shadow the Hedgehog')]:
    SHEETS[n] = [SEGA + f + '.png', 12, False]

# name | sheet | frames | scale | (m: mirrored) (r38: turned so many degrees back) lined up by h: the front, c: the middle, b: the feet
STRIPS = """
X_Hadoken | Ryu | 321,323,325,327,329,331,333,335 | 0.5 | mh
X_Hadoken_Hit | Ryu | 345,346,347,348,349 | 0.5 | mc
X_Shinku | Ryu | 338,340,342,344.0 | 0.5 | mh
X_Gadoken | Ryu | 353.0,354.0,355.1,356.1 | 0.4 | mh
X_Gohadoken | Akuma | 278-285 | 0.5 | mh
X_Zanku | Akuma | 266-269 | 0.5 | mh
X_Messatsu | Akuma | 292-299 | 0.5 | mh
X_Gohadoken_Hit | Akuma | 316.1,317,318,319 | 0.5 | mc
X_Kikoken | Chun-Li | 303,305,307,309,311 | 0.5 | mh
X_Kikoken_Hit | Chun-Li | 312.1,313,314,315,316 | 0.5 | mc
X_Kikosho | Chun-Li | 342,343,344,345,346,347,348,349,350 | 0.6 | mc
X_Sakura_Hado | Sakura | 446.0,447.0,448.0,449.0 | 0.6 | mh
X_Sakura_Hit | Sakura | 460,461,462,463,464 | 0.5 | mc
X_Soul_Spark | Rose | 378.0,379.0,383.0,387.0 | 0.45 | mh
X_Soul_Reflect | Rose | 389,390,391,392.0 | 0.4 | mc
X_Soul_Spiral | Rose | 394.0,395.0,397.0,398.0 | 0.5 | mh
X_Tiger | Sagat | 139,141,143 | 0.6 | h
X_Tiger_Hit | Sagat | 151,152,153,154 | 0.5 | c
X_Yoga_Fire | Dhalsim | 290,291,292,293 | 0.8 | mh
X_Yoga_Flame | Dhalsim | 317,318,319,320,321,322,323,324 | 0.5 | mb
X_Psycho_Pink | M. Bison | 339,340,341,342.0 | 0.6 | c
X_Psycho_Purple | M. Bison | 346,347,348,349.0 | 0.6 | c
X_Psycho_Green | M. Bison | 353,354,355,356.0 | 0.6 | c
X_Sonic_Boom | Charlie | 255,256,257,259 | 0.5 | mc
X_Somersault | Charlie | 243,244,245 | 0.4 | mc
X_Grenade | Rolento | 472-480 | 0.6 | c
X_Knife | Rolento | 386 | 0.6 | r15mh
X_Shuriken | mm4 | 1.0-2 | 1 | c
X_Gen_Hit | Gen | 291,292,293,294.0 | 0.6 | c
X_Jaguar | Adon | 286,289,291,294 | 0.4 | mc
X_Blue_Fist | Zangief | 371.1,372.0,373.0,374 | 0.4 | mc
X_Hand_Slap | E. Honda | 8-15 | 0.6 | mc
X_Ring | Sonic | 176.0-3 | 1 | c
X_Cheese | Cream | 328-331 | 1 | c
X_Cheese_Glow | Cream | 336-343 | 0.8 | c
X_Boulder | Knuckles | 177.0,180.0,181.0,183.0 | 1 | c
X_Boom | Knuckles | 221.0-8 | 1 | c
X_Heart_Bomb | Rouge | 144.0-7 | 1 | c
X_Bat_Kick | Rouge | 158.0,158.2,158.4,158.6 | 0.8 | c
X_Tail_Shot | Tails | 238.0-7 | 0.9 | c
X_Whirl | Amy | 158-168 | 0.8 | b
X_Chaos_Spear | Shadow | 189.0-3 | 1 | r38h
X_Chaos_Hit | Shadow | 189.5-11 | 0.8 | c
X_Chaos_Blast | Shadow | 245.9,245.11,245.13-17,245.19,245.21,245.22 | 1.2 | c
X_Mega_Shot | mm0 | 3.0-3 | 1 | h
X_Mega_Big | mm0 | 7.0-3 | 1 | h
X_Proto_Shot | mm0 | 14.0-2,15.0 | 1 | h
X_Proto_Big | mm0 | 20.0,20.2 | 1 | h
X_Bass_Shot | mm0 | 25.0,25.1,26.0,26.1 | 1 | h
X_Bass_Big | mm0 | 27.1.0,27.2-6 | 1 | h
X_Duo_Fist | mm0 | 29.2,29.4,29.6,29.8 | 1 | h
X_Duo_Giant | mm0 | 31.0,31.2,31.4,31.6 | 1 | h
X_Fire_Storm | mm1 | 9,10,11,12 | 1 | r28h
X_Fire_Pillar | mm1 | 18-26 | 0.8 | b
X_Leaf | mm1 | 79-86 | 0.8 | c
X_Volt | mm3 | 46.0.1.1,47.0.1.0 | 0.6 | h
X_Plasma_Blue | mvc | 0,2,4 | 0.32 | h
X_Plasma_Red | mvc | 6,8 | 0.32 | h
X_Zero_Shot | zsp | 6-9 | 1 | h
X_Zero_Big | zsp | 14-17 | 1 | h
X_Saber | zsa | 48,49,50.0 | 0.8 | c
"""


def ids(s):
    out = []
    for p in s.split(','):
        m = re.fullmatch(r'(\d+)-(\d+)', p)
        k = re.fullmatch(r'(\d+)\.(\d+)-(\d+)', p)
        if m:
            out += [(i, None) for i in range(int(m[1]), int(m[2]) + 1)]
        elif k:
            out += [(int(k[1]), [i]) for i in range(int(k[2]), int(k[3]) + 1)]
        else:
            q = [int(v) for v in p.split('.')]
            out.append((q[0], q[1:] or None))
    return out


def pieces(im):
    """What stands apart in a frame, left to right (a column with nothing in it parts two)."""
    a = np.array(im)[:, :, 3] > 0
    on = np.concatenate(([0], a.any(axis=0).astype(np.int8), [0]))
    d = np.diff(on)
    out = []
    for x0, x1 in zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1)):
        q = a[:, x0:x1]
        if q.sum() >= 6 and not (x1 - x0 <= 2 and q.any(axis=1).sum() > 20):  # (not a ruled line between frames)
            ys = np.flatnonzero(q.any(axis=1))
            out.append(im.crop((int(x0), int(ys[0]), int(x1), int(ys[-1]) + 1)))
    return out


def sheet(n):
    p, least, apart = SHEETS[n]
    return n, cut(os.path.join(ROOT, 'assets/roster', p), min_px=least, apart=apart)


def frame(S, i, k):
    a, fr = S
    im = crop(a, fr[i])
    for n, q in enumerate(k or []):  # (left to right, then top to bottom within that, and so on)
        im = pieces(im)[q] if n % 2 == 0 else pieces(im.transpose(Image.TRANSPOSE))[q].transpose(Image.TRANSPOSE)
    return im.crop(im.getbbox())


def strip(S, frames, s, opt):
    flip, how, turn = 'm' in opt, opt[-1], re.search(r'r(\d+)', opt)
    ims = [frame(S, i, k) for i, k in ids(frames)]
    if turn:
        ims = [im.rotate(int(turn[1]), Image.NEAREST, True) for im in ims]
    ims = [scale(im, s) for im in ims]
    ims = [im.crop(im.getbbox()) for im in ims if im.getbbox()]
    if flip:
        ims = [im.transpose(Image.FLIP_LEFT_RIGHT) for im in ims]
    w, h = [(max(q) + 1) // 2 * 2 for q in zip(*[im.size for im in ims])]
    o = Image.new('RGBA', (w * len(ims), h))
    for i, im in enumerate(ims):
        o.paste(im, (i * w + (w - im.width if how == 'h' else (w - im.width) // 2), h - im.height if how == 'b' else (h - im.height) // 2))
    return o, w, h, len(ims)


def main():
    L = [r.split(' | ') for r in STRIPS.strip().split('\n')]
    with Pool(4) as P:
        D = dict(P.map(sheet, sorted({r[1] for r in L})))
    A = [(r[0],) + strip(D[r[1]], r[2], float(r[3]), r[4]) for r in L]
    W, x, y, high, at = 512, 0, 0, 0, {}
    for n, im, w, h, c in sorted(A, key=lambda q: -q[3]):
        if x + im.width > W:
            x, y, high = 0, y + high, 0
        at[n] = (x, y, w, h, c, im)
        x, high = x + im.width, max(high, h)
    o = Image.new('RGBA', (W, y + high))
    for q in at.values():
        o.paste(q[5], q[:2])
    save(o, os.path.join(ROOT, 'assets/crossfx.png'))
    p = os.path.join(ROOT, 'js/battle/crossart.js')
    s = open(p, encoding='utf-8').read()
    line = "const MX_AT = '" + '|'.join('%s:%d,%d,%d,%d,%d' % ((r[0],) + at[r[0]][:5]) for r in L) + "';"
    s, n = re.subn(r"const MX_AT = '[^']*';", lambda m: line, s)
    assert n == 1, 'no MX_AT line in js/battle/crossart.js'
    open(p, 'w', encoding='utf-8').write(s)
    print(len(A), 'strips,', o.size, os.path.getsize(os.path.join(ROOT, 'assets/crossfx.png')), 'bytes')


def look(n, which, out, z=2):
    S, pos, x, y, high, W = sheet(n)[1], [], 0, 0, 0, 1500
    for i, _ in ids(which):
        for k, im in enumerate(pieces(crop(S[0], S[1][i]))):
            im = im.resize((im.width * z, im.height * z), 0)
            if x + max(im.width, 34) > W:
                x, y, high = 0, y + high + 14, 0
            pos.append(('%d.%d' % (i, k), x, y, im))
            x, high = x + max(im.width, 34) + 4, max(high, im.height)
    o = Image.new('RGB', (W, y + high + 14), '#2c4a5c')
    d = ImageDraw.Draw(o)
    for t, x, y, im in pos:
        d.text((x, y), t, fill='#ffe060')
        o.paste(im, (x, y + 11), im)
    o.save(out)


if __name__ == '__main__':
    look(*sys.argv[2:5]) if sys.argv[1:2] == ['look'] else main()
