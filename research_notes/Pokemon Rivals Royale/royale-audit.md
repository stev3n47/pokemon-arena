# Royale audit — pokemon-arena `index.html` vs Rivals Royale extracted reference

Six-system diff of your Royale against the values recovered from pokemonrivalsroyale.com's sim
(`links-*.js` → `rivals-sim-internals.md`). Verdicts: **MATCH** = same value/behavior, **DELIBERATE** =
different by design (your call whether to converge), **GAP** = rivals mechanic absent, **BUG** = looks wrong vs your own intent.

## 1. Catch & wilds — mostly DELIBERATE divergence

- Core roll is **authentic Gen 3–4** (`a` value → 4-shake `p=(b/65536)^4`, `BR_CATCHX=1.5`, level-gap
  clamp 0.45–1.15) vs rivals' linear `min(1,(3−2·hp)·rate·mods/3/255)`. Yours is harsher at low `a`.
  `brCatchA` L4208, shake L4267.
- **MATCH:** status ×2.5 slp/frz (incl. `nap`), ×1.5 other; ball ×1/1.5/2/255; rate table by BST.
- **GAP — unaware ambush triad:** rivals ×2 unaware +1 facing-away +1 sneak-in-grass. You have `nap`,
  sneak, and grass already — the cheap port is adding facing+grass terms to `brCatchA`.
- **GAP — raid catch floor:** rivals = uncatchable until `downed`, then your damage share is the floor.
  Yours = `rate:3` any-HP + Master Ball consolation drop.
- **DELIBERATE:** `elusive`→ replaced by 45-tick hold-on-at-1HP (nicer); party>3 → pen (`BR_PEN=3`) vs
  timeout; wild budget 180+linear refill → 64 seed + ~14–70 upkeep; raid Lv30/roost/30s-announce →
  phase≥2 spawn, no warning.
- Bugs: `brBestBall` unconditional `w.raid`→master (L4214); caught raid heals to full (L4294); `l0` can
  dip below `BR_LV0` (L4349).

## 2. Storm & pacing — DELIBERATE, close net pacing

