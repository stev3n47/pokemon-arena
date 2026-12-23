'use strict';
// Royale: patches, holds, rampages, seeds, and moves that charge, build up or blow up.
// ===== BR PATCHES, HOLDS, RAMPAGES AND SEEDS (since 1.122.0) =====
// A patch lies on the ground for a few seconds: fire burns, sand and a whirlpool drag whoever stands in them to the middle, gas
// poisons, smoke hides. It is a true circle, drawn and tested alike, and never harms whoever laid it. Walking out or a roll takes
// you out of it; a Water move puts a fire out, a Flying one blows smoke and gas away. While your Pokemon is out only it is hurt.
function brGzAt(B, t, mv, ax, ay) { // where a patch aimed at (ax, ay) lands: as far as its reach, short of the first wall, tree or rock. Smoke goes up round whoever makes it
  const P = t.poke, M = B.map, R = t.room; if (!mv.q.reach) return t.wild ? { x: P.x, y: P.y } : { x: (t.x + P.x) / 2, y: (t.y + P.y) / 2 };
  const gx = ax - P.x, gy = ay + 12 - P.y, gd = Math.hypot(gx, gy) || 1, s = Math.min(gd, mv.q.reach), n = Math.max(1, Math.ceil(s / 8)); let x = P.x, y = P.y;
  for (let j = 1; j <= n; j++) { const nx = P.x + gx / gd * s * j / n, ny = P.y + gy / gd * s * j / n; if (R ? nx < R.fx0 + 10 || nx > R.fx1 - 10 || ny < R.fy0 + 10 || ny > R.fy1 - 8 : islSol(M, nx, ny) === 2) break; x = nx; y = ny; }
  return { x: x, y: y };
}
function brGzNew(B, t, mv, ax, ay) { // a move's patch lands
  const P = t.poke, K = BR_GZ[mv.z], q = brGzAt(B, t, mv, ax, ay), L = B.gz; for (let i = 0; i < L.length; i++) if (L[i].own === t && L[i].k === mv.z) brGzOff(L[i]); // (its last one of the sort dies down)
  if (L.length >= BR_GZ_MAX) L.shift();
  const G = { k: mv.z, x: q.x, y: q.y, r: K.r, t: 0, T: K.T, own: t, P: P, mv: mv, room: t.room || null, in: new Map(), rl: null, sp: null }; L.push(G);
  if (mv.t === T_WATER) brGzDouse(B, t, mv.t, G.x, G.y, G.r * 0.5); // (a whirlpool where a fire burns)
  if (brNear(B, G.x, G.y)) brGzLook(B, G);
  if (t.self && mv.z === 'smoke' && !B.tipSmoke) { B.tipSmoke = true; brTip(B, 'In your smoke no one more than a few steps away can see or aim at you. Attacking gives you away for a second', 2, '', 300); }
  return G;
}
function brGzOff(G) { if (G.T > G.t + BR_GZ_END) G.T = G.t + BR_GZ_END; } // it dies down
function brGzOn(G, b, m) { return (b.x - G.x) * (b.x - G.x) + (b.y - G.y) * (b.y - G.y) <= (G.r + (m || 0)) * (G.r + (m || 0)); } // are b's feet in it (m: that much past its rim)?
function brGzDouse(B, t, ty, x, y, r) { // t's Water move puts out a fire it reaches, a Flying one clears smoke and gas: never its user's own
  if (ty !== T_WATER && ty !== 2) return; const L = B.gz, R = t.room || null;
  for (let i = 0; i < L.length; i++) { const G = L[i]; if (G.own === t || G.room !== R || G.T <= G.t + BR_GZ_END || (ty === 2 ? G.k !== 'smoke' && G.k !== 'gas' : G.k !== 'fire')) continue; const d = G.r * 0.7 + r; if ((G.x - x) * (G.x - x) + (G.y - y) * (G.y - y) > d * d) continue;
    brGzOff(G); if (brNear(B, G.x, G.y)) { brTxt(B, G.x, G.y - 30, ty === 2 ? 'BLOWN AWAY!' : 'PUT OUT!', '#9fe0ff', true, G.y); emit(ty === 2 ? 'wind' : 'water', G.x, G.y, G.r * 0.6, 12, { spd: 2.4, up: 1.4, life: 20, s: 3 }); } }
}
function brTruce(B, src, o) { // a rival's patch, or its seed, lets you be while it may not pick a fight with you (your first half minute on the ground, and its mercy once it has beaten your Pokemon), unless you have hit it since: brStep's rules for whom it goes at
  if (!o.hum || src.wild) return false; const h = src.hurtBy ? src.hurtBy[brIx(B, o)] : undefined;
  return brMercy(B, src, o) || (B.t - (o.landT || 0) < BR_FRESH && !(h > B.t - 900)); }
function brGzTick(B) { // the patches, once a tick: who is in them, and what it does to them
  const L = B.gz, M = B.map; for (let i = L.length - 1; i >= 0; i--) { const G = L[i]; if (++G.t >= G.T || (G.room && G.room.dead)) { L.splice(i, 1); continue; }
    if (!G.own.alive) brGzOff(G); if (G.T - G.t <= BR_GZ_END) continue; // (it dies down once whoever laid it is out)
    const K = BR_GZ[G.k], src = G.own, near = brNear(B, G.x, G.y); if (near) brGzDust(B, G); if (G.k === 'fate') { brFate(B, G, near); continue; }
    for (let j = 0; j < B.all.length; j++) { const o = B.all[j]; if (!o.alive || o.sky || o.cap || (o.wild && !o.awake) || (o.room || null) !== G.room) continue; const D = o.poke, up = !!D && D.hp > 0;
      if (G.k === 'smoke') { if (brGzOn(G, o.wild ? D : o, -10)) o.smk = B.t; continue; } // (from 10 px in: at the very rim you still show)
      if (o.net || o === src || (o.wild && src.wild) || o.rollT > 0 || o.ride || (!o.wild && o.shieldT > B.t) || brTruce(B, src, o)) continue; // (a roll, a saddle and a Center's mat keep you out of it)
      if (K.pull && !o.wild && !src.wild && brGzOn(G, o)) { o.gzS = o.gzT === B.t ? Math.min(o.gzS, K.sp) : K.sp; o.gzT = B.t; brGzPull(G, o, K.pull, islMove, M); } // (a wild one's leaves trainers be, as its blows do)
      const b = up ? D : !o.wild && !src.wild && !(o.sendT > 0) ? o : null; if (!b) continue; let n = G.in.get(b) || 0;
      if (!brGzOn(G, b)) { if (n) { if (n > 3) G.in.set(b, n - 3); else G.in.delete(b); } continue; }
      if (up && (D.z > 6 || D.evo || (D.act && D.act.k === 'burrow'))) continue; // up in the air, underground or evolving
      if (up && K.pull && !o.raid && !brHovers(D)) { D.gzT = B.t; if (o.wild && !D.act) brGzPull(G, D, K.pull, o.aqua ? islMoveA : islMove, M); }
      if (up && D.guard > 0) { if (B.t % 40 === 0) brTxt(B, D.x, D.y - 42, 'BLOCKED', '#bfe6fa', false, D.y); continue; }
      G.in.set(b, ++n);
      if (G.k === 'gas') { if (n === BR_GZ_PSN && up) { brGzFight(B, src, o); if (o.wild && !src.wild) brWildRile(B, o, src, 600); brStatus(B, D, 5, src); if (!o.wild) brHurtBy(B, o, src, G.P); } }
      else if (n >= BR_GZ_T0 && (n - BR_GZ_T0) % BR_GZ_DT === 0) brGzBite(B, G, o, up, n === BR_GZ_T0);
      if (o.self && n === 1 && !B.tipGz) { B.tipGz = true; brTip(B, (G.k === 'fire' ? 'Fire on the ground burns your Pokémon' : G.k === 'gas' ? 'This cloud poisons your Pokémon' : 'This drags you to its middle') + ': walk out of it, or ' + brKey(B, 'roll (Space)', 'roll (A)', 'tap DODGE'), 2, '', 260); } } }
}
function brGzPull(G, b, k, mv, M) { const dx = G.x - b.x, dy = G.y - b.y, d = Math.hypot(dx, dy); if (d > 6) mv(M, b, dx / d * k, dy / d * k); } // a step toward its middle
function brGzFight(B, src, o) { if (!src.wild) { src.fightT = B.t; if (!o.wild) src.pvpT = o.pvpT = B.t; } if (!o.wild) o.fightT = B.t; } // both are in a fight now, as after a hit
function brGzBite(B, G, o, mon, first) { const src = G.own, D = o.poke, r = brDmg(G.P, G.mv, BR_GZ_F, mon ? D : null); // one bite: a small hit of the move's own type
  if (r.e === 0) { if (first) brTxt(B, D.x, D.y - 42, 'NO EFFECT', '#c5cde4', false, D.y); return; }
  const b = mon ? D : o; if (brNear(B, b.x, b.y)) { emit(G.k === 'fire' ? 'fire' : G.k === 'whirl' ? 'water' : 'dust', b.x, b.y, 8, 5, G.k === 'fire' ? { spd: 0.8, up: 1.6, life: 20, s: 4, ty: T_FIRE } : { spd: 1.4, up: 1.6, life: 18, s: 3 }); brHitSnd(B, b, null, r.e < 1 ? 'weak' : 'hit', 20); }
  brNip(B, src, G.P, o, mon, Math.max(1, Math.round(r.v * (src.wild && !o.wild ? (src.raid ? brRaidDmg(src) : BR_WILD_DMG) : 1))), !mon ? '#ff7070' : r.e > 1 ? '#ffd23f' : r.e < 1 ? '#aeb8d4' : '#ffffff', first); }
