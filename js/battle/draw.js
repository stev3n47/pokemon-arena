'use strict';
// Battle: drawing a frame of it: fighters, swaps, pick-ups, the reticle.
// ----- drawing -----
const ATKK = { melee: 1, flurry: 1, dash: 1, shot: 1, multi: 1, hex: 1, beam: 1, cone: 1, nova: 1 };
function xRow(P) { // a crossover sheet has only a right view (rows 0 to 3) and a left one (4 to 7), so it faces its foe, as in a fighting game, and turns away only to strike or dash the other way; a turn holds for 1/5 s (since 1.67.0: it had turned with every step, 135 times a minute)
  const E = S && S.pl ? S.pl[S.pl[0] === P ? 1 : 0] : null, hit = P.cast || P.dash || P.flurry || P.beam; let w = 0;
  if (hit) { if (Math.abs(P.fx) > 0.2) w = P.fx > 0 ? 1 : -1; } else if (E && Math.abs(E.x - P.x) > 24) w = E.x > P.x ? 1 : -1;
  if (w && w !== P.xs && (hit || !(S.t - (P.xsT || -99) < 12))) { P.xs = w; P.xsT = S.t; } return (P.xs || 1) > 0 ? 2 : 6;
}
function animOf(P, F, t) { // which SpriteCollab animation this fighter is showing
  const ko = P.koT > 0; let nm, once = false, fresh = false;
  if (ko || P.flash > 0) { nm = 'Hurt'; once = true; } else if (F.st && F.st.k === 2) nm = 'Sleep'; else if (F.st && F.st.k === 3) nm = 'Idle'; else if (P.air) nm = P.air.k === 'leap' ? (P.air.t < P.air.q.T * 0.4 ? 'Hop' : 'Attack') : P.air.t < 20 ? 'Hop' : P.air.t > P.air.q.T - 16 ? 'Attack' : 'Glide'; // Glide holds one pose: no walking in mid-air
  else if (P.dodgeT > 0) { nm = 'Hop'; once = true; } else if (P.cast) { const ck = P.cast.ult ? '' : MV(F.m, P.cast.mi).k; if (ck === 'melee' || ck === 'flurry') { nm = 'Attack'; once = true; } else nm = 'Charge'; } /* a strike starts its swing during the wind-up so the hit lands on the lunge */ else if (P.beam) nm = 'Shoot'; else if (P.dash || P.flurry) nm = 'Attack'; else nm = P.moving ? 'Walk' : 'Idle'; // (since 1.68.0 the end of this line runs: a line comment had hidden it, so fighters slid along in their idle pose instead of walking, and showed no beam or dash pose)
  if (P.sn !== P.snSeen) { P.snSeen = P.sn; if (!ko && !(P.flash > 0) && !P.air && ATKK[P.sk] && !(P.an === 'Attack' && P.once && t - P.at0 < 18 && (P.sk === 'melee' || P.sk === 'flurry'))) { nm = P.sk === 'shot' || P.sk === 'multi' || P.sk === 'hex' || P.sk === 'beam' || P.sk === 'cone' || P.sk === 'nova' ? 'Shoot' : 'Attack'; once = true; fresh = true; } }
  const playing = P.once && P.an !== 'Hurt' && (t - P.at0) * 1.4 < P.alen;
  if (!fresh && playing && (nm === 'Walk' || nm === 'Idle')) nm = P.an; else if (fresh || nm !== P.an) { P.an = nm; P.at0 = t; P.once = once; }
  if (!ko) P.row = CROSS[F.m.dex] ? xRow(P) : ((2 - Math.round(Math.atan2(P.fy, P.fx) / 0.7854)) % 8 + 8) % 8;
  if (P.an === 'Glide') return 0;
  return F.st && (F.st.k === 3 || (F.st.k === 2 && CROSS[F.m.dex])) ? 0 : (t - P.at0) * (P.an === 'Attack' || P.an === 'Shoot' ? 1.4 : 1); // frozen holds still, and so does an asleep crossover fighter (since 1.68.0: its sheet has no Sleep pose, and its idle bob had looked awake)
}
// Switching: the Pokemon leaving turns red and is drawn into a Poke Ball (Showdown's pokeball sprite), the next ball is thrown
// in from its trainer's side, bounces, and bursts open in a flash while the new Pokemon grows out of it. Purely visual: the
// simulation has already swapped, and keeps the new Pokemon locked and untouchable until it is out.
let swapA = [null, null], swK = 1, swW = null;
const SW_R = 10, SW_FLY = 9, SW_OPEN = 12, SW_GROW = 10;
function drawBall(x, y, z, rot, s, al) {
  ctx.save(); ctx.globalAlpha = al === undefined ? 1 : Math.max(0, al); ctx.translate(Math.round(x), Math.round(y - z)); ctx.rotate(rot); ctx.scale(s, s); const im = sdImg('pokeball');
  if (im) ctx.drawImage(im, -12, -12, 24, 24);
  else { ctx.fillStyle = '#e8303c'; ctx.beginPath(); ctx.arc(0, 0, 11, 3.1416, 0); ctx.fill(); ctx.fillStyle = '#f4f4f4'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 3.1416); ctx.fill(); ctx.strokeStyle = '#202020'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 6.2832); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, 6.2832); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function ballShadow(x, y, z) { ctx.globalAlpha = 0.34 * Math.max(0.3, 1 - z / 90); bxEll(ctx, x + z * 0.5, y + 2 - z * 0.12, 8, 3, '#121a36'); ctx.globalAlpha = 1; }
