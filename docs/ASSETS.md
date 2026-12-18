# What this project is, and where everything in it comes from

Written 14 December 2026 for version 1.25.0. Every count below was checked against the files and `index.html` on that date. [HOSTING.md](HOSTING.md) has the licence and bandwidth detail; this page is the map.

## The project

Pokémon Arena is an unofficial, non-commercial fan game that runs in the browser from one file, `index.html` (about 820 KB, 5,100 lines, no build step, no framework), plus one module for the Royale's 3D view (`js/hd2d.js`, on a bundled Three.js). It is served by GitHub Pages straight from `main` at `https://stev3n47.github.io/pokemon-arena/`. Everything else is either a file the page loads (art, music, effects) or a script that rebuilds one of those files.

It has three modes:

- **Battle:** real-time 3 v 3 Pokémon fights in a top-down arena against the computer, with a trainer ladder, a snake draft and 963 Pokémon plus 115 crossover fighters from other games.
- **Online battle:** 1v1 over WebRTC. The two browsers talk directly; a free public broker only introduces them ([WEBRTC_MULTIPLAYER.md](WEBRTC_MULTIPLAYER.md)).
- **Royale:** a 24-trainer battle royale against computer trainers on a generated island, modelled on Pokémon Rivals Royale. Plan and history: [research_notes/Battle Royale/roadmap.md](../research_notes/Battle%20Royale/roadmap.md).

Because the sprites, cries and move sounds are loaded live from other people's public GitHub archives and cached in the browser for 30 days, the repo itself holds only about 18 MB of game files (plus 134 MB of crossover source art in `assets/roster/`, which the game does not load).

## How the pieces fit together

```
index.html ──loads live──► PMD SpriteCollab (sprites, portraits)      raw.githubusercontent.com
           │              PokéAPI cries (Pokémon cries)
           │              PMD Origins DumpAsset (move sounds)
           │              Essentials Gen 9 pack (move animations)
           │              Pokémon Showdown client (effect sprites)
           │              play.pokemonshowdown.com (Royale trainer portraits)
           ├─loads from this repo──► assets/  trainers/  cross/
           │                          js/hd2d.js + assets/vendor/three/ (the Royale's 3D view)
           │                          assets/models/ + assets/sfx/ (ripped HGSS/BW models, Emerald/HGSS sounds)
           │                          assets/ow/ (HGSS walking Pokémon, kept but unused since 1.25.0)
           └─runs on the page─────► code-drawn terrain, buildings, HUD, sound effects, pixel effects
```

Every download goes through `getAsset()`, which keeps a copy in the browser's Cache Storage for 30 days. The base URLs can be overridden from the address bar (`?sc=`, `?cry=`, `?mv=`, `?sd=`, `?ess=`, `?art=`) for self-hosting; see [HOSTING.md](HOSTING.md).

## Where each kind of asset comes from

### Loaded live from other projects (nothing stored here)

