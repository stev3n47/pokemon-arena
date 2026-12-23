'use strict';
// Royale: throwing a ball, and what happens next.
// ---- catching ----
function brCatchUn(t, w) { const P = w.poke; return (!w.foe && !w.fleeT ? 2 : 1) + (P.fx * (t.x - P.x) + P.fy * (t.y - P.y) < 0 ? 1 : 0) + (t.sneak && islTerAt(BR.map, t.x, t.y) === TT.TALL ? 1 : 0); } /* (since 1.110.0) the ambush bonus; a ball thrown at a wild Pokemon keeps the one you had when you threw it, the chance shown: letting go of the stick to watch the ball had cut a 94% catch to 71% */
function brCatchA(t, w, id, un0) { // the Gen 3-4 catch value: 255 is a sure catch
  if (id === 'master') return 255; const P = w.poke, M = P.mhp, H = Math.max(1, P.hp), rate = w.raid ? 3 : brRate(P.m);
  const lvm = t.poke ? clamp(1 - (P.lv - t.poke.lv) * 0.03, 0.45, 1.15) : 1, stt = P.nap || (P.st && (P.st.k === 2 || P.st.k === 3)) ? 2.5 : P.st || brGripped(P) ? 1.5 : 1; // (since 1.122.0 one that is held counts as one with a condition)
  const un = un0 || brCatchUn(t, w); // the ambush bonus: unaware x2, +1 behind it, +1 sneaking in the grass
  return Math.min(255, (3 * M - 2 * H) * rate * BR_IT[id][3] / (3 * M) * stt * lvm * un * BR_CATCHX);
}
function brCatchP(t, w, id, un0) { const a = brCatchA(t, w, id, un0); if (a >= 255) return 1; const b = 1048560 / Math.sqrt(Math.sqrt(16711680 / Math.max(1, a))); let p = Math.pow(b / 65536, 4);
  if (w.raid && w.downed && w.dmgAll > 0 && t._i !== undefined) p = Math.max(p, Math.min(0.99, ((w.dmg[t._i] || 0) / w.dmgAll) * BR_IT[id][3])); // your share of the damage is the catch floor — you earn it
  return p; }
