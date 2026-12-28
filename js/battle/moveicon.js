'use strict';
// Battle: a picture of every move, cut from the effect it plays, for the move buttons and the Pokémon page.
// ===== MOVE PICTURES (since 1.135.0) =====
// The part of the move that says most about it, in the frame with the most to see, one art pixel to one of the page's, over a dithered ground in its
// type's colour lit by the art itself. As PokeRift, this game's sibling, does it. A move whose art isn't here yet has its plain button until it is; with
// ATTACK EFFECTS off nothing is fetched, so there are no pictures.
const MI_PX = 40, miC = Object.create(null), miS = Object.create(null); // miC: pictures made; miS: the best look of an effect, found once
// The parts that can stand for a move of each kind, the first it has: its own before one lent it.
const MI_ROLE = { shot: 'tsahxk', multi: 'tshxak', hex: 'tshxak', melee: 'khxatc', flurry: 'khxatc', dash: 'khxatc', beam: 'b', cone: 'tsahxk', nova: 'axzkhs', rain: 'azxkhs', erupt: 'axzkhs', air: 'xkahz', leap: 'xkahz', burrow: 'xkahz', heal: 'caxkh', power: 'caxkh', guard: 'caxkh', haste: 'caxkh', basic: 'kt' };
// Chosen by eye where that isn't the best: the part, or another move's that says it better.
const MI_PICK = { 'Earth Power': 'a', 'Hammer Arm': 'k', 'Rapid Spin': 'c', 'Leaf Tornado': 'a', Brine: 'Muddy Water.h', Tackle: 'Headbutt.h', 'Meteor Mash': 'a', 'Bolt Beak': 'h', 'Razor Leaf': 'Leaf Storm.s', Bubble: 'a', 'Rock Slide': 'Smack Down.t', 'Dragon Rush': 'Megahorn.h', 'Dragon Ascent': 'Sky Attack.h', 'Glaive Rush': 'X-Scissor.k', 'Dark Void': 'Shadow Ball.t', Astonish: 'Glare.h', 'Cross Poison': 'X-Scissor.k', 'Shadow Sneak': 'Shadow Claw.k', 'Brutal Swing': 'Slash.k', Toxic: 'Sludge Bomb.t', Sludge: 'Sludge Bomb.t', 'Phantom Force': 'Ominous Wind.h', 'Shadow Force': 'Hex.h', 'Scorching Sands': 'Lava Plume.a' };
// The frame of an effect that shows it best, and the ones shown whole at half size (a pane, a pillar, a ring).
const MI_AT = { Bite: 0, Shadow_Force_Front: 21, Crunch: 1, Fire_Fang_Fang: 2, Ice_Fang_Fang: 2, Iron_Head: 3, Megahorn_Front: 1, Head_Smash_Front: 7, Fire_Column_Ranger: 2, Rock_Slide_Front: 12, Dragon_Rush_Front: 1, Earth_Power_Front: 6, Screen_RSE_Yellow: 1, Screen_RSE_Blue: 1, Earthquake_Ranger: 8, Hammer_Arm_Fist: 10, Cross_Poison: 5, Metal_Claw: 3 }, MI_HALF = /^(Screen_RSE_|Fire_Column_|Earthquake_Ranger|Mega_Background)/, MI_DULL = /^(Smoke|Puff)_/;
function miShape(L) { return L.map(function (E) { return MFX_F[E.f].n; }).join('+'); }
// What stands for mv: { L: its effects, r: which part, key }, or null. no: looks already on the other buttons, to stay clear of.
function miOf(mv, no) {
  const c = [], dull = [], add = function (r, L) { if (L && L.length && !MFX_F[L[0].f].b) (MI_DULL.test(MFX_F[L[0].f].n) ? dull : c).push({ L: L, r: r, key: r + L.map(function (E) { return E.f + '.' + E.s; }).join() + ':' + mv.t }); };
  if (mv.basic) { const B = MDB[mv.t]; add('k', mv.far ? B.t : B.k); add('t', B.t); } else {
    const P = mdOf(mv), k = mv.k, rs = MI_ROLE[k] || 'caxkh', K = MI_PICK[mv.n], q = K && K.split('.'); if (P) {
      if (K) add(q[q.length - 1], q[1] ? (MDM[q[0]] || {})[q[1]] : P[K]);
      if (rs === 'b') add('r', P.run || [MD_GATHER[mv.t]]); for (let i = 0; i < rs.length; i++) if (rs[i] !== 'b') add(rs[i], P[rs[i]]); add('t', P.fly); add('a', P.fill || P.pour); 'hxkac'.split('').forEach(function (r) { add(r, P[r]); }); }
    else { const f = MD_FAM[k]; if (f === 'b') add('r', [MD_GATHER[mv.t]]); else if (f) add('t', mdLend(mv.t, f, f === 's' ? 'ts' : 'axh', 64)); add('k', MDB[mv.t].k); add('t', MDB[mv.t].t); } } // (a crossover fighter's own moves: their type's)
  const L = c.length ? c : dull; return L.find(function (x) { return no.indexOf(miShape(x.L)) < 0; }) || L[0] || null; }
