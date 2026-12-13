#!/usr/bin/env python3
"""Build the Royale's level-up learnsets and TM tables from PokeAPI's FireRed/LeafGreen data.

Level-1 moves are kept: a Pokemon starts a match with its latest four moves for its level.

The game only knows the moves in its own move table (DATA.moves in index.html), so each
FireRed/LeafGreen move is matched to it by name and the rest are dropped (mostly status moves
the Royale has no use for: Growl, Leer, Tail Whip...).

Usage:
  python3 tools/build_br_moves.py [--csv DIR]

DIR holds PokeAPI's pokemon_moves.csv, moves.csv and machines.csv (data/v2/csv in
github.com/PokeAPI/pokeapi). Without --csv they are downloaded to a temporary folder.
The tables are written into index.html between the BR_MOVES markers.
"""
import argparse, csv, json, os, re, sys, tempfile, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HTML = os.path.join(ROOT, 'index.html')
SRC = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/'
FILES = ['pokemon_moves.csv', 'moves.csv', 'machines.csv']
FRLG = '7'          # PokeAPI version group: FireRed / LeafGreen
LEVEL_UP, MACHINE = '1', '4'
LAST_DEX = 151      # the Royale's island is Kanto
BEGIN, END = '/* BR_MOVES:BEGIN */', '/* BR_MOVES:END */'


def norm(name):
    return re.sub(r'[^a-z0-9]', '', name.lower())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--csv', help='folder with the PokeAPI CSV files')
    a = ap.parse_args()
    d = a.csv
    if not d:
        d = tempfile.mkdtemp(prefix='pokeapi-')
        for f in FILES:
            print('downloading', f, file=sys.stderr)
            urllib.request.urlretrieve(SRC + f, os.path.join(d, f))

    html = open(HTML, encoding='utf-8').read()
    m = re.search(r'const DATA = (\{.*?\});\n', html, re.S)
    game = json.loads(m.group(1))
    index = {norm(mv[0]): i for i, mv in enumerate(game['moves'])}

    names = {}
    for r in csv.DictReader(open(os.path.join(d, 'moves.csv'), encoding='utf-8')):
        names[int(r['id'])] = r['identifier']

    def ours(move_id):
        return index.get(norm(names[move_id]))

    learn, tm_ok = {}, {}
    for r in csv.DictReader(open(os.path.join(d, 'pokemon_moves.csv'), encoding='utf-8')):
        if r['version_group_id'] != FRLG:
            continue
        dex = int(r['pokemon_id'])
        if dex > LAST_DEX:
            continue
        i = ours(int(r['move_id']))
        if i is None:
            continue
        if r['pokemon_move_method_id'] == LEVEL_UP:
            lv = int(r['level'])
            if lv >= 1:  # level-1 moves are what a Pokemon is born knowing (brMon); none is offered later
                learn.setdefault(dex, set()).add((lv, i))
        elif r['pokemon_move_method_id'] == MACHINE:
            tm_ok.setdefault(i, set()).add(dex)

    tms = []
    for r in csv.DictReader(open(os.path.join(d, 'machines.csv'), encoding='utf-8')):
        if r['version_group_id'] != FRLG:
            continue
        i = ours(int(r['move_id']))
        if i is None:
            continue
        num = int(r['machine_number'])
        label = ('HM%02d' % (num - 100)) if num > 100 else ('TM%02d' % num)
        tms.append((num, label, i))
    tms.sort()

    # learnsets: {dex: [level, move, level, move, ...]} in level order
    L = {dex: [x for p in sorted(s) for x in p] for dex, s in sorted(learn.items())}
    # TMs: [label, move, species bitmask in hex (bit dex-1)]
    T = []
    for num, label, i in tms:
        mask = 0
        for dex in tm_ok.get(i, ()):
            mask |= 1 << (dex - 1)
        T.append([label, i, format(mask, 'x')])

    block = (BEGIN + '\n'
             '// FireRed/LeafGreen level-up moves and TMs (PokeAPI data, matched to this game\'s moves by name; built by tools/build_br_moves.py)\n'
             'const BR_LEARN = ' + json.dumps(L, separators=(',', ':')) + ';\n'
             'const BR_TMS = ' + json.dumps(T, separators=(',', ':')) + ';\n'
             + END)
    if BEGIN in html:
        html = re.sub(re.escape(BEGIN) + r'.*?' + re.escape(END), lambda _: block, html, flags=re.S)
    else:
        sys.exit('markers not found in index.html: add ' + BEGIN + ' / ' + END + ' where the tables go')
    open(HTML, 'w', encoding='utf-8').write(html)
    pairs = sum(len(v) // 2 for v in L.values())
    print('learnsets: %d species, %d moves; TMs: %d' % (len(L), pairs, len(T)), file=sys.stderr)


if __name__ == '__main__':
    main()
