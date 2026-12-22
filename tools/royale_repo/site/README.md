# Isle 151

24 trainers land on one island. The storm closes in, and the last one standing wins.

A Pokémon battle royale for the browser, on a phone or a computer, on your own or with up to seven friends. Nothing to install: one page, plain JavaScript, no build step.

**Play:** https://stev3n47.github.io/isle-151/

![The airship over the island](assets/lobby/isle.webp)

## A match

1. **Pick a partner.** Six Pokémon are on offer, a new and fair six every match.
2. **Jump.** Leave the airship where you like and glide to where you want to land.
3. **Catch and grow.** Wild Pokémon live in the grass, the woods, on rocks, along the shore and at sea. Three stay at your side and three more wait in your pen. They learn moves and evolve while you play.
4. **Outlast the storm.** Circle after circle closes over about fifteen minutes. Beat the other 23, or outlive them.

## What makes it its own

- **A new island every match.** Up to ten towns with the character of their Kanto namesakes, up to fourteen landmarks, beaches, woods and open sea. Every house has rooms you can walk into, and walls that come down when a fight gets out of hand.
- **One number is a whole match.** It decides the island, the partners, the rivals, the items, the storm and the raid. Send a friend the number and you play the same match.
- **Pokémon that behave.** The colour of a wild one's level says whether it attacks on sight, fights back or runs. Some sleep. Sneak up on one and it is easier to catch.
- **Real learnsets.** Moves come from FireRed and LeafGreen, spaced to fit a match. A fifth move, or a TM, brings up a card: which one to forget?
- **Moves that do what they are known for.** Solar Beam charges, Rollout builds up, Wrap holds, Fire Spin burns where it lies, Explosion is a last resort.
- **Get around.** Fly on Charizard, surf on Lapras, gallop on Rapidash. Rides stand about for anyone, and sky taxis take you to any spot on the map.
- **A raid in the middle.** A legendary bird, or a Pokémon that Mega Evolves as you come near and leaves a Key Stone for your own.
- **An island in slices.** Trees, houses and the airship are little voxel models, cut into slices and stacked up off the ground. Turn the camera and they turn with it.
- **Water that answers.** Wade, swim, surf or shoot across it, and it makes waves.
- **Friends in the same match.** One of you makes a room and shares its code. If someone's line drops, a rival plays on for them until they are back.
- **It plays offline** once you have opened it online.

How all of it works, with the numbers: [docs/GAME.md](docs/GAME.md).

## Controls

| | Move | Attack | Roll | Throw a ball | Heal | Ride |
|---|---|---|---|---|---|---|
| **Phone** | the stick | tap a move, or drag it to aim | DODGE | tap a ball in the bar | HEAL | RIDE |
| **Computer** | WASD | mouse aims; clicks or 1 to 4 | Space | G or middle click | R | M |
| **Controller** | left stick | right stick aims; RT, LT, X, Y | A | D-pad up | B | D-pad left |

Tab opens your Pokémon, B the bag, N the map and Esc the pause card. How to play in the game has the rest.

## Run it yourself

```
python3 -m http.server 8099 --bind 127.0.0.1
```

Then open http://127.0.0.1:8099/. The sprites, cries and move effects come live from other people's archives ([docs/ASSETS.md](docs/ASSETS.md)), so the first visit needs the internet.

To put it online, switch on GitHub Pages for the `main` branch (Settings → Pages). There is nothing to build. More: [docs/HOSTING.md](docs/HOSTING.md).

## Work on it

| | |
|---|---|
| `index.html`, `js/page.js`, `css/page.css` | the page and its start screen |
| `js/royale/`, `css/royale.css` | the game |
| `js/core/`, `css/core.css` | code shared with [Pokémon Arena](https://github.com/stev3n47/pokemon-arena), where it is kept up |
| `assets/`, `trainers/` | pictures, music and sounds |
| `tests/` | `node tests/run.js` plays whole matches, online ones too, and opens the page on a phone and a computer |
| `tools/` | what builds the art, the tables and a release |

[docs/CODE.md](docs/CODE.md) says how the code is laid out, how to release a version and how to bring in changes to the shared code.

## Where it comes from

The game grew up as the Royale mode of Pokémon Arena, from 9 December 2026 to version 1.129.0. What changed since is in [docs/CHANGELOG.md](docs/CHANGELOG.md), and what came before in [docs/HISTORY.md](docs/HISTORY.md).

## Credits

This game stands on the work of many people. The full list is in the game (Settings → Credits) and in [docs/ASSETS.md](docs/ASSETS.md):

- **Sprites and portraits:** the artists of the [PMD Sprite Collab](https://sprites.pmdcollab.org) (CC BY-NC 4.0), named on each Pokémon's page in the field guide.
- **Move effects and sounds:** Pokémon Mystery Dungeon's, as [PMD Origins](https://github.com/audinowho/PMDODump) assigns them.
- **Data, cries and item icons:** [PokéAPI](https://pokeapi.co).
- **Music:** Marllon Silva ([xDeviruchi](https://www.youtube.com/xdeviruchi)).
- **Sprite, texture and sound rips:** Dragoon, spaceemotion, Kuramapika1 and iteachvader, for The Spriters, Models and Sounds Resource.
- **Effects and tools:** [Effekseer](https://effekseer.github.io), [pixelfx](https://github.com/patch-gg/pixelfx), [sprite-gen](https://github.com/aldegad/sprite-gen), [PeerJS](https://peerjs.com), [Pokémon Showdown](https://github.com/smogon/pokemon-showdown-client), [LimeZu](https://limezu.itch.io), [Cainos](https://cainos.itch.io).

Pokémon and all related names © Nintendo, Creatures Inc. and GAME FREAK inc. This is an unofficial, non-commercial fan project and is not affiliated with them.
