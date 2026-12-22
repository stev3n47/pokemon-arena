# Hosting and bandwidth

Notes from December 2026 (sizes checked 22 December, version 1.128.0) on where the game is served from and what would change if it moved. [ASSETS.md](ASSETS.md) lists every asset and its source.

## How it works today

- This repo holds the page (`index.html`, 38 KB), its code and styles (`js/` and `css/`: 65 files, 1.8 MB, roughly 660 KB compressed in transit), `sw.js` (the service worker that lets the game start offline; how it works is in `js/core/worker.js`), six art atlases in `assets/` (`arena.png` 100 KB, `vfx.png` 60 KB, `critters.png` 21 KB, `items.png` 6 KB, `br_items.png` 19 KB, `mega_stones.png` 26 KB), the Royale's 26 trainer sprite folders in `trainers/` (about 170 KB) and eight music tracks in `assets/music/` (8.5 MB in all). GitHub Pages serves it at `https://stev3n47.github.io/pokemon-arena/`.
- Sprites, portraits and credits load live from `raw.githubusercontent.com/PMDCollab/SpriteCollab`.
- Pokémon cries load live from `raw.githubusercontent.com/PokeAPI/cries`.
- Move sounds load live from `raw.githubusercontent.com/audinowho/DumpAsset` (`Content/Sound/Battle/`). Which sound each move plays comes from PMD Origins' own move data and is built into `js/core/sound.js` as the `MSND` table: 330 of the game's 399 moves have one. A battle's sounds download two at a time after its sprites; until one arrives, the synthesized sound plays.
- Move effects load live from `raw.githubusercontent.com/audinowho/DumpAsset` (`Content/Particle/<name>.dir` and `Content/Beam/<name>.beam`, each a PNG behind an 8-byte header). Which effects each move plays comes from PMD Origins' own move data and is built into `js/core/movefx.js` as the `MFX` table: 338 files, 305 of the game's 399 moves with their own. A battle's effect files download three at a time after its sprites (and a Royale partner's as it joins your party); until one arrives, the drawn effect plays. With MOVE ART: CLASSIC in Settings none are fetched.
- With MOVE ART: CLASSIC, move animations load live from `raw.githubusercontent.com/HazyCrazy/Essen-V22-Gen9-Animation-Pack` (`PBS/Animations/` and `Graphics/Battle animations/`). The pack has its own animation for 75 of the game's 399 moves (`ESS_F` in `js/battle/essentials.js`). `ESS_A` maps 303 more moves to a close match from the pack, often with a hue shift or tint drawn by the game (for example Ice Punch plays Fire Punch tinted blue), so 378 moves have one. The other 21 use the game's own drawn effects: Hyper Beam and Solar Beam, and the 19 moves added for the Royale's movesets (Supersonic, Confuse Ray, Rock Throw, Low Kick, Poison Sting, Mud-Slap, Lick, Absorb, Fire Spin, Sand Tomb, Smokescreen, Leech Seed, Wrap, Bind, Heavy Slam, Magnitude, Self-Destruct, Explosion and Fury Cutter). A battle fetches only the animations of the six Pokémon in it. Animations aimed at a whole side of the field and full-screen backdrops are skipped, because they do not fit a top-down arena.
- Effect sprites (orbs, rocks, leaves, contact hits, lightning, and the Poké Ball thrown when a Pokémon is sent out or recalled) load live from `raw.githubusercontent.com/smogon/pokemon-showdown-client` (`play.pokemonshowdown.com/fx/`). With MOVE ART: MYSTERY DUNGEON (the default) the shot sprites and hit pops stand down; the Poké Ball is always used.
- The Royale's trainer portraits load live from `play.pokemonshowdown.com/sprites/trainers/<name>.png`. Unlike the other sources this address is fixed in the code (no `?` override). A failed portrait just shows the trainer's initial.
- The Royale's 26 trainer overworld sprites (Gen 4: HeartGold/SoulSilver and Platinum) are stored in `trainers/`, in the same layout as a SpriteCollab folder (`trainers/sprite/<id>/`, ids from 30001); see [trainers/README.md](../trainers/README.md).
- The 115 crossover fighters (Goku, Sonic, Mega Man, Ryu and the rest: 71 Jump Ultimate Stars characters, 28 from Street Fighter Alpha 3, 11 from Sonic Battle and 5 Mega Man ones) are the one exception to live sprites: their sheets, portraits and credits are in `cross/` in this repo (about 4.5 MB, 1035 files), in the same layout as a SpriteCollab folder (`cross/sprite/<id>/`, `cross/portrait/<id>/Normal.png`, ids from 20001). `tools/cross/build.py` cuts them from the ripped sheets in `assets/roster/` and writes the fighters' roster rows into `js/battle/cross.js`; see the README. A battle fetches only the fighters in it (about 20 to 80 KB each), with a hash of the files on the address (`CROSS_V`) so a rebuilt sheet replaces the cached copy. They have no cries.
- `assets/sfx/sfx.json` is fetched with the first sound. The sound files it lists (38 files, about 1.1 MB) download in the background after the first sound plays, and until one has arrived the synthesized sound plays. (Until 1.106.0 the Royale also had a 3D view, `js/hd2d.js` on a Three.js bundle with ripped models; it was taken out.)
- The only audio stored in this repo is the music in `assets/music/` and the ripped sound effects in `assets/sfx/`, and the only artwork the game draws besides the crossover fighters and the trainer sprites is the six atlases in `assets/` (see below). `assets/roster/` holds the crossover source sheets and other unused art; the game never loads it. Nor does it load the HGSS walking Pokémon in `assets/ow/`, unused since 1.25.0.

