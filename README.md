# Pokémon Arena

Real-time 3 v 3 Pokémon arena fan game in a single file (`index.html`).

- Sprites and portraits load live from [PMD Sprite Collab](https://github.com/PMDCollab/SpriteCollab) (CC BY-NC 4.0).
- Move animations load live from the [Pokémon Essentials Gen 9 animation pack](https://github.com/HazyCrazy/Essen-V22-Gen9-Animation-Pack) (378 of the game's 380 moves, many borrowing a close match recoloured to fit; Hyper Beam and Solar Beam keep the game's own drawn effects) and the [Pokémon Showdown client](https://github.com/smogon/pokemon-showdown-client) effect sprites.
- `assets/roster/` holds non-Pokémon crossover sprite sheets, sound effects and League of Legends icons that the game does not use yet; [its README](assets/roster/README.md) lists their sources and licensing, which is not CC0 / CC-BY.
- The only artwork the game uses besides the live sources above is four small atlases in `assets/`: wild critters from the [Pixemith Free Monster Pack](https://arslaneren-dev.itch.io/free-pixel-monster-pack) (CC0), item icons from [RPG Arsenal](https://limezu.itch.io/rpg-arsenal) by LimeZu, arena scenery from [Serene Village](https://limezu.itch.io/serenevillagerevamped) by LimeZu (CC BY 4.0) and [Pixel Art Top Down Basic](https://cainos.itch.io/pixel-art-top-down-basic) by Cainos, and fire and water slashes from [Blazing Arsenal](https://tiny-world-king-master.itch.io/blazing-arsenal-fire-vfx-icon-pack) and [Tidal Arsenal](https://tiny-world-king-master.itch.io/tidal-arsenal-water-vfx-icon-pack) by King Master. See [docs/HOSTING.md](docs/HOSTING.md) for their licence terms.
- Besides free battles there is a trainer ladder (eight themed trainers to beat in order with your own team, badges and best times saved in the browser, nothing else locked) and a snake draft (pick from 10 random Pokémon against the computer: you 1, computer 2, you 2, computer 1).
- Music: eight tracks from xDeviruchi's [16-Bit Fantasy & Adventure](https://xdeviruchi.itch.io/16-bit-fantasy-adventure-music-pack) pack, stored in `assets/music/` (about 8 MB; each track downloads the first time it plays). Original music by Marllon Silva (xDeviruchi), [youtube.com/xdeviruchi](https://www.youtube.com/xdeviruchi). A town theme plays on the menus and a battle theme in each fight (harder fights and the last ladder trainers get bigger ones), with a victory and a defeat jingle. Settings has a MUSIC switch separate from SOUND.
- Pokémon cries load live from [PokéAPI cries](https://github.com/PokeAPI/cries).
- Move sounds load live from the [PMD Origins](https://github.com/audinowho/PMDODump) asset archive ([audinowho/DumpAsset](https://github.com/audinowho/DumpAsset)), using the Pokémon Mystery Dungeon sound PMD Origins assigns each move. Moves without one use synthesized sounds.
- Downloaded files are kept in the browser's cache for 30 days, so a returning visitor fetches nothing again.
- Names, types, stats and moves come from [PokéAPI](https://pokeapi.co) data.
- Hosting, bandwidth limits and self-hosting notes: [docs/HOSTING.md](docs/HOSTING.md).
- The version number is shown at the bottom of Settings, which also checks the live page and offers to reload when a newer version is out. Raise `VERSION` and `VDATE` near the top of the script in `index.html` with every release.

Pokémon and all related names © Nintendo, Creatures Inc. and GAME FREAK inc. Unofficial, non-commercial fan project.
