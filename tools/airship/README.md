# The airship drawing (since 1.43.0)

The Royale's airship in the stacked view is a voxel model built from a drawing made with
[sprite-gen](https://github.com/aldegad/sprite-gen) (Apache-2.0, version 4.4.0) and its `pixel-draw` verb. In that verb a
Claude model writes the picture as a grid of palette keys, and sprite-gen checks the grid and renders it.

- `spec.json`: what was asked for. It is a blueprint in two frames of 48 px that share one palette: `top` (the ship
  from straight above) and `side` (from its left). Both are at the same scale, with the nose to the right, from column 5
  (tail) to column 44 (nose).
- `grid.txt`: the drawing the game uses, which is sprite-gen's own output file. `BR_SHIP_GRID` in `index.html` holds the
  same rows.

## How it was made

```bash
sprite-gen pixel-draw --spec tools/airship/spec.json --candidates 2 --effort high --out-dir runs/airship
```

Both candidates passed every gate but G6. G6 checks that a set of frames is one figure at one height, and a view from
above is meant to be taller than a view from the side (36 px against 28 px here). Because no candidate passed, sprite-gen
picked none. Candidate 2 was then picked by hand: its black band reads clearly, its Poké Ball button sits on the side,
and its fins carry the white stripe.

To check an edited grid and render it again, with no model call:

```bash
sprite-gen pixel-draw --grid tools/airship/grid.txt --kind icon --out-dir runs/airship-edit
```

## How the game uses it

`mkShip` in the `STK` module of `index.html` reads the two views at 3.075 voxels per drawn pixel, so the 40 px from tail
to nose become 123 voxels (about 246 px in the world).

- **The envelope:** its radius along the ship is measured off the drawing. That gives a fat cylinder, a raised collar
  round the middle, a round nose and a short cone at the tail. Each bit of it takes its paint from whichever view sees
  it: the top view for the top, the side view for the sides. Bits that neither view shows take the paint that runs along
  the ship at that point.
- **The fins:** each fin is where the drawing has it, the flat pair from the top view and the upright pair from the
  side view. Their edges are smoothed between the drawing's pixels.
- **The pods, struts, propeller hubs and cabin:** they sit where the drawing puts them. The cabin takes its windows and
  its striped hatch from the side view. The Poké Ball buttons stand out from the band on each side.

The model is baked once per match like the trees, with the sun turned into the ship's frame so that it is lit from the
same side as the island. The propellers and running lights are drawn over it each frame. The flat view keeps 1.42.0's
pixel airship (`brShipRaster`), and the 3D view keeps its own model.