function drawSwap(P, pi, sw, dt) { // returns true while the new Pokemon is still inside its ball
  const x = P.x, y = P.y, t = S.t, side = pi ? 1 : -1; swK = 1; swW = null;
  if (sw.out && dt < SW_R + 7) { const bx = sw.x, by = sw.y - 46, k = clamp(dt / (SW_R - 1), 0, 1);
    if (dt < SW_R) { const set = scGet(sw.out, true);
      ctx.globalAlpha = 0.75 * (1 - k * 0.6); ctx.strokeStyle = '#ff3050'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(sw.x, sw.y - 14); ctx.stroke(); ctx.strokeStyle = '#ffd6dc'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1; light(sw.x, sw.y - 20, 70, '255,60,90', 0.45 * (1 - k));
      if (set) { const sc = Math.max(0.05, 1 - k * 0.95), e = k * k; ctx.save(); ctx.translate(sw.x + (bx - sw.x) * e, sw.y + 2 + (by + 8 - sw.y - 2) * e); ctx.scale(sc, sc); scDraw(ctx, set, 'Idle', t, sw.row, 0, 0, set.s, 'rgba(255,60,85,' + (0.55 + 0.4 * k) + ')'); ctx.restore(); } }
    const g = dt - SW_R; drawBall(bx, by, g > 0 ? g * g * 0.9 : 0, g > 0 ? Math.sin(g * 1.4) * 0.35 : 0, 0.8 * Math.min(1, 0.4 + dt / 4), g > 0 ? 1 - g / 7 : 1); }
  const u = dt - (sw.out ? SW_R : 0); if (u < 0) return true;
  if (u < SW_OPEN) {
    if (u < SW_FLY) { const k = u / SW_FLY, sx = x + side * 95, sy = y + 26, bx = sx + (x - sx) * k, by = sy + (y - sy) * k, z = Math.sin(k * 3.1416) * 64 + 8; ballShadow(bx, by, z); drawBall(bx, by, z, -side * u * 0.8, 0.8); }
    else { if (!sw.bn) { sw.bn = true; if (!paused) sfx('bounce'); } const k = (u - SW_FLY) / (SW_OPEN - SW_FLY), z = 8 + Math.sin(k * 3.1416) * 7; ballShadow(x, y, z); drawBall(x, y, z, Math.sin(k * 9) * 0.3, 0.8); }
    return true; }
  const g = u - SW_OPEN;
  if (!sw.pop) { sw.pop = true; if (!paused) { sfx('ball'); cry(act(P).m.dex, 1, 0.42); } burstParts(0, x, y - 12, 12); emit('spark', x, y, 12, 10, { spd: 4, up: 2.5, life: 14 }); }
  if (g < 9) { const k = g / 9, r = 10 + k * 40; ctx.globalAlpha = (1 - k) * 0.85; bxEll(ctx, x, y - 14, r * 0.8, r, '#ffffff'); ctx.globalAlpha = (1 - k) * 0.9; bxRing(ctx, x, y + 2, r * 1.2, r * 0.45, '#ffffff'); ctx.globalAlpha = 1; light(x, y - 10, 120, '255,255,255', 0.7 * (1 - k)); }
  if (g < SW_GROW) { const k = g / SW_GROW, c = 1.7; swK = Math.max(0.08, 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2)); } // grows with a little overshoot
  if (g < SW_GROW + 5) swW = 'rgba(255,255,255,' + (0.95 * (1 - g / (SW_GROW + 5))).toFixed(2) + ')';
  return false;
}
function drawAim(pi) { // what a fighter is about to hit, marked on the floor under everybody (since 1.131.0 in the floor's own pixels; 0.66 tall, as the ring that lands and its hit test, since 1.72.0)
  const P = S.pl[pi], M = act(P).m, a = P.air, C = P.cast; if (!alive(P) || wtHid(pi)) return;
  if (a) { const mv = MV(M, a.mi), lp = a.k === 'leap'; bxTell(lp ? a.tx : P.x, lp ? a.ty : P.y, a.q.r, a.t / a.q.T, pi === 1, mv.t); }
  if (C && !(mgS[pi] && mgS[pi].t < MG_END)) { const mv = MV(M, C.mi), k = 1 - C.t / C.t0; if (mv.k === 'nova') bxTell(P.x, P.y, mv.q.r, k, pi === 1, mv.t); else if (mv.k === 'cone') bxCone(P.x, P.y - 10, Math.atan2(C.ay, C.ax), mv.q.half, mv.q.range, k, pi === 1, mv.t); } }
const fpS = [null, null]; // each fighter's picture this frame: worked out once, for its shadow and for itself
function fPose(pi) { const P = S.pl[pi], F = act(P), t = S.t, Q = mgS[pi] && mgS[pi].t < MG_END ? mgS[pi] : null; if (F.hp <= 0 && P.koT === 0) { fpS[pi] = null; return; }
  const set = Q ? mgPose(Q, F, scGet(F.m.dex, true)) : evoSet(F, scGet(F.m.dex, true)), time = Q ? mgTime(Q, P, F, t, set) : animOf(P, F, t); if (set) P.alen = scAnim(set, P.an).tot; fpS[pi] = { set: set, time: time, sc: set ? bxSc(set.s) : 1, tm: P.an === 'Walk' ? time * clamp(spdOf(F.m) / 2.3, 0.95, 1.5) * (P.haste > 0 ? 1.25 : 1) : time }; }
function fShade(pi) { // its shadow, and on ice its reflection
  const p = fpS[pi], P = S.pl[pi], a = P.air, b = wtBody(pi), ko = P.koT > 0 ? 1 - P.koT / 70 : 0; if (!p || !p.set || wtHid(pi) || a && a.k === 'burrow' && a.t > 10 && a.t < a.q.T - 6) return;
  const M = act(P).m, z = zOf(P) + b.kz + (a || ko ? 0 : M.lo === 'f' ? 7 : M.lo === 'h' ? 4 : 0), x = P.x + b.jx + b.kx, y = P.y + 2 + b.jy + b.ky, q = wtScale(b), al = ko > 0.6 ? 1 - (ko - 0.6) / 0.4 : 1; bxShade(ctx, S.arena, p.set, P.an, p.tm, P.row, x, y, z, p.sc, q[0], q[1], al); if (al === 1) alMirror(ctx, p.set, P.an, p.tm, P.row, x, y, z, p.sc); }
