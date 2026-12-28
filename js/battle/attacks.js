'use strict';
// Battle: the moves as Pokémon Mystery Dungeon draws them: jaws for Bite, a ring of leaves for Leaf Storm, a bolt for Thunder.
// ===== AUTHENTIC ATTACKS (since 1.133.0; looks only) =====
// The Pokémon are Mystery Dungeon's own sprites, and so are their moves' effects. js/core/movefx.js has played them since 1.90, but a
// third of the moves borrowed another's, a beam was its pieces in a row, and every piece was drawn a third larger than a pixel and turned
// any which way. This is Battle's own way with them, from PokeRift: each move has its own art (js/battle/attackart.js), drawn in the same
// pixels as the fighters; a blow's jaws close on whoever is bitten; a blast fills from the middle out; a spray is thrown in waves; an
// Ultimate throws three shots winding round each other; a beam is light that runs (js/battle/beams.js); and basic attacks have art too.
// The files are loaded and kept by js/core/movefx.js (mfxImg), as before. Where one isn't in yet, the older drawing plays (dfx...), and
// under that the drawn effects, so nothing is ever missing. MOVE ART: CLASSIC turns all of it off. Nothing here changes a match.
const MD_SC = 1.3, MD_MOST = 130; // world px to a pixel of the art, before it is made a whole number of screen pixels (as big as the fighters' own); the most effects at a time
const MDN = {}, MDM = {}; // a file's number by name; a move's parts by name
MD_MORE.split('|').forEach(function (s) { const q = s.split(':'); MFX_F.push({ n: q[0], b: q[1] === 'b', v: q[2].split(',').map(Number) }); }); MFX_F.forEach(function (F, i) { MDN[F.n] = i; });
// An effect: { f: its file, ft: ticks a frame, s, n: first frame and how many, d: a facing it keeps, u: behind the Pokémon, h: how high, v: how fast it rises (art pixels, a tick) }
function mdEff(s) {
  const q = s.split('/'), f = MDN[q[0]], F = MFX_F[f], n = F.b ? F.v[0] : F.v[3], E = { f: f, ft: +q[1], s: 0, n: n, d: -1, u: false, h: 0, v: 0 };
  for (let i = 2; i < q.length; i++) { const c = q[i][0], v = +q[i].slice(1); if (c === 'd') E.d = v; else if (c === 'u') E.u = true; else if (c === 'h') E.h = v; else if (c === 'v') E.v = v / 60; else { const r = q[i].split('-'); E.s = Math.min(+r[0], n - 1); E.n = Math.max(1, Math.min(+r[1], n - 1) - E.s + 1); } }
  return E; }
function mdRow(s) { const o = {}; s.split('; ').forEach(function (r) { o[r[0]] = r.slice(2).split(', ').map(mdEff); }); return o; }
MD_MOVES.trim().split('\n').forEach(function (l) { const k = l.indexOf(': '); MDM[l.slice(0, k)] = mdRow(l.slice(k + 2)); });
const MDB = MD_BASIC.trim().split('\n').map(function (l) { return mdRow(l.slice(l.indexOf(': ') + 2)); }); // by type
const MD_HIT = mdEff('Hit_Neutral/4/1-9'), MD_SUP = mdEff('Hit_Super_Effective/4/1-4'), MD_TICK = mdEff('Hit_Neutral/3/1-9'); // the spark of any blow, of a super effective one, and of each tick of a beam (without the balls of light they begin and end with: on a Pokémon that flashes white one looked like an eye, and the other hid it)
const MD_LIT = [0.5, 0.7, 0.4, 0.8, 0.15, 0.15, 0.6, 0.8, 0.5, 1, 0.8, 0.8, 1, 1, 0.8, 1, 0.5, 0.9]; // how much light each type's attacks give: rock and earth next to none
const MD_GATHER = mdTypes('Circle_Small_', '_In/2', 'White Yellow White Purple Yellow Yellow Green Purple White Yellow Blue Green Yellow Pink Blue Purple Purple Pink'), MD_PUFF = mdTypes('Puff_', '/2', 'White Red White Purple Brown Brown Green Black White Red Blue Green Yellow Pink Blue Purple Black Pink'); // by type: what gathers as a beam is readied, and what a shot with no burst of its own breaks into
function mdTypes(a, b, L) { return L.split(' ').map(function (c) { return mdEff(a + c + b); }); }
function mdOn() { return mfxOn(); }
function mdIn(L) { if (!L) return false; let ok = true; for (let i = 0; i < L.length; i++) if (!mfxImg(L[i].f)) ok = false; return ok; } // all of it is here (what isn't is asked for)
function mdWant(L) { if (L) L.forEach(function (E) { mfxImg(E.f); }); }

