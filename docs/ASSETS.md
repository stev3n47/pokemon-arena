# What this project is, and where everything in it comes from

Written 14 December 2026 for version 1.20.0. Every count below was checked against the files and `index.html` on that date. [HOSTING.md](HOSTING.md) has the licence and bandwidth detail; this page is the map.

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
           │                          assets/models/ + assets/sfx/ (ripped models and sounds, once supplied)
           └─runs on the page─────► code-drawn terrain, buildings, HUD, sound effects, pixel effects
```

Every download goes through `getAsset()`, which keeps a copy in the browser's Cache Storage for 30 days. The base URLs can be overridden from the address bar (`?sc=`, `?cry=`, `?mv=`, `?sd=`, `?ess=`, `?art=`) for self-hosting; see [HOSTING.md](HOSTING.md).

## Where each kind of asset comes from

### Loaded live from other projects (nothing stored here)

| What | Used for | Source | Licence / status |
|---|---|---|---|
| Pokémon sprite sheets, portraits and credit lines (963 Pokémon) | Every Pokémon in every mode. PMD-style 8-direction chibi art, Gen 1–9 species | [PMD Sprite Collab](https://github.com/PMDCollab/SpriteCollab) (`sprite/NNNN/*-Anim.png`, `portrait/NNNN/Normal.png`) | CC BY-NC 4.0 for the fan art; entries credited CHUNSOFT are official Mystery Dungeon sprites |
| Pokémon cries | Cries in battle and in the Royale (come out, caught, evolve, faint, raid lands) | [PokéAPI cries](https://github.com/PokeAPI/cries) (`cries/pokemon/latest/N.ogg`) | Official game audio, Nintendo / Creatures / GAME FREAK |
| Move sounds | The hit and cast sound of 310 of the 388 moves; the rest are synthesized | [PMD Origins asset archive](https://github.com/audinowho/DumpAsset) (`Content/Sound/Battle/`); which sound each move plays is PMD Origins' own data, built into `index.html` as `MSND` | Official game audio |
| Move animations | 378 of 388 moves: 75 have their own animation, 303 borrow a close match, often recoloured | [Pokémon Essentials Gen 9 animation pack](https://github.com/HazyCrazy/Essen-V22-Gen9-Animation-Pack) | Many graphics come from the official games |
| Effect sprites (orbs, rocks, leaves, hits, lightning, the thrown Poké Ball) | Move effects, sending out and recalling | [Pokémon Showdown client](https://github.com/smogon/pokemon-showdown-client) (`play.pokemonshowdown.com/fx/`) | Mostly taken from the official games |
| Trainer portraits | The Royale's trainer cards, drawn in a ring on the HUD and results card (a letter is shown if one fails to load) | `play.pokemonshowdown.com/sprites/trainers/<name>.png`. The address is fixed in the code, not overridable | Official art |

### Stored in this repo

| Where | What | Source | Licence / status |
|---|---|---|---|
| `trainers/` | 26 Royale trainer overworld sprites (Youngster, Lass, Bug Catcher, Hiker, Fisherman, Camper, Picnicker, Black Belt, two Swimmers, Beauty, Gentleman, Hex Maniac, two Experts, Psychic, Sailor, Rich Boy, two Pokéfans, Ruin Maniac, School Kid, Ninja Boy, Tuber, Artist, Cameraman) | **Gen 5 (Black/White, Black 2/White 2)** overworld sheet, The Spriters Resource sheet #48049, sliced into SpriteCollab-shaped folders by `tools/import_gen5_trainers.py` from `tools/gen5_manifest.json`. See [trainers/README.md](../trainers/README.md) | Official game sprites, no licence |
| `cross/` | 115 crossover fighters, 1,035 files (about 4.5 MB): 71 from Jump Ultimate Stars (Goku, Naruto, Luffy, Ichigo...), 28 from Street Fighter Alpha 3, 11 from Sonic Battle, Mega Man, Proto Man, Bass and Duo from Mega Man: The Power Fighters, Zero from Mega Man Zero | Fan rips from The Spriters Resource and Sprites INC, cut by `tools/cross/build.py` from `assets/roster/`. Move names: [CROSSOVER_MOVES.md](CROSSOVER_MOVES.md) | Fan rips of commercial games, no licence |
| `assets/arena.png` | Trees, rocks, flowers, bushes, ruins, crates, chests and the animated sea: the island's scenery and the 1v1 arenas | Cropped from [Serene Village](https://limezu.itch.io/serenevillagerevamped) by LimeZu and [Pixel Art Top Down Basic](https://cainos.itch.io/pixel-art-top-down-basic) by Cainos | CC BY 4.0 (LimeZu); free use, no redistribution of the packs (Cainos) |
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
| `assets/models/` | Ripped 3D models that replace the drawn buildings, trees, rocks and airship in the 3D view. **Empty for now** (`models.json` lists none) | To come: HeartGold/SoulSilver map objects and Black/White buildings (and the HGSS S.S. Aqua for the airship) from [The Models Resource](https://www.models-resource.com), converted by `tools/models/import_models.py` | Official game models, no licence (like `trainers/`) |
| `assets/sfx/` | Ripped sound effects that replace the synthesized ones (menus, balls, hits, fainting...). **Empty for now** (`sfx.json` lists none) | To come: Emerald, HeartGold/SoulSilver and Black/White sound effects from [The Sounds Resource](https://www.sounds-resource.com), converted by `tools/sfx/import_sfx.py` | Official game audio, no licence |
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

- **The Royale island:** terrain, paths, shore, towns, landmarks and the minimap are generated at the start of each match and baked into chunks. Every house, Pokémon Center, Poké Mart, Gym and hall is drawn by code (`islBld`), and each building's interior (walls, floor, furniture) is generated too. Only the trees, rocks and flowers come from `arena.png`.
- **The 3D view (`js/hd2d.js`):** builds its ground from the same baked chunks, raises each building from its 2D wall art with a pitched roof and a shingle texture drawn by code, stands the `arena.png` scenery up as cards, and flies a code-built airship, until ripped models in `assets/models/` replace them.
- **The airship, storm ring, loot balls, HUD, menus and results card:** drawn on the canvas with code.
- **Sound effects:** synthesized with the Web Audio API (`tone`, `tn`, `zap`). They are the fallback for any move without a PMD Origins sound, and the voice of the UI.
- **Fonts:** none are downloaded; the page uses the system UI font.

## What rebuilds what

| Script | Produces |
|---|---|
| `tools/import_gen5_trainers.py` (+ `tools/gen5_manifest.json`) | `trainers/` from the Gen 5 sheet, which has to be downloaded by hand: The Spriters Resource blocks scripted downloads |
| `tools/cross/build.py` (+ `cross.json`, `contact.py`, `cutframes.py`) | `cross/` and the crossover roster rows in `index.html` |
| `tools/build_br_moves.py` | The Royale learnsets and TM tables in `index.html` |
| `tools/build_br_items.py` | `assets/br_items.png` |
| `tools/efk_export.py` | `assets/efk/` |
| `tools/pixelfx_bundle.mjs` | `assets/vendor/pixelfx/pixelfx.min.js` |
| `tools/three_bundle.mjs` | `assets/vendor/three/three.hd2d.min.js`, with only the Three.js parts `js/hd2d.js` imports (run it from a folder with `three@0.187.0` and `esbuild` installed, after changing that import list) |
| `tools/models/import_models.py` (+ a map you write) | `assets/models/*.glb` and `models.json` from ripped .dae, .obj, .gltf or .glb files (needs `pip install trimesh pycollada`) |
| `tools/sfx/import_sfx.py` (+ a map you write) | `assets/sfx/*.wav` and `sfx.json` from ripped .wav, .ogg, .mp3 or .flac files (needs ffmpeg) |
| `tools/import_trainers.py`, `tools/polish_trainers.py` | Superseded: they built the earlier Gen 3 (pokeemerald) trainer set. Kept for reference |

## Adding the ripped models and sounds

The Models Resource and The Sounds Resource refuse scripted downloads, so the rips are fetched by hand and uploaded to an `incoming/` folder on the working branch (`incoming/models/`, `incoming/sfx/`, unzipped or not).

- **Models:** `python3 -I tools/models/import_models.py --list incoming/models` lists each file with its size, triangle count and whether its textures were found. Then a map (`tools/models/map.json`) says which file stands in for what: a scenery key from `ATL` in `index.html` (`sv_tree1`…`sv_tree4`, `cp_tree1`…`cp_tree3`, `cp_lantern`, `cp_statue`, rocks and the rest), `bld:<kind>` for a building (`bld:center`, `bld:mart`, `bld:gym`, `bld:house`…) or `ship` for the airship, with its up axis, its turn (yaw) and, for a building, `"anchor": "front"`. Running the script with the map writes the `.glb` files and `models.json`. The game fits each model to the width of what it replaces, so the rip's units do not matter, and several files under one key are picked from per spot.
- **Sounds:** `python3 -I tools/sfx/import_sfx.py --list incoming/sfx` lists each file and its length. A map (`tools/sfx/map.json`) gives the files for each of the game's sound names (`pick`, `swap`, `recall`, `ball`, `bounce`, `tick`, `ko`, `hit`, `heavy`, `block`, `status`, `dash`, `dig`, `swing`, `charge`, `shot`, `pew`, `beam`, `boom`, `ult`); the script trims, levels and converts them to short mono WAVs (WAV, because it decodes in every browser with no delay before the sound) and writes `sfx.json`. A move with a PMD Origins sound keeps that sound.
- The rips are data from unknown hands: the scripts only parse them, and are run with `python3 -I`. `incoming/` is deleted once its files are converted.

## Where credits are shown

The in-game Credits sheet (Settings → Credits) and the README credit every source above. The crossover fighters' folders each have a `credits.txt`, and Pokémon pages show their sprite artists.

## Known gaps

- Eight moves the Royale added (Supersonic, Confuse Ray, Rock Throw, Low Kick, Poison Sting, Mud-Slap, Lick, Absorb) have no Essentials animation and no PMD Origins sound, so they use the game's drawn effect and a synthesized sound. Hyper Beam and Solar Beam have the same drawn effect by design.
- The crossover fighters have no cries.
- The Gen 5 trainer sheet cannot be downloaded by script, so rebuilding `trainers/` needs it fetched by hand.
- `assets/models/` and `assets/sfx/` are empty until the rips are supplied by hand (see above). Until then the 3D view uses its code-built buildings and the drawn scenery, and the sound effects stay synthesized.
- The Cainos, King Master and xDeviruchi files are cropped or re-encoded for the game, but anyone can still copy them from this public repo; [HOSTING.md](HOSTING.md) lists the options.
