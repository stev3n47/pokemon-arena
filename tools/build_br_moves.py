#!/usr/bin/env python3
"""Build the Royale's level-up learnsets and TM tables from PokeAPI's FireRed/LeafGreen data.

Level-1 moves are kept: a Pokemon starts a match with its latest four moves for its level.

The game only knows the moves in its own move table (DATA.moves in js/core/data.js), so each
FireRed/LeafGreen move is matched to it by name and the rest are dropped (mostly status moves
the Royale has no use for: Growl, Leer, Tail Whip...).

FireRed/LeafGreen leaves some lines with nothing new for half a match (Machop learned nothing
until level 20, Kangaskhan one move in all), so LATER adds level-up moves from later games to
fill the longest waits, and to give every line a strong attack of its own type (power 75 or more)
by Lv 35 of the Royale: Nidoqueen had only Poison Sting, Pinsir and Clefairy none. (Meowth's and
Kangaskhan's lines stay at 70: no main game teaches them a stronger one.) Each entry is checked
against PokeAPI: that Pokemon really learns that move at that level in one of those games.

Usage:
  python3 tools/build_br_moves.py [--csv DIR]

DIR holds PokeAPI's pokemon_moves.csv, moves.csv and machines.csv (data/v2/csv in
github.com/PokeAPI/pokeapi). Without --csv they are downloaded to a temporary folder.
The tables are written into js/royale/items.js between the BR_MOVES markers.
"""
import argparse, csv, json, os, re, sys, tempfile, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_JS = os.path.join(ROOT, 'js', 'core', 'data.js')
OUT_JS = os.path.join(ROOT, 'js', 'royale', 'items.js')
SRC = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/'
FILES = ['pokemon_moves.csv', 'moves.csv', 'machines.csv']
FRLG = '7'          # PokeAPI version group: FireRed / LeafGreen
LEVEL_UP, MACHINE = '1', '4'
LAST_DEX = 151      # the Royale's island is Kanto
# Diamond/Pearl to Scarlet/Violet, Let's Go among them: the main games after FireRed/LeafGreen (not Colosseum, XD or Legends)
LATER_GAMES = set('8 9 10 11 14 15 16 17 18 19 20 21 22 23 25 26 27'.split())
# Pokemon: 'level move' in one of those games. The Royale plays every level at 70%, and an evolved form
# learns what the forms before it do. A move it has already comes earlier. The five legendaries are left
# as they are: they are raid bosses, and their four moves are what makes each fight.
LATER = {
    'Ivysaur': '25 Take Down', 'Charmander': '27 Fire Spin, 46 Inferno', 'Charmeleon': '19 Fire Fang, 24 Slash', 'Butterfree': '24 Air Slash',
    'Beedrill': '11 Fury Cutter, 23 Venoshock', 'Pidgey': '49 Air Slash', 'Raticate': '39 Double-Edge', 'Ekans': '28 Mud Bomb, 41 Gunk Shot', 'Pikachu': '9 Double Kick, 28 Iron Tail',
    'Sandshrew': '11 Swift, 14 Magnitude, 25 Fury Cutter, 27 Sand Tomb, 30 Dig, 45 Earthquake', 'Nidoqueen': '43 Earth Power', 'Nidoran♂': '37 Poison Jab',
    'Clefairy': '13 Defense Curl, 22 Wake-Up Slap, 28 Moonblast, 40 Body Slam',
    'Vulpix': '12 Confuse Ray, 16 Incinerate, 23 Flame Burst, 34 Fire Spin, 39 Extrasensory, 44 Inferno', 'Jigglypuff': '16 Round, 24 Body Slam', 'Zubat': '45 Air Slash', 'Oddish': '12 Mega Drain, 43 Moonblast',
    'Paras': '17 Fury Cutter', 'Venonat': '11 Confusion, 17 Psybeam', 'Diglett': '16 Bulldoze', 'Meowth': '14 Fury Swipes',
    'Psyduck': '12 Water Pulse, 18 Zen Headbutt, 24 Aqua Tail', 'Growlithe': '12 Flame Wheel, 20 Agility, 21 Fire Fang', 'Poliwag': '12 Mud Shot, 18 Bubble Beam',
    'Machop': '16 Knock Off, 24 Vital Throw', 'Bellsprout': '13 Sleep Powder, 27 Knock Off, 41 Poison Jab', 'Victreebel': '47 Leaf Blade',
    'Tentacool': '16 Water Pulse, 43 Sludge Wave',
    'Geodude': '12 Bulldoze, 22 Rock Blast', 'Ponyta': '13 Flame Wheel, 28 Take Down, 33 Inferno', 'Slowpoke': '18 Water Pulse, 24 Zen Headbutt',
    'Magnemite': '19 Spark', 'Farfetch’d': '13 Aerial Ace, 19 Slash, 37 Air Slash, 55 Brave Bird', 'Doduo': '19 Double Hit, 27 Uproar', 'Seel': '11 Icy Wind, 21 Rest, 33 Brine',
    'Grimer': '18 Mud Bomb, 26 Toxic, 29 Sludge Bomb, 44 Gunk Shot', 'Gastly': '12 Payback, 19 Confuse Ray', 'Haunter': '44 Dark Pulse', 'Shellder': '22 Clamp, 32 Razor Shell, 37 Whirlpool', 'Onix': '13 Rock Tomb, 25 Slam, 34 Rock Slide, 37 Sand Tomb',
    'Golem': '60 Heavy Slam', 'Drowzee': '13 Headbutt, 18 Poison Gas', 'Krabby': '12 Mud Shot, 20 Bubble Beam', 'Voltorb': '12 Spark, 20 Swift, 26 Light Screen',
    'Electrode': '41 Discharge', 'Exeggcute': '17 Bullet Seed', 'Hitmonchan': '56 Close Combat', 'Lickitung': '37 Chip Away', 'Koffing': '12 Assurance, 15 Clear Smog, 32 Sludge Bomb',
    'Weezing': '39 Double Hit', 'Rhyhorn': '21 Bulldoze', 'Chansey': '16 Sing, 24 Take Down, 34 Light Screen', 'Tangela': '27 Knock Off, 36 Giga Drain, 50 Power Whip',
    'Kangaskhan': '16 Stomp, 20 Focus Energy, 24 Headbutt, 31 Crunch', 'Horsea': '14 Focus Energy, 17 Twister, 21 Bubble Beam', 'Goldeen': '20 Agility',
    'Staryu': '18 Bubble Beam', 'Scyther': '16 Double Team, 20 Double Hit, 25 Fury Cutter, 50 Air Slash', 'Jynx': '12 Confusion, 16 Covet, 20 Sing, 34 Psychic',
    'Electabuzz': '11 Low Kick, 20 Thunder Wave, 34 Discharge', 'Magmar': '12 Feint Attack, 15 Fire Spin, 19 Clear Smog, 25 Confuse Ray, 32 Flame Burst',
    'Pinsir': '11 Harden, 18 Vital Throw, 24 Double Hit, 29 X-Scissor, 52 Superpower', 'Tauros': '15 Assurance, 29 Zen Headbutt', 'Gyarados': '4 Whirlpool, 27 Ice Fang',
    'Lapras': '20 Ice Shard, 30 Water Pulse', 'Eevee': '10 Swift, 17 Bite, 25 Take Down, 50 Double-Edge', 'Vaporeon': '17 Water Pulse, 29 Acid Armor',
    'Jolteon': '17 Double Kick, 20 Thunder Wave, 25 Pin Missile', 'Flareon': '17 Bite, 21 Fire Fang, 37 Lava Plume', 'Porygon': '15 Thunder Shock, 29 Signal Beam', 'Omanyte': '30 Ancient Power, 46 Rock Blast',
    'Kabuto': '30 Ancient Power, 35 Brine, 50 Liquidation, 60 Stone Edge', 'Aerodactyl': '45 Stone Edge', 'Snorlax': '16 Bite, 24 Crunch, 50 Heavy Slam', 'Dratini': '21 Slam',
}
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

    m = re.search(r'const DATA = (\{.*?\});\n', open(DATA_JS, encoding='utf-8').read(), re.S)
    src = open(OUT_JS, encoding='utf-8').read()
    game = json.loads(m.group(1))
    index = {norm(mv[0]): i for i, mv in enumerate(game['moves'])}

    dex_of = {m[1]: m[0] for m in game['mons']}
    later = {}  # (dex, move) -> its levels there
    for name, moves in LATER.items():
        for e in moves.split(', '):
            lv, mv = e.split(' ', 1)
            later[(dex_of[name], index[norm(mv)])] = int(lv)
    seen = set()

    names = {}
    for r in csv.DictReader(open(os.path.join(d, 'moves.csv'), encoding='utf-8')):
        names[int(r['id'])] = r['identifier']

    def ours(move_id):
        return index.get(norm(names[move_id]))

    learn, tm_ok = {}, {}
    for r in csv.DictReader(open(os.path.join(d, 'pokemon_moves.csv'), encoding='utf-8')):
        dex = int(r['pokemon_id'])
        if dex > LAST_DEX:
            continue
        i = ours(int(r['move_id']))
        if i is None:
            continue
        if r['version_group_id'] in LATER_GAMES and r['pokemon_move_method_id'] == LEVEL_UP and later.get((dex, i)) == int(r['level']):
            seen.add((dex, i))
        if r['version_group_id'] != FRLG:
            continue
        if r['pokemon_move_method_id'] == LEVEL_UP:
            lv = int(r['level'])
            if lv >= 1:  # level-1 moves are what a Pokemon is born knowing (brMon); none is offered later
                learn.setdefault(dex, set()).add((lv, i))
        elif r['pokemon_move_method_id'] == MACHINE:
            tm_ok.setdefault(i, set()).add(dex)

    wrong = ['%s %d %s' % (next(n for n, x in dex_of.items() if x == d), lv, game['moves'][i][0]) for (d, i), lv in later.items() if (d, i) not in seen]
    if wrong:
        sys.exit('LATER: no later game teaches these at that level: ' + ', '.join(wrong))
    for (dex, i), lv in later.items():
        learn[dex] = {(l, m) for l, m in learn[dex] if m != i} | {(lv, i)}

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
             '// FireRed/LeafGreen level-up moves and TMs (PokeAPI data, matched to this game\'s moves by name; built by tools/build_br_moves.py),\n'
             '// with level-up moves from later games where a line went long without learning anything (since 1.116.0: LATER in that script)\n'
             'const BR_LEARN = ' + json.dumps(L, separators=(',', ':')) + ';\n'
             'const BR_TMS = ' + json.dumps(T, separators=(',', ':')) + ';\n'
             + END)
    if BEGIN in src:
        src = re.sub(re.escape(BEGIN) + r'.*?' + re.escape(END), lambda _: block, src, flags=re.S)
    else:
        sys.exit('markers not found in js/royale/items.js: add ' + BEGIN + ' / ' + END + ' where the tables go')
    open(OUT_JS, 'w', encoding='utf-8').write(src)
    pairs = sum(len(v) // 2 for v in L.values())
    print('learnsets: %d species, %d moves (%d from later games); TMs: %d' % (len(L), pairs, len(later), len(T)), file=sys.stderr)


if __name__ == '__main__':
    main()