function brBestBall(t, w) { // the cheapest ball with a fair chance, else the best you have; the Master Ball only for a raid or as the last ball
  let best = null; const L = ['poke', 'great', 'ultra'];
  for (let i = 0; i < L.length; i++) if (brHas(t, L[i])) { best = L[i]; if (!w || brCatchP(t, w, L[i]) >= 0.33) return L[i]; }
  if (brHas(t, 'master') && w && (!best || (w.raid && brCatchP(t, w, best) < 0.33))) return 'master'; // never at empty ground, and not when the cheap ball already has a fair chance
  return best;
}
function brBallTarget(B, t, ax, ay) { // the wild Pokemon you meant: the one nearest the aim point, or with no aim the one in reach you have been weakening (or that is fighting you) before the nearest
  let best = null, bd = 1e12;
  for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i]; if (!w.alive || w.cap || w.free === t) continue; const P = w.poke, dT = (P.x - t.x) * (P.x - t.x) + (P.y - t.y) * (P.y - t.y); if (dT > (BR_BALL_R + 30) * (BR_BALL_R + 30)) continue;
    let d = dT * (P.holdT > B.t || P.hp <= P.mhp * 0.45 || P.nap ? 0.12 : 1) * (w.foe === t ? 0.5 : 1) * (w.raid && !w.downed ? 1e3 : 1); /* (since 1.64.0: the nearest, so a tap on a ball went at a healthy one beside the one held at 1 HP) */ if (ax !== undefined) { d = (P.x - ax) * (P.x - ax) + (P.y - 12 - ay) * (P.y - 12 - ay); if (d > 80 * 80) continue; } if (d < bd) { bd = d; best = w; } }
  if (!best && ax !== undefined) { const ux = ax - t.x, uy = ay - t.y, ul = Math.hypot(ux, uy) || 1; // nothing under the cursor: the nearest one within about 30 degrees of it
    for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i]; if (!w.alive || w.cap || w.free === t) continue; const P = w.poke, vx = P.x - t.x, vy = P.y - 12 - t.y, vl = Math.hypot(vx, vy) || 1;
      if (vl > BR_BALL_R + 30 || (vx * ux + vy * uy) / (vl * ul) < 0.86) continue; if (vl < bd) { bd = vl; best = w; } } }
  return best;
}
function brThrow(B, t, id, ax, ay, tw) { // a ball in an arc at (ax, ay), a body-height point; tw: the wild Pokemon it is thrown at (the ball curves toward it)
  if (!t.alive || t.sky || t.ballCd > 0 || !brHas(t, id)) return false;
  const gx = ax, gy = ay + 12, dx = gx - t.x, dy = gy - t.y, d = Math.hypot(dx, dy) || 1, s = Math.min(d, BR_BALL_R);
  B.balls.push({ id: id, own: t, x0: t.x + dx / d * 8, y0: t.y, x1: t.x + dx / d * s, y1: t.y + dy / d * s, t: 0, T: Math.round(clamp(s / 9, 12, 36)), x: t.x, y: t.y, z: 22, spin: Math.random() * 6, tw: tw || null, un: tw ? brCatchUn(t, tw) : 0 }); if (RN) rnThrown(B, t, B.balls[B.balls.length - 1]);
  t.bag[id]--; t.ballCd = BR_BALL_CD; t.fx = dx / d; t.fy = dy / d; if (Math.abs(dx) > Math.abs(dy)) t.dir = dx > 0 ? 2 : 6; else t.dir = dy > 0 ? 0 : 4;
  if (brNear(B, t.x, t.y)) sfx('throw'); return true;
}
function brThrowSmart(B, t, id, useAim) { // G: at the wild Pokemon you are pointing at (or the nearest), with the right ball
  if (t.self && t.lock && t.lock.wild && t.lock.alive && t.lock.cap) { brTxt(B, t.x, t.y - 62, 'A ball is on it: wait', '#c5cde4', false, t.y); return false; } // (since 1.102.0) the one you locked onto is in a ball: a second ball had gone at another wild Pokemon in reach
  if (t.ride) { if (t.self) brTxt(B, t.x, t.y - 66, 'Get down to throw (' + brKey(B, 'M', 'D-pad left', 'GET DOWN') + ')', '#c5cde4', false, t.y); return false; }
  const lk = t.self && useAim ? brLockOk(B, t) : null, lw = !!(lk && lk.wild); let ax, ay; if (lw || (useAim === true && t.self && (lk || (useMouse && mouseAim)))) { const a = brAimPt(B, t); ax = a.x; ay = a.y; } // at the locked target, or the cursor (from the bag: only at a wild one you locked onto)
  if (lw && lk.free === t) { if (t.self) brTxt(B, t.x, t.y - 62, 'You let it go: it won’t come back to you', '#c5cde4', false, t.y); return false; } // (since 1.98.0: a ball had gone at a wild one beside it, or said Too far)
  const w = lw ? (lk.alive && !lk.cap && (lk.poke.x - t.x) * (lk.poke.x - t.x) + (lk.poke.y - t.y) * (lk.poke.y - t.y) <= (BR_BALL_R + 30) * (BR_BALL_R + 30) ? lk : null) : brBallTarget(B, t, ax, ay) || (ax !== undefined ? brBallTarget(B, t) : null); // nothing where you point: the nearest one in reach (never another than the one you locked onto: since 1.98.0 not even one beside it)
  if (!w) { if (t.self) brTxt(B, t.x, t.y - 62, lw ? 'Too far to throw: get closer' : 'No wild Pokémon in reach', '#c5cde4', false, t.y); return false; }
  if (w.raid && !w.downed) { if (t.self) brTxt(B, t.x, t.y - 62, 'Too strong to catch: knock it below the gold mark first', '#ffb060', false, t.y); return false; } // (since 1.67.0 the ball stays in your bag: it had been thrown and lost)
  id = id || brBestBall(t, w); if (!id) { if (t.self) brTxt(B, t.x, t.y - 62, 'No Poké Balls!', '#ff9a8a', false, t.y); return false; }
  { const P = w.poke; ax = P.x + (w.vx || 0) * 6; ay = P.y - 12 + (w.vy || 0) * 6; }
  const pend = t.self ? B.balls.filter(function (b) { return b.own === t; }).length + B.wilds.filter(function (x) { return x.cap && x.cap.by === t; }).length : 0; // (since 1.64.0) balls in the air and catches under way count against the room left: a second catch had been made, then let go
  if (t.self && t.party.length + pend >= BR_PARTY) { const n = (t.pen ? t.pen.length : 0) + Math.max(0, t.party.length + pend - BR_PARTY); // a full party: the catch waits in your pen, and with the pen full too there is nowhere to keep it
    if (n >= BR_PEN) { brTxt(B, t.x, t.y - 62, pend ? 'Your last free slot is for the catch under way' : 'Party and pen full: release one first (' + brKey(B, 'Tab', 'View', 'tap POKÉMON') + ')', '#ffb060', false, t.y); return false; }
    if (!(t.fullWarnT > B.t)) { t.fullWarnT = B.t + 600; B.feed.push({ msg: 'Party full: a catch waits in your pen (' + n + '/' + BR_PEN + ')', col: '#c5cde4', life: 200 }); } }
  return brThrow(B, t, id, ax, ay, w);
}
function brBallTick(B) {
  for (let i = B.balls.length - 1; i >= 0; i--) {
    const b = B.balls[i]; b.t++; const k = b.t / b.T; let done = false;
    { const w = b.tw; if (w && w.alive && !w.cap && w.poke.hp > 0) { const n = b.T - b.t, tx = w.poke.x + (w.vx || 0) * n - b.x1, ty = w.poke.y + (w.vy || 0) * n - b.y1, l = Math.hypot(tx, ty); if (l > 0.5) { const m = Math.min(l, BR_HOME) / l; b.x1 += tx * m; b.y1 += ty * m; } } } // it curves toward where its target will be when it comes down
    b.x = b.x0 + (b.x1 - b.x0) * k; b.y = b.y0 + (b.y1 - b.y0) * k; b.z = 22 * (1 - k) + Math.sin(k * Math.PI) * (20 + b.T * 1.4);
    if (b.own.net) { if (b.t >= b.T || (b.tw && b.tw.cap)) B.balls.splice(i, 1); continue; } // (online: whoever threw it says what it hit)
    if (k > 0.3) for (let j = 0; j < B.all.length && !done; j++) { const o = B.all[j]; if (o === b.own || !o.alive || (b.tw && o !== b.tw && b.tw.alive && !b.tw.cap)) continue; /* (since 1.110.0 a ball thrown at a wild Pokemon passes the others while that one is still there to catch: a healthy one beside it, or a rival's, had caught 26% of such balls) */ const D = o.poke; if (!D || (D.hp <= 0 && !o.cap) || D.z > 6) continue;
      const r = o.wild ? BR_PR + 9 + (o.raid ? 12 : 0) : 16, ex = D.x - b.x, ey = D.y - 12 - (b.y - b.z); if (ex * ex + ey * ey > r * r) continue;
      if (o.cap) { if (b.own.bag) b.own.bag[b.id] = (b.own.bag[b.id] || 0) + 1; if (b.own.self) brTxt(B, D.x, D.y - 40, 'ALREADY IN A BALL', '#c5cde4', false, D.y); if (brNear(B, D.x, D.y)) sfx('deny'); } // someone else got there first: you get the ball back
      else if (o.wild) brCapStart(B, o, b); else { brTxt(B, D.x, D.y - 40, "CAN'T CATCH THAT!", '#c5cde4', false, D.y); if (brNear(B, D.x, D.y)) sfx('deny'); }
      done = true; }
    if (!done && b.t >= b.T) { done = true; // a miss: a wild Pokemon right where it landed still counts, and a sleeper nearby wakes up
      const w = brBallTarget(B, b.own, b.x, b.y - 12); if (w && (w.poke.x - b.x) * (w.poke.x - b.x) + (w.poke.y - b.y) * (w.poke.y - b.y) < 26 * 26) brCapStart(B, w, b);
      else { if (brNear(B, b.x, b.y)) { sfx('bounce'); emit('dust', b.x, b.y, 2, 3, { spd: 0.7, life: 14, s: 3 }); } if (b.own.self) brTxt(B, b.x, b.y - 24, 'MISSED', '#c5cde4', false, b.y);
        if (RN && !RN.host) rnTo(0, ['bm', Math.round(b.x), Math.round(b.y)]); else brRouse(B, b.own, b.x, b.y); } }
    if (done) B.balls.splice(i, 1);
  }
}
function brRouse(B, t, x, y) { for (let j = 0; j < B.wilds.length; j++) { const o = B.wilds[j], P = o.poke; if (o.alive && !o.cap && P.nap && (P.x - x) * (P.x - x) + (P.y - y) * (P.y - y) < 80 * 80) { P.nap = 0; brWildRile(B, o, t, 400); } } } // t's ball lands at (x, y): it wakes whoever sleeps there
function brCapStart(B, w, b) { // the ball opens, the Pokemon goes in, and the shakes are rolled now (shown over the next two seconds)
  const P = w.poke, t = b.own;
  if (w.raid && !w.downed) { if (t.bag) t.bag[b.id] = (t.bag[b.id] || 0) + 1; if (brNear(B, P.x, P.y)) { sfx('deny'); brTxt(B, P.x, P.y - 48, "It's too strong! Knock it down first", '#ffb060', true, P.y); } return; } // a raid boss shrugs off any ball until it is downed (since 1.67.0 the ball comes back)
  if (w.free && w.free === t) { if (t.bag) t.bag[b.id] = (t.bag[b.id] || 0) + 1; if (brNear(B, P.x, P.y)) { sfx('deny'); brTxt(B, P.x, P.y - 48, "It won't come back to you!", '#c5cde4', true, P.y); } return; } // one you let go stays free of you (the ball comes back)
  if (w.net) { rnCapAsk(B, w, b); return; } // (online: the host rolls it)
  let ok = false, sh = 0; const un0 = b.tw === w ? b.un : 0, a = brCatchA(t, w, b.id, un0);
  if (a >= 255) { ok = true; sh = 3; } else { const bb = 1048560 / Math.sqrt(Math.sqrt(16711680 / Math.max(1, a))); let n = 0; while (n < 4 && Math.random() * 65536 < bb) n++; ok = n === 4; sh = Math.min(3, n); }
  if (!ok && w.raid && w.downed && a < 255) { const p = brCatchP(t, w, b.id, un0), p0 = Math.pow(1048560 / Math.sqrt(Math.sqrt(16711680 / Math.max(1, a))) / 65536, 4); if (p > p0 && Math.random() < (p - p0) / (1 - p0)) { ok = true; sh = 3; } } // a downed raid boss: your share of the damage is a floor on the catch chance, as the ball tiles show (since 1.64.0: they showed it, but the roll left it out, so 80% was really about 3%)
  w.cap = { by: t, id: b.id, t: 0, sh: sh, ok: ok }; P.cast = P.act = null; P.z = 0; w.vx = w.vy = 0; if (RN) rnCapOut(B, w);
  if (brNear(B, P.x, P.y)) { sfx('ballin'); emit('magic', P.x, P.y, 12, 10, { spd: 1.4, life: 14, s: 3, ty: 0 }); }
}
function brCapTick(B, w) {
  const C = w.cap, P = w.poke, t = C.by, end = 42 + C.sh * 32; if (C.wait && C.t > 40) { if (B.t - C.wait > 900) { w.cap = null; if (t.self) rnCapBack(B, t, C.id); } return; } C.t++; // (it drops, lands at 28, bounces once to land again at 34, and shakes from 42)
  if ((C.t === 28 || C.t === 34) && brNear(B, P.x, P.y)) sfx(C.t === 28 ? 'bounce' : 'bounce2');
  if (C.t >= 42 && C.t < end && (C.t - 42) % 32 === 0 && brNear(B, P.x, P.y)) sfx('wobble');
  if (C.ok) {
    if (C.t === end + 6 && brNear(B, P.x, P.y)) { sfx('caught'); emit('spark', P.x, P.y - 10, 4, 8, { spd: 2.4, up: 1.2, life: 16 }); }
    if (C.t >= end + 46) { if (RN && !RN.host && !w.capd) C.t = end + 46; else brCaught(B, w, t); } // (on a guest the ball waits, shut, for the host to say so)
    return;
  }
  if (C.t < end + 12) return;
  w.cap = null; P.nap = 0; P.hit = 8; w.awake = true; w.dazeT = B.t + BR_DAZE_T; if (t && t.alive) brWildRile(B, w, t, 600); else w.foe = null; // broke free, and it is not happy (a shy one runs), once its head clears
  if (brNear(B, P.x, P.y)) { sfx('breakout'); if (!pfxPlay('spawn/poof', P.x, P.y + 2)) emit('magic', P.x, P.y, 12, 10, { spd: 1.6, life: 14, s: 3, ty: 0 }); }
  brTxt(B, P.x, P.y - 48, ['Oh no! It broke free!', 'Aww! It appeared to be caught!', 'Aargh! Almost had it!', 'Gah! It was so close, too!'][C.sh], '#ffb060', true, P.y);
}
function brReplaced(t, lv) { // with a full party, the benched Pokemon a new catch of level lv would replace: the lowest level (a fainted one first on a tie), never one above the catch
  const sc = function (p) { return p.lv + (p.vit ? 2 * (p.vit[0] + p.vit[1] + p.vit[2] + p.vit[3] + p.vit[4] + p.vit[5]) : 0); }; // a vitamin dose counts as two levels
  let R = null; for (let i = 0; i < t.party.length; i++) { const p = t.party[i]; if (p === t.poke) continue; if (!R || sc(p) < sc(R) || (sc(p) === sc(R) && p.hp <= 0 && R.hp > 0)) R = p; }
  return R && sc(R) <= lv ? R : null;
}
function brCaught(B, w, t) {
  const P = w.poke, f = P.mhp ? clamp(P.hp / P.mhp, 0.05, 1) : 1;
  if (RN && !RN.host && !t.alive) { w.cap = null; w.alive = false; return; }
  if (!t || !t.alive || t.wild) { if (RN) rnEmit(['cf', w.wid]); w.cap = null; P.nap = 0; P.hit = 8; w.foe = null; w.awake = true; brTxt(B, P.x, P.y - 48, 'It broke free!', '#ffb060', true, P.y); return; } // the thrower is out: nobody to keep it
  if (brRaidN(B, w) > MGA && (!RN || RN.host)) { brDrop(B, { x: P.x, y: P.y, tier: 2, kind: 'drop', items: { key: 1 }, drop: true, ph: 0, res: t, resT: B.t + 900 }); rnSay(B, P.m.name + ' left a Key Stone behind', '#ffd23f', 260); } // (since 1.127.0; kept for them for 15 s, as a beaten one's prize)
  if (t.net) { rnCaught(B, w, t); return; } w.gone = -3;
  w.cap = null; w.alive = false; P.faintT = 0; P.hp = 0;
  const N = brMon(P.dex, P.lv, t.x + 18, t.y + 2); N.hp = Math.max(1, Math.round(N.mhp * f)); if (w.raid) N.mv = brRaidMv(B, P); if (P.shiny) N.shiny = 1; // (since 1.123.0: let go again, it still has its star; since 1.127.0 a raid keeps the moves it fought with)
  t.caught = (t.caught || 0) + 1;
  let pen = false;
  if (t.party.length < BR_PARTY) t.party.push(N);
  else if (t.self || rnKept(t)) { t.pen = t.pen || []; // you choose who goes: a catch with a full party waits in your pen (and one by the rival who plays on for a player who dropped out)
    if (t.pen.length >= BR_PEN) { if (t.self) B.feed.push({ msg: 'Party and pen full: ' + N.m.name + ' was let go', col: '#c5cde4', life: 220, dex: t.dex }); brXp(B, t, brXpFor(P.lv, t.poke ? t.poke.lv : P.lv)); return; }
    t.pen.push(N); pen = true; }
  else { const R = brReplaced(t, N.lv);
    if (!R) { if (t.self) B.feed.push({ msg: 'Party full: ' + N.m.name + ' was let go', col: '#c5cde4', life: 200, dex: t.dex }); if (w.raid) B.feed.push({ msg: brName(t) + ' caught ' + N.m.name + '!', col: '#ffd23f', life: 300, dex: t.dex }); brXp(B, t, brXpFor(P.lv, t.poke ? t.poke.lv : P.lv)); return; }
    if (R.held) { t.bag[R.held] = (t.bag[R.held] || 0) + 1; R.held = null; } // it leaves its item behind
    t.party[t.party.indexOf(R)] = N;
    if (t.self) B.feed.push({ msg: 'Party full: ' + R.m.name + ' was released', col: '#c5cde4', life: 200, dex: t.dex }); }
  if (brNear(B, t.x, t.y)) cry(N.dex, 1, 0.28);
  if (t.self) { B.feed.push({ msg: 'Gotcha! ' + (N.shiny ? 'A shiny ' : '') + N.m.name + ' was caught!' + (pen ? ' It waits in your pen (' + t.pen.length + '/' + BR_PEN + ')' : ''), col: '#ffd23f', life: 240, dex: t.dex }); if (N.shiny) brShinyGot(B, t); /* (before the EXP for the catch can make it evolve) */ brTxt(B, w.poke.x, w.poke.y - 50, 'GOTCHA!', '#ffd23f', true, w.poke.y);
    if (pen && !B.tipPen) { B.tipPen = true; brTip(B, 'Your party is full, so ' + N.m.name + ' waits in your pen. ' + brKey(B, 'Press Tab', 'Press View', 'Tap POKÉMON under your party') + ' to see your Pokémon: SWAP it in for one of your party', true, 'mon'); } }
  if (w.raid || (N.shiny && !t.self)) B.feed.push({ msg: brName(t) + ' caught ' + (N.shiny ? 'a shiny ' : '') + N.m.name + '!', col: '#ffd23f', life: 300, dex: t.dex });
  scGet(N.dex, !!t.self); brOw(N.dex);
  if (pen) { if (t.poke) t.act = t.party.indexOf(t.poke); if (!(t.sendT > 0) && !t.party.some(function (p) { return p.hp > 0; })) brPenIn(B, t); /* (since 1.102.0: with the whole party down it had waited in the pen, and the bots' catches came out) */ } else if (!t.poke || t.poke.hp <= 0) brSwap(B, t, t.party.indexOf(N), true); else t.act = t.party.indexOf(t.poke);
  brXp(B, t, brXpFor(P.lv, t.poke ? t.poke.lv : P.lv));
}