| What | Used for | Source | Licence / status |
|---|---|---|---|
| Pokémon sprite sheets, portraits and credit lines (963 Pokémon) | Every Pokémon in every mode, except the Royale's Pokémon on the island, which walk as HGSS sprites (below). PMD-style 8-direction chibi art, Gen 1–9 species | [PMD Sprite Collab](https://github.com/PMDCollab/SpriteCollab) (`sprite/NNNN/*-Anim.png`, `portrait/NNNN/Normal.png`) | CC BY-NC 4.0 for the fan art; entries credited CHUNSOFT are official Mystery Dungeon sprites |
| Pokémon cries | Cries in battle and in the Royale (come out, caught, evolve, faint, raid lands) | [PokéAPI cries](https://github.com/PokeAPI/cries) (`cries/pokemon/latest/N.ogg`) | Official game audio, Nintendo / Creatures / GAME FREAK |
| Move sounds | The hit and cast sound of 310 of the 388 moves; the rest are synthesized | [PMD Origins asset archive](https://github.com/audinowho/DumpAsset) (`Content/Sound/Battle/`); which sound each move plays is PMD Origins' own data, built into `index.html` as `MSND` | Official game audio |
| Move animations | 378 of 388 moves: 75 have their own animation, 303 borrow a close match, often recoloured | [Pokémon Essentials Gen 9 animation pack](https://github.com/HazyCrazy/Essen-V22-Gen9-Animation-Pack) | Many graphics come from the official games |
| Effect sprites (orbs, rocks, leaves, hits, lightning, the thrown Poké Ball) | Move effects, sending out and recalling | [Pokémon Showdown client](https://github.com/smogon/pokemon-showdown-client) (`play.pokemonshowdown.com/fx/`) | Mostly taken from the official games |
| Trainer portraits | The Royale's trainer cards, drawn in a ring on the HUD and results card (a letter is shown if one fails to load) | `play.pokemonshowdown.com/sprites/trainers/<name>.png`. The address is fixed in the code, not overridable | Official art |

### Stored in this repo

| Where | What | Source | Licence / status |
|---|---|---|---|
| `trainers/` | 26 Royale trainer overworld sprites (Youngster, Lass, Bug Catcher, Hiker, Fisherman, Camper, Picnicker, Black Belt, two Swimmers, Beauty, Gentleman, Hex Maniac, two Experts, Psychic, Sailor, Rich Boy, two Pokéfans, Ruin Maniac, School Kid, Ninja Boy, Tuber, Artist, Cameraman) | **Gen 4** overworld sheets from The Spriters Resource: 7 classes from Pokémon HeartGold/SoulSilver's Trainers (Overworld) sheet (ripped by Dragoon) and 19 from Pokémon Platinum's NPCs sheet (ripped by spaceemotion), cut into SpriteCollab-shaped folders by `tools/import_gen4_trainers.py` from `tools/gen4_manifest.json`. Each walks step, stand, step, stand in four directions. The two Swimmers are stand-ins (see Known gaps). See [trainers/README.md](../trainers/README.md) | Official game sprites, no licence |
| `cross/` | 115 crossover fighters, 1,035 files (about 4.5 MB): 71 from Jump Ultimate Stars (Goku, Naruto, Luffy, Ichigo...), 28 from Street Fighter Alpha 3, 11 from Sonic Battle, Mega Man, Proto Man, Bass and Duo from Mega Man: The Power Fighters, Zero from Mega Man Zero | Fan rips from The Spriters Resource and Sprites INC, cut by `tools/cross/build.py` from `assets/roster/`. Move names: [CROSSOVER_MOVES.md](CROSSOVER_MOVES.md) | Fan rips of commercial games, no licence |
| `assets/arena.png` | Rows 0 to 248: trees, rocks, flowers, bushes, ruins, crates, chests and the animated sea for the 1v1 arenas, and the barrels and crates in the island's towns. Under them (the `hg_` keys of `ATL`): the island's trees and boulders, and our own grass tuft (drawn by `tools/ground/grid_sprites.py` since 1.40.0). HGSS's ground tiles and flowers are still in the strip but no longer drawn | The top: cropped from [Serene Village](https://limezu.itch.io/serenevillagerevamped) by LimeZu and [Pixel Art Top Down Basic](https://cainos.itch.io/pixel-art-top-down-basic) by Cainos. The strip: Pokémon HeartGold/SoulSilver's Route 29, New Bark Town and Olivine City map textures, ripped by Kuramapika1 for [The Models Resource](https://www.models-resource.com), packed by `tools/hgss/build_hgss_strip.py` | CC BY 4.0 (LimeZu); free use, no redistribution of the packs (Cainos); official game textures, Nintendo / Creatures / GAME FREAK (the strip) |
| `assets/vfx.png` | Fire and water slashes, fireball, water bolt, fire pillar, geyser | [Blazing Arsenal](https://tiny-world-king-master.itch.io/blazing-arsenal-fire-vfx-icon-pack) and [Tidal Arsenal](https://tiny-world-king-master.itch.io/tidal-arsenal-water-vfx-icon-pack) by King Master | Free use, no redistribution of the packs |
| `assets/critters.png` | The wild critters that wander into 1v1 arenas (slimes, bats, rats, beetles...). Not the Royale's wild Pokémon, which are real Pokémon from Sprite Collab | [Pixemith Free Monster Pack](https://arslaneren-dev.itch.io/free-pixel-monster-pack) | CC0 |
| `assets/items.png` | Icons for the 1v1 held items and pick-ups | [RPG Arsenal](https://limezu.itch.io/rpg-arsenal) by LimeZu | Any use except claiming it as your own; credit asked |
| `assets/br_items.png` | The Royale's item icons: Poké Balls, potions, vitamins, stones, Rare Candy, Link Cable, TMs, held items | Official item sprites from [PokeAPI/sprites](https://github.com/PokeAPI/sprites), packed by `tools/build_br_items.py` | Official art, Nintendo / Creatures / GAME FREAK |
| `assets/music/` | Eight tracks (town, two battle, two decisive, final, victory, defeat), about 8 MB | [16-Bit Fantasy & Adventure](https://xdeviruchi.itch.io/16-bit-fantasy-adventure-music-pack) by Marllon Silva (xDeviruchi), cut at his loop points and re-encoded | Free to use with credit; no redistribution of the pack as it is |
| `assets/efk/` | GPU effects for ultimates, Protect, heals and KOs | CC0 sample effects from the [Effekseer](https://effekseer.github.io) editor by NextSoft, tktk, AndrewFM, Pierre and the Effekseer project. [assets/efk/README.md](../assets/efk/README.md) | CC0, credit asked |
| `assets/vendor/effekseer/` | The runtime that plays them (EffekseerForWebGL 1.80.8) | Effekseer | MIT |
| `assets/vendor/pixelfx/` | 32 code-drawn pixel effects: statuses, speed, pickups, level-ups, heals, faints, confetti, and the crossover fighters' attacks | [pixelfx](https://github.com/patch-gg/pixelfx) by Patch, parts adapted from Hugo Duprez's Sprite Fusion VFX, bundled by `tools/pixelfx_bundle.mjs` | MIT. NOTICE.md sits beside it |
| `js/hd2d.js` | The Royale's 3D view: ground, sea, banks, buildings, scenery, light and shadow, the sprites as lit cards, the tilted camera and its blur and bloom | Written for this game | Part of the game |
| `assets/vendor/three/` | Three.js, the 3D library it runs on (only the parts it uses) | [Three.js](https://threejs.org) 0.187.0 from npm, bundled by `tools/three_bundle.mjs` | MIT; LICENSE sits beside it |
| `assets/models/` | 17 ripped 3D models (278 KB of `.glb`) that replace the code-built buildings, the halls' lanterns, the ruins' statue and the airship in the 3D view: the HGSS Pokémon Center (two roofs), Poké Mart, the eight Johto Gyms, Mr. Pokémon's and Kurt's houses, BW's Accumula Town house, the Violet City street lamp, the Ho-Oh statue and the S.S. Aqua. `models.json` says what each stands in for | Map objects from [The Models Resource](https://www.models-resource.com), all ripped by Cheesy Mac n Cheese: HGSS [Pokémon Center](https://models.spriters-resource.com/ds_dsi/pokemonheartgoldsoulsilver/asset/293549/), [Poké Mart](https://models.spriters-resource.com/ds_dsi/pokemonheartgoldsoulsilver/asset/293554/), [Johto Gyms](https://models.spriters-resource.com/ds_dsi/pokemonheartgoldsoulsilver/asset/294743/), [Mr. Pokémon's House](https://models.spriters-resource.com/ds_dsi/pokemonheartgoldsoulsilver/asset/293866/), [Kurt's House](https://models.spriters-resource.com/ds_dsi/pokemonheartgoldsoulsilver/asset/293868/), [Violet City Street Lamp](https://models.spriters-resource.com/ds_dsi/pokemonheartgoldsoulsilver/asset/293867/), [Ho-Oh Statue](https://models.spriters-resource.com/ds_dsi/pokemonheartgoldsoulsilver/asset/294745/), [S.S. Aqua](https://models.spriters-resource.com/ds_dsi/pokemonheartgoldsoulsilver/asset/294755/); BW [Accumula Town House](https://models.spriters-resource.com/ds_dsi/pokemonblackwhite/asset/294804/). Converted by `tools/models/import_models.py` from `tools/models/map.json` | Official game models, no licence (like `trainers/`) |
| `assets/sfx/` | 37 ripped sound effects (1.1 MB of WAV) for 44 of the game's sounds: Poké Ball throw, draw-in, two bounces, shake, catch click, break-out, send-out and recall; hits by effectiveness (normal, super effective, not very effective); the five status conditions and confusion; Protect; Knock Off; charging; digging; the ultimate banner; fainting; menus, refusals and target lock; the drop and the landing; walls cracking and falling; doors in and out; storm damage; level-ups; using an item; Teleport; picking up an item ball; a heal mat. Each plays what Emerald plays for the same thing, from pret/pokeemerald's battle, menu and field code (`tools/sfx/map.json` names the files). `sfx.json` says which file plays for which sound | [Pokémon Emerald Sound Effects](https://sounds.spriters-resource.com/game_boy_advance/pokemonemerald/asset/397734/) ripped by iteachvader (files named by their ID in pret/pokeemerald's `songs.h`: `SE_SELECT`, `SE_FAILURE`, `SE_M_LOCK_ON`, `SE_BALL_THROW`, `SE_BALL_TRADE`, `SE_BALL_BOUNCE_1`, `SE_BALL_BOUNCE_2`, `SE_BALL`, `SE_RG_BALL_CLICK`, `SE_BALL_OPEN`, `SE_EFFECTIVE`, `SE_SUPER_EFFECTIVE`, `SE_NOT_EFFECTIVE`, `SE_FAINT`, `SE_M_REFLECT`, `SE_M_VITAL_THROW`, `SE_M_CHARGE`, `SE_M_DIG`, `SE_MUGSHOT`, `SE_M_THUNDERBOLT2`, `SE_M_SNORE`, `SE_M_ICY_WIND`, `SE_M_FLAME_WHEEL`, `SE_M_TOXIC`, `SE_M_DIZZY_PUNCH`, `SE_FIELD_POISON`, `SE_FALL`, `SE_M_STRENGTH`, `SE_WALL_HIT`, `SE_M_ROCK_THROW`, `SE_DOOR`, `SE_EXIT`, `SE_EXP_MAX`, `SE_USE_ITEM`, `SE_M_TELEPORT`), and HGSS's item and recovery jingles (`menu_get`, `recovery`) from [HeartGold/SoulSilver Miscellaneous Sound Effects](https://sounds.spriters-resource.com/ds_dsi/pokemonheartgoldsoulsilver/asset/393812/) ripped by spaceemotion. Converted by `tools/sfx/import_sfx.py` | Official game audio, no licence |
| `assets/ow/pokemon/` | 151 sheets (345 KB of PNG), one for each Pokémon from #1 to #151: the two steps of its walk in eight facings (the diagonals repeat the side views), plus `index.json`. From 1.22.0 to 1.24.0 the Royale drew its Pokémon on the island from these, with the poses the games never drew (attack, hurt, sleep, hop) made up in code; since 1.25.0 they are unused (Sprite Collab draws them) and `BR_OW` in `index.html` turns them back on | Pokémon HeartGold/SoulSilver's overworld sprites, from [veekun](https://veekun.com/dex/downloads)'s `overworld.tar.gz`, cut by `tools/ow/import_hgss_overworld.py` | Official game sprites, Nintendo / Creatures / GAME FREAK. Credited in game and in the README |
| `assets/vendor/peerjs.min.js` | WebRTC room codes and connections for online battle | [PeerJS](https://peerjs.com) 1.5.5 | MIT |
| `assets/roster/` | Source sheets for the crossover fighters, plus art, sound effects and League of Legends icons the game does **not** load. Shared with the sibling project PokeRift | The Spriters Resource, Sprites INC, CommunityDragon. [assets/roster/README.md](../assets/roster/README.md) | Fan rips; the League icons are Riot's art, free for non-commercial fan projects under its Legal Jibber Jabber policy |

### Data embedded in `index.html`

| What | Source |
|---|---|
| Types, the 18-type chart, base stats, and 388 moves for 963 Pokémon (`DATA`) | [PokéAPI](https://pokeapi.co) |
| Royale level-up learnsets and the 40 TMs and HMs with their compatibility lists (`BR_LEARN`, `BR_TMS`) | PokéAPI's FireRed/LeafGreen data, written in by `tools/build_br_moves.py` |
| Rules borrowed from the games | The Gen 3/4 catch formula (with wobbles), Gen 5's scaled experience formula |
| Crossover fighters' stats, moves and move names | `tools/cross/cross.json`, written in by `tools/cross/build.py` |
| Royale design | Modelled on Pokémon Rivals Royale; the design brief the roadmap cites is not in this repo |

### Made by code on the page (no files)

- **The Royale island:** terrain, paths, shore, towns, landmarks and the minimap are generated at the start of each match and baked into chunks. Every house, Pokémon Center, Poké Mart, Gym and hall is drawn by code (`islBld`), and each building's interior (walls, floor, furniture) is generated too. The ground (since 1.40.0) is painted texel by texel by `GRD` from our own colour ramps and hand-drawn pixel stamps (tufts, flowers, clover, leaves, pebbles, shells): blades, tall-grass clumps, sand ripples, flagstones and rock cracks, the depth of the sea, the foam line and wet sand all come from code, and no ground tile is ripped. The trees and rocks are HGSS pieces from `arena.png`; the tufts are ours.
- **The 3D view (`js/hd2d.js`):** builds its ground from the same baked chunks, raises each building from its 2D wall art with a pitched roof and a shingle texture drawn by code, stands the `arena.png` scenery up as cards, and flies a code-built airship. The ripped models in `assets/models/` take the place of the buildings, lanterns, statue and airship once each has loaded; the code-built ones stay as the stand-ins and for anything with no model. Trees, rocks, tufts and crates are cards (HGSS draws its trees as flat cards too).
- **The airship, storm ring, loot balls, HUD, menus and results card:** drawn on the canvas with code.
- **Sound effects:** synthesized with the Web Audio API (`tone`, `tn`, `zap`) for the dashes, swings, shots, beams and blasts of moves without a PMD Origins sound, and for beam ticks. The others are the ripped files in `assets/sfx/`, with the synthesized sound playing until a file has loaded (each sound added since 1.25.0 falls back on the nearest older one, `SFX_FB` in `index.html`).
- **Fonts:** none are downloaded; the page uses the system UI font.

## What rebuilds what

| Script | Produces |
|---|---|
| `tools/import_gen4_trainers.py` (+ `tools/gen4_manifest.json`) | `trainers/` from the HGSS Trainers (Overworld) and Platinum NPCs sheets, which have to be downloaded by hand: The Spriters Resource blocks scripted downloads (`python3 -I tools/import_gen4_trainers.py --hgss <sheet> --pt <sheet>`; needs Pillow). It checks the sheets' sizes, since the manifest's positions only fit those two |
| `tools/cross/build.py` (+ `cross.json`, `contact.py`, `cutframes.py`) | `cross/` and the crossover roster rows in `index.html` |
| `tools/build_br_moves.py` | The Royale learnsets and TM tables in `index.html` |
| `tools/build_br_items.py` | `assets/br_items.png` |
| `tools/efk_export.py` | `assets/efk/` |
| `tools/pixelfx_bundle.mjs` | `assets/vendor/pixelfx/pixelfx.min.js` |
| `tools/three_bundle.mjs` | `assets/vendor/three/three.hd2d.min.js`, with only the Three.js parts `js/hd2d.js` imports (run it from a folder with `three@0.187.0` and `esbuild` installed, after changing that import list) |
| `tools/models/import_models.py` (+ `tools/models/map.json`) | `assets/models/*.glb` and `models.json` from ripped .dae, .obj, .gltf or .glb files (needs `pip install trimesh pycollada`) |
| `tools/sfx/import_sfx.py` (+ `tools/sfx/map.json`) | `assets/sfx/*.wav` and `sfx.json` from ripped .wav, .ogg, .mp3 or .flac files (needs ffmpeg) |
| `tools/hgss/build_hgss_strip.py` | The HGSS strip under `assets/arena.png` and the `hg_` entries of the `ATL` table in `index.html`, from the HGSS map rips' texture files (`python3 -I tools/hgss/build_hgss_strip.py <folder>`; needs Pillow). The LimeZu and Cainos rows above it are kept as they are |
| `tools/ow/import_hgss_overworld.py` | `assets/ow/pokemon/` from veekun's overworld pack (`python3 -I tools/ow/import_hgss_overworld.py <pack>/pokemon/overworld`, optionally with a first and last number; needs Pillow) |
| `tools/import_gen5_trainers.py` (+ `tools/gen5_manifest.json`), `tools/import_trainers.py`, `tools/polish_trainers.py` | Superseded: they built the earlier Gen 5 (Black/White) and Gen 3 (pokeemerald) trainer sets. Kept for reference |

## Adding the ripped models and sounds

The Models Resource and The Sounds Resource refuse scripted downloads, so the rips are fetched by hand and uploaded to an `incoming/` folder on a branch of their own (`incoming/models/hgss`, `incoming/models/bw`, `incoming/sfx/emerald`, ...), with `incoming/SOURCES.md` giving each zip's page and ripper. They are unzipped next to themselves with UTF-8 names (`LC_ALL=C.UTF-8 unzip -q -o "$f" -d "${f%.zip}"`: without it the é in "Pokémon Center" comes out as `#U00e9` and the paths in the maps no longer match). The converted files and the maps are committed; the zips are not.

- **Models:** `python3 -I tools/models/import_models.py --list incoming/models` lists each file with its size, triangle count and whether its textures were found. Then a map (`tools/models/map.json`) says which file stands in for what: a scenery key from `ATL` in `index.html` (`sv_tree1`…`sv_tree4`, `cp_tree1`…`cp_tree3`, `cp_lantern`, `cp_statue`, rocks and the rest), `bld:<kind>` for a building (`bld:center`, `bld:mart`, `bld:gym`, `bld:house`…) or `ship` for the airship, with its up axis, its turn (yaw) and, for a building, `"anchor": "front"`. Running the script with the map writes the `.glb` files and `models.json`. The game fits each model to the width of what it replaces (or to `w`, when part of it, like the Mart's sign, should stick out), so the rip's units do not matter, and several files under one key are picked from per spot. `x` shifts a model whose door is off its middle so the door sits where the game walks you in (the Mart's is 22 px). The script copies each `.obj` with its `.mtl` and textures to plain file names first (trimesh cannot follow names with spaces or brackets, and some rips name an `.mtl` that was renamed since), leaves out the flat shadow quads DS map objects carry (materials named `kage`, as the game casts real shadows), and sets textured parts to white so the `.obj` files' grey diffuse does not darken them.
- **Sounds:** `python3 -I tools/sfx/import_sfx.py --list incoming/sfx` lists each file and its length. A map (`tools/sfx/map.json`) gives the files for each of the game's sound names (`pick`, `cursor`, `deny`, `swap`, `recall`, `ball`, `bounce`, `bounce2`, `tick`, `ko`, `hit`, `heavy`, `super`, `weak`, `block`, `knock`, `status`, `st1` to `st6`, `conf`, `dash`, `dig`, `swing`, `charge`, `shot`, `pew`, `beam`, `boom`, `ult`, `storm`, `fall`, `land`, `crack`, `smash`, and the Royale's `throw`, `ballin`, `wobble`, `caught`, `breakout`, `lock`, `unlock`, `door`, `exit`, `lvl`, `item`, `heal`, `use`, `warp`; the script's header says when each plays); the script trims, levels and converts them to short mono WAVs (WAV, because it decodes in every browser with no delay before the sound), writes a file used by several names once, and writes `sfx.json`. A move with a PMD Origins sound keeps that sound.
- The rips are data from unknown hands: the scripts only parse them, and are run with `python3 -I`.
- Uploaded and left unused: HGSS Logs, Tetrapod, Trainer Tips sign, Bill's House and the second Poké Mart (the same as the first); BW Pokémon Center, Striaton Gym, Driftveil Market, Mistralton City and Route 4 houses (the two houses are too deep for the island's house plots, and HGSS's Centers and Gyms match the Mart); the HGSS and BW attack sound packs (the moves already have PMD Origins sounds). BW's general sound pack (about 140 MB) was not needed: Emerald's pack covers the balls, hits, fainting and menus.

## Where credits are shown

The in-game Credits sheet (Settings → Credits) and the README credit every source above. The crossover fighters' folders each have a `credits.txt`, and Pokémon pages show their sprite artists.

## Known gaps

- Eight moves the Royale added (Supersonic, Confuse Ray, Rock Throw, Low Kick, Poison Sting, Mud-Slap, Lick, Absorb) have no Essentials animation and no PMD Origins sound, so they use the game's drawn effect and a synthesized sound. Hyper Beam and Solar Beam have the same drawn effect by design.
- The HGSS walking sheets are unused since 1.25.0. Only #1 to #151 have them, because the Royale only has those (veekun's pack goes up to #493), and the HGSS walk has no attack, hurt or sleep frames, so with `BR_OW` on those poses are made up by moving and squashing the walk.
- The crossover fighters have no cries.
- The two trainer sheets cannot be downloaded by script, so rebuilding `trainers/` needs them fetched by hand.
- Gen 4 draws swimmers only in the water (a head and a splash), so the Royale's two Swimmers are stand-ins: HGSS's teal-haired boy in blue and Platinum's girl in a white top and pink shorts. Gen 4 has no Hex Maniac either; she is a hooded HGSS character with long dark hair. Some classes were matched by look, since neither sheet names its characters.
- The island's trees, rocks, tufts and flowers are HGSS's; its barrels and crates are still LimeZu and Cainos art. The HGSS sea, sea rocks and waves are animated in the games (six frames), but the island's ground is baked once, so its sea uses the first frame and the 3D view's own moving water. Dashes, beams, shots, Protect, ultimates and storm damage keep synthesized sounds.
- The Cainos, King Master and xDeviruchi files are cropped or re-encoded for the game, but anyone can still copy them from this public repo; [HOSTING.md](HOSTING.md) lists the options.
