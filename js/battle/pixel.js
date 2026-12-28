'use strict';
// Battle: whole pixels: a camera that stands on them, sprites that keep to them, ellipses, rings and marks cut from them, and the game's own letters.
// ===== WHOLE PIXELS (since 1.131.0; looks only) =====
// The floors are painted in texels of 2 world px. The camera now stands so close that a texel is a whole number of the screen's pixels (bxZoom), and
// everything on the floor keeps to the same rule: a sprite's pixels are all one size, and no shadow, ring, mark or letter has a soft edge. In a camera's
// lean (zk) the picture grows and shrinks as a whole. Nothing here changes a match.
function bxZoom(z) { return Math.max(1, Math.round(z * 2 * dpr)) / (2 * dpr); } // the zoom nearest z that makes a floor texel a whole number of screen pixels
const BXV = { z: 1, still: true }; // the view of what is being drawn: its zoom at rest, and whether it is at rest
function bxView(z, still) { BXV.z = z; BXV.still = still; }
function bxDot() { const s = BXV.z * dpr; return Math.max(1, Math.round(s)) / s; } // how many world px a dot of a small mark is: a whole number of screen pixels, as near one world px as that goes
function bxOn(v) { if (!BXV.still) return v; const s = BXV.z * dpr; return Math.round(v * s) / s; } // v on a whole screen pixel
function bxSc(sc) { const s = BXV.z * dpr, n = Math.round(sc * s); return n < 1 || Math.abs(n / s - sc) > sc * 0.24 ? sc : n / s; } // a sprite's scale, so that one of its pixels is a whole number of the screen's (where that would change its size a lot, as it was)
function bxHex(c) { if (c[0] !== '#') { const m = c.match(/\d+/g) || [255, 255, 255]; return m[0] << 16 | m[1] << 8 | m[2]; } return parseInt(c.length === 4 ? c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(1), 16); } // '#rgb', '#rrggbb' or 'rgb(r,g,b)' as a number
function bxMix(hex, k) { const n = bxHex(hex), m = function (v) { return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); }; return '#' + ((1 << 24) | (m(n >> 16) << 16) | (m((n >> 8) & 255) << 8) | m(n & 255)).toString(16).slice(1); } // lighter (k above 0) or darker
function bxWord(c, a) { const n = bxHex(c); return ((Math.round((a === undefined ? 1 : clamp(a, 0, 1)) * 255) << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; } // '#rrggbb' as a word of ImageData
// ----- pictures cut once and kept (until 400 others have been used since) -----
const BXC = new Map();
function bxMake(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h); paint(new Uint32Array(im.data.buffer), w, h); g.putImageData(im, 0, 0); return c; }
function bxKeep(key, w, h, paint) { let c = BXC.get(key); if (c) { if (BXC.size > 300) { BXC.delete(key); BXC.set(key, c); } return c; } c = bxMake(w, h, paint); if (BXC.size > 400) BXC.delete(BXC.keys().next().value); BXC.set(key, c); return c; }
function bxPut(g, c, x, y, d) { const w = c.width * d, h = c.height * d; g.drawImage(c, bxOn(x - w / 2), bxOn(y - h / 2), w, h); } // c, its middle at (x, y), d world px to its pixel
// ----- small marks, a dot at a time -----
function bxEll(g, x, y, rx, ry, col) { // a filled ellipse (g's own alpha tells how dark)
  const d = bxDot(), a = Math.max(1, Math.round(rx / d)), b = Math.max(1, Math.round(ry / d));
  bxPut(g, bxKeep('e' + a + ',' + b + col, a * 2, b * 2, function (o, w, h) { const q = bxWord(col); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = (i + 0.5 - a) / a, v = (j + 0.5 - b) / b; if (u * u + v * v <= 1) o[j * w + i] = q; } }), x, y, d); }
