'use strict';
// Royale: the ground, painted texel by texel from our own ramps, and the marks fights leave on it.
// ===== OUR GROUND (since 1.40.0): the island's ground painted texel by texel from our own colour ramps and pixel stamps =====
// A ramp is six tones of one material, dark to light, hue-shifted (shadows lean blue, lights lean yellow). A texel takes its terrain's
// base tone, moved a step by slow noise (patches), by a pattern of the terrain's own (blades, tufts, ripples, flagstones, cracks) and by
// what lies beside it: grass stands a little above bare ground, so blade tips poke up over the ground above it and it throws a short
// shadow on the ground below; sand darkens where the sea wets it, and the sea turns pale and foams along the shore. Then stamps
// (tufts, flowers, clover, leaves, pebbles, shells), small grids of tones drawn by hand, are dropped on a jittered grid. Every texel
// comes from its world position alone, so neighbouring chunks meet without a seam. No tile, here or anywhere in the ground, is ripped.
const GRD = (function () {
  const hx = function (s) { return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; };
  const rp = function (a) { const c = a.map(hx), o = []; for (let i = 0; i < 6; i++) { o.push(c[i]); if (i < 5) o.push([0, 1, 2].map(function (j) { return Math.round((c[i][j] + c[i + 1][j]) / 2); })); } return o; }; // (eleven: a half step between each tone)
  const R = { // dark to light
    grass: rp(['#24533f', '#2f6c47', '#40874f', '#57a257', '#76bb5f', '#a0d36e']),
    tall: rp(['#173d33', '#1f5239', '#2b6b41', '#3f874a', '#5ca553', '#8cc65f']),
    forest: rp(['#1c4236', '#25553d', '#316a44', '#41814c', '#579a55', '#7db35f']),
    dirt: rp(['#5a3d2c', '#79553b', '#96704a', '#b0895a', '#c9a26d', '#dfbe88']),
    sand: rp(['#a3844f', '#bea06a', '#d5ba82', '#e5cd96', '#f1dfb0', '#fbf0d2']),
    rock: rp(['#4a423c', '#63584f', '#7c6f62', '#968776', '#afa08b', '#c9bba3']),
    stone: rp(['#4f5866', '#6b7583', '#87919e', '#a2abb6', '#bbc3cb', '#d5dbe0']),
    sea: rp(['#123478', '#1a4693', '#225bb0', '#2b72cb', '#4690e2', '#86c3f4']),
    wood: rp(['#4a2f1c', '#6a4428', '#875a34', '#a47244', '#bd8a55', '#d6a66c']),
    // a town's paving (since 1.46.0), by its style (ISL_THEME's pave; stone above is style 0)
    sandst: rp(['#7f6a4f', '#9c8461', '#b79e76', '#ccb58b', '#dfcba4', '#efe1c2']),
    slate: rp(['#363d4a', '#47505e', '#5a6472', '#6e7987', '#87919f', '#a3adb9']),
    bluec: rp(['#3b5070', '#4d6688', '#627ea0', '#7a97b8', '#97b0cd', '#b9cde2']),
    brick: rp(['#55281f', '#76382a', '#954a36', '#af5c42', '#c4785a', '#d9997d']),
    tile: rp(['#787d84', '#93989f', '#adb1b7', '#c3c6cb', '#d6d8db', '#e7e8ea']),
    lava: rp(['#2b2022', '#402e2c', '#563b35', '#6c4940', '#835c4d', '#9d735f'])
  };
  const K = { w: hx('#f7f4ec'), y: hx('#f3c544'), p: hx('#ee8db0'), q: hx('#fff1a6'), b: hx('#88b0ec'), r: hx('#e0574f'), l: hx('#6e5a32'), o: hx('#857538'), m: hx('#4d6330'),
    s: hx('#f3e7d2'), t: hx('#d9a789'), f: hx('#eef8ff'), g: hx('#c8e6f6'), n: hx('#f2944e'), v: hx('#b48ce4') };
  const D = 0, S = 1, SAND = 2, G = 3, TL = 4, F = 5, RK = 6, PA = 7, TW = 8, BR = 9; // (TT's numbers)
  const pk = function (c) { return ((255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }; // (a colour as one 32-bit word of ImageData: ABGR on little-endian machines)
  const SN = new Float32Array(4096); for (let i = 0; i < 4096; i++) SN[i] = Math.sin(i * Math.PI / 2048);
  const fs = function (a) { return SN[(a * 651.8986469) & 4095]; }; // (a sine from a table: plenty for wobbles and ripples)
  const CL = [0, 0, 1, 2, 2, 2, 1, 1, 1, 3]; // 0 water, 1 bare ground, 2 grass, 3 bridge
  const RP = [R.sea, R.sea, R.sand, R.grass, R.tall, R.forest, R.rock, R.dirt, R.stone, R.wood], RQ = RP.map(function (r) { return Uint32Array.from(r.map(pk)); }), KQ = {};
  const TWQ = [R.stone, R.sandst, R.slate, R.bluec, R.brick, R.tile, R.lava].map(function (r) { return Uint32Array.from(r.map(pk)); }); // (a town's paving, by style)
  const course = function (H, bx, by, sw, sh, off, sd) { // a course of stones sw x sh texels, each course off along: lit top and left, shaded bottom and right, a dark joint
    const ry = Math.floor(by / sh), oy = by - ry * sh, sx = bx + (ry & 1) * off, rx = Math.floor(sx / sw), ox = sx - rx * sw, hs = H(rx, ry, sd);
    const b = hs < 0.3 ? 2 : hs > 0.85 ? 4 : 3; return ox === sw - 1 || oy === sh - 1 ? 1 : oy === 0 || ox === 0 ? Math.min(5, b + 1) : oy === sh - 2 || ox === sw - 2 ? b - 1 : b; };
  for (const k in K) KQ[k] = pk(K[k]);
  // tall grass: clumps of blades on a jittered grid of 6 x 4 texels, overlapping, the nearer (lower) clump in front; between them the
  // dark at the roots. A clump stands only where its root is tall grass, so blade tips poke up over the ground above a patch.
  const TC = [['...5....', '.4.4..5.', '.434.44.', '43332434', '33233333', '32223223', '.211122.'], ['..5....', '.44.5..', '4343.4.', '3332343', '3222332', '.21112.'],
    ['.5...5', '.4..4.', '434.43', '332433', '.2122.']];
  function tallAt(o, bx, by) { // the tone of the tall grass at this texel, or -1 where no clump covers it
    const H = o.H; let best = -1, front = -1e9;
    for (let cy = Math.floor((by - 7) / 4); cy <= Math.floor(by / 4); cy++) for (let cx = Math.floor((bx - 8) / 6); cx <= Math.floor(bx / 6); cx++) {
      const h = H(cx, cy, 5), sh = TC[h < 0.4 ? 0 : h < 0.75 ? 1 : 2], ax = cx * 6 + Math.floor(H(cx, cy, 6) * 4), ay = cy * 4 + Math.floor(H(cx, cy, 14) * 3), lx = bx - ax, ly = by - ay;
      if (ly < 0 || ly >= sh.length || lx < 0 || lx >= sh[0].length || ay + sh.length <= front) continue;
      const row = sh[ly], ch = row.charCodeAt(H(cx, cy, 15) < 0.5 ? lx : row.length - 1 - lx); if (ch === 46) continue;
      if (o.ter(ax + (row.length >> 1), ay + sh.length - 1) !== TL) continue; // (rooted in the tall grass)
      front = ay + sh.length; best = ch - 48; }
    return best;
  }
  // stamps: a digit is a tone of the terrain's own ramp, a letter a colour of K, '.' leaves the ground as it is
  const ST = {};
  ST[G] = [ // [weight, rows]
    [5, ['.4..4', '.3.4.', '4332.', '.21..']], [5, ['4...4', '.4.3.', '.343.', '..2..']], [4, ['.5.', '43.', '32.']], [3, ['.4.4.', '4.34.', '.323.']],
    [2, ['.w.', 'wyw', '.w2']], [2, ['.p.', 'pqp', '.p2']], [1, ['.b.', 'bwb', '.b2']], [1, ['.y.', 'yry', '.y2']],
    [2, ['.4.4', '4344', '.42.']], [1, ['.w..w.', 'wyw.wy', '.w2.2w', '..w...', '.wyw..', '..w2..']], [2, ['.n.', 'nyn', '.n2']],
    [2, ['.w...n.', 'wyw.nyn', '.w2..n2', '...p...', '..pqp..', '...p2..']], [1, ['.n....', 'nyn...', '.n2.w.', '...wyw', '....w2']]];
  ST[F] = [[4, ['l.', '.o']], [3, ['o.', 'lm']], [3, ['..l', '.l.', 'l..']], [2, ['.4.', '434', '.2.']], [2, ['m.', '.l', 'o.']], [1, ['.t.', 'tst', '.2.']]];
  ST[PA] = [[5, ['5.', '42']], [3, ['.5', '42', '1.']], [2, ['54.', '321']], [2, ['4', '2']]];
  ST[SAND] = [[3, ['s.', 'st']], [2, ['.s.', 'sts', '.2.']], [3, ['5', '2']], [1, ['..t..', 'ttttt', '.ttt.', '.t.t.']]]; // (shells, pebbles and a starfish)
  ST[RK] = [[4, ['.5.', '543', '.21']], [4, ['54', '31']], [2, ['5.4', '3.2', '.1.']], [2, ['4', '1']]];
  function plate(H, bx, by) { // [the gap between the nearest two plate centres (small on a crack), the plate's own hash, whether the crack lies below or right]
    const gx = Math.floor(bx / 11), gy = Math.floor(by / 9); let d1 = 1e9, d2 = 1e9, h1 = 0, dx1 = 0, dy1 = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = gx + i, cy = gy + j, px = cx * 11 + H(cx, cy, 21) * 11, py = cy * 9 + H(cx, cy, 22) * 9, dd = (bx - px) * (bx - px) + (by - py) * (by - py);
      if (dd < d1) { d2 = d1; d1 = dd; h1 = H(cx, cy, 23); dx1 = bx - px; dy1 = by - py; } else if (dd < d2) d2 = dd; }
    return [Math.sqrt(d2) - Math.sqrt(d1), h1, dx1 + dy1 > 0];
  }
  const PICK = {}; for (const t in ST) { const a = ST[t]; let s = 0; a.forEach(function (e) { s += e[0]; }); PICK[t] = { a: a, s: s }; }
  const STP = [0, 0, 0.45, 0.55, 0, 0.6, 0.5, 0.3, 0, 0]; // the share of stamp cells that get one, by terrain
  // o: B (texels a side), X0/Y0 (the chunk's corner, world px), P (pad of tq), tq (terrain under each texel, B + 2P a side, warped),
  // ter(bx, by) (terrain under any texel, the same warp), sol(bx, by) (something solid stands there), mot(x, y) (slow noise 0..1 at a
  // texel of the chunk), hv(wx, wy) (the sea's depth 0..255), H(x, y, s) (hash 0..1), d (the ImageData's bytes)
  function paint(o) {
    const B = o.B, P = o.P, W = B + 2 * P, tq = o.tq, d = new Uint32Array(o.d.buffer), H = o.H, bx0 = o.X0 >> 1, by0 = o.Y0 >> 1;
    for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
      const k = (y + P) * W + x + P, t = tq[k], cl = CL[t], bx = bx0 + x, by = by0 + y, wx = bx * 2, wy = by * 2;
      const up = tq[k - W], dn = tq[k + W], lf = tq[k - 1], rt = tq[k + 1], up2 = tq[k - 2 * W];
      let ramp = RQ[t], n = 3, col = 0;
      if (cl === 2) { // ----- grass, tall grass, forest floor
        const m = o.mot(x, y);
        if (t === TL) { n = tallAt(o, bx, by); if (n < 0) { n = 1; const o2 = up !== TL && CL[up] === 2 ? up : up2 !== TL && CL[up2] === 2 ? up2 : -1; if (o2 >= 0) { ramp = RQ[o2]; n = 3; } } } // (no clump: the dark at the roots, or the ground above the patch's top edge)
        else { n = t === F ? (m > 0.55 ? 3 : 2.5) : m > 0.66 ? 4 : m > 0.57 ? 3.5 : m < 0.34 ? 2.5 : 3;
          if (H(bx, by, 7) < 0.06) n -= 1; else if (H(bx, by + 1, 7) < 0.06) n += 1; // (a blade: a lit tip over a dark base)
          else if (H(bx, by, 8) > 0.996) n = 5;
          if (t === G && up === TL) n = 1; else if (t === G && up2 === TL) n = Math.min(n, 2); // (tall grass throws a short shadow)
          if (tq[k + W] === TL || tq[k + 2 * W] === TL || tq[k + 3 * W] === TL || tq[k + 4 * W] === TL || tq[k + 5 * W] === TL) { const q = tallAt(o, bx, by); if (q >= 0) { ramp = RQ[TL]; n = q; } } } // (blade tips over the ground above a patch)
        const cd = CL[dn], cu = CL[up];
        if (ramp === RQ[TL] && t !== TL) { } else if (cd === 0 || cd === 1) n = 1; // (the dark side of grass standing over the ground below it)
        else if (cu === 0 || cu === 1) n = Math.min(5, n + 1); // (its sunlit top edge)
        else if (CL[lf] === 0 || CL[lf] === 1 || CL[rt] === 0 || CL[rt] === 1) n = Math.max(1, n - 1);
      } else if (cl === 1) { // ----- bare ground: sand, dirt paths, rock, paving
        const m = o.mot(x, y);
        if (t === SAND) { const w0 = fs(wx * 0.045) * 3 + m * 5, s = fs(wy * 0.3 + w0), s2 = fs((wy + 2) * 0.3 + w0);
          n = s > 0.92 ? 2 : s2 > 0.92 ? 4 : 3; if (n !== 3 && fs(wx * 0.06 + fs(wy * 0.045) * 2.5 + m * 3) < -0.15) n = 3; if (H(bx, by, 9) > 0.997) n = 5; } // (ripples: a shaded trough under a lit crest, broken into lengths so they don't run the whole beach like a map's contours)
        else if (t === PA) { n = m > 0.64 ? 3.5 : m < 0.36 ? 2.5 : 3; if (H(bx, by, 9) < 0.03) n = Math.max(1, n - 1); }
        else if (t === RK) { const v = plate(H, bx, by), v2 = plate(H, bx - 1, by - 1); n = v[0] < 1.1 ? 1 : v2[0] < 1.1 ? 4 : v[0] < 2.2 && v[2] ? 2.5 : v[1] < 0.3 ? 2.5 : v[1] > 0.75 ? 3.5 : 3; } // (plates split by cracks, each crack lit on its far lip)
        else { // paving, in the town's style: grey cobbles 7 x 5 texels (each course half a stone along), sandstone slabs, slate, small blue
          // cobbles, bricks, pale tiles in a checker, dark volcanic stones split like the rocks
          const sv = o.sty ? o.sty(bx, by) : 0; ramp = TWQ[sv > 0 ? sv - 1 : 0];
          if (sv <= 1) n = course(H, bx, by, 7, 5, 3, 4); else if (sv === 2) n = course(H, bx, by, 11, 7, 5, 24); else if (sv === 3) n = course(H, bx, by, 10, 6, 3, 25);
          else if (sv === 4) n = course(H, bx, by, 5, 4, 2, 26); else if (sv === 5) n = course(H, bx, by, 6, 3, 3, 27);
          else if (sv === 6) { const ox = bx % 6, oy = by % 6; n = ox === 5 || oy === 5 ? 1.5 : ox === 0 || oy === 0 ? 4 : ((bx / 6 | 0) + (by / 6 | 0)) & 1 ? 3.5 : 3; }
          else { const v = plate(H, bx, by), v2 = plate(H, bx - 1, by - 1); n = v[0] < 1.1 ? 0.5 : v2[0] < 1.1 ? 3.5 : v[1] < 0.35 ? 2 : v[1] > 0.7 ? 3 : 2.5; } }
        const g1 = CL[dn] === 2 ? dn : 0, gu = CL[up] === 2, gu2 = CL[up2] === 2;
        if (g1 && H(bx, by, 11) < 0.5) { ramp = RQ[g1]; n = 4; } // (blade tips of the grass below poke up over the ground)
        else if (gu) n = Math.max(0, n - 2); else if (gu2) n = Math.max(0, n - 1); // (the grass above throws a short shadow)
        else if (CL[lf] === 2 || CL[rt] === 2) n = Math.max(0, n - 1);
        if (t === TW && (CL[up] === 2 || CL[lf] === 2 || CL[rt] === 2 || CL[dn] === 2) && H(bx, by, 12) < 0.35) { ramp = RQ[G]; n = 3; } // (moss in the joints by the grass)
        const wd = CL[up] === 0 || CL[dn] === 0 || CL[lf] === 0 || CL[rt] === 0 ? 1 : CL[up2] === 0 || CL[tq[k + 2 * W]] === 0 || CL[tq[k - 2]] === 0 || CL[tq[k + 2]] === 0 ? 2 : 0;
        if (wd && !(g1 && ramp !== RQ[t])) { ramp = RQ[t]; n = wd === 1 ? 1 : Math.min(n, 2); } // (wet by the water)
      } else if (cl === 0) { // ----- the sea
        const hv = o.hv(wx, wy), m = o.mot(x, y);
        const dz = ([0, 0.5, 0.75, 0.25][(bx & 1) | ((by & 1) << 1)] - 0.375) * 6; n = t === S ? 3 : hv + dz < 35 ? 0 : hv + dz < 75 ? 1 : 2; // (a checker where one depth meets the next)
        if (t === S && (up === D || dn === D || lf === D || rt === D)) n = 4; // (a pale rim along the drop-off)
        if (m > 0.52 && fs(wy * 0.17 + fs(wx * 0.027) * 4) > 0.95) n = Math.min(5, n + 1); // (a slow swell; the crests and their sparkles are drawn over it: islCrests)
        const land = function (q) { return CL[q] === 1 || CL[q] === 2; }, br = up === BR || dn === BR || lf === BR || rt === BR;
        if (!br && (land(up) || land(dn) || land(lf) || land(rt))) col = KQ.f; // (foam on the shore)
        else if (!br && (land(up2) || land(tq[k + 2 * W]) || land(tq[k - 2]) || land(tq[k + 2]))) n = 5;
      } else { // ----- a bridge: planks across, rails along the water
        n = by % 4 === 0 ? 1 : H(bx, Math.floor(by / 4), 13) < 0.2 ? 2 : 3; if (by % 4 === 1) n = 4;
        if (CL[lf] === 0 || CL[rt] === 0 || CL[up] === 0 || CL[dn] === 0) n = (bx + by) & 2 ? 0 : 2; }
      d[y * B + x] = col || ramp[n < 0 ? 0 : n > 5 ? 10 : Math.round(n * 2)];
    }
    // stamps on a jittered grid of 9-texel cells; a stamp is drawn where every texel under it (and a texel round it) is its terrain
    const C = 9, cx0 = Math.floor((bx0 - 8) / C), cx1 = Math.floor((bx0 + B) / C), cy0 = Math.floor((by0 - 8) / C), cy1 = Math.floor((by0 + B) / C);
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      const ax = cx * C + Math.floor(H(cx, cy, 32) * (C - 2)), ay = cy * C + Math.floor(H(cx, cy, 33) * (C - 2)), t = o.ter(ax, ay), pk = PICK[t];
      if (!pk || H(cx, cy, 31) > STP[t] || o.sol(ax, ay)) continue;
      let r = H(cx, cy, 34) * pk.s, e = null; for (let i = 0; i < pk.a.length; i++) { r -= pk.a[i][0]; if (r < 0) { e = pk.a[i]; break; } } if (!e) e = pk.a[pk.a.length - 1];
      const rows = e[1], sh = rows.length, sw = rows[0].length, ramp = RQ[t];
      let ok = true; for (let j = -1; j <= sh && ok; j += sh + 1) for (let i = -1; i <= sw; i += 2) if (o.ter(ax + i, ay + j) !== t) { ok = false; break; } // (clear of the terrain's edge)
      if (!ok || o.ter(ax - 1, ay + (sh >> 1)) !== t || o.ter(ax + sw, ay + (sh >> 1)) !== t) continue;
      for (let j = 0; j < sh; j++) { const yy = ay + j - by0; if (yy < 0 || yy >= B) continue; const row = rows[j];
        for (let i = 0; i < sw; i++) { const xx = ax + i - bx0, ch = row.charCodeAt(i); if (xx < 0 || xx >= B || ch === 46) continue;
          const c = ch >= 48 && ch <= 53 ? ramp[(ch - 48) * 2] : KQ[row[i]]; if (c) d[yy * B + xx] = c; } }
    }
    // flower beds (since 1.46.0: a town's front yards and gardens): a flower every 4 texels, each row half a flower along, on darker grass
    const FB = ['.c..', 'cqc.', '.cl.', '..l.'];
    if (o.deco) for (let q = 0; q < o.deco.length; q++) { const e = o.deco[q], cs = e.c || 'wyp', ex0 = e.x0 * 4, ey0 = e.y0 * 4, ex1 = e.x1 * 4 + 3, ey1 = e.y1 * 4 + 3, mx = (ex0 + ex1 + 1) / 2, my = (ey0 + ey1 + 1) / 2;
      for (let by = Math.max(ey0, by0); by <= Math.min(ey1, by0 + B - 1); by++) for (let bx = Math.max(ex0, bx0); bx <= Math.min(ex1, bx0 + B - 1); bx++) {
        if (e.skip && (bx >> 2) >= e.skip[0] && (bx >> 2) <= e.skip[1]) continue; if (o.ter(bx, by) !== G) continue;
        if (e.round) { const u = (bx + 0.5 - mx) / ((ex1 - ex0 + 1) / 2), v = (by + 0.5 - my) / ((ey1 - ey0 + 1) / 2); if (u * u + v * v > 1) continue; }
        const iy = by >> 2, ix = (bx + (iy & 1) * 2) >> 2, ch = FB[by & 3].charAt((bx + (iy & 1) * 2) & 3), pc = cs.charAt((ix * 7 + iy * 3) % cs.length);
        d[(by - by0) * B + bx - bx0] = ch === 'c' ? KQ[pc] : ch === 'q' ? (pc === 'y' ? KQ.n : KQ.q) : ch === 'l' ? RQ[G][2] : RQ[G][4]; }
    }
  }
  return { R: R, K: K, paint: paint, fs: fs, ramp: function (t) { return RP[t]; } };
})();
const ISL_PAL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (t) { const r = GRD.ramp(t), b = t === TT.DEEP ? 2 : t === TT.FOREST ? 5 : 6; return [r[b], r[b - 2], r[b + 2]]; }); // each terrain's colours (base, dark, light), for the minimap
function islBuild(seed) {
  const M = islMake(seed), N = M.N; islRooms(M); M.wet = islWetDepth(M); M.fbins = islFloats(M);
  M.chunks = {}; M.bins = []; for (let i = 0; i < ISL_NCH * ISL_NCH; i++) M.bins.push([]);
  M.props.forEach(function (p) { const ci = clamp(Math.floor(p.x / ISL_CH), 0, ISL_NCH - 1), cj = clamp(Math.floor(p.y / ISL_CH), 0, ISL_NCH - 1); M.bins[cj * ISL_NCH + ci].push(p); p.ph = islHash(p.x | 0, p.y | 0, 3) * 6.28; });
  M.mot = islNoise(seed + 99);
  M.walk = new Uint8Array(N * N); for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) M.walk[cy * N + cx] = islFree(M, cx * 8 + 4, cy * 8 + 4) ? 1 : 0;
  const T0 = M.towns[0]; M.reach = T0 ? islFlow(M, T0.x, T0.y) : null; // spots cut off from the main island (islets, walled-in pockets) are never used
  islNavBuild(M);
  const mc = document.createElement('canvas'); mc.width = mc.height = N / 2; const mg = mc.getContext('2d'), mi = mg.createImageData(N / 2, N / 2), md = mi.data;
  for (let y = 0; y < N / 2; y++) for (let x = 0; x < N / 2; x++) { const i = (y * 2) * N + x * 2, t = M.ter[i], c = M.sol[i] === 2 && t !== TT.FOREST ? [70, 60, 56] : ISL_PAL[t][t === TT.FOREST ? 1 : 0], o = (y * (N / 2) + x) * 4; md[o] = c[0]; md[o + 1] = c[1]; md[o + 2] = c[2]; md[o + 3] = 255; }
  mg.putImageData(mi, 0, 0);
  M.props.forEach(function (p) { if (p.k === 'bld') { mg.fillStyle = p.roof; mg.fillRect(Math.round((p.x - p.w / 2) / 16), Math.round((p.y - p.d) / 16), Math.max(2, Math.round(p.w / 16)), Math.max(2, Math.round(p.d / 16))); } });
  M.mini = mc;
  return M;
}
function islWetDepth(M) { // how many cells out from the beach each shallow cell is (1 to 4, and 4 for the deep): how deep you wade there
  const N = ISL_N, T = M.ter, D = new Uint8Array(N * N), Q = new Int32Array(N * N); let h = 0, n = 0;
  for (let i = 0; i < N * N; i++) { if (T[i] > TT.SHAL) continue; D[i] = 4; if (T[i] !== TT.SHAL) continue; const x = i % N;
    if ((x > 0 && T[i - 1] > TT.SHAL) || (x < N - 1 && T[i + 1] > TT.SHAL) || (i >= N && T[i - N] > TT.SHAL) || (i < N * (N - 1) && T[i + N] > TT.SHAL)) { D[i] = 1; Q[n++] = i; } }
  while (h < n) { const c = Q[h++], d = D[c] + 1; if (d >= 4) continue; const x = c % N;
    const go = function (j) { if (T[j] === TT.SHAL && D[j] > d) { D[j] = d; Q[n++] = j; } };
    if (x > 0) go(c - 1); if (x < N - 1) go(c + 1); if (c >= N) go(c - N); if (c < N * (N - 1)) go(c + N); }
  return D;
}
function islSol(M, x, y) { const cx = Math.floor(x / ISL_C), cy = Math.floor(y / ISL_C); if (cx >= ISL_N && M.rsol) { const rx = cx - ISL_RX; return rx >= 0 && rx < ISL_RN && cy >= 0 && cy < ISL_RH ? M.rsol[cy * ISL_RN + rx] : 1; } return cx < 0 || cy < 0 || cx >= ISL_N || cy >= ISL_N ? 1 : M.sol[cy * ISL_N + cx]; } // (past the east edge: the rooms)
// ===== MARKS ON THE ISLAND (since 1.112.0; looks only) =====
// Big hits mark the Royale's ground as they do Battle's floor: craters, scorched earth, puddles, frost, torn turf, the track of a dash.
// A mark is a small picture of its own on the ground's texel grid, painted by Battle's scarPaint over the very ground it lies on
// (islPaint paints that patch again, so nothing is read back from the screen's canvas, which is slow on a phone). It lasts a minute and
// a half and fades. Only hits near the camera leave one, and none on water, where a hit splashes instead. One is painted at a
// time, over two frames (its ground, then the mark), so that a slow phone does not hitch.
const BMK_MAX = 40, BMK_T = 5400, BMK_F = 600;
const BMK_D = (function () { const q = function (a) { return a.map(scRGB); }, soil = q(['#2e1d10', '#4d3320', '#d0a870', '#94703f']), sand = q(['#5a4024', '#7a5a34', '#fbe8b4', '#c8a468']), rock = q(['#2a2622', '#46403a', '#cfc6b8', '#8a8278']), o = {};
  o[TT.SAND] = sand; o[TT.ROCK] = o[TT.TOWN] = rock; o[TT.GRASS] = o[TT.TALL] = o[TT.FOREST] = o[TT.PATH] = o[TT.BRIDGE] = soil; return o; })(); // the pit, its wall, its lit rim and the loose dirt, by ground
