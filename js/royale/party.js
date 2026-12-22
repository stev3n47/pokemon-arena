'use strict';
// Royale: your party and pen: swapping, riding, releasing; and using what is in the bag.
// ---- the party ----
function islShore(M, x, y, R) { // the nearest spot within R where a trainer can stand and walk on to the rest of the island
  for (let r = 0; r <= R; r += 10) { const n = Math.max(1, Math.round(r * 0.63)); for (let k = 0; k < n; k++) { const a = k / n * 6.2832, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (px > 64 && py > 64 && px < ISL_W - 64 && py < ISL_W - 64 && islFree(M, px, py) && islReach(M, px, py)) return { x: Math.round(px), y: Math.round(py) }; } }
  return null;
}
function brTrMove(M, t, dx, dy) { // a trainer's step: on foot (swimming where it's deep enough), flying (over anything) or surfing (over water too, never through walls)
  const R = t.ride;
  if (!R || R.k === 'land') { // a land mount is fast feet, not a way over things
    let hit = islMove(M, t, dx, dy);
    if (hit && R && R.W) { if (t.self && BR && !(t.rideMsgT > BR.t)) { const l = Math.hypot(dx, dy) || 1; if (islTerAt(M, t.x + dx / l * 18, t.y + dy / l * 18) === TT.DEEP) { t.rideMsgT = BR.t + 100; brTxt(BR, t.x, t.y - 66 - brRideLift(t), R.P.m.name + ' won’t swim: get down to cross', '#c5cde4', false, t.y); } } } // (since 1.121.0 the rides that stand around the island keep to the land)
    else if (hit && t.swims !== false && !t.room) { // blocked: if that edge is open water you paddle across, at half speed — Rookies never try; never indoors (since 1.103.0: the space around the rooms reads as deep water, and a push past a doorway had swum out into it)
      const sw = function (x, y) { return islTerAt(M, x, y) <= TT.SHAL && islSol(M, x, y) !== 2; };
      const x0 = t.x, y0 = t.y; if (dx && sw(t.x + dx, t.y)) { t.x += dx * 0.55; hit = false; } if (dy && sw(t.x, t.y + dy)) { t.y += dy * 0.55; hit = false; }
      if (Math.hypot(t.x - x0, t.y - y0) < 0.25 * Math.hypot(dx, dy)) hit = true; // (since 1.71.0 a stroke that barely moves is blocked, so a bot pinned at a bank gets help)
      if (hit && islTerAt(M, t.x, t.y) <= TT.SHAL) { const l = Math.hypot(dx, dy) || 1, q = islShore(M, t.x + dx / l * 8, t.y + dy / l * 8, 10); if (q && (q.x - t.x) * dx + (q.y - t.y) * dy > 0 && Math.hypot(q.x - t.x, q.y - t.y) < 18) { t.x = q.x; t.y = q.y; hit = false; } } } // swimming against a bank with no shallows (a path, a pier, a wall of land): climb out where you push
    t.swim = !t.room && islTerAt(M, t.x, t.y) === TT.DEEP; if (t.swim) t.sneak = false; // mid-stroke there is no sneaking
    return hit;
  }
  t.swim = false;
  if (R.k === 'fly') { const x = clamp(t.x + dx, 64, ISL_W - 64), y = clamp(t.y + dy, 64, ISL_W - 64), hit = x !== t.x + dx || y !== t.y + dy; t.x = x; t.y = y; return hit; }
  const ok = function (x, y) { return x > 64 && y > 64 && x < ISL_W - 64 && y < ISL_W - 64 && islSol(M, x - 8, y) !== 2 && islSol(M, x + 8, y) !== 2 && islSol(M, x, y - 4) !== 2 && islSol(M, x, y + 4) !== 2; };
  let hit = false; if (dx) { if (ok(t.x + dx, t.y)) t.x += dx; else hit = true; } if (dy) { if (ok(t.x, t.y + dy)) t.y += dy; else hit = true; } return hit;
}
function brMeMark(c, x, y, r, t) { const an = t.fx || t.fy ? Math.atan2(t.fy, t.fx) : -Math.PI / 2; c.save(); c.translate(x, y); c.rotate(an); c.beginPath(); c.moveTo(r * 1.35, 0); c.lineTo(-r, -r * 0.95); c.lineTo(-r * 0.4, 0); c.lineTo(-r, r * 0.95); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 2.5; c.strokeStyle = 'rgba(8,12,24,.92)'; c.stroke(); c.fillStyle = '#ffffff'; c.fill(); c.restore(); } // you on the minimap and the big map: an arrow the way you face
function brRideLift(t) { if (!t.ride || !t.alive) return 0; const P = t.ride.P, q = BR_SEAT[P.dex], h = q ? q[2] : ((SC[P.dex] && SC[P.dex].h) || 24) * 0.76; return Math.max(8, Math.round(h * 1.3 * (P.big || 1)) - 6) + (t.ride.k === 'fly' ? 24 : 0); } // how much higher a rider's head is than on foot: as high as its back goes (since 1.121.0 each Pokemon's own; it had been 14 for them all)
function brRide(B, t) { // M: climb onto a Pokemon that can carry you, or get down again
  if (t.ride) return brDismount(B, t, 0);
  const say = function (m) { if (t.self && !(t.rideMsgT > B.t)) { t.rideMsgT = B.t + 50; brTxt(B, t.x, t.y - 62, m, '#c5cde4', false, t.y); } return false; };
  if (t.room) return say('No room to ride indoors');
  if (t.rideCd > 0) return say('Too shaken to ride yet');
  const W = brMntNear(B, t, BR_MNT_R, !t.self); if (W) return W.taxi ? brTaxi(B, t, W, say) : brMntOn(B, t, W, say); // (since 1.121.0) one of the island's own rides is standing right here
  const can = function (p) { return p.hp > 0 && !p.evo && brRideKind(p); }, j = t.poke && can(t.poke) ? t.party.indexOf(t.poke) : t.party.findIndex(can);
  if (j < 0) return say(t.party.some(function (p) { return brRideKind(p); }) ? 'Too hurt to carry you' : 'Stand by a ride, or catch a Pokémon big enough to carry you');
  const sw = t.party[j] !== t.poke, O = t.poke; if (sw && (t.swapCd > 0 || (O && O.hp > 0 && (O.evo || brMidMv(O) || brGripped(O))) || !brSwap(B, t, j, true))) return say(O && O.evo ? 'Not while it evolves' : O && brGripped(O) ? 'Not while it is held' : 'Not yet'); // (never mid-move or mid-evolution)
  if (!sw && O && brGripped(O)) return say('Not while it is held');
  if (!sw && O && brMidMv(O)) return say('Not while it uses a move'); // (since 1.102.0, as How to play says: climbing on had cut the move short, Dig and Fly included)
  const P = t.poke; if (P !== t.party[j]) return false; P.cast = P.act = null; P.z = 0; P.x = t.x; P.y = t.y + 1;
  t.ride = { k: brRideKind(P), P: P, t0: B.t, hx: 0, hy: 0 }; P.anK = 1.6; t.rollT = 0; t.sneak = false; if (t.self) { B.used = B.used || {}; B.used.ride = B.t + 1; } // (the ride tip is done with once you have ridden)
  if (!sw && brNear(B, t.x, t.y)) { sfx('swap'); cry(brVo(P), 1.05, 0.3); } // (a switch made its own sounds)
  if (t.self) brTxt(B, t.x, t.y - 66 - brRideLift(t), (t.ride.k === 'fly' ? 'Flying on ' : t.ride.k === 'surf' ? 'Surfing on ' : 'Riding ') + P.m.name, '#9fe0ff', true, t.y);
  return true;
}
function brDismount(B, t, mode) { // get down: mode 0 by choice (only where you can stand), 1 knocked off, 2 quietly (a forced switch)
  const R = t.ride; if (!R) return true; const M = B.map; if (R.W) return brMntOff(B, t, mode);
  const wet = mode && t.swims !== false && !t.room && islTerAt(M, t.x, t.y) <= TT.SHAL && islSol(M, t.x, t.y) !== 2; // knocked off (or switched) over open water: you swim on from where you fell (since 1.65.0: you were moved at once to a shore up to 1200 px off, or far out at sea anywhere on the island)
  if (!wet && (!islFree(M, t.x, t.y) || !islReach(M, t.x, t.y))) { const p = islShore(M, t.x, t.y, mode ? 3000 : 150) || (mode ? islLand(M, Math.random) : null); // the nearest spot you can stand on and walk away from (never an islet)
    if (!p) { if (t.self && !(t.rideMsgT > B.t)) { t.rideMsgT = B.t + 50; brTxt(B, t.x, t.y - 66, 'Nowhere to land here', '#c5cde4', false, t.y); } return false; }
    t.x = p.x; t.y = p.y; } // (over a wall, or a trainer who never swims)
  if (wet) t.swim = islTerAt(M, t.x, t.y) === TT.DEEP;
  const lift = brRideLift(t); t.ride = null; const P = R.P; P.anK = 0; if (P === t.poke && P.hp > 0) { P.x = t.x + 24; P.y = t.y + 5; if (!islFree(M, P.x, P.y)) { P.x = t.x; P.y = t.y + 2; } }
  if (mode === 1) { t.rideCd = BR_RIDE_CD; t.stagT = Math.max(t.stagT || 0, 24); brTxt(B, t.x, t.y - 66 - lift, 'KNOCKED OFF!', '#ff9a5a', !!t.self, t.y); if (brNear(B, t.x, t.y)) sfx('knock'); }
  else if (mode === 0 && brNear(B, t.x, t.y)) sfx('recall');
  return true;
}
function brSwap(B, t, j, force, scr) { // send out party member j (scr: from the Pokemon screen, where a move the one out is in the middle of is dropped, since 1.98.0)
  const N = t.party[j], O = t.poke; if (!N || N === O || N.hp <= 0 || N.evo) return false;
  if (!force && (t.swapCd > 0 || (O && O.hp > 0 && (O.evo || brGripped(O) || (!scr && brMidMv(O)))))) return false; // (held by a Wrap, a Bind or a Clamp it can't be called back: since 1.122.0)
  const hw = !!(t.ride && t.ride.W); if (t.ride && !hw && !brDismount(B, t, force ? 2 : 0)) return false; // switching gets you off your ride first (once the switch can happen); on one of the island's own (since 1.121.0) it chooses who comes out when you get down
  if (O && O.evo && O.hp > 0) { const to = O.evo.to; O.evo = null; brEvoDone(B, t, O, to); } // forced out mid-evolution: it finishes evolving in its ball
  if (O && !hw) brBallIn(B, O);
  N.x = t.x + (t.dir === 6 ? -24 : 24); N.y = t.y + 5; if (!islFree(B.map, N.x, N.y)) { N.x = t.x; N.y = t.y + 2; }
  N.cast = N.act = null; N.z = 0; N.faintT = 0; N.gcd = 20; N.an = ''; N.hit = 0; N.fx = t.fx || 0; N.fy = t.fy || 1;
  t.poke = N; t.act = j; t.swapCd = BR_SWAP_CD; t.sendT = 0; t.pref = brPref(N);
  if (hw) sfx('cursor'); else if (brNear(B, N.x, N.y)) { sfx('swap'); pfxPlay('spawn/poof', N.x, N.y + 2); cry(brVo(N), 1, 0.22); if (N.shiny) brShine(B, N); }
  if (t.self) { B.feed.push({ msg: hw ? N.m.name + ' comes out when you get down' : 'Go! ' + N.m.name + '!', col: '#9fe0ff', life: 150, dex: t.dex }); held.move = -1; held.moveT = 0; brAimReset(); }
  return true;
}
function brCycle(B, t, dir) { // Q / E: the previous or next Pokemon that can still fight
  if (t.self && brGripped(t.poke)) { if (!(t.rideMsgT > B.t)) { t.rideMsgT = B.t + 50; brTxt(B, t.x, t.y - 62, 'Held! ' + brKey(B, 'Roll (Space)', 'Roll (A)', 'Tap DODGE') + ' to shake it off', '#ffe08a', false, t.y); } return false; }
  const n = t.party.length; if (n < 2) { if (t.self) brTxt(B, t.x, t.y - 62, 'No other Pokémon', '#c5cde4', false, t.y); return false; }
  for (let i = 1; i < n; i++) { const j = (t.act + (dir > 0 ? i : n - i)) % n; if (t.party[j].hp > 0) return brSwap(B, t, j, !(t.poke && t.poke.hp > 0)); }
  if (t.self) brTxt(B, t.x, t.y - 62, 'No one else can fight', '#c5cde4', false, t.y); return false;
}
function brRelease(B, t) { // V twice: let the Pokemon that is out go
  if (t.ride && !t.ride.W && !brDismount(B, t, 0)) return;
  const P = t.poke; if (!P) return; const why = brRelWhy(t, P); if (why) { if (t.self) brTxt(B, t.x, t.y - 62, why, '#c5cde4', false, t.y); return; }
  if (!(t.relT > B.t) || t.relP !== P) { t.relT = B.t + (B.touch ? 150 : 100); t.relP = P; if (t.self) brTxt(B, t.x, t.y - 62, (B.touch ? 'Hold again' : 'Press V again') + ' to release ' + P.m.name, '#ffe08a', false, t.y); return; } // the second press must be for the same Pokemon
  t.relT = 0; t.relP = null; brLetGo(B, t, P);
}
function brRelWhy(t, P) { // why P cannot be released just now ('' if it can). Since 1.42.0 the pen counts too: a fainted one can always go while you keep another,
  if (P.evo) return 'Not while it is evolving!'; // and one that can fight while another (in the party or the pen) still can (before, a party of three fainted with a full pen could never change)
  if (brGripped(P)) return 'Not while it is held!';
  const all = t.party.concat(t.pen || []);
  if (all.length < 2) return "It's your only Pokémon!";
  if (P.hp > 0 && !all.some(function (p) { return p !== P && p.hp > 0; })) return 'Keep a Pokémon that can fight!';
  return '';
}
function brPenBest(t) { // the pen's best fighter: the highest level that can still fight (null if none can)
  let Q = null; const pen = t.pen || []; for (let i = 0; i < pen.length; i++) { const p = pen[i]; if (p.hp > 0 && (!Q || p.lv > Q.lv || (p.lv === Q.lv && p.hp > Q.hp))) Q = p; } return Q;
}
function brSetFree(B, t, P) { // since 1.42.0 a released Pokemon goes back to the wild: it steps out beside you and runs off (a fainted one comes round first),
  const M = B.map, R = t.room, out = P === t.poke && P.hp > 0 && !R; let x, y; // and it won't come back to the trainer who let it go
  if (R) { x = R.outX; y = R.outY + 28; } else if (out) { x = P.x; y = P.y; } else { x = t.x + (t.dir === 6 ? -26 : 26); y = t.y + 6; }
  if (!islFree(M, x, y) || !islReach(M, x, y)) { const q = islLand(M, Math.random, x, y, 64, 24); if (!q) return null; x = q.x; y = q.y; }
  if (RN && !RN.host) { rnLetGo(P, x, y, out); return null; }
  return brFreeAt(B, t, P, x, y, out);
}
function brFreeAt(B, t, P, x, y, out) { // t's P is a wild one from here on, at (x, y) (out: it was out beside its trainer)
  const w = brWild(B, P.dex, P.lv, Math.round(x), Math.round(y), false, false), N = w.poke;
  if (P.vit) { N.vit = P.vit.slice(); brLevel(N, P.lv); } N.mv = P.mv.slice(); N.own = (P.own || [0, 0, 0, 0]).slice(); N.xp = P.xp; w.pref = brPref(N);
  N.hp = P.hp > 0 ? Math.min(N.mhp, P.hp) : Math.max(1, Math.round(N.mhp * 0.25)); N.nap = 0; N.st = null; N.fx = P.fx || 0; N.fy = P.fy || 1; w.cocoon = 0; w.agg = false; w.free = t;
  w.shiny = N.shiny = P.shiny ? 1 : 0; w.shS = 1; /* (since 1.124.0 a plain one let go can't turn shiny: one in 300 did) */ if (P.shiny) scGet(N.dex + SHI);
  if (brNear(B, N.x, N.y)) { if (!out) pfxPlay('spawn/poof', N.x, N.y + 2); cry(N.dex, 1, 0.22); brTxt(B, N.x, N.y - 46, 'BYE-BYE!', '#c5cde4', true, N.y); }
  brWildFlee(B, w, t); w.fleeT = Math.max(w.fleeT, 140); return w;
}
function brLetGo(B, t, P) { // P leaves for good, from the party or the pen, and goes back to the wild; whatever it held goes back in the bag
  if (P.m.base) brForm(P, false); if (P.held) { t.bag[P.held] = (t.bag[P.held] || 0) + 1; P.held = null; }
  if (t.self) B.feed.push({ msg: 'Bye-bye, ' + P.m.name + '! It went back to the wild', col: '#c5cde4', life: 200, dex: t.dex });
  const k = t.pen ? t.pen.indexOf(P) : -1, out = P === t.poke; if (out && t.ride && !t.ride.W) brDismount(B, t, 2);
  brSetFree(B, t, P);
  if (k >= 0) t.pen.splice(k, 1);
  else { t.party.splice(t.party.indexOf(P), 1);
    if (out) { t.poke = null; t.act = 0; const j = t.party.findIndex(function (p) { return p.hp > 0; }); if (j >= 0) brSwap(B, t, j, true); }
    else t.act = Math.max(0, t.party.indexOf(t.poke)); }
  if (k < 0 && (!t.party.length || (!B.mgr && !t.party.some(function (p) { return p.hp > 0; })))) { const Q = brPenBest(t) || (t.pen && t.pen[0]); if (Q) brJoin(B, t, Q); } // nobody left at all, or (out in the field) nobody who can fight: the pen's best comes in by itself (on the Pokemon screen you choose)
  if (!t.poke && t.party.length) { t.poke = t.party[0]; t.act = 0; t.poke.x = t.x + 18; t.poke.y = t.y + 4; }
  if (t.self && t.pen && t.pen.length && t.party.length < BR_PARTY && !B.mgr) B.feed.push({ msg: 'A party slot is free: bring one in from your pen (' + brKey(B, 'Tab', 'View', 'tap POKÉMON') + ')', col: '#9fe0ff', life: 220 });
}
function brJoin(B, t, P) { // a Pokemon from your pen joins the party, once there is room
  const k = t.pen ? t.pen.indexOf(P) : -1; if (k < 0 || t.party.length >= BR_PARTY) return false;
  t.pen.splice(k, 1); t.party.push(P); P.cast = P.act = null; P.z = 0; P.faintT = 0; P.evo = null;
  if (t.self) { sfx('swap'); msndWantMv(P.mv); brMfxWant(P.mv); B.feed.push({ msg: P.m.name + ' joined your party!', col: '#9fe0ff', life: 180, dex: t.dex }); }
  if ((!t.poke || t.poke.hp <= 0) && P.hp > 0) brSwap(B, t, t.party.length - 1, true); else if (!t.poke) { t.poke = P; t.act = t.party.length - 1; P.x = t.x + 18; P.y = t.y + 4; } else t.act = Math.max(0, t.party.indexOf(t.poke));
  return true;
}
function brTrade(B, t, A, Q) { // since 1.42.0: party Pokemon A and pen Pokemon Q change places (Q null: A just moves to the pen); '' once done, else why not
  const pen = t.pen || (t.pen = []), i = t.party.indexOf(A), k = Q ? pen.indexOf(Q) : -1;
  if (i < 0 || (Q && k < 0)) return 'Not just now';
  if (A.evo) return A.m.name + ' is evolving!';
  if (!Q && pen.length >= BR_PEN) return 'Your pen is full';
  if (!Q && t.party.length < 2) return "Your party can't be empty";
  const out = A === t.poke, live = out && A.hp > 0;
  if (live && brGripped(A)) return A.m.name + ' is held: roll to shake it off first';
  if (live && t.swapCd > 0) return A.m.name + ' came out a moment ago: wait a second'; // (since 1.98.0 a move it is in the middle of no longer stops this: the screen keeps the match waiting, so the move never ended there; the trade drops it, as a switch does)
  const hw = !!(t.ride && t.ride.W); if (out && t.ride && !hw && !brDismount(B, t, 0)) return 'Get down somewhere first';
  A.cast = A.act = null; A.z = 0; A.guard = A.haste = A.power = 0; A.conf = 0; A.faintT = 0; A.seed = A.grip = null;
  if (live && !hw && brNear(B, A.x, A.y)) { pfxPlay('spawn/poof', A.x, A.y + 2); sfx('recall'); }
  if (Q) { t.party[i] = Q; pen[k] = A; Q.cast = Q.act = null; Q.z = 0; Q.faintT = 0; Q.evo = null; if (t.self) { msndWantMv(Q.mv); brMfxWant(Q.mv); } } else { t.party.splice(i, 1); pen.push(A); }
  if (out) { t.poke = null; t.act = 0; const j = Q && Q.hp > 0 ? i : t.party.findIndex(function (p) { return p.hp > 0; }); if (j >= 0) brSwap(B, t, j, true); else { t.poke = t.party[0]; t.act = 0; t.poke.x = t.x + 18; t.poke.y = t.y + 4; } }
  else if (Q && Q.hp > 0 && t.poke && t.poke.hp <= 0) brSwap(B, t, i, true);
  else t.act = Math.max(0, t.party.indexOf(t.poke));
  return '';
}
function brPenIn(B, t) { // your whole party is down but the pen has a fighter: it swaps in for the one that fainted (or joins, with room)
  const Q = brPenBest(t); if (!Q) return false; const A = t.poke && t.poke.hp <= 0 ? t.poke : t.party.find(function (p) { return p.hp <= 0; });
  if (t.party.length < BR_PARTY) return brJoin(B, t, Q);
  if (!A || brTrade(B, t, A, Q)) return false;
  if (t.self) B.feed.push({ msg: Q.m.name + ' came in from your pen; ' + A.m.name + ' rests there', col: '#9fe0ff', life: 220, dex: t.dex });
  return true;
}
// ---- the bag ----
function brGive(t, items) { // into the bag, up to each item's cap; returns what did not fit (or null)
  let left = null;
  for (const id in items) { const cap = BR_CAP[id] || 5, have = t.bag[id] || 0, n = Math.max(0, Math.min(items[id], cap - have)); if (n) t.bag[id] = have + n; if (items[id] > n) { left = left || {}; left[id] = items[id] - n; } }
  return left;
}
function brUse(B, t, id, on) { // one item from the bag, on whichever Pokemon it helps; false (with the reason, for you) if it does nothing. on: the Pokemon chosen on the Pokemon screen or in the bag (party or pen; no wait between items there), or t itself for a drink from the bag
  if (!brHas(t, id) || !t.alive || t.sky) return false;
  const K = BR_IT[id][2], v = BR_IT[id][3], P = t.poke, Q = on || P; let tgt = null, msg = '';
  if (on === t && K !== 'drink') return false; // (only a drink is for you)
  if (K === 'ball') return on ? false : brThrowSmart(B, t, id, 'lock'); // (at the wild Pokemon you locked onto, if any)
  if (K === 'held') { if (!Q || Q.evo) return false; brHold(B, t, Q, id); return true; } // to the Pokemon out (or the one chosen)
  if (K === 'tm') { const P2 = on ? (brTmFor(t, id, on) === on ? on : null) : brTmFor(t, id, P), mv = BR_TMS[v][1]; if (!P2) { if (t.self && !on) brTxt(B, t.x, t.y - 62, 'No one here can learn ' + BRM[mv].n, '#c5cde4', false, t.y); return false; } return brOffer(B, t, P2, mv, id, !on); } // spent only once the move is learned
  if (t.itemCd > 0 && !on) return false;
  if (K === 'heal') { const fr = id === 'full'; if (Q && Q.hp > 0 && !Q.evo && (Q.hp < Q.mhp || (fr && (Q.st || Q.conf > 0 || Q.seed)))) { tgt = Q; const h = Math.min(Q.mhp - Q.hp, Math.ceil(Q.mhp * v)); Q.hp += h; msg = h ? '+' + h + ' HP' : 'CURED'; if (fr) { Q.st = null; Q.conf = 0; Q.seed = null; } } } // Full Restore: every HP and any condition
  else if (K === 'cure') { if (Q && Q.hp > 0 && (Q.st || Q.conf > 0 || Q.seed)) { tgt = Q; Q.st = null; Q.conf = 0; Q.seed = null; msg = 'CURED'; } }
  else if (K === 'drink') { if ((!on || on === t) && brThirsty(t)) { tgt = t; const h = Math.min(t.mhp - t.hp, v); t.hp += h; msg = '+' + Math.round(h) + ' HP'; } else if (!on) { if (t.self) brTxt(B, t.x, t.y - 62, 'You have all your HP', '#c5cde4', false, t.y); return false; } }
  else if (K === 'vit') { if (Q && Q.hp > 0 && !Q.evo && (Q.vit ? Q.vit[v] : 0) < 3) { tgt = Q; Q.vit = Q.vit || [0, 0, 0, 0, 0, 0]; Q.vit[v]++; brLevel(Q, Q.lv); msg = BR_VITMSG[v]; } else if (Q && Q.hp > 0 && !Q.evo) { if (t.self && !on) brTxt(B, t.x, t.y - 62, Q.m.name + ' has had 3 ' + BR_IT[id][0] + ' already', '#c5cde4', false, t.y); return false; } }
  else if (K === 'rev') { tgt = on ? (on.hp <= 0 ? on : null) : P && P.hp <= 0 ? P : t.party.find(function (p) { return p.hp <= 0; }) || null;
    if (tgt) { tgt.hp = Math.max(1, Math.round(tgt.mhp * v)); tgt.faintT = 0; tgt.st = null; tgt.conf = 0; tgt.cast = tgt.act = null; if (tgt === P) { P.x = t.x + 18; P.y = t.y + 4; t.sendT = 0; } msg = 'REVIVED'; } }
  else if (K === 'candy') { if (Q && Q.hp > 0 && Q.lv < BR_LVMAX && !Q.evo) { tgt = Q; brGain(B, t, Q, (Q.lv + 1) * (Q.lv + 1) * (Q.lv + 1) - Q.xp); } }
  else if (K === 'evo') { tgt = on ? (brEvoItem(on, id) ? on : null) : P && P.hp > 0 && brEvoItem(P, id) ? P : t.party.find(function (p) { return brEvoItem(p, id); }) || null; if (tgt) brEvolve(B, t, tgt, brEvoItem(tgt, id), tgt !== P || P.hp <= 0); }
  else if (K === 'x') { if (Q === P && P && P.hp > 0 && !(t.ride && t.ride.W) && !((id === 'xatk' ? P.power : P.haste) > 0)) { tgt = P; if (id === 'xatk') { P.power = 900; msg = 'ATTACK UP'; } else { P.haste = 900; msg = 'SPEED UP'; } } } // not while the boost is still running (and only for the Pokemon out: a boost ends in the ball)
  else if (K === 'mega') { const why = brMgWhy(t, Q); if (why) { if (t.self && !on) brTxt(B, t.x, t.y - 62, why, '#c5cde4', false, t.y); return false; } tgt = Q; brMegaGo(B, t, Q); }
  if (!tgt) { if (t.self && !on) brTxt(B, t.x, t.y - 62, "It won't have any effect.", '#c5cde4', false, t.y); return false; }
  t.bag[id]--; t.itemCd = BR_ITEM_CD;
  const out = tgt === P && P.hp > 0, x = out ? P.x : t.x, y = out ? P.y : t.y;
  if (msg) brTxt(B, x, y - 46, msg, K === 'x' ? '#ff9a5a' : K === 'vit' ? '#ffd23f' : K === 'drink' ? '#9fe0ff' : '#6ae08a', true, y);
  if (brNear(B, x, y)) { sfx('use'); if (K === 'heal' || K === 'rev' || K === 'cure' || K === 'drink') { if (!pfxPlay('holy/heal', x, y, { f: function () { return { x: out ? P.x : t.x, y: out ? P.y - P.z : t.y }; } })) emit('magic', x, y, 4, 22, { spd: 0.8, up: 1.6, life: 28, s: 4, jx: 24, jy: 12, ty: 17 }); } }
  if (t.self && K !== 'evo' && K !== 'mega') B.feed.push({ msg: K === 'drink' ? 'You drank the ' + BR_IT[id][0] + ': ' + msg : 'Used ' + BR_IT[id][0] + (tgt !== P ? ' on ' + tgt.m.name : '') + (on && msg && msg !== 'REVIVED' ? ': ' + msg : ''), col: '#b8f0c8', life: 140, dex: t.dex });
  if (on && B.mgr) B.mgr.last = { id: id, P: tgt, msg: msg };
  return true;
}
function brThirsty(t) { return Math.ceil(t.hp) < t.mhp; } // (since 1.97.0) short of HP as the HUD shows it, rounded up: the storm takes a fraction a frame, and a drink had gone on the third of a point it left
function brDrinkFor(t) { if (!brThirsty(t)) return null; const miss = t.mhp - t.hp, ids = ['fresh', 'soda', 'lemon']; let best = null; // the smallest drink that fills you up, else the biggest you have
  for (let i = 0; i < ids.length; i++) if (brHas(t, ids[i])) { best = ids[i]; if (BR_IT[ids[i]][3] >= miss) return best; } return best; }
