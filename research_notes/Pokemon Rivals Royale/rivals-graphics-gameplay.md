# Rivals Royale — graphics pipeline + gameplay map

Companion to `rivals-architecture.md` / `rivals-royale-netcode.md`. Same sources: static analysis of the shipped bundle (REA `ev_a7691496f1e0b2711167e95f4238de02ab2a4325a35883476dc88115f7a2c041`) + live probes.

---

## 1. Rendering pipeline (PixiJS 8)

**Renderer fallback chain** — three backends shipped as lazy chunks via `__vite__mapDeps`: `WebGPURenderer-*` → `WebGLRenderer-*` → `CanvasRenderer-*`. Engine-only chunks are ~1-line re-export stubs + a second file with the real impl (e.g. `WebGPURenderer-BcpyoQoC.js` stub → `-CBWyQBrM.js` impl, 72 KB).

**Core modules:** `init` (boot/app shell), `preload-helper` (Pixi re-exports the game consumes), `browserAll`/`webworkerAll` (platform adapters incl. OffscreenCanvas workers), `CanvasPool` (pooled 2D canvases for text/panels), `Cache`/`GCManagedHash` (GC'd texture caches), `RenderTargetSystem`, `Filter` + `defaultFilter.vert` (post-fx), `GraphicsContext`, `BitmapFont`, `getTexelRangeRects`/`getTextureBatchBindGroup` (batching internals).

**Coordinate system:** everything is **16 px tiles** — every position is `x*16`, `y*16`. Pixel-perfect: `resolution:1`, `scaleMode:"nearest"` on all textures/text, integer `Math.round` everywhere positions are set.

**Sprites:** atlases `atlas/ui.png` + `atlas/trainer.png` loaded via `ho()` (Assets-managed `TextureSource`, destroy-warning instrumented). Trainer looks are composited from part ids + dye palette indices (`look{body,skin,eyes,hair{dyes{H}},hat,face,top,bottoms,shoes,bag}`, `flair{outfit,glider,finisher,aura,ball}`).

**Font:** custom `PokemonDS` **BitmapFont** (chunk `BitmapFont-*`) — the gen-4/5 handheld look.

**UI kit (all canvas, zero DOM):**
- `V(text,color,bg,scaleMode)` — two stacked text layers offset +1,+1 = baked drop shadow.
- `W(w,h,border,fill,i)` — rounded-rect panel: `roundRect(4)` fill + inner `roundRect(2)` `.cut()` keyline + 1-px bottom shade at .12 alpha — the classic Pokémon dialog box.
- `J(label,w,primary,enabled,fn)` — button; `aJ` tag chip; `ck` arrow glyphs drawn as `poly` fills.
- Cursor/pointer states via Pixi `pointerdown/over/out` + custom cursor sprite (`input.setDefaultCursor`).
- Text wrap helper `b0(text,42)`.

**Post-fx stack — `af` class (the "weather lens"):** per-match overlay with `world` layer (under-entities) + `screen` layer (over-UI): `vignette` (radial-gradient canvas tex via `tf()`), `rain`, `wall` (storm wall), `next` (next-circle preview ring), `streaks`, `flash`, `grade` (a `Uu` desaturate/color-grade filter on the whole graded container), `lightning` — flash probability scales with storm proximity `amount` (`Math.random()<a*.25` when amount>.5). Storm wall itself is `nf()`: a 64-segment circle whose radius wobbles with two summed sines (`d≈4.5%`, `f≈13%` of radius × `p` intensity), culled to viewport, filled as one `poly` + wall fill alpha .42.

**Particles:** `Yd` custom ParticleContainer (`ParticleContainer` + `dynamicProperties` per-field batching flags, `addParticle/removeParticle`) — used for hits/catches/weather.

**Audio:** `mixer` with `sfxBus→master` gain chain; cues by name (`cursor,select,exclaim,hitSuper,gym`); `switchTo` music crossfade; preload per scene; WebAudio `ctx.resume` on first pointer/key gesture (autoplay policy).

## 2. Gameplay map — every mode and loop

| Mode | Entry | What it is |
|------|-------|-----------|
| **Royale (ranked)** | lobby socket `{play}` → `/play` | 24-seat lobbies, drop bus → storm circles → last-alive; `series`/`round` sets; `rp` ladder + brackets `[1,10,25,50]` |
| **Practice/calm** | lobby `practice` or presets | `calm:true` match, no storm; `{practice}` intents |
| **Challenge presets `S_`** | practice picker | `final-circle, gauntlet, mirror, earthquake-crowd, earthquake-dodge, marker-dodge, tether-cover, mid-game` — `lv/foes/ring/to/wait/shrink/gang/teams/party/foe/tier` param DSL; AI "Veteran" bots with scripted teams |
| **Story mode** | `Bj="story"` save | Kanto overworld: gyms → Elite Four → Champion; badges, TM rewards, prize `$` (`Xo`), `beaten` chain; Mewtwo `cave` legendary fight; `hub`/`fight`/`cave` scenes |
| **Duels `ring`** | `?ring`/`band` preset + `fv()` 26×18 arenas | forced-pocket 1v1s w/ arena hazards (`arena:paralysis`) |
| **Spectate** | `/watch?code` | replay of live op stream (buffered frames → same sim) |
| **Ghosts** | `/ghosts` | recorded runs you can fight/watch |
| **Offline/seeded** | `?offline&seed&map` | same sim locally, no socket |
| **Print guide** | `?guide=print` | guidePrint chunk — offline how-to |

### Core loop verbs (gameplay, not wire)
- **Explore**: `walk` (click-to-move + pathfind `path`), `sneak` (stealth vs `noticed` events), `roll` (i-frame dodge — beats `foe` telegraphs in challenge presets), `glide` (post-drop flight), `ride`/`fly` mounts, `truck` vehicle, `door`/`room`/`building` interiors, `wear` destructible buildings (`collapse` matches).
- **Catch**: wilds spawn per-biome (`encounters` strings in map `properties`), `throw`/`ball{item}` → `caught`/`fled`; grass/shallows/water layer tiles gate encounters; `noticed` = wild awareness.
- **Team**: `party` of ≤N members (`member` links creature→party slot), `learn`/`teach` moves to `slot`s, `use` items (`poke-ball…x-sp-def`, full heal/status/X-stat lines — ~20 items), `release`, `evolved` mid-match.
- **Fight**: real-time ability combat — `strike`/move `cast` → archetype resolution (`melee/dash/projectile/beam/cone/target/around/zone/channel/self/reposition/stance`) → `hit|whiff|dodged|fire|status` events → `struck` ledger → `downed`→`faint`→`eliminated`; `recalling` = recall mon; `surge`/`storm`/`buff` power spikes.
- **Endgame**: `Es`/`Ds` stall-detection at t≥720 → forced pacing; `eliminatedAt/By` → podium → `trophy|medal|award|ribbon|cupRibbon|mark` → `rp`/`position` on trainer profile; season/bracket resets on `UC=[1,10,25,50]` + daily/weekly epoch helpers.

### Social & meta
- Friends socket: snapshot/presence/invite/reply-id RPC; `friendCode` invite links (`?friend`), `?via`/`?by` attribution params.
- Lobby chat (last 40 ring), `{say}` in-match chat, `{report}`, lobby `kick`.
- `/search` name+period, `/trainer-profile` public card (look, marks, `rp`, reigns, deployed mons), `/pokemon-stats?bracket`, `/seasons`, `/lobbies`.
- Push: `/push` VAPID + lobby-expiry-aware SW.

### Persistence
`localStorage` keys: `player` (UUID identity), `story`/`storyAt` (campaign save + timestamp), `dex`/`dexOutbox` (pokédex + pending sync), `autoLearn`, `seen` (tutorial flags), `settings`, `cloud` (server mirror via `/cloud`).

## 3. Traversal, mounts, water & world simulation (deep pass)

### Map scale & structure
- World = **128×128 region cells × 4 tiles/cell = 512×512 tiles = 8192×8192 px** (`areas-*` chunk: `{cell:4, side:128, regionGrid, placeGrid, regions, places}`).
- `regionGrid`/`placeGrid` = 16,384-char index strings (one char per cell → region/biome id, place id).
- **11 biomes**: `coast, highlands, mountain, plains, forest, urban, industrial, haunted, marsh, volcano, ice`.
- **40 named places** = compressed real Kanto: Pallet Beach, Route 1–25 (split N/S where the game does), Cerulean Coast, Viridian Forest, Mt. Moon, Rock Tunnel, Saffron, Celadon, Power Plant, Pokémon Tower, Safari Zone, Vermilion Harbor, Seafoam Islands/Sound, Diglett's Cave, Pokémon Mansion, Indigo Plateau, Victory Road…

### Collision — one grid per locomotion mode
`fn(tiled)` builds layer grids: `solid, water, shallows, grass, doors, pits`; then **per-mode blocked grids**: `walk`, `swim` (for swimmers), `aquatic` (per-species cached `WeakMap`), plus per-`room` grids. Selector `P(map, room, {aquatic, swims})` picks the grid → the *same tile* can be blocked for a walker but open for a swimmer — that's how water traversal works with zero special-casing downstream. `xn()` wade rule: `shallows===1 || pits===water` + unblocked + unfenced = enterable water edge. Pit types `dn={water:1, lava:2, drop:3}` (lava in volcano biome, drop-holes in caves). `oy()` ring-searches 16 directions r=0.5–3 for spawn placement.

### Trainer traversal (you, with or without a Pokémon out)
- `walk` click-to-move → `path` on entity; `sneak` (KeyV-adjacent) → stealth vs wild `noticed`; `roll` (Space) i-frame dodge; party **does not need a deployed member** — `party1/2/3` (Digit1-3) selects the active member, `pokemon` (KeyV) menu, `recalling` intent pulls it back. Trainer-only verbs stay live: `heal` (heal Pokémon) vs `drink` (heal trainer) are separate binds.
- **Trainers swim themselves** — `swims` is a per-entity capability flag (`P(...,{swims})` → `e.swim` grid). AI tiers gate it: easy bots `swims:false`, Ace/Veteran/Leader `swims:true` — so bot difficulty literally includes "can this AI swim after you."

### Mounts — `ride` (KeyX), three kinds
`Zp = me.ride?.kind ?? qp(active.species)`; `qp = fi(species)` — per-species mount capability. Kinds: **`land`** (ride ground mounts), **`surf`** — implemented as `mount.ferry` where `ferry.member === your party member` (you surf on *your own* water Pokémon), **`fly`** — `aloft` airborne state. Speeds `hi={fly:8.4, land:4.2, surf:…}` vs trainer `Au=6.5`/`ju=3`/`Mu=5`. AI mount memory: `rode, pursuit, spared` (spare a dismount target), `ferry` time budget per tier, `rideIn` = whether the tier mounts at all.

### Species locomotion (wilds too)
`Yt[species] ?? 'land'`: `land` (default), `swimmer` (magikarp, gyarados, goldeen, tentacool, horsea, lapras… → `aquatic` flag, spawn in water grid `Cn`), `water-first` (amphibious — poliwag, golduck, seel, shellder lines), `burrower`. Pack behavior `Zt`: `flock` (pidgey/spearow/farfetch'd), `herd` (tauros/ponyta/doduo/rapidash) — wilds move as groups.

### Encounters — real route tables, real methods
37 keyed tables (`kanto-route-1` … `kanto-sea-route-21`, `kanto-safari-zone-*`, `kanto-power-plant`, `kanto-victory-road-2-{1f,2f,3f}`, `kanto-underground-path`), entries `{species, method, rarity}` with methods `walk, surf, old-rod, good-rod, super-rod, static, npc-trade, aquatic` — **fishing with three rod tiers is in**, and `static` = voltorb/electrode fake-item encounters. `wilds` match budget feeds per-cell weighted spawns (`Yg`).

### Drop phase (the bus)
`drop.kind: aboard → glide → landed`: airship on `match.flight{from,to,start}`; roll/throw aim while aboard = jump (`jumped` event) + steering; `landed` → `bs()` snap to walkable. Tutorial card (`Xw`): "Airship — Jump whenever you like, and aim where you glide" / "Land, loot, level — Houses, gyms and caves hold loot."

### Full input map
`move1-4` (member moves), `aim`, `roll`(Space), `throw`, `party1-3`(1-3), `heal`(heal mon), `drink`(heal trainer), `sneak`, `ride`(X), `bag`(Tab), `pokemon`(V), `switchBall`(G), `map`(M), `help`, `matchups`, `spotlight`, `sound/mute/master/music/sfx` volume.

### AI difficulty (drives Veteran bots + probably leader NPCs)
4 tiers, all behavioral: `easy` (reaction .6, dodge .1, noise .3, ferry 120, no swims/escape/rideIn), `normal` Ace Trainer (.35/.3/.15, typeAware, teaches, swims, escape, rideIn, plansTank), `hard` Veteran (.2/.5/.05, +matchups+boosts+storm), `leader` (.15/.65/.03). Bot count budget `Je={easy:8, normal:10, hard:5, leader:0}`.

## 4. Implementation checklist for your clone

- One texture pipeline: `ho()` → Assets → `source.scaleMode="nearest"`, `resolution:1`, everything `*16`.
- UI as pure-canvas kit: `V` (2-layer shadow text), `W` (cut-keyline panel), `J` (button), `ck` (glyph polys) — ~80 lines total, zero DOM.
- Post-fx as a detachable `af`-style overlay (world layer + screen layer): vignette + storm wall (`nf` wobble poly) + next-ring + flash/lightning + grade filter.
- Preset DSL (`lv=45&foes=5&ring=19&to=8&wait=15&shrink=60`) → same parser for challenges, practice, bots.
- Save = a few namespaced localStorage keys + one `/cloud` mirror — guest-gated until named.
- Renderer fallback: WebGPU→WebGL→Canvas lazy chunks; BitmapFont + CanvasPool for text perf.