function bxRing(g, x, y, rx, ry, col, f, dash) { // a ring lying on the ground: a dark line under a bright one, with a glint that runs round it (f: how far, in sixteenths; undefined for none); dash: cut into that many pieces
  const d = bxDot(), a = Math.max(3, Math.round(rx / d)), b = Math.max(2, Math.round(ry / d)); f = f === undefined ? -1 : ((Math.floor(f) % 16) + 16) % 16;
  bxPut(g, bxKeep('r' + a + ',' + b + col + f + ',' + (dash || 0), a * 2 + 6, b * 2 + 6, function (o, w, h) {
    const hi = bxWord('#ffffff'), q = bxWord(col), lo = bxWord(bxMix(col, -0.35)), dk = bxWord('#101830', 0.6), on = new Uint8Array(w * h), cx = w / 2, cy = h / 2;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i + 0.5 - cx, v = j + 0.5 - cy, m = u * u / (a * a) + v * v / (b * b), n = u * u / ((a - 1.7) * (a - 1.7)) + v * v / Math.max(0.25, (b - 1.3) * (b - 1.3)); if (m > 1 || n <= 1) continue;
      let an = Math.atan2(v / b, u / a) / 6.2832 * 16; if (an < 0) an += 16; if (dash && Math.floor(an / 16 * dash * 2 + (f < 0 ? 0 : f / 4)) % 2) continue; const e = f < 0 || dash ? 9 : (an - f + 16) % 16; on[j * w + i] = 1; o[j * w + i] = e < 1 ? hi : v > 0 ? q : e < 2.2 ? q : lo; }
    for (let j = h - 1; j > 0; j--) for (let i = 0; i < w; i++) if (!on[j * w + i] && on[(j - 1) * w + i]) o[j * w + i] = dk; }), x, y, d); }
function bxArrow(g, x, y, a, col, s) { // an arrowhead pointing along a (one of 32 ways), dark-rimmed, s times as big
  const k = ((Math.round(a / 6.2832 * 32) % 32) + 32) % 32, N = 17, b = k / 32 * 6.2832, u = Math.cos(b), v = Math.sin(b);
  const c = bxKeep('a' + k + col, N, N, function (o) { const q = bxWord(col), hi = bxWord(bxMix(col, 0.5)), dk = bxWord('#101830'), at = function (i, j) { const p = i + 0.5 - N / 2, r = j + 0.5 - N / 2, f = p * u + r * v, n = Math.abs(r * u - p * v); return f > -4 && n < (6 - f) * 0.62; };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) o[j * N + i] = at(i, j) ? (at(i, j - 1) ? q : hi) : at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1) || at(i, j - 2) ? dk : 0; }); bxPut(g, c, x, y, bxDot() * (s || 1)); }
function bxLine(g, x0, y0, x1, y1, col, ph, gap) { // a line of dots walking out from (x0, y0), an arrowhead at its end
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l, uy = (y1 - y0) / l, d = bxDot(), st = gap || 9; if (l > 1500) return;
  for (let p = 0; p < 2; p++) { g.fillStyle = p ? col : 'rgba(16,24,48,.6)'; for (let k = ph % st; k < l - 6; k += st) { const x = bxOn(x0 + ux * k), y = bxOn(y0 + uy * k), e = p ? 0 : d; g.fillRect(x - d - e, y - d - (p ? 0 : 0) , d * 2 + e * 2, d * 2 + e * 2); } }
  bxArrow(g, x1, y1, Math.atan2(uy, ux), col); }
function bxBar(g, x, y, w, h, f, l, col) { // a health bar, its top left corner at (x, y): f is left, up to l (in white) is draining away
  const d = bxDot(), s = function (v) { return Math.max(1, Math.round(v / d)) * d; }; x = bxOn(x); y = bxOn(y); w = s(w); h = s(h); g.fillStyle = '#101830'; g.fillRect(x, y - d, w, h + d * 2); g.fillRect(x - d, y, w + d * 2, h);
  g.fillStyle = '#39415f'; g.fillRect(x, y, w, h); const a = f <= 0 ? 0 : s(w * clamp(f, 0, 1)), b = s(w * clamp(l, 0, 1)); if (l > f + 0.004) { g.fillStyle = '#fff6dc'; g.fillRect(x, y, b, h); }
  if (a) { g.fillStyle = col; g.fillRect(x, y, a, h); g.fillStyle = bxMix(col, 0.5); g.fillRect(x, y, a, d); } }