function drawFighter(pi) {
  const P = S.pl[pi], F = act(P), M = F.m, t = S.t, Q = mgS[pi] && mgS[pi].t < MG_END ? mgS[pi] : null; if (F.hp <= 0 && P.koT === 0) return; // (Q: it is Mega Evolving)
  const x = P.x, y = P.y, col = TCOL[M.ty[0]], ko = P.koT > 0 ? 1 - P.koT / 70 : 0, z = zOf(P), a = P.air, hidden = a && a.k === 'burrow' && a.t > 10 && a.t < a.q.T - 6, W = wtBody(pi), pz = fpS[pi]; if (!pz) return; // (W: its springs)
  swK = 1; swW = null; const sw = swapA[pi]; if (sw) { if (t - sw.t0 > 60) swapA[pi] = null; else if (drawSwap(P, pi, sw, t - sw.t0)) return; }
  if (hidden) { const mv = MV(M, a.mi), gh = mv.t === T_GHOST, wt = mv.t === T_WATER; gA.fillStyle = gh ? '#1e143c' : wt ? '#2a6ab8' : SCARP[S.arena][1]; gA.globalAlpha = 0.85; bxOval(gA, x, y + 3, 20 + Math.sin(t * 0.5) * 2, 9); if (!gh && !wt) { gA.fillStyle = SCARP[S.arena][2]; bxOval(gA, x - 3, y, 11, 4); } gA.globalAlpha = 1; if (!mdDig(pi, mv.t) && !paused) { if (gh) emit('shade', x, y, 2, 1, { spd: 0.6, up: 0.6, life: 18, s: 4, jx: 26, ty: T_GHOST }); else if (wt) emit('water', x, y, 2, 1, { spd: 1.2, up: 2, life: 18, s: 3, jx: 20, c: WATC[t % 3] }); else { emit('debris', x, y, 2, 1, { spd: 1.6, up: 2.6, life: 20, s: 3, jx: 20, c: pcol('debris', 0, t) }); emit('dust', x, y, 2, 1, { spd: 0.8, life: 18, s: 5, jx: 20 }); } } return; }
  if (!a && !ko) { if (P.dash) { if (dK) { const dv = MV(M, P.dash.mi), dt = dv.t; if (!mdTrail(pi, dv)) for (let q = 0; q < 4; q++) trail(PKIND[TSTY[dt]], dt, x + (Math.random() - 0.5) * 22, y, 6 + Math.random() * 26, P.dash.dx * 4, P.dash.dy * 4); emit('dust', x, y + 4, 0, 1, { spd: 0.9, up: 0.2, life: 18, s: 5 }); } } else if (P.dodgeT > 0) { if (dK) emit('dust', x, y + 4, 0, 1, { spd: 0.9, up: 0.2, life: 16, s: 5 }); } else if (P.moving && tkN(9) && M.lo !== 'f' && M.lo !== 'h' && M.lo !== 'g') emit('dust', x - P.fx * 6, y + 4, 0, 1, { spd: 0.3, up: 0.15, life: 14, s: 3 }); }
  if (!a && !ko && !FN.on) { ctx.globalAlpha = 0.85; bxRing(ctx, x, y + 2, 21, 9, pi ? '#ff5a5a' : '#f2f6ff', RMQ.matches ? undefined : t / 4); ctx.globalAlpha = 1; }
  if (P.cast && !Q) { const C = P.cast, mv = MV(M, C.mi), q = mv.q, kd = mv.k === 'shot' && mv.ult ? 'beam0' : mv.k, k = 1 - C.t / C.t0, tc = TCOL[mv.t], warn = pi ? '#ff5a4a' : '#9ad8ff', ln = function (l, h, gap) { ctx.globalAlpha = 0.4 + 0.6 * k; bxLine(ctx, x + C.ax * 14, y - h + C.ay * 14, x + C.ax * l, y - h + C.ay * l, warn, still() ? 0 : t * (0.4 + k), gap); ctx.globalAlpha = 1; };
    if (kd === 'nova' || kd === 'cone') { } /* (marked on the ground: drawAim) */
    else if (q.in) { } /* (marked on the ground: castTurn) */
    else if (kd === 'beam') ln(q.len, 12, 8);
    else if (kd === 'beam0' || kd === 'erupt' || kd === 'flurry' && mv.ult) ln(kd === 'flurry' ? 110 : 420, 12, 12);
    else if (kd === 'dash') ln(q.spd * q.t, 0, 10);
    const own = mdWind(pi); // (since 1.137.0 the games' own light gathers; the drawn ball stands in until it is loaded, and with MOVE ART on CLASSIC)
    if (!own) { const ox = x + C.ax * 16, oy = y - 14 + C.ay * 16, r = 4 + k * (C.ult ? 14 : 8), r2 = 1.5 + k * (C.ult ? 6 : 3.5); ctx.globalAlpha = 0.3 + 0.3 * k; bxEll(ctx, ox, oy, r, r, tc); ctx.globalAlpha = 0.6 + 0.3 * k; bxEll(ctx, ox, oy, (r + r2) / 2, (r + r2) / 2, TLT[mv.t]); ctx.globalAlpha = 1; bxEll(ctx, ox, oy, r2, r2, '#ffffff'); }
    if (!own && !paused) { const pa = Math.random() * 6.2832, pr = C.ult ? 56 : 34, kd2 = PKIND[TSTY[C.ult ? M.ty[0] : mv.t]], pk = kd2 === 'fire' || kd2 === 'ice' || kd2 === 'magic' || kd2 === 'shade' ? kd2 : kd2 === 'spark' && TSTY[C.ult ? M.ty[0] : mv.t] === 2 ? 'elec' : 'magic'; for (let q = 0; q < (C.ult ? 3 : 1); q++) P2({ k: pk, x: x + C.ax * 16 + Math.cos(pa + q * 2) * pr, y: y + 2, z: 26 + Math.sin(pa + q * 2) * pr * 0.7, vx: -Math.cos(pa + q * 2) * pr / 10, vy: 0, vz: -Math.sin(pa + q * 2) * pr * 0.7 / 10 - 0.25, life: 10, max: 14, s: 4, ty: C.ult ? M.ty[0] : mv.t, d: 0 }); light(x + C.ax * 16, y, 50 + k * 50, C.ult ? '255,210,63' : TRGB[mv.t], 0.15 + 0.3 * k); } }
  const set = pz.set, time = pz.time, SS = pz.sc, blink = !Q && P.inv > 0 && !ko && !a && (t >> 2) % 2, frozen = F.st && F.st.k === 3;
  let lx = 0, ly = 0; if (P.an === 'Attack' && P.once && !a && !ko) { const o = Math.sin(clamp(time / (P.alen || 30), 0, 1) * 3.1416) * 11; lx = P.fx * o; ly = P.fy * o * 0.8; }
  if (set && !ko && (P.dash || P.dodgeT > 0 || (a && a.k !== 'burrow')) && tkN(2)) ghosts.push({ set: set, an: P.an, time: time, row: P.row, x: x, y: y + 2 - z, life: 9, c: TLT[M.ty[0]] });
  const lo = M.lo, mvg = P.moving && !a && !ko && !P.dash && P.dodgeT === 0 && !frozen && !(F.st && F.st.k === 2); let hz = 0;
  if (!a && !ko && !frozen) { if (lo === 'f') hz = 6 + Math.sin(t * (mvg ? 0.3 : 0.12) + pi) * 2; else if (lo === 'h') hz = 4 + Math.sin(t * 0.07 + pi * 2) * 2.5; // wings and levitators ride a little above the ground; nothing else is distorted
    else if (lo === 'g' && mvg) { const gb = Math.floor(t * 0.44 / 3.1416); if (gb !== P.gb) { P.gb = gb; if (!paused) emit('dust', x - P.fx * 8, y + 4, 0, 2, { spd: 1, up: 0.3, life: 16, s: 4 }); } } }
  lx += W.jx + W.kx; ly += W.jy + W.ky + (a ? 0 : alDip(x, y)); hz += W.kz; const stime = pz.tm, ill = !!F.st && !ko && !a && mdIll(pi, F.st.k), quick = !ko && (P.haste > 0 || P.boost > 0) && mdBuff(pi, 'haste'), pstk = ko || a || ill ? 0 : F.st ? F.st.k : 0, pfast = !ko && !a && !quick && (P.haste > 0 || P.boost > 0) && P.moving && Math.abs(P.fx) > 0.35 ? Math.sign(P.fx) : 0;
  const pv = pfxMon('f' + pi, pstk, pfast, set, P.an, stime, P.row, set ? SS : 1, x + lx, y + 2 - z + ly - hz, 'back');
  { const fa = pfxFA[pi] || (pfxFA[pi] = []); fa[0] = set; fa[1] = P.an; fa[2] = stime; fa[3] = P.row; fa[4] = set ? SS : 1; }
  ctx.save(); ctx.translate(x + lx, y + 2 - z + ly - hz); if (ko) { ctx.globalAlpha = ko > 0.6 ? Math.max(0, 1 - (ko - 0.6) / 0.38) : 1; if (ko > 0.55 && !paused && tkN(2)) P2({ k: 'mote', x: x + lx + (Math.random() - 0.5) * 26, y: y + ly, z: Math.random() * 20, vx: 0, vy: 0, vz: 0.7 + Math.random() * 0.6, life: 30, max: 30, s: 3, c: Math.random() < 0.5 ? TLT[M.ty[0]] : '#ffffff', d: 0 }); } else if (blink) ctx.globalAlpha = 0.5; // (knocked out, it lies there, then goes up in light)
  if (z > 0) { const up = 1 + z / 720; ctx.scale(up, up); } if (swK !== 1) ctx.scale(swK, swK);
  { const q = wtScale(W); if (q[0] !== 1) ctx.scale(q[0], q[1]); } if (P.flash > 0 && !ko) ctx.translate(Math.sin(P.flash * 2.6) * 2, 0);
  if (Q && !RMQ.matches) { if (Q.t < MG_POP) { if (Q.t > 16) ctx.translate(Math.sin(Q.t * 1.9) * 1.2, 0); } else { const k = Math.max(0, 1 - (Q.t - MG_POP) / 11); ctx.scale(1 + 0.24 * k * k, 1 + 0.24 * k * k); } } // (it trembles in its shell, and comes out large)
  if (a && a.k === 'burrow') { const k = a.t <= 10 ? a.t / 10 : (a.q.T - a.t) / 6; ctx.scale(1, Math.max(0.1, 1 - k)); }
  if (P.dodgeT > 0) ctx.translate(0, -Math.sin((1 - P.dodgeT / 11) * 3.1416) * 7); // a dodge is the sprite's own Hop, lifted in a short arc
  if (a && a.k === 'air') { if (a.t > a.q.T - 15) ctx.rotate(0.55 * (P.fx < 0 ? -1 : 1)); else if (a.t > 18) { ctx.translate(0, Math.sin(t * 0.16) * 3); ctx.rotate(0.2 * (P.fx < 0 ? -1 : 1)); if (!mdOn() && tkN(5)) emit('wind', x, y, z - 6, 2, { dir: 1.5708, arc: 0.7, spd: 2.5, life: 10, jx: 30 }); } }
  const wash = swW ? swW : Q ? mgWash(Q) : F.evT > 0 ? 'rgba(255,255,255,' + Math.min(1, F.evT / EVO_OUT).toFixed(2) + ')' : P.flash > 6 ? 'rgba(255,255,255,1)' : P.flash > 4 ? 'rgba(255,255,255,.45)' : frozen ? 'rgba(170,220,250,.7)' : P.power > 0 && (t >> 3) % 2 ? 'rgba(255,90,60,.3)' : null;
  if (set) { if (pv > 0.5) { const T = ctx.getTransform(); if (BXV.still && T.b === 0) ctx.setTransform(T.a, 0, 0, T.d, Math.round(T.e), Math.round(T.f)); bxDraw(ctx, set, P.an, stime, P.row, 0, 0, SS, wash); } }
  else { ctx.fillStyle = P.flash > 7 ? '#fff' : col; ctx.beginPath(); ctx.arc(0, -16, 16, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#16203a'; ctx.beginPath(); ctx.arc(-5 + P.fx * 4, -18 + P.fy * 3, 2.4, 0, 6.2832); ctx.arc(5 + P.fx * 4, -18 + P.fy * 3, 2.4, 0, 6.2832); ctx.fill(); }
  ctx.restore();
  pfxMon('f' + pi, pstk, pfast, set, P.an, stime, P.row, set ? SS : 1, x + lx, y + 2 - z + ly - hz, 'front'); const pfx = pfxOn() && !!set; // pixelfx draws the status, so the old particles stand down
  if (ko) return;
  const top = y - z - (set ? set.h * SS : 34) - 8;
  if (F.st) { const s = STAT[F.st.k]; { const e = bxDot(), w = bxWide(ctx, s.n, 9.5) / 2 + 3 * e, X = bxOn(x - w), Y = bxOn(top - 9), H = Math.round(11 / e) * e, B = Math.round(w * 2 / e) * e; ctx.fillStyle = '#101830'; ctx.fillRect(X, Y - e, B, H + e * 2); ctx.fillRect(X - e, Y, B + e * 2, H); ctx.fillStyle = s.c; ctx.fillRect(X, Y, B, H); ctx.fillStyle = bxMix(s.c, 0.45); ctx.fillRect(X, Y, B, e); ctx.fillStyle = bxMix(s.c, -0.3); ctx.fillRect(X, Y + H - e, B, e); bxSay(ctx, s.n, '#ffffff', x, Y + H - 2 * e, 1, 9.5); ctx.textAlign = 'center'; }
    if (pfx || ill) { }
    else if (F.st.k === 2) { ctx.fillStyle = '#fff'; ctx.font = '800 13px sans-serif'; ctx.fillText('z', x + 18 + Math.sin(t * 0.1) * 2, top - 6 - (t % 40) * 0.3); }
    else { if (F.st.k === 4 && tkN(3)) emit('fire', x, y, 8, 1, { spd: 0.3, up: 0.9, life: 16, s: 4, jx: 22, jz: 22 }); else if (F.st.k === 5 && tkN(7)) emit('magic', x, y, 14, 1, { spd: 0.2, up: 0.5, life: 22, s: 4, jx: 22, jz: 16, ty: T_POISON }); else if (F.st.k === 1 && tkN(4)) emit('elec', x, y, 6, 1, { spd: 0.5, life: 6, s: 3, jx: 28, jz: 30 }); else if (F.st.k === 3 && tkN(6)) emit('ice', x, y, 20, 1, { spd: 0.6, up: 0.5, life: 16, s: 3, jx: 24 }); } }
  if (P.guard > 0 && !mdGuard(pi) && !xGuard('xg' + pi, M.dex, x, y + 2)) { gA.globalAlpha = 0.2; gA.fillStyle = '#bfe6fa'; gA.beginPath(); gA.ellipse(x, y - 16, 28, 30, 0, 0, 6.2832); gA.fill(); gA.globalAlpha = 0.9; gA.strokeStyle = (t >> 2) % 2 ? '#ffffff' : '#8fd0ff'; gA.lineWidth = PXS; gA.stroke(); gA.globalAlpha = 1; for (let q = 0; q < 3; q++) { const an = t * 0.12 + q * 2.1; gL.fillStyle = '#ffffff'; gL.fillRect(x + Math.cos(an) * 26, y - 16 + Math.sin(an) * 28, PXS, PXS); } }
  if (P.power > 0 && !mdBuff(pi, 'power') && tkN(3)) emit('fire', x, y, 2, 1, { spd: 0.3, up: 1.4, life: 16, s: 3, jx: 26 });
  if (M.base && !Q && tkN(9)) P2({ k: 'mote', x: x + (Math.random() - 0.5) * 34, y: y + 2, z: 2 + Math.random() * 26, vx: 0, vy: 0, vz: 0.55, life: 26, max: 26, s: 2.6, c: M.c[Math.random() < 0.5 ? 0 : 1], d: 0 }); // (a Mega form gives off a little of its light)
  if ((P.haste > 0 || P.boost > 0) && tkN(2) && !pfx && !quick) emit('wind', x - P.fx * 14, y, 4 + Math.random() * 26, 1, { dir: Math.atan2(-P.fy, -P.fx), arc: 0.2, spd: 3, life: 9 });
  if (P.beam && P.beam.ln) drawTurn(P, M, pi, MV(M, P.beam.mi), P.beam, t);
  else if (P.beam) { const mv = MV(M, P.beam.mi), B = P.beam, len = B.len || mv.q.len; if (!mdBeam(pi, mv, x + B.ax * 16, y - 12 + B.ay * 16, x + B.ax * len, y - 12 + B.ay * len, mv.q.w, t)) drawBeam(x + B.ax * 16, y - 12 + B.ay * 16, x + B.ax * len, y - 12 + B.ay * len, mv.q.w, mv.t, t, M.dex, 'xb' + pi, mv); }
}
function fBar(pi) { const P = S.pl[pi], F = act(P); if (!fpS[pi] || P.koT > 0 || P.air || wtHid(pi)) return; const f = F.hp / F.mhp; bxBar(ctx, P.x - 20, P.y + 16, 40, 4, f, wtLag(wtBody(pi), F), hpCol(f)); } // its health, over the grass
function drawLoot(L, t) { const c = LOOTC[L.k], bob = Math.sin((t + L.x) * 0.12) * 3, bl = L.life < 150 && (t >> 3) % 2, up = L.t0 > 0 ? L.t0 * 1.2 : 0;
  ctx.globalAlpha = 0.34; bxEll(ctx, L.x + 7, L.y + 3, 10, 4, '#121a36');
  ctx.globalAlpha = (bl ? 0.12 : 0.26) + 0.1 * Math.sin(t * 0.2); bxEll(ctx, L.x, L.y - 14 + bob - up, 17, 17, c); bxEll(ctx, L.x, L.y - 14 + bob - up, 13, 13, c); ctx.globalAlpha = bl ? 0.4 : 1; if (dK && !paused && Math.random() < 0.05) P2({ k: 'glint', x: L.x + (Math.random() - 0.5) * 26, y: L.y, z: 4 + Math.random() * 24, vx: 0, vy: 0, vz: 0.3, life: 18, max: 18, s: 2, c: '#ffffff', d: 0 });
  if (!itemIcon(ctx, L.k, L.x, L.y - 14 + bob - up, 0.875)) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(L.x, L.y - 14 + bob - up, 9, 0, 6.2832); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); } ctx.globalAlpha = 1; }
