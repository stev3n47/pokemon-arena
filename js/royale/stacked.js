'use strict';
// Royale: sprite stacking: trees, houses and the airship built from layers, so the view can turn.
// ===== SPRITE STACKING: the Royale's stacked view (since 1.37.0) =====
// Each piece of the island's scenery becomes a small voxel model, cut into one image per layer of height ("slices"). A slice
// is drawn turned by the camera's angle and each layer one voxel higher up the screen than the one under it, so a stack reads
// as a solid thing that keeps its shape from every side. Voxels are 2 world px, like a baked ground pixel. The light is baked
// into the voxels from a fixed sun (west-south-west, high), so the lit sides stay put as the camera turns, and each model casts
// a shadow onto the ground the same way. Trainers and Pokemon stay upright sprites, turned to the row that faces their way.
// The camera turns in 45-degree steps ([ and ], or the turn buttons by the map); brRender draws the ground turned, the stacks
// and sprites upright, and the effects turned at a body's height so shots still leave the Pokemon that fire them.
const STK = (function () {
  const V = 2; // world px per voxel
  const SUN = (function () { const x = -0.45, y = 0.25, z = 0.86, l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; })(); // towards the sun: west, a little south, high
  const SH = [-SUN[0] / SUN[2], -SUN[1] / SUN[2]]; // ground shadow offset per voxel of height (east, a little north, like the 2D view's shadows)
  const hex = function (h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const shade = function (c, k) { return k < 0 ? c.map(function (v) { return Math.round(v * (1 + k)); }) : c.map(function (v) { return Math.round(v + (255 - v) * k); }); };
  const ramp = function (h, n, lo, hi) { const c = typeof h === 'string' ? hex(h) : h, out = []; for (let i = 0; i < n; i++) { const k = lo + (hi - lo) * i / (n - 1); out.push(shade(c, k)); } return out; };
  // ---- the colours: trees, rocks and tufts to go with our ground (GRD), the 2D view's building paints ----
  const R = {
    leaf: [[44, 54, 38], [66, 78, 52], [82, 96, 54], [99, 123, 49], [123, 165, 41], [140, 188, 52], [160, 206, 72]],
    trunk: [[52, 38, 34], [78, 56, 44], [104, 76, 56], [128, 96, 66]],
    rock: [[62, 54, 49], [86, 74, 66], [110, 96, 83], [136, 119, 101], [162, 143, 121], [187, 167, 143], [210, 192, 166]], // (our ground's rock, a little warmer and darker so a boulder stands off it)
    tuft: [[64, 135, 79], [87, 162, 87], [118, 187, 95], [160, 211, 110]], // (our ground's grass, GRD's ramp, from its middle up)
    stone: [[66, 62, 66], [92, 88, 88], [118, 114, 110], [146, 142, 134], [176, 172, 160], [204, 200, 186]],
    wood: [[66, 40, 28], [96, 60, 38], [126, 84, 52], [152, 106, 68], [178, 132, 88]],
    iron: [[44, 40, 44], [70, 66, 70], [98, 94, 96]],
    gold: [[120, 84, 20], [176, 130, 34], [224, 176, 64], [250, 214, 110]],
    glass: [[44, 78, 112], [86, 150, 196], [124, 196, 236], [196, 236, 252]],
    lamp: [[200, 150, 60], [250, 214, 110], [255, 244, 190]],
    white: [[150, 150, 160], [196, 196, 204], [232, 232, 236], [252, 252, 252]],
    red: [[120, 30, 30], [178, 48, 42], [224, 72, 60], [244, 110, 96]],
    black: [[30, 26, 32], [42, 36, 46]],
    brick: [[86, 40, 34], [128, 62, 50], [168, 88, 74]],
  };
  // ---- a voxel model: W x D x H cells, each 0 (empty) or 1 + a material's index ----
  function Vox(W, D, H) { this.W = W; this.D = D; this.H = H; this.a = new Uint8Array(W * D * H); this.mats = []; this.mid = {}; this.tint = new Int8Array(W * D * H); }
  Vox.prototype.mat = function (name, rmp, opt) { if (this.mid[name] !== undefined) return this.mid[name]; opt = opt || {}; this.mats.push({ r: rmp, noise: opt.noise || 0, flat: opt.flat || 0, lift: opt.lift || 0 }); return (this.mid[name] = this.mats.length - 1); };
  Vox.prototype.i = function (x, y, z) { return (z * this.D + y) * this.W + x; };
  Vox.prototype.in = function (x, y, z) { return x >= 0 && y >= 0 && z >= 0 && x < this.W && y < this.D && z < this.H; };
  Vox.prototype.set = function (x, y, z, m, t) { x = Math.round(x); y = Math.round(y); z = Math.round(z); if (!this.in(x, y, z)) return; const i = this.i(x, y, z); this.a[i] = m + 1; this.tint[i] = t || 0; };
  Vox.prototype.get = function (x, y, z) { return this.in(x, y, z) ? this.a[this.i(x, y, z)] : (z < 0 ? 255 : 0); };
  Vox.prototype.box = function (x0, y0, z0, x1, y1, z1, m) { for (let z = z0; z < z1; z++) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) this.set(x, y, z, m); };
  Vox.prototype.disk = function (cx, cy, z, r, m, fn) { for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, rr = fn ? fn(Math.atan2(dy, dx), r) : r; if (dx * dx + dy * dy <= rr * rr) this.set(x, y, z, m); } };
  // ---- the light, baked: each voxel gets a step of its material's ramp from the faces it shows ----
  const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  function bake(M, seed, L) { // (L: where the sun is in the model's own frame, when that is not the world's: the airship)
    const W = M.W, D = M.D, H = M.H, rnd = hash(seed || 1), slices = [], SU = L || SUN, id = new ImageData(W, D), px = id.data; // (one image reused for every layer, each kept cropped to what it holds)
    for (let z = 0; z < H; z++) { let x0 = W, x1 = -1, y0 = D, y1 = -1;
      for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) {
        const v = M.a[M.i(x, y, z)]; if (!v) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; const mt = M.mats[v - 1];
        let nx = 0, ny = 0, nz = 0, open = 0; for (let k = 0; k < 6; k++) { const d = DIRS[k]; if (!M.get(x + d[0], y + d[1], z + d[2])) { nx += d[0]; ny += d[1]; nz += d[2]; open++; } }
        let s;
        if (!open && !M.lit) s = 0.15; // inside: never seen (a boulder lights them as the face they lie under: the stacked view shows a row of them between layers)
        else { const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const q = M.nf && M.nf(x, y, z); if (q) { nx = q[0]; ny = q[1]; nz = q[2]; } // (a smooth body can say its own normal: no stair-step bands)
          const d = Math.max(0, nx * SU[0] + ny * SU[1] + nz * SU[2]);
          let occ = 0; for (let dz = 1; dz <= 3; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (M.get(x + dx, y + dy, z + dz) && M.get(x + dx, y + dy, z + dz) !== 255) occ++; // what hangs over it
          s = 0.18 + 0.78 * d - 0.022 * occ + (nz > 0.5 ? 0.06 : 0);
          s = s * (1 - mt.flat) + 0.62 * mt.flat; }
        s += mt.lift + (rnd() - 0.5) * mt.noise + M.tint[M.i(x, y, z)] * 0.12;
        const r = mt.r, k = Math.max(0, Math.min(r.length - 1, Math.round(s * (r.length - 1)))), col = r[k], o = (y * W + x) * 4;
        px[o] = col[0]; px[o + 1] = col[1]; px[o + 2] = col[2]; px[o + 3] = 255;
      }
      if (x1 < 0) { slices.push(null); continue; }
      const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; c.getContext('2d').putImageData(id, -x0, -y0); c._x = x0; c._y = y0; slices.push(c); // (where it sits in the layer: _x, _y)
      for (let y = y0; y <= y1; y++) px.fill(0, (y * W + x0) * 4, (y * W + x1 + 1) * 4);
    }
    if (M.noShadow) return { W: W, D: D, H: H, slices: slices, pics: [] }; // (the airship casts its own, from above)
    // the shadow it casts, in world directions (voxels): every voxel throws a point SH * z away from its foot
    const sw = Math.ceil(W + H * Math.abs(SH[0])) + 2, sd = Math.ceil(D + H * Math.abs(SH[1])) + 2, ox = SH[0] < 0 ? Math.ceil(H * -SH[0]) + 1 : 1, oy = SH[1] < 0 ? Math.ceil(H * -SH[1]) + 1 : 1;
    const sc = document.createElement('canvas'); sc.width = sw; sc.height = sd; const sg = sc.getContext('2d'), sid = sg.createImageData(sw, sd), sp = sid.data;
    for (let z = 0; z < H; z++) for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) if (M.a[M.i(x, y, z)]) {
      for (let t = 0; t <= 1; t += 0.5) { const zz = z + t, X = Math.floor(x + ox + zz * SH[0]), Y = Math.floor(y + oy + zz * SH[1]); if (X >= 0 && Y >= 0 && X < sw && Y < sd) sp[(Y * sw + X) * 4 + 3] = 255; } }
    for (let i = 0; i < sp.length; i += 4) if (sp[i + 3]) { sp[i] = 18; sp[i + 1] = 26; sp[i + 2] = 52; }
    sg.putImageData(sid, 0, 0);
    return { W: W, D: D, H: H, slices: slices, shadow: sc, sox: ox, soy: oy, pics: [] };
  }
  function hash(seed) { let a = seed >>> 0 || 1; return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // ---- the models ----
  function mkTree(seed, big) { // HGSS's pine: a trunk and four scalloped tiers, each narrower than the one under it
    const k = big ? 1 : 0.76, r0 = 16 * k, W = Math.ceil(r0 * 2 + 4), H = Math.round(31 * k), M = new Vox(W, W, H), rnd = hash(seed), c = W / 2;
    const leaf = M.mat('leaf', R.leaf, { noise: 0.16 }), trunk = M.mat('trunk', R.trunk, { noise: 0.1 });
    M.box(Math.floor(c - 2), Math.floor(c - 2), 0, Math.ceil(c + 2), Math.ceil(c + 2), Math.round(6 * k), trunk);
    const tiers = 4, ph = rnd() * 6.28, lobes = 7 + Math.floor(rnd() * 3);
    for (let t = 0; t < tiers; t++) {
      const zb = Math.round((3 + t * 6.6) * k), th = Math.round(9 * k), rb = r0 * (1 - t * 0.21);
      for (let z = zb; z < Math.min(H, zb + th); z++) { const f = (z - zb) / th, r = rb * (1 - f * 0.62) + (f < 0.2 ? -1.2 * (0.2 - f) * 5 : 0);
        M.disk(c, c, z, r, leaf, function (a, rr) { return rr * (1 + 0.1 * Math.sin(a * lobes + ph + t * 1.3)) + (rnd() - 0.5) * 0.7; }); }
      for (let a = 0; a < 6.28; a += 0.21) { const x = Math.round(c + Math.cos(a) * (rb - 0.6)), y = Math.round(c + Math.sin(a) * (rb - 0.6)); if (M.in(x, y, zb)) M.tint[M.i(x, y, zb)] = -2; } // the tier's dark lower rim
    }
    for (let z = H - 3; z < H; z++) M.disk(c, c, z, (H - z) * 0.9, leaf);
    return bake(M, seed);
  }
  function mkRock(seed, s) { // a boulder cut into flat faces: half an egg trimmed by a few planes, each face lit as one (stacked discs lit layer by layer read as a beehive), a crack or two over the top
    const r0 = 7.5 * s, W = Math.ceil(r0 * 2 + 3), H = Math.round(8.5 * s), M = new Vox(W, W, H), rnd = hash(seed), c = W / 2, m = M.mat('rock', R.rock, { noise: 0.05 });
    const ax = 0.86 + rnd() * 0.14, ay = 0.86 + rnd() * 0.14, P = [], nP = 8 + Math.floor(rnd() * 3), a0 = rnd() * 6.2832;
    for (let i = 0; i < nP; i++) { const a = a0 + i * 2.39996 + (rnd() - 0.5) * 0.5, el = i === 0 ? 1.4 : i < 3 ? 0.8 + rnd() * 0.3 : 0.35 + rnd() * 0.45; // (the first cut is the top's flat; then two high shoulders, then the sides)
      const n = [Math.cos(a) * Math.cos(el), Math.sin(a) * Math.cos(el), Math.sin(el)]; P.push([n[0], n[1], n[2], i === 0 ? 0.8 + rnd() * 0.08 : 0.74 + rnd() * 0.16]); }
    const at = function (x, y, z) { const u = (x + 0.5 - c) / (r0 * ax), v = (y + 0.5 - c) / (r0 * ay), w = (z + 0.5) / H; // (in the egg's own units; returns how far out of it, and which face is nearest)
      let e = Math.sqrt(u * u + v * v + w * w) - 1, k = -1; for (let i = 0; i < P.length; i++) { const p = P[i], d = p[0] * u + p[1] * v + p[2] * w - p[3]; if (d > e) { e = d; k = i; } } return [e, k, u, v, w]; };
    const cr = []; for (let i = 0; i < 1 + Math.floor(rnd() * 2); i++) { const a = rnd() * 3.1416; cr.push([Math.cos(a), Math.sin(a), (rnd() - 0.5) * 0.5]); } // the cracks: lines over the top
    for (let z = 0; z < H; z++) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const q = at(x, y, z); if (q[0] > 0) continue;
      let t = 0; if (q[0] > -0.14 && q[4] > 0.35) for (let i = 0; i < cr.length; i++) { const d = Math.abs(q[2] * cr[i][1] - q[3] * cr[i][0] - cr[i][2]); if (d < 0.05) t = -3; else if (d < 0.11 && q[2] * cr[i][1] - q[3] * cr[i][0] - cr[i][2] > 0 && t === 0) t = 1; } // (dark in the crack, lit on its far lip)
      M.set(x, y, z, m, t); }
    M.lit = true; M.nf = function (x, y, z) { const q = at(x, y, z), k = q[1]; let n = k < 0 ? [q[2] / (r0 * ax), q[3] / (r0 * ay), q[4] / H] : [P[k][0] / (r0 * ax), P[k][1] / (r0 * ay), P[k][2] / H]; const l = Math.hypot(n[0], n[1], n[2]) || 1; return [n[0] / l, n[1] / l, n[2] / l]; };
    return bake(M, seed);
  }
  function mkTuft(seed) { const M = new Vox(7, 6, 4), rnd = hash(seed), m = M.mat('tuft', R.tuft, { noise: 0.25, lift: 0.1 });
    for (let i = 0; i < 6; i++) { const x = 1 + Math.floor(rnd() * 5), y = 1 + Math.floor(rnd() * 4), h = 2 + Math.floor(rnd() * 2); for (let z = 0; z < h; z++) M.set(x + (z === h - 1 ? (rnd() < 0.5 ? -1 : 1) * (rnd() < 0.5 ? 1 : 0) : 0), y, z, m); }
    return bake(M, seed); }
  function mkLantern() { const M = new Vox(9, 9, 19), s = M.mat('stone', R.stone, { noise: 0.06 }), l = M.mat('lamp', R.lamp, { flat: 0.8, lift: 0.25 });
    M.box(1, 1, 0, 8, 8, 2, s); M.box(2, 2, 2, 7, 7, 3, s); M.box(3, 3, 3, 6, 6, 10, s); M.box(1, 1, 10, 8, 8, 11, s); M.box(2, 2, 11, 7, 7, 15, s); M.box(3, 3, 12, 6, 6, 14, l);
    for (let x = 2; x <= 6; x += 4) for (let y = 3; y <= 5; y++) { M.set(x, y, 12, l); M.set(x, y, 13, l); } for (let y = 2; y <= 6; y += 4) for (let x = 3; x <= 5; x++) { M.set(x, y, 12, l); M.set(x, y, 13, l); }
    M.box(0, 0, 15, 9, 9, 16, s); M.box(1, 1, 16, 8, 8, 17, s); M.box(3, 3, 17, 6, 6, 18, s); M.set(4, 4, 18, s); return bake(M, 3); }
  function mkBarrel() { const M = new Vox(13, 13, 15), w = M.mat('wood', R.wood, { noise: 0.12 }), ir = M.mat('iron', R.iron), c = 6.5;
    for (let z = 0; z < 15; z++) { const r = 5.2 + Math.sin(z / 14 * Math.PI) * 1.1; M.disk(c, c, z, r, z === 2 || z === 3 || z === 11 || z === 12 ? ir : w); } return bake(M, 5); }
  function mkCrate(h) { const M = new Vox(13, 13, h), w = M.mat('wood', R.wood, { noise: 0.1 }), d = M.mat('dark', R.wood.slice(0, 3));
    M.box(0, 0, 0, 13, 13, h, w); for (let z = 0; z < h; z++) for (let i = 0; i < 13; i++) { if (z < 2 || z >= h - 2 || i < 2 || i > 10) { M.set(i, 0, z, d); M.set(i, 12, z, d); M.set(0, i, z, d); M.set(12, i, z, d); } }
    for (let i = 0; i < 13; i++) { M.set(i, i, h - 1, d); } return bake(M, h); }
  function mkChest() { const M = new Vox(14, 9, 10), w = M.mat('wood', R.wood, { noise: 0.1 }), g = M.mat('gold', R.gold);
    M.box(0, 0, 0, 14, 9, 7, w); for (let x = 1; x < 13; x++) for (let z = 7; z < 10; z++) { const yy = z === 9 ? 2 : 1; M.box(x, yy, z, x + 1, 9 - yy, z + 1, w); }
    for (let z = 0; z < 10; z++) { M.set(0, 0, z, g); M.set(13, 0, z, g); M.set(0, 8, z, g); M.set(13, 8, z, g); } M.box(6, 8, 4, 8, 9, 7, g); return bake(M, 9); }
  function mkPillar(h) { const M = new Vox(11, 11, h), s = M.mat('stone', R.stone, { noise: 0.07 });
    M.box(0, 0, 0, 11, 11, 2, s); M.box(1, 1, 2, 10, 10, 3, s); for (let z = 3; z < h - 3; z++) M.disk(5.5, 5.5, z, 3.6, s, function (a, r) { return r + (Math.cos(a * 8) > 0.6 ? -0.6 : 0); });
    M.box(1, 1, h - 3, 10, 10, h - 2, s); M.box(0, 0, h - 2, 11, 11, h, s); return bake(M, h); }
  function mkStatue() { const M = new Vox(17, 17, 36), s = M.mat('stone', R.stone, { noise: 0.08 }), c = 8.5;
    M.box(0, 0, 0, 17, 17, 3, s); M.box(1, 1, 3, 16, 16, 5, s);
    for (let z = 5; z < 25; z++) { const f = (z - 5) / 20; M.disk(c, c + 0.5, z, 6 - f * 2.6, s); } // robe
    for (let z = 15; z < 21; z++) { M.set(c - 1, c + 3.5, z, s); M.set(c, c + 3.5, z, s); } // hands held together in front
    for (let z = 25; z < 33; z++) { const f = (z - 29) / 4; M.disk(c, c, z, 3.7 * Math.sqrt(Math.max(0, 1 - f * f)) + 0.6, s); } // head
    for (let z = 27; z < 34; z++) M.disk(c, c - 0.6, z, 2.6 + (z < 30 ? 1.2 : 0.4), s, function (a, r) { return Math.sin(a) > 0.4 ? 0 : r; }); // hood at the back
    return bake(M, 7); }
  function mkBld(p) { // the Center, Mart, Gym, houses and a town's landmark: walls with windows and a door on the south side, a storey at a time, and their roof
    // (since 1.46.0: the town's wall colour, storeys, flat roofs inside a parapet, a tower's steep roof and spire, a museum's columns, a shop's awning)
    const sty = p.sty || '', fl = p.fl || 1, flat = !!ISL_FLAT[sty], tower = sty === 'tower', gable = p.kind === 'house' && !flat && !tower;
    const o = 1, W = Math.round(p.w / V), D = Math.round(p.d / V), wh0 = p.kind === 'gym' ? 20 : p.kind === 'house' && !sty ? 14 : 17, wh = wh0 + (fl - 1) * 11;
    const roofH = gable ? Math.ceil((D / 2 + o) * 0.85) : tower ? Math.ceil(Math.min(W, D) / 2) + 1 : flat ? 2 : p.kind === 'gym' ? 4 : 6, MW = W + o * 2, MD = D + o * 2, H = wh + roofH + (gable ? 4 : tower ? 9 : 3), M = new Vox(MW, MD, H);
    const wallC = p.wall || (p.kind === 'center' ? '#f4f0ea' : p.kind === 'mart' ? '#e6eef8' : p.kind === 'gym' ? '#c8ccd6' : '#efe4cc');
    const wall = M.mat('wall', ramp(wallC, 5, -0.45, 0.12), { noise: 0.04 }), base = M.mat('base', ramp(wallC, 4, -0.6, -0.15)), glass = M.mat('glass', sty === 'mansion' ? [[40, 42, 66], [56, 60, 92], [80, 86, 122]] : R.glass, { flat: 0.5, lift: 0.1 }),
      roof = M.mat('roof', ramp(p.roof, 6, -0.6, 0.3), { noise: gable ? 0.05 : 0.02 }), roofD = M.mat('roofd', ramp(p.roof, 4, -0.7, -0.1)), wood = M.mat('wood', R.wood), frame = M.mat('frame', [[42, 34, 48], [64, 54, 70]]);
    // walls
    M.box(o, o, 0, o + W, o + D, wh, wall); M.box(o, o, 0, o + W, o + D, 2, base);
    for (let f = 1; f < fl; f++) M.box(o, o, wh0 + (f - 1) * 11 - 1, o + W, o + D, wh0 + (f - 1) * 11, base); // (a band between storeys)
    const wz = Math.round(wh0 * 0.38), door = sty === 'gate' ? 11 : p.kind === 'house' && !sty ? 4 : 7, dx0 = o + Math.round(W / 2 - door / 2), dh = p.kind === 'house' && !sty ? 9 : sty === 'gate' ? 13 : 11;
    const win = function (fx, fy, axis, len, z0, skip) { for (let a = 3; a + 3 <= len - 2; a += 7) { for (let i = 0; i < 3; i++) for (let z = z0; z < z0 + 4; z++) { const x = axis ? fx + a + i : fx, y = axis ? fy : fy + a + i; if (skip && axis && x >= dx0 - 2 && x < dx0 + door + 2 && fy === o + D - 1) continue; M.set(x, y, z, glass, i === 0 && z === z0 + 3 ? 2 : 0); } } };
    for (let f = 0; f < fl; f++) { const z0 = f ? wh0 + (f - 1) * 11 + 3 : wz; if (sty === 'museum' && !f) continue; win(o, o + D - 1, 1, W, z0, !f); win(o, o, 1, W, z0, false); win(o, o, 0, D, z0, false); win(o + W - 1, o, 0, D, z0, false); }
    const glassDoor = p.kind === 'center' || p.kind === 'mart' || sty === 'lab' || sty === 'dept' || sty === 'station' || sty === 'shop';
    for (let x = dx0 - 1; x < dx0 + door + 1; x++) for (let z = 0; z < dh + 1; z++) M.set(x, o + D - 1, z, frame);
    for (let x = dx0; x < dx0 + door; x++) for (let z = 0; z < dh; z++) M.set(x, o + D - 1, z, glassDoor ? glass : sty === 'gate' || tower ? frame : wood, x === dx0 + (door >> 1) ? -1 : 0);
    if (p.kind === 'mart' || p.sign) { const sgn = M.mat('sign', ramp(p.kind === 'mart' ? '#3f74d0' : mix(p.roof, -0.12), 4, -0.4, 0.2), { flat: 0.6 }); for (let x = dx0 - 3; x < dx0 + door + 3; x++) for (let z = dh + 1; z < dh + 4; z++) M.set(x, o + D, z, sgn, z === dh + 2 && (x & 1) ? 3 : 0); }
    if (p.kind === 'gym') { const gd = M.mat('gold', R.gold); for (let z = 0; z < wh; z++) for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) { M.set(o + k * (W - 1), o + j * (D - 1), z, gd); } }
    if (sty === 'museum') { const wt = M.mat('col', R.white); for (let x = o + 2; x + 2 <= o + W - 1; x += 6) { if (x + 2 > dx0 - 1 && x < dx0 + door + 1) continue; M.box(x, o + D, 0, x + 2, o + D + 1, wh - 1, wt); } M.box(o, o + D, wh - 1, o + W, o + D + 1, wh, wt); } // (columns along the front, a beam over them)
    if (sty === 'shop') { const aw = M.mat('awning', ramp(p.roof, 4, -0.4, 0.2), { flat: 0.6 }), wt = M.mat('awnw', R.white, { flat: 0.6 }); for (let x = o; x < o + W; x++) for (let z = wz + 5; z < wz + 7; z++) M.set(x, o + D, z, (x >> 1) & 1 ? wt : aw); } // (a striped awning)
    // roofs
    if (gable) { // a gable, the ridge along its length, shingle rows, a chimney
      for (let k = 0; k <= roofH; k++) { const hd = (D / 2 + o) - k / 0.85; if (hd < 0.5) break; const y0 = Math.round(MD / 2 - hd), y1 = Math.round(MD / 2 + hd); M.box(0, Math.max(0, y0), wh + k, MW, Math.min(MD, y1), wh + k + 1, (k % 3 === 2) ? roofD : roof);
        for (let x = 0; x < MW; x += MW - 1) for (let y = Math.max(0, y0 + 1); y < Math.min(MD, y1) - 1; y++) M.set(x, y, wh + k, wall); } // (the gable ends are wall)
      if (!sty || sty === 'mansion') { const br = M.mat('brick', R.brick, { noise: 0.1 }), cx = Math.round(MW * (sty ? 0.18 : 0.72)); M.box(cx, Math.round(MD * 0.3), wh, cx + 3, Math.round(MD * 0.3) + 3, wh + roofH + 3, br); }
      if (sty === 'school') { const cx = Math.round(MW / 2) - 3, cy = Math.round(MD / 2) - 3, top = wh + roofH - 2; M.box(cx, cy, top - 3, cx + 6, cy + 6, top + 4, wall); M.box(cx - 1, cy - 1, top + 4, cx + 7, cy + 7, top + 5, roofD); const wt = M.mat('clock', R.white, { flat: 0.8 }); M.box(cx + 1, cy + 6, top, cx + 5, cy + 7, top + 3, wt); } // (a clock tower on the ridge)
    } else if (tower) { // a steep roof, a layer in each way, up to a spire
      let k = 0; for (; k < roofH; k++) { if (MW - 2 * k < 2 || MD - 2 * k < 2) break; M.box(k, k, wh + k, MW - k, MD - k, wh + k + 1, k % 3 === 2 ? roofD : roof); }
      const gd = M.mat('gold', R.gold), cx = MW >> 1, cy = MD >> 1; for (let z = wh + k; z < Math.min(H, wh + k + 8); z++) M.set(cx, cy, z, z === wh + k + 7 ? gd : base);
    } else if (flat) { // a flat roof inside a parapet, and what stands on it
      M.box(0, 0, wh, MW, MD, wh + 1, roof); M.box(0, 0, wh + 1, MW, 2, wh + 2, base); M.box(0, MD - 2, wh + 1, MW, MD, wh + 2, base); M.box(0, 0, wh + 1, 2, MD, wh + 2, base); M.box(MW - 2, 0, wh + 1, MW, MD, wh + 2, base);
      const grey = M.mat('vent', R.stone || R.iron), box = function (x, y, bw, bd, bh) { M.box(x, y, wh + 1, x + bw, y + bd, wh + 1 + bh, grey); };
      if (sty === 'lab') { const wt = M.mat('dish', R.white, { flat: 0.4 }), cx = 9, cy = 8; for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 4; x <= cx + 4; x++) if (Math.hypot(x - cx, y - cy) <= 4.2) M.set(x, y, wh + 3, wt); M.box(cx, cy, wh + 1, cx + 1, cy + 1, wh + 3, grey); box(MW - 12, 5, 5, 4, 2); }
      else if (sty === 'dept') { const lf = M.mat('garden', R.leaf, { noise: 0.15 }); for (let x = 5; x + 5 < MW - 8; x += 8) M.box(x, 5, wh + 1, x + 5, MD - 6, wh + 3, lf); box(MW - 8, 5, 4, 4, 3); }
      else if (sty === 'station') M.box(6, 5, wh + 1, MW - 6, MD - 5, wh + 2, glass);
      else { box(5, 5, 4, 3, 2); box(MW - 10, 6, 4, 3, 2); }
    } else { // a low hipped roof with a flat top
      for (let k = 0; k < roofH; k++) M.box(k, k, wh + k, MW - k, MD - k, wh + k + 1, k === 0 ? roofD : roof);
      if (p.kind === 'gym') { M.box(0, 0, wh + roofH, MW, MD, wh + roofH + 1, roofD); M.box(2, 2, wh + roofH, MW - 2, MD - 2, wh + roofH + 1, roof); for (let y = 4; y < MD - 3; y += 3) M.box(3, y, wh + roofH, MW - 3, y + 1, wh + roofH + 1, roofD); } // a parapet, and seams across the flat roof like the 2D one
      if (p.kind === 'center') { const wt = M.mat('white', R.white, { flat: 0.6 }), rd = M.mat('red', R.red, { flat: 0.6 }), bk = M.mat('black', R.black, { flat: 1 }), z = wh + roofH - 1, cx = MW / 2, cy = MD / 2, r = Math.min(6.5, (MD - roofH * 2) / 2 + 1.5);
        for (let y = 0; y < MD; y++) for (let x = 0; x < MW; x++) { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy); if (d > r) continue; M.set(x, y, z + 1, d > r - 1.1 || Math.abs(dy) < 0.8 ? bk : d < 1.8 ? wt : dy < 0 ? rd : wt); } }
    }
    return bake(M, W * 31 + D);
  }
  // ---- the airship (since 1.43.0): a voxel model like the trees, painted from sprite-gen's drawing of it (BR_SHIP_GRID, a view from above
  // and one from the side), the paint picked by which of the two sees that bit of the ship. Its heading holds for the whole flight, so it is baked
  // once a match with the sun turned into its own frame: lit from the same side as the island. u runs nose-wards, v to starboard, z up; one voxel is V px.
  let SHIP = null;
  function mkShip(a) {
    const T = BR_SHIP_GRID.top, Sd = BR_SHIP_GRID.side, s = 3.075, W = 128, D = 108, H = 88, cu = 64, cv = 54, zc = 44, M = new Vox(W, D, H), part = new Int8Array(W * D * H);
    const col = function (u) { return Math.floor(4 + (u + 63) / s); }, rT = function (v) { return Math.floor(24 + v / s); }, rS = function (w) { return Math.floor(21 - w / s); }; // (where a spot of it is in each view: the drawing's 40 px from tail to nose are 123 voxels)
    const key = function (F, r, c) { return r >= 0 && r < 48 && c >= 0 && c < 48 ? F[r].charAt(c) : '.'; };
    const mt = {
      red: M.mat('red', [[104, 20, 34], [150, 32, 44], [200, 52, 52], [228, 72, 68], [248, 108, 92], [255, 150, 124]], { noise: 0.03 }),
      white: M.mat('white', [[108, 114, 142], [156, 162, 186], [200, 204, 220], [230, 232, 240], [246, 246, 250], [255, 255, 255]], { noise: 0.03 }),
      black: M.mat('black', [[20, 18, 24], [30, 28, 36], [46, 42, 54], [64, 60, 76]]),
      metal: M.mat('metal', [[52, 58, 72], [86, 94, 110], [122, 130, 146], [150, 158, 174], [190, 196, 208]], { noise: 0.03 }),
      dark: M.mat('dark', [[30, 32, 44], [48, 52, 66], [72, 78, 94]]),
      glass: M.mat('glass', [[60, 110, 150], [110, 178, 220], [143, 208, 244], [206, 240, 255]], { flat: 0.45, lift: 0.1 }),
      gold: M.mat('gold', [[150, 110, 20], [204, 162, 30], [244, 204, 44], [255, 230, 120]]) };
    const MK = { r: ['red', 0], R: ['red', -1], w: ['white', 0], W: ['white', -1], k: ['black', 0], G: ['dark', 0], g: ['metal', 0], b: ['glass', 0], y: ['gold', 0], o: ['metal', 0], p: ['metal', 0] }; // (the drawing's keys; its outline is the edge of whatever it rings)
    const put = function (x, y, z, k, p, t) { const q = MK[k] || MK.w; if (!M.in(x, y, z)) return; M.set(x, y, z, mt[q[0]], q[1] + (t || 0)); part[M.i(x, y, z)] = p || 0; };
    const env = function (u) { // the envelope's radius along it, off the drawing: a fat cylinder, a collar round its middle, a round nose, a short cone at the tail
      if (u > 60 || u < -63) return 0; if (u > 44) { const t = (u - 44) / 16; return 18.45 * Math.sqrt(Math.max(0, 1 - t * t)); }
      if (u >= -4.6 && u <= 17) return u < -3.6 || u > 16 ? 20.5 : 21.5; if (u >= -38) return 18.45;
      const P = [[-38, 18.45], [-40.5, 15.4], [-46, 15.4], [-50.5, 12.3], [-57, 9.2], [-61, 6], [-63, 0]]; for (let i = 1; i < P.length; i++) if (u >= P[i][0]) { const f = (u - P[i][0]) / (P[i - 1][0] - P[i][0]); return P[i][1] + (P[i - 1][1] - P[i][1]) * f; } return 0; };
    const OK = 'rRwWk', along = function (c) { for (let d = 0; d < 3; d++) { const k = key(T, 21, c + (c > 24 ? -d : d)); if (OK.indexOf(k) >= 0) return k; } return 'w'; }; // (the paint along the ship at a column: its middle row from above, the outline stepped over)
    const paint = function (u, v, w, d) { const c = col(u), up = w / d >= 0.45; let r = up ? rT(v) : rS(w), k = key(up ? T : Sd, r, c); // seen from above, or from the side
      if (c <= 11 && k === 'R') k = 'w'; // (the top fin seen edge-on: a fin of its own here)
      if (!up && c >= 16 && c <= 23 && r >= 20 && r <= 26) k = '.'; // (the near pod, drawn over the side)
      return OK.indexOf(k) < 0 ? along(c) : k; }; // (anything else: the paint along the ship there)
    const FIN = 'rRwo', fin = function (F, rf, cf) { // is a fin here (rf, cf: where in the view, in its pixels), its edges smoothed between the drawing's pixels; and its paint
      const r0 = Math.floor(rf - 0.5), c0 = Math.floor(cf - 0.5), fr = rf - 0.5 - r0, fc = cf - 0.5 - c0, m = function (r, c) { return FIN.indexOf(key(F, r, c)) >= 0 ? 1 : 0; };
      const o = (m(r0, c0) * (1 - fc) + m(r0, c0 + 1) * fc) * (1 - fr) + (m(r0 + 1, c0) * (1 - fc) + m(r0 + 1, c0 + 1) * fc) * fr; if (o < 0.5) return null;
      return key(F, Math.floor(rf), Math.floor(cf)) === 'w' ? 'w' : 'r'; };
    for (let x = 0; x < W; x++) { const u = x + 0.5 - cu, r = env(u), ri = r + 2.5; if (r <= 0) continue;
      for (let y = Math.max(0, Math.floor(cv - ri)); y < Math.min(D, Math.ceil(cv + ri)); y++) { const v = y + 0.5 - cv;
        for (let z = Math.max(0, Math.floor(zc - ri)); z < Math.min(H, Math.ceil(zc + ri)); z++) { const w = z + 0.5 - zc, d = Math.sqrt(v * v + w * w); if (d > ri) continue;
          if (d > r) { const bu = u - 6.2, bw = w - 4.6, bd = Math.sqrt(bu * bu + bw * bw); if (Math.abs(v) > 18 && bd <= 6.2 && d <= r + (bd <= 4.6 ? 2 : 1)) put(x, y, z, bd <= 4.6 ? 'w' : 'k', 0, bd <= 4.6 ? 1 : 0); continue; } // a Poke Ball button on each side of the band, standing out of it
          put(x, y, z, paint(u, v, w, d), 1); } } }
    for (let x = 0; x < W; x++) { const u = x + 0.5 - cu, cf = 4 + (u + 63) / s, e = env(u) - 0.5; if (cf >= 12.5) continue; // the tail: four swept fins where the drawing has them (the flat pair from above, the upright pair from the side), 6 voxels thick
      for (let z = zc - 3; z < zc + 3; z++) for (let y = 0; y < D; y++) { const v = y + 0.5 - cv; if (Math.abs(v) <= e || M.a[M.i(x, y, z)]) continue; const k = fin(T, 24 + v / s, cf); if (k) put(x, y, z, k); }
      for (let y = cv - 3; y < cv + 3; y++) for (let z = 0; z < H; z++) { const w = z + 0.5 - zc; if (Math.abs(w) <= e || M.a[M.i(x, y, z)]) continue; const k = fin(Sd, 21 - w / s, cf); if (k) put(x, y, z, k); } }
    const PV = 44.6, PW = -7.7, PR = 7.7; // the engine pods (each a short capsule: dark at the back, grey, a red nose), the propellers' hubs, their struts
    for (let sd = -1; sd <= 1; sd += 2) { const yc = cv + sd * PV, zp = zc + PW;
      for (let x = 0; x < W; x++) { const u = x + 0.5 - cu, c = col(u); if (u < -24 || u > 2) continue; const cq = Math.max(-12.3, Math.min(-6.1, u)), du = u - cq;
        for (let y = Math.floor(yc - PR - 1); y <= Math.ceil(yc + PR + 1); y++) { const dv = y + 0.5 - yc;
          for (let z = Math.floor(zp - PR - 1); z <= Math.ceil(zp + PR + 1); z++) { const dw = z + 0.5 - zp;
            if (du * du + dv * dv + dw * dw <= PR * PR) put(x, y, z, c <= 18 ? 'G' : c >= 22 ? 'r' : 'g', sd > 0 ? 3 : 2);
            else if (u > -23 && u < -19.5 && Math.abs(dv) < 2 && Math.abs(dw) < 2) put(x, y, z, 'G'); } }
        if (c === 21) for (let y = 0; y < D; y++) { const v = y + 0.5 - cv; if (sd * v > env(u) - 1 && sd * v < PV - PR + 1) for (let z = Math.floor(zp - 1); z <= Math.floor(zp); z++) put(x, y, z, 'G'); } } }
    for (let x = 0; x < W; x++) { const u = x + 0.5 - cu, c = col(u); if (c < 17 || c > 31) continue; // the cabin under the collar, painted as the side view has it: a striped hatch at the back, four windows
      for (let y = cv - 9; y < cv + 9; y++) { const v = y + 0.5 - cv, av = Math.abs(v), top = -Math.sqrt(Math.max(0, env(u) * env(u) - v * v)) + 0.5;
        for (let z = 0; z < zc; z++) { const w = z + 0.5 - zc; if (w < -36.9 || w > top || M.a[M.i(x, y, z)]) continue; if (av > 7.5 && (w < -35 || c === 17 || c === 31)) continue; // (its corners rounded off)
          let k = key(Sd, rS(w), c); if (k === '.' || k === 'o') k = 'g'; if (k === 'b' && av < 8) k = 'g'; put(x, y, z, k); } } } // (the windows are in its sides)
    M.nf = function (x, y, z) { const i = M.i(x, y, z), p = part[i]; if (!p) return null; const u = x + 0.5 - cu, v = y + 0.5 - cv, w = z + 0.5 - zc;
      if (p === 1) { const dr = env(u + 0.5) - env(u - 0.5), d = Math.sqrt(v * v + w * w) || 1, nx = -dr, ny = v / d, nz = w / d, l = Math.sqrt(nx * nx + ny * ny + nz * nz); return [nx / l, ny / l, nz / l]; }
      const sd = p === 3 ? 1 : -1, cq = Math.max(-12.3, Math.min(-6.1, u)), nx = u - cq, ny = v - sd * PV, nz = w - PW, l = Math.hypot(nx, ny, nz) || 1; return [nx / l, ny / l, nz / l]; };
    M.noShadow = true; const ca = Math.cos(a), sa = Math.sin(a), S = bake(M, 41, [SUN[0] * ca + SUN[1] * sa, -SUN[0] * sa + SUN[1] * ca, SUN[2]]); // (the sun, turned into the ship's frame)
    const f = document.createElement('canvas'); f.width = W; f.height = D; const fg = f.getContext('2d'); // its outline seen from above, for its shadow on the ground
    for (let z = 0; z < H; z++) { const sl = S.slices[z]; if (sl) fg.drawImage(sl, sl._x, sl._y); } fg.globalCompositeOperation = 'source-in'; fg.fillStyle = 'rgb(18,26,52)'; fg.fillRect(0, 0, W, D);
    S.foot = f; S.a = a; S.zc = zc; S.PV = PV; S.PW = PW; S.sp = new Map(); return S;
  }
  function ship(a) { if (!SHIP || SHIP.a !== a) { const t = performance.now(); SHIP = mkShip(a); SHIP.ms = performance.now() - t; } return SHIP; }
  function shipPic(S, ang, R) { // its picture for a heading on screen, R pixels a voxel: sharp to 2 degrees where the camera rests, coarse to 6 while it turns; a few kept
    const q = R < 2 ? Math.round(ang / 0.1047198) * 3 : Math.round(ang / 0.0349066), k = q * 4 + R; let P = S.sp.get(k); if (P) return P;
    if (R < 2) { const F = S.sp.get(Math.round(ang / 0.0349066) * 4 + 2); if (F) return F; } // (a sharp one already there does)
    const t = performance.now(); P = build(S, q * 0.0349066, R, null); P.ms = performance.now() - t; if (S.sp.size >= 8) S.sp.delete(S.sp.keys().next().value); S.sp.set(k, P); return P;
  }
  // ---- which model a piece of the island's scenery becomes (kept on the piece: p._s, null when it stays a 2D sprite) ----
  const MODELS = {};
  function model(p) {
    if (p.gone) return null; // (a fallen building: rubble, drawn the 2D way)
    if (p._s !== undefined) return p._s; let S = null;
    if (p.k === 'bld') { const key = 'b:' + p.kind + p.w + 'x' + p.d + p.roof + (p.sty || '') + (p.fl || 1) + (p.wall || '') + (p.sign || ''); S = MODELS[key] || (MODELS[key] = mkBld(p)); }
    else if (p.k === 'hg_tree' || /tree/.test(p.k)) { const big = (p.s || 1) >= 2, v = ((p.x * 7 + p.y * 13) >>> 3) & 3, key = 't' + big + v; S = MODELS[key] || (MODELS[key] = mkTree(101 + v * 17 + (big ? 5 : 0), big)); }
    else if (/rock/.test(p.k)) { const v = ((p.x * 5 + p.y * 3) >>> 3) % 3, key = 'r' + v; S = MODELS[key] || (MODELS[key] = mkRock(31 + v * 7, 1 + v * 0.12)); }
    else if (p.k.charAt(2) === '_' && p.k.charAt(0) === 't' && p.k.charAt(1) === 'w') { const key = 'p:' + p.k; if (MODELS[key] === undefined) MODELS[key] = mkTown(p.k); S = MODELS[key]; }
    else if (/tuft/.test(p.k)) { const v = ((p.x + p.y) >>> 3) % 3, key = 'u' + v; S = MODELS[key] || (MODELS[key] = mkTuft(77 + v)); }
    else { const k = p.k, key = 'p:' + k; if (MODELS[key] === undefined) MODELS[key] = k === 'cp_lantern' ? mkLantern() : k === 'cp_barrel' ? mkBarrel() : k === 'cp_crate' ? mkCrate(16) : k === 'cp_crate2' ? mkCrate(13) : /chest/.test(k) ? mkChest() : k === 'cp_pillar' ? mkPillar(34) : k === 'cp_pillar2' ? mkPillar(25) : k === 'cp_statue' ? mkStatue() : null; S = MODELS[key]; }
    return (p._s = S);
  }
  function mkTown(k) { // a town's street furniture (since 1.46.0), as the 2D sprites draw it (tools/town): fences two cells long that meet end to end,
    // a mailbox, a signboard, a street lamp, a bench, a planter of flowers and the square's fountain
    const W = { tw_fw: [8, 3, 7], tw_fb: [8, 3, 7], tw_fs: [8, 4, 6], tw_fh: [8, 5, 8], tw_mail: [7, 5, 10], tw_sign: [12, 3, 9], tw_lamp: [5, 5, 16], tw_bench: [13, 5, 7], tw_plant: [11, 6, 7], tw_fount: [22, 12, 15] }[k];
    if (!W) return null; const M = new Vox(W[0], W[1], W[2]);
    if (k === 'tw_fw') { const w = M.mat('pick', R.white); for (let x = 0; x < 8; x += 4) { M.box(x, 1, 0, x + 2, 2, 6, w); M.set(x, 1, 6, w); } M.box(0, 1, 2, 8, 2, 3, w); M.box(0, 1, 4, 8, 2, 5, w); }
    else if (k === 'tw_fb') { const w = M.mat('wood', R.wood, { noise: 0.1 }); M.box(0, 0, 0, 2, 3, 7, w); M.box(4, 0, 0, 6, 3, 7, w); M.box(0, 1, 2, 8, 2, 4, w); M.box(0, 1, 5, 8, 2, 6, w); }
    else if (k === 'tw_fs') { const st = M.mat('stone', R.stone, { noise: 0.12 }), cap = M.mat('cap', R.stone.slice(2)); M.box(0, 0, 0, 8, 4, 5, st); M.box(0, 0, 5, 8, 4, 6, cap); }
    else if (k === 'tw_fh') { const lf = M.mat('hedge', R.leaf, { noise: 0.22 }); M.box(0, 0, 0, 8, 5, 6, lf); for (let x = 0; x < 8; x++) for (let y = 1; y < 4; y++) { if ((x % 4) === 0) continue; M.set(x, y, 6, lf); if ((x % 4) === 2 && y === 2) M.set(x, y, 7, lf); } }
    else if (k === 'tw_mail') { const w = M.mat('wood', R.wood), r = M.mat('box', R.red), y = M.mat('flag', R.gold); M.box(3, 2, 0, 4, 3, 6, w); M.box(1, 1, 6, 6, 4, 9, r); M.set(6, 2, 7, y); M.set(6, 2, 8, y); M.set(6, 2, 9, y); }
    else if (k === 'tw_sign') { const w = M.mat('wood', R.wood, { noise: 0.08 }), d = M.mat('post', R.wood.slice(0, 2)); M.box(1, 1, 0, 2, 2, 4, d); M.box(10, 1, 0, 11, 2, 4, d); M.box(0, 1, 3, 12, 2, 9, w); for (let x = 2; x < 10; x++) { M.set(x, 2, 7, d); if (x < 8) M.set(x, 2, 5, d); } }
    else if (k === 'tw_lamp') { const ir = M.mat('iron', R.iron), l = M.mat('lamp', R.lamp, { flat: 0.8, lift: 0.25 }); M.box(1, 1, 0, 4, 4, 1, ir); M.box(2, 2, 1, 3, 3, 12, ir); M.box(1, 1, 12, 4, 4, 15, l); M.box(1, 1, 15, 4, 4, 16, ir); }
    else if (k === 'tw_bench') { const w = M.mat('wood', R.wood, { noise: 0.06 }), ir = M.mat('iron', R.iron); for (const x of [1, 11]) M.box(x, 1, 0, x + 1, 4, 2, ir); M.box(0, 1, 2, 13, 4, 3, w); M.box(0, 0, 3, 13, 1, 4, w); M.box(0, 0, 5, 13, 1, 6, w); for (const x of [1, 11]) M.box(x, 0, 2, x + 1, 1, 7, ir); }
    else if (k === 'tw_plant') { const st = M.mat('stone', R.white, { noise: 0.04 }), lf = M.mat('leaf', R.leaf, { noise: 0.2 }), fl = [M.mat('fr', R.red), M.mat('fy', R.gold), M.mat('fw', R.white)];
      M.box(0, 0, 0, 11, 6, 4, st); M.box(1, 1, 4, 10, 5, 5, lf); for (let x = 1; x < 10; x += 2) for (let y = 1; y < 5; y += 2) M.set(x + (y & 2 ? 1 : 0), y, 5, fl[(x + y) % 3]); }
    else if (k === 'tw_fount') { // a grey stone basin of water, a pedestal with a small upper bowl, and one jet that splashes at the top (open arcs of spray read as a solid tent when stacked)
      const st = M.mat('stone', R.stone, { noise: 0.06 }), cap = M.mat('cap', R.stone.slice(2)), wa = M.mat('water', [[34, 90, 176], [43, 114, 203], [70, 144, 226], [134, 195, 244]], { flat: 0.6, lift: 0.1 }), sp = M.mat('spray', [[134, 195, 244], [200, 230, 250], [255, 255, 255]], { flat: 0.9, lift: 0.3 }), cx = 11, cy = 6;
      for (let y = 0; y < 12; y++) for (let x = 0; x < 22; x++) { const d = Math.hypot((x + 0.5 - cx) / 11, (y + 0.5 - cy) / 6); if (d > 1) continue; if (d > 0.8) { M.box(x, y, 0, x + 1, y + 1, 3, st); M.set(x, y, 3, cap); } else { M.box(x, y, 0, x + 1, y + 1, 2, st); M.set(x, y, 2, wa); } }
      M.box(10, 5, 2, 12, 7, 7, st); M.disk(cx, cy, 7, 2.6, cap); M.disk(cx, cy, 8, 1.6, wa); for (let z = 8; z < 13; z++) M.set(cx, cy, z, sp);
      for (const q of [[0, -1], [0, 1], [-1, 0], [1, 0]]) M.set(cx + q[0], cy + q[1], 12, sp); M.set(cx, cy, 13, sp); }
    return bake(M, k.length * 13 + W[0]);
  }
  function footX(p) { return p.x; }
  function footY(p) { return p.k === 'bld' ? p.y - p.d / 2 : p.k === 'tw_fount' ? p.y - 8 : p.y - 4; } // where a model stands: a building's middle, the foot of anything else
  // ---- a stack seen from one camera angle ----
  // At rest the camera faces one of 8 ways (45 degrees apart): each model keeps its picture for each, two pixels a voxel. While the
  // camera turns, a model is drawn afresh for each new angle at one pixel a voxel (a quarter of the work), into canvases it reuses.
  // A frame spends at most a few ms on new pictures at rest; past that, a model shows its quick one until a later frame has time.
  let spent = 0, bud = 5, tgt = -1, scr = null; const picQ = []; let picPx = 0;
  function frame(at, to) { spent = 0; tgt = at === to ? -1 : ((Math.round(to / 0.7853982) % 8) + 8) % 8 * 3; bud = tgt < 0 ? 5 : 9; } // each drawn frame may spend about 5 ms building pictures (9 while the camera turns, the pictures for where it is turning to first)
  function build(S, a, R, old) {
    const cs = Math.cos(a), sn = Math.sin(a), hw = S.W * R / 2, hd = S.D * R / 2, rx = Math.abs(cs) * hw + Math.abs(sn) * hd, ry = Math.abs(sn) * hw + Math.abs(cs) * hd;
    const W = Math.ceil(rx * 2) + 4, H = Math.ceil(ry * 2 + S.H * R) + 4, ax = W / 2, ay = H - Math.ceil(ry) - 2;
    if (!scr) scr = document.createElement('canvas'); scr.width = W; scr.height = H; const g = scr.getContext('2d'); g.imageSmoothingEnabled = false; // (a resize also clears it)
    for (let z = 0; z < S.H; z++) { const sl = S.slices[z]; if (!sl) continue; for (let k = 0; k < R; k++) { g.setTransform(cs, sn, -sn, cs, ax, ay - z * R - k); g.drawImage(sl, -hw + sl._x * R, -hd + sl._y * R, sl.width * R, sl.height * R); } } // each layer turned, one voxel higher up the screen than the last
    g.setTransform(1, 0, 0, 1, 0, 0);
    const o = old ? old.c : document.createElement('canvas'); o.width = W; o.height = H; const og = o.getContext('2d'); // a dark one-pixel outline, so it stands off the ground
    og.drawImage(scr, -1, 0); og.drawImage(scr, 1, 0); og.drawImage(scr, 0, -1); og.drawImage(scr, 0, 1); og.globalCompositeOperation = 'source-in'; og.fillStyle = 'rgba(24,26,30,.62)'; og.fillRect(0, 0, W, H); og.globalCompositeOperation = 'source-over'; og.drawImage(scr, 0, 0);
    const f = V / R; return { c: o, ax: ax * f, ay: ay * f, w: W * f, h: H * f, px: W * H };
  }
  // a model's picture for the camera's turn: kept for 24 turns (15 degrees apart); the 8 the camera rests at are sharp (2 pixels a voxel) and always exact,
  // the ones between, seen only while it turns, are half as fine and can stand in for each other
  function keep(S, k, R, P) { const t = performance.now(), N = build(S, k * 0.2617994, R, P); spent += performance.now() - t; N.R = R; if (P) { picPx += N.px - P.px; Object.assign(P, N); return P; }
    S.pics[k] = N; picQ.push(S, k, N); picPx += N.px;
    while (picPx > 8e6 && picQ.length > 3) { const S0 = picQ.shift(), k0 = picQ.shift(), P0 = picQ.shift(); if (S0.pics[k0] === P0) { S0.pics[k0] = null; picPx -= P0.px; } } // (all models' pictures together kept under about 32 MB)
    return N; }
  function pic(S, ang) {
    const q = Math.round(ang / 0.2617994), k = ((q % 24) + 24) % 24, rest = k % 3 === 0, P = S.pics[k];
    if (tgt >= 0 && k !== tgt && !S.pics[tgt] && spent < bud) keep(S, tgt, 1, null); // (mid-turn: the picture for where it stops comes first, so it does not all have to be built on arriving)
    if (P) { if (rest && P.R < 2 && tgt < 0 && spent < bud) keep(S, k, 2, P); return P; }
    if (rest || spent < bud) return keep(S, k, rest && spent < bud ? 2 : 1, null); // (where the camera rests it must be right: built now, finely if there is time, else coarsely and made fine later)
    for (let d = 1; d <= 12; d++) { const A = S.pics[(k + d) % 24] || S.pics[(k + 24 - d) % 24]; if (A) return A; } // (mid-turn with no time left: the nearest one there is)
    return keep(S, k, 1, null);
  }
  // draws a picture at the origin, leaning top px (world) at the model's top hp: in bands each shifted a whole pixel more, along the world's x on the turned screen (cs, sn); straight blits, so it stays crisp and cheap
  function draw(g, pc, top, hp, cs, sn) {
    const c = pc.c, f = pc.h / c.height, K = Math.min(8, Math.round(Math.abs(top) * pc.ay / hp)); if (!K) { g.drawImage(c, -pc.ax, -pc.ay, pc.w, pc.h); return; }
    const sg = top < 0 ? -1 : 1, step = hp / Math.abs(top); let yb = c.height; // (each band, from the bottom up: band k is where the lean rounds to k pixels)
    for (let k = 0; k <= K && yb > 0; k++) { const yt = k === K ? 0 : Math.max(0, Math.min(yb, Math.round((pc.ay - (k + 0.5) * step) / f))); if (yb > yt) g.drawImage(c, 0, yt, c.width, yb - yt, -pc.ax + Math.round(sg * k * cs), -pc.ay + yt * f + Math.round(sg * k * sn), pc.w, (yb - yt) * f); yb = yt; }
  }
  // ---- shadows: the sun stays put in the world, so each 512 px chunk of the island bakes its shadows once, merged ----
  const SHC = new WeakMap();
  function forget(M, x, y) { const all = SHC.get(M); if (!all) return; const ci = Math.floor(x / ISL_CH), cj = Math.floor(y / ISL_CH); for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) all.delete(j * ISL_NCH + i); } // (a building came down: its shadow goes)
  function shadows(g, M, x0, y0, x1, y1) {
    let all = SHC.get(M); if (!all) SHC.set(M, all = new Map());
    g.globalAlpha = 0.3;
    for (let cj = Math.max(0, Math.floor(y0 / ISL_CH)); cj <= Math.min(ISL_NCH - 1, Math.floor(y1 / ISL_CH)); cj++) for (let ci = Math.max(0, Math.floor(x0 / ISL_CH)); ci <= Math.min(ISL_NCH - 1, Math.floor(x1 / ISL_CH)); ci++) {
      const key = cj * ISL_NCH + ci; let c = all.get(key);
      if (c === undefined) { c = null; const n = ISL_CH / V, X0 = ci * ISL_CH, Y0 = cj * ISL_CH; let sg = null;
        for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { if (i < 0 || j < 0 || i >= ISL_NCH || j >= ISL_NCH) continue; const bin = M.bins[j * ISL_NCH + i]; // (a shadow can fall over from the next chunk)
          for (let k = 0; k < bin.length; k++) { const p = bin[k], S = model(p); if (!S) continue; if (!sg) { c = document.createElement('canvas'); c.width = c.height = n; sg = c.getContext('2d'); }
            sg.drawImage(S.shadow, Math.round((footX(p) - X0) / V - S.W / 2 - S.sox), Math.round((footY(p) - Y0) / V - S.D / 2 - S.soy)); } }
        if (all.size >= 40) for (const k0 of all.keys()) { all.delete(k0); break; } } // (about 10 MB of chunks at most: the oldest goes)
      else { all.delete(key); } all.set(key, c); // (seen again: it goes to the back of the queue)
      if (c) g.drawImage(c, ci * ISL_CH, cj * ISL_CH, ISL_CH, ISL_CH); }
    g.globalAlpha = 1;
  }
  // ---- the turned ground: drawn into a buffer at about one device pixel to a buffer pixel, then blown up a whole number of times, so its pixels stay square ----
  let gb = null, gbg = null, gbn = 1;
  function groundBegin(cs, sn, zd, cx, cy) {
    const n = Math.max(1, Math.round(zd)), b = zd / n, W = Math.ceil(cv.width / n) + 2, H = Math.ceil(cv.height / n) + 2;
    if (!gb) { gb = document.createElement('canvas'); gbg = gb.getContext('2d'); } if (gb.width !== W || gb.height !== H) { gb.width = W; gb.height = H; }
    gbn = n; gbg.setTransform(1, 0, 0, 1, 0, 0); gbg.globalAlpha = 1; gbg.fillStyle = '#285ca8'; gbg.fillRect(0, 0, W, H); gbg.imageSmoothingEnabled = false;
    gbg.setTransform(b * cs, b * sn, -b * sn, b * cs, W / 2 - b * (cs * cx - sn * cy), H / 2 - b * (sn * cx + cs * cy)); return gbg;
  }
  function groundEnd() { const n = gbn, W = gb.width, H = gb.height; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(gb, Math.round(vw * dpr / 2 - W * n / 2), Math.round(vh * dpr / 2 - H * n / 2), W * n, H * n); }
  // the sprite row facing the same way once the ground is turned (rows: down, down-right, right, up-right, up, ...)
  function rowFor(row, ang) { const a = (90 - 45 * row) * Math.PI / 180, b = a + ang; return ((Math.round((Math.PI / 2 - b) / (Math.PI / 4)) % 8) + 8) % 8; }
  // the island's models, built a few at a time while there is time (the starter card, the airship)
  function prebake(M, ms) { if (M.stkDone) return; const t0 = performance.now(), P = M.props; let i = M.stkI || 0; while (i < P.length && performance.now() - t0 < ms) model(P[i++]); M.stkI = i; if (i >= P.length) M.stkDone = true; }
  return { draw: draw, model: model, footX: footX, footY: footY, pic: pic, frame: frame, shadows: shadows, forget: forget, groundBegin: groundBegin, groundEnd: groundEnd, rowFor: rowFor, prebake: prebake, V: V, SH: SH, ship: ship, shipPic: shipPic };
})();
