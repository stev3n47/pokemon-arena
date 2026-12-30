'use strict';
// Battle: the moves as Pokémon Mystery Dungeon draws them: jaws for Bite, a ring of leaves for Leaf Storm, a bolt for Thunder.
// ===== AUTHENTIC ATTACKS (since 1.133.0; looks only) =====
// The Pokémon are Mystery Dungeon's own sprites, and so are their moves' effects. js/core/movefx.js has played them since 1.90, but a
// third of the moves borrowed another's, a beam was its pieces in a row, and every piece was drawn a third larger than a pixel and turned
// any which way. This is Battle's own way with them, from PokeRift: each move has its own art (js/battle/attackart.js), drawn in the same
// pixels as the fighters; a blow's jaws close on whoever is bitten; a blast fills from the middle out; a spray is thrown in waves; an
// Ultimate throws three shots winding round each other; a beam is light that runs (js/battle/beams.js); and basic attacks have art too.
// Since 1.137.0 nothing the game draws itself is mixed in: no balls of light, rings, glows, trails of sparks or painted beams. What gathers as a
// move is readied, what a charge leaves behind it, a guard, a heal and a beam (js/battle/beams.js) are the games' own pictures too; only the marks
// on the ground that say where a blow will land are ours. And the fighters from other games have art: their own game's, where its sheets have it
// (assets/crossfx.png, tools/cross/crossfx.py), or the Mystery Dungeon effect nearest to what they do (MD_CROSS, js/battle/crossart.js).
// The files are loaded and kept by js/core/movefx.js (mfxImg), as before. Where one isn't in yet, the older drawing plays (dfx..., x...), and
// under that the drawn effects, so nothing is ever missing. MOVE ART: CLASSIC turns all of it off. Nothing here changes a match.
const MD_SC = 1.3, MD_MOST = 130; // world px to a pixel of the art, before it is made a whole number of screen pixels (as big as the fighters' own); the most effects at a time
const MDN = {}, MDM = {}, MDX = {}; // a file's number by name; a move's parts by name; and those of a fighter from another game, by its dex and the move (its basic attack's by its dex)
mdFiles(MD_MORE); MFX_F.forEach(function (F, i) { MDN[F.n] = i; });
function mdFiles(L) { L.split('|').forEach(function (s) { const q = s.split(':'), F = { n: q[0], b: q[1] === 'b', v: q[2].split(',').map(Number) }; MDN[F.n] = MFX_F.length; MFX_F.push(F); }); }
// An effect: { f: its file, ft: ticks a frame, s, n: first frame and how many, d: a facing it keeps, u: behind the Pokémon, h: how high, v: how fast it rises (art pixels, a tick) }
function mdEff(s) {
  const q = s.split('/'), f = MDN[q[0]], F = MFX_F[f], n = F.b ? F.v[0] : F.v[3], E = { f: f, ft: +q[1], s: 0, n: n, d: -1, u: false, h: 0, v: 0 };
  for (let i = 2; i < q.length; i++) { const c = q[i][0], v = +q[i].slice(1); if (c === 'd') E.d = v; else if (c === 'u') E.u = true; else if (c === 'h') E.h = v; else if (c === 'v') E.v = v / 60; else { const r = q[i].split('-'); E.s = Math.min(+r[0], n - 1); E.n = Math.max(1, Math.min(+r[1], n - 1) - E.s + 1); } }
  return E; }
function mdRow(s) { const o = {}; s.split('; ').forEach(function (r) { o[r[0]] = r.slice(2).split(', ').map(mdEff); }); return o; }
MD_MOVES.trim().split('\n').forEach(function (l) { const k = l.indexOf(': '); MDM[l.slice(0, k)] = mdRow(l.slice(k + 2)); });
const MDB = MD_BASIC.trim().split('\n').map(function (l) { return mdRow(l.slice(l.indexOf(': ') + 2)); }); // by type
const MX_0 = MFX_F.length; // the first strip that is another game's (assets/crossfx.png)
MX_AT.split('|').forEach(function (s, i) { const v = s.slice(s.indexOf(':') + 1).split(','), n = s.slice(0, s.indexOf(':')); MDN[n] = MX_0 + i; MFX_F.push({ n: n, b: false, v: [+v[2], +v[3], 6, +v[4]], at: [+v[0], +v[1]] }); mfxI[MX_0 + i] = null; });
MD_CROSS.trim().split('\n').forEach(function (l) { // (a basic attack's line gives the parts that differ from its type's)
  const k = l.indexOf(': '), i = l.indexOf(' '), n = l.slice(i + 1, k), R = mdRow(l.slice(k + 2)); l.slice(0, i).split(',').forEach(function (d) { if (n === '*') MDX[d] = Object.assign({}, MDB[BYDEX[d].ty[0]], R); else MDX[d + n] = R; }); });
{ const paw = MDN.Print_Foot, hit = mdEff('Bonemarang_Hit/3'); Object.keys(MDM).forEach(function (n) { const M = MDM[n], R = {}; let any = false; for (const r in M) R[r] = Array.isArray(M[r]) ? M[r].map(function (E) { return E.f === paw ? (any = true, hit) : E; }) : M[r]; if (any) Object.keys(CROSS).forEach(function (d) { if (!MDX[d + n]) MDX[d + n] = R; }); }); } // (their kicks leave no paw print)
const MD_HIT = mdEff('Hit_Neutral/4/1-9'), MD_SUP = mdEff('Hit_Super_Effective/4/1-4'), MD_TICK = mdEff('Hit_Neutral/3/1-9'); // the spark of any blow, of a super effective one, and of each tick of a beam (without the balls of light they begin and end with: on a Pokémon that flashes white one looked like an eye, and the other hid it)
const MD_INKS = { White: 0, Pink: T_PSY, Blue: T_WATER, Green: T_GRASS, Purple: T_DRAGON, Red: T_FIRE, Yellow: T_ELEC, Brown: T_GROUND, Black: T_DARK, 2: T_WATER, Beam: T_ELEC }, MD_SELF = { heal: 1, guard: 1, haste: 1, power: 1 }, MD_POOL = { fire: mdEff('Ember/3/1-8'), water: mdEff('Bubbles_Blue/3'), ice: mdEff('Ice_Shard_Hit_Sparkle/3') }, MD_DIG = [mdEff('Puff_Purple/3'), mdEff('Brine_Splashes/2/10-20'), mdEff('Rock_Climb_Piece/3')];
const MD_GATHER = mdTypes('Circle_Small_', '_In/2', 'White Yellow White Purple Yellow Yellow Green Purple White Yellow Blue Green Yellow Pink Blue Purple Purple Pink'), MD_PUFF = mdTypes('Puff_', '/2', 'White Red White Purple Brown Brown Green Black White Red Blue Green Yellow Pink Blue Purple Black Pink'); // by type: what gathers as a move is readied, and the puff of a shot with no burst of its own, a charge, the edge of a blast
const MD_SHADE = 'White Red White Purple Yellow Yellow Green Purple White Red Blue Green Yellow Pink Blue Purple Purple Pink', MD_LINE = mdTypes('Stat_', '_Line/2/d4', MD_SHADE), MD_HOOP = mdTypes('Stat_', '_Ring/3/u', MD_SHADE); // by type: the light that rises round whoever's power does, and the ring at its feet
const MD_GLINT = mdEff('Thief_Hit_Light/2'), MD_STARS = mdEff('Flash_Cannon_Sparkle_Gather/3'), MD_DOME = mdEff('Protect/5'), MD_CLASH = mdEff('Giga_Impact_Front/3/7-13'), MD_MEND = mdEff('Heal_Block_Sparkle/4'), MD_KO = mdEff('Brave_Bird_Hit/4'), MD_FADE = mdEff('Moonlight_Sparkles/4/v10'); // a glint as a blow is drawn back; stars drawn in to an Ultimate; a guard; where two beams meet; health back; a knock-out: a burst that breaks into stars; and the sparkle that is left of whoever lay there
const MD_ILL = [null, ['Spark/3', 26], ['Sleep_Z/20/h14/v18', 34], ['Ice_Shard_Hit_Sparkle/3', 22], ['Ember/3/1-8', 11], ['Bubbles_Purple/4/v22', 13]].map(function (q) { return q && { E: mdEff(q[0]), gap: q[1] }; }); // by status (STAT): what it shows, and how often
const MD_RISE = { heal: T_GRASS, power: T_FIRE, haste: T_ELEC, guard: T_WATER }; // whose colour rises round it: green, red, yellow, blue, as in the games
function mdTypes(a, b, L) { return L.split(' ').map(function (c) { return mdEff(a + c + b); }); }
function mdOn() { return mfxOn(); }
function mdImg(f) { if (f >= MX_0 && !mfxI[f] && mfxOn()) mxCut(); return mfxImg(f); }
function mxCut() { // the other games' strips, each to a picture of its own like the rest, once theirs is in
  const im = artImg(ART_BASE + 'crossfx.png' + ART_V); if (im) for (let i = MX_0; i < MFX_F.length; i++) { const F = MFX_F[i], c = document.createElement('canvas'); c.width = F.v[0] * F.v[3]; c.height = F.v[1]; c.getContext('2d').drawImage(im, F.at[0], F.at[1], c.width, c.height, 0, 0, c.width, c.height); mfxI[i] = c; } }
