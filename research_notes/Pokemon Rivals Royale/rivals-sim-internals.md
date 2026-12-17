# Rivals Royale — sim internals (formulas & constants)

Third doc in the series (`rivals-architecture.md`, `rivals-graphics-gameplay.md`). All extracted from `links-DUD4OQb8.js` — the deterministic sim module. REA `trace_javascript_semantics` was attempted on the retained evidence (`ev_a7691496…` → `ev_ce89d427…`) but the heavily-minified single-line module defeats its semantic graph (all relations resolve `ambiguous-target`); these results come from direct extraction.

---

## 1. Catch formula — `Lf` + `Rf`

```js
Lf(rate, hpFrac, mult) = min(1, (3 − 2·hpFrac) · rate · mult / 3 / 255)
Rf(world, wild, ballMult, thrower):
  if wild is a boss && behavior ≠ downed → 0            // raid bosses uncatchable until downed
  status    = sleep|freeze ? 2.5 : otherStatus ? 1.5 : 1      // real Pokémon convention
  facingAway = dot(wild.facing, throwerDir) < 0
  unaware   = behavior ∈ {rest,wander,sleep,downed}
              ? 2 + facingAway + sneakGrassBonus : 1
  sneakGrassBonus (If) = thrower.layer===0 && thrower.sneaking && grass(map,pos)
  d = Lf(captureRate, elusive ? 0 : hp/maxHp, status·unaware·ballMult)
  if boss → max(d, throwerDamageShare · ballMult)      // damage dealt = your catch floor
```

