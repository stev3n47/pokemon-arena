# The code

How it is laid out, how a match runs, and how to test and release a change.

## The page

There is no build step. `index.html` loads plain scripts, one after another, and they share one set of top-level names: what one file declares, all later ones can use. So the order of the script tags matters:

1. a short script in the page: `VERSION`, `VDATE` and `SITE` (this game's own names: its save, its caches, its rooms);
2. `js/core/`: what this game shares with [Pokémon Arena](https://github.com/stev3n47/pokemon-arena), such as pictures, sound, effects, the save, input and online play;
3. `js/royale/`: the game;
4. `js/page.js`: the start screen and the field guide. It starts the page (`pageStart`).

`css/` has the same three parts. `sw.js` is the service worker, for playing offline; its logic is in `js/core/worker.js`.

**Who may name whom.** The shared code never names the game. What it needs to know (is a match on, how to pause it, what a key does) it asks the game's entry in `GAMES`: `addGame({...})` at the end of `js/royale/game.js`; every question is listed in `js/core/base.js`. The game never names the page: the few things it has to say to it go through `PAGE`. Only `js/page.js` may name everything. The layer check looks after this:

```
npx eslint@9 -c tools/eslint.config.mjs js sw.js
```

A name used where it may not be shows as "not defined".

## A match

- **Starting.** `brLaunch()` puts up the loading card, then `brStart()` builds everything from one number: the island (`islBuild(seed)`), who is in, the partners on offer, items, rides, wild Pokémon, the storm and the raid. It all ends up in one object, `BR`. Outside a match `BR` is null.
- **Running.** `brFrame()` runs for every picture the screen shows. It takes as many steps of 1/60 second as have passed (`brStep(BR, brInput())`), then draws (`brRender(BR)`). What moves is drawn between its last two steps, so it is smooth at 90 or 120 Hz too, and the game runs at one speed everywhere.
- **Phases.** `BR.ph` goes from `'pick'` (choosing a partner; the world waits) to `'ship'` (the airship) to `'play'`. `BR.won` is set when one trainer is left.
- **Who is who.** `BR.self` is you and `BR.others` the rivals: trainers `t` with a party `t.party`, a pen, a bag, and the Pokémon that is out, `t.poke`. `BR.wilds` are the wild ones. `BR.all` is everything that can be hit.
- **Chance.** Each part of the setup draws from its own row of random numbers: `brWith(brRng(seed, k), f)`. That is why one number gives the same match everywhere. If you add something to the setup, give it a `k` nobody uses; a draw from another part's row changes every match after it.
- **Moves.** `BRM` is the shared list `MOVES` as this game plays it: other ranges and speeds, and special kinds (charging, holding, building up, blowing up). Moves travel between browsers as their place in the list, so new ones go at the end.
- **Online.** `RN` holds an online match and is null in any other. Every browser runs the whole match, and for each thing one of them decides ([ONLINE.md](ONLINE.md)).

In the browser's console all of this is at hand: `BR.self.bag`, `BR.zone`, `brSeedQ = 8; brLaunch()`.

## File by file

The second line of every file says what it is for. The game:

| `js/royale/` | |
|---|---|
| `rules.js` | The match's own numbers: the island's size, how many play, the storm's phases, supply drops |
| `trainers.js` | The trainers, their faces, and the walking sprites of their Pokémon |
| `island.js` | A new island for every match: coast, towns, routes, woods and landmarks from one number |
| `ground.js` | The ground, painted texel by texel from our own colour ramps, and the marks fights leave on it |
| `places.js` | Building interiors, walls and doors, walking, finding a way for the rivals, and ground kept ready in chunks |
| `sea.js` | The surf, the sea's crests, and water that ripples round whatever moves in it |
| `props.js` | What floats on the water, buildings and other props, trees that sway, the skirts of the island |
| `combat.js` | Fights: levels, strength, aiming, hits, status and knockback |
| `moves.js` | Patches, holds, rampages, seeds, and moves that charge, build up or blow up |
| `items.js` | Tables: items, held items, TMs, learnsets, evolutions, habitats, wild tempers and rides |
| `rides.js` | Riding: the saddle, rides around the island, sky taxis, and drawing them |
| `growth.js` | The pace of a match: experience, levels, evolution and learning moves |
| `plan.js` | A match from its number: the six partners on offer, the rules, who starts where, the storm |
| `mega.js` | Mega Evolution on the island: the Key Stone, and the raid that changes in front of you |
| `party.js` | Your party and pen: swapping, riding, releasing; and using what is in the bag |
| `catching.js` | Throwing a ball, and what happens next |
| `wilds.js` | Wild Pokémon: who lives where, how they behave, and the raid |
| `loot.js` | What lies on the ground, going out, and the drop from the airship |
| `bots.js` | How the rivals think: threats, fleeing, finding a way, using items |
| `match.js` | A match from start to end: `brStart`, one step of it (`brStep`), the storm, winning, leaving; and the camera |
| `online.js` | The online match: everyone runs the same island, and tells the others what they do |
| `hud.js` | Tips, buttons, the item bar, the party, choosing a partner, results and spectating |
| `draw.js` | Drawing Pokémon and trainers, items, balls, tags, the airship, water effects |
| `pokemon.js`, `bag.js`, `map.js` | The three tabs of the screen behind Tab: your Pokémon, the bag, the map with its waypoints |
| `stacked.js` | Sprite stacking: trees, houses and the airship built from layers, so the view can turn |
| `render.js` | One picture of the match (`brRender`) |
| `room.js` | What the game keeps in the save, and the room: who plays online, and when |
| `lobby.js` | Royale your way: where a match starts, by what rules, or one from a number |
| `game.js` | What the shared code asks of the game (`GAMES`), its keys and buttons, and its frame loop |

What it shares with Pokémon Arena:

| `js/core/` | |
|---|---|
| `base.js` | Small helpers, `GAMES` and `PAGE`, and the start of the page |
| `data.js` | Every Pokémon with its stats, types and moves; the type chart; how each move plays; status |
| `mega.js` | Mega forms: the table, their numbers, and the light of a Mega Evolution |
| `assets.js` | Every download (`getAsset`, kept 30 days), the service worker's page side, the art atlas |
| `sprites.js` | Sprites by number: Sprite Collab's sheets, people, shiny colours, and who drew them |
| `save.js` | Settings and the save, kept in the browser; the save code |
| `ui.js` | Sheets, the Back button, toasts, text size, and the check for a newer version |
| `sound.js` | Synthesized effects, cries, music, Mystery Dungeon's move sounds, the game sounds in `assets/sfx/` |
| `screen.js` | The canvas, its size and sharpness, and smooth motion between steps |
| `fx.js` | Effects over the ground: lights, particles, hits, beams, bursts, clouds, ground shocks |
| `movefx.js` | Mystery Dungeon's move effects: which move plays which, loading and drawing them |
| `pixelfx.js`, `efk.js` | Pixel effects drawn by code; Effekseer for the big moments |
| `net.js` | Room codes, invitations, PeerJS, and what its errors mean |
| `input.js` | Controller, keys, mouse and touch, the pause card, the switches in Settings |
| `worker.js` | The service worker: what it saves, and when a saved copy answers |

How a name begins says where it belongs: `br` the match, `isl` the island, `rn` an online match, `rm` the room, `gd` the field guide; in the shared code `sc` sprites, `mfx` and `dfx` move effects, `pfx` pixel effects, `efk` Effekseer, `mus` music, `pad` the controller. Positions are in pixels of the island (8192 across), times in steps (60 a second).

## Trying a change

Serve the folder and open it: `node tests/server.js`, then http://127.0.0.1:8099/. Some things to put after the address:

| | |
|---|---|
| `?seed=8` | that match, on a card with START |
| `?royale=CODE` | join a room |
| `?sc=stand-in/` | drawn stand-ins for the Pokémon, for work without the internet (with `tests/server.js`) |
| `?peer=127.0.0.1:8099/peer` | rooms brought together by `tests/server.js` instead of the public server |
| `?sw=1`, `?sw=0` | with the service worker on a local server, or without it on the real one |
| `?sc=`, `?cry=`, `?mv=`, `?mfx=`, `?sd=`, `?art=` | another address for a kind of file ([HOSTING.md](HOSTING.md)) |

## Testing

```
node tests/run.js
```

| | What it does | Needs |
|---|---|---|
| `tests/match.js` | Seven whole matches in node, played by a stand-in player; the rules are checked every second | node 18 or newer |
| `tests/net.js` | Online matches between several copies of the game, over a pretend line with cuts, reloads and frozen pages | node |
| `tests/browser.js` | The page on a computer, on a phone, with a friend and without a connection. `--shots <folder>` keeps pictures | Playwright |
| `run.js files` | One version number everywhere, every file and link is there, and the shared code is as it came | node |
| `run.js code` | Names used where they may not be, and the usual slips (the layer check) | ESLint 9 |

What needs something that is not installed is skipped, and `run.js` says so. `node tests/run.js match` runs one part alone. For all of it: `npm install --no-save eslint@9 playwright && npx playwright install chromium`.

**Did I change more than I meant to?** `node tests/match.js 8 --hash` prints one number for everything in the match, every five seconds. With `PAGE=<another copy's index.html>` it does so for another version: where the numbers are the same, the match is the same. The numbers part at the first second something is different. `tests/load.js` puts the game into any script of your own.

**Fair to people.** `tools/humanbots/` plays with human reaction times and aim. Use it when you change how hard something hits, how fast it comes or how rivals think: being beaten by a machine that never blinks is no fun.

## Releasing a version

1. Write what changed at the top of [CHANGELOG.md](CHANGELOG.md), for the people who play.
2. `node tools/release.js 2.1.0` sets the number, the date and the `?v=` of every file. Never change a file on `main` without this: browsers would play a mix of old and new. And a room lets in only people with the same version.
3. `node tests/run.js`.
4. Commit and push to `main`. GitHub Pages has it online a minute or two later, and an open page offers to update.

## Changing the shared code

`js/core/`, `css/core.css`, `assets/arena.png`, `assets/efk/`, `assets/music/`, `assets/sfx/` and `assets/vendor/` belong to both games and are kept up in Pokémon Arena. `core.json` says which version of it they came from. To bring in a newer one:

```
git clone https://github.com/stev3n47/pokemon-arena ../pokemon-arena
node tools/sync_core.js ../pokemon-arena --check     # what is different there
node tools/sync_core.js ../pokemon-arena             # take it over
node tests/run.js
```

If you change a shared file here, the next sync stops and names it. Make the same change there first, or it is lost. When the two games no longer want the same thing, stop syncing: delete `core.json` and `tools/sync_core.js`, and the code is this game's own.

## How it is written

- `'use strict'` at the top of every file, `function () {}`, no modules, no libraries but those in `assets/vendor/`.
- Lines are long and packed. A comment says why, not what, and stands at the end of a line or in `/* */`: a `//` in the middle would swallow the code behind it.
- "since 1.x.0" in a comment is a version of Pokémon Arena ([HISTORY.md](HISTORY.md)), "since 2.x.0" one of this game.
- Before you add a top-level name, search for it: two files can't declare the same one.
- Words for players are plain and short, say what to do, and write Pokémon with its accent.
