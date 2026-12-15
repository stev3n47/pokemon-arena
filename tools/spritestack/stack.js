// Sprite stacking prototype for the Royale (not loaded by the game).
// Each piece of scenery becomes a small voxel model, cut into one image per layer of height ("slices"). A slice is drawn
// turned by the camera's angle and each layer one voxel higher up the screen than the one under it, so a stack reads as
// a solid thing that keeps its shape from every side. Voxels are 2 world px, like a baked ground pixel. The light is
// baked into the voxels from a fixed sun (west-south-west, high), so the lit sides stay put as the camera turns, and each
// model casts a shadow onto the ground the same way. A stack is drawn once per camera angle into a cached picture.
// The ground turns with the camera (drawn into a buffer one world px to a pixel, so its pixels stay square on screen);
// trainers and Pokemon stay upright sprites, turned to the row that faces the way they face on the turned ground.
// Inject into a running page (after index.html's script) and call STK.render(BR, angle) instead of brRender(BR).
(function () {
  'use strict';
  const V = 2; // world px per voxel
  const SUN = (function () { const x = -0.45, y = 0.25, z = 0.86, l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; })(); // towards the sun: west, a little south, high
  const SH = [-SUN[0] / SUN[2], -SUN[1] / SUN[2]]; // ground shadow offset per voxel of height (east, a little north, like the 2D view's shadows)
  const hex = function (h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const shade = function (c, k) { return k < 0 ? c.map(function (v) { return Math.round(v * (1 + k)); }) : c.map(function (v) { return Math.round(v + (255 - v) * k); }); };
  const ramp = function (h, n, lo, hi) { const c = typeof h === 'string' ? hex(h) : h, out = []; for (let i = 0; i < n; i++) { const k = lo + (hi - lo) * i / (n - 1); out.push(shade(c, k)); } return out; };
  // ---- the colours: HGSS's tree and rock art, the 2D view's building paints ----
  const R = {
    leaf: [[44, 54, 38], [66, 78, 52], [82, 96, 54], [99, 123, 49], [123, 165, 41], [140, 188, 52], [160, 206, 72]],
    trunk: [[52, 38, 34], [78, 56, 44], [104, 76, 56], [128, 96, 66]],
    rock: [[70, 56, 58], [96, 72, 68], [124, 90, 78], [150, 106, 90], [182, 134, 108], [214, 166, 126], [239, 189, 140]],
    tuft: [[50, 120, 96], [76, 160, 126], [110, 200, 160], [150, 226, 190]],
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
  function bake(M, seed) {
    const W = M.W, D = M.D, H = M.H, rnd = hash(seed || 1), slices = [], top = [];
    for (let z = 0; z < H; z++) {
      const c = document.createElement('canvas'); c.width = W; c.height = D; const g = c.getContext('2d'), id = g.createImageData(W, D), px = id.data; let any = false;
      for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) {
        const v = M.a[M.i(x, y, z)]; if (!v) continue; any = true; const mt = M.mats[v - 1];
        let nx = 0, ny = 0, nz = 0, open = 0; for (let k = 0; k < 6; k++) { const d = DIRS[k]; if (!M.get(x + d[0], y + d[1], z + d[2])) { nx += d[0]; ny += d[1]; nz += d[2]; open++; } }
        let s;
        if (!open) s = 0.15; // inside: never seen
        else { const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const d = Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]);
          let occ = 0; for (let dz = 1; dz <= 3; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (M.get(x + dx, y + dy, z + dz) && M.get(x + dx, y + dy, z + dz) !== 255) occ++; // what hangs over it
          s = 0.18 + 0.78 * d - 0.022 * occ + (nz > 0.5 ? 0.06 : 0);
          s = s * (1 - mt.flat) + 0.62 * mt.flat; }
        s += mt.lift + (rnd() - 0.5) * mt.noise + M.tint[M.i(x, y, z)] * 0.12;
        const r = mt.r, k = Math.max(0, Math.min(r.length - 1, Math.round(s * (r.length - 1)))), col = r[k], o = (y * W + x) * 4;
        px[o] = col[0]; px[o + 1] = col[1]; px[o + 2] = col[2]; px[o + 3] = 255;
      }
      g.putImageData(id, 0, 0); slices.push(any ? c : null);
    }
    // the shadow it casts, in world directions (voxels): every voxel throws a point SH * z away from its foot
    const sw = Math.ceil(W + H * Math.abs(SH[0])) + 2, sd = Math.ceil(D + H * Math.abs(SH[1])) + 2, ox = SH[0] < 0 ? Math.ceil(H * -SH[0]) + 1 : 1, oy = SH[1] < 0 ? Math.ceil(H * -SH[1]) + 1 : 1;
    const sc = document.createElement('canvas'); sc.width = sw; sc.height = sd; const sg = sc.getContext('2d'), sid = sg.createImageData(sw, sd), sp = sid.data;
    for (let z = 0; z < H; z++) for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) if (M.a[M.i(x, y, z)]) {
      for (let t = 0; t <= 1; t += 0.5) { const zz = z + t, X = Math.floor(x + ox + zz * SH[0]), Y = Math.floor(y + oy + zz * SH[1]); if (X >= 0 && Y >= 0 && X < sw && Y < sd) sp[(Y * sw + X) * 4 + 3] = 255; } }
    for (let i = 0; i < sp.length; i += 4) if (sp[i + 3]) { sp[i] = 18; sp[i + 1] = 26; sp[i + 2] = 52; }
    sg.putImageData(sid, 0, 0);
    return { W: W, D: D, H: H, slices: slices, shadow: sc, sox: ox, soy: oy, cache: new Map() };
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
  function mkRock(seed, s) { // a lumpy mound, faceted
    const r0 = 7.5 * s, W = Math.ceil(r0 * 2 + 3), H = Math.round(9 * s), M = new Vox(W, W, H), rnd = hash(seed), c = W / 2, m = M.mat('rock', R.rock, { noise: 0.1 });
    const bumps = []; for (let i = 0; i < 6; i++) bumps.push([rnd() * 6.28, 0.12 + rnd() * 0.14]);
    for (let z = 0; z < H; z++) { const f = z / H, r = r0 * Math.pow(1 - Math.pow(f, 1.4), 0.75);
      M.disk(c, c, z, r, m, function (a, rr) { let k = 1; for (let i = 0; i < bumps.length; i++) k += bumps[i][1] * Math.max(0, Math.cos(a - bumps[i][0])) - 0.05; return rr * k; }); }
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
  function mkBld(p) { // the Center, Mart, Gym and houses: walls with windows and a door on the south side, and their roof
    const o = 1, W = Math.round(p.w / V), D = Math.round(p.d / V), wh = p.kind === 'gym' ? 20 : p.kind === 'house' ? 14 : 17;
    const roofH = p.kind === 'house' ? Math.ceil((D / 2 + o) * 0.85) : p.kind === 'gym' ? 4 : 6, MW = W + o * 2, MD = D + o * 2, H = wh + roofH + (p.kind === 'house' ? 4 : 1), M = new Vox(MW, MD, H);
    const wallC = p.kind === 'center' ? '#f4f0ea' : p.kind === 'mart' ? '#e6eef8' : p.kind === 'gym' ? '#c8ccd6' : '#efe4cc';
    const wall = M.mat('wall', ramp(wallC, 5, -0.45, 0.12), { noise: 0.04 }), base = M.mat('base', ramp(wallC, 4, -0.6, -0.15)), glass = M.mat('glass', R.glass, { flat: 0.5, lift: 0.1 }),
      roof = M.mat('roof', ramp(p.roof, 6, -0.6, 0.3), { noise: p.kind === 'house' ? 0.05 : 0.02 }), roofD = M.mat('roofd', ramp(p.roof, 4, -0.7, -0.1)), wood = M.mat('wood', R.wood), frame = M.mat('frame', [[42, 34, 48], [64, 54, 70]]);
    // walls
    M.box(o, o, 0, o + W, o + D, wh, wall); M.box(o, o, 0, o + W, o + D, 2, base);
    const wz = Math.round(wh * 0.38), door = p.kind === 'house' ? 4 : 7, dx0 = o + Math.round(W / 2 - door / 2), dh = p.kind === 'house' ? 9 : 11;
    const win = function (fx, fy, axis, len) { for (let a = 3; a + 3 <= len - 2; a += 7) { const y0 = axis ? fy : fy; for (let i = 0; i < 3; i++) for (let z = wz; z < wz + 4; z++) { const x = axis ? fx + a + i : fx, y = axis ? y0 : fy + a + i; if (axis && x >= dx0 - 2 && x < dx0 + door + 2 && fy === o + D - 1) continue; M.set(x, y, z, glass, i === 0 && z === wz + 3 ? 2 : 0); } } };
    win(o, o + D - 1, 1, W); win(o, o, 1, W); win(o, o, 0, D); win(o + W - 1, o, 0, D);
    for (let x = dx0 - 1; x < dx0 + door + 1; x++) for (let z = 0; z < dh + 1; z++) M.set(x, o + D - 1, z, frame);
    for (let x = dx0; x < dx0 + door; x++) for (let z = 0; z < dh; z++) M.set(x, o + D - 1, z, p.kind === 'center' || p.kind === 'mart' ? glass : wood, x === dx0 + (door >> 1) ? -1 : 0);
    if (p.kind === 'mart') { const sgn = M.mat('sign', ramp('#3f74d0', 4, -0.4, 0.2), { flat: 0.6 }); for (let x = dx0 - 3; x < dx0 + door + 3; x++) for (let z = dh + 1; z < dh + 4; z++) M.set(x, o + D, z, sgn, z === dh + 2 && (x & 1) ? 3 : 0); }
    if (p.kind === 'gym') { const gd = M.mat('gold', R.gold); for (let z = 0; z < wh; z++) for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) { M.set(o + k * (W - 1), o + j * (D - 1), z, gd); } }
    // roofs
    if (p.kind === 'house') { // a gable, the ridge along its length, shingle rows, a chimney
      for (let k = 0; k <= roofH; k++) { const hd = (D / 2 + o) - k / 0.85; if (hd < 0.5) break; const y0 = Math.round(MD / 2 - hd), y1 = Math.round(MD / 2 + hd); M.box(0, Math.max(0, y0), wh + k, MW, Math.min(MD, y1), wh + k + 1, (k % 3 === 2) ? roofD : roof);
        for (let x = 0; x < MW; x += MW - 1) for (let y = Math.max(0, y0 + 1); y < Math.min(MD, y1) - 1; y++) M.set(x, y, wh + k, wall); } // (the gable ends are wall)
      const br = M.mat('brick', R.brick, { noise: 0.1 }), cx = Math.round(MW * 0.72); M.box(cx, Math.round(MD * 0.3), wh, cx + 3, Math.round(MD * 0.3) + 3, wh + roofH + 3, br);
    } else { // a low hipped roof with a flat top
      for (let k = 0; k < roofH; k++) M.box(k, k, wh + k, MW - k, MD - k, wh + k + 1, k === 0 ? roofD : roof);
      if (p.kind === 'gym') { M.box(0, 0, wh + roofH, MW, MD, wh + roofH + 1, roofD); M.box(2, 2, wh + roofH, MW - 2, MD - 2, wh + roofH + 1, roof); for (let y = 4; y < MD - 3; y += 3) M.box(3, y, wh + roofH, MW - 3, y + 1, wh + roofH + 1, roofD); } // a parapet, and seams across the flat roof like the 2D one
      if (p.kind === 'center') { const wt = M.mat('white', R.white, { flat: 0.6 }), rd = M.mat('red', R.red, { flat: 0.6 }), bk = M.mat('black', R.black, { flat: 1 }), z = wh + roofH - 1, cx = MW / 2, cy = MD / 2, r = Math.min(6.5, (MD - roofH * 2) / 2 + 1.5);
        for (let y = 0; y < MD; y++) for (let x = 0; x < MW; x++) { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy); if (d > r) continue; M.set(x, y, z + 1, d > r - 1.1 || Math.abs(dy) < 0.8 ? bk : d < 1.8 ? wt : dy < 0 ? rd : wt); } }
    }
    return bake(M, W * 31 + D);
  }
  // ---- which model a piece of the island's scenery becomes ----
  const MODELS = {}; let tuftN = 0;
  function model(p) {
    if (p.k === 'bld') { const key = 'b:' + p.kind + p.w + 'x' + p.d + p.roof; return MODELS[key] || (MODELS[key] = mkBld(p)); }
    if (p.k === 'hg_tree' || /tree/.test(p.k)) { const big = (p.s || 1) >= 2, v = ((p.x * 7 + p.y * 13) >>> 3) & 3, key = 't' + big + v; return MODELS[key] || (MODELS[key] = mkTree(101 + v * 17 + (big ? 5 : 0), big)); }
    if (/rock/.test(p.k)) { const v = ((p.x * 5 + p.y * 3) >>> 3) % 3, key = 'r' + v; return MODELS[key] || (MODELS[key] = mkRock(31 + v * 7, 1 + v * 0.12)); }
    if (/tuft/.test(p.k)) { const v = ((p.x + p.y) >>> 3) % 3, key = 'u' + v; return MODELS[key] || (MODELS[key] = mkTuft(77 + v)); }
    const k = p.k, key = 'p:' + k; if (MODELS[key] !== undefined) return MODELS[key];
    return (MODELS[key] = k === 'cp_lantern' ? mkLantern() : k === 'cp_barrel' ? mkBarrel() : k === 'cp_crate' ? mkCrate(16) : k === 'cp_crate2' ? mkCrate(13) : /chest/.test(k) ? mkChest() : k === 'cp_pillar' ? mkPillar(34) : k === 'cp_pillar2' ? mkPillar(25) : k === 'cp_statue' ? mkStatue() : null);
  }
  function foot(p) { return p.k === 'bld' ? { x: p.x, y: p.y - p.d / 2 } : { x: p.x, y: p.y - 4 }; } // where a model stands: a building's middle, the foot of anything else
  // ---- a stack seen from one camera angle, drawn once and kept ----
  // RES is how many pixels a voxel gets in the cached picture: 2 turns the stack at the ground's own fineness, 1 turns it a whole voxel
  // at a time (chunkier, like the sprites' 2-px outlines, and about four times cheaper to rebuild while the camera turns)
  let RES = 2;
  function stackPic(S, ang) {
    const q = (Math.round(ang * 1024 / 6.2832) & 1023) + RES * 1024, hit = S.cache.get(q); if (hit) return hit;
    const R = RES, a = (q & 1023) * 6.2832 / 1024, cs = Math.cos(a), sn = Math.sin(a), hw = S.W * R / 2, hd = S.D * R / 2, rx = Math.abs(cs) * hw + Math.abs(sn) * hd, ry = Math.abs(sn) * hw + Math.abs(cs) * hd;
    const W = Math.ceil(rx * 2) + 4, H = Math.ceil(ry * 2 + S.H * R) + 4, ax = W / 2, ay = H - Math.ceil(ry) - 2;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    for (let z = 0; z < S.H; z++) { const sl = S.slices[z]; if (!sl) continue; for (let k = 0; k < R; k++) { g.setTransform(cs, sn, -sn, cs, ax, ay - z * R - k); g.drawImage(sl, -hw, -hd, S.W * R, S.D * R); } }
    g.setTransform(1, 0, 0, 1, 0, 0);
    const o = document.createElement('canvas'); o.width = W; o.height = H; const og = o.getContext('2d'); // a dark one-pixel outline, so it stands off the ground
    og.drawImage(c, -1, 0); og.drawImage(c, 1, 0); og.drawImage(c, 0, -1); og.drawImage(c, 0, 1); og.globalCompositeOperation = 'source-in'; og.fillStyle = 'rgba(24,26,30,.62)'; og.fillRect(0, 0, W, H); og.globalCompositeOperation = 'source-over'; og.drawImage(c, 0, 0);
    const f = V / R, out = { c: o, ax: ax * f, ay: ay * f, w: W * f, h: H * f };
    S.cache.set(q, out); if (S.cache.size > 96) S.cache.delete(S.cache.keys().next().value);
    return out;
  }
  // the shadows never turn (the sun stays put in the world), so each map chunk bakes its shadows once, merged, and is laid down whole
  const SHC = new WeakMap();
  function shadowChunk(M, ci, cj) {
    let all = SHC.get(M); if (!all) SHC.set(M, all = new Map()); const key = cj * ISL_NCH + ci; let c = all.get(key); if (c) return c;
    const n = ISL_CH / V, x0 = ci * ISL_CH, y0 = cj * ISL_CH; c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { if (i < 0 || j < 0 || i >= ISL_NCH || j >= ISL_NCH) continue; const bin = M.bins[j * ISL_NCH + i];
      for (let k = 0; k < bin.length; k++) { const p = bin[k], S = model(p); if (!S) continue; const f = foot(p);
        g.drawImage(S.shadow, Math.round((f.x - x0) / V - S.W / 2 - S.sox), Math.round((f.y - y0) / V - S.D / 2 - S.soy)); } }
    all.set(key, c); return c;
  }
  // ---- the frame ----
  let gb = null, gbg = null; const ents = [];
  function rowFor(row, ang) { const a = (90 - 45 * row) * Math.PI / 180, b = a + ang; return ((Math.round((Math.PI / 2 - b) / (Math.PI / 4)) % 8) + 8) % 8; } // the sprite row facing the same way once the ground is turned (rows: down, down-right, right, up-right, up, ...)
  function render(B, ang, opt) {
    opt = opt || {}; const M = B.map, z = brZoom(B.zk), cs = Math.cos(ang), sn = Math.sin(ang), cx = B.camX, cy = B.camY;
    const BW = Math.ceil(vw / z) + 2, BH = Math.ceil(vh / z) + 2, Rv = Math.hypot(BW, BH) / 2 + 16, X0 = cx - Rv, X1 = cx + Rv, Y0 = cy - Rv, Y1 = cy + Rv;
    if (!gb) { gb = document.createElement('canvas'); gbg = gb.getContext('2d'); } if (gb.width !== BW || gb.height !== BH) { gb.width = BW; gb.height = BH; }
    // the ground, turned, one world px to a pixel
    gbg.setTransform(1, 0, 0, 1, 0, 0); gbg.fillStyle = '#285ca8'; gbg.fillRect(0, 0, BW, BH); gbg.imageSmoothingEnabled = false;
    gbg.setTransform(cs, sn, -sn, cs, BW / 2 - (cs * cx - sn * cy), BH / 2 - (sn * cx + cs * cy));
    islGround(gbg, M, X0, Y0, X1, Y1); islWaves(gbg, M, B.t, X0, Y0, X1, Y1);
    ents.length = 0;
    for (let cj = Math.max(0, Math.floor((Y0 - 200) / ISL_CH)); cj <= Math.min(ISL_NCH - 1, Math.floor((Y1 + 200) / ISL_CH)); cj++)
      for (let ci = Math.max(0, Math.floor((X0 - 200) / ISL_CH)); ci <= Math.min(ISL_NCH - 1, Math.floor((X1 + 200) / ISL_CH)); ci++) {
        if (opt.shadows !== false && ci * ISL_CH < X1 && (ci + 1) * ISL_CH > X0 && cj * ISL_CH < Y1 && (cj + 1) * ISL_CH > Y0) { gbg.globalAlpha = 0.3; gbg.drawImage(shadowChunk(M, ci, cj), ci * ISL_CH, cj * ISL_CH, ISL_CH, ISL_CH); gbg.globalAlpha = 1; } // the shadows, on the ground
        const bin = M.bins[cj * ISL_NCH + ci]; for (let k = 0; k < bin.length; k++) { const p = bin[k], f = foot(p); if (Math.abs(f.x - cx) > Rv + 120 || Math.abs(f.y - cy) > Rv + 120) continue; const S = model(p); if (!S) continue;
          ents.push({ k: 0, S: S, x: f.x, y: f.y, p: p }); } }
    for (let i = 0; i < B.centers.length; i++) { const C = B.centers[i]; if (Math.abs(C.x - cx) > Rv || Math.abs(C.y - cy) > Rv) continue; const ready = B.self.pcCd <= 0; // the Center's heal mat lies on the ground, so it turns with it
      gbg.globalAlpha = ready ? 0.5 + Math.sin(B.t * 0.08) * 0.15 : 0.25; gbg.fillStyle = '#ff8ab0'; gbg.beginPath(); gbg.ellipse(C.x, C.y, 18, 8, 0, 0, 6.2832); gbg.fill();
      gbg.globalAlpha = ready ? 0.9 : 0.4; gbg.fillStyle = '#ffffff'; gbg.fillRect(C.x - 6, C.y - 1.5, 12, 3); gbg.fillRect(C.x - 1.5, C.y - 4, 3, 8); gbg.globalAlpha = 1; }
    if (opt.clouds !== false) clDraw(gbg, X0, Y0, X1, Y1, performance.now() / 1000, 1);
    gbg.setTransform(1, 0, 0, 1, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(gb, 0, 0, BW, BH, Math.round((vw / 2 - BW / 2 * z) * dpr), Math.round((vh / 2 - BH / 2 * z) * dpr), Math.round(BW * z * dpr), Math.round(BH * z * dpr));
    // trainers and Pokemon join the stacks, all sorted by how far down the screen they stand
    for (let i = 0; i < B.all.length; i++) { const o = B.all[i];
      if (o.wild) { const P = o.poke; if (P.hp > 0 || P.faintT > 0) ents.push({ k: 2, t: o, x: P.x, y: P.y }); continue; }
      if (!o.alive || o.room || o.sky) continue; ents.push({ k: 1, t: o, x: o.x, y: o.y });
      const P = o.poke; if (P && !o.ride && (P.hp > 0 || P.faintT > 0)) ents.push({ k: 2, t: o, x: P.x, y: P.y }); }
    for (let i = 0; i < B.loot.length; i++) { const L = B.loot[i]; if (!L.room && Math.abs(L.x - cx) < Rv && Math.abs(L.y - cy) < Rv) ents.push({ k: 3, L: L, x: L.x, y: L.y }); } // item balls and bags stand up like the sprites
    const me = B.self;
    for (let i = 0; i < ents.length; i++) { const e = ents[i], dx = e.x - cx, dy = e.y - cy; e.sx = cs * dx - sn * dy; e.sy = sn * dx + cs * dy; }
    ents.sort(function (a, b) { return a.sy - b.sy; });
    const msx = cs * (me.x - cx) - sn * (me.y - cy), msy = sn * (me.x - cx) + cs * (me.y - cy);
    const put = function (e) { ctx.setTransform(z * dpr, 0, 0, z * dpr, (vw / 2 + e.sx * z - e.x * z) * dpr, (vh / 2 + e.sy * z - e.y * z) * dpr); }; // draw at (e.x, e.y) as if the ground were not turned, but land where it is turned to
    for (let i = 0; i < ents.length; i++) { const e = ents[i];
      if (Math.abs(e.sx) > vw / (2 * z) + 200 || e.sy < -vh / (2 * z) - 40 || e.sy > vh / (2 * z) + 400) continue;
      if (e.k === 0) { if (opt.stacks === false) continue; const pic = stackPic(e.S, ang); put(e); let fade = false;
        if (me.alive && msy < e.sy - 2 && msy > e.sy - (e.S.H * V + 8) && Math.abs(msx - e.sx) < pic.w * 0.42 && e.S.H > 12) fade = true; // you are behind it: see through it
        ctx.globalAlpha = fade ? 0.45 : 1; ctx.drawImage(pic.c, Math.round(e.x - pic.ax), Math.round(e.y - pic.ay), pic.w, pic.h); ctx.globalAlpha = 1; continue; }
      if (e.k === 3) { put(e); const L = e.L; brDrawLoot(B, L.x - 0.01, L.y - 0.01, L.x + 0.01, L.y + 0.01); continue; }
      const t = e.t; put(e);
      if (e.k === 2) { const P = t.poke, r0 = P.row; P.row = rowFor(P.row || 0, ang); try { brDrawMon(B, t); } finally { P.row = r0; } continue; }
      const set = scGet(t.dex); if (!set) continue; const moving = Math.abs(t.vx) + Math.abs(t.vy) > 0.02, an = set.an.Idle || set.an.Walk, sc = an && an.fw >= 32 ? 1.25 : 2;
      ctx.globalAlpha = 0.34; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(t.x, t.y, 10, 4, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
      if (t.self) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(t.x, t.y + 1, 17, 6, 0, 0, 6.2832); ctx.stroke(); }
      scDraw(ctx, set, moving ? 'Walk' : 'Idle', B.t, rowFor(t.dir || 0, ang), t.x, t.y, sc);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  window.STK = { render: render, model: model, stackPic: stackPic, MODELS: MODELS, rowFor: rowFor, res: function (r) { if (r) RES = r; return RES; } };
})();
