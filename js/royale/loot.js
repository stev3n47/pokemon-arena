'use strict';
// Royale: what lies on the ground, going out, and the drop from the airship.
// ---- ground loot ----
function brLootRoll(tier, kind) { // what an item ball holds: one roll per tier step, Marts lean to balls and Centers to medicine
  const T = BR_LOOT[tier], out = {}, wt = function (e) { const K = e[0] === 'stone' ? 'evo' : e[0] === 'tm' || e[0] === 'held' || e[0] === 'vit' ? e[0] : BR_IT[e[0]][2]; return e[1] * (kind === 'mart' && K === 'ball' ? 2.5 : kind === 'mart' && K === 'tm' ? 1.5 : kind === 'center' && (K === 'heal' || K === 'rev' || K === 'cure' || K === 'drink') ? 2.5 : kind === 'mart' && K === 'drink' ? 2 : 1); };
  for (let k = 0; k <= tier; k++) { let tot = 0; for (let i = 0; i < T.length; i++) tot += wt(T[i]); let r = Math.random() * tot, e = T[0];
    for (let i = 0; i < T.length; i++) { r -= wt(T[i]); if (r <= 0) { e = T[i]; break; } }
    const id = e[0] === 'stone' ? BR_STONES[Math.floor(Math.random() * BR_STONES.length)] : e[0] === 'tm' ? 'tm' + Math.floor(Math.random() * BR_TMS.length) : e[0] === 'held' ? (Math.random() < 0.5 ? BR_HSPEC[Math.floor(Math.random() * BR_HSPEC.length)] : 'hb' + Math.floor(Math.random() * 18)) : e[0] === 'vit' ? BR_VITS[Math.floor(Math.random() * BR_VITS.length)] : e[0]; out[id] = (out[id] || 0) + e[2] + Math.floor(Math.random() * (e[3] - e[2] + 1)); }
  return out;
}
function brLootInit(B) { // item balls at the island's loot spots (nudged off anything solid), and a few more out in the long grass
  const M = B.map, R = Math.random; B.loot = [];
  for (let i = 0; i < M.loot.length; i++) { const L = M.loot[i]; let x = L.x, y = L.y; if (L.room == null && !islFree(M, x, y)) { const q = islLand(M, R, x, y, 40, 30); if (!q) continue; x = q.x; y = q.y; }
    B.loot.push({ x: x, y: y, tier: L.tier, kind: L.kind || (L.town >= 0 ? 'plaza' : 'wild'), items: null, ph: R() * 6.28, room: L.room != null ? M.rooms[L.room] : null, guise: L.room == null && L.kind !== 'drop' && R() < 0.055 && B.wk > 0 }); } // the odd item ball is a Voltorb in disguise (indoors is safe)
  for (let k = 0; k < 72 && B.hab.tall.length; k++) { const c = B.hab.tall[Math.floor(R() * B.hab.tall.length)]; B.loot.push({ x: (c % ISL_N) * 8 + 4, y: Math.floor(c / ISL_N) * 8 + 4, tier: R() < 0.12 ? 2 : R() < 0.35 ? 1 : 0, kind: 'wild', items: null, ph: R() * 6.28 }); }
  for (let i = 0; i < B.loot.length; i++) B.loot[i].roll = brLootRoll(B.loot[i].tier, B.loot[i].kind); // what is in each, known to nobody until it is opened (since 1.120.0 it is rolled here, not when you open it, so the match's number decides it)
}
function brFullList(t, items) { const L = []; for (const id in items) if (BR_IT[id]) L.push(BR_IT[id][0] + ' ' + (t.bag[id] || 0) + '/' + (BR_CAP[id] || 5)); return L.slice(0, 2).join(', ') + (L.length > 2 ? ', …' : ''); } // 'Potion 5/5, Poké Ball 15/15'
function brMakeRoom(B, t, items) { // (since 1.49.0) your bag is full of a medicine or a drink this item ball holds: use one where it really helps, so the new one fits
  for (const id in items) { const K = BR_IT[id] && BR_IT[id][2]; if (!(K === 'heal' || K === 'cure' || K === 'rev' || K === 'drink') || (t.bag[id] || 0) < (BR_CAP[id] || 5)) continue;
    const P = K === 'drink' ? (t.mhp - t.hp >= 10 ? t : null) : brBagBest(B, id); if (!P || (K === 'heal' && P.mhp - P.hp < P.mhp * 0.1)) continue; // (not a Potion for a scratch)
    const cd = t.itemCd; if (brUse(B, t, id, P)) { t.itemCd = cd; if (!(B.t - (t.roomT || -1e9) < 90)) brTxt(B, t.x, t.y - 76, 'Bag full: used a ' + BR_IT[id][0] + ' to make room', '#b8f0c8', false, t.y); t.roomT = B.t; } } } // (since 1.50.0 it leaves R ready, and says so once however many it uses on a fallen trainer's bag; brUse already makes the sound)
