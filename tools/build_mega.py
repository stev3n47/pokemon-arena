#!/usr/bin/env python3
"""Build the Mega Evolution table (MEGA_T in js/core/mega.js) and the stones' sheet (assets/mega_stones.png).

A Mega form is in the game when SpriteCollab has walking sprites for it and its Pokemon is on the roster. FORMS names each
one: the Pokemon, the form's name in PokeAPI, the stone, the name the game shows, and how it moves when that differs from
its Pokemon. Everything else is looked up:

  - PokeAPI's CSV files: the form's types, its five stats other than HP, its height, and the number its cry goes by
  - SpriteCollab's tracker.json: the folder its sprites (and its portrait, when there is one) are in
  - PokeAPI's item pictures: the stone, one 32 px cell each, in the order of FORMS, and the two colours it is made of

It writes the table into js/core/mega.js between the MEGA markers. Everything downloaded is kept in --cache.

  python3 -I tools/build_mega.py [--cache DIR] [--check] [--js FILE] [--out PNG]
"""
import argparse, colorsys, csv, json, os, re, sys, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BEGIN, END = '/* MEGA:BEGIN */', '/* MEGA:END */'
RAW = 'https://raw.githubusercontent.com/'
CSV = RAW + 'PokeAPI/pokeapi/master/data/v2/csv/%s.csv'
ITEM = RAW + 'PokeAPI/sprites/master/sprites/items/%s.png'
TRACKER = RAW + 'PMDCollab/SpriteCollab/master/tracker.json'
TY = ['normal', 'fighting', 'flying', 'poison', 'ground', 'rock', 'bug', 'ghost', 'steel', 'fire', 'water', 'grass',
      'electric', 'psychic', 'ice', 'dragon', 'dark', 'fairy']
# [Pokemon, form in PokeAPI, stone, the stone's name, the form's name, how it moves if not as its Pokemon does]
FORMS = [
    (6, 'charizard-mega-x', 'charizardite-x', 'Charizardite X', 'Mega Charizard X'),
    (65, 'alakazam-mega', 'alakazite', 'Alakazite', 'Mega Alakazam', 'h'),
    (80, 'slowbro-mega', 'slowbronite', 'Slowbronite', 'Mega Slowbro'),
    (94, 'gengar-mega', 'gengarite', 'Gengarite', 'Mega Gengar'),
    (115, 'kangaskhan-mega', 'kangaskhanite', 'Kangaskhanite', 'Mega Kangaskhan'),
    (142, 'aerodactyl-mega', 'aerodactylite', 'Aerodactylite', 'Mega Aerodactyl'),
    (150, 'mewtwo-mega-y', 'mewtwonite-y', 'Mewtwonite Y', 'Mega Mewtwo Y', 'h'),
    (208, 'steelix-mega', 'steelixite', 'Steelixite', 'Mega Steelix'),
    (227, 'skarmory-mega', 'skarmorite', 'Skarmorite', 'Mega Skarmory'),
    (229, 'houndoom-mega', 'houndoominite', 'Houndoominite', 'Mega Houndoom'),
    (248, 'tyranitar-mega', 'tyranitarite', 'Tyranitarite', 'Mega Tyranitar'),
    (254, 'sceptile-mega', 'sceptilite', 'Sceptilite', 'Mega Sceptile'),
    (282, 'gardevoir-mega', 'gardevoirite', 'Gardevoirite', 'Mega Gardevoir'),
    (302, 'sableye-mega', 'sablenite', 'Sablenite', 'Mega Sableye'),
    (303, 'mawile-mega', 'mawilite', 'Mawilite', 'Mega Mawile'),
    (308, 'medicham-mega', 'medichamite', 'Medichamite', 'Mega Medicham'),
    (310, 'manectric-mega', 'manectite', 'Manectite', 'Mega Manectric'),
    (319, 'sharpedo-mega', 'sharpedonite', 'Sharpedonite', 'Mega Sharpedo'),
    (323, 'camerupt-mega', 'cameruptite', 'Cameruptite', 'Mega Camerupt'),
    (334, 'altaria-mega', 'altarianite', 'Altarianite', 'Mega Altaria'),
    (354, 'banette-mega', 'banettite', 'Banettite', 'Mega Banette'),
    (359, 'absol-mega', 'absolite', 'Absolite', 'Mega Absol'),
    (362, 'glalie-mega', 'glalitite', 'Glalitite', 'Mega Glalie'),
    (380, 'latias-mega', 'latiasite', 'Latiasite', 'Mega Latias'),
    (381, 'latios-mega', 'latiosite', 'Latiosite', 'Mega Latios'),
    (382, 'kyogre-primal', 'blue-orb', 'Blue Orb', 'Primal Kyogre'),
    (383, 'groudon-primal', 'red-orb', 'Red Orb', 'Primal Groudon'),
    (384, 'rayquaza-mega', 'meteorite', 'Meteorite', 'Mega Rayquaza'),
    (428, 'lopunny-mega', 'lopunnite', 'Lopunnite', 'Mega Lopunny'),
    (448, 'lucario-mega', 'lucarionite', 'Lucarionite', 'Mega Lucario'),
    (475, 'gallade-mega', 'galladite', 'Galladite', 'Mega Gallade'),
    (491, 'darkrai-mega', 'darkranite', 'Darkranite', 'Mega Darkrai'),
    (530, 'excadrill-mega', 'excadrite', 'Excadrite', 'Mega Excadrill'),
    (560, 'scrafty-mega', 'scraftinite', 'Scraftinite', 'Mega Scrafty'),
    (604, 'eelektross-mega', 'eelektrossite', 'Eelektrossite', 'Mega Eelektross'),
    (691, 'dragalge-mega', 'dragalgite', 'Dragalgite', 'Mega Dragalge'),
    (701, 'hawlucha-mega', 'hawluchanite', 'Hawluchanite', 'Mega Hawlucha'),
    (719, 'diancie-mega', 'diancite', 'Diancite', 'Mega Diancie'),
    (780, 'drampa-mega', 'drampanite', 'Drampanite', 'Mega Drampa'),
    (807, 'zeraora-mega', 'zeraorite', 'Zeraorite', 'Mega Zeraora'),
    (978, 'tatsugiri-curly-mega', 'tatsugirinite', 'Tatsugirinite', 'Mega Tatsugiri'),
]