function miBlit(g, E, fr, x, y, a) { // as mdBlit (js/battle/attacks.js), a pixel to a pixel, wherever the arena's camera is
  const im = mfxImg(E.f), v = MFX_F[E.f].v, w = v[0], h = v[1], k = v[2]; if (E.d >= 0) a = 1.5708 + E.d * 0.7854; const q = mdDir(a); let row = 0, r = 0, m = false;
  if (k === 1) r = a - 1.5708; else if (k === 2) { row = q & 1; r = a - 1.5708 - row * 0.7854; } else if (k === 3) { row = q <= 4 ? q : 8 - q; m = q > 4; } else if (k === 4) row = q; else if (k === 5) m = q > 4;
  const n = ((Math.round(r / 0.3927) % 16) + 16) % 16, c = n ? mdTurned(E.f, im, fr, row, w, h, n) : im, W = n ? c.width : w, H = n ? c.height : h; g.save(); g.translate(Math.round(x), Math.round(y)); if (m) g.scale(-1, 1); g.drawImage(c, n ? 0 : fr * w, n ? 0 : row * h, W, H, -(W >> 1), -(H >> 1), W, H); g.restore(); }
function miRope(g, C, mv) { const L = bmLook(mv), im = bmStrip(L[0], L[1], 9, 0); g.save(); g.translate(C, C); g.rotate(-0.7854); g.drawImage(im, 4, 0, 88, im.height, -44, -(im.height >> 1), 88, im.height); g.restore(); } // a beam: the same light as in the match, corner to corner
// The art of I alone: { c: a canvas, x, y: where its best 40 by 40 are, w, h: how big it is, l: how light }, or null.
function miArt(I, mv) {
  const key = I.key + (I.r === 'r' ? mv.n : ''); if (miS[key] !== undefined) return miS[key]; const N = MI_PX, rope = I.r === 'r', F0 = MFX_F[I.L[I.L.length - 1].f], wide = mdWide(I.L), z = MI_HALF.test(F0.n) ? 0.5 : 1, k = document.createElement('canvas');
  let W = 64; if (!rope) I.L.forEach(function (E) { const v = MFX_F[E.f].v, q = Math.max(v[0], v[1]) * (v[2] === 1 ? 1.45 : 1) * z; W = Math.max(W, Math.min(160, Math.ceil((q + (q <= 20 ? 40 : q <= 48 ? 24 : 4)) / 4) * 4)); });
  k.width = k.height = W; const g = k.getContext('2d', { willReadFrequently: true }), C = W / 2 / z; let three = !rope && wide <= 20, n = 1, best = null; I.L.forEach(function (E) { n = Math.max(n, E.n * E.ft); });
  const draw = function (t, w) { // t ticks in, small pieces in threes, w apart
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W); g.setTransform(z, 0, 0, z, 0, 0); g.imageSmoothingEnabled = z < 1; if (rope) miRope(g, C, mv);
    const one = function (E, x, y, q) { const F = MFX_F[E.f]; miBlit(g, E, E.s + Math.floor(q / E.ft) % E.n, x, y, F.v[2] === 1 ? 0 : /^(Bite|Crunch)$/.test(F.n) ? 1.5708 : -0.7854); };
    if (rope) { const d = wide < 20 ? 24 : 26; for (let i = 0; i < 3; i++) { const E = I.L[i % I.L.length]; if (wide < 20 || i !== 1) one(E, C + (i - 1) * d, C - (i - 1) * d, t + i * 3 * E.ft); } }
    else if (three) [[-1, 0.75], [1, 0.1], [0.05, -0.9]].forEach(function (s, i) { const E = I.L[i % I.L.length]; one(E, C + s[0] * w, C + s[1] * w, t + i * E.ft); }); else I.L.forEach(function (E) { one(E, C, C, t); }); };
  const see = function (t, w) { draw(t, w); return miSee(g.getImageData(0, 0, W, W).data, W, N); }, E0 = I.L[I.L.length - 1], at = MI_AT[F0.n], st0 = E0.ft * Math.max(1, Math.ceil(n / E0.ft / 14)), sp = clamp(wide * 0.8, 10, 22);
  if (at !== undefined) { best = see(at * E0.ft, sp); if (best) best.t = at * E0.ft; } else for (let t = 0; t < n; t += st0) { const w = see(t, sp); if (w && (!best || w.s > best.s)) { best = w; best.t = t; } }
  if (!best) return miS[key] = null; let w = sp; if (!three && !rope && Math.max(best.w, best.h) < 21) { three = true; w = Math.max(best.w, best.h) * 0.95; best = Object.assign(see(best.t, w), { t: best.t }); }
  if (rope) best.x = best.y = (W - N) / 2; draw(best.t, w); best.c = k; return miS[key] = best; }