## The `assets/` folder

- `arena.png` holds cropped scenery from Serene Village by LimeZu and Pixel Art Top Down Basic by Cainos: trees, rocks, flowers, the animated sea, Ruins floor tiles, pillars, statues, crates and chests. Under those, a strip of Pokémon HeartGold/SoulSilver textures (ground tiles, a tree, a boulder, grass tufts, flowers), ripped by Kuramapika1 for The Models Resource, paints the Royale's island; like the other official rips in this repo, no licence covers it. The `ATL` table in `js/core/assets.js` gives each piece's rectangle. Volcano and Ice reuse the same trees and rocks, recoloured by the game as it draws them (charred trees and basalt for Volcano, frosted trees and snow-capped rocks for Ice; `atlR` in `js/battle/arenas.js`), so they need no art of their own.
- `vfx.png` holds six rows of 16 frames (100 px each) from King Master's Blazing Arsenal and Tidal Arsenal: fire and water slashes, fireball, water bolt, fire pillar and geyser.
- `critters.png` holds 16 rows of 16 px frames from the Pixemith Free Monster Pack: slimes, bats, rats, beetles, mushrooms, snakes, wisps and ghosts. Each row has idle (frames 0 to 3), move (4 to 7), hurt (8 to 10) and defeat (11 to 16). `CRK` in `js/battle/rules.js` says which rows appear in which arena.
- `items.png` holds ten 32 px icons from LimeZu's RPG Arsenal: the six held items and the four battle pick-ups, in the order of `ICON` in `js/battle/rules.js`.
- `br_items.png` holds the Royale's item icons, one 32 px cell each (Poké Balls, potions, vitamins, stones, TMs and the rest), from PokéAPI's official item sprites. `tools/build_br_items.py` builds it; it has its own version tag, `BR_IT_V`.
- `mega_stones.png` holds the Mega Stones of the 41 Pokémon that can Mega Evolve in Battle, one 32 px cell each, from PokéAPI's official item sprites. `tools/build_mega.py` builds it together with the `MEGA_T` table in `js/core/mega.js`, whose order the cells follow.
- `music/` holds eight MP3s from xDeviruchi's 16-Bit Fantasy & Adventure pack: `town` (menus), `battle1` and `battle2` (taking turns in ordinary fights), `decisive1` and `decisive2` (Hard, and ladder trainers 6 and 7), `final` (the Champion), `victory` and `defeat` (an 8 s jingle that plays once). Each looping track was cut from the pack's WAV at the composer's documented loop points (`MUS` in `js/core/sound.js` gives each loop's start and length in samples at 44.1 kHz); the last 10 ms of the loop are crossfaded into the 10 ms before the loop start so the jump back never clicks, and 0.1 s of the loop start follows the loop end so the MP3 encoder's end-of-file handling stays clear of the loop point (`MUS_TAIL`). Encoded with LAME at `-q:a 6` (about 130 kbit/s); browsers that ignore LAME's gapless header are detected by the decoded length and skip the encoder's 1105 samples of leading silence. Nothing downloads until the first tap or key press (browsers block sound before that), and each track downloads the first time it plays. The victory and defeat jingles are fetched 8 s into a battle so they are ready at the end.
- Browsers keep these files for 30 days. After changing any of them, bump `ART_V` in `js/core/assets.js` (for example `?v=2`) so returning visitors fetch the new copy; `br_items.png` has its own `BR_IT_V` (`js/royale/items.js`). The game deletes cached copies that carry an old tag a few seconds after it starts.
- If the atlases fail to load, the arenas fall back to the drawn scenery, the effects to the drawn ones, critters to plain shapes and pick-ups to coloured badges. If a music file fails, that scene is silent and the next one tries again.

