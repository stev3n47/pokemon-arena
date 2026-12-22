'use strict';
// Royale: the surf, the sea's crests, and water that ripples round whatever moves in it.
// ---- the surf (since 1.45.0): sprite-gen's drawing of a wave breaking (pixel-draw: an effect of six 16 px frames, redrawn by hand
// thicker, the break a band of foam, since its own lines were too faint to read at play size; tools/surf/grid.txt), in place of the
// white curves drawn before. Keys: a-b foam whites, c-e the sea's light blues. Each surf spot plays it through once in the half of
// its cycle it shows, at 2 world px a pixel, turned to face the nearest land and rolling a few px in towards it.
const ISL_SURF_GRID = { pal: {'a': '#ffffff', 'b': '#eef8ff', 'c': '#c8e6f6', 'd': '#86c3f4', 'e': '#4690e2'}, f: [ // birth, rise, peak, break, fade, gone
    ['................','................','................','................','................','................','................','......cccc......','....ccddddcc....','...dd......dd...','................','................','................','................','................','................'],
    ['................','................','................','................','................','................','......bbbb......','....bbccccbb....','...cdd....ddc...','..dd........dd..','................','................','................','................','................','................'],
    ['................','................','................','................','................','......aaaa......','....aabbbbaa....','...abccddccba...','..acdd....ddca..','..dd........dd..','................','................','................','................','................','................'],
    ['................','................','................','.....a....a.....','...aab.aabaaa...','..abbbbbbbbbbba.','..bccbcbbccbcb..','...c..d.c..c....','................','................','................','................','................','................','................','................'],
    ['................','................','................','....b......b....','..bbcb.bcbbcb...','..cc.ccc.cc.cc..','...c....c....c..','................','................','................','................','................','................','................','................','................'],
    ['................','................','................','................','..c..c.c...c.c..','....c....c...c..','................','................','................','................','................','................','................','................','................','................']] };