function brNip(B, src, A, o, mon, v, c, first) { // a hurt that is no blow (a patch's bite, a grip's squeeze, a seed's sap): it moves nobody and never counts as from behind, and it leaves a wild Pokemon its last HP, so that can still be caught. first: it counts as a hit, not as a hurt that goes on (brHurtBy). Returns the HP it took
  brGzFight(B, src, o); const D = o.poke;
  if (!mon) { v = Math.min(v, BR_TR_ONE); o.hp = Math.max(0, o.hp - v); o.hit = 6; brTxt(B, o.x, o.y - 40, String(v), c, false, o.y); if (RN) rnNipOut(B, src, o, mon, v, c, first ? 1 : 0); brHurtBy(B, o, src, first ? A : null, !first); if (o.self) B.shake = Math.min(14, B.shake + 2); if (o.hp <= 0) brElim(B, o, src); return v; }
  const h0 = D.hp; D.hp = Math.max(o.wild && !o.raid ? 1 : 0, h0 - v); v = h0 - D.hp; if (v <= 0) return 0; D.hit = 6; D.nap = 0; brTxt(B, D.x, D.y - 36, String(v), c, false, D.y); if (RN) rnNipOut(B, src, o, mon, v, c, first ? 1 : 0);
  if (!o.wild) brHurtBy(B, o, src, first ? A : null, !first);
  else if (!src.wild) { const i = src._i !== undefined ? src._i : (src._i = B.tr.indexOf(src)); o.dmg = o.dmg || {}; o.dmg[i] = (o.dmg[i] || 0) + v; o.dmgAll = (o.dmgAll || 0) + v; brWildRile(B, o, src, 600); brRaidDown(B, o); }
  if (D.hp <= 0) brFaint(B, o, src); return v; }
function brHoldSay(B, D, mine) { brTxt(B, D.x, D.y - 68, 'HOLDING ON!', '#ffd23f', true, D.y); if (mine && !B.tipHold) { B.tipHold = true; brTip(B, D.m.name + ' is holding on: ' + brKey(B, 'throw a ball now (G)', 'throw a ball now (D-pad up)', 'tap a Poké Ball in your bag now') + '. Hit it again to knock it out', 2, '', 600); } }
function brRaidDown(B, w) { const D = w.poke; if (!w.raid || w.downed || D.hp > D.mhp * 0.3) return; w.downed = 1; brRaidDownSay(B, w); } // a boss can only be caught once it is down
function brRaidDownSay(B, w) { const D = w.poke; if (brNear(B, D.x, D.y)) { cry(brVo(D), 0.8, 0.5); brTxt(B, D.x, D.y - 74, "IT'S DOWN — THROW A BALL!", '#ffd23f', true, D.y); } B.feed.push({ msg: 'The raid Pokémon is down: throw a ball!', col: '#ffd23f', life: 300 }); }
function brHid(B, o, x, y) { return o.smk >= B.t - 1 && !(o.showT > B.t) && (o.x - x) * (o.x - x) + (o.y - y) * (o.y - y) > BR_SM_SEE * BR_SM_SEE; } // is o out of sight in smoke, for eyes at (x, y)? Not from close by, nor just after it attacked
function brUnseen(B, o) { const s = B.self; return B.gz.length > 0 && o !== s && s.alive && brHid(B, o, s.x, s.y); } // is o hidden from you on screen: no body, no name, not on the maps? Once you are out you see everyone
function brGzOut(B, t) { // a rival caught in a patch: after a moment to notice it walks straight out, maybe rolling once. True while it is on its way
  const L = B.gz, P = t.poke, nt = 8 + 8 * brTdf(t, 2); let G = null;
  for (let i = 0; i < L.length && !G; i++) { const g = L[i]; if (g.k === 'smoke' || g.own === t || g.room !== (t.room || null) || g.T - g.t <= BR_GZ_END + 6) continue; if (Math.max(g.in.get(t) || 0, P ? g.in.get(P) || 0 : 0) >= nt && brGzOn(g, t, 34)) G = g; }
  return !!G && brRunOut(B, t, G, 'patch');
}
function brRunOut(B, t, G, why) { // it runs straight away from the middle of G (a patch, or a blast about to go off), maybe rolling once
  let dx = t.x - G.x, dy = t.y - G.y, d = Math.hypot(dx, dy); if (d < 8) { dx = t.destX - G.x; dy = t.destY - G.y; d = Math.hypot(dx, dy); if (d < 8) { dx = 1; dy = 0; d = 1; } } const ux = dx / d, uy = dy / d;
  if (!G.rl) G.rl = new Set(); if (!G.rl.has(t)) { G.rl.add(t); if (t.rollCd <= 0 && Math.random() < 0.2 + brTdf(t, 1)) { brRoll(t, ux, uy); return true; } }
  const sp = 1.74 * brSpd(t), ox = t.x, oy = t.y; if (brTrMove(B.map, t, ux * sp, uy * sp)) brTrMove(B.map, t, -uy * sp, ux * sp); // (a wall in the way: along it)
  t.vx = t.x - ox; t.vy = t.y - oy; const l = Math.hypot(t.vx, t.vy); if (l > 0.1) { t.fx = t.vx / l; t.fy = t.vy / l; } if (Math.abs(t.vx) > Math.abs(t.vy)) t.dir = t.vx > 0 ? 2 : 6; else t.dir = t.vy > 0 ? 0 : 4; t.step++; t.why = why; return true;
}
function brGzSteer(B, t, ux, uy) { // on its way somewhere, a rival (but a Rookie) goes round a patch it isn't in, not through it
  if (t.tier === 0 || t.ride) return null; const L = B.gz;
  for (let i = 0; i < L.length; i++) { const G = L[i]; if (G.k === 'smoke' || G.own === t || G.room !== (t.room || null) || G.t < 12 || (G.k === 'fate' ? G.t > BR_FATE_T : G.T - G.t < 40)) continue; const dx = t.x - G.x, dy = t.y - G.y, d = Math.hypot(dx, dy); if (d < G.r || d > G.r + 40) continue;
    const nx = dx / d, ny = dy / d, k = ux * nx + uy * ny; if (k >= 0) continue; let vx = ux - k * nx, vy = uy - k * ny; const l = Math.hypot(vx, vy); if (l < 0.15) { vx = -ny; vy = nx; } else { vx /= l; vy /= l; } return [vx, vy]; } // (along its rim, the way it was leaning)
  return null; }
