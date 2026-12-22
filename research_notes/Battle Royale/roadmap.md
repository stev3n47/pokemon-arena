# Battle Royale mode — roadmap

A plan for building the Pokémon Rivals Royale design (`reports/Pokémon_Rivals_Royale__Deep_Systems___Design_Analysis.pdf`, which is not in this repo; only the LoL report is) into this codebase, phased so each session lands something testable.

This page stops at 1.19.0. For the game as it is now see the [README](../../README.md), and for what each later release changed [docs/CHANGELOG.md](../../docs/CHANGELOG.md).

State at v1.19.0 (13 December 2026): the whole loop is playable. The 2D top-down island (slice 1), PRR-style combat with levels, four aimed moves, types and the roll (slice 2), and everything below have shipped and are live on `main`.

- **Slice 3, party and catching:** starter pick (Bulbasaur, Charmander, Squirtle; six since slice 9) and a party of 3 (not 4: one fewer slot keeps the HUD readable on phones). Wild Pokémon spawn by habitat (tall grass, forest, rock, shore), levelled to the storm phase, and about a fifth start asleep. Catching uses the Gen 3/4 catch formula with wobbles and the classic break-free lines. XP uses Gen 5's scaled formula, with half going to the bench. `brWild*`, `brThrow*`, `brCap*`, `brCaught`, `brGain`.
- **Slice 4, loot:** item balls at the island's loot spots in three tiers. Marts favour balls, Centers favour medicine, and 36 more lie in the long grass. The bag holds 19 items with caps. Beaten trainers drop their bag. Keys: R heal, X best item, G ball, V twice to release. Bots use items and throw balls too. `brLootRoll`, `brPickup`, `brUse*`, `brBotItems`.
- **Slice 5, drop, raid and end:** an airship crosses the island, bots pick a landing spot, and you jump with Space and steer the parachute. A legendary raid boss (Articuno, Zapdos or Moltres) lands in the second circle and drops a Master Ball. It was three levels above the top wild level of the storm phase (two above the average wild level since slice 9), with 3.5 times the health (the report's Lv 45 and ×7 HP proved unbeatable for bots around Lv 11). The results card has Spectate, Play again and Menu, and spectate cycles the survivors. `brShip*`, `brSky*`, `brRaidSpawn`, `brDrawRes`, `brSpec*`.
- **Slice 6, evolution:** Kanto lines by level, stone or Link Cable (`BR_EVO`), with the flashing silhouette scene. A Pokémon resting in its ball evolves at once.
- **Rules changed from the report:** wild Pokémon never damage trainers. They fight Pokémon, and they lose interest when you have none out.
- **Slice 7, moves, items and buildings (v1.17.0):** level-up learning from the FireRed/LeafGreen learnsets with a learn card (`BR_LEARN`, `brOffer`, `brLearnCard`, `brBotLearn`); 40 TMs and HMs in the loot with the FireRed/LeafGreen compatibility lists (`BR_TMS`, `brTmOk`); held items (`BR_HELD`, `brHold`, `brHeldTick`); the sneak key (C, or the stick part way: half speed, sleepers stay asleep, seen from about half as far); and walkable interiors for every building (`islRooms`, `brDoors`, `brWarp`, `brBotRoom`). Rooms sit in a strip of their own east of the island with their own collision grid (`M.rsol`, read by `islSol`).
- **Slice 8, island, pathfinding and tempers (v1.18.0):** towns are placed by best-candidate sampling over the whole island, not just its middle (`place` in `islMake`), and up to eight landmarks fill the gaps (`ISL_LM`, `ISL_HALL`): ruins, docks, camps and halls by their surroundings, each with tier-2 loot and most with a building. Bots plan routes with A* on a 16-pixel walk grid (`islNavBuild`, `islPath`, `brNavStep`) with string pulling. This follows Recast/Detour's path-corridor idea; Recast itself was not used, because it voxelizes 3D triangle meshes, its JS port is a 2 MB WebAssembly module, and the island is already a 2D tile grid. Wild Pokémon have a temper by species (`BR_AGG`, `BR_SHY`, `brWildRile`, `brWildFlee`): red ones attack on sight, green ones only fight back, blue ones run and Abra teleports. Bots only enter the building they were heading for, use doors before the player lands, leave when the storm reaches the door, and follow a trainer inside.
- **Slice 9, moves, riding and aiming (v1.19.0):** Pokémon start with their real moves at their level (`brMovesAt`, level-1 moves kept by `tools/build_br_moves.py`), topped up to three attacking moves (`BR_BASIC`, `BR_DMIN`); evolution keeps the moves. The raid is two levels above the average wild level, so bots take it on. Benched Pokémon heal out of combat (`BR_REST_T`, `fightT`), and the heal mat shields you (`shieldT`). Six starters (`BR_STARTERS`) on a two-row pick card. Confusion as a sixth condition (`BR_CONF`, `brConfuse`, `P.conf`). Max Potion, Full Restore and the six vitamins (`BR_VITS`, `P.vit` in `brLevel`); Hyper Potion heals 80%. Riding (`BR_RIDE`, `brRide`, `brDismount`, `brTrMove`), target lock (`brLock`, `brLockOk`) and drag-to-aim on touch (`held.drag`, `held.aimDir`, `brAimDir`). Cries in the Royale.
- **Audit pass on slice 9 (v1.19.0, ten reviewers):** Royale sound effects had been silent since the per-frame sound budget (`sfxN`) was never reset in `brFrame`; cries are capped at three at once. Confusion lasts four seconds with four seconds of immunity after (`BR_CONF_T`, `BR_CONF_NO`). Kits top up to three attacks after a 5-minute pacing check (three attacks: first knockout at 60–83 s; two: 176–270 s). The heal mat lasts 2.5 s after the heal and wilds ignore shielded trainers. Knock-offs land on the nearest reachable dry ground (`islShore`). Locks hold through a capture and drop off screen (`brLockOk`); a bag ball only goes at the locked target; touch drags are per finger (`brDrags`) and close-range moves dragged at a rival aim at them (`brAimDir`). Flying riders are hit and aimed at their raised sprite (`brLy`, `brTgtPt`). Bots: difficulty scales aim, rolls and reaction (`BR_DIFF`, `brDf`); a bot with no Pokémon goes to catch one (`t.bait`); riding works from the nearest trainer and backs off after a failed get-down. Endgame: wild levels follow the trainers' median from the third circle (`brMedLv`), no new aggressive wilds from the fourth, the raid leaves at the fifth, and overtime recomputes the storm's flow field. Records (`st.br`, `brRecord`, `brgoSub`). Cached files tagged with an old `?v=` are pruned (`assetPrune`), and the update check compares versions numerically. Over nine full matches the raid was beaten in eight.
- **Not built yet at 1.19.0:** online play in the Royale (since then shipped, in 1.123.0: up to eight people, see [docs/WEBRTC_MULTIPLAYER.md](../../docs/WEBRTC_MULTIPLAYER.md#the-online-royale-since-11230)). Smaller gaps: learnset moves the game does not have (Wrap, Rage, DoubleSlap, Fire Spin, Self-Destruct, Explosion, Dragon Rage, Night Shade, Bone Club and others; Wrap and Fire Spin came in 1.122.0, Self-Destruct and Explosion in 1.125.0), animations and sounds for the eight moves slice 9 added, a bigger landing map on the airship, a health bar for the Pokémon you ride, computer trainers using the heal mat inside a Center, caching failed path searches, and chasing a rival into a building (works 3 times in 5).

Older notes follow. They are the original plan: phases 1 to 7 have all shipped, with the differences marked below. Where the build differs from the report's anchors: the party is 3, not 4; Pokémon Centers heal on a mat (two seconds, then a 40-second cooldown) instead of Nurse Joy being disabled; and wild Pokémon never hurt trainers.

## Design anchors from the report

1. **Dual-entity vulnerability model** (§2). Both the trainer and the active Pokémon have HP. Trainer HP to zero = instant match elimination even if Pokémon remain alive. This is the single biggest game-feel difference from a Pokémon fight.
2. **4-phase storm pacing** (§3). Drop → PvE power-spike → mid-game contests → endgame attrition. The storm shrinks on a timer and damages anyone outside.
3. **4-slot party cap** (§4). Not 6. Forces mid-match swaps, release-key triage.
4. **Loot-driven economy** (§5). Cities have dense ground loot (Poké Balls, Potions, TMs, held items). Pokémon Centers exist but Nurse Joy is disabled — no free healing.
5. **Zone-scaled wild Pokémon** (§7). Catchable overworld spawns that scale with the storm phase, so late-join catches can still be level-appropriate.
6. **Scavenge-dependent evolution** (§4). Stone evolutions need you to find the stone. Link Cable item substitutes for trade evolutions.
7. **Frictionless in-world progression** (§7). Level-up move replacement, item use, party release all through single hotkeys / lightweight overlays — never menu-blocking.

## Phase roadmap

Each phase is scoped to 1–2 sessions. Commit messages name the report section each phase delivers against.

### Phase 1 — ✅ Shipped
Menu entry, separate game loop, big map, 24 trainer entities, player WASD + camera, HUD counter. Proves the game surface and shared sprite stack work. No combat.

### Phase 2 — Dual-entity combat core (§2) — ✅ Shipped
- Each trainer carries one Pokémon drawn beside them, following with a slight lerp.
- Trainer HP bar (red/yellow/green) + Pokémon HP bar (blue) stacked above each sprite.
- Auto-combat: each trainer with a live Pokémon fires at the nearest enemy trainer within range on a cooldown (no manual aim yet; manual aim lands in Phase 2.5 polish).
- Damage routing: projectiles that hit a target with a live Pokémon drain Pokémon HP; after the Pokémon faints, the same shots drain trainer HP.
- Trainer HP to zero = eliminated, removed from map, elimination counter ticks down.
- Kill feed in the top-right logs faintings and eliminations with a fade.
- Winner banner once one trainer stands alone ("ROYALE WINNER!" / "DEFEATED").
- Player self-HP panel in the top-left shows trainer + Pokémon HP.
- Frustum culling added to `brRender` (perf-audit recommendation) — off-screen entities skip draw-call cost.
- Still no storm, no catching, no loot. The whole match ends when you stand alone.
- Tuning knobs: `BR_ATK_RANGE`, `BR_ATK_CD`, `BR_POKE_DMG`, `BR_POKE_HP`, `BR_TRAINER_HP`, `BR_PROJ_SPD` at the top of the BR block. Current pacing: ~720-damage-worth of combat in the first 11s with 24 trainers spread across a 2× map.

### Phase 2.5 — Polish — ✅ Shipped
- Themed Pokémon per trainer class (Fisherman → Magikarp, Bug Catcher → Caterpie, Hiker → Geodude, etc. — 26-class `TRAINER_POKE` map).
- Player manual fire on **F / click** — stacks on top of auto-fire. 1.35× damage, 1.25× projectile speed, 0.75s cooldown (vs ~1.5s auto). F now registers in BR's keydown handler.
- AI seek/flee: alive trainers close to optimal fire range (65% of max range) when healthy, flee at +35% speed when their Pokémon is fainted or below 30% HP, fall back to wander when no enemy is within sight.
- Pokémon faint animation (30-frame fade) and trainer elimination animation (45-frame red-tinted fade) instead of pop-out.
- Hit particles — colored burst + white core at impact.
- Camera shake on player hits (bigger when the player takes a direct trainer hit).
- Named kill feed — "Gentleman was eliminated", "Sailor's Pokémon fainted".
- Pulsing player ring + "YOU" label so the player never loses themselves in a cluster.
- Purple Royale menu button, visually distinct from the yellow Battle button.
- Bigger HP bars with numeric HP in the player panel; player fire cooldown dot.
- Spectator state when the player is eliminated — "Eliminated — watching the finale".

**Known late-game pacing issue**: once ~6-8 trainers are left, the remaining ones spread out across the 4× map and engagement rate drops. Phase 3's shrinking storm is the fix — it's not worth tuning this in isolation.

### Phase 2.9 — ✅ Shipped later, except the asset-repo swap
Touch controls, the starter pick (six partners), obstacle collision (A* pathfinding for bots) and auto-pause on blur all shipped. The asset-repo swap did not happen: the trainer sprites (now Gen 5, in `trainers/`) still ship from this repo; see `docs/HOSTING.md`. The original list:
- Dedicated touch FIRE + QUIT buttons so phones can play without a keyboard (joystick is already re-enabled).
- Pokémon selection UI at `brStart` (pick from your 1v1 team) instead of random themed.
- Obstacle collision for BR AI (trainers currently glide through rocks painted into the baked arena; defer until Phase 7 Kanto map rewrite replaces the bake).
- Auto-pause on tab blur.
- Private asset-repo swap (audit flagged: 26 pokeemerald sprites currently ship from the public code repo; move to a separate assets repo before merging anything to `main`).

### Phase 3 — 4-phase shrinking storm (§3) — ✅ Shipped (the drop plane too: an airship)
- Storm circle: center, radius, next-shrink timer, four-phase schedule (Drop / PvE / Mid / Endgame).
- Players outside the circle take damage per tick to **trainer** HP (not Pokémon HP — another report lever).
- Visual: pulsing circle edge, darker tint outside.
- Phase-shift events broadcast to the HUD ("Storm closing", "Final circle").
- No drop plane for now — players start spread around the map. Drop phase from §3 is a visual polish for later.

### Phase 4 — Loot pickups + 4-slot inventory (§5, §4) — ✅ Shipped (as a 19-item bag, a party of 3 and a Center heal mat)
- Ground items spawn at fixed POIs (city clusters on the map).
- Pickup on walk-over, cap of 10 slots (TMs, Potions, Revives, Rare Candies, held items).
- 4-slot party cap enforced.
- Use items with hotkeys: `1-4` to swap active Pokémon, dedicated keys for Potion / Revive.
- Nurse Joy explicitly disabled — Pokémon Centers show on the map as loot caches only.
- Elimination loot burst: defeated trainers drop their inventory on the ground.

### Phase 5 — Catching + wild Pokémon (§5, §7) — ✅ Shipped (v1.17 added the sneak key's half speed and wild tempers came in v1.18)
- Wild Pokémon spawn in grass patches around the map, level-scaled by distance from storm center and current phase.
- Stealth key (`C`) reduces detection radius so you can approach sleeping high-level spawns.
- Throw a Poké Ball at a wild Pokémon → capture roll (accuracy depends on HP%, status, ball tier).
- Captured Pokémon slot into the party (release with `V` if full).

### Phase 6 — Evolution during the match (§4) — ✅ Shipped
- XP on wild KO and trainer elimination.
- Level-up evolutions trigger on hitting a threshold.
- Stone evolutions: find a stone (`Thunder Stone`, `Water Stone`, …) in loot, use on eligible species.
- Link Cable item substitutes for trade evolutions (Alakazam, Gengar, Machamp, Golem).
- Move-learn overlay on level-up: pick one of four slots to overwrite, or skip.

### Phase 7 — Kanto landmarks + legendary raid (§5) — ✅ Shipped (as a generated island with seven towns and up to eight landmarks named after Kanto places, not a hand-made map)
- Replace the tiled arena background with a hand-crafted Kanto-shaped map using the existing atlas: Pewter, Saffron, Mt. Moon, Viridian, Indigo Plateau.
- Each city is a loot-dense cluster of walkable building interiors (cover from attacks).
- One roaming legendary (e.g., Articuno) spawns mid-game at a specific POI, raid-tier HP, elimination loot = Masterball or similar.

## What stays the same across phases

- `TRAINER_IDS` / `trainers/sprite/<dex>/` asset pipeline.
- `scGet` / `scDraw` for all character rendering.
- `MONS` data table, `MOVES` data table, type matchups, status effects.
- `atl()` for prop rendering.
- `bake()` for arena backgrounds.
- The 1v1 mode stays untouched and remains fully playable.

## Non-goals (at least until phase 7 lands)

- Real multiplayer. BR is single-player vs. AI bots. The entity shape in `BR.self` + `BR.others` keeps 1 + N open so a WebRTC/WebSocket layer could slot in later without a rewrite. (Shipped later, in 1.123.0, over WebRTC.)
- Server-authoritative state. BR runs entirely client-side. GitHub Pages stays sufficient.
- Mobile touch controls. Phase 1 was keyboard-only. (Shipped later: on-screen stick, move buttons, drag-to-aim.)
- Cosmetic trainer selection. You get a random trainer sprite per match for now.

## Risks

- **Sprite count** — 24 trainers + wild Pokémon + player's active Pokémon = many simultaneous sprite loads. Already works at 24 trainers; wild Pokémon adds another ~12 per match. Watch bandwidth on the first visit.
- **Performance** — the current 1v1 arena at 1040×720 runs at 60 fps on a mid-range laptop. BR at 2080×1440 with 24 trainers is 4× area, 12× entities. Monitor frame time once combat lands — may need spatial indexing for projectile vs. entity checks (§7 scale).
- **Scope creep on the storm** — the report describes a 4-phase shrinking circle with specific pacing. Easy to spend 2 sessions tuning the timing. Ship the mechanic first with placeholder numbers, tune in a dedicated pass.
- **Mode confusion** — the game already has 1v1 free battles, draft mode, and a ladder. Adding BR makes four modes. The menu needs reorganizing before this ships widely.

## Reference

- `reports/Pokémon_Rivals_Royale__Deep_Systems___Design_Analysis.pdf` — the original design brief.
- `index.html`: `brStart`, `brStep`, `brRender`, `brFrame`, `brQuit` — phase 1 surface.
- `trainers/` — the imported sprite assets.
- `tools/import_gen5_trainers.py` and `tools/gen5_manifest.json` — re-run to add more trainer classes (Gen 5 sheet; `trainers/README.md`). `tools/import_trainers.py` is the superseded Gen 3 importer.
