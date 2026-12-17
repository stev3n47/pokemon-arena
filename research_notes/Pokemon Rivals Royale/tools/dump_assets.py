# dump_assets.py — pull all public binary assets for analysis
import json, os, sys, concurrent.futures, urllib.request, time

sys.stdout.reconfigure(encoding='utf-8', errors='replace')
BASE = 'https://pokemonrivalsroyale.com/assets/'
OUT = 'art/'
os.makedirs(OUT, exist_ok=True)

def get(path):
    dst = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.exists(dst) and os.path.getsize(dst) > 0:
        return (path, 'skip')
    req = urllib.request.Request(BASE + path, headers={'User-Agent': 'Mozilla/5.0'})
    for tries in (0, 1, 2):
        try:
            with urllib.request.urlopen(req, timeout=30) as r, open(dst, 'wb') as f:
                f.write(r.read())
            return (path, os.path.getsize(dst))
        except Exception as e:
            if tries == 2:
                return (path, f'ERR {e}')
            time.sleep(1.5 * (tries + 1))

paths = set()
# move/status VFX sheets from anims.json
anims = json.load(open('anims.json', encoding='utf-8'))
for grp in ('moves', 'status'):
    for v in anims[grp].values():
        paths.add(f'anims/{v["sheet"]}.png')
if anims.get('stats', {}).get('sheet'):
    paths.add(f'anims/{anims["stats"]["sheet"]}.png')
# species sprites + icons
for d in range(1, 152):
    paths.add(f'fronts/{d}.png')
    paths.add(f'icons/{d}.png')
    paths.add(f'icons/shiny/{d}.png')
    paths.add(f'dex/{d}.png')
# items + ball skins
items = json.load(open('item_names.json', encoding='utf-8'))
for k in items:
    paths.add(f'items/{k}.png')
    paths.add(f'items/{k}-ball.png')
# fixed art
for p in ['atlas/ui.png', 'atlas/trainer.png', 'outside.png', 'outside-0.png', 'outside-1.png',
          'terrain.png', 'water.png', 'ship.png', 'houses.png', 'props.png',
          'sparkle.png', 'rainbow-sparkle.png', 'cube-sparkle.png', 'bone-sparkle.png',
          'ball.png', 'flame-column.png', 'dex/island.png',
          'PokemonDS.fnt', 'fonts/PokemonDS.fnt', 'fnt/PokemonDS.fnt', 'PokemonDS_0.png']:
    paths.add(p)
# audio
sfx = ['throw','ballOpen','sparkle','recall','absorb','shake','click','hit','hitSuper','hitWeak','crit','whoosh','faint','exclaim','roll','doorEnter','doorExit','pickup','cursor','select','dexBeeps','dexOpen','dexScreen','levelUp','evolved','caught','badge','burned','poisoned','paralyzed','asleep','frozen','confused','tackle','ember','waterGun','thundershock','vineWhip','iceShard','karateChop','poisonSting','mudSlap','wingAttack','confusion','stringShot','rockThrow','lick','dragonRage','bite','windupSwing','windupDash','windupShot','statUp','statDown']
music = ['title','route','battle','trainer','storm','raid','final','victory','fame','gym','leader','elite']
for k in sfx:   paths.add(f'audio/sfx/{k}.mp3')
for k in music: paths.add(f'audio/music/{k}.mp3')
for d in range(1, 152): paths.add(f'audio/cries/{d}.mp3')
# arenas
for a in ['agatha-D0ZZBWCg','blaine-C86X6lx0','bruno-CdZ0D5oS','cerulean-wpZ_LZ2A','champion-CkMAEy3v','erika-rhZcUvdj','giovanni-KZIqxZlt','koga-CJ1SmprZ','lance-fF-vDLnD','lorelei-7Ig-NIhy','misty-4w6gAGx1','sabrina-zPauX9OY','surge-IaO6M15J']:
    paths.add(f'arena-{a}.json')
paths.add('test-enCU5vlf.json')

paths = sorted(paths)
print(f'{len(paths)} assets to try')
ok = fail = skip = 0
errs = []
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
    for path, res in ex.map(get, paths):
        if res == 'skip': skip += 1
        elif isinstance(res, str): fail += 1; errs.append((path, res))
        else: ok += 1
print(f'done: {ok} fetched, {skip} skipped, {fail} failed')
for p, e in errs[:40]: print('  FAIL', p, e)
