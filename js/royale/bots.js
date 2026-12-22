'use strict';
// Royale: how rival trainers think: threats, fleeing, finding a way, using items.
function brThreat0(B, t, o) { // (since 1.71.0) is o a danger to bot t, whose Pokemon is low? A wild one; a trainer that hurt it in the last 5 s; or one with a Pokemon fit to fight that is you, is after it, or stands within 130 px. A trainer busy with someone else is not
  if (o.wild) return true; const H = t.hurtBy, oi = o._i !== undefined ? o._i : (o._i = B.tr.indexOf(o)); if (H && H[oi] > B.t - 300) return true;
  if (!(o.poke && o.poke.hp > o.poke.mhp * 0.3)) return false;
  return !!o.hum || (o.chase === t && B.t - (o.chaseT || -1e9) < 60) || (o.x - t.x) * (o.x - t.x) + (o.y - t.y) * (o.y - t.y) < 130 * 130;
}
function brThreat(B, t, o) { if (t.thrO === o && t.thrT > B.t) return true; const r = brThreat0(B, t, o); if (r && !o.wild) { t.thrO = o; t.thrT = B.t + 150; } return r; } // (a threat stays one for 2.5 s: at a fixed distance the bot had flipped between running and heading for the Center every tick)
function brAfter(B, t, o) { if (o.wild || o.hum) return true; const H = t.hurtBy, oi = o._i !== undefined ? o._i : (o._i = B.tr.indexOf(o)); return (o.chase === t && B.t - (o.chaseT || -1e9) < 90) || !!(H && H[oi] > B.t - 300); } // is it after this bot?
function brFleeDir(B, t, near, zx, zy, zr, dz) { // away from every threat at once (the nearer, the stronger), turned along the safe circle's edge rather than out into the storm
  let vx = 0, vy = 0; const dn = Math.hypot(near.x - t.x, near.y - t.y) || 1, R = Math.max(260, dn * 1.6);
  for (let j = 0; j < B.all.length; j++) { const o = B.all[j]; if (o === t || !o.alive || o.sky || o.cap || (o.room || null) !== (t.room || null)) continue;
    if (o !== near && (o.wild ? o.foe !== t : !brThreat0(B, t, o))) continue;
    const ex = t.x - o.x, ey = t.y - o.y, dd = Math.hypot(ex, ey) || 1; if (dd > R && o !== near) continue; vx += ex / (dd * dd); vy += ey / (dd * dd); }
  let l = Math.hypot(vx, vy); if (l < 1e-9) { vx = t.x - near.x; vy = t.y - near.y; l = Math.hypot(vx, vy) || 1; } let ux = vx / l, uy = vy / l;
  const px = t.x + ux * 160, py = t.y + uy * 160;
  if (dz > 1 && (px - zx) * (px - zx) + (py - zy) * (py - zy) > zr * zr) { const rx = (t.x - zx) / dz, ry = (t.y - zy) / dz, out = ux * rx + uy * ry;
    if (out > 0) { const tx = -ry, ty = rx, sg = ux * tx + uy * ty >= 0 ? 1 : -1; ux = tx * sg - rx * 0.35; uy = ty * sg - ry * 0.35; const k = Math.hypot(ux, uy) || 1; ux /= k; uy /= k; } }
  return { x: ux, y: uy };
}
function brStuck(B, t, d, near) { // (since 1.71.0) a watchdog: no step closer to where it is going in 4 s, and the errand is given up for a while. The old count of blocked steps (blk > 150) was undone by every sidestep, and never fired
  if (Math.abs(t.destX - (t.pgX || 0)) > 30 || Math.abs(t.destY - (t.pgY || 0)) > 30 || (t.room || null) !== (t.pgR || null)) { t.pgX = t.destX; t.pgY = t.destY; t.pgR = t.room || null; t.pgD = d; t.pgT = B.t; return false; }
  if (d < t.pgD - 12) { t.pgD = d; t.pgT = B.t; return false; }
  if (B.t - t.pgT < 240 || d < 4) return false;
  t.pgT = B.t; t.pgD = 1e9; const w = t.why;
  if (w === 'loot' && t.loot) { t.lootNo = t.loot; t.lootNoT = B.t + 1800; t.loot = null; }
  else if (w === 'pc') t.pcCd = Math.max(t.pcCd || 0, 600);
  else if (w === 'fight' && near) { t.ign = near; t.ignT = B.t + 300; }
  else if (w === 'bait' && t.bait) { t.ign = t.bait; t.ignT = B.t + 600; t.bait = null; }
  else if (w === 'chase') t.chase = null;
  else if (t.room) t.inT = Math.max(t.inT || 0, 900);
  if (t.ride && !(t.downT > B.t)) { if (brDismount(B, t, 0)) t.rideNo = B.t + 240; } // a mount that cannot get through: get down
  return true;
}
function brNavStep(B, t, d) { // the next corner on the way to the bot's destination; null: walk straight at it
  const M = B.map; if (t.room || !M.nav || d < 40) { t.nav = null; return null; }
  let N = t.nav; const gx = t.destX, gy = t.destY;
  if (N && (Math.abs(N.gx - gx) > 40 || Math.abs(N.gy - gy) > 40 || B.t - N.t > 360 || (B.t - N.t > 30 && ((N.pts && t.blk > 40) || (!N.pts && t.blk > 24) || (N.pts && (B.t + (t.dex | 0)) % 10 === 0 && !islClear(M, t.x, t.y, N.pts[N.i].x, N.pts[N.i].y)))))) N = t.nav = null; // somewhere new, an old plan, or stuck on it: plan again (since 1.71.0 also when the corner it walks to has gone out of sight, or a straight line turned out blocked)
  if (!N) { if (B.navN >= 3) return null; B.navN++; // a few plans a tick at most; the rest walk straight for now
    if (islClear(M, t.x, t.y, gx, gy, true)) { t.nav = { gx: gx, gy: gy, t: B.t, pts: null }; return null; } // (a straight line over dry ground; across the shallows the search decides whether wading pays, since 1.100.0)
    N = t.nav = { gx: gx, gy: gy, t: B.t, pts: islPath(M, t.x, t.y, gx, gy, 12000), i: 0 }; }
  if (!N.pts) return null;
  if (N.i < N.pts.length - 1) { const p = N.pts[N.i], q = N.pts[N.i + 1]; if ((p.x - t.x) * (p.x - t.x) + (p.y - t.y) * (p.y - t.y) < 25 || ((B.t + (t.dex | 0)) % 6 === 0 && islClear(M, t.x, t.y, q.x, q.y, !q.wade))) N.i++; } // on to the next corner once at this one, or once the next is in plain sight
  return N.pts[N.i];
}
function brBotRoom(B, t) { // inside: take the item ball, then head back out (soon, whatever happens: the circle is outside)
  const R = t.room, Z = B.zone, C = t.chase; t.inT = (t.inT || 0) + 1; let L = null;
  if ((R.dx - Z.cx) * (R.dx - Z.cx) + (R.dy - Z.cy) * (R.dy - Z.cy) > (Z.r - 40) * (Z.r - 40)) t.inT = Math.max(t.inT, 900); // the storm is at the door: out, now
  else if (C && C.alive && C.room === R && t.inT < 900 && t.poke && t.poke.hp > 0) { t.goOut = false; t.destX = C.x; t.destY = C.y + 10; t.holdT = 0; return; } // the trainer it followed in
  if (t.inT < 900) for (let k = 0; k < B.loot.length; k++) { const q = B.loot[k]; if (q.room === R && brFits(t, q)) { L = q; break; } }
  t.goOut = !L; t.destX = L ? L.x : R.ex; t.destY = L ? L.y : R.fy1 + 6; t.holdT = 0;
}
function brBotItems(B, t) { // a bot evolves what it can, eats its candy, and patches its Pokemon up
  if (!t.alive || t.sky) return; if (!(t.hT > B.t)) { t.hT = B.t + 120; for (let k = 0; k < t.party.length; k++) { const p = t.party[k]; if (p.held || p.evo) continue; const id = brHeldPick(t, p); if (id) brHold(B, t, p, id); } } // free hands take an item (no cooldown: it is not an item used)
  if (t.itemCd > 0) return; const P = t.poke;
  { const dr = brDrinkFor(t); if (dr && t.hp < t.mhp * 0.75 && (t.hp < t.mhp * 0.5 || !brFoeNear(B, t, 420)) && brUse(B, t, dr)) return; } // a drink once a rival has worn it down (at half HP in a fight, three quarters out of one)
  if (P && P.hp > 0 && (P.hp < P.mhp * 0.4 || (P.st && brHas(t, 'fullheal'))) && brHealSmart(B, t)) return;
  if (P && P.hp > 0 && P.hp < P.mhp * 0.3 && t.swapCd <= 0 && !brBoomPlan(B, t)) { let j = -1, bf = 0.5; for (let k = 0; k < t.party.length; k++) { const p = t.party[k]; if (p !== P && p.hp > bf * p.mhp && !p.evo) { bf = p.hp / p.mhp; j = k; } } if (j >= 0 && brSwap(B, t, j)) return; } // nothing to heal with: a fresh Pokemon from the bench
  const fight = P && P.hp > 0 && brFoeNear(B, t, 420);
  if (fight && brHas(t, 'key') && !brMgWhy(t, P) && P.hp > P.mhp * 0.4 && brFoeNear(B, t, 420, true)) { brUse(B, t, 'key'); return; } // (since 1.127.0)
  if (fight && brHas(t, 'xatk') && !(P.power > 0)) { brUse(B, t, 'xatk'); return; }
  if (fight && brHas(t, 'xspd') && !(P.haste > 0)) { brUse(B, t, 'xspd'); return; }
  for (let i = 0; i < BR_EVOIT.length; i++) { const id = BR_EVOIT[i]; if (brHas(t, id) && t.party.some(function (p) { return brEvoItem(p, id); })) { brUse(B, t, id); return; } }
  if (brHas(t, 'candy') && P && P.hp > 0 && P.lv < BR_LVMAX && !P.evo && !P.cast) { brUse(B, t, 'candy'); return; }
  if (!fight) { const id = brVitFor(t); if (id) { brUse(B, t, id); return; } }
  if (P && P.hp <= 0 && !t.party.some(function (p) { return p.hp > 0; })) { brHealSmart(B, t); return; }
  if (!(t.tmT > B.t) && !fight) { t.tmT = B.t + 120;
    for (const id in t.bag) { if (!(t.bag[id] > 0) || BR_IT[id][2] !== 'tm') continue; const i = BR_IT[id][3], mv = BR_TMS[i][1];
    for (let k = 0; k < t.party.length; k++) { const p = t.party[k]; if (!p.evo && brTmOk(p.dex, i) && p.mv.indexOf(mv) < 0 && brOffer(B, t, p, mv, id)) { t.itemCd = 30; return; } } } }
}
