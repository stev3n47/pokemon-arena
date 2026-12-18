# The surf (since 1.45.0)

The small waves that break along the Royale's beaches come from a drawing made with
[sprite-gen](https://github.com/aldegad/sprite-gen) (Apache-2.0, version 4.4.0) and its `pixel-draw` verb. In that verb a
Claude model writes the picture as a grid of palette keys, and sprite-gen checks the grid and renders it.

- `spec.json`: what was asked for. It is an effect of six 16 px frames (`birth`, `rise`, `peak`, `break`, `fade`, `gone`)
  of a wave seen from above, breaking towards a beach off the top of the picture, on a transparent background, in our
  foam whites and the sea's light blues.
- `grid-sprite-gen.txt`: sprite-gen's own output file (candidate 1, its own pick of two).
- `grid.txt`: the drawing the game uses. `ISL_SURF_GRID` in `index.html` holds the same rows. It is sprite-gen's drawing
  redrawn by hand: at play size its one-pixel lines and loose foam pixels were too faint to read, so the arcs were made
  two pixels thick with a blue underside, and the break was made a band of foam that thins out over the last two frames.

## How it was made

```bash
sprite-gen pixel-draw --spec tools/surf/spec.json --candidates 2 --effort high --out-dir runs/surf
```

Both candidates passed every gate, and sprite-gen's own pick took candidate 1. The hand redraw was checked and rendered
with no model call:

```bash
sprite-gen pixel-draw --grid tools/surf/grid.txt --kind effect --out-dir runs/surf-edit
```

## How the game uses it

`islSurfFrames` builds the six frames once, each turned four ways (with the beach to the north, east, south and west).
The surf spots are the same as before (`M.waves`: three in ten of the shallow cells next to sand or grass). `islWaves`
plays the six frames through once in the half of each spot's cycle that it shows, at two world px a pixel, turned to face
the nearest land and rolling up to 4 px in towards it. They took the place of the white curves drawn by code until
1.44.0. The 3D view does not draw them: its sea has its own shader.