function mdIn(L) { if (!L) return false; let ok = true; for (let i = 0; i < L.length; i++) if (!mdImg(L[i].f)) ok = false; return ok; } // all of it is here (what isn't is asked for)
function mdWant(L) { if (L) L.forEach(function (E) { mdImg(E.f); }); }

// ----- which effect a move plays for each part -----
const MD_FAM = { shot: 's', multi: 's', hex: 's', beam: 'b', cone: 'c', nova: 'n', rain: 'n', erupt: 'n', air: 'n', leap: 'n', burrow: 'n' }, mdLent = {}, mdParts = {};
const MD_OWN = { Bonemerang: 1, 'Bone Rush': 1, Electroweb: 1, Snarl: 1, Uproar: 1, 'Struggle Bug': 1, 'Razor Wind': 1, 'Alluring Voice': 1, 'Secret Power': 1, Barrage: 1 }; // too much their own move's to lend (a bone, a web, notes)
function mdRaw(mv, d) { return d && MDX[d + mv.n] || MDM[mv.n]; } // its line: the fighter's own (d: its dex; MD_CROSS), or the move's
function mdInk(mv, d) { // whose colours a move's light and puffs are in, by type: a beam's are those of its own sheet (a Kamehameha is blue)
  if (mv.k !== 'beam') return mv.t; const n = MFX_F[bmOf(mv, d).f].n, k = n.slice(n.lastIndexOf('_') + 1); return k in MD_INKS ? MD_INKS[k] : mv.t; }
function mdGlow(mv, d) { const M = mdRaw(mv, d); return M && M.g ? M.g[0] : MD_GATHER[mdInk(mv, d)]; } // the light that gathers as it is readied
function mdBase(d, ty) { return d && MDX[d] || MDB[ty]; } // a basic attack's, likewise
function mdWide(L) { let w = 0; for (let i = 0; i < L.length; i++) w = Math.max(w, MFX_F[L[i].f].b ? 32 : MFX_F[L[i].f].v[0]); return w; } // in art pixels
function mdLend(ty, fam, parts, most) { // art of the same type from another move of the kind, for a move with none for that part; no wider than most
  const key = ty + fam + parts; if (key in mdLent) return mdLent[key]; let R = null;
  for (let j = 0; j < parts.length && !R; j++) for (let i = 0; i < MOVES.length && !R; i++) { const m = MOVES[i], M = m && MDM[m.n]; if (M && m.t === ty && !MD_OWN[m.n] && fam.indexOf(MD_FAM[m.k] || '-') >= 0 && M[parts[j]] && mdWide(M[parts[j]]) <= most) R = M[parts[j]]; }
  return mdLent[key] = R; }
// Everything move mv can play, by part, worked out once: its own, then what it borrows. fly: a shot; run: along a beam; pour: out of a
// spray (thrown, or set down all over it); fill: all over a blast. k: the kind it is used as, when that isn't its own (Stone Edge is a
// shot, and as an Ultimate a row of eruptions). d: whose move it is, for a fighter with a line of its own.
function mdOf(mv, k, d) {
  const M = mdRaw(mv, d), key = (M && M !== MDM[mv.n] ? d : '') + mv.n + '|' + (k = k || mv.k); let P = mdParts[key]; if (P !== undefined) return P; if (!M) return mdParts[key] = null;
  P = Object.assign({}, M); const f = MD_FAM[k], slim = function (L, w) { return L && mdWide(L) <= w ? L : null; };
  if (f === 's' && !P.x && !P.h && !P.z) P.x = [MD_PUFF[mv.t]];
  if (f === 's') P.fly = M.t || slim(M.s, 48) || slim(M.a, 40) || mdLend(mv.t, 's', 'ts', 48) || M.a;
  if (f === 'b') P.run = slim(M.s, 64) || M.t || slim(M.a, 72) || (M.b ? null : mdLend(mv.t, 'b', 'st', 64) || mdLend(mv.t, 's', 'ts', 48)); // (one with a sheet of its own can do without)
  if (k === 'dash' && P.a && !P.k && !P.h && !P.x) P.h = P.a;
  if (f === 'c') { P.pour = M.s || M.t; P.thrown = !!P.pour; P.pour = P.pour || M.a || M.h || mdLend(mv.t, 'cn', 'sa', 80); if (!P.pour) { P.pour = MDB[mv.t].s; P.thrown = true; } if (mdWide(P.pour) < 24 || /^(Wave_Circle|Bubble)/.test(MFX_F[P.pour[0].f].n)) P.thrown = true; } // (small things are thrown, however it has them; so are bubbles and rings of sound)
  if (f === 'n') P.fill = M.a || (M.x || M.z || M.k ? null : slim(M.s, 96) || M.h || mdLend(mv.t, 'cn', 'a', 80) || MDB[mv.t].x);
  delete P.b; delete P.g; return mdParts[key] = P; }
