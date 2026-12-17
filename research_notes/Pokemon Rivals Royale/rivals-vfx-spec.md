# Rivals Royale — VFX/sprite build spec (everything needed to clone)

Fifth doc. With this + `site/anims.json` + `site/manifest.json` + `site/island.json` + dumped tables, you have the complete asset-driven engine spec.

---

## 1. `anims.json` — the move-VFX format (real file, 396KB, downloaded)

```json
{ "moves":  { "<move>":  { "sheet": "<sheet-name>", "frames": Frame[] }, …149 moves },
  "status": { "burn|poison|toxic|paralysis|sleep|freeze|confusion": {…same} },
  "stats":  { "sheet": "<sheet>", "rows": { "<stat>": <rowIndex> } } }
Frame = Op[]                                        // one displayed frame = several ops
Op    = [type, x, y, sheetFrame, scaleX%, scaleY%, rotDeg, ?, ?, layer, mirror]
```

**Op fields (11)**, confirmed against the `bh` interpreter + `xh` player:
| idx | field | meaning |
|-----|-------|---------|
| 0 | type | `1`=impact-at-target · `3`=projectile-on-flight-axis · other=caster-anchored |
| 1 | x | px offset (type 3: used in `fh` projection; else lateral ×flip) |
| 2 | y | px offset (type 3: perpendicular via `dh`; else vertical) |
| 3 | sheetFrame | cell index on the sheet (96×96 grid) |
| 4 | scaleX% | `scaleX = v/100 · (mirror?−1:1) · flip` |
| 5 | scaleY% | `scaleY = v/100` |
| 6 | rot° | `rotation = flip·(−rot°·π/180) + aimRotation` |
| 7–8 | ? | observed `255`,`0` — likely tint/alpha, unused by `bh` |
| 9 | layer | `1|3`→front (over entities) else back (under) |
| 10 | mirror | 1 = flip X |

**Example** (`pound` frame): `[1, 128, -107.5, 1, 100, 100, 90, 255, 0, 1, 1]` = impact sprite, sheet-frame 1, at target +128/−107.5px, 100% scale, −90° rotated, front layer, mirrored.

## 2. The interpreter — `bh(op, user, target, facing)` (verbatim logic)

```js
u    = target.pos − user.pos;            d = facing ?? normalize(u)
{flip, rotation} = yh(d)                 // flip=−1 when aiming left; rotation=atan2(d.y, d.x·flip)−uh
m    = −rot° · π/180
scaleX = op.sx/100 · (mirror?−1:1) · flip;   scaleY = op.sy/100
type 3: at = user + u·fh(x,y) + perp(d)·(x·dh.x + y·dh.y)   // fh = projection along u
type 1: at = target + ((x−lh.x)·flip, y−lh.y)               // impact at victim
else:   at = user   + (x·flip, y)                           // caster-anchored
```

## 3. The player — `ph` + `mh` + `xh` (~150 lines total)

- **`ph(url)`** lazy texture: `load()` on demand, 3-retry backoff (`retryAt += 2·tries s`), `failed` after 3 — VFX sheets fetch only when first cast.
- **`mh(frames, sheet)`** per move:
  - `rate = max(1, frames.length / 20 / 1)` — **every anim normalizes to ~1s at 20fps** (`oh=20`, `sh=1`)
  - `impact` = index of first frame containing type-1 op, or type-3 op with `fh ≥ .5` — **the damage-sync tick**
  - `flight` = set of projectile ops with `fh` ∈ (.2, .8) — in-transit markers
  - `texture(i)` → `new Texture(source, frame(i%n·96, ⌊i/n⌋·96, 96, 96))`, `n = sheet.width/96`
- **`xh`** replay manager: `play(anim, now, {key, delay, from, until, only, user, target, facing})`; `render(now)` → frame `= from + ⌊(now−born)·20·rate⌋`, ops through `bh`, sprites `anchor:.5` into `back`/`front` containers; `stop(key)`, `active(key)` for cancellable channels.

## 4. Trainer compositor — `manifest.json` (76KB, downloaded)

```json
{ "trainer": { "anims": { "boy": { "Idle": { "frameWidth":32, "frameHeight":32,
      "durations":[40,20,…], "rows":8,
      "ground":[[[16,29],[16,29]],…] } }, … } },
  "ui":      { "frames": { "icons/1.png": {frame:{x,y,w,h}, rotated, trimmed,
                 spriteSourceSize} } },                  // standard TexturePacker JSON
  "sparkle": { "frameWidth":89, "frameHeight":75, "frames":35 } }
```