// ----- marks on the floor, in its own texels -----
function bxOval(g, x, y, rx, ry) { x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; for (let v = -Math.floor(ry / 2) * 2; v < ry; v += 2) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (v + 1) * (v + 1) / (ry * ry))) / 2) * 2; if (w > 0) g.fillRect(x - w, y + v, w * 2, 2); } } // filled, in g's fillStyle
function bxHoop(g, x, y, rx, ry, on, off, ph) { // its edge, one texel thick; on, off: dashes so many texels long, moved on by ph
  if (rx < 2 || ry < 2) return; const n = Math.ceil(Math.PI * (rx + ry) / 2), L = on ? on + off : 0, m = L ? Math.max(L, Math.round(n / L) * L) : n; let px = NaN, py = NaN;
  for (let i = 0; i < m; i++) { if (L && ((i + Math.floor(ph || 0)) % L + L) % L >= on) continue; const a = i / m * 6.2832, u = Math.round((x + Math.cos(a) * rx) / 2) * 2, v = Math.round((y + Math.sin(a) * ry) / 2) * 2; if (u === px && v === py) continue; px = u; py = v; g.fillRect(u - 1, v - 1, 2, 2); } }
function bxTell(x, y, r, k, foe, ty) { // where a blow will land: a bright hard edge, a thin fill, and hatching that closes in from the edge as the moment comes (k: 0 to 1)
  const n = Math.round(clamp(k, 0, 1) * 14), R = Math.round(r / 2), B = Math.round(r * 0.33), br = BRT[fxAr] < 0.6, c = bxKeep('t' + R + ',' + n + (foe ? 'f' : 'y') + ty + (br ? 'b' : ''), R * 2 + 4, B * 2 + 4, function (o, w, h) {
    const e0 = bxWord(foe ? (br ? '#d01818' : '#ff5040') : (br ? '#1458c8' : '#9ad8ff')), e1 = bxWord(foe ? '#ffe0d0' : '#ffffff'), rim = bxWord('#101830', 0.55), f1 = bxWord(TCOL[ty], br ? 0.42 : 0.5), f2 = bxWord(TCOL[ty], br ? 0.13 : 0.16);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = (i + 0.5 - w / 2) / R, v = (j + 0.5 - h / 2) / B, q = Math.sqrt(u * u + v * v), s = (1 - q) * R * 0.8; if (s < -1.2) continue; o[j * w + i] = s < 0 ? rim : s < 1.1 ? e0 : s < 2.1 && n > 12 ? e1 : q > 1 - n / 14 && ((i + j) & 3) < 2 ? f1 : f2; } }); // (hatched, so it is told by its pattern and not by its colour alone)
  gG.drawImage(c, Math.round(x / 2) * 2 - R * 2 - 4, Math.round(y / 2) * 2 - B * 2 - 4, c.width * 2, c.height * 2); }
let bxMk = null; // a scratch canvas for marks that turn
function bxMark(x0, y0, x1, y1, fn) { // each texel of a box on the floor: fn(x, y) gives its colour as a word, 0 for none
  x0 = Math.floor(x0 / 2); y0 = Math.floor(y0 / 2); const w = Math.ceil(x1 / 2) - x0, h = Math.ceil(y1 / 2) - y0; if (w < 1 || h < 1 || w * h > 160000) return; if (!bxMk) { const c = document.createElement('canvas'); bxMk = { c: c, g: c.getContext('2d') }; } if (bxMk.c.width < w || bxMk.c.height < h) { bxMk.c.width = Math.max(bxMk.c.width, w); bxMk.c.height = Math.max(bxMk.c.height, h); }
  const im = bxMk.g.createImageData(w, h), d = new Uint32Array(im.data.buffer); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = fn((i + x0) * 2 + 1, (j + y0) * 2 + 1); bxMk.g.putImageData(im, 0, 0); gG.drawImage(bxMk.c, 0, 0, w, h, x0 * 2, y0 * 2, w * 2, h * 2); }
function bxCone(x, y, an, half, r, k, foe, ty) { // the ground a spray is about to cover
  const e = bxWord(foe ? '#ff5040' : '#9ad8ff'), f1 = bxWord(TCOL[ty], 0.5), f2 = bxWord(TCOL[ty], 0.17); bxMark(x - r, y - r, x + r, y + r, function (u, v) { const dx = u - x, dy = v - y, q = Math.sqrt(dx * dx + dy * dy); if (q > r) return 0; let a = Math.abs(Math.atan2(dy, dx) - an); if (a > Math.PI) a = 6.2832 - a; const s = Math.min(r - q, (half - a) * q); return s < 0 ? 0 : s < 2.2 ? e : q < k * r && ((u + v) >> 1 & 3) < 2 ? f1 : f2; }); }
