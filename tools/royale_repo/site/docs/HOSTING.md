# Hosting

Where the game is served from, what it loads, and what to do if that has to change. [ASSETS.md](ASSETS.md) lists every asset and its source.

## How it works

- **This repository is the site.** `index.html`, `js/` and `css/` (about 1.3 MB, near 480 KB compressed), `sw.js`, `assets/` (14 MB, of which 8 MB are music) and `trainers/` (about 170 KB of pictures). There is no build step: GitHub Pages serves the `main` branch as it is (Settings → Pages → Deploy from a branch → `main`, `/ (root)`). `.nojekyll` tells it to leave the files alone.
- **Sprites, portraits, cries, move sounds and move effects** load live from public archives on `raw.githubusercontent.com`.
- **Nothing runs on a server.** Friends' matches go from browser to browser ([ONLINE.md](ONLINE.md)); PeerJS's free public server only introduces them.

## Caching

- Every file of the page carries the version (`?v=2.0.0`), so nobody plays a mix of two versions. `node tools/release.js` sets it.
- **The service worker** (`sw.js`, `js/core/worker.js`) keeps the page, its files, the effect libraries and the icons for playing offline. It asks the network first. A new version is saved whole before the old one goes.
- **Downloads from the archives** go through `getAsset()` in `js/core/assets.js` and stay in the browser's Cache Storage for 30 days. If GitHub answers 429 (too many requests) or the connection drops, all downloads pause and try again after 15 seconds, then longer, up to 4 minutes. A 404 fails at once.
- After changing a picture in `assets/`, raise its tag so that returning players fetch it again: `ART_V` in `js/core/assets.js` for `arena.png` and the music, `BR_IT_V` in `js/royale/items.js` for `br_items.png`, `TR_V` in `js/core/sprites.js` for the trainers.
- Cache Storage and service workers need https or localhost. Safari may clear a site's stored data after 7 days without a visit.

**Two games on one address.** Every site under `stev3n47.github.io` shares one browser storage. This game's own names keep them apart: `SITE` in `index.html` (the save `pokemon-royale-v1`, the download cache `pokemon-royale-assets-v1`, the session keys `pkr.…`, the rooms `pkroyale-v2-…`) and `CORE`/`OWN` in `sw.js`. Don't change them after people have started playing: a new save name is an empty save.

## Limits

- **GitHub Pages** has a soft limit of about 100 GB a month. A first visit takes about 0.5 MB from it without music and 2 to 5 MB with it, so that is some 25,000 new players a month. Returning players fetch next to nothing.
- **`raw.githubusercontent.com` limits each visitor**, not the site. Someone who opens the whole field guide quickly on a first visit can be slowed down: portraits then come late.
- **PeerJS's public server** is run by volunteers. If it is down, no new rooms can be made. `?peer=` points at a server of your own.

## Serving the archives' files yourself

This makes loading faster and removes the limit per visitor. The game takes another address for each kind of file:

```
index.html?sc=<sprites>&cry=<cries>&mv=<move sounds>&mfx=<move effects>&sd=<Showdown fx>&art=<assets>
```

Each has to end in `/`, and the server must allow other sites to read the files (CORS). The files the game asks for:

```
sc    credit_names.txt
      sprite/NNNN/AnimData.xml, credits.txt, {Walk,Idle,Attack,Shoot,Charge,Hurt,Sleep,Hop}-Anim.png
      sprite/NNNN/0000/0001/…   (shiny colours)      sprite/NNNN/FFFF/…   (Mega forms)
      portrait/NNNN/Normal.png
cry   N.ogg
mv    <name>.ogg                 every name in MSND_F, js/core/sound.js
mfx   Particle/<name>.dir, Beam/<name>.beam     every name in MFX_F, js/core/movefx.js
```

`NNNN` is the Pokédex number with four digits, `N` without zeros. For the island's 150 Pokémon that is a few thousand files. Don't copy a whole archive in: they hold far more than the game uses.

**The trade-off.** Today this repository points at other people's archives. With their files in it, it becomes the one hosting them. Sprite Collab's fan art may be shared with credit and without commercial use (CC BY-NC 4.0). Sprites credited CHUNSOFT, the cries, and the sounds and effects of Mystery Dungeon are official game assets that no licence covers: hosting them is a larger exposure than linking to them. Either way the game must stay non-commercial.

## Licences of what is stored here

- **Official game art and sound** (trainers, HGSS trees and boulders, item icons, Emerald's and HGSS's sounds): no licence covers it. It belongs to Nintendo, Creatures and GAME FREAK, and is here as a fan project's use of it.
- **Serene Village (LimeZu):** CC BY 4.0, with credit.
- **Pixel Art Top Down Basic (Cainos):** free to use in games, but the pack itself may not be passed on. `arena.png` holds cropped pieces of it.
- **16-Bit Fantasy & Adventure (xDeviruchi):** free to use and change in games, with the credit "Original music by Marllon Silva (xDeviruchi)" and a link to his channel. The material may not be passed on by itself. The files here are cut and re-encoded for the game, but anyone can download them from a public repository. To rule out any question, ask the composer or make the repository private (GitHub Pages then needs a paid plan).
- **Effekseer's sample effects:** CC0, credit asked. **Effekseer's runtime, pixelfx, PeerJS:** MIT.

## Recommendation

GitHub Pages is right for playing with friends. If the game gets real traffic, move it to a host without a monthly limit, such as Cloudflare Pages (free for up to 20,000 files of 25 MB each), with the sprites it needs beside it.
