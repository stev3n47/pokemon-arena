# What this project is, and where everything in it comes from

Written 14 December 2026 for version 1.25.0 and brought up to date on 28 December 2026 for 1.132.0, when the Royale left (it is a game of its own now, stev3n47/IsleMon: [ROYALE_SPLIT.md](ROYALE_SPLIT.md)). [HOSTING.md](HOSTING.md) has the licence and bandwidth detail; this page is the map.

## The project

Pokémon Arena is an unofficial, non-commercial fan game that runs in the browser: one page, `index.html`, with its code in `js/` and its styles in `css/` (no build step, no framework). It is served by GitHub Pages straight from `main` at `https://stev3n47.github.io/pokemon-arena/`. Everything else is either a file the page loads (art, music, effects) or a script that rebuilds one of those files.

It has two modes:

- **Battle:** real-time 3 v 3 Pokémon fights in a top-down arena against the computer, with a trainer ladder, a snake draft and 963 Pokémon plus 115 crossover fighters from other games.
- **Online battle:** 1v1 over WebRTC. The two browsers talk directly; a free public broker only introduces them ([WEBRTC_MULTIPLAYER.md](WEBRTC_MULTIPLAYER.md)).

Because the sprites, cries and move sounds are loaded live from other people's public GitHub archives and cached in the browser for 30 days, the repo itself holds only about 20 MB of game files (plus 134 MB of crossover source art in `assets/roster/`, which the game does not load).

## How the pieces fit together

```
index.html ──loads live──► PMD SpriteCollab (sprites, portraits)      raw.githubusercontent.com
           │              PokéAPI cries (Pokémon cries)
           │              PMD Origins DumpAsset (move sounds, move effects)
           │              Essentials Gen 9 pack (move animations, Move effects: Classic)
           │              Pokémon Showdown client (effect sprites)
           ├─loads from this repo──► assets/  cross/
           │                          assets/sfx/ (ripped Emerald/HGSS sounds)
           │                          assets/ow/ (HGSS walking Pokémon: the crowd)
           └─runs on the page─────► code-drawn arenas, menus, HUD, sound effects, pixel effects
```

Every download goes through `getAsset()`, which keeps a copy in the browser's Cache Storage for 30 days. The base URLs can be overridden from the address bar (`?sc=`, `?cry=`, `?mv=`, `?sd=`, `?ess=`, `?art=`) for self-hosting; see [HOSTING.md](HOSTING.md).

## Where each kind of asset comes from

### Loaded live from other projects (nothing stored here)