function mdNeed(mv, d) { // asks for all of mv's, in every way it is used: an Ultimate ends in a blast, and what falls from the sky is what it would throw
  (mv.ult ? [mv.k, 'nova', 'shot'] : [mv.k]).forEach(function (k) { const P = mdOf(mv, k, d); if (P) for (const r in P) if (Array.isArray(P[r])) mdWant(P[r]); }); mdWant([mdGlow(mv, d), MD_PUFF[mv.t], MD_PUFF[mdInk(mv, d)]]); if (mv.k === 'beam') mdWant([bmOf(mv, d)]); if (mv.k === 'dash') mdWant(MDB[mv.t].h); if (MD_SELF[mv.k]) mdWant([MD_LINE[MD_RISE[mv.k]], MD_HOOP[MD_RISE[mv.k]]]); if (mv.k === 'guard') mdWant([MD_DOME]); if (mv.ult) mdWant([MD_LINE[mv.t], MD_HOOP[mv.t], MD_STARS]); }
function mdWantMons(dexes) { // the art of what these fighters can do, ahead of a match: first of the two on the field, and before anything still waiting
  if (!mdOn()) return; const was = mfxQ.splice(0), on = S ? S.pl.map(function (P) { return act(P).m.dex; }) : []; mdWant([MD_HIT, MD_SUP, MD_GLINT]); on.concat(dexes.filter(function (d) { return on.indexOf(d) < 0; })).forEach(function (d) { const m = monOf(d); if (!m) return; mbParts(m).forEach(mdWant); m.mv.forEach(function (i) { mdNeed(MOVES[i], d); }); if (m.ultMv) mdNeed(m.ultMv, d); }); mdWant([MD_KO, MD_PUFF[0], MD_PUFF[T_GROUND], MD_FADE, MD_CLASH, MD_MEND, MD_LINE[MD_RISE.haste], MD_HOOP[T_GRASS], MD_LINE[T_GRASS]].concat(MD_DIG)); MD_ILL.forEach(function (q) { if (q) mdWant([q.E]); }); was.forEach(function (f) { if (mfxQ.indexOf(f) < 0) mfxQ.push(f); }); mfxPump(); }
let mdSoonT = 0; function mdSoon() { // the team in the menu, once it has stood there a moment, so that a match begins with its attacks in (not for a visitor who saves data)
  clearTimeout(mdSoonT); const c = navigator.connection; if (!(c && c.saveData)) mdSoonT = setTimeout(function () { if (!S && !document.hidden) mdWantMons(team()); }, 1500); }

// ----- playing them -----
// One playing: { E, x, y (on the ground), up (world px off it), a: the way it faces, t0, L: how long, pi: the fighter it stays on, dx: in
// which form, run: only while it charges, vx, vy, col: a bolt, arc: how high it is thrown, fl: mirrored, u: behind the fighters,
// ox: how far to the side of the fighter it stays on, fd: it has no ending of its own }
// mdNow: what is drawn this frame alone (mdPut).
// mdClk: their own clock, a tick at a time (since 1.138.0). They had gone by the match's, which stands still while a hard hit is held: jaws hung open over
// whoever they bit and a breath of fire came out after it had burnt. Now a blow holds the two fighters and what struck plays on over them.
const mdFx = [], mdNow = [], mdGap = new Map(), mdW = [null, null]; let mdClk = 0, mdK = MD_SC, mdV = [0, 0, 0, 0]; // mdW: each fighter's wind-up, to know a new one by
function mdTick() { mdClk += S.slowT > 0 && !S.over ? S.slowK : 1; }
function mdStop() { mdFx.length = mdNow.length = bmNow.length = 0; mdGap.clear(); mdW[0] = mdW[1] = null; }
// Play effect E at (x, y). o: late (ticks before it starts), up, pi, run, vx, vy, L, col, arc, fl. False if its file isn't in.
function mdAdd(E, x, y, a, o) {
  if (!mdImg(E.f)) return false; if (mdFx.length >= MD_MOST) return true; o = o || {}; const n = E.n * E.ft; // (a still is held for 24 ticks, and one of a few frames goes round for 10 at least, as the games hold them)
  mdFx.push({ E: E, x: x, y: y, up: o.up === undefined ? 10 : o.up, a: a || 0, t0: mdClk + (o.late || 0), L: o.L || (n >= 10 ? n : E.n === 1 ? 24 : n * Math.ceil(10 / n)), pi: o.pi, dx: o.pi === undefined ? 0 : act(S.pl[o.pi]).m.dex, run: !!o.run, vx: o.vx || 0, vy: o.vy || 0, col: !!o.col, arc: o.arc || 0, fl: !!o.fl, u: o.u === undefined ? E.u : o.u, ox: o.ox || 0, fd: E.n === 1 || !!o.L && o.L % n > 0 }); return true; }
function mdPlay(L, x, y, a, o) { let ok = false; if (L) for (let i = 0; i < L.length; i++) ok = mdAdd(L[i], x, y, a, o) || ok; return ok; }
function mdPut(E, fr, x, y, a, al, u) { mdNow.push({ E: E, fr: fr, x: x, y: y, a: a, al: al || 1, u: !!u }); } // one frame of it at (x, y) for this picture alone, over the fighters (u: behind them)
function mdNext(L, i) { return L.length > 1 && mdWide(L) <= 24 ? [L[i % L.length]] : L; } // small pieces come one kind, then the next; big ones are the back and the front of one thing
function mdLong(L) { let n = 0; if (L) for (let i = 0; i < L.length; i++) n = Math.max(n, L[i].n * L[i].ft); return n; }
function mdOnce(k, gap) { if (mdGap.get(k) > mdClk) return false; if (mdGap.size > 200) mdGap.clear(); mdGap.set(k, mdClk + gap); return true; }
// Those behind the fighters (under), or those over them, beams first. (Drawn on the screen itself, in the fighters' own pixels.)
function mdDraw(under) {
  if (!under) mdW[0] = S.pl[0].cast ? mdW[0] : null, mdW[1] = S.pl[1].cast ? mdW[1] : null; if (!mdFx.length && !mdNow.length && !bmNow.length) return; const T = mdClk, sm = ctx.imageSmoothingEnabled; mdK = bxSc(MD_SC); mdV = spView(); ctx.imageSmoothingEnabled = false; let j = 0; if (!under) bmLayAll();
  for (let i = 0; i < mdFx.length; i++) { const e = mdFx[i], q = T - e.t0; if (q >= e.L || q < -200 || (e.pi !== undefined && !mdStay(e))) continue; mdFx[j++] = e; if (e.u === under && q >= 0) mdItem(e, q); }
  mdFx.length = j; for (let i = 0; i < mdNow.length; i++) { const e = mdNow[i]; if (e.u !== under) continue; ctx.globalAlpha = e.al; mdBlit(ctx, e.E.f, e.fr, e.x, e.y, e.a, e.E.d); } ctx.globalAlpha = 1; if (!under) mdNow.length = 0; ctx.imageSmoothingEnabled = sm; }
function mdStay(e) { const P = S.pl[e.pi]; if (act(P).m.dex !== e.dx || wtHid(e.pi) || (e.run && !P.dash)) return false; if (P.koT > 0) return true; const o = poOff[e.pi]; e.x = P.x + o[0] + e.ox; e.y = P.y - zOf(P) + o[1]; return true; } // (what struck the last blow is seen out where it struck, since 1.138.0: it had been cut off)
function mdItem(e, q) {
  const E = e.E, x = e.x + e.vx * q, y = e.y + e.vy * q - e.up - (E.h + E.v * q + (e.arc ? e.arc * 4 * q / e.L * (1 - q / e.L) : 0)) * mdK, f = E.s + Math.floor(q / E.ft) % E.n; if (x < mdV[0] - 200 || x > mdV[2] + 200 || y < mdV[1] - 200 || y > mdV[3] + 340) return;
  if (e.fd && e.L - q < 5) ctx.globalAlpha = Math.max(0.2, Math.ceil(e.L - q) / 5); if (e.col) mdBolt(E.f, f, x, y); else mdBlit(ctx, E.f, f, x, y, e.a, E.d, e.fl); ctx.globalAlpha = 1; } // (one with no ending of its own goes in steps, not all at once)
