'use strict';
// Battle: the six arenas, painted at an angle, their obstacles and crowd.
// draw atlas piece n with its bottom centre at (x, y); Serene Village is 16 px art and Cainos 32 px, so the first is drawn twice as big
// The Volcano and Ice arenas reuse the same atlas pieces, recoloured here once per piece: basalt and charred wood with
// embers for the volcano, snow-capped stone and snow-laden trees for the ice. Each colour follows the piece's own shading.
const RC_PAL = { basalt: [[22, 16, 20], [48, 36, 38], [86, 70, 68], [132, 108, 98]], char: [[14, 10, 12], [34, 26, 28], [62, 50, 48], [96, 80, 74]],
  ash: [[46, 38, 40], [88, 76, 74], [140, 126, 120]], snow: [[40, 52, 76], [78, 98, 130], [130, 156, 190], [190, 212, 232]], frost: [[120, 150, 180], [186, 210, 230], [236, 244, 252], [255, 255, 255]], bark: [[44, 40, 52], [86, 82, 96], [140, 138, 152]] };
const atlRc = {};
function rcRamp(st, k) { k = clamp(k, 0, 0.999) * (st.length - 1); const i = Math.floor(k), f = k - i, a = st[i], b = st[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
function atlRe(n, kind) {
  const key = n + '|' + kind; if (atlRc[key] !== undefined) return atlRc[key]; const im = artImg(ATL_URL), q = ATL[n]; if (!im || !q) return null;
  const w = q[2], h = q[3], c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, q[0], q[1], w, h, 0, 0, w, h);
  try { const d = g.getImageData(0, 0, w, h), p = d.data, top = new Int16Array(w).fill(-1); let lo = 1, hi = 0;
    for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 40) { const L = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255; if (L < lo) lo = L; if (L > hi) hi = L; }
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (p[(y * w + x) * 4 + 3] > 40) { top[x] = y; break; }
    const sp = Math.max(0.1, hi - lo);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!p[i + 3]) continue;
      const R = p[i], G = p[i + 1], B = p[i + 2], k = ((R * 0.3 + G * 0.59 + B * 0.11) / 255 - lo) / sp, mx = Math.max(R, G, B), mn = Math.min(R, G, B), leaf = mx > 0 && (mx - mn) / mx > 0.2 && G >= R * 0.82 && G > B * 1.15, hsh = ((x * 73856093) ^ (y * 19349663)) >>> 0; let o;
      if (kind === 'basalt') o = rcRamp(RC_PAL.basalt, k);
      else if (kind === 'char') { if (leaf && (hsh % 100) < 8) { p[i + 3] = 0; continue; } o = leaf && k > 0.7 && hsh % 13 === 0 ? [255, 138, 58] : rcRamp(RC_PAL.char, k); } // blackened leaves, a few burnt through, a few embers
      else if (kind === 'ash') o = k > 0.8 && hsh % 5 === 0 ? [255, 150, 70] : rcRamp(RC_PAL.ash, k);
      else if (kind === 'snow') { const dd = y - top[x], cap = Math.max(3, h * 0.32) * (0.8 + (hsh % 7) / 15); o = dd < cap ? rcRamp(RC_PAL.frost, dd > cap - 2 ? 0.2 : 0.45 + k * 0.55) : rcRamp(RC_PAL.snow, k); } // a thick cap of snow along the top edge
      else o = leaf ? rcRamp(RC_PAL.frost, k) : rcRamp(RC_PAL.bark, k);
      p[i] = o[0]; p[i + 1] = o[1]; p[i + 2] = o[2]; }
    g.putImageData(d, 0, 0); } catch (e) { return (atlRc[key] = null); }
  return (atlRc[key] = c);
}
function atlR(g, n, kind, x, y, s) { const c = atlRe(n, kind); if (!c) return false; s = s || (n.charAt(0) === 's' ? 2 : 1); const sn = function (v) { return Math.round(v / 2) * 2; }; g.drawImage(c, sn(x - c.width * s / 2), sn(y - c.height * s), c.width * s, c.height * s); return true; }
artWhen(ATL_URL, function () { for (const k in obCache) delete obCache[k]; ARF.forEach(function (F) { if (F.i > F.n) F.end(); }); }); // the trees and stones arrived after an arena was painted: put them in
function camBand() { // the open part of the screen the Battle camera frames on a phone (measured again once the health bars have their names and types: since 1.61.0, as measured before that it ran 15 to 18 px under them)
  camFL = 0; camFR = vw; camFT = 0; camFB = vh; camBB = 0; if (!S) return; const k = $('stick').getBoundingClientRect(), b = $('btns').getBoundingClientRect(), tb = $('teambar').getBoundingClientRect(), h = $('hud').getBoundingClientRect(), c = $('clock').getBoundingClientRect(), T = Math.max(h.bottom, c.height ? c.bottom : 0) + 6, z = $('pz').getBoundingClientRect(); camHB = h.bottom; camPZ = z.height && z.top < T + 40 && z.bottom > T + 8 ? [z.left, z.bottom] : null; /* (held sideways it is up between the health bars, in nobody's way) */ // (since 1.70.0 under the clock too: names and words over a fighter had run under it)
  if (vw <= vh) { if (k.width && b.width) { const B = Math.min(b.top, k.top, tb.height ? tb.top : vh); if (B - T > 200) { camFT = T; camFB = B; } } return; } // Battle on a phone held upright: the open band between the health bars and the buttons, which the camera frames (since 1.58.0)
  if (k.width && b.width) { const L = k.right < b.left ? k.right : b.right, R = k.right < b.left ? b.left : k.left; if (R - L > 200) { camFL = L; camFR = R; } } // Battle on a phone held sideways: the open strip between the stick and the buttons, which the camera frames (since 1.58.0)
  const m0 = camFL + (camFR - camFL) / 3, m1 = camFR - (camFR - camFL) / 3; let B = vh; for (const r of [b, k, tb]) if (r.height && r.left < m1 && r.right > m0 && r.top > vh * 0.5) B = Math.min(B, r.top); if (B - T > 160) { camFT = T; camFB = B; if (b.height && camFR - camFL >= vw - 1 && b.top > T + 160 && b.top < B) camBB = b.top; } // (since 1.70.0) sideways and on a computer, a band too: under the health bars and clock, over the team bar. The foe above you had been framed half under its card, with the bottom of the screen empty
}
let vig = null, camFL = 0, camFR = 0, camFT = 0, camFB = 0, camHB = 0, camBB = 0, camPZ = null; // camBB: on a computer, the top of the buttons in the corner, when they stand higher than the band's foot
// ----- arenas: each one is painted once a visit, field plus the scenery around it -----
const MG = 150; // scenery margin around the field
const BAY = [-6, 2, -4, 4, 6, -2, 8, 0, -3, 5, -5, 3, 7, -1, 5, -3];
const OUTER = ['#0b0e20', '#16301c', '#2a7ab8', '#17100f', '#e4f0f6', '#22331c']; // what is beyond each arena's scenery (a very wide screen shows some)
// ===== THE ARENAS (since 1.119.0 all six are seen at an angle, as the stadium has been since 1.118.0) =====
// Every arena is a stage with a front you can see: a field with the lines of a Pokémon battlefield laid out in what the place
// is made of, and scenery that stands up round it. Each is painted pixel by pixel on the sprites' own grain (PXS), so nothing
// is shrunk or blurred. Circles on the ground are 0.66 as tall as wide, as the warning rings are, and the field's size is the
// same everywhere. First the kit the painters share.
let APL = null; // 256 x 256 random numbers, made once
function apTab() { if (APL) return; APL = new Float32Array(65536); let n = 90210; for (let i = 0; i < 65536; i++) { n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d) + 0x6d2b79f5 | 0; APL[i] = ((n ^ n >>> 13) >>> 0) / 4294967296; } }
function apR(i, j) { return APL[(j & 255) << 8 | i & 255]; } // always the same random number (0 to 1) for the same pair
function apN(x, y, s) { const fx = x / s + 64, fy = y / s + 64, ix = Math.floor(fx), iy = Math.floor(fy); let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const i0 = (iy & 255) << 8, i1 = (iy + 1 & 255) << 8, j0 = ix & 255, j1 = ix + 1 & 255, a = APL[i0 | j0], b = APL[i0 | j1], e = APL[i1 | j0], f = APL[i1 | j1]; return a + (b - a) * u + (e - a) * v + (a - b - e + f) * u * v; } // smooth noise (0 to 1) in blobs about s world px wide
function apNs(s, k) { let X = NaN, Y = NaN, u = 0, j0 = 0, j1 = 0, A = 0, B = 0; return function (x, y) { if (x !== X) { X = x; Y = NaN; const f = x / s + 64, i = Math.floor(f); u = f - i; u = u * u * (3 - 2 * u); j0 = i & 255; j1 = i + 1 & 255; } const f = y * k / s + 64, i = Math.floor(f); if (i !== Y) { Y = i; const a = (i & 255) << 8, b = (i + 1 & 255) << 8; A = APL[a | j0]; A += (APL[a | j1] - A) * u; B = APL[b | j0]; B += (APL[b | j1] - B) * u; } const v = f - i; return A + (B - A) * v * v * (3 - 2 * v); }; } // the same as apN(x, y * k, s) for someone who goes down a column: four times as fast there
function apPal(s) { return s.split(' ').map(function (c) { return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }); } // 'aabbcc ddeeff' -> colours, dark to light
const APQ = [0, 0, 0, 255]; function apMix(a, b, k) { APQ[0] = a[0] + (b[0] - a[0]) * k; APQ[1] = a[1] + (b[1] - a[1]) * k; APQ[2] = a[2] + (b[2] - a[2]) * k; APQ[3] = a.length > 3 ? a[3] : 255; return APQ; } // k of the way from a to b (always the same array, so it is good until the next mix)
function apRamp(P, L) { return P[clamp(Math.round(L), 0, P.length - 1)]; } // the palette's colour of brightness L (add the dither to L)
function apEll(x, y) { const dx = x - AW / 2, dy = (y - AH / 2) / 0.66; return Math.sqrt(dx * dx + dy * dy); } // how far from the middle of the field, on the ground (circles there are 0.66 as tall as wide)
function apField(x, y, w) { // the lines of a Pokémon battlefield, w wide: 1 on a line, 2 inside the middle ball's upper half, 3 in its lower half, 4 its button, 0 elsewhere
  const r = apEll(x, y), dx = Math.abs(x - AW / 2), h = w / 2; if (Math.abs(r - 100) < h * 1.25 || Math.abs(r - 30) < h * 1.25) return 1; if (r < 17) return 4; if (r < 30) return 0; if (r < 100) return Math.abs(y - AH / 2) < h ? 1 : y < AH / 2 ? 2 : 3;
  const ex = AW / 2 - 36 - dx, ey = AH / 2 - 36 - Math.abs(y - AH / 2); if (ex < -h || ey < -h) return 0; if (ex < h || ey < h || dx < h) return 1; const by = Math.abs(y - AH / 2); return ex < 72 + h && by < 96 + h && (ex > 72 - h || by > 96 - h) ? 1 : 0; }
function apScene(ht, top, face, art, fade) { // an arena seen at an angle, on the sprites' own pixel grain, ready to be painted (arPaint does it, a column at a time). ht(x, y): how high the ground is there (world px); top(x, y, z, bd, i, j) and face(x, y, z, zt, bd, i, j): the colour of level ground, and of an upright side at height z of something zt high ([r, g, b], [r, g, b, a], or null for a hole that shows the water or lava under it; bd: the dither, 0 to 1); then art(g) draws on it in world px, and its outer edge fades (fade: what apFade takes)
  apTab(); const W = (AW + MG * 2) >> 1, H = (AH + MG * 2) >> 1, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); let im = g.createImageData(W, H), d = im.data;
  const put = function (i, j, q) { if (!q) return; const o = (j * W + i) * 4; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = q.length > 3 ? q[3] : 255; }, dt = function (i, j) { return (BAY[(j & 3) * 4 + (i & 3)] - 1) / 15; };
  const F = { c: c, n: W, i: 0, seats: null, col: function (i) { const x = i * 2 - MG + 1; let lim = H; // from the front to the back: what stands in front hides what is behind it
      for (let v = H - 1; v > -60 && lim > 0; v--) { const y = v * 2 - MG + 1, z = Math.round(ht(x, y) / 2) * 2, s = v - z / 2; if (s >= lim) continue; for (let r = lim - 1; r > s; r--) if (r >= 0) put(i, r, face(x, y, z - (r - s) * 2, z, dt(i, r), i, r)); if (s >= 0) put(i, s, top(x, y, z, dt(i, s), i, s)); lim = s; } },
    end: function () { if (!im) return; g.putImageData(im, 0, 0); if (art) { g.save(); g.setTransform(0.5, 0, 0, 0.5, MG / 2, MG / 2); art(g); g.restore(); } if (F.seats || fade) { g.save(); g.setTransform(0.5, 0, 0, 0.5, MG / 2, MG / 2); (F.seats || []).forEach(function (q) { q[1].forEach(function (p) { apOval(g, p[0] + 3, p[1] - 1, 10, 4, 'rgba(8,12,28,.26)'); }); }); if (fade) apFade(g, fade[0], fade[1]); g.restore(); } if (artImg(ATL_URL)) im = d = null; } }; return F; // (without the trees' picture yet, it is finished again when that arrives)
}
function apCells(w, h, jx, jy) { // the ground split into many-sided cells about w x h world px: at(x, y) gives { a, b: the cell's number, cx, cy: its middle, e: how far its edge is, nx, ny: which way that edge lies }
  const o = { a: 0, b: 0, cx: 0, cy: 0, e: 0, nx: 0, ny: 0 }, PX = new Float64Array(9), PY = new Float64Array(9), A = new Int32Array(9), B = new Int32Array(9); let X = NaN, Y = NaN, GY = NaN, G0 = NaN, G1 = NaN;
  return function (x, y) { if (x === X && y === Y) return o; X = x; Y = y; const gy = Math.floor(y / h), g0 = Math.floor(x / w), g1 = Math.floor(x / w - 0.5);
    if (gy !== GY || g0 !== G0 || g1 !== G1) { GY = gy; G0 = g0; G1 = g1; for (let k = 0; k < 9; k++) { const r = B[k] = gy - 1 + Math.floor(k / 3), n = A[k] = (r & 1 ? g1 : g0) - 1 + k % 3; PX[k] = n * w + (r & 1) * w / 2 + w / 2 + (apR(n + 40, r + 90) - 0.5) * jx; PY[k] = r * h + h / 2 + (apR(n + 140, r + 30) - 0.5) * jy; } } // the nine middles that can be nearest
    let f1 = 1e9, f2 = 1e9, i = 0, m = 0; for (let k = 0; k < 9; k++) { const dx = x - PX[k], dy = (y - PY[k]) / 0.66, e = dx * dx + dy * dy; if (e < f1) { f2 = f1; m = i; f1 = e; i = k; } else if (e < f2) { f2 = e; m = k; } }
    o.a = A[i]; o.b = B[i]; o.cx = PX[i]; o.cy = PY[i]; const mx = PX[m] - PX[i], my = (PY[m] - PY[i]) / 0.66, l = Math.sqrt(mx * mx + my * my) || 1; o.e = (f2 - f1) / (2 * l); o.nx = mx / l; o.ny = my / l; return o; }; }
