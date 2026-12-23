'use strict';
// Battle: the CPU opponent, and simulated battles (?sim=N).
// ===== CPU OPPONENT =====
// How hard mon A's moves hit mon B, as the CPU judges it: the best type match among A's damaging moves.
function aiReach(A, B, F) { let b = 0; for (let i = 0; i < A.mv.length; i++) { if (F && evoShut(F, i)) continue; const m = MOVES[A.mv[i]]; if (m.p > 0) b = Math.max(b, effMul(m.t, A, B) * (A.ty.indexOf(m.t) >= 0 ? 1.3 : 1)); } return b || effMul(A.ty[0], A, B); }
// Roughly what a move would take off the foe, on the same terms as hurt()
function aiDmg(A, B, mv) { const sp = mv.sp === undefined ? (A.es[3] > A.es[1] ? 1 : 0) : mv.sp; return mv.p * KD * ((A.es[sp ? 3 : 1] + 60) / (B.es[sp ? 4 : 2] + 60)) * (A.ty.indexOf(mv.t) >= 0 ? 1.3 : 1) * effMul(mv.t, A, B) * (CROSS[A.dex] && !mv.ult ? XPOW : 1); }
function aiInput(S, pi) {
  const me = S.pl[pi], foe = S.pl[1 - pi], ai = S.ais[pi], D = pi === 1 && S.dLow && act(me).lvl < 3 ? S.dLow : S.diff, inp = ai.inp; /* (dLow: an Evolution battle's gentler start) */ inp.move = -1; inp.dodge = false; inp.swap = -1; inp.ult = false; inp.basic = false; inp.aim = ai.aim; inp.tx = inp.ty = undefined;
  if (ai.fx0 !== undefined && Math.abs(foe.x - ai.fx0) + Math.abs(foe.y - ai.fy0) < 20) { ai.fvx = (ai.fvx || 0) * 0.75 + (foe.x - ai.fx0) * 0.25; ai.fvy = (ai.fvy || 0) * 0.75 + (foe.y - ai.fy0) * 0.25; } else ai.fvx = ai.fvy = 0; // the foe's recent velocity, for leading shots
  ai.fx0 = foe.x; ai.fy0 = foe.y;
  if (!alive(me)) { inp.mx = inp.my = 0; return inp; }
  const F = act(me), M = F.m, dx = foe.x - me.x || 0.5, dy = foe.y - me.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, fa = alive(foe), seen = fa && !untarget(foe);
  const aimAt = function (spd, wind) { // where to aim a projectile so it meets a moving foe, with the difficulty's aiming error
    let tx = foe.x, ty = foe.y; if (D.lead > 0 && spd > 0 && !foe.air) { const k = Math.min(60, wind + d / spd) * D.lead; tx = clamp(foe.x + ai.fvx * k, 40, AW - 40); ty = clamp(foe.y + ai.fvy * k, 40, AH - 40); }
    const ax = tx - me.x, ay = ty - me.y, l = Math.hypot(ax, ay) || 1, er = (rnd() + rnd() - 1) * Math.atan(D.err / d), c = Math.cos(er), s = Math.sin(er), vx = ax / l, vy = ay / l; return { x: vx * c - vy * s, y: vx * s + vy * c }; };
  if (me.air) { inp.mx = ux * D.mv; inp.my = uy * D.mv; return inp; }
  let ranged = false, close = false;
  for (let i = 0; i < M.mv.length; i++) { const k = MOVES[M.mv[i]].k; if (F.cds[i] < 40 && !evoShut(F, i) && effMul(MOVES[M.mv[i]].t, M, act(foe).m) > 0) { if (k === 'shot' || k === 'multi' || k === 'beam') ranged = true; if (k === 'melee' || k === 'flurry' || k === 'nova' || k === 'cone') close = true; } }
  const phys = M.es[1] > M.es[3] * 1.05, want = phys ? 50 : ranged && !close ? 230 : ranged && F.hp < F.mhp * 0.4 ? 260 : close ? 60 : 170;
  if (S.t % 90 === 0 && rnd() < 0.5) ai.strafe = -ai.strafe;
  let mx = 0, my = 0; const off = d - want;
  if (Math.abs(off) > 24) { mx = ux * Math.sign(off); my = uy * Math.sign(off); }
  mx += -uy * ai.strafe * (want > 100 ? 0.8 : 0.25); my += ux * ai.strafe * (want > 100 ? 0.8 : 0.25);
  if (S.sup && S.sup.warn < 60) { const s = S.sup, sd = Math.hypot(s.x - me.x, s.y - me.y); if (sd > 8 && (sd < 300 || (s.k === 'heal' && F.hp < F.mhp * 0.7)) && d > 90) { mx = (s.x - me.x) / sd; my = (s.y - me.y) / sd; } }
  if (D.smart) { let lb = null, lbd = 1e9; for (let i = 0; i < S.loot.length; i++) { const L = S.loot[i], ld = Math.hypot(L.x - me.x, L.y - me.y); if ((ld < 260 || (L.k === 'heal' && F.hp < F.mhp * 0.6 && ld < 450)) && ld < lbd) { lb = L; lbd = ld; } }
    if (lb && lbd > 8 && d > 90) { mx = (lb.x - me.x) / lbd; my = (lb.y - me.y) / lbd; }
    else if (!lb && (d > 300 || !seen)) { let cb = null, cbd = 1e9; for (let i = 0; i < S.crit.length; i++) { const c = S.crit[i]; if (c.die || S.t < c.t0) continue; const cd = Math.hypot(c.x - me.x, c.y - me.y); if (cd < cbd) { cb = c; cbd = cd; } }
      if (cb && cbd < 420) { ai.crit = cb; if (cbd > (phys ? 50 : 160)) { mx = (cb.x - me.x) / cbd; my = (cb.y - me.y) / cbd; } } else ai.crit = null; } else ai.crit = null; } else ai.crit = null;
  if (D.smart) for (let i = 0; i < S.zones.length; i++) { const z = S.zones[i]; if ((z.k === 'fire' && M.ty.indexOf(T_FIRE) < 0) || (z.k === 'ice' && M.ty.indexOf(T_ICE) < 0)) { const zx = me.x - z.x, zy = me.y - z.y, zd = Math.hypot(zx, zy) || 1; if (zd < z.r) { mx += zx / zd * 0.8; my += zy / zd * 0.8; } } }
  let danger = false, dq = 1; const mx0 = mx, my0 = my;
  const see = D.see || 0; // a threat has to be in sight this long before the CPU can react to it, as for a person: no frame-perfect dodges
  if (fa && foe.cast && foe.cast.t0 - foe.cast.t >= see) { const fq = MV(act(foe).m, foe.cast.mi).q, fk = MV(act(foe).m, foe.cast.mi).k; if (fk === 'nova' && d < fq.r + 40) { mx = -ux; my = -uy; danger = foe.cast.t < 12; } else if (fk === 'beam' || fk === 'cone' || fk === 'dash') { mx = -uy * ai.strafe; my = ux * ai.strafe; danger = foe.cast.t < 6 && d < 300 && !fq.in; } }
  if (fa && foe.beam && foe.beam.ln) { const B = foe.beam, q = MV(act(foe).m, B.mi).q, e = q.wind + q.dur - B.t >= see ? turnEta(q, foe, B, me.x, me.y) : 1e9; // a beam coming round: rolled through against its turn as it arrives (hard to time: less often than it rolls from other things); until then out of the jets' ring, or round with them close in
    if (e < 1e9) { const tx = uy * B.sw, ty = -ux * B.sw; danger = e < 6; if (danger) { mx = -tx; my = -ty; dq = 0.65; } else if (q.jets) { const o = d < 110; mx = o ? tx : -ux; my = o ? ty : -uy; } } }
  if (fa && foe.air && foe.air.t >= see && d < foe.air.q.r + 50) { mx = -ux + -uy * ai.strafe * 0.5; my = -uy + ux * ai.strafe * 0.5; danger = foe.air.q.T - foe.air.t < 14; }
  for (let i = 0; i < S.tele.length; i++) { const q = S.tele[i], qx = me.x - q.x, qy = me.y - q.y, qd = Math.hypot(qx, qy) || 1; if (q.own !== pi && qd < q.r + 26 && q.t < 26 && q.t0 - q.t >= see) { mx = qx / qd; my = qy / qd; if (q.t < 9) danger = true; } }
  for (let i = 0; i < S.proj.length; i++) { const p = S.proj[i]; if (p.own === pi || p.small || (p.age || 0) < see) continue; const rx = me.x - p.x, ry = me.y - 12 - p.y, rd = Math.hypot(rx, ry); if (rd < 90 && rx * p.vx + ry * p.vy > 0) { mx = -p.vy; my = p.vx; if (rd < 46) danger = true; } }
  if (!ai.alert) { mx = mx0; my = my0; danger = false; } // on lower difficulties the CPU often fails to notice an attack coming
  if (S.haz && S.haz.t < 70) { const hx = me.x - S.haz.x, hy = me.y - S.haz.y, hd = Math.hypot(hx, hy) || 1; if (hd < S.haz.r + 30) { mx = hx / hd; my = hy / hd; } }
  if (danger && !ai.dng) { ai.dng = true; if (me.dodgeCd === 0 && rnd() < D.dodge * dq) inp.dodge = true; } else if (!danger) ai.dng = false; // one decision per threat
  const ml = Math.hypot(mx, my) || 1; inp.mx = mx / ml * D.mv; inp.my = my / ml * D.mv;
  if (me.cast) return inp; ai.aim = inp.aim = null;
  if (ai.pause > 0) { ai.pause--; return inp; }
  if (seen && (phys ? d < 74 : d < 330 && los(S, me.x, me.y, foe.x, foe.y)) && (!D.lazy || S.t % 160 < D.lazy)) { inp.basic = true; if (!phys && D.lead > 0) inp.aim = aimAt(9.5, 0); else { const er = (rnd() + rnd() - 1) * Math.atan(D.err / d), c = Math.cos(er), s = Math.sin(er); inp.aim = { x: ux * c - uy * s, y: ux * s + uy * c }; } }
  if (ai.crit && !inp.basic && !ai.crit.die) { const c = ai.crit, cx = c.x - me.x, cy = c.y - me.y, cd = Math.hypot(cx, cy) || 1; if (phys ? cd < 90 : cd < 330 && los(S, me.x, me.y, c.x, c.y)) { inp.basic = true; inp.aim = { x: cx / cd, y: cy / cd }; inp.tx = c.x; inp.ty = c.y; } }
  if (!seen) { if (ai.think < see) ai.think = see; return inp; } // (since 1.104.0) after you land or surface, the CPU waits a person's reaction time before it picks a move
  if (--ai.think > 0) return inp;
  ai.think = D.react + Math.floor(rnd() * D.react); ai.alert = rnd() < D.avoid;
  const full = F.ult >= ULT_MAX && !evoShut(F, 9); if (full) ai.ultHold = (ai.ultHold || 0) + 1; else ai.ultHold = 0;
  if (full && ultRange(S, me, foe, d) && foe.guard === 0 && foe.inv < 8) {
    const open = (D.cdRead && foe.dodgeCd > 30) || (foe.cast && foe.cast.t0 - foe.cast.t >= see) || foe.rec > 0 || foe.lock > 0 || (act(foe).st && act(foe).st.k <= 3); // (since 1.100.0 your wind-up counts only once it has been on screen as long as a person needs to see it)
    if (!D.smart ? open || rnd() < 0.2 : open || act(foe).hp <= aiDmg(M, act(foe).m, M.ultMv) * 0.9 || F.hp < F.mhp * 0.3 || ai.ultHold > 420 || rnd() < (megaCan(S, me, F) ? 0.12 : 0.04)) { inp.ult = true; return inp; } } // smart: to finish, to punish, as a last stand, or before the charge goes to waste
  if (me.swapCd === 0 && rnd() < D.swap && D.smart && !full) { // judge the matchup by what both sides' moves can do
    const FM = act(foe).m, mine = aiReach(M, FM, F), theirs = aiReach(FM, M, act(foe)), bad = theirs >= 2 && mine < theirs;
    if (F.hp < F.mhp * 0.25 || (bad && F.hp > F.mhp * 0.3 && rnd() < 0.5)) { let best = -1, bs = F.hp / F.mhp * mine / Math.max(0.5, theirs) * 1.25; for (let i = 0; i < me.team.length; i++) { const T = me.team[i]; if (i === me.act || T.hp <= 0) continue; const s = T.hp / T.mhp * aiReach(T.m, FM, T) / Math.max(0.5, aiReach(FM, T.m, act(foe))); if (s > bs) { bs = s; best = i; } } if (best >= 0) { inp.swap = best; return inp; } }
  } else if (me.swapCd === 0 && rnd() < D.swap && !D.smart) {
    const bad = typeMul(act(foe).m.ty[0], M) > 1 && typeMul(M.ty[0], act(foe).m) <= 1;
    if (F.hp < F.mhp * 0.25 || (bad && F.hp > F.mhp * 0.3 && rnd() < 0.4)) { let best = -1, bs = bad ? 0.01 : F.hp / F.mhp; for (let i = 0; i < me.team.length; i++) { const T = me.team[i]; if (i === me.act || T.hp <= 0) continue; const s = T.hp / T.mhp * (typeMul(act(foe).m.ty[0], T.m) > 1 ? 0.6 : 1.1); if (s > bs) { bs = s; best = i; } } if (best >= 0) { inp.swap = best; return inp; } }
  }
  let pick = -1, score = 0; const FF = act(foe);
  for (let i = 0; i < M.mv.length; i++) {
    if (F.cds[i] > 0 || evoShut(F, i)) continue; const mv = MOVES[M.mv[i]], q = mv.q; if (D.smart && foe.guard > 6 && (foe.guard0 || 72) - foe.guard >= see && mv.p > 0 && mv.k !== 'air' && mv.k !== 'burrow') continue; // its Protect would only block it (since 1.104.0, once the shield has been up for a person's reaction time)
    let ok = false, s = D.smart && mv.p > 0 ? aiDmg(M, FF.m, mv) / KD / 1.15 : mv.p * effMul(mv.t, M, FF.m);
    if (mv.k === 'melee' || mv.k === 'flurry') ok = d < q.range + 6;
    else if (mv.k === 'dash') ok = d > 50 && d < q.spd * q.t + 20;
    else if (mv.k === 'shot' || mv.k === 'multi') ok = d < q.spd * q.life * 0.8 && los(S, me.x, me.y, foe.x, foe.y);
    else if (mv.k === 'beam') { ok = d < q.len - 30 && los(S, me.x, me.y, foe.x, foe.y); const fb = foe.beam ? MV(act(foe).m, foe.beam.mi) : null; if (((fb && fb.q.wind + fb.q.dur - foe.beam.t >= see) || (foe.cast && foe.cast.t0 - foe.cast.t >= see && MV(act(foe).m, foe.cast.mi).k === 'beam')) && rnd() < D.clash) s *= 1.7; } // (it meets your beam with its own only once yours has been in sight that long: since 1.100.0)
    else if (mv.k === 'cone') ok = d < q.range - 14;
    else if (mv.k === 'nova') ok = d < q.r - 16;
    else if (mv.k === 'air' || mv.k === 'burrow') { ok = d < 460; s *= 1.1; }
    else if (mv.k === 'leap') ok = d < q.reach + 30;
    else if (mv.k === 'hex') { ok = d < 380 && !FF.st && los(S, me.x, me.y, foe.x, foe.y); s = 95; if (D.smart) { const im = STIMM[mv.ail]; if ((im && im.some(function (ty) { return FF.m.ty.indexOf(ty) >= 0; })) || ((mv.ail === 2 || mv.ail === 3) && FF.ccT > 0)) ok = false; } }
    else if (mv.k === 'heal') { ok = F.hp < F.mhp * 0.6 && F.heals < 3; s = 300; }
    else if (mv.k === 'guard') { ok = !!foe.cast && foe.cast.t < 14 && foe.cast.t0 - foe.cast.t >= see && d < 260 && me.guard === 0; s = 260; } // (since 1.61.0 only once your move has been in sight as long as a person needs to react, like a dodge)
    else { ok = d > 110 && me[mv.k] === 0; s = 70; }
    if (ok && s > 0 && s * (0.8 + rnd() * 0.4) > score) { score = s; pick = i; }
  }
  if (pick >= 0) { inp.move = pick; inp.basic = false; const pm = MOVES[M.mv[pick]], er = (rnd() + rnd() - 1) * Math.atan(D.err / d), c = Math.cos(er), s = Math.sin(er); ai.aim = inp.aim = (pm.k === 'shot' || pm.k === 'multi' || pm.k === 'hex') && !pm.hm ? aimAt(pm.q.spd, pm.q.wind) : { x: ux * c - uy * s, y: ux * s + uy * c }; if (++ai.burst >= D.burst) { ai.burst = 0; ai.pause = D.pause + Math.floor(rnd() * D.pause); } }
  return inp;
}
// Balance tool: run CPU-vs-CPU battles without drawing. Open the page with ?sim=200 to print a summary to the console.
function simBatch(n, diff) {
  const res = [], kinds = {};
  for (let k = 0; k < n; k++) { const a = []; while (a.length < 3) { const m = rmon(); if (a.indexOf(m.dex) < 0 && m.mv.length >= 3) a.push(m.dex); }
    const fo = pickFoes(a), Z = newMatch(a, fo, diff || 'normal', k % ARENAS.length, a.map(function (d) { return cpuItem(BYDEX[d]); }), fo.map(function (d) { return cpuItem(BYDEX[d]); })); seed = (k * 7919 + 13) | 1; let first = 0;
    while (!Z.over && Z.t < 60 * 900) { const i0 = Object.assign({}, aiInput(Z, 0)), i1 = aiInput(Z, 1); step(Z, [i0, i1]); Z.ev.length = 0; if (!first && (Z.pl[0].koT > 0 || Z.pl[1].koT > 0)) first = Z.t; }
    res.push([Z.t / 60, first / 60, Z.over ? Z.over.win : -1]); }
  const srt = function (i) { return res.map(function (r) { return r[i]; }).sort(function (x, y) { return x - y; }); }, T = srt(0), F = srt(1);
  return { n: n, median: T[n >> 1], p10: T[Math.floor(n * 0.1)], p90: T[Math.floor(n * 0.9)], firstKO: F[n >> 1], side0wins: res.filter(function (r) { return r[2] === 0; }).length, timeouts: res.filter(function (r) { return r[2] < 0; }).length };
}
(function () { const n = +new URLSearchParams(location.search).get('sim'); if (n > 0) setTimeout(function () { console.log('sim', JSON.stringify(simBatch(n, 'normal'))); }, 200); })();