function mdDir(a) { return ((Math.round((a - 1.5708) / 0.7854) % 8) + 8) % 8; } // an angle as the games' eight facings: 0 down, then clockwise
// How a sheet is turned to face a, by its kind: drawn once (0), drawn downwards and turned (1), down and down-left (2), five facings with the rest mirrored
// (3), all eight (4), one mirrored (5), or drawn to the right and turned, and mirrored to go left (6: another game's). [its row, how far round in sixteenths, mirrored]
function mdFace(k, a, d) {
  if (d >= 0) a = 1.5708 + d * 0.7854; const q = mdDir(a); let row = 0, r = 0, m = false;
  if (k === 1) r = a - 1.5708; else if (k === 2) { row = q & 1; r = a - 1.5708 - row * 0.7854; } else if (k === 3) { row = q <= 4 ? q : 8 - q; m = q > 4; } else if (k === 4) row = q; else if (k === 5) m = q > 4; else if (k === 6) { m = Math.cos(a) < -0.01; r = m ? 3.1416 - a : a; }
  return [row, ((Math.round(r / 0.3927) % 16) + 16) % 16, m]; }
// One frame about (x, y), facing a as its sheet has it. Turned in sixteenths, pixel by pixel, so it keeps to the grid.
function mdBlit(g, f, fr, x, y, a, d, fl) {
  const im = mdImg(f); if (!im) return; const v = MFX_F[f].v, w = v[0], h = v[1], K = mdK, F = mdFace(v[2], a, d), row = F[0], n = F[1], m = fl ? !F[2] : F[2];
  const X = bxOn(x), Y = bxOn(y), c = n ? mdTurned(f, im, fr, row, w, h, n) : im, W = n ? c.width : w, H = n ? c.height : h, sx = n ? 0 : fr * w, sy = n ? 0 : row * h;
  if (!m) { g.drawImage(c, sx, sy, W, H, X - (W >> 1) * K, Y - (H >> 1) * K, W * K, H * K); return; }
  g.save(); g.translate(X, Y); g.scale(-1, 1); g.drawImage(c, sx, sy, W, H, -(W >> 1) * K, -(H >> 1) * K, W * K, H * K); g.restore(); }
const mdSpin = new Map(); // frames turned by so many sixteenths of a round
function mdTurned(f, im, fr, row, w, h, n) {
  const key = ((f * 128 + fr) * 8 + row) * 16 + n; let c = mdSpin.get(key); if (c) return c; if (mdSpin.size > 500) mdSpin.delete(mdSpin.keys().next().value); const s = n % 4 ? Math.ceil(Math.hypot(w, h) / 2) * 2 : Math.max(w, h); c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(s / 2, s / 2); g.rotate(n * 0.3926991); g.drawImage(im, fr * w, row * h, w, h, -w / 2, -h / 2, w, h); mdSpin.set(key, c); return c; }
// A beam's sheet as a bolt: its head where it strikes, its body standing up from there, out of the top of the picture.
function mdBolt(f, fr, x, y) { const X = bxOn(x), Y = bxOn(y), H = 170; ctx.save(); ctx.translate(X, Y - H * mdK); ctx.scale(mdK, mdK); bmRod(ctx, f, fr, H, 1); ctx.restore(); }

// ----- what each thing in a fight plays (match.js and draw.js ask here first; false: draw it as before) -----
const MD_ONE = /^(Sleep|Emote|Print|Circle|Slash|Stat_\w+_Ring)/, MD_BLOW = { melee: 1, flurry: 1, dash: 1, air: 1, leap: 1, burrow: 1 }, MD_AIM = { shot: 1, multi: 1, hex: 1, beam: 1, cone: 1 };
function mdSelf(L, pi, a, o) { // on the user itself: small ones (a sparkle, a note, a rising line) come up all round it, one after another
  const P = S.pl[pi]; let ok = false; for (let i = 0; i < L.length; i++) { const E = L[i], F = MFX_F[E.f], w = F.b ? 99 : F.v[0], n = E.u || w > 32 ? 1 : w > 24 ? 3 : w > 16 ? 4 : 6;
    if (n === 1 || MD_ONE.test(F.n)) { ok = mdAdd(E, P.x, P.y, a, Object.assign({ pi: pi, up: mdTall([E]) ? 16 : poMid(pi) }, o)) || ok; continue; }
    for (let j = 0; j < n; j++) { const q = j * 2.4 + i; ok = mdAdd(E, P.x + Math.cos(q) * 24, P.y + 2 + Math.sin(q) * 12, a, Object.assign({ late: j * 5 }, o)) || ok; } } return ok; }
function mdRise(ty, x, y, n) { // light in ty's colour comes up round (x, y), n lines of it, over a ring that opens on the ground
  mdAdd(MD_HOOP[ty], x, y, 0, { up: 0 }); for (let j = 0; j < n; j++) { const q = j * 2.4 + 0.6; mdAdd(MD_LINE[ty], x + Math.cos(q) * 20, y + Math.sin(q) * 9, 0, { late: j * 3, up: 16, u: Math.sin(q) < 0 }); } return mdIn([MD_LINE[ty], MD_HOOP[ty]]); }
// An area's effects, over a blast R wide about (x, y): from the middle out, each ring of them a moment after the last.
function mdTall(L) { const v = MFX_F[L[0].f].v; return !MFX_F[L[0].f].b && v[1] > 60 && v[1] > v[0] * 1.3; } // a spout, a pillar of flame
function mdFill(L, x, y, R, most) {
  if (/^Smoke/.test(MFX_F[L[0].f].n)) return mdRing(L, x, y, R, 9); // (smoke is pushed out in a ring, clear of whoever is under it)
  const W = mdWide(L) * mdK * 0.8, n = clamp(Math.round(2.4 * R * R / (W * W) * (RMQ.matches ? 0.6 : 1)), 1, most), a0 = Math.random() * 6.2832; let ok = false;
  if (n > 1 && mdTall(L)) { const N = clamp(n, 5, 9); for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * 6.2832, s = Math.sin(a); ok = mdPlay(L, x + Math.cos(a) * R * 0.8, y + s * R * 0.5, a, { late: Math.round((s + 1) * 5), u: s < 0.1 }) || ok; } return ok; } // (a ring of them, the further ones behind, so that nobody in the middle is lost to sight)
  for (let i = 0; i < n; i++) { const q = i ? Math.sqrt(i / n) : 0, a = a0 + i * 2.4; ok = mdPlay(L, x + Math.cos(a) * R * q * 0.88, y + Math.sin(a) * R * q * 0.58, a, { late: Math.round(q * 9) }) || ok; } return ok; }