function brVitFor(t) { const P = t.poke; if (!P || P.hp <= 0 || P.evo) return null; for (let i = 0; i < BR_VITS.length; i++) { const id = BR_VITS[i]; if (brHas(t, id) && (P.vit ? P.vit[i] : 0) < 3) return id; } return null; }
function brHealPick(B, t) { // what R would use: a Revive if the Pokemon out has fainted, a Full Heal for a status, the right size of Potion, then a Revive for the bench, then a drink for you
  const P = t.poke, pick = function (ids) { for (let i = 0; i < ids.length; i++) if (brHas(t, ids[i])) return ids[i]; return null; }; let id = null;
  const dr = brDrinkFor(t), Z = B.zone, zx = (t.room ? t.room.dx : t.x) - Z.cx, zy = (t.room ? t.room.dy : t.y) - Z.cy;
  if (dr && t.hp <= t.mhp * 0.4 && Z.phase > 0 && zx * zx + zy * zy > Z.r * Z.r) return dr; // the storm hurts you whatever your Pokemon does: a drink first there. (Out of it a standing Pokemon takes every hit for you, so it comes first: since 1.50.0; from 1.47.0 a drink always came first at 40%)
  if (P && P.hp <= 0) id = pick(['revive', 'maxrev']);
  if (!id && P && P.hp > 0 && P.st) id = pick(P.hp < P.mhp * 0.5 ? ['full', 'fullheal'] : ['fullheal', 'full']);
  if (!id && P && P.hp > 0 && P.hp < P.mhp && !(dr && P.mhp - P.hp < P.mhp * 0.1 && t.mhp - t.hp >= 10)) { const miss = (P.mhp - P.hp) / P.mhp; /* (since 1.64.0 not a Potion for a scratch while a drink would heal you: R had spent a Potion on 1 HP and left you at 12) */ id = miss > 0.7 ? pick(['maxpot', 'hyper', 'full', 'super', 'potion']) : miss > 0.45 ? pick(['hyper', 'super', 'maxpot', 'potion', 'full']) : miss > 0.25 ? pick(['super', 'potion', 'hyper', 'maxpot', 'full']) : pick(['potion', 'super', 'hyper', 'maxpot', 'full']); }
  if (!id && P && P.hp > 0 && (P.conf > 0 || P.seed)) id = pick(['fullheal']); // confusion passes soon: never a Full Restore for it
  if (!id && t.party.some(function (p) { return p.hp <= 0; })) id = pick(['revive', 'maxrev']);
  if (!id && dr) id = dr; // your Pokemon are fine, or there is no Revive for the one out: a drink for you
  return id; }
