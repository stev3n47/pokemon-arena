# The sea's crests (since 1.45.0)

The little wave crests that roll over the Royale's open sea come from a drawing made with
[sprite-gen](https://github.com/aldegad/sprite-gen) (Apache-2.0, version 4.4.0) and its `pixel-draw` verb. In that verb a
Claude model writes the picture as a grid of palette keys, and sprite-gen checks the grid and renders it.

- `spec.json`: what was asked for. It is a 32 px tile of deep sea seen from above, in four frames (`f1` to `f4`) of a swell
  rolling to the right, drawn in the seven colours of our own sea ramp (`GRD.R.sea` in `index.html`) and its foam.
- `grid.txt`: the drawing the game uses, which is sprite-gen's own output file. `ISL_SEA_GRID` in `index.html` holds the
  same rows.

## How it was made

```bash
sprite-gen pixel-draw --spec tools/sea/spec.json --candidates 2 --effort high --out-dir runs/sea
```

Both candidates passed every gate, and sprite-gen's own pick (by looking at the two side by side) took candidate 2.

To check an edited grid and render it again, with no model call:

```bash
sprite-gen pixel-draw --grid tools/sea/grid.txt --kind tile --out-dir runs/sea-edit
```

## How the game uses it

The tile is not laid down as a tile: repeated every 64 world px, its crests line up into a grid you can see. Instead,
`islCrestsArt` cuts the crests out of it (each a group of touching pixels that differ from the plain water, over all four
frames, taking the tile as wrapping round at its edges) and paints each one in four versions, one for each shade of
water it can lie on.

`islCrestsAt` scatters them over the sea once per chunk, on a jittered grid of 30 by 22 world px: about four in five
spots on deep water keep one, and two in five in the shallows. A crest is only placed where all of it lies on one kind of
water. `islCrests` draws them over the baked ground at two world px a pixel, each on its own frame of the loop (a frame
lasts 14 game ticks), so the sea moves without moving in step. On the deepest water a crest is drawn one shade brighter,
or it would not show. The 3D view does not draw them: its sea has its own shader.
