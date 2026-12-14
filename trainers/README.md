# Trainer sprites

The 26 trainers of the Royale: overworld walk and idle sheets, one folder per trainer under `sprite/<dex>/`, shaped like a SpriteCollab Pokémon folder so the game's sprite loader reads them with no special cases. Ids run from 30001 (Pokémon are 1–963, crossover fighters 20001+). `trainers.json` maps each id to its class name, its Pokémon Showdown portrait name (`slug`) and its source block; the game reads it as `TRAINER` in `index.html`.

## Source: Gen 5

The art is the **Gen 5 (Pokémon Black/White and Black 2/White 2) overworld trainer sprites**, from The Spriters Resource's Overworld Entities sheet (sheet #48049, uploaded by various contributors). They are official game sprites with no licence; see `credits.txt`.

`tools/import_gen5_trainers.py` cuts them out. Each trainer is a 96×128 block of 3 columns × 4 rows of 32×32 frames (Black/White row order: up, down, left, right). The block's background colour is keyed out, and the 4 rows are rebuilt as the 8 directions SpriteCollab uses (down, down-right, right, up-right, up, up-left, left, down-left), with the diagonals reusing the nearest of the four. `tools/gen5_manifest.json` gives each block's position on the sheet.

```
python3 tools/import_gen5_trainers.py --sheet path/to/gen5_overworld_entities.png --manifest tools/gen5_manifest.json
```

The sheet has to be downloaded by hand: The Spriters Resource does not allow scripted downloads. The script needs Python 3 with Pillow.

## Portraits

The trainer cards in the Royale show each trainer's portrait, loaded live from Pokémon Showdown (`play.pokemonshowdown.com/sprites/trainers/<slug>.png`, official art). They are not stored here. If one fails to load, the card shows the trainer's initial.

## History

The first set was 26 Gen 3 (Emerald) sprites from the [pokeemerald](https://github.com/pret/pokeemerald) disassembly, made by `tools/import_trainers.py` and `tools/polish_trainers.py`. They looked too small and pixelated, so the Royale moved to Gen 5. Those two scripts are kept for reference and are not used for the current files.