// ----- which effect a move plays for each part -----
const MD_FAM = { shot: 's', multi: 's', hex: 's', beam: 'b', cone: 'c', nova: 'n', rain: 'n', erupt: 'n', air: 'n', leap: 'n', burrow: 'n' }, mdLent = {}, mdParts = {};
const MD_OWN = { Bonemerang: 1, 'Bone Rush': 1, Electroweb: 1, Snarl: 1, Uproar: 1, 'Struggle Bug': 1, 'Razor Wind': 1, 'Alluring Voice': 1, 'Secret Power': 1, Barrage: 1 }; // too much their own move's to lend (a bone, a web, notes)
function mdWide(L) { let w = 0; for (let i = 0; i < L.length; i++) w = Math.max(w, MFX_F[L[i].f].b ? 32 : MFX_F[L[i].f].v[0]); return w; } // in art pixels
function mdLend(ty, fam, parts, most) { // art of the same type from another move of the kind, for a move with none for that part; no wider than most
  const key = ty + fam + parts; if (key in mdLent) return mdLent[key]; let R = null;
  for (let j = 0; j < parts.length && !R; j++) for (let i = 0; i < MOVES.length && !R; i++) { const m = MOVES[i], M = m && MDM[m.n]; if (M && m.t === ty && !MD_OWN[m.n] && fam.indexOf(MD_FAM[m.k] || '-') >= 0 && M[parts[j]] && mdWide(M[parts[j]]) <= most) R = M[parts[j]]; }
  return mdLent[key] = R; }
// Everything move mv can play, by part, worked out once: its own, then what it borrows. fly: a shot; run: along a beam; pour: out of a
// spray (thrown, or set down all over it); fill: all over a blast. k: the kind it is used as, when that isn't its own (Stone Edge is a
// shot, and as an Ultimate a row of eruptions).
function mdOf(mv, k) {
  const key = mv.n + '|' + (k = k || mv.k); let P = mdParts[key]; if (P !== undefined) return P; const M = MDM[mv.n]; if (!M) return mdParts[key] = null;
  P = Object.assign({}, M); const f = MD_FAM[k], slim = function (L, w) { return L && mdWide(L) <= w ? L : null; };
  if (f === 's' && !P.x && !P.h && !P.z) P.x = [MD_PUFF[mv.t]];
  if (f === 's') P.fly = M.t || slim(M.s, 48) || slim(M.a, 40) || mdLend(mv.t, 's', 'ts', 48) || M.a;
  if (f === 'b') { delete P.b; P.run = mv.n === 'Hyper Beam' ? null : slim(M.s, 64) || M.t || slim(M.a, 72) || mdLend(mv.t, 'b', 'st', 64) || mdLend(mv.t, 's', 'ts', 48); } // (the two that have a sheet of their own, a flat bar, do without it; Hyper Beam is nothing but light)
  if (k === 'dash' && P.a && !P.k && !P.h && !P.x) P.h = P.a;
  if (f === 'c') { P.pour = M.s || M.t; P.thrown = !!P.pour; P.pour = P.pour || M.a || M.h || mdLend(mv.t, 'cn', 'sa', 80); if (P.pour && mdWide(P.pour) < 24) P.thrown = true; if (/^(Wave_Circle|Bubble)/.test(MFX_F[P.pour ? P.pour[0].f : 0].n)) P.thrown = true; } // (small things are thrown, however it has them; so are bubbles and rings of sound)
  if (f === 'n') P.fill = M.a || (M.x || M.z || M.k ? null : slim(M.s, 96) || M.h || mdLend(mv.t, 'cn', 'a', 80));
  return mdParts[key] = P; }
function mdNeed(mv, k) { const P = mdOf(mv, k); if (!P) return; for (const r in P) if (Array.isArray(P[r])) mdWant(P[r]); if ((k || mv.k) === 'beam') mdWant([MD_GATHER[mv.t]]); }
function mdWantMons(dexes) { // the art of what these Pokémon can do, ahead of a match
  if (!mdOn()) return; mdWant([MD_HIT, MD_SUP]); dexes.forEach(function (d) { const m = monOf(d); if (!m || pfxX(d)) return; mbParts(m).forEach(mdWant); m.mv.forEach(function (i) { mdNeed(MOVES[i]); }); if (m.ultMv) mdNeed(m.ultMv); }); }

// ----- playing them -----
// One playing: { E, x, y (on the ground), up (world px off it), a: the way it faces, t0, L: how long, pi: the fighter it stays on, dx: in
// which form, run: only while it charges, vx, vy, col: a bolt, ty: the type whose light it gives, arc: how high it is thrown, fl: mirrored, u: behind the fighters }
// mdNow: what is falling this frame (mdFall).
function mdLight(x, y, r, ty, a) { light(x, y, r, TRGB[ty], a * MD_LIT[ty]); }
const mdFx = [], mdNow = [], mdGap = new Map(), mdW = [null, null]; let mdK = MD_SC, mdV = [0, 0, 0, 0]; // mdW: each fighter's wind-up, to know a new one by
function mdStop() { mdFx.length = 0; mdGap.clear(); mdW[0] = mdW[1] = null; }
// Play effect E at (x, y). o: late (ticks before it starts), up, pi, run, vx, vy, L, col, ty, arc, fl. False if its file isn't in.
function mdAdd(E, x, y, a, o) {
  if (!mfxImg(E.f)) return false; if (mdFx.length >= MD_MOST) return true; o = o || {}; const n = E.n * E.ft; // (a still is held for 24 ticks, and one of a few frames goes round for 10 at least, as the games hold them)
  mdFx.push({ E: E, x: x, y: y, up: o.up === undefined ? 10 : o.up, a: a || 0, t0: S.t + (o.late || 0), L: o.L || (n >= 10 ? n : E.n === 1 ? 24 : n * Math.ceil(10 / n)), pi: o.pi, dx: o.pi === undefined ? 0 : act(S.pl[o.pi]).m.dex, run: !!o.run, vx: o.vx || 0, vy: o.vy || 0, col: !!o.col, ty: o.ty, arc: o.arc || 0, fl: !!o.fl, u: o.u === undefined ? E.u : o.u }); return true; }
