'use strict';
// Royale: riding: the saddle, rides around the island, sky taxis, and drawing them.
// ---- riders ---- (since 1.121.0) you sit in the saddle: your legs are hidden, its head is in front of you when it faces the camera, and you rise and fall with its stride
const BR_SEAT = { // where a rider sits on each, in the sprite's own pixels: back from its middle and up from its feet seen from the side, then up seen from the front and from behind
  78: [2, 15, 24, 13], 85: [4, 15, 21, 14], 59: [3.5, 14, 24, 12], 128: [3, 15, 21, 14], 95: [-4, 38, 40, 34], 112: [3.5, 15, 23, 14], 18: [3, 12.5, 17, 11.5], 149: [5.5, 17, 23, 16], 6: [4, 14.5, 20, 13.5], 142: [4, 13.5, 19, 13.5],
  22: [2, 13.5, 17, 14], 144: [3, 12, 17.5, 11.5], 146: [3.5, 16.5, 21, 15.5], 147: [2, 9, 14.5, 9], 148: [3, 12, 20, 13] }; // (the second line: Pokemon of your own whose raised wings or long coils put the usual place, a share of the height, in the air above them)
const BR_FLYA = { 18: ['FlapAround', [0, 1], 9, [1, 5, 7, 4]], 149: ['Special0', [0, 1, 2, 3, 4, 5], 5, [2, 6, 8, 6]], 142: ['Hover', [0, 1, 2, 3], 7, [1, 6, 6, 6]], 6: ['Strike', [7], 60, [2, 5, 8.5, 6], [0, 1, 4, 7]] }; // the four that fly passengers: the sheet with their wings beating, which of its frames, ticks a frame, the seat from the body's middle (as above), and the facings where the walk looks more like flight
const brST = { x: 0, h: 0, back: false };
function brSeatAt(q, s, row) { const r = row & 7, sd = r === 0 || r === 4 ? 0 : r < 4 ? -1 : 1, dg = r & 1, f = r === 0 || r === 1 || r === 7; // for this facing: how far sideways and how high (drawn pixels), and whether its head hides part of the rider
  brST.x = sd * q[0] * (dg ? 0.6 : 1) * s; brST.h = (r === 2 || r === 6 ? q[1] : f ? (dg ? (q[1] + q[2] * 2) / 3 : q[2]) : dg ? (q[1] + q[3]) / 2 : q[3]) * s; brST.back = f; return brST; }
function brSeat(P, set, row) { const h = set.h || 24; return brSeatAt(BR_SEAT[P.dex] || [h * 0.1, h * 0.54, h * 0.76, h * 0.48], 1.3 * (P.big || 1), row); }
function scMid(a, r) { // the middle of what is drawn in each frame of one facing, from the frame's middle: [x, y, x, y, …] (measured once)
  const M = a.mid || (a.mid = {}); if (M[r]) return M[r]; const n = Math.max(1, Math.round(a.img.width / a.fw)), out = new Float32Array(n * 2);
  try { const w = n * a.fw, c = document.createElement('canvas'); c.width = w; c.height = a.fh; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(a.img, 0, r * a.fh, w, a.fh, 0, 0, w, a.fh); const d = g.getImageData(0, 0, w, a.fh).data;
    for (let k = 0; k < n; k++) { let sx = 0, sy = 0, m = 0; for (let y = 0; y < a.fh; y++) for (let x = 0; x < a.fw; x++) if (d[(y * w + k * a.fw + x) * 4 + 3] > 40) { sx += x; sy += y; m++; } if (m) { out[k * 2] = sx / m - a.fw / 2 + 0.5; out[k * 2 + 1] = sy / m - a.fh / 2 + 0.5; } } } catch (e) { }
  return (M[r] = out);
}
function brStride(set, an, tm, row) { // how far its body is up (below 0) or down in this frame, against how it stands: the rider goes with it
  const C = scCell(set, an, tm, row), a = C.a, r = C.r, c = C.col, I = scAnim(set, 'Idle'); return clamp(scMid(a, r)[c * 2 + 1] - scMid(I, Math.min(r, Math.max(0, Math.round(I.img.height / I.fh) - 1)))[1], -14, 14); }