// Burning ground, puddles and ice: each a picture of its own, with an uneven edge, in four frames that turn with the time
const BX_POOL = { fire: apPalW('1a0a08 2c100a 5a1c0c a03812 f07a20 ffd060'), water: apPalW('1c5698 2a70b8 3f8fd4 74bcec c4ecff ffffff'), ice: apPalW('8cc0e4 aad6f0 c8e8fa e2f5ff ffffff ffffff') };
function apPalW(s) { return s.split(' ').map(function (c) { return '#' + c; }); }
function bxPool(k, x, y, r, t, al) {
  const f = RMQ.matches ? 0 : (t >> 3) & 3, R = Math.round(r / 2), c = bxKeep('p' + k + R + f, R * 2 + 6, Math.round(R * 1.28) + 6, function (o, w, h) { apTab(); const P = BX_POOL[k].map(function (q) { return bxWord(q); }), B = h / 2 - 3;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = (i + 0.5 - w / 2) / R, v = (j + 0.5 - h / 2) / B, a = Math.atan2(v, u), q = Math.sqrt(u * u + v * v) + (apN(Math.cos(a) * 40 + 200, Math.sin(a) * 40 + 200 + R, 13) - 0.5) * 0.24; if (q > 1) continue; const n = apN(i * 2 + 300, j * 3 + 90 + R * 7, 11), m = apN(i * 2 + 500 + f * 3, j * 3 + 40 - f * 2, 9), dt = (BAY[(j & 3) * 4 + (i & 3)] + 6) / 14; let L;
      if (k === 'fire') { const cr = Math.abs(n - 0.5) * 10; L = q > 0.9 ? 0 : cr < 0.55 ? 5 - (f & 1) * (m > 0.5 ? 1 : 0) - (m < 0.3 ? 1 : 0) : cr < 1.1 ? 3 : cr < 1.7 ? 2 : m > 0.62 ? 1 : 0; if (q > 0.86 && dt > 0.5) continue; } // (cracked, with the fire still in the cracks)
      else if (k === 'water') { L = q > 0.93 ? 4 : q > 0.86 ? 0 : 1 + (q < 0.62 ? 0.6 : 0) + dt * 0.7; const w1 = Math.abs(m - 0.5) * 9; if (q < 0.8 && w1 < 0.35) L = 3; if (v < -0.2 && q < 0.8 && q > 0.66 && n > 0.45) L = 4; }
      else { L = q > 0.92 ? 4 : q > 0.84 ? 1 : 1.2 + n * 2 + dt * 0.6; if (Math.abs(n - 0.5) < 0.022) L = 4; if (((i * 2 + j) % 17) === 0 && n > 0.52) L = 3.6; if (m > 0.83) L = 5; }
      o[j * w + i] = P[clamp(Math.floor(L), 0, 5)]; } });
  gG.globalAlpha = al; gG.drawImage(c, Math.round(x / 2) * 2 - c.width, Math.round(y / 2) * 2 - c.height, c.width * 2, c.height * 2); gG.globalAlpha = 1; }