function drawCrit(c, t) { const im = artImg(CRIT_URL), fly = CFLY[c.k], hov = fly ? 16 + Math.sin((t + c.x) * 0.08) * 4 : 0, mov = Math.abs(c.vx) + Math.abs(c.vy) > 0.1;
  const fr = c.die > 0 ? 11 + Math.min(5, Math.floor((36 - c.die) / 6)) : c.hurt > 0 ? 8 + Math.min(2, Math.floor((12 - c.hurt) / 4)) : (mov ? 4 : 0) + ((t + c.k * 7) >> 3) % 4;
  if (c === aimTgt && c.die === 0) { const k = 0.6 + 0.4 * throb(t * 0.25); bxRing(ctx, c.x, c.y + 1, 18, 8, '#ffd23f', RMQ.matches ? undefined : t / 3); bxArrow(ctx, c.x, c.y - hov - 42 - k * 3, 1.5708, '#ffd23f'); }
  ctx.globalAlpha = c.die > 0 ? Math.min(1, c.die / 12) * 0.32 : 0.32; bxEll(ctx, c.x + 5 + hov * 0.5, c.y - 1 - hov * 0.12, fly ? 9 : 12, fly ? 3 : 4, '#121a36'); ctx.globalAlpha = c.die > 0 ? Math.min(1, c.die / 12) : 1;
  if (im) { ctx.save(); ctx.translate(bxOn(c.x), bxOn(c.y - hov + alDip(c.x, c.y))); if (c.hurt > 0 && c.die === 0) { const h = Math.sin(c.hurt * 0.9) * c.hurt / 12; ctx.scale(1 + h * 0.3, 1 - h * 0.3); } if (c.fx < 0) ctx.scale(-1, 1); ctx.drawImage(im, fr * 16, c.k * 16, 16, 16, -16, -30, 32, 32); ctx.restore(); }
  else { ctx.fillStyle = '#9ad06a'; ctx.beginPath(); ctx.ellipse(c.x, c.y - 8 - hov, 11, 9, 0, 0, 6.2832); ctx.fill(); }
  ctx.globalAlpha = 1; if (c.hp < c.mhp && c.die === 0) { const f = Math.max(0, c.hp / c.mhp); bxBar(ctx, c.x - 12, c.y + 6, 24, 2.7, f, f, hpCol(f)); } }
