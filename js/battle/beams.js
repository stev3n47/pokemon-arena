'use strict';
// Battle: beams of living light: an edge that suits what the move is made of, bands that shade into each other, two strands winding round.
// ===== BEAMS (since 1.133.0; looks only) =====
// A Pokémon's beam was its effect's pieces in a row with gaps between them, or one flat bar. It is light that runs now, as in PokeRift
// (js/beam.js there, which this is taken from): tongues of flame, jags, foam or facets along its edge, a mouth that flares, an end that
// bursts. It shoots out, runs, and thins to nothing; and whoever stands in a wide one still shows, dark against the light.
// Each is painted once as a strip that repeats (BM.n pictures of it, BM.L texels long), kept by its colours, kind and width, and laid
// along the beam in the floor's own texels.
const BM = { L: 96, n: 6, keep: 160, fast: 5 };
const BM_RAMP = { white: '101418 262e36 465260 6c7a88 98a6b4 c4d0da e8f0f6 ffffff', red: '2a0406 5c0a0e 9c1418 d8281e ff5432 ff9870 ffd6c4 ffffff', wind: '0c1a1c 183438 2c5a5c 4a8a84 74b8ac a8dcd0 dcf6f0 ffffff', toxic: '140a1c 2c1438 4a2058 7c2c88 a84ab4 cc80d4 ecc4f0 ffffff', earth: '1a1008 3a2412 5e3c1c 86582a ac7c40 d0a464 ecd4a4 fff8e8', lime: '141c04 2e4008 4e7010 7aa818 a8d830 d4f070 f4ffc0 ffffff', ghost: '100c1c 241c3a 3e3260 5e528a 8478b4 b0a8d8 e0dcf4 ffffff', fire: '1f0b10 4a1118 8c1d1c cc3a1a f2701f ffae35 ffe27a fff8d6', ki: '081430 0c2a6a 1450b8 2484e8 4cb4ff 94dcff d4f4ff ffffff', green: '041c0c 0a3e1a 127030 1ea648 40d468 8cf090 d4ffd0 ffffff', volt: '1c1404 403008 7a6010 b89418 e8c828 fff060 fffcc0 ffffff', pink: '2a0818 5c1038 9a1c64 d63894 f468bc ffa0d8 ffd8ee ffffff', ice: '0c1430 162c5c 1f4f94 2f7fcc 58b4ec 9bdcff d8f4ff ffffff', violet: '140828 301050 561c8c 8030c4 a860e8 cc98ff ecd4ff ffffff', shadow: '08040e 180a24 2c1040 481a5e 6e2c80 9c50a8 d098d0 ffffff', rose: '2a0a14 5a1428 922444 cc3c64 f0648a ffa0b8 ffd8e2 ffffff', gold: '2a1804 5a3808 9a6410 d89a18 f8c830 ffe468 fff6b8 ffffff' }; // dark to light
for (const k in BM_RAMP) BM_RAMP[k] = apPalW(BM_RAMP[k]);
const BM_KIND = ['ray', 'ray', 'wind', 'water', 'rock', 'rock', 'wind', 'ray', 'rock', 'flame', 'water', 'ray', 'bolt', 'ray', 'ice', 'ray', 'flame', 'ray'], BM_PAL = ['white', 'red', 'wind', 'toxic', 'earth', 'earth', 'lime', 'ghost', 'white', 'fire', 'ki', 'green', 'volt', 'pink', 'ice', 'violet', 'shadow', 'rose']; // by type
const BM_OWN = { 'Hyper Beam': ['gold', 'ray'], 'Solar Beam': ['lime', 'ray'], 'Aeroblast': ['wind', 'wind'], 'Blue Flare': ['ki', 'flame'], 'Judgment': ['gold', 'ray'], 'Steel Beam': ['white', 'bolt'], 'Focus Blast': ['fire', 'ray'], 'Psybeam': ['violet', 'ray'] };
function bmLook(mv) { return BM_OWN[mv.n] || [BM_PAL[mv.t] || 'white', BM_KIND[mv.t] || 'ray']; }
function bmMod(a, n) { return ((a % n) + n) % n; }
function bmW(u, k, p) { return Math.sin(6.28319 * (u * k / BM.L + p)); } // a wave that fits the strip k times
function bmH(i, c) { let n = Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(c + 7, 0x85ebca6b); n = Math.imul(n ^ n >>> 15, 0xc2b2ae35); n = Math.imul(n ^ n >>> 13, 0x27d4eb2f); return ((n ^ n >>> 16) >>> 0) / 4294967296; } // chance that comes out the same each time
// How far out its edge reaches at u texels along, on the side s, as a share of its half-width; q: how far on in its turn (0 to 1).
function bmEdge(kind, u, s, q) {
  const o = s > 0 ? 0.37 : 0;
  if (kind === 'flame') { const f = bmMod(u * 5 / BM.L - q + o, 1), g = bmMod(u * 3 / BM.L + q * 2 + o * 2, 1); return 0.78 + 0.5 * f * f + 0.14 * g; } // tongues that lean the way it runs
  if (kind === 'bolt') { const p = u * 6 / BM.L + q * 2 + o, g = Math.abs(bmMod(p, 1) * 2 - 1); return 0.76 + 0.24 * g + (Math.floor(p) % 2 ? 0.2 * g : 0); }
  if (kind === 'ice' || kind === 'rock') { const n = kind === 'ice' ? 4 : 5, f = bmMod(u * n / BM.L + o, 1); return 0.84 + (f < 0.7 ? 0.36 * f / 0.7 : 0.36 * (1 - f) / 0.3) * (0.7 + 0.3 * bmW(u, 1, q)); } // facets: a long side and a short one
  if (kind === 'water') return 0.98 + 0.12 * bmW(u, 3, q + o) + 0.09 * bmW(u, 7, -q + o);
  return 0.97 + 0.1 * bmW(u, 2, q + o) + 0.06 * bmW(u, 5, -q * 2 + o); // ray, wind
}
// The step of the ramp (1 to 7) at u along and v off the middle; 0: nothing there. h: its half-width in texels.
function bmAt(kind, u, v, h, q, X, Y) {
  const a = Math.abs(v), e = bmEdge(kind, u, v, q) * h, d = a / e, B = (BAY[(Y & 3) << 2 | X & 3] - 1) / 15; if (a > e + 1) return 0; if (a > e) return 1;
  const run = bmW(u, 2, v * 0.07 - q) * 0.5 + bmW(u, 5, -v * 0.11 + q) * 0.3 + bmW(u, 9, v * 0.31 + q * 2) * 0.3; // light running down it in threads
  let l = 7.4 - d * d * 4.6 + run * (0.5 + d) * 1.1; if (kind === 'wind') l -= 0.9 * (bmW(u + v * 1.6, 6, -q) > 0.55 ? 1 : 0);
  for (let i = 0; i < 2; i++) { const p = u * 2 / BM.L + q + i * 0.5; let y, near; if (kind === 'bolt') { const z = Math.abs(bmMod(p * 2.5, 1) * 2 - 1) * 2 - 1; y = z * e * 0.86; near = i === 0; } else { y = Math.sin(6.28319 * p) * e * 0.82; near = Math.cos(6.28319 * p) > 0; } const w = Math.max(0.7, h * 0.12); if (Math.abs(v - y) < w) l = near ? 7.6 : l - 1.5; else if (near && Math.abs(v - y) < w + 1) l -= 1.1; } // two strands round it: bright on the near side, dim where they pass behind
  if (kind === 'water' && d > 0.7 && bmW(u, 11, q + v * 0.2) + bmW(u, 7, -q) > 0.95) l = 7.5; // foam
  if ((kind === 'ice' || kind === 'rock') && Math.abs(bmMod(u * (kind === 'ice' ? 4 : 5) / BM.L + (v > 0 ? 0.37 : 0), 1) - 0.7) < 0.05 && d > 0.35) l = kind === 'ice' ? 7.6 : 2.4; // the ridge of a facet
  return clamp(Math.floor(l + B * (h < 11 ? 0.7 : 1.05)), 2, 7);
}
const bmC = new Map(); let bmS = null; // the strips and flares; a small canvas a body is cut out on
function bmInk(pal) { return BM_RAMP[pal].map(function (c) { return bxWord(c); }); }
function bmPic(k, w, h, at) { let c = bmC.get(k); if (c) return c; if (bmC.size >= BM.keep) bmC.clear(); c = bxMake(w, h, function (o) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[y * w + x] = at(x, y); }); bmC.set(k, c); return c; }
function bmStrip(pal, kind, h, f) { const m = Math.ceil(h * 1.42) + 2, k = pal + kind + h + 's' + f, c = bmC.get(k); if (c) return c; const I = bmInk(pal); return bmPic(k, BM.L + 2, m * 2 + 1, function (x, y) { const l = bmAt(kind, x % BM.L, y - m, h, f / BM.n, x % BM.L, y); return l ? I[l] : 0; }); } // (two columns more, so that no gap shows where one ends and the next begins)
// The flare at its mouth, and the burst at its end (end): light with spikes going round it.
function bmFlare(pal, h, f, end) {
  const R = Math.round(h * (end ? 1.9 : 1.75)) + 2, k = pal + h + (end ? 'e' : 'm') + f, c = bmC.get(k); if (c) return c; const I = bmInk(pal), n = end ? 9 : 7, q = f / BM.n;
  return bmPic(k, R * 2 + 1, R * 2 + 1, function (x, y) { const X = x - R, Y = y - R, a = Math.atan2(Y, X) / 6.28319, d = Math.hypot(X, Y), t = a * n + (end ? -q : q), z = Math.abs(bmMod(t, 1) * 2 - 1), e = h * (0.98 + z * z * z * (end ? 0.9 : 0.72) * (0.55 + 0.45 * bmH(Math.floor(bmMod(t, n)), end ? 5 : 3))); if (d > e + 1) return 0; if (d > e) return I[1];
    return I[clamp(Math.floor(7.9 - (d / h) * (d / h) * 3.4 + (BAY[(y & 3) << 2 | x & 3] - 1) / 15), 2, 7)]; });
}
function bmHalf(w) { return Math.max(3, Math.round(w * 0.56)); }
function bmReady(mv) { // while a beam is readied its pictures are painted, one a frame, so that none has to be as it goes off. True: there was one to do
  const L = bmLook(mv), h = bmHalf(mv.q.w || 14), n = bmC.size; for (let f = 0; f < BM.n; f++) { bmStrip(L[0], L[1], h, f); if (bmC.size !== n) return true; bmFlare(L[0], h, f, false); if (bmC.size !== n) return true; bmFlare(L[0], h, f, true); if (bmC.size !== n) return true; } return false; }