function brResOk(B, t, L) { return !L.res || L.res === t || !L.res.alive || !(L.resT > B.t); } // a raid prize kept for its winner a while (since 1.67.0)
function brVolt(B, t, L) { const lv2 = brWildBand(B), gL = Math.max(BR_LV0, Math.min(lv2[0] + Math.floor(Math.random() * (lv2[1] - lv2[0] + 1)), brMedLv(B) + 1)), w = brWild(B, brWildForm(100, gL), gL, Math.round(L.x), Math.round(L.y), false, true); brWildRile(B, w, t, 600); } // that item ball was no item ball
function brVoltSay(B, L) { if (brNear(B, L.x, L.y)) { cry(100, 1.15, 0.45); brTxt(B, L.x, L.y - 40, "IT'S A VOLTORB!", '#ffb060', true, L.y); } }
function brPickup(B, t) { // walk over an item ball, or a fallen trainer's bag, to take what fits
  for (let i = B.loot.length - 1; i >= 0; i--) { const L = B.loot[i]; if (Math.abs(L.x - t.x) > 20 || Math.abs(L.y - t.y) > 16) continue;
    if (L.guise) { B.loot.splice(i, 1); if (RN) rnEmit(['gv', L.id, t.ni]); if (!RN || RN.host) brVolt(B, t, L); brVoltSay(B, L); continue; }
    if (!brResOk(B, t, L)) { if (t.self && !(t.resMsgT > B.t)) { t.resMsgT = B.t + 120; brTxt(B, t.x, t.y - 62, 'The raid prize is kept for ' + brName(L.res) + ' a few seconds', '#c5cde4', false, t.y); } continue; }
    if (!L.items) L.items = L.roll || brLootRoll(L.tier, L.kind);
    if (t.self) brMakeRoom(B, t, L.items);
    const had = Object.assign({}, t.bag), left = brGive(t, L.items), got = [];
    for (const id in L.items) { const n = (t.bag[id] || 0) - (had[id] || 0); if (n > 0) got.push([id, n]); }
    if (t.self && left && !(t.fullT > B.t)) { t.fullT = B.t + 120; brTxt(B, t.x, t.y - 62 - (got.length ? Math.min(4, got.length) * 13 : 0), (got.length ? 'No room for ' : 'Bag full: ') + brFullList(t, left), '#c5cde4', false, t.y); } // (since 1.49.0) what is full, and how full
    if (t.self) for (let k = 0; k < got.length; k++) if (!(had[got[k][0]] > 0)) { t.bagNew = t.bagNew || {}; t.bagNew[got[k][0]] = B.t + k * 0.01; } // NEW in the bag until you look (since 1.49.0; since 1.50.0 only a kind you had none of, not a restock)
    if (!got.length) continue;
    if (left) L.items = left; else B.loot.splice(i, 1); if (RN) rnEmit(left ? ['l=', L.id, left] : ['l-', L.id]);
    if (brNear(B, t.x, t.y)) { sfx(t.self ? 'item' : 'pick'); if (!pfxPlay('pickups/collect-burst', L.x, L.y - 6)) emit('spark', L.x, L.y - 6, 4, 8, { spd: 2, up: 1, life: 14 }); for (let k = 0; k < got.length && k < 4; k++) brTxt(B, t.x, t.y - 64 - k * 13, '+' + got[k][1] + ' ' + BR_IT[got[k][0]][0], '#bff0ff', false, t.y); }
    if (t.self) for (let k = 0; k < got.length; k++) if (BR_IT[got[k][0]][2] === 'held' && t.poke && !t.poke.held && !t.poke.evo) brHold(B, t, t.poke, got[k][0]); // free hands: it takes it at once
    if (t.self && !B.tipKey && got.some(function (g) { return g[0] === 'key'; })) { B.tipKey = true; brTip(B, brKeyTip(B, t), false, '', 0, function () { return brHas(B.self, 'key'); }); } // (since 1.127.0)
    if (t.self && !B.tipBag) { B.tipBag = true; brTip(B, brKey(B, 'Press B', 'Press View, then RB,', 'Tap BAG at the start of your item bar') + ' to see everything in your bag, by pocket', false, 'bag'); } // (since 1.49.0)
    if (t.self) for (let k = 0; k < got.length; k++) if (BR_IT[got[k][0]][2] === 'tm') { const P = brTmFor(t, got[k][0], t.poke); if (P) brOffer(B, t, P, BR_TMS[BR_IT[got[k][0]][3]][1], got[k][0], true); } // a TM someone can use: the learn card comes up (skip it to keep the TM)
    if (t.self) B.feed.push({ msg: 'Found ' + got.map(function (g) { const n = BR_IT[g[0]][0]; return g[1] > 1 ? g[1] + ' ' + (BR_IT[g[0]][2] === 'vit' || /s$/.test(n) ? n : /[^aeiou]y$/.test(n) ? n.slice(0, -1) + 'ies' : n + 's') : n; }).join(', '), col: '#bff0ff', life: 170 });
  }
}
function brRecord(B) { // your Royale record, kept in this browser: played, wins, best place, KOs, catches
  if (!B.place || brRuleAny(B.rule)) return; /* (since 1.120.0 not a match with changed rules) */ const R = st.br, me = B.self;
  if (RN && ROOM && !B.rec && ROOM.rec && ROOM.rec[0] === ROOM.got) B.rec = ROOM.rec[1]; // (since 1.123.0: your page was loaded again after this match had been counted)
  if (B.rec) { if (B.place < B.rec.place) { if (B.place === 1) R.w++; if (B.place < R.best) { R.best = B.place; B.rec.best = true; } B.rec.place = B.place; save(); brgoSub(); } return; } // (since 1.102.0) the crown on KOs after you and the last rival went out on the same tick: the match had stayed saved as 2nd place, with no win
  B.rec = { best: !R.n || B.place < R.best, first: !R.n, place: B.place };
  R.n++; if (B.place === 1) R.w++; if (!R.best || B.place < R.best) R.best = B.place; R.k += me.kills || 0; R.c += me.caught || 0; save(); brgoSub(); if (RN && ROOM) { ROOM.rec = [ROOM.got, B.rec]; rmKeep(); }
}
function brgoSub() { const s = $('brgo').lastElementChild, R = st.br; if (s) s.textContent = R && R.n ? (R.w ? R.w + (R.w === 1 ? ' win · ' : ' wins · ') : '') + 'best #' + R.best + ' · ' + R.n + ' played' : '24 trainers'; if (s && (brSeedQ > 0 || brRuleQ)) s.textContent = brSeedQ > 0 ? 'Match ' + brSeedQ % 2147483647 : 'Your rules'; } // the menu button (a match from a link waits there until it is played: since 1.120.0)
function brGone(B, t, src) { // a trainer is out: their bag falls where they stood, and your result is fixed
  for (let i = 0; i < t.party.length; i++) { const p = t.party[i]; if (p.held) { t.bag[p.held] = (t.bag[p.held] || 0) + 1; p.held = null; } } // what its Pokemon held falls with the bag
  let n = 0; const it = {}; for (const id in t.bag) if (t.bag[id] > 0) { it[id] = t.bag[id]; n++; } t.bag = {};
  it.potion = (it.potion || 0) + 1; if (Math.random() < 0.3) it.revive = (it.revive || 0) + 1; n++; // since 1.42.0 a fallen trainer's bag always has some medicine (the bots had used theirs: 8 test matches left 1 Potion and no Revives in all their bags)
  if (n && (!RN || RN.host)) brDrop(B, { x: t.x, y: t.y, tier: 2, kind: 'drop', items: it, drop: true, ph: Math.random() * 6.28, room: t.room || null });
  t.outAt = B.t;
  if (t.self) { let ahead = 0; for (let i = 0; i < B.others.length; i++) if (B.others[i].alive || B.others[i].outAt === B.t) ahead++; B.place = ahead + 1; B.outT = B.t; B.banner = null; B.spec = src && !src.wild && src.alive ? src : null; B.outBy = src && src !== t && !src.wild ? brName(src) : null; if (!RN || RN.host) brRecord(B); }
  if (B.spec === t) B.spec = src && !src.wild && src.alive ? src : B.specOn ? t : null; // watching: the one who beat them, or (since 1.95.0) the next in the roster after them (brStep moves on)
  return it;
}
function brDrop(B, L) { B.loot.push(L); if (RN) rnLootNew(B, L); } // something new lies on the island
// ---- the airship drop ----
function brShipInit(B) { // a straight run over the island from sea to sea; every bot picks a place to land and jumps when the ship is closest to it
  const a = Math.random() * 6.2832, c = ISL_W / 2, off = (Math.random() - 0.5) * 1800, px = -Math.sin(a) * off, py = Math.cos(a) * off, M = B.map, R = Math.random;
  const S = B.ship = { x0: c - Math.cos(a) * 3800 + px, y0: c - Math.sin(a) * 3800 + py, x1: c + Math.cos(a) * 3800 + px, y1: c + Math.sin(a) * 3800 + py, t: 0, T: BR_SHIP_T, a: a, x: 0, y: 0 }; S.x = S.x0; S.y = S.y0;
  const L = Math.hypot(S.x1 - S.x0, S.y1 - S.y0), ux = (S.x1 - S.x0) / L, uy = (S.y1 - S.y0) / L, off2 = function (q) { return Math.abs((q.x - S.x0) * uy - (q.y - S.y0) * ux); }; // how far a spot is from the flight line
  S.jumpBy = S.T; for (let k = S.T; k > 0; k -= 8) { const x = S.x0 + (S.x1 - S.x0) * k / S.T, y = S.y0 + (S.y1 - S.y0) * k / S.T; if (islReach(M, x, y) && !islSol(M, x, y)) { S.jumpBy = Math.max(60, k - 30); break; } } // the last moment the ship is still over the island
  const inTown = M.towns.map(function () { return 0; });
  for (let i = 0; i < B.nt.length; i++) { const t = B.nt[i]; if (t.hum) continue; let q = null;
    for (let k = 0; k < 12 && !q; k++) { const ti = M.towns.length && R() < 0.6 ? Math.floor(R() * M.towns.length) : -1, T = ti >= 0 && inTown[ti] < 2 ? M.towns[ti] : null, p = T ? islLand(M, R, T.x, T.y, T.r, 40) : islLand(M, R);
      if (p && off2(p) < 900) { q = p; if (T) inTown[ti]++; } } // a parachute steers about 960 px on the way down
    if (!q) { const s0 = 0.15 + R() * 0.7; q = islLand(M, R, S.x0 + (S.x1 - S.x0) * s0, S.y0 + (S.y1 - S.y0) * s0, 760, 60) || islLand(M, R) || { x: c, y: c }; }
    const s = clamp(((q.x - S.x0) * ux + (q.y - S.y0) * uy) / L, 0.04, 0.96);
    t.dropX = q.x; t.dropY = q.y; t.dropAt = Math.min(S.jumpBy, Math.round(s * S.T + (R() - 0.5) * 60 * S.T / 960)); }
  for (let i = 0; i < B.nt.length; i++) { const t = B.nt[i]; t.sky = 1; t.x = S.x; t.y = S.y; t.z = BR_SHIP_Z; }
}
function brJump(B, t) { const S = B.ship; t.sky = 2; t.fT = 0; t.x = S.x + (Math.random() - 0.5) * 30; t.y = S.y + (Math.random() - 0.5) * 20; t.z = BR_SHIP_Z; if (t.self) { if (B.mgr) brMgrClose(B); /* (the map: from here on you steer) */ sfx('fall'); B.feed.push({ msg: 'Jump! Steer to where you want to land', col: '#9fe0ff', life: 180 }); } }
function brLand(B, t) { // touch down on dry land (nudged off water and walls), with your Pokemon popping out beside you
  const M = B.map; if (!islFree(M, t.x, t.y) || !islReach(M, t.x, t.y) || islTerAt(M, t.x, t.y) === TT.BRIDGE) { const q = islLand(M, Math.random, t.x, t.y, 160, 120) || islLand(M, Math.random, t.x, t.y, 600, 200) || islLand(M, Math.random); if (q) { t.x = q.x; t.y = q.y; } }
  const H = t.hop; t.hop = null; if (H) t.shieldT = Math.max(t.shieldT || 0, B.t + 60); // off a sky taxi (since 1.121.0): a second's safety, and no new beginner's half minute
  t.sky = 0; t.z = 0; t.vx = t.vy = 0; t.destX = t.x; t.destY = t.y; t.holdT = 30; t.landT = H ? H.landT : B.t; B.all.push(t);
  const P = t.poke; if (P) { P.x = t.x + 18; P.y = t.y + 2; if (!islFree(M, P.x, P.y)) { P.x = t.x; P.y = t.y + 2; } if (brNear(B, P.x, P.y)) { if (H) brBallPuff(P); else pfxPlay('spawn/poof', P.x, P.y + 2); } }
  if (brNear(B, t.x, t.y)) { emit('dust', t.x, t.y, 2, 8, { spd: 1.2, life: 18, s: 4 }); gsAdd(t.x, t.y, 70, 3); if (t.self) { sfx('land'); B.shake = Math.min(12, B.shake + 5); padRumble(120, 0.5, 0.2); } }
  if (t.self) { $('battle').classList.remove('brsky'); hc.brMon = -1; if (H) return; brTip(B, 'Walk over the glowing item balls to fill your bag'); brTip(B, brKey(B, 'Press N or click the minimap for the big map: click it to set a waypoint', 'Press right on the D-pad for the big map: X or Y sets a waypoint', 'Tap the minimap for the big map: tap it to set a waypoint'), false, 'map'); }
}
function brSkyStep(B, inp) { // the ship flies on; people jump (bots at their spot, you when you press), fall and steer
  const S = B.ship; if (S && S.t < S.T + 300) { S.t++; const k = S.t / S.T; S.x = S.x0 + (S.x1 - S.x0) * k; S.y = S.y0 + (S.y1 - S.y0) * k; } // on past the coast once everyone is off
  for (let i = 0; i < B.tr.length; i++) { const t = B.tr[i]; if (!t.sky || t.sky === 3 || t.net) continue;
    if (t.sky === 1) { t.x = S.x; t.y = S.y;
      const go = t.self ? (inp.roll && B.t - B.t0 > 20) || S.t >= (S.jumpBy || S.T) : S.t >= t.dropAt || S.t >= (S.jumpBy || S.T); if (go) brJump(B, t); continue; } // (a second tap on the starter card is not a jump)
    t.fT++; const k = t.fT / BR_FALL_T; t.z = BR_SHIP_Z * Math.max(0, 1 - k) * (1 - k * 0.2);
    let ux = 0, uy = 0; if (t.self) { ux = inp.mx || 0; uy = inp.my || 0; const l = Math.hypot(ux, uy); if (l > 1) { ux /= l; uy /= l; }
      if (B.dropHold && performance.now() - B.dropHold.t0 > 220) B.dropTgt = brS2W(B, B.dropHold.x, B.dropHold.y); // a press held down: the spot under it, moving on with the camera
      const T = B.dropTgt || (B.wpGo && B.wp) || null; if (ux || uy) { B.dropTgt = null; B.wpGo = false; } else if (T) { const dx = T.x - t.x, dy = T.y - t.y, d = Math.hypot(dx, dy); if (d > BR_GLIDE) { ux = dx / d; uy = dy / d; } else { t.x = T.x; t.y = T.y; } } } // the keys or the stick steer; a click sets a spot to glide to; with neither, the drop glides to your waypoint (since 1.65.0)
    else { const dx = t.dropX - t.x, dy = t.dropY - t.y, d = Math.hypot(dx, dy); if (d > 4) { ux = dx / d; uy = dy / d; } }
    const sp = BR_GLIDE; t.x = clamp(t.x + ux * sp, 40, ISL_W - 40); t.y = clamp(t.y + uy * sp, 40, ISL_W - 40); t.vx = ux * sp; t.vy = uy * sp;
    if (ux || uy) { if (Math.abs(ux) > Math.abs(uy)) t.dir = ux > 0 ? 2 : 6; else t.dir = uy > 0 ? 0 : 4; }
    if (t.fT >= BR_FALL_T) brLand(B, t); }
  if (B.ph === 'ship' && !B.self.sky) B.ph = 'play';
}
function brPickStarter(B, i) { // your partner for the match
  if (B.ph !== 'pick') return; if (RN) { rnPick(B, i); return; } const O = B.offer || BR_STARTERS; brPickGo(B, O[i] || O[Math.floor(Math.random() * O.length)]);
}
function brPickGo(B, dex) { // and off you go
  const s = B.self;
  s.poke = brMon(dex, B.lv0, s.x + 18, s.y + 2); s.party = [s.poke].concat(B.mates); s.act = 0; s.pref = brPref(s.poke); scGet(dex, 2);
  B.ph = 'ship'; B.t0 = B.t - B.clock0; sfx('pick'); cry(dex, 1, 0.3); msndWantMv(s.poke.mv); brMfxWant(s.poke.mv); B.feed.push({ msg: s.poke.m.name + ', I choose you!', col: '#ffd23f', life: 200, dex: s.dex }); if (B.rule.at) brSetDown(B);
  if (netWarned && netBack && !B.tipNet) { B.tipNet = true; brTip(B, netMsg(), true); } // (since 1.75.0) the warning came as a toast in the menu: while the host still fails, say it again in the match
}
