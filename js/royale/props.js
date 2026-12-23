'use strict';
// Royale: what floats on the water, buildings and other props, trees that sway, and the skirts of the island.
// ----- things floating on the water (since 1.30.0; looks only): lily pads by grassy banks, fallen leaves by the woods, driftwood off the beaches -----
// Each sits at a home spot; the ripples' slope rocks and carries it, bodies wading through shove it aside, and it drifts slowly back home.
// Drawn from a small atlas made here (1 art px = 2 world px, as the baked ground), drawn over the water.
let islFlA = null;
function islFloatArt() { // the atlas: lily pads (some in flower), leaves in three colours, two lengths of driftwood; A.r[k] is each one's box
  if (islFlA) return islFlA; const R = [], cv = document.createElement('canvas'); cv.width = 128; cv.height = 32; const g = cv.getContext('2d'); let cx = 0, rh = 0, ry = 0;
  const put = function (rows, pal) { const w = rows[0].length, h = rows.length; if (cx + w + 1 > cv.width) { cx = 0; ry += rh + 2; rh = 0; } // (a row of shadow under each: where it sits on the water)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = rows[y][x]; if (c === '.') continue; g.fillStyle = pal[c]; g.fillRect(cx + x, ry + y, 1, 1); if (y === h - 1 || rows[y + 1][x] === '.') { g.fillStyle = 'rgba(8,40,86,.38)'; g.fillRect(cx + x, ry + y + 1, 1, 1); } }
    R.push({ x: cx, y: ry, w: w, h: h + 1 }); cx += w + 2; rh = Math.max(rh, h + 1); };
  const pad = function (w, h, na, fl) { const rows = []; for (let y = 0; y < h; y++) { let r = ''; for (let x = 0; x < w; x++) { const ex = (x + 0.5 - w / 2) / (w / 2), ey = (y + 0.5 - h / 2) / (h / 2), d = ex * ex + ey * ey;
      let da = Math.atan2(ey, ex) - na; da = Math.atan2(Math.sin(da), Math.cos(da)); const vn = Math.abs(Math.atan2(Math.sin(da - Math.PI), Math.cos(da - Math.PI)));
      r += d > 1 ? '.' : Math.abs(da) < 0.36 && d > 0.05 ? '.' : d > 0.6 ? (ex + ey < -0.45 ? 'M' : 'D') : vn < 0.2 && d > 0.1 ? 'V' : ex + ey < -0.3 ? 'L' : 'M'; } rows.push(r); } // (a dark rim but on the sunlit top left, a light top left, a vein)
    if (fl) { const c = Math.floor(w / 2) - 1, m = Math.floor(h / 2) - 1, set = function (x, y, ch) { if (rows[y] && x >= 0 && x < w) rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); };
      set(c, m - 1, 'P'); set(c - 1, m, 'P'); set(c + 1, m, 'Q'); set(c, m + 1, 'Q'); set(c, m, 'Y'); set(c - 1, m - 1, 'p'); set(c + 1, m - 1, 'p'); }
    return rows; };
  const LP = { L: '#7cc45c', M: '#4d9a3d', D: '#2f6a2b', V: '#3d8233', P: '#fbc2dc', Q: '#e486b4', p: '#f2a0c6', Y: '#ffe27a' };
  put(pad(5, 4, 0.4), LP); put(pad(7, 5, -0.6), LP); put(pad(7, 5, 2.4), LP); put(pad(9, 6, 0.9), LP); put(pad(9, 6, -2.2), LP); put(pad(11, 7, 1.6), LP); // 0-5 pads
  put(pad(7, 5, 2.1, true), LP); put(pad(9, 6, -0.3, true), LP); // 6-7 in flower
  const LA = ['.MMM..', 'MLLMMs', '.DDD..'], LB = ['...MM', '..MLM', '.MLD.', 'sDD..'];
  [['#8fd05a', '#5c9e34', '#3f7426'], ['#f2d466', '#d8a83a', '#a8782a'], ['#f2a050', '#d06c30', '#99481f']].forEach(function (c) { const pl = { L: c[0], M: c[1], D: c[2], s: '#6a4a2a' }; put(LA, pl); put(LB, pl); }); // 8-13 leaves
  const DW = { L: '#bd9a70', M: '#8c6c4a', D: '#5a4230', K: '#45331f', b: '#8c6c4a' };
  put(['.....b......', '.MMMMMMMMMM.', 'MLLLLKLLLLLM', '.DDDDDDDDDD.'], DW); put(['.MMMMMM.', 'MLLLKLLM', '.DDDDDD.'], DW); // 14-15 driftwood
  const SW = { k: '#56662a', K: '#8a9c3e', d: '#3e4a1e' }; put(['.k..kK..', 'kKkkKkkd', '.dk..kKk', '..d...d.'], SW); put(['..kK..', '.kKkk.', 'kd.kKk', '.d..d.'], SW); // 16-17 seaweed
  return (islFlA = { cv: cv, r: R });
}
function islFloats(M) { // where they float, the same on every machine for a seed; binned by ground chunk
  const N = ISL_N, T = M.ter, bins = []; for (let i = 0; i < ISL_NCH * ISL_NCH; i++) bins.push([]); let n = 0;
  for (let cy = 4; cy < N - 4; cy += 2) for (let cx = 4; cx < N - 4; cx += 2) { const i = cy * N + cx; if (T[i] !== TT.SHAL) continue;
    let gr = 0, fo = 0, sa = 0, bad = 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const t = T[i + dy * N + dx]; if (t === TT.GRASS || t === TT.TALL) gr++; else if (t === TT.FOREST) fo++; else if (t === TT.SAND) sa++; else if (t >= TT.ROCK) bad++; }
    if (bad) continue; const r = islHash(cx, cy, 51), z = islHash(cx >> 3, cy >> 3, 52), u = islHash(cx, cy, 53); let k = -1, fr = 6;
    if (gr + fo >= 5 && r < 0.62 && (z < 0.6 || gr + fo >= 10)) { k = u < 0.17 ? 6 + (u < 0.08 ? 0 : 1) : Math.floor(u * 6.99) % 6; fr = [4, 6, 6, 8, 8, 10, 6, 8][k]; } // (in patches)
    else if (fo >= 3 && r < 0.16) { k = 8 + Math.floor(u * 5.99); fr = 4; }
    else if (sa >= 8 && r < 0.025 && M.wet[i] <= 2) { k = u < 0.5 ? 14 : 15; fr = 10; }
    else if (sa >= 3 && M.wet[i] >= 3 && z > 0.5 && r < 0.1) { k = u < 0.5 ? 16 : 17; fr = 6; } // (seaweed, in patches further out)
    if (k < 0) continue; const x = cx * ISL_C + 4 + (islHash(cx, cy, 54) - 0.5) * 8, y = cy * ISL_C + 4 + (islHash(cx, cy, 55) - 0.5) * 8;
    if (!islWaterAt(M, x - fr, y) || !islWaterAt(M, x + fr, y) || !islWaterAt(M, x, y - fr * 0.6) || !islWaterAt(M, x, y + fr * 0.6)) continue; // (all of it on the water)
    bins[Math.floor(y / ISL_CH) * ISL_NCH + Math.floor(x / ISL_CH)].push({ x: x, y: y, k: k, r: fr, ph: islHash(cx, cy, 56) * 6.28, dx: 0, dy: 0, vx: 0, vy: 0 }); n++; }
  bins.n = n; return bins;
}
const WVB = []; let WVBn = 0; // the bodies in the water this tick (x, y, r): they shove floats aside
function wvCell(x, y) { if (!WV.m) return -1; const cx = Math.floor(x / WV_C) - WV.ox, cy = Math.floor(y / WV_C) - WV.oy; return cx < 1 || cy < 1 || cx >= WV.W - 1 || cy >= WV.H - 1 ? -1 : cy * WV.W + cx; }
function wvFloatStep(L, n) { // one tick for the floats in view: downhill on the ripples, away from bodies, slowly home; never onto land
  const h = WV.h, W = WV.W, m = WV.m;
  for (let j = 0; j < n; j++) { const f = L[j], x = f.x + f.dx, y = f.y + f.dy, i = wvCell(x, y);
    if (i >= 0 && m[i]) { f.vx -= (h[i + 1] - h[i - 1]) * 2.2; f.vy -= (h[i + W] - h[i - W]) * 2.2; }
    for (let b = 0; b < WVBn; b += 3) { const ex = x - WVB[b], ey = (y - WVB[b + 1]) * 1.4, R = WVB[b + 2] + f.r, d2 = ex * ex + ey * ey; if (d2 < R * R && d2 > 0.01) { const d = Math.sqrt(d2), k = (R - d) / R * 0.4; f.vx += ex / d * k; f.vy += ey / d * k; } }
    f.vx = (f.vx - f.dx * 0.0012) * 0.9; f.vy = (f.vy - f.dy * 0.0012) * 0.9;
    if (Math.abs(f.vx) > 0.01) { if (wvAt(x + f.vx + (f.vx > 0 ? f.r : -f.r), y)) f.dx += f.vx; else f.vx *= -0.3; }
    if (Math.abs(f.vy) > 0.01) { if (wvAt(x, y + f.vy + (f.vy > 0 ? f.r : -f.r) * 0.6)) f.dy += f.vy; else f.vy *= -0.3; }
    const dd = f.dx * f.dx + f.dy * f.dy; if (dd > 1600) { const q = 40 / Math.sqrt(dd); f.dx *= q; f.dy *= q; } }
}
const islBldC = {};
const ISL_FLC = { r: '#e8453c', y: '#f3c544', w: '#ffffff', p: '#f08cc8', b: '#5a8ae8', v: '#b48ce4', n: '#f2944e' }; // (window-box flowers, by a town's flower keys)
function islBld(p) { // a Pokemon Center, Mart, Gym, house or a town's landmark in the top-down 3/4 view, drawn once and cached. Since 1.46.0: storeys, the
  // town's wall colour, framed windows with sills and flower boxes, shingled roofs with a ridge and eaves, flat roofs inside a parapet, and the
  // landmarks' own looks (a lab's dish, a school's clock, a museum's columns, a shop's awning, a harbour office's planks, a tower's spire...)
  const sty = p.sty || '', fl = p.fl || 1, key = p.kind + p.w + 'x' + p.d + p.roof + (p.sign || '') + sty + fl + (p.wall || '') + (p.flc || ''); if (islBldC[key]) return islBldC[key];
  const flat = !!ISL_FLAT[sty], P = sty === 'tower' ? 24 : 10, w = p.w, base = p.kind === 'gym' ? 40 : p.kind === 'house' && !sty ? 28 : 34, wh = base + (fl - 1) * 22;
  const rd = flat ? Math.round(p.d * 0.6) + 8 : Math.round(p.d * 0.85) + 12, H = wh + rd, c = document.createElement('canvas');
  c.width = w + P * 2; c.height = H + P * 2; const g = c.getContext('2d'), L = P, R = P + w, Bt = P + H, Wt = Bt - wh, Rt = P, mid = L + w / 2;
  const ol = '#2a2230', roof = p.roof, roofD = mix(roof, -0.35), roofL = mix(roof, 0.28), roofM = mix(roof, -0.15);
  const wall = p.wall || (p.kind === 'center' ? '#f4f0ea' : p.kind === 'mart' ? '#e6eef8' : p.kind === 'gym' ? '#c8ccd6' : '#efe4cc'), wallD = mix(wall, -0.14), wallL = mix(wall, 0.14);
  const F = function (x, y, ww, hh, col) { g.fillStyle = col; g.fillRect(x, y, ww, hh); };
  const disk = function (x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); };
  F(L + 6, Bt - 4, w, 8, 'rgba(0,0,0,.28)'); // ground shadow
  // ---- the walls: lit on the left, shaded on the right, a band between storeys, a foundation ----
  F(L + 1, Wt - 2, w - 2, wh + 2, ol); F(L + 3, Wt, w - 6, wh - 2, wall);
  if (sty === 'dock') for (let y = Wt + 5; y < Bt - 7; y += 5) F(L + 3, y, w - 6, 1, wallD); // (planks)
  else if (p.kind === 'house' && !sty) for (let y = Wt + 6; y < Bt - 7; y += 6) F(L + 3, y, w - 6, 1, mix(wall, -0.06)); // (siding)
  else if (sty === 'mansion') { g.fillStyle = mix(wall, -0.3); [[0.2, 0.3], [0.7, 0.55], [0.45, 0.8]].forEach(function (k) { let x = L + w * k[0], y = Wt + wh * k[1]; for (let i = 0; i < 7; i++) { g.fillRect(Math.round(x), Math.round(y), 1, 2); x += (i & 1) ? 1 : -1; y += 2; } }); } // (cracks)
  F(L + 3, Wt, 2, wh - 2, wallL); F(R - 5, Wt, 2, wh - 2, wallD);
  for (let f = 1; f < fl; f++) { const y = Bt - base - (f - 1) * 22; F(L + 3, y - 2, w - 6, 2, wallD); F(L + 3, y, w - 6, 1, wallL); }
  F(L + 3, Bt - 7, w - 6, 5, mix(wall, -0.24));
  // ---- the door ----
  const glass = p.kind === 'center' || p.kind === 'mart' || sty === 'lab' || sty === 'dept' || sty === 'station' || sty === 'shop';
  const door = sty === 'gate' ? 26 : p.kind === 'house' && !sty ? 12 : sty === 'tower' ? 14 : 18, dx = Math.round(mid - door / 2);
  if (glass) { F(dx - 2, Bt - 22, door + 4, 20, ol); F(dx, Bt - 20, door, 18, '#9ad8f0'); F(dx + 2, Bt - 18, 3, 14, '#e8f8ff'); F(dx + door / 2 - 1, Bt - 20, 2, 18, ol); }
  else if (sty === 'gate' || sty === 'tower') { const top = Bt - (sty === 'gate' ? 30 : 24); F(dx - 2, top + door / 2, door + 4, Bt - 2 - top - door / 2, ol); disk(mid, top + door / 2, door / 2 + 2, ol); F(dx, top + door / 2, door, Bt - 2 - top - door / 2, '#3a3046'); disk(mid, top + door / 2, door / 2, '#3a3046'); if (sty === 'gate') { F(dx, Bt - 6, door, 4, '#5a4a3a'); } }
  else if (p.kind === 'house' && !sty) { F(dx - 2, Bt - 20, door + 4, 18, ol); F(dx, Bt - 18, door, 16, '#8a5a34'); F(dx + 1, Bt - 17, door - 2, 2, '#a8744a'); F(dx + door - 4, Bt - 11, 2, 2, '#ffd23f'); }
  else { F(dx - 2, Bt - 22, door + 4, 20, ol); const dc = p.kind === 'gym' ? '#5a5e70' : sty === 'mansion' ? '#4a3228' : '#7a4a2c'; F(dx, Bt - 20, door, 18, dc); F(dx + door / 2 - 1, Bt - 20, 1, 18, ol); F(dx + 1, Bt - 19, door - 2, 2, mix(dc, 0.25)); F(dx + door / 2 - 4, Bt - 11, 2, 2, '#ffd23f'); F(dx + door / 2 + 2, Bt - 11, 2, 2, '#ffd23f'); }
  F(dx - 3, Bt - 3, door + 6, 3, '#c8ccd6'); F(dx - 3, Bt - 3, door + 6, 1, '#e8eaf0'); // (the doorstep)
  // ---- windows: framed, with a sill; a house's have a cross and a box of the town's flowers under them; a mansion's are dark ----
  const fc = (p.flc || 'ryw').split(''), house = p.kind === 'house' && !sty;
  const win = function (x, y, ww, hh, box) {
    if (sty === 'tower') { F(x - 1, y + 3, ww + 2, hh - 2, ol); disk(x + ww / 2, y + 4, ww / 2 + 1, ol); F(x + 1, y + 4, ww - 2, hh - 5, '#5a5078'); disk(x + ww / 2, y + 4, ww / 2 - 1, '#5a5078'); F(x + 2, y + 4, 2, 3, '#9a90c0'); return; }
    F(x - 1, y - 1, ww + 2, hh + 2, ol); F(x + 1, y + 1, ww - 2, hh - 2, sty === 'mansion' ? '#363a54' : '#7cc4ec'); F(x + 2, y + 2, 3, 3, sty === 'mansion' ? '#50567a' : '#d8f2ff');
    if (house || sty === 'school' || sty === 'mansion') { F(x + ww / 2 - 0.5, y + 1, 1, hh - 2, '#ffffff'); F(x + 1, y + hh / 2 - 0.5, ww - 2, 1, '#ffffff'); }
    if (sty === 'mansion' && ((x * 7 + y) % 3 === 0)) { F(x, y + 3, ww, 2, '#8a5a34'); F(x, y + hh - 5, ww, 2, '#8a5a34'); } // (a boarded one)
    F(x - 2, y + hh + 1, ww + 4, 2, '#f4f4f0'); F(x - 2, y + hh + 2, ww + 4, 1, wallD); // (the sill)
    if (box) { F(x - 1, y + hh + 3, ww + 2, 4, ol); F(x, y + hh + 4, ww, 2, '#8a5a34'); for (let i = 0; i < ww; i += 2) { F(x + i, y + hh + 2, 2, 2, (i >> 1) % 2 ? '#40874f' : ISL_FLC[fc[(i >> 1) % fc.length]] || '#e8453c'); } }
  };
  const ww = house ? 12 : sty === 'dept' || sty === 'station' || sty === 'lab' ? 16 : sty === 'tower' ? 8 : 12, wy0 = Bt - base + 6, step = ww + (sty === 'dept' ? 6 : 8);
  const lbx = sty === 'dock' ? Math.round(dx - 16) : -99; // (where the harbour office's lifebuoy hangs)
  const row = function (y, skipDoor, box) { const n = Math.floor((w - 16 + 8) / step); if (n < 1) return; const x0 = Math.round(mid - (n * step - 8) / 2);
    for (let i = 0; i < n; i++) { const x = x0 + i * step; if (skipDoor && (x + ww > dx - 5 && x < dx + door + 5 || x + ww > lbx - 8 && x < lbx + 8)) continue; win(x, y, ww, sty === 'tower' ? 14 : 11, box); } };
  if (sty === 'shop') { const aw = Bt - base + 3; F(L + 3, aw - 1, w - 6, 9, ol); for (let x = L + 4; x < R - 4; x += 4) F(x, aw, 4, 6, (x >> 2) & 1 ? '#ffffff' : roof); for (let x = L + 4; x < R - 4; x += 4) disk(x + 2, aw + 6, 2, (x >> 2) & 1 ? '#ffffff' : roof); row(wy0 + 8, true, false); } // (a striped awning over big windows)
  else if (sty === 'museum') { for (let x = L + 8; x < R - 10; x += 12) { if (x + 6 > dx - 3 && x < dx + door + 3) continue; F(x - 1, Bt - base + 2, 8, base - 8, ol); F(x, Bt - base + 3, 6, base - 10, '#f4f2ec'); F(x + 4, Bt - base + 3, 2, base - 10, '#c8c4b8'); F(x - 2, Bt - base + 1, 10, 3, '#e6e2d6'); F(x - 2, Bt - 9, 10, 3, '#e6e2d6'); } } // (columns)
  else if (p.kind !== 'gym') row(wy0, true, house);
  if (p.kind === 'gym') { for (let x = L + 8; x + 12 < dx - 4; x += 20) win(x, wy0 - 1, 12, 11, false); for (let x = R - 20; x > dx + door + 4; x -= 20) win(x, wy0 - 1, 12, 11, false); }
  for (let f = 1; f < fl; f++) row(Bt - base - f * 22 + 5, false, house);
  if (sty === 'dock') { const ly = Bt - base + 12; disk(lbx, ly, 6, ol); disk(lbx, ly, 5, '#f4f0ea'); g.fillStyle = '#e8453c'; for (let a = 0; a < 4; a++) { g.beginPath(); g.arc(lbx, ly, 5, a * 1.5708, a * 1.5708 + 0.7854); g.lineTo(lbx, ly); g.fill(); } disk(lbx, ly, 2.5, wall); } // (a lifebuoy)
  if (sty === 'station') { const cy = Bt - 29; disk(mid, cy - 2, 7, ol); disk(mid, cy - 2, 6, '#f8f8f4'); F(mid - 0.5, cy - 7, 1, 5, ol); F(mid, cy - 2.5, 4, 1, ol); } // (a clock over the door)
  // ---- the roof ----
  if (flat) { // a parapet round a flat roof, its gravel, and what stands on it
    F(L - 1, Rt + 2, w + 2, rd + 4, ol); F(L + 1, Rt + 4, w - 2, rd, wallL); F(L + 4, Rt + 7, w - 8, rd - 7, roof);
    g.fillStyle = roofM; for (let y = Rt + 8; y < Rt + rd; y += 3) for (let x = L + 5 + (y % 2) * 2; x < R - 5; x += 5) g.fillRect(x, y, 1, 1);
    F(L + 4, Rt + 7, w - 8, 2, roofD); F(L + 1, Rt + rd + 1, w - 2, 3, wallD);
    const box = function (x, y, bw, bh) { F(x - 1, y - 1, bw + 2, bh + 2, ol); F(x, y, bw, bh, '#c8ccd6'); F(x, y, bw, 2, '#e8eaf0'); F(x + bw - 2, y + 2, 2, bh - 2, '#8a90a0'); };
    if (sty === 'lab') { box(R - 22, Rt + 12, 10, 7); F(L + 18, Rt + 8, 2, 12, ol); disk(L + 19, Rt + 9, 7, ol); disk(L + 19, Rt + 9, 6, '#e8eaf0'); disk(L + 21, Rt + 8, 3, '#b6bcc8'); } // (a dish and a vent)
    else if (sty === 'dept') { for (let x = L + 10; x < R - 22; x += 14) { F(x - 1, Rt + 10, 10, 8, ol); F(x, Rt + 11, 8, 6, '#57a257'); F(x + 1, Rt + 11, 3, 2, '#a0d36e'); disk(x + 6, Rt + 13, 1, '#f08cc8'); } box(R - 18, Rt + 11, 9, 7); } // (a roof garden)
    else if (sty === 'station') { F(L + 10, Rt + 9, w - 20, Math.max(6, rd - 14), ol); F(L + 11, Rt + 10, w - 22, Math.max(4, rd - 16), '#86c3f4'); for (let x = L + 16; x < R - 12; x += 8) F(x, Rt + 10, 1, Math.max(4, rd - 16), '#4690e2'); F(L + 11, Rt + 10, w - 22, 1, '#d8f2ff'); } // (a long skylight)
    else { box(L + 10, Rt + 11, 8, 6); box(R - 20, Rt + 12, 8, 6); }
  } else if (sty === 'tower') { // a steep roof up to a spire
    const t = Rt - P + 6; g.fillStyle = ol; g.beginPath(); g.moveTo(L - 3, Wt + 4); g.lineTo(R + 3, Wt + 4); g.lineTo(mid + 7, t + 18); g.lineTo(mid - 7, t + 18); g.closePath(); g.fill();
    g.fillStyle = roof; g.beginPath(); g.moveTo(L - 1, Wt + 2); g.lineTo(R + 1, Wt + 2); g.lineTo(mid + 5, t + 20); g.lineTo(mid - 5, t + 20); g.closePath(); g.fill();
    g.fillStyle = roofL; g.beginPath(); g.moveTo(L - 1, Wt + 2); g.lineTo(mid - 2, Wt + 2); g.lineTo(mid - 2, t + 20); g.lineTo(mid - 5, t + 20); g.closePath(); g.fill();
    for (let y = t + 26; y < Wt; y += 6) { const k = (y - t - 20) / (Wt + 2 - t - 20), hw = 5 + (w / 2 - 4) * k; F(mid - hw, y, hw * 2, 1, roofD); }
    F(mid - 1, t, 3, 20, ol); F(mid, t + 1, 1, 18, '#c8ccd6'); disk(mid + 0.5, t + 2, 3, ol); disk(mid + 0.5, t + 2, 2, '#f3c544'); F(L - 1, Wt + 1, w + 2, 3, roofD);
  } else { // shingles in courses, each joint half a shingle along; a lit ridge, hipped ends, a dark eave
    F(L - 2, Rt, w + 4, rd + 6, ol); F(L, Rt + 2, w, rd + 2, roof);
    for (let y = Rt + 8, r = 0; y < Rt + rd; y += 5, r++) { F(L + 1, y, w - 2, 1, roofM); for (let x = L + 3 + (r & 1) * 4; x < R - 3; x += 8) F(x, y - 4, 1, 4, roofM); }
    F(L, Rt + 2, w, Math.max(4, Math.round(rd * 0.16)), roofL); F(L, Rt + 2 + Math.max(4, Math.round(rd * 0.16)), w, 1, roofM);
    F(L, Rt + 2, 2, rd + 2, roofL); F(R - 2, Rt + 2, 2, rd + 2, roofD); F(L, Rt + rd + 1, w, 3, roofD); F(L, Rt + rd + 4, w, 1, ol);
    if (sty === 'museum') { const pw = Math.min(w * 0.6, 120), py = Wt - 2; g.fillStyle = ol; g.beginPath(); g.moveTo(mid - pw / 2 - 2, py + 1); g.lineTo(mid + pw / 2 + 2, py + 1); g.lineTo(mid, py - 23); g.closePath(); g.fill(); g.fillStyle = '#ece8dc'; g.beginPath(); g.moveTo(mid - pw / 2, py); g.lineTo(mid + pw / 2, py); g.lineTo(mid, py - 21); g.closePath(); g.fill(); F(mid - pw / 2, py - 1, pw, 1, '#c8c4b8'); } // (a pediment)
    if (sty === 'school') { const by = Rt + rd * 0.45; F(mid - 9, by - 8, 18, 16, ol); F(mid - 8, by - 7, 16, 14, wall); disk(mid, by, 6, ol); disk(mid, by, 5, '#f8f8f4'); F(mid - 0.5, by - 4, 1, 4, ol); F(mid, by - 0.5, 3, 1, ol); F(mid - 10, by - 10, 20, 3, roofD); } // (a clock tower)
    if (sty === 'gate') { for (let x = L + 6; x < R - 6; x += 10) F(x, Rt + 4, 4, 3, roofL); }
  }
  F(L + 3, Wt, w - 6, 3, 'rgba(0,0,0,.25)'); // eave shadow on the wall
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (p.kind === 'center') { const bx = mid, by = Rt + rd * 0.55; disk(bx, by, 10, ol); disk(bx, by, 8, '#f4f0ea'); g.fillStyle = '#e8453c'; g.beginPath(); g.arc(bx, by, 8, 3.1416, 6.2832); g.fill(); F(bx - 8, by - 1, 16, 2, ol); disk(bx, by, 3, ol); disk(bx, by, 1.6, '#fff'); }
  if (p.kind === 'mart' || p.kind === 'gym' || p.sign) { const t = p.sign || (p.kind === 'mart' ? 'MART' : 'GYM'), sw = Math.max(26, t.length * 7 + 4), sx = Math.round(mid - sw / 2), sy = Wt - 9;
    F(sx - 1, sy - 1, sw + 2, 11, ol); F(sx, sy, sw, 9, p.kind === 'mart' ? '#3f74d0' : p.kind === 'gym' ? '#c89a2a' : mix(roof, -0.12)); F(sx, sy, sw, 1, 'rgba(255,255,255,.35)'); g.fillStyle = '#fff'; g.font = '900 8px system-ui,sans-serif'; g.fillText(t, mid, sy + 5); }
  if (p.kind === 'gym') { F(L + 3, Wt, 4, wh - 2, '#e0b040'); F(R - 7, Wt, 4, wh - 2, '#e0b040'); g.fillStyle = roofL; for (let x = L + 10; x < R - 10; x += 16) g.fillRect(x, Rt + 6, 8, 4); }
  if (house || sty === 'mansion') { const cx = L + w * (sty === 'mansion' ? 0.18 : 0.72); F(cx - 1, Rt - 6, 10, 14, ol); F(cx + 1, Rt - 4, 6, 10, sty === 'mansion' ? '#6a5a5a' : '#a8584a'); F(cx + 1, Rt - 4, 6, 2, sty === 'mansion' ? '#4a3a3a' : '#7a3a30'); }
  g.textBaseline = 'alphabetic';
  return (islBldC[key] = { c: c, P: P, H: H, wh: wh, rd: rd, wall: wall, key: key, flat: flat });
}
function islPropH(p) { if (p.k === 'bld') return islBld(p).H; const q = ATL[p.k]; return q ? q[3] * (p.s || (p.k.charAt(0) === 's' ? 2 : 1)) : 30; }
function islPropW(p) { if (p.k === 'bld') return p.w; const q = ATL[p.k]; return q ? q[2] * (p.s || (p.k.charAt(0) === 's' ? 2 : 1)) : 30; }
// ----- wind and cloud (since 1.32.0) -----
// Trees and bushes lean in the wind, more at the top: drawn in bands, each shifted by whole pixels. Cloud shadows drift
// over the ground and water: value noise, worked out on a 16 px lattice into 256 px tiles of 2 px cells (solid inside a
// cloud, half as dark along its edge) that are kept and slid along with the wind.
function islSwayAmp(p) { return p.tall ? 1.6 : /bush|tuft|g\d/.test(p.k) ? 0.7 : 0; } // (how far its top leans)
function islDrawProp(g, p, t, fade) {
  g.globalAlpha = fade ? 0.42 : 1;
  if (p.k === 'bld') { if (p.gone) { g.fillStyle = 'rgba(72,56,44,.95)'; g.beginPath(); g.ellipse(p.x, p.y - 6, p.w * 0.42, 13, 0, 0, 6.2832); g.fill(); g.fillStyle = p.roof || '#8a7460'; const h1 = Math.abs((p.x * 73 + p.y * 31) | 0); for (let k = 0; k < 6; k++) { const rx = p.x - p.w * 0.35 + ((h1 * (k + 3) * 37) % 60) / 60 * p.w * 0.7, ry = p.y - 13 - ((h1 * (k + 1) * 53) % 14); g.fillRect(rx, ry, 8 + (k % 3) * 5, 5 + (k % 2) * 3); } g.globalAlpha = 1; return; }
    const b = islBld(p); g.drawImage(b.c, Math.round(p.x - p.w / 2 - b.P), Math.round(p.y - b.H - b.P));
    if (p.stg > 0) { g.strokeStyle = 'rgba(28,20,14,' + (0.22 + p.stg * 0.14).toFixed(2) + ')'; g.lineWidth = 1.6; for (let k = 0; k < p.stg + 1; k++) { const sx = p.x - p.w / 2 + Math.abs((p.y * 7 + k * 41) % 53) / 53 * p.w, sy = p.y - p.d * (0.15 + k * 0.22); g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 10 - k * 5, sy + 14); g.lineTo(sx - 4 + k * 3, sy + 27); g.stroke(); } }
    g.globalAlpha = 1; return; }
  const big = p.tall, w = islPropW(p), hop = GS.length ? Math.round(gsLift(p.x, p.y)) : 0; // (hop: a ground shock passing under it)
  g.fillStyle = 'rgba(0,0,0,.24)'; g.beginPath(); g.ellipse(p.x + 3, p.y - 2, Math.max(8, w * (big ? 0.34 : 0.4)), big ? 7 : 4, 0, 0, 6.2832); g.fill();
  const sw = islSwayAmp(p); if (sw) atlSway(g, p.k, p.x, p.y - hop, p.s || undefined, sw, performance.now() / 1000); else atl(g, p.k, p.x, p.y - hop, p.s || undefined); // (leaning in the wind)
  g.globalAlpha = 1;
}
let islSkirtC = null;
function islSkirt(g, x, y, w) { // tall-grass blades over the feet of anyone standing in a patch
  if (!islSkirtC) { const c = document.createElement('canvas'); c.width = 34; c.height = 14; const q = c.getContext('2d');
    for (let i = 0; i < 9; i++) { const bx = i * 4 - 1, top = 1 + (i * 5) % 4; q.fillStyle = i % 2 ? '#2e7a3c' : '#3c9446'; q.beginPath(); q.moveTo(bx, 14); q.lineTo(bx + 2.5, top); q.lineTo(bx + 5, 14); q.fill(); q.fillStyle = '#7cc86a'; q.fillRect(bx + 2, top + 1, 1, 3); }
    islSkirtC = c; }
  g.drawImage(islSkirtC, Math.round(x - w / 2), Math.round(y - 10), w, 14);
}
