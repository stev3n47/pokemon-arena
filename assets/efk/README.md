# Effekseer effects

The GPU effects the game plays for ultimates, Protect, heals, KOs and level-ups.

They are sample effects that ship with the [Effekseer](https://effekseer.github.io) editor (version 1.80.8). The editor's sample readme says: "All the licenses of these effects are CC-0. We'd appreciate it if you could credit Effekseer and the contributor somewhere in your works."

| Folder | Contributor | Effects used |
|---|---|---|
| `ns` | NextSoft | MagicThunder, MagicTornade, MagicSword, MagicDark, MagicHeal2, MagicCold, MagicMeteo, PowerUp |
| `tk` | tktk | ToonWater, ToonHit |
| `v16` | Effekseer project (1.6 samples) | Aura01, Barrior01 |
| `afm` | AndrewFM | actionLines_radial2, fire |
| `pr` | Pierre | Benediction |

The runtime that plays them is EffekseerForWebGL 1.80.8 (MIT), in `assets/vendor/effekseer`.

## Rebuilding

`tools/efk_export.py` regenerates this folder from the editor's sample projects. It:

- exports each project to a runtime `.efk` file, using the editor's own command line (`Effekseer -cui -in <project> -e <file>`);
- copies the textures, models and materials each effect uses;
- halves textures until they fit in 256 px.

The script's docstring explains where to get the editor.

To add an effect:

1. Add it to `EFFECTS` in the script and run the script.
2. Add a line to `EFX` in `js/core/efk.js`.