let islSurfArt = null;
function islSurfFrames() { // the six frames side by side, each turned four ways (a row each: the land to the north, east, south, west)
  if (islSurfArt) return islSurfArt;
  const F = ISL_SURF_GRID.f, P = ISL_SURF_GRID.pal, cv = document.createElement('canvas'), one = document.createElement('canvas'); cv.width = 16 * F.length; cv.height = 64; one.width = one.height = 16;
  const g = cv.getContext('2d'), og = one.getContext('2d'); g.imageSmoothingEnabled = false;
  F.forEach(function (rows, f) { og.clearRect(0, 0, 16, 16); rows.forEach(function (r, y) { for (let x = 0; x < 16; x++) { const k = r.charAt(x); if (k !== '.') { og.fillStyle = P[k]; og.fillRect(x, y, 1, 1); } } });
    for (let d = 0; d < 4; d++) { g.save(); g.translate(f * 16 + 8, d * 16 + 8); g.rotate(d * Math.PI / 2); g.drawImage(one, -8, -8); g.restore(); } });
  return (islSurfArt = cv);
}
function islWaves(g, M, t, x0, y0, x1, y1) { // surf that rolls up the beach
  const A = islSurfFrames(), n = ISL_SURF_GRID.f.length, land = function (q) { return q === TT.SAND || q === TT.GRASS; };
  for (let i = 0; i < M.waves.length; i++) { const w = M.waves[i]; if (w.x < x0 - 16 || w.x > x1 + 16 || w.y < y0 - 16 || w.y > y1 + 16) continue;
    const k = (t * 0.02 + w.ph) % 6.2832; if (k >= 3.1416) continue; const u = k / 3.1416, f = Math.min(n - 1, Math.floor(u * n)); // (the same cycle as before: shown for half of it)
    if (w.d === undefined) w.d = land(islTerAt(M, w.x, w.y - 10)) ? 0 : land(islTerAt(M, w.x + 10, w.y)) ? 1 : land(islTerAt(M, w.x, w.y + 10)) ? 2 : land(islTerAt(M, w.x - 10, w.y)) ? 3 : 0; // (which way the land is)
    const r = Math.round(u * 4); g.drawImage(A, f * 16, w.d * 16, 16, 16, Math.round(w.x - 16 + [0, r, 0, -r][w.d]), Math.round(w.y - 16 + [-r, 0, r, 0][w.d]), 32, 32); }
}
// ---- the sea's crests (since 1.45.0): sprite-gen's drawing of the open sea (pixel-draw: a 32 px tile in four frames, in our sea's own
// colours; tools/sea/grid.txt) cut into its crests, which are scattered over the water and drawn over the baked ground, each crest
// on a frame of its own, in the shades of the water it lies on. The tile itself repeats every 64 world px in a grid you can see, so
// only its crests are used. Keys: a-f the sea's six tones from GRD (d the water the crests lie on), g a sparkle. Frames f1-f4: a
// swell rolling to the right, one loop.
const ISL_SEA_GRID = [
  ['dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddeeeeddddddddddddddddddddddddd','ddddccdddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddeeedddddddddd','ddddddddddddddddddddcddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','ddddddddddeeeedddddddddddddddddd','ddddddddddccdddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddeeeeddd','ddddddddddddddddddddddddddccdddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','ddddddddddddddeeeddddddddddddddd','dddddddddddddddcdddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','deeeeddddddddddddddddddddddddddd','ddccdddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd'],
  ['dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','ddddeefeeddddddddddddddddddddddd','dddddcccdddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','ddddddddddddddddddddeeeedddddddd','dddddddddddddddddddddccddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','ddddddddddeeeeeddddddddddddddddd','dddddddddddcccdddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','ddddddddddddddddddddddddddeefeed','dddddddddddddddddddddddddddcccdd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddeeeeddddddddddddd','ddddddddddddddddccdddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','ddeeeeeddddddddddddddddddddddddd','dddcccdddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd'],
  ['dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddeeegeeedddddddddddddddddddd','ddddddcccccddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddeeeeeeddddd','ddddddddddddddddddddddccccdddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddeeeeeeedddddddddddddd','ddddddddddddcccccddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','eeddddddddddddddddddddddddddeege','cdddddddddddddddddddddddddddcccc','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','ddddddddddddddddeeeeeedddddddddd','dddddddddddddddddccccddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddeeeeeeedddddddddddddddddddddd','ddddcccccddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd'],
  ['dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','ddddddeeedeedddddddddddddddddddd','dddddddcdddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','ddddddddddddddddddddddeeedeedddd','dddddddddddddddddddddddcdddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','ddddddddddddeeedeedddddddddddddd','dddddddddddddcdddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','eeddddddddddddddddddddddddddeeed','dddddddddddddddddddddddddddddcdd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddeeedeeddddddddd','ddddddddddddddddddcddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','ddddeeedeedddddddddddddddddddddd','dddddcdddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd','dddddddddddddddddddddddddddddddd']];