function mdRing(L, x, y, R, n, back) { // n of them pushed out from (x, y) to the edge of a blast R wide (back: all of them behind the fighters)
  const T = Math.max(14, mdLong(L)); for (let i = 0; i < n; i++) { const a = i * 6.2832 / n + 0.4, c = Math.cos(a), s = Math.sin(a); mdPlay(L, x + c * R * 0.34, y + s * R * 0.24, a, { vx: c * R * 0.6 / T, vy: s * R * 0.4 / T, late: i & 1, u: back || s < -0.2 }); } return mdIn(L); }
// A spray's, r long and h to each side: thrown from the mouth in waves, or set down over it row by row.
function mdPour(L, e, thrown) {
  const W = Math.min(mdWide(L) * mdK, e.r * 0.6), few = RMQ.matches ? 0.6 : 1; let ok = false; // (some sheets are mostly room for a tall spout)
  const pi = S.pl[1].x === e.x && S.pl[1].y === e.y ? 1 : 0, z = poMuz(pi, Math.cos(e.a), Math.sin(e.a)), up = clamp(Math.sin(e.a) * 14 - z[1], 8, 44); // (out of its mouth)
  if (thrown) { const n = Math.round(clamp(e.r * e.h * 2 / (W * 0.45), 10, 24) * few); for (let i = 0; i < n; i++) { const a = e.a + ((i * 0.618 % 1) * 2 - 1) * e.h * 0.92, d = e.r * (0.75 + 0.25 * Math.random()), T = 16 + i % 3 * 2; ok = mdPlay(mdNext(L, i), e.x + z[0], e.y + Math.sin(a) * 14, a, { late: Math.floor(i * 14 / n), vx: Math.cos(a) * d / T, vy: (Math.sin(a) * d + up - 12) / T, L: T, up: up, arc: L[0].v > 2 ? 34 : 0 }) || ok; } return ok; }
  for (let d = Math.max(28, W * 0.45); d < e.r; d += W * 0.62) { const n = Math.max(1, Math.round(2 * e.h * d / (W * 0.72) * few)); for (let i = 0; i < n; i++) { const a = e.a + (n > 1 ? (i + 0.5) / n * 2 - 1 : 0) * e.h * 0.86; ok = mdPlay(L, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, a, { late: Math.round(d / 16) }) || ok; } } return ok; }
function mdUltOf(e) { for (let i = 0; i < 2; i++) { const m = act(S.pl[i]).m; if (m.dex === e.d) return m.ultMv; } return null; } // (the last blow of an Ultimate charge or flurry doesn't say which move it was)

// 'cast': the move goes off. What a wind-up could show has been shown (mdWind)
function mdCast(e) {
  const mv = e.mn && MBYN[e.mn], P = S.pl[e.pi]; if (!mv || !mdOn()) return false; const M = mdOf(mv, mv.k, act(P).m.dex); if (!M) return false;
  if (e.t === 'land') { const Q = S.pl[1 - e.pi]; return mdPlay(M.h || M.a, Q.x, Q.y, Math.atan2(Q.y - P.y, Q.x - P.x), { pi: 1 - e.pi, up: 16 }); } // (a status shot takes hold)
  // (a charge wears its light behind it, so that whoever is running is never hidden by it)
  const a = Math.atan2(P.fy || 0, P.fx || 1);
  if (MD_SELF[mv.k]) { const L = (M.c || []).concat(M.h || M.a || []), own = L.some(function (E) { return /^Stat_/.test(MFX_F[E.f].n); }); if (!mdIn(L)) return false; let ok = mdSelf(L, e.pi, 1.5708); if (!own && mv.k !== 'heal') ok = mdRise(MD_RISE[mv.k], P.x, P.y, 6) || ok; return ok; } // (a heal's own come with the health: drawSimFx)
  if (P.dash) { const o = { run: 1, L: 90, u: true }; if (M.t) mdPlay(M.t, P.x, P.y, a, Object.assign({ pi: e.pi, up: 14 }, o)); if (M.c && mdLong(M.c) < 60) mdSelf(M.c.filter(function (E) { return mdWide([E]) > 40; }), e.pi, a, o); }
  return true; }
// A fighter winds up (asked once a frame while it does): its own cast art as it starts; light drawn together at the mouth of what is thrown or
// breathed, or in the middle of whoever sets off a blast; a glint as a blow is drawn back. Round an Ultimate stars are drawn in, and its light rises.
function mdWind(pi) {
  const P = S.pl[pi], C = P.cast, L = mdW[pi], M0 = act(P).m; if (!C || !mdOn()) return false; const mv = MV(M0, C.mi), k = mv.k, fresh = !L || L.mi !== C.mi || C.t > L.t; mdW[pi] = { mi: C.mi, t: C.t }; const M = mdOf(mv, k, M0.dex); if (!M) return false; const self = MD_SELF[k], blow = MD_BLOW[k] && !C.ult, G = mdGlow(mv, M0.dex);
  if (fresh && M.c && !self && k !== 'melee' && k !== 'flurry') mdSelf(M.c, pi, Math.atan2(C.ay, C.ax), k === 'dash' ? { u: true } : null);
  if (fresh && blow) { const w = clamp(poMid(pi) * 0.8, 11, 24); mdAdd(MD_GLINT, P.x + C.ax * w, P.y + C.ay * w * 0.7, 0, { up: poMid(pi), late: Math.max(0, C.t - 10) }); }
  if (C.ult && !still()) { const few = RMQ.matches ? 2 : 1; if (mdOnce('us' + pi, 33)) mdAdd(MD_STARS, P.x, P.y, 0, { pi: pi, up: poMid(pi) }); if (mdOnce('uh' + pi, 14 * few)) mdAdd(MD_HOOP[mv.t], P.x, P.y, 0, { pi: pi, up: -2 }); if (mdOnce('ul' + pi, 4 * few)) { const q = mdClk * 0.6; mdAdd(MD_LINE[mv.t], P.x + Math.cos(q) * 26, P.y + Math.sin(q) * 11, 0, { up: 16, u: Math.sin(q) < 0 }); } }
  if (self) return mdIn(M.c || M.h || M.a || []); if (blow) return mdIn([MD_GLINT]); if (!mdImg(G.f)) return false;
  const z = MD_AIM[k] ? poMuz(pi, C.ax, C.ay) : null, w = z && !CROSS[M0.dex] ? Math.min(12, C.t * 0.5) : 0; if (z && CROSS[M0.dex]) { const u = Math.min(1, C.t / 6); z[0] += (C.ax * 13 + poOff[pi][0] - z[0]) * u; z[1] += (C.ay * 9 - poMid(pi) + poOff[pi][1] - z[1]) * u; } /* (between a fighter's hands, until it throws them out) */ mdPut(G, G.s + G.n - 1 - Math.floor(C.t / G.ft) % G.n, P.x + (z ? z[0] + C.ax * w : 0), P.y + (z ? z[1] + C.ay * w * 0.7 : -poMid(pi)), 0, 1, !z || C.ay < -0.6); return true; } // (it closes just as the move goes off: drawn in to the mouth or the hands from a little in front of them, or behind whoever sets off a blast, so that nobody small is lost in it)
function mdTrail(pi, mv) { // what a charge leaves behind it: puffs in its type's colour, and crumbs of what its type's basic attack breaks into
  const P = S.pl[pi], D = P.dash, E = MD_PUFF[mv.t], h = MDB[mv.t].h; if (!mdOn() || !mdIn([E])) return false; if (!mdOnce('tr' + pi, RMQ.matches ? 8 : 4)) return true; const odd = mdClk >> 2 & 1; mdPlay(odd ? h : [E], P.x - D.dx * 14 + (Math.random() - 0.5) * 14, P.y - D.dy * 12 + (Math.random() - 0.5) * 8, Math.atan2(D.dy, D.dx), { up: odd ? 8 + Math.random() * 16 : 7, u: true }); return true; }
