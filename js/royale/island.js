'use strict';
// Royale: a new island for every match: coast, towns, routes, woods and landmarks from one number.
// ===== BR ISLAND: a Kanto-style island of towns, routes and tall grass, made anew from a number =====
// Terrain lives on an 8px cell grid over the 8192px world; solid[] marks cells that block walking (1 = water) or walking
// and moves (2 = trees, rocks, buildings). Thresholds come from quantiles so biome shares stay stable across seeds.
const ISL_W = 8192, ISL_C = 8, ISL_N = ISL_W / ISL_C;
const TT = { DEEP: 0, SHAL: 1, SAND: 2, GRASS: 3, TALL: 4, FOREST: 5, ROCK: 6, PATH: 7, TOWN: 8, BRIDGE: 9 };
const ISL_TOWNS = ['Pallet Town', 'Viridian City', 'Pewter City', 'Cerulean City', 'Vermilion City', 'Lavender Town', 'Celadon City', 'Saffron City', 'Fuchsia City', 'Cinnabar Island'];
const ISL_LM = { ruins: ['Mt. Moon', 'Rock Tunnel', 'Victory Road', 'Cerulean Cave'], dock: ['S.S. Anne Dock', "Bill's Cottage", 'Seafoam Shore', 'Vermilion Pier'], camp: ['Viridian Forest', 'Safari Zone', 'Rocket Camp', 'Route 2 Camp'], hall: ['Fighting Dojo', 'Power Plant', 'Silph Co.', 'Pokémon Lab'] }; // landmarks between the towns, by the ground they stand on
const ISL_HALL = { 'Fighting Dojo': ['DOJO', '#b0563a'], 'Power Plant': ['POWER', '#c8a02a'], 'Silph Co.': ['SILPH', '#5a6a8a'], 'Pokémon Lab': ['LAB', '#4a8a6a'] }; // a lone hall's sign and roof
const ISL_ROOFS = ['#d0584c', '#4a7ed0', '#5aa654', '#d48a3a', '#8a5ec0', '#c85a8c'];
// Each town takes after its namesake in the games (since 1.46.0): sz 0 a village, 1 a town, 2 a city; its roads paved (TT.TOWN, in paving
// style pave: 0 grey cobbles, 1 sandstone, 2 slate, 3 blue cobbles, 4 brick, 5 pale tiles, 6 dark volcanic stone) or a dirt path; what
// stands in its square (sq); its front yards' fence (fw white pickets, fb a wooden rail, fs a stone wall, fh a hedge); its roofs, its
// houses' walls, the flowers in its beds (GRD's K colours), how many houses have two floors (two), mailboxes, street lamps, boulders,
// water (a canal, a pond, a harbour basin), the Gym's roof, and its landmark: a building of its own (lm: its look, sign, name, roof,
// wall, width and depth in cells, floors), entered like a house.
const ISL_THEME_DEF = { sz: 1, road: 'town', pave: 0, sq: 'statue', fence: 'fw', roofs: ISL_ROOFS, wall: '#efe4cc', fl: 'wyp', two: 0.2, mail: 1, lm: null };
const ISL_THEME = {
  'Pallet Town': { sz: 0, road: 'path', pave: 0, sq: 'garden', fence: 'fw', roofs: ['#d0584c', '#4a7ed0', '#5aa654'], wall: '#f6f0e2', fl: 'ryw', two: 0.1, mail: 1, lm: { sty: 'lab', sign: 'LAB', name: 'Research Lab', roof: '#8a94a6', wall: '#f8f8f4', w: 16, d: 8 } },
  'Viridian City': { sz: 1, road: 'town', pave: 1, sq: 'tree', fence: 'fh', roofs: ['#5aa654', '#3f8a5a', '#d48a3a', '#4a7ed0'], wall: '#efe4cc', fl: 'yw', two: 0.25, mail: 1, gym: '#5a7a5a', lm: { sty: 'school', sign: 'SCHOOL', name: 'Trainer School', roof: '#3f8a5a', w: 16, d: 8, fl: 2 } },
  'Pewter City': { sz: 1, road: 'town', pave: 2, sq: 'statue', fence: 'fs', roofs: ['#7c6f62', '#6b7583', '#a0583c'], wall: '#ddd6ca', fl: 'wy', two: 0.2, rocks: 1, gym: '#7c6f62', lm: { sty: 'museum', sign: 'MUSEUM', name: 'Museum', roof: '#6b7583', wall: '#e6e1d6', w: 18, d: 9 } },
  'Cerulean City': { sz: 2, road: 'town', pave: 3, sq: 'fountain', fence: 'fw', roofs: ['#3f74d0', '#2f8fb0', '#5a6ad0', '#4ab0c8'], wall: '#eef2f6', fl: 'bw', two: 0.35, water: 'canal', mail: 1, gym: '#3f74d0', lm: { sty: 'shop', sign: 'BIKES', name: 'Bike Shop', roof: '#2f8fb0', w: 13, d: 7 } },
  'Vermilion City': { sz: 2, road: 'town', pave: 4, sq: 'fountain', fence: 'fb', roofs: ['#e07a3a', '#d0584c', '#c8843a'], wall: '#f4e6cc', fl: 'rn', two: 0.35, water: 'harbor', lamp: 1, gym: '#c8843a', lm: { sty: 'dock', sign: 'HARBOR', name: 'Harbor Office', roof: '#a0583c', w: 18, d: 8 } },
  'Lavender Town': { sz: 0, road: 'path', pave: 2, sq: 'tablet', fence: 'fs', roofs: ['#8a5ec0', '#6a4aa0', '#a070c8'], wall: '#ece4f0', fl: 'vw', two: 0.1, mail: 1, gym: '#6a4aa0', lm: { sty: 'tower', sign: 'TOWER', name: 'Pokémon Tower', roof: '#6a4aa0', wall: '#e4dcec', w: 10, d: 8, fl: 4 } },
  'Celadon City': { sz: 2, road: 'town', pave: 5, sq: 'fountain', fence: 'fh', roofs: ['#3f9a7a', '#5aa654', '#4a7ed0', '#e0a03a'], wall: '#f4f0e6', fl: 'rpy', two: 0.4, lamp: 1, gym: '#3f9a7a', lm: { sty: 'dept', sign: 'DEPT. STORE', name: 'Department Store', roof: '#4a8a6a', wall: '#eef0f2', w: 18, d: 9, fl: 4 } },
  'Saffron City': { sz: 2, road: 'town', pave: 2, sq: 'statue', fence: 'fh', roofs: ['#e0b040', '#7c8296', '#c8843a', '#5a6a8a'], wall: '#e6e2da', fl: 'yn', two: 0.45, lamp: 1, gym: '#c8a02a', lm: { sty: 'station', sign: 'STATION', name: 'Magnet Train Station', roof: '#7c8296', wall: '#eceae4', w: 18, d: 9, fl: 2 } },
  'Fuchsia City': { sz: 1, road: 'path', pave: 0, sq: 'tree', fence: 'fb', roofs: ['#c85a8c', '#a0583c', '#d0709c'], wall: '#f6e8de', fl: 'prw', two: 0.15, water: 'pond', mail: 1, gym: '#c85a8c', lm: { sty: 'gate', sign: 'SAFARI', name: 'Safari Zone Gate', roof: '#5a8a3a', wall: '#e8dcc0', w: 16, d: 8 } },
  'Cinnabar Island': { sz: 1, road: 'town', pave: 6, sq: 'none', fence: 'fs', roofs: ['#c8443a', '#8a3a30', '#e07a3a'], wall: '#f0e2d2', fl: 'rn', two: 0.2, rocks: 1, gym: '#c8443a', lm: { sty: 'mansion', sign: '', name: 'Old Mansion', roof: '#5a4a4a', wall: '#d8cfc4', w: 18, d: 9, fl: 2 } }
};
const ISL_FLAT = { lab: 1, dept: 1, station: 1, shop: 1 }; // (landmarks with a flat roof)
function islInTown(towns, cx, cy) { for (let k = 0; k < towns.length; k++) { const T = towns[k]; if (!T.small && Math.abs(T.cx - cx) <= T.rx + 4 && cy - T.cy >= -T.ry - 4 && cy - T.cy <= T.ry + 4 + ISL_TSOUTH) return true; } return false; }
const ISL_TSOUTH = 7; // (a town's lawn reaches this many cells further south than north: room for the south row's tall fronts, and for the trees along its south edge, drawn standing up, to stand clear of its lane)
function islHyp(x, y) { return Math.sqrt(x * x + y * y); } // (since 1.123.0) the island must come out the same in every browser, as players meet on it: these use only what the standard fixes to the last digit (sine, cosine and hypot may differ by one, and in 2 numbers of 12 that moved a path or a town)
function islSin(a) { a = a - Math.floor(a / 6.283185307179586 + 0.5) * 6.283185307179586; if (a > 1.5707963267948966) a = 3.141592653589793 - a; else if (a < -1.5707963267948966) a = -3.141592653589793 - a; const q = a * a; return a * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110 * (1 - q / 156 * (1 - q / 210 * (1 - q / 272)))))))); }
function islCos(a) { return islSin(a + 1.5707963267948966); }
function islRng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function islHash(x, y, s) { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
function islNoise(seed) {
  const vn = function (x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = islHash(xi, yi, seed), b = islHash(xi + 1, yi, seed), c = islHash(xi, yi + 1, seed), d = islHash(xi + 1, yi + 1, seed); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  return function (x, y, oct) { let s = 0, amp = 0.5, f = 1, nm = 0; for (let i = 0; i < oct; i++) { s += vn(x * f + i * 17.31, y * f - i * 9.17) * amp; nm += amp; amp *= 0.5; f *= 2; } return s / nm; };
}
function islQuant(arr, mask, q) { // value above which the top q share of the masked cells lie
  const H = new Uint32Array(1024); let n = 0; for (let i = 0; i < arr.length; i++) if (mask[i]) { H[Math.min(1023, Math.floor(arr[i] * 1024))]++; n++; }
  let acc = 0; for (let b = 1023; b >= 0; b--) { acc += H[b]; if (acc >= n * q) return b / 1024; } return 0;
}
function islMake(seed) {
  const N = ISL_N, C = ISL_C, ter = new Uint8Array(N * N), sol = new Uint8Array(N * N), rnd = islRng(seed);
  const nE = islNoise(seed), nM = islNoise(seed + 11), nR = islNoise(seed + 23), nG = islNoise(seed + 37), nL = islNoise(seed + 41), nP = islNoise(seed + 53);
  const sm = function (a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const hg = new Uint8Array(N * N), H = new Float32Array(N * N), M = new Float32Array(N * N), R = new Float32Array(N * N), G = new Float32Array(N * N), L = new Float32Array(N * N), land = new Uint8Array(N * N), inner = new Uint8Array(N * N);
  for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) {
    const i = cy * N + cx, dx = cx / N - 0.5, dy = cy / N - 0.5, d = Math.sqrt(dx * dx + dy * dy) * 2;
    H[i] = 1 - sm(0.56, 0.98, d + (nE(cx / 52, cy / 52, 5) - 0.5) * 0.7); hg[i] = Math.round(H[i] * 255);
    if (H[i] >= 0.5) { land[i] = 1; M[i] = nM(cx / 44, cy / 44, 4); R[i] = nR(cx / 34, cy / 34, 4); G[i] = nG(cx / 12, cy / 12, 3); L[i] = nL(cx / 30, cy / 30, 3); if (H[i] > 0.97) inner[i] = 1; }
  }
  const qF = islQuant(M, land, 0.3), qR = islQuant(R, land, 0.1), qG = islQuant(G, land, 0.26), qL = islQuant(L, inner, 0.035), qL2 = islQuant(L, inner, 0.02), qL3 = islQuant(L, inner, 0.008);
  for (let i = 0; i < N * N; i++) {
    const h = H[i];
    if (h < 0.22) ter[i] = TT.DEEP; else if (h < 0.38) ter[i] = TT.SHAL; else if (h < 0.5) ter[i] = TT.SAND;
    else if (inner[i] && L[i] > qL) ter[i] = L[i] > qL3 ? TT.DEEP : L[i] > qL2 ? TT.SHAL : TT.SAND; // inland lake with its own beach
    else if (R[i] > qR && h > 0.9) ter[i] = TT.ROCK;
    else if (M[i] > qF) ter[i] = (M[i] < qF + 0.02 && G[i] > qG - 0.04) ? TT.TALL : TT.FOREST;
    else ter[i] = G[i] > qG ? TT.TALL : TT.GRASS;
  }
  const at = function (cx, cy) { return cx < 0 || cy < 0 || cx >= N || cy >= N ? TT.DEEP : ter[cy * N + cx]; };
  const dry = function (t) { return t >= TT.SAND; };
  // ---- towns (since 1.46.0 laid out like the towns of the games): a main road through the middle crossed by a north-south road, a
  // square where they meet, a row of buildings either side facing south onto a road or a lane, front yards with fences, flower beds
  // and mailboxes, and a ring of trees round the edge with a gap where each road leaves. Each town takes after its namesake
  // (ISL_THEME): its size, paving, roofs, walls, fences, flowers, square and one landmark building of its own. ----
  const names = ISL_TOWNS.slice(); for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = names[i]; names[i] = names[j]; names[j] = t; }
  const towns = [], hubGap = function (cx, cy) { let g = 1e9; for (let k = 0; k < towns.length; k++) g = Math.min(g, islHyp(towns[k].cx - cx, towns[k].cy - cy)); return g; };
  const dryBox = function (cx, cy, hx, hy) { for (let oy = -hy; oy <= hy; oy += 4) for (let ox = -hx; ox <= hx; ox += 4) if (!dry(at(cx + ox, cy + oy))) return false; return true; };
  const place = function (hmin, hx, hy, gmin, edge) { // the best of a few good spots: the one farthest from every place so far (best-candidate sampling), so places spread over the whole island
    let best = null, bs = -1;
    for (let tries = 0, got = 0; tries < 900 && got < 28; tries++) { const cx = edge + Math.floor(rnd() * (N - 2 * edge)), cy = edge + Math.floor(rnd() * (N - 2 * edge)); if (H[cy * N + cx] < hmin || !dryBox(cx, cy, hx, hy)) continue; const g = hubGap(cx, cy); if (g < gmin) continue; got++; const sc = Math.min(g, 330) + rnd() * 40; if (sc > bs) { bs = sc; best = { cx: cx, cy: cy }; } }
    return best;
  };
  const TSZ = [[33, 16, 5], [37, 17, 6], [46, 17, 7]], SX = ISL_TSOUTH; // a village, a town, a city: half its width and height inside the trees, and the square's half size (cells)
  for (let n = 0; n < 10; n++) { const nm = names[towns.length], th = ISL_THEME[nm] || ISL_THEME_DEF; let sz = th.sz, q = null;
    for (; sz >= 0 && !q; sz--) q = place(0.8, TSZ[sz][0] + 5, TSZ[sz][1] + 5 + SX, 118, 50); sz++; if (!q) break; // (a smaller town where a big one won't fit)
    towns.push({ cx: q.cx, cy: q.cy, x: q.cx * C + C / 2, y: q.cy * C + C / 2, name: nm, th: th, sz: sz, rx: TSZ[sz][0], ry: TSZ[sz][1], sq: TSZ[sz][2], r: 0 }); }
  const nTown = towns.length;
  // ---- landmarks in the gaps: small named places with good loot (ruins in the rocks, a dock on the shore, a camp in the woods, a lone hall) ----
  const lmUsed = {};
  for (let n = 0; n < 14; n++) { const q = place(0.6, 12, 10, 70, 30); if (!q) break; let rock = 0, wet = 0, wood = 0, all = 0;
    for (let oy = -16; oy <= 16; oy += 2) for (let ox = -16; ox <= 16; ox += 2) { const t = at(q.cx + ox, q.cy + oy); all++; if (t === TT.ROCK) rock++; else if (t <= TT.SAND) wet++; else if (t === TT.FOREST) wood++; }
    let lm = rock > all * 0.16 ? 'ruins' : wet > all * 0.14 ? 'dock' : wood > all * 0.3 ? 'camp' : 'hall', left = ISL_LM[lm].filter(function (s) { return !lmUsed[s]; });
    if (!left.length) for (const k in ISL_LM) { left = ISL_LM[k].filter(function (s) { return !lmUsed[s]; }); if (left.length) { lm = k; break; } }
    if (!left.length) break; const nm = left[Math.floor(rnd() * left.length)]; lmUsed[nm] = 1;
    towns.push({ cx: q.cx, cy: q.cy, x: q.cx * C + C / 2, y: q.cy * C + C / 2, name: nm, rx: 7 + Math.floor(rnd() * 3), ry: 5 + Math.floor(rnd() * 2), r: 0, small: true, lm: lm }); }
  towns.forEach(function (T) { T.r = (Math.max(T.rx, T.ry) + (T.small ? 8 : 5)) * C; });
  // ---- routes: minimum spanning tree over the towns, 4-5 cells wide, bridges over water; a route meets a town at the end of one of its roads ----
  const edges = [], inT = [0];
  while (inT.length < towns.length) { let best = null, bd = 1e9; for (const a of inT) for (let b = 0; b < towns.length; b++) { if (inT.indexOf(b) >= 0) continue; const d = islHyp(towns[a].cx - towns[b].cx, towns[a].cy - towns[b].cy); if (d < bd) { bd = d; best = [a, b]; } } edges.push(best); inT.push(best[1]); }
  if (nTown > 3) { const a = Math.floor(rnd() * nTown), b = (a + 2 + Math.floor(rnd() * (nTown - 3))) % nTown; edges.push([a, b]); } // one loop so the map isn't a pure tree
  const paint = function (cx, cy, rr, fn) { const r2 = rr * rr; for (let oy = -Math.ceil(rr); oy <= rr; oy++) for (let ox = -Math.ceil(rr); ox <= rr; ox++) { if (ox * ox + oy * oy > r2) continue; const x = cx + ox, y = cy + oy; if (x >= 0 && y >= 0 && x < N && y < N) fn(y * N + x); } };
  const gate = function (A, B) { if (A.small) return [A.cx, A.cy]; const dx = B.cx - A.cx, dy = B.cy - A.cy; return Math.abs(dx) * A.ry > Math.abs(dy) * A.rx ? [A.cx + Math.sign(dx) * (A.rx + 5), A.cy] : [A.cx, A.cy + (dy > 0 ? A.ry + 5 + SX : -A.ry - 5)]; }; // (the road end facing the other place)
  edges.forEach(function (e, ei) {
    const A = towns[e[0]], B = towns[e[1]], a = gate(A, B), b = gate(B, A), len = Math.max(1, islHyp(b[0] - a[0], b[1] - a[1])), nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len, steps = Math.ceil(len), rr = A.small || B.small ? 1.6 : 2.3; // (a footpath out to a landmark)
    for (let s = 0; s <= steps; s++) { const k = s / steps, bend = (nP(k * 3 + ei * 7.7, ei * 3.1, 2) - 0.5) * 70 * islSin(Math.PI * k), px = Math.round(a[0] + (b[0] - a[0]) * k + nx * bend), py = Math.round(a[1] + (b[1] - a[1]) * k + ny * bend);
      paint(px, py, rr, function (i) { const t = ter[i]; ter[i] = t <= TT.SHAL ? TT.BRIDGE : t === TT.TOWN ? t : TT.PATH; }); }
  });
  const tsty = new Uint8Array(N * N), deco = []; // (each town cell's paving style + 1; the flower beds, in cells)
  const inTown = function (T, ox, oy) { const ax = Math.max(0, Math.abs(ox) - (T.rx - 2)), ay = Math.max(0, Math.abs(oy) - (T.ry - 2) - (oy > 0 ? SX : 0)); return ax * ax + ay * ay <= 25; }; // (a rounded box: half size rx + 3 by ry + 3, SX more to the south, corners rounded off)
  towns.forEach(function (T) {
    if (T.small) { // a landmark's yard
      for (let oy = -T.ry - 2; oy <= T.ry + 2; oy++) for (let ox = -T.rx - 2; ox <= T.rx + 2; ox++) { const e = (ox * ox) / (T.rx * T.rx) + (oy * oy) / (T.ry * T.ry), x = T.cx + ox, y = T.cy + oy; if (e <= 1 + (islHash(x, y, seed) - 0.5) * 0.12) ter[y * N + x] = T.lm === 'dock' || T.lm === 'camp' ? TT.PATH : TT.TOWN; else if (e < 1.5 && ter[y * N + x] !== TT.PATH && dry(ter[y * N + x])) ter[y * N + x] = TT.GRASS; }
      return; }
    const th = T.th, road = th.road === 'path' ? TT.PATH : TT.TOWN, st = th.pave + 1, set = function (x, y, t) { if (x >= 0 && y >= 0 && x < N && y < N) { ter[y * N + x] = t; if (t === TT.TOWN) tsty[y * N + x] = st; } };
    for (let oy = -T.ry - 4; oy <= T.ry + 4 + SX; oy++) for (let ox = -T.rx - 4; ox <= T.rx + 4; ox++) if (inTown(T, ox, oy)) set(T.cx + ox, T.cy + oy, TT.GRASS); // a lawn
    for (let x = T.cx - T.rx - 4; x <= T.cx + T.rx + 4; x++) for (let y = T.cy - 1; y <= T.cy + 1; y++) set(x, y, road); // the main road, out to the routes
    for (let y = T.cy - T.ry - 4; y <= T.cy + T.ry + 4 + SX; y++) for (let x = T.cx - 1; x <= T.cx + 1; x++) set(x, y, road); // the road across it
    T.lane = T.cy + T.ry + 1; for (let x = T.cx - T.rx + 1; x <= T.cx + T.rx - 1; x++) for (let y = T.lane; y <= T.lane + 2; y++) set(x, y, road); // the lane along the south row
    const sq = T.sq; for (let oy = -sq; oy <= sq; oy++) for (let ox = -sq - 1; ox <= sq + 1; ox++) { const e = (ox * ox) / ((sq + 1) * (sq + 1)) + (oy * oy) / (sq * sq); if (e <= 1.05) set(T.cx + ox, T.cy + oy, th.sq === 'garden' ? (e > 0.45 ? TT.PATH : TT.GRASS) : TT.TOWN); } // the square (a village's: a path round a flower bed)
    if (th.sq === 'garden' || th.sq === 'tree') deco.push({ x0: T.cx - 2, y0: T.cy - 2, x1: T.cx + 2, y1: T.cy + 1, c: th.fl, round: true });
    if (th.water === 'canal') { const y0 = T.cy - T.ry + 1; for (let x = T.cx - T.rx - 3; x <= T.cx + T.rx + 3; x++) for (let y = y0; y < y0 + 3; y++) if (inTown(T, x - T.cx, y - T.cy)) set(x, y, Math.abs(x - T.cx) <= 1 ? TT.BRIDGE : TT.SHAL); } // a canal across the top, the road over it on a bridge
  });
  for (let i = 0; i < N * N; i++) if (ter[i] === TT.DEEP) sol[i] = 1; // (shallow water is wadeable: only deep water needs a Pokemon to carry you)
  // ---- buildings ----
  const props = [], loot = [];
  const free = function (x0, y0, x1, y1, allowPath) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (x < 0 || y < 0 || x >= N || y >= N) return false; const t = ter[y * N + x]; if (sol[y * N + x] || !dry(t) || (!allowPath && (t === TT.PATH || t === TT.BRIDGE || t === TT.TOWN))) return false; } return true; };
  const block = function (x0, y0, x1, y1, v) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < N && y < N) sol[y * N + x] = v; };
  const thing = function (k, cx, cy, w, s, extra) { if (!free(cx - (w >> 1), cy, cx + ((w - 1) >> 1), cy, true)) return false; block(cx - (w >> 1), cy, cx + ((w - 1) >> 1), cy, 2); props.push(Object.assign({ x: cx * C + (w % 2 ? C / 2 : 0), y: (cy + 1) * C, k: k, s: s || 1, sol: true }, extra || {})); return true; }; // (a piece of street furniture w cells wide, its foot on row cy)
  const BW = { center: [12, 7], mart: [10, 6], gym: [15, 8] }; // (width, depth in cells)
  towns.forEach(function (T, ti) {
    if (T.small) { // a landmark: its one building, then ruins get a statue in a ring of pillars, a dock or a camp a stack of crates, a hall a pair of lanterns; two or three item balls, better than a town's
      const kinds = T.lm === 'hall' ? ['gym'] : T.lm === 'ruins' ? [] : ['house'], HL = ISL_HALL[T.name];
      for (let b = 0; b < kinds.length; b++) { const kind = kinds[b], wc = kind === 'gym' ? 14 : 8 + Math.floor(rnd() * 3), dc = kind === 'gym' ? 8 : 5 + Math.floor(rnd() * 2);
        const a1 = -1.5708 + (rnd() - 0.5) * 0.25, dist = 1.0 + 0.32 * rnd(); let bx = 0, by = 0, x0 = 0, y0 = 0, x1 = 0, y1 = 0, ok = false;
        for (let j = 0; j < 6 && !ok; j++) { const ang = a1 + [0, 0.7, -0.7, 1.5708, -1.5708, 3.1416][j]; // (behind the yard if there is room, else round the side)
          bx = Math.round(T.cx + islCos(ang) * (T.rx + wc / 2 + 2) * dist); by = Math.round(T.cy + islSin(ang) * (T.ry + dc / 2 + 2) * dist);
          x0 = bx - (wc >> 1); y0 = by - dc + 1; x1 = x0 + wc - 1; y1 = by; ok = free(x0 - 1, y0 - 3, x1 + 1, y1 + 2, true); }
        if (!ok) continue;
        block(x0, y0, x1, y1, 2); for (let y = y1 + 1; y <= y1 + 3; y++) for (let x = bx - 1; x <= bx + 1; x++) if (ter[y * N + x] !== TT.TOWN) ter[y * N + x] = TT.PATH; // (a doorstep path to the yard)
        props.push({ x: bx * C + (wc % 2 ? C / 2 : 0), y: (y1 + 1) * C, k: 'bld', kind: kind, w: wc * C, d: dc * C, roof: HL ? HL[1] : kind === 'gym' ? '#7c8296' : ISL_ROOFS[Math.floor(rnd() * ISL_ROOFS.length)], town: ti, sol: true, sign: HL ? HL[0] : null, name: T.name });
        loot.push({ x: bx * C, y: (y1 + 2) * C + 6, tier: kind === 'gym' ? 2 : 1, town: ti, kind: kind, bi: props.length - 1 }); }
      const ring = T.lm === 'ruins' ? 6 : 4, b0 = rnd() * 6.2832;
      if (T.lm === 'ruins') { block(T.cx - 2, T.cy - 1, T.cx + 1, T.cy, 2); props.push({ x: T.x, y: T.y + C, k: 'cp_statue', s: 1, sol: true }); }
      for (let k = 0; k < ring; k++) { const a = b0 + k * 6.2832 / ring, lx = Math.round(T.cx + islCos(a) * (T.rx - 1)), ly = Math.round(T.cy + islSin(a) * (T.ry - 0.5)); if (T.lm === 'hall' && k > 1) break; if (!free(lx - 1, ly, lx + 1, ly, true)) continue; block(lx - 1, ly, lx + 1, ly, 2);
        props.push({ x: lx * C + C / 2, y: (ly + 1) * C, k: T.lm === 'ruins' ? (k % 2 ? 'cp_pillar2' : 'cp_pillar') : T.lm === 'hall' ? 'cp_lantern' : ['cp_crate', 'cp_barrel', 'cp_crate2', 'cp_chest'][k % 4], s: 1, sol: true }); }
      const nl = T.lm === 'ruins' ? 3 : 2; for (let k = 0; k < nl; k++) { const a = b0 + (k + 0.5) * 6.2832 / nl; loot.push({ x: T.x + islCos(a) * (T.rx - 3.5) * C, y: T.y + 4 + islSin(a) * (T.ry - 2) * C, tier: k === 0 || rnd() < 0.35 ? 2 : 1, town: ti, kind: 'lm' }); }
      return; }
    const th = T.th, cx = T.cx, cy = T.cy, sq = T.sq, road = th.road === 'path' ? TT.PATH : TT.TOWN, st = th.pave + 1;
    const pave = function (x, y) { if (x >= 0 && y >= 0 && x < N && y < N && !sol[y * N + x] && ter[y * N + x] === TT.GRASS) { ter[y * N + x] = road; if (road === TT.TOWN) tsty[y * N + x] = st; } };
    const roofs = th.roofs.slice(); for (let i = roofs.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = roofs[i]; roofs[i] = roofs[j]; roofs[j] = t; } let nr = 0;
    // what stands in each half of each row, from the square outwards: the Center and the Mart on the main road, the Gym (every
    // other town) and the landmark on the lane, houses after them as far as there is room; a pond or the harbour may take a house's place
    const gs = rnd() < 0.5 ? 2 : 3, half = [['center'], ['mart'], [], []]; if (ti % 2 === 0) half[gs].push('gym'); if (th.lm) half[5 - gs].push('lm'); // (the Gym, every other town, and the landmark on opposite sides of the lane)
    if (th.lm && (th.lm.fl || 1) >= 3) { half[1] = ['lm']; half[5 - gs] = ['mart']; } // (a landmark three storeys high or more stands in the north row, where its height rises over the lawn, not over the main road; the Mart takes its place)
    const hw = function (h) { let n = 0; half[h].forEach(function (k) { n += (k === 'lm' ? th.lm.w : BW[k][0]) + 2; }); return n + rnd() * 0.5; };
    let wet = -1; if (th.water === 'pond' || th.water === 'harbor') { let lo = 1e9; for (let h = 0; h < 4; h++) { const n = hw(h); if (n < lo) { lo = n; wet = h; } } } // (the water goes where there is most room left)
    for (let h = 0; h < 4; h++) { const south = h >= 2, dir = h % 2 ? 1 : -1, q = half[h].slice(); let at0 = cx + dir * (sq + 2), n = 0;
      while (n < 6) { const k = q.length ? q.shift() : (h === wet ? 'water' : 'house'); n++; if (k === 'water') wet = -1;
        const lmk = k === 'lm' ? th.lm : null, kind = lmk ? 'house' : k, two = kind === 'house' && !lmk && rnd() < th.two;
        let wc = lmk ? lmk.w : BW[kind] ? BW[kind][0] : k === 'water' ? (th.water === 'harbor' ? 14 : 10) : 9 + Math.floor(rnd() * 2), dc = lmk ? lmk.d : BW[kind] ? BW[kind][1] : 6;
        const yard = kind === 'house' && !lmk, gap = 2, far = at0 + dir * (wc + gap);
        if (Math.abs(far - cx) > T.rx - 1) { if (q.length || k !== 'house') continue; break; } // (no room: the next one in line may be smaller)
        const x0 = dir > 0 ? at0 + 1 : far + gap, x1 = x0 + wc - 1, bx = x0 + (wc >> 1); // (east: the next free column on; west: ending a column short of at0)
        const front = south ? T.lane - (yard ? 4 : 2) : cy - (yard ? 5 : 3), y1 = front, y0 = y1 - dc + 1, path = south ? T.lane - 1 : cy - 2;
        at0 = far;
        if (k === 'water') { // a pond, or the harbour's basin with a pier, crates and barrels on its quay
          const hx = (x0 + x1) / 2, hy = (y0 + path) / 2 + 0.5, rx = wc / 2, ry = (path - y0) / 2 + 0.5, basin = th.water === 'harbor';
          for (let y = y0; y <= path; y++) for (let x = x0; x <= x1; x++) { const u = (x + 0.5 - hx) / rx, v = (y + 0.5 - hy) / ry, e = basin ? Math.max(Math.abs(u), Math.abs(v)) : u * u + v * v; if (e > 1) continue; ter[y * N + x] = e > (basin ? 0.7 : 0.45) ? TT.SHAL : TT.DEEP; sol[y * N + x] = ter[y * N + x] === TT.DEEP ? 1 : 0; tsty[y * N + x] = 0; }
          if (basin) { for (let y = Math.round(hy); y <= path; y++) for (let x = Math.round(hx) - 1; x <= Math.round(hx) + 1; x++) { ter[y * N + x] = TT.BRIDGE; sol[y * N + x] = 0; } // (the pier)
            [[x0 - 1, y0 - 1, 'cp_crate'], [x1 + 1, y0 - 1, 'cp_barrel'], [x0 - 1, y0 + 1, 'cp_barrel'], [x1 + 1, y0 + 1, 'cp_crate2']].forEach(function (c) { thing(c[2], c[0], c[1], 2); }); }
          continue; }
        if (!free(x0, y0 - 1, x1, path, true)) continue;
        block(x0, y0, x1, y1, 2);
        for (let y = y1 + 1; y <= path; y++) for (let x = bx - 1; x <= bx + 1; x++) pave(x, y); // (the path from the door)
        if (!yard) for (let y = y1 + 1; y <= path; y++) for (let x = x0; x <= x1; x++) pave(x, y); // (a public building's forecourt)
        const roof = lmk ? lmk.roof : kind === 'center' ? '#d8453c' : kind === 'mart' ? '#3f74d0' : kind === 'gym' ? (th.gym || '#7c8296') : roofs[nr++ % roofs.length];
        props.push({ x: bx * C + (wc % 2 ? C / 2 : 0), y: (y1 + 1) * C, k: 'bld', kind: kind, w: wc * C, d: dc * C, roof: roof, town: ti, sol: true, sign: lmk ? lmk.sign || null : null, name: lmk ? lmk.name : null,
          sty: lmk ? lmk.sty : null, fl: lmk ? lmk.fl || 1 : two ? 2 : 1, wall: lmk ? lmk.wall || th.wall : kind === 'house' ? th.wall : null, flc: th.fl, lmk: !!lmk, flat: !!(lmk && ISL_FLAT[lmk.sty]) });
        loot.push({ x: bx * C, y: (y1 + 2) * C + 6, tier: kind === 'gym' ? 2 : kind === 'house' && !lmk ? 0 : 1, town: ti, kind: kind, bi: props.length - 1 });
        if (yard) { // the front yard: flowers under the windows, a fence along the road with a gap at the path, a mailbox by the gate
          deco.push({ x0: x0, y0: y1 + 1, x1: x1, y1: y1 + 1, c: th.fl, skip: [bx - 1, bx + 1] });
          if (th.fence) for (let x = x0 - 1; x + 1 <= x1 + 1; x += 2) { if (x + 1 >= bx - 1 && x <= bx + 1) continue; thing('tw_' + th.fence, x + 1, path, 2); } // (two cells a piece)
          if (th.mail) thing('tw_mail', bx + 2, y1 + 2, 1);
        } else if (kind === 'gym' || lmk) { thing(th.lamp ? 'tw_lamp' : 'tw_plant', x0 - 1, path, 1); thing(th.lamp ? 'tw_lamp' : 'tw_plant', x1 + 1, path, 1); } // (a lamp or a planter each side of a big door)
        // beside it, in the gap before the next one: a tree (or a boulder), or a bed of flowers
        const sx = dir > 0 ? x1 + 2 : x0 - 1, r = rnd();
        if (r < 0.5) { if (free(sx - 1, y1 - 1, sx, y1, false)) { block(sx - 1, y1 - 1, sx, y1, 2); props.push({ x: sx * C, y: (y1 + 1) * C, k: th.rocks && rnd() < 0.5 ? 'hg_rock' : 'sv_bush', s: th.rocks ? 0.8 : 1.5, sol: true }); } }
        else if (r < 0.8) deco.push({ x0: sx - 1, y0: y1 - 2, x1: sx, y1: y1, c: th.fl });
      }
    }
    // the square's middle, by the town's character
    const mid = th.sq; if (mid === 'fountain') { block(cx - 3, cy - 1, cx + 2, cy, 2); props.push({ x: T.x, y: (cy + 1) * C, k: 'tw_fount', s: 1, sol: true }); for (const d of [-1, 1]) { thing('tw_bench', cx + d * (sq - 1), cy + sq - 2, 3); thing('tw_plant', cx + d * (sq - 1), cy - sq + 2, 2); } }
    else if (mid === 'statue') { block(cx - 2, cy - 1, cx + 1, cy, 2); props.push({ x: T.x, y: (cy + 1) * C, k: 'cp_statue', s: 1, sol: true }); for (const d of [-1, 1]) { thing('tw_plant', cx + d * (sq - 1), cy - sq + 2, 2); thing('tw_plant', cx + d * (sq - 1), cy + sq - 2, 2); } }
    else if (mid === 'tree') { block(cx - 1, cy - 1, cx + 1, cy, 2); props.push({ x: T.x, y: (cy + 1) * C, k: 'hg_tree', s: 2, sol: true, tall: true }); }
    else if (mid === 'tablet') { thing('cp_tablet', cx, cy, 3); thing('cp_lantern', cx - 4, cy, 3); thing('cp_lantern', cx + 4, cy, 3); }
    else if (mid === 'garden') thing('tw_sign', cx, cy + sq - 1, 3);
    else { thing('tw_plant', cx - 3, cy - 2, 2); thing('tw_plant', cx + 3, cy - 2, 2); }
    for (let k = 0; k < 2; k++) loot.push({ x: T.x + (k ? 1 : -1) * (sq - 2) * C, y: T.y + 2 * C, tier: 0, town: ti });
    // street lamps down the main road, signs at its ends, and the ring of trees round the town
    if (th.lamp) for (let x = cx - T.rx + 2; x <= cx + T.rx - 2; x += 7) { if (Math.abs(x - cx) <= sq + 2) continue; thing('tw_lamp', x, cy + 2, 1); }
    for (const d of [-1, 1]) thing('tw_sign', cx + d * (T.rx + 1), cy - 3, 3);
    for (let oy = -T.ry - 4; oy <= T.ry + 4 + SX; oy++) for (let ox = -T.rx - 4; ox <= T.rx + 4; ox++) {
      if (!inTown(T, ox, oy) || inTown(T, ox + (ox > 0 ? 2 : -2), oy) && inTown(T, ox, oy + (oy > 0 ? 2 : -2))) continue; // (the edge of the lawn)
      if ((ox + 400) % 3 || (oy + 400) % 2) continue; const x = cx + ox, y = cy + oy; if (Math.abs(ox) <= 3 || Math.abs(oy) <= 3) continue; // (gaps where the roads leave)
      if (!free(x - 1, y - 1, x, y, false)) continue; block(x - 1, y - 1, x, y, 2);
      props.push({ x: x * C, y: (y + 1) * C, k: th.rocks && islHash(x, y, seed + 7) < 0.3 ? 'hg_rock' : 'hg_tree', s: 1.25, sol: true, tall: true }); }
    // the open lawn left over (behind the north row, round the edges): a few trees and beds of flowers
    for (let k = 0, got = 0; k < 60 && got < 10 + T.sz * 4; k++) { const ox = Math.round((rnd() * 2 - 1) * (T.rx - 1)), oy = Math.round(-T.ry + rnd() * (2 * T.ry + SX)), x = cx + ox, y = cy + oy;
      if (!inTown(T, ox, oy) || !free(x - 3, y - 3, x + 3, y + 2, false)) continue; got++;
      if (rnd() < 0.45) { block(x - 1, y - 1, x, y, 2); props.push({ x: x * C, y: (y + 1) * C, k: 'hg_tree', s: 1.25, sol: true, tall: true }); }
      else deco.push({ x0: x - 1 - (rnd() < 0.5 ? 1 : 0), y0: y - 1, x1: x + 1, y1: y, c: th.fl }); }
  });
  // ---- nature: trees, rocks, bushes on a jittered 3-cell lattice ----
  for (let gy = 1; gy < N - 2; gy += 3) for (let gx = 1; gx < N - 2; gx += 3) {
    const cx = gx + Math.floor(rnd() * 3), cy = gy + Math.floor(rnd() * 3), t = ter[cy * N + cx], r = rnd(), x = cx * C + C / 2, y = (cy + 1) * C;
    let nearTown = false; for (const T of towns) { const m = T.small ? 9 : 5; if (Math.abs(T.cx - cx) < T.rx + m && cy - T.cy > -T.ry - m && cy - T.cy < T.ry + m + (T.small ? 0 : SX)) { nearTown = true; break; } } // (a town's own trees ring it)
    if (nearTown) continue;
    if (t === TT.FOREST && r < 0.58) {
      if (rnd() < 0.09 && free(cx - 1, cy - 1, cx + 1, cy, false)) { block(cx - 1, cy - 1, cx + 1, cy, 2); rnd(); props.push({ x: x, y: y, k: 'hg_tree', s: 2, sol: true, tall: true }); } // (HGSS trees; the rnd() calls stay so an island's seed still makes the same island)
      else if (free(cx, cy, cx + 1, cy, false)) { block(cx, cy, cx + 1, cy, 2); rnd(); props.push({ x: x + 4, y: y, k: 'hg_tree', s: 1.5, sol: true, tall: true }); }
    } else if (t === TT.GRASS && r < 0.035 && free(cx, cy, cx + 1, cy, false)) { block(cx, cy, cx + 1, cy, 2); rnd(); props.push({ x: x + 4, y: y, k: 'hg_tree', s: 1.5, sol: true, tall: true }); }
    else if (t === TT.GRASS && r < 0.07) { rnd(); props.push({ x: x, y: y, k: 'hg_tuft', s: 2, sol: false }); }
    else if (t === TT.ROCK && r < 0.16) {
      if (rnd() < 0.25 && free(cx - 2, cy - 1, cx + 3, cy, false)) { block(cx - 2, cy - 1, cx + 3, cy, 2); props.push({ x: x + 4, y: y, k: 'hg_rock', s: 2, sol: true }); }
      else if (free(cx, cy, cx + 1, cy, false)) { block(cx, cy, cx + 1, cy, 2); rnd(); props.push({ x: x + 4, y: y, k: 'hg_rock', s: 1.5, sol: true }); }
    } else if (t === TT.SAND && r < 0.012 && free(cx, cy, cx + 1, cy, false)) { block(cx, cy, cx + 1, cy, 2); rnd(); props.push({ x: x + 4, y: y, k: 'hg_rock', s: 1, sol: true }); }
  }
  // wild loot in the wilds: fewer, rarer
  for (let k = 0; k < 60; k++) { const cx = Math.floor(rnd() * N), cy = Math.floor(rnd() * N), t = ter[cy * N + cx]; if ((t === TT.FOREST || t === TT.ROCK || t === TT.TALL) && !sol[cy * N + cx]) loot.push({ x: cx * C + C / 2, y: cy * C + C / 2, tier: rnd() < 0.15 ? 2 : rnd() < 0.4 ? 1 : 0, town: -1 }); }
  // shoreline wave spots for the animated surf
  const waves = [];
  for (let cy = 1; cy < N - 1; cy++) for (let cx = 1; cx < N - 1; cx++) { const t = ter[cy * N + cx]; if (t !== TT.SHAL) continue; let sand = false; for (let o = 0; o < 4 && !sand; o++) { const u = at(cx + [1, -1, 0, 0][o], cy + [0, 0, 1, -1][o]); if (u === TT.SAND || u === TT.GRASS) sand = true; } if (sand && !islInTown(towns, cx, cy) && islHash(cx, cy, seed + 5) < 0.3) waves.push({ x: cx * C + C / 2, y: cy * C + C / 2, ph: islHash(cy, cx, seed) * 6.28 }); }
  return { seed: seed, N: N, C: C, ter: ter, sol: sol, hg: hg, towns: towns, props: props, loot: loot, waves: waves, tsty: tsty, deco: deco };
}
// ---- island runtime: collision, baked ground chunks, buildings, props, minimap ----
const ISL_CH = 512, ISL_CB = 256, ISL_NCH = ISL_W / ISL_CH; // ground is baked in 512 px chunks at half resolution, drawn at 2x like the arenas