function mdPlay(L, x, y, a, o) { let ok = false; if (L) for (let i = 0; i < L.length; i++) ok = mdAdd(L[i], x, y, a, o) || ok; return ok; }
function mdNext(L, i) { return L.length > 1 && mdWide(L) <= 24 ? [L[i % L.length]] : L; } // small pieces come one kind, then the next; big ones are the back and the front of one thing
function mdLong(L) { let n = 0; if (L) for (let i = 0; i < L.length; i++) n = Math.max(n, L[i].n * L[i].ft); return n; }
function mdOnce(k, gap) { if (mdGap.get(k) > S.t) return false; if (mdGap.size > 200) mdGap.clear(); mdGap.set(k, S.t + gap); return true; }
// Those behind the fighters (under), or those over them. (Drawn on the screen itself, in the fighters' own pixels.)
function mdDraw(under) {
  if (!under) mdW[0] = S.pl[0].cast ? mdW[0] : null, mdW[1] = S.pl[1].cast ? mdW[1] : null; if (!mdFx.length && !mdNow.length) return; const T = S.t, sm = ctx.imageSmoothingEnabled; mdK = bxSc(MD_SC); mdV = spView(); ctx.imageSmoothingEnabled = false; let j = 0;
  for (let i = 0; i < mdFx.length; i++) { const e = mdFx[i], q = T - e.t0; if (q >= e.L || q < -200 || (e.pi !== undefined && !mdStay(e))) continue; mdFx[j++] = e; if (e.u === under && q >= 0) mdItem(e, q); }
  mdFx.length = j; if (!under) { for (let i = 0; i < mdNow.length; i++) mdItem(mdNow[i], 0); mdNow.length = 0; } ctx.imageSmoothingEnabled = sm; }
function mdStay(e) { const P = S.pl[e.pi]; if (P.koT > 0 || act(P).m.dex !== e.dx || wtHid(e.pi) || (e.run && !P.dash)) return false; e.x = P.x; e.y = P.y - zOf(P); return true; }
function mdItem(e, q) {
  const E = e.E, F = MFX_F[E.f], x = e.x + e.vx * q, y = e.y + e.vy * q - e.up - (E.h + E.v * q + (e.arc ? e.arc * 4 * q / e.L * (1 - q / e.L) : 0)) * mdK, f = E.s + Math.floor(q / E.ft) % E.n; if (x < mdV[0] - 200 || x > mdV[2] + 200 || y < mdV[1] - 200 || y > mdV[3] + 340) return;
  if (e.ty !== undefined) mdLight(x, e.y + e.vy * q, 50 + Math.min(70, F.v[0]), e.ty, 0.26 * Math.min(1, (e.L - q) / 8)); if (e.col) mdBolt(E.f, f, x, y); else mdBlit(ctx, E.f, f, x, y, e.a, E.d, e.fl); }
function mdDir(a) { return ((Math.round((a - 1.5708) / 0.7854) % 8) + 8) % 8; } // an angle as the games' eight facings: 0 down, then clockwise
// One frame about (x, y), facing a as its sheet has it: drawn once (0), drawn downwards and turned (1), down and down-left (2), five
// facings with the rest mirrored (3), all eight (4), or one mirrored (5). Turned in sixteenths, pixel by pixel, so it keeps to the grid.
function mdBlit(g, f, fr, x, y, a, d, fl) {
  const im = mfxImg(f); if (!im) return; const v = MFX_F[f].v, w = v[0], h = v[1], k = v[2], K = mdK; if (d >= 0) a = 1.5708 + d * 0.7854; const q = mdDir(a); let row = 0, r = 0, m = false;
  if (k === 1) r = a - 1.5708; else if (k === 2) { row = q & 1; r = a - 1.5708 - row * 0.7854; } else if (k === 3) { row = q <= 4 ? q : 8 - q; m = q > 4; } else if (k === 4) row = q; else if (k === 5) m = q > 4; if (fl) m = !m;
  const X = bxOn(x), Y = bxOn(y), n = ((Math.round(r / 0.3927) % 16) + 16) % 16, c = n ? mdTurned(f, im, fr, row, w, h, n) : im, W = n ? c.width : w, H = n ? c.height : h, sx = n ? 0 : fr * w, sy = n ? 0 : row * h;
  if (!m) { g.drawImage(c, sx, sy, W, H, X - (W >> 1) * K, Y - (H >> 1) * K, W * K, H * K); return; }
  g.save(); g.translate(X, Y); g.scale(-1, 1); g.drawImage(c, sx, sy, W, H, -(W >> 1) * K, -(H >> 1) * K, W * K, H * K); g.restore(); }