// The other fighter, when it stands in a wide beam from (x1, y1) along (ux, uy), len long and w to each side: dark against the light. (The layer beams are on is drawn over the fighters, so it is drawn into it here.)
function bmCaught(pi, x1, y1, ux, uy, len, w, ink) {
  const Q = S.pl[pi], R = fpS[pi]; if (!R || !R.set || !alive(Q) || Q.air || wtHid(pi)) return; const px = Q.x - x1, py = Q.y - 12 - y1, al = px * ux + py * uy; if (al < 0 || al > len + 20 || Math.abs(px * uy - py * ux) > w * 1.3 + PR) return;
  const sc = R.sc, W = Math.ceil(130 * sc / 2), H = Math.ceil(130 * sc / 2), x = Math.floor(Q.x / 2) - (W >> 1), y = Math.floor(Q.y / 2) - Math.round(H * 0.66); if (!bmS) { bmS = document.createElement('canvas'); bmS.g = bmS.getContext('2d'); } if (bmS.width < W || bmS.height < H) { bmS.width = Math.max(bmS.width, W); bmS.height = Math.max(bmS.height, H); }
  const g = bmS.g, B = wtBody(pi); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, bmS.width, bmS.height); g.imageSmoothingEnabled = false; g.setTransform(0.5, 0, 0, 0.5, -x, -y); scDraw(g, R.set, Q.an, R.tm, Q.row, Q.x + B.jx + B.kx, Q.y + 2 + B.jy + B.ky - B.kz, sc, null);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.5; g.fillStyle = ink; g.fillRect(0, 0, W, H); gA.globalCompositeOperation = 'source-atop'; gA.globalAlpha = 0.85; gA.drawImage(bmS, 0, 0, W, H, x * 2, y * 2, W * 2, H * 2); gA.globalCompositeOperation = 'source-over'; gA.globalAlpha = 1;
}
// A beam from (x1, y1) along (ux, uy), n texels long, h its half-width, k how much of its width it has (it swells and thins), f which picture, t the clock.
function bmLay(pal, kind, x1, y1, a, n, h, k, f, t) {
  const g = gA, im = bmStrip(pal, kind, h, f), H = im.height, z = H * 2 * k, sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.save(); g.translate(x1, y1); g.rotate(a);
  for (let p = 0, s = bmMod(-t * BM.fast, BM.L); p < n;) { const w = Math.min(BM.L - s, n - p), o = p + w < n ? 1 : 0; g.drawImage(im, s, 0, w + o, H, p * 2, -z / 2, (w + o) * 2, z); p += w; s = 0; } g.restore();
  const fl = function (E, px, py, q) { const r = Math.round(E.width * q) * 2; g.drawImage(E, Math.round((px - r / 2) / 2) * 2, Math.round((py - r / 2) / 2) * 2, r, r); }, ex = x1 + Math.cos(a) * n * 2, ey = y1 + Math.sin(a) * n * 2; fl(bmFlare(pal, h, f, true), ex, ey, k); fl(bmFlare(pal, h, f, false), x1, y1, k * (RMQ.matches || t >> 1 & 1 ? 1 : 0.92)); g.imageSmoothingEnabled = sm;
}
function bmClash(x, y, t) { // where two beams meet: a star in both their colours, that shudders and throws sparks of both (since 1.134.0). false: the old one stands in
  if (!mdOn()) return false; const L = [], X = Math.round(x / 2) * 2, Y = Math.round(y / 2) * 2, calm = RMQ.matches, f = Math.floor(t / 2); for (let k = 0; k < 2; k++) { const P = S.pl[k], B = P.beam; if (!B) return false; L.push(bmLook(MV(act(P).m, B.mi))[0]); }
  for (let k = 0; k < 2; k++) { const c = bmFlare(L[k], (k ? 9 : 12) + (calm ? 0 : (f + k) & 1), (k ? BM.n - 1 - f % BM.n : f % BM.n), true), j = calm ? 0 : ((f * 7 + k * 5) % 3 - 1) * 2; gA.drawImage(c, X - c.width + j, Y - c.height - j, c.width * 2, c.height * 2); gL.globalAlpha = 0.5; gL.drawImage(c, X - c.width, Y - c.height, c.width * 2, c.height * 2); gL.globalAlpha = 1; light(x, y + 12, 130, bxHexRgb(BM_RAMP[L[k]][4]), 0.4); }
  if (!still()) for (let i = 0; i < dK; i++) for (let k = 0; k < 2; k++) { const C = BM_RAMP[L[k]]; emit('debris', x, y + 14, 14, calm ? 1 : 2, { spd: 4.4, up: 2.4, life: 16, s: 2.6, c: C[5 + (i + t & 1)] }); if (!calm) emit('spark', x, y + 14, 14, 1, { spd: 5.5, up: 2, life: 10 }); } return true; }