let islCrestArt = null;
function islCrestsArt() { // the crests, cut out of the tile (on a torus: one may run over its edge), and painted for each of the four shades of water under them
  if (islCrestArt) return islCrestArt;
  const F = ISL_SEA_GRID, N = 32, md = function (v) { return ((v % N) + N) % N; }, on = function (x, y) { for (let f = 0; f < 4; f++) if (F[f][y].charAt(x) !== 'd') return true; return false; }, seen = new Uint8Array(N * N), C = [];
  for (let y0 = 0; y0 < N; y0++) for (let x0 = 0; x0 < N; x0++) { if (seen[y0 * N + x0] || !on(x0, y0)) continue;
    const px = [], q = [[x0, y0]]; seen[y0 * N + x0] = 1;
    while (q.length) { const p = q.pop(); px.push(p);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = p[0] + dx, y = p[1] + dy, i = md(y) * N + md(x); if (!seen[i] && on(md(x), md(y))) { seen[i] = 1; q.push([x, y]); } } }
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9; for (const p of px) { ax = Math.min(ax, p[0]); ay = Math.min(ay, p[1]); bx = Math.max(bx, p[0]); by = Math.max(by, p[1]); }
    C.push({ px: px, x: ax, y: ay, w: bx - ax + 1, h: by - ay + 1 }); }
  let cw = 1, ch = 1; for (const c of C) { cw = Math.max(cw, c.w); ch = Math.max(ch, c.h); }
  const cv = document.createElement('canvas'); cv.width = cw * C.length * 4; cv.height = ch * 4; const g = cv.getContext('2d'), id = g.createImageData(cv.width, cv.height), d = id.data, S = GRD.R.sea;
  for (let b = 0; b < 4; b++) C.forEach(function (c, k) { for (let f = 0; f < 4; f++) for (const p of c.px) { const key = F[f][md(p[1])].charAt(md(p[0])); if (key === 'd') continue; // a row for each shade (0 the deepest .. 3 the shallows), a cell for each crest and frame
    let col = GRD.K.f; if (key !== 'g') { const dl = 'abcdef'.indexOf(key) - 3, t = Math.max(0, Math.min(5, b + dl + (dl > 0 && b < 3 ? 1 : 0))); if (t === b) continue; col = S[t * 2]; } // (tones above or below the water's own, never off the ramp; on deep water a crest is a tone brighter again, or it barely shows)
    const o = ((b * ch + p[1] - c.y) * cv.width + (k * 4 + f) * cw + p[0] - c.x) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255; } });
  g.putImageData(id, 0, 0);
  return (islCrestArt = { cv: cv, C: C, cw: cw, ch: ch });
}
function islDepthAt(M, wx, wy) { // the sea's depth (0..255) at a world point, smoothed between cells as the bake has it
  const N = ISL_N, fx = wx / 8 - 0.5, fy = wy / 8 - 0.5, x0 = Math.floor(fx), y0 = Math.floor(fy), u = fx - x0, v = fy - y0, at = function (cx, cy) { return cx < 0 || cy < 0 || cx >= N || cy >= N ? 0 : M.hg[cy * N + cx]; };
  const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const ISL_CRW = 30, ISL_CRH = 22; // the crests' jittered grid (world px): one to a cell at most, about four in five on open sea and fewer in the shallows
function islCrestsAt(M, ci, cj) { // the crests on one chunk, found once: only where the crest and a margin round it lie on one kind of water
  const key = cj * ISL_NCH + ci; if (!M.crest) M.crest = {}; if (M.crest[key]) return M.crest[key];
  const A = islCrestsArt(), out = [], X0 = ci * ISL_CH, Y0 = cj * ISL_CH;
  for (let gy = Math.floor(Y0 / ISL_CRH); gy * ISL_CRH < Y0 + ISL_CH; gy++) for (let gx = Math.floor(X0 / ISL_CRW); gx * ISL_CRW < X0 + ISL_CH; gx++) {
    const k = Math.floor(islHash(gx, gy, 41) * A.C.length), c = A.C[k], w = c.w * 2, h = c.h * 2, x = gx * ISL_CRW + Math.floor(islHash(gx, gy, 42) * (ISL_CRW - w)), y = gy * ISL_CRH + Math.floor(islHash(gx, gy, 43) * (ISL_CRH - h));
    if (x < X0 || y < Y0 || x >= X0 + ISL_CH || y >= Y0 + ISL_CH) continue; // (a crest belongs to the chunk its corner is in)
    const kind = islWaterAt(M, x + w / 2, y + h / 2); if (!kind || islHash(gx, gy, 44) > (kind === 1 ? 0.8 : 0.4)) continue;
    let ok = true; for (let j = 0; j <= 2 && ok; j++) for (let i = 0; i <= 3; i++) if (islWaterAt(M, x - 8 + i * (w + 16) / 3, y - 8 + j * (h + 16) / 2) !== kind) { ok = false; break; }
    if (!ok) continue;
    const hv = kind === 1 ? islDepthAt(M, x + w / 2, y + h / 2) : 0; out.push(x, y, k, Math.floor(islHash(gx, gy, 45) * 4), kind === 2 ? 3 : hv < 35 ? 0 : hv < 75 ? 1 : 2); }
  return (M.crest[key] = out);
}
function islCrests(g, M, t, x0, y0, x1, y1) { // (2D and stacked) the crests in view, over the baked ground; a frame of the loop lasts 14 ticks
  const A = islCrestsArt(), fr = Math.floor(t / 14);
  for (let cj = Math.max(0, Math.floor((y0 - 16) / ISL_CH)); cj <= Math.min(ISL_NCH - 1, Math.floor(y1 / ISL_CH)); cj++) for (let ci = Math.max(0, Math.floor((x0 - 32) / ISL_CH)); ci <= Math.min(ISL_NCH - 1, Math.floor(x1 / ISL_CH)); ci++) {
    const L = islCrestsAt(M, ci, cj);
    for (let n = 0; n < L.length; n += 5) { const x = L[n], y = L[n + 1]; if (x > x1 || y > y1 || x < x0 - 32 || y < y0 - 16) continue; const k = L[n + 2], c = A.C[k];
      g.drawImage(A.cv, (k * 4 + ((fr + L[n + 3]) & 3)) * A.cw, L[n + 4] * A.ch, c.w, c.h, x, y, c.w * 2, c.h * 2); } }
}
// ===== REACTIVE WATER (since 1.29.0): ripples and wakes on the water in view, in crisp pixels. Looks only: nothing in a match reads it =====
// A heightfield on a coarse grid (a cell is WV_C world px: 2x2 ground texels) over the view and a margin round it. Each cell is
// land (0: waves bounce off the bank), deep (1) or shallow (2: waves die sooner there, and break into foam lower). Bodies in the
// water push a crest ahead of them and a trough behind (a wake), still ones a slow ring now and then, hits on the water a splash
// ring. It steps once a game tick on Float32Arrays, in WV_T x WV_T-cell tiles: only tiles the waves have reached are stepped, and a
// tile that has gone calm for a while sleeps (zeroed) until a wave or a body wakes it. The grid is anchored to the world in whole
// tiles and slides along under the camera, keeping what it holds. Each cell is drawn in one of four tones, from its slope against
// the sun (in the top left) and its height: dithered foam on a crest, a sunlit edge, a sunlit band, a trough in shadow; or not at
// all (the water as baked). (After a suggestion: a shallow-water heightfield, a
// bow crest and stern trough per body, slope lighting quantised to a few tones, sleeping regions, no allocation per frame.)
const WV_C = 4, WV_T = 16, WV_K = 0.3, WV_D1 = 0.96, WV_D2 = 0.942, WV_EPS = 0.006, WV_LIFE = 40, WV_TMAX = 40;
const WV = { src: null, mask: null, TW: 0, TH: 0, W: 0, H: 0, ox: 0, oy: 0, h: null, v: null, h2: null, v2: null, fo: null, fo2: null, m: null, tl: null, tl2: null, id: null, px: null, cv: null, g: null, lt: -1, awake: 0, cx0: 1e9, cy0: 1e9, cx1: -1, cy1: -1 };
const wvCol = function (r, g, b, a) { return ((Math.round(a * 255) << 24) | (b << 16) | (g << 8) | r) >>> 0; }; // (ImageData read as 32-bit words: ABGR on little-endian machines)
const WV_FOAM = wvCol(244, 251, 255, 0.92), WV_EDGE = wvCol(214, 240, 255, 0.62), WV_BAND = wvCol(150, 208, 255, 0.32), WV_SHADE = wvCol(6, 26, 84, 0.34), WV_BAYER = [0, 0.5, 0.75, 0.25];
function wvFit(src, mask, x0, y0, x1, y1) { // the grid under this view (world px); a new map (src) starts it afresh
  const C = WV_C, T = WV_T, P = C * T, tw = Math.min(WV_TMAX, Math.ceil((x1 - x0) / P) + 3), th = Math.min(WV_TMAX, Math.ceil((y1 - y0) / P) + 3), mx = Math.floor((x0 + x1) / 2 / P), my = Math.floor((y0 + y1) / 2 / P);
  if (src !== WV.src || tw > WV.TW || th > WV.TH) {
    const W = tw * T, H = th * T; WV.src = src; WV.mask = mask; WV.TW = tw; WV.TH = th; WV.W = W; WV.H = H; WV.ox = (mx - (tw >> 1)) * T; WV.oy = (my - (th >> 1)) * T;
    WV.m2 = WV.kp = null; WV.fo = new Float32Array(W * H); WV.fo2 = new Float32Array(W * H); WV.h = new Float32Array(W * H); WV.v = new Float32Array(W * H); WV.h2 = new Float32Array(W * H); WV.v2 = new Float32Array(W * H); WV.m = new Uint8Array(W * H); WV.tl = new Uint8Array(tw * th); WV.tl2 = new Uint8Array(tw * th);
    if (!WV.cv) { WV.cv = document.createElement('canvas'); WV.g = WV.cv.getContext('2d'); } WV.cv.width = W; WV.cv.height = H; WV.id = WV.g.createImageData(W, H); WV.px = new Uint32Array(WV.id.data.buffer);
    WV.awake = 0; wvMask(); return; }
  const gx = WV.ox / T, gy = WV.oy / T, sx = mx - (WV.TW >> 1) - gx, sy = my - (WV.TH >> 1) - gy; // keep the view inside the grid: slide it, whole tiles at a time
  if ((sx || sy) && (Math.floor(x0 / P) < gx || Math.floor(y0 / P) < gy || Math.floor(x1 / P) >= gx + WV.TW || Math.floor(y1 / P) >= gy + WV.TH)) wvSlide(sx, sy); // (a view wider than the grid always sticks out of it: since 1.100.0 that no longer re-lays the whole grid every frame for no move)
}
function wvMask(keep) { // land, deep or shallow under every cell (keep: tiles whose mask is already there); the grid's border is land, so the step never reads past it
  const W = WV.W, H = WV.H, C = WV_C, T = WV_T, m = WV.m, f = WV.mask, src = WV.src;
  for (let ty = 0; ty < WV.TH; ty++) for (let tx = 0; tx < WV.TW; tx++) { if (keep && keep[ty * WV.TW + tx]) continue;
    for (let y = ty * T; y < ty * T + T; y++) for (let x = tx * T; x < tx * T + T; x++) m[y * W + x] = f(src, (WV.ox + x) * C + C / 2, (WV.oy + y) * C + C / 2); }
  for (let x = 0; x < W; x++) { m[x] = 0; m[(H - 1) * W + x] = 0; } for (let y = 0; y < H; y++) { m[y * W] = 0; m[y * W + W - 1] = 0; }
}
function wvSlide(dx, dy) { // move the grid dx, dy tiles; the waves under both stay put in the world
  const T = WV_T, W = WV.W, TW = WV.TW, TH = WV.TH, h = WV.h, v = WV.v, h2 = WV.h2, v2 = WV.v2, fo = WV.fo, fo2 = WV.fo2, tl = WV.tl, tl2 = WV.tl2;
  h2.fill(0); v2.fill(0); fo2.fill(0); tl2.fill(0); const m = WV.m, m2 = WV.m2 || (WV.m2 = new Uint8Array(m.length)), kp = WV.kp || (WV.kp = new Uint8Array(TW * TH)); if (m2.length !== m.length || kp.length !== TW * TH) { WV.m2 = WV.kp = null; return wvSlide(dx, dy); } kp.fill(0);
  for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) { const sx = tx + dx, sy = ty + dy; if (sx < 0 || sy < 0 || sx >= TW || sy >= TH) continue;
    const wake = tl[sy * TW + sx]; tl2[ty * TW + tx] = wake; kp[ty * TW + tx] = sx > 0 && sy > 0 && sx < TW - 1 && sy < TH - 1 ? 1 : 0; // (the land and water under a tile still in the grid is copied, not looked up again; not an old edge tile, whose rim was made land)
    for (let r = 0; r < T; r++) { const a = (sy * T + r) * W + sx * T, b = (ty * T + r) * W + tx * T; for (let k = 0; k < T; k++) { m2[b + k] = m[a + k]; if (wake) { h2[b + k] = h[a + k]; v2[b + k] = v[a + k]; fo2[b + k] = fo[a + k]; } } } }
  WV.h = h2; WV.h2 = h; WV.v = v2; WV.v2 = v; WV.fo = fo2; WV.fo2 = fo; WV.tl = tl2; WV.tl2 = tl; WV.m = m2; WV.m2 = m; WV.ox += dx * T; WV.oy += dy * T;
  wvMask(kp); WV.px.fill(0); WV.cx0 = 0; WV.cy0 = 0; WV.cx1 = W - 1; WV.cy1 = WV.H - 1; // (every pixel is drawn again)
}
function wvAt(x, y) { // what is under a world point: 0 land (or off the grid), 1 deep, 2 shallow
  if (!WV.m) return 0; const cx = Math.floor(x / WV_C) - WV.ox, cy = Math.floor(y / WV_C) - WV.oy; return cx < 0 || cy < 0 || cx >= WV.W || cy >= WV.H ? 0 : WV.m[cy * WV.W + cx]; }