// ----- the game's own letters (tools/font/letters.txt; the page has them as a font, assets/fonts/arena-dot.woff2) -----
const BX_LET = "A3u3v09093v3u B3v3v29293v1m C1u3v21213312 D3v3v21331u0s E3v3v292921 F3v3v090901 G1u3v21293r3q H3v3v08083v3v I213v3v21 J1g3g213v1v01 K3v3v0s1m3321 L3v3v202020 M3v3v060c063v3v N3v3v060c0o3v3v O1u3v21213v1u P3v3v09090f06 Q1u3v212h1v2u R3v3v0p1p3f26 S262f29293p1h T01013v3v0101 U1v3v20203v1v V0v1v30301v0v W3v3v1g0o1g3v3v X333n0s0s3n33 Y070f3o3o0f07 Z313h2p2d2723 01u3v2h253v1u 100223v3v2000 2323j2p292f26 3123329293v1m 40o0s0m0j3v3v 5173725253t1p 61s3u2b293p1g 701013h3p0f07 81m3v29293v1m 9062f29391v0u a103k2k2k3s3o b3v3v24243s1o c1o3s242424 d1o3s24243v3v e1o3s2k2k2s2o f043u3v0505 g1obsa4a4fs7s h3v3v04043s3o i3t3t j8080ft7t k3v3v0g1o3c24 l1v3v20 m3s3s043s3s043s3o n3s3s04043s3o o1o3s24243s1o pfsfs24243s1o q1o3s2424fsfs r3s3s080c04 s282s2k3k14 t041v3v2424 u1s3s20203s3s v0s1s30301s0s w1s3s203s3s203s1s x243c1o1o3c24 y1sbsa0a0fs7s z24343k2s2c24 É3u3u2a2b2b22 é1o3s2m2n2t2o .3030 ,b070 :3c3c ;bc7c !2v2v ?02032p2p0f06 '0307 \"0307000307 -0808080808 –080808080808 +08081u1u0808 =0k0k0k0k0k /303g0o0c0703 (1u3v21 )213v1u %331j0o0c363300 &1m3v292v1m3g2g #143u3u143u3u14 ×243c1o1o3c24 ·0o0o …3030003030003030 ★043c1s0v1s3c04 ♀061f3p3p1f06 ♂1g3o283t1n0307 »1m0s081m0s0800 ✓080o1g0o0c0602 >331m0s0800 <00080s1m33";
const BXF = (function () { const o = { ' ': [0, 0, 0] }, B = '0123456789abcdefghijklmnopqrstuv'; BX_LET.split(' ').forEach(function (s) { const a = []; for (let i = 1; i < s.length; i += 2) a.push(B.indexOf(s[i]) * 32 + B.indexOf(s[i + 1])); o[s[0]] = a; }); return o; })();
const BXW = new Map(); let bxWn = 0; // the words there is a picture of, by colour
function bxText(s, col) { let L = BXW.get(col); if (!L) BXW.set(col, L = new Map()); let c = L.get(s); if (c === undefined) { if (++bxWn > 600) { BXW.clear(); BXW.set(col, L = new Map()); bxWn = 1; } L.set(s, c = bxTextNew(s, col)); } return c; }
function bxPlain(s) { return s.replace(/[‘’]/g, '\'').replace(/[“”]/g, '"').replace(/[—−]/g, '–').normalize('NFC').replace(/[^\x00-\x7f]/g, function (q) { return BXF[q] ? q : q.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }); } // (a letter with an accent we have not drawn stands without it)
function bxTextNew(s, col) { // the words s as a picture: light at the top, col below, a dark rim all round and a shadow under it. null if a sign is missing
  s = bxPlain(s); let n = 0; for (const ch of s) { if (!BXF[ch]) return null; n += BXF[ch].length + 1; }
  return bxMake(n + 1, 12, function (o, w, h) { const on = new Uint8Array(w * h), lt = bxWord(bxMix(col, 0.55)), q = bxWord(col), lo = bxWord(bxMix(col, -0.24)), dk = bxWord('#101830'); let x = 1;
    for (const ch of s) { const a = BXF[ch]; for (let i = 0; i < a.length; i++, x++) for (let j = 0; j < 9; j++) if (a[i] >> j & 1) { on[(j + 1) * w + x] = 1; o[(j + 1) * w + x] = j < 2 ? lt : j > 4 ? lo : q; } x++; }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (on[j * w + i]) continue; let e = false; for (let v = -2; v <= 1 && !e; v++) for (let u = -1; u <= 1; u++) { const a = i + u, b = j + v; if (a >= 0 && b >= 0 && a < w && b < h && on[b * w + a]) { e = true; break; } } if (e) o[j * w + i] = dk; } }); }
function bxN(T, sz) { return Math.max(Math.ceil(dpr * 0.9), Math.round(T.a * sz * 0.103)); } // how many screen pixels a dot of the letters takes, about as big as a sz px font would be
const BX_FONT = '"Trebuchet MS",system-ui,sans-serif';
function bxSay(g, s, col, x, y, al, sz, up) { // the words s, standing on y; al: 0 from x, 1 centred on it, 2 up to it; up: so many screen pixels more to a dot. How wide they came out. (With a sign we have not drawn: the page's own font)
  const T = g.getTransform(), c = bxText(s, col); if (!c) { g.font = '800 ' + sz + 'px ' + BX_FONT; g.textAlign = al === 1 ? 'center' : al ? 'right' : 'left'; g.lineWidth = sz * 0.3; g.lineJoin = 'round'; g.strokeStyle = '#101830'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); return g.measureText(s).width; }
  const n = Math.max(1, bxN(T, sz) + (up || 0)), w = c.width * n, h = c.height * n, X = T.a * x + T.e, sm = g.imageSmoothingEnabled; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(X - (al === 1 ? w / 2 : al ? w - n : n)), Math.round(T.d * y + T.f) - 8 * n, w, h); g.setTransform(T); g.imageSmoothingEnabled = sm; return (w - 2 * n) / T.a; }