function brGzHas(B, t, z) { for (let i = 0; i < B.gz.length; i++) { const G = B.gz[i]; if (G.own === t && G.k === z && G.T - G.t > 50) return true; } return false; } // has t one of these lying about?
function brGzWant(B, t, foe, D, mv, dd) { // how much a rival's or a wild one's Pokemon wants to lay this patch now (0: not at all)
  if (brGzHas(B, t, mv.z)) return 0; const P = t.poke;
  if (mv.z === 'smoke') return !t.wild && !foe.wild && dd < 300 && P.hp < P.mhp * 0.45 ? 150 : 0; // (hurt, and a trainer is close: it hides)
  if (dd > mv.q.reach + mv.q.r * 0.4) return 0;
  if (mv.z === 'gas') return D && !D.st && D.m.ty.every(function (x) { return STIMM[5].indexOf(x) < 0; }) ? 50 : 0;
  return (mv.wo || mv.p * 1.5) * (D ? typeMul(mv.t, D.m) : 1) * (P.m.ty.indexOf(mv.t) >= 0 ? 1.3 : 1); }
// a hold (Wrap, Bind, Clamp): a close blow, and then a grip on whoever it caught, squeezing it every half second for 2.5 s. The one held
// can still attack, but can't be called back or run; its trainer's roll shakes the grip off, and so does a hard hit on the one holding
function brGripped(D) { const g = D && D.grip; return g && BR && D.hp > 0 && g.P.hp > 0 && g.P.act && g.P.act.k === 'hold' && g.P.act.D === D && BR.t - g.P.act.tk < 3 ? g : null; } // who has D in its grip, if anyone (only while that one's hold goes on, so whatever stops its move, or puts it away, frees D)
function brMidMv(O) { return !!(O.cast || (O.act && O.act.k !== 'hold')); } // in the middle of a move that calling it back would cut short (its own hold simply lets go)
function brUnhold(B, P, say, on, q) { const A = P.act; if (!A || A.k !== 'hold') return; P.act = null; A.D.grip = null; if (RN && !q) rnUnhold(B, P, A, say, on); const Q = on ? P : A.D; if (say && brNear(B, Q.x, Q.y)) brTxt(B, Q.x, Q.y - 52, say, '#9fe0ff', !!(A.o.self || A.by.self), Q.y); }
function brGrab(B, t, mv) { // the dart has come in: the blow, and the nearest Pokemon it landed on is held (not a raid boss, nor one in the saddle)
  const P = t.poke, a = Math.atan2(P.fy, P.fx); brStrike(B, t, mv, 1); if (!t.alive || P.hp <= 0) return; let b = null, bd = 1e9;
  for (let i = 0; i < B.all.length; i++) { const o = B.all[i], D = o.poke; if (o === t || !o.alive || o.raid || (o.wild && t.wild) || o.cap || o.ride || o.sky || !D || D.hp <= 0 || D.hit !== 8 || D.evo || D.z > 6 || brGripped(D) || (o.room || null) !== (t.room || null)) continue; // (hit is 8 only on the tick a blow lands)
    const d = (D.x - P.x) * (D.x - P.x) + (D.y - P.y) * (D.y - P.y); if (d < bd && brIn(P.x + P.fx * 8, P.y + P.fy * 8, mv.q.range + BR_PR, a, 1.15, D.x, D.y)) { bd = d; b = o; } }
  if (b) { brTake(B, t, b, mv); if (RN) rnGrab(B, t, b, mv); }
}
function brTake(B, t, b, mv) { // t's Pokemon has b's in its grip
  const P = t.poke, D = b.poke, dx = P.x - D.x, dy = P.y - D.y, d = Math.hypot(dx, dy) || 1;
  P.act = { k: 'hold', mv: mv, by: t, o: b, D: D, t: 0, ux: d > 2 ? dx / d : 1, uy: d > 2 ? dy / d : 0, sq: -99, tk: B.t }; D.grip = { P: P, by: t, t0: B.t, rt: B.t + Math.round((26 + 26 * brTdf(b, 2)) * (0.8 + Math.random() * 0.4)) }; // (t0: when it began, for the coils; rt: when a rival thinks of rolling)
  brTxt(B, D.x, D.y - 56, 'HELD!', '#ffe08a', !!(b.self || t.self), D.y);
  if (b.self && !B.tipHeld) { B.tipHeld = true; brTip(B, D.m.name + ' is held and squeezed: ' + brKey(B, 'roll (Space)', 'roll (A)', 'tap DODGE') + ' to shake it off', 2, '', 220); }
}
function brHoldAct(B, t, P, A) { // the grip goes on
  const o = A.o, D = A.D, q = A.mv.q; A.tk = B.t;
  if (!o.alive || o.cap || o.poke !== D || D.hp <= 0 || D.evo || D.z > 6 || (D.act && D.act.k === 'burrow') || o.ride || (o.room || null) !== (t.room || null) || (!o.wild && o.shieldT > B.t) || A.t > q.T) return brUnhold(B, P);
  if (!o.wild && o.rollT > 0) return brUnhold(B, P, 'SHOOK IT OFF!');
  if (!t.wild && (t.x - P.x) * (t.x - P.x) + (t.y - P.y) * (t.y - P.y) > BR_HOLD_FAR * BR_HOLD_FAR) return brUnhold(B, P, 'LET GO', true); // (its trainer walked off)
  const dx = D.x + A.ux * 15 - P.x, dy = D.y + A.uy * 9 - P.y, d = Math.hypot(dx, dy); if (d > 0.5) { const s = Math.min(1, 7 / d); if (!brMonMove(B.map, P, dx * s, dy * s) && d > 60) return brUnhold(B, P); } // it keeps close beside it
  P.fx = -A.ux; P.fy = -A.uy; P.aimT = 10; A.t++;
  if (A.t % q.every === 0) { if (D.guard > 0) brTxt(B, D.x, D.y - 42, 'BLOCKED', '#bfe6fa', false, D.y); else { A.sq = B.t; brHitSnd(B, D, null, 'weak', 20); if (!o.net) brNip(B, t, P, o, true, Math.max(1, Math.round(D.mhp / (D.hpx || 1) / 12)), '#ffe08a', false); } }
}
// a rampage (Thrash, Outrage, Petal Dance): four blows half a second apart, each with a lunge; you turn it with your aim, and then it is confused
function brRageAim(B, t, P, A) { if (t.net) { if (!(A.nt > B.t - 20)) A.go = 30; return; } let a = null; if (t.self) a = brAimPt(B, t, -1); else { const f = t.wild ? t.foe : t.aimAt; if (f && f.alive && !f.cap && !f.sky && (f.room || null) === (t.room || null) && !brHid(B, f, P.x, P.y)) a = brTgtPt(f); }
  A.go = 30; if (a) { const dx = a.x - P.x, dy = a.y - (P.y - 12), d = Math.hypot(dx, dy) || 1; A.ux = dx / d; A.uy = dy / d; A.go = clamp(d - 22, 0, BR_RAGE_GO); } if (RN) rnEmit(['ra', rnId(t), Math.round(A.ux * 1000) / 1000, Math.round(A.uy * 1000) / 1000, Math.round(A.go)], P.x, P.y); }