| What | Used for | Source | Licence / status |
|---|---|---|---|
| Pokémon sprite sheets, portraits and credit lines (963 Pokémon) | Every Pokémon in every mode. PMD-style 8-direction chibi art, Gen 1–9 species | [PMD Sprite Collab](https://github.com/PMDCollab/SpriteCollab) (`sprite/NNNN/*-Anim.png`, `portrait/NNNN/Normal.png`; Mega forms, since 1.126.0, in `sprite/NNNN/FFFF/`, where FFFF is the form's number there). Since 1.138.0 each move's own pose, and the frame timings and head marks beside them (`AnimData.xml`, `*-Offsets.png`), for `js/battle/poses.js` | CC BY-NC 4.0 for the fan art; entries credited CHUNSOFT are official Mystery Dungeon sprites |
| Pokémon cries | Cries in battle (come out, evolve, faint) | [PokéAPI cries](https://github.com/PokeAPI/cries) (`cries/pokemon/latest/N.ogg`; the Mega forms' own cries are numbers from 10034) | Official game audio, Nintendo / Creatures / GAME FREAK |
| Move sounds | The hit and cast sound of 330 of the 399 moves; the rest are synthesized | [PMD Origins asset archive](https://github.com/audinowho/DumpAsset) (`Content/Sound/Battle/`); which sound each move plays is PMD Origins' own data, built into `js/core/sound.js` as `MSND` | Official game audio |
| Move effects | What every move and basic attack shows as it is readied, thrown, swung and landed (since 1.133.0, `js/battle/attacks.js`). Beams are built from the `Content/Beam` sheets (`js/battle/beams.js`, since 1.137.0; the game painted them before) | [PMD Origins asset archive](https://github.com/audinowho/DumpAsset) (`Content/Particle/*.dir`, `Content/Beam/*.beam`: 398 files). Which effects each move plays is PMD Origins' own data (`Data/Skill/`), gone over by hand in the sibling project PokeRift, in `js/battle/attackart.js`. The older table, `MFX` in `js/core/movefx.js`, built by `tools/pmdfx/build_mfx.py`, plays where a file hasn't arrived | Official game graphics (Pokémon Mystery Dungeon) |
| Move animations (Move effects: Classic) | 378 of 399 moves: 75 have their own animation, 303 borrow a close match, often recoloured | [Pokémon Essentials Gen 9 animation pack](https://github.com/HazyCrazy/Essen-V22-Gen9-Animation-Pack) | Many graphics come from the official games |
| Effect sprites (orbs, rocks, leaves, hits, lightning, the thrown Poké Ball) | Move effects, with that setting on Classic; sending out and recalling always | [Pokémon Showdown client](https://github.com/smogon/pokemon-showdown-client) (`play.pokemonshowdown.com/fx/`) | Mostly taken from the official games |

### Stored in this repo

| Where | What | Source | Licence / status |
|---|---|---|---|
| `cross/` | 115 crossover fighters, 1,035 files (about 4.5 MB): 71 from Jump Ultimate Stars (Goku, Naruto, Luffy, Ichigo...), 28 from Street Fighter Alpha 3, 11 from Sonic Battle, Mega Man, Proto Man, Bass and Duo from Mega Man: The Power Fighters, Zero from Mega Man Zero | Fan rips from The Spriters Resource and Sprites INC, cut by `tools/cross/build.py` from `assets/roster/`. Move names: [CROSSOVER_MOVES.md](CROSSOVER_MOVES.md) | Fan rips of commercial games, no licence |
| `assets/arena.png` | Rows 0 to 248: trees, rocks, flowers, bushes, ruins, crates and chests for the 1v1 arenas (and an animated sea tile that nothing draws since 1.119.0), and the barrels and crates in the island's towns. Under them (the `hg_` keys of `ATL`): the island's trees and boulders, and our own grass tuft (drawn by `tools/ground/grid_sprites.py` since 1.40.0). HGSS's ground tiles and flowers are still in the strip but no longer drawn. Under that (since 1.46.0, rows 315 to 348, the `tw_` keys): the towns' street furniture, built by `tools/town/town_sprites.py` | The top: cropped from [Serene Village](https://limezu.itch.io/serenevillagerevamped) by LimeZu and [Pixel Art Top Down Basic](https://cainos.itch.io/pixel-art-top-down-basic) by Cainos. The strip: Pokémon HeartGold/SoulSilver's Route 29, New Bark Town and Olivine City map textures, ripped by Kuramapika1 for [The Models Resource](https://www.models-resource.com), packed by `tools/hgss/build_hgss_strip.py`. The street furniture: drawings made for this game with sprite-gen's pixel-draw ([aldegad/sprite-gen](https://github.com/aldegad/sprite-gen)), and fences and a hedge drawn by hand | CC BY 4.0 (LimeZu); free use, no redistribution of the packs (Cainos); official game textures, Nintendo / Creatures / GAME FREAK (the strip) |
| `assets/vfx.png` | Fire and water slashes, fireball, water bolt, fire pillar, geyser | [Blazing Arsenal](https://tiny-world-king-master.itch.io/blazing-arsenal-fire-vfx-icon-pack) and [Tidal Arsenal](https://tiny-world-king-master.itch.io/tidal-arsenal-water-vfx-icon-pack) by King Master | Free use, no redistribution of the packs |
| `assets/critters.png` | The wild critters that wander into 1v1 arenas (slimes, bats, rats, beetles...). | [Pixemith Free Monster Pack](https://arslaneren-dev.itch.io/free-pixel-monster-pack) | CC0 |
| `assets/items.png` | Icons for the 1v1 held items and pick-ups | [RPG Arsenal](https://limezu.itch.io/rpg-arsenal) by LimeZu | Any use except claiming it as your own; credit asked |
| `assets/mega_stones.png` | The 41 Mega Stones (with the Red and Blue Orb and the Meteorite), one 32 px cell each, in the order of `MEGA_T` in `js/core/mega.js` (26 KB, since 1.126.0). The rainbow Mega sign is drawn by the game | Official item sprites from [PokeAPI/sprites](https://github.com/PokeAPI/sprites), packed by `tools/build_mega.py` | Official art, Nintendo / Creatures / GAME FREAK |
| `assets/crossfx.png` | The Street Fighter, Sonic and Mega Man fighters' own attacks: 61 strips (87 KB, since 1.137.0). Which fighter uses which is in `js/battle/crossart.js` | The sheets in `assets/roster/`: Street Fighter Alpha 3 and Sonic Battle from The Spriters Resource, Mega Man and Zero from Sprites INC, cut by `tools/cross/crossfx.py`. Fan rips of commercial games, no licence |
| `assets/crowd.png` | The people round Battle's arenas, in the stadium's stands since 1.118.0 and in all six since 1.119.0: 26 trainers (Gen 4 overworld sprites: Pokémon HeartGold/SoulSilver, sheet ripped by Dragoon, and Platinum, sheet ripped by spaceemotion, from The Spriters Resource), the same 26 in other clothes, and 26 small Pokémon, standing, in four facings (48 KB) | IsleMon's `trainers/` and `assets/ow/pokemon/` (below), packed by `tools/build_crowd.py`, which also changes the colours of the second set's clothes | As those two |
| `assets/fonts/arena-dot.woff2` | The game's own letters, "Arena Dot": 92 signs drawn dot by dot for the menus and a battle's screen (2 KB, since 1.131.0). The same letters are drawn on the canvas from `BX_LET` in `js/battle/pixel.js` | Drawn for this project in `tools/font/letters.txt` | Made for this project |
| `assets/music/` | Eight tracks (town, two battle, two decisive, final, victory, defeat), about 8 MB | [16-Bit Fantasy & Adventure](https://xdeviruchi.itch.io/16-bit-fantasy-adventure-music-pack) by Marllon Silva (xDeviruchi), cut at his loop points and re-encoded | Free to use with credit; no redistribution of the pack as it is |
| `assets/efk/` | GPU effects for ultimates, Protect, heals and KOs | CC0 sample effects from the [Effekseer](https://effekseer.github.io) editor by NextSoft, tktk, AndrewFM, Pierre and the Effekseer project. [assets/efk/README.md](../assets/efk/README.md) | CC0, credit asked |
| `assets/vendor/effekseer/` | The runtime that plays them (EffekseerForWebGL 1.80.8) | Effekseer | MIT |
| `assets/vendor/pixelfx/` | 32 code-drawn pixel effects: statuses, speed, pickups, level-ups, heals, faints, confetti, and the crossover fighters' attacks with Move effects on Classic | [pixelfx](https://github.com/patch-gg/pixelfx) by Patch, parts adapted from Hugo Duprez's Sprite Fusion VFX, bundled by `tools/pixelfx_bundle.mjs` | MIT. NOTICE.md sits beside it |
| `assets/sfx/` | 37 ripped sound effects (1.1 MB of WAV) for 44 of the game's sounds: Poké Ball throw, draw-in, two bounces, shake, catch click, break-out, send-out and recall; hits by effectiveness (normal, super effective, not very effective); the five status conditions and confusion; Protect; Knock Off; charging; digging; the ultimate banner; fainting; menus, refusals and target lock; the drop and the landing; walls cracking and falling; doors in and out; storm damage; level-ups; using an item; Teleport; picking up an item ball; a heal mat. Each plays what Emerald plays for the same thing, from pret/pokeemerald's battle, menu and field code (`tools/sfx/map.json` names the files). `sfx.json` says which file plays for which sound | [Pokémon Emerald Sound Effects](https://sounds.spriters-resource.com/game_boy_advance/pokemonemerald/asset/397734/) ripped by iteachvader (files named by their ID in pret/pokeemerald's `songs.h`: `SE_SELECT`, `SE_FAILURE`, `SE_M_LOCK_ON`, `SE_BALL_THROW`, `SE_BALL_TRADE`, `SE_BALL_BOUNCE_1`, `SE_BALL_BOUNCE_2`, `SE_BALL`, `SE_RG_BALL_CLICK`, `SE_BALL_OPEN`, `SE_EFFECTIVE`, `SE_SUPER_EFFECTIVE`, `SE_NOT_EFFECTIVE`, `SE_FAINT`, `SE_M_REFLECT`, `SE_M_VITAL_THROW`, `SE_M_CHARGE`, `SE_M_DIG`, `SE_MUGSHOT`, `SE_M_THUNDERBOLT2`, `SE_M_SNORE`, `SE_M_ICY_WIND`, `SE_M_FLAME_WHEEL`, `SE_M_TOXIC`, `SE_M_DIZZY_PUNCH`, `SE_FIELD_POISON`, `SE_FALL`, `SE_M_STRENGTH`, `SE_WALL_HIT`, `SE_M_ROCK_THROW`, `SE_DOOR`, `SE_EXIT`, `SE_EXP_MAX`, `SE_USE_ITEM`, `SE_M_TELEPORT`), and HGSS's item and recovery jingles (`menu_get`, `recovery`) from [HeartGold/SoulSilver Miscellaneous Sound Effects](https://sounds.spriters-resource.com/ds_dsi/pokemonheartgoldsoulsilver/asset/393812/) ripped by spaceemotion. Converted by `tools/sfx/import_sfx.py` | Official game audio, no licence |
| `assets/ow/pokemon/` | 151 sheets (345 KB of PNG), one for each Pokémon from #1 to #151: the two steps of its walk in eight facings (the diagonals repeat the side views), plus `index.json`. Battle's spectators are drawn from them (since 1.33.0), and so are the small Pokémon in `assets/crowd.png` | Pokémon HeartGold/SoulSilver's overworld sprites, from [veekun](https://veekun.com/dex/downloads)'s `overworld.tar.gz`, cut by `tools/ow/import_hgss_overworld.py` | Official game sprites, Nintendo / Creatures / GAME FREAK. Credited in game and in the README |
| `assets/vendor/peerjs.min.js` | WebRTC room codes and connections for online battle | [PeerJS](https://peerjs.com) 1.5.5 | MIT |
| `assets/roster/` | Source sheets for the crossover fighters, plus art, sound effects and League of Legends icons the game does **not** load. Shared with the sibling project PokeRift | The Spriters Resource, Sprites INC, CommunityDragon. [assets/roster/README.md](../assets/roster/README.md) | Fan rips; the League icons are Riot's art, free for non-commercial fan projects under its Legal Jibber Jabber policy |

### Data embedded in the code

| What | Source |
|---|---|
| Types, the 18-type chart, base stats, and 399 moves for 963 Pokémon (`DATA`) | [PokéAPI](https://pokeapi.co) |
| Who evolves into whom, for Evolution battles (`EVO_A`, `EVO_B`: 452 links in 1.2 KB) | [PokéAPI](https://pokeapi.co)'s species list |
| Rules borrowed from the games | The Gen 3/4 catch formula (with wobbles), Gen 5's scaled experience formula |
| Crossover fighters' stats, moves and move names | `tools/cross/cross.json`, written in by `tools/cross/build.py` |

### Made by code on the page (no files)

- **The face-off, the winning blow, the result card and its medals, the pictures on the move buttons and in How to play (since 1.135.0):** `js/battle/finale.js`, `js/battle/moveicon.js` and `js/battle/panels.js`, from the art listed above. No new art files.
- **What attacks leave on the ground (since 1.134.0):** pools, ice, broken ground, tracks, embers, leaves, stones and shards, and the dust and rubble in the air: `js/battle/marks.js`. The swimmers, crystals and spotlights are in `js/battle/alive.js`.
- **The pick screen's stage, its icons, the thumbnails, the frames, and a battle's grass, flowers, birds, butterflies, fish, aiming marks, danger rings, puddles and fires (since 1.131.0):** `js/battle/stage.js`, `js/battle/alive.js`, `js/battle/pixel.js` and `css/look.css`.
- **Battle's arenas (the stadium since 1.118.0, the other five since 1.119.0):** the fields, with everything built round them (stage, stands, ledge, pier, columns, snowbanks, walls, steps), are painted pixel by pixel in `js/battle/arenas.js`, from our own colour ramps, by one painter each (`bakeStad`, `bakeForest`, `bakePier`, `bakeVolcano`, `bakeIce`, `bakeRuins`) on a shared kit (the `ap` functions). The palms, parasols and boats are drawn by code too; the trees, rocks, flowers, bushes and statues come from `assets/arena.png`. The water and the lava are two patterns made by `fluBuild`. The light board's letters are a 5 x 7 dot font made for it (`FNT_B`). The people are pictures (`assets/crowd.png`).
- **Sound effects:** synthesized with the Web Audio API (`tone`, `tn`, `zap`) for the dashes, swings, shots, beams and blasts of moves without a PMD Origins sound, and for beam ticks. The others are the ripped files in `assets/sfx/`, with the synthesized sound playing until a file has loaded (each sound added since 1.25.0 falls back on the nearest older one, `SFX_FB` in `js/core/sound.js`).
- **Fonts:** our own Arena Dot (`assets/fonts/`) for titles, buttons and a battle's screen; everything else is the system UI font.

## What rebuilds what

| Script | Produces |
|---|---|
| `tools/cross/build.py` (+ `cross.json`, `contact.py`, `cutframes.py`) | `cross/` and the crossover roster rows in `js/battle/cross.js` |
| `tools/cross/crossfx.py` | `assets/crossfx.png` and `MX_AT` in `js/battle/crossart.js`, from the sheets in `assets/roster/` (`python3 tools/cross/crossfx.py`; needs Pillow and numpy) |
| `tools/font/build.py` (+ `tools/font/letters.txt`) | `assets/fonts/arena-dot.woff2` and `BX_LET` in `js/battle/pixel.js` (`python3 tools/font/build.py`; needs fonttools and brotli) |
| `tools/build_crowd.py` | `assets/crowd.png` (`python3 tools/build_crowd.py <a checkout of IsleMon>`, for the trainers; needs Pillow) |
| `tools/efk_export.py` | `assets/efk/` |
| `tools/pixelfx_bundle.mjs` | `assets/vendor/pixelfx/pixelfx.min.js` |
| `tools/pmdfx/build_mfx.py` | The `MFX_F` and `MFX` tables in `js/core/movefx.js` (which Mystery Dungeon effects each move plays, and the size and facings of each file), from a checkout of [audinowho/DumpAsset](https://github.com/audinowho/DumpAsset) holding `Data/Skill`, `Content/Particle` and `Content/Beam` (`python3 -I tools/pmdfx/build_mfx.py --dump <checkout>`; `--check` prints it without writing; standard library only). The graphics are not copied |
| `tools/sfx/import_sfx.py` (+ `tools/sfx/map.json`) | `assets/sfx/*.wav` and `sfx.json` from ripped .wav, .ogg, .mp3 or .flac files (needs ffmpeg) |
| `tools/hgss/build_hgss_strip.py` | The HGSS strip under `assets/arena.png` and the `hg_` entries of the `ATL` table in `js/core/assets.js`, from the HGSS map rips' texture files (`python3 -I tools/hgss/build_hgss_strip.py <folder>`; needs Pillow). The LimeZu and Cainos rows above it are kept as they are |
| `tools/town/town_sprites.py` (+ `tools/town/*-grid.txt`) | The towns' street furniture strip under `assets/arena.png` and the `tw_` entries of `ATL` (`python3 tools/town/town_sprites.py`; needs Pillow). `build_hgss_strip.py` rebuilds the atlas without this strip, so run this after it |
| `tools/ow/import_hgss_overworld.py` | `assets/ow/pokemon/` from veekun's overworld pack (`python3 -I tools/ow/import_hgss_overworld.py <pack>/pokemon/overworld`, optionally with a first and last number; needs Pillow) |

## Adding ripped sounds

The Sounds Resource refuses scripted downloads, so the rips are fetched by hand and uploaded to an `incoming/` folder on a branch of their own (`incoming/sfx/emerald`, ...), with `incoming/SOURCES.md` giving each zip's page and ripper. They are unzipped next to themselves with UTF-8 names (`LC_ALL=C.UTF-8 unzip -q -o "$f" -d "${f%.zip}"`: without it an é in a file name comes out as `#U00e9` and the paths in the map no longer match). The converted files and the map are committed; the zips are not.

- **Sounds:** `python3 -I tools/sfx/import_sfx.py --list incoming/sfx` lists each file and its length. A map (`tools/sfx/map.json`) gives the files for each of the game's sound names (`pick`, `cursor`, `deny`, `swap`, `recall`, `ball`, `bounce`, `bounce2`, `tick`, `ko`, `hit`, `heavy`, `super`, `weak`, `block`, `knock`, `status`, `st1` to `st6`, `conf`, `dash`, `dig`, `swing`, `charge`, `shot`, `pew`, `beam`, `boom`, `ult`, `storm`, `fall`, `land`, `crack`, `smash`, and IsleMon's `throw`, `ballin`, `wobble`, `caught`, `breakout`, `lock`, `unlock`, `door`, `exit`, `lvl`, `item`, `heal`, `use`, `warp`, `shiny`; the script's header says when each plays); the script trims, levels and converts them to short mono WAVs (WAV, because it decodes in every browser with no delay before the sound), writes a file used by several names once, and writes `sfx.json`. A move with a PMD Origins sound keeps that sound.
- The rips are data from unknown hands: the script only parses them, and is run with `python3 -I`.
- Uploaded and left unused: the HGSS and BW attack sound packs (the moves already have PMD Origins sounds). BW's general sound pack (about 140 MB) was not needed: Emerald's pack covers the balls, hits, fainting and menus. The HGSS and BW map models that were uploaded drew the 3D view's buildings until 1.106.0, when the 3D view was taken out, and are no longer in the repo.

## Where credits are shown

The in-game Credits sheet (Settings → Credits) and the README credit every source above. The crossover fighters' folders each have a `credits.txt`, and Pokémon pages show their sprite artists.

## Known gaps

- Eight moves (Supersonic, Confuse Ray, Rock Throw, Low Kick, Poison Sting, Mud-Slap, Lick, Absorb) have no Essentials animation and no PMD Origins sound, so with Move effects: Classic they use the game's drawn effect, and they always use a synthesized sound. Hyper Beam and Solar Beam have the same drawn effect by design in CLASSIC.
- Mystery Dungeon effects: PMD Origins' emitters also decide how long some effects stay and how fast they fly, which the game does not read: a still image is held for 24 frames, and a short flicker loops for at least 10. Moves it has nothing for, or whose effects suit a real-time fight badly, play others of its effects, chosen by hand.
- The crossover fighters have no cries.
- The Cainos, King Master and xDeviruchi files are cropped or re-encoded for the game, but anyone can still copy them from this public repo; [HOSTING.md](HOSTING.md) lists the options.