- **8 rows = 8 facing directions**; per-frame `durations` (ms); `ground` = per-frame anchor `[x,y]` offsets (feet contact point).
- Part sheets: `body/{bodyId}/{part}-Anim.png` (animated clip), `{part}-Fore.png`, `Idle-Parts.png`, `{part}/{variantId}/Facings.png` (8-dir statics).
- **Draw order `wS`**: `[shoes, bottoms, top, bag, hair, face, hat]` — back-to-front; `hat` can cover `hair` crown via `AS()` (pixel-erase mask under the hat region); each part may have `io(part,id).anchor` offset.
- `look{}` dyes = palette-index recolor per part; `flair` = outfit/glider/finisher/aura/ball-skin overlays.
- `ui` atlas = **TexturePacker-format** frame dict — drop-in for any atlas lib.
- `sparkle` = uniform 89×75 × 35-frame strip.

## 5. Audio map — `LC`

`{normal:tackle, fire:ember, water:waterGun, electric:thundershock, grass:vineWhip, ice:iceShard, fighting:karateChop, poison:poisonSting, ground:mudSlap, flying:wingAttack, psychic:confusion, bug:…, rock:…, ghost:…, dragon:…, dark:…, steel:…, fairy:…}` — one canonical SFX per move type, positional; `mixer.cry(species, 1−dist/…)` = distance-attenuated species cries; `heard` dedup set caps repeat spam at 256 keys.

## 6. The island map — `island.json` (5.5MB Tiled, downloaded)

**512×512 tiles × 16px = 8,192×8,192 px**, 19 layers: `ground, surface, over, props, rooms, buildings, fixtures, chimneys, doorways, loot, roosts, truck, labels, biomes, solid, doors, water, shallows, grass` — collision/spawn/biome data is *baked into Tiled object/tile layers*, then `fn()` rasterizes them into the `walk/swim/aquatic/room` Uint8 grids + `regionGrid/placeGrid` indices (the `areas-*.js` chunk IS this map pre-baked). 5 tilesets: `outside, terrain, props, houses, water`. Per-chunk `properties{biome, encounters}` → encounter-table keys. 14 `arena-*.json` = the 26×18 gym duel arenas.

## 7. Font

`PokemonDS.fnt` — **BMFont-format bitmap font** loaded via Pixi `cacheBitmapFont` extension.

## 8. Minimal clone pseudocode

```python
# VFX: ~120 lines
def play_move(move, user, target, facing):
    spec  = anims.moves[move]                        # {sheet, frames}
    sheet = sheets.lazy(spec.sheet)                  # ph-style, retry 3×
    rate  = max(1, len(spec.frames) / 20)
    for f, ops in enumerate(spec.frames):
        at_time(f / (20*rate)):
            for op in ops: draw(bh(op, user.pos, target.pos, facing),
                                  tex(sheet, op.frame), layer(op))

# Trainer: stack 7 Facings parts in wS order, row = facing idx (8 dirs),
#   frame = idle/walk clip step via durations[], anchor = ground[f],
#   dyes applied as palette remap, hat erases hair crown.
# Everything (VFX sheets, part sheets, atlases) lazily loaded + nearest-scaled.
```

## Downloaded reference assets

**Data (`site/`):** `anims.json` (149 move + 7 status + stats rows) · `manifest.json` · `island.json` (full 512² map) · `arena-*.json` ×14 · `species_stats / moves_meta / localized / encounters / storm_phases / mount_fly / mount_land / locomotion / packs / status_durations / item_names.json`

**Art/audio (`site/art/` — 882 files, 23MB):**
| Path | Count | Notes |
|------|-------|-------|
| `anims/pras-*.png` | 84 | 96×96-cell move-VFX sheets (e.g. pras-strike 480×576 = 30 frames) |
| `fronts/{dex}.png` | 151 | 80×80 species sprites |
| `icons/{dex}.png` + `icons/shiny/` | 302 | 40×30 icons, normal + shiny |
| `items/*.png` | 98+23 | 30×30 items + 23 ball-skin sprites |
| `atlas/ui.png` `atlas/trainer.png` | 2 | 1022×318 UI atlas · 2016×1546 trainer compositor (all parts/ Facings inside — `body/…` strings are atlas frame keys) |
| `outside/terrain/water/ship/houses` | 6 | tilesets, 8×N 16px-tile vertical strips |
| `sparkle*.png ball.png flame-column.png` | 6 | particles (sparkle = 89×75 ×35 strip) |
| `audio/sfx/*.mp3` | 54 | full FC table (UI, battle, doors, windups, per-type hits) |
| `audio/music/*.mp3` | 12 | PC tracks: title/route/battle/trainer/storm/raid/final/victory/fame/gym/leader/elite |
| `audio/cries/{dex}.mp3` | 151 | species cries (distance-attenuated in mixer) |

**Not files:** `PokemonDS` font = procedural BitmapFont (metrics in code, texture likely in ui atlas); `dex/{n}.png` doesn't exist (dex UI reuses `fronts/`); item-ball variants only exist for the 22 flair skins.

**Legal note for your clone:** the JS/JSON **structure and formulas** are fine to learn from — reimplement them. The *art itself* (PokéRogue pras sheets, Essentials sounds, Nintendo-derived sprites) is copyrighted fan-game material; use the same sources under whatever terms those packs carry, don't lift them verbatim from this site.