function apCrowd(n, sd, f) { const L = []; for (let k = 0; k < n * 9 && L.length < n; k++) { const p = f(apR(k, sd), apR(k, sd + 1)); if (p && L.every(function (q) { return Math.abs(q[0] - p[0]) > 21 || Math.abs(q[1] - p[1]) > 13; })) L.push(p); } return L; } // up to n places for people to stand, not on top of each other: f turns two random numbers into a place, or null where nobody can stand
function apOval(g, x, y, rx, ry, col) { g.fillStyle = col; for (let v = -Math.floor(ry / 2) * 2; v < ry; v += 2) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - v * v / (ry * ry))) / 2) * 2; if (w) g.fillRect(x - w, y + v, w * 2, 2); } } // a filled oval in whole pixels (shadows)
function apPut(L, g, haze) { // draws sprites, far ones first: L holds [name, x, y, scale, recolour]; haze: [colour, x, y, w, h] veils what is behind the y it is given
  L.sort(function (a, b) { return a[2] - b[2]; }); L.forEach(function (q) { if (q[0] === '#') { g.fillStyle = q[1]; g.fillRect(q[3], q[4], q[5], q[6]); } else if (q[4]) atlR(g, q[0], q[4], q[1], q[2], q[3]); else atl(g, q[0], q[1], q[2], q[3]); });
}
function apPoly(g, p, col) { let t = 1e9, b = -1e9; for (let i = 1; i < p.length; i += 2) { t = Math.min(t, p[i]); b = Math.max(b, p[i]); } g.fillStyle = col; for (let y = Math.floor(t / 2) * 2; y <= b; y += 2) { const X = []; for (let i = 0; i < p.length; i += 2) { const x0 = p[i], y0 = p[i + 1], j = (i + 2) % p.length, x1 = p[j], y1 = p[j + 1], m = y + 1; if (y0 <= m && y1 > m || y1 <= m && y0 > m) X.push(x0 + (x1 - x0) * (m - y0) / (y1 - y0)); } X.sort(function (m, n) { return m - n; }); for (let k = 0; k + 1 < X.length; k += 2) { const l = Math.round(X[k] / 2) * 2, q = Math.round(X[k + 1] / 2) * 2; if (q > l) g.fillRect(l, y, q - l, 2); } } } // a filled shape in whole pixels: p is [x0, y0, x1, y1, ...]
function apArc(g, x0, y0, mx, my, x1, y1, w0, w1, col) { const n = Math.ceil((Math.abs(x1 - x0) + Math.abs(y1 - y0) + Math.abs(mx - x0) + Math.abs(my - y0)) / 3) + 2; g.fillStyle = col; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1, w = Math.max(2, Math.round((w0 + (w1 - w0) * t) / 2) * 2); g.fillRect(Math.round((x - w / 2) / 2) * 2, Math.round((y - w / 2) / 2) * 2, w, w); } } // a curved stroke that goes from w0 to w1 wide (ropes, palm leaves)
function apFade(g, c, n) { const W = AW + MG, H = AH + MG; [[-MG, 0, 46 - MG, 0, -MG, -MG, 46, H + MG], [W, 0, W - 46, 0, W - 46, -MG, 46, H + MG], [0, -MG, 0, 30 - MG, -MG, -MG, W + MG, 30], [0, H, 0, H - 30, -MG, H - 30, W + MG, 30]].slice(0, n || 4).forEach(function (q) { const w = g.createLinearGradient(q[0], q[1], q[2], q[3]); w.addColorStop(0, 'rgba(' + c + ',1)'); w.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = w; g.fillRect(q[4], q[5], q[6], q[7]); }); } // the scenery's outer edge fades into the colour c beyond it (wide screens see it; n 3: but not at the front, where the lava or the water goes on)
function apSeats(F, dir, L, col, a0, a1) { const B = {}; L.forEach(function (p) { const k = Math.floor((dir & 1 ? p[1] : p[0]) / 208); (B[k] = B[k] || []).push([Math.round(p[0]), Math.round(p[1])]); }); F.seats = F.seats || []; for (const k in B) F.seats.push([dir, B[k], col, a0, a1]); } // where the people round an arena stand, in groups that cheer together (dir: 0 facing you, 1 right, 2 away, 3 left; shaded in the colour col from a0 to a1, further back)
// The water round the pier, under the forest's ledge and round the ice, and the volcano's lava (since 1.119.0; the pier had one
// striped tile before). Two seamless pictures slide over each other under the arena's holes: the liquid itself, and what
// floats on it (glints of light, or cooled crust with the glow between its plates), so the pattern never repeats itself.
const FLU = { 1: { a: '17505e 1d6070 277484 3a8c96', b: '9fe0d2', v: [34, 3, 46, -2], y: AH + 40 }, 2: { a: '1d5aa6 246cba 2f80cc 4495dc', b: 'a4e0fa', v: [5, 3, -6, 4], o: 1 }, 3: { a: '9c220a c23a0c e65c12 fb8a26 ffbe4a', b: '', v: [4, 2, -3, 2], e: 0 }, 4: { a: '0f3054 153e68 1d4e7e 2a6496', b: '7fc4ea', v: [3, 2, -4, 2], e: 80 } }; // by arena: the liquid's colours, its glints' colour, how fast (world px a second) each picture slides, y: where a river starts, o: open water all round, past the scenery too, e: it goes on below the scenery (behind a phone's buttons), this far from its sides
let fluK = -1, fluP = null;
function fluBuild(ai) {
  apTab(); const F = FLU[ai], N = 96, NX = 7, NY = 10, A = apPal(F.a), G = F.b && apPal(F.b)[0], LC = apPal('2e1412 40191a 52221c 662e22'), out = [];
  const pn = function (x, y, n, sd) { const fx = x / N * n, fy = y / N * n, ix = Math.floor(fx), iy = Math.floor(fy); let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = function (i, j) { return apR(i % n + sd, j % n + sd * 3); }, a = q(ix, iy), b = q(ix + 1, iy), c = q(ix, iy + 1), d = q(ix + 1, iy + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }; // smooth noise that joins up at the picture's edges
  for (let k = 0; k < 2; k++) { const c = document.createElement('canvas'); c.width = c.height = N; // (LC: cooled crust)
    const g = c.getContext('2d'), im = g.createImageData(N, N), d = im.data;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const wm = ai === 3 ? 0.8 : 1.5, wx = (x + ((pn(x, y, 6, 20 + k) - 0.5) * 9 + (pn(x, y, 14, 24 + k) - 0.5) * 5) * wm) / N * NX, wy = (y + ((pn(x, y, 6, 30 + k) - 0.5) * 7 + (pn(x, y, 14, 34 + k) - 0.5) * 4) * wm) / N * NY, cx = Math.floor(wx), cy = Math.floor(wy); let f1 = 9, f2 = 9;
      for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const i = ((cx + u) % NX + NX) % NX, j = ((cy + v) % NY + NY) % NY, dx = cx + u + 0.15 + apR(i + 60 + k * 9, j + 80) * 0.7 - wx, dy = cy + v + 0.15 + apR(i + 90, j + 110 + k * 9) * 0.7 - wy, e = Math.sqrt(dx * dx + dy * dy); if (e < f1) { f2 = f1; f1 = e; } else if (e < f2) f2 = e; } // the nearest two of some scattered points: between them runs an edge
      const e = f2 - f1, bd = (BAY[(y & 3) * 4 + (x & 3)] - 1) / 15, o = (y * N + x) * 4; let q = null;
      if (!k) q = apRamp(A, (A.length - 1) * (ai === 3 ? 0.05 + pn(x, y, 5, 40) * 0.6 + pn(x, y, 12, 41) * 0.3 : 0.05 + pn(x, y, 5, 40) * 0.5 + pn(x, y, 11, 41) * 0.35 + (e < 0.12 ? 0.35 : 0)) + bd * 0.8);
      else if (ai === 3) { const L = e * 3.2 - 0.36 + (pn(x, y, 5, 50) - 0.5) * 0.9; if (L > 0) q = L < 0.16 ? [122, 30, 14, 240] : apRamp(LC, L * 2 + pn(x, y, 24, 51) * 1.4 - 0.7 + bd * 0.7); }
      else { const m = pn(x, y, 5, 50) + (pn(x, y, 16, 52) - 0.5) * 0.4, t = 0.03 + m * 0.13; if (m > 0.4 && e < t) q = [G[0], G[1], G[2], m > 0.56 ? 170 : 100]; else if (m > 0.52 && e < t + 0.06 && bd > 0) q = [G[0], G[1], G[2], 70]; }
      if (q) { d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = q.length > 3 ? q[3] : 255; } }
    g.putImageData(im, 0, 0); out.push(c); }
  return out;
}
function fluDraw(v, T, g, ar) { // v: the world box on screen; T: the arena's clock, in tenths of a second; g, ar: where, if not in the match (since 1.131.0)
  g = g || ctx; const ai = ar === undefined ? S.arena : ar, F = FLU[ai]; if (!F || v[0] >= 0 && v[2] <= AW && v[1] >= 0 && v[3] <= AH) return;
  const lo = 4 - MG, by = AH + MG - 4, R = F.o ? [v] : [[Math.max(v[0], lo), Math.max(v[1], F.y || lo), Math.min(v[2], AW - lo), Math.min(v[3], by)]]; if (F.e !== undefined && v[3] > by) R.push([Math.max(v[0], lo + F.e), by, Math.min(v[2], AW - lo - F.e), v[3]]); R.push([Math.max(v[0], 0), Math.max(v[1], 0), Math.min(v[2], AW), Math.min(v[3], AH)]); // under the scenery (just inside its edge), on below it, and not under the field
  if (fluK !== ai) { fluK = ai; fluP = ARF[ai].fl.map(function (c) { return g.createPattern(c, 'repeat'); }); }
  for (let k = 0; k < 2; k++) { const x = Math.round(F.v[k * 2] * T / 20) * 2 % 192, y = Math.round(F.v[k * 2 + 1] * T / 20) * 2 % 192; g.save(); g.translate(x, y); g.scale(2, 2); g.fillStyle = fluP[k]; g.beginPath(); R.forEach(function (q) { if (q[2] > q[0] && q[3] > q[1]) g.rect((q[0] - x) / 2, (q[1] - y) / 2, (q[2] - q[0]) / 2, (q[3] - q[1]) / 2); }); g.fill('evenodd'); g.restore(); }
  if (F.e === 0 && v[3] > by) [[-MG, 1], [AW + MG, -1]].forEach(function (q) { if (q[1] * (v[q[1] > 0 ? 0 : 2] - q[0]) > 46) return; const w = g.createLinearGradient(q[0], 0, q[0] + q[1] * 46, 0); w.addColorStop(0, OUTER[ai]); w.addColorStop(1, OUTER[ai] + '00'); g.fillStyle = w; g.fillRect(Math.min(q[0], q[0] + q[1] * 46), by, 46, v[3] - by); }); // (fading out at the sides, as the scenery does)
}
const FNT_K = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .'-!:&♀♂★()", FNT_B = 'ehhvhhhuhhuhhuehgggheuhhhhhuvgguggvvggugggehgnhhehhhvhhhe44444e72222ichikokihggggggvhrllhhhhpljhhhehhhhheuhhugggehhhliduhhukihfgge11uv444444hhhhhhehhhhha4hhhllrhhha4ahhhha4444v1248gvehjlphe4c4444eeh168gvu11e11u26aiv22vgu11heegguhhev124888ehhehheehhf11e000000000000cc4480000000e00044444040cc0cc0cik8lidehhe4e47358kk844veerh24888428422248'; // a 5x7 dot font, a row of dots a letter (base 32)
function dotText(s, put) { let x = 0; s = s.toUpperCase().replace(/[ÈÊË]/g, 'É').replace(/[‘’]/g, "'"); for (let i = 0; i < s.length; i++) { const k = FNT_K.indexOf(s[i] === 'É' ? 'E' : s[i]); if (k < 0) { x += 6; continue; } for (let r = 0; r < 7; r++) { const b = parseInt(FNT_B[k * 7 + r], 32); for (let q = 0; q < 5; q++) if (b >> (4 - q) & 1) put(x + q, r); } if (s[i] === 'É') { put(x + 3, -2); put(x + 2, -1); } x += s[i] === ' ' ? 4 : 6; } return x; } // calls put(x, y) for each dot of a line of text (an accent stands above it, at y -2 and -1), and says how wide it is
// The stadium (since 1.118.0): a pitch mown in diamonds with a Poké Ball chalked at its centre, a rim round it, a front face, a
// floor below, and stands on all four sides whose people look at the pitch.
const STD = { rim: 12, face: 30, wall: 24, row: 18, aisle: 208, near: 13, slant: 0.4, off: 96, top: -50, bot: 84, side: -30 }; // world px: the rim's width, the front face's height, the far wall's height, between two rows, between two stairs, between two rows of the near stand (seen from behind, so closer), how much the side stands' rows climb a px outward, where their stairs start, and where the first row of each stand is (from the pitch's edge)
function bakeStad() { // the stadium without its people
  const GR = apPal('26643a 2e7440 388547 44974e 52a956 62ba5f 76ca6c 94dc82'), RM = apPal('5a6388 8089ac a4adc9 c6cde0 e6eaf6'), FC = apPal('161b36 1e2547 28315a 353f6e 4a5688'), FL = apPal('1f2540 282f4e 31395c 3b446a'), BLU = [63, 120, 224], RED = [224, 80, 63], SOIL = apPal('5f7a3a 748a44 8c9c52 a6ae66'), DRY = apPal('4a8a40 62a04a 7eb258 9cc46a'), WORN = [[-236, 6, 62], [236, -6, 62], [0, 92, 40], [0, -96, 34], [-120, -118, 30], [128, 122, 32]]; // (the turf is worn where battles are fought: since 1.134.0)
  const N1 = apNs(46, 1.5), N2 = apNs(11, 1.5), chalk = function (x, y) { // how white the paint is here: the lines of a Pokémon battlefield
    const dx = x - AW / 2, dy = y - AH / 2, r = Math.sqrt(dx * dx + dy * dy / 0.4356); let k = 0;
    const box = function (x0, y0, x1, y1) { return x >= x0 - 2 && x < x1 + 2 && y >= y0 - 2 && y < y1 + 2 && !(x >= x0 + 2 && x < x1 - 2 && y >= y0 + 2 && y < y1 - 2); };
    if (box(36, 36, AW - 36, AH - 36) || (box(36, AH / 2 - 96, 108, AH / 2 + 96) || box(AW - 108, AH / 2 - 96, AW - 36, AH / 2 + 96))) k = 1;
    if (Math.abs(dx) < 2 && r > 100 && y > 36 && y < AH - 36) k = 1;
    if (Math.abs(r - 100) < 3.2 || Math.abs(r - 30) < 3.2 || (Math.abs(dy) < 2.1 && r > 30 && r < 100)) k = 1; if (r < 17) k = 0.85;
    return k; };
  return apScene(function () { return 0; }, function (x, y, z, bd, px, py) { let q;
    if (x > 0 && x < AW && y > 0 && y < AH) { // the pitch
      const n1 = N1(x, y), n2 = N2(x, y), n3 = apR(px, py * 37 + (px >> 8) * 101), cx = x - AW / 2, cy = (y - AH / 2) / 0.66, rr = Math.sqrt(cx * cx + cy * cy);
      const da = (cx + cy) / 130, db = (cx - cy) / 130, dk = Math.floor(da) + Math.floor(db) & 1; let L = 3.7 + (dk ? 0.62 : -0.62) + (n1 - 0.5) * 1.1 + (n2 - 0.5) * 0.9; { const s = (dk ? da : db) * 5, f = s - Math.floor(s); L += f < 0.16 ? -0.55 : f < 0.32 ? 0.4 : 0; const e = Math.min(da - Math.floor(da), db - Math.floor(db)); if (e < 0.018) L -= 0.7; } /* the mower's passes, lying one way and the other */ { const lx = Math.abs(cx) - AW * 0.24, ly = (Math.abs(y - AH / 2) - AH * 0.24) / 0.66, e = (lx * lx + ly * ly) / 62500; if (e < 1) L += (1 - Math.sqrt(e)) * (1 - Math.sqrt(e)) * 1.5; } // floodlights, four pools of them
      L -= Math.max(0, 1 - Math.min(x, y * 1.2) / 26) * 1.2; if (n3 > 0.955) L += 1.3; else if (n3 < 0.05) L -= 1.1; // the rim's shadow, and blades that catch the light or stand in the dark
      q = apRamp(GR, L + bd * 1.1); let wr = 0; for (let k = 0; k < WORN.length; k++) { const u = WORN[k], a = cx - u[0], b = cy - u[1] / 0.66, d = 1 - Math.sqrt(a * a + b * b) / u[2]; if (d > wr) wr = d; } if (wr > 0) { const w = wr * 1.1 + (n2 - 0.5) * 0.8 + (n1 - 0.5) * 0.4 + (n3 - 0.5) * 0.3; if (w > 0.72 && (w - 0.72) * 4 > bd * 1.1) q = apRamp(SOIL, 0.7 + (L - 3.7) * 0.6 + (n3 - 0.5) * 1.6 + bd); else if (w > 0.2 && (w - 0.2) * 2.2 > bd) q = apRamp(DRY, L - 3 + bd); }
      const e = x < AW / 2 ? BLU : RED, ex = x < AW / 2 ? x - 36 : AW - 36 - x; if (ex > 0 && ex < 72 && Math.abs(y - AH / 2) < 96) q = apMix(q, e, 0.17); // each side's box, faintly in its colour
      if (rr < 100 && rr > 30) q = y < AH / 2 ? apMix(q, [22, 74, 52], 0.42) : apMix(q, [236, 255, 224], 0.2); /* (a Poké Ball in greens: red on the ground is kept for danger) */
      const w = rr < 104 || Math.abs(cx) < 2 || x < 112 || x > AW - 112 || y < 40 || y > AH - 40 ? chalk(x, y) : 0; if (w) q = apMix(q, [246, 252, 240], w * (apN(x, y, 7) < 0.24 ? 0.42 : n3 < 0.07 ? 0.5 : 0.74) + bd * 0.08);
    } else {
      const ox = x < 0 ? -x : x > AW ? x - AW : 0, oy = y < 0 ? -y : y > AH ? y - AH : 0, o = Math.max(ox, oy), sX = clamp(x, -MG, AW + MG);
      if (o <= STD.rim) { // the rim: a pale kerb, lit from the top left, a joint every 52 px and a lamp at every other one
        let L = 2.4 + (y < 0 || x < 0 ? 0.5 : -0.3) + (o < 2.5 ? 1.2 : o > STD.rim - 3 ? -1.8 : 0) + (apN(x, y, 9) - 0.5) * 0.7; const al = oy >= ox ? x : y, m = ((al % 52) + 52) % 52; if (m < 2) L -= 1.5; else if (m < 4) L += 0.7; q = apRamp(RM, L + bd * 0.7);
        if (((al + 26) % 104 + 104) % 104 < 6 && o > 4 && o < 9) q = o < 6.6 ? [255, 250, 214] : [255, 214, 96];
      } else if (y > AH && y < AH + STD.rim + STD.face && ox <= STD.rim) { // the front of the stage
        const f = y - AH - STD.rim, m = ((sX % 104) + 104) % 104; let L = 2.6 - f / STD.face * 2 + (m < 3 ? 1.6 : m > 101 ? -1 : 0) + (m > 14 && m < 90 && f > 6 && f < 12 ? -0.9 : 0); if (f < 2.2) L += 1.8; if (f > STD.face - 3) L -= 1; q = apRamp(FC, L + bd * 0.8);
        if (f > 16 && f < 20.5 && m > 5 && m < 99) q = apMix(x < AW / 2 ? [92, 190, 255] : [255, 118, 96], [255, 255, 255], f < 18.5 ? 0.45 : 0.05); else if (f > 12 && f < 25 && m > 3) q = apMix(q, x < AW / 2 ? [70, 150, 255] : [255, 90, 70], 0.2 - Math.abs(f - 18.5) * 0.02);
        const bx = x - AW / 2, by = f - 15, br = Math.hypot(bx, by); if (Math.abs(bx) < 50 && f > 3) q = apRamp(FC, (1 - (Math.abs(bx) > 47 ? 1 : 0)) + bd); if (br < 12.5) q = br > 10.5 ? [20, 22, 40] : Math.abs(by) < 1.6 || (br < 4.6 && br > 2.8) ? [20, 22, 40] : br <= 2.8 ? [255, 255, 255] : by < 0 ? (bx + by < -8 ? [255, 140, 120] : [226, 66, 54]) : bx - by < -8 ? [255, 255, 255] : [214, 220, 236];
        else if (Math.abs(bx) > 17 && Math.abs(bx) < 44 && Math.abs(by) < 1.6) q = [255, 214, 96];
      } else if (y > STD.top + STD.wall + 2 || ox > 36 && y > STD.top) { // the floor round the stage, and the ground under the side and near stands
        const sd = -x > -STD.side - 6 || x - AW > -STD.side - 6, nr = y > AH + STD.bot - 12;
        if (nr) { const f = y - AH - STD.bot + 12; if (f < 14 && !(sd && y < AH)) { q = apRamp(FC, (f < 3 ? 4.4 : 2 - f * 0.1) + bd * 0.7); if (f > 5 && f < 8) q = apMix(q, [120, 200, 255], 0.35); } else { const rw = (f - 14) % STD.near, m = (((x - AW / 2) % STD.aisle) + STD.aisle + 8) % STD.aisle; q = m < 16 ? apMix(RM[1], RM[0], rw % 6 < 3 ? 0.9 : 0.3) : apRamp(FC, (rw < 3 ? 0.4 : 1.7) + bd * 0.6); } }
        else if (sd) { const f = (x < 0 ? -x : x - AW) + STD.side + 6; if (f < 6) q = apRamp(FC, (f < 2.5 ? 4.4 : 3) + bd * 0.7); else { const rw = (f - 6) % STD.row, m = (((y + f * STD.slant) % STD.aisle) + STD.aisle * 2 - STD.off) % STD.aisle; q = m < 14 ? apMix(RM[1], RM[0], rw % 6 < 3 ? 0.9 : 0.3) : apRamp(FC, (rw < 3 ? (x < 0 ? 0.3 : 2.6) : 1.7) + bd * 0.6); } }
        else { const f = y - AH - STD.rim - STD.face; let L = 1.7 + (apN(x, y, 24) - 0.5) * 0.9; if (y > AH && ox <= STD.rim) L -= Math.max(0, 1 - f / 14) * 1.8; q = apRamp(FL, L + bd); if (y > AH && f > 18 && f < 20.5 && ((x % 40) + 40) % 40 < 24) q = apMix(q, [255, 214, 96], 0.5); }
      } else if (y > STD.top) { q = apRamp(FC, (y < STD.top + 3 ? 4.4 : 0.5) + bd * 0.5); } // the far wall: a dark board for the scrolling lights (stadLed), with a rail on top
      else { const f = STD.top - y, rw = STD.row - 1 - f % STD.row, m = (((x - AW / 2) % STD.aisle) + STD.aisle + 8) % STD.aisle; q = m < 16 ? apMix(RM[2], RM[0], rw % 6 < 3 ? 0.8 : 0.2) : apRamp(FC, (rw < 3 ? 0.6 : 2.1) + bd * 0.6); }
      const far = Math.max(0, o - 30) / 120; if (o > STD.rim) q = apMix(q, y > AH ? [6, 8, 20] : [16, 20, 44], far * (y > AH ? 0.62 : 0.4)); // away from the lights
    }
    return q;
  });
}
// The forest: a clearing on a ledge over a river, a dirt ring worn by battles in its middle, paths out of it, and trees on three sides.
function bakeForest() {
  const GR = apPal('1a3f2a 21502f 2a6237 357541 43894a 569f54 73b961 9ad67c'), DT = apPal('4e3a28 634a33 7a5e40 90724e a6875e bb9d70 d0b487 e2ca9f'), RK = apPal('3c3a40 56545a 74726f 948f84 b4ad9b d2cbb6'), PL = apPal('33231a 4e3826 6e5236 8e6e48 ac8a5c c6a676 dcc295'), WT = [22, 62, 74];
  const N1 = apNs(58, 1.4), N2 = apNs(13, 1.4), P1 = apNs(44, 1), P2 = apNs(13, 1), P3 = apNs(30, 1), S1 = apNs(34, 1), S2 = apNs(34, 1), LP = apNs(9, 1);
  const path = function (x, y) { // how far inside a path this is (world px; below 0: outside)
    const r = apEll(x, y); let d = r < 294 ? 232 + (P1(x, y) - 0.5) * 70 + (P2(x, y) - 0.5) * 24 - r : -99;
    if (y < 260 && Math.abs(x - 596) < 90) d = Math.max(d, 30 + (P3(x, y) - 0.5) * 22 - Math.abs(x - (596 + Math.sin(y / 95) * 34))); if (y > 460 && Math.abs(x - 396) < 82) d = Math.max(d, 30 + (P3(x, y) - 0.5) * 22 - Math.abs(x - (396 + Math.sin(y / 80) * 26))); if (x > 700 && Math.abs(y - 420) < 84) d = Math.max(d, (30 + (P3(x, y) - 0.5) * 22) * 0.8 - Math.abs(y - (420 + Math.sin(x / 90) * 40)) / 0.8); return d; };
  const bridge = function (x) { return Math.abs(x - 388) < 34; };
  let lk = -1, lt = 0; const lip = function (i) { if (i !== lk) { lk = i; lt = AH + 9 + (apR(i, 7) * 3 | 0) * 2 + (apR(i >> 2, 9) * 2 | 0) * 2; } return lt; };
  const F = apScene(function () { return 0; }, function (x, y, z, bd, i, j) {
    const n3 = apR(i + (j >> 8) * 57, j), top = lip(i);
    if (y > AH + 2 && bridge(x)) { const w = Math.abs(x - 388), k = Math.floor((y + (apR(i >> 3, 2) < 0.5 ? 0 : 2)) / 12), e = ((y % 12) + 12) % 12; if (w > 29) return apRamp(PL, w > 32 ? 1 : 3.4 + bd * 0.5); return apRamp(PL, 3.6 + (apR(k + 60, 8) - 0.5) * 2 + (apN(x * 0.3, y * 3, 12) - 0.5) * 1.2 - (e < 2 ? 2.4 : e < 4 ? -0.8 : 0) + bd * 0.6); } // a plank bridge
    if (y >= top) { // the ledge's face, then the river
      const f = y - top, base = AH + 58 + (apN(x, 3, 30) - 0.5) * 10;
      if (y < base) { let L = 3.3 - f / 50 * 2.9 + (apN(x, y * 3, 26) - 0.5) * 1.8 + (n3 - 0.5) * 0.7; if (f < 5) L -= 1.6; const gx = Math.floor((x + (Math.floor(y / 13) & 1) * 15) / 30), gy = Math.floor(y / 13), h = apR(gx, gy), cx = gx * 30 + 15 - (gy & 1) * 15 + (h - 0.5) * 12, cy = gy * 13 + 7, sx = (x - cx) / (7 + h * 7), sy = (y - cy) / (4 + h * 2.4), e = sx * sx + sy * sy;
        if (h > 0.42 && e < 1 && f > 6) return apRamp(RK, 2.6 - (sx + sy * 1.4) * 1.1 - f / 44 * 1.4 + bd * 0.6); if (h > 0.42 && e < 1.7 && f > 6) L -= 1.2;
        const rt = Math.abs(((x + Math.sin(y / 6) * 3) % 86 + 86) % 86 - 40); if (rt < 1.6 && f < 26) return apRamp(DT, 0.4 + bd * 0.5); return apRamp(DT, L + bd * 0.7); }
      const w = y - base, sh = Math.max(0, 1 - w / 34); if (w < 3 && n3 < 0.62 || w > 5 && w < 8 && apN(x, 1, 9) > 0.62) return [226, 246, 244]; if (x > 420 && x < 440 && w > 0) return [10, 34, 44, 120]; const bank = AH + 128 + (apN(x, 5, 40) - 0.5) * 26 - y; if (bank < 0) return apRamp(GR, 1.2 + (apN(x, y, 10) - 0.5) * 1.6 + bank / 40 + (bank > -3 ? 1.6 : 0) + bd * 0.8);
      return bank < 4 ? [210, 238, 232, 200] : [WT[0], WT[1], WT[2], 78 + sh * 130]; }
    const n1 = N1(x, y), n2 = N2(x, y), p = path(x, y); let L = 4 + (n1 - 0.5) * 2 + (n2 - 0.5) * 1.5;
    const sun = apN(x + y * 0.55, y * 1.5, 64); if (sun > 0.6) L += Math.min(1, (sun - 0.6) * 7) * 1.1; // sunlight through the leaves
    const cn = 14 + S1(x, 2) * 26, cs = 2 + S2(1, y) * 22, sd = Math.max((cn - y) / 34, (cs - x) / 30, (cs - AW + x) / 30); if (sd > 0) L -= Math.min(1, sd) * 2.3; // the trees' shade
    if (p > 0) { let D = 4.2 + (n1 - 0.5) * 1.3 + (apN(x, y * 1.5, 8) - 0.5) * 1.2 + (sun > 0.6 ? 0.7 : 0) - (sd > 0 ? Math.min(1, sd) * 2 : 0); if (p < 4) D -= 1.7; else if (p < 9) D -= 0.7; if (n3 > 0.985) D += 2; else if (n3 < 0.02) D -= 1.6;
      const ir = apEll(x, y) < 196, f = ir ? apField(x, y, 5) : 0, k = f === 1 && LP(x, y) > 0.27; if (k) D -= 1.9; else if (ir && apField(x, y - 3, 5) === 1 && LP(x, y) > 0.27) D += 0.9; else if (f === 2) D -= 0.7; else if (f === 4) D += 1; return apRamp(DT, D + bd * 0.8); } // (the field's lines, scratched in the dirt with a stick)
    if (p > -5) L -= 0.9; if (n3 > 0.93) L += 1.2; else if (n3 < 0.07) L -= 1.1; if (y > top - 5) L += 1.4; const tf = apR(i >> 2, j >> 1); if (tf > 0.965 && (i & 3) !== 3) L += (i & 1) === (j & 1) ? 1.5 : -1.2; return apRamp(GR, L + bd * 0.85);
  }, null, function (g) {
    const L = []; let s = 77; const r = function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }, pick = function (a) { return a[Math.floor(r() * a.length)]; }, clear = function (x, y) { return path(x, y) < -14; };
    for (let k = 0; k < 16; k++) { const X = 30 + r() * (AW - 60), Y = 40 + r() * (AH - 60), kind = pick(['sv_fl1', 'sv_fl3', 'sv_fl4', 'hg_fl1', 'hg_fl2']); for (let q = 0; q < 2 + r() * 4; q++) { const x = X + (r() - 0.5) * 70, y = Y + (r() - 0.5) * 46; if (clear(x, y) && x > 20 && x < AW - 20 && y > 30 && y < AH - 4) L.push([kind, x, y, 2]); } }
    for (let k = 0; k < 60; k++) { const x = 20 + r() * (AW - 40), y = 30 + r() * (AH - 40); if (clear(x, y)) L.push(['hg_tuft', x, y, 2]); }
    F.live = L.slice(); L.length = 0; // (the flowers and tufts bend: js/battle/alive.js draws them)
    const row = function (y, dx, j, sh) { for (let x = -MG - 20 + sh; x < AW + MG + 30; x += dx) { const X = x + (r() - 0.5) * j; if (Math.abs(X - 600) < (y > -58 ? 62 : y > -88 ? 48 : 20)) continue; L.push(['hg_tree', X, y + (r() - 0.5) * 10, 2]); } };
    row(-104, 58, 14, 0); for (let k = 0; k < 6; k++) L.push(['#', 'rgba(14,40,46,.13)', -78, -MG, -MG, AW + MG * 2, 42 + k * 12]); row(-66, 64, 14, 30); for (let k = 0; k < 6; k++) L.push(['#', 'rgba(14,44,44,.07)', -44, -MG, -MG, AW + MG * 2, 62 + k * 12]); row(-28, 70, 14, 8);
    for (let y = 34; y < AH + 6; y += 50) for (const q of [-1, 1]) for (let k = 0; k < 3; k++) L.push(['hg_tree', q < 0 ? -62 - k * 48 - r() * 10 : AW + 62 + k * 48 + r() * 10, y + (k & 1) * 24 + r() * 10, 2]);
    L.forEach(function (q) { if (q[0] === 'hg_tree' && q[2] > -48) apOval(g, q[1] + 8, q[2] - 4, 42, 12, 'rgba(10,30,24,.35)'); }); apPut(L, g);
  }, ['22,48,28']);
  F.grow = function (x, y) { return path(x, y) > -12 ? 0 : apN(x, y, 46) > 0.56 ? 0.95 : 0.22; };
  apSeats(F, 0, apCrowd(20, 31, function (a, b) { const x = -10 + a * (AW + 20); return Math.abs(x - 600) < 24 ? [x, -30 - b * 34] : [x, -7 - b * 9]; }), '14,40,40', 0.05, 0.7);
  for (const q of [0, 1]) apSeats(F, q ? 3 : 1, apCrowd(6, 35 + q * 2, function (a, b) { return [q ? AW + 12 + b * 12 : -12 - b * 12, 40 + a * (AH - 70)]; }), '14,40,34', 0.05, 0.6); return F;
}
// The seaside: a pier of worn planks on piles, open water round it, and a beach behind it.
function bakePier() {
  const WD = apPal('402c1b 5d4226 7b5b36 987447 b18c5a c7a470 dabd8e ecd8b0'), SD = apPal('b08c58 c9a66c dcbd84 ead09c f5e2b6 fdf2d2'), pile = function (x) { return ((x + 26) % 130 + 130) % 130 - 9; }, walk = function (x) { return Math.abs(x - AW / 2) < 48; };
  const N1 = apNs(70, 1.4), N2 = apNs(26, 1); let sx = NaN, sv = 0; const shore = function (x) { if (x === sx) return sv; sx = x; return sv = -98 - Math.sin(x / 110) * 10 - Math.max(0, (x - 690) * 0.5) - Math.max(0, (-70 - x) * 0.9) + (apN(x, 7, 34) - 0.5) * 14; }, post = function (x) { return ((x - 26) % 78 + 78) % 78 < 8; };
  const F = apScene(function (x, y) {
    if (x > -12 && x < AW + 12 && y > -12 && y < AH + 10) return y < -4 && y > -11 && post(x) && !walk(x) ? 26 : 0; if (walk(x) && y <= -12) return 0; return y < shore(x) ? -44 : -60;
  }, function (x, y, z, bd, i, j) {
    const n = apR(i + (j >> 8) * 57, j);
    if (z === -60) { // the sea: shallow and foaming by the beach, dark under the pier
      const s = shore(x), f = y - s, u = y - AH - 10; if (y < -12) { if (f < 5 || f > 13 && f < 17 && apN(x, 3, 14) > 0.46) return [238, 250, 252, f < 5 ? 255 : 200]; if (f < 44) return [150, 214, 214, Math.max(0, 130 - f * 3)]; }
      if (u > -2 && x > -14 && x < AW + 20) { const p = pile(x), e = Math.sqrt((p - 9) * (p - 9) / 4 + u * u) ; if (p > -9 && p < 27 && e > 5.4 && e < 8 && u > -1) return [232, 248, 252, 220]; if (u < 34) return [6, 26, 54, (150 - u * 4.2) * clamp((x + 14) / 24, 0, 1)]; } if (x >= AW + 12 && y > -4 && y < AH + 44) { const e = Math.min(x < AW + 20 ? 20 : 24 - (x - AW - 12) + (apN(x, y, 12) - 0.5) * 9, (y + 4) * 0.7, AH + 44 - y); if (e > 0) return [6, 26, 54, Math.min(115, e * 14)]; } return null; }
    if (z === -44) { const f = shore(x) - y; let L = 3.4 + (apN(x, y * 1.5, 40) - 0.5) * 1.6 + (apN(x, y * 2.4, 9) - 0.5) + (n > 0.96 ? 1.2 : n < 0.05 ? -1.2 : 0) - Math.max(0, 1 - f / 16) * 1.9; if (x > AW / 2 + 48 && x < AW / 2 + 84) L -= 1.3; return apRamp(SD, L + bd * 0.7); }
    if (z > 0) return apRamp(WD, 5.6 + bd * 0.5);
    if (y < -12) { const k = Math.floor(y / 16), g = ((y % 16) + 16) % 16, w = Math.abs(x - AW / 2); if (w > 44) return apRamp(WD, 2.6 + bd * 0.5); return apRamp(WD, 4 + (apR(k + 70, 5) - 0.5) * 1.4 + (apN(x * 0.3, y * 4, 14) - 0.5) - (g < 2 ? 2 : g < 4 ? -0.6 : 0) + bd * 0.6); } // the boardwalk to the beach
    const rm = Math.max(-x, x - AW, -y, y - AH); if (rm > 0) { const al = -y > 0 || y > AH ? x : y; let L = 4.3 + (apN(al * 0.3, rm * 5, 10) - 0.5) * 1.2 + (rm < 2.5 ? -2 : rm > 9 ? 1 : 0); const bt = ((al + 39) % 78 + 78) % 78; if (bt < 5 && rm > 4 && rm < 9) L = bt < 3 ? 1 : 2; return apRamp(WD, L + bd * 0.6); } // the beam round the deck, bolted down
    const rw = Math.floor(y / 24), g = y - rw * 24, off = apR(rw + 5, 60) * 170, k = Math.floor((x + off) / 186), dx = (x + off) - k * 186, h = apR(k + rw * 7 + 30, rw + 11), gr = apN(x * 0.22 + rw * 31, y * 3.1 + h * 40, 12), gf = apN(x * 0.5, y * 7 + rw * 9, 9), n1 = N1(x, y);
    let L = 4.5 + (h - 0.5) * 1.5 + (gr - 0.5) * 1.5 + (gf - 0.5) * 0.9 + (n1 - 0.5) * 0.9 + (n > 0.985 ? 0.9 : n < 0.02 ? -1 : 0); if (h > 0.6 && Math.abs(dx - 40 - h * 90) < 11) { const kn = Math.sqrt(Math.pow((dx - 40 - h * 90) / 7, 2) + Math.pow((g - 12) / 3.4, 2)); if (kn < 1.5) L -= kn < 0.7 ? 1.7 : 0.8; } // each plank's own tone, its grain, a knot in some
    if (g < 2) L += 0.9; else if (g > 21.5) L = 0.7 + bd * 0.4; else if (g > 19.5) L -= 0.7; if (dx < 2) L -= 2.6; else if (dx < 4) L += 0.6; if ((dx > 6 && dx < 9 || dx > 180 && dx < 183) && (g > 4 && g < 7 || g > 15 && g < 18)) L = 0.8; const od = Math.min(x, AW - x, y, AH - y); if (od < 51) L -= Math.min(1, Math.max(0, 1 - od / 34 + N2(x, y) - 0.5)) * 0.9; /* (worn at the edges) */
    let c = apRamp(WD, L + bd * 0.75); const f = g > 21.5 || dx < 2 ? 0 : apField(x, y, 6), wr = f ? apN(x * 0.6, y * 1.8, 11) + (gr - 0.5) * 0.4 : 0; if (f === 1 && wr > 0.2) c = apMix(c, [250, 250, 242], wr > 0.36 ? 0.8 : 0.5); else if (f === 2) c = apMix(c, [40, 116, 172], wr > 0.24 ? 0.56 : 0.24); else if (f === 3 || f === 4) c = apMix(c, [248, 246, 236], (f === 4 ? 0.75 : 0.42) * (wr > 0.24 ? 1 : 0.5)); return c;
  }, function (x, y, z, zt, bd, i, j) {
    const n2 = apN(x * 0.4, z * 3, 10), d = zt - z, p = pile(x);
    if (zt > 0) { const u = ((x - 26) % 78 + 78) % 78; return apRamp(WD, (u < 3 ? 4.6 : u < 6 ? 3.4 : 2.2) - (d < 3 ? -1 : 0) + bd * 0.5); }
    if (zt === -44) return apRamp(SD, 1 + bd); if (y < 0) return walk(x) ? null : apRamp(WD, 2);
    if (d < 13) return apRamp(WD, 4.2 + (n2 - 0.5) * 1.3 + (d < 3 ? 1.2 : d > 11 ? -1.6 : 0) - d * 0.07 + (((x + 39) % 78 + 78) % 78 < 5 && d > 4 && d < 9 ? -2.4 : 0) + bd * 0.6); if (d < 16) return apRamp(WD, 0.2 + bd * 0.4);
    if (p >= 0 && p < 18) { const u = p / 18; return apRamp(WD, 4.4 - Math.abs(u - 0.32) * 4.6 - d * 0.018 + (n2 - 0.5) * 1.1 + (d > 48 ? -1.2 : 0) + bd * 0.6); }
    if (d < 25) return apRamp(WD, 2.9 + (n2 - 0.5) - (d > 23 ? 1.4 : 0) + bd * 0.5); const cr = Math.abs(Math.abs(p - 74) - (d - 24) * 1.5); if (cr < 4 && d < 56) return apRamp(WD, 1.7 - d * 0.012 + (cr < 1.6 ? 0.5 : 0) + bd * 0.5); return [5, 20, 42, 214 - d];
  }, function (g) {
    const rope = function (x0, y0, x1, y1, s) { apArc(g, x0, y0 + 2, (x0 + x1) / 2, (y0 + y1) / 2 + s + 2, x1, y1 + 2, 2, 2, '#6a5434'); apArc(g, x0, y0, (x0 + x1) / 2, (y0 + y1) / 2 + s, x1, y1, 2, 2, '#efe2bf'); };
    for (let x = 30; x < AW - 60; x += 78) if (Math.abs(x + 39 - AW / 2) > 90) { rope(x, -30, x + 78, -30, 11); rope(x, -20, x + 78, -20, 9); }
    for (let y = 40; y < AH - 10; y += 78) for (const q of [-7, AW + 7]) { if (y + 78 < AH) rope(q, y - 22, q, y + 56, 0); g.fillStyle = '#3f2614'; g.fillRect(q - 5, y - 26, 10, 28); g.fillStyle = '#966a40'; g.fillRect(q - 3, y - 24, 6, 24); g.fillStyle = '#d9b27c'; g.fillRect(q - 3, y - 24, 2, 22); g.fillRect(q - 3, y - 26, 6, 2); }
    const para = function (x, y, a, b) { apOval(g, x + 12, y + 2, 26, 8, 'rgba(90,60,30,.35)'); g.fillStyle = '#e8e4da'; g.fillRect(x - 1, y - 40, 2, 42); for (let k = 0; k < 6; k++) apPoly(g, [x, y - 52, x - 30 + k * 10, y - 36 + (k === 0 ? 2 : 6 - Math.abs(k - 2.5) * 1.4), x - 20 + k * 10, y - 36 + (k === 5 ? 2 : 6 - Math.abs(k - 1.5) * 1.4)], k & 1 ? a : b); apPoly(g, [x - 2, y - 56, x + 2, y - 56, x + 2, y - 50, x - 2, y - 50], '#ffffff'); };
    const palm = function (x, y, h, l) { apOval(g, x + 16, y, 30, 9, 'rgba(90,60,30,.35)'); apArc(g, x, y, x + l * 0.2, y - h * 0.6, x + l, y - h, 10, 6, '#5c4226'); apArc(g, x - 2, y, x + l * 0.2 - 2, y - h * 0.6, x + l - 2, y - h, 6, 2, '#a07c4a'); const X = x + l, Y = y - h; [[-44, 10], [-34, -14], [-12, -26], [16, -24], [38, -10], [44, 14], [-22, 24], [22, 26]].forEach(function (q, i) { apArc(g, X, Y, X + q[0] * 0.6, Y + q[1] * 0.6 - 14, X + q[0], Y + q[1] + 4, 10, 2, '#1e5a34'); apArc(g, X, Y - 2, X + q[0] * 0.6, Y + q[1] * 0.6 - 17, X + q[0], Y + q[1], 6, 2, i & 1 ? '#4a9a48' : '#38803e'); }); g.fillStyle = '#6a4424'; g.fillRect(X - 6, Y, 6, 6); g.fillRect(X + 2, Y + 2, 6, 6); };
    palm(60, -84, 60, 16); palm(-52, -76, 66, -10); palm(330, -100, 46, -12); para(150, -72, '#3f8fd0', '#ffffff'); para(258, -80, '#ffd23f', '#ffffff'); para(660, -86, '#58b070', '#ffffff'); para(400, -74, '#f08ac0', '#ffffff');
    const boat = function (x, y, k) { apOval(g, x, y + 2, 62, 12, 'rgba(8,36,70,.4)'); apPoly(g, [x - 56, y - 22, x + 60, y - 26, x + 44, y, x - 42, y], '#1c2c4c'); apPoly(g, [x - 52, y - 20, x + 54, y - 24, x + 41, y - 2, x - 40, y - 2], '#f4f6fa'); apPoly(g, [x - 47, y - 12, x + 48, y - 15, x + 44, y - 8, x - 44, y - 6], k); g.fillStyle = '#6a4424'; g.fillRect(x - 4, y - 104, 6, 82); g.fillStyle = '#a07c4a'; g.fillRect(x - 4, y - 104, 2, 82); apPoly(g, [x + 4, y - 102, x + 4, y - 32, x + 52, y - 32], '#1c2c4c'); apPoly(g, [x + 6, y - 94, x + 6, y - 34, x + 46, y - 34], '#ffffff'); apPoly(g, [x + 6, y - 60, x + 6, y - 50, x + 35, y - 50, x + 28, y - 60], k); apPoly(g, [x - 8, y - 92, x - 8, y - 32, x - 40, y - 32], '#1c2c4c'); apPoly(g, [x - 10, y - 84, x - 10, y - 34, x - 36, y - 34], '#e6ecf6'); g.fillStyle = 'rgba(240,250,255,.8)'; g.fillRect(x - 60, y, 24, 2); g.fillRect(x + 34, y + 2, 26, 2); };
    boat(880, -36, '#3f78e0'); boat(1130, -30, '#2f9a8c');
  });
  const st = [60, -52, 330, 150, 258, 660, 400]; apSeats(F, 0, apCrowd(24, 41, function (a, b) { const x = -80 + a * 780, y = shore(x) + 38 - b * 44; return st.some(function (q) { return Math.abs(q - x) < 13; }) ? null : [x, y]; }), '120,84,40', 0, 0.35); return F;
}
// The volcano: a causeway of basalt columns standing in a lake of lava, with taller ones rising behind it.
function bakeVolcano() {
  const BS = apPal('17100f 241a1a 332727 443635 564644 6a5753 80695f 9a8172'), at = apCells(50, 29, 15, 8), W = (AW + MG * 2) >> 1, ids = new Map();
  const N1 = apNs(80, 1.5), N2 = apNs(21, 1), N3 = apNs(9, 1.5), N4 = apNs(8, 1); let ka = NaN, kb = NaN, kz = 0;
  const kind = function (q) { // how high a column stands (world px); the lava's surface is at -54
    if (q.a === ka && q.b === kb) return kz; ka = q.a; kb = q.b; const k = ka * 512 + kb; let z = ids.get(k); if (z !== undefined) return kz = z; const r = apR(q.a + 7, q.b + 200), ox = Math.max(-q.cx, q.cx - AW), oy = Math.max(-q.cy, q.cy - AH);
    if (ox < 6 && oy < 6) z = q.cx > 30 && q.cx < AW - 30 && q.cy > 24 && q.cy < AH - 24 ? (r < 0.22 ? 2 : 0) : (r < 0.5 ? 2 : 0); else if (ox < 26 && oy < 20) z = r < 0.62 ? -8 - Math.floor(r * 8) * 4 : -54;
    else if (q.cy < -92) z = q.cy > -116 ? -36 + Math.floor(r * 4) * 3 : -4 + r * 20 + Math.floor((-92 - q.cy) / 29) * 15 + 10 * Math.sin(q.cx / 90); else if ((q.b & 3) === 1 && ox > 36 && ox < 70 && oy < 16) z = -14; else if (ox > 74 + 22 * apR(q.b, 4)) z = -16 + r * 22 + (ox - 74) * 0.5; else z = r > 0.955 && q.cy < AH + 90 ? -40 + r * 14 : -54; ids.set(k, z = Math.round(z / 2) * 2); return kz = z; };
  const hot = function (x, y) { const o = Math.max(0, 1 - Math.min(x, AW - x, y * 1.3, (AH - y) * 1.3) / 130); return N1(x, y) * 0.8 + o * 0.42 + (N2(x, y) - 0.5) * 0.3; };
  const F = apScene(function (x, y) { return kind(at(x, y)); }, function (x, y, z, bd, i, j) {
    if (z === -54) { const s = y - AH; return s > -20 && s < 34 && x > -20 && x < AW + 20 ? [60, 14, 8, 120 - s * 3] : null; } // lava, dark under the causeway's edge
    const q = at(x, y), n = apR(i + (j >> 8) * 57, j), e = q.e; let L = 3.6 + (apR(q.a, q.b) - 0.5) * 1.5 - (q.nx * 0.3 + q.ny * 0.45) * (e < 9 ? 1 : 0.25) + (N3(x, y) - 0.5) * 1.1; const far = y < 0 || x < 0 || x > AW || y > AH;
    if (e < 2.1) { const h = far ? 0.4 : hot(x, y); if (h > 0.69 && !far) return h > 0.95 ? [250, 150, 56] : h > 0.82 ? [206, 84, 28] : [126, 44, 24]; return apRamp(BS, 0.4 + bd * 0.6); }
    if (e < 4.4) L += q.nx + q.ny < -0.2 ? 1.5 : q.nx + q.ny > 0.5 ? -0.7 : 0.2; if (n > 0.965) L += 1.2; else if (n < 0.05) L -= 1; if (z > 0 && !far) L += 0.35;
    if (!far) { const f = apField(x, y, 5); if (f === 1 && N4(x, y) > 0.2) return apMix(apRamp(BS, L + bd * 0.8), [214, 200, 190], 0.5); if (f === 2) L -= 0.75; else if (f === 3) L += 0.5; else if (f === 4) L += 1.3; }
    let c = apRamp(BS, L + (far ? -0.7 - Math.min(1, Math.max(-60 - y, -60 - x, x - AW - 60, 0) / 70) : 0) + bd * 0.85); if (e < 9 && !far) { const h = hot(x, y); if (h > 0.69) c = apMix(c, [206, 80, 30], Math.min(0.42, (h - 0.69) * 1.8) * (1 - e / 9)); } return c;
  }, function (x, y, z, zt, bd, i, j) { // a column's side: lit from the left, and from below by the lava
    const q = at(x, y), u = (x - q.cx) / 25, n = apR(i, 77 + q.b); let L = (u < -0.36 ? 3.9 : u < 0.34 ? 2.9 : 1.9) + (apR(q.a, q.b) - 0.5) * 0.9 + (n - 0.5) * 0.7; if (Math.abs(u + 0.36) < 0.05 || Math.abs(u - 0.34) < 0.05) L -= 1.1; if (q.e < 1.6) L -= 1.7; if (zt - z < 3) L += 1.6; const jt = (z + q.a * 13 + 400) % 26; if (jt < 2) L -= 0.9; L -= (zt - z) / 60;
    let c = apRamp(BS, L + bd * 0.8); const lo = y > AH - 40 || y < 0 ? z + 54 : 60; if (lo < 44) c = apMix(c, lo < 8 ? [255, 150, 50] : [220, 78, 24], (1 - lo / 44) * (1 - lo / 44) * (0.8 + bd * 0.12)); return c;
  }, null, ['23,16,15', 3]);
  const T = [], O = {}, put = function (x, y, L, p) { const q = at(x, y), k = q.a + '|' + q.b, z = kind(q); if (O[k] || z < -40) return; O[k] = 1; if (apR(q.a + 9, q.b + 61) < p) L.push([q.cx, q.cy - z + 4]); }; for (let x = -130; x < AW + 130; x += 25) put(x, -101, T, 0.8); apSeats(F, 0, T, '40,10,6', 0.04, 0.34);
  for (const e of [0, 1]) { const L = []; for (let b = 1; b < 24; b += 4) put(e ? AW + 54 : -50, b * 29 + 14, L, 1); apSeats(F, e ? 3 : 1, L, '40,10,6', 0.1, 0.5); } return F;
}
// The frozen sea: a thick sheet of ice with a rink's lines frozen into it, floes drifting round it, snow piled up behind.
const ICE_IN = [['....wwwww....', '..wwbbbbbww..', '.wbbwwwwwbbw.', 'wbbwbbbbbwbw.', 'wbwbbwwwbbwbw', 'wbwbwbbwbbwbw', 'wbwbbwbwbwbbw', 'wbbwbbbbwbbw.', '.wbbwwwwbbw..', '..wwbbbbww...', '....wwww.....'], ['......www......', '...wwwbbbww...w', '.wwbbbbbbbbww.w', 'wbkbbwbbwbbbbww', 'wbbbbbwbbwbbwww', '.wwbbbbbbbbww.w', '...wwwbbbww...w', '......www......'], ['...w.....w...', '....w...w....', '.w...w.w...w.', '..ww..w..ww..', '....wwwww....', 'wwwwwwbwwwwww', '....wwwww....', '..ww..w..ww..', '.w...w.w...w.', '....w...w....', '...w.....w...']]; // frozen in long ago: a shell, a fish, a star of frost
function iceIn(g, deep, r) { // bubbles that froze on their way up, and what else lies in the clear ice
  const at = function () { for (let k = 0; k < 60; k++) { const x = 60 + r() * (AW - 120), y = 60 + r() * (AH - 120); if (deep(x, y) > 0.6 && deep(x + 24, y) > 0.3 && deep(x - 24, y) > 0.3) return [Math.round(x / 2) * 2, Math.round(y / 2) * 2]; } return null; };
  for (let k = 0; k < 26; k++) { const p = at(); if (!p) break; const n = 2 + Math.floor(r() * 4); for (let i = 0; i < n; i++) { const w = 6 - i, x = p[0] + (i & 1 ? 2 : 0) + Math.round((r() - 0.5) * 2) * 2, y = p[1] - i * 8; g.globalAlpha = 0.75 - i * 0.12; g.fillStyle = '#e8f8ff'; bxOval(g, x, y, w + 2, (w + 2) * 0.55); g.fillStyle = '#7fb4dc'; if (w > 2) bxOval(g, x + 1, y + 1, w, w * 0.5); } }
  for (let k = 0; k < 7; k++) { const p = at(), P = ICE_IN[k % 3]; if (!p) break; const f = r() < 0.5; g.globalAlpha = 0.62; P.forEach(function (s, j) { for (let i = 0; i < s.length; i++) if (s[i] !== '.') { g.fillStyle = s[i] === 'w' ? '#dff3ff' : s[i] === 'k' ? '#1c4a78' : '#5c96c8'; g.fillRect(p[0] + (f ? s.length - 1 - i : i) * 2 - s.length, p[1] + j * 2 - P.length, 2, 2); } }); } g.globalAlpha = 1; }