// How much there is to see in a frame (detail over flat colour, and most of it within N x N), and the N x N that shows most.
function miSee(D, W, N) {
  const row = new Float32Array((W + 1) * (W + 1)), L = function (i) { return D[i + 3] > 40 ? D[i] * 0.3 + D[i + 1] * 0.59 + D[i + 2] * 0.11 : 30; }; let x0 = W, x1 = -1, y0 = W, y1 = -1, lum = 0, cnt = 0;
  for (let y = 0; y < W; y++) { let q = 0; for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (D[i + 3] > 40) { const M = Math.max(D[i], D[i + 1], D[i + 2]), m = Math.min(D[i], D[i + 1], D[i + 2]), l = L(i), k = Math.max(x ? Math.abs(l - L(i - 4)) : 0, y ? Math.abs(l - L(i - W * 4)) : 0); q += 0.2 + (M - m) / 255 * 0.35 + Math.min(1, k / 80); lum += l; cnt++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = y; } row[(y + 1) * (W + 1) + x + 1] = row[y * (W + 1) + x + 1] + q; } }
  if (!cnt) return null; const sum = function (x, y) { return row[(y + N) * (W + 1) + x + N] - row[y * (W + 1) + x + N] - row[(y + N) * (W + 1) + x] + row[y * (W + 1) + x]; }, span = function (a, b) { if (b - a + 1 <= N) { const v = clamp(Math.round((a + b + 1 - N) / 2), 0, W - N); return [v, v]; } return [Math.max(0, a), Math.min(W - N, b + 1 - N)]; }, X = span(x0, x1), Y = span(y0, y1), mx = (x0 + x1 + 1 - N) / 2, my = (y0 + y1 + 1 - N) / 2, tot = row[(W + 1) * (W + 1) - 1]; let b = null, bs = -1;
  for (let y = Y[0]; y <= Y[1]; y += 2) for (let x = X[0]; x <= X[1]; x += 2) { const q = sum(x, y), v = q * (1 - 0.006 * (Math.abs(x - mx) + Math.abs(y - my))); if (v > bs) { bs = v; b = { s: v * Math.pow(q / tot, 0.7), x: x, y: y, w: x1 - x0 + 1, h: y1 - y0 + 1, l: lum / cnt }; } }
  return b; }