function render() {
  const P0 = S.pl[0], P1 = S.pl[1], t = S.t; dT0 = dT1; dT1 = t; fxAr = S.arena; pfxTick(t);
  const band = camFR - camFL > 0 && camFR - camFL < vw - 1, bh = (camFR - camFL) / zoom * 0.4, ad = Math.abs(P1.x - P0.x), kx = !band ? 0.22 : ad <= 2 * bh ? 0.5 : Math.max(0.22, bh / ad); // sideways on a phone the strip between the controls is narrow: frame both fighters in it when they fit, else keep you near its edge with the foe as close in as it gets
  const vb = camFB - camFT > 0 && camFB - camFT < vh - 1, bv = (camFB - camFT) / zoom * 0.4, dy = Math.abs(P1.y - P0.y), ky = !vb ? 0.22 : dy <= 2 * bv ? 0.5 : Math.max(0.22, bv / dy); // (the same upright, in the band between the health bars and the buttons)
  let tx = P0.x + (P1.x - P0.x) * kx, ty = P0.y + (P1.y - P0.y) * ky; if (zp) { tx += (zp.x - tx) * zw * 0.6; ty += (zp.y - ty) * zw * 0.6; } // a zoom leans the camera toward its moment
  const sd = 88; // how far past the sides the camera goes (since 1.119.0 at every arena: what stands there is worth seeing)
  if (band) { const off = ((camFL + camFR) / 2 - vw / 2) / zoom, hw = (camFR - camFL) / 2 / zoom; tx = clamp(tx, hw - sd, AW - hw + sd) - off; } else tx = clamp(tx, vw / 2 / zoom - sd, AW - vw / 2 / zoom + sd);
  if (vb) { const off = ((camFT + camFB) / 2 - vh * 0.44) / zoom, hh = (camFB - camFT) / 2 / zoom; ty = clamp(ty, hh - 90, AH - hh + 30 + (camBB ? (camFB - camBB) / zoom : 0)) - off; } /* (since 1.70.0 room over the top wall for the words above a fighter standing there: 90, not 40) */ else ty = clamp(ty, vh * 0.44 / zoom - 112, AH - vh * 0.56 / zoom + 150);
  { const fc = fnCam(); if (fc) { tx = fc[0]; ty = fc[1]; } } // (the match is over: to the winner)
  const cl = 1 - Math.pow(zp ? 0.76 : FN.on ? 0.9 : 0.86, fDt / TICK); camX += (tx - camX) * cl; camY += (ty - camY) * cl; /* (the same ease at any refresh rate: 0.24 or 0.14 of the way per 1/60 s) */ if (vw / zoom >= AW + sd * 2 && !FN.on) camX = AW / 2;
  const sh = st.shake && !paused ? trauma * trauma * 16 : 0, ox = shakeX(sh) + kickX * zoom, oy = shakeY(sh) + kickY * zoom;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = OUTER[S.arena]; ctx.fillRect(0, 0, cv.width, cv.height);
  bxView(zoom, zk === 1 || FN.on && FN.a > 620); ctx.setTransform(zoom * dpr, 0, 0, zoom * dpr, Math.round((vw / 2 - camX * zoom + ox) * dpr), Math.round((vh * 0.44 - camY * zoom + oy) * dpr)); ctx.imageSmoothingEnabled = false; // (on whole screen pixels, since 1.131.0: the floor shimmers no more as the camera glides)
  crT += dK / 6; { const v = spView(), m = 12 + sh / zoom; fluDraw([v[0] - m, v[1] - m, v[2] + m, v[3] + m], RMQ.matches ? 0 : crT); } // the water or lava, seen through the arena's holes
  ctx.drawImage(bg, -MG, -MG, AW + MG * 2, AH + MG * 2); ctx.drawImage(scar, 0, 0, AW, AH); alFloor(ctx, scar);
  mkFloor(ctx, spView()); // water, ice, embers, leaves and stones on it
  if (GS.length) gsFloor(ctx, function (g) { g.drawImage(bg, -MG, -MG, AW + MG * 2, AH + MG * 2); g.drawImage(scar, 0, 0, AW, AH); mkFloor(g, spView()); }); // big hits heave the ground
  { const v = spView(); if (!S.arena) stadLed(v); crDraw(v); } // the stadium's lights, and the people round the arena
  if (CLOUDY[S.arena]) clDraw(ctx, camX - vw / 2 / zoom - 40, camY - vh * 0.44 / zoom - 40, camX + vw / 2 / zoom + 40, camY + vh * 0.56 / zoom + 40, performance.now() / 1000, CLOUDY[S.arena]); // cloud shadows drifting over
  fxFrame(camX, camY, zoom, 0.44); for (let i = 0; i < dK; i++) { tickParts(); ambient(); gsStep(); spStep(); mgTick(); fnTick(); wtTick(); mkTick(); }
  for (let k = 0; k < 2; k++) { const C = S.pl[k].cast; if (C && C.ult) { ctx.fillStyle = 'rgba(6,6,24,' + 0.5 * (1 - C.t / C.t0) + ')'; ctx.fillRect(-MG, -MG, AW + MG * 2, AH + MG * 2); } }
  mgDark();
  drawZones(t); fxBlit(fxG); dfxV = null; dfxDraw(ctx, true); mdDraw(true); drawLights();
  if (dK) for (let k = 0; k < 2; k++) { const Q = S.pl[k]; if ((Q.soak > 0 || Q.wet) && alive(Q) && !Q.air && Math.random() < 0.3 * dK) emit('water', Q.x + (Math.random() - 0.5) * 22, Q.y, 22 + Math.random() * 22, 1, { spd: 0.15, up: -0.4, life: 20, s: 2.4, c: Math.random() < 0.5 ? '#9ad8ff' : '#5aa8e8' }); } // a soaked fighter drips
  if (S.sup) { const s = S.sup, c = s.k === 'heal' ? '#6ae08a' : s.k === 'energy' ? '#ffd23f' : '#8fd0ff'; if (s.warn > 0) { ctx.globalAlpha = 0.6 + 0.4 * throb(t * 0.3); bxRing(ctx, s.x, s.y, 26, 16, c, RMQ.matches ? 0 : t / 5, 6); ctx.globalAlpha = 1; }
    else if (artImg(ATL_URL)) { const bob = Math.sin(t * 0.1) * 3, bl = s.life < 180 && !RMQ.matches && (t >> 3) % 2; ctx.globalAlpha = 0.34; bxEll(ctx, s.x + 12, s.y + 3, 26, 8, '#121a36');
      ctx.globalAlpha = (bl ? 0.12 : 0.24) + 0.1 * Math.sin(t * 0.15); bxEll(ctx, s.x, s.y + 4, 34, 13, c); bxEll(ctx, s.x, s.y + 4, 27, 10, c); ctx.globalAlpha = bl ? 0.4 : 1; atl(ctx, 'cp_chest', s.x, s.y + 8, 1.5);
      { const X = s.x, Y = s.y - 52 + bob; bxEll(ctx, X, Y, 16.5, 16.5, '#101830'); bxEll(ctx, X, Y, 15, 15, '#ffffff'); bxEll(ctx, X, Y, 12.6, 12.6, c); if (!itemIcon(ctx, s.k, X, Y, 0.75)) bxSay(ctx, s.k === 'heal' ? '+' : s.k === 'energy' ? '★' : '»', '#ffffff', X, Y + 5, 1, 13); } ctx.globalAlpha = 1; }
    else { const bob = Math.sin(t * 0.1) * 4, bl = s.life < 180 && !RMQ.matches && (t >> 3) % 2; ctx.globalAlpha = 0.34; bxEll(ctx, s.x + 6, s.y + 3, 14, 6, '#121a36'); ctx.globalAlpha = bl ? 0.4 : 1; bxEll(ctx, s.x, s.y - 18 + bob, 15.5, 15.5, '#ffffff'); bxEll(ctx, s.x, s.y - 18 + bob, 13, 13, c); bxSay(ctx, s.k === 'heal' ? '+' : s.k === 'energy' ? '★' : '»', '#ffffff', s.x, s.y - 12 + bob, 1, 15); ctx.globalAlpha = 1; } }
  for (let i = 0; i < S.loot.length; i++) drawLoot(S.loot[i], t);
  for (let i = ghosts.length - 1; i >= 0; i--) { const q = ghosts[i]; ctx.globalAlpha = q.life / 9 * 0.4; bxDraw(ctx, q.set, q.an, q.time, q.row, q.x, q.y, bxSc(q.set.s), q.c); if ((q.life -= dK) <= 0) ghosts.splice(i, 1); } ctx.globalAlpha = 1;
  const ents = S.ob.map(function (o) { return { y: o.y, o: o }; }); ents.push({ y: P0.y, p: 0 }, { y: P1.y, p: 1 }); for (let i = 0; i < S.crit.length; i++) if (t >= S.crit[i].t0) ents.push({ y: S.crit[i].y, c: S.crit[i] }); for (let i = 0; i < SP.length; i++) ents.push({ y: SP[i].y, sp: SP[i] }); for (let i = 0; i < FN.m.length; i++) ents.push({ y: FN.m[i].y, fn: FN.m[i] }); ents.sort(function (a, b) { return a.y - b.y; });
  alLifeDraw(ctx, true); for (let i = 0; i < S.ob.length; i++) obShade(S.ob[i]); for (let i = 0; i < 2; i++) { fPose(i); fShade(i); } fnShade(); const tv = spView(); let ti = 0; // (every shadow first, so none falls on a body; and grass stands among them, by how far back it is)
  for (let i = 0; i <= ents.length; i++) if (i === ents.length) alTufts(ctx, tv, ti, 1e9); else if ((ti = alTufts(ctx, tv, ti, ents[i].y)) < 0) break; else if (ents[i].o) drawOb(ents[i].o); else if (ents[i].c) drawCrit(ents[i].c, t); else if (ents[i].sp) spDraw(ents[i].sp); else if (ents[i].fn) fnMate(ents[i].fn); else drawFighter(ents[i].p);
  if (!FN.on) { fBar(0); fBar(1); }
  for (let i = 0; i < S.proj.length; i++) if (!mdShot(S.proj[i], t)) drawShot(S.proj[i], t);
  drawVfx(); mgShell(); drawSimFx(); drawPops();
  if (S.clash && S.clash.x && !bmClash(S.clash.x, S.clash.y, t)) { const cx = S.clash.x, cy = S.clash.y, rr = 13 + Math.random() * 7; gA.fillStyle = '#ffffff'; disc(gA, cx, cy, rr * 0.7); gL.fillStyle = '#ffffff'; disc(gL, cx, cy, rr); gL.strokeStyle = '#ffffff'; gL.lineWidth = PXS; for (let q = 0; q < 6; q++) { const an = Math.random() * 6.2832, l0 = rr, l1 = rr + 14 + Math.random() * 26; gL.beginPath(); gL.moveTo(cx + Math.cos(an) * l0, cy + Math.sin(an) * l0); gL.lineTo(cx + Math.cos(an) * l1, cy + Math.sin(an) * l1); gL.stroke(); } }
  mkParts(); alLifeDraw(ctx, false); spDrawTop();
  pfxDrawA(); fxBlit(fxA); dfxDraw(ctx, false); mdDraw(false); fxBlit(fxL, 'lighter', 0.45 + 0.55 * BRT[S.arena]); essDraw(); efkDraw(S.t); pfxDraw();
  ctx.textAlign = 'center';
  { const wL = camX + (camFL + 4 - vw / 2) / zoom, wR = camX + ((camFR || vw) - 4 - vw / 2) / zoom, wT = camY + (Math.max(camFT, camHB) + 4 - vh * 0.44) / zoom, wPL = camPZ ? camX + (camPZ[0] - 4 - vw / 2) / zoom : 1e9, wPT = camPZ ? camY + (camPZ[1] + 4 - vh * 0.44) / zoom : 0; /* (the words and numbers that float over a fighter stay inside the open field: never under the name cards, the clock or the pause button, nor past a side of the screen) */
  const lim = { l: wL, r: wR, t: wT, pl: wPL, pt: wPT }; for (let i = 0; i < S.fx.length; i++) if (S.fx[i].k === 'txt') bxPop(ctx, S.fx[i], lim); ctx.textAlign = 'center'; }
  ctx.globalAlpha = 1; mgWords(); fnImpact();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); { ctx.imageSmoothingEnabled = true; if (vig) ctx.drawImage(vig, 0, 0, vw, vh); for (let i = 0; i < vfx.length; i++) if (vfx[i].ult && st.shake && vfx[i].life > vfx[i].max - 6) { ctx.fillStyle = 'rgba(255,255,255,' + 0.45 * BRT[S.arena] * (vfx[i].life - vfx[i].max + 6) / 6 + ')'; ctx.fillRect(0, 0, vw, vh); } }
  bxView(1, true); drawCombo(); // (from here on in screen px)
  const nw = netGame && NET ? netWaitTxt() : null; if (nw) { ctx.imageSmoothingEnabled = false; bxSay(ctx, nw[0], '#ffd23f', vw / 2, vh * 0.36, 1, bxFit(ctx, nw[0], 38, vw - 30)); bxSay(ctx, nw[1], '#ffffff', vw / 2, vh * 0.36 + 30, 1, bxFit(ctx, nw[1], 19, vw - 24)); } // (since 1.82.0) the link is down
  else if (S.intro > 0) { if (!VS.on || VS.a >= VS.out + 90) { const go = S.intro <= 40, u = go ? 40 - S.intro : 100 - S.intro; ctx.imageSmoothingEnabled = false; bxSay(ctx, go ? 'GO!' : 'READY', go ? '#ffd23f' : '#ffffff', vw / 2, vh * 0.36, 1, go ? 76 : 54, RMQ.matches || u > 5 ? 0 : u < 2 ? 3 : u < 4 ? 2 : 1); ctx.textAlign = 'center'; } }
  else { const bd = camFR - camFL > 0 && camFR - camFL < vw - 1, aL = bd ? camFL : 0, aR = bd ? camFR : vw, vd = camFB - camFT > 0 && camFB - camFT < vh - 1, aT = vd ? camFT : 60, aB = vd ? camFB : vh - 40; /* (on a phone: the arrow points from the edge of the open strip or band, not from under the buttons) */ const arrow = function (wx, wy, c) { const sx = (wx - camX) * zoom + vw / 2, sy = (wy - camY) * zoom + vh * 0.44; if (sx < aL || sx > aR || sy < aT || sy > aB) { const a = Math.atan2(sy - (vd ? (aT + aB) / 2 : vh * 0.44), sx - (aL + aR) / 2), ex = clamp(sx, aL + 26, aR - 26), ey = vd ? clamp(sy, aT + 26, aB - 26) : bd ? clamp(sy, 90, vh - 90) : clamp(sy, 110, vh - 300); const pu = RMQ.matches ? 0 : Math.round(throb(t * 0.12) * 4); ctx.imageSmoothingEnabled = false; bxArrow(ctx, ex + Math.cos(a) * pu, ey + Math.sin(a) * pu, a, c, 2); } };
    if (!FN.on) arrow(P1.x, P1.y, '#ff5a5a'); if (S.sup && !FN.on && S.sup.warn === 0) arrow(S.sup.x, S.sup.y, S.sup.k === 'heal' ? '#6ae08a' : S.sup.k === 'energy' ? '#ffd23f' : '#8fd0ff'); }
  drawCut(); vsDraw();
}