const mdSpin = new Map(); // frames turned by so many sixteenths of a round
function mdTurned(f, im, fr, row, w, h, n) {
  const key = ((f * 128 + fr) * 8 + row) * 16 + n; let c = mdSpin.get(key); if (c) return c; if (mdSpin.size > 500) mdSpin.delete(mdSpin.keys().next().value); const s = n % 4 ? Math.ceil(Math.hypot(w, h) / 2) * 2 : Math.max(w, h); c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(s / 2, s / 2); g.rotate(n * 0.3926991); g.drawImage(im, fr * w, row * h, w, h, -w / 2, -h / 2, w, h); mdSpin.set(key, c); return c; }
// A beam's sheet as a bolt: its head where it strikes, its body standing up from there, out of the top of the picture.
function mdBolt(f, fr, x, y) {
  const im = mfxImg(f); if (!im) return; const v = MFX_F[f].v, K = mdK, X = bxOn(x), Y = bxOn(y), H = 170, top = v[2] > 1 ? -(v[2] >> 1) : 0;
  if (v[4] <= 1) ctx.drawImage(im, fr * v[3], v[2], v[3], 1, X - (v[3] >> 1) * K, Y + (top - H) * K, v[3] * K, H * K); else for (let q = 0; q < H; q += v[4]) { const h = Math.min(v[4], H - q); ctx.drawImage(im, fr * v[3], v[2] + v[4] - h, v[3], h, X - (v[3] >> 1) * K, Y + (top - q - h) * K, v[3] * K, h * K); }
  if (v[1] > 1) ctx.drawImage(im, fr * v[1], 0, v[1], v[2], X - (v[1] >> 1) * K, Y - (v[2] >> 1) * K, v[1] * K, v[2] * K); }

// ----- what each thing in a fight plays (match.js and draw.js ask here first; false: draw it as before) -----
const MD_SELF = { heal: 1, guard: 1, haste: 1, power: 1 }, MD_ONE = /^(Sleep|Emote|Print|Circle|Slash|Stat_\w+_Ring)/;
function mdSelf(L, pi, a, o) { // on the user itself: small ones (a sparkle, a note, a rising line) come up all round it, one after another
  const P = S.pl[pi]; let ok = false; for (let i = 0; i < L.length; i++) { const E = L[i], F = MFX_F[E.f], w = F.b ? 99 : F.v[0], n = E.u || w > 32 ? 1 : w > 24 ? 3 : w > 16 ? 4 : 6;
    if (n === 1 || MD_ONE.test(F.n)) { ok = mdAdd(E, P.x, P.y, a, Object.assign({ pi: pi, up: 16 }, o)) || ok; continue; }
    for (let j = 0; j < n; j++) { const q = j * 2.4 + i; ok = mdAdd(E, P.x + Math.cos(q) * 24, P.y + 2 + Math.sin(q) * 12, a, Object.assign({ late: j * 5 }, o)) || ok; } } return ok; }
// An area's effects, over a blast R wide about (x, y): from the middle out, each ring of them a moment after the last.
function mdTall(L) { const v = MFX_F[L[0].f].v; return !MFX_F[L[0].f].b && v[1] > 60 && v[1] > v[0] * 1.3; } // a spout, a pillar of flame
function mdFill(L, x, y, R, most, ty) {
  if (/^Smoke/.test(MFX_F[L[0].f].n)) { for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.4; mdPlay(L, x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.42, a, { vx: Math.cos(a) * R * 0.014, vy: Math.sin(a) * R * 0.009, late: i & 1 }); } return mdIn(L); } // (smoke is pushed out in a ring, clear of whoever is under it)
  const W = mdWide(L) * mdK * 0.8, n = clamp(Math.round(2.4 * R * R / (W * W) * (RMQ.matches ? 0.6 : 1)), 1, most), a0 = Math.random() * 6.2832; let ok = false;
  if (n > 1 && mdTall(L)) { const N = clamp(n, 5, 9); for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * 6.2832, s = Math.sin(a); ok = mdPlay(L, x + Math.cos(a) * R * 0.8, y + s * R * 0.5, a, { late: Math.round((s + 1) * 5), u: s < 0.1, ty: i ? undefined : ty }) || ok; } return ok; } // (a ring of them, the further ones behind, so that nobody in the middle is lost to sight)
  for (let i = 0; i < n; i++) { const q = i ? Math.sqrt(i / n) : 0, a = a0 + i * 2.4; ok = mdPlay(L, x + Math.cos(a) * R * q * 0.88, y + Math.sin(a) * R * q * 0.58, a, { late: Math.round(q * 9), ty: i ? undefined : ty }) || ok; } return ok; }