- **DELIBERATE:** live-sampled circles (60 tries, `islFree && islReach` — stricter than rivals' in-map)
  vs precomputed `{circles}` plan; 6 phases vs 7+between; smoothstep glide covers the mid-circle;
  first center random-land≤420px (rivals: exact center, r=.71·mapR — yours .732).
- Table: `[150/60/.45/1][60/45/.28/2][50/40/.16/3][40/35/.08/5][35/35/.0375/8][35/50/.0156/12]` — first
  five rows are rivals-identical; last merges rivals' 25s+15s into one 50s row. `BR_STORM` L2894.
- **DELIBERATE:** unconditional 720s overtime (90s, 20dps, r→0) + 30s "nobody armed" sudden death
  vs rivals' engagement-aware stall rule (`clash` timestamp, <2 un-engaged survivors).
- **GAP:** storm hits trainer HP only — Pokémon immune (rivals storms damage both).
- **GAP:** no deterministic final-point hash — overtime just collapses on current center.
- Watch: sudden-death "armed" check can misfire when wilds are culled to ~8 at phase≥4 (L4423–4427)
  and a ball-holder can't find a target (L4607).

## 3. Mounts, water, stealth — biggest GAP areas

- **GAP — land mounts:** rivals has a 13-species land tier (arcanine, rapidash, tauros, rhydon, dodrio,
  snorlax, onix, machamp…). You have **none** — `BR_RIDE` is fly{5}+surf{2} only (L3993).
- **GAP — surf fallback:** rivals = lapras/gyarados/blastoise **+ every Water-type** + dratini/dragonair.
  You = Lapras, Gyarados only.
- **GAP — trainer self-swim:** rivals' `swims` flag lets trainers cross deep water (AI tiers gate it).
  Yours: deep = wall, surf-mount-only. Wading exists (`BR_WADE_SP=.72`, SHAL walkable).
- Fly roster 5 vs 9 (missing pidgeotto, charizard→wait no: yours has charizard; missing pidgeotto,
  articuno/zapdos/moltres).
- Speeds: yours are walk-multipliers (fly ≈3.04px/t vs walk 1.9) vs absolute (fly/land 8.4, surf 6,
  walk 6.5). Equivalent ratios — DELIBERATE.
- **MATCH-ish:** any-hit knock-off dismount + rideCd 300; roll i-frames (11t/90cd); sneak detection
  ×0.46 wild / ×0.65 bot.
- **GAP:** no ferry-time budget (120/80/60), no pursuit/spared/rode mount memory — only `rideNo`/`downT`.
- Minor: `BR_RIDE` keyed on dex# — Pidgeotto can't carry you (rivals allowed it).

## 4. AI trainers — DELIBERATE simplification, real power gap

- **GAP:** 3 uniform tiers (`BR_DIFF` aim-err/dodge/think-mult, L3593) — every match is 23 identical
  bots; rivals runs mixed 8 easy / 10 normal / 5 hard / leader with named identities.
- **GAP:** dodge .04/.10/.18 vs .1/.3/.5/.65 — even Hard bots are far below rivals Veteran. Think
  ~.19s–.48s vs .15s–.6s. Aim lead fixed .7 vs tiered 0/.6/1/1.
- **DELIBERATE-but-flaggable:** all behavior flags (typeAware/teaches/boosts/storm/swims/escape/rideIn)
  are always-on for all tiers — rivals gates them per tier (Rookie can't swim/escape/ride).
- **MATCH:** A* on 16px grid w/ octile+funnel, plan-expiry, 3 plans/tick budget — comparable or better.
- Bugs: L4684 nap-preference scales only `dy` not `d2`; dodge roll re-tries per-tick inflates effective
  rate; `matchups` switching is HP-fraction only, not type.

## 5. Combat, moves, status — strong MATCH

- **17 move shapes** vs 12 (flurry, multi, air, leap, burrow, hex, heal, guard, haste, power extra;
  nova≈around). Power-bracketed cooldowns vs windup fractions — DELIBERATE.
- **MATCH — BR status durations exact:** PAR 10s, SLP 4s, FRZ 2s, BRN 10s, PSN 16s + immunities
  (Elec→PAR, Ice→FRZ, Fire→BRN, Psn/Steel→PSN). 1v1 mode runs ~60% of these.
- **GAP:** no toxic (∞); no `channel`/`target` shapes; no `struck` damage-ledger kill credit; no
  whiff/dodged events (silent misses); no weight-power tiers.
- **DELIBERATE:** STAB 1.3 vs 1.5; BR uses full main-series damage + rand .85–1 + `BR_DMGX=.8` +
  back-hit ×1.5; confusion BR-only (33% self-hit, ±.55rad wander — close to rivals' 1/3, ~4s).
- **BUG — DoT ~2.2× intended:** L3860 divides by `P.hpx` which is never set (`brMon` L3627), so
  burn/poison tick `mhp/16` of the already-×2.2-scaled `mhp` instead of base/16. Fix: store `P.hpx=BR_HPX`
  or divide by `BR_HPX`.
- Minor: sleep same-tick-hit doesn't wake (30t arm); ult shapes wind 42.

## 6. Items, loot, economy — DELIBERATE, competitive coverage

- ~90 items vs ~98: **missing** single-status heals (antidote/paralyze/awakening/burn/ice — you have one
  `fullheal`), X Def/SpA/SpD (only xatk/xspd +30%/15s), drink items, separate full-heal tier.
- **GAP:** buildings not destructible → no `share:.15` loot payout; loot lives inside rooms instead
  (tier-graded item balls + mart/center biases ×2.5 — arguably richer).
- **MATCH:** dead trainer spills entire bag (rivals same spirit); vitamins +10%×3/ stat; 35 TMs +
  learn-masks; held items (leftovers/shell bell/claw/band/egg/sitrus/lum/18 type boosters +20%).
- Minor: `brLootRoll` all-draws-same-tier (no mixed tables); balls unusable from manager UI (intended?).

## 7. Map — DELIBERATE architectural fork

- Yours: **procedural 4096² island per match** — mulberry32 seed, quantile-stable 10-terrain cells
  (`TT`), 10 named towns + 4 landmark classes (ruins/dock/camp/hall), 8×8=512 regions.
- Rivals: one **hand-authored 512×512-tile Kanto map** (11 biomes, 40 named places, `island.json` 5.5MB
  Tiled) — circles/places/biome encounters are tuned to fixed geography.
- Implication: rivals' balance leans on fixed routes/roosts (raid lands at `map.roosts`); your procgen
  means every tune must be statistical. Both fine — yours is actually harder to keep balanced.

## Priority fix list

**Bugs (fix regardless of design intent):**
1. DoT `P.hpx` never set → ~2.2× burn/poison damage (L3860 / L3627)
2. `brBestBall` master-ball override fires on any raid (L4214)
3. Nap-preference scales only `dy` (L4684)
4. Caught raid restores to full HP discarding `f` scaling (L4294)
5. `l0` can underflow `BR_LV0` (L4349)
6. Sudden-death `armed` check vs phase-4 wild cull (L4607 vs L4423)

**Cheap high-value ports from rivals:**
1. Land-mount tier (`BR_RIDE` +13 species) — biggest traversal gap, ~10 lines ✅ done
2. Surf fallback for all Water-types + dratini line ✅ done (`brRideKind`)
3. Unaware/backstab/sneak-grass catch bonus into `brCatchA` (you have the state already)
4. Raid `downed`-gate + damage-share catch floor (replaces "rate 3 lottery") — raid now fixed Lv-30
5. `leader` AI tier + per-tier flag gating + mixed roster composition
6. Whiff/dodged hit events for the combat feel layer
7. Toxic status (one enum + ∞ duration)

## Shipped in commit (8192-map + progression port)

- **Map 4096→8192**: `ISL_W`, `BR_MAP_W/H`, storm `r`/`sr` 3000→6000, first-center jitter 420→840, flight ±1900→±3800 & jitter ±450→±900 & corridor 600→1100, drop-fallback r 380→760, `want` scaled by `Z.r/(ISL_W*0.732)`, initial wilds 64→120, tall-grass loot 36→72, towns 7→10 (all names used), landmarks 8→14, PC-search 1100→1400, A* cap 7000→12000. `ISL_N`/`NAV_N` derive automatically.
- **`brWildBand(B)`** — rivals' `Ag(t)` curve: `center=4+44·min(1,t/480)`, `±max(2,20%)`, replaces `BR_WLV` phase steps (spawn level, upkeep cull, raid→fixed Lv30).
- **Packs**: `BR_PACK` per-species [min,max]; weight ÷ mean pack size (rivals' `Jg`); up to pack-1 groupmates spawn near home (non-aggressive only — tauros herds suppressed by the `!w0.agg` gate, deliberate).
- **`zc` port**: no wild spawn within 240px of any live, non-room trainer.
- **Radial gradient**: `brWildPick(hab, tier)` — BST-weighted pick by distance-to-center tier (0 rim <0.8, 1 mid <0.45, 2 core) — the procgen stand-in for rivals' fixed biome ladder.
- **Storm hits deployed Pokémon** (same dps, exempt while riding; wilds still immune).
- **Mounts**: `brRideKind(p)` = `BR_RIDE` (fly 9, surf 3+all-water+dratini, land 13); speeds fly 1.7 / surf 1.45 / land 1.55 vs walk ~1.9·brSpd (≈ rivals' 1.29× fly ratio).
- **Bug fixes**: `P.hpx=BR_HPX` in `brMon` (DoT was ~2.2× intended); `brBestBall` master only when no ball clears .33 on a raid; nap-distance `d2` whole-term; `l0` floored at `BR_LV0`; caught-raid full-heal removed.

## Shipped — rivals-mechanics port, six parts

- **P1 feel**: sudden-death `armed` no longer requires live wilds; ambush catch terms in `brCatchA` (unaware ×2, facing-away +1, sneak-in-grass +1); grass-sneak shrinks aggro sight ~3× in tall grass; expired aimed shots float "MISS"; wilds cry at low odds when you walk near.
- **P2 raid depth**: `w.dmg` per-trainer damage ledger → raid catchable only while `w.downed`, catch floor = your damage share × ball mult (rivals' `Rf`); feed announce ~15s before the raid lands; assists credited on eliminations.
- **P3 water**: `islFreeA`/`islMoveA` aquatic passability; `BR_HAB.water` table; `w.aqua` wilds spawn and wander in sea cells; trainers swim deep water at 0.55× (no sneak) gated `t.swims !== false`.
- **P4 flavor**: status k=6 TOX — escalating n/16 DoT per 2s, capped n=8, never self-cures (`Toxic` translates at the BR hit site so arena keeps psn); ~5.5% of outdoor item balls are Voltorb/Electrode in disguise; Metapod/Kakuna cocoon-rest (proximity never wakes); 1/300 shinies (gold ★ tag + sparkle).
- **P5 AI tiers**: `BR_TIER` per-bot Rookie/Ace/Veteran/Leader [aim-err, dodge, think]; `BR_TIER_MIX` makes Difficulty shape the roster; `brTdf` replaces `brDf` in bot paths; Rookies can't swim or ride (`o.swims`/`o.canRide` gates).
- **P6 world**: destructible buildings — `brBldAt`/`brBldHit`/`brBldFall`, wear = footprint cells ×4 capped 480, 4 crack stages, collapse clears sol + drops loot + `R.dead`-seals the interior + ejects occupants; storm weather lens — `saturation`-composite desaturation outside circle, rain streaks + lightning at the wall, depth-scaled vignette.
