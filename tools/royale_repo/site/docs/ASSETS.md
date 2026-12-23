# Where everything in the game comes from

Every picture, sound and table the game uses, with its source, its licence and what rebuilds it. [HOSTING.md](HOSTING.md) has the bandwidth side.

The game is an unofficial, non-commercial fan project. Sprites, cries and move sounds load live from other people's public archives and stay in the browser for 30 days, so this repository itself holds only about 15 MB.

```
index.html ──loads live──► PMD SpriteCollab (sprites, portraits)      raw.githubusercontent.com
           │              PokéAPI cries (Pokémon cries)
           │              PMD Origins DumpAsset (move sounds, move effects)
           │              Pokémon Showdown client (shots, with MOVE ART: CLASSIC)
           ├─loads from this repository──► assets/  trainers/
           └─runs on the page────────────► code-drawn ground, buildings, HUD, sound effects, pixel effects
```

Every download goes through `getAsset()` in `js/core/assets.js`. The base addresses can be changed from the address bar (`?sc=`, `?cry=`, `?mv=`, `?mfx=`, `?sd=`, `?art=`) for hosting them yourself.

## Loaded live (nothing stored here)

| What | Used for | Source | Licence or status |
|---|---|---|---|
| Pokémon sprite sheets, portraits and credit lines | Every Pokémon, on the island and on the cards. Shiny colours and Mega forms come from the same place (`sprite/NNNN/0000/0001/`, `sprite/NNNN/FFFF/`) | [PMD Sprite Collab](https://github.com/PMDCollab/SpriteCollab) | CC BY-NC 4.0 for the fan art; entries credited CHUNSOFT are official Mystery Dungeon sprites |
| Pokémon cries | When one comes out, is caught, evolves or faints, and when the raid lands | [PokéAPI cries](https://github.com/PokeAPI/cries) | Official game audio, Nintendo / Creatures / GAME FREAK |
| Move sounds | The cast and hit sounds of the moves that have one; the rest are synthesized. Which sound each move plays is PMD Origins' own data, built into `js/core/sound.js` as `MSND` | [PMD Origins asset archive](https://github.com/audinowho/DumpAsset) (`Content/Sound/Battle/`) | Official game audio |
| Move effects | The cast, flight, stream, beam, strike, blast and hit effects of the moves, as PMD Origins plays them, built into `js/core/movefx.js` as `MFX` | [PMD Origins asset archive](https://github.com/audinowho/DumpAsset) (`Content/Particle/*.dir`, `Content/Beam/*.beam`) | Official game graphics (Pokémon Mystery Dungeon) |
| Shot sprites (rocks, leaves, icicles, feathers, petals) | Only with MOVE ART: CLASSIC | [Pokémon Showdown client](https://github.com/smogon/pokemon-showdown-client) (`play.pokemonshowdown.com/fx/`) | Mostly taken from the official games |

## Stored in this repository

| Where | What | Source | Licence or status |
|---|---|---|---|
| `trainers/` | The 26 trainers' overworld sprites. The faces in the rings on the cards, name plates and news are cut from them by the game (`trFace` in `js/royale/trainers.js`) | Gen 4 sheets from The Spriters Resource: 7 classes from Pokémon HeartGold/SoulSilver (ripped by Dragoon), 19 from Pokémon Platinum (ripped by spaceemotion). [trainers/README.md](../trainers/README.md) | Official game sprites, no licence |
| `assets/arena.png` | The island's trees and boulders (the `hg_` keys of `ATL` in `js/core/assets.js`), the towns' street furniture (`tw_`), our own grass tuft, and the barrels and crates in the towns. The rest of the sheet is Pokémon Arena's scenery, which this game does not draw | Trees and boulders: Pokémon HeartGold/SoulSilver's Route 29, New Bark Town and Olivine City textures, ripped by Kuramapika1 for [The Models Resource](https://www.models-resource.com). Street furniture: drawn for this game with [sprite-gen](https://github.com/aldegad/sprite-gen)'s pixel-draw, and fences and a hedge drawn by hand. Barrels, crates and the other scenery: [Serene Village](https://limezu.itch.io/serenevillagerevamped) by LimeZu and [Pixel Art Top Down Basic](https://cainos.itch.io/pixel-art-top-down-basic) by Cainos | Official game textures (HGSS); CC BY 4.0 (LimeZu); free use, no redistribution of the pack (Cainos) |
| `assets/br_items.png` | The item icons: Poké Balls, potions, drinks, vitamins, stones, Rare Candy, Link Cable, Key Stone, TMs, held items | Official item sprites from [PokeAPI/sprites](https://github.com/PokeAPI/sprites) | Official art, Nintendo / Creatures / GAME FREAK |
| `assets/music/` | Eight tracks: town, two battle, two decisive, final, victory, defeat (8 MB) | [16-Bit Fantasy & Adventure](https://xdeviruchi.itch.io/16-bit-fantasy-adventure-music-pack) by Marllon Silva (xDeviruchi), cut at his loop points and re-encoded | Free to use with credit; no redistribution of the pack as it is |
| `assets/sfx/` | 38 short sound effects (1.1 MB): balls, hits by effectiveness, conditions, doors, level-ups, items, menus and the rest. `sfx.json` says which file plays for which sound | [Pokémon Emerald sound effects](https://sounds.spriters-resource.com/game_boy_advance/pokemonemerald/asset/397734/), ripped by iteachvader, and two [HeartGold/SoulSilver jingles](https://sounds.spriters-resource.com/ds_dsi/pokemonheartgoldsoulsilver/asset/393812/), ripped by spaceemotion. Which sound goes with what is Emerald's own choice, from pret/pokeemerald's code (`tools/sfx/map.json`) | Official game audio, no licence |
| `assets/efk/` | GPU effects for heals, level-ups, Protect and the biggest moments | Sample effects from the [Effekseer](https://effekseer.github.io) editor by NextSoft, tktk, AndrewFM, Pierre and the Effekseer project. [assets/efk/README.md](../assets/efk/README.md) | CC0, credit asked |
| `assets/vendor/effekseer/` | The runtime that plays them (EffekseerForWebGL 1.80.8) | Effekseer | MIT |
| `assets/vendor/pixelfx/` | Code-drawn pixel effects: conditions, speed, pick-ups, level-ups, heals, faints, confetti | [pixelfx](https://github.com/patch-gg/pixelfx) by Patch, parts adapted from Hugo Duprez's Sprite Fusion VFX | MIT. NOTICE.md sits beside it |
| `assets/vendor/peerjs.min.js` | Rooms and connections between browsers | [PeerJS](https://peerjs.com) 1.5.5 | MIT |
| `assets/lobby/` | The pictures on the start screen and the one shown with a shared link | Screenshots of the game (`tools/lobby_pictures.js`). They show the sprites, trainers and trees credited above | As those |
| `assets/icons/` | The app icon | Drawn by `tools/make_icons.py` for this game | Ours |

## Data in the code

| What | Source |
|---|---|
| Types, the type chart, base stats and moves (`DATA` in `js/core/data.js`) | [PokéAPI](https://pokeapi.co) |
| Level-up learnsets, and the 40 TMs and HMs with who can learn them (`BR_LEARN`, `BR_TMS` in `js/royale/items.js`) | PokéAPI's FireRed/LeafGreen data, with 158 level-up moves from its data on later games |
| Mega forms (`MEGA_T` in `js/core/mega.js`) | PokéAPI, and Sprite Collab's list of forms |
| Rules borrowed from the games | The Gen 3/4 catch formula with its wobbles, Gen 5's scaled experience formula |
| The rest of the design | Ours: [GAME.md](GAME.md) |

## Made by code on the page (no files)

- **The island:** ground, paths, shore, towns, landmarks and the minimap are generated at the start of each match and baked into chunks. Every house, Center, Mart, Gym and hall is drawn by code (`islBld`), and so is each room. The ground is painted texel by texel by `GRD` (`js/royale/ground.js`) from our own colour ramps and hand-drawn stamps.
- **The towns:** each town's layout, colours, paving and landmark come from a theme per Kanto namesake (`ISL_THEME`). The layouts are generated, not copied from any game's map.
- **The stacked view:** every model is built and lit by code (`js/royale/stacked.js`). The airship's comes from a drawing made with sprite-gen's pixel-draw, kept in `tools/airship/`; the sea's crests and the surf from two more, in `tools/sea/` and `tools/surf/`. The tool was run; none of its code is in the game.
- **The storm, item balls, HUD, screens and the result card** are drawn on the canvas.
- **Sound effects** for the dashes, swings, shots, beams and blasts of moves without a sound of their own are synthesized with the Web Audio API.
- **Fonts:** none are downloaded; the page uses the system's.

## What rebuilds what

| Script | Produces |
|---|---|
| `tools/import_gen4_trainers.py` (+ `gen4_manifest.json`) | `trainers/`, from two sheets that have to be downloaded by hand |
| `tools/build_br_moves.py` | The learnsets and TM tables in `js/royale/items.js` |
| `tools/build_br_items.py` | `assets/br_items.png` |
| `tools/pmdfx/build_mfx.py` | The move effect tables in `js/core/movefx.js`, from a checkout of audinowho/DumpAsset |
| `tools/sfx/import_sfx.py` (+ `map.json`) | `assets/sfx/`, from ripped sound files |
| `tools/hgss/build_hgss_strip.py`, `tools/ground/grid_sprites.py`, `tools/town/town_sprites.py` | The strips of `assets/arena.png` and their names in `ATL`, in this order |
| `tools/efk_export.py` | `assets/efk/` |
| `tools/pixelfx_bundle.mjs` | `assets/vendor/pixelfx/pixelfx.min.js` |
| `tools/lobby_pictures.js` | `assets/lobby/` |
| `tools/make_icons.py` | `assets/icons/` |
| `tools/import_gen5_trainers.py`, `tools/import_trainers.py`, `tools/polish_trainers.py` | Superseded: they built earlier sets of trainers. Kept for reference |

A script that writes into `js/core/` changes shared code: make that change in Pokémon Arena and bring it over ([CODE.md](CODE.md)).

**Adding ripped sounds.** Put the files in a folder outside the repository, `python3 -I tools/sfx/import_sfx.py --list <folder>` lists them with their lengths, and `tools/sfx/map.json` gives the files for each of the game's sound names; the script's header says when each plays. Rips are data from unknown hands: the script only parses them, and is run with `python3 -I`.

## Where credits are shown

Settings → Credits in the game names every source above. Each Pokémon's page in the field guide names the artists of its sprites.

## Known gaps

- The two trainer sheets can't be downloaded by script, so rebuilding `trainers/` needs them fetched by hand.
- Gen 4 draws swimmers only in the water, so the two Swimmers are stand-ins, and it has no Hex Maniac: she is a hooded HGSS character with long dark hair.
- Six newer moves are not in PMD Origins, and PMD has nothing for some parts of others (Aeroblast's beam, Earthquake's quake), so a drawn effect plays there.
- `js/core/` can draw the HeartGold/SoulSilver walking Pokémon in place of Sprite Collab's (`BR_OW` in `js/royale/trainers.js`), but their sheets are not in this repository. Pokémon Arena has them in `assets/ow/`.
- The Cainos and xDeviruchi files are cropped or re-encoded for the game, but anyone can still copy them from a public repository; [HOSTING.md](HOSTING.md) lists the choices.