// A spray's, r long and h to each side: thrown from the mouth in waves, or set down over it row by row.
function mdPour(L, e, thrown, ty) {
  const W = Math.min(mdWide(L) * mdK, e.r * 0.6), few = RMQ.matches ? 0.6 : 1; let ok = false; // (some sheets are mostly room for a tall spout)
  if (thrown) { const n = Math.round(clamp(e.r * e.h * 2 / (W * 0.45), 10, 24) * few); for (let i = 0; i < n; i++) { const a = e.a + ((i * 0.618 % 1) * 2 - 1) * e.h * 0.92, d = e.r * (0.75 + 0.25 * Math.random()), T = 16 + i % 3 * 2; ok = mdPlay(mdNext(L, i), e.x + Math.cos(a) * 14, e.y + Math.sin(a) * 14, a, { late: Math.floor(i * 14 / n), vx: Math.cos(a) * d / T, vy: Math.sin(a) * d / T, L: T, up: 12, arc: L[0].v > 2 ? 34 : 0, ty: i % 5 ? undefined : ty }) || ok; } return ok; }
  for (let d = Math.max(28, W * 0.45); d < e.r; d += W * 0.62) { const n = Math.max(1, Math.round(2 * e.h * d / (W * 0.72) * few)); for (let i = 0; i < n; i++) { const a = e.a + (n > 1 ? (i + 0.5) / n * 2 - 1 : 0) * e.h * 0.86; ok = mdPlay(L, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, a, { late: Math.round(d / 16), ty: i ? undefined : ty }) || ok; } } return ok; }
function mdUltOf(e) { for (let i = 0; i < 2; i++) { const m = act(S.pl[i]).m; if (m.dex === e.d) return m.ultMv; } return null; } // (the last blow of an Ultimate charge or flurry doesn't say which move it was)

// 'cast': the move goes off. What a wind-up could show has been shown (mdWind)
function mdCast(e) {
  const mv = e.mn && MBYN[e.mn], P = S.pl[e.pi]; if (!mv || !mdOn() || pfxX(act(P).m.dex)) return false; const M = mdOf(mv); if (!M) return false;
  if (e.t === 'land') { const Q = S.pl[1 - e.pi]; return mdPlay(M.h || M.a, Q.x, Q.y, Math.atan2(Q.y - P.y, Q.x - P.x), { pi: 1 - e.pi, up: 16, ty: mv.t }); } // (a status shot takes hold)
  // (a charge wears its light behind it, so that whoever is running is never hidden by it)
  const a = Math.atan2(P.fy || 0, P.fx || 1);
  if (MD_SELF[mv.k]) { const L = (M.c || []).concat(M.h || M.a || []); return L.length > 0 && mdIn(L) && mdSelf(L, e.pi, 1.5708, { ty: mv.t }); }
  if (P.dash) { const o = { run: 1, L: 90, ty: mv.t, u: true }; let ok = false; if (M.t) ok = mdPlay(M.t, P.x, P.y, a, Object.assign({ pi: e.pi, up: 14 }, o)); if (M.c && mdLong(M.c) < 60) ok = mdSelf(M.c.filter(function (E) { return mdWide([E]) > 40; }), e.pi, a, o) || ok; return ok; }
  return !!M.c; }
function mdWind(pi) { // a fighter winds up (asked once a frame while it does): its own cast art as it starts, and light drawn together in front of it for a beam
  const P = S.pl[pi], C = P.cast, L = mdW[pi], M0 = act(P).m; if (!C || !mdOn() || pfxX(M0.dex)) return; const mv = MV(M0, C.mi), fresh = !L || L.mi !== C.mi || C.t > L.t; mdW[pi] = { mi: C.mi, t: C.t }; const M = mdOf(mv); if (!M) return;
  if (fresh && M.c && !MD_SELF[mv.k] && mv.k !== 'melee' && mv.k !== 'flurry') mdSelf(M.c, pi, Math.atan2(C.ay, C.ax), mv.k === 'dash' ? { ty: mv.t, u: true } : { ty: mv.t });
  if (mv.k !== 'beam') return; if (!still()) bmReady(mv); const E = MD_GATHER[mv.t]; if (mfxImg(E.f)) { const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; mdK = bxSc(MD_SC); mdBlit(ctx, E.f, E.s + Math.floor((C.t0 - C.t) / E.ft) % E.n, P.x + C.ax * 18, P.y - 13 + C.ay * 18, 0, -1); ctx.imageSmoothingEnabled = sm; } }
