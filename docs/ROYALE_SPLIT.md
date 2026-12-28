# Moving the Royale to its own repo

The plan and how far it has come. Written 18 December 2026, brought up to date on 28 December, when the Royale left this one.

**In short:** the Royale is a game of its own, [stev3n47/IsleMon](https://github.com/stev3n47/IsleMon), and since 1.132.0 it is no longer in this one. Its history up to then stays here, in git and in the change log.

| Step | | |
|---|---|---|
| 1 | Decide how | done, 18 December (below) |
| 2 | Split the page's script into files | done, 1.128.0 |
| 3 | A clean line between the shared code and the two games | done, 1.128.0 |
| 4 | Make the new repo | done, 23 December: stev3n47/IsleMon |
| 5 | Keep the shared code in one place | done: `tools/sync_core.js` there |
| 6 | Run both side by side for a while | done, 23 to 28 December |
| 7 | Take the Royale out of this repo | done, 28 December: 1.132.0 |

## How the code is split

`index.html` was one file of 1.8 MB. It is a page of 39 KB now, and the rest are plain scripts and styles with no build step:

| | Size | Holds |
|---|---|---|
| `js/core/`, `css/core.css` | 335 KB, 17 KB | what both games use: data, sprites, sound, effects, the canvas, input, saving, the connection between two browsers, the service worker |
| `js/battle/`, `css/battle.css` | 464 KB, 23 KB | Battle: the fights, the CPU, the ladder, the draft, online 1v1, the crossover fighters |
| `js/royale/`, `css/royale.css` | 994 KB, 7 KB | the Royale (until 1.131.0) |
| `js/page.js` | 1 KB | starts the page, and may name everything |

- **The order in `index.html` matters:** core, then Battle, then the Royale, then the page. Plain scripts on one page share their top-level names.
- **Core names neither game, and the games never name each other.** What a game has to tell the shared code goes through its entry in `GAMES` (`addGame({...})` in `js/core/base.js`): is a match on, how to pause it, what a key does, where a Pokémon stands. What the page has to tell goes through `PAGE`.
- **`tools/eslint.config.mjs` checks that line:** `npx eslint@9 -c tools/eslint.config.mjs js sw.js`. A name used on the wrong side shows as "not defined". It took the place of `tools/royale_deps.js`, which counted the names that crossed (184 one way, 41 the other).
- **What is a site's own** stands in `SITE` in the page (its name, its save, its caches, its rooms) and in `sw.js`. Every site under `stev3n47.github.io` shares one browser storage, so the new game has names of its own there.
- **The games play as before.** Six whole Royale matches, seven online ones and 60 battles were replayed step by step in the old page and the new one, and came out the same.

## The new repo

`tools/royale_repo/` put it together from what was here:

```
node tools/royale_repo/make.js <empty folder>
```

That was for the start: from then on IsleMon changes in its own repo, and only core is brought over (below). The command copies `js/core/`, `js/royale/`, their styles, the pictures, sounds, trainers and tools the Royale uses (about 15 MB; the rest of this repo's size is the crossover fighters' source sheets), and adds what is the new game's own, from `tools/royale_repo/site/`, as it was on that day:

- **a page that opens on the game:** PLAY, your record, what a match is like, playing with friends, your own rules, how strong the rivals are, and a field guide;
- **a save of its own** (`islemon-v1`). The first time it opens, it takes over the record, the shiny collection and the settings from `pokemon-arena-v1`, once. A save code from here works there too;
- **its own README and docs:** how the game works, playing with friends, where everything comes from (every credit it needs), hosting, how the code is laid out, and this repo's change log as its history;
- **its own tests:** whole matches, online matches between several copies, and the page on a phone and a computer;
- **`core.json`,** the commit here that the shared code came from.

**What is left to do there:** switch on GitHub Pages for its `main` branch (Settings → Pages). It is then at https://stev3n47.github.io/IsleMon/.

## Keeping the shared code in step

Core stays at home here. A change to it lands here first and is then brought over with `node tools/sync_core.js <a checkout of this repo>` in the new repo, which copies `js/core/` and `css/core.css`, says what changed and notes the commit in `core.json`. It refuses when core was changed over there, so that nothing is lost.

## Taking the Royale out here (1.132.0)

What was asked for before it could go:

1. Play the new one on a computer and a phone, offline and with friends.
2. No file it asks for is missing (its browser test looks).
3. Every credit and licence note it needs is there (Settings → Credits, `docs/ASSETS.md`, `docs/HOSTING.md`).
4. A player of this site finds their record and settings there.

What went: `js/royale/`, `css/royale.css`, `trainers/`, `assets/br_items.png`, `tools/royale_repo/` and the Royale's own tools, the ROYALE button (with no link in its place), its tiles, sheets and pages of How to play, and its parts of `README.md`, `docs/ASSETS.md`, `docs/HOSTING.md` and `docs/WEBRTC_MULTIPLAYER.md`. Every one of those files is in IsleMon under the same path.

What stayed:

- **Core, as it was.** IsleMon still takes it from here (below), so what only the Royale used in it stays until Battle has a reason to change it.
- **A player's Royale record.** The save keeps parts it does not know (`SV` in `js/core/save.js`), so the record, the shiny ones and the Royale's settings are still in `pokemon-arena-v1`, where IsleMon looks for them the first time it opens, and in save codes.
- **`assets/ow/`,** which the crowd is drawn from, and the tools that build `assets/arena.png`, which both games share.
- **`research_notes/`.**

## Decisions (18 December 2026)

1. **Battle will keep getting work,** so the two games share one core, kept here. (The other ways were a plain copy, whose two halves drift apart, and a third repo for the shared code, which is one more to keep in step.)
2. **The new repo is public.** Its name and README are the game's own, not borrowed from another game.
3. **It starts fresh, as long as nothing is lost.** This repo keeps the whole history, and the new one's first commit names the commit here it was made from.
4. **No link from the arena to the new game.** The two sites stand apart.
5. **What stays behind:** the crossover fighters (`cross/`, `assets/roster/`), Battle's own art, and the notes in `research_notes/`, among them those on Pokémon Rivals Royale, another game. The format of a Pokémon battle royale came from there; what the Royale has become is its own, and its README leads with that.

## Risks

- **The two cores drift** if the sync isn't run, or if core is changed over there. The sync refuses the second, and `core.json` shows the first.
- **The shared storage.** A new cache or save name in one game must not begin like the other's: `pa-` and `pokemon-arena-` here, `im-` and `islemon-` there.
- **The live sources** (Sprite Collab, PokéAPI, PMD Origins, Showdown) are fetched by address from both sites, so nothing changes for them.