// ===== RIDES AROUND THE ISLAND (since 1.121.0): big Pokemon stand by the towns and out in the open, and anyone can hop on one and gallop off. Big fliers, the sky taxis, perch at landmarks: pick a place on the map and one flies you there =====
// B.mnts holds them (never in B.all: no shot, bot or wild one takes any notice of them). W: { mnt, taxi, dex, poke (what is drawn),
// x, y (where it stands), who (its rider), away (a taxi out on a trip: ticks until it is back), mv (the spot it moves to once the
// storm is on it), go (it leaves then instead) }. On one, t.ride = { k: 'land', P: W.poke, W: W, … } and your own Pokemon rests in its ball.
const BR_MNT = { 78: [2.1, 0, 1.3], 85: [2, 0, 1.3], 59: [1.95, 0, 1.35], 128: [1.85, 1, 1.4], 95: [1.7, 1, 1.15], 112: [1.65, 2, 1.35] }, BR_TAXI = { 18: 1.6, 149: 1.35, 6: 1.5, 142: 1.5 }; // the rides: how fast (you on foot: 1), how many hits it shrugs off, how big it is drawn; the taxis: how big
const BR_MNT_N = [16, 12, 8, 5, 3, 0, 0], BR_TAXI_N = [6, 5, 3, 2, 0, 0, 0]; // how many of each there are, by how many circles have been marked: none in the last two, which are fought on foot
const BR_MNT_R = 56, BR_FLY_SP = 5.8, BR_FLY_Z = 170, BR_FLY_MIN = 500, BR_PERCH = 4500; // how close you hop on from; a taxi's speed, height and shortest trip, and how long its perch stays empty afterwards
function brRowOf(fx, fy) { return ((2 - Math.round(Math.atan2(fy, fx) / 0.7854)) % 8 + 8) % 8; } // which row of a sheet faces that way
function brOpen(M, x, y) { // open, dry ground you can walk to, with no house or tree in front of it whose roof or crown would hide what stands there
  if (!islFree(M, x, y) || !islReach(M, x, y) || islTerAt(M, x, y) <= TT.SHAL || islTerAt(M, x, y) === TT.BRIDGE) return false;
  for (let dx = -36; dx <= 36; dx += 12) for (let dy = -24; dy <= 96; dy += 12) if (islSol(M, x + dx, y + dy)) return false; return true;
}
function brMntSpot(B, x, y, r, gap, ok) { // an open spot for a ride within r of (x, y), or anywhere with no r; none of the others within gap of it
  for (let k = 0; k < 40; k++) { const p = islLand(B.map, Math.random, x, y, r, 12); if (!p) continue; const q = { x: Math.round(p.x), y: Math.round(p.y) }; if ((ok && !ok(q)) || !brOpen(B.map, q.x, q.y)) continue;
    if (B.mnts.every(function (W) { const o = W.mv || W; return (o.x - q.x) * (o.x - q.x) + (o.y - q.y) * (o.y - q.y) > gap * gap; })) return q; }
  return null;
}
function brMntPut(B, dex, q, taxi) { // (no levels or moves: it never fights. Its sprite is asked for once you come near)
  const a = Math.floor(Math.random() * 8) * 0.7854, P = { dex: dex, m: BYDEX[dex], x: q.x, y: q.y, z: 0, fx: Math.cos(a), fy: Math.sin(a), row: 0, hp: 1, mhp: 1, lv: 1, hit: 0, hurtT: 0, faintT: 0, moving: false, cast: null, act: null, st: null, an: 'Idle', at0: 0, anK: 0, mnt: 1, big: taxi ? BR_TAXI[dex] : BR_MNT[dex][2] };
  P.row = brRowOf(P.fx, P.fy); B.mnts.push({ id: B.mntId = (B.mntId || 0) + 1, mnt: 1, taxi: !!taxi, dex: dex, poke: P, x: q.x, y: q.y, alive: true, who: null, away: 0, mv: null, go: false });
}
function brMntInit(B) { // where this match's rides stand, the same each time it is played: one by the end of each town's main street, the rest out in the open, and the taxis at landmarks well apart
  const Z = B.zone, late = Z.phase > 0 && Z.state !== 'off', p = Math.min(6, Z.phase), R = late ? Z.r * 0.85 : 0; let nM = BR_MNT_N[p], nT = BR_TAXI_N[p];
  const inn = function (q) { return !R || (q.x - Z.cx) * (q.x - Z.cx) + (q.y - Z.cy) * (q.y - Z.cy) < R * R; }, mix = function (b) { for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; } return b; };
  const bag = function (T) { let b = []; return function () { if (!b.length) b = mix(Object.keys(T).map(Number)); return b.pop(); }; }, kM = bag(BR_MNT), kT = bag(BR_TAXI); // (every kind once before any comes twice)
  const L = mix(B.map.towns.filter(function (T) { return T.small && inn(T); })), G = mix(B.map.towns.filter(function (T) { return !T.small && inn(T); })), tx = [];
  while (L.length && nT > 0) { let bi = 0, bd = -1; for (let i = 0; i < L.length; i++) { let d = 1e12; for (let k = 0; k < tx.length; k++) d = Math.min(d, Math.hypot(tx[k].x - L[i].x, tx[k].y - L[i].y)); if (d > bd) { bd = d; bi = i; } } // the landmark furthest from the taxis placed so far
    const T = L.splice(bi, 1)[0], q = brMntSpot(B, T.x, T.y, (T.rx + 10) * ISL_C, 150, inn); if (q) { brMntPut(B, kT(), q, true); tx.push(q); nT--; } }
  for (let i = 0; i < G.length && nM > 0; i++) { const T = G[i], e = (T.rx + 6) * ISL_C * (Math.random() < 0.5 ? -1 : 1), q = brMntSpot(B, T.x + e, T.y, 110, 150, inn) || brMntSpot(B, T.x - e, T.y, 110, 150, inn); if (q) { brMntPut(B, kM(), q); nM--; } }
  for (let gap = 700; gap > 60 && nM + nT > 0; gap *= 0.7) for (let k = 0; k < 24 && nM + nT > 0; k++) { const q = R ? brMntSpot(B, Z.cx, Z.cy, R, gap) : brMntSpot(B, undefined, undefined, undefined, gap); if (!q) continue; if (nT > 0) { brMntPut(B, kT(), q, true); nT--; } else { brMntPut(B, kM(), q); nM--; } }
}
function brMntMove(B) { // a circle has just been marked: it is to hold as many rides as BR_MNT_N says. Those outside it move in once the storm is on them, and the ones too many leave then
  const Z = B.zone, p = Math.min(6, Z.phase), inn = function (q) { return (q.x - Z.tcx) * (q.x - Z.tcx) + (q.y - Z.tcy) * (q.y - Z.tcy) < Z.targetR * Z.targetR * 0.8; };
  B.mnts.forEach(function (W) { W.mv = null; W.go = false; });
  [false, true].forEach(function (tx) { let n = (tx ? BR_TAXI_N : BR_MNT_N)[p]; const out = B.mnts.filter(function (W) { if (W.taxi !== tx) return false; if (n > 0 && inn(W)) { n--; return false; } return true; });
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; }
    out.forEach(function (W) { const q = n > 0 ? brMntSpot(B, Z.tcx, Z.tcy, Z.targetR * 0.85, p < 4 ? 260 : 120) : null; if (q) { W.mv = q; n--; } else W.go = true; }); });
}
function brMntNear(B, t, r, land) { // the nearest ride nobody is on, within r (land: not a taxi)
  let b = null, bd = r * r; for (let i = 0; i < B.mnts.length; i++) { const W = B.mnts[i]; if (W.who || W.away || (land && W.taxi)) continue; const d = (W.x - t.x) * (W.x - t.x) + (W.y - t.y) * (W.y - t.y); if (d < bd) { bd = d; b = W; } } return b;
}
function brMntSeek(B, t, i, far, calm) { // a rival far outside the circle it is making for: a ride close by, worth walking to first
  let W = t.mntW || null; if (W && (t.ride || far < 200 || W.who || B.mnts.indexOf(W) < 0 || t.rideCd > 0 || t.rideNo > B.t || t.mntT < B.t)) { if (t.mntT < B.t) t.mntNo = B.t + 1200; W = t.mntW = null; } // (taken, gone, or no way to it in 8 s)
  if (!W && !t.ride && calm && far > 400 && t.canRide !== false && (B.t + i) % 30 === 0 && !(t.rideCd > 0) && !(t.rideNo > B.t) && !(t.mntNo > B.t)) { W = brMntNear(B, t, 520, true); if (W && far > Math.hypot(W.x - t.x, W.y - t.y) * 1.6 + 200) { t.mntW = W; t.mntT = B.t + 480; } else W = null; }
  return W;
}
function brTripNew(B, t, zx, zy, zr) { // a rival with nothing to do and a ride free close by: now and then it rides over to another town or landmark
  if (t.ride || t.canRide === false || !(t.poke && t.poke.hp > 0) || B.zone.phase > 3 || B.t < (t.tripNo || 0) || t.rideCd > 0 || t.rideNo > B.t) return; const W = brMntNear(B, t, 640, true); if (!W || Math.random() < 0.4) return;
  const L = B.map.towns.filter(function (T) { const d = Math.hypot(T.x - t.x, T.y - t.y); return d > 900 && d < 2600 && Math.hypot(T.x - zx, T.y - zy) < zr * 0.9; }); if (!L.length) return;
  const T = L[Math.floor(Math.random() * L.length)], q = islLand(B.map, Math.random, T.x, T.y, 200, 30); if (q) { t.trip = { x: q.x, y: q.y, T: B.t + 2100 }; t.mntW = W; t.mntT = B.t + 660; }
}
function brTrip(B, t, near, nd2, low) { // where that takes it this tick; false once it is over: there, a fight, or no way through
  const G = t.trip, R = t.ride && t.ride.W ? t.ride : null, W = t.mntW, foe = near && !near.wild && nd2 < 300 * 300, on = near && near.wild && near.foe === t && !R; let end = B.t > G.T || t.rideCd > 0 || t.rideNo > B.t || (t.ride && !R) || low || foe || on;
  if (R) end = end || Math.hypot(G.x - t.x, G.y - t.y) < 60; else end = end || !W || !!W.who || t.mntT < B.t || B.mnts.indexOf(W) < 0;
  if (end) { t.trip = t.mntW = null; t.tripNo = B.t + 2700 + Math.floor(Math.random() * 3600); if (R && !brDismount(B, t, 0)) t.downT = B.t + 30; return false; }
  if (!R && Math.hypot(W.x - t.x, W.y - t.y) < 44 && brMntOn(B, t, W, function () { return false; })) t.mntW = null;
  const D = t.ride ? G : W; t.destX = D.x; t.destY = D.y; t.holdT = 0; t.why = 'trip'; return true;
}
function brMntFree(W) { const P = W.poke; W.who = null; W.x = P.x; W.y = P.y; P.anK = 0; P.moving = false; P.z = 0; } // nobody on it any more: it stands where it was left
function brMntGone(B, W) { // a ride leaves for good: a flier takes off, any other goes back into its ball
  if (RN && RN.host) rnEmit(['mg', W.id]); const i = B.mnts.indexOf(W), P = W.poke; if (i >= 0) B.mnts.splice(i, 1); if (W.away || !brNear(B, P.x, P.y)) return; if (W.taxi) brBirdOff(B, W, P.x, P.y, 0, 0.3); else { pfxPlay('spawn/poof', P.x, P.y + 2); sfx('recall'); }
}
function brBirdOff(B, W, x, y, z, v) { B.birds.push({ dex: W.dex, big: W.poke.big, x: x, y: y, z: z, fx: W.poke.fx, fy: W.poke.fy, row: W.poke.row, v: v, t: 0 }); } // a taxi on its way, up and out of sight
function brMntStep(B) { // once a tick: rides moving on ahead of the storm, taxis back on their perch, and the one you could get on now
  const Z = B.zone, s = B.self, still = Z.state !== 'shrink' && Z.state !== 'over', mine = !RN || RN.host, none = mine && !BR_MNT_N[Math.min(6, Z.phase)]; // (online the host says where they go)
  for (let i = B.mnts.length - 1; i >= 0; i--) { const W = B.mnts[i], P = W.poke, o = W.who; if (P.hit > 0) P.hit--; if (P.hurtT > 0) P.hurtT--;
    if (o) { if (o.alive && ((o.ride && o.ride.W === W) || (o.hop && o.hop.W === W))) continue; brMntFree(W); } // (its rider is out of the match)
    if (none) { brMntGone(B, W); continue; }
    if (W.away > 0) { if (--W.away === 0 && brNear(B, W.x, W.y)) { pfxPlay('spawn/poof', W.x, W.y + 2); cry(W.dex, 1, 0.2); } continue; }
    const dx = s.x - W.x, dy = s.y - W.y, d2 = dx * dx + dy * dy;
    if ((B.t + i * 7) % 30 === 0) { if (d2 < 1000 * 1000 && s.sky !== 1) scGet(W.dex); const out = Math.hypot(W.x - Z.cx, W.y - Z.cy) - Z.r;
      if (mine && (out > 350 || (still && out > 20))) { const c = Z.closing, q = W.go ? null : W.mv || brMntSpot(B, c ? Z.tcx : Z.cx, c ? Z.tcy : Z.cy, (c ? Z.targetR : Z.r) * 0.85, 120); // well behind the storm's edge, so anyone it has just caught can still ride out on it
        if (!q) { brMntGone(B, W); continue; } if (brNear(B, W.x, W.y)) pfxPlay('spawn/poof', W.x, W.y + 2); W.x = P.x = q.x; W.y = P.y = q.y; W.mv = null; if (RN) rnEmit(['mv', W.id, q.x, q.y]); if (brNear(B, q.x, q.y)) pfxPlay('spawn/poof', q.x, q.y + 2); } }
    if (d2 < 140 * 140 && s.alive && !s.sky && !s.room && (B.t + i) % 6 === 0) { const a = Math.atan2(dy, dx); let da = a - Math.atan2(P.fy, P.fx); while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; if (Math.abs(da) > 0.6) { P.fx = Math.cos(a); P.fy = Math.sin(a); P.row = brRowOf(P.fx, P.fy); } } } // it looks round at you
  for (let i = B.birds.length - 1; i >= 0; i--) { const b = B.birds[i]; b.t++; b.v = Math.min(6, b.v + 0.07); b.x += b.fx * b.v; b.y += b.fy * b.v; b.z += Math.min(2.4, 0.4 + b.t * 0.03); if (b.t > 170) B.birds.splice(i, 1); }
  B.mntN = s.alive && !s.sky && !s.room && !s.ride && !B.won ? brMntNear(B, s, BR_MNT_R) : null;
}
function brBallIn(B, O) { // a Pokemon goes back into its ball: whatever it was doing stops, and its boosts end
  O.cast = O.act = null; O.restT = O.fcT = 0; O.z = 0; O.guard = O.haste = O.power = 0; O.conf = 0; O.seed = O.grip = null; if (O.st && O.st.k === 6) O.st.n = 0; /* (since 1.110.0 badly poisoned starts again from the first bite after a rest in the ball, as in the main games: it had come back out at the bite it had reached and fainted in 8.7 s at full HP) */ if (O.hp > 0 && brNear(B, O.x, O.y)) { brBallPuff(O); sfx('recall'); }
}
function brBallPuff(P) { emit('mist', P.x, P.y + 2, 12, 9, { spd: 1.5, up: 0.7, life: 20, s: 4 }); emit('spark', P.x, P.y + 2, 14, 6, { spd: 2.2, up: 1.4, life: 12 }); } // a quick small puff: the big one that a switch gets hid you just as you got on
function brBallOut(B, t, side) { // and out again, beside you
  const P = t.poke; if (!P || P.hp <= 0) return; P.x = t.x + side * 24; P.y = t.y + 5; if (!islFree(B.map, P.x, P.y)) { P.x = t.x; P.y = t.y + 2; } P.gcd = Math.max(P.gcd || 0, 20); P.an = ''; if (brNear(B, P.x, P.y)) { brBallPuff(P); cry(brVo(P), 1, 0.22); }
}
function brMntBusy(t) { const O = t.poke; return O && O.hp > 0 ? (O.evo ? 'Not while it evolves' : brMidMv(O) ? 'Not while it uses a move' : brGripped(O) ? 'Not while it is held' : '') : ''; } // why your Pokemon can't go into its ball just now
function brMntOn(B, t, W, say) { // onto a ride
  const why = brMntBusy(t); if (why) return say(why); const O = t.poke, P = W.poke, x0 = t.x, y0 = t.y; if (O) brBallIn(B, O);
  t.x = W.x; t.y = W.y - 1; if (O) { O.x = t.x; O.y = t.y + 1; } W.who = t; P.anK = 1.6; t.ride = { k: 'land', P: P, W: W, sp: BR_MNT[W.dex][0], grit: BR_MNT[W.dex][1], hitT: 0, t0: B.t, hx: x0 - t.x, hy: y0 - t.y }; t.rollT = 0; t.sneak = false; t.swim = false;
  if (brNear(B, t.x, t.y)) { sfx('swap'); cry(P.dex, 1.05, 0.3); } if (t.self) { B.used = B.used || {}; B.used.mount = B.t + 1; brTxt(B, t.x, t.y - 66 - brRideLift(t), 'Riding ' + P.m.name, '#9fe0ff', true, t.y); }
  return true;
}
function brMntOff(B, t, mode) { // and off it, as brDismount's modes: it waits where you leave it, and your own Pokemon comes back out
  const W = t.ride.W, s = t.fx < 0 ? 1 : -1, D = [[20 * s, 2], [-20 * s, 2], [0, 16], [0, -14]], lift = brRideLift(t); t.ride = null; brMntFree(W); if (RN) rnEmit(['mv', W.id, Math.round(W.x), Math.round(W.y), 1]);
  for (let i = 0; i < 4; i++) if (islFree(B.map, t.x + D[i][0], t.y + D[i][1])) { t.x += D[i][0]; t.y += D[i][1]; break; } // (down on the side you came from)
  if (brNear(B, t.x, t.y)) sfx(mode === 1 ? 'knock' : 'swap'); brBallOut(B, t, s);
  if (mode === 1) { t.rideCd = BR_RIDE_CD; t.offT = B.t + 20; t.stagT = Math.max(t.stagT || 0, 24); brTxt(B, t.x, t.y - 66 - lift, 'KNOCKED OFF!', '#ff9a5a', !!t.self, t.y); }
  return true;
}
function brMntTick(B, t) { // on one: it goes where you steer, and your own Pokemon's moves recharge in the ball
  const W = t.ride.W, P = W.poke, O = t.poke, v = Math.hypot(t.vx, t.vy); W.x = P.x = t.x; W.y = P.y = t.y + 1; P.moving = v > 0.05; if (P.moving) { P.fx = t.vx / v; P.fy = t.vy / v; P.row = brRowOf(P.fx, P.fy); }
  if (O) { O.x = t.x; O.y = t.y + 1; O.moving = false; O.hit = O.hurtT = O.faintT = O.aimT = O.fireT = O.cutT = O.kT = 0; if (O.gcd > 0) O.gcd--; for (let k = 0; k < 4; k++) if (O.cds[k] > 0) O.cds[k] = Math.max(0, O.cds[k] - 1); }
}
function brMntHit(B, t, src, A, mv) { // a blow at someone on a ride: the ride takes it, and nobody loses HP. A sturdy one shrugs off the first or two; the next knocks you off
  const R = t.ride, P = R.P; src.fightT = src.pvpT = t.fightT = t.pvpT = B.t; brHurtBy(B, t, src, A); if (R.hitT > B.t) return true; R.hitT = B.t + 20; P.hit = 8; P.hurtT = 10; brHitSnd(B, P, mv, 'hit', 6); // (a flurry or a beam counts once every third of a second)
  if (t.self) { B.shake = Math.min(14, B.shake + 3); padRumble(70, 0.15, 0.45); } if (R.grit > 0) { R.grit--; brTxt(B, t.x, t.y - 58 - brRideLift(t), 'SHRUGS IT OFF', '#ffe08a', true, t.y); } else brDismount(B, t, 1);
  return true;
}
// ---- the sky taxis: the big map picks where, then you are up there (t.sky 3) until it sets you down or you jump ----
function brZoneAt(B, T) { // the storm's circle T ticks from now
  const Z = B.zone, w = Z.state === 'wait'; if (Z.state === 'off') return { x: Z.cx, y: Z.cy, r: 1e9 }; let k = 0; if (w) k = (T - Z.left) / (BR_STORM[Z.phase - 1][1] * 60 * B.sk); else if (Z.state === 'shrink' || Z.state === 'over') k = 1 - (Z.left - T) / Z.len; else return { x: Z.cx, y: Z.cy, r: Z.r };
  k = clamp(k, 0, 1); const e = k * k * (3 - 2 * k), x0 = w ? Z.cx : Z.scx, y0 = w ? Z.cy : Z.scy, r0 = w ? Z.r : Z.sr; return { x: x0 + (Z.tcx - x0) * e, y: y0 + (Z.tcy - y0) * e, r: r0 + (Z.targetR - r0) * e };
}
function brFlySpot(M, x, y) { // where a flight to (x, y) sets down: the nearest dry ground you can walk away from
  for (let r = 0; r <= 200; r += 10) { const n = Math.max(1, Math.round(r * 0.63)); for (let k = 0; k < n; k++) { const a = k / n * 6.2832, px = Math.round(x + Math.cos(a) * r), py = Math.round(y + Math.sin(a) * r), g = islTerAt(M, px, py); if (px > 64 && py > 64 && px < ISL_W - 64 && py < ISL_W - 64 && g > TT.SHAL && g !== TT.BRIDGE && islFree(M, px, py) && islReach(M, px, py)) return { x: px, y: py }; } }
  return null;
}
function brFlyT(D) { return Math.round(D / BR_FLY_SP + 65); } // how many ticks a flight of D px takes (a second or so more than the distance alone: it climbs and glides in)
function brTaxiNo(B, t) { return B.t - (t.pvpT === undefined ? -1e9 : t.pvpT) < 180 ? 'Not in the middle of a fight' : brMntBusy(t); } // why you can't fly just now
function brTaxi(B, t, W, say) { // up to a taxi: the map opens to choose where (the match waits while it does)
  const why = brTaxiNo(B, t); if (why) return say(why);
  brMgrOpen(B, 'map'); if (!B.mgr) return false; B.mgr.fly = W; const s = scGet(W.dex, true), Z = B.zone; if (s) scMore(s, BR_FLYA[W.dex][0]);
  const G = B.mgr; G.hush = true; if (B.wp) brFlyAt(B, B.wp.x, B.wp.y, 'your waypoint'); if (G.to && G.to.why) G.to = null; if (!G.to && Z.phase > 0) brMapGo(B, 'zone'); if (G.to && G.to.why) G.to = null; G.hush = false; G.msg = null; return true; // (your waypoint to start with if it can go there, or else the safe zone)
}
function brFlyAt(B, x, y, what) { // set where the flight goes: where that sets you down, how long it takes, and why not if it can't
  const G = B.mgr, W = G.fly, q = brFlySpot(B.map, x, y), D = q ? Math.hypot(q.x - W.x, q.y - W.y) : 0; let why = ''; if (!q) why = 'No land to set down on there'; else if (D < BR_FLY_MIN) why = 'Close enough to walk';
  else { const z = brZoneAt(B, brFlyT(D)); if (Math.hypot(q.x - z.x, q.y - z.y) > z.r - 30) why = 'It will be in the storm by then'; }
  const N = q && !what ? brNearTown(B, q.x, q.y) : null; G.to = { x: q ? q.x : x, y: q ? q.y : y, tx: x, ty: y, what: what || (N ? (brInTown(N.T, q.x, q.y) ? '' : 'near ') + N.T.name : ''), D: D, T: brFlyT(D), why: why, at: performance.now() }; G.msg = null; if (!G.hush) sfx(why ? 'deny' : 'lock');
}
function brFlyStep(B, ux, uy) { // the arrows or the D-pad: on to the next town or landmark that way
  const G = B.mgr, c = G.to ? { x: G.to.tx, y: G.to.ty } : brMePos(B), L = B.map.towns; let b = null, bd = 1e12; for (let i = 0; i < L.length; i++) { const dx = L[i].x - c.x, dy = L[i].y - c.y, d = Math.hypot(dx, dy), k = d > 1 ? (dx * ux + dy * uy) / d : 0; if (k < 0.4) continue; const s = d * (1 + 2 * (1 - k)); if (s < bd) { bd = s; b = L[i]; } }
  if (b) brFlyAt(B, b.x, b.y, b.name); else sfx('deny');
}
function brFlyTap(B, x, y, pin, Tn) { // a tap on the map while you choose: that spot; the same spot again, and off you go
  const G = B.mgr, q = G.to, X = Tn ? Tn.x : x, Y = Tn ? Tn.y : y; if (q && !q.why && Math.hypot(q.tx - X, q.ty - Y) < 200) { brFlyGo(B); return; } if (pin && B.wp) brFlyAt(B, B.wp.x, B.wp.y, 'your waypoint'); else brFlyAt(B, X, Y, Tn ? Tn.name : '');
}
function brFlyKey(B, k) { // and the keys: true when it was one of these
  if (k === 'enter' || k === ' ') brFlyGo(B); else if (k === 'arrowup' || k === 'w') brFlyStep(B, 0, -1); else if (k === 'arrowdown' || k === 's') brFlyStep(B, 0, 1); else if (k === 'arrowleft' || k === 'a') brFlyStep(B, -1, 0); else if (k === 'arrowright' || k === 'd') brFlyStep(B, 1, 0); else return k === 'c' || k === 'delete' || k === 'backspace' || k === 'tab' || k === 'i' || k === 'b'; return true;
}
function brFlyGo(B) { // FLY: up and away
  const s = B.self, G = B.mgr, W = G && G.fly; if (!W) return; if (RN && G.to) { G.hush = true; brFlyAt(B, G.to.tx, G.to.ty, G.to.what); G.hush = false; const no = brTaxiNo(B, s); if (no) { brMgrMsg(B, no, '#ffb0a0'); sfx('deny'); return; } } /* (since 1.123.0: online the match has gone on while the map was open, the storm too) */ const q = G.to; if (!q || q.why || W.who || W.away || !s.alive || B.won) { brMgrMsg(B, W.who || W.away ? 'It has flown off' : q ? q.why : 'Choose where to fly first', '#ffb0a0'); sfx('deny'); return; }
  const O = s.poke, P = W.poke, l = q.D || 1, i = B.all.indexOf(s); brMgrClose(B); if (O) brBallIn(B, O); if (i >= 0) B.all.splice(i, 1);
  P.fx = (q.x - W.x) / l; P.fy = (q.y - W.y) / l; P.row = brRowOf(P.fx, P.fy); W.who = s; s.hop = { W: W, x0: W.x, y0: W.y, x1: q.x, y1: q.y, D: q.D, T: q.T, k: 0, what: q.what, landT: s.landT, hx: s.x - W.x, hy: s.y - W.y };
  s.sky = 3; s.x = W.x; s.y = W.y; s.z = 0; s.fx = P.fx; s.fy = P.fy; s.vx = s.vy = 0; s.rollT = 0; s.sneak = s.swim = false; s.lock = null; s.pcT = 0; B.wpGo = false; B.dropTgt = B.dropHold = null; held.dodgeT = 0; B.used = B.used || {}; B.used.taxi = B.t + 1;
  $('battle').classList.add('brsky'); sfx('dash'); cry(W.dex, 1, 0.35); emit('dust', s.x, s.y, 2, 8, { spd: 1.4, life: 20, s: 4 });
}
function brHopStep(B, inp) { // one tick of a flight: it climbs, flies straight there and glides down
  const s = B.self, H = s.hop, k = ++H.k, T = H.T, v = H.D / (T - 65), P = H.W.poke, ss = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, x0 = s.x, y0 = s.y;
  const d = k < 50 ? v * k * k / 100 : k < T - 80 ? v * (k - 25) : H.D - v * (T - k) * (T - k) / 160, e = k >= T ? 1 : clamp(d / H.D, 0, 1);
  s.x = H.x0 + (H.x1 - H.x0) * e; s.y = H.y0 + (H.y1 - H.y0) * e; s.z = BR_FLY_Z * Math.min(ss(k / 60), ss((T - k) / 90)); s.vx = s.x - x0; s.vy = s.y - y0; s.dir = Math.abs(P.fx) > Math.abs(P.fy) ? (P.fx > 0 ? 2 : 6) : P.fy > 0 ? 0 : 4; P.x = s.x; P.y = s.y; P.z = s.z; if (s.poke) { s.poke.x = s.x; s.poke.y = s.y; }
  if (k >= T) { brLand(B, s); brHopEnd(B, H, s.x, s.y - 1, 0, 1); }
  else if (inp.roll && k > 20 && k < T - 40) { held.dodgeT = 0; brHopEnd(B, H, s.x, s.y, s.z, v); s.sky = 2; s.fT = Math.round(BR_FALL_T * (1.2 - Math.sqrt(1.44 - 0.8 * (1 - s.z / BR_SHIP_Z))) / 0.4); B.dropTgt = null; sfx('fall'); } // Space, A or the button: from there it is a glide, as off the airship, from as high as you are (that is the fall's own curve, the other way round)
}
function brHopEnd(B, H, x, y, z, v) { const W = H.W; brBirdOff(B, W, x, y, z, v); W.who = null; W.away = BR_PERCH; W.poke.x = W.x; W.poke.y = W.y; W.poke.z = 0; } // you are off its back: away it goes, and its perch is empty for a while
// ---- drawing them ----
const brFL = { an: '', tm: 0, x: 0, y: 0, q: null }, brRD = { x: 0, y: 0, row: 0 }, BR_WK4 = [0, 1, 2, 3];
function brFlap(set, dex, T, row) { // a flier's wings: which sheet and time to draw, how far to shift it so its body stays put, and its seat; null until that sheet is in
  const F = BR_FLYA[dex]; if (!F) return null; if (!set.an[F[0]]) { scMore(set, F[0]); return null; } const wk = !!F[4] && F[4].indexOf(row) >= 0, an = wk ? 'Walk' : F[0], a = scAnim(set, an), C = wk ? BR_WK4 : F[1], n = C.length, c = C[Math.floor(T / (wk ? 9 : F[2])) % n], M = scMid(a, row);
  let tm = 0, mx = 0, my = 0; for (let k = 0; k < c; k++) tm += a.dur[k] || 0; for (let k = 0; k < n; k++) { mx += (M[C[k] * 2] || 0) / n; my += (M[C[k] * 2 + 1] || 0) / n; } brFL.an = an; brFL.tm = tm; brFL.x = -mx; brFL.y = set.foot - my; brFL.q = F[3]; return brFL;
}
function brIdleT(B, P) { const s = SC[P.m.dex], a = s && s.an.Idle; if (!a || !(a.dur[0] >= 40)) return B.t; const t = (B.t + P.dex * 37) % (a.tot + 170); return t < a.tot ? t : 0; } // the ones that stand, then hop or toss their head, do it now and then: once a second, Tauros bounced its rider without end
function brRidePose(B, P, set, row) { // where its rider sits just now, on the ground: x from its middle, h above its feet, back: its head is in front of them
  const sc = 1.3 * (P.big || 1); if (!set) { brST.x = 0; brST.h = 16 * sc; brST.back = false; return brST; }
  const tm = brMonAnim(B, P), up = brStride(set, P.an, tm, row) * sc; brSeat(P, set, row); brST.h -= up; return brST;
}
function brDrawRider(B, set, row, x, hip, sc, wash, k, x0, y0) { // someone in the saddle, down to the hips; for the first moments (k below 1) still in the air, from where they stood (x0, y0)
  let y = hip + 6; if (k < 1) { const e = k * k * (3 - 2 * k); x = x0 + (x - x0) * e; y = y0 + (y - y0) * e - Math.sin(k * 3.1416) * 12; } else { ctx.save(); ctx.beginPath(); ctx.rect(x - 60, hip - 140, 120, 140); ctx.clip(); }
  scDraw(ctx, set, 'Idle', B.t, row, x, y, sc, wash); if (k >= 1) ctx.restore(); brRD.x = x; brRD.y = y; brRD.row = row; return brRD;
}
function brDrawRide(B, t, set, SA, sc, wash, al) { // a ride with its rider, each in front of the other as they stand
  const R = t.ride, P = R.P, fly = R.k === 'fly', ms = brPk(P, t.self ? 2 : true), S0 = [P.row, P.z, P.x, P.y], row = SA ? STK.rowFor(P.row || 0, SA) : P.row || 0, big = P.big || 1;
  P.row = row; P.z = fly ? 24 + Math.sin(B.t * 0.09) * 2.5 : 0; P.x = t.x; P.y = t.y + 1; const sink = fly || !ms ? 0 : R.k === 'surf' ? (islTerAt(B.map, t.x, t.y) <= TT.SHAL ? 7 : 0) : islSinkPx(B.map, P.x, P.y, Math.min(10, (ms.h || 30) * 1.3 * big * 0.28));
  const F = fly && ms ? brFlap(ms, P.dex, B.t, row) : null, q = F ? brSeatAt(F.q, 1.3 * big, row) : brRidePose(B, P, ms, row), x = t.x + q.x, hip = P.y - P.z - q.h + sink - (F ? ms.h * 0.65 * big : 0), k = R.t0 === undefined || RMQ.matches ? 1 : clamp((B.t - R.t0) / 11, 0, 1), back = q.back && k > 0.7;
  const mon = function () { brDrawMon(B, R.W || t); if (P.conf > 0 && P.hp > 0) brConfFx(P, B.t); };
  if (!back) mon(); ctx.globalAlpha = al; brDrawRider(B, set, row, x, hip, sc, wash, k, t.x + (R.hx || 0), t.y + (R.hy || 0)); ctx.globalAlpha = 1; if (back) mon();
  P.row = S0[0]; P.z = S0[1]; P.x = S0[2]; P.y = S0[3]; if (P.moving && !fly && !sink && tkN(6) && brNear(B, t.x, t.y)) emit('dust', t.x - P.fx * 12, t.y, 2, 1, { spd: 0.8, life: 18, s: 4 });
  return brRD;
}
function brDrawFlier(B, dex, big, x, y, z, row, al, rider) { // one in the air over (x, y): its shadow, its wings beating, and whoever it carries
  const set = brSet(dex, true), sc = 1.3 * big, g = clamp(1 - z / 420, 0.4, 1); ctx.globalAlpha = al * 0.34 * g; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y, 13 * big * g, 5 * big * g, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = al;
  if (!set) { ctx.fillStyle = TCOL[BYDEX[dex].ty[0]] || '#c5cde4'; ctx.beginPath(); ctx.ellipse(x, y - z - 18, 13, 15, 0, 0, 6.2832); ctx.fill(); if (rider) rider(x, y - z - 26); ctx.globalAlpha = 1; return; }
  const by = y - z + (RMQ.matches ? 0 : Math.sin(B.t * 0.07) * 2 * Math.min(1, z / 60)), F = brFlap(set, dex, B.t, row), q = F ? brSeatAt(F.q, sc, row) : brSeat({ dex: dex, big: big }, set, row), rx = x + q.x, hip = by - q.h - (F ? set.h * sc * 0.5 : 0), back = q.back; if (rider && back) rider(rx, hip);
  if (F) scDraw(ctx, set, F.an, F.tm, row, x + F.x * sc, by - set.h * sc * 0.5 + F.y * sc, sc); else scDraw(ctx, set, 'Walk', B.t * 1.4, row, x, by, sc); if (rider && !back) rider(rx, hip); ctx.globalAlpha = 1;
}
function brDrawAir(B, cx, cy, halfW, halfH, put, gnd, SA) { // over everything: sky taxis flying off empty, then yours with you on it (put, gnd, SA: the stacked view's camera is turned)
  const see = function (x, y, z) { return Math.abs(x - cx) < halfW + 60 && y > cy - halfH - 60 && y - z < cy + halfH + 60; }, rw = function (r) { return SA ? STK.rowFor(r || 0, SA) : r || 0; };
  for (let i = 0; i < B.birds.length; i++) { const b = B.birds[i]; if (!see(b.x, b.y, b.z)) continue; if (put) put(b.x, b.y); brDrawFlier(B, b.dex, b.big, b.x, b.y, b.z, rw(b.row), Math.min(1, (170 - b.t) / 40), null); }
  for (let i = 0; i < B.hum.length; i++) { const s = B.hum[i], H = s.hop; if (s.sky !== 3 || !H || !H.W || !s.alive || (!s.self && !see(s.x, s.y, s.z))) continue; // (online: whoever else is up there too)
    if (s.self && see(H.x1, H.y1, 0)) { if (gnd) gnd(); ctx.globalAlpha = 0.85; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.ellipse(H.x1, H.y1, 30, 11, 0, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; } // where it sets you down
    if (put) put(s.x, s.y); const P = H.W.poke, row = rw(P.row), set = scGet(s.dex, 2), a = set && (set.an.Idle || set.an.Walk), k = RMQ.matches || !s.self ? 1 : clamp(H.k / 11, 0, 1); brDrawFlier(B, H.W.dex, P.big, s.x, s.y, s.z, row, 1, set ? function (x, hip) { brDrawRider(B, set, row, x, hip, a && a.fw >= 32 ? 1.25 : 2, null, k, s.x + (H.hx || 0), s.y + (H.hy || 0)); } : null); }
}
function brMntRing(B, P) { const k = throb(B.t * 0.12), w = 21 * P.big + k * 3; ctx.globalAlpha = 0.55 + 0.35 * k; ctx.strokeStyle = '#9fe0ff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(P.x, P.y + 1, w, w * 0.4, 0, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1; } // round the feet of the one you could get on
function brMntMark(c, x, y, r, taxi) { // on the maps and over their heads: a horseshoe for a ride, wings for a sky taxi
  const j = c.lineJoin; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); if (taxi) { c.moveTo(x - r * 1.35, y - r * 0.4); c.quadraticCurveTo(x - r * 0.5, y - r, x, y + r * 0.55); c.quadraticCurveTo(x + r * 0.5, y - r, x + r * 1.35, y - r * 0.4); } else c.arc(x, y - r * 0.05, r * 0.82, 2.25, 0.9);
  c.lineWidth = r * 0.5 + 2.4; c.strokeStyle = 'rgba(8,12,24,.9)'; c.stroke(); c.lineWidth = r * 0.5 + 0.3; c.strokeStyle = '#9fe0ff'; c.stroke(); c.lineCap = 'butt'; c.lineJoin = j;
}
function brMntLab(W) { return (W.taxi ? 'FLY: ' : 'RIDE ') + W.poke.m.name.toUpperCase(); }
function brMntTag(B, W, lab) { // over its head: its name, and on the one you could get on now, the key
  const P = W.poke, set = brSet(P.dex), on = B.mntN === W, cd = on && B.self.rideCd > 0, top = P.y - (set ? set.h : 24) * 1.3 * P.big - 7; lab(P.x, P.y, P.x, top);
  const txt = cd ? 'READY IN ' + Math.ceil(B.self.rideCd / 60) + ' s' : on ? brMntLab(W) : P.m.name, key = on && !cd && !B.touch ? (padOn ? '←' : 'M') : ''; ctx.font = '900 ' + (on ? 10 : 9) + 'px "Trebuchet MS",system-ui,sans-serif'; const w = ctx.measureText(txt).width + 23 + (key ? 17 : 0), h = on ? 18 : 14, x = P.x - w / 2, y = top - h;
  hudRound(ctx, x, y, w, h, 5); ctx.fillStyle = on && !cd ? 'rgba(20,48,86,.95)' : 'rgba(14,20,40,.82)'; ctx.fill(); if (on) { ctx.strokeStyle = cd ? '#8a93b0' : '#9fe0ff'; ctx.lineWidth = 1.5; ctx.stroke(); }
  brMntMark(ctx, x + 9.5, y + h / 2 + 0.3, on ? 4 : 3.3, W.taxi); ctx.textAlign = 'left'; ctx.fillStyle = cd ? '#c5cde4' : on ? '#ffffff' : '#bfe6fa'; ctx.fillText(txt, x + 17.5, y + h / 2 + 3.5);
  if (key) { hudRound(ctx, x + w - 18, y + 3, 14, h - 6, 3); ctx.fillStyle = '#9fe0ff'; ctx.fill(); ctx.fillStyle = '#0e1428'; ctx.textAlign = 'center'; ctx.fillText(key, x + w - 11, y + h / 2 + 3.6); ctx.textAlign = 'left'; }
  if (on && B.touch) { const T = ctx.getTransform(); B.mntTag = { x: (x * T.a + T.e) / dpr, y: (y * T.d + T.f) / dpr, w: w * T.a / dpr, h: h * T.d / dpr }; } // (on a touch screen it is a button too: see the HUD)
}
function brHopHud(B, me, touch) { // on a sky taxi: where to, how long, and the way off
  const H = me.hop; if (!H) return; const n = H.what ? H.what.replace(/ in .*/, '').toUpperCase() : 'SQUARE ' + brSquare(H.x1, H.y1), msg = (n.indexOf('NEAR ') === 0 ? 'LANDING ' : 'FLYING TO ') + n + ' · ' + Math.max(1, Math.ceil((H.T - H.k) / 60)) + ' s', nar = touch && vw < 640, mw = nar ? vw - 128 : vw - 20, y0 = nar ? vh - 196 : vh - (touch ? 64 : 84), can = H.k > 20 && H.k < H.T - 40;
  let fs = 16; ctx.font = '900 16px "Trebuchet MS",system-ui,sans-serif'; while (fs > 10 && ctx.measureText(msg).width + 24 > mw) ctx.font = '900 ' + (--fs) + 'px "Trebuchet MS",system-ui,sans-serif'; const w = Math.min(mw, ctx.measureText(msg).width + 32), x = vw / 2 - w / 2, y = y0 - 48; // (mw: on a narrow phone, clear of the pause button beside it)
  hudRound(ctx, x, y, w, 40, 12); ctx.fillStyle = 'rgba(14,20,40,.88)'; ctx.fill(); ctx.save(); hudRound(ctx, x, y, w, 40, 12); ctx.clip(); ctx.fillStyle = 'rgba(159,224,255,.25)'; ctx.fillRect(x, y, w, 4); ctx.fillStyle = '#9fe0ff'; ctx.fillRect(x, y, w * clamp(H.k / H.T, 0, 1), 4); ctx.restore(); ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(msg, vw / 2, y + 26, w - 16); brCover(B, x, y, w, 40); // (the bar along its top fills as you go)
  const lb = can ? 'JUMP OFF' + (touch ? '' : padOn ? ' (A)' : ' (SPACE)') : H.k <= 20 ? 'HOLD ON' : 'LANDING'; ctx.font = '900 13px "Trebuchet MS",system-ui,sans-serif'; const bw = Math.max(touch ? 150 : 132, ctx.measureText(lb).width + 28), bx = vw / 2 - bw / 2;
  hudRound(ctx, bx, y0, bw, 40, 12); ctx.fillStyle = can ? 'rgba(36,56,104,.94)' : 'rgba(14,20,40,.7)'; ctx.fill(); if (can) { ctx.strokeStyle = '#9fe0ff'; ctx.lineWidth = 1.5; ctx.stroke(); } ctx.fillStyle = can ? '#ffffff' : '#9aa6c8'; ctx.fillText(lb, vw / 2, y0 + 25); ctx.textAlign = 'left'; brUi(B, bx, y0 - 3, bw, 46, function () { held.dodgeT = 12; });
}
function brFlyRoute(B, MX, MY, Q, T) { // on the big map while you choose: from its perch to the spot
  const W = B.mgr.fly, q = B.mgr.to, x0 = MX + Q(W.x), y0 = MY + Q(W.y); ctx.lineCap = 'round'; if (q) { const x = MX + Q(q.x), y = MY + Q(q.y), c = q.why ? '#ff9a7a' : '#9fe0ff', l = Math.hypot(x - x0, y - y0), k = RMQ.matches ? 0.4 : (T % 50) / 50;
    for (let i = 0; i < 2; i++) { ctx.lineWidth = i ? 2 : 4.5; ctx.strokeStyle = i ? c : 'rgba(8,12,24,.75)'; if (l > 14) { ctx.setLineDash([5, 6]); ctx.lineDashOffset = RMQ.matches ? 0 : -T * 0.3; ctx.beginPath(); ctx.moveTo(x0 + (x - x0) / l * 9, y0 + (y - y0) / l * 9); ctx.lineTo(x - (x - x0) / l * 7, y - (y - y0) / l * 7); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0; } ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.2832); ctx.stroke(); if (q.why) { ctx.beginPath(); ctx.moveTo(x - 3, y - 3); ctx.lineTo(x + 3, y + 3); ctx.moveTo(x + 3, y - 3); ctx.lineTo(x - 3, y + 3); ctx.stroke(); } }
    if (!q.why) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1 - k; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 6 + k * 9, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1; } }
  ctx.lineCap = 'butt'; ctx.fillStyle = 'rgba(8,12,24,.9)'; ctx.beginPath(); ctx.arc(x0, y0, 9, 0, 6.2832); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); brMntMark(ctx, x0, y0, 4.4, true);
}
function brIcon(g, id, x, y, s) { // an item sprite centred on (x, y)
  const im = artImg(BR_IT_URL), c = typeof id === 'number' ? id : BR_IT[id][1];
  if (c < 0) { const r = 11 * s; g.fillStyle = TCOL[BRM[BR_TMS[BR_IT[id][3]][1]].t]; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); g.lineWidth = Math.max(1, 1.4 * s); g.strokeStyle = 'rgba(0,0,0,.45)'; g.stroke(); // a TM disc in its move's type colour
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x, y, r * 0.68, -2.5, -1); g.stroke(); g.fillStyle = '#12182b'; g.beginPath(); g.arc(x, y, r * 0.26, 0, 6.2832); g.fill(); return; }
  if (!im) { g.fillStyle = '#e8303c'; g.beginPath(); g.arc(x, y, 9 * s * 1.6, 3.1416, 0); g.fill(); g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(x, y, 9 * s * 1.6, 0, 3.1416); g.fill(); return; }
  g.drawImage(im, c * 32, 0, 32, 32, x - 16 * s, y - 16 * s, 32 * s, 32 * s);
}
function brClock(B) { return B.t - (B.t0 || 0); } // ticks since the airship set off
const BR_XPX = 1.35; // experience for everything, on top of the formula
function brXpFor(Lw, L) { return Math.round((2.4 * Lw * Lw + 24) * Math.pow((2 * Lw + 10) / (Lw + L + 10), 2.5)); } // Gen 5's scaled formula: less for beating something far below you
function brRate(m) { const b = m.bst; return b <= 300 ? 255 : b <= 360 ? 190 : b <= 430 ? 120 : b <= 500 ? 75 : b <= 580 ? 45 : 25; } // catch rate, from how strong the species is
function brHas(t, id) { return !!(t.bag && t.bag[id] > 0); }