function brHealSmart(B, t) { // R: the item brHealPick chooses
  const P = t.poke, id = brHealPick(B, t);
  if (!id) { if (t.self && t.itemCd <= 0) brTxt(B, t.x, t.y - 62, P && P.hp <= 0 ? (!t.party.some(function (q) { return q.hp > 0; }) ? (brPenBest(t) ? 'No Revive: bring one in from your pen (' + brKey(B, 'Tab', 'View', 'POKÉMON') + ')' : 'No Revive: catch a wild one, or find a Pokémon Center') : B.touch ? 'No Revive: tap your party to switch, or find a Pokémon Center' : 'No Revive: switch (' + (padOn ? 'LB / RB' : 'Q/E') + ') or find a Pokémon Center') : P && P.hp >= P.mhp && !P.st ? (brThirsty(t) ? 'No drink to heal you' : 'Already healthy') : 'No healing items', '#c5cde4', false, t.y); return false; }
  return brUse(B, t, id);
}
function brHealNudge(B) { const s = B.self, P = s.poke; // (since 1.49.0) when R (HEAL) would save the day, what it would do: 'HEAL YOURSELF' (you under 30%, and R drinks), 'REVIVE X' (the Pokemon out has fainted; since 1.50.0) or 'HEAL X' (it is under a quarter of its HP), else ''. Since 1.50.0 it always names what R really uses
  if (!s.alive || s.sky || B.ph !== 'play' || B.won || B.mgr || s.itemCd > 0) return '';
  const id = brHealPick(B, s), K = id ? BR_IT[id][2] : ''; if (!id) return '';
  if (K === 'drink') return s.hp < s.mhp * 0.3 ? 'HEAL YOURSELF' : '';
  if (!P) return '';
  if (P.hp <= 0) return K === 'rev' ? 'REVIVE ' + P.m.name.toUpperCase() : '';
  return P.hp < P.mhp * 0.25 && (K === 'heal' || K === 'cure') ? 'HEAL ' + P.m.name.toUpperCase() : ''; }