// 'burst': a blow lands on the other fighter
function mdBurst(e) {
  if (!mdOn() || e.pi === undefined || pfxX(e.d)) return false; const A = S.pl[e.pi], ti = 1 - e.pi, D = S.pl[ti], mv = e.mn ? MBYN[e.mn] : null, a = Math.atan2(e.y - (A.y - 18), e.x - A.x), up = D.y - e.y, o = { up: up };
  if (!mv) return mbHit(e, A, a, up); const M = mdOf(mv); if (!M) return false; const tick = e.n <= 2, on = { pi: ti, up: 12 };
  if (tick) { if (!mdOnce(ti + mv.n, 9)) return true; mdAdd(MD_TICK, D.x, D.y, 0, o); if (M.h && mdOnce(ti + mv.n + 'h', mdLong(M.h))) mdPlay(M.h, D.x, D.y, a, on); if (M.x && mdOnce(ti + mv.n + 'x', mdLong(M.x))) mdPlay(M.x, D.x, D.y, a, { ty: mv.t }); if (M.z && mdOnce(ti + mv.n + 'z', mdLong(M.z))) mdPlay(M.z, D.x, D.y, 0, { col: 1, ty: mv.t }); return true; } // (a beam's: no more of one than has finished)
  if (!mdAdd(e.fe > 1 ? MD_SUP : MD_HIT, D.x, D.y, 0, o)) return false; mdPlay(M.h, D.x, D.y, a, on); const k = mv.k;
  if (k === 'melee' || k === 'flurry' || k === 'dash') { mdPlay(M.x, D.x, D.y, a, { up: 14, ty: mv.t }); mdPlay(M.z, D.x, D.y, 0, { col: 1, ty: mv.t }); if (k === 'dash') mdPlay(M.k, D.x, D.y, a, { up: 16 }); } return true; }
// a close blow swings (a slash in S.fx): jaws, claws and fists close on whoever it reaches; what the user sweeps goes round it
function mdSlash(f) {
  if (!mdOn() || pfxX(f.d)) return false; const pi = Math.hypot(S.pl[0].x - f.x, S.pl[0].y - 14 - f.y) <= Math.hypot(S.pl[1].x - f.x, S.pl[1].y - 14 - f.y) ? 0 : 1, P = S.pl[pi], Q = S.pl[1 - pi], a = f.a, fx = Math.cos(a), fy = Math.sin(a), dx = Q.x - P.x, dy = Q.y - P.y, d = Math.hypot(dx, dy) || 1, hit = alive(Q) && !untarget(Q) && d < f.r + PR + 26 && (d < PR * 2 || (dx * fx + dy * fy) / d > 0.2), X = hit ? Q.x : f.x + fx * f.r * 0.7, Y = hit ? Q.y : f.y + 14 + fy * f.r * 0.6;
  if (!f.n) return mbSwing(pi, a, X, Y); const mv = MBYN[f.n], M = mv && mdOf(mv); if (!M) return false; let ok = false;
  if (M.k) ok = mdPlay(M.k, X, Y, hit ? Math.atan2(dy, dx) : a, { up: 16, fl: f.fl && P.flurry && P.flurry.n & 1 }); if (M.c) ok = mdSelf(M.c, pi, a) || ok; const F = M.t || M.a; if (F && !M.k) ok = mdPlay(F, f.x + fx * f.r * 0.55, f.y + 14 + fy * f.r * 0.5, a, { up: 14 }) || ok; return ok || hit; }
// 'impact': a shot ends. (Whoever it struck shows its hit in mdBurst)
function mdImpact(e) {
  if (!mdOn() || pfxX(e.d)) return false; const a = Math.atan2(e.vy || 0, e.vx || 0), mv = e.mn ? MBYN[e.mn] : null; if (!mv) return e.hit ? true : mdIn(MDB[e.ty].h) && mdPlay(MDB[e.ty].h, e.x, e.y + 12, a, { up: 12, L: mdLong(MDB[e.ty].h) }); const M = mdOf(mv, MD_FAM[mv.k] === 's' ? mv.k : 'shot'); if (!M) return false;
  let ok = mdPlay(M.x, e.x, e.y + 12, a, { up: 12, ty: mv.t }); if (M.z) ok = mdPlay(M.z, e.x, e.y + 12, 0, { col: 1, ty: mv.t }) || ok; if (!e.hit && !M.x) ok = mdPlay(M.h, e.x, e.y + 12, a, { up: 12 }) || mdAdd(MD_TICK, e.x, e.y + 12, 0, { up: 12 }) || ok; return ok || (!!e.hit && mdIn([MD_HIT])); }