function bxHexRgb(c) { const n = bxHex(c); return (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255); }
function bmDraw(pi, mv, B, x1, y1, x2, y2, w, t) { // fighter pi's beam, as it is this frame (B: P.beam)
  const L = bmLook(mv), pal = L[0], kind = L[1], T = mv.q.dur || 25, age = B.hold ? 9 : T - B.t, /* (in a clash its time stands still: it is all there) */ out = Math.min(1, (age + 1) / 4), k = Math.min(1, 0.5 + age / 6, Math.max(0.2, B.t / 5)), h = bmHalf(w), X = Math.round(x1 / 2) * 2, Y = Math.round(y1 / 2) * 2, a = Math.atan2(y2 - y1, x2 - x1), ux = Math.cos(a), uy = Math.sin(a), n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 2 * (B.ln ? 1 : out)), f = Math.floor(t / 3) % BM.n;
  if (n < 2) return; bmLay(pal, kind, X, Y, a, n, h, k, f, t); if (h >= 9) bmCaught(1 - pi, X, Y, ux, uy, n * 2, w, BM_RAMP[pal][1]);
  if (still()) return; const C = BM_RAMP[pal]; for (let i = 0; i < dK; i++) { const s = Math.random() * n * 2, o = Math.random() < 0.5 ? -1 : 1, K = kind === 'flame' ? 'fire' : kind === 'water' ? 'water' : 'debris'; if (!RMQ.matches || i % 3 === 0) emit(K, X + ux * s - uy * o * h * 2, Y + 14 + ux * o * h * 2, 7, 1, { dir: Math.atan2(-(uy + ux * o * 0.9), ux - uy * o * 0.9), arc: 0.5, spd: 3, up: 1.2, life: 14, s: 2.5, c: C[5 + (t & 1)] }); if (out >= 1) emit('spark', X + ux * n * 2, Y + uy * n * 2 + 14, 8, RMQ.matches ? 1 : 2, { spd: 3.4, up: 1.6, life: 11, c: C[6] }); } // flung off its sides, and off its end
}