function mdDig(pi, ty) { // whoever is under the ground, going along: a shadow's wisps, spray, or clods of earth thrown up
  const E = ty === T_GHOST ? MD_DIG[0] : ty === T_WATER ? MD_DIG[1] : MD_DIG[2]; if (!mdOn() || !mdIn([E])) return false; if (still() || !mdOnce('dg' + pi, RMQ.matches ? 10 : 5)) return true; const P = S.pl[pi], a = Math.random() * 6.2832; mdAdd(E, P.x + Math.cos(a) * 14, P.y + 2 + Math.sin(a) * 6, a, { up: 4, arc: E === MD_DIG[2] ? 14 : 0, vx: Math.cos(a) * 0.5, vy: Math.sin(a) * 0.3 }); return true; }
function mdTurnEv(e) { if (!mdOn() || !mdIn([MD_PUFF[e.ty]])) return false; mdRing([MD_PUFF[e.ty]], e.x, e.y, 54, 6); return true; } // an Ultimate begins to turn
function mdGuard(pi) { const P = S.pl[pi], E = MD_DOME; if (!mdOn() || !mdIn([E])) return false; mdPut(E, E.s + (RMQ.matches ? 0 : Math.floor(mdClk / E.ft) % E.n), P.x + poOff[pi][0], P.y + poOff[pi][1] - Math.max(15, poMid(pi)), 0, 0.42); return true; } // a guard held: the games' own dome, seen through
function mdBuff(pi, k) { // a boost that lasts: a line of its colour comes up now and then
  const E = MD_LINE[MD_RISE[k]]; if (!mdOn() || !mdIn([E])) return false; if (still() || !mdOnce('bf' + k + pi, RMQ.matches ? 26 : 13)) return true; const P = S.pl[pi], q = mdClk * 0.9; mdAdd(E, P.x + Math.cos(q) * 19, P.y + Math.sin(q) * 8, 0, { up: 16, u: Math.sin(q) < 0 }); return true; }
function mdIll(pi, k) { // a status: sparks, a Z, frost, a flame, bubbles
  const I = MD_ILL[k]; if (!I || !mdOn() || !mdIn([I.E])) return false; if (still() || !mdOnce('il' + pi, I.gap)) return true; const P = S.pl[pi], z = k === 2, m = poMid(pi); mdAdd(I.E, P.x + (z ? m * 0.6 : (Math.random() - 0.5) * m * 1.5), P.y + (k === 4 ? 1 : 0), 0, { up: z ? m * 1.6 : 4 + Math.random() * m * 1.3 }); return true; }
const MD_SPOT = [[0, 0], [0.3, 0.3], [-0.25, -0.2], [0.15, -0.35], [-0.3, 0.25]];
// 'burst': a blow lands on the other fighter
function mdBurst(e) {
  if (!mdOn() || e.pi === undefined) return false; const A = S.pl[e.pi], ti = 1 - e.pi, D = S.pl[ti], mv = e.mn ? MBYN[e.mn] : null, a = Math.atan2(e.y - (A.y - 18), e.x - A.x), fn = mv && mv.k === 'flurry' && A.flurry ? A.flurry.n : 0, sc = MD_SPOT[fn % MD_SPOT.length], up = poMid(ti) * (1 + sc[1]), o = { up: up }, X = D.x + sc[0] * poMid(ti); // (a run of blows lands here and there, not all on one spot)
  if (!mv) return mbHit(e, A, a, up); const M = mdOf(mv, mv.k, e.d); if (!M) return false; const tick = e.n <= 2, on = { pi: ti, up: up };
  if (tick) { if (!mdOnce(ti + mv.n, 9)) return true; mdAdd(MD_TICK, D.x, D.y, 0, o); if (M.h && mdOnce(ti + mv.n + 'h', mdLong(M.h))) mdPlay(M.h, D.x, D.y, a, on); if (M.x && mdOnce(ti + mv.n + 'x', mdLong(M.x))) mdPlay(M.x, D.x, D.y, a); if (M.z && mv.k !== 'beam' && mdOnce(ti + mv.n + 'z', mdLong(M.z))) mdPlay(M.z, D.x, D.y, 0, { col: 1 }); return true; } // (a beam's: no more of one than has finished)
  on.ox = X - D.x; if (!mdAdd(e.fe > 1 ? MD_SUP : MD_HIT, X, D.y, 0, o)) return false; mdPlay(M.h, D.x, D.y, a, on); const k = mv.k;
  if (k === 'melee' || k === 'flurry' || k === 'dash') { mdPlay(M.x, D.x, D.y, a, { up: up }); mdPlay(M.z, D.x, D.y, 0, { col: 1 }); if (k === 'dash') mdPlay(M.k, D.x, D.y, a, on); } return true; }
// 'ko': somebody is knocked out (since 1.138.0: a white blast and a cloud, not of these games, had hidden it falling and whoever came out next)
function mdKo(e) { if (!mdOn() || !mdIn([MD_KO, MD_PUFF[0]])) return false; const pi = S.pl[1].x === e.x && S.pl[1].y === e.y ? 1 : 0; mdAdd(MD_KO, e.x, e.y, 0, { up: poMid(pi) }); if (e.fin) mdAdd(MD_CLASH, e.x, e.y, 0, { up: poMid(pi), u: true }); mdRing([MD_PUFF[0]], e.x, e.y, e.fin ? 74 : 56, RMQ.matches ? 5 : 8); return true; }
function mdThud(x, y, n) { if (mdOn() && !still()) for (let i = -1; i < 2; i += 2) mdAdd(MD_PUFF[T_GROUND], x + i * 12, y, 0, { up: 4, vx: i * (1.6 - n * 0.35), L: 14, u: true }); } // it comes down: earth to each side, less at each bounce
function mdFade(x, y) { if (mdOn()) mdAdd(MD_FADE, x, y, 0, { up: 12 }); }
// a close blow swings (a slash in S.fx): jaws, claws and fists close on whoever it reaches; what the user sweeps goes round it
function mdSlash(f) {
  if (!mdOn()) return false; const pi = Math.hypot(S.pl[0].x - f.x, S.pl[0].y - 14 - f.y) <= Math.hypot(S.pl[1].x - f.x, S.pl[1].y - 14 - f.y) ? 0 : 1, P = S.pl[pi], Q = S.pl[1 - pi], a = f.a, fx = Math.cos(a), fy = Math.sin(a), dx = Q.x - P.x, dy = Q.y - P.y, d = Math.hypot(dx, dy) || 1, hit = alive(Q) && !untarget(Q) && d < f.r + PR + 26 && (d < PR * 2 || (dx * fx + dy * fy) / d > 0.2), X = hit ? Q.x : f.x + fx * f.r * 0.7, Y = hit ? Q.y : f.y + 14 + fy * f.r * 0.6;
  if (!f.n) return mbSwing(pi, a, X, Y); const mv = MBYN[f.n], M = mv && mdOf(mv, mv.k, f.d); if (!M) return false; let ok = false;
  if (M.k) ok = mdPlay(M.k, X, Y, hit ? Math.atan2(dy, dx) : a, { pi: hit ? 1 - pi : undefined, up: hit ? poMid(1 - pi) : 16, fl: f.fl && P.flurry && P.flurry.n & 1 }); if (M.c) ok = mdSelf(M.c, pi, a) || ok; const F = M.t || M.a; if (F && !M.k) ok = mdPlay(F, f.x + fx * f.r * 0.55, f.y + 14 + fy * f.r * 0.5, a, { up: 14 }) || ok; return ok || hit || mbSwing(pi, a, X, Y); } // (one that has nothing to show for a swing that misses swings as a basic attack does)
