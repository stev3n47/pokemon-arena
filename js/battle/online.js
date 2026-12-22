'use strict';
// Battle: online 1v1 over WebRTC: the host's machine runs the match, the guest's shows it.
// ===== ONLINE 1v1 (WebRTC) =====
// Two browsers battle peer to peer. The host runs the real match: the guest's input takes the CPU's place, and after
// each frame the host sends only what changed (fields of the match state, the effect events, new floating text).
// The guest draws what it is sent, mirrored so it is always side 0 on its own screen, and sends its controls back.
// Rooms are found through the free PeerJS broker (0.peerjs.com); after that the match runs browser to browser, with
// PeerJS's free TURN relay for networks that block a direct line. ?peer=host:port points at your own PeerServer.
const NET_V = 1, NET_PFX = 'pkarena-v' + NET_V + '-';
const NET_LOCAL = { team: 1, an: 1, at0: 1, once: 1, row: 1, snSeen: 1, alen: 1, gb: 1 }; // side fields the renderer keeps for itself
const NET_SKIP = { ev: 1, ais: 1, pl: 1, fx: 1 }; // sent another way, or not needed to draw
const PVP = Object.assign({}, DIFF.normal, { out: 1 }); // two people: none of the CPU handicaps
let NET = null, netGame = false, NTOK = null;
function netTok() { // the shared tables (Pokemon, moves) travel as short tokens, not copies
  if (NTOK) return NTOK; NTOK = new Map();
  MONS.forEach(function (m) { NTOK.set(m, '\u0001m' + m.dex); const u = m.ultMv; if (u && !NTOK.has(u)) { NTOK.set(u, '\u0001u' + m.dex); if (u.q && !NTOK.has(u.q)) NTOK.set(u.q, '\u0001Q' + m.dex); } }); for (const k in MEGA) NTOK.set(MEGA[k], '\u0001g' + k); // (g, since 1.126.0: a Mega form)
  MOVES.forEach(function (m, i) { if (!NTOK.has(m)) NTOK.set(m, '\u0001v' + i); if (m.q && !NTOK.has(m.q)) NTOK.set(m.q, '\u0001q' + i); });
  NTOK.set(PVP, '\u0001p'); return NTOK;
}
function netRep(k, v) { if (k === 'src') return undefined; if (typeof v === 'number') return v === Math.round(v) ? v : Math.round(v * 100) / 100; if (v && typeof v === 'object') { const t = (NTOK || netTok()).get(v); if (t) return t; } return v; }
function netRev(k, v) { if (typeof v !== 'string' || v.charCodeAt(0) !== 1) return v; const c = v.charAt(1), n = +v.slice(2), m = BYDEX[n]; return c === 'm' ? m : c === 'g' ? MEGA[n] : c === 'u' ? m && m.ultMv : c === 'Q' ? m && m.ultMv && m.ultMv.q : c === 'v' ? MOVES[n] : c === 'q' ? MOVES[n] && MOVES[n].q : c === 'p' ? PVP : null; }
function netDiff(seen, obj, skip) { // "field":json for each field of obj that changed since it was last sent
  const out = [];
  for (const f in obj) { if (skip && skip[f]) continue; let s = JSON.stringify(obj[f], netRep); if (s === undefined) s = 'null'; if (seen[f] !== s) { seen[f] = s; out.push(JSON.stringify(f) + ':' + s); } }
  for (const f in seen) if (!(f in obj) && seen[f] !== 'null') { seen[f] = 'null'; out.push(JSON.stringify(f) + ':null'); }
  return out;
}
function netDelta(full) { // host: the match state that changed since the last send (all of it when full), as JSON text
  netTok(); if (full) NET.seen = {}; const sn = NET.seen, parts = netDiff(sn.S || (sn.S = {}), S, NET_SKIP);
  for (let i = 0; i < 2; i++) {
    const P = S.pl[i], ps = netDiff(sn['p' + i] || (sn['p' + i] = {}), P, NET_LOCAL); if (ps.length) parts.push('"p' + i + '":{' + ps.join(',') + '}');
    const ts = []; for (let j = 0; j < P.team.length; j++) { const q = netDiff(sn['t' + i + j] || (sn['t' + i + j] = {}), P.team[j]); if (q.length) ts.push('"' + j + '":{' + q.join(',') + '}'); }
    if (ts.length) parts.push('"t' + i + '":{' + ts.join(',') + '}');
  }
  return '{' + parts.join(',') + '}';
}
function netApply(d, a) { // guest: fold the host's update into the local view, mirrored so that you are side 0
  for (const k in d) {
    const v = d[k];
    if (k === 'p0' || k === 'p1') { const P = S.pl[k === 'p0' ? 1 : 0], ox = P.x, oy = P.y, me = P === S.pl[0], mine = me && NET.pw, f = mine ? [P.fx, P.fy, P.moving] : null, dg = P.dodgeT; Object.assign(P, v); if ('x' in v) P.hostX = v.x; if ('y' in v) P.hostY = v.y; P.x = ox; P.y = oy; if (mine) { P.moving = f[2]; if (!P.cast) { P.fx = f[0]; P.fy = f[1]; } } if (me) { if ('dodgeT' in v) P.hDodge = v.dodgeT; if (a !== undefined && a < NET.ldE) P.dodgeT = dg; } } // the drawn spot eases toward the host's (netAim, netGuestTick), so a late or bunched packet does not jerk; your own facing and walk stay as you steer
    else if (k === 't0' || k === 't1') { const T = S.pl[k === 't0' ? 1 : 0].team; for (const j in v) T[j] = Object.assign(T[j] || {}, v[j]); }
    else { if ((k === 'proj' || k === 'tele') && v) v.forEach(function (o) { o.own = 1 - o.own; }); else if (k === 'over' && v) v.win = 1 - v.win; S[k] = v; }
  }
  netAim(a);
}
// Since 1.79.0 the guest moves its own fighter the moment it steers, as the host will, instead of a round trip later:
// walking, the slower walk while a move is readied and just after it, rolls, dashes, standing still for a beam, a
// speed-up, an ultimate's freeze and a hit's shove. The host still decides everything: each update says which of the
// guest's ticks it has played (a), and the guest draws itself where the host has it, then walks again from there the
// steps the host has not had yet (NET.ph: tick, dx, dy, kind 0 walk / 1 roll / 2 dash, pace), through moveP as the
// host will (netReplay), so a step the host played differently (a hit, a stagger, a rock) is put right as soon as an
// update says so. Timers the host sends (a move's cooldown, the roll's, a stagger, a freeze) are turned into the
// guest's own ticks (NET.cdTo, dgTo, busy, kHb) so it starts things when the host will.
function netAim(a) {
  const H = NET.ph, P = S.pl[0], F = act(P);
  if (a > NET.tick + 30) { a = undefined; NET.lastA = -1; if (NET.open && !(performance.now() - NET.bkAt < 1000)) netIsBack(); } /* (and since 1.91.0 the host is asked to take your controls again from your next message, as after an app switch: a stop too short to notice left it ahead of you) */ // the host has played half a second more of your ticks than you have made: your page was stopped and the host went on. Its word on your timers is about ticks still to come (and its words just before, as your page stopped, set them too far on): you are drawn where it has you, and your moves wait for its word, till it takes your controls again from your next message and its next word sets them afresh (since 1.89.0)
  if (a !== undefined) {
    NET.lastA = a; while (H.length && H[0] <= a) H.splice(0, 5);
    const hb = a + (S.hitstop | 0) + (S.intro | 0), D = P.dash, de = D ? hb + (D.t | 0) + (F && F.m && MV(F.m, D.mi).ult && D.pass < 2 ? 16 * (2 - D.pass) : 0) : 0, B = P.beam, be = B ? hb + (B.t | 0) + (B.hold ? 1 : 0) : 0, bw = B && F && F.m && MV(F.m, B.mi).q.walk || 0, wb = Math.max(de, bw ? 0 : be, hb + Math.max(P.hDodge | 0, P.lock | 0, P.koT | 0)), rb = Math.max(de, be, hb + Math.max(P.lock | 0, P.koT | 0));
    if (B) { NET.bm = [a, be]; NET.bw = bw; } else if (NET.bm[1] > a && a >= NET.bm[0]) NET.bm[1] = a; // a beam roots you where you stand till it ends (a clash holds it on); while jets spin round you, you walk slowly (NET.bw)
    if (a >= NET.haS) NET.haE = hb + (P.haste | 0) - 1; NET.boE = hb + (P.boost | 0) - 1; // (your speed-up runs out on the host's count)
    if (D) netDashSync(P, D, a, hb); else if (NET.ds && a >= NET.ds.s && !(P.cast && P.cast.mi === NET.ds.mi)) netDsOff(); // a dash of yours the host has not made, or has ended early (against a rock): its steps go
    for (let i = 0; i < H.length; i += 5) if (H[i] <= (H[i + 3] === 2 ? hb : H[i + 3] ? rb : wb)) H[i + 1] = H[i + 2] = 0; // the host does not walk you through a freeze, a roll, a dash or a stagger, nor roll you through a stagger
    const sw = a < NET.swS ? NET.swS + 40 : 0; NET.busy = Math.max(wb, sw); NET.busyR = Math.max(rb, sw); if (a >= NET.swS) NET.swTo = hb + (P.swapCd | 0); NET.kx = +P.kx || 0; NET.ky = +P.ky || 0; NET.kHb = hb; const dc = hb + (P.dodgeCd | 0); NET.dgTo = a < NET.ldE ? Math.max(NET.dgTo, dc) : dc; // (the host's timers stand still through a freeze)
    if (F && F.m) {
      for (let i = 0; i < 4; i++) NET.cdTo[i] = hb + ((F.cds && F.cds[i]) | 0);
      const C = P.cast, mv = C && MV(F.m, C.mi);
      if (mv && mv.q) { if (NET.cmi !== C.mi && a <= NET.ce) netUnCast(); if (!(NET.c0 <= a && a <= NET.ce)) { NET.c0 = a; NET.cax = +C.ax || 0; NET.cay = +C.ay || 0; NET.ccr = !!C.cr; } NET.ce = hb + C.t; NET.cw = C.t0 | 0; NET.cmi = C.mi; NET.cm = mv.q.wind >= 18 ? 0.25 : 0.55; NET.re = NET.ce + netRec(mv.k); NET.hold = NET_HOLD[mv.k] ? NET.ce : 0; } // the host is readying a move: its timing wins
      else if (NET.c0 + 2 <= a && a <= NET.ce - 2) { netUnCast(); NET.ce = NET.re = a; NET.hold = 0; } // one you started is not on the host: it did not take
      else if (B) NET.re = be + 12; else if (a >= NET.ce && !D) NET.re = hb + (P.rec | 0); // (the slower walk after a dash or a beam starts when it ends)
      if (F.ult < ULT_MAX) NET.ultOff = false;
      for (let i = 0; i < H.length; i += 5) if (!H[i + 3]) { const m = netSlow(H[i]); if (m !== H[i + 4]) { H[i + 1] *= m / H[i + 4]; H[i + 2] *= m / H[i + 4]; H[i + 4] = m; } } // steps still on their way, walked at the wrong pace for a move the host did (or did not) start: as the host will walk them
    }
  }
  for (let k = 0; k < 2; k++) { const Q = S.pl[k]; if (Q.hostX === undefined) continue; let x = Q.hostX, y = Q.hostY; if (k === 0 && NET.pk && a !== undefined) { const o = netReplay(Q, x, y, a); x = o.x; y = o.y; } Q.tx = x; Q.ty = y; if (Q.x === undefined || Math.hypot(x - Q.x, y - Q.y) >= 48) { Q.x = x; Q.y = y; } } // a real jump snaps
}
function netReplay(P, x, y, a) { // guest: your steps the host has not played yet (NET.ph), walked again from where it last had you, a tick at a time as stepSide walks them: a hit's shove first, then your step, each through moveP, so a step into a rock slides round it as it will on the host
  const H = NET.ph, o = { x: x, y: y }; let kx = NET.kx, ky = NET.ky, i = 0;
  for (let t = a + 1; t <= NET.tick; t++) {
    if (t > NET.kHb && Math.abs(kx) + Math.abs(ky) > 0.1) { if (!P.air) moveP(S, o, kx, ky); kx *= 0.78; ky *= 0.78; } // (0.78 a tick, as stepSide slows it)
    for (; i < H.length && H[i] <= t; i += 5) if (H[i + 1] || H[i + 2]) moveP(S, o, H[i + 1], H[i + 2]);
  }
  NET.kx = kx; NET.ky = ky; return o;
}
function netKnock(P) { let kx = NET.kx, ky = NET.ky; const o = { x: P.tx, y: P.ty }; if (!P.air) moveP(S, o, kx, ky); NET.kx = kx * 0.78; NET.ky = ky * 0.78; P.x += o.x - P.tx; P.y += o.y - P.ty; P.tx = o.x; P.ty = o.y; } // a tick of it, on your side
const NET_HOLD = { flurry: 1, air: 1, burrow: 1, leap: 1 }; // moves that move you themselves once they go off: the guest waits for the host's (a dash it plays itself, netDash)
function netRec(k) { return k === 'nova' || k === 'cone' ? 14 : k === 'melee' || k === 'shot' ? 8 : 0; } // (as fire sets P.rec)
function netPush(g, dx, dy, r, m) { NET.ph.push(g, dx, dy, r, m); if (NET.ph.length > 600) NET.ph.splice(0, 5); } // (two seconds with no word from the host: the oldest steps go)
function netSlow(g) { return NET.bw && g > NET.bm[0] && g <= NET.bm[1] ? NET.bw : g > NET.c0 && g <= NET.ce ? NET.cm : g > NET.ce && g < NET.re ? 0.6 : 1; } // your walk's pace on tick g of yours: readying a move, just after one, or neither (as stepSide and walkMul have it)
function netAimAt(P, inp) { const E = S.pl[1], ex = E.tx !== undefined ? E.tx : E.x, ey = E.ty !== undefined ? E.ty : E.y; let ax = ex - P.tx, ay = ey - P.ty; const ad = Math.hypot(ax, ay); if (ad < 0.5) { ax = P.fx; ay = P.fy; } else { ax /= ad; ay /= ad; } const im = inp.af ? null : inp.aim; if (im && Math.abs(im.x) + Math.abs(im.y) > 0.1) { ax = im.x; ay = im.y; } return [ax, ay]; } // the aim stepSide takes for you: your stick or mouse, else at the foe where the host last had it
function netCAim(P, inp) { const d = netAimAt(P, inp); NET.cax = d[0]; NET.cay = d[1]; NET.ccr = inp.tx !== undefined; }
function netHS(E, mv, cls) { // the freeze a hit of yours on the foe will set off on the host (hurt), or 0 if it will not land
  const F = act(E), A = act(S.pl[0]); if (!F || F.hp <= 0 || E.koT > 0 || untarget(E) || E.inv > 0 || E.guard > 0) return 0;
  const t = mv.t === undefined ? A.m.ty[0] : mv.t; let e = effMul(t, A.m, F.m); if (mv.basic || mv.ult) e = Math.max(e, 0.5); if (e === 0) return 0;
  let hs = FEEL[cls === 'm' || mv.basic ? 'tap' : mv.ult ? 'ult' : mv.p <= 50 ? 'light' : mv.p <= 85 ? 'mid' : mv.p <= 110 ? 'heavy' : 'huge'].hs; if (e > 1 && !mv.basic) hs += 2; if (t === T_ELEC && hs > 0) hs += 2; return hs;
}
function netDashStep(D, o, mv, g, ax, ay) { // a tick of your dash on o ({x, y}), as stepSide moves it: the step, and the dash as it goes on (null once over). Its landing freezes the fight (NET.fz), a rock stops it and bounces you back
  const q = mv.q, E = S.pl[1], ex = E.tx !== undefined ? E.tx : E.x, ey = E.ty !== undefined ? E.ty : E.y, up = alive(E);
  if (mv.hm && !D.tg && up && !untarget(E)) { const cur = Math.atan2(D.dy, D.dx); let da = Math.atan2(ey - o.y, ex - o.x) - cur; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; const na = cur + clamp(da, -0.09, 0.09); D.dx = Math.cos(na); D.dy = Math.sin(na); }
  const dx = D.dx * q.spd, dy = D.dy * q.spd, ob = moveP(S, o, dx, dy);
  if (!D.hit && up && Math.hypot(ex - o.x, ey - o.y) < PR * 2 + (mv.ult ? 22 : 8)) { D.hit = true; const hs = netHS(E, mv, mv.ult && D.pass < 2 ? 'm' : undefined); if (hs) NET.fz = Math.max(NET.fz, g + hs); }
  if (ob >= 0) { if (mv.ult && D.pass < 2) D.t = 1; else { NET.re = g + 16; NET.kx = -ax * 2; NET.ky = -ay * 2; NET.kHb = g; return [dx, dy, null]; } }
  if (--D.t <= 0) { if (mv.ult && D.pass < 2 && up) { const rx = ex - o.x, ry = ey - o.y, rd = Math.hypot(rx, ry) || 1; return [dx, dy, { s: D.s, mi: D.mi, t: 16, dx: rx / rd, dy: ry / rd, pass: D.pass + 1, hit: false, tg: D.tg }]; } NET.re = g + 14; return [dx, dy, null]; }
  return [dx, dy, D];
}
function netDash(P, g, inp, pg) { // guest, each tick of your dash: moved as stepSide moves it, the host's word puts it right (pg: the tick to file the step under, when catching up)
  const D = NET.ds; P.moving = NET.pw = true; if (g <= NET.kHb) return;
  const o = { x: P.tx, y: P.ty }, ad = netAimAt(P, inp), r = netDashStep(D, o, MV(act(P).m, D.mi), g, ad[0], ad[1]);
  P.x += o.x - P.tx; P.y += o.y - P.ty; P.tx = o.x; P.ty = o.y; P.fx = D.dx; P.fy = D.dy; netPush(pg || g, r[0], r[1], 2, 1); NET.ds = r[2];
}
function netDashSync(P, D, a, hb) { // guest: the host has you dashing. The rest of it, from the host's word, a tick at a time, in place of the one you guessed (which may have gone off a tick before or after the host's)
  const mv = MV(act(P).m, D.mi), H = NET.ph, g = NET.tick; if (!mv || !mv.q || P.hostX === undefined) return;
  const o = { x: P.hostX, y: P.hostY }, St = []; let d = { s: a, mi: D.mi, t: D.t | 0, dx: +D.dx || 0, dy: +D.dy || 0, pass: D.pass | 0, hit: !!D.hit, tg: !!P.tgC }, t = a + 1; NET.fz = Math.min(NET.fz, hb);
  for (; t <= g && d; t++) { if (t <= hb || t <= NET.fz) continue; const E = S.pl[1], ex = (E.tx !== undefined ? E.tx : E.x) - o.x, ey = (E.ty !== undefined ? E.ty : E.y) - o.y, el = Math.hypot(ex, ey) || 1, r = netDashStep(d, o, mv, t, ex / el, ey / el); St.push(t, r[0], r[1], 2, 1); d = r[2]; }
  const end = d ? g : t - 1, N = []; for (let i = 0; i < H.length; i += 5) if (H[i] > end) N.push(H[i], H[i + 1], H[i + 2], H[i + 3], H[i + 4]); // your own steps after it stay
  H.length = 0; for (let i = 0; i < St.length; i++) H.push(St[i]); for (let i = 0; i < N.length; i++) H.push(N[i]); NET.ds = d;
}
function netDsOff() { const H = NET.ph; NET.ds = null; for (let i = 0; i < H.length; i += 5) if (H[i + 3] === 2) H[i + 1] = H[i + 2] = 0; }
function netUnCast() { if (NET.cmi === 9) { NET.ultOff = false; NET.fz = 0; } else NET.mcd[NET.cmi] = 0; if (NET.ds) netDsOff(); } // a move you started that the host did not take (or a roll dropped): it costs no wait, its freeze is off (since 1.126.0: a Mega Evolution's is long), and its dash does not go
function netMove(P, dx, dy) { const o = { x: P.tx, y: P.ty }; moveP(S, o, dx, dy); P.x += o.x - P.tx; P.y += o.y - P.ty; P.tx = o.x; P.ty = o.y; }
function netStep(inp) { // guest, each tick: your own moves, as stepSide will play them on the host
  const P = S.pl[0], F = act(P), g = NET.tick; NET.pw = false; if (!NET.pk || !F || !F.m || NET.lastA < 0) return; // (not before the host's word says which of your ticks it has played: a host older than 1.79.0 never does, and you are drawn where it has you, as then)
  if (P.act !== NET.pAct) { NET.pAct = P.act; NET.mcd = []; NET.ultOff = false; }
  if (inp.dodge && !NET.prd) NET.pgT = 12; NET.prd = !!inp.dodge; // a dodge press waits 12 ticks for the roll to be ready, as the host keeps it (netRin)
  if (g <= NET.fz) return; // a freeze you set off yourself: an ultimate's, or your dash landing
  if (g > NET.kHb && Math.abs(NET.kx) + Math.abs(NET.ky) > 0.1 && !S.over && !(S.intro > 0) && F.hp > 0 && !(P.koT > 0)) netKnock(P); // a shove the host is still sliding you through
  if (S.over || S.intro > 0 || S.slowT > 0 || F.hp <= 0 || P.air || P.flurry || (F.st && (F.st.k === 2 || F.st.k === 3))) { NET.ldT = 0; NET.ds = null; return; }
  if (NET.ds) { if (NET.pgT > 0) NET.pgT--; netDash(P, g, inp); return; }
  if (inp.swap >= 0 && inp.swap < P.team.length && inp.swap !== P.act && g >= NET.swTo && g > NET.busy && !(g > NET.c0 && g <= NET.ce) && !(g >= NET.bm[0] && g <= NET.bm[1]) && P.team[inp.swap].hp > 0) { NET.swS = g; NET.busy = NET.busyR = g + 40; NET.swTo = g + 210; NET.pgT = NET.ldT = P.dodgeT = 0; P.moving = false; return; } // a swap: the one sent out stands still while it is thrown in (P.lock 40)
  const M = F.m; let ix = netRep('', +inp.mx || 0), iy = netRep('', +inp.my || 0); const il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
  if (!(NET.ldT > 0) && NET.pgT > 0 && g > NET.busyR && g >= NET.dgTo && !(g >= NET.bm[0] && g <= NET.bm[1]) && !(NET.hold && NET.lastA < NET.hold && g >= NET.hold)) { // a roll: the host starts it on this tick of yours (since 1.103.0 not in your beam, nor once a flurry, leap, flight or dig goes off, where the host takes none: the press waits, as there)
    NET.pgT = 0;
    let dx = ix, dy = iy;
    if (il < 0.2) { const E = S.pl[1]; let ax = E.x - P.x, ay = E.y - P.y; const ad = Math.hypot(ax, ay); if (ad < 0.5) { ax = P.fx; ay = P.fy; } else { ax /= ad; ay /= ad; } const im = inp.af ? null : inp.aim; if (im && Math.abs(im.x) + Math.abs(im.y) > 0.1) { const l = Math.hypot(im.x, im.y) || 1; ax = im.x / l; ay = im.y / l; } dx = -ax; dy = -ay; }
    else { const n = Math.hypot(dx, dy); dx /= n; dy /= n; }
    NET.ldT = 11; NET.ldx = dx; NET.ldy = dy; NET.dgTo = g + 150; NET.ldE = g + 10; if (NET.ce >= g) { netUnCast(); NET.ce = NET.re = g - 1; NET.hold = 0; } // (a roll drops a move being readied)
  }
  else if (NET.pgT > 0) NET.pgT--;
  if (NET.ldT > 0) { NET.ldT--; netMove(P, NET.ldx * 7.4, NET.ldy * 7.4); P.dodgeT = NET.ldT; P.moving = NET.pw = true; netPush(g, NET.ldx * 7.4, NET.ldy * 7.4, 1, 1); return; }
  if (g <= NET.busy) return;
  if (NET.hold) { if (NET.lastA >= NET.hold) NET.hold = 0; else if (g >= NET.hold) return; }
  NET.pw = true; const cast = g > NET.c0 && g <= NET.ce;
  if (!cast && g > NET.ce && g >= NET.re) { // a move or the ultimate starts on this tick: the walk slows from the next
    let mi = -1; if (inp.ult && F.ult >= ULT_MAX && !NET.ultOff) mi = 9; else if (inp.move >= 0 && inp.move < M.mv.length && g >= (NET.cdTo[inp.move] | 0) && g >= (NET.mcd[inp.move] | 0)) mi = inp.move;
    const mv = mi >= 0 && MV(M, mi); if (mv && mv.q) { const fz = mi === 9 ? FEEL[megaCan(S, P, F) ? 'mega' : 'ultCast'].hs : 0; NET.c0 = g; NET.ce = g + fz + mv.q.wind; NET.cw = mv.q.wind; NET.cmi = mi; NET.cm = mv.q.wind >= 18 ? 0.25 : 0.55; NET.re = NET.ce + netRec(mv.k); NET.hold = NET_HOLD[mv.k] ? NET.ce : 0; if (fz) NET.fz = g + fz; if (mi === 9) NET.ultOff = true; else NET.mcd[mi] = NET.ce + mv.q.cd; netCAim(P, inp); } // (an ultimate's cut-in freezes the fight first, a Mega Evolution for longer)
  }
  else if (g > NET.c0 && g <= NET.ce && NET.ce - g + 1 > NET.cw * 0.4) netCAim(P, inp); // the aim it goes off at sets until the last 40% of the readying, as stepSide's
  if (g >= NET.ce && NET.ce > NET.c0 && NET.fired !== NET.c0 && g - NET.ce < 12) { const e = NET.ce, mv = MV(M, NET.cmi), q = mv && mv.q; NET.fired = NET.c0; // the move goes off on tick e, as fire has it, once (already gone, if the host's word of it came late)
    if (q && mv.k === 'dash') { NET.ds = { s: e, mi: NET.cmi, t: q.t, dx: NET.cax, dy: NET.cay, pass: 0, hit: false, tg: NET.ccr }; P.moving = true; for (let k = e + 1; k <= g && NET.ds; k++) netDash(P, k, inp, g); return; } // a dash moves you from the next tick
    if (q && mv.k === 'beam') { NET.bm = [e, e + q.dur]; NET.bw = q.walk || 0; NET.re = e + q.dur + 12; } // a beam roots you while it lasts (jets slow you)
    if (q && mv.k === 'haste') { NET.haS = e; NET.haE = e + q.t - 1; } }
  const jw = g >= NET.bm[0] && g <= NET.bm[1]; if (jw && !(NET.bw && g > NET.bm[0])) { P.moving = false; return; } // (a press is counted down above)
  P.moving = il > 0.12; if (!P.moving) return;
  const m = netSlow(g), sp = spdOf(M) * walkMul({ haste: g <= NET.haE ? 1 : 0, boost: g <= NET.boE ? 1 : 0, rec: 0, slowZ: P.slowZ }, F, M, m); netMove(P, ix * sp, iy * sp);
  if (!(g >= NET.c0 && g < NET.ce) && !jw) { P.fx = ix / il; P.fy = iy / il; } netPush(g, ix * sp, iy * sp, 0, m);
}
function netTx(s) { const c = NET && NET.conn; if (!c || !NET.open) return; try { c.send(s); NET.txB += s.length; } catch (e) { } }
function netStall() { NET.offs.length = 0; NET.offIg = performance.now() + 150; NET.stJ = true; NET.stK = 0; } // host: your page stopped for over a quarter of a second while the guest's ticks ran on. What the queue knew of how late its messages come no longer holds (it would play the guest that much later from now on), so it learns it again from the messages that come next, not from those that waited for your page (since 1.81.0)
function netCollect() { for (let i = NET.evN; i < S.ev.length; i++) if (NET.evq.length < 300) NET.evq.push(S.ev[i]); NET.evN = S.ev.length; } // host, after each tick
function netSendState() { // host, once per frame that ran ticks
  const f = []; for (let i = 0; i < S.fx.length; i++) { const o = S.fx[i]; if (!NET.fxs.has(o)) { NET.fxs.add(o); f.push(o); } }
  netTx('{"k":"s"' + (NET.cur !== null ? ',"a":' + NET.cur : '') + ',"d":' + netDelta(false) + (f.length ? ',"f":' + JSON.stringify(f, netRep) : '') + (NET.evq.length ? ',"e":' + JSON.stringify(NET.evq, netRep) : '') + '}');
  NET.evq.length = 0; NET.evN = 0;
}
function netGuestTick() { // guest, 60 times a second: send your controls when they change, age the floating text
  NET.tick++; const hz = S.hitstop > 9 && [held.ultT, held.moveT, held.swapT];
  const inp = S.over || S.intro > 0 || paused ? IDLE : playerInput(), s = JSON.stringify(inp, netRep); // (not "no input" through a hit's freeze, since 1.79.0: the host has already frozen you for it, and stopped you a second time when your controls got there)
  if (hz) { if (hz[0] > 1 && held.ultT === hz[0] - 1) held.ultT++; if (hz[1] > 1 && held.moveT === hz[1] - 1) held.moveT++; if (hz[2] > 1 && held.swapT === hz[2] - 1) held.swapT++; } // (since 1.126.0) a press made as someone Mega Evolves waits for the fight to go on, as the host's own does: remembered for its 20 to 26 ticks only, it was gone before the 83 were over
  if (s !== NET.inS || NET.tick - NET.inT >= 20) { NET.inS = s; NET.inT = NET.tick; netTx('{"k":"i","n":' + NET.tick + ',"i":' + s + '}'); }
  if (!(S.hitstop > 0)) for (let i = S.fx.length - 1; i >= 0; i--) if (--S.fx[i].life <= 0) S.fx.splice(i, 1);
  if (S.pl[0].tx !== undefined) netStep(inp);
  for (let k = 0; k < 2; k++) { const P = S.pl[k]; if (P.tx !== undefined) { const e = k === 0 && NET.pk && Math.hypot(P.tx - P.x, P.ty - P.y) < 10 ? 0.2 : 0.5; P.x += (P.tx - P.x) * e; P.y += (P.ty - P.y) * e; } } // (your own: a correction of a few pixels eases in slowly, under your walking speed, so it never pulls you back)
}
// Since 1.79.0 the host plays the guest's controls tick by tick, each of the guest's ticks once and in order (NET.cur),
// a little behind the slowest message of the last few seconds so that one never turns up after its tick has been
// played. Before, it played whatever had come in last: the network's unevenness skipped some of the guest's ticks and
// played others twice, and the guest could not walk itself ahead of the host's word without being pulled back.
function netIn(m) { // host: a guest's controls, numbered with the guest's tick
  const o = netInp(m.i), n = +m.n, q = NET.q; if (!isFinite(n)) { if (o.dodge && !NET.rin.dodge) NET.dgT = 12; NET.rin = o; q.length = 0; return; } // (no number: a guest older than 1.79.0, played as it comes; its roll press counts for 12 ticks, as netRin keeps one)
  if (q.length && n <= q[q.length - 1].n) return; if (o.dodge && !(q.length ? q[q.length - 1].i.dodge : NET.rin.dodge) && NET.dPress === null) NET.dPress = n; q.push({ n: n, i: o }); if (q.length > 240) q.shift(); // (a dodge press is kept apart: the guest lets go of it as soon as it draws its roll, and a short press must not be lost)
  if (!(performance.now() < NET.offIg)) { NET.offs.push(NET.ht - n); if (NET.offs.length > 90) NET.offs.shift(); } /* (not the messages that come in a bunch as the host's page starts again, since 1.81.0: netStall) */ if (NET.cur === null) NET.cur = n - 1;
}
function netRin() { // host, each tick: the guest's controls for its next tick. A dodge press counts for 12 ticks, as your own does (not for as long as the guest's message says it is held: over a long round trip that outlasted the roll and printed NO DASH!)
  NET.ht++; const q = NET.q, P = S.pl[1];
  if (NET.cur !== null) {
    let h1 = -1e9, h2 = -1e9, h3 = -1e9; for (let i = 0; i < NET.offs.length; i++) { const o = NET.offs[i]; if (o > h1) { h3 = h2; h2 = h1; h1 = o; } else if (o > h2) { h3 = h2; h2 = o; } else if (o > h3) h3 = o; } // the third slowest of the last 90: one or two stray late messages do not hold the guest back for long, a slower network is followed within three
    const want = (h3 > -1e9 ? h3 : h2 > -1e9 ? h2 : h1) + 1, lag = NET.ht - NET.cur - 1; if (!NET.offs.length) NET.cur++; else if (NET.stJ && lag > want + 1) { if (NET.stK > 1) { NET.stK--; NET.cur++; } else { NET.stK = 0; let to = NET.ht - 1 - want; for (let i = 1; i < q.length && q[i].n <= to; i++) { const a = q[i - 1].i, b = q[i].i; if (q[i].n > NET.cur && ((b.basic && !a.basic) || (b.move >= 0 && b.move !== a.move) || (b.ult && !a.ult) || (b.swap >= 0 && b.swap !== a.swap))) { to = q[i].n; NET.stK = 6; break; } } NET.cur = to; } } /* (since 1.105.0 the jump stops at a press the guest made in the gap: a basic attack's 6-tick tap had been jumped over; since 1.108.0 it plays that press's 6 ticks and then jumps on, where the rest of the gap had been played late, two ticks a tick) */ else { NET.cur += lag > want + 1 ? 2 : lag < want ? 0 : 1; NET.stK = 0; } if (NET.offs.length && !(NET.stK > 0)) NET.stJ = false; /* (since 1.91.0: while nothing yet says how late its messages now come, a tick at a time, not standing still; and once your page has stopped and started again, straight to where they now come, not one tick closer each tick: for about a second after you came back from another app the guest's controls were played 20 to 50 ticks late) */ // one tick behind the slowest recent message, so none arrives after its tick has been played (a slower network: further behind at once; a quicker one: catch up a tick at a time, once two ahead: each tick played twice or skipped is a step the guest must be put right on)
    while (q.length > 1 && q[1].n <= NET.cur) q.shift(); if (q.length && q[0].n <= NET.cur) NET.rin = q[0].i;
  }
  const r = NET.rin; if (NET.dPress !== null && (NET.cur === null || NET.dPress <= NET.cur)) { NET.dgT = 12; NET.dPress = null; }
  const fz = S.hitstop > 0 || S.intro > 0; if (P.dodgeT > 0) NET.dgT = 0; const d = NET.dgT > 0; if (d && !fz) NET.dgT--;
  let b = r.basic; if (b && fz) NET.bgT = 6; else if (NET.bgT > 0 && !fz) { b = true; NET.bgT--; } // a basic attack the guest pressed in a hit's freeze is kept for 6 ticks after it, as your own is (since 1.89.0: a quick tap, held for fewer ticks than the freeze, was lost)
  if (performance.now() - NET.rxAt > 1000) return IDLE; // nothing from the guest for a second (a phone that stopped the page, a dead link): it lets go, rather than its last controls playing on (since 1.81.0)
  return r.dodge === d && r.basic === b ? r : Object.assign({}, r, { dodge: d, basic: b });
}
function netInp(i) { // host: a guest's controls, checked before they reach the match
  if (!i || typeof i !== 'object') return IDLE; const n = function (v, a) { v = +v; return isFinite(v) ? clamp(v, -a, a) : 0; };
  const o = { mx: n(i.mx, 2), my: n(i.my, 2), move: [0, 1, 2, 3].indexOf(i.move) >= 0 ? i.move : -1, basic: !!i.basic, dodge: !!i.dodge, swap: [0, 1, 2].indexOf(i.swap) >= 0 ? i.swap : -1, ult: !!i.ult, aim: null };
  if (i.aim && typeof i.aim === 'object') { const ax = n(i.aim.x, 1), ay = n(i.aim.y, 1), l = Math.hypot(ax, ay); if (l > 0.01 && !i.af) o.aim = { x: ax / l, y: ay / l }; } // (af: the guest's aim assist locked on, so it aims at you where you are)
  if (i.tx !== undefined && i.tx !== null) { o.tx = n(i.tx, 4000); o.ty = n(i.ty, 4000); }
  return o;
}
function fullTeam() { const mine = team().slice(); while (mine.length < 3) { const m = rmon(); if (mine.indexOf(m.dex) < 0 && m.mv.length >= 3) mine.push(m.dex); } return mine; }
function netTeam(t) { const out = (Array.isArray(t) ? t : []).filter(function (d, i, a) { return BYDEX[d] && a.indexOf(d) === i; }).slice(0, 3); while (out.length < 3) { const m = rmon(); if (out.indexOf(m.dex) < 0 && m.mv.length >= 3) out.push(m.dex); } return out; }
function netStartMatch() { // host: a new match against the guest, then everything it needs to draw it
  const mine = NET.mine || (NET.mine = fullTeam()), th = netTeam(NET.their.team), its = (Array.isArray(NET.their.items) ? NET.their.items : []).map(function (k) { return ITEMS.some(function (I) { return I.id === k; }) || (k === 'mega' && NET.their.mg) ? k : null; }); // (mg, since 1.126.0: your rival's game knows Mega Evolution. If it doesn't, neither side has it)
  const ar = NET.ar >= 0 ? NET.ar : (NET.ar = st.arena < 0 ? arRandom() : st.arena); // (since 1.103.0 a REMATCH keeps your team, random slots and all, and the arena, even a random one, as offline)
  seed = (Date.now() & 0x7fffffff) | 1; curDiff = 'normal'; mode = null;
  S = newMatch(mine, th, 'normal', ar, mine.map(function (d) { const k = heldOf(d); return k === 'mega' && !NET.their.mg ? null : k; }), th.map(function (d, i) { return its[i] || null; })); S.diff = PVP;
  NET.live = true; NET.again = NET.peerAgain = false; NET.rin = IDLE; NET.dgT = NET.bgT = 0; NET.dPress = null; NET.q = []; NET.offs = []; NET.offIg = 0; NET.cur = null; NET.evq = []; NET.evN = 0; NET.fxs = new WeakSet(); S.fx.forEach(function (o) { NET.fxs.add(o); });
  if (NET.their && NET.their.rj && !NET.tk) NET.tk = netCode() + netCode(); NET.hdT = 0; // the match's pass for a guest coming back after its link dropped (netRjIn)
  netTx('{"k":"go"' + (NET.tk ? ',"tk":"' + NET.tk + '"' : '') + ',"d":' + netDelta(true) + '}');
  battleSetup(mine.concat(th), 'Online battle!', mine);
}
function netGo(m) { // guest: the host started a match (or, with re, took you back after your link dropped: the match as it stands, on the screen already up, since 1.82.0)
  const re = !!(m.re && NET.rjT0 && NET.live && S && netGame); NET.tk = typeof m.tk === 'string' ? m.tk : null;
  S = { t: 0, ev: [], fx: [], pl: [mkSide([], 240), mkSide([], AW - 240)], ais: [mkAI(), mkAI()] };
  Object.assign(NET, { ph: [], pw: false, kx: 0, ky: 0, kHb: 0, fz: 0, ds: null, bm: [0, 0], bw: 0, haS: 0, haE: 0, boE: 0, swS: 0, swTo: 0, cw: 0, cmi: 0, fired: 0, cax: 1, cay: 0, ccr: false, busy: 0, busyR: 0, lastA: -1, rxS: performance.now(), cdTo: [0, 0, 0, 0], mcd: [], pAct: -1, c0: 0, ce: 0, cm: 1, re: 0, hold: 0, ultOff: false, dgTo: 0, ldT: 0, ldx: 0, ldy: 0, ldE: 0, pgT: 0, prd: false }); netApply(m.d); S.pl.forEach(function (P) { P.snSeen = P.sn; });
  if (re) { NET.rjT0 = 0; NET.peerAway = false; NET.inS = ''; aimTgt = null; cut = null; buildHud(); toastTop('Back in the match!'); netRjSave(); return; }
  const back = !!(m.re && NET.rjT0); NET.rjT0 = 0; NET.rs = false; // (a page that reloaded mid-match, netResume: the match starts on it as it stands)
  NET.live = true; NET.again = NET.peerAgain = false; NET.overShown = false; NET.rxS = performance.now(); curDiff = 'normal'; mode = null;
  battleSetup(S.pl[0].team.concat(S.pl[1].team).map(function (T) { return T.m.dex; }), back ? '' : 'Online battle!', S.pl[0].team.map(function (T) { return T.m.dex; })); /* (S.pl[0] is you on the guest too: since 1.105.0, it had passed the host's team) */ if (back) toastTop('Back in the match!'); netRjSave();
}
function netRx(raw) {
  let m; try { m = JSON.parse(typeof raw === 'string' ? raw : new TextDecoder().decode(raw), netRev); } catch (e) { return; }
  if (!m || typeof m !== 'object' || !NET) return; NET.rxAt = performance.now(); NET.rxB += raw.length || 0;
  if (m.k === 's') {
    if (NET.role !== 'guest' || !NET.live || !S || !m.d) return; netApply(m.d, typeof m.a === 'number' ? m.a : undefined); NET.rxS = NET.rxAt;
    if (Array.isArray(m.f)) for (let i = 0; i < m.f.length && i < 300; i++) { const f = m.f[i]; if (f && typeof f === 'object') S.fx.push(f); } // (since 1.103.0 only a real list, of objects, and not without end)
    if (Array.isArray(m.e)) for (let i = 0; i < m.e.length && i < 240; i++) { const e = m.e[i]; if (!e || typeof e !== 'object') continue; if (typeof e.pi === 'number') e.pi = 1 - e.pi; if (typeof e.ti === 'number') e.ti = 1 - e.ti; if (typeof e.n === 'number') e.n = clamp(e.n | 0, 0, 40); S.ev.push(e); }
    if (S.over && !NET.overShown) { NET.overShown = true; showOver(); }
  }
  else if (m.k === 'i') { if (NET.role === 'host') netIn(m); }
  else if (m.k === 'hi') { if (NET.role !== 'host' || NET.live) return; if (m.v !== NET_V) { netTx('{"k":"no","why":"version"}'); setTimeout(function () { netFail({ type: 'no-version' }); }, 300); return; } NET.their = m; netStartMatch(); }
  else if (m.k === 'go') { if (NET.role === 'guest') netGo(m); }
  else if (m.k === 'again') { if (!(S && S.over)) return; NET.peerAgain = true; netAgainUi(); if (NET.role === 'host' && NET.again && !NET.peerAway) netStartMatch(); }
  else if (m.k === 'bye') netDrop('left', true);
  else if (m.k === 'away') { if (!NET.peerAway && NET.live && S && !S.over) toastTop(NET.role === 'guest' ? 'Your rival left the game for a moment. The match waits for them.' : 'Your rival left the game for a moment. Their Pokémon stands still.'); NET.peerAway = true; if (S && S.over) netAgainUi(); } // (since 1.81.0: an app switch or a locked phone)
  else if (m.k === 'back') { if (NET.peerAway && NET.live && S && !S.over) toastTop('Your rival is back!'); NET.peerAway = false; if (NET.role === 'host' && NET.live && S) { if (!S.over) { netRjReset(); NET.offIg = 0; } else if (NET.again && NET.peerAgain) netStartMatch(); else netAgainUi(); } } // (since 1.89.0 the host takes the guest's controls again from its next message: the guest's ticks stood still while it was away, and the host's count of them ran on, so its word on the guest's timers was ahead of the guest's own for as long as it had been away. Its messages come as they always do, so how late they come counts from the first, unlike after a rejoin. A rematch you both asked for waits for a rival who is away)
  else if (m.k === 'no') { if (m.why === 'moved') netDrop('moved', true); else if (NET.rjT0) netDrop('ended', true); else netFail({ type: 'no-' + m.why }); } // (coming back to a match the host no longer has: it is lost)
  else if (m.k === 'ping') netTx('{"k":"pong","t":' + (+m.t || 0) + '}');
  else if (m.k === 'pong') { const r = performance.now() - (+m.t || 0); if (r >= 0 && r < 10000) NET.rtt = NET.rtt ? NET.rtt * 0.7 + r * 0.3 : r; }
}
function netCodeIn(v) { return roomIn('room', v); }
function netReset(role, code) { netClose(); NET = { role: role, code: code, peer: null, conn: null, open: false, live: false, their: null, rin: IDLE, seen: {}, evq: [], evN: 0, fxs: new WeakSet(), tick: 0, inS: '', inT: 0, ph: [], pk: QS.get('pred') !== '0', pw: false, q: [], offs: [], offIg: 0, ht: 0, cur: null, dPress: null, dgT: 0, bgT: 0, bkAt: -1e9, rtt: 0, rxAt: 0, rxS: 0, txB: 0, rxB: 0, again: false, peerAgain: false, overShown: false, pingI: 0, joinT: 0, tk: null, rjT0: 0, rjN: 0, hdT: 0, rgT: 0, visAt: 0 }; } // (tk to hdT, since 1.82.0: netRjOk)
function netClose() {
  const N = NET; NET = null; if (!N) return; netRjForget(); clearInterval(N.pingI); clearTimeout(N.joinT);
  try { if (N.conn) N.conn.close(); } catch (e) { } try { if (N.peer) N.peer.destroy(); } catch (e) { }
}
function netLeave() { const N = NET; if (!N) return; netRjForget(); if (N.open) netTx('{"k":"bye"}'); NET = null; clearInterval(N.pingI); clearTimeout(N.joinT); setTimeout(function () { try { if (N.conn) N.conn.close(); } catch (e) { } try { if (N.peer) N.peer.destroy(); } catch (e) { } }, 300); } // a moment for the goodbye to go out
function netPing() { // every 2 s: a ping, for the round trip shown by the clock, and the end of a match whose rival has gone quiet for too long
  if (!NET) return; if (NET.role === 'guest' && !NET.rjT0) netRjSave(); const now = performance.now(), q = now - Math.max(NET.rxAt, NET.visAt); // (not counting the time your own page was stopped: its messages come in as it starts again)
  if (NET.rjT0) { if (now - NET.rjT0 > 40000) netDrop('lost', true); else if (now - NET.rjN > 6000) netRjTry(); return; } // guest, coming back after the link dropped: a new try every 6 s, for 40 s (since 1.82.0)
  if (netRjOk()) {
    if (NET.role === 'guest') { if (!NET.open || q > (NET.peerAway ? 30000 : 3000)) { netRejoin(); return; } } // (also checked each frame while your ticks wait, in frame)
    else { if (q > (NET.peerAway ? 75000 : 45000)) { netDrop('lost', true); return; } const p = NET.peer; if (NET.hdT && p && !p.destroyed) try { if (p.disconnected) p.reconnect(); else if (now - NET.hdT > 10000 && now - NET.rgT > 15000) { NET.rgT = now; p.disconnect(); p.reconnect(); } } catch (e) { } } // (host, while the match waits: its line to the matchmaking server, which the guest comes back through, made again if it dropped, and every 15 s after the first 10, in case it went with the network without a word)
  }
  if (!NET.open) return; netTx('{"k":"ping","t":' + Math.round(now) + '}'); if (q > (NET.peerAway ? 30000 : 12000) && !netRjOk()) netDrop('lost', true); // (a rival who said they were switching away gets 30 s to come back, since 1.81.0)
}
function netBind(c) {
  NET.conn = c; if (NET.role === 'host') setTimeout(function () { if (NET && NET.conn === c && !NET.live) netDrop('lost'); }, 20000); // (since 1.103.0) a join that never gets going frees the room after 20 s: every other rival had been told it was full
  c.on('open', function () {
    if (!NET || NET.conn !== c) return; NET.open = true; NET.puN = 0; NET.rxAt = performance.now(); clearTimeout(NET.joinT); clearInterval(NET.pingI); NET.pingI = setInterval(netPing, 2000);
    if (NET.role === 'guest' && NET.rjT0) netTx(JSON.stringify({ k: 'rj', v: NET_V, tk: NET.tk })); // back after the link dropped: this match's pass, for the host to take you back (netRjIn)
    else if (NET.role === 'guest') { netStatus('Connected! Starting…', 'ok'); const mine = fullTeam(); netTx(JSON.stringify({ k: 'hi', v: NET_V, rj: 1, mg: 1, team: mine, items: mine.map(heldOf) })); } // (rj: you can come back to a match after your link drops, since 1.82.0)
    else netStatus('Your rival is here!', 'ok');
  });
  netWire(c);
}
function netWire(c) { // a connection's messages, and its end: mid-match, from 1.82.0 on both sides, that is not the end of the match (netDrop)
  c.on('data', function (d) { if (NET && NET.conn === c) netRx(d); });
  c.on('close', function () { if (NET && NET.conn === c) netDrop(NET.live ? 'left' : 'lost'); });
  c.on('error', function () { if (NET && NET.conn === c) netDrop('lost'); });
}
// Since 1.82.0 an online match outlives a dropped link (a phone that changed network, a long stall). The host's match
// waits (netHeld) while the guest's link is down; the guest, after 3 s with no word from the host or as soon as its
// connection closes, opens a new one to the same room every 6 s (netRejoin), and shows the match's pass (tk, from the
// host's "go"); the host takes it in place of the old one and sends the whole match again ("go" with re). A goodbye
// (a closed tab, Leave) still ends the match at once, and after 40 s of trying, the match is lost as before. Both
// players need 1.82.0 or later: an older one's link that drops ends the match as it did.
function netRjOk() { return !!(NET && NET.live && netGame && S && !S.over && NET.tk && (NET.role === 'guest' || (NET.their && NET.their.rj))); }
function netRjIn(c) { // host: a connection while a match is on: the guest coming back, if it shows the match's pass; anyone else is told the room is full
  let done = false; const no = function () { if (done) return; done = true; try { c.send('{"k":"no","why":"full"}'); } catch (e) { } setTimeout(function () { try { c.close(); } catch (e) { } }, 500); };
  c.on('data', function (d) {
    if (done) return; let m = null; try { m = JSON.parse(typeof d === 'string' ? d : new TextDecoder().decode(d)); } catch (e) { }
    if (!m || m.k !== 'rj' || !netRjOk() || m.tk !== NET.tk) { no(); return; } done = true; netRjTake(c);
  });
  setTimeout(function () { if (!done) { if (c.open) no(); else { done = true; try { c.close(); } catch (e) { } } } }, 8000);
}
function netRjTake(c) { // host: the guest is back on a new connection: the match goes on from where it stands, after a READY, GO!
  const o = NET.conn; NET.conn = c; NET.open = true; NET.rxAt = performance.now(); if (o && o !== c) { try { if (o.open) o.send('{"k":"no","why":"moved"}'); } catch (e) { } setTimeout(function () { try { o.close(); } catch (e) { } }, 500); } // (an old line still open is another tab with the same pass, a duplicated one: it ends, rather than taking the match back: since 1.88.0)
  netWire(c); netRjReset(); NET.peerAway = false; NET.hdT = 0; S.intro = Math.max(S.intro | 0, 60);
  netTx('{"k":"go","re":1,"tk":"' + NET.tk + '","d":' + netDelta(true) + '}'); toastTop('Your rival is back!');
}
function netRjReset() { NET.q = []; NET.offs = []; NET.cur = null; NET.stJ = false; NET.rin = IDLE; NET.dPress = null; NET.dgT = NET.bgT = 0; NET.offIg = performance.now() + 150; } // host: the guest's controls start again from its next message
function netHeld() { // host, each frame: the guest's link is down (closed, or nothing from it for a second, as netRin lets go of its controls, or for 30 s once it said it was switching away): the match waits for it
  if (!netRjOk()) { NET.hdT = 0; return false; } const now = performance.now(), h = !NET.open || now - Math.max(NET.rxAt, NET.visAt) > (NET.peerAway ? 30000 : 1000);
  if (h && !NET.hdT) { NET.hdT = now; netRjReset(); } // (its controls start again from its first message after: it stopped ticking half a second after your updates stopped)
  else if (!h && NET.hdT) { if (now - NET.hdT > 2500) S.intro = Math.max(S.intro | 0, 60); NET.hdT = 0; } // the same link came back: after a long wait, a READY, GO! first
  return h;
}
// A guest's page that reloads mid-match (a phone drops a page from memory while you are in another app, or it crashed) comes back into it too,
// since 1.84.0: the match's room and pass are kept in this tab (sessionStorage) while it runs, and a page that starts with them fresh joins with them
// as netRjTry does. Saying goodbye (closing the tab, Leave), the match's end and any other close forget them.
const RJ_KEY = SITE.id + '.rj';
function netRjSave() { try { if (NET && NET.role === 'guest' && NET.tk && NET.live && S && !S.over) sessionStorage.setItem(RJ_KEY, JSON.stringify({ c: NET.code, tk: NET.tk, t: Date.now() })); else if (NET && NET.live && S && S.over) netRjForget(); } catch (e) { } }
function netRjForget() { try { sessionStorage.removeItem(RJ_KEY); } catch (e) { } }
function netRjDue() { try { const p = JSON.parse(sessionStorage.getItem(RJ_KEY) || 'null'); return !!p && Date.now() - p.t < 90000; } catch (e) { return false; } }
function netResume() { // a page starting: a match this tab was in a moment ago, if any (the pass is refreshed every 2 s, so one older than a minute and a half belongs to a match the host has called off)
  let p = null; try { p = JSON.parse(sessionStorage.getItem(RJ_KEY) || 'null'); } catch (e) { } if (!p) return;
  if (typeof p.c !== 'string' || !/^[A-Z0-9]{5}$/.test(p.c) || typeof p.tk !== 'string' || !(Date.now() - p.t < 90000)) { netRjForget(); return; }
  openOnline(); netReset('guest', p.c); NET.tk = p.tk; NET.rjT0 = performance.now(); NET.rs = true; NET.puN = 0; NET.pingI = setInterval(netPing, 2000); netUi('wait'); netStatus('Getting you back into your match…', 'wait'); netRjTry();
}
function netRejoin() { // guest: the link to the host dropped mid-match: a new one to the same room (netRjTry, again from netPing)
  const now = performance.now(), o = NET.conn; if (!NET.rjT0) NET.rjT0 = now; NET.conn = null; NET.open = false; try { if (o) o.close(); } catch (e) { }
  if (now - NET.rjN > 4000) netRjTry();
}
function netRjTry() { // guest: a fresh line to the matchmaking server each time (the old one may have gone with the network), then a connection to the host's room
  const N = NET, op = N.peer; N.rjN = performance.now(); N.peer = null; try { if (N.conn) N.conn.close(); } catch (e) { } N.conn = null; N.open = false; try { if (op) op.destroy(); } catch (e) { }
  netLoad().then(function () {
    if (NET !== N || !N.rjT0 || N.peer) return; const p = N.peer = new Peer(netOpts());
    p.on('open', function () { if (NET !== N || N.peer !== p || N.conn || !N.rjT0) return; netBind(p.connect(NET_PFX + N.code, { reliable: true, serialization: 'raw' })); });
    p.on('error', function (e) { if (NET === N && N.peer === p && N.rs && e && e.type === 'peer-unavailable' && ++N.puN >= 2) netDrop('ended', true); }); // (tried again from netPing; after a reload, a room missing twice running means the host has ended the match: say so now, not after 40 s)
  }).catch(function () { });
}
function netWaitTxt() { // the words across the screen while the link is down (since 1.82.0)
  if (!NET || !S || S.over) return null; const now = performance.now();
  if (NET.role === 'guest') return NET.rjT0 ? ['Reconnecting…', 'The match waits · ' + Math.max(0, Math.ceil((40000 - (now - NET.rjT0)) / 1000)) + ' s'] : null;
  return NET.hdT && now - NET.hdT > 1000 ? ['Rival reconnecting…', 'The match waits · ' + Math.max(0, Math.ceil(((NET.peerAway ? 75000 : 45000) - (now - Math.max(NET.rxAt, NET.visAt))) / 1000)) + ' s'] : null;
}
function netHost() {
  audio(); const code = netCode(); netReset('host', code); netUi('wait'); netStatus('Opening a room…', 'wait');
  NET.joinT = setTimeout(function () { if (NET && NET.role === 'host' && NET.code === code && !NET.roomOpen) netFail({ type: 'network' }); }, 20000); // the matchmaking server never answered: say so, as joining does (since 1.62.0: before, it waited for good)
  netLoad().then(function () {
    if (!NET || NET.code !== code) return; const p = NET.peer = new Peer(NET_PFX + code, netOpts());
    p.on('open', function () { if (!NET || NET.peer !== p) return; NET.roomOpen = true; clearTimeout(NET.joinT); $('onshow').textContent = code; netUi('room'); netStatus('Waiting for your rival to join…', 'wait'); });
    p.on('connection', function (c) {
      if (!NET || NET.peer !== p) return;
      if (NET.conn && netRjOk()) { netRjIn(c); return; } // (since 1.82.0) maybe the guest, back after its link dropped
      if (NET.conn) { c.on('open', function () { try { c.send('{"k":"no","why":"full"}'); } catch (e) { } setTimeout(function () { try { c.close(); } catch (e) { } }, 500); }); return; }
      netBind(c);
    });
    p.on('error', function (e) { if (!NET || NET.peer !== p) return; if (e.type === 'unavailable-id' && !NET.conn) { netHost(); return; } if (!NET.open && !netRjOk()) netFail(e); }); // (not while a match waits for the guest to come back: the line to the matchmaking server is tried again from netPing)
    p.on('disconnected', function () { if (NET && NET.peer === p && !NET.conn) try { p.reconnect(); } catch (er) { } }); // lost the broker: try again while the room waits; a match already running is browser to browser and carries on
  }).catch(function () { netFail({ type: 'lib' }); });
}
function netJoin(code) { const o = roomOther('room', code); if (o) { closeSheet('online'); ROOMS[o].open(code); return; } // (an invitation to another kind of room)
  audio(); code = netCodeIn(code);
  if (code.length !== 5) { netStatus('A room code is 5 letters and numbers.', 'err'); return; }
  if (/[01ILO]/.test(code)) { netStatus('Room codes never use 0, 1, I, L or O: check the code.', 'err'); return; }
  netReset('guest', code); netUi('wait'); netStatus('Joining room ' + code + '…', 'wait');
  NET.joinT = setTimeout(function () { if (NET && NET.role === 'guest' && !NET.open) netFail({ type: 'timeout' }); }, 20000);
  netLoad().then(function () {
    if (!NET || NET.code !== code) return; const p = NET.peer = new Peer(netOpts());
    p.on('open', function () { if (!NET || NET.peer !== p || NET.conn) return; netBind(p.connect(NET_PFX + code, { reliable: true, serialization: 'raw' })); });
    p.on('error', function (e) { if (!NET || NET.peer !== p) return; if (!NET.open) netFail(e); });
  }).catch(function () { netFail({ type: 'lib' }); });
}
function netFail(e) { const t = (e && e.type) || 'error'; netClose(); netUi('main'); netStatus(NET_ERR[t] || 'Connection failed (' + t + ').', 'err'); }
function netDrop(why, fin) { // the connection ended after it had opened (fin: a goodbye, or too long without a word)
  if (!NET) return; if (NET.role === 'host' && !NET.live && NET.roomOpen) { const c = NET.conn; NET.conn = null; NET.open = false; clearInterval(NET.pingI); try { if (c) c.close(); } catch (e) { } netStatus('Your rival could not connect. Waiting for them to try again…', 'wait'); return; } /* (since 1.103.0) a join that fails before the match starts leaves the room open, so the same code works again: it had closed it */ if (!fin && (netRjOk() || (NET.role === 'guest' && NET.rjT0))) { if (NET.role === 'guest') netRejoin(); else NET.open = false; return; } // (since 1.82.0, mid-match: the guest connects again and the host's match waits for it, netHeld)
  const live = NET.live, rs = NET.rs; netClose();
  if (live && S && netGame) {
    if (!S.over) { S.over = { win: 0, t: S.t, dc: true, why: why }; showOver(); }
    else { $('again').classList.add('hid'); const n = $('onnote'); if (n) n.textContent = why === 'left' ? 'Your rival left.' : why === 'moved' ? 'The match went on in another tab.' : 'The connection was lost.'; }
  } else { netUi('main'); netStatus(rs ? (why === 'ended' ? 'Could not get back into that match: it has ended.' : navigator.onLine === false ? 'Could not get back into that match: this device is offline.' : 'Could not get back into that match.') : why === 'left' ? 'Your rival left.' : 'The connection was lost.', 'err'); }
}
function netAgain() { if (!NET || !NET.open || NET.again) return; NET.again = true; netTx('{"k":"again"}'); netAgainUi(); if (NET.role === 'host' && NET.peerAgain && !NET.peerAway) netStartMatch(); }
function netIsBack() { NET.bkAt = performance.now(); NET.inS = ''; netTx('{"k":"back"}'); } // your page is back: the rival is told, and a host takes your controls again from your next message (sent at once: the host has let go of the ones before)
function netGap() { NET.visAt = performance.now(); if (NET.role === 'guest' && NET.open && !(performance.now() - NET.bkAt < 1000)) netIsBack(); } // (since 1.89.0) a page stopped over a second (a guest's over a quarter second, since 1.91.0) with no app switch, a long freeze: the rival's messages come in as it starts again, so its silence does not count, and a guest's ticks stood still, as when it is away
function netAgainUi() { const a = $('again'), n = $('onnote'); if (!NET) return; a.textContent = NET.again ? 'WAITING…' : 'REMATCH'; if (n) n.textContent = NET.again && NET.peerAgain && NET.peerAway ? 'Your rival stepped away. The rematch starts when they are back.' : NET.peerAgain && !NET.again ? 'Your rival wants a rematch!' : NET.again && !NET.peerAgain ? 'Waiting for your rival…' : ''; }
function netOver() { // the end screen of an online match: no CPU records, a rematch both players agree to
  const dc = !!S.over.dc, win = S.over.win === 0, sec = Math.floor(S.t / 60), tm = Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2);
  $('ot').textContent = dc ? (S.over.why === 'left' ? 'Your rival left' : S.over.why === 'moved' ? 'Playing in another tab' : 'Connection lost') : win ? 'You win!' : 'You lose'; $('ot').style.color = win || dc ? '#ffd23f' : '#ff8a8a'; if (!dc) music(win ? 'victory' : 'defeat');
  $('nextb').classList.add('hid'); $('nextb').onclick = null; const a = $('again'); a.classList.toggle('hid', dc); a.classList.add('on'); a.textContent = 'REMATCH';
  const oi = $('oi'); oi.textContent = ''; oi.appendChild(el('div', '', 'Online · ' + ARENAS[S.arena].n + ' · ' + tm));
  oi.appendChild(el('div', 'ladline', '')).id = 'onnote';
  const tb = el('div', 'stats'); S.pl[0].team.forEach(function (T) { const r = el('div'); r.appendChild(el('b', '', T.m.name)); r.appendChild(el('span', '', (T.dmg || 0) + ' dealt · ' + (T.took || 0) + ' taken · ' + (T.kos || 0) + ' KO' + ((T.kos || 0) === 1 ? '' : 's'))); tb.appendChild(r); }); oi.appendChild(tb);
  netAgainUi(); setTimeout(overShow, dc ? 200 : 900);
}
function netStatus(s, k) { const e = $('onstat'); e.textContent = s; e.className = 'onstat' + (k ? ' ' + k : ''); }
function netUi(k) { $('onmain').classList.toggle('hid', k !== 'main'); $('onroom').classList.toggle('hid', k !== 'room'); $('oncancel').classList.toggle('hid', k === 'main'); }
function netLink() { return roomUrl('room', NET ? NET.code : ''); }
function openOnline(code) {
  const t = $('onteam'), mine = team(); t.textContent = ''; t.appendChild(el('span', '', 'Your team'));
  mine.forEach(function (d) { t.appendChild(pimg(d, true)); }); if (mine.length < 3) t.appendChild(el('span', '', mine.length ? '+ ' + (3 - mine.length) + ' random' : '3 random Pokémon'));
  if (!NET) { netUi('main'); netStatus('', ''); } openSheet('online');
  if (code) { $('oncode').value = code; netJoin(code); }
}
function bindOnline() {
  $('onb').onclick = function () { openOnline(); }; $('onhost').onclick = netHost;
  $('onjoinb').onclick = function () { netJoin($('oncode').value); };
  $('oncode').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); netJoin($('oncode').value); } });
  $('oncode').addEventListener('input', function () { if (roomOther('room', this.value)) return; const v = netCodeIn(this.value).slice(0, 5); if (v !== this.value) this.value = v; });
  $('oncopy').onclick = function () { const u = netLink(), b = this; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Copied!'; setTimeout(function () { b.textContent = 'Copy link'; }, 1500); }, function () { prompt('Send this link to your friend:', u); }); };
  $('onshare').onclick = function () { const u = netLink(); if (navigator.share) navigator.share({ title: SITE.name, text: 'Battle me! Room ' + (NET ? NET.code : ''), url: u }).catch(function () { }); else $('oncopy').onclick.call($('oncopy')); };
  $('oncancel').onclick = function () { netClose(); netUi('main'); netStatus('', ''); };
  $('onx').onclick = function () { closeSheet('online'); };
  bindSheet('online');
  const rc = (QS.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (rc.length === 5) { history.replaceState(null, '', location.pathname); roomsForget(); setTimeout(function () { openOnline(rc); }, 300); } // opened from a friend's invite link
  else setTimeout(netResume, 300); // (or reloaded mid-match, since 1.84.0)
}
function netClock() { if (!NET) return ' · offline'; if ((NET.rjT0 || NET.hdT) && !S.over) return ' · reconnecting…'; if (NET.peerAway && !S.over) return ' · rival away'; const q = S.over ? 0 : performance.now() - (NET.role === 'guest' ? NET.rxS : NET.rxAt); if (q > 2500) return ' · connection trouble…'; if (NET.role === 'guest' && q > 1000) return ' · waiting…'; return NET.rtt ? ' · ' + Math.round(NET.rtt) + ' ms' : ''; }