// The picture W by H, its art's middle at (cx, cy): the ground lit from there and by the art; dark art goes over a lighter ground.
function miKey(I, mv, W, H, cx, cy) { return I.key + (I.r === 'r' ? mv.n : '') + (mv.ult ? 'u' : '') + [W, H, cx, cy].join(); }
function miPic(I, mv, W, H, cx, cy) {
  const key = miKey(I, mv, W, H, cx, cy); if (miC[key]) return miC[key]; const A = I.art || miArt(I, mv); if (!A) return null; const N = MI_PX, k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d', { willReadFrequently: true }), S0 = 30;
  const X = Math.round(A.x + N / 2), Y = Math.round(A.y + N / 2); g.save(); g.beginPath(); g.rect(cx - S0, 0, S0 * 2, H); g.clip(); g.drawImage(A.c, cx - X, cy - Y); g.restore(); const D = g.getImageData(0, 0, W, H), a = D.data, lit = A.l < 70, near = new Uint8Array(W * H), T = (mv.rgb || TRGB[mv.t]).split(',').map(Number);
  for (let i = 0; i < W * H; i++) if (a[i * 4 + 3] > 40) near[i] = 6; for (let q = 5; q > 0; q--) for (let i = 0; i < W * H; i++) if (!near[i] && ((i % W && near[i - 1] === q + 1) || ((i + 1) % W && near[i + 1] === q + 1) || near[i - W] === q + 1 || near[i + W] === q + 1)) near[i] = q;
  const G = [0.32, 0.43, 0.55, 0.68, 0.82].map(function (m) { return T.map(function (v) { return Math.min(240, (v * 0.9 + 12) * m * (lit ? 1.25 : 1) + (lit ? 26 : 8)); }); });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = y * W + x, i = j * 4, dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy) / N, ray = mv.ult ? ((Math.floor((Math.atan2(dy, dx) / Math.PI + 1) * 6 + 0.25) & 1) ? 0.95 : -0.75) * Math.min(1, d * 3.4) : 0, edge = Math.max(0, (Math.abs(dx) - S0 + 8) / 8), al = Math.pow(a[i + 3] / 255, 0.6) * (edge > 0 && VS_B[(y & 3) << 2 | x & 3] / 16 < edge ? 0 : 1), q = clamp(2.5 - Math.min(d, 0.9) * 3 + near[j] * 0.34 + ray + (VS_B[(y & 3) << 2 | x & 3] / 16 - 0.5) * 0.9, 0, 4) | 0; for (let c = 0; c < 3; c++) a[i + c] = a[i + c] * al + G[q][c] * (1 - al); a[i + 3] = 255; }
  g.putImageData(D, 0, 0); miC[key] = k; return k; }
function miHop(dex) { // DODGE: the fighter itself in mid-hop, two paler ones behind it
  const set = scGet(dex, true); if (!set || !set.an) return null; const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }), a = scAnim(set, 'Hop'), t = (a.tot || 20) * 0.4, y = 78, one = function (x, al, w) { g.globalAlpha = al; scDraw(g, set, 'Hop', t, 2, x, y, 1, w); }; g.imageSmoothingEnabled = false; one(68, 1, null); const B = miSee(g.getImageData(0, 0, N, N).data, N, MI_PX); if (!B) return null; g.clearRect(0, 0, N, N);
  one(52, 0.4, 'rgba(120,200,255,.9)'); one(60, 0.7, 'rgba(150,215,255,.75)'); one(68, 1, null); g.globalAlpha = 1; B.c = c; B.x -= 4; B.l = 200; return B; }
// They are made one at a time, so that a switch never costs a slow phone a frame; and a match's teammates' ahead of time.
const miQ = []; let miRunT = 0;
function miJob(f) { miQ.push(f); if (!miRunT) miRunT = setTimeout(miRun, 0); }
function miRun() { const f = miQ.shift(); if (f) f(); miRunT = miQ.length ? setTimeout(miRun, 24) : 0; }
function miW(b, how) { // how wide and high it is; a battle button's is kept, as asking makes the browser lay the page out again
  const at = vw + 'x' + vh + '.' + dpr + document.documentElement.className; if (how === 'btn' && b.miAt === at) return b.miWH; const r = [b.clientWidth, b.clientHeight]; if (r[0]) { b.miAt = at; b.miWH = r; } return r; }