let bmkS = 1; const bmkRnd = function () { bmkS = (bmkS * 16807) % 2147483647; return (bmkS - 1) / 2147483646; }; // (its own dice: a match's stay as they were)
function brScar(B, k, x, y, r, e) { // a hit asks for a mark at (x, y); e: a streak's other end (x2, y2) and its type
  const q = B.mkQ || (B.mkQ = []); if (q.length >= 8 || x > BR_MAP_W || !brNear(B, x, y)) return; // (indoors, east of the island: none)
  const t = islTerAt(B.map, x, y); if (t === TT.DEEP || t === TT.SHAL) return;
  if (t === TT.BRIDGE && (k === 'crater' || k === 'hole' || k === 'quake')) k = 'splinter';
  q.push({ k: k, x: x, y: y, r: r, e: e || null, t: t }); }
function brScarHit(B, mv, x, y, r) { brScar(B, mv.k === 'burrow' ? (mv.t === T_GHOST ? 'burn2' : mv.t === T_WATER ? 'puddle' : 'hole') : mv.k === 'nova' && mv.t === T_GROUND ? 'quake' : scarKind(mv.t), x, y, r); }
function brScarGround(B, a) { // the first frame: how far the mark reaches, and the ground under it. Returns what the second one needs, or null for no mark
  let k = a.k; const M = B.map, L = B.marks || (B.marks = []), drg = k === 'scorchD', streak = k === 'trail'; if (drg) k = 'scorch';
  const r = Math.min(a.r, k === 'quake' ? 48 : 40); if (!streak) { let near = 0; for (let i = 0; i < L.length; i++) if (!L[i].s && Math.hypot(L[i].x - a.x, L[i].y - a.y) < Math.max(r, L[i].r) * 0.7) near++; if (near >= 3) return null; }
  const cx = a.x / 2, cy = a.y / 2, ax = streak ? a.e.x2 / 2 : cx, ay = streak ? a.e.y2 / 2 : cy, R = Math.max(2.5, r / 2), ext = scarExt(k, streak, R), ey = streak ? ext : ext * 0.8, HW = ISL_W >> 1;
  const x0 = Math.max(0, Math.floor(Math.min(cx, ax) - ext)), x1 = Math.min(HW, Math.ceil(Math.max(cx, ax) + ext)), y0 = Math.max(0, Math.floor(Math.min(cy, ay) - ey)), y1 = Math.min(HW, Math.ceil(Math.max(cy, ay) + ey)); if (x1 <= x0 || y1 <= y0) return null;
  const gx = x0 & ~7, gy = y0 & ~7, S0 = Math.max(x1 - gx, y1 - gy) + 7 & ~7, G = islPaint(M, gx * 2, gy * 2, S0);
  return { a: a, k: k, streak: streak, r: r, R: R, cx: cx, cy: cy, ax: ax, ay: ay, x0: x0, y0: y0, bw: x1 - x0, bh: y1 - y0, gx: gx, gy: gy, S0: S0, G: G }; }
