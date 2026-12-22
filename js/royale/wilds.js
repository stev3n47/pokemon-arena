'use strict';
// Royale: wild Pokemon: who lives where, how they behave, and the raid.
// ---- wild Pokemon ----
function brHabitats(M) { // the cells each kind of wild Pokemon spawns on, gathered once (every other cell is plenty)
  const N = ISL_N, H = { tall: [], forest: [], rock: [], shore: [], grass: [], water: [] };
  for (let cy = 4; cy < N - 4; cy += 2) for (let cx = 4; cx < N - 4; cx += 2) {
    const i = cy * N + cx, t = M.ter[i];
    if (t <= TT.SHAL && M.sol[i] === 1) { H.water.push(i); continue; } // open water: aquatic spawns live here (the swimmers)
    if (!M.walk[i] || (M.reach && M.reach[i] === 65535)) continue; const x = cx * 8 + 4, y = cy * 8 + 4; let town = false;
    for (let k = 0; k < M.towns.length && !town; k++) { const T = M.towns[k]; town = (T.x - x) * (T.x - x) + (T.y - y) * (T.y - y) < T.r * T.r; } if (town) continue;
    if (t === TT.TALL) H.tall.push(i); else if (t === TT.FOREST) H.forest.push(i); else if (t === TT.ROCK) H.rock.push(i); else if (t === TT.GRASS) H.grass.push(i);
    else if (t === TT.SHAL) { if (M.wet && M.wet[i] <= 2) H.shore.push(i); } // (the water Pokemon wade in the shallows off the beach too)
    else if (t === TT.SAND) { let wet = false; for (let o = -4; o <= 4 && !wet; o += 4) for (let p = -4; p <= 4 && !wet; p += 4) if (M.ter[(cy + o) * N + cx + p] <= TT.SHAL) wet = true; if (wet) H.shore.push(i); }
  }
  return H;
}
function brWildPick(hab, tier) { // tier 0 rim / 1 mid / 2 core: the island's own difficulty gradient — stronger species nearer the heart, dragons deep inland
  const L = BR_HAB[hab]; let tot = 0; const w = new Array(L.length);
  for (let i = 0; i < L.length; i++) { const pk = BR_PACK[L[i][0]], s = BYDEX[L[i][0]] ? BYDEX[L[i][0]].bst : 300;
    const tw = tier === 2 ? (s >= 500 ? 2.4 : s >= 400 ? 1.4 : 0.55) : tier === 1 ? (s >= 400 ? 1.25 : 0.9) : (s >= 500 ? 0.35 : 1);
    w[i] = L[i][1] * tw / (pk ? (pk[0] + pk[1]) / 2 : 1); tot += w[i]; }
  let r = Math.random() * tot; for (let i = 0; i < L.length; i++) { r -= w[i]; if (r <= 0) return L[i][0]; } return L[0][0];
}
function brWild(B, dex, L, x, y, raid, ag, nt) { // ag: its temper, when the spawn has already decided it; nt: (online) the host's, whose chances have been drawn there
  const P = brMon(dex, L, x, y), w = { wild: true, raid: !!raid, dex: P.dex, x: x, y: y, vx: 0, vy: 0, fx: 0, fy: 1, dir: 0, step: 0, alive: true, hp: 1, mhp: 1, hit: 0, elimT: 0, stagT: 0, rollT: 0, rollCd: 0, kills: 0,
    poke: P, party: [P], act: 0, hx: x, hy: y, hb: 0, foe: null, foeT: 0, think: 10, wT: 30 + Math.floor(Math.random() * 200), wx: x, wy: y, awake: true, cap: null, leash: raid ? 440 : 300, pref: brPref(P),
    agg: !!raid || (ag !== undefined ? ag : brWildAgg(B, P.dex)), hunt: false, warnT: 0, warnD: 0, calmT: 0, shy: !raid && BR_SHY.has(P.dex), brave: null, tele: P.dex === 63 || P.dex === 64, fleeT: 0, fleeCd: 0, fleeFrom: null, fa: 0 };
  if (raid) { P.mhp = Math.round(P.mhp * 3.5); P.hp = P.mhp; P.big = 1.75; P.hpx = 3.5; } else if (!nt && Math.random() < (w.tele ? 0.6 : 0.22)) P.nap = 1200 + Math.floor(Math.random() * 3600); // some are asleep in the grass: sneak up and throw
  if (!nt && !raid && (P.dex === 11 || P.dex === 14)) { w.cocoon = 1; P.nap = 1e9; } // a cocoon rests: a Metapod or Kakuna hangs dormant until struck (or caught — sleepers are the easiest)
  if (!nt && !raid && Math.random() < 1 / 300) { w.shiny = P.shiny = 1; scGet(P.dex + SHI); } // one in three hundred glitters: the same Pokemon in its shiny colours (since 1.124.0; before, only a gold star told it apart). brShinySeen greets it once it is on your screen
  P.fy = 1; B.wilds.push(w); B.all.push(w); if (RN && !nt) { w.wid = ++RN.wn; RN.W.set(w.wid, w); } return w;
}
function brMedLv(B) { // the middle standing trainer's best level, worked out once a second
  if (B.medT > B.t) return B.medLv; const a = []; for (let i = 0; i < B.tr.length; i++) { const t = B.tr[i]; if (!t.alive || t.sky) continue; let b = 0; for (let k = 0; k < t.party.length; k++) b = Math.max(b, t.party[k].lv); a.push(b); }
  a.sort(function (x, y) { return x - y; }); B.medT = B.t + 60; B.medLv = a.length ? a[a.length >> 1] : B.lv0; return B.medLv;
}
function brSeesOther(B, x, y) { for (let i = 0; i < B.hum.length; i++) { const o = B.hum[i]; if (o.self || !o.alive) continue; const q = o.room ? { x: o.room.dx, y: o.room.dy } : o; if (Math.abs(x - q.x) < (o.vhw || 300) * 1.2 + 60 && Math.abs(y - q.y) < (o.vhh || 180) * 1.2 + 60) return true; } return false; } // (online) in another player's sight, or nearly
function brWildSpawn(B, far, nr) { // one wild Pokemon in its habitat inside the safe circle (the next one, while it is announced); far: out of your sight; nr: within 900 px of you, so it shows on your minimap, at about your level ({x, y, lv})
  const Z = B.zone, H = B.hab; let hab = 'tall', r = Math.random();
  for (let i = 0; i < BR_HABW.length; i++) { r -= BR_HABW[i][1]; if (r <= 0) { hab = BR_HABW[i][0]; break; } }
  if (!H[hab].length) hab = 'tall'; if (!H[hab].length || (Z.closing ? Z.targetR : Z.r) < 60) return null;
  const cx = Z.closing ? Z.tcx : Z.cx, cy = Z.closing ? Z.tcy : Z.cy, zr = Math.max(0, (Z.closing ? Z.targetR : Z.r) - 30), vx = vw / (B.zoom || 1) * 0.6 + 60, vy = vh / (B.zoom || 1) * 0.6 + 60, vR = B.self && B.self.room, cvx = vR ? vR.dx : B.camX, cvy = vR ? vR.dy : B.camY; // (indoors: what you see on the way out)
  const gap = clamp(zr * 0.35, 70, 240), seen = zr < Math.max(vx, vy) * 1.1; // since 1.42.0: the gap kept round trainers shrinks with the circle, and once the circle fits on screen a wild may come out of the grass in sight
  let cells = H[hab];
  if (zr < ISL_W * 0.2) { const hs = [hab, 'tall', 'grass', 'forest', 'rock', 'shore']; cells = []; // a small circle: draw from the cells inside it (sixteen draws from the whole island almost never landed in a circle under 1% of it)
    for (let j = 0; j < hs.length && !cells.length; j++) { const L = H[hs[j]]; for (let i = 0; i < L.length; i++) { const c = L[i], x = (c % ISL_N) * 8 + 4, y = Math.floor(c / ISL_N) * 8 + 4; if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= zr * zr) cells.push(c); } if (cells.length) hab = hs[j]; }
    if (!cells.length) return null; }
  for (let k = 0; k < (nr ? 96 : 16); k++) { // (before, the 240 px gap round every trainer, the rule against spawning in view and those draws left nowhere to spawn from about 8:30: no wilds at all in the last circles)
    const c = cells[Math.floor(Math.random() * cells.length)], x = (c % ISL_N) * 8 + 4, y = Math.floor(c / ISL_N) * 8 + 4;
    if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > zr * zr) continue;
    if (nr && (x - nr.x) * (x - nr.x) + (y - nr.y) * (y - nr.y) > 900 * 900) continue;
    if (far && !seen && ((Math.abs(x - cvx) < vx && Math.abs(y - cvy) < vy) || brSeesOther(B, x, y))) continue;
    let crowd = false; for (let i = 0; i < B.wilds.length && !crowd; i++) { const o = B.wilds[i]; crowd = o.alive && Math.abs(o.hx - x) < 56 && Math.abs(o.hy - y) < 56; } if (crowd) continue;
    let nearTr = false; for (let i = 0; i < B.all.length && !nearTr; i++) { const o = B.all[i]; nearTr = !o.wild && o.alive && !o.sky && !o.room && Math.abs(o.x - x) < gap && Math.abs(o.y - y) < gap; } if (nearTr) continue; // wild ones never pop up beside a trainer
    const lv = brWildBand(B), cap = brMedLv(B) + (brClock(B) > 240 * 60 * BR_CLOCK_K * B.sk ? 4 : 3), l1 = Math.max(BR_LV0, Math.min(lv[1], cap)), l0 = Math.max(BR_LV0, Math.min(lv[0], l1 - 4)); let L = nr ? Math.max(BR_LV0, nr.lv - 2 + Math.floor(Math.random() * 4)) : l1 <= l0 ? l1 : l0 + Math.floor(Math.random() * (l1 - l0 + 1)); // near you: 2 below your best to 1 above it (since 1.68.0); never far above the trainers still standing (from the drop on: the clock alone ran wilds 5-8 levels past them in minutes 2-4)
    const dc = Math.hypot(x - ISL_W / 2, y - ISL_W / 2) / (ISL_W / 2), tier = dc < 0.45 ? 2 : dc < 0.8 ? 1 : 0;
    const base = brWildPick(hab, tier); let dex = brWildForm(base, L); const ag = brWildAgg(B, dex);
    if (ag && L > brMedLv(B) - 1) { L = Math.max(2, brMedLv(B) - 1); dex = brWildForm(base, L); } // one that attacks on sight is a level below the middle trainer at most
    if (ag) { const sk = Math.max(0, Math.round(((BYDEX[dex] ? BYDEX[dex].bst : 400) - 400) / 50)); if (sk) { L = Math.max(2, L - sk); dex = brWildForm(base, L); } } // (since 1.67.0) and a strong kind a level lower for each 50 its base stats run past 400: Aerodactyl, Scyther and Pinsir had beaten your Pokémon more often than not
    const w0 = brWild(B, dex, L, x, y, false, ag && !BR_SHY.has(dex)), pk = BR_PACK[dex]; // (since 1.102.0 a Gyarados rolled red and moved down to a Magikarp is a shy Magikarp: it had hunted your Pokemon, then run when hit)
    if (hab === 'water') w0.aqua = 1; // swims in the water it spawned in; it never comes ashore
    if (B.zone.phase >= 4 && !w0.cocoon && Math.random() < 0.5) w0.poke.nap = Math.max(w0.poke.nap || 0, 1800 + Math.floor(Math.random() * 1800)); // late in a match half of them doze: a trainer whose team is down can still sneak up and catch one
    if (B.t && brNear(B, x, y)) { pfxPlay('spawn/poof', x, y + 2); brTxt(B, x, y - 40, '!', '#9fe0ff', true, y); } // (in sight, late on: it comes out of the grass; not while the match is being set up)
    if (pk && !w0.agg && !w0.aqua) { const gn = pk[0] + Math.floor(Math.random() * (pk[1] - pk[0] + 1)) - 1;
      for (let g = 0; g < gn; g++) { const px = x + (Math.random() * 2 - 1) * 26, py = y + (Math.random() * 2 - 1) * 26;
        if (islFree(B.map, px, py) && islReach(B.map, px, py) && (px - cx) * (px - cx) + (py - cy) * (py - cy) <= zr * zr) { const gL = Math.max(2, L - Math.floor(Math.random() * 3)); const gw = brWild(B, brWildForm(base, gL), gL, Math.round(px), Math.round(py), false, ag); gw.group = w0; } } } // the rest of its flock or herd, a level or two off
    return w0;
  }
  return null;
}
function brWildTick(B, w) { // a wild Pokemon: dozes, ambles round its patch, and fights back (the aggressive ones start it)
  const P = w.poke, M = B.map;
  if (w.cap) { brCapTick(B, w); return; }
  if (!w.awake || P.hp <= 0) return;
  brMonTick(B, w); if (P.hp <= 0 || !w.alive) return;
  if (w.mgW) brMgWake(B, w); if (P.evo) { w.vx = w.vy = 0; P.moving = false; return; }
  if (P.nap > 0) { P.nap--; P.moving = false; w.vx = w.vy = 0;
    if (!w.cocoon && (B.t + (w.hx | 0)) % 10 === 0) for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (o.wild || !o.alive || o.sky || o.sneak || Math.abs(o.vx) + Math.abs(o.vy) < 1.2) continue; const dx = o.x - P.x, dy = o.y - P.y; if (dx * dx + dy * dy < 56 * 56) { P.nap = 0; if (brNear(B, P.x, P.y)) brTxt(B, P.x, P.y - 44, '!', '#ffd23f', true, P.y); break; } } // someone ran right past: it wakes (sneak up instead)
    return; }
  if (w.dazeT > B.t) { w.vx = w.vy = 0; P.moving = false; return; } // just out of a ball: dazed for a moment, time for another throw
  if (!w.aqua && (B.t + (w.hx | 0)) % 30 === 7 && !P.act && !islFree(M, P.x, P.y)) { const q = islLand(M, Math.random, P.x, P.y, 48, 24); if (q) { P.x = q.x; P.y = q.y; } } // wedged in a rock or a tree: step out
  let F = w.foe; const hd2 = (P.x - w.hx) * (P.x - w.hx) + (P.y - w.hy) * (P.y - w.hy);
  if (F && (!F.alive || F.sky || F.room || (F.ride && F.ride.W) || F.shieldT > B.t || !(F.poke && F.poke.hp > 0) || brHid(B, F, P.x, P.y) || --w.foeT <= 0 || hd2 > w.leash * w.leash || (w.hunt && !w.warnT && brFarFrom(P, F, BR_HUNT_OFF)))) { // lost interest, gone indoors, nothing left to fight, too far from home, or (a fight it started) you got away
    if (w.hunt) w.calmT = B.t + 300; F = w.foe = null; w.hunt = false; if (w.warnT) { w.warnT = 0; if (!P.act) P.z = 0; } }
  if (w.fleeCd > 0) w.fleeCd--;
  if ((B.t + (w.hx | 0) * 97) % 2400 === 1 && brNear(B, P.x, P.y)) cry(brVo(P), 1, 0.15); // now and then it calls out: you can hear the island's wildlife around you
  if (!F && w.agg && !(w.calmT > B.t) && (B.t + (w.hx | 0)) % 20 === 0) { const R = w.raid ? 300 : BR_AGG_R; let bd = R * R;
    for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (o.wild || !o.alive || o.sky || (o.ride && o.ride.W) || o.shieldT > B.t || !(o.poke && o.poke.hp > 0) || brHid(B, o, P.x, P.y) || (w.raid ? o.poke.lv <= P.lv - 5 : B.t - (o.landT || 0) < BR_AGG_GRACE || o.poke.lv < P.lv - 4)) continue; /* (just landed: left alone a while; nor does it pick on a Pokemon far weaker than itself) */ const tp = brTgtPt(o), d2 = (tp.x - P.x) * (tp.x - P.x) + (tp.y + 12 - P.y) * (tp.y + 12 - P.y); const e2 = d2 * (o.sneak ? (islTerAt(M, o.x, o.y) === TT.TALL ? 9 : 4.8) : 1); if (e2 < bd) { bd = e2; F = o; } } // (sneaking: under half the distance, a third of it in tall grass)
    if (F) { w.foe = F; w.foeT = w.raid ? 600 : BR_HUNT_T; w.hunt = !w.raid; w.warnT = w.raid ? 0 : BR_WARN; w.warnM = 1e9; w.warnD = Math.sqrt(bd / (F.sneak ? (islTerAt(M, F.x, F.y) === TT.TALL ? 9 : 4.8) : 1)); if (!w.raid && brNear(B, P.x, P.y)) cry(P.dex, 1, 0.22); } } // (the red '!' badge: brWildTag)
  if (!F && w.shy && !(w.fleeT > 0) && w.fleeCd <= 0 && (B.t + (w.hx | 0)) % 10 === 3) { let bd = 120 * 120, T = null; // a trainer close by: it runs (a sneaking one gets under half as close)
    for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (o.wild || !o.alive || o.sky || o.room) continue; const e2 = ((o.x - P.x) * (o.x - P.x) + (o.y - P.y) * (o.y - P.y)) * (o.sneak ? (islTerAt(M, o.x, o.y) === TT.TALL ? 9 : 4.8) : 1); if (e2 < bd) { bd = e2; T = o; } }
    if (T) brWildFlee(B, w, T); }
  let ux = 0, uy = 0, sp = 0;
  if (F && w.warnT > 0) { // the warning: it squares up to you and hops, and does nothing else yet
    const tp = brTgtPt(F), dx = tp.x - P.x, dy = tp.y + 12 - P.y, d = Math.hypot(dx, dy) || 1; w.warnT--; w.warnM = Math.min(w.warnM, d); P.fx = dx / d; P.fy = dy / d; if (!P.act) P.z = w.warnT ? Math.abs(Math.sin((BR_WARN - w.warnT) * 0.21)) * 5 : 0;
    if (!w.warnT) { w.think = 4; if (d > Math.min(w.warnD, w.warnM) + 24 || d > BR_AGG_R * 1.35) /* (since 1.110.0 from the closest you came during the warning: walking up or down the screen at it, you were never let go, as you kept closing in while you reacted) */ { w.foe = F = null; w.hunt = false; w.calmT = B.t + 300; } } } // you backed off in time: it lets you go
  else if (F) {
    if (--w.think <= 0) { w.think = w.raid ? 10 + Math.floor(Math.random() * 18) : 16 + Math.floor(Math.random() * 22); if (w.raid || brGang(B, w, F) < 2) { const c0 = P.cast, a0 = P.act; brBotFight(B, w, F); if ((P.cast && P.cast !== c0) || (P.act && P.act !== a0)) w.hitT = B.t; } } // (a wild one is a little slower to act than a trainer's: a raid boss isn't; since 1.67.0 no more than two wild ones go at the same trainer at once, as four Pidgey had knocked out a Pokémon five levels above them)
    const tp = brTgtPt(F), dx = tp.x - P.x, dy = tp.y + 12 - P.y, d = Math.hypot(dx, dy) || 1;
    const pf = F.hum ? Math.min(w.pref, Math.max(80, brViewW(B, F) * 0.375)) : w.pref; /* (since 1.67.0) at you it keeps within what your screen shows: on an upright phone a third of the raid's attacks had come from off the screen; since 1.93.0 off the screen at all it comes in, as on a wide screen the range reached past its top and bottom edges; since 1.105.0 out from under the HUD too, as a trainer does: under the item bag it had neither fired nor moved */ if (d > pf * 1.1 || (F.hum && !F.room && d > 40 && !brSeen(B, F, P.x, P.y - 12, 12))) { ux = dx / d; uy = dy / d; sp = 1.3; } else if (d < pf * 0.5 && pf > 120) { ux = -dx / d; uy = -dy / d; sp = 1; }
  } else if (w.fleeT > 0) { const f = w.fleeFrom; w.fleeT--; // running: straight away from them, turning along a wall, and never out into the storm
    if (!f || !f.alive || f.sky || f.room) w.fleeT = 0;
    else { const a = Math.atan2(P.y - f.y, P.x - f.x) + w.fa, Z = B.zone, zx = Z.cx - P.x, zy = Z.cy - P.y, zd = Math.hypot(zx, zy) || 1; ux = Math.cos(a); uy = Math.sin(a); sp = 1.5;
      if (zd > Z.r - 90) { ux += zx / zd * 1.3; uy += zy / zd * 1.3; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; }
      if ((P.x - f.x) * (P.x - f.x) + (P.y - f.y) * (P.y - f.y) > 340 * 340) w.fleeT = 0; }
    if (w.fleeT <= 0) { w.hx = P.x | 0; w.hy = P.y | 0; w.wT = 60; w.fa = 0; } // safe: this is home now
  } else if (hd2 > 60 * 60) { const d = Math.sqrt(hd2); ux = (w.hx - P.x) / d; uy = (w.hy - P.y) / d; sp = 0.9; } // amble home
  else if (--w.wT <= 0) { w.wT = 120 + Math.floor(Math.random() * 300); const a = Math.random() * 6.2832, r = 12 + Math.random() * 46; w.wx = w.hx + Math.cos(a) * r; w.wy = w.hy + Math.sin(a) * r; if (w.aqua && islTerAt(M, w.wx, w.wy) > TT.SHAL) { w.wx = w.hx; w.wy = w.hy; } } // an aquatic one only wanders through water
  else { const dx = w.wx - P.x, dy = w.wy - P.y, d = Math.hypot(dx, dy); if (d > 3) { ux = dx / d; uy = dy / d; sp = 0.5; } }
  const ox = P.x, oy = P.y;
  if (sp && !P.cast && !P.act && !P.evo && !brGripped(P) && !(P.st && (P.st.k === 2 || P.st.k === 3))) { sp *= (P.gzT >= B.t - 1 ? 0.45 : 1) * clamp(0.8 + P.m.st[5] / 260, 0.8, 1.3) * (P.st && P.st.k === 1 ? 0.75 : 1) * (P.haste > 0 ? 1.3 : 1) * (!brSwims(P) && islTerAt(M, P.x, P.y) === TT.SHAL ? 0.75 : 1); const blk = (w.aqua ? islMoveA : islMove)(M, P, ux * sp, uy * sp); if (w.fleeT > 0) w.fa = blk ? (w.fa + (w.dex & 1 ? 0.45 : -0.45)) % 6.2832 : w.fa * 0.97; if (blk && !F) w.wT = 0; if (blk && !F && hd2 > 3600) { if (++w.hb > 90) { w.hx = P.x | 0; w.hy = P.y | 0; w.hb = 0; } } else w.hb = 0; } // boxed in on the way home: this is home now
  w.vx = P.x - ox; w.vy = P.y - oy; P.moving = Math.abs(w.vx) + Math.abs(w.vy) > 0.15;
  if (P.aimT <= 0 && !P.cast && P.moving) { const l = Math.hypot(w.vx, w.vy) || 1; P.fx = w.vx / l; P.fy = w.vy / l; } else if (P.act) P.moving = true;
  P.row = ((2 - Math.round(Math.atan2(P.fy, P.fx) / 0.7854)) % 8 + 8) % 8; w.x = P.x; w.y = P.y;
}
function brGang(B, w, F) { let n = 0; for (let i = 0; i < B.wilds.length; i++) { const o = B.wilds[i]; if (o !== w && o.alive && !o.raid && o.foe === F && (o.poke.cast || o.poke.act || B.t - (o.hitT || -999) < 50)) n++; } return n; } // how many other wild ones are going at F right now
function brWildRile(B, w, t, T) { // a trainer's Pokemon picked a fight: most fight back; a shy one makes up its mind once whether to stand or run
  if (w.net) return; if (w.shy) { if (w.brave === null) w.brave = Math.random() < 0.35; if (!w.brave) { brWildFlee(B, w, t); return; }
    w.shy = false; if (brNear(B, w.poke.x, w.poke.y)) brTxt(B, w.poke.x, w.poke.y - 44, '!', '#ff7070', true, w.poke.y); }
  w.foe = t; w.foeT = T; w.awake = true; w.fleeT = 0; w.hunt = false; if (w.warnT) { w.warnT = 0; if (!w.poke.act) w.poke.z = 0; } // you started it (or carried on): no warning, no letting you go
}
function brFarFrom(P, F, r) { const tp = brTgtPt(F), dx = tp.x - P.x, dy = tp.y + 12 - P.y; return dx * dx + dy * dy > r * r; }
function brWildFlee(B, w, t) { // a shy wild Pokemon runs from trainer t; Abra and Kadabra teleport (then they're too tired to for a while)
  if (w.net) return; const P = w.poke; w.foe = null; w.awake = true; P.nap = 0;
  if (!t || P.hp <= 0 || w.cap || brGripped(P) || (P.st && (P.st.k === 2 || P.st.k === 3))) return; // asleep, frozen or held: it can't
  if (w.tele && w.fleeCd <= 0 && !P.act && !P.cast && !(w.dazeT > B.t)) { /* (since 1.102.0 not while dazed from breaking out of a ball: the time for another throw; they had teleported on the spot) */ const ax = P.x - t.x, ay = P.y - t.y, l = Math.hypot(ax, ay) || 1, Z = B.zone;
    let q = islLand(B.map, Math.random, P.x + ax / l * 210, P.y + ay / l * 210, 80, 40); if (q && (q.x - Z.cx) * (q.x - Z.cx) + (q.y - Z.cy) * (q.y - Z.cy) > (Z.r - 60) * (Z.r - 60)) q = null;
    if (q) { if (brNear(B, P.x, P.y)) { if (!pfxPlay('spawn/poof', P.x, P.y + 2)) emit('magic', P.x, P.y, 12, 10, { spd: 1.6, life: 14, s: 3, ty: 0 }); brTxt(B, P.x, P.y - 44, 'TELEPORT', '#d8b0ff', true, P.y); sfx('warp'); }
      P.x = w.x = q.x; P.y = w.y = q.y; w.hx = w.wx = q.x | 0; w.hy = w.wy = q.y | 0; w.fleeT = 0; w.fleeCd = 420; P.hit = 0; return; } }
  if (!(w.fleeT > 0) && brNear(B, P.x, P.y)) brTxt(B, P.x, P.y - 44, '!', '#8fd0ff', true, P.y);
  w.fleeT = Math.max(w.fleeT, 100 + Math.floor(Math.random() * 60)); w.fleeFrom = t; w.fleeCd = Math.max(w.fleeCd, 300);
}
function brWildDownFx(B, w) { const D = w.poke; if (brNear(B, D.x, D.y)) { cry(brVo(D), 0.8, w.raid ? 0.35 : 0.16); burstParts(D.m.ty[0], D.x, D.y - 14, w.raid ? 30 : 10); sfx('ko'); pfxPlay('spawn/poof', D.x, D.y + 2); } }
function brWildDown(B, w, src) { // a wild Pokemon fainted: experience for whoever did it, and the raid's prize
  const D = w.poke; D.hp = 0; D.faintT = 30; D.st = null; D.cast = D.act = null; D.z = 0; D.nap = 0; D.seed = D.grip = null; w.alive = false; w.cap = null;
  brWildDownFx(B, w); w.gone = -2;
  let top = null, tb = 0; if (w.raid && w.dmg) for (const k in w.dmg) { const o = B.tr[k]; if (o && o.alive && w.dmg[k] > tb) { tb = w.dmg[k]; top = o; } } // (since 1.67.0) a raid's prize is for whoever did the most to it: the last hit had taken the double experience, and the Master Ball went to whoever walked over it first
  if (src && !src.wild && src.poke) brXp(B, src, brXpFor(D.lv, src.poke.lv) * (w.raid && (!top || top === src) ? 2 : 1));
  if (top && top !== src && top.poke) brXp(B, top, brXpFor(D.lv, top.poke.lv) * 2);
  if (w.raid) { brDrop(B, { x: D.x, y: D.y, tier: 2, kind: 'drop', items: Object.assign({ master: 1, candy: 2, maxrev: 1, ultra: 3 }, brRaidN(B, w) > MGA ? { key: 1 } : null), drop: true, ph: 0, res: top, resT: B.t + 900 }); // kept for them for 15 s
    brRaidWon(B, brRaidN(B, w), src, top); if (RN) rnEmit(['rk', src ? rnId(src) : -1, top ? top.ni : -1, brRaidN(B, w)]); }
}
function brWildWant(B) { const Z = B.zone; return Math.round(B.wk * Math.min(Math.round((Z.phase >= 4 ? 10 : 20) + 170 * clamp(Z.r / (ISL_W * 0.732), 0, 1)), 4 + Math.round(Z.r * Z.r / 12100))); } // how many wild Pokemon the circle has room for
function brWildUpkeep(B) { // every half second: keep the wilds topped up inside the circle, send the ones the storm reaches away, wake the ones near people
  if (RN && !RN.host) { brWildSweep(B); return; } // (online the host sees to them)
  const Z = B.zone, want = brWildWant(B), lo = Math.min(brWildBand(B)[0], brMedLv(B)) - 3; let n = 0, cull = 2; // (want: about as many to the square mile as on the old, smaller island)
  const PL = []; for (let i = 0; i < B.hum.length; i++) { const o = B.hum[i]; if (!o.alive || o.sky || !o.party) continue; const hb = o.party.reduce(function (a, p) { return Math.max(a, p.lv); }, 0); if (hb) PL.push({ o: o, hb: hb, x: o.room ? o.room.dx : o.x, y: o.room ? o.room.dy : o.y, nb: 0 }); } /* (since 1.93.0 indoors too, at the door: inside, the fair fights near you had been cleared away) */ // for each person: their best level, and how many wild ones within 900 px of them are a fair fight for it (3 below to 4 above)
  for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i]; if (!w.alive) continue; n++; if (w.cap) continue; const P = w.poke;
    if ((P.x - Z.cx) * (P.x - Z.cx) + (P.y - Z.cy) * (P.y - Z.cy) > (Z.r + 30) * (Z.r + 30) && !w.raid) { w.alive = false; P.faintT = 0; P.hp = 0; if (brNear(B, P.x, P.y)) pfxPlay('spawn/poof', P.x, P.y + 2); continue; }
    let mine = false; for (let j = 0; j < PL.length && !w.raid; j++) { const q = PL[j]; if (Math.abs(P.x - q.x) < 1200 && Math.abs(P.y - q.y) < 1200 && P.lv >= q.hb - 3) { mine = true; if (P.lv <= q.hb + 4 && (P.x - q.x) * (P.x - q.x) + (P.y - q.y) * (P.y - q.y) < 900 * 900) q.nb++; } }
    if (!w.raid && !w.foe && cull > 0 && P.lv < lo && !mine && !brNearAny(B, P.x, P.y)) { w.alive = false; P.faintT = 0; P.hp = 0; cull--; n--; continue; } // out of sight and long outlevelled: a fresh one spawns in its place
    if (w.raid && !w.foe && Z.phase >= 5 && !brNearAny(B, P.x, P.y)) { w.alive = false; P.hp = 0; P.faintT = 0; rnSay(B, P.m.name + (brFlies(P) ? ' flew away' : ' left the island'), '#ffd23f', 200); continue; } // the last circles are for trainers
    if (w.raid && !w.foe && !(w.flyT > B.t) && !brNearAny(B, P.x, P.y) && (Z.closing ? (P.x - Z.tcx) * (P.x - Z.tcx) + (P.y - Z.tcy) * (P.y - Z.tcy) > Z.targetR * Z.targetR : (P.x - Z.cx) * (P.x - Z.cx) + (P.y - Z.cy) * (P.y - Z.cy) > (Z.r - 40) * (Z.r - 40))) {
      if ((Z.closing ? Z.targetR : Z.r) < 500) { w.alive = false; P.hp = 0; P.faintT = 0; rnSay(B, P.m.name + (brFlies(P) ? ' flew away' : ' left the island'), '#ffd23f', 200); continue; } } // (the storm is closing on it and the circles are small now: it leaves)
    if (w.raid && !w.foe && !(w.flyT > B.t) && Z.closing && Z.targetR >= 500 && (P.x - Z.tcx) * (P.x - Z.tcx) + (P.y - Z.tcy) * (P.y - Z.tcy) > Z.targetR * Z.targetR && !brNearAny(B, P.x, P.y)) { const q = islLand(B.map, Math.random, Z.tcx, Z.tcy, Z.targetR * 0.6, 80); if (q) { w.flyT = B.t + 1800; P.x = w.x = w.hx = Math.round(q.x); P.y = w.y = w.hy = Math.round(q.y); rnSay(B, P.m.name + (brFlies(P) ? ' flew into the circle' : ' moved into the circle'), '#ffd23f', 200); } } // once, and never into the last small circles, where it would wipe everyone's team
    let aw = !!w.foe; for (let j = 0; j < B.all.length && !aw; j++) { const o = B.all[j]; const ox = o.room ? o.room.dx : o.x, oy = o.room ? o.room.dy : o.y; aw = !o.wild && o.alive && Math.abs(ox - P.x) < 1100 && Math.abs(oy - P.y) < 900; } w.awake = aw; }
  if (B.ph === 'play' && B.wk) { let sp = false; for (let j = 0; j < PL.length; j++) { const q = PL[j]; if (!q.o.room && q.nb < 10 && (n < want ? q.nb < 4 || Math.random() < 0.5 : q.nb < 4 && n < want + 8)) { sp = true; if (brWildSpawn(B, true, { x: q.o.x, y: q.o.y, lv: q.hb })) n++; } } if (!sp && n < want) brWildSpawn(B, true); } // about half of them near you at your level (on your minimap), and a few past the count while fewer than 4 are near (since 1.68.0: wild ones levelled with the trainers, and those below them were cleared away, so a player who trained on wild ones found none to fight after 5:00 and fell 15 levels behind by 11:00)
  brWildSweep(B);
}
function brWildSweep(B) { // those that are gone
  for (let i = B.all.length - 1; i >= 0; i--) { const o = B.all[i]; if (o.wild && !o.alive && !o.cap && o.poke.faintT <= 0) B.all.splice(i, 1); }
  for (let i = B.wilds.length - 1; i >= 0; i--) { const o = B.wilds[i]; if (!o.alive && !o.cap && o.poke.faintT <= 0) B.wilds.splice(i, 1); }
}
function brRaidSpawn(B) { // the raid lands inside the next circle: a legendary bird, or one that Mega Evolves
  const Z = B.zone, M = B.map, Q = B.plan.raid, c = (Q && Math.hypot(Q.x - Z.tcx, Q.y - Z.tcy) < Z.targetR ? Q : null) || islLand(M, Math.random, Z.tcx, Z.tcy, Math.max(60, Z.targetR * 0.6), 120) || islLand(M, Math.random, Z.cx, Z.cy, Math.max(80, Z.r * 0.5), 120); if (!c) return;
  const d = Q ? Q.d : 144 + Math.floor(Math.random() * 3), lv = Math.min(28, Math.max(15, brMedLv(B) + 5)) - (BR_MGLV[d - MGA] || 0), w = brWild(B, d > MGA ? d - MGA : d, lv, Math.round(c.x), Math.round(c.y), true); // a legendary 5 levels above the middle trainer (15 to 28): since 1.42.0, as a fixed Lv 30 it landed when trainers were Lv 11-12 and was never beaten in 8 test matches; since 1.67.0 5 above, not 8, as a lone player's three lost to it every time until the middle trainer was about Lv 18
  B.raid = w; w.calmT = B.t + 180; /* (since 1.110.0 3 s before it picks a fight on its own: it had landed beside a trainer and hit at once, with no warning; hitting it still starts the fight) */ scGet(w.dex, true); w.poke.mv = brRaidMv(B, w.poke); if (d > MGA) { w.mgW = 1; w.pref = brPref(w.poke); brMgFetch(w.dex, true); } // a legendary knows its big move (Ice Beam, Thunderbolt's kin, Flamethrower) whatever its level
  let where = -1, bd = 900 * 900; for (let i = 0; i < M.towns.length; i++) { const T = M.towns[i], d2 = (T.x - c.x) * (T.x - c.x) + (T.y - c.y) * (T.y - c.y); if (d2 < bd) { bd = d2; where = i; } }
  brRaidSay(B, d, lv, where); if (RN) rnEmit(['rd', 1, d, lv, where]);
}
function brRaidSay(B, dex, lv, ti) { // it has landed, near town ti (-1: nowhere near one)
  const n = monOf(dex).name, T = B.map.towns[ti]; B.feed.push({ msg: 'Raid: ' + n + ' Lv ' + lv + (T ? ' near ' + T.name : '') + '! Prize: Master Ball' + (dex > MGA ? ' and Key Stone' : ''), col: '#ffd23f', life: 360 }); B.banner = { name: 'Raid: ' + n, t: B.t }; sfx('ult'); cry(dex % MGA, 0.9, 0.4);
}
function brRaidScr(B, dex) { // the roost is announced a moment before the bird lands (since 1.120.0 with the cry of the one that is coming)
  cry(dex % MGA, 0.9, 0.5); if (dex > MGA) brMgFetch(dex - MGA); B.feed.push({ msg: dex > MGA ? 'Mega energy is gathering somewhere on the island…' : 'A legendary screech echoes across the island…', col: '#ffd23f', life: 300 });
}
function brRaidWon(B, dex, src, top) { // and it is beaten: by whom, and whose the prize is
  const n = monOf(dex).name, by = src && !src.wild; B.feed.push({ msg: (by ? brName(src) + ' defeated ' + n : n + ' fainted') + '! It dropped a Master Ball' + (dex > MGA ? ' and a Key Stone' : '') + (top ? (top.self ? ' for you' : ' for ' + brName(top)) : ''), col: '#ffd23f', life: 300, dex: by ? src.dex : null });
}
