# Crossover roster assets

Non-Pokémon fighter sprites and UI assets for the arena's crossover roster,
pulled per the multiverse asset list. Nothing here is wired into `index.html`
yet. Several rosters are still missing because their only source, Spriters
Resource, blocks automated downloads (see **Still to download by hand**).

## What's here

### `lol/`: League of Legends (CommunityDragon)

From `raw.communitydragon.org`. Non-commercial use only, under Riot's Legal
Jibber Jabber policy.

- `icons/`: 173 champion square portraits, 128×128 PNG, named by alias (`Ahri.png`).
- `spells/`: 9 Summoner's Rift summoner-spell icons, 64×64 PNG.
- `items/`: 691 in-store item icons, 64×64 PNG, named by item ID.
- `roster.json`: champion manifest (id, name, alias, title, roles).
- `champions.json`, `items/items.json`, `spells/summoner-spells.json`: raw
  CommunityDragon metadata.

### `capcom/megaman/`: Mega Man (Sprites INC)

358 sheets ripped from Capcom games, from `sprites-inc.com`. The folder
layout mirrors the site's `/files/` paths, so
`capcom/megaman/EXE/EXE6/Navis/Aquaman_exe6.png` came from
`https://sprites-inc.com/files/EXE/EXE6/Navis/Aquaman_exe6.png`.

- `Classic/`: Mega Man, Bass, Treble, Proto Man and Duo from Power Battles /
  Power Fighters, Mega Man from Marvel vs. Capcom, and the Robot Master
  boss and weapon sheets from Power Battles, Power Fighters and their
  combined release (`PowerB`, `PowerF`, `PowerBF`). 2-dir-flip.
- `EXE/`: Battle Network 6. MegaMan.EXE (base, Beast Out, both Beast Overs,
  Full Synchro, battle effects), Proto Man and Bass (BN4–6), plus BN6 Navis,
  Beast Out, Cross forms, chip attacks and mugshots. 4-dir top-down.
- `Zero/`: Zero (all four Zero games), Omega, Copy X, X, the Four Guardians
  (Harpuia, Fefnir, Leviathan, Phantom), plus Zero 3 bosses and mugshots.
  2-dir-flip.
- `*/MainCharacters/*.png`: one portrait per character, usable on a select screen.

### `anime/luffy-gear5/`: Luffy Gear 5 (DeviantArt)

`luffy_gear5_thecube513.png`, an 820×6864 custom sheet by **TheCube513**,
from https://www.deviantart.com/thecube513/art/Luffy-Gear-5-Sprite-Sheet-957334150.
The page asks for credit as "TheCube513 on DeviantArt"; it states no other
usage terms. One Piece © Eiichiro Oda / Shueisha / Toei Animation. The sheet
has a two-tone green background and Spanish labels (Parado = idle,
Agache = crouch, Camina = walk, Salto = jump, Correr = run,
Cubrirse = guard, Especial Rayo = lightning special), so it needs the
background keyed out and frames sliced before the game can use it.

## Still to download by hand

Spriters Resource (`www.` and `sounds.`) answers every non-browser client
with a Cloudflare challenge, so these must be saved from a real browser:

| Roster | Link |
| --- | --- |
| JUS base cast (One Piece, Naruto, Bleach, DBZ) | https://www.spriters-resource.com/ds_dsi/jus/ |
| JUS hit / dash / clash SFX | https://sounds.spriters-resource.com/ds_dsi/jus/asset/406019/ |
| Sonic Battle | https://www.spriters-resource.com/game_boy_advance/sonicbattle/ |
| Sonic Advance 3 | https://www.spriters-resource.com/game_boy_advance/sonicadv3/ |
| Sonic Mania (Super Sonic, bosses) | https://www.spriters-resource.com/pc_computer/sonicmania/ |
| Sonic SFX | https://sounds.spriters-resource.com/game_boy_advance/sonicadv/asset/396162/ |
| Street Fighter Alpha 3 | https://www.spriters-resource.com/arcade/streetfighteralpha3/ |
| Mega Man SFX | https://sounds.spriters-resource.com/nes/mm/asset/401483/ |
| Undertale | https://www.spriters-resource.com/pc_computer/undertale/ |
| Undertale custom combat sheets | https://www.spriters-resource.com/custom_edited/undertalecustoms/ |

Mega Man Battle Network 6 and Mega Man Zero 3, also listed under Spriters
Resource in the asset list, came from Sprites INC instead (above).

## Licensing

Everything in `capcom/` and `anime/`, and anything still to come from the
list above, is fan-ripped or fan-made art of commercial characters. None of
it carries a redistribution licence. That is a change from the CC0 / CC-BY
assets in the rest of `assets/` (see `../../docs/HOSTING.md`). Update
`HOSTING.md` and the top-level README before shipping a release that uses
any of it.