function brRageAct(B, t, P, A) {
  const q = A.mv.q, s = A.t % q.gap, near = brNear(B, P.x, P.y); if (!s && A.t && t.self && !RN) brRageAim(B, t, P, A); else if (s === q.gap - 12 && (!t.self || RN)) brRageAim(B, t, P, A); // (another's turns to you 12 ticks before it lunges, and shows it: brTell. So each of its blows gives you 1/3 s, as the first does)
  if (!s && t.self && !A.mv.ring) { P.cutT = 8 + BR_CUT_T; P.cutA = Math.atan2(A.uy, A.ux); P.cutR = q.range + 8; } // (your own cuts down shots, as a close blow of yours does)
  if (s < 8) { if (A.go > 0) { const k = Math.min(A.go, 6); A.go -= k; brMonMove(B.map, P, A.ux * k, A.uy * k); if (near && s % 2 === 0) emit('dust', P.x, P.y, 3, 1, { spd: 0.6, life: 16, s: 4 }); } }
  if (s < 9) { P.fx = A.ux; P.fy = A.uy; P.aimT = 20; }
  if (s === 8) { A.bT = B.t; if (A.mv.ring) { brArea(B, t, A.mv, BR_RAGE_FR, P.x, P.y, A.mv.ring, 0, 0); if (near) { const o = { ty: A.mv.t, x: P.x, y: P.y, r: A.mv.ring, d: P.dex, k: 'nova', mn: A.mv.n }; if (!xNova(o) && !dfxNova(o)) novaFx(o); brMvSnd('swing', A.mv); } } else brStrike(B, t, A.mv, BR_RAGE_F);
    if (t.self) B.shake = Math.min(14, B.shake + 3);
    if (P.act === A && --A.n <= 0) { P.act = null; if (P.hp > 0 && !t.net) { brConfuse(B, P, null); if (t.self && P.conf > 0 && !B.tipRage) { B.tipRage = true; brTip(B, 'A rampage leaves ' + P.m.name + ' confused for a few seconds: ' + brKey(B, 'switch it out (Q or E)', 'switch it out (LB or RB)', 'switch it out') + ' to clear its head', 2, '', 260); } } return; } }
  A.t++;
}
// Moves that take their time (since 1.125.0). A charge (Solar Beam, Skull Bash, Sky Attack) follows its aim while it builds and holds its line for
// the last moment, so it can be stepped out of; Self-Destruct and Explosion charge too, and then whoever used them is down
const BR_CHG_FIX = 21, BR_FATE_T = 120, BR_RL_F = [1, 1.5, 2, 2.6, 3.3], BR_MAG = [[5, 10], [10, 30], [20, 50], [30, 70], [20, 90], [10, 110], [5, 150]]; // ticks a charge is fixed before it goes off; when a foretold blow lands; each roll's strength; Magnitude 4 to 10: how many in a hundred, and its power
function brCastF(B, t, P, mv) { // how hard this use of a move goes, as a share of its power
  if (mv.boom) return mv.boom * (t.wild ? 0.7 : 1); if (mv.fc) return [1, 1.5, 2][P.fcT > B.t ? P.fcN : 0]; if (!mv.mag) return 1;
  let q = Math.random() * 100, i = 0; while (i < 6 && (q -= BR_MAG[i][0]) >= 0) i++; return BR_MAG[i][1] / mv.p;
}
function brChgArt(P, C) { dfxCast(C.mv, P.x, P.y, Math.atan2(P.fy, P.fx), function () { return P.hp > 0 && P.cast === C ? { x: P.x, y: P.y - P.z } : null; }, -12, P.dex); }
function brCastFx(B, t, C) { // a move begins, on or near your screen: its sound, the word over it, what a charge looks like
  const P = t.poke, mv = C.mv;
  if (mv.mag) { const i = Math.max(0, BR_MAG.findIndex(function (m) { return Math.abs(m[1] / mv.p - C.f) < 0.02; })); brTxt(B, P.x, P.y - 56, 'MAGNITUDE ' + (i + 4) + '!', i > 4 ? '#ffd23f' : '#f0d8a8', i > 3, P.y); }
  if (mv.fc && C.f > 1) brTxt(B, P.x, P.y - 54, '×' + C.f, '#d6f08a', C.f >= 2, P.y);
  if (!mv.chg) { if (mv.k === 'beam' || mv.k === 'nova') sfx('charge'); return; }
  { const id = P.mv[C.mi]; brMfxWant([id]); msndWantMv([id]); } // (its art and sound are here by the time it goes off)
  brChgArt(P, C); if (!msndPlay(mv.n, 'chg')) sfx('charge'); if (!mv.boom) return;
  brTxt(B, P.x, P.y - 58, "IT'S ABOUT TO BLOW!", '#ff8a5a', true, P.y);
  if (!t.self && !B.tipBoom && brOnScr(B, P.x, P.y, 0)) { B.tipBoom = true; brTip(B, P.m.name + ' is about to blow up: get out of its ring, or ' + brKey(B, 'roll (Space)', 'roll (A)', 'tap DODGE') + ' as it goes off' + (t.wild ? '. A ball stops it' : ''), 2, '', 220); }
}
function brChg(B, t, P, C) { // a charge goes on, a tick at a time
  const mv = C.mv, k = C.t0 - C.t; if (!(t.showT > B.t + 20)) t.showT = B.t + 20; if (mv.rp && k && k % mv.rp === 0 && C.t > 8 && brNear(B, P.x, P.y)) brChgArt(P, C); if (mv.boom) { B.boomT = B.t; return; }
  if (t.net) { if (C.nx !== undefined) { const e = C.t < 4 ? 1 : 0.3; C.ax += (C.nx - C.ax) * e; C.ay += (C.ny - C.ay) * e; } }
  else if (!C.cnf && C.t > (t.self && !RN ? 12 : BR_CHG_FIX)) { // (a confused one goes where its aim wandered)
    let a = null;
    if (t.self) { const D = held.drag, l = D && D.on && D.i === C.mi ? Math.hypot(D.dx, D.dy) : 0; if (l >= 22) { const s = B.sa || 0, c = Math.cos(s), n = Math.sin(s), x = D.dx / l, y = D.dy / l; C.dir = { x: c * x + n * y, y: c * y - n * x, f: clamp((l - 22) / 60, 0.2, 1) }; }
      a = C.dir && !(useMouse && mouseAim) && !held.padAim ? brAimDir(B, t, C.mi, C.dir) : brAimPt(B, t, C.mi); }
    else { const f = t.wild ? t.foe : t.aimAt; if (f && f.alive && !f.cap && !f.sky && (f.room || null) === (t.room || null) && !brHid(B, f, P.x, P.y)) { const p = brTgtPt(f); if (C.ox === undefined) { C.ox = C.ax - p.x; C.oy = C.ay - p.y; } a = { x: p.x + C.ox, y: p.y + C.oy }; } } // (its first aim's error stays with it)
    if (a) { C.ax = a.x; C.ay = a.y; }
    if (RN && (k % 8 === 0 || C.t === BR_CHG_FIX + 1) && (C.ex === undefined || Math.abs(C.ax - C.ex) + Math.abs(C.ay - C.ey) > 2)) { C.ex = C.ax; C.ey = C.ay; rnEmit(['cq', rnId(t), Math.round(C.ax), Math.round(C.ay)], P.x, P.y); }
  }
  const dx = C.ax - P.x, dy = C.ay - (P.y - 12), d = Math.hypot(dx, dy); if (d > 1) { P.fx = dx / d; P.fy = dy / d; } P.aimT = 40;
}
function brCanStop(P, i) { const C = P.cast; return !!C && !!C.mv.boom && C.mi === i && C.t0 - C.t > 20 && C.t > 6; } // yours is about to blow up, and the same move again calls it off (not in its first third of a second: a double tap)
function brChgStop(B, t) { const P = t.poke, C = P.cast; P.cast = null; P.gcd = P.gcd0 = 30; P.cds[C.mi] = 120; if (brNear(B, P.x, P.y)) { brTxt(B, P.x, P.y - 54, 'STOPPED', '#9fe0ff', !!t.self, P.y); if (t.self) sfx('unlock'); } if (RN && !t.net) rnEmit(['cx', rnId(t)], P.x, P.y); } // it thinks better of blowing up
function brBlewUp(B, t) { // a Self-Destruct or an Explosion was the last thing it did (another machine's says so itself)
  const P = t.poke; if (t.net || !P || P.hp <= 0) return; if (!t.wild) { brFaint(B, t, null, 1); return; }
  let by = null, m = 0; if (t.dmg) for (const k in t.dmg) { const o = B.tr[k]; if (o && o.alive && t.dmg[k] > m) { m = t.dmg[k]; by = o; } } brWildDown(B, t, by); t.gone = -5; // (the experience goes to whoever had hurt it most)
}
function brBoomWant(t, foe, D, dd, mv) { // would it rather blow up? A wild one badly hurt, now and then; a rival's as a last resort against another trainer, with someone else to send out
  const P = t.poke; if (t.raid || !D || foe.wild || dd > mv.q.r * (t.wild ? 0.6 : 0.7) || P.hp > P.mhp * (t.wild ? 0.35 : 0.3) || (!t.wild && !t.party.some(function (p) { return p !== P && p.hp > 0; }))) return false;
  if (P.bmW === undefined) P.bmW = Math.random() < (t.wild ? 0.35 : 0.5); return P.bmW; // (made up its mind once)
}
function brBoomPlan(B, t) { // a rival's hurt Pokemon that means to blow up: it stays in and goes at the trainer it is fighting, where another would run or be called back. The move, or null
  const P = t.poke, f = t.aimAt, i = P && P.hp > 0 && f && f.alive && !f.wild && !f.sky && (f.room || null) === (t.room || null) ? P.mv.findIndex(function (id) { return BRM[id].boom; }) : -1; if (i < 0 || P.cds[i] > 0) return null;
  const q = brTgtPt(f); return Math.hypot(q.x - P.x, q.y - P.y) < 300 && brBoomWant(t, f, f.poke && f.poke.hp > 0 ? f.poke : null, 0, BRM[P.mv[i]]) ? BRM[P.mv[i]] : null;
}
function brBoomOut(B, t) { // a rival by a Pokemon that is about to blow up: after a moment to notice, it runs out of the ring
  const P = t.poke, up = P && P.hp > 0;
  for (let i = 0; i < B.all.length; i++) { const o = B.all[i], Q = o.poke, C = Q && Q.hp > 0 ? Q.cast : null; if (o === t || !o.alive || !C || !C.mv.boom || (o.wild && !up) || (o.room || null) !== (t.room || null) || C.t0 - C.t < 8 + 10 * brTdf(t, 2)) continue;
    const R = C.mv.q.r + 26, d2 = Math.min((t.x - Q.x) * (t.x - Q.x) + (t.y - Q.y) * (t.y - Q.y), up ? (P.x - Q.x) * (P.x - Q.x) + (P.y - Q.y) * (P.y - Q.y) : 1e9); if (d2 <= R * R) return brRunOut(B, t, { x: Q.x, y: Q.y, rl: C.rl || (C.rl = new Set()) }, 'blast'); }
  return false;
}
// Rollout: it rolls right through whoever is in its way, and again while it hits someone, each time harder; you turn it between rolls
function brRlArt(P, A) { const M = MFX[A.mv.n]; if (M && M.a && mfxOn()) dfxPlay(M.a, P.x, P.y, Math.atan2(A.uy, A.ux), { fol: brFol(P), oy: -10 }); }
function brRlAim(B, t, P, A) { // which way the next roll goes
  let a = null; if (t.self) a = brAimPt(B, t, -1); else { const f = t.wild ? t.foe : t.aimAt; if (f && f.alive && !f.cap && !f.sky && (f.room || null) === (t.room || null) && !brHid(B, f, P.x, P.y)) a = brTgtPt(f); }
  A.nx = A.ux; A.ny = A.uy; if (a) { const dx = a.x - P.x, dy = a.y - (P.y - 12), d = Math.hypot(dx, dy) || 1; A.nx = dx / d; A.ny = dy / d; } if (RN) rnEmit(['ra', rnId(t), Math.round(A.nx * 1000) / 1000, Math.round(A.ny * 1000) / 1000, A.n], P.x, P.y);
}
function brRlAct(B, t, P, A) {
  const q = A.mv.q, near = brNear(B, P.x, P.y);
  if (A.t < q.t) { let wall = false; for (let s = 0; s < 3 && !wall; s++) wall = !brMonMove(B.map, P, A.ux * q.spd / 3, A.uy * q.spd / 3); P.fx = A.ux; P.fy = A.uy; P.aimT = 20;
    const f = BR_RL_F[Math.min(A.n, 4)], bx = P.x - A.ux * 30, by = P.y - A.uy * 30;
    for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (o === t || !o.alive || o.cap || (o.wild && t.wild)) continue; const D = o.poke, up = !!D && D.hp > 0, ly = brLy(o);
      if (up && A.hit.indexOf(o) < 0 && (D.x - P.x) * (D.x - P.x) + (D.y - ly - P.y) * (D.y - ly - P.y) < 26 * 26) { const g = D.guard > 0; if (brHit(B, t, A.mv, f, o, true, bx, by)) { A.hit.push(o); if (!g) A.got = 1; if (brNear(B, D.x, D.y)) brImp({ ty: A.mv.t, x: D.x, y: D.y - 14 - ly, vx: A.ux, vy: A.uy, big: true, pw: A.mv.p * f, d: P.dex, mn: A.mv.n, br: 1 }); if (t.self || o.self) B.shake = Math.min(14, B.shake + 3 + A.n); } }
      else if (A.hitT.indexOf(o) < 0 && (o.x - P.x) * (o.x - P.x) + (o.y - ly - P.y) * (o.y - ly - P.y) < 22 * 22 && brHit(B, t, A.mv, f, o, false, bx, by)) { A.hitT.push(o); if (!up && !(o.sendT > 0)) A.got = 1; } } // (a stagger does not keep it rolling)
    if (near && A.t % 2 === 0) emit('dust', P.x, P.y, 2, 1, { spd: 0.8, life: 16, s: 4 }); if (P.act !== A) return; A.t = wall ? q.t : A.t + 1; if (A.t < q.t || t.net) return; // (another machine's says itself whether it rolls on: 'ra')
    if (!A.got || A.n + 1 >= q.n || (!t.wild && (t.x - P.x) * (t.x - P.x) + (t.y - P.y) * (t.y - P.y) > 320 * 320)) { P.act = null; return; } A.n++; if (!t.self || RN) brRlAim(B, t, P, A); return; } // (another's turns to you now and shows it, 1/3 s before it rolls: brTell)
  if (++A.t < q.t + q.gap) return; if (t.net) { if (!(A.nn > A.n)) { if (A.t > q.t + q.gap + 40) P.act = null; return; } A.n = A.nn; } else if (t.self && !RN) brRlAim(B, t, P, A);
  A.ux = A.nx; A.uy = A.ny; A.t = 0; A.hit = []; A.hitT = []; A.got = 0; if (near) { brMvSnd('dash', A.mv); brRlArt(P, A); brTxt(B, P.x, P.y - 52, '×' + BR_RL_F[Math.min(A.n, 4)], '#ffe08a', A.n > 2, P.y); }
}
function brRlC(B, t, P, A) { // the next roll, as a wind-up brTell can mark
  const q = A.mv.q, s = A.t - q.t; if (s < 0 || (t.net && !(A.nn > A.n))) return null; let x = A.nx, y = A.ny; if (t.self && !RN) { const a = brAimPt(B, t, -1), dx = a.x - P.x, dy = a.y - (P.y - 12), d = Math.hypot(dx, dy) || 1; x = dx / d; y = dy / d; } if (x === undefined) return null;
  return { mv: A.mv, t: Math.max(0, q.gap - s), t0: q.gap, ax: P.x + x * 110, ay: P.y - 12 + y * 110 };
}
function brFate(B, G, near) { // Future Sight: who stands in its ring (so a rival can walk out: brGzOut), and then the blow, on everyone still there
  const src = G.own, hit = G.t === BR_FATE_T; if (G.t > BR_FATE_T) return;
  for (let j = 0; j < B.all.length; j++) { const o = B.all[j]; if (o === src || !o.alive || o.sky || o.cap || (o.wild && src.wild) || (o.room || null) !== G.room) continue; const D = o.poke, up = !!D && D.hp > 0, on = up && brGzOn(G, D), onT = !o.wild && brGzOn(G, o);
    if (!hit) { if (on) G.in.set(D, (G.in.get(D) || 0) + 1); else G.in.delete(D); if (onT) G.in.set(o, (G.in.get(o) || 0) + 1); else G.in.delete(o);
      if (o.self && (on || (onT && !src.wild)) && !B.tipFate) { B.tipFate = true; brTip(B, 'A blow is about to come down on this ring: walk out of it, or ' + brKey(B, 'roll (Space)', 'roll (A)', 'tap DODGE') + ' as it lands', 2, '', 240); } continue; }
    if (brTruce(B, src, o)) continue; if (on) brHit(B, src, G.mv, 1, o, true, D.x + D.fx * 20, D.y + D.fy * 20, G.P); if (up && D.hp <= 0) continue; if (onT && !src.wild) brHit(B, src, G.mv, 1, o, false, o.x + o.fx * 20, o.y + o.fy * 20, G.P); } // (from the front: it never counts as from behind)
  if (hit && near) { const M = MFX[G.mv.n], o = { ty: G.mv.t, x: G.x, y: G.y, r: G.r, d: G.P.dex, k: 'nova', mn: G.mv.n }; if (!dfxNova(o)) novaFx(o); if (M && M.h && mfxOn()) dfxScatter(M.h, G.x, G.y - 10, G.r); brMvSnd('boom', G.mv); gsAdd(G.x, G.y, G.r * 1.25 + 24, 3.5); light(G.x, G.y, G.r * 1.6, TRGB[G.mv.t], 0.5); brScar(B, scarKind(G.mv.t), G.x, G.y, G.r * 0.5); }
}
function brOwnTell(P) { return !!((P.cast && P.cast.mv.chg) || (P.act && P.act.k === 'roll')); } // which of your own moves are marked on the ground too
function brBoomWash(C) { const k = 1 - C.t / C.t0; return 'rgba(255,' + Math.round(120 - 60 * k) + ',40,' + (RMQ.matches ? 0.15 + 0.4 * k : (0.1 + 0.55 * k) * (0.5 + 0.5 * Math.sin(k * k * 30))).toFixed(2) + ')'; } // it glows, faster and faster
function brChgArc(B, P) { // under its feet: how far a charge has come, or how much of its rest is left
  const C = P.cast && P.cast.mv.chg ? P.cast : null, k = C ? 1 - C.t / C.t0 : (P.restT - B.t) / 110, g = P.big || 1; if (!(k > 0)) return; ctx.lineWidth = 3; ctx.globalAlpha = 0.35; ctx.strokeStyle = '#10182c'; ctx.beginPath(); ctx.ellipse(P.x, P.y + 1, 19 * g, 8 * g, 0, 0, 6.2832); ctx.stroke();
  ctx.globalAlpha = 0.95; ctx.strokeStyle = C ? (C.mv.boom ? '#ff7a3a' : TCOL[C.mv.t]) : '#8fa6c8'; ctx.beginPath(); ctx.ellipse(P.x, P.y + 1, 19 * g, 8 * g, 0, -1.5708, -1.5708 + 6.2832 * Math.min(1, k)); ctx.stroke(); ctx.globalAlpha = 1;
}
// Leech Seed: it saps the one it lands on every 2 s for 12 s, to whichever Pokemon its thrower has out
function brSeed(B, D, src) { if (D.hp <= 0 || D.seed) return; if (D.m.ty.indexOf(T_GRASS) >= 0) { brTxt(B, D.x, D.y - 42, 'NO EFFECT', '#c5cde4', false, D.y); return; } D.seed = { t: 0, src: src }; brTxt(B, D.x, D.y - 56, 'SEEDED', BR_SEED_C, true, D.y); }
function brSeedTick(B, t, D) { const S = D.seed, src = S.src, A = src.poke; if (!src.alive || src === t || ++S.t > BR_SEED_T) { D.seed = null; return; } if (S.t % 120 || (!t.wild && t.shieldT > B.t) || brTruce(B, src, t)) return;
  const v = brNip(B, src, A, t, true, Math.max(1, Math.round(D.mhp / (D.hpx || 1) / 16)), BR_SEED_C, false); if (v > 0 && A && A.hp > 0) { const h = Math.min(v, Math.max(1, Math.round(A.mhp / 16)), A.mhp - A.hp); if (h > 0) { if (src.net) rnHeal(B, src, h); else A.hp += h; brTxt(B, A.x, A.y - 40, '+' + h, '#6ae08a', false, A.y); } if (brNear(B, D.x, D.y)) B.fx.push({ k: 'sap', x: D.x, y: D.y - 12, P: A, life: 34, max: 34 }); } }
