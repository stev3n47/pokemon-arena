# The towns' street furniture (since 1.46.0)

The Royale's towns got mailboxes, signboards, street lamps, benches, planters, a fountain, and fences in four kinds.
`town_sprites.py` packs them into a strip under the old atlas in `assets/arena.png`, and writes their names
(`tw_mail`, `tw_sign`, `tw_lamp`, `tw_bench`, `tw_plant`, `tw_fount`, `tw_fw`, `tw_fb`, `tw_fs`, `tw_fh`) into
`ATL` in `index.html`.

Most of them were drawn with [sprite-gen](https://github.com/aldegad/sprite-gen) (Apache-2.0, version 4.4.0) and its
`pixel-draw` verb. In that verb a Claude model writes each picture as a grid of palette keys, and sprite-gen checks the
grid and renders it. The tool was run; none of its code is in the game.

- `props-spec.json`: what was asked for. It covers five 32 px frames, each one object standing on the bottom row, seen
  from the front and a little above as in the GBA and DS games' overworlds: `mailbox`, `signpost` (a blank board),
  `lamp`, `bench` and `planter`.
- `props-grid.txt`: the frames the game uses. Each object is taken from whichever of the two candidates drew it better
  (mailbox and bench from candidate 2; signpost, lamp and planter from candidate 1). They are re-keyed to one palette.
- `fountain-spec.json`: a 48 px fountain. It has a grey stone basin of water, a pedestal with a small upper bowl, and
  spray that rises about 14 px and falls back in arcs.
- `fountain-grid.txt`: sprite-gen's own output for it (candidate 1, its own pick of two; both passed every gate). If
  the file is missing, the script draws a plainer fountain by code instead.
- The fences are drawn by hand in the script, because they must join end to end: each piece is 16 px (two cells)
  wide. There are white pickets (`PICKET`), brown rails (`RAILS`) and a stone wall (`WALL`). The hedge is drawn by code
  (`hedge()`).

## How it was made

```bash
sprite-gen pixel-draw --spec tools/town/props-spec.json --candidates 2 --effort high --out-dir runs/town-props
sprite-gen pixel-draw --spec tools/town/fountain-spec.json --candidates 2 --effort high --out-dir runs/town-fountain
```

To rebuild the strip, run this from the repository root. It needs Pillow and no model call:

```bash
python3 tools/town/town_sprites.py                      # write the strip and the ATL names
python3 tools/town/town_sprites.py --preview sheet.png  # also save an enlarged sheet on grass to look at
```

The old atlas is the top 314 rows of `arena.png`. The strip is built afresh under them on every run, so a second run
changes nothing. Bump `ART_V` in `index.html` when the strip changes, so browsers fetch the new atlas.

## How the game uses them

In the flat view, `islMake` places them as props:

- a fence along the front of each house's yard, with a gap at the door and a mailbox beside it;
- in Vermilion, Celadon and Saffron, lamps along the main street and either side of the Gym's and the landmark's doors (elsewhere those
  doors get planters);
- a signboard where the main street leaves town at each end;
- benches, planters and the fountain on the square.

Each town's theme (`ISL_THEME` in `index.html`) picks its fence, whether it has mailboxes or lamps, and its square.

The stacked view does not use these sprites. `mkTown` in the `STK` module builds a voxel model of each one in the same
colours.

The 3D view stands the sprites up as cards, like the rest of the scenery.