function brUseSmart(B, t) { // X: an evolution item that works, else a Rare Candy, else an X item (in a fight the X item comes first, and against a trainer or the raid a Key Stone before that)
  if (brHas(t, 'key') && !brMgWhy(t, t.poke) && brFoeNear(B, t, 420, true)) return brUse(B, t, 'key');
  if (t.poke && t.poke.hp > 0 && brFoeNear(B, t, 420)) { if (brHas(t, 'xatk') && !(t.poke.power > 0)) return brUse(B, t, 'xatk'); if (brHas(t, 'xspd') && !(t.poke.haste > 0)) return brUse(B, t, 'xspd'); }
  let stone = null; for (let i = 0; i < BR_EVOIT.length; i++) { const id = BR_EVOIT[i]; if (brHas(t, id) && t.party.some(function (p) { return brEvoItem(p, id); })) { if (!t.self) return brUse(B, t, id); stone = stone || id; } } // (since 1.64.0 your stones wait for you to choose, in the bag: X had turned an Eevee on the bench into whatever the first stone made)
  if (brHas(t, 'candy') && t.poke && t.poke.hp > 0 && t.poke.lv < BR_LVMAX) return brUse(B, t, 'candy');
  { const id = brVitFor(t); if (id) return brUse(B, t, id); } // a vitamin for the Pokemon out
  if (brHas(t, 'xatk') && t.poke && !(t.poke.power > 0)) return brUse(B, t, 'xatk');
  if (brHas(t, 'xspd') && t.poke && !(t.poke.haste > 0)) return brUse(B, t, 'xspd');
  { const tm = brTmNext(B, t); if (tm) return brUse(B, t, tm); } // then a TM someone can learn
  if (t.self && t.itemCd <= 0) brTxt(B, t.x, t.y - 62, stone ? 'Evolution stones: choose who in your bag (' + brKey(B, 'B', 'View, then RB', 'BAG') + ')' : brHas(t, 'key') && !brMgWhy(t, t.poke) ? 'Your Key Stone waits for a trainer or the raid' : 'Nothing to use', '#c5cde4', false, t.y); return false;
}