function bakeIce() {
  const IC = apPal('4f86b8 6d9fca 8cb8dc a9cfea c2e0f3 d7edf9 e9f6fd f8fdff'), SN = apPal('7d9cc2 9db8d6 bdd2e6 d8e6f2 edf4fa fcfeff'), DP = apPal('123a66 1d5288 2f6fa8 4b90c4 73b2dc a0d2ee cfeefa'), at = apCells(150, 100, 90, 60), fl = apCells(74, 40, 46, 24);
  const E1 = apNs(26, 1), E2 = apNs(9, 1), N1 = apNs(74, 1.4), N2 = apNs(27, 1.5), N3 = apNs(19, 1.4), N4 = apNs(8, 1), C1 = apNs(22, 1), C2 = apNs(20, 1), B1 = apNs(46, 1.5), B2 = apNs(30, 1.4);
  const edge = function (x, y) { const m = Math.min(x + 20, AW + 20 - x, y + 18, AH + 16 - y); return m > 40 || m < -12 ? m : m + (E1(x, y) - 0.5) * 16 + (E2(x, y) - 0.5) * 6; }; // how far inside the sheet this is
  const bk = function (x, y, a, b) { let o = Math.max((-58 - y) * 0.9, -66 - x, x - AW - 66); if (o < -17) return -1; o += (a(x, y) - 0.5) * 34; return o < 0 ? -1 : Math.min(66, 6 + o * 0.75 + (b(x, y) - 0.5) * 22 * Math.min(1, o / 20)); }, G = [0, 1, 2, 3].map(function (k) { return apNs(k & 1 ? 30 : 46, k & 1 ? 1.4 : 1.5); }), bank = function (x, y) { return bk(x, y, B1, B2); }; // how deep the snow is there (below 0: none)
  const crack = function (x, y) { return at(x + (C1(x, y) - 0.5) * 30, y + (C2(x, y) - 0.5) * 22).e; };
  const F = apScene(function (x, y) { if (edge(x, y) > 0) return 0; const b = bank(x, y); if (b >= 0) return b - 10; const q = fl(x, y), r = apR(q.a + 3, q.b + 50); return r > 0.5 && q.cy < AH + 92 && q.e > 5 + r * 5 ? -36 : -44; }, function (x, y, z, bd, i, j) {
    if (z === -44) { const s = y - AH; return s > -30 && s < 22 && x > -20 && x < AW + 20 ? [6, 24, 48, 150 - s * 4] : null; } const n = apR(i + (j >> 8) * 57, j);
    if (z === -36) { const q = fl(x, y); return apRamp(SN, 4 + (q.e < 8 ? 0.8 : 0) - (q.nx + q.ny > 0.4 && q.e < 11 ? 1.4 : 0) + (apN(x, y, 10) - 0.5) * 1.4 + bd * 0.7); }
    const o = edge(x, y); if (o <= 0) { const sl = bk(x + 10, y + 7, G[0], G[1]) - bk(x - 10, y - 7, G[2], G[3]); return apRamp(SN, 3.7 - sl * 0.08 + (apN(x, y, 12) - 0.5) * 0.9 + (n > 0.975 ? 1.4 : 0) + bd * 0.7); } // snow, lit from the top left
    const n1 = N1(x, y), n2 = N2(x, y); let L = 4.4 + (n1 - 0.5) * 2.6 + (n2 - 0.5) * 1.1; const dw = clamp((0.4 - n1) * 7 + (n2 - 0.5) * 1.4, 0, 1); if (dw > 0) L -= dw * 2.1 - (dw > 0.5 && dw < 0.66 ? 1 : 0); /* windows of clear ice, and the dark water under them (since 1.134.0) */ const pt = apN(x * 0.8 + y * 0.6, y * 1.1 - x * 0.5, 60), sn = o < 26 || pt > 0.54 ? Math.max(0, 1 - o / 26) * 1.6 + Math.max(0, pt + (N3(x, y) - 0.5) * 0.5 - 0.72) * 6 + (N4(x, y) - 0.5) * 0.6 : 0; // deep and shallow ice, and where the snow lies
    const e = n2 > 0.3 ? crack(x, y) : 9; if (e < 1.3) L += 2; else if (e < 3.4) L -= 1.3; const g = apN(x - y * 0.9, (x + y * 0.9) / 7, 15); if (g > 0.8) L += 0.9; /* glints */ if (n > 0.985) L += 1.4;
    const f = apField(x, y, 5); let c = apRamp(IC, L + bd * 0.9); if (sn > 0.75) c = apRamp(SN, 3.6 + Math.min(1, sn - 0.75) * 1.8 + bd * 0.6); else if (f === 1) c = apMix(c, [44, 104, 190], 0.62); else if (f === 2) c = apMix(c, [70, 140, 214], 0.26); else if (f === 3) c = apMix(c, [255, 255, 255], 0.34); else if (f === 4) c = apMix(c, [255, 255, 255], 0.6); return c;
  }, function (x, y, z, zt, bd, i, j) {
    if (zt === -36) return apRamp(DP, 4.4 + bd * 0.6); const d = zt - z, b = edge(x, y) <= 0 ? bank(x, y) : -1; if (b >= 0) return apRamp(SN, (d < 5 ? 3.5 : 2.2) - d / 26 + (apN(x, z * 2, 12) - 0.5) * 1.2 + bd * 0.7); // a snowbank's side
    const fc = apN(x, 3, 17), ic = 4 + apR(i, 11) * apR(i >> 1, 5) * 26; let L = 4.7 - d / 44 * 3.4 + (fc - 0.5) * 2.6 + (apN(x * 1.6, z, 9) - 0.5) * 0.9; if (d < 4 || d < ic * 0.6) return apRamp(SN, 4.6 - d * 0.14 + bd * 0.6); if (Math.abs(fc - 0.5) < 0.03) L += 1.7; if (d > 14 && d < 17) L += 0.8; return apRamp(DP, L + bd * 0.8); // the sheet's cut edge: blue ice under a lip of snow
  }, function (g) {
    const L = []; let s = 41; const r = function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    for (const q of [[-112, 66, 30], [-78, 74, 0]]) for (let x = -MG + q[2]; x < AW + MG + 30; x += q[1]) { const X = x + r() * 20, Y = q[0] + r() * 10; if (Math.abs(X - AW / 2) > 60 || q[0] < -90) L.push(['hg_tree', X, Y - Math.max(0, bank(X, Y + 30)) * 0.6, 2, 'frost']); }
    for (let y = 40; y < AH + 60; y += 74) for (const q of [-1, 1]) L.push(['hg_tree', q < 0 ? -122 - r() * 14 : AW + 122 + r() * 14, y + r() * 20, 2, 'frost']);
    F.deep = function (x, y) { return edge(x, y) > 26 ? clamp((0.4 - N1(x, y)) * 7 + (N2(x, y) - 0.5) * 1.4, 0, 1) : 0; }; iceIn(g, F.deep, r);
    L.forEach(function (q) { apOval(g, q[1] + 8, q[2] - 3, 40, 10, 'rgba(70,110,160,.35)'); }); for (let k = 0; k < 5; k++) L.push(['#', 'rgba(110,150,200,.09)', -96, -MG, -MG, AW + MG * 2, 34 + k * 10]); apPut(L, g);
  }, ['228,240,246', 3]);
  apSeats(F, 0, apCrowd(20, 51, function (a, b) { const x = -40 + a * (AW + 80); let y = -40; while (y > -90 && bank(x, y) < 0) y -= 2; y -= 1 + b * 7; return [x, y - bank(x, y) + 10]; }), '110,150,205', 0, 0.45);
  for (const q of [0, 1]) apSeats(F, q ? 3 : 1, apCrowd(4, 55 + q * 2, function (a, b) { const y = 40 + a * (AH - 80); return Math.abs(y - AH * 0.33) < 46 || Math.abs(y - AH * 0.67) < 46 ? null : [q ? AW + 11 + b * 4 : -11 - b * 4, y]; }), '110,150,205', 0, 0.3); return F;
}
// The ruins: a temple's stone platform with a mosaic in its middle, steps down to the grass, and a wall of carved letters behind.
function bakeRuins() {
  const RU = apPal('352f25 51493a 6f6550 8d8169 a89b7f c0b496 d5caac e8dfc6'), GR = apPal('26371f 344a27 456031 5a783c 74934c 93ae61'), GD = [apPal('8a6420 b0842e d2a544 ecc868'), apPal('1f5f6e 2f7f8c 46a0a6 72c2bc'), apPal('a99c80 cfc4a6 e8dfc6 f8f2e0')], TX = 'LIGHTWATER', gl = {};
  for (let k = 0; k < TX.length; k++) dotText(TX[k], function (x, y) { gl[k * 400 + y * 20 + x] = 1; });
  const N1 = apNs(56, 1.5), N2 = apNs(11, 1.5), N3 = apNs(13, 1), N4 = apNs(44, 1.4), N5 = apNs(19, 1.4);
  const col = function (x, y) { const k = Math.round((x - AW / 2 - 52) / 104), dx = x - AW / 2 - 52 - k * 104, dy = (y + 36) / 0.66, r = Math.sqrt(dx * dx + dy * dy); return r < 18 ? [r, dx, k, apR(k + 30, 12) < 0.3 ? 16 + apR(k + 30, 13) * 34 : 84] : null; }, stair = function (x) { return Math.abs(x - AW / 2) < 190; };
  const F = apScene(function (x, y) {
    if (y < -58) return Math.abs(x - AW / 2) < 40 ? 100 : apR(Math.floor(x / 26) + 9, 31) < 0.12 ? 74 : 86; if (y < -14 && y > -58) { const c = col(x, y); if (c) return c[0] < 13 ? c[3] : 8; }
    if (x > -16 && x < AW + 16 && y > -58 && y < AH + 14) return 0; if (x <= -16 || x >= AW + 16) return y < AH + 14 ? -14 : -36; if (stair(x)) return y < AH + 26 ? -12 : y < AH + 38 ? -24 : -36; const bx = Math.abs(Math.abs(x - AW / 2) - 206); return bx < 16 && y < AH + 40 ? 4 : -36;
  }, function (x, y, z, bd, i, j) {
    const n = apR(i + (j >> 8) * 57, j), n1 = N1(x, y), n2 = N2(x, y);
    if (z < -30 || z === -14) { // the grass round it, with a paved way to the steps
      const px = Math.abs(x - AW / 2) / 100, sl = z === -36 && px < 1 ? Math.min(((x + (Math.floor(y / 22) & 1) * 24) % 48 + 48) % 48, ((y % 22) + 22) % 22 * 1.4) : 0; if (sl > 2.5 && apN(x, y, 24) > 0.3) return apRamp(RU, 2.9 + (n2 - 0.5) * 1.6 + (sl < 5 ? 0.9 : 0) + bd * 0.7);
      let L = 2.3 + (n1 - 0.5) * 2 + (n2 - 0.5) * 1.3 + (n > 0.93 ? 1.2 : n < 0.07 ? -1 : 0); const s = y - AH - 14; if (z === -36 && s < 44) L -= (1 - Math.max(0, s) / 44) * 1.6; return apRamp(GR, L + bd * 0.8); }
    if (z > 60) return apRamp(z > 90 ? RU : GR, (z > 90 ? 4.6 : 1.6) + (n2 - 0.5) * 2 + bd * 0.8);
    if (z > 0) { const c = y < 0 ? col(x, y) : null; return apRamp(RU, (c && c[0] < 13 ? 5.2 - c[0] * 0.07 : 4.6) + (n2 - 0.5) + bd * 0.6); }
    if (z < 0) return apRamp(RU, 4.7 + (n2 - 0.5) * 1.4 - (z + 36) * 0.012 + (n > 0.96 ? 1 : n < 0.05 ? -1.2 : 0) + bd * 0.7); // the steps
    const rw = Math.floor(y / 44), ox = (rw & 1) * 42, cw = Math.floor((x + ox) / 84), dx = ((x + ox) % 84 + 84) % 84, dy = ((y % 44) + 44) % 44, h = apR(cw + 20, rw + 60), wb = (N3(x, y) - 0.5) * 3, eg = Math.min(dx, 84 - dx, dy * 1.3, (44 - dy) * 1.3) + wb; let L = 4.1 + (h - 0.5) * 1.3 + (n1 - 0.5) * 1.2 + (n2 - 0.5) * 0.9 + (n > 0.97 ? 1 : n < 0.035 ? -1.1 : 0);
    const o = Math.min(x + 16, AW + 16 - x, y + 58, AH + 14 - y), ms = N4(x + 90, y) * 0.75 + (N5(x, y) - 0.5) * 0.3 + Math.max(0, 1 - o / 110) * 0.3, r = apEll(x, y), f = apField(x, y, 7);
    if (y < 0) L -= 0.5 + Math.max(0, (-20 - y) / 40); // the wall's shade
    if (r < 128) { // the mosaic
      const tw = Math.floor(x / 8), th = Math.floor(y / 6), t = apR(tw + 77, th + 33), jt = ((x % 8) + 8) % 8 < 2 || ((y % 6) + 6) % 6 < 2, a = (Math.atan2((y - AH / 2) / 0.66, x - AW / 2) / 6.2832 + 1) % 1 * 32; let q; if (apN(x, y, 15) + (n - 0.5) * 0.1 < 0.2) return apRamp(RU, 2.6 + n2 + bd * 0.6);
      if (r > 122 || r > 100 && r < 104) q = apRamp(RU, 1.4 + bd * 0.6); else if (r > 104) { const k = a % 1; q = k < 0.09 ? apRamp(RU, 1.6) : apRamp(GD[Math.floor(a) & 1], 1.6 + (t - 0.5) * 1.6 + bd * 0.5); } else if (f === 1) q = apRamp(RU, 1 + t * 0.8 + bd * 0.5); else q = apRamp(f === 4 ? GD[0] : r < 30 || y > AH / 2 ? GD[2] : GD[1], (jt ? 0.3 : 1.5) + (t - 0.5) * 1.8 + bd * 0.5); return apMix(q, [150, 138, 112], 0.2); }
    if (f === 1 && apN(x, y, 12) > 0.24) return apRamp(GD[0], ((Math.floor(x / 6) + Math.floor(y / 6)) & 1 ? 0.7 : 1.5) + (n1 - 0.5) + bd * 0.6);
    if (eg < 1.8) return ms > 0.5 || n2 > 0.66 ? apRamp(GR, 1.2 + n * 2) : apRamp(RU, 1.5 + bd * 0.7); if (eg < 4) L += dx < 6 || dy < 5 ? 0.9 : -0.5; if (h > 0.62 && Math.abs(apN(x, y, 34) - 0.5) < 0.012) L -= 2;
    if (ms > 0.66) { const m = Math.min(1, (ms - 0.66) * 7); if (m + bd * 0.4 > 0.45) return apRamp(GR, 2 + (n2 - 0.5) * 2 + (L - 4) * 0.5 + bd * 0.8); } return apRamp(RU, L + bd * 0.85);
  }, function (x, y, z, zt, bd, i, j) {
    const n = apR(i + 31, j), n2 = apN(x, z * 1.6, 11), d = zt - z;
    if (y < -50) { // the carved wall
      const dc = x - AW / 2; if (Math.abs(dc) < 40) { const w = Math.abs(dc); if (w < 26 && z < 62 - w * w / 60) return w > 23 || z > 59 - w * w / 60 ? apRamp(RU, 1.2) : apRamp(apPal('0c0d12 14161e 1e222c 2a3038'), 2.6 - z / 24 + bd * 0.8); return apRamp(RU, 4.4 - (w > 37 ? 1.6 : 0) + (d < 6 ? 1 : d < 9 ? -1.6 : 0) + (n2 - 0.5) * 1.2 + (dc < 0 ? 0.4 : -0.2) + bd * 0.7); }
      const rz = Math.floor(z / 14), bx = ((x + (rz & 1) * 17) % 34 + 34) % 34, bz = ((z % 14) + 14) % 14; let L = 3 + (apR(Math.floor((x + (rz & 1) * 17) / 34) + 50, rz + 90) - 0.5) * 1.1 + (n2 - 0.5) * 1.3 - z / 90; if (bx < 2 || bz < 2) L -= 1.5; else if (bz > 11.5) L += 0.7; if (d < 5) L += 1.6; else if (d < 8) L -= 1.4;
      const q = Math.round((x - AW / 2) / 104), mx = AW / 2 + q * 104, px = Math.abs(x - mx), u = Math.floor((x - mx + 10) / 4), v = Math.floor((70 - z) / 4), t = (q > 0 ? q - 1 : q + 10) * 400 + v * 20 + u; /* (a letter in each bay between the columns, as in the Ruins of Alph) */
      if (q && Math.abs(q) < 6 && px < 24 && z > 32 && z < 80) { L = 4.2 + (n2 - 0.5) * 1.1; if (px > 21 || z < 35 || z > 77) L -= 2; if (u >= 0 && u < 5 && v >= 0 && v < 7 && gl[t]) L -= 2.9; else if (u > 0 && u < 6 && v > 0 && v < 8 && gl[t - 21]) L += 1.2; }
      const vn = apN(x, 1, 15) * 1.5 - 0.62; if (vn > 0 && d < vn * (q && Math.abs(q) < 6 && px < 28 ? 14 : 90) + n * 8) return apRamp(GR, 2.4 - d / 60 + (apN(x * 1.7, z, 6) - 0.5) * 3 + bd * 0.8); if (z < 10 && apN(x, 9, 20) > 0.55 + z / 40) return apRamp(GR, 1.6 + n2 + bd); return apRamp(RU, L + bd * 0.8); }
    if (y < 0) { const c = col(x, y); if (c && zt > 10) { const u = c[1] / 13; let L = 4.9 - Math.pow(Math.abs(u + 0.35), 1.4) * 2.7 + (Math.abs(((c[1] + 40) % 5) - 2.5) < 0.9 ? -0.7 : 0.1) + (n2 - 0.5); const jz = z % 21; if (jz < 2) L -= 1.6; else if (jz < 4) L += 0.6; if (d < 8 && zt > 80) L += d < 2 ? 1 : d > 6 ? -1.6 : 0.5; return apRamp(RU, L + bd * 0.7); } return apRamp(RU, 3 - (c ? c[1] / 18 : 0) + bd * 0.6); }
    if (stair(x) && y > AH) return apRamp(RU, 2.3 - d * 0.05 + (n2 - 0.5) * 1.2 + (((x + z * 7) % 62 + 62) % 62 < 2 ? -1 : 0) + bd * 0.7);
    const bw = ((x + (z > -16 ? 24 : 0)) % 48 + 48) % 48; let L = 3.1 - d * 0.035 + (n2 - 0.5) * 1.5 + (apR(Math.floor((x + (z > -16 ? 24 : 0)) / 48) + 9, z > -16 ? 3 : 4) - 0.5); if (d < 4) L += 1.6; else if (d < 7) L -= 1.2; if (bw < 2 || Math.abs(z + 17) < 1.5) L -= 1.4; if (apN(x, z * 1.4, 22) > 0.63) return apRamp(GR, 1.7 + (n2 - 0.5) * 2 + bd * 0.8); return apRamp(RU, L + bd * 0.8);
  }, function (g) {
    const L = []; let s = 91; const r = function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }, pick = function (a) { return a[Math.floor(r() * a.length)]; };
    for (let k = 0; k < 40; k++) { const x = r() * AW, y = 14 + r() * (AH - 20); if (apEll(x, y) > 150) L.push([pick(['cp_g1', 'cp_g2', 'cp_g3', 'cp_g4', 'hg_tuft']), x, y, 2]); }
    F.live = L.slice(); L.length = 0;
    for (let y = -20; y < AH + 60; y += 54) for (const q of [-1, 1]) { L.push([pick(['cp_bush1', 'cp_bush2', 'cp_bush3']), q < 0 ? -84 - r() * 20 : AW + 84 + r() * 20, y + 20 + r() * 14, 2]); L.push(['hg_tree', q < 0 ? -128 - r() * 16 : AW + 128 + r() * 16, y + r() * 16, 2]); }
    for (let x = -MG; x < AW + MG; x += 66) if (Math.abs(x - AW / 2) > 210) L.push([pick(['cp_bush1', 'cp_bush2', 'cp_bush4', 'cp_bigrock']), x + r() * 26, AH + 104 + r() * 16, pick([1, 2])]);
    for (const q of [-124, 124]) { apOval(g, AW / 2 + q + 4, AH + 112, 22, 7, 'rgba(16,24,12,.4)'); L.push(['cp_statue', AW / 2 + q, AH + 114, 1]); } apPut(L, g);
  }, ['34,51,28']);
  F.grow = function (x, y) { if (apEll(x, y) < 150) return 0; const o = Math.min(x + 16, AW + 16 - x, y + 58, AH + 14 - y), ms = N4(x + 90, y) * 0.75 + (N5(x, y) - 0.5) * 0.3 + Math.max(0, 1 - o / 110) * 0.3; return ms > 0.64 ? 0.9 : ms > 0.55 && y % 44 < 5 ? 0.5 : 0; };
  apSeats(F, 0, apCrowd(24, 61, function (a, b) { const x = a * AW, d = Math.abs(x - AW / 2); return d < 44 || Math.abs((d + 104) % 104 - 52) < 24 ? null : [x, -26 - b * 22]; }), '40,44,28', 0.04, 0.5);
  for (const q of [0, 1]) apSeats(F, q ? 3 : 1, apCrowd(5, 65 + q * 2, function (a, b) { return [q ? AW + 32 + b * 14 : -32 - b * 14, 60 + a * (AH - 90)]; }), '30,44,24', 0.05, 0.5);
  apSeats(F, 2, apCrowd(12, 71, function (a, b) { const x = 20 + a * (AW - 40); return Math.abs(x - AW / 2) < 150 ? null : [x, AH + 74 + b * 18]; }), '24,36,20', 0.05, 0.5); return F;
}
// Each floor is painted once a visit: ahead of time while a menu is open, a few milliseconds at a time and the arena of the next
// match first, so the match does not wait for it; what is not done by then is finished as the match starts.
const ARF = [], AR_BAKE = [bakeStad, bakeForest, bakePier, bakeVolcano, bakeIce, bakeRuins];
let arNext = Math.floor(Math.random() * AR_BAKE.length); // the arena the next match gets when you ask for a random one
function arRandom() { const a = arNext; arNext = Math.floor(Math.random() * AR_BAKE.length); return a; }
function arDone(ai) { return !!ARF[ai] && ARF[ai].i > ARF[ai].n; }
function arPaint(ai, ms) { // paints for about ms milliseconds (0: to the end); true once it is done
  if (arDone(ai)) return true; const F = ARF[ai] || (ARF[ai] = AR_BAKE[ai]()), t = performance.now();
  while (F.i < F.n) { F.col(F.i++); if (ms && performance.now() - t > ms) return false; } F.end(); F.i++; F.col = null; if (FLU[ai]) F.fl = fluBuild(ai); return true; }