So: catch% scales with (a) missing HP, (b) captureRate/255, (c) status ×2.5/1.5, (d) **×2+ for catching a wild unaware** (+1 more if facing away, +1 if you're sneaking in grass), (e) ball multiplier. `elusive` flag forces hpFrac=0 (max difficulty). Party cap `zf: party.length > 3`; 4th-catch timeout `Bf: party[3].met + 30`.

## 2. Storm schedule — `Qo` + `Po`

The entire match's circles are generated at t=0:

```js
Qo(map, rng):
  circles = [{center: mapCenter(Jo), radius: Eo·mapRadius(qo)}]   // Eo=.71
  for each phase p in Po (skip between):
      circles.push(ns(map, prev, p.radius·mapRadius, rng))       // rejection-sample next center
  for phases with between: splice interpolated circle ts(prev,next,·)
  raid = es(map, circles, rng)                                   // legendary raid plan
  circles.push(rs(map, last), {center: rs, radius: 0})           // final point
```

**Phase table `Po`** (wait s, shrink s, radius fraction of `qo`, storm dps):

| # | wait | shrink | radius | dps |
|---|------|--------|--------|-----|
| 0 | 150 | 60 | .45 | 1 |
| 1 | 60 | 45 | .28 | 2 |
| 2 | 50 | 40 | .16 | 3 |
| 3 | 40 | 35 | .08 | 5 |
| 4 | 35 | 35 | .0375 | 8 |
| 5* | 25 | 20 | 13/512 | 10 |
| 6 | 15 | 25 | 8/512 | 12 |

(*`between:!0` = interpolated transition circle.) Match ≈ 10.7 min of storm; stall enforcer kicks in at 720 s.

- `ns`: rejection-sample next center — random angle + `sqrt(rng)·(rPrev−rNew)` offset, up to 400 tries, must satisfy `Mn` (in-map) && `!Zo` (not a blocked/no-go cell).
- `rs`: deterministic final center via shader-style hash `|sin(x·12.9898 + y·78.233)|·43758.5453 mod 1` → angle.
- `as`: flight lane — random bearing, perpendicular offset `(rng−.5)·jo·mapRadius` where `jo=.34`, corridor `Ao=24`.

## 3. Raid scheduler — `es`

`map.roosts` filtered by `Xo(name)` (legendary species set) → pick a raid time in `[Lo=105 … Ro]` seconds such that the roost is **inside the live circle at `t+Ho`** (announce early) → random eligible roost → `{species, at, level:30}`. Calm/practice matches get `raid:null`.

## 4. Wild spawning — `Yg` + budget

- Global per-match wild budget `match.wilds ?? mg=180` (spawn reserve `Ei={left:160, at:0, rate:0}` w/ `Di` linear refill).
- `Yg`: up to 12 attempts — pick a cell in the 32×32 spawn-grid block `t*32+rng(32)`, skip OOB; accept if `Pg(cell)` passable && `r[region]` region-allowed && `rng≥bg=.5` gate; then `zc` create.
- Spawn-weighted by region/biome through the `regions[]` table + per-route encounter tables (37 keyed tables; `walk/surf/rods/static/npc-trade` methods).

## 5. Mounts — `fi` + sets + speeds

```js
fi(species): li.has ? 'fly' : ui.has ? 'land'
           : di.has || dratini|dragonair || types.includes('water') ? 'surf' : null
pi(species) = fi==='surf' && !di.has(species)          // "water-type-only" surfers
```

- Three explicit mount sets `li/ui/di` (fly/land/surf rosters) **plus every Water-type can surf** (dratini/dragonair hardcoded as non-water surfers).
- Mount speeds `mi={fly:8.4, land:8.4, surf:6}` vs trainer walk ~`Au=6.5`; separate AI pursuit speeds `hi={fly:8.4, land:4.2, surf:0}`.
- Physics constants adjacent: `gi=1, _i=9.6, vi=.5, yi=.8, bi=.7, xi=.3, Si=.7, Ci=1.5, wi=4, Ti=.5` (accel/drag/brake family — worth diffing live behavior if exact tuning matters).

## 6. Species data scale

The `x` table carries full gen-1 dex: `dex, name, types, baseStats{hp,attack,defense,specialAttack,specialDefense,speed}, baseExperience, genus, height, weight, entry, captureRate, evolutions[{into,trigger:level|item,level?,item?}], learnset{levelUp[[lvl,move]…], machines}` — 151 species with **real capture rates** (3 legendaries @3, ditto 35, snorlax 25, starters 45, early-bugs 255) and real learnsets/TM lists. Eevee→3 stones wired as `trigger:'item'`. Dex flavor text in 4+ languages (en/es/fr/… visible).

## 7. Buildings/destruction

`wear[]` per building; threshold `Gf = rectArea·4`; stage `Kf = 4 full → 0 by quarters` (3/2/1 HP pips); `Zf` radius-searches nearest destructible building within `Uf=.6` for melee structure damage; `Yf` wear<max check. `Hf={share:.15, trainerHp:15, stagger:.6}` (loot-share/damage/stagger constants for structures).

## 8. Position helpers for your sim

`w,T,E,D` vector ops; `k` distance; `A` lerp; `bs` spiral nearest-walkable snap (drop landing); `Xf` rect-distance; `Oy` 16-direction radius search 0.5–3; `Dn` grass check; `Nn` water check; `F(walk,t,.3)` sub-tile collision radius .3.

## 9. Mount rosters (resolved)

- **Fly `li` (9):** pidgeotto, pidgeot, fearow, charizard, dragonite, aerodactyl, articuno, zapdos, moltres
- **Land `ui` (13):** arcanine, rapidash, tauros, rhyhorn, rhydon, dodrio, snorlax, onix, machoke, machamp, venusaur, nidoking, nidoqueen
- **Surf `di` (3 named):** lapras, gyarados, blastoise — **plus every Water-type species** and dratini/dragonair
- Note the 22 named ball entries (`premier…level` + friend/cherish + Hisuian/origin/feather/GS) are **`flair.ball` cosmetic skins**, not catch mechanics — gameplay balls are the poke/great/ultra item line.

## Still dark

- `Yg` region weight map `r[region]` values; `bg` per-biome.
- Server tick rate/RNG stream (server-side only).
- Catch ball multipliers for poke/great/ultra (numeric `ballMult` values into `Lf`).