def get(cache, name, url):
    path = os.path.join(cache, name)
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        req = urllib.request.Request(url, headers={'Accept-Encoding': 'gzip'})
        with urllib.request.urlopen(req, timeout=120) as r:
            data = r.read()
            if r.headers.get('Content-Encoding') == 'gzip':
                import gzip
                data = gzip.decompress(data)
        with open(path + '.part', 'wb') as f:
            f.write(data)
        os.replace(path + '.part', path)
    return path


def rows(cache, name):
    with open(get(cache, name + '.csv', CSV % name), encoding='utf-8') as f:
        return list(csv.DictReader(f))


def folder(tracker, dex, form):
    """The sprite folder of a Mega form, and whether it has a portrait of its own."""
    want = {'mega-x': ['Mega_X'], 'mega-y': ['Mega_Y'], 'primal': ['Primal']}.get(form.split('-', 1)[1], ['Mega'])
    for k, v in tracker['%04d' % dex]['subgroups'].items():
        if v['name'] in want and 'Walk' in (v.get('sprite_files') or {}):
            return k, 'Normal' in (v.get('portrait_files') or {})
    sys.exit('no walking sprites for ' + form)


def cell(im):
    """A stone centred in a 32 px cell, 26 px across: the games' small pictures doubled, the newest ones (drawn large) made smaller."""
    im = im.crop(im.getbbox())
    m = max(im.size)
    if m > 30:
        im = im.resize((max(1, round(im.width * 26 / m)), max(1, round(im.height * 26 / m))), Image.LANCZOS)
    elif m <= 15:
        im = im.resize((im.width * 2, im.height * 2), Image.NEAREST)
    out = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    out.alpha_composite(im, ((32 - im.width) // 2, (32 - im.height) // 2))
    return out


def colours(im):
    """The two colours a stone is made of: the commonest hue in it, and the commonest one far enough from that."""
    got = {}
    for n, p in im.getcolors(im.width * im.height):
        r, g, b, a = p
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if a < 200 or v < 0.35 or s < 0.18:
            continue  # (its outline, its shine and its white parts are in all of them)
        q = got.setdefault((round(h * 12) % 12), [0, 0, 0, 0])
        w = n * (0.4 + s) * v
        q[0] += w; q[1] += w * r; q[2] += w * g; q[3] += w * b
    L = sorted(((q[0], k, [q[i] / q[0] for i in (1, 2, 3)]) for k, q in got.items()), reverse=True)
    if not L:
        return '#c8d0e8', '#ffffff'
    a = L[0]
    b = next((x for x in L[1:] if min(abs(x[1] - a[1]), 12 - abs(x[1] - a[1])) >= 2 and x[0] > a[0] * 0.08), None)
    out = []
    for c in (a[2], b[2] if b else [min(255, v * 1.25 + 40) for v in a[2]]):
        h, s, v = colorsys.rgb_to_hsv(*(x / 255 for x in c))
        c = colorsys.hsv_to_rgb(h, min(1, s * 1.15), max(0.8, v))  # (light to glow with, so no darker than this)
        out.append('#%02x%02x%02x' % tuple(round(x * 255) for x in c))
    return out[0], out[1]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cache', default=os.path.join(ROOT, '.cache', 'mega'), help='where what is downloaded is kept')
    ap.add_argument('--js', default=os.path.join(ROOT, 'js', 'core', 'mega.js'), help='the file the table goes into')
    ap.add_argument('--out', default=os.path.join(ROOT, 'assets', 'mega_stones.png'))
    ap.add_argument('--check', action='store_true', help='print the table, write nothing')
    a = ap.parse_args()
    pk = {r['identifier']: r for r in rows(a.cache, 'pokemon')}
    st, ty = {}, {}
    for r in rows(a.cache, 'pokemon_stats'):
        st.setdefault(r['pokemon_id'], {})[int(r['stat_id'])] = int(r['base_stat'])
    for r in rows(a.cache, 'pokemon_types'):
        ty.setdefault(r['pokemon_id'], {})[int(r['slot'])] = int(r['type_id']) - 1
    with open(get(a.cache, 'tracker.json', TRACKER), encoding='utf-8') as f:
        tracker = json.load(f)
    sheet = Image.new('RGBA', (32 * len(FORMS), 32), (0, 0, 0, 0))
    out = []
    for i, f in enumerate(FORMS):
        dex, form, item, stone, name = f[:5]
        r = pk[form]
        if int(r['species_id']) != dex:
            sys.exit('%s is not a form of %d' % (form, dex))
        s, t = st[r['id']], [v for _, v in sorted(ty[r['id']].items())]
        d, face = folder(tracker, dex, form)
        c = cell(Image.open(get(a.cache, 'stones/%s.png' % item, ITEM % item)).convert('RGBA'))
        sheet.alpha_composite(c, (32 * i, 0))
        c1, c2 = colours(c)
        out.append("[%d,'%s','%s','%s',%s,%s,%d,%s,'%s','%s','%s'%s]" % (
            dex, name, stone, d.lstrip('0'), json.dumps(t, separators=(',', ':')),
            json.dumps([s[k] for k in (2, 3, 4, 5, 6)], separators=(',', ':')), int(r['height']), r['id'],
            c1, c2, '' if face else 'n', (",'%s'" % f[5]) if len(f) > 5 else ''))
    block = (BEGIN + '\n'
             '// The Mega forms (built by tools/build_mega.py from PokeAPI and SpriteCollab): [Pokemon, name, stone, sprite folder, types,\n'
             "// Attack to Speed, height, cry, the stone's two colours, 'n': no portrait of its own, how it moves if not as its Pokemon does].\n"
             'const MEGA_T = [\n  ' + ',\n  '.join(out) + '];\n' + END)
    print(block)
    if a.check:
        return
    src = open(a.js, encoding='utf-8').read()
    if BEGIN not in src:
        sys.exit('markers not found in %s: add %s / %s where the table goes' % (a.js, BEGIN, END))
    src = re.sub(re.escape(BEGIN) + r'.*?' + re.escape(END), lambda _: block, src, flags=re.S)
    with open(a.js, 'w', encoding='utf-8') as f:
        f.write(src)
    sheet.save(a.out, optimize=True)
    print('wrote %s and %s: %d forms' % (a.out, a.js, len(FORMS)))


if __name__ == '__main__':
    main()