function wvPush(x, y, r, a) { // raise (a > 0) or dip the water within r world px of (x, y), most at the middle, and wake its tiles
  if (!WV.m) return; const C = WV_C, W = WV.W, cx = x / C - WV.ox, cy = y / C - WV.oy, rc = Math.max(1, r / C), r2 = rc * rc;
  const xa = Math.max(1, Math.floor(cx - rc)), xb = Math.min(W - 2, Math.ceil(cx + rc)), ya = Math.max(1, Math.floor(cy - rc)), yb = Math.min(WV.H - 2, Math.ceil(cy + rc)); if (xa > xb || ya > yb) return;
  const h = WV.h, m = WV.m; let hit = false;
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const ex = x + 0.5 - cx, ey = y + 0.5 - cy, d2 = ex * ex + ey * ey, i = y * W + x; if (d2 >= r2 || !m[i]) continue; const f = 1 - d2 / r2; h[i] += a * f * f; hit = true; } // (a smooth bump: no sharp rim to break up into speckles)
  if (hit) for (let ty = (ya / WV_T) | 0; ty <= ((yb / WV_T) | 0); ty++) for (let tx = (xa / WV_T) | 0; tx <= ((xb / WV_T) | 0); tx++) WV.tl[ty * WV.TW + tx] = WV_LIFE;
}
function wvStep() { // one tick: velocities from the neighbours' pull (banks reflect), then heights; calm tiles count down to sleep
  const W = WV.W, H = WV.H, T = WV_T, TW = WV.TW, NT = TW * WV.TH, h = WV.h, v = WV.v, m = WV.m, tl = WV.tl, K = WV_K; let awake = 0;
  for (let ti = 0; ti < NT; ti++) { if (!tl[ti]) continue; const x0 = (ti % TW) * T, y0 = ((ti / TW) | 0) * T, xa = Math.max(1, x0), xb = Math.min(W - 1, x0 + T), yb = Math.min(H - 1, y0 + T);
    for (let y = Math.max(1, y0); y < yb; y++) for (let i = y * W + xa, e = y * W + xb; i < e; i++) { const q = m[i]; if (!q) continue; const c = h[i];
      v[i] = (v[i] + ((m[i - 1] ? h[i - 1] : c) + (m[i + 1] ? h[i + 1] : c) + (m[i - W] ? h[i - W] : c) + (m[i + W] ? h[i + W] : c) - 4 * c) * K) * (q === 2 ? WV_D2 : WV_D1); } }
  const fo = WV.fo;
  for (let ti = 0; ti < NT; ti++) { if (!tl[ti]) continue; const tx = ti % TW, ty = (ti / TW) | 0, x0 = tx * T, y0 = ty * T; let pk = 0, el = 0, er = 0, et = 0, eb = 0;
    for (let y = y0; y < y0 + T; y++) for (let x = x0, i = y * W + x0; x < x0 + T; x++, i++) { if (!m[i]) continue; const nh = h[i] += v[i], a = nh < 0 ? -nh : nh; if (a > pk) pk = a;
      if ((!m[i - 1] || !m[i + 1] || !m[i - W] || !m[i + W]) && x > 1 && y > 1 && x < W - 2 && y < H - 2) { const vv = v[i] < 0 ? -v[i] : v[i], e = vv * 7 + a * 1.2, f = fo[i] * 0.955; fo[i] = e > f ? (e > 1 ? 1 : e) : f; } // (on the bank: a wave breaking into foam that lingers a moment)
      if (x === x0 && a > el) el = a; if (x === x0 + T - 1 && a > er) er = a; if (y === y0 && a > et) et = a; if (y === y0 + T - 1 && a > eb) eb = a; }
    const E = WV_EPS * 2; // a wave at an edge wakes the tile beyond it
    if (el > E && tx > 0 && !tl[ti - 1]) tl[ti - 1] = WV_LIFE; if (er > E && tx < TW - 1 && !tl[ti + 1]) tl[ti + 1] = WV_LIFE; if (et > E && ty > 0 && !tl[ti - TW]) tl[ti - TW] = WV_LIFE; if (eb > E && ty < WV.TH - 1 && !tl[ti + TW]) tl[ti + TW] = WV_LIFE;
    if (pk >= WV_EPS) { tl[ti] = WV_LIFE; awake++; continue; } // (foam fades within the tile's last WV_LIFE calm ticks)
    if (--tl[ti] > 0) { awake++; continue; }
    for (let y = y0; y < y0 + T; y++) for (let i = y * W + x0, e = i + T; i < e; i++) { h[i] = 0; v[i] = 0; fo[i] = 0; WV.px[i] = 0; } // asleep: still water, and nothing drawn
    if (x0 < WV.cx0) WV.cx0 = x0; if (y0 < WV.cy0) WV.cy0 = y0; if (x0 + T - 1 > WV.cx1) WV.cx1 = x0 + T - 1; if (y0 + T - 1 > WV.cy1) WV.cy1 = y0 + T - 1; }
  WV.awake = awake;
}
function wvTone() { // each awake tile's cells into one of the tones; returns whether any pixel changed (and the changed box in WV.cx0..cy1)
  const W = WV.W, T = WV_T, TW = WV.TW, NT = TW * WV.TH, h = WV.h, m = WV.m, tl = WV.tl, px = WV.px, fo = WV.fo;
  for (let ti = 0; ti < NT; ti++) { if (!tl[ti]) continue; const x0 = (ti % TW) * T, y0 = ((ti / TW) | 0) * T;
    if (x0 < WV.cx0) WV.cx0 = x0; if (y0 < WV.cy0) WV.cy0 = y0; if (x0 + T - 1 > WV.cx1) WV.cx1 = x0 + T - 1; if (y0 + T - 1 > WV.cy1) WV.cy1 = y0 + T - 1;
    for (let y = y0; y < y0 + T; y++) for (let x = x0, i = y * W + x0; x < x0 + T; x++, i++) { const q = m[i]; if (!q) { px[i] = 0; continue; }
      const c = h[i], lit = (h[i + 1] - h[i - 1]) + (h[i + W] - h[i - W]), ft = q === 2 ? 0.26 : 0.42, bd = WV_BAYER[(x & 1) | ((y & 1) << 1)]; // (lit > 0: the slope faces the sun in the top left)
      px[i] = (c > ft && (c - ft) / ft > bd * 0.9) || fo[i] > 0.14 + bd * 0.8 ? WV_FOAM : lit > 0.14 ? WV_EDGE : lit > 0.055 ? WV_BAND : lit < -0.075 ? WV_SHADE : 0; } }
  return WV.cx1 >= 0;
}
function wvDraw(g) { // (2D) the changed pixels up to the grid's canvas, and the grid over the ground
  if (wvTone()) { WV.g.putImageData(WV.id, 0, 0, WV.cx0, WV.cy0, WV.cx1 - WV.cx0 + 1, WV.cy1 - WV.cy0 + 1); }
  WV.cx0 = WV.cy0 = 1e9; WV.cx1 = WV.cy1 = -1;
  if (WV.awake) g.drawImage(WV.cv, WV.ox * WV_C, WV.oy * WV_C, WV.W * WV_C, WV.H * WV_C);
}
function islWaterAt(M, wx, wy) { // (the reactive water's mask on the island) 0 land, 1 deep, 2 shallow, on the baked ground's wobbly coast (islBakeChunk's warp)
  const ox = 3.5 * Math.sin(wy * 0.11 + 1.7 * Math.sin(wx * 0.043)), oy = 3.5 * Math.sin(wx * 0.13 + 1.3 * Math.sin(wy * 0.051)), t = islTerAt(M, wx + ox, wy + oy);
  return t === TT.DEEP ? 1 : t === TT.SHAL ? 2 : 0;
}
function islSinkPx(M, x, y, max) { // how far a body standing here sinks into the water (px): deeper the further out from the beach, max at the drop-off
  const cx = Math.floor(x / ISL_C), cy = Math.floor(y / ISL_C); if (!M.wet || cx < 0 || cy < 0 || cx >= ISL_N || cy >= ISL_N) return 0; const i = cy * ISL_N + cx;
  return M.ter[i] > TT.SHAL ? 0 : Math.round(M.wet[i] / 4 * max);
}
function islWaterline(g, x, y, rx) { // where a wading body meets the water: a ring of light pixels, brighter on the near side
  const n = Math.max(3, Math.round(rx)), ry = Math.max(2, n * 0.3), x0 = Math.round(x), y0 = Math.round(y); g.fillStyle = '#e8f7ff';
  for (let dx = -n; dx <= n; dx++) { const dy = Math.round(ry * Math.sqrt(Math.max(0, 1 - (dx * dx) / (n * n)))); g.globalAlpha = 0.85; g.fillRect(x0 + dx, y0 + dy, 1, 1); if (dy) { g.globalAlpha = 0.4; g.fillRect(x0 + dx, y0 - dy, 1, 1); } }
  g.globalAlpha = 1;
}