// 'impact': a shot ends. (Whoever it struck shows its hit in mdBurst)
function mdImpact(e) {
  if (!mdOn()) return false; const a = Math.atan2(e.vy || 0, e.vx || 0), mv = e.mn ? MBYN[e.mn] : null; if (!mv) { const h = mdBase(e.d, e.ty).h; return e.hit ? true : mdIn(h) && mdPlay(h, e.x, e.y + 12, a, { up: 12, L: mdLong(h) }); } const M = mdOf(mv, MD_FAM[mv.k] === 's' ? mv.k : 'shot', e.d); if (!M) return false;
  let ok = mdPlay(M.x, e.x, e.y + 12, a, { up: 12 }); if (M.z) ok = mdPlay(M.z, e.x, e.y + 12, 0, { col: 1 }) || ok; if (!e.hit && !M.x) ok = mdPlay(M.h, e.x, e.y + 12, a, { up: 12 }) || mdAdd(MD_TICK, e.x, e.y + 12, 0, { up: 12 }) || ok; return ok || (!!e.hit && mdIn([MD_HIT])); }
// 'nova': a blast of reach e.r: a bolt from the sky and what goes off at its heart, and its area filled; an Ultimate's throws up its type's puffs all round
function mdNova(e) {
  if (!mdOn()) return false; const ult = e.mn ? null : mdUltOf(e), mv = ult || (e.mn && MBYN[e.mn]); if (!mv) return false; const own = MD_FAM[e.k] === 'n', M = mdOf(mv, own ? e.k : 'nova', e.d); if (!M) return false;
  const zone = e.k === 'rain' || e.k === 'erupt' || (!own && !ult), R = e.r, L = M.fill || (zone ? M.x || M.h || M.k : null), up = { up: 14 }; let ok = false; // (zone: one of an Ultimate's many)
  if ((ult || e.ult) && !zone) { const E = MD_PUFF[mv.t]; ok = mdRing([{ f: E.f, ft: 3, s: 0, n: E.n, d: -1, u: false, h: 0, v: 0 }], e.x, e.y, R, RMQ.matches ? 6 : 9, mv.k === 'dash' || mv.k === 'flurry'); } // (behind everyone when there are blows still to come)
  if (M.z) ok = mdPlay(M.z, e.x, e.y, 0, { col: 1, up: 4 }) || ok; if (M.x) ok = mdPlay(M.x, e.x, e.y, 1.5708, up) || ok; if (L && L !== M.x) ok = mdFill(L, e.x, e.y, R, zone ? 5 : 14) || ok; if (M.k && !zone) ok = mdPlay(M.k, e.x, e.y, 1.5708, up) || ok; if (ult && M.h) ok = mdFill(M.h, e.x, e.y, R * 0.8, 5) || ok; return ok; }
// 'spray': a cone breathed from (e.x, e.y) along e.a, e.r long and e.h wide to each side
function mdSpray(e) {
  const mv = e.mn && MBYN[e.mn]; if (!mv || !mdOn()) return false; const M = mdOf(mv, 'cone', e.d); if (!M || !mdPour(M.pour, e, M.thrown)) return false; if (M.thrown && M.a && M.a !== M.pour) mdPour(M.a, e, false); return true; } // (rocks flung over a field of fire)
// A shot in flight: what flies, turned along its way, and what it sheds. An Ultimate's is three, winding round each other.
function mdShot(p, t) {
  if (!mdOn()) return false; if (p.mv.basic) return mbShot(p, t); if (!p.mv.n) return false; const M = mdOf(p.mv, MD_FAM[p.mv.k] === 's' ? p.mv.k : 'shot', p.d), L = M && M.fly; if (!mdIn(L)) return false; const a = Math.atan2(p.vy, p.vx), ult = !!p.mv.ult, W = mdWide(L), n = ult ? 3 : p.mv.k === 'hex' && W <= 16 ? 6 : 1; // (a powder or a tune is a small cloud of them)
  mdK = bxSc(MD_SC); mdShade(p, clamp(W * 0.3, 5, 14)); const O = mdOut(p, t), sm = ctx.imageSmoothingEnabled, R = n > 3 ? 13 : n > 1 ? Math.min(24, W * mdK * 0.45) : 0, c = Math.cos(a), k = Math.sin(a); if (p.mdN === undefined) p.mdN = Math.floor(Math.random() * 8); ctx.imageSmoothingEnabled = false;
  for (let j = n - 1; j >= 0; j--) { const q = t * (n > 3 ? 0.12 : 0.3) + j * 6.2832 / n, o = Math.sin(q) * R * (n > 3 && j & 1 ? 0.5 : 1), l = Math.cos(q) * R * (n > 3 ? 1.1 : 0.5), X = p.x + O[0] + c * l - k * o, Y = p.y + O[1] + k * l + c * o; for (let i = 0; i < L.length; i++) { const E = L[i]; if (!MFX_F[E.f].b) mdBlit(ctx, E.f, E.s + Math.floor((t + p.mdN * 5 + j * 4) / E.ft) % E.n, X, Y, a, E.d); } } ctx.imageSmoothingEnabled = sm;
  if (M.s && M.s !== L && !still() && Math.floor(t / 5) !== p.mdT) { p.mdT = Math.floor(t / 5); mdPlay(M.s, p.x, p.y + 12, a, { up: 12 }); } return true; }
function mdOut(p, t) { // a shot leaves from the mouth or the hands, and comes down to its own line as it goes: how far off that line it still is
  if (p.mdO === undefined) { const P = S.pl[p.own], z = poMuz(p.own, p.vx / (Math.hypot(p.vx, p.vy) || 1), p.vy / (Math.hypot(p.vx, p.vy) || 1)); p.mdA = t; p.mdO = Math.hypot(p.x - P.x, p.y + 12 - P.y) < 46 ? [P.x + z[0] - p.x, P.y + z[1] - p.y] : null; if (p.mdO) p.mdT0 = clamp(Math.abs(p.mdO[1]) * 0.6, 8, 24); }
  const u = p.mdO ? 1 - (t - p.mdA) / p.mdT0 : 0, e = u * u * (3 - 2 * u); return u > 0 ? [p.mdO[0] * u * u, p.mdO[1] * e] : MD_NO; }