// How they look: a disc of ground, drawn at 2 px a pixel as the island is, and Mystery Dungeon's own flames, puffs and coils standing on it.
const gzD = {}, gzFi = {}, gzTi = {}, GZ_ART = { fire: 'Ember', gas: 'Smoke_Purple', smoke: 'Smoke_White' }, GZ_SMK = ['#656e7d', '#5e6675', '#6d7787'], GZ_BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const GZ_PAL = { fire: [0x2e1a14, 0x4a2415, 0x7a3312, 0xc65a16, 0xffb03a], sand: [0xf0dca4, 0xdcc082, 0xc4a160, 0xa68046, 0x846031, 0x5c401f], whirl: [0xe6f8ff, 0x9ad6f8, 0x5cb0ee, 0x3c88d8, 0x2a64b6, 0x1b4690], gas: [0xc58ad4, 0xa565b8, 0x7f4494], smoke: [0x4c5462, 0x363d49, 0x242932], fate: [0xb07ae0, 0x7a48b8, 0x4a2a80] }; // rim to middle
const GZ_AL = { fire: 0.78, sand: 0.94, whirl: 0.9, gas: 0.34, smoke: 0.5, fate: 0.4 }, GZ_TK = { fire: 5, sand: 4, whirl: 3, gas: 8, smoke: 10, fate: 5 }; // how solid the disc is, and ticks a frame
function gzImg(n) { let f = gzFi[n]; if (f === undefined) f = gzFi[n] = MFX_F.findIndex(function (e) { return e.n === n; }); return f < 0 ? null : mfxImg(f); } // a Mystery Dungeon effect sheet by name (null until it is in, or with MOVE ART: CLASSIC)
function gzTint(n, c) { // that sheet in another colour (white smoke made dark)
  const k = n + c; if (gzTi[k]) return gzTi[k]; const im = gzImg(n); if (!im) return null; const v = document.createElement('canvas'), g = v.getContext('2d'); v.width = im.width; v.height = im.height;
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = c; g.fillRect(0, 0, v.width, v.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); return gzTi[k] = v;
}
function gzNs(x, y) { // smooth noise, 0 to 1
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), h = function (a, b) { let q = Math.imul(a * 374761393 + b * 668265263 | 0, 1274126177); q ^= q >>> 13; return (Math.imul(q, 1103515245) >>> 0) % 1000 / 1000; };
  return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t;
}
function gzDisc(k, f) { // frame f (of 16) of a patch's ground, made the first time it is wanted: sand and water turn in three arms toward the middle, the burnt ground glows along its cracks, gas and smoke drift
  const S = gzD[k] || (gzD[k] = []); if (S[f]) return S[f]; const R = BR_GZ[k].r / 2, n = Math.ceil(R) * 2 + 2, c = document.createElement('canvas'), g = c.getContext('2d'), D = g.createImageData(n, n), d = D.data, P = GZ_PAL[k], L = P.length - 1, m = n / 2;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x + 0.5 - m, dy = y + 0.5 - m, u = Math.hypot(dx, dy) / R, b = (GZ_BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; if (u > 1 || (u > 0.88 && (u - 0.88) / 0.12 > b)) continue; // (a ragged rim)
    const v0 = Math.atan2(dy, dx) / 6.2832 * 3 + Math.sqrt(u) * 2.6 + f / 16, v = v0 - Math.floor(v0); let i;
    if (k === 'fire') { const c = Math.abs(gzNs(x / 5.5 + 40, y / 5.5) * 0.72 + gzNs(x / 2.6, y / 2.6 + 70) * 0.28 - 0.5), w = 0.5 + 0.5 * Math.sin((f / 16 + gzNs(x / 8 + 20, y / 8) * 2) * 6.2832); i = c < 0.022 + 0.03 * w ? (w > 0.4 ? 4 : 3) : c < 0.055 + 0.04 * w ? (w + b * 0.4 > 0.55 ? 3 : 2) : c < 0.1 + b * 0.05 ? 2 : u + b * 0.5 > 1.02 || b > 0.6 ? 0 : 1; }
    else if (k === 'whirl') i = v < 0.15 + 0.1 * u ? 0 : 1 + Math.floor((1 - u) * 3.4 + (v > 0.55 ? 0.9 : 0) + b * 0.7);
    else if (k === 'sand') i = Math.floor((1 - u) * 3.6 + (v < 0.42 ? 0 : 1) + b * 0.8);
    else i = Math.floor((1 - u) * 1.4 + (v < 0.5 ? 0 : 0.8) + b * 0.7);
    const q = P[Math.max(0, Math.min(L, i))], o = (y * n + x) * 4; d[o] = q >> 16; d[o + 1] = q >> 8 & 255; d[o + 2] = q & 255; d[o + 3] = 255; }
  c.width = c.height = n; g.putImageData(D, 0, 0); return S[f] = c;
}
function gzPieces(G) { // what stands on a patch: a ring of flames and a few inside, or puffs all over it. Each is one of brRender's sorted pieces, so people stand among them
  const L = [], add = function (u, a, s, b) { const x = G.x + Math.cos(a) * G.r * u, y = G.y + Math.sin(a) * G.r * u; L.push({ e: 3, y: y + b, zb: b, t: { x: x, y: y }, G: G, s: s, ph: Math.floor(Math.random() * 97) }); }, n = G.k === 'fire' ? 11 : G.k === 'smoke' ? 22 : G.k === 'gas' ? 13 : 0;
  if (G.k === 'fire') { for (let i = 0; i < n; i++) add(0.86, (i + Math.random() * 0.4) / n * 6.2832, 1.1 + Math.random() * 0.25, 0); for (let i = 0; i < 5; i++) add(0.44, (i + Math.random() * 0.5) / 5 * 6.2832, 0.9 + Math.random() * 0.2, 0); }
  else for (let i = 0; i < n; i++) add(Math.sqrt((i + 0.5) / n) * (G.k === 'smoke' ? 0.88 : 0.84), i * 2.39996 + 0.5, (G.k === 'smoke' ? 1.4 : 1.05) + Math.random() * 0.35, G.k === 'smoke' ? 14 : 6); // (zb: that much nearer than it stands, so whoever is in the cloud is behind most of it)
  return L;
}
function brDrawGz(B, VR, cx, cy, hw, hh, ents) { // the patches' ground (under the turn already, as the mats are), and their standing pieces into the sorted list
  const me = B.self.alive || !B.spec ? B.self : B.spec, P = me.poke; /* (or whoever you are watching) */ for (let i = 0; i < B.gz.length; i++) { const G = B.gz[i]; if (G.room !== VR || Math.abs(G.x - cx) > hw + G.r || Math.abs(G.y - cy) > hh + G.r) continue;
    const a = Math.min(1, G.t / 10) * Math.min(1, (G.T - G.t) / BR_GZ_END), c = gzDisc(G.k, RMQ.matches ? 0 : 15 - Math.floor(G.t / GZ_TK[G.k]) % 16), w = c.width * (0.5 + 0.5 * Math.min(1, G.t / 10)), sm = ctx.imageSmoothingEnabled, mine = G.own === me;
    ctx.imageSmoothingEnabled = false; ctx.globalAlpha = GZ_AL[G.k] * a; ctx.drawImage(c, G.x - w, G.y - w, w * 2, w * 2); ctx.imageSmoothingEnabled = sm;
    if (mine || G.k !== 'smoke') { ctx.globalAlpha = 0.8 * a; ctx.strokeStyle = mine ? '#9fdcff' : '#ff5a48'; ctx.lineWidth = 2; if (!mine) ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(G.x, G.y, G.r, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]); } // its edge: broken and red where it can hurt you, whole and blue when it is yours
    if (G.k === 'fate' && G.t < BR_FATE_T) { ctx.globalAlpha = 0.25 + 0.3 * G.t / BR_FATE_T; ctx.fillStyle = mine ? '#9fdcff' : '#ff8ae0'; ctx.beginPath(); ctx.arc(G.x, G.y, G.r * G.t / BR_FATE_T, 0, 6.2832); ctx.fill(); } // (since 1.125.0) a blow foretold comes down when this has filled the ring
    ctx.globalAlpha = 1; if (!G.pc) G.pc = gzPieces(G); if (!ents) continue;
    if (G.alT !== B.t) { const n = clamp(B.t - (G.alT || B.t - 1), 0, 8), q = me.alive && (brGzOn(G, me, 6) || (P && P.hp > 0 && brGzOn(G, P, 6))) ? (G.k === 'smoke' ? 0.36 : 0.5) : G.k === 'smoke' ? 0.96 : 0.8; G.al = G.al === undefined ? q : G.al + (q - G.al) * (1 - Math.pow(0.86, n)); G.alT = B.t; } // (fainter while you are in it, so you see yourself)
    for (let j = 0; j < G.pc.length; j++) ents.push(G.pc[j]); }
}
function gzPiece(e) { // one flame or puff, its foot at (e.t.x, e.t.y)
  const G = e.G, x = e.t.x, y = e.t.y, K = G.k, im = K === 'smoke' ? gzTint(GZ_ART[K], GZ_SMK[e.ph % 3]) : gzImg(GZ_ART[K]), a = Math.min(1, G.t / 12), z = Math.min(1, (G.T - G.t) / BR_GZ_END), T = (RMQ.matches ? 0 : G.t) + e.ph, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  if (K === 'fire') { const s = DFX_S * e.s * (0.4 + 0.6 * a) * (0.3 + 0.7 * z), w = 24 * s; if (im) ctx.drawImage(im, (1 + Math.floor(T / 4) % 6) * 24, 0, 24, 24, x - w / 2, y + 4 - w, w, w);
    else { const h = w * (0.7 + 0.15 * Math.sin(T * 0.4)); [['#e8481c', 1], ['#ffb02e', 0.62], ['#fff2a8', 0.3]].forEach(function (c) { ctx.fillStyle = c[0]; ctx.beginPath(); ctx.moveTo(x, y + 3 - h * c[1]); ctx.quadraticCurveTo(x + w * 0.34 * c[1], y - h * 0.3 * c[1], x, y + 3); ctx.quadraticCurveTo(x - w * 0.34 * c[1], y - h * 0.3 * c[1], x, y + 3 - h * c[1]); ctx.fill(); }); } }
  else { const sk = K === 'smoke', fr = z < 1 ? 7 + Math.floor((1 - z) * 4) : a < 1 ? Math.floor(a * 4) : [4, 5, 6, 5][Math.floor(T / (sk ? 14 : 11)) % 4], s = DFX_S * e.s, w = 32 * s, yy = y - (sk ? 13 : 4) + Math.sin(T * 0.045) * 1.5;
    ctx.globalAlpha = G.al === undefined ? 0.9 : G.al; if (im) ctx.drawImage(im, fr * 32, 0, 32, 32, x - w / 2, yy - w / 2, w, w);
    else { ctx.globalAlpha *= z * a; ctx.fillStyle = sk ? '#39404c' : '#b070c4'; ctx.beginPath(); ctx.arc(x, yy, w * 0.42, 0, 6.2832); ctx.fill(); ctx.fillStyle = sk ? '#5a6475' : '#cf96de'; ctx.beginPath(); ctx.arc(x - w * 0.08, yy - w * 0.1, w * 0.26, 0, 6.2832); ctx.fill(); } }
  ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
}
function brGzLook(B, G) { // one lands: the move's own effect over it, its light, a burnt mark, a splash
  const M = MFX[G.mv.n], L = M && (M.a || M.c || M.s); if (L && mfxOn()) dfxScatter(L, G.x, G.y - 10, G.r); gzImg(GZ_ART[G.k] || '');
  brMvSnd(G.k === 'smoke' || G.k === 'gas' || G.k === 'fate' ? 'dash' : 'boom', G.mv); if (G.k !== 'smoke') light(G.x, G.y, G.r * 1.5, TRGB[G.mv.t], 0.4);
  if (G.k === 'fire') brScar(B, 'scorch', G.x, G.y, G.r * 0.6); if (G.k === 'whirl' && WV.src && wvAt(G.x, G.y)) wvPush(G.x, G.y, 26, -1.2);
}
function brGzDust(B, G) { // sparks, grains and drops while it lasts, and its Mystery Dungeon swirl over again (each tick, for one on or near your screen)
  const M = MFX[G.mv.n], L = M && (M.a || M.c), r = function () { return (Math.random() * 2 - 1) * G.r * 0.7; };
  if (L && G.k !== 'gas' && G.t % 58 === 0 && G.T - G.t > 50 && mfxOn() && !RMQ.matches) dfxPlay(L, G.x, G.y - (G.k === 'whirl' ? 34 : 22), 0);
  if (G.k === 'fire') { if (G.t % 5 === 0) emit('fire', G.x + r(), G.y + r(), 4, 1, { spd: 0.5, up: 1.5, life: 24, s: 3, ty: T_FIRE }); if (G.t % 12 === 0) light(G.x, G.y, G.r * 1.4, TRGB[T_FIRE], 0.3); }
  else if (G.k === 'sand') { if (G.t % 7 === 0) emit('dust', G.x + r(), G.y + r(), 2, 1, { spd: 0.7, up: 0.8, life: 18, s: 3 }); }
  else if (G.k === 'whirl') { if (G.t % 6 === 0) emit('water', G.x + r(), G.y + r(), 2, 1, { spd: 0.8, up: 1.7, life: 18, s: 3 }); }
  else if (G.k === 'fate') { if (G.t < BR_FATE_T && G.t % 4 === 0) emit('magic', G.x + r(), G.y + r(), 4, 1, { spd: 0.4, up: 1.4, life: 26, s: 3, ty: T_PSY }); }
}
// one that is held: coils wind up it from its feet, part behind it and part in front, and draw in at each squeeze; Clamp's shell shuts on it
function brGripFx(B, P, g, back) {
  const A = g.P.act, st0 = brPk(P), h = ((st0 && st0.h) || 28) * 1.3 * (P.big || 1), y = P.y - P.z, sq = B.t - A.sq, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  if (A.mv.n === 'Clamp') { const im = back ? null : gzImg('Clamp'), w = 56 * DFX_S * clamp(h / 46, 0.8, 1.6), fr = sq < 3 ? 3 : sq < 9 ? 4 : sq < 14 ? 3 : 2; if (im) { ctx.drawImage(im, fr * 56, 0, 56, 56, P.x - w / 2, y - h * 0.45 - w / 2, w, w); ctx.imageSmoothingEnabled = sm; return; } }
  const im = gzImg(back ? 'Wrap_White_Back' : 'Wrap_White_Front'), s = DFX_S * clamp(h / 46, 0.75, 1.7), n = clamp(Math.round(h * 0.9 / (s * 4.6)), 4, 13), fr = Math.min(n, Math.floor((B.t - g.t0) / 3)), w = 64 * s * (sq < 9 ? 0.86 : 1);
  if (im) ctx.drawImage(im, fr * 64, 0, 64, 64, P.x - w / 2, y + 5 - 64 * s, w, 64 * s);
  else { ctx.lineWidth = 3; ctx.strokeStyle = back ? '#5b6b7c' : '#c3ccd8'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(P.x, y - 5 - i * h * 0.26, w * 0.3, 5, -0.18, back ? 3.1416 : 0, back ? 6.2832 : 3.1416); ctx.stroke(); } }
  ctx.imageSmoothingEnabled = sm;
}
function brSeedFx(B, P) { // Leech Seed's sprout, on its head
  const im = gzImg('Leech_Seed_Sprout'), s0 = brPk(P), y = P.y - P.z - ((s0 && s0.h) || 28) * 1.3 * (P.big || 1) * 0.86, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  if (im) ctx.drawImage(im, RMQ.matches ? 0 : (B.t >> 4 & 1) * 16, 0, 16, 16, P.x - 10.4, y - 17, 20.8, 20.8); else { ctx.fillStyle = '#4fb83c'; ctx.fillRect(P.x - 1, y - 8, 2, 8); ctx.beginPath(); ctx.ellipse(P.x - 5, y - 9, 5, 2.5, 0.5, 0, 6.2832); ctx.ellipse(P.x + 5, y - 9, 5, 2.5, -0.5, 0, 6.2832); ctx.fill(); }
  ctx.imageSmoothingEnabled = sm;
}
function brRageC(P) { // the next blow of a rampage, as a wind-up brTell can mark: from 12 ticks before the lunge until it lands
  const A = P.act; if (!A || A.k !== 'rage') return null; const g = A.mv.q.gap, s = A.t % g, u = s < 8 ? s + 12 : s - g + 12; if (u < 0) return null;
  return { mv: A.mv, t: 20 - u, t0: 20, ax: P.x + A.ux * (A.go + 22), ay: P.y - 12 + A.uy * (A.go + 22) }; }
function brTagsAt(P, x, y, w, h, f) { // SEED and HELD beside its other conditions, from x on
  if (!P.seed && !P.grip) return; const L = []; if (P.seed) L.push(['SEED', BR_SEED_C]); if (brGripped(P)) L.push(['HELD', '#ffe08a']); w = w || 23; h = h || 9;
  for (let i = 0; i < L.length; i++) { ctx.fillStyle = L[i][1]; if (f) { hudRound(ctx, x, y, w, h, 4); ctx.fill(); } else ctx.fillRect(x, y, w, h); ctx.fillStyle = '#16203a'; ctx.font = '800 ' + (f || 7) + 'px system-ui,sans-serif'; const al = ctx.textAlign; ctx.textAlign = 'center'; ctx.fillText(L[i][0], x + w / 2, y + h / 2 + (f ? f * 0.36 : 2.5)); ctx.textAlign = al; x += w + 3; }
}
