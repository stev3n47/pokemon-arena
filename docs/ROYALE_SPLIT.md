# Moving the Royale to its own repo

A plan, written 18 December 2026 against 1.43.0, with the decisions made the same day (below). Nothing else here has been done yet. The numbers come from `node tools/royale_deps.js`, which can be run again at any step to see what still crosses between the two games.

## Where things stand

- **One page holds both games.** `index.html` is 1.1 MB: 46 KB of HTML and CSS, then one inline script of about 1,030 KB. The Royale is 480 KB of that script (47%). Battle (the 3 v 3 arena, the ladder, the draft, online 1v1, the crossover fighters) and the code both games share make up the rest.
- **The Royale has its own files besides.** `js/hd2d.js` (the 3D view, 44 KB) and `assets/models/` (278 KB of `.glb`) are only loaded by the Royale. `assets/br_items.png` and `trainers/` are the Royale's art. The tools that build its data are `tools/build_br_items.py`, `tools/build_br_moves.py`, `tools/airship/`, `tools/spritestack/`, `tools/ground/` and `tools/models/`, and its tests are `tools/humanbots/royale_*.js`.
- **The Royale uses 155 names from the rest of the script.** Most of them, by area:
  - data and rules: `BYDEX`, `MOVES`, `MBYN`, `TY`, `TCOL`, `typeMul`, `STAT`, `STIMM`, `KLABEL`, `mvName`;
  - sprites and art: `getAsset`, `scGet`, `scDraw`, `artImg`, `ATL`, and the trainers' `TRAINER` and `TRAINER_IDS`;
  - sound: `sfx`, `cry`, `cryLoad`, `music`, `msndPlay`, `msndWantMv`;
  - effects: `emit`, `vfx`, `parts`, Effekseer (`efkPlay`), PixelFX (`pfxPlay` and the `dfx*` Mystery Dungeon effects), ground shocks (`gsAdd`);
  - the canvas, input and loop: `ctx`, `cv`, `vw`, `vh`, `dpr`, `held`, `mouseAim`, `useMouse`, `paused`, `raf`, `resize`;
  - settings: `st`, `save`.
- **The rest reaches into the Royale in 29 places**, all small:
  - `bindInput` and `togglePause` call 14 of the Royale's functions (its keys, touch buttons, camera, pause);
  - the menu's ROYALE button calls `brStart`;
  - a few shared drawing and sound functions check `BR` or `BRT` to behave differently in the Royale (`cry`, `light`, `drawVfx`, `reticle`, `render`);
  - PixelFX asks the Royale where a Pokémon is (`pfxBrActor`);
  - `scDraw` knows the HGSS walkers;
  - the Battle's stadium crowd borrows the HGSS walkers (`owGet`);
  - the cache pruner knows the item atlas's tag (`BR_IT_V`).
- **The main loop is shared.** `frame()` sits in the Royale's SMOOTH MOTION section, but it runs Battle too. It belongs in the shared core.
- **Both games save to one place.** Settings are one `localStorage` entry, `pokemon-arena-v1`. A second site under `stev3n47.github.io` is the same origin, so it would read and write that same entry unless it uses a key of its own.
- **Most of the repo's size isn't the Royale's.** The git pack is 163 MB, mostly `assets/roster/` (134 MB of crossover source sheets, never loaded by either game) and `cross/` (7.5 MB, Battle only). The Royale needs about 15 MB:
  - `assets/music`, `sfx`, `efk` and `vendor`;
  - the atlases;
  - `trainers/`;
  - `assets/models`.

## Three ways to do it

| | How | Good | Costs |
|---|---|---|---|
| **A. Copy and cut** | Copy the repo, delete Battle from the copy | A working separate repo soonest | The shared half is duplicated: a fix to sprites, effects, sound or data has to be made twice, and the copies drift |
| **B. A shared core repo** | Move the shared code to a third repo both games load | One copy of the shared code | Three repos to keep in step; the most work up front |
| **C. Split the file, then move** (recommended) | First cut `index.html` into script files in this repo, with a clean line between core, Battle and Royale; then move the Royale's files, and keep core in step with a sync | Every step keeps both games working and testable where they are today; the boundary is checked before anything moves | More work than A before the new repo exists |

If Battle is mostly finished and won't get much more work, **A** is the sensible choice: there is little to keep in step. If both games will keep growing, **C**. Battle will keep getting work, so it is **C**.

## The steps (way C)

