# Trainer sprites

The 26 trainers of the Royale: overworld walk and idle sheets, one folder per trainer under `sprite/<dex>/`, shaped like a SpriteCollab Pokémon folder so the game's sprite loader reads them with no special cases. Ids run from 30001 (Pokémon are 1–963, crossover fighters 20001+). `trainers.json` maps each id to its class name, a short name (`slug`) and where on which sheet it came from (`src`); the game holds the same list as `TRAINER` in `js/royale/trainers.js`.

## Source: Gen 4

The art is **Gen 4 overworld sprites**, cut from two sheets on The Spriters Resource:

- **Pokémon HeartGold/SoulSilver, Trainers (Overworld)**, ripped by Dragoon: Youngster, Bug Catcher, Beauty, the two Experts, Hex Maniac and the male Swimmer (7).
- **Pokémon Platinum, Non-Playable Characters: NPCs**, ripped by spaceemotion: the other 19.

They are official game sprites with no licence; see `credits.txt`. Neither sheet names its characters, so most classes were matched by how they look. Two are stand-ins: Gen 4 draws swimmers only in the water (a head and a splash), so the Swimmers are the nearest summery walkers on the sheets (HGSS's teal-haired boy in blue, Platinum's girl in a white top and pink shorts); and Gen 4 has no Hex Maniac, so she is a hooded HGSS character with long dark hair.

`tools/import_gen4_trainers.py` cuts them out, from the positions in `tools/gen4_manifest.json`:

- On the HGSS sheet a trainer is a block of 3 × 4 frames of 32×32, read row by row as frames 0–11: up 0, 2, 10; down 5, 8, 11; right 1, 4, 7; left 6, 3, 9 (stand, step, step). The blocks sit a pixel or two off any shared grid, so the script finds each block's grid from where its sprites are, and removes the thin coloured rules between some blocks.
- On the Platinum sheet a trainer is a column of 9 frames: down, up, left, two up steps, two down steps, two left steps. Right is left mirrored, as on the DS.
- Each block's background colour is keyed out. Every facing gets a four-frame walk (step, stand, step, stand, 8 ticks each, as the DS walks) and one idle frame, in the 8 directions SpriteCollab uses (down, down-right, right, up-right, up, up-left, left, down-left); the diagonals show the side view.

```
python3 -I tools/import_gen4_trainers.py --hgss "<HGSS Trainers (Overworld).png>" --pt "<Platinum NPCs.png>"
```

The sheets have to be downloaded by hand: The Spriters Resource does not allow scripted downloads. The script needs Python 3 with Pillow, and it stops if the sheets are not the sizes the manifest was made for (957×1101 and 575×1955). After cutting them again, raise `TR_V` in `js/core/sprites.js` so players' 30-day cache fetches the new sheets.

## Faces

The cards, name plates and news of a match show a trainer's face in a ring. The game cuts it from the first idle frame, the one that looks down at you: 20×20 pixels round the middle of the head (`trFace` in `js/royale/trainers.js`, since 1.129.0). Until the sprite is in, the ring shows the trainer's initial.

## History

The first set was 26 Gen 3 (Emerald) sprites from the [pokeemerald](https://github.com/pret/pokeemerald) disassembly, made by `tools/import_trainers.py` and `tools/polish_trainers.py`. They looked too small and pixelated, so the Royale moved to Gen 5 (Black/White and Black 2/White 2) sprites from The Spriters Resource's Overworld Entities sheet, cut by `tools/import_gen5_trainers.py` from `tools/gen5_manifest.json`. In 1.24.0 the trainers moved to Gen 4, to match the island's HeartGold/SoulSilver Pokémon and ground. The older scripts are kept for reference and are not used for the current files.