function brScarPaint(B, J) { // the second: the mark itself
  const L = B.marks, a = J.a, x0 = J.x0, y0 = J.y0, bw = J.bw, bh = J.bh, x1 = x0 + bw, y1 = y0 + bh, gx = J.gx, gy = J.gy, S0 = J.S0, G = J.G, gd = G.im.data, n = bw * bh, base = new Float32Array(n * 3), out = new Float32Array(n * 3), set = new Uint8Array(n);
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const p = (j * bw + i) * 3, q = ((y0 + j - gy) * S0 + x0 + i - gx) * 4; base[p] = gd[q]; base[p + 1] = gd[q + 1]; base[p + 2] = gd[q + 2]; }
  for (let m = 0; m < L.length; m++) { const o = L[m], i0 = Math.max(x0, o.x0), i1 = Math.min(x1, o.x0 + o.w), j0 = Math.max(y0, o.y0), j1 = Math.min(y1, o.y0 + o.h); if (i0 >= i1 || j0 >= j1) continue; // (over an earlier mark: it goes on top of what that one left)
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const q = ((j - o.y0) * o.w + i - o.x0) * 4; if (!o.d[q + 3]) continue; const p = ((j - y0) * bw + i - x0) * 3; base[p] = o.d[q]; base[p + 1] = o.d[q + 1]; base[p + 2] = o.d[q + 2]; } }
  out.set(base); scarPaint(J.k, -1, J.streak ? a.e.ty : undefined, J.streak, J.cx, J.cy, J.ax, J.ay, J.R, x0, y0, bw, bh, base, out, set, BMK_D[a.t] || BMK_D[TT.GRASS], bmkRnd);
  const im = new ImageData(bw, bh), d = im.data; for (let p = 0; p < n; p++) if (set[p]) { const t = G.tq[(y0 + (p / bw | 0) - gy + G.P) * G.W + x0 + p % bw - gx + G.P]; if (t === TT.DEEP || t === TT.SHAL) continue; const q = p * 4; d[q] = out[p * 3]; d[q + 1] = out[p * 3 + 1]; d[q + 2] = out[p * 3 + 2]; d[q + 3] = 255; } // (it stops at the water's edge)
  const c = document.createElement('canvas'); c.width = bw; c.height = bh; c.getContext('2d').putImageData(im, 0, 0);
  L.push({ x: a.x, y: a.y, r: J.r, s: J.streak, x0: x0, y0: y0, w: bw, h: bh, d: d, c: c, t0: B.t }); if (L.length > BMK_MAX) L.shift().c.width = 0; }
function brScars(g, B, x0, y0, x1, y1) { // draw them on the ground just drawn
  const L = B.marks; if (!L || !L.length) return;
  for (let i = 0; i < L.length; i++) { const m = L[i], a = (m.t0 + BMK_T - B.t) / BMK_F; if (m.x0 * 2 > x1 || (m.x0 + m.w) * 2 < x0 || m.y0 * 2 > y1 || (m.y0 + m.h) * 2 < y0) continue; g.globalAlpha = a >= 1 ? 1 : Math.max(0, Math.ceil(a * 8) / 8); g.drawImage(m.c, m.x0 * 2, m.y0 * 2, m.w * 2, m.h * 2); }
  g.globalAlpha = 1; }
function brScarTick(B) { const L = B.marks; while (L && L.length && B.t - L[0].t0 > BMK_T) L.shift().c.width = 0; if (B.mkJ) { brScarPaint(B, B.mkJ); B.mkJ = null; } else if (B.mkQ && B.mkQ.length) B.mkJ = brScarGround(B, B.mkQ.shift()); }
