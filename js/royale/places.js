'use strict';
// Royale: building interiors, walls and doors, walking, pathfinding for the bots, and ground kept ready in chunks.
// ---- building interiors: every door leads to a room in "room space", a strip east of the island, out of sight of it ----
const ISL_RX = ISL_N + 128, ISL_RN = 512, ISL_RH = 624, ISL_RSW = 64, ISL_RSH = 48; // (map cells) where room space starts, its size, and one slot per building (104 slots: since 1.46.0 a town has up to 90 buildings)
const ISL_RDIM = { house: [14, 8], center: [18, 9], mart: [16, 8], gym: [22, 12] }; // floor size in room tiles (a tile is 2x2 map cells, 16 px, drawn at the outdoor pixel size)
const ISL_RNAME = { house: 'House', center: 'Pokémon Center', mart: 'Poké Mart', gym: 'Gym' };
function islRooms(M) { // the room behind each door: walls, a doorway, furniture (solid where it stands), and the building's item ball moved inside
  M.rsol = new Uint8Array(ISL_RN * ISL_RH).fill(1); M.rooms = [];
  const cols = ISL_RN / ISL_RSW, slots = cols * Math.floor(ISL_RH / ISL_RSH);
  for (let i = 0; i < M.props.length && M.rooms.length < slots; i++) { const p = M.props[i]; if (p.k !== 'bld') continue;
    const k = M.rooms.length, D = ISL_RDIM[p.kind] || ISL_RDIM.house, W = D[0], H = D[1], ox = ISL_RX + (k % cols) * ISL_RSW + (((ISL_RSW >> 1) - W - 2) >> 1) * 2, oy = Math.floor(k / cols) * ISL_RSH + 4;
    const X = function (u) { return (ox + u * 2) * 8; }, Y = function (v) { return (oy + v * 2) * 8; }; // a room tile's corner in world px (u: 0 left wall, 1..W floor; v: 0-2 back wall, 3..H+2 floor, H+3 front wall)
    const set = function (u, v, val) { for (let y = oy + v * 2; y < oy + v * 2 + 2; y++) for (let x = ox + u * 2; x < ox + u * 2 + 2; x++) { const rx = x - ISL_RX; if (rx >= 0 && rx < ISL_RN && y >= 0 && y < ISL_RH) M.rsol[y * ISL_RN + rx] = val; } };
    const mid = W >> 1, du = 1 + mid; // the doorway: three tiles centred on du
    for (let v = 0; v <= H + 3; v++) for (let u = 0; u <= W + 1; u++) set(u, v, v >= 3 && v < H + 3 && u >= 1 && u <= W ? 0 : 2);
    for (let u = du - 1; u <= du + 1; u++) set(u, H + 3, 0);
    const R = { i: k, kind: p.kind, b: p, W: W, H: H, x: X(0), y: Y(0), w: (W + 2) * 16, h: (H + 4) * 16, fx0: X(1), fy0: Y(3), fx1: X(W + 1), fy1: Y(H + 3),
      ex: X(du) + 8, inX: X(du) + 8, inY: Y(H + 3) - 14, dx: p.x, dy: p.y, outX: p.x, outY: p.y + 12, furn: [], lx: X(du) + 8, ly: Y(6) + 8 };
    const furn = function (f, c0, r0, cw, rh, solid) { R.furn.push({ k: f, cx: (1 + c0) * 8, cy: (3 + r0) * 8, cw: cw * 8, ch: rh * 8, x: X(1 + c0), y: Y(3 + r0), w: cw * 16, h: rh * 16 }); if (solid !== false) for (let v = r0; v < r0 + rh; v++) for (let u = c0; u < c0 + cw; u++) set(1 + u, 3 + v, 2); };
    if (p.kind === 'center') { furn('counter', mid - 4, 0, 8, 2); furn('pc', W - 3, 0, 2, 1); furn('plant', 0, 0, 1, 1); furn('plant', W - 1, 0, 1, 1); furn('bench', 1, H - 2, 3, 1); R.heal = { x: X(1 + mid), y: Y(5) + 9 }; R.lx = X(W - 2) + 8; R.ly = Y(H) + 8; }
    else if (p.kind === 'mart') { furn('shelf', 2, 0, 4, 2); furn('shelf', W - 6, 0, 4, 2); furn('shelf', 2, 4, 4, 1); furn('shelf', W - 6, 4, 4, 1); furn('till', 0, 2, 1, 3); furn('plant', W - 1, 0, 1, 1); }
    else if (p.kind === 'gym') { furn('arena', 3, 3, W - 6, H - 5, false); furn('statue', 1, 0, 1, 2); furn('statue', W - 2, 0, 1, 2); furn('statue', 1, H - 3, 1, 2); furn('statue', W - 2, H - 3, 1, 2); R.ly = Y(4) + 8; }
    else if (p.sty === 'shop' || p.sty === 'dept' || p.sty === 'station') { furn('shelf', 1, 0, 4, 2); furn('shelf', W - 5, 0, 4, 2); furn('till', mid + 2, 3, 1, 2); furn('plant', 0, H - 1, 1, 1); furn('bench', W - 4, H - 2, 3, 1); } // (a town's landmark, furnished as what it is: since 1.46.0)
    else if (p.sty === 'museum' || p.sty === 'tower') { for (let u = 1; u < W - 1; u += 3) furn('statue', u, 0, 1, 2); furn('statue', 1, 4, 1, 2); furn('statue', W - 2, 4, 1, 2); furn('rug', mid - 2, 3, 4, 2, false); }
    else if (p.sty === 'lab') { furn('pc', 0, 0, 2, 1); furn('pc', 3, 0, 2, 1); furn('books', W - 4, 0, 2, 1); furn('books', W - 2, 0, 2, 1); furn('table', mid + 2, 3, 3, 1); furn('plant', 0, H - 1, 1, 1); }
    else if (p.sty === 'school') { for (let r = 2; r < H - 1; r += 2) for (const u of [1, 4, W - 6, W - 3]) furn('table', u, r, 2, 1); furn('books', mid - 1, 0, 2, 1); furn('plant', W - 1, 0, 1, 1); }
    else if (p.sty === 'gate' || p.sty === 'dock') { furn('counter', mid - 3, 0, 6, 2); furn('bench', 0, H - 2, 3, 1); furn('bench', W - 3, H - 2, 3, 1); furn('plant', 0, 0, 1, 1); furn('plant', W - 1, 0, 1, 1); }
    else { furn('rug', mid - 2, 3, 4, 2, false); furn('bed', 0, 0, 2, 3); furn('books', W - 4, 0, 2, 1); furn('plant', W - 1, 0, 1, 1); furn(p.sty === 'mansion' ? 'statue' : 'tv', mid - 1, 0, p.sty === 'mansion' ? 1 : 2, p.sty === 'mansion' ? 2 : 1); furn('table', mid + 2, 3, 2, 1); }
    p.room = k; M.rooms.push(R); }
  for (let i = 0; i < M.loot.length; i++) { const L = M.loot[i]; if (L.bi == null || M.props[L.bi].room == null) continue; const R = M.rooms[M.props[L.bi].room]; L.x = R.lx; L.y = R.ly; L.room = R.i; } // a building's item ball waits inside
}
function islRoomCv(R) { // a room drawn once: floor, back wall, side and front walls with the doorway mat, furniture
  if (R.cv) return R.cv;
  const c = document.createElement('canvas'); c.width = R.w / 2; c.height = R.h / 2; const g = c.getContext('2d'), W = c.width, H = c.height, ol = '#2a2230', fw = R.W * 8, fh = R.H * 8;
  const fl = { center: ['#fbeef0', '#ffffff'], mart: ['#e3ecf7', '#ffffff'], gym: ['#9aa0ae', '#a7adbb'] }[R.kind];
  if (fl) { for (let y = 0; y < fh; y += 16) for (let x = 0; x < fw; x += 16) { g.fillStyle = ((x + y) / 16) % 2 ? fl[0] : fl[1]; g.fillRect(8 + x, 24 + y, 16, 16); } }
  else { g.fillStyle = '#c4945c'; g.fillRect(8, 24, fw, fh); g.fillStyle = '#a97a46'; for (let y = 0; y < fh; y += 8) { g.fillRect(8, 24 + y + 7, fw, 1); for (let x = (y / 8) % 2 ? 12 : 28; x < fw; x += 32) g.fillRect(8 + x, 24 + y, 1, 7); } } // wooden boards
  const face = { center: '#f6dede', mart: '#dbe6f4', gym: '#7d8394' }[R.kind] || '#efe0c2', stripe = { center: '#e8453c', mart: '#3f74d0', gym: '#c89a2a' }[R.kind] || '#c8a878';
  g.fillStyle = face; g.fillRect(8, 8, W - 16, 16); g.fillStyle = mix(face, -0.22); g.fillRect(8, 21, W - 16, 3);
  if (R.kind === 'house' || R.kind === 'center') for (let x = 22; x < W - 30; x += 40) { g.fillStyle = ol; g.fillRect(x - 1, 9, 16, 9); g.fillStyle = '#7cc4ec'; g.fillRect(x, 10, 14, 7); g.fillStyle = '#d8f2ff'; g.fillRect(x + 1, 11, 4, 2); } // windows
  g.fillStyle = stripe; g.fillRect(8, 18, W - 16, 2);
  if (R.kind === 'mart') { g.fillStyle = ol; g.fillRect(W / 2 - 17, 9, 34, 10); g.fillStyle = '#3f74d0'; g.fillRect(W / 2 - 16, 10, 32, 8); g.fillStyle = '#fff'; g.font = '900 7px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText('MART', W / 2, 17); }
  g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(8, 24, W - 16, 4); // the wall's shadow on the floor
  g.fillStyle = ol; g.fillRect(0, 0, W, 8); g.fillRect(0, 0, 8, H); g.fillRect(W - 8, 0, 8, H); g.fillRect(0, H - 8, W, 8); // wall tops
  g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(6, 8, 2, H - 16); g.fillRect(W - 8, 8, 2, H - 16); g.fillRect(8, H - 8, W - 16, 1);
  const mx = (R.ex - R.x) / 2 - 12; g.fillStyle = '#9a3a32'; g.fillRect(mx, H - 8, 24, 8); g.fillStyle = '#d0645a'; g.fillRect(mx + 2, H - 7, 20, 6); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(mx + 12, H - 2); g.lineTo(mx + 8, H - 6); g.lineTo(mx + 16, H - 6); g.closePath(); g.fill(); // the way out
  const box = function (x, y, w, h, th, top, front) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 2, y + h - 2, w, 4); g.fillStyle = ol; g.fillRect(x - 1, y - th - 1, w + 2, h + th + 2); const tp = Math.round(h * 0.45); g.fillStyle = top; g.fillRect(x, y - th, w, th + tp); g.fillStyle = front; g.fillRect(x, y + tp, w, h - tp); };
  R.furn.forEach(function (f) { const x = f.cx, y = f.cy, w = f.cw, h = f.ch;
    if (f.k === 'counter') { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 2, y + h - 2, w, 4); g.fillStyle = ol; g.fillRect(x - 1, y - 4, w + 2, h + 5); g.fillStyle = '#f4f0ea'; g.fillRect(x, y - 3, w, 7); g.fillStyle = '#fff'; g.fillRect(x, y - 3, w, 1); g.fillStyle = '#e8453c'; g.fillRect(x, y + 4, w, h - 4); g.fillStyle = '#c8352e'; g.fillRect(x, y + 4, w, 1); // a low counter: Nurse Chansey stands behind it
      g.fillStyle = ol; g.fillRect(x + 3, y - 7, 20, 7); g.fillStyle = '#5a6078'; g.fillRect(x + 4, y - 6, 18, 5); for (let k = 0; k < 3; k++) { g.fillStyle = '#ff6a5a'; g.beginPath(); g.arc(x + 8 + k * 5, y - 3.5, 1.8, 0, 6.2832); g.fill(); } // the healing machine
      g.fillStyle = '#fff'; g.fillRect(x + w / 2 - 5, y + 9, 10, 3); g.fillRect(x + w / 2 - 1.5, y + 6, 3, 9); }
    else if (f.k === 'pc') { box(x, y, w, h, 12, '#b8bcc8', '#8a8fa0'); g.fillStyle = '#7cc4ec'; g.fillRect(x + 3, y - 9, w - 6, 7); }
    else if (f.k === 'plant') { g.fillStyle = ol; g.fillRect(x + 1, y + 1, 6, 7); g.fillStyle = '#b4683a'; g.fillRect(x + 2, y + 2, 4, 5); g.fillStyle = '#3f8a3a'; g.beginPath(); g.arc(x + 4, y - 2, 5, 0, 6.2832); g.fill(); g.fillStyle = '#62b04e'; g.beginPath(); g.arc(x + 3, y - 4, 3, 0, 6.2832); g.fill(); }
    else if (f.k === 'bench') box(x, y, w, h, 3, '#c89a5a', '#8a5a34');
    else if (f.k === 'shelf') { box(x, y, w, h, 14, '#a8784a', '#8a5a34'); const cs = ['#e8453c', '#3f74d0', '#f0c030', '#5aa654', '#9a5ec0']; for (let r = 0; r < 2; r++) for (let k = 0; k * 6 + 2 < w - 2; k++) { g.fillStyle = cs[(k + r * 2) % cs.length]; g.fillRect(x + 2 + k * 6, y - 12 + r * 9, 4, 6); } }
    else if (f.k === 'till') { box(x, y, w, h, 6, '#d8dce6', '#9aa0b0'); g.fillStyle = '#3a3f52'; g.fillRect(x + 3, y - 4, 9, 6); }
    else if (f.k === 'statue') { box(x + 2, y + 4, w - 4, h - 4, 4, '#b0b4c0', '#80869a'); g.fillStyle = ol; g.beginPath(); g.arc(x + w / 2, y - 4, 7, 0, 6.2832); g.fill(); g.fillStyle = '#e8453c'; g.beginPath(); g.arc(x + w / 2, y - 4, 6, 3.1416, 6.2832); g.fill(); g.fillStyle = '#f4f0ea'; g.beginPath(); g.arc(x + w / 2, y - 4, 6, 0, 3.1416); g.fill(); g.fillStyle = ol; g.fillRect(x + w / 2 - 6, y - 5, 12, 2); }
    else if (f.k === 'arena') { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.strokeRect(x, y, w, h); g.beginPath(); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke(); g.beginPath(); g.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.18, 0, 6.2832); g.stroke(); }
    else if (f.k === 'bed') { box(x, y, w, h, 4, '#8a5a34', '#6a4024'); g.fillStyle = '#f4f0ea'; g.fillRect(x + 2, y - 2, w - 4, 6); g.fillStyle = '#5a8ad8'; g.fillRect(x + 2, y + 5, w - 4, h - 9); g.fillStyle = '#7aa6ec'; g.fillRect(x + 2, y + 5, w - 4, 2); }
    else if (f.k === 'books') { box(x, y, w, h, 14, '#a8784a', '#8a5a34'); const cs = ['#e8453c', '#3f74d0', '#f0c030', '#5aa654']; for (let k = 0; k * 3 + 2 < w - 2; k++) { g.fillStyle = cs[k % cs.length]; g.fillRect(x + 2 + k * 3, y - 11, 2, 8); } }
    else if (f.k === 'tv') { box(x, y, w, h, 8, '#3a3f52', '#2a2e3e'); g.fillStyle = '#7cc4ec'; g.fillRect(x + 2, y - 7, w - 4, 6); }
    else if (f.k === 'table') { box(x, y, w, h, 4, '#c89a5a', '#8a5a34'); g.fillStyle = '#f4f0ea'; g.fillRect(x + 4, y - 3, 4, 3); }
    else if (f.k === 'rug') { g.fillStyle = '#b8423a'; g.fillRect(x, y, w, h); g.fillStyle = '#d86a5a'; g.fillRect(x + 3, y + 3, w - 6, h - 6); g.fillStyle = '#f0c030'; g.fillRect(x + 6, y + h / 2 - 1, w - 12, 2); } });
  return (R.cv = c);
}

