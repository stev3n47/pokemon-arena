'use strict';
// Royale: drawing Pokemon and trainers on the island, loot, balls, tags, the airship, water effects.
function brMonAnim(B, P) { // which SpriteCollab animation a Battle Royale Pokemon shows, and how far into it
  let an = 'Idle';
  if (P.hp <= 0 || P.hurtT > 0) an = 'Hurt';
  else if (P.nap) an = 'Sleep';
  else if (P.evo) an = P.evo.mg ? 'Charge' : 'Idle';
  else if (P.st && P.st.k === 2) an = 'Sleep';
  else if (P.cast) an = P.cast.mv.k === 'melee' || P.cast.mv.k === 'flurry' || P.cast.mv.k === 'hold' ? 'Attack' : 'Charge';
  else if (P.act) an = P.act.k === 'beam' ? 'Shoot' : P.act.k === 'hold' ? (B.t - P.act.sq < 16 ? 'Attack' : 'Idle') : P.act.k === 'rage' ? (P.act.t % P.act.mv.q.gap < 20 ? 'Attack' : 'Charge') : P.act.k === 'roll' ? (P.act.t < P.act.mv.q.t ? 'Walk' : 'Charge') : P.act.k === 'dash' || P.act.k === 'flurry' ? 'Attack' : 'Hop';
  else if (P.fireT > 0) an = P.fireK === 'melee' || P.fireK === 'cone' || P.fireK === 'nova' || P.fireK === 'hold' || P.fireK === 'rage' ? 'Attack' : 'Shoot';
  else if (B.t - P.mgB < 36 && !P.moving && !P.mnt && !P.anK) an = 'Shoot'; // (out of the shell it rears up and roars)
  else if (P.moving || (P.anK && P.dex === 95)) an = 'Walk'; // (Onix coils up when it stands: not with someone on its head)
  if (an !== P.an) { P.an = an; P.at0 = B.t; }
  return an === 'Attack' || an === 'Shoot' ? (B.t - P.at0) * 1.4 : an === 'Hurt' || an === 'Hop' ? B.t - P.at0 : an === 'Walk' && P.anK ? (P.moving ? B.t * P.anK : 0) : an === 'Idle' && (P.anK || P.mnt) ? brIdleT(B, P) : B.t; // (anK: faster feet under a rider)
}
function brDusty(x, y) { return !!BR && islTerAt(BR.map, x, y) > TT.SHAL; } // (a ground shock kicks up dust on land, not on the water)
const brWvLast = new WeakMap(); // (each Pokemon's last spot, for its speed through the water)
const brFlv = []; let brFln = 0; // the floats in view this frame
function brWater(B, VR, x0, y0, x1, y1) { // the reactive water under the view: fit the grid, then push wakes and step once for each game tick since the last frame
  brFln = 0; if (VR || !B.map || !B.map.wet) return false;
  wvFit(B.map, islWaterAt, x0, y0, x1, y1 + 40);
  const F = B.map.fbins; if (F && F.n) { const ya = y0 - 30, yb = y1 + 50, xa = x0 - 30, xb = x1 + 30; // (gathered with a margin, so one drifting in from the edge is already moving)
    for (let cj = Math.max(0, Math.floor(ya / ISL_CH)); cj <= Math.min(ISL_NCH - 1, Math.floor(yb / ISL_CH)); cj++) for (let ci = Math.max(0, Math.floor(xa / ISL_CH)); ci <= Math.min(ISL_NCH - 1, Math.floor(xb / ISL_CH)); ci++) {
      const b = F[cj * ISL_NCH + ci]; for (let j = 0; j < b.length; j++) { const f = b[j]; if (f.x > xa && f.x < xb && f.y > ya && f.y < yb) brFlv[brFln++] = f; } } }
  let n = B.t - WV.lt; WV.lt = B.t; if (n < 0 || n > 30) n = 1; else if (n > 3) n = 3; // (a slow frame catches up a little; paused, the water holds still)
  for (let k = 0; k < n; k++) { brWaterPush(B, n - 1 - k); wvStep(); wvFloatStep(brFlv, brFln); } // (each sub-step pushes as of its own tick, so a slow frame's water matches a fast one's: since 1.100.0)
  return true;
}
function brDrawFloats(B) { // the floats, bobbing on the ripples under them
  if (!brFln) return; const A = islFloatArt(), h = WV.h;
  for (let j = 0; j < brFln; j++) { const f = brFlv[j], a = A.r[f.k], i = wvCell(f.x + f.dx, f.y + f.dy), b = i >= 0 ? Math.max(-2, Math.min(2, Math.round(h[i] * 5))) : 0;
    const x = Math.round(f.x + f.dx + Math.sin(B.t * 0.021 + f.ph) * 1.2) - a.w, y = Math.round(f.y + f.dy + Math.cos(B.t * 0.017 + f.ph) * 0.7) - a.h; // (a lazy drift on the spot, too)
    ctx.drawImage(A.cv, a.x, a.y, a.w, a.h, x, y - b, a.w * 2, a.h * 2); }
}
function brWaterPush(B, bk) { // trainers, their Pokemon, wild ones and surfers in the water push wakes; shots skimming over it leave a trail (bk: how many ticks before now this sub-step is)
  const tk = B.t - bk; WVBn = 0; for (let i = 0; i < B.all.length; i++) { const o = B.all[i];
    if (!o.wild && o.alive && !o.sky && !o.room && !(o.ride && o.ride.k === 'fly')) brWake(B, o.x - (o.vx || 0) * bk, o.y - (o.vy || 0) * bk, o.vx, o.vy, o.ride ? 1.7 : 1, o.rollT > 0, tk);
    const P = o.poke; if (!P || (o.ride && o.alive)) continue;
    let L = brWvLast.get(P); if (!L) { L = [P.x, P.y, B.t, 0, 0]; brWvLast.set(P, L); } if (L[2] !== B.t) { const dn = Math.max(1, B.t - L[2]); L[3] = (P.x - L[0]) / dn; L[4] = (P.y - L[1]) / dn; L[0] = P.x; L[1] = P.y; L[2] = B.t; } const vx = L[3], vy = L[4]; /* (its speed a tick, worked out once a frame) */
    if (P.hp <= 0 || o.cap || P.z > 6 || P.evo || (!o.wild && (!o.alive || o.room || o.sky)) || (P.act && P.act.k === 'burrow')) continue;
    brWake(B, P.x - vx * bk, P.y - vy * bk, vx, vy, (P.big || 1) * (brHovers(P) ? 0.55 : 1), !!(P.act && (P.act.k === 'dash' || P.act.k === 'roll')), tk); }
  for (let i = 0; i < B.proj.length; i++) { const p = B.proj[i]; if (!p.small && (tk + i) % 2 === 0 && wvAt(p.x - p.vx * bk, p.y + 12 - p.vy * bk)) wvPush(p.x - p.vx * bk, p.y + 12 - p.vy * bk, 5, -0.14); }
  for (let i = 0; i < GS.length; i++) { const s = GS[i], sk = s.t - bk; if (sk < 0 || sk % 2 || s.a < 0.8) continue; for (let k = 0; k < 12; k++) { const an = k / 12 * 6.2832 + s.t * 0.3, x = s.x + Math.cos(an) * s.r, y = s.y + Math.sin(an) * s.r * GS_SQ; if (wvAt(x, y)) wvPush(x, y, 7, -0.05 * s.a); } } // (a ground shock running into the water)
}
function brWake(B, x, y, vx, vy, k, dash, tk) { // a body in the water: a crest pushed up ahead of it and a trough behind (the two trail off into a V); still, a slow ring now and then
  if (!wvAt(x, y)) return; const sp = Math.hypot(vx, vy); WVB[WVBn++] = x; WVB[WVBn++] = y; WVB[WVBn++] = 7 * k;
  if (sp > 0.25) { const ux = vx / sp, uy = vy / sp, a = Math.min(sp, 3) * 0.2 * k * (dash ? 1.5 : 1);
    wvPush(x + ux * 6 * k, y + uy * 4 * k, 9 * k, a); wvPush(x - ux * 7 * k, y - uy * 5 * k, 10 * k, -a);
    if ((tk + (k * 7 | 0)) % (dash ? 3 : 9) === 0 && brNear(B, x, y)) emit('water', x, y, 2, dash ? 3 : 1, { spd: 0.9, up: 1.5, life: 14, s: 2.5, jx: 8 * k, c: '#e6f6ff' }); } // (and a splash at its feet)
  else if ((tk + (x | 0) + (y | 0)) % 50 === 0) wvPush(x, y, 5 * k, -0.2 * k);
}
function brLandPt(B, t, k, q, ax, ay) { // where a leap, a flight or a dig aimed at (ax, ay) comes down: as far as its reach, within the room's walls indoors, then back toward the start until it is open ground (never inside a wall)
  const P = t.poke, M = B.map, reach = k === 'leap' ? q.reach : 280, gx = ax - P.x, gy = ay + 12 - P.y, gd = Math.hypot(gx, gy) || 1, s = Math.min(gd, reach);
  let x1 = P.x + gx / gd * s, y1 = P.y + gy / gd * s; const Rm = t.room; if (Rm) { x1 = clamp(x1, Rm.fx0 + 10, Rm.fx1 - 10); y1 = clamp(y1, Rm.fy0 + 10, Rm.fy1 - 8); } // indoors: within these walls, never in the room next door
  for (let j = 0; j < 12 && !islFree(M, x1, y1); j++) { x1 -= gx / gd * s / 12; y1 -= gy / gd * s / 12; } if (!islFree(M, x1, y1)) { x1 = P.x; y1 = P.y; }
  return { x: x1, y: y1 };
}
function brTell(B, t) { // a wild Pokémon's (since 1.73.0 any but your own) move marked on the ground while it winds up: a lane for a shot, a strike or a dash, a wedge for a cone, a ring for a blast or a leap (since 1.67.0)
  const P = t.poke, C = P.cast || (P.act && P.act.k === 'roll' ? brRlC(B, t, P, P.act) : brRageC(P)), me = !!t.self; if (!C || C.mv.z === 'smoke' || !brNear(B, P.x, P.y)) return; const q = C.mv.q, kd = C.mv.k, d0 = Math.hypot(C.ax - P.x, C.ay + 12 - P.y), go = clamp(d0 - 22, 0, BR_RAGE_GO), k = 1 - C.t / C.t0, a = Math.atan2(C.ay - (P.y - 12), C.ax - P.x), cx = Math.cos(a), cy = Math.sin(a);
  ctx.save(); ctx.globalAlpha = C.mv.chg && C.t <= BR_CHG_FIX ? 0.95 : 0.35 + 0.5 * k; ctx.fillStyle = me ? 'rgba(90,190,255,.2)' : 'rgba(255,64,48,.2)'; ctx.strokeStyle = me ? '#9fdcff' : '#ff5040'; ctx.lineWidth = 2; // (since 1.125.0 your own charges and rolls are marked too, in blue; one whose line is fixed shows it brighter)
  if (kd === 'nova') { ctx.beginPath(); ctx.ellipse(P.x, P.y, q.r, q.r * 0.66, ringA(), 0, 6.2832); ctx.fill(); ctx.stroke(); } // (0.66 tall, as the ring that lands and as brArea tests you, since 1.73.0)
  else if (kd === 'cone') { ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.arc(P.x, P.y, q.range, a - q.half, a + q.half); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else if (kd === 'leap' || kd === 'air' || kd === 'burrow') { const r = q.r || 60, L = brLandPt(B, t, kd, q, C.ax, C.ay); ctx.beginPath(); ctx.ellipse(L.x, L.y, r, r * 0.66, ringA(), 0, 6.2832); ctx.fill(); ctx.stroke(); } // (since 1.103.0) where it will come down, past its reach or off a wall as brFire has it, not where it aimed; and a Dig's ring too (it had fallen to the lane below, whose length came out NaN, so nothing was drawn)
  else if (kd === 'zone') { const G = brGzAt(B, t, C.mv, C.ax, C.ay); ctx.beginPath(); ctx.arc(G.x, G.y, q.r, 0, 6.2832); ctx.fill(); ctx.stroke(); } // (since 1.122.0) where a patch will lie: a true circle, as it is drawn and tests you
  else if (kd === 'rage' && C.mv.ring) { ctx.beginPath(); ctx.ellipse(P.x + cx * go, P.y + cy * go, C.mv.ring, C.mv.ring * 0.66, ringA(), 0, 6.2832); ctx.fill(); ctx.stroke(); }
  else { const L = Math.min(C.mv.chg ? 480 : 260, kd === 'beam' ? q.len : kd === 'rage' ? go + 62 : kd === 'dash' || kd === 'roll' ? q.spd * q.t : kd === 'melee' || kd === 'flurry' || kd === 'hold' ? d0 + 16 : q.spd * (q.life || 60)), W = kd === 'beam' ? q.w * 2 : kd === 'dash' ? 22 : kd === 'roll' ? 26 : 2 * (q.r || 9) + 6;
    ctx.lineCap = 'round'; ctx.lineWidth = W; ctx.strokeStyle = me ? 'rgba(90,190,255,.3)' : 'rgba(255,64,48,.34)'; ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(P.x + cx * L, P.y + cy * L); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = me ? '#9fdcff' : '#ff3a2a'; ctx.setLineDash([8, 5]); ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(P.x + cx * L * Math.min(1, 0.3 + k), P.y + cy * L * Math.min(1, 0.3 + k)); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
}
function brDrawMon(B, t) {
  const P = t.poke, set = brPk(P, t.self ? 2 : true); if (cries[P.m.dex] === undefined) cryLoad(P.m.dex);
  if (!set) { if (P.hp > 0 && !(P.act && P.act.k === 'burrow')) { ctx.globalAlpha = 0.26; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(P.x, P.y, 9, 3.5, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 0.6; ctx.fillStyle = TCOL[P.m.ty[0]] || '#c5cde4'; ctx.beginPath(); ctx.ellipse(P.x, P.y - 12 - P.z, 9, 11, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; } return; } // (since 1.74.0) its sprite not in yet: a shadow and a pale body stand in, and brRender marks its wind-up, so nothing attacks unseen // on screen: fetch its sprite (and cry) ahead of the rest
  const faintF = P.hp > 0 ? 1 : P.faintT / 30; if (faintF <= 0) return;
  const bur = P.act && P.act.k === 'burrow', near = brNear(B, P.x, P.y);
  const rd = t.ride && t.alive && t.ride.P === P, sink = !bur && !P.evo && P.z < 3 ? (rd && t.ride.k !== 'land' ? (t.ride.k === 'surf' && islTerAt(B.map, P.x, P.y) <= TT.SHAL ? 7 : 0) : brHovers(P) ? 0 : islSinkPx(B.map, P.x, P.y, Math.min(10, (set.h || 30) * 1.3 * (P.big || 1) * 0.28))) : 0;
  const sy = sink; // in the water: sunk to the waterline
  if (!sink) { ctx.globalAlpha = 0.26 * faintF * Math.max(0.3, 1 - P.z / 110); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(P.x, P.y, 9 * (P.big || 1) * Math.max(0.5, 1 - P.z / 160), 3.5 * (P.big || 1), 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; }
  if (P.hp > 0 && near && ((P.cast && P.cast.mv.chg) || P.restT > B.t)) brChgArc(B, P);
  if (bur) { ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.ellipse(P.x, P.y, 13, 6, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#8a6a40'; ctx.beginPath(); ctx.ellipse(P.x, P.y - 2, 10, 4, 0, 0, 6.2832); ctx.fill(); return; } // a mound tunnelling along
  const tm = brMonAnim(B, P), ph = P.dex * 0.7 + t.dex * 0.3, still = P.hp > 0 && !P.cast && !P.act && !P.fireT && !rd && !t.who; // (with someone on its back it only moves as its legs do, and they with it: see brRidePose)
  const hop = still && !P.nap ? (P.moving ? -Math.abs(Math.sin(B.t * 0.3 + ph)) * 1.6 : Math.sin(B.t * 0.07 + ph) * 0.5) : 0, sc = (1.3 + (still && !P.moving ? Math.sin(B.t * 0.055 + ph) * 0.018 : 0)) * (P.big || 1);
  if (P.evo && P.evo.mg) { brMgShow(B, P, set, sc, tm); return; }
  if (P.evo) { // evolving: a white shape flickering between the old form and the new, faster and faster, then a flash
    const E = P.evo, k = E.t / E.T, s2 = brShi(E.to, P.shiny), nw = !!s2 && (RMQ.matches ? k > 0.5 : Math.sin(k * k * 80) > 0), a = 0.3 + throb(B.t * 0.3) * 0.15; // (since 1.102.0, with the device set to reduce motion, the shape changes once, halfway, and the flash stays soft: it had flickered between the forms 26 times)
    ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(P.x, P.y - 14, 26 + k * 10, 30 + k * 10, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
    scDraw(ctx, nw ? s2 : set, 'Idle', B.t, P.row, P.x, P.y, sc * (nw ? 1.08 : 1), 'rgba(255,255,255,' + Math.min(1, 0.45 + k).toFixed(2) + ')');
    if (k > 0.9) { ctx.globalAlpha = (k - 0.9) * (RMQ.matches ? 4 : 10); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(P.x, P.y - 14, 40 + (k - 0.9) * 300, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; }
    return; }
  const fr = P.st && P.st.k === 3, par = P.st && P.st.k === 1 && (B.t >> 2) % 4 === 0;
  const wash = B.t - P.mgB < 12 ? 'rgba(255,255,255,' + (1 - (B.t - P.mgB) / 12).toFixed(2) + ')' : P.hit > 4 ? 'rgba(255,255,255,1)' : P.hit > 0 ? 'rgba(255,255,255,.45)' : P.cast && P.cast.mv.boom ? brBoomWash(P.cast) : fr ? 'rgba(150,220,255,.55)' : par ? 'rgba(255,230,80,.45)' : P.power > 0 && (B.t >> 3) % 2 ? 'rgba(255,120,60,.22)' : null;
  const rw = P.act && P.act.k === 'roll' && P.act.t < P.act.mv.q.t && !RMQ.matches ? (P.row + (B.t >> 1)) % 8 : P.row; const pk = t.pfxK || (t.pfxK = 'b' + (++pfxSeq)), pstk = P.hp > 0 && near ? (P.st ? P.st.k : 0) : 0, pfast = P.hp > 0 && near && P.haste > 0 && P.moving && Math.abs(P.fx) > 0.35 ? Math.sign(P.fx) : 0;
  const FL = rd && t.ride.k === 'fly' ? brFlap(set, P.dex, B.t, P.row) : null, dA = FL ? FL.an : P.an, dT = FL ? FL.tm : tm, dX = P.x + (FL ? FL.x * sc : 0), dY = P.y - P.z + hop + sy + (FL ? (FL.y - set.h * 0.5) * sc : 0); // (since 1.121.0 your own flier beats its wings too)
  const pv = pfxMon(pk, pstk, pfast, set, dA, dT, rw, sc, dX, dY, 'back');
  ctx.globalAlpha = faintF; if (pv > 0.5) { if (sink) { ctx.save(); ctx.beginPath(); ctx.rect(P.x - 160, P.y - 400, 320, 400); ctx.clip(); } scDraw(ctx, set, dA, dT, rw, dX, dY, sc, wash); if (sink) ctx.restore(); }
  if (sink) { ctx.globalAlpha = faintF; islWaterline(ctx, P.x, P.y + sy - sink, rd ? 17 : clamp((set.h || 30) * sc * 0.3, 6, 18)); }
  if (P.z < 4 && islTerAt(B.map, P.x, P.y) === TT.TALL) islSkirt(ctx, P.x, P.y, 26 * Math.max(1, (P.big || 1) * 0.9));
  pfxMon(pk, pstk, pfast, set, dA, dT, rw, sc, dX, dY, 'front'); if (P.shiny && P.hp > 0) brShineFx(B, P, dX, dY - set.h * sc * 0.5); if (P.m.base && P.hp > 0) brMgGlow(B, P, dX, dY, set.h * sc); const pfx = pfxOn();
  if (P.guard > 0 && !xGuard('xg' + pk, P.dex, P.x, P.y - P.z)) { const a = 0.35 + Math.sin(B.t * 0.4) * 0.12; ctx.globalAlpha = a * 0.5; ctx.fillStyle = '#bfe6fa'; ctx.beginPath(); ctx.ellipse(P.x, P.y - 14 - P.z, 22, 24, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = a + 0.3; ctx.strokeStyle = '#e8f8ff'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.globalAlpha = 1;
  if (near && P.hp > 0 && P.st && tkN(9) && !pfx) { const k = P.st.k; if (k === 4) emit('fire', P.x, P.y, 14, 1, { spd: 0.4, up: 1, life: 18, s: 4, jx: 14, ty: 9 }); else if (k === 5) emit('magic', P.x, P.y, 12, 1, { spd: 0.4, up: 0.8, life: 22, s: 4, jx: 14, ty: 3 }); else if (k === 1) emit('elec', P.x, P.y, 14, 1, { spd: 0.5, life: 7, jx: 18, jz: 14, s: 3 }); }
  if (near && P.haste > 0 && P.moving && tkN(3) && !pfx) emit('wind', P.x, P.y, 10, 1, { spd: 1, life: 10, jx: 10 });
}
function brDrawFx(B) { // the Battle Royale's own effects, drawn into the shared effect layers
  for (let i = 0; i < B.fx.length; i++) { const f = B.fx[i], k = f.life / f.max;
    if (f.k === 'sap') { const Q = f.P; if (Q && Q.hp > 0) for (let j = 0; j < 4; j++) { const u = clamp((1 - k) * 1.5 - j * 0.14, 0, 1); if (u <= 0 || u >= 1) continue; const e = u * u * (3 - 2 * u), x = f.x + (Q.x - f.x) * e, y = f.y + (Q.y - 12 - f.y) * e - Math.sin(u * Math.PI) * 16; gA.globalAlpha = 1; gA.fillStyle = '#58c24a'; gA.beginPath(); gA.arc(x, y, 3.4 - j * 0.4, 0, 6.2832); gA.fill(); gL.globalAlpha = 0.8; gL.fillStyle = '#d8ffc0'; gL.beginPath(); gL.arc(x, y, 1.4, 0, 6.2832); gL.fill(); gL.globalAlpha = 1; } } // (since 1.122.0) what a seed saps, on its way to the Pokemon it feeds
    if (f.k === 'cut') { const L = 9 + 15 * (1 - k), c = Math.cos(f.a) * L, s = Math.sin(f.a) * L; gA.globalAlpha = k; gA.strokeStyle = f.c; gA.lineWidth = 5 * k + 1; gA.beginPath(); gA.moveTo(f.x - c, f.y - s); gA.lineTo(f.x + c, f.y + s); gA.stroke(); gL.globalAlpha = Math.min(1, k * 1.4); gL.strokeStyle = '#ffffff'; gL.lineWidth = 2; gL.beginPath(); gL.moveTo(f.x - c, f.y - s); gL.lineTo(f.x + c, f.y + s); gL.stroke(); } // a shot cut in two
    if (f.k === 'slash') { const a0 = f.a - 1.1 + (1 - k) * 1.6, a1 = f.a + 1.1; if (!f.seen) { f.seen = 1; f.px = !!(f.d && pfxX(f.d) && pfxSlash(f)) || dfxSlash(f); if (!f.px) emit('spark', f.x + Math.cos(f.a) * f.r * 0.7, f.y + 14 + Math.sin(f.a) * f.r * 0.5, 14, 4, { dir: f.a + 1.2, arc: 0.6, spd: 4, up: 1.5, life: 9 }); }
      if (f.px) { } else if (a1 > a0) { gA.globalAlpha = k * 0.85; gA.strokeStyle = f.c; gA.lineWidth = 4 * k + 2; gA.beginPath(); gA.arc(f.x, f.y, f.r * 0.7, a0, a1); gA.stroke(); gL.globalAlpha = k; gL.strokeStyle = '#ffffff'; gL.lineWidth = 2 * k + 1; gL.beginPath(); gL.arc(f.x, f.y, f.r * 0.72, a0 + 0.15, a1); gL.stroke(); gA.globalAlpha = 1; gL.globalAlpha = 1; } } }
}
// ---- drawing the new pieces ----
// ---- shiny Pokemon (since 1.124.0) ----
function brShine(B, P) { if (!brNear(B, P.x, P.y)) return; P.shT = B.t; sfx('shiny'); } // stars circle it and Emerald's own shiny sound plays: as it is sent out, and when you first see a wild one
function brShinySeen(B) { // a wild shiny one comes onto your screen for the first time
  const s = B.self; brShinyGot(B, s); if (s.sky === 1) return; for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i], P = w.poke; if (!w.shiny || w.shS || !w.alive || w.cap || !brOnScr(B, P.x, P.y - 12, 12)) continue;
    w.shS = 1; brShine(B, P); if (s.alive && !B.tipStar) { B.tipStar = true; brTip(B, 'A shiny ' + P.m.name + '! About one wild Pokémon in 300 wears colours like these, and it keeps them when you catch it', true, 'shiny', 420, function () { return w.alive && brOnScr(B, w.poke.x, w.poke.y - 12, -60); }, 'tipStar'); } }
}
function brShinyGot(B, s) { // whatever shiny one you hold, caught or evolved, is in your collection from then on: the menu's list stars it (not from a match with changed rules, as with your record)
  const R = s.party.concat(s.pen || []); for (let i = 0; i < R.length; i++) { const P = R[i]; if (!P.shiny || P.shC === P.dex) continue; P.shC = P.dex; if (st.br.sh.indexOf(P.dex) >= 0 || brRuleAny(B.rule)) continue;
    st.br.sh.push(P.dex); save(); PAGE.shiny(); B.feed.push({ msg: '★ New in your shiny collection: ' + P.m.name + ' (' + st.br.sh.length + ')', col: '#ffe14a', life: 300, dex: s.dex }); }
}
function brTwk(x, y, r, c) { const q = r * 0.4; ctx.fillStyle = c; ctx.fillRect(x - r, y - 0.6, r * 2, 1.2); ctx.fillRect(x - 0.6, y - r, 1.2, r * 2); ctx.fillRect(x - q, y - q, q * 2, q * 2); } // a four-pointed twinkle
function brShineFx(B, P, x, y) { // (x, y): its middle. Eight stars go round it as it comes out; after that one twinkles on it now and then (with the device set to reduce motion they stand still and fade, and none follow)
  const still = RMQ.matches, a = P.shT === undefined ? 99 : (B.t - P.shT) / 56, b = P.big || 1; if (a >= 0 && a < 1) for (let i = 0; i < 8; i++) { const q = i * 0.7854 + (still ? 0 : a * 3), d = (still ? 24 : 10 + a * 22) * b, k = Math.sin(a * 3.1416); if (still) ctx.globalAlpha = k * 0.8; brTwk(x + Math.cos(q) * d, y + Math.sin(q) * d * 0.85, still ? 4 : 5 * k + 0.5, i % 2 ? '#ffffff' : '#ffe14a'); }
  else if (!still) { const n = B.t + P.dex * 29, m = n % 84, h = Math.floor(n / 84) * 2.4; if (m < 20) brTwk(x + Math.cos(h) * 11 * b, y + Math.sin(h * 1.7) * 10 * b, 4 * Math.sin(m / 20 * 3.1416), '#ffffff'); }
  ctx.globalAlpha = 1;
}
function brShMk(P, x, y, r) { if (!P.shiny) return; ctx.fillStyle = 'rgba(10,14,30,.9)'; brStar(ctx, x, y, r + 2); ctx.fillStyle = '#ffe14a'; brStar(ctx, x, y, r); } // the star on a shiny one's picture
function brStar(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
function brDrawLoot(B, x0, y0, x1, y1, put) { // item balls (Poke, Great or Ultra Ball by tier) and fallen trainers' bags, flat on the ground; put: the stacked view's camera is turned (each stands up where it lies)
  for (let i = 0; i < B.loot.length; i++) { const L = B.loot[i]; if (L.x < x0 || L.x > x1 || L.y < y0 || L.y > y1 || (L.room || null) !== B.vr) continue; if (put) put(L.x, L.y);
    const bob = throb(B.t * 0.06 + L.ph) * 1.2 - (GS.length ? gsLift(L.x, L.y) * 1.6 : 0) - (L.sup !== undefined && B.t - L.sup < 45 ? Math.pow(45 - (B.t - L.sup), 2) * 0.12 : 0); // (a ground shock passing bounces it; a supply ball falls in from the sky)
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(L.x, L.y + 1, L.drop ? 13 : 9, 3.5, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
    if (L.drop) { const ids = Object.keys(L.items || {}).slice(0, 3), a = 0.4 + throb(B.t * 0.1 + L.ph) * 0.2;
      ctx.globalAlpha = a; ctx.strokeStyle = '#d9a8ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(L.x, L.y, 17, 7, 0, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1;
      for (let k = 0; k < ids.length; k++) brIcon(ctx, ids[k], L.x + (k - (ids.length - 1) / 2) * 11, L.y - 9 + bob - (k === 1 ? 3 : 0), 0.55);
      continue; }
    const gc = L.tier === 2 ? '255,210,63' : L.tier === 1 ? '124,196,255' : '255,255,255', pu = 0.5 + throb(B.t * 0.08 + L.ph) * 0.5; // a soft pulse on the ground and a thin beam of light, so items read from a distance
    ctx.globalAlpha = 0.2 + pu * 0.14; ctx.fillStyle = 'rgb(' + gc + ')'; ctx.beginPath(); ctx.ellipse(L.x, L.y, 15, 6, 0, 0, 6.2832); ctx.fill();
    const bg = ctx.createLinearGradient(0, L.y - 46, 0, L.y); bg.addColorStop(0, 'rgba(' + gc + ',0)'); bg.addColorStop(1, 'rgba(' + gc + ',' + (0.22 + L.tier * 0.1 + pu * 0.1).toFixed(2) + ')');
    ctx.globalAlpha = 1; ctx.fillStyle = bg; ctx.fillRect(L.x - 4, L.y - 46, 8, 46);
    brIcon(ctx, L.tier === 2 ? 2 : L.tier === 1 ? 1 : 0, L.x, L.y - 10 + bob, 0.85);
    const g = (B.t + Math.round(L.ph * 40)) % 150; if (g < 14) { const s = Math.sin(g / 14 * Math.PI) * 7; ctx.fillStyle = '#ffffff'; ctx.fillRect(L.x + 6 - s / 2, L.y - 18 + bob, s, 1.2); ctx.fillRect(L.x + 5.4, L.y - 17.4 + bob - s / 2, 1.2, s); } // a glint now and then
  }
}
function brDrawCap(B, w) { // pulled into the ball, the ball drops, wobbles, and clicks shut (or bursts open)
  const C = w.cap, P = w.poke, t = C.t, end = 42 + C.sh * 32;
  if (t < 16) { const set = brPk(P), k = 1 - t / 16; if (set) { ctx.globalAlpha = k; scDraw(ctx, set, 'Hurt', 0, P.row, P.x, P.y - (1 - k) * 12, 1.3 * (P.big || 1) * Math.max(0.12, k), 'rgba(255,96,96,.9)'); ctx.globalAlpha = 1; } }
  const z = t < 16 ? 26 : t < 28 ? 26 * (1 - (t - 16) / 12) : t < 34 ? Math.sin((t - 28) / 6 * Math.PI) * 5 : 0; let rot = 0;
  for (let j = 0; j < C.sh; j++) { const s = t - (42 + 32 * j); if (s >= 0 && s < 22) rot = Math.sin(s / 22 * Math.PI * 2) * 0.5; }
  ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(P.x, P.y + 1, 6, 2.5, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(P.x, P.y - 7 - z); ctx.rotate(rot); brIcon(ctx, C.id, 0, 0, 0.55); ctx.restore();
  if (C.ok && t >= end + 6) { const k = Math.min(1, (t - end - 6) / 34); ctx.globalAlpha = 1 - k; ctx.fillStyle = '#ffe14a'; for (let s = 0; s < 3; s++) { const a = -1.5708 + (s - 1) * 0.75, r = 9 + k * 16; brStar(ctx, P.x + Math.cos(a) * r, P.y - 9 + Math.sin(a) * r, 4 - k * 2); } ctx.globalAlpha = 1; }
}
function brDrawBalls(B, put) { // balls in flight, spinning, with their shadows
  for (let i = 0; i < B.balls.length; i++) { const b = B.balls[i]; if (put) put(b.x, b.y);
    ctx.globalAlpha = 0.26; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 1, 5, 2, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(b.x, b.y - b.z - 6); ctx.rotate(b.spin + b.t * 0.45); brIcon(ctx, b.id, 0, 0, 0.5); ctx.restore(); }
}
function brWildHide(B, ents, lk, cs, sn) { // wild Pokemon standing close together: only the one that matters most (locked on, fighting you, about to, hurt, then the nearest) keeps the label under its feet, so the labels never pile up (since 1.61.0)
  const L = [], s = B.self, hide = new Set();
  for (let i = 0; i < ents.length; i++) { const e = ents[i]; if (e.e !== 2) continue; const t = e.t; if (!t.wild || !t.alive || t.cap || t.raid) continue; const P = t.poke; if (P.hp <= 0) continue;
    const d = s ? Math.hypot(P.x - s.x, P.y - s.y) : 0; L.push({ t: t, x: cs * P.x - sn * P.y, y: sn * P.x + cs * P.y, k: d - (s && s.lock === t ? 4000 : 0) - (t === B.ballTgt ? 3000 : 0) - (s && t.foe === s ? 2000 : 0) - (t.warnT > 0 ? 1000 : 0) - (P.hp < P.mhp ? 500 : 0) - (t.labOn ? 40 : 0) }); } // (x, y: where it lands on the screen, turned or not; labOn: it had the label last frame, so two at about the same distance do not flick; since 1.94.0 the one a ball from your bag goes at comes next after the lock, so its gold ring shows: the label had gone by other rules, so with two side by side the ring was often on neither, and one fighting another trainer no longer comes before it)
  if (L.length < 2) { if (L.length) L[0].t.labOn = true; return hide; }
  L.sort(function (a, b) { return a.k - b.k; }); const W = 36 * lk, H = 27 * lk, kept = [];
  for (let i = 0; i < L.length; i++) { const a = L[i]; let hit = false; for (let j = 0; j < kept.length; j++) { const b = kept[j]; if (Math.abs(a.x - b.x) < W && Math.abs(a.y - b.y) < H) { hit = true; break; } } a.t.labOn = !hit; if (hit) hide.add(a.t); else kept.push(a); }
  return hide;
}
function brWildTag(B, w, L, bare) { // a wild Pokemon's level under its feet; its health once it is hurt; Zzz while it naps; a raid boss gets a big bar. L(ax, ay) sets the label transform about an anchor. bare: another's label is in the way, so only the '!' and the Zzz
  const P = w.poke, by = P.y + 6; L = L || function () {};
  if (w.raid) { const W = 96, x = P.x - W / 2, y = P.y - brRaidH(P), f = P.hp / P.mhp; L(P.x, y);
    ctx.font = '900 10px "Trebuchet MS",system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(10,14,30,.9)'; const nm = P.m.name.toUpperCase(), sb = 'RAID · Lv ' + P.lv + (w.downed ? ' · CATCH IT!' : ''), T = vw < 500 ? [sb, nm] : [nm + ' · ' + sb], z = (B.zoom || 1) * brLabK(B), sx = brW2S(B, P.x, P.y).x; ctx.fillStyle = '#ffd23f'; // (since 1.127.0 in two lines on an upright phone, and near the edge of the screen it moves in to stay whole)
    for (let i = 0; i < T.length; i++) { const m = 6 + ctx.measureText(T[i]).width / 2 * z, tx = P.x + (sx > -30 && sx < vw + 30 && m < vw / 2 ? (clamp(sx, m, vw - m) - sx) / z : 0); ctx.strokeText(T[i], tx, y - 4 - i * 11); ctx.fillText(T[i], tx, y - 4 - i * 11); } ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(16,22,48,.9)'; ctx.fillRect(x - 1, y - 1, W + 2, 8); ctx.fillStyle = hpCol(f); ctx.fillRect(x, y, W * Math.max(0, f), 6); if (!w.downed) { ctx.fillStyle = '#ffd23f'; ctx.fillRect(x + W * 0.3 - 1, y - 3, 2, 12); } // the gold mark: below it, it is down and a ball can catch it (since 1.67.0)
    if (P.conf > 0) { const cx = x + W + 4; ctx.fillStyle = STAT_CNF.c; ctx.fillRect(cx, y - 2, 20, 9); ctx.fillStyle = '#16203a'; ctx.font = '800 7px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(STAT_CNF.n, cx + 10, y + 5); ctx.textAlign = 'left'; } brTagsAt(P, x + W + 4 + (P.conf > 0 ? 22 : 0), y - 2); return; }
  L(P.x, by); ctx.font = '800 8px "Trebuchet MS",system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(10,14,30,.85)';
  if (!bare) { const lv = (w.shiny ? '★ ' : '') + (w.agg ? '▲ ' : w.shy ? '» ' : '') + 'Lv ' + P.lv; ctx.strokeText(lv, P.x, by + 7); ctx.fillStyle = w.agg ? '#ff7f6e' : w.shy ? '#7fc8ff' : w.shiny ? '#ffd23f' : '#c8f0b0'; ctx.fillText(lv, P.x, by + 7); } // red ▲: attacks on sight; blue »: runs off; ★: shiny, gold unless it has a temper (the marks since 1.60.0, so the colour is not the only sign; a shiny one's too since 1.95.0)
  if (w.warnT > 0) { const k = 1 - w.warnT / BR_WARN, pu = 1 + 0.16 * throb(B.t * 0.55), r = 9 * pu, hy = P.y - 46 * (P.big || 1) - (P.z || 0) - 5 * Math.min(1, k * 5); // about to attack: a red '!' badge for the whole warning
    L(P.x, hy); ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.arc(P.x, hy, r, 0, 6.2832); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 ' + Math.round(14 * pu) + 'px system-ui,sans-serif'; ctx.fillText('!', P.x, hy + 5 * pu); ctx.font = '800 8px "Trebuchet MS",system-ui,sans-serif'; ctx.lineWidth = 2.5; L(P.x, by); }
  if (!bare && (P.hp < P.mhp || w.foe)) { const BW = 24, f = P.hp / P.mhp; ctx.fillStyle = 'rgba(16,22,48,.85)'; ctx.fillRect(P.x - BW / 2 - 1, by + 9, BW + 2, 5); ctx.fillStyle = hpCol(f); ctx.fillRect(P.x - BW / 2, by + 10, BW * Math.max(0, f), 3); }
  { const s = B.self; if (!bare && s && s.alive && !s.sky && !w.cap && w.free !== s && P.hp > 0 && (P.x - s.x) * (P.x - s.x) + (P.y - s.y) * (P.y - s.y) < (BR_BALL_R + 30) * (BR_BALL_R + 30)) { const id = brBestBall(s, w); // your chance with the ball G would throw
      if (id) { const tch = !!B.touch; if (tch) ctx.font = '800 10px "Trebuchet MS",system-ui,sans-serif'; /* (on a phone the chance is two points larger: since 1.64.0) */ const full = s.party.length >= BR_PARTY && (s.pen ? s.pen.length : 0) >= BR_PEN, c = brCatchP(s, w, id), pc = full ? 'FULL' : Math.round(c * 100) + '%', cy = by + (P.hp < P.mhp || w.foe ? 24 : 18) + (tch ? 1 : 0), col = full ? '#9aa3bd' : c >= 0.6 ? '#7fe08a' : c >= 0.3 ? '#ffd23f' : '#ff8a7a', tw = ctx.measureText(pc).width, x0 = P.x - (tw + 10) / 2;
        ctx.fillStyle = 'rgba(10,14,30,.85)'; ctx.beginPath(); ctx.arc(x0 + 3.5, cy - 3, 4.5, 0, 6.2832); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x0 + 3.5, cy - 3, 3.5, Math.PI, 6.2832); ctx.fill(); ctx.fillStyle = '#f4f6ff'; ctx.beginPath(); ctx.arc(x0 + 3.5, cy - 3, 3.5, 0, Math.PI); ctx.fill();
        ctx.textAlign = 'left'; ctx.strokeText(pc, x0 + 10, cy); ctx.fillStyle = col; ctx.fillText(pc, x0 + 10, cy); ctx.textAlign = 'center';
        if (w === B.ballTgt && !full) { ctx.save(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1.5; hudRound(ctx, x0 - 3.5, cy - (tch ? 9.5 : 8.8), tw + 17, tch ? 13 : 12, 6); ctx.stroke(); ctx.restore(); } } } } // (since 1.64.0) a gold ring round the chance of the one a ball from your bag goes at
  if (P.st && !bare) { const S0 = STAT[P.st.k]; ctx.fillStyle = S0.c; ctx.fillRect(P.x + 14, by - 1, 20, 9); ctx.fillStyle = '#16203a'; ctx.font = '800 7px system-ui,sans-serif'; ctx.fillText(S0.n, P.x + 24, by + 6); }
  if (P.conf > 0 && !bare) { const cx = P.x + (P.st ? 36 : 14); ctx.fillStyle = STAT_CNF.c; ctx.fillRect(cx, by - 1, 20, 9); ctx.fillStyle = '#16203a'; ctx.font = '800 7px system-ui,sans-serif'; ctx.fillText(STAT_CNF.n, cx + 10, by + 6); }
  if (!bare) brTagsAt(P, P.x + 14 + (P.st ? 22 : 0) + (P.conf > 0 ? 22 : 0), by - 1);
  if (P.nap) { ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(10,14,30,.8)'; ctx.fillStyle = '#e8eeff'; for (let k = 0; k < 2; k++) { const q = ((B.t + k * 40 + P.dex * 7) % 80) / 80; ctx.font = '900 ' + (k ? 13 : 10) + 'px "Trebuchet MS",system-ui,sans-serif'; ctx.globalAlpha = Math.sin(q * Math.PI); ctx.strokeText(k ? 'Z' : 'z', P.x + 10 + q * 8, P.y - 30 - q * 14); ctx.fillText(k ? 'Z' : 'z', P.x + 10 + q * 8, P.y - 30 - q * 14); } ctx.globalAlpha = 1; }
  ctx.textAlign = 'left';
}
// sprite-gen's drawing of the airship (pixel-draw, 48 px, one palette for both views; tools/airship/grid.txt): seen from above and from its left side, the nose to
// the right. The stacked view builds its voxel model from these two (STK's mkShip). Keys: r/R red, w/W white, k black band, g/G metal, b windows, y hatch, p propeller, o outline.
const BR_SHIP_GRID = {
  top: [
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '.................o..............................',
    '................opo.............................',
    '................opoooooo........................',
    '................opGgggrro.......................',
    '................opGgggrro.......................',
    '................opGgggrro.......................',
    '................opoooooo........................',
    '....ooo.........opo..G..........................',
    '....orro.........o...G..........................',
    '....orrro............G..........................',
    '....orrrro...........G..........................',
    '....owwwwwo..........G..........................',
    '....orrrrrro.........G.ooooooo..................',
    '....orrrrrrrooooooooooowwkkrrrooooooooooo.......',
    '....orrrrwwwwwWwwwwwWwwwwkkrrrrrrrRrrrrRro......',
    '....orrwwwwwwwWwwwwwWwwwwkkrrrrrrrRrrrrRrro.....',
    '....owwwwwwwwwWwwwwwWwwwwkkrrrrrrrRrrrrRrrro....',
    '....owwwwwwwwwWwwwwwWwwwwkkrrrrrrrRrrrrRrrro....',
    '....oRRRRRRRwwWwwwwwWwwwwkkrrrrrrrRrrrrRrrro....',
    '....oRRRRRRRwwWwwwwwWwwwwkkrrrrrrrRrrrrRrrro....',
    '....owwwwwwwwwWwwwwwWwwwwkkrrrrrrrRrrrrRrrro....',
    '....owwwwwwwwwWwwwwwWwwwwkkrrrrrrrRrrrrRrrro....',
    '....orrwwwwwwwWwwwwwWwwwwkkrrrrrrrRrrrrRrro.....',
    '....orrrrwwwwwWwwwwwWwwwwkkrrrrrrrRrrrrRro......',
    '....orrrrrrrooooooooooowwkkrrrooooooooooo.......',
    '....orrrrrro.........G.ooooooo..................',
    '....owwwwwo..........G..........................',
    '....orrrro...........G..........................',
    '....orrro............G..........................',
    '....orro.........o...G..........................',
    '....ooo.........opo..G..........................',
    '................opoooooo........................',
    '................opGgggrro.......................',
    '................opGgggrro.......................',
    '................opGgggrro.......................',
    '................opoooooo........................',
    '................opo.............................',
    '.................o..............................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................'],
  side: [
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '....oo..........................................',
    '....oro.........................................',
    '....orro........................................',
    '....orrro.......................................',
    '....orrrro......................................',
    '....owwwwwo.....................................',
    '....orrrrrro....................................',
    '....orrrrrro...........ooooooo..................',
    '....orrrrrrrooooooooooowwkkrrrooooooooooo.......',
    '....orrrrwwwwwWwwwwwWwwwwkkrrrrrrrRrrrrRro......',
    '....orrwwwwwwwWwwwwwWwwwwkkkrrrrrrRrrrrRrro.....',
    '....owwwwwwwwwWwwwwwWwwwkwwwkrrrrrRrrrrRrrro....',
    '....owwwwwwwwwWwwGwwWwwwkwwwkrrrrrRrrrrRrrro....',
    '....oRRRRRRRwwWwGpGwWwwwkwwwkrrrrrRrrrrRrrro....',
    '....oRRRRRRRwwWwGpGGGGGGwkkkrrrrrrRrrrrRrrro....',
    '....owwwwwwwwwWwGpGgggrrGkkrrrrrrrRrrrrRrrro....',
    '....owwwwwwwwwWwGpGgggrrGkkrrrrrrrRrrrrRrrro....',
    '....orrwwwwwwwWwGpGgggrrGkkrrrrrrrRrrrrRrro.....',
    '....orrrrwwwwwWwGpGGGGGGwkkrrrrrrrRrrrrRro......',
    '....orrrrrrrooooopooooowwkkrrrooooooooooo.......',
    '....orrrrrro.....o.....ooooooo..................',
    '....orrrrrro.....ooooooooooooooo................',
    '....owwwwwo......oykkGgggggggggo................',
    '....orrrro.......okkyGgbgbgbgbgo................',
    '....orrro........okyyGgggggggggo................',
    '....orro.........ooooooooooooooo................',
    '....oro.........................................',
    '....oo..........................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................'] };
// The airship (since 1.42.0): pixel art in the pixel-draw way (a palette of shades and a grid of pixels, a dark outline, 2-3 shades
// a material, light from the top-left, no stray pixels), our own design: a Poke Ball blimp seen from above, engine pods, tail fins
// and a drop hatch. It is drawn pixel by pixel at the ship's heading, not turned as a picture, so its edges stay clean at any angle
// and the light stays at the screen's top-left. One art pixel is BR_SHIP_PX world pixels; 4 frames turn the propellers.
const BR_SHIP_PX = 2, BR_SHIP_ART = 72; // (the art is 144 pixels square around the ship's middle)
const BR_SHIP_PAL = [ // per material: outline, dark, base, light, highlight
  [[74, 16, 32], [163, 36, 46], [224, 68, 58], [255, 112, 88], [255, 194, 168]], // 0 red
  [[60, 64, 88], [154, 160, 184], [214, 216, 228], [246, 246, 250], [255, 255, 255]], // 1 white
  [[18, 14, 24], [30, 24, 38], [44, 36, 54], [65, 54, 78], [90, 76, 106]], // 2 the black band
  [[30, 34, 48], [75, 83, 104], [122, 132, 156], [169, 178, 198], [223, 229, 240]], // 3 metal
  [[42, 34, 48], [200, 160, 32], [255, 210, 63], [255, 230, 128], [255, 242, 176]], // 4 hatch yellow
  [[207, 214, 228], [207, 214, 228], [207, 214, 228], [207, 214, 228], [207, 214, 228]]]; // 5 propeller blur
function brShipR(u) { // the envelope's radius along its length (nose at +60, a longer taper to the tail at -62)
  if (u >= 0) { const k = u / 60; return k >= 1 ? 0 : 20 * Math.sqrt(1 - k * k); }
  const k = -u / 62; return k >= 1 ? 0 : 20 * Math.pow(1 - Math.pow(k, 1.7), 0.62);
}
function brShipRaster(a, f) { // the ship's pixels at heading a (screen radians), propeller frame f: { cv, sh } (sh: its shadow)
  const R = BR_SHIP_ART, W = R * 2, ca = Math.cos(a), sa = Math.sin(a), Lx = -0.4672, Ly = -0.6073, Lz = 0.7007; // the light, from the top-left
  const Lu = Lx * ca + Ly * sa, Lv = -Lx * sa + Ly * ca; // ... in the ship's own frame (u along it, v across)
  const mat = new Int8Array(W * W).fill(-1), tone = new Int8Array(W * W), lay = new Int8Array(W * W).fill(99);
  const uB = 6, PU = -12, PV = 32, pl = [6, 4, 1, 4][f & 3], tl = [7, 4, 1, 4][(f + 1) & 3];
  const shade = function (nu, nv, nz) { const q = (nu * Lu + nv * Lv + nz * Lz) / (Math.hypot(nu, nv, nz) || 1); return q > 0.95 ? 4 : q > 0.74 ? 3 : q > 0.36 ? 2 : 1; };
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const px = x - R + 0.5, py = y - R + 0.5, u = px * ca + py * sa, v = -px * sa + py * ca, av = Math.abs(v), i = y * W + x, r = brShipR(u), onPod = Math.abs(av - PV) <= 6.5;
    let m = -1, t = 0, L = 99; // L, the layer: 0 blades, 1 their blur, 2 the upright fin, 3 decals, 4 envelope, 5 pods, 6 struts, 7 flat fins
    if (Math.abs(u - (PU - 10.5)) < 0.8 && onPod) { if (Math.abs(av - PV) <= pl) { m = 3; L = 0; } else if (((y + x + f) & 1) === 0) { m = 5; t = 2; L = 1; } }
    else if (Math.abs(u + 65.5) < 0.9 && av <= 8) { if (av <= tl) { m = 3; L = 0; } else if (((y + x + f) & 1) === 0) { m = 5; t = 2; L = 1; } }
    else if (av <= 1.6 && u >= -63.5 && u <= -43) { m = 0; t = 3; L = 2; }
    else if (r > 0 && av < r && Math.hypot(u - uB, v) <= 7) { const d = Math.hypot(u - uB, v); m = d <= 3.2 ? 2 : 1; t = d <= 3.2 ? 1 : Math.max(3, shade(-(u - uB) * 0.1, -v / r, 1)); if (d <= 1.5) { m = 1; t = 4; } L = 3; } // the Poke Ball button
    else if (r > 0 && av < r && u >= -34 && u <= -21 && av <= 5.6) { m = ((Math.floor(u - v) % 6) + 6) % 6 < 3 ? 4 : 2; t = 2; L = 3; } // the drop hatch
    else if (r > 0 && av < r) { const dr = brShipR(u + 0.5) - brShipR(u - 0.5), cp = v / r; t = shade(-dr, cp, Math.sqrt(Math.max(0, 1 - cp * cp))); m = u > uB + 3 ? 0 : u >= uB - 3 ? 2 : 1; L = 4;
      const su = u + Lu * 3.2, sv = v + Lv * 3.2; if (Math.abs(sv) <= 1.6 && su >= -63.5 && su <= -43 && av > 1.6) t = Math.max(1, t - 1); // the upright fin's shadow
      if (m !== 2 && t < 4) for (const k of [-44, -24, 28, 44]) if (Math.abs(u - k) < 0.55) t = Math.max(1, t - 1); // seams between the gas cells
      if (u > 57.5 && Math.hypot(u - 60, v) < 3.2) { m = 3; t = shade(u - 60, v, 2); } } // the nose cap
    else if (onPod && u >= PU - 9.6 && u <= PU + 9.6) { const cu = Math.max(PU - 5, Math.min(PU + 5, u)), du = u - cu, dv = av - PV; if (du * du + dv * dv <= 21.2) { m = u > PU + 6 ? 0 : 3; t = shade(du, v > 0 ? dv : -dv, Math.sqrt(Math.max(0, 21.2 - du * du - dv * dv))); L = 5; } }
    if (m < 0 && Math.abs(u - PU) <= 1.6 && av >= r - 2 && av <= PV - 3) { m = 3; t = 1; L = 6; }
    if (m < 0 && u <= -40 - (av / 31) * 12 && u >= -62 + av / 31 && av <= 31) { m = av >= 21 && av <= 24 ? 1 : 0; t = 2; L = 7; } // the flat tail fins, a white stripe across each
    if (m >= 0) { mat[i] = m; tone[i] = t; lay[i] = L; } }
  const out = new Uint8Array(W * W); // the outline: an edge pixel of a part (beside nothing, or a part beneath it)
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (mat[i] < 0 || lay[i] <= 1) continue;
    const nb = [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < W - 1 ? i + W : -1];
    for (let k = 0; k < 4; k++) { const j = nb[k]; if (j < 0 || mat[j] < 0 || lay[j] <= 1 || lay[j] > lay[i]) { out[i] = 1; break; } } }
  for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (mat[i] < 0 || out[i] || lay[i] !== 4) continue; // no stray single pixels on the envelope
    const a1 = tone[i - 1]; if (a1 !== tone[i] && a1 === tone[i + 1] && a1 === tone[i - W] && a1 === tone[i + W] && mat[i - 1] === mat[i] && mat[i + 1] === mat[i] && mat[i - W] === mat[i] && mat[i + W] === mat[i] && !out[i - 1] && !out[i + 1] && !out[i - W] && !out[i + W]) tone[i] = a1; }
  const mk = function () { const c = document.createElement('canvas'); c.width = c.height = W; return c; }, cv = mk(), shc = mk(), g = cv.getContext('2d'), gs = shc.getContext('2d'), im = g.createImageData(W, W), is = gs.createImageData(W, W);
  for (let i = 0; i < W * W; i++) { if (mat[i] < 0) continue; const c = BR_SHIP_PAL[mat[i]][out[i] ? 0 : tone[i]], o = i * 4;
    im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = mat[i] === 5 ? 150 : 255; if (lay[i] > 1) { is.data[o] = 10; is.data[o + 1] = 16; is.data[o + 2] = 32; is.data[o + 3] = 255; } }
  g.putImageData(im, 0, 0); gs.putImageData(is, 0, 0); return { cv: cv, sh: shc };
}
function brShipFr(B, a, f) { // frame f at heading a, drawn the first time it is wanted, kept while the heading holds (to 2 degrees: the stacked view's camera turns it)
  const k = Math.round(a * 28.6479), C = B.shipArt || (B.shipArt = {}); let E = C[k];
  if (!E) { const keys = Object.keys(C); if (keys.length > 3) delete C[keys[0]]; E = C[k] = []; }
  return E[f] || (E[f] = brShipRaster(k / 28.6479, f));
}
function brShipCamK(B) { return B.touch ? 1.1 : 0.6; } // how far up towards the airship the camera looks while you ride it (on a phone the HUD fills the top: the ship sits a little below the middle)
function brDrawShipStk(B, S, K) { // the stacked view's airship (since 1.43.0): the voxel model (STK.ship), like the trees; its shadow on the ground where the island's sun puts it
  const M = STK.ship(S.a), V = STK.V, sm = ctx.imageSmoothingEnabled, hz = BR_SHIP_Z; // (it flies with its middle BR_SHIP_Z px up, as the flat view's does) ctx.imageSmoothingEnabled = false;
  K.ground(); ctx.globalAlpha = 0.3; ctx.save(); ctx.translate(S.x + STK.SH[0] * hz, S.y + STK.SH[1] * hz); ctx.rotate(S.a); ctx.drawImage(M.foot, -M.W * V / 2, -M.D * V / 2, M.W * V, M.D * V); ctx.restore(); ctx.globalAlpha = 1;
  const a = S.a + K.a, ca = Math.cos(a), sa = Math.sin(a), pc = STK.shipPic(M, a, K.rest ? 2 : 1), zc = M.zc, PV = M.PV, pz = zc + M.PW;
  const pt = function (u, v, z) { return [(u * ca - v * sa) * V, (u * sa + v * ca - z) * V]; }, gy = function (u, v) { return u * sa + v * ca; }; // (gy: how far down the screen a spot of it is, on the ground: further down is nearer)
  const prop = function (u, v, r) { const p = pt(u, v, pz), e1x = -sa * r * V, e1y = ca * r * V, e2y = -r * V, sp = B.t * 0.75; // a propeller turning: a disc across the ship (v) and up (z), three blades
    ctx.fillStyle = 'rgba(214,222,238,.32)'; ctx.beginPath(); for (let k = 0; k < 16; k++) { const q = k * 0.3927; ctx.lineTo(p[0] + Math.cos(q) * e1x, p[1] + Math.cos(q) * e1y + Math.sin(q) * e2y); } ctx.fill();
    ctx.strokeStyle = 'rgba(40,44,60,.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let k = 0; k < 3; k++) { const q = sp + k * 2.0944; ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + Math.cos(q) * e1x * 0.95, p[1] + Math.cos(q) * e1y * 0.95 + Math.sin(q) * e2y * 0.95); } ctx.stroke(); };
  const props = [[-21.6, -PV, 10.8, -9, -PV], [-21.6, PV, 10.8, -9, PV]]; // each (where the drawing has it, at the back of a pod): where it is, its size, and the pod it is on
  const far = function (q) { return gy(q[0], q[1]) < gy(q[3], q[4]) || gy(q[3], q[4]) < -14; }; // (behind its own pod, or on the far side of the ship: drawn before it, so the ship covers it)
  K.at(S.x, S.y, BR_SHIP_Z - zc * V); for (let i = 0; i < props.length; i++) if (far(props[i])) prop(props[i][0], props[i][1], props[i][2]);
  ctx.drawImage(pc.c, -pc.ax, -pc.ay, pc.w, pc.h); for (let i = 0; i < props.length; i++) if (!far(props[i])) prop(props[i][0], props[i][1], props[i][2]);
  const lit = function (u, v, z, col, on) { if (!on) return; const p = pt(u, v, z); // a running light
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillRect(p[0] - 2, p[1] - 2, 4, 4); };
  lit(-58, -34, zc, '#ff4a4a', true); lit(-58, 34, zc, '#4aff7a', true); lit(-60, 0, zc + 41, '#ffffff', B.t % 50 < 4); lit(40, 0, zc + 20, '#ff5a40', B.t % 80 < 40); // red to port and green to starboard at the fin tips, a white strobe atop the tail fin, a beacon on top up front
  if (K.plain) K.plain(); ctx.imageSmoothingEnabled = sm;
}
function brDrawShip(B, K) { // the airship, its shadow on the ground far below (K: the stacked view's camera)
  const S = B.ship; if (!S || S.t > S.T + 280) return; { const z = B.zoom / Math.max(1, B.uk || 1), R0 = Math.max(vw, vh) / z * 0.6 + BR_SHIP_ART * BR_SHIP_PX + BR_SHIP_Z + 80; if (Math.abs(S.x - B.camX) > R0 || Math.abs(S.y - B.camY) > R0) return; } /* far off the screen (it flies on for a while after the drop): not drawn (since 1.62.0) */ if (K && K.stk) { brDrawShipStk(B, S, K); return; } const x = S.x, y = S.y - BR_SHIP_Z, P = BR_SHIP_PX, H = BR_SHIP_ART * P;
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  if (K) K.ground(); ctx.globalAlpha = 0.22; ctx.drawImage(brShipFr(B, S.a, 0).sh, S.x + 40 - H, S.y + 14 - H, H * 2, H * 2); ctx.globalAlpha = 1; // its shape on the ground
  const a = S.a + (K ? K.a : 0), ca = Math.cos(a), sa = Math.sin(a);
  if (K) K.up(S.x, S.y); ctx.save(); ctx.translate(x, y); ctx.drawImage(brShipFr(B, a, (B.t >> 1) & 3).cv, -H, -H, H * 2, H * 2);
  const lit = function (u, v, col, on) { if (!on) return; const lx = (u * ca - v * sa) * P, ly = (u * sa + v * ca) * P; // a running light, at (u, v) on the ship
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(lx, ly, 9, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillRect(lx - P, ly - P, P * 2, P * 2); };
  lit(-57, -29, '#ff4a4a', true); lit(-57, 29, '#4aff7a', true); lit(-64, 0, '#ffffff', B.t % 50 < 4); lit(40, 0, '#ff5a40', B.t % 80 < 40); // red to port, green to starboard, a white strobe at the tail, a beacon up front
  ctx.restore(); ctx.imageSmoothingEnabled = sm;
}
function brDrawSky(B, cx, cy, halfW, halfH, put, gnd, only) { // trainers coming down under their parachutes (put: the stacked view's camera is turned; only: 0 all but you, 1 just you)
  for (let i = 0; i < B.tr.length; i++) { const t = B.tr[i]; if (only !== undefined && !t.self !== !only) continue; if (t.sky !== 2 || Math.abs(t.x - cx) > halfW || Math.abs(t.y - t.z - cy) > halfH + 80) continue; if (put) put(t.x, t.y);
    const set = scGet(t.dex), tr = TRAINER[t.dex] || {}, sy = t.y - t.z, sw = Math.sin(B.t * 0.08 + t.dex) * 0.12, k = t.z / BR_SHIP_Z;
    ctx.globalAlpha = 0.32 * (1 - k * 0.6); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(t.x, t.y, 10 * (1 - k * 0.5), 4 * (1 - k * 0.5), 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
    if (t.self) { if (gnd) gnd(); ctx.globalAlpha = 0.85; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.ellipse(t.x, t.y, 30, 11, 0, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; // where you will land
      const reach = Math.max(0, BR_FALL_T - t.fT) * BR_GLIDE; if (reach > 40) { ctx.globalAlpha = 0.28 * Math.min(1, (reach - 40) / 120); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.setLineDash([3, 9]); ctx.beginPath(); ctx.arc(t.x, t.y, reach, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; } // how far you can still glide
      const T = B.dropTgt || (B.wpGo && B.wp) || null; if (T) { let dx = T.x - t.x, dy = T.y - t.y; const d = Math.hypot(dx, dy); if (d > reach && d > 0) { dx *= reach / d; dy *= reach / d; } const gx = t.x + dx, gy = t.y + dy, pu = 1 + 0.1 * throb(B.t * 0.2); // the spot you clicked, and the glide to it
        if (d > 6) { ctx.globalAlpha = 0.9; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(16,20,36,.6)'; ctx.setLineDash([7, 6]); ctx.lineDashOffset = RMQ.matches ? 0 : -B.t * 0.6; ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(gx, gy); ctx.stroke(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0; }
        ctx.globalAlpha = 1; for (let k = 0; k < 2; k++) { ctx.lineWidth = k ? 2 : 4.5; ctx.strokeStyle = k ? (d > reach + 4 ? '#ff9a7a' : '#ffffff') : 'rgba(16,20,36,.65)'; ctx.beginPath(); ctx.ellipse(gx, gy, 16 * pu, 7 * pu, 0, 0, 6.2832); ctx.stroke(); ctx.beginPath();
          for (let q = 0; q < 4; q++) { const a = q * 1.5708 + 0.785, ex = Math.cos(a), ey = Math.sin(a) * 0.45; ctx.moveTo(gx + ex * 10 * pu, gy + ey * 10 * pu); ctx.lineTo(gx + ex * 22 * pu, gy + ey * 22 * pu); } ctx.stroke(); } } if (put) put(t.x, t.y); } // (beyond reach: the mark turns orange at the edge of the ring; turned, all of that lies on the turned ground)
    ctx.save(); ctx.translate(t.x, sy); ctx.rotate(sw);
    ctx.strokeStyle = 'rgba(40,30,50,.85)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-22, -64); ctx.lineTo(-5, -30); ctx.moveTo(22, -64); ctx.lineTo(5, -30); ctx.moveTo(0, -64); ctx.lineTo(0, -32); ctx.stroke();
    ctx.fillStyle = '#2a2230'; ctx.beginPath(); ctx.ellipse(0, -64, 27, 16, 0, 3.1416, 6.2832); ctx.fill();
    ctx.fillStyle = tr.tone || '#e8453c'; ctx.beginPath(); ctx.ellipse(0, -64, 25, 14, 0, 3.1416, 6.2832); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(0, -64, 9, 14, 0, 3.1416, 6.2832); ctx.fill();
    ctx.restore();
    if (set) { const a = set.an.Idle || set.an.Walk, sc = a && a.fw >= 32 ? 1.25 : 2; scDraw(ctx, set, 'Idle', B.t, t.dir, t.x, sy, sc); }
    if (t.self) { const ay = sy - 92 + throb(B.t * 0.15) * 3; ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(t.x, ay + 10); ctx.lineTo(t.x - 8, ay); ctx.lineTo(t.x + 8, ay); ctx.closePath(); ctx.fill(); ctx.font = '900 12px "Trebuchet MS",system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#16203a'; ctx.strokeText('YOU', t.x, ay - 4); ctx.fillText('YOU', t.x, ay - 4); ctx.textAlign = 'left'; } // which parachute is yours
  }
}