const MD_NO = [0, 0];
function mdShade(p, w) { gA.globalAlpha = 0.22; gA.fillStyle = '#000000'; bxOval(gA, p.x, p.y + 13, w, 3.4); gA.globalAlpha = 1; } // its shadow
// A beam of fighter pi from (x1, y1) to (x2, y2), w wide: the games' own (js/battle/beams.js), light gathered at its mouth, puffs where it ends, its move's own pieces streaming down it
function mdBeam(pi, mv, x1, y1, x2, y2, w, t) {
  const P = S.pl[pi], B = P.beam, d = act(P).m.dex; if (!B || !mdOn()) return false; { const l = Math.hypot(x2 - x1, y2 - y1) || 1, z = poMuz(pi, (x2 - x1) / l, (y2 - y1) / l); x1 = P.x + z[0]; y1 = P.y + z[1]; } { const v = MFX_F[bmOf(mv, d).f].v, k = clamp((v[2] >> 1) * w * 2.24 / v[3] - 8, 0, Math.hypot(x2 - x1, y2 - y1) * 0.4), q = Math.atan2(y2 - y1, x2 - x1); x1 += Math.cos(q) * k; y1 += Math.sin(q) * k; } /* (its round end is as far back as it is wide: it starts at the hands, and whoever fires it is seen) */ const M = mdOf(mv, 'beam', d), n = M ? bmDraw(pi, mv, d, B, x1, y1, x2, y2, w, t) : 0; if (!n) return false; const a = Math.atan2(y2 - y1, x2 - x1), ux = Math.cos(a), uy = Math.sin(a), G = mdGlow(mv, d);
  if (mdImg(G.f) && (B.hold || B.t > 4)) mdPut(G, G.s + (w < 16 ? 6 : 4) + (RMQ.matches ? 1 : Math.floor(t / 3) % (w < 16 ? 2 : 3)), x1, y1, 0); if (still() || B.mdT === t) return true; const X = x1 + ux * n, Y = y1 + uy * n + 12, L = Math.hypot(x2 - x1, y2 - y1);
  if ((B.hold || B.t > 3 && n > L - 1) && mdOnce('be' + pi, RMQ.matches ? 14 : 6)) mdAdd(MD_PUFF[mdInk(mv, d)], X + (Math.random() - 0.5) * w, Y + (Math.random() - 0.5) * w, 0, { up: 12 }); const t0 = Math.max(t - 4, B.mdT === undefined ? t - 1 : B.mdT); B.mdT = t; if (!M.run || !mdIn(M.run)) return true;
  const wide = mdWide(M.run), gap = Math.max(wide < 24 ? 2 : 3, Math.round(wide / 12)) * (RMQ.matches ? 2 : 1), T = clamp(Math.round(L / 20), 12, 24);
  if (B.t > 4) for (let k = t0 + 1; k <= t; k++) { if (k % gap) continue; const o = (Math.random() - 0.5) * w * 0.9; mdPlay(mdNext(M.run, k / gap), x1 - uy * o, y1 + 12 + ux * o, a, { up: 12, vx: ux * L / T, vy: uy * L / T, L: T }); } return true; }
// Where one of an Ultimate's jets ends: the move's own splash
function mdJet(pi, mv, j, x, y, a) { const M = mdOn() && mdOf(mv, mv.k, act(S.pl[pi]).m.dex); if (M && M.x && mdOnce('jet' + pi + j, 9)) mdPlay(M.x, x, y + 12, a, { up: 6 }); }
// Something about to fall on (x, y) from h px up (an Ultimate's rain)
function mdFall(q, h) {
  const d = act(S.pl[q.own]).m.dex, M = mdOn() && mdOf(q.mv, 'rain', d); if (!M || M.z) return !!(M && mdIn(M.z)); const S1 = mdOf(q.mv, 'shot', d), L = M.t || (S1.fly && mdWide(S1.fly) <= 64 ? S1.fly : null); if (!mdIn(L)) return false; for (let i = 0; i < L.length; i++) { const E = L[i]; if (!MFX_F[E.f].b) mdPut(E, E.s + Math.floor(mdClk / E.ft) % E.n, q.x + h * 0.14, q.y - h, 1.71); } return true; }
function mdSpot(k, x, y, r) { // now and then a small piece somewhere on a pool r wide: flames, bubbles, a glint of frost
  const E = MD_POOL[k]; if (!mdOn() || !mdIn([E])) return false; if (still() || !mdOnce('zo' + k + x, RMQ.matches ? 12 : 5)) return true; const a = Math.random() * 6.2832, q = Math.sqrt(Math.random()) * r * 0.86; mdAdd(E, x + Math.cos(a) * q, y + Math.sin(a) * q * 0.64, 0, { up: k === 'fire' ? 8 : 3 }); return true; }

// ----- basic attacks -----
// Most of what is thrown in a match is a basic attack: it was a bead of light in its type's colour. A Grass type flicks leaves now, a
// Rock type lobs stones, claws or fangs close on whoever is in reach; every third is a bigger one that breaks open.
function mbNear(m) { return m.es[1] > m.es[3] * 1.05; } // it strikes (rules.js); the others throw
function mbParts(m) { const B = mdBase(m.dex, m.ty[0]); return mbNear(m) ? [B.k, B.x].concat(B.c ? [B.c] : []) : [B.t, B.h, B.s, B.x]; }
function mbShot(p, t) {
  if (p.mdB === undefined) { p.mdB = S.pl[p.own].sn % 3 === 0; p.mdN = Math.floor(Math.random() * 8); p.mdD = act(S.pl[p.own]).m.dex; } const big = p.mdB, L = mdBase(p.mdD, p.mv.t)[big ? 's' : 't']; if (!mdIn(L)) return false; const v = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / v, uy = p.vy / v, E = L[0], a = Math.atan2(p.vy, p.vx), sm = ctx.imageSmoothingEnabled; mdK = bxSc(MD_SC);
  mdShade(p, big ? 9 : 6); const O = mdOut(p, t); ctx.imageSmoothingEnabled = false; for (let i = 2; i >= 0; i--) { ctx.globalAlpha = i ? 0.42 - i * 0.14 : 1; mdBlit(ctx, E.f, E.s + Math.floor((t + p.mdN * 5 - i * 2) / E.ft + E.n * 9) % E.n, p.x + O[0] - ux * i * 11, p.y + O[1] - uy * i * 11, a, E.d); } ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm; return true; } // (two paler ones behind it, so that the eye can follow it)
function mbHit(e, A, a, up) { // a basic attack lands
  const m = act(A).m, near = mbNear(m), third = A.sn % 3 === 0, L = mdBase(m.dex, e.ty)[third ? 'x' : 'h'], D = S.pl[1 - e.pi]; if (near && !third) return mdAdd(MD_TICK, D.x, D.y, 0, { up: up }); if (!mdIn(L)) return false; mdPlay(L, D.x, D.y, a, { up: up, L: mdLong(L) }); mdAdd(e.fe > 1 ? MD_SUP : MD_TICK, D.x, D.y, 0, { up: up }); return true; }
function mbSwing(pi, a, x, y) { // a basic blow: it swings from the other side each time
  const P = S.pl[pi], m = act(P).m, B = mdBase(m.dex, m.ty[0]); if (!mdIn(B.k)) return false; const Q = S.pl[1 - pi], on = Math.hypot(Q.x - x, Q.y - y) < 2, o = { pi: on ? 1 - pi : undefined, up: on ? poMid(1 - pi) : 16, L: mdLong(B.k), fl: !!(P.sn & 1) }; mdPlay(B.k, x, y, a, o); if (B.c) mdPlay(B.c, P.x, P.y, a, { pi: pi, up: 14, L: mdLong(B.c), fl: o.fl }); return true; }