function islTerAt(M, x, y) { const cx = Math.floor(x / ISL_C), cy = Math.floor(y / ISL_C); return cx < 0 || cy < 0 || cx >= ISL_N || cy >= ISL_N ? TT.DEEP : M.ter[cy * ISL_N + cx]; }
function islFree(M, x, y) { return !islSol(M, x - 6, y) && !islSol(M, x + 6, y) && !islSol(M, x, y - 3) && !islSol(M, x, y + 3); } // the feet are a flat 12x6 oval
function islMove(M, e, dx, dy) { // slide along walls one axis at a time; returns true when something stopped us
  let hit = false; const ax = Math.abs(dx), ay = Math.abs(dy);
  if (dx) { if (islFree(M, e.x + dx, e.y)) e.x += dx; else if (!(ax >= ay * 2 && islNudge(M, e, dx, 0, Math.sign(dy)))) hit = true; }
  if (dy) { if (islFree(M, e.x, e.y + dy)) e.y += dy; else if (!(ay >= ax * 2 && islNudge(M, e, 0, dy, Math.sign(dx)))) hit = true; }
  return hit;
}
function islNudge(M, e, dx, dy, pref) { // (since 1.71.0) pushing nearly straight at the corner of a tree or wall: if a step of up to 5 px to one side clears it, slide that way, 1.5 px a tick. A quarter of the dead stops while walking had been such corners
  for (let o = 1; o <= 5; o++) for (let k = 0; k < 2; k++) { const sg = (pref || 1) * (k ? -1 : 1), m = Math.min(o, 1.5), nx = dy ? sg * o : 0, ny = dx ? sg * o : 0, mx = dy ? sg * m : 0, my = dx ? sg * m : 0;
    if (islFree(M, e.x + dx + nx, e.y + dy + ny) && islFree(M, e.x + mx, e.y + my)) { e.x += mx; e.y += my; return true; } }
  return false;
}
function islFreeA(M, x, y) { // the water-body version of islFree: open water is the floor, land and walls are solid (aquatic wilds only)
  const ok = function (px, py) { return islTerAt(M, px, py) <= TT.SHAL && islSol(M, px, py) !== 2; };
  return ok(x - 6, y) && ok(x + 6, y) && ok(x, y - 3) && ok(x, y + 3);
}
function islMoveA(M, e, dx, dy) { let hit = false; if (dx) { if (islFreeA(M, e.x + dx, e.y)) e.x += dx; else hit = true; } if (dy) { if (islFreeA(M, e.x, e.y + dy)) e.y += dy; else hit = true; } return hit; }
function islLand(M, rnd, x0, y0, r, tries) { // a random spot a trainer can stand on, near (x0, y0) when given
  for (let k = 0; k < (tries || 200); k++) {
    const a = rnd() * 6.2832, d = r === undefined ? 0 : Math.sqrt(rnd()) * r, x = r === undefined ? 64 + rnd() * (ISL_W - 128) : x0 + islCos(a) * d, y = r === undefined ? 64 + rnd() * (ISL_W - 128) : y0 + islSin(a) * d;
    if (islFree(M, x, y) && islFree(M, x + 10, y) && islFree(M, x - 10, y) && islFree(M, x, y - 8) && islFree(M, x, y + 8) && islTerAt(M, x, y) > TT.SHAL && islTerAt(M, x, y) !== TT.BRIDGE && islReach(M, x, y)) return { x: x, y: y }; // (dry ground: never in the water)
  }
  return null;
}
function islFlow(M, tx, ty) { // steps from every walkable cell to (tx, ty), so bots outside the circle walk round lakes and woods instead of into them
  const N = ISL_N;
  const D = new Uint16Array(N * N).fill(65535), Q = new Int32Array(N * N); let h = 0, n = 0;
  let sx = clamp(Math.floor(tx / 8), 0, N - 1), sy = clamp(Math.floor(ty / 8), 0, N - 1);
  for (let r = 0; r < 8 && !M.walk[sy * N + sx]; r++) for (let k = 0; k < 8; k++) { const x = clamp(sx + [r, -r, 0, 0, r, -r, r, -r][k], 0, N - 1), y = clamp(sy + [0, 0, r, -r, r, r, -r, -r][k], 0, N - 1); if (M.walk[y * N + x]) { sx = x; sy = y; break; } }
  D[sy * N + sx] = 0; Q[n++] = sy * N + sx;
  while (h < n) { const c = Q[h++], cx = c % N, d = D[c] + 1;
    if (cx > 0 && M.walk[c - 1] && D[c - 1] > d) { D[c - 1] = d; Q[n++] = c - 1; }
    if (cx < N - 1 && M.walk[c + 1] && D[c + 1] > d) { D[c + 1] = d; Q[n++] = c + 1; }
    if (c >= N && M.walk[c - N] && D[c - N] > d) { D[c - N] = d; Q[n++] = c - N; }
    if (c < N * (N - 1) && M.walk[c + N] && D[c + N] > d) { D[c + N] = d; Q[n++] = c + N; } }
  return D;
}
function islFlowDir(D, x, y) { // the centre of the next cell downhill on a flow field (never cutting a corner); null when already there or cut off
  const N = ISL_N, cx = clamp(Math.floor(x / 8), 1, N - 2), cy = clamp(Math.floor(y / 8), 1, N - 2), c = cy * N + cx; let best = D[c], bx = 0, by = 0;
  for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { if (!ox && !oy) continue; const v = D[c + oy * N + ox]; if (v >= best) continue; if (ox && oy && (D[c + ox] === 65535 || D[c + oy * N] === 65535)) continue; best = v; bx = ox; by = oy; }
  if (!bx && !by) return null; return { x: (cx + bx) * 8 + 4, y: (cy + by) * 8 + 4 };
}
// ---- pathfinding for the bots: A* over a 16 px grid of the island, then string-pulled down to the corners that matter (Recast/Detour's path corridor, done on our tile grid) ----
const NAV_S = 16, NAV_N = ISL_W / NAV_S, NAV_DX = [1, -1, 0, 0, 1, 1, -1, -1], NAV_DY = [0, 0, 1, -1, 1, -1, 1, -1];
let navG = null, navF = null, navP = null, navSeen = null, navHeap = null, navId = 0;
function islNavBuild(M) { const n = NAV_N, A = new Uint8Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * NAV_S + 8, y = j * NAV_S + 8; A[j * n + i] = islFree(M, x, y) && islReach(M, x, y) ? (islTerAt(M, x, y) === TT.SHAL ? 2 : 1) : 0; } M.nav = A; } // (2: shallow water, walkable but slow)
function islClear(M, x0, y0, x1, y1, dry) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); for (let i = 1; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; if (!islFree(M, x, y) || (dry && islTerAt(M, x, y) === TT.SHAL)) return false; } return true; } // a straight walk with no wall, tree or water on it (dry: and no wading, since 1.100.0)
function islNavSnap(A, x, y) { // the grid node for a spot, or the nearest open one
  const n = NAV_N, i = clamp(Math.floor(x / NAV_S), 0, n - 1), j = clamp(Math.floor(y / NAV_S), 0, n - 1); if (A[j * n + i]) return j * n + i;
  for (let r = 1; r <= 3; r++) for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) { if (Math.max(Math.abs(ox), Math.abs(oy)) !== r) continue; const a = i + ox, b = j + oy; if (a >= 0 && b >= 0 && a < n && b < n && A[b * n + a]) return b * n + a; }
  return -1;
}
function islPath(M, x0, y0, x1, y1, cap) { // the corners to walk through from (x0, y0) to (x1, y1); null when it is cut off or the search runs past cap nodes
  const A = M.nav, n = NAV_N, s = islNavSnap(A, x0, y0), g = islNavSnap(A, x1, y1); if (s < 0 || g < 0) return null;
  if (!navG) { navG = new Float32Array(n * n); navF = new Float32Array(n * n); navP = new Int32Array(n * n); navSeen = new Uint32Array(n * n); navHeap = new Int32Array(n * n * 2); }
  const op = 2 * ++navId, cl = op + 1, gx = g % n, gy = (g / n) | 0; let hn = 0, it = 0, found = s === g;
  const hOf = function (c) { const dx = Math.abs(c % n - gx), dy = Math.abs(((c / n) | 0) - gy); return dx > dy ? dx + 0.4142 * dy : dy + 0.4142 * dx; };
  const push = function (c) { let k = hn++; navHeap[k] = c; while (k > 0) { const p = (k - 1) >> 1; if (navF[navHeap[p]] <= navF[c]) break; navHeap[k] = navHeap[p]; navHeap[p] = c; k = p; } };
  const pop = function () { const top = navHeap[0], last = navHeap[--hn]; if (hn > 0) { navHeap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < hn && navF[navHeap[l]] < navF[navHeap[m]]) m = l; if (r < hn && navF[navHeap[r]] < navF[navHeap[m]]) m = r; if (m === k) break; const tmp = navHeap[k]; navHeap[k] = navHeap[m]; navHeap[m] = tmp; k = m; } } return top; };
  navSeen[s] = op; navG[s] = 0; navF[s] = hOf(s); navP[s] = -1; push(s);
  while (!found && hn > 0 && it++ < cap && hn < n * n * 2 - 8) { const c = pop(); if (navSeen[c] === cl) continue; navSeen[c] = cl; if (c === g) { found = true; break; }
    const cx = c % n, cy = (c / n) | 0;
    for (let k = 0; k < 8; k++) { const ox = NAV_DX[k], oy = NAV_DY[k], x = cx + ox, y = cy + oy; if (x < 0 || y < 0 || x >= n || y >= n) continue; const q = y * n + x; if (!A[q] || navSeen[q] === cl) continue;
      if (ox && oy && (!A[cy * n + x] || !A[y * n + cx])) continue; // never cut a corner
      const ng = navG[c] + (ox && oy ? 1.4142 : 1) * (A[q] === 2 ? 1.6 : 1); if (navSeen[q] === op && ng >= navG[q]) continue; // (wading is slow: round the shallows when that is about as short)
      navSeen[q] = op; navG[q] = ng; navF[q] = ng + hOf(q) * 1.05; navP[q] = c; push(q); } }
  if (!found) return null;
  const pts = []; if (s !== g) for (let c = g; c >= 0 && c !== s; c = navP[c]) pts.push({ x: (c % n) * NAV_S + 8, y: ((c / n) | 0) * NAV_S + 8, wet: A[c] === 2 }); pts.reverse(); pts.push({ x: x1, y: y1, wet: islTerAt(M, x1, y1) === TT.SHAL }); // (ending on the spot itself)
  const wc = [0]; for (let k = 0; k < pts.length; k++) wc.push(wc[k] + (pts[k].wet ? 1 : 0)); // (how many of the path's points so far are in the shallows)
  const out = []; let ax = x0, ay = y0, i = -1, aw = islTerAt(M, x0, y0) === TT.SHAL; // string-pull: from each corner, on to the farthest one still in plain sight (since 1.100.0 across the shallows only where the path itself wades, so the search's choice to go round them stands)
  while (i < pts.length - 1) { let j = Math.min(pts.length - 1, i + 24); while (j > i + 1 && !islClear(M, ax, ay, pts[j].x, pts[j].y, !aw && wc[j + 1] === wc[i + 1])) j--; const q = pts[j]; q.wade = aw || wc[j + 1] > wc[i + 1]; out.push(q); ax = q.x; ay = q.y; aw = q.wet; i = j; }
  return out;
}
function islReach(M, x, y) { if (!M.reach) return true; const cx = Math.floor(x / 8), cy = Math.floor(y / 8); return cx >= 0 && cy >= 0 && cx < ISL_N && cy < ISL_N && M.reach[cy * ISL_N + cx] < 65535; }
function islBakeChunk(M, ci, cj) { // one 512 px chunk of ground, a texel to 2 world px
  const c = document.createElement('canvas'); c.width = c.height = ISL_CB; const g = c.getContext('2d'); g.putImageData(islPaint(M, ci * ISL_CH, cj * ISL_CH, ISL_CB).im, 0, 0);
  return { c: c, art: true }; // (art: nothing here waits for the atlas any more)
}
function islPaint(M, X0, Y0, B) { // B x B texels of ground from (X0, Y0), painted by GRD (our own ground): a whole chunk, or since 1.112.0 the patch under a mark. The same texels either way, as each comes from its place alone (X0 and Y0 on a 16 px step, B a multiple of 8: the slow noise's grid)
  const P = 6, W = B + P * 2, N = ISL_N, im = new ImageData(B, B), bx0 = X0 >> 1, by0 = Y0 >> 1, tq = new Uint8Array(W * W);
  const warpTer = function (bx, by) { // the terrain under a texel, through a small warp so cell edges wobble instead of stepping (islWaterAt's warp)
    const wx = bx * 2 + 1, wy = by * 2 + 1, ox = 3.5 * Math.sin(wy * 0.11 + 1.7 * Math.sin(wx * 0.043)), oy = 3.5 * Math.sin(wx * 0.13 + 1.3 * Math.sin(wy * 0.051));
    const cx = Math.floor((wx + ox) / 8), cy = Math.floor((wy + oy) / 8); return cx < 0 || cy < 0 || cx >= N || cy >= N ? TT.DEEP : M.ter[cy * N + cx]; };
  const fs = GRD.fs, sx = new Float32Array(W), sy = new Float32Array(W); for (let i = 0; i < W; i++) { sx[i] = 1.7 * Math.sin(((bx0 + i - P) * 2 + 1) * 0.043); sy[i] = 1.3 * Math.sin(((by0 + i - P) * 2 + 1) * 0.051); } // (the warp's inner waves, once a row and column)
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const wx = (bx0 + x - P) * 2 + 1, wy = (by0 + y - P) * 2 + 1, cx = Math.floor((wx + 3.5 * fs(wy * 0.11 + sx[x])) / 8), cy = Math.floor((wy + 3.5 * fs(wx * 0.13 + sy[y])) / 8);
    tq[y * W + x] = cx < 0 || cy < 0 || cx >= N || cy >= N ? TT.DEEP : M.ter[cy * N + cx]; }
  const ter = function (bx, by) { const x = bx - bx0, y = by - by0; return x >= -P && y >= -P && x < B + P && y < B + P ? tq[(y + P) * W + x + P] : warpTer(bx, by); };
  const G = B / 8 + 1, mg = new Float32Array(G * G); // slow noise every 16 world px, smoothed between
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) mg[j * G + i] = M.mot((X0 + i * 16) / 80, (Y0 + j * 16) / 80, 2);
  const mot = function (x, y) { const fx = (x < 0 ? 0 : x) / 8, fy = (y < 0 ? 0 : y) / 8, i = Math.min(G - 2, fx | 0), j = Math.min(G - 2, fy | 0), u = fx - i, v = fy - j, a = mg[j * G + i], b2 = mg[j * G + i + 1], c2 = mg[(j + 1) * G + i], d2 = mg[(j + 1) * G + i + 1]; return a + (b2 - a) * u + (c2 - a) * v + (a - b2 - c2 + d2) * u * v; };
  const hv = function (wx, wy) { const fx = wx / 8 - 0.5, fy = wy / 8 - 0.5, x0 = Math.floor(fx), y0 = Math.floor(fy), u = fx - x0, v = fy - y0; // (the sea's depth, smoothed between cells)
    const at = function (cx, cy) { return cx < 0 || cy < 0 || cx >= N || cy >= N ? 0 : M.hg[cy * N + cx]; }, a = at(x0, y0), b = at(x0 + 1, y0), c3 = at(x0, y0 + 1), d3 = at(x0 + 1, y0 + 1);
    return a + (b - a) * u + (c3 - a) * v + (a - b - c3 + d3) * u * v; };
  const sol = function (bx, by) { const cx = bx >> 2, cy = by >> 2; return cx >= 0 && cy >= 0 && cx < N && cy < N && M.sol[cy * N + cx]; };
  const ts = M.tsty, sty = ts ? function (bx, by) { const cx = bx >> 2, cy = by >> 2; if (cx < 1 || cy < 1 || cx >= N - 1 || cy >= N - 1) return 0; const i = cy * N + cx; return ts[i] || ts[i - 1] || ts[i + 1] || ts[i - N] || ts[i + N]; } : null; // (a town's paving style; the warp can put paving a cell off its own)
  const c0x = X0 >> 3, c0y = Y0 >> 3, c1x = c0x + (B >> 2), c1y = c0y + (B >> 2), deco = (M.deco || []).filter(function (e) { return e.x1 >= c0x && e.x0 < c1x && e.y1 >= c0y && e.y0 < c1y; });
  GRD.paint({ B: B, P: P, X0: X0, Y0: Y0, tq: tq, d: im.data, H: islHash, ter: ter, sol: sol, mot: mot, hv: hv, sty: sty, deco: deco });
  return { im: im, tq: tq, W: W, P: P };
}
function islGround(g, M, x0, y0, x1, y1, pad) { // draw the baked chunks under the view; once the first screen is up, bake at most one a frame; pad: world px each chunk spills over its edges (the stacked view's turned ground, so no seam shows between them)
  let budget = M.warm ? 1 : 99; const art = !!artImg(ATL_URL), need = function (ch) { return !ch || (art && !ch.art); }, b0 = budget;
  const i0 = Math.floor(x0 / ISL_CH), i1 = Math.floor(x1 / ISL_CH), j0 = Math.floor(y0 / ISL_CH), j1 = Math.floor(y1 / ISL_CH);
  for (let cj = Math.max(0, j0); cj <= Math.min(ISL_NCH - 1, j1); cj++)
    for (let ci = Math.max(0, i0); ci <= Math.min(ISL_NCH - 1, i1); ci++) {
      const key = cj * ISL_NCH + ci; let ch = M.chunks[key];
      if (need(ch) && budget > 0) { budget--; ch = M.chunks[key] = islBakeChunk(M, ci, cj); }
      if (ch && g) { const p = pad || 0; g.drawImage(ch.c, ci * ISL_CH - p, cj * ISL_CH - p, ISL_CH + p * 2, ISL_CH + p * 2); } // (no g: only bake)
    }
  if (budget > 0 && M.warm) for (let cj = Math.max(0, j0 - 1); cj <= Math.min(ISL_NCH - 1, j1 + 1) && budget > 0; cj++)
    for (let ci = Math.max(0, i0 - 1); ci <= Math.min(ISL_NCH - 1, i1 + 1) && budget > 0; ci++) { const key = cj * ISL_NCH + ci; if (need(M.chunks[key])) { budget--; M.chunks[key] = islBakeChunk(M, ci, cj); } }
  M.warm = true; M.bakedNow = budget < b0;
}
function islPrebake(M) { // while nobody can see the ground move (the starter card, the airship), bake the rest of the island one chunk a frame
  if (M.bakedNow || M.allBaked) return; const art = !!artImg(ATL_URL);
  for (let key = 0; key < ISL_NCH * ISL_NCH; key++) { const ch = M.chunks[key]; if (!ch || (art && !ch.art)) { M.chunks[key] = islBakeChunk(M, key % ISL_NCH, Math.floor(key / ISL_NCH)); return; } }
  if (art) M.allBaked = true;
}