function miBox(b, mv, how) { const r = miW(b, how), w = r[0], h = r[1] - (how === 'btn' ? 7 : 0), wide = how === 'row' || !!mv.ult || w >= 128; return !w ? null : { w: how === 'row' || mv.ult ? 52 : w, h: h, wide: wide, x: wide ? 27 : w >> 1, y: wide ? h >> 1 : 16 }; }
function miIn(I, mv) { return mv.dodge ? !!(I.art = I.art || miHop(mv.dodge)) : mdIn(I.L); }
function miFor(mv, no) { const I = mv.dodge ? { key: 'dodge' + mv.dodge, r: '', L: [] } : miOf(mv, no); if (I && !mv.dodge) no.push(miShape(I.L)); return I; }
function miExtra(m) { return [m.ultMv, { basic: true, t: m.ty[0], far: !(m.es[1] > m.es[3] * 1.05) }, { dodge: m.dex, rgb: '90,176,232' }]; } // what goes on ULTIMATE, ATTACK and DODGE
function miWarm(P, late) { // the rest of the team's, once their art is in
  if (!mdOn()) return; P.team.forEach(function (T, i) { if (i === P.act) return; const no = [], M = T.m.mv.map(function (id) { return MOVES[id]; }).concat(miExtra(T.m)); M.forEach(function (mv, k) { const I = miFor(mv, k > 4 ? [] : no), B = $(k === M.length - 3 ? 'ult' : k === M.length - 2 ? 'basic' : k === M.length - 1 ? 'dodge' : 'm' + k); if (I && B) miJob(function () { if (!S || S.pl[0] !== P || !miIn(I, mv)) return; const q = miBox(B, mv, 'btn'); if (q) miPic(I, mv, q.w, q.h, q.x, q.y); }); }); }); if (!late) setTimeout(function () { if (S && S.pl[0] === P) miWarm(P, true); }, 9000); }
// Puts mv's picture on the element b, under what it says, now or once its art is here. how: 'btn' a battle button, 'row' a line of the Pokémon page.
function miHang(b, mv, no, how) {
  const old = b.querySelector('.mico'); if (old) old.remove(); b.classList.remove('pic', 'pw'); b.miOn = false; if (!mdOn()) return; const I = miFor(mv, no); if (!I) return; const c = document.createElement('canvas'); c.className = 'mico'; c.setAttribute('aria-hidden', 'true'); let n = 0;
  if (how === 'row') b.classList.add('pic'); /* (its words wrap in what the picture leaves, before it is measured) */
  const put = function () { if (b.miNow !== c || (n && !b.isConnected)) return; const q = miBox(b, mv, how), P = q && miPic(I, mv, q.w, q.h, q.x, q.y); if (!q) { again(); return; } if (!P) return;
    c.width = q.w; c.height = q.h; c.style.width = q.w + 'px'; c.style.height = q.h + 'px'; c.getContext('2d').drawImage(P, 0, 0); b.insertBefore(c, mv.ult && how === 'btn' ? b.children[1] || null : b.firstChild); b.miOn = true; b.classList.add('pic'); if (how === 'btn') b.classList.toggle('pw', q.wide); if (b.miFit) b.miFit(q.wide); };
  const again = function () { if (++n < 60) setTimeout(go, n < 10 ? 150 : 700); }, go = function () { if (b.miNow !== c || (n && !b.isConnected)) return; if (!miIn(I, mv)) { if (!n) I.L.forEach(function (E) { const i = mfxQ.indexOf(E.f); if (i > 0) { mfxQ.splice(i, 1); mfxQ.unshift(E.f); } }); /* (ahead of the rest of the match's art) */ again(); return; } const q = miBox(b, mv, how); if (q && miC[miKey(I, mv, q.w, q.h, q.x, q.y)]) put(); else miJob(put); };
  b.miNow = c; go(); }