### Licences of the committed art and music

- **Serene Village (LimeZu):** CC BY 4.0. Free to share and adapt with credit. The credits screen and README credit it.
- **Pixemith Free Monster Pack:** CC0 1.0 (public domain). No conditions; credited anyway.
- **Effekseer sample effects (`assets/efk/`):** CC0, as the Effekseer editor's sample readme states; it asks for credit to Effekseer and each contributor, which the credits screen and `assets/efk/README.md` give. The runtime in `assets/vendor/effekseer/` is MIT.
- **pixelfx (`assets/vendor/pixelfx/`):** MIT (Patch; Hugo Duprez for the Sprite Fusion parts; rehan-remade for Hollow Crown's timing). The effects are drawn by code, so the art is MIT too. Its LICENSE and NOTICE.md sit beside the bundle and the bundle's header names them.
- **RPG Arsenal (LimeZu):** any use is allowed except claiming the art as your own; credit to https://limezu.itch.io/ is asked for. The credits screen and README credit it.
- **Pixel Art Top Down Basic (Cainos)** and **Blazing / Tidal Arsenal (King Master):** free to use in personal and commercial games, but the licences do not allow redistributing the asset files themselves. The atlases here are cropped pieces used by the game, not the packs. That is the usual practice for games on the web, but anyone can download the files from this public repo. To avoid any question, make the repo private (GitHub Pages then needs a paid plan) or ask the authors.
- **16-Bit Fantasy & Adventure (xDeviruchi):** may be used, and modified, in commercial and non-commercial games. Credit is required as "Original music by Marllon Silva (xDeviruchi)", with a link to his YouTube channel when possible; the credits screen and README give both. The licence does not allow redistributing the original material on its own, even slightly edited. The files here are the game's soundtrack, cut and re-encoded for it, not the pack, but like the Cainos and King Master art they can be downloaded from this public repo; the same choice applies (keep as is, make the repo private, or ask the composer at music.emsmarllon@gmail.com).
- **Trainer sprites (`trainers/`):** Gen 4 overworld sprites cut from two Spriters Resource sheets (HeartGold/SoulSilver, ripped by Dragoon; Platinum, ripped by spaceemotion); official game art that no licence covers. Hosted here directly, like the crossover fighters.
- **Royale item icons (`assets/br_items.png`) and trainer portraits:** official art from PokéAPI's sprites repo and the Showdown client. The icons are stored here; the portraits are linked.
- **Crossover fighters (`cross/`, and their source sheets in `assets/roster/`):** fan rips of commercial games (Jump Ultimate Stars, Sonic Battle, Mega Man: The Power Fighters, Mega Man Zero, Street Fighter Alpha 3) from The Spriters Resource and Sprites INC. No licence covers them; the characters belong to their publishers and creators. Unlike the SpriteCollab sprites, which are linked, these are hosted here directly: the same larger exposure the trade-off below describes. `assets/roster/README.md` lists every source. The credits screen names the games, publishers and sites.
- **HGSS walking Pokémon (`assets/ow/`):** official HeartGold/SoulSilver sprites, from veekun's sprite downloads. No licence covers them. They are kept in the repo but unused since 1.25.0, so the game no longer downloads them; if `BR_OW` turns them back on, credit them again on the credits screen and in the README.
- **Ripped sounds (`assets/sfx/`):** official Pokémon game audio (Emerald's sound effects, ripped by iteachvader, and an HGSS jingle, ripped by spaceemotion), posted to The Sounds Resource. No licence covers them; like the trainer sprites they are hosted here directly, with the same exposure. The credits screen and README credit the rippers and sites.
- **Not used: alkakrab's music packs** (Fantasy RPG Soundtrack, Castle Tales pixel pack, Dark Fantasy Boss Battle tracks). Their licence is free for commercial use but forbids redistributing the tracks as they are and asks open-source games to get written permission first. This repo is public, so they were left out. With permission from alkakrab (alkakrab04@gmail.com), the pixel and boss packs would fit alongside the current music.

## Caching and rate limits

- Every download goes through `getAsset()` in `js/core/assets.js`. GitHub tells browsers to keep a file for only 5 minutes (`cache-control: max-age=300`), so the game also stores each file in the browser's Cache Storage for 30 days. A visitor downloads each portrait, sprite sheet, cry and move sound once; repeat visits make no requests for them.
- If GitHub answers 429 (rate limited) or the connection drops, all downloads pause and retry after 15 s, doubling up to 4 minutes, five tries per file. A Pokémon whose sprites still fail is asked for again 20 s later instead of staying blank. A 404 fails at once.
- Cache Storage needs a secure page (HTTPS or `localhost`). Opened as a local file, the game still works but skips the cache.
- Safari may clear a site's stored data after 7 days without a visit; the files are then downloaded again.

## Limits that matter

- **GitHub Pages bandwidth** is a soft cap of about 100 GB a month. Without music a first visit fetches about 0.5 MB from Pages; with music, a first visit that plays one battle fetches about 3.7 MB (the town theme, one battle theme and both jingles). That is roughly 27,000 new visitors a month before the cap, and returning visitors within 30 days fetch nothing. Fine for personal play and friends; if traffic grows, host `assets/` elsewhere with `?art=` (below), which moves the music too, or re-encode the music smaller.
- **`raw.githubusercontent.com` is rate-limited per visitor**, not per site. GitHub tightened these limits in May 2025 but does not publish the numbers. Someone who scrolls the whole 963-Pokémon list quickly on a first visit can still be throttled; portraits then arrive late instead of staying blank, and the browser cache means it happens at most once per 30 days. Portraits load lazily as the list scrolls, which helps.
- Moving the page to another host does not change the second limit, because the sprites would still come from the same place.

## Self-hosting the assets

Copying the sprites, cries, move sounds and move effects into the project removes the per-visitor limit and makes loading faster. The game already accepts a custom location for each:

```
index.html?sc=<sprite base URL>&cry=<cry base URL>&mv=<move sound base URL>&mfx=<move effect base URL>&sd=<Showdown fx base URL>&ess=<Essentials pack base URL>&art=<atlas base URL>
```

Each base URL must end with `/`. The `art` base serves both the atlases and `music/`.

### Files the game requests

Under the sprite base (`NNNN` is the Pokédex number padded to four digits):

```
credit_names.txt
sprite/NNNN/AnimData.xml
sprite/NNNN/credits.txt
sprite/NNNN/Walk-Anim.png
sprite/NNNN/Idle-Anim.png
sprite/NNNN/Attack-Anim.png
sprite/NNNN/Shoot-Anim.png
sprite/NNNN/Charge-Anim.png
sprite/NNNN/Hurt-Anim.png
sprite/NNNN/Sleep-Anim.png
sprite/NNNN/Hop-Anim.png
portrait/NNNN/Normal.png
```

Under the cry base (`N` is the Pokédex number, no padding):

```
N.ogg
```

Under the move effect base (DumpAsset's `Content/`), `Particle/<name>.dir`, or `Beam/<name>.beam` for the entries written `<name>:b:…`, for each of the 336 names in `MFX_F` in `js/core/movefx.js` (names are URL-encoded when requested).

Under the move sound base, one `<name>.ogg` for each of the 263 names in `MSND_F` in `js/core/sound.js` (for example `DUN_Shock_Wave.ogg`; one name, `DUN_Drill Peck`, contains a space).

Sprites and cries come to roughly 10 to 11 files for each of the 963 Pokémon, so about 10,000 to 11,000 files. This is an estimate, not a measured count. Do not clone the whole SpriteCollab repo into the project: it contains every animation and form and is far larger than what the game uses.

### Where to put it

- **Cloudflare Pages (free plan):** up to 20,000 files per site, 25 MiB per file, static files served without a bandwidth cap. The subset above fits.
- **Vercel (free plan):** works, but has a monthly bandwidth cap and is for non-commercial use only.
- **GitHub Pages:** a site is limited to about 1 GB, and the 100 GB monthly soft cap would then apply to the sprites too.

Check each provider's current limits before moving; they change.

### The trade-off

- Today the site is one HTML file that points at other people's archives. With the files in this repo, this project becomes the one hosting them.
- The fan-drawn SpriteCollab sprites are shared under CC BY-NC 4.0: copying is allowed with credit and no commercial use. Keep the credits screen.
- Sprites credited to CHUNSOFT, all the cries and the PMD move sounds and move effects are official game assets that no licence covers. Many Essentials and Showdown effect graphics are also taken from the official games. Hosting them directly is a larger exposure than linking to them, and is the usual cause of takedown notices for fan projects.
- The project must stay non-commercial either way.

## Recommendation

For personal play and sharing with friends, stay on GitHub Pages as it is. If the game ever gets real traffic, move to Cloudflare Pages with the sprite subset self-hosted.