1. **Decide** the questions below. Done (see Decisions).
2. **Split the script into files, changing nothing else (1.45.0).**
   - `index.html` keeps the HTML and CSS and loads, in today's order:
     - `js/core/` for data, rules, assets, sprites, sound, effects, the canvas, input and the loop;
     - `js/battle/`;
     - `js/royale/`.
   - These stay plain scripts with no build step: top-level `const`, `let` and `function` names are shared between plain scripts on one page, so keeping the order is all that keeps the code working.
   - Check every mode (Battle, ladder, draft, online, Royale in all three views) on desktop and on a phone. Run the human-speed bots and a full-match sim.
3. **Close the 29 reach-ins (1.46.0).**
   - Give each game a small set of hooks the core calls (keys, pause, start, what to draw), so core code never names a Royale function or checks `BR` itself.
   - The menu gets its ROYALE button from the Royale's file.
   - Afterwards, `tools/royale_deps.js` should show the rest reaching into the Royale nowhere.
4. **Make the new repo** (public; its name is still to be chosen). It starts fresh, with no history (see Decisions). It gets:
   - `js/core/` and `js/royale/`, plus `js/hd2d.js`;
   - the Royale's assets, tools and tests;
   - a new `index.html` that opens on a Royale lobby (play, settings, how to play);
   - `docs/ASSETS.md` and `docs/HOSTING.md` cut down to what it uses, with every credit kept;
   - its own `VERSION` and its own save key, which reads the old `pokemon-arena-v1` settings once so returning players keep them;
   - a README that describes it as its own game (see Decisions, 5).
5. **Keep core in one place.**
   - Core stays at home in this repo, and the new repo takes it with `git subtree` (or a small sync script that copies a tagged core and notes the commit).
   - The rule: a core change lands here first, then syncs.
6. **Run both side by side.** For one release both sites have the Royale. Play the new one on desktop and on the phone, and check that nothing is missing (see Decisions, 3).
7. **Remove the Royale from this repo.**
   - Delete its code and its own assets, tools and tests here. The arena's ROYALE button goes too, with no link in its place.
   - Update `README.md`, `docs/ASSETS.md` and `docs/HOSTING.md`.

## Decisions (18 December 2026)

1. **Battle will keep getting work**, so way C: one shared core, kept in this repo and synced to the new one.
2. **The new repo is public.** Its name isn't chosen yet. The name and the README should be the game's own, not borrowed from another game.
3. **A fresh start is fine, as long as nothing is lost.** The new repo begins with no history; this repo keeps all of it, and the new repo's first commit names the commit here it was copied from. Before the Royale is removed here (step 7), check that nothing is lost:
   - every file the new site loads is in the new repo: load each mode and view with the browser's network log open, and look for a failed request;
   - every credit and licence note in `docs/ASSETS.md` and `docs/HOSTING.md` for what it uses is carried over;
   - the Royale's tools and tests run there (`tools/humanbots/royale_*.js`, the full-match sim);
   - a returning player keeps their settings (the one-time read of `pokemon-arena-v1`).
4. **No link from the arena to the new game.** The two sites stand apart.
5. **What stays behind:**
   - `assets/roster/` and `cross/`, which are Battle's;
   - `research_notes/Pokemon Rivals Royale/`, which is notes on another game, which we keep out of our own work;
   - the "modelled on Pokémon Rivals Royale" framing. The format of a Pokémon battle royale came from there, but the game has grown into its own, and the new README should lead with what is ours: an island generated for each match and a seeded, fair set of partners; FireRed/LeafGreen learnsets with move cards, TMs, held items, vitamins and evolution in the match; wild Pokémon with tempers, sneaking and catching; walkable buildings; Pokémon you ride, fly or surf on; the pen and party screen; supply drops and the legendary raid; the stacked-sprite and 3D views, reactive water and the voxel airship. This README's line was reworded in 1.44.0. The code comments that quote Rivals' numbers (the wild level curve, the rosters) can be reworded as our own design notes as they move.

## Risks

- **A missed name only fails when it runs.** A function moved after the code that runs it at load time, or a name split between files, shows up only when that path runs. That is why step 2 changes nothing else and is checked mode by mode. `tools/royale_deps.js` lists names used and where they are declared.
- **Two copies of core drifting** (way A, or a sync not run). Tag core versions and note the synced tag in the new repo.
- **Cache tags.** `ART_V` and `BR_IT_V` tag the atlases, and the cache pruner deletes copies with old tags. The new site needs its own pruner list.
- **The shared save** (see above).
- **Live sources keep working unchanged.** SpriteCollab, PokéAPI cries, DumpAsset and Showdown are fetched by address, not from this repo.