// 'nova': a blast of reach e.r: a bolt from the sky and what goes off at its heart, and its area filled
function mdNova(e) {
  if (!mdOn() || pfxX(e.d)) return false; const ult = e.mn ? null : mdUltOf(e), mv = ult || (e.mn && MBYN[e.mn]); if (!mv) return false; const own = MD_FAM[e.k] === 'n', M = mdOf(mv, own ? e.k : 'nova'); if (!M) return false;
  const zone = e.k === 'rain' || e.k === 'erupt' || (!own && !ult), R = e.r, o = { ty: mv.t }, L = M.fill || (zone ? M.x || M.h : null), up = Object.assign({ up: 14 }, o); let ok = false; // (zone: one of an Ultimate's many)
  if (M.z) ok = mdPlay(M.z, e.x, e.y, 0, { col: 1, ty: mv.t, up: 4 }); if (M.x) ok = mdPlay(M.x, e.x, e.y, 1.5708, up) || ok; if (L && L !== M.x) ok = mdFill(L, e.x, e.y, R, zone ? 5 : 14, mv.t) || ok; if (M.k && !zone) ok = mdPlay(M.k, e.x, e.y, 1.5708, up) || ok; if (ult && M.h) ok = mdFill(M.h, e.x, e.y, R * 0.8, 5) || ok;
  if (ok) { vfx.push({ k: 'shock', x: e.x, y: e.y, r: R, life: 14, max: 14, c: TLT[mv.t], rgb: TRGB[mv.t] }); mdLight(e.x, e.y, R * 1.4, mv.t, 0.4); } return ok; }
// 'spray': a cone breathed from (e.x, e.y) along e.a, e.r long and e.h wide to each side
function mdSpray(e) {
  const mv = e.mn && MBYN[e.mn]; if (!mv || !mdOn() || pfxX(e.d)) return false; const M = mdOf(mv, 'cone'); if (!M || !M.pour || !mdPour(M.pour, e, M.thrown, mv.t)) return false;
  if (M.thrown && M.a && M.a !== M.pour) mdPour(M.a, e, false, mv.t); mdLight(e.x + Math.cos(e.a) * e.r * 0.5, e.y + Math.sin(e.a) * e.r * 0.5, e.r * 0.9, mv.t, 0.36); return true; } // (rocks flung over a field of fire)
// A shot in flight: what flies, turned along its way, its own light under it, and what it sheds. An Ultimate's is three, winding round each other.
function mdShot(p, t) {
  if (!mdOn() || pfxX(p.d)) return false; if (p.mv.basic) return mbShot(p, t); if (!p.mv.n) return false; const M = mdOf(p.mv, MD_FAM[p.mv.k] === 's' ? p.mv.k : 'shot'), L = M && M.fly; if (!mdIn(L)) return false; const a = Math.atan2(p.vy, p.vx), ty = p.mv.t, ult = !!p.mv.ult, W = mdWide(L), n = ult ? 3 : p.mv.k === 'hex' && W <= 16 ? 6 : 1; // (a powder or a tune is a small cloud of them)
  mdK = bxSc(MD_SC);
  mdLight(p.x, p.y + 12, ult ? 110 : 64, ty, p.mv.k === 'multi' ? 0.16 : 0.32); gA.globalAlpha = 0.22; gA.fillStyle = '#000000'; bxOval(gA, p.x, p.y + 13, clamp(W * 0.3, 5, 14), 3.4); gA.globalAlpha = 1; const sm = ctx.imageSmoothingEnabled, R = n > 3 ? 13 : n > 1 ? Math.min(24, W * mdK * 0.45) : 0, c = Math.cos(a), k = Math.sin(a); if (p.mdN === undefined) p.mdN = Math.floor(Math.random() * 8); ctx.imageSmoothingEnabled = false;
  for (let j = n - 1; j >= 0; j--) { const q = t * (n > 3 ? 0.12 : 0.3) + j * 6.2832 / n, o = Math.sin(q) * R * (n > 3 && j & 1 ? 0.5 : 1), l = Math.cos(q) * R * (n > 3 ? 1.1 : 0.5), X = p.x + c * l - k * o, Y = p.y + k * l + c * o; for (let i = 0; i < L.length; i++) { const E = L[i]; if (!MFX_F[E.f].b) mdBlit(ctx, E.f, E.s + Math.floor((t + p.mdN * 5 + j * 4) / E.ft) % E.n, X, Y, a, E.d); } } ctx.imageSmoothingEnabled = sm;
  if (M.s && M.s !== L && !still() && Math.floor(t / 5) !== p.mdT) { p.mdT = Math.floor(t / 5); mdPlay(M.s, p.x, p.y + 12, a, { up: 12 }); } return true; }
// A beam of fighter pi from (x1, y1) to (x2, y2), w wide: light that runs (js/battle/beams.js), its own pieces streaming down it
function mdBeam(pi, mv, x1, y1, x2, y2, w, t) {
  const P = S.pl[pi], B = P.beam; if (!B || !mdOn() || pfxX(act(P).m.dex)) return false; const M = mdOf(mv, 'beam'); if (!M || (M.run && !mdIn(M.run))) return false; const dx = x2 - x1, dy = y2 - y1, n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, a = Math.atan2(dy, dx), c = TRGB[mv.t];
  light(x1, y1 + 12, 70, c, 0.35); light((x1 + x2) / 2, (y1 + y2) / 2 + 12, n * 0.5, c, 0.22); light(x2, y2 + 12, 90, c, 0.4); bmDraw(pi, mv, B, x1, y1, x2, y2, w, t);
  if (still() || !M.run || B.mdT === t) return true; const t0 = Math.max(t - 4, B.mdT === undefined ? t - 1 : B.mdT), wide = mdWide(M.run), gap = Math.max(wide < 24 ? 2 : 3, Math.round(wide / 12)) * (RMQ.matches ? 2 : 1), T = clamp(Math.round(n / 20), 12, 24); B.mdT = t;
  if (B.t > 4) for (let k = t0 + 1; k <= t; k++) { if (k % gap) continue; const o = (Math.random() - 0.5) * w * 0.9; mdPlay(mdNext(M.run, k / gap), x1 - uy * o, y1 + 12 + ux * o, a, { up: 12, vx: ux * n / T, vy: uy * n / T, L: T }); } return true; }