function arAhead() { // the next match's arena briskly, then the others at a gentler pace
  let w = 900; if (!game() && !document.hidden && artImg(ATL_URL)) { const n = st.arena < 0 ? arNext : st.arena, k = arDone(n) ? [0, 1, 2, 3, 4, 5].find(function (a) { return !arDone(a); }) : n; if (k === undefined) return; arPaint(k, k === n ? 8 : 6); w = k === n ? 16 : 26; }
  setTimeout(arAhead, w); }
setTimeout(arAhead, 1200);
function bake(ai) { // the arena's floor, and a clean sheet for the fight's marks
  arPaint(ai, 0); artWhen(CROWD_URL, crFill); bg = ARF[ai].c; scar = document.createElement('canvas'); scar.width = AW >> 1; scar.height = AH >> 1; scarG = scar.getContext('2d', { willReadFrequently: true }); scarN = 0; scarPts = []; mkStop(); alBuild(ai, S.ob); scBgD = null;
}
// The people round the arenas are the Royale's trainers and some small Pokémon, from one sheet (assets/crowd.png,
// tools/build_crowd.py). They are drawn from strips made once, standing, or with every other one up (three strips a group), so
// a cheering crowd costs no more than a quiet one.
const CROWD_URL = ART_BASE + 'crowd.png?v=1', CRW = 26, CRH = 28, CRN = 26; // a cell of the sheet, and how many characters a row of it has
let CR = null, crAi = -1, crT = 0; // crT: the scenery's own clock, in tenths of a second (it stops with the game); crAi: the arena CR is for; CR: the people, a block between two stairs at a time: { x, y, w, h, c: [standing, evens up, odds up], mx, my: its middle, an: how far round the stadium it is, i: its number, up: till when it cheers }
function crFill() { if (S) crBuild(S.arena); }
function crBuild(ai) { // the people round arena ai, once their sheet has arrived
  const im = artImg(CROWD_URL); if (!im || ai < 0 || crAi === ai) return; crAi = ai; CR = []; let s = 4711, last = -1, no = 0; const r = function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  const block = function (dir, seats, x0, y0, x1, y1, col, a0, a1) { // seats: [x, y] of each pair of feet; (x0, y0) to (x1, y1): from the lit end of the stand to its dark end, in the colour col
    if (!seats.length) return; let l = 1e9, t = 1e9, q = -1e9, b = -1e9; seats.sort(function (m, n) { return m[1] - n[1]; }); seats.forEach(function (p) { l = Math.min(l, p[0]); q = Math.max(q, p[0]); t = Math.min(t, p[1]); b = Math.max(b, p[1]); });
    const B = { x: Math.round(l) - 14, y: Math.round(t) - 34, w: Math.round(q - l) + 28, h: Math.round(b - t) + 36, c: [], mx: (l + q) / 2, my: (t + b) / 2, i: CR.length, up: 0, an: Math.atan2((t + b) / 2 - AH / 2, (l + q) / 2 - AW / 2) / 6.2832 }, G = []; for (let f = 0; f < 3; f++) { const c = document.createElement('canvas'); c.width = B.w; c.height = B.h; B.c.push(c); G.push(c.getContext('2d')); }
    seats.forEach(function (p) { let k = Math.floor(r() * 3), n; if (k === 2 && r() < 0.45) k = 0; do n = Math.floor(r() * CRN); while (n === last); last = n; const od = no++ & 1, up = 3 + Math.floor(r() * 3); /* (trainers, the same in other clothes, or a Pokémon) */
      for (let f = 0; f < 3; f++) G[f].drawImage(im, n * CRW, (k * 4 + dir) * CRH, CRW, CRH, Math.round(p[0]) - CRW / 2 - B.x, Math.round(p[1]) - CRH - B.y - (f && (f === 1) === !od ? up : 0), CRW, CRH); });
    G.forEach(function (g) { const w = g.createLinearGradient(x0 - B.x, y0 - B.y, x1 - B.x, y1 - B.y); w.addColorStop(0, 'rgba(' + col + ',' + a0 + ')'); w.addColorStop(1, 'rgba(' + col + ',' + a1 + ')'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = w; g.fillRect(0, 0, B.w, B.h); }); CR.push(B); };
  if (ai) { (ARF[ai].seats || []).forEach(function (q) { const e = q[0] & 1; block(q[0], q[1], e ? (q[0] === 1 ? 0 : AW) : 0, e ? 0 : q[0] ? AH : 0, e ? (q[0] === 1 ? -MG : AW + MG) : 0, e ? 0 : q[0] ? AH + MG : -MG, q[2], q[3], q[4]); }); return; }
  const hz0 = AW / 2 - 8 - Math.ceil((AW / 2 + MG) / STD.aisle) * STD.aisle, rows = function (x0, y, dy, n) { const L = []; for (let k = 0; k < n; k++) for (let x = x0 + 28 + (k & 1) * 8; x < x0 + STD.aisle - 6; x += 23) if (x > -MG + 4 && x < AW + MG - 4 && r() > 0.07) L.push([x + r() * 3 - 1, y + dy * k]); return L; };
  for (let x = hz0; x < AW + MG; x += STD.aisle) { block(0, rows(x, STD.top, -STD.row, 6), 0, STD.top, 0, -MG, '16,20,48', 0.1, 0.6); block(2, rows(x, AH + STD.bot + 26, STD.near, 7), 0, AH + STD.bot, 0, AH + MG, '6,8,20', 0.12, 0.72); }
  for (let y = STD.off - STD.aisle; y < AH + STD.bot; y += STD.aisle) for (let q = 0; q < 2; q++) { const L = []; for (let k = 0; k < 6; k++) { const d = 12 + k * STD.row; for (let v = y + 34 - d * STD.slant; v < y + STD.aisle + 4 - d * STD.slant; v += 21) if (v > STD.top + 4 - d * STD.slant && v < AH + STD.bot - 6 && r() > 0.07) L.push([q ? AW - STD.side + d : STD.side - d, v + r() * 3]); }
    block(q ? 3 : 1, L, q ? AW - STD.side : STD.side, 0, q ? AW + MG : -MG, 0, '14,18,42', 0.1, 0.6); }
}
function crDraw(v, g, ar) { // the people in view (v: the world box on screen; g, ar: where, if not in the match)
  if (!CR || crAi !== (g ? ar : S.arena)) return; const T = crT, still = RMQ.matches, ov = !g && S.over, wv = ov && !still; g = g || ctx; if (!still && !ov && Math.random() < 0.004 * dK) CR[Math.floor(Math.random() * CR.length)].up = T + 9; // (now and then a block stirs by itself)
  for (let i = 0; i < CR.length; i++) { const B = CR[i]; if (B.x > v[2] || B.x + B.w < v[0] || B.y > v[3] || B.y + B.h < v[1]) continue; g.drawImage(B.c[!still && T < B.up || wv && (T / 36 - B.an + 1) % 1 < 0.17 ? 1 + (Math.floor(T / 1.4) + B.i & 1) : 0], B.x, B.y); } // (behind the results a wave goes round)
}
function crCheer(x, y, R, n) { // the blocks within R of (x, y) (R 0: all of them) jump for about n tenths of a second
  if (!CR) return; for (let i = 0; i < CR.length; i++) { const B = CR[i]; if (!R || Math.hypot(B.mx - x, B.my - y) < R) B.up = Math.max(B.up, crT + n * (0.8 + Math.random() * 0.4)); }
}
// The far wall's lights: both fighters' names go round, then the winner's, and a knockout or an Ultimate is called out in the middle.
let LED = null, ledX = null; // LED: { k: what it says, c: the strip, w: its width in dots }; ledX: { s, c: colour, t0, t1 }
function ledStrip(parts) { let w = 0; const D = []; parts.forEach(function (p) { w = Math.max(w, 0) + dotText(p[0], function (x, y) { D.push([w + x, y + 2, p[1]]); }); }); const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = 9; const g = c.getContext('2d'); D.forEach(function (q) { g.fillStyle = q[2]; g.fillRect(q[0], q[1], 1, 1); }); return { c: c, w: w }; }
function stadLed(v, g, say) { // (g, say: where and what, if not in the match)
  const y = STD.top + 3, x0 = Math.max(-34, v[0] - 4), x1 = Math.min(AW + 34, v[2] + 4); if (v[1] > STD.top + STD.wall || x1 <= x0) return; const A = !say && act(S.pl[0]).m, B = !say && act(S.pl[1]).m, W = !say && S.over && act(S.pl[S.over.win]).m, k = say ? say[0][0] : W ? 'w' + W.dex : A.dex + '|' + B.dex, T = crT * 100; g = g || ctx;
  if (!LED || LED.k !== k) { LED = ledStrip(say || (W ? [[W.name + ' WINS!', '#ffd23f'], ['   ★   ', S.over.win ? '#ff8f7d' : '#7ad4ff']] : [[A.name, '#7ad4ff'], ['  VS  ', '#ffd23f'], [B.name, '#ff8f7d'], ['   ★   ', '#ffd23f'], ['POKÉMON STADIUM', '#ffe9a0'], ['   ★   ', '#ffd23f']])); LED.k = k; }
  g.save(); g.beginPath(); g.rect(x0, y, x1 - x0, 18); g.clip();
  if (ledX && T > ledX.t1) ledX = null;
  if (ledX) { const n = ((T - ledX.t0) / 90 | 0); if (RMQ.matches || n % 4 !== 3) { const w = ledX.w * 2, gap = 60, c = clamp((v[0] + v[2]) / 2, 140, AW - 140); for (let q = -4; q <= 4; q++) g.drawImage(ledX.c, 0, 0, ledX.w, 9, Math.round(c - w / 2 + q * (w + gap)), y, w, 18); } }
  else { const w = LED.w * 2, sh = RMQ.matches ? 0 : Math.floor(T / 34) * 2 % w; for (let x = Math.floor((x0 + sh) / w) * w - sh; x < x1; x += w) if (x + w > x0) g.drawImage(LED.c, 0, 0, LED.w, 9, x, y, w, 18); }
  g.restore();
}
function ledSay(s, col, ms) { if (S.arena !== 0) return; const q = ledStrip([[s, col]]), T = crT * 100; ledX = { c: q.c, w: q.w, t0: T, t1: T + ms }; }
const obCache = {};
function obPic(o) { // a rock's picture, and its dark shape (sil)
  const lvl = o.hp >= 3 ? 0 : o.hp > 1.4 ? 1 : 2, key = S.arena + '|' + o.r + '|' + lvl + '|' + Math.round(o.x) + '|' + Math.round(o.y); let c = obCache[key];
  if (!c) { const w = Math.ceil(o.r * 2.9 / PXS) + 2, h = Math.ceil(o.r * 5 / PXS) + 2, raw = document.createElement('canvas'); raw.width = w; raw.height = h; const g = raw.getContext('2d'); g.scale(1 / PXS, 1 / PXS); paintOb(g, o, w * PXS / 2, h * PXS * 0.8);
    const sil = document.createElement('canvas'); sil.width = w; sil.height = h; const sg = sil.getContext('2d'); sg.drawImage(raw, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#17121c'; sg.fillRect(0, 0, w, h);
    c = obCache[key] = document.createElement('canvas'); c.width = w; c.height = h; const cg = c.getContext('2d'); cg.drawImage(sil, 1, 0); cg.drawImage(sil, -1, 0); cg.drawImage(sil, 0, 1); cg.drawImage(sil, 0, -1); cg.drawImage(raw, 0, 0); const s2 = document.createElement('canvas'); s2.width = w; s2.height = h; const tg = s2.getContext('2d'); tg.drawImage(c, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = '#121a36'; tg.fillRect(0, 0, w, h); c.sil = s2; }
  return c; }
function obShade(o) { // a rock's shadow: its own shape, laid along the ground the way the light falls; the volcano's stand in their own glow, and the ice mirrors them
  const c = obPic(o), w = c.width * PXS, h = c.height * PXS, L = BX_SUN[S.arena];
  if (S.arena === 3 && artImg(ATL_URL)) { const gr = ctx.createRadialGradient(o.x, o.y + o.r * 0.4, 2, o.x, o.y + o.r * 0.4, o.r * 1.3); gr.addColorStop(0, 'rgba(255,110,30,.5)'); gr.addColorStop(1, 'rgba(255,110,30,0)'); ctx.fillStyle = gr; ctx.save(); ctx.translate(o.x, o.y + o.r * 0.4); ctx.scale(1, 0.55); ctx.translate(-o.x, -o.y - o.r * 0.4); ctx.fillRect(o.x - o.r * 1.3, o.y + o.r * 0.4 - o.r * 1.3, o.r * 2.6, o.r * 2.6); ctx.restore(); } // lava glows round the foot of volcano rocks
  for (let i = 0; i < L.length; i++) { const q = L[i]; ctx.save(); ctx.transform(1, 0, -q[0], q[1] * 1.5, o.x, o.y + o.r * 0.34); ctx.globalAlpha = q[2]; ctx.drawImage(c.sil, -w / 2, -h * 0.8 - o.r * 0.34, w, h); ctx.restore(); }
  if (S.arena === 4) { ctx.save(); ctx.translate(o.x, o.y + o.r * 0.42); ctx.scale(1, -0.7); ctx.globalAlpha = 0.2; ctx.drawImage(c, -w / 2, -h * 0.8 - o.r * 0.42, w, h); ctx.restore(); } ctx.globalAlpha = 1; }
function drawOb(o) {
  const c = obPic(o); let behind = false; for (let k = 0; k < 2; k++) { const P = S.pl[k]; if (alive(P) && P.y < o.y && P.y > o.y - o.r * (S.arena === 5 ? 3.4 : 2.3) && Math.abs(P.x - o.x) < o.r * 1.15) behind = true; }
  const hop = GS.length ? Math.round(gsLift(o.x, o.y)) : 0; // (a ground shock passing under it)
  ctx.globalAlpha = behind ? 0.5 : 1; ctx.drawImage(c, o.x - c.width * PXS / 2, o.y - c.height * PXS * 0.8 - hop, c.width * PXS, c.height * PXS); ctx.globalAlpha = 1;
}
// boulders from Serene Village on the open-air arenas, crates and barrels on the pier, Cainos pillars and statues in the ruins
function obSprite(g, o, x, y, v, th) {
  const r = o.r;
  if (th === 0 || th === 1) return atl(g, r >= 30 ? (v % 2 ? 'sv_rk4' : 'sv_rk3') : r >= 25 ? (v % 2 ? 'sv_rk2' : 'sv_rk3') : 'sv_rk1', x, y + r * 0.45);
  if (th === 2) return atl(g, v % 2 ? 'cp_barrel' : 'cp_crate', x, y + r * 0.5, 1.5);
  if (th === 5) return atl(g, o.hp <= 1.4 ? 'cp_pillar2' : v % 3 === 1 ? 'cp_statue' : 'cp_pillar', x, y + r * 0.5, r >= 26 ? 1.2 : 1);
  if (th === 3 || th === 4) { const n = r >= 30 ? (v % 2 ? 'sv_rk4' : 'cp_bigrock') : r >= 25 ? (v % 2 ? 'sv_rk4' : 'sv_rk3') : 'sv_rk3', s = n === 'cp_bigrock' ? r / 26 : 2 * r / 30;
    return atlR(g, n, th === 3 ? 'basalt' : 'snow', x, y + r * 0.45, s); }
  return false;
}
function paintOb(g, o, x, y) {
  const th = S.arena, C = OBC[th], r = o.r, v = (Math.round(o.x * 7 + o.y * 13) % 5 + 5) % 5;
  const poly = function (pts, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < pts.length; i += 2) { if (i) g.lineTo(x + pts[i] * r, y + pts[i + 1] * r); else g.moveTo(x + pts[i] * r, y + pts[i + 1] * r); } g.closePath(); g.fill(); };
  if (obSprite(g, o, x, y, v, th)) { }
  else if (th === 2 && v % 2 === 0) { poly([-0.82, -0.9, 0.82, -0.9, 0.82, 0.5, -0.82, 0.5], C[1]); poly([-0.82, -1.2, 0.82, -1.2, 0.82, -0.3, -0.82, -0.3], C[0]); g.strokeStyle = C[1]; g.lineWidth = 3; g.strokeRect(x - r * 0.82, y - r * 1.2, r * 1.64, r * 0.9); g.beginPath(); g.moveTo(x - r * 0.82, y - r * 1.2); g.lineTo(x + r * 0.82, y - r * 0.3); g.moveTo(x + r * 0.82, y - r * 1.2); g.lineTo(x - r * 0.82, y - r * 0.3); g.stroke(); g.fillStyle = C[2]; g.fillRect(x - r * 0.78, y - r * 1.17, r * 1.56, 3); }
  else if (th === 2) { g.fillStyle = C[1]; g.beginPath(); g.ellipse(x, y + r * 0.1, r * 0.82, r * 0.5, 0, 0, 6.2832); g.fill(); g.fillRect(x - r * 0.82, y - r * 0.9, r * 1.64, r); g.fillStyle = C[0]; g.beginPath(); g.ellipse(x, y - r * 0.9, r * 0.82, r * 0.46, 0, 0, 6.2832); g.fill(); g.strokeStyle = '#5a5a60'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y - r * 0.5, r * 0.84, r * 0.48, 0, 0, 3.1416); g.stroke(); g.beginPath(); g.ellipse(x, y - r * 0.1, r * 0.84, r * 0.48, 0, 0, 3.1416); g.stroke(); g.fillStyle = C[2]; g.beginPath(); g.ellipse(x - r * 0.2, y - r * 0.96, r * 0.4, r * 0.18, 0, 0, 6.2832); g.fill(); }
  else if (th === 1 && v % 2 === 0) { g.fillStyle = C[1]; g.fillRect(x - r * 0.8, y - r * 0.7, r * 1.6, r * 0.9); g.beginPath(); g.ellipse(x, y + r * 0.2, r * 0.8, r * 0.42, 0, 0, 6.2832); g.fill(); g.fillStyle = C[2]; g.beginPath(); g.ellipse(x, y - r * 0.7, r * 0.8, r * 0.42, 0, 0, 6.2832); g.fill(); g.strokeStyle = C[0]; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.ellipse(x, y - r * 0.7, r * 0.2 * k, r * 0.105 * k, 0, 0, 6.2832); g.stroke(); } g.fillStyle = '#3f8a45'; g.beginPath(); g.ellipse(x - r * 0.5, y + r * 0.2, r * 0.3, r * 0.16, 0, 0, 6.2832); g.fill(); }
  else if (th === 3) { poly([-0.9, 0.4, -0.5, -0.9, -0.1, 0.4], C[1]); poly([-0.3, 0.45, 0.15, -1.5, 0.7, 0.45], C[0]); poly([0.15, -1.5, 0.7, 0.45, 0.3, 0.45], C[1]); poly([0.3, 0.45, 0.72, -0.6, 1, 0.45], C[0]); g.strokeStyle = C[2]; g.globalAlpha = 0.7; g.lineWidth = 2; g.beginPath(); g.moveTo(x - r * 0.3, y + r * 0.45); g.lineTo(x + r * 0.15, y - r * 1.5); g.stroke(); g.globalAlpha = 0.35; g.fillStyle = C[2]; g.beginPath(); g.ellipse(x, y + r * 0.42, r, r * 0.3, 0, 0, 6.2832); g.fill(); g.globalAlpha = 1; }
  else if (th === 4) { g.globalAlpha = 0.9; poly([-0.95, 0.4, -0.6, -0.8, -0.2, 0.4], C[1]); poly([-0.35, 0.45, 0.05, -1.55, 0.5, 0.45], C[0]); poly([0.05, -1.55, 0.5, 0.45, 0.2, 0.45], C[1]); poly([0.3, 0.45, 0.66, -0.9, 0.98, 0.45], C[0]); g.globalAlpha = 0.8; poly([-0.2, 0.2, 0.02, -1.3, 0.1, 0.2], C[2]); g.globalAlpha = 1; }
  else if (th === 5) { g.fillStyle = C[1]; g.fillRect(x - r * 0.72, y - r * 1.25, r * 1.44, r * 1.5); g.beginPath(); g.ellipse(x, y + r * 0.25, r * 0.86, r * 0.44, 0, 0, 6.2832); g.fill(); g.fillStyle = C[0]; g.fillRect(x - r * 0.72, y - r * 1.25, r * 0.5, r * 1.5); g.strokeStyle = 'rgba(60,50,36,.5)'; g.lineWidth = 2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * r * 0.26, y - r * 1.2); g.lineTo(x + k * r * 0.26, y + r * 0.3); g.stroke(); } g.fillStyle = C[2]; g.beginPath(); g.ellipse(x, y - r * 1.25, r * 0.88, r * 0.46, 0, 0, 6.2832); g.fill(); g.fillStyle = C[0]; g.beginPath(); g.ellipse(x, y - r * 1.25, r * 0.6, r * 0.3, 0, 0, 6.2832); g.fill(); }
  else { const mossy = th === 1; poly([-1, 0.3, -0.8, -0.5, -0.25, -1, 0.5, -0.85, 1, -0.2, 0.9, 0.4, 0.2, 0.62, -0.6, 0.58], C[1]); poly([-0.8, -0.5, -0.25, -1, 0.5, -0.85, 0.3, -0.25, -0.4, -0.1], mossy ? '#5a9a50' : C[0]); poly([0.5, -0.85, 1, -0.2, 0.9, 0.4, 0.3, -0.25], mossy ? '#7a7468' : mix('#888c96', th === 0 ? 0 : -0.1)); poly([-0.6, -0.55, -0.25, -0.9, 0.2, -0.8, -0.1, -0.5], mossy ? '#7fc46a' : C[2]); }
  if (o.hp < 3) { const n = o.hp <= 1.4 ? 7 : 3; g.strokeStyle = th === 3 ? 'rgba(255,150,60,.95)' : th === 4 ? 'rgba(40,90,150,.9)' : 'rgba(16,10,8,.9)'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < n; i++) { const a = i * 2.4 + o.x * 0.01, x0 = x + Math.cos(a) * r * 0.1, y0 = y - r * 0.4 + Math.sin(a) * r * 0.1; g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a + 0.4) * r * 0.4, y0 + Math.sin(a + 0.4) * r * 0.4); g.lineTo(x0 + Math.cos(a) * r * 0.78, y0 + Math.sin(a) * r * 0.7); } g.stroke(); }
}