function bxWide(g, s, sz) { const c = bxText(s, '#ffffff'), T = g.getTransform(); if (!c) { g.font = '800 ' + sz + 'px ' + BX_FONT; return g.measureText(s).width; } return (c.width - 2) * bxN(T, sz) / T.a; } // how wide bxSay makes it
function bxFit(g, s, sz, w) { const n = bxWide(g, s, sz); if (n <= w) return sz; let f = Math.max(9, Math.floor(sz * w / n)); while (f > 9 && bxWide(g, s, f) > w) f--; return f; } // the size, up to sz, at which s is no wider than w
function bxPop(g, f, lim) { // a floating number or word: it jumps out big and settles; a number is thrown off to one side in an arc, a word rises and stands
  const t = f.max - f.life, u = t / f.max, num = /^[+-]?\d+$/.test(f.s), calm = RMQ.matches, side = Math.floor(f.x * 8) & 1 ? 1 : -1, sz = num ? (f.big ? 25 : 18) : f.big ? 17 : 12.5, hw = bxWide(g, f.s, sz) / 2 + 2, h = sz * 0.75;
  const x = clamp(f.x + (num && !calm ? side * u * 18 : 0), lim.l + hw, Math.max(lim.l + hw, lim.r - hw)), y = Math.max(f.y - (num ? 36 * u * (1.9 - 1.5 * u) : 24 * (1 - Math.pow(1 - u, 3))), (x + hw > lim.pl ? Math.max(lim.t, lim.pt) : lim.t) + h);
  g.globalAlpha = Math.min(1, (1 - u) * 4); bxSay(g, f.s, f.c, x, y, 1, sz, calm || t > (f.big ? 5 : 3) ? 0 : t < 2 && f.big ? 2 : 1); g.globalAlpha = 1; }
// ----- sprites -----
function bxDraw(g, set, name, time, row, x, y, sc, wash) { // scDraw with its corner on a whole screen pixel, so its columns keep their width as it walks
  if (!BXV.still || set.ow) { scDraw(g, set, name, time, row, x, y, sc, wash); return; } const a = scCell(set, name, time, row).a, dx = x - a.fw * sc / 2, dy = y - set.foot * sc - a.fh * sc / 2; scDraw(g, set, name, time, row, x + bxOn(dx) - dx, y + bxOn(dy) - dy, sc, wash); }
const BXS = new WeakMap(); // the dark shapes of a sheet's pictures, by sheet
function bxShape(a, col, r) { let L = BXS.get(a.img); if (!L) BXS.set(a.img, L = []); const k = r * 64 + col; if (L[k]) return L[k]; const c = L[k] = document.createElement('canvas'); c.width = a.fw; c.height = a.fh; const g = c.getContext('2d'); g.drawImage(a.img, col * a.fw, r * a.fh, a.fw, a.fh, 0, 0, a.fw, a.fh); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#121a36'; g.fillRect(0, 0, a.fw, a.fh); return c; }
// The light of each arena, as the shadows show it: [how far a shadow reaches to the right and up the ground for each px of height, how dark]. The stadium has its floodlights: four faint ones.
const BX_SUN = [[[0.62, 0.2, 0.17], [-0.62, 0.2, 0.17], [0.34, -0.2, 0.1], [-0.34, -0.2, 0.1]], [[0.55, 0.26, 0.36]], [[0.6, 0.24, 0.36]], [[0.34, 0.2, 0.42]], [[0.66, 0.24, 0.3]], [[0.55, 0.26, 0.36]]];
function bxShade(g, ar, set, an, tm, row, x, y, z, sc, kx, ky, al) { // a body's shadow on the ground (kx, ky: its squash)
  if (set.ow && an !== 'Walk' && an !== 'Idle') an = 'Idle'; const C = scCell(set, an, tm, row), m = bxShape(C.a, C.col, C.r), W = C.a.fw * sc * (kx || 1), H = C.a.fh * sc * (ky || 1), L = BX_SUN[ar] || BX_SUN[1]; if (!m.width) return;
  for (let i = 0; i < L.length; i++) { const q = L[i]; g.save(); g.transform(1, 0, -q[0], q[1], x + q[0] * z, y - q[1] * z); g.globalAlpha = q[2] * (al === undefined ? 1 : al) * Math.max(0.35, 1 - z / 170); g.drawImage(m, -W / 2, -set.foot * sc * (ky || 1) - H / 2, W, H); g.restore(); } g.globalAlpha = 1; }