// Where one of an Ultimate's jets ends: the move's own splash
function mdJet(pi, mv, j, x, y, a) { const M = mdOn() && !pfxX(act(S.pl[pi]).m.dex) && mdOf(mv); if (M && M.x && mdOnce('jet' + pi + j, 9)) mdPlay(M.x, x, y + 12, a, { up: 6 }); }
// Something about to fall on (x, y) from h px up (an Ultimate's rain)
function mdFall(q, h) {
  const M = mdOn() && mdOf(q.mv, 'rain'); if (!M || M.z) return !!(M && mdIn(M.z)); const S1 = mdOf(q.mv, 'shot'), L = M.t || (S1 && S1.fly && mdWide(S1.fly) <= 64 ? S1.fly : null); if (!mdIn(L)) return false; for (let i = 0; i < L.length; i++) { const E = L[i]; if (!MFX_F[E.f].b) mdNow.push({ E: Object.assign({}, E, { h: 0, v: 0, u: false }), x: q.x + h * 0.14, y: q.y, up: h, a: 1.71, L: 9, vx: 0, vy: 0, col: false, ty: q.mv.t, arc: 0, fl: false }); } return true; }

// ----- basic attacks -----
// Most of what is thrown in a match is a basic attack: it was a bead of light in its type's colour. A Grass type flicks leaves now, a
// Rock type lobs stones, claws or fangs close on whoever is in reach; every third is a bigger one that breaks open.
function mbNear(m) { return m.es[1] > m.es[3] * 1.05; } // it strikes (rules.js); the others throw
function mbParts(m) { const B = MDB[m.ty[0]]; return mbNear(m) ? [B.k, B.x].concat(B.c ? [B.c] : []) : [B.t, B.h, B.s, B.x]; }
function mbShot(p, t) {
  if (p.mdB === undefined) { p.mdB = S.pl[p.own].sn % 3 === 0; p.mdN = Math.floor(Math.random() * 8); } const ty = p.mv.t, big = p.mdB, L = MDB[ty][big ? 's' : 't']; if (!mdIn(L)) return false; const v = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / v, uy = p.vy / v, E = L[0], sm = ctx.imageSmoothingEnabled; mdK = bxSc(MD_SC);
  mdLight(p.x, p.y + 12, big ? 54 : 30, ty, big ? 0.3 : 0.2); gA.globalAlpha = 0.2; gA.fillStyle = '#000000'; bxOval(gA, p.x, p.y + 13, big ? 9 : 6, 3);
  for (let i = big ? 5 : 3; i > 0; i--) { const n = i < 3 ? 4 : 2, o = ((t + i) & 2) - 1; gA.globalAlpha = 0.85 - i * 0.14; gA.fillStyle = i < 3 ? TLT[ty] : TCOL[ty]; gA.fillRect(Math.round((p.x - ux * (6 + i * 7) - uy * o - n / 2) / 2) * 2, Math.round((p.y - uy * (6 + i * 7) + ux * o - n / 2) / 2) * 2, n, n); } // a short tail
  gA.globalAlpha = 1; ctx.imageSmoothingEnabled = false; mdBlit(ctx, E.f, E.s + Math.floor((t + p.mdN * 5) / E.ft) % E.n, p.x, p.y, Math.atan2(p.vy, p.vx), E.d); ctx.imageSmoothingEnabled = sm; return true; }
function mbHit(e, A, a, up) { // a basic attack lands
  const m = act(A).m, near = mbNear(m), third = A.sn % 3 === 0, L = MDB[e.ty][third ? 'x' : 'h'], D = S.pl[1 - e.pi]; if (near && !third) return mdAdd(MD_TICK, D.x, D.y, 0, { up: up }); if (!mdIn(L)) return false; mdPlay(L, D.x, D.y, a, { up: up, L: mdLong(L), ty: third ? e.ty : undefined }); mdAdd(e.fe > 1 ? MD_SUP : MD_TICK, D.x, D.y, 0, { up: up }); return true; }
function mbSwing(pi, a, x, y) { // a basic blow: it swings from the other side each time
  const P = S.pl[pi], B = MDB[act(P).m.ty[0]]; if (!mdIn(B.k)) return false; const o = { up: 16, L: mdLong(B.k), fl: !!(P.sn & 1) }; mdPlay(B.k, x, y, a, o); if (B.c) mdPlay(B.c, P.x, P.y, a, { pi: pi, up: 14, L: mdLong(B.c), fl: o.fl }); return true; }
