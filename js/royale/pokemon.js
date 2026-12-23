'use strict';
// Royale: the Pokemon screen: your party and your pen.
// ===== THE POKEMON SCREEN (since 1.36.0): your party and your pen; use an item on any of them, send one out, bring one in, swap, release one =====
// Tab or I opens it (or the ball beside your party HUD); the match waits while it is open. The pen holds up to BR_PEN catches made
// while your party is full. Since 1.42.0 SWAP (X) trades a pen Pokemon for a party one (or moves one to a free slot), a released one
// goes back to the wild, and a whole party down with a fighter in the pen is never stuck. Items used here need no wait between them.
function brMgrOpen(B, tab) { const s = B.self, map = tab === 'map'; if (((!s.alive || B.won || s.sky) && !map) || (B.ph !== 'play' && !(map && B.ph === 'ship')) || paused || B.mgr || (RN && RN.over)) return; // tab: 'mon' (your Pokemon), 'bag' (since 1.48.0) or 'map' (since 1.49.0; on the airship and the drop too)
  held.up = held.dn = held.lf = held.rt = 0; held.basic = false; held.brCmd = null; held.moveT = 0; held.dodgeT = 0; held.basicT = 0; brAimReset();
  B.mgr = { tab: tab === 'bag' || map ? tab : 'mon', sel: Math.max(0, s.party.indexOf(s.poke)), rel: null, swap: null, msg: null, pg: 0, last: null, pk: 0, it: null, itJ: 0 }; if (!map) brLearnBack(B, s); sfx('pick'); (B.used = B.used || {})[B.mgr.tab] = B.t + 1; // (a tip about a screen you have opened is dropped)
  if (RN && !B.onTold) { B.onTold = true; brMgrMsg(B, 'The match goes on while this is open', '#ffd23f'); } if (B.mgr.tab === 'bag') { brBagFix(B, true); return; } if (map) return;
  if (!s.party.some(function (p) { return p.hp > 0; }) && brPenBest(s)) { const Q = brPenBest(s); B.mgr.sel = 3 + s.pen.indexOf(Q); brMgrMsg(B, s.party.length < BR_PARTY ? 'Bring ' + Q.m.name + ' into your party' : 'Your party has fainted: SWAP ' + Q.m.name + ' in for one of them', '#ffe08a'); } }
function brMgrClose(B) { if (!B || !B.mgr) return; const N = B.self.bagNew, Sn = B.mgr.seen; if (N && Sn) for (const id in Sn) delete N[id]; B.mgr = null; last = performance.now(); } // (what you looked at in the bag is no longer NEW)
function brMgrTab(B, tab) { const M = B.mgr; if (!M || M.tab === tab || ((B.self.sky || !B.self.alive || B.won || M.fly) && tab !== 'map')) return; M.forP = tab === 'bag' && M.tab === 'mon' ? brMgrList(B.self)[M.sel] || null : null; M.tab = tab; M.swap = null; M.rel = null; M.msg = null; (B.used = B.used || {})[tab] = B.t + 1; if (tab === 'bag') brBagFix(B, true); else if (tab === 'mon') brLearnBack(B, B.self); sfx('cursor'); } // POKEMON | BAG at the top of the card (since 1.94.0 a move offer that lapsed comes back on the POKEMON tab however you reach it: from the map it had not)
function brMgrList(s) { const q = s.pen || []; return [s.party[0], s.party[1], s.party[2], q[0], q[1], q[2]]; } // slots 0-2: the party, 3-5: the pen
function brMgrSel(B) { const L = brMgrList(B.self); if (!L[B.mgr.sel]) B.mgr.sel = Math.max(0, L.findIndex(Boolean)); return L[B.mgr.sel] || null; }
function brMgrMsg(B, t, c) { B.mgr.msg = { t: t, c: c || '#e8eeff', until: performance.now() + 2800 }; }
function brMgrPick(B, i, go) { const M = B.mgr, L = brMgrList(B.self); M.fs = -1; // go: a tap or a number key (with a swap waiting, a Pokemon or a free slot on the other side completes it)
  if (go && M.swap && brMgrSwapOk(B, i)) { brMgrSwapTo(B, i); return; }
  if (!L[i]) return; if (go && M.swap && L[i] !== M.swap) M.swap = null; // (one on the same side: the swap is off, and that one is chosen)
  if (M.sel !== i) { M.sel = i; M.rel = null; M.pg = 0; sfx('cursor'); } }
function brMgrStep(B, d) { const M = B.mgr, L = brMgrList(B.self), at = M.swap && M.fs >= 0 ? M.fs : M.sel; for (let k = 1; k <= 6; k++) { const i = (at + d * k + 60) % 6; if (L[i] && (!M.swap || L[i] === M.swap || brMgrSwapOk(B, i))) { brMgrPick(B, i); return; } if (M.swap && !L[i] && brMgrSwapOk(B, i)) { M.fs = i; sfx('cursor'); return; } } } // the next Pokemon; with a swap waiting, also a free slot that can take it (M.fs: since 1.96.0 a controller can reach one), and since 1.98.0 only the ones that can take it (A on one on the same side had dropped the swap and sent that one out)
function brMgrSwapOk(B, i) { // with a swap waiting, can slot i take it? (a Pokemon on the other side, or a free slot there)
  const s = B.self, A = B.mgr.swap; if (!A) return false; const fromPen = s.party.indexOf(A) < 0, L = brMgrList(s);
  if ((i >= 3) === !fromPen) return !!L[i] || (fromPen ? s.party.length < BR_PARTY : (s.pen || []).length < BR_PEN && s.party.length > 1); return false; }
function brMgrSwap(B) { // SWAP (X): choose this one to change places with one on the other side
  const s = B.self, M = B.mgr, P = brMgrSel(B); if (!P) return; if (M.swap === P) { M.swap = null; brMgrMsg(B, 'Swap cancelled', '#c5cde4'); sfx('cursor'); return; }
  const inPen = s.party.indexOf(P) < 0, pen = s.pen || [];
  if (P.evo) { brMgrMsg(B, P.m.name + ' is evolving!', '#ffb0a0'); sfx('deny'); return; }
  if (!inPen && !pen.length) { const why = brTrade(B, s, P, null); if (why) { brMgrMsg(B, why, '#ffb0a0'); sfx('deny'); return; } sfx('swap'); M.sel = 3 + s.pen.indexOf(P); M.rel = null; brMgrMsg(B, P.m.name + ' went to your pen', '#9fe0ff'); return; } // an empty pen: straight in
  if (inPen && !s.party.length) { brMgrMain(B); return; }
  M.swap = P; M.rel = null; M.warn = null; M.fs = -1; sfx('pick'); brMgrMsg(B, 'Now ' + brKey(B, 'click', 'choose', 'tap') + (inPen ? ' a party Pokémon' + (B.touch || padOn ? '' : ' (or press 1-3)') + ' to swap ' + P.m.name + ' in' : ' a pen Pokémon' + (B.touch || padOn ? '' : ' (or press 4-6)') + ' to swap with ' + P.m.name), '#ffe08a'); }
function brMgrSwapTo(B, i) { // the swap goes through with slot i
  const s = B.self, M = B.mgr, A = M.swap, L = brMgrList(s), T = L[i] || null; M.swap = null; if (!A) return;
  const fromPen = s.party.indexOf(A) < 0, PA = fromPen ? T : A, Q = fromPen ? A : T; let why;
  if (PA && Q && Q.hp <= 0 && PA.hp > 0 && !(M.warn && M.warn[0] === A && M.warn[1] === T)) { M.swap = A; M.warn = [A, T]; sfx('deny'); brMgrMsg(B, Q.m.name + ' has fainted: choose ' + (T === Q ? 'it' : PA.m.name) + ' again to swap anyway', '#ffe08a'); return; } M.warn = null; /* (since 1.94.0 the second choice is the one named, whichever side was chosen first: SWAP on a party Pokemon, then a fainted one, had said to choose the party one again, which did nothing; and another fainted one had swapped in with no warning) */ // since 1.64.0 a fainted Pokemon never takes a healthy one's place without a second choice
  if (!PA) why = brJoin(B, s, Q) ? '' : 'Your party is full';
  else why = brTrade(B, s, PA, Q);
  if (why) { brMgrMsg(B, why, '#ffb0a0'); sfx('deny'); return; }
  sfx('swap'); M.rel = null; M.pg = 0;
  if (Q) { M.sel = Math.max(0, s.party.indexOf(Q)); brMgrMsg(B, Q.m.name + ' joined your party' + (PA ? '; ' + PA.m.name + ' waits in your pen' : '!'), '#9fe0ff'); }
  else { M.sel = 3 + s.pen.indexOf(PA); brMgrMsg(B, PA.m.name + ' went to your pen', '#9fe0ff'); } }
function brUseWhy(B, t, id, P) { // why item id would do nothing for P ('' if it would help), for the Pokemon screen
  const K = BR_IT[id][2], v = BR_IT[id][3], nm = P.m.name;
  if (P.evo) return nm + ' is evolving';
  if (K === 'mega') return brMgWhy(t, P);
  if (K === 'heal') return P.hp <= 0 ? nm + ' has fainted: a Revive first' : P.hp < P.mhp || (id === 'full' && (P.st || P.conf > 0 || P.seed)) ? '' : nm + ' has all its HP';
  if (K === 'cure') return P.hp <= 0 ? nm + ' has fainted' : P.st || P.conf > 0 || P.seed ? '' : nm + ' has nothing to cure';
  if (K === 'drink') return 'Drinks heal you, not your Pokémon: use them from the bag or with R';
  if (K === 'rev') return P.hp <= 0 ? '' : nm + ' has not fainted';
  if (K === 'vit') return P.hp <= 0 ? nm + ' has fainted' : (P.vit ? P.vit[v] : 0) < 3 ? '' : nm + ' has had 3 already';
  if (K === 'candy') return P.hp <= 0 ? nm + ' has fainted' : P.lv < BR_LVMAX ? '' : nm + ' is at the top level';
  if (K === 'evo') return brEvoItem(P, id) ? '' : nm + " doesn't react to it";
  if (K === 'x') return P !== t.poke || (t.ride && t.ride.W) ? 'Only for the Pokémon that is out' : P.hp <= 0 ? nm + ' has fainted' : (id === 'xatk' ? P.power : P.haste) > 0 ? nm + ' is still boosted' : '';
  if (K === 'held') return P.held === id ? nm + ' holds one already' : '';
  if (K === 'tm') { const mv = BR_TMS[v][1]; return P.mv.indexOf(mv) >= 0 ? nm + ' knows ' + BRM[mv].n : brTmOk(P.dex, v) ? '' : nm + " can't learn " + BRM[mv].n; }
  return "Can't be used here";
}
function brItemOn(B, id, P) { // id from the bag on P (a Pokemon of yours, party or pen, or you yourself for a drink), from the Pokemon screen or the bag, with a line on what happened
  const s = B.self, M = B.mgr, K = BR_IT[id][2]; if (!P || !brHas(s, id)) return false;
  const why = P === s ? (K !== 'drink' ? 'That one is for your Pokémon' : !brThirsty(s) ? 'You have all your HP' : '') : brUseWhy(B, s, id, P); if (why) { brMgrMsg(B, why, '#ffb0a0'); sfx('deny'); return false; }
  M.last = null; const n0 = B.learn ? B.learn.length : 0, nm0 = P === s ? '' : P.m.name, ok = brUse(B, s, id, P); // (nm0: the name before a stone, which can evolve it at once)
  if (!ok) { brMgrMsg(B, "It won't have any effect.", '#ffb0a0'); return false; }
  const L = M.last, Q = L && L.P ? L.P : P, nm = Q === s ? 'you' : Q.m.name; M.rel = null;
  brMgrMsg(B, K === 'drink' ? 'You drank the ' + BR_IT[id][0] + (L && L.msg ? ': ' + L.msg : '') : K === 'held' ? nm + ' now holds ' + BR_IT[id][0] : K === 'tm' ? (B.learn && B.learn.length > n0 ? 'Choose a move for ' + nm + ' to forget' : nm + ' learned ' + BRM[BR_TMS[BR_IT[id][3]][1]].n + '!') : K === 'evo' ? (P.evo ? nm0 + ' is evolving!' : nm0 + ' evolved into ' + P.m.name + '!') : K === 'mega' ? nm + ' is reacting to your Key Stone!' : 'Used ' + BR_IT[id][0] + ' on ' + nm + (L && L.msg ? ': ' + L.msg : ''), '#b8f0c8');
  if (K !== 'held' && K !== 'tm') sfx('use'); return true; }
function brMgrUse(B, id) { brItemOn(B, id, brMgrSel(B)); }
function brMgrTake(B) { const s = B.self, P = brMgrSel(B); if (!P || !P.held) return; const id = P.held; if ((s.bag[id] || 0) >= (BR_CAP[id] || 5)) { brMgrMsg(B, 'Your bag has a ' + BR_IT[id][0] + ' already', '#ffb0a0'); return; }
  s.bag[id] = (s.bag[id] || 0) + 1; P.held = null; P.heldT = 0; sfx('pick'); brMgrMsg(B, 'Took the ' + BR_IT[id][0] + ' from ' + P.m.name, '#b8f0c8'); }
function brMgrMain(B) { // the big button: send out (party) or bring in (pen; a full party: swap it in for one)
  const s = B.self, M = B.mgr, fs = M.fs; M.fs = -1; if (M.swap && fs >= 0 && brMgrSwapOk(B, fs)) { brMgrSwapTo(B, fs); return; } if (M.swap && brMgrSwapOk(B, M.sel)) { brMgrSwapTo(B, M.sel); return; } M.swap = null;
  const P = brMgrSel(B); if (!P) return; const i = s.party.indexOf(P);
  if (i < 0) { if (s.party.length >= BR_PARTY) { brMgrSwap(B); return; } brJoin(B, s, P); M.sel = s.party.indexOf(P); M.rel = null; brMgrMsg(B, P.m.name + ' joined your party!', '#9fe0ff'); return; }
  if (P === s.poke) { brMgrMsg(B, P.m.name + ' is out already', '#c5cde4'); return; }
  if (P.hp <= 0) { brMgrMsg(B, P.m.name + ' has fainted', '#ffb0a0'); sfx('deny'); return; }
  if (brSwap(B, s, i, !(s.poke && s.poke.hp > 0), true)) { brMgrMsg(B, 'Go! ' + P.m.name + '!', '#9fe0ff'); } else { brMgrMsg(B, s.swapCd > 0 ? 'You switched a moment ago: wait a second' : s.poke && s.poke.evo ? s.poke.m.name + ' is evolving!' : s.poke && brGripped(s.poke) ? s.poke.m.name + ' is held: roll to shake it off first' : 'Not just now', '#ffb0a0'); sfx('deny'); } }
function brMgrRelease(B) { const s = B.self, P = brMgrSel(B); if (!P) return; B.mgr.swap = null; const why = brRelWhy(s, P); if (why) { brMgrMsg(B, why, '#ffb0a0'); sfx('deny'); return; }
  if (B.mgr.rel !== P) { B.mgr.rel = P; brMgrMsg(B, brKey(B, 'Click RELEASE (or V)', 'Press Y', 'Tap RELEASE') + ' again to let ' + P.m.name + ' go back to the wild', '#ffe08a'); return; }
  B.mgr.rel = null; const nm = P.m.name; brLetGo(B, s, P); brMgrSel(B); sfx('recall');
  brMgrMsg(B, 'Bye-bye, ' + nm + '! Back to the wild.' + (s.pen && s.pen.some(function (q) { return q.hp > 0; }) && s.party.length < BR_PARTY ? ' Bring one in from your pen' : ''), '#c5cde4'); } // (only when one there can fight: since 1.64.0)
function brMgrKey(B, k) { // keys while the screen is open
  if (B.mgr.tab === 'bag') { brBagKey(B, k); return; } if (B.mgr.tab === 'map') { brMapKey(B, k); return; }
  if (k === 'escape' && B.mgr.swap) { B.mgr.swap = null; brMgrMsg(B, 'Swap cancelled', '#c5cde4'); }
  else if (k === 'tab' || k === 'i' || k === 'escape') brMgrClose(B); else if (k === 'b') brMgrTab(B, 'bag'); else if (k === 'n') brMgrTab(B, 'map');
  else if (k === 'w' || k === 'arrowup' || k === 'a' || k === 'arrowleft') brMgrStep(B, -1); else if (k === 's' || k === 'arrowdown' || k === 'd' || k === 'arrowright') brMgrStep(B, 1);
  else if (/^[1-6]$/.test(k)) brMgrPick(B, +k - 1, true); else if (k === 'enter') brMgrMain(B); else if (k === 'x') brMgrSwap(B); else if (k === 'v' || k === 'delete') brMgrRelease(B); }
function brMgrCard(B, P, x, y, w, h, i, compact, T) { // one Pokemon in the list (or an empty slot)
  const s = B.self, M = B.mgr, sel = M.sel === i && !!P && !(M.swap && M.fs >= 0), out = !!P && P === s.poke, tgt = !!M.swap && brMgrSwapOk(B, i), pulse = 0.55 + 0.45 * throb(T * 0.15); // tgt: a swap is waiting and this slot can take it (steady under reduce motion, since 1.96.0)
  hudRound(ctx, x, y, w, h, 9); ctx.fillStyle = tgt ? 'rgba(60,96,150,.55)' : !P ? 'rgba(255,255,255,.03)' : sel ? 'rgba(44,58,108,.95)' : 'rgba(22,30,58,.92)'; ctx.fill();
  if (!P) { ctx.setLineDash([4, 4]); ctx.strokeStyle = tgt ? 'rgba(159,224,255,' + pulse + ')' : 'rgba(200,210,240,.22)'; ctx.lineWidth = tgt ? 2 : 1.5; ctx.stroke(); ctx.setLineDash([]); if (tgt && M.fs === i) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.5; ctx.stroke(); } ctx.font = '800 ' + (B.touch ? 10 : 9) + 'px system-ui,sans-serif'; ctx.fillStyle = tgt ? '#9fe0ff' : 'rgba(200,210,240,.38)'; ctx.textAlign = 'center'; ctx.fillText(tgt ? 'MOVE HERE' : i < 3 ? 'EMPTY' : 'FREE', x + w / 2, y + h / 2 + 3); ctx.textAlign = 'left'; return; }
  ctx.strokeStyle = tgt ? 'rgba(159,224,255,' + pulse + ')' : M.swap === P ? '#9fe0ff' : sel ? '#ffd23f' : out ? 'rgba(255,210,63,.45)' : 'rgba(200,210,240,.12)'; ctx.lineWidth = sel || tgt || M.swap === P ? 2 : 1.2; ctx.stroke();
  const set = brPk(P, true), alive = P.hp > 0, bx = compact ? x + 4 : x + 4, by = compact ? y + 4 : y + 4, bw = compact ? 36 : h - 8, bh = compact ? 32 : h - 8;
  if (set) { const a = set.an.Idle || set.an.Walk, k = a ? clamp(Math.min(bw, bh) * 0.92 / Math.max(a.fw, a.fh) * 1.25, 0.5, 1.4) : 1; ctx.save(); hudRound(ctx, bx, by, bw, bh, 7); ctx.clip(); ctx.globalAlpha = alive ? 1 : 0.4; scDraw(ctx, set, alive ? 'Idle' : 'Sleep', T + i * 17, 0, bx + bw / 2, by + bh * 0.62 + set.foot * k, k); ctx.restore(); ctx.globalAlpha = 1; } brShMk(P, bx + 7, by + 7, 4); if (P.m.base) mgSignAt(bx + bw - 6, by + bh - 7, 0.42);
  const tx = compact ? x + 44 : x + bw + 12, room = x + w - tx - (P.held ? 18 : 6); let nm = brNm0(P), fs = compact ? 10 : 12;
  ctx.font = '800 ' + fs + 'px "Trebuchet MS",system-ui,sans-serif'; while (fs > 8 && ctx.measureText(nm).width > room) { fs--; ctx.font = '800 ' + fs + 'px "Trebuchet MS",system-ui,sans-serif'; } while (nm.length > 3 && ctx.measureText(nm).width > room) nm = nm.slice(0, -1);
  ctx.fillStyle = alive ? '#ffffff' : '#9aa3bf'; ctx.fillText(nm, tx, y + (compact ? 15 : 17));
  ctx.font = '900 ' + (B.touch ? 10 : 9) + 'px system-ui,sans-serif'; ctx.fillStyle = !alive ? '#ff8a8a' : P.evo ? '#ffe08a' : '#ffd23f'; ctx.fillText(!alive ? 'FAINTED' : 'Lv ' + P.lv, tx, y + (compact ? 27 : 30)); // (a point larger on a touch screen, where this screen is drawn small: since 1.64.0)
  if (out) { ctx.font = '900 9px system-ui,sans-serif'; const lw = ctx.measureText('OUT').width + 8, lx = compact ? x + w - lw - 4 : tx + ctx.measureText(!alive ? 'FAINTED' : 'Lv ' + P.lv).width + 26; hudRound(ctx, lx, y + (compact ? 19 : 22), lw, 11, 4); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.fillStyle = '#16203a'; ctx.fillText('OUT', lx + 4, y + (compact ? 27.5 : 30.5)); ctx.font = '900 9px system-ui,sans-serif'; }
  if (P.st && alive) { const S0 = STAT[P.st.k], tb = B.touch ? 1 : 0, sx = compact ? x + 44 : x + w - 34 - 3 * tb, sy = compact ? y + h - 24 : y + 21; hudRound(ctx, sx, sy, 26 + 3 * tb, 10 + tb, 3); ctx.fillStyle = S0.c; ctx.fill(); ctx.fillStyle = '#16203a'; ctx.font = '800 ' + (8 + tb) + 'px system-ui,sans-serif'; ctx.fillText(S0.n, sx + 5, sy + 7.5 + tb * 0.5); }
  if (P.held) brIcon(ctx, P.held, x + w - 11, y + 11, 0.5);
  const f = P.hp / P.mhp, hx = compact ? x + 6 : tx, hw = compact ? w - 12 : x + w - tx - 8, hy = y + h - (compact ? 10 : 11); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(hx, hy, hw, 5); ctx.fillStyle = alive ? hpCol(f) : '#5a6078'; ctx.fillRect(hx, hy, hw * Math.max(0, f), 5);
}
function brDrawMgr(B, touch, narrow) {
  const s = B.self, M = B.mgr, P = brMgrSel(B), T = Math.floor(performance.now() / 16.67), now = performance.now(); if (!P && M.tab === 'mon') { brMgrClose(B); return; }
  ctx.fillStyle = 'rgba(6,10,22,.72)'; ctx.fillRect(0, 0, vw, vh);
  const tall = narrow || vw < 620, W = tall ? 380 : 720, H = tall ? 640 : 436, sc = Math.min(1.15, (vw - 12) / W, (vh - 12) / H); ctx.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0); ctx.lineJoin = 'round'; // (round: outlined labels get no miter spikes off their corners)
  const X = (vw / sc - W) / 2, Y = (vh / sc - H) / 2, U = function (x, y, w, h, f) { brUi(B, x * sc, y * sc, w * sc, h * sc, f); };
  U(-X, -Y, vw / sc, vh / sc, function () { const S0 = BR; if (S0) brMgrClose(S0); }); brUiBg(B); // a click or tap outside the card closes it
  hudRound(ctx, X, Y, W, H, 18); ctx.fillStyle = '#0e1428'; ctx.fill(); hudRound(ctx, X, Y, W, 6, 18); ctx.fillStyle = '#ffd23f'; ctx.fill(); U(X, Y, W, H, function () {}); brUiBg(B);
  const pen = s.pen || [];
  { const TB = M.fly ? [['map', 'FLY WITH ' + M.fly.poke.m.name.toUpperCase(), '']] : s.sky || !s.alive || B.won ? [['map', 'MAP', 'N']] : [['mon', 'POKÉMON', 'TAB'], ['bag', 'BAG', 'B'], ['map', 'MAP', 'N']]; let tx0 = X + 18; ctx.textAlign = 'left'; // the tabs: your Pokemon, your bag (since 1.48.0) and the map (since 1.49.0; alone on the airship)
    const pchip = function (t) { ctx.font = '800 9px system-ui,sans-serif'; const kw = ctx.measureText(t).width + 8; hudRound(ctx, tx0, Y + 21, kw, 13, 4); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill(); ctx.fillStyle = '#c5cde4'; ctx.fillText(t, tx0 + 4, Y + 30.5); tx0 += kw + 10; }, padT = padOn && !touch && !tall && TB.length > 1; // a controller: LB and RB step through the tabs
    if (padT) pchip('LB');
    for (let i = 0; i < TB.length; i++) { const on = M.tab === TB[i][0], key = TB[i][0]; ctx.font = '900 ' + (tall ? 16 : 20) + 'px "Trebuchet MS",system-ui,sans-serif'; const tw = ctx.measureText(TB[i][1]).width; let w0 = tw;
      ctx.fillStyle = on ? '#ffffff' : '#6f7a9c'; ctx.fillText(TB[i][1], tx0, Y + 36); if (on) { ctx.fillStyle = '#ffd23f'; ctx.fillRect(tx0, Y + 42, tw, 3); }
      if (!touch && !tall && !padT && TB[i][2]) { ctx.font = '800 9px system-ui,sans-serif'; const kw = ctx.measureText(TB[i][2]).width + 8; hudRound(ctx, tx0 + tw + 6, Y + 21, kw, 13, 4); ctx.fillStyle = on ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.07)'; ctx.fill(); ctx.fillStyle = on ? '#c5cde4' : '#6f7a9c'; ctx.fillText(TB[i][2], tx0 + tw + 10, Y + 30.5); w0 += 6 + kw; }
      U(tx0 - 8, Y + 6, w0 + 16, 48, function () { const S0 = BR; if (S0 && S0.mgr) brMgrTab(S0, key); }); /* (48 tall: down to the pockets) */ tx0 += w0 + (tall ? 18 : 24); }
    if (padT) pchip('RB');
    if (!tall) { ctx.font = '800 10px system-ui,sans-serif'; const go = RN || brMapLive(B); ctx.fillStyle = go ? '#ffd23f' : '#9aa6c8'; ctx.fillText((brMapLive(B) ? 'THE FLIGHT ' : 'THE MATCH ') + (go ? 'GOES ON' : 'WAITS') + ' WHILE THIS IS OPEN', tx0, Y + 35); } }
  { const cw = touch ? 92 : 112, cx = X + W - cw - 14; hudRound(ctx, cx, Y + 14, cw, 30, 9); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.font = '900 11px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(touch ? 'CLOSE' : padOn ? 'CLOSE · B' : 'CLOSE · ESC', cx + cw / 2, Y + 33); ctx.textAlign = 'left'; U(cx, Y + 14, cw, 30, function () { const S0 = BR; if (S0) brMgrClose(S0); }); }
  if (M.tab === 'bag' || M.tab === 'map') { (M.tab === 'bag' ? brDrawBag : brDrawMap)(B, X, Y, W, H, tall, touch, sc, U, T, now); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1; ctx.lineJoin = 'miter'; ctx.setLineDash([]); return; }
  const lab = function (txt, sub, x, y) { ctx.font = '900 11px system-ui,sans-serif'; ctx.fillStyle = '#ffd23f'; ctx.fillText(txt, x, y); if (sub) { const w0 = ctx.measureText(txt).width; ctx.font = '700 9px system-ui,sans-serif'; ctx.fillStyle = '#8f9abd'; ctx.fillText(sub, x + w0 + 8, y); } };
  const L = brMgrList(s), card = function (i, x, y, w, h, cp) { brMgrCard(B, L[i], x, y, w, h, i, cp, T); if (L[i] || (M.swap && brMgrSwapOk(B, i))) U(x, y, w, h, function () { const S0 = BR; if (S0 && S0.mgr) brMgrPick(S0, i, true); }); };
  let RX, RY, RW, RH;
  if (!tall) { const LX = X + 16, LW = 262;
    lab('PARTY ' + s.party.length + '/' + BR_PARTY, touch ? '' : '1-3', LX, Y + 66); for (let i = 0; i < 3; i++) card(i, LX, Y + 74 + i * 54, LW, 48, false);
    lab('PEN ' + pen.length + '/' + BR_PEN, 'catches wait here while your party is full', LX, Y + 252); for (let i = 0; i < 3; i++) card(3 + i, LX, Y + 260 + i * 54, LW, 48, false);
    RX = X + 292; RY = Y + 58; RW = W - 292 - 16; RH = H - 58 - 16; }
  else { const LX = X + 14, cw = (W - 28 - 12) / 3;
    lab('PARTY ' + s.party.length + '/' + BR_PARTY, '', LX, Y + 64); for (let i = 0; i < 3; i++) card(i, LX + i * (cw + 6), Y + 70, cw, 58, true);
    lab('PEN ' + pen.length + '/' + BR_PEN, 'catches wait here while your party is full', LX, Y + 146); for (let i = 0; i < 3; i++) card(3 + i, LX + i * (cw + 6), Y + 152, cw, 58, true);
    RX = X + 14; RY = Y + 222; RW = W - 28; RH = H - 222 - 14; }
  hudRound(ctx, RX, RY, RW, RH, 12); ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.fill();
  // the one chosen: who it is, its health, what it holds and its moves
  const inPen = s.party.indexOf(P) < 0, alive = P.hp > 0, sb = tall ? 58 : 70, set = brPk(P);
  hudRound(ctx, RX + 10, RY + 10, sb, sb, 10); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill();
  if (set) { const a = set.an.Idle || set.an.Walk, k = a ? Math.min(1.8, sb * 0.9 / Math.max(a.fw, a.fh) * 1.25) : 1.2; ctx.save(); hudRound(ctx, RX + 10, RY + 10, sb, sb, 10); ctx.clip(); ctx.globalAlpha = alive ? 1 : 0.4; scDraw(ctx, set, alive ? 'Idle' : 'Sleep', T, 0, RX + 10 + sb / 2, RY + 10 + sb * 0.6 + set.foot * k, k); ctx.restore(); ctx.globalAlpha = 1; } brShMk(P, RX + 20, RY + 20, 5);
  const NX = RX + sb + 22; ctx.font = '800 17px "Trebuchet MS",system-ui,sans-serif'; ctx.fillStyle = '#ffffff'; ctx.fillText(P.m.name, NX, RY + 28); { const nw = ctx.measureText(P.m.name).width; ctx.font = '800 12px "Trebuchet MS",system-ui,sans-serif'; ctx.fillStyle = '#ffd23f'; ctx.fillText('Lv ' + P.lv, NX + nw + 8, RY + 28);
    ctx.font = '900 9px system-ui,sans-serif'; ctx.fillStyle = inPen ? '#9fe0ff' : P === s.poke ? '#ffd23f' : '#9aa6c8'; ctx.textAlign = 'right'; ctx.fillText(inPen ? 'IN YOUR PEN' : P === s.poke ? 'OUT NOW' : 'IN YOUR PARTY', RX + RW - 12, RY + 22); ctx.textAlign = 'left'; }
  let tx = NX; for (let i = 0; i < P.m.ty.length; i++) { const ty = P.m.ty[i], lb = TY[ty].toUpperCase(); ctx.font = '800 9px system-ui,sans-serif'; const w = ctx.measureText(lb).width + 10; hudRound(ctx, tx, RY + 34, w, 12, 4); ctx.fillStyle = TCOL[ty]; ctx.fill(); ctx.fillStyle = TINK[ty]; ctx.fillText(lb, tx + 5, RY + 43); tx += w + 4; }
  if (P.m.base) { const lb = 'MEGA ' + brMgSec(P); ctx.font = '800 9px system-ui,sans-serif'; const w = ctx.measureText(lb).width + 10; hudRound(ctx, tx, RY + 34, w, 12, 4); ctx.fillStyle = '#b078ff'; ctx.fill(); ctx.fillStyle = '#120a26'; ctx.fillText(lb, tx + 5, RY + 43); tx += w + 4; } // (since 1.127.0, with the time left)
  if (P.shiny) { ctx.font = '800 9px system-ui,sans-serif'; const w = ctx.measureText('SHINY').width + 10; hudRound(ctx, tx, RY + 34, w, 12, 4); ctx.fillStyle = '#ffe14a'; ctx.fill(); ctx.fillStyle = '#16203a'; ctx.fillText('SHINY', tx + 5, RY + 43); tx += w + 4; }
  if (P.st) { const S0 = STAT[P.st.k]; hudRound(ctx, tx, RY + 34, 30, 12, 4); ctx.fillStyle = S0.c; ctx.fill(); ctx.fillStyle = '#16203a'; ctx.font = '800 9px system-ui,sans-serif'; ctx.fillText(S0.n, tx + 6, RY + 43); }
  { const f = P.hp / P.mhp, bw = RX + RW - 12 - NX; ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(NX, RY + 52, bw, 10); ctx.fillStyle = alive ? hpCol(f) : '#5a6078'; ctx.fillRect(NX + 1, RY + 53, (bw - 2) * Math.max(0, f), 8);
    ctx.font = '800 10px system-ui,sans-serif'; ctx.fillStyle = alive ? '#ffffff' : '#ff8a8a'; ctx.fillText(alive ? 'HP ' + P.hp + ' / ' + P.mhp : 'FAINTED', NX, RY + 76);
    if (P.held) { const hn = BR_HELD[P.held][0], bw2 = 46, bx2 = RX + RW - 12 - bw2; ctx.font = '800 10px system-ui,sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = '#ffe08a'; ctx.fillText(hn, bx2 - 22, RY + 76); ctx.textAlign = 'left'; brIcon(ctx, P.held, bx2 - 12, RY + 72, 0.42);
      hudRound(ctx, bx2, RY + 65, bw2, 16, 5); ctx.fillStyle = 'rgba(255,224,138,.16)'; ctx.fill(); ctx.font = '900 9px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe08a'; ctx.fillText('TAKE', bx2 + bw2 / 2, RY + 76); ctx.textAlign = 'left'; U(bx2, RY + 65, bw2, 16, function () { const S0 = BR; if (S0 && S0.mgr) brMgrTake(S0); }); } }
  const MY = RY + Math.max(sb, 70) + 18, mw = (RW - 20 - 6) / 2; let tip = null;
  for (let i = 0; i < 4; i++) { const x = RX + 10 + (i % 2) * (mw + 6), y = MY + Math.floor(i / 2) * 28, id = P.mv[i]; hudRound(ctx, x, y, mw, 24, 6);
    if (id === undefined) { ctx.fillStyle = 'rgba(255,255,255,.03)'; ctx.fill(); ctx.font = '700 9px system-ui,sans-serif'; ctx.fillStyle = 'rgba(200,210,240,.35)'; ctx.fillText('—', x + 10, y + 16); continue; }
    const mv = BRM[id]; ctx.fillStyle = 'rgba(22,30,58,.95)'; ctx.fill(); hudRound(ctx, x, y, 5, 24, 3); ctx.fillStyle = TCOL[mv.t]; ctx.fill();
    ctx.font = '800 11px "Trebuchet MS",system-ui,sans-serif'; ctx.fillStyle = '#ffffff'; let mn = brMvN(P, i); const f1 = ctx.font, nw = ctx.measureText(mn).width; ctx.font = '800 9px system-ui,sans-serif'; let rt = brMl(mv, true), rw = ctx.measureText(rt).width; if (nw + rw > mw - 27) { rt = brMl(mv); rw = ctx.measureText(rt).width; } ctx.textAlign = 'right'; ctx.fillStyle = '#9aa6c8'; ctx.fillText(rt, x + mw - 8, y + 16); ctx.textAlign = 'left';
    ctx.font = f1; ctx.fillStyle = '#ffffff'; while (mn.length > 3 && ctx.measureText(mn).width > mw - 27 - rw) mn = mn.slice(0, -1); ctx.fillText(mn, x + 11, y + 16);
    const say = brMvN(P, i) + ': ' + brMvSay(mv); U(x, y, mw, 24, function () { const S0 = BR; if (S0 && S0.mgr) brMgrMsg(S0, say, '#d5def5'); }); // (since 1.122.0 a tap or the pointer says what a move does)
    if (useMouse && mouseAim) { const mx = mouseAim.x / sc, my = mouseAim.y / sc; if (mx >= x && mx <= x + mw && my >= y && my <= y + 24) tip = [say, '#e8eeff']; } }
  // what its next levels bring (since 1.116.0): the next move and what it becomes; a tap or the pointer says more
  { const n = brNext(P), row = [null, null];
    if (n.mv) { const m = BRM[n.mv[0]]; row[0] = [n.mv[1], m.n, TCOL[m.t], brMl(m), m.n + ' at Lv ' + n.mv[1] + ': ' + brMvSay(m)]; }
    if (n.evo) { const q = n.evo[2]; row[1] = [n.evo[1], '→ ' + BYDEX[n.evo[0]].name, '#ffd23f', q.length ? '+' + q.length + (q.length > 1 ? ' MOVES' : ' MOVE') : '', (n.evo[1] ? BYDEX[n.evo[0]].name + ' at Lv ' + n.evo[1] : 'Turning into ' + BYDEX[n.evo[0]].name) + (q.length > 2 ? ', with ' + q.length + ' new moves' : q.length ? ', with ' + q.map(function (id) { return BRM[id].n; }).join(' and ') : ''), q.length ? '+' + q.length : '']; }
    for (let i = 0; i < 2; i++) { const x = RX + 10 + i * (mw + 6), y = MY + 56, c = row[i]; hudRound(ctx, x, y, mw, 24, 6); ctx.fillStyle = 'rgba(255,255,255,.035)'; ctx.fill(); ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(200,210,240,.28)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
      if (!c) { ctx.font = '700 10px system-ui,sans-serif'; ctx.fillStyle = '#8f9abd'; ctx.fillText(i ? (BR_EVO[P.dex] && P.lv < BR_LVMAX ? 'Evolves with a stone' : 'No more evolutions') : 'No more moves by level', x + 11, y + 16); continue; }
      ctx.globalAlpha = 0.6; hudRound(ctx, x, y, 5, 24, 3); ctx.fillStyle = c[2]; ctx.fill(); ctx.globalAlpha = 1;
      ctx.font = '900 10px system-ui,sans-serif'; ctx.fillStyle = '#ffd23f'; const lb = c[0] ? 'Lv ' + c[0] : 'NOW'; ctx.fillText(lb, x + 11, y + 16); const lw = ctx.measureText(lb).width + 6;
      ctx.font = '800 11px "Trebuchet MS",system-ui,sans-serif'; const nw = ctx.measureText(c[1]).width; ctx.font = '800 9px system-ui,sans-serif'; let rt = c[3], rw = rt ? ctx.measureText(rt).width + 6 : 0; if (nw > mw - 19 - lw - rw) { rt = c[5] || ''; rw = rt ? ctx.measureText(rt).width + 6 : 0; } // (the name goes first: on a phone "+2 MOVES" becomes "+2")
      ctx.textAlign = 'right'; ctx.fillStyle = i ? '#ffe08a' : '#9aa6c8'; ctx.fillText(rt, x + mw - 8, y + 16); ctx.textAlign = 'left';
      ctx.font = '800 11px "Trebuchet MS",system-ui,sans-serif'; ctx.fillStyle = '#d5def5'; let nm = c[1]; while (nm.length > 3 && ctx.measureText(nm).width > mw - 19 - lw - rw) nm = nm.slice(0, -1); ctx.fillText(nm, x + 11 + lw, y + 16);
      U(x, y, mw, 24, function () { const S0 = BR; if (S0 && S0.mgr) brMgrMsg(S0, c[4], '#d5def5'); });
      if (useMouse && mouseAim) { const mx = mouseAim.x / sc, my = mouseAim.y / sc; if (mx >= x && mx <= x + mw && my >= y && my <= y + 24) tip = [c[4], '#e8eeff']; } } }
  // the bag: what works on it first, then (dimmed) what does not and why
  const IY = MY + 104, S = 40, cols = Math.max(4, Math.floor((RW - 20 + 4) / (S + 4))), rows = tall ? 3 : 2, per = cols * rows;
  const all = BR_BAG.filter(function (id) { return s.bag[id] > 0 && BR_IT[id][2] !== 'ball' && BR_IT[id][2] !== 'drink'; }), ok = all.filter(function (id) { return !brUseWhy(B, s, id, P); }), no = all.filter(function (id) { return !!brUseWhy(B, s, id, P); }), ids = ok.concat(no), pgs = Math.max(1, Math.ceil(ids.length / per)); if (M.pg >= pgs) M.pg = 0;
  lab('USE ON ' + P.m.name.toUpperCase(), all.length ? ok.length + ' of ' + all.length + ' items work' : '', RX + 10, IY - 4);
  if (pgs > 1) { const px = RX + RW - 66; for (let k = 0; k < 2; k++) { const bx = px + k * 30; hudRound(ctx, bx, IY - 17, 26, 18, 5); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.font = '900 10px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(k ? '▶' : '◀', bx + 13, IY - 4); ctx.textAlign = 'left'; U(bx, IY - 17, 26, 18, function () { const S0 = BR; if (S0 && S0.mgr) S0.mgr.pg = (S0.mgr.pg + (k ? 1 : pgs - 1)) % pgs; }); } }
  if (!ids.length) { ctx.font = '700 11px system-ui,sans-serif'; ctx.fillStyle = 'rgba(200,210,240,.5)'; ctx.fillText('Your bag has nothing to use. Item balls on the island fill it.', RX + 12, IY + 24); }
  for (let j = 0; j < per; j++) { const id = ids[M.pg * per + j]; if (!id) break; const x = RX + 10 + (j % cols) * (S + 4), y = IY + 2 + Math.floor(j / cols) * (S + 4), why = brUseWhy(B, s, id, P), K = BR_IT[id][2];
    hudRound(ctx, x, y, S, S, 8); ctx.fillStyle = why ? 'rgba(255,255,255,.03)' : 'rgba(36,48,92,.9)'; ctx.fill(); if (!why) { ctx.strokeStyle = 'rgba(184,240,200,.35)'; ctx.lineWidth = 1.2; ctx.stroke(); }
    ctx.globalAlpha = why ? 0.32 : 1; brIcon(ctx, id, x + S / 2, y + S / 2 - 1, S / 38); ctx.globalAlpha = 1;
    if (K === 'tm' || K === 'held' || K === 'vit') { const lb = K === 'tm' ? 'TM' : K === 'held' ? 'HOLD' : 'VIT'; ctx.font = '900 9px system-ui,sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(lb, x + 3, y + 10); ctx.fillStyle = why ? '#8f9abd' : K === 'tm' ? '#ffffff' : '#ffe08a'; ctx.fillText(lb, x + 3, y + 10); }
    ctx.font = '900 10px "Trebuchet MS",system-ui,sans-serif'; ctx.textAlign = 'right'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(String(s.bag[id]), x + S - 3, y + S - 3); ctx.fillStyle = why ? '#8f9abd' : '#ffffff'; ctx.fillText(String(s.bag[id]), x + S - 3, y + S - 3); ctx.textAlign = 'left';
    U(x, y, S, S, function () { const S0 = BR; if (S0 && S0.mgr) brMgrUse(S0, id); });
    if (useMouse && mouseAim) { const mx = mouseAim.x / sc, my = mouseAim.y / sc; if (mx >= x && mx <= x + S && my >= y && my <= y + S) tip = [BR_IT[id][0] + (K === 'tm' ? ' · ' + BRM[BR_TMS[BR_IT[id][3]][1]].n : '') + ': ' + (why || (K === 'held' ? BR_HELD[id][2] : brItDesc(id))), why ? '#ffb0a0' : '#e8eeff']; } }
  // a line for what just happened (or what the pointer is over), then the buttons
  const partyDown = !s.party.some(function (p) { return p.hp > 0; }), penFit = brPenBest(s);
  const AY = RY + RH - 50, msg = M.msg && M.msg.until > now ? M.msg : null, line = tip || (msg ? [msg.t, msg.c] : M.swap ? [brKey(B, 'Click', 'Choose', 'Tap') + (s.party.indexOf(M.swap) < 0 ? ' a party Pokémon (or a free slot) to swap ' + M.swap.m.name + ' in' : ' a pen Pokémon (or a free slot) for ' + M.swap.m.name), '#ffe08a'] :
    [inPen ? (s.party.length < BR_PARTY ? 'There is room in your party: bring ' + P.m.name + ' in' : !alive && s.party.some(function (q) { return q.hp > 0; }) ? P.m.name + ' has fainted: a Revive from your bag first, then SWAP it in' : 'SWAP ' + P.m.name + ' in for one of your party') : partyDown && penFit ? 'Your party has fainted: SWAP ' + penFit.m.name + ' in from your pen' : padOn && !touch ? 'RB opens your bag: use an item on ' + P.m.name : (touch ? 'Tap' : 'Click') + ' an item to use it on ' + P.m.name, partyDown && penFit && !inPen ? '#ffe08a' : '#8f9abd']);
  { let t0 = line[0]; ctx.font = '700 11px system-ui,sans-serif'; while (t0.length > 8 && ctx.measureText(t0).width > RW - 24) t0 = t0.slice(0, -2); if (t0 !== line[0]) t0 += '…'; ctx.fillStyle = line[1]; ctx.fillText(t0, RX + 12, AY - 10); }
  // three buttons (since 1.42.0): send out or bring in, swap between party and pen, and release
  const full = s.party.length >= BR_PARTY, bw = (RW - 20 - 12) / 3, canMain = inPen ? true : P !== s.poke && alive, mainLb = inPen ? (full ? 'SWAP IN' : 'JOIN PARTY') : P === s.poke ? 'OUT NOW' : 'SEND OUT', relWhy = brRelWhy(s, P), armed = M.rel === P;
  const swArm = M.swap === P, canSw = !P.evo && (inPen || (s.pen || []).length > 0 || s.party.length > 1), swLb = swArm ? 'CANCEL' : !inPen && !(s.pen || []).length ? 'TO PEN' : 'SWAP', bf = '900 12px system-ui,sans-serif', dup = inPen && full && !swArm, mbw = dup ? bw * 2 + 6 : bw; // dup: in the pen with a full party, SWAP IN and SWAP did the same thing, so one wide button (since 1.59.0)
  hudRound(ctx, RX + 10, AY, mbw, 40, 10); ctx.fillStyle = canMain ? '#ffd23f' : 'rgba(255,255,255,.06)'; ctx.fill(); ctx.font = bf; ctx.textAlign = 'center'; ctx.fillStyle = canMain ? '#16203a' : '#6f7899'; ctx.fillText(mainLb, RX + 10 + mbw / 2, AY + (touch || !canMain ? 25 : 21)); if (!touch && canMain) { ctx.font = '800 9px system-ui,sans-serif'; ctx.fillText(padOn ? 'A' : dup ? 'ENTER or X' : 'ENTER', RX + 10 + mbw / 2, AY + 34); }
  U(RX + 10, AY, mbw, 40, function () { const S0 = BR; if (S0 && S0.mgr) brMgrMain(S0); });
  const sx = RX + 16 + bw; if (!dup) { hudRound(ctx, sx, AY, bw, 40, 10); ctx.fillStyle = swArm ? '#9fe0ff' : canSw ? 'rgba(159,224,255,.16)' : 'rgba(255,255,255,.04)'; ctx.fill(); ctx.strokeStyle = canSw ? '#9fe0ff' : 'rgba(255,255,255,.1)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.font = bf; ctx.fillStyle = swArm ? '#16203a' : canSw ? '#bfeaff' : '#6f7899'; ctx.fillText(swLb, sx + bw / 2, AY + (touch || !canSw ? 25 : 21)); if (!touch && canSw) { ctx.font = '800 9px system-ui,sans-serif'; ctx.fillText(swArm ? (padOn ? 'B' : 'ESC') : 'X', sx + bw / 2, AY + 34); }
  U(sx, AY, bw, 40, function () { const S0 = BR; if (S0 && S0.mgr) brMgrSwap(S0); }); }
  const rx = RX + 22 + bw * 2; hudRound(ctx, rx, AY, bw, 40, 10); ctx.fillStyle = armed ? '#e8484a' : relWhy ? 'rgba(255,255,255,.04)' : 'rgba(232,72,74,.16)'; ctx.fill(); ctx.strokeStyle = relWhy ? 'rgba(255,255,255,.1)' : '#e8484a'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.font = bf; ctx.fillStyle = armed ? '#ffffff' : relWhy ? '#6f7899' : '#ff9a9a'; ctx.fillText(armed ? 'SURE?' : 'RELEASE', rx + bw / 2, AY + (touch || relWhy ? 25 : 21)); if (!touch && !relWhy) { ctx.font = '800 9px system-ui,sans-serif'; ctx.fillText(padOn ? (armed ? 'Y AGAIN' : 'Y') : armed ? 'V AGAIN' : 'V', rx + bw / 2, AY + 34); } ctx.textAlign = 'left';
  U(rx, AY, bw, 40, function () { const S0 = BR; if (S0 && S0.mgr) brMgrRelease(S0); });
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.textAlign = 'left'; ctx.globalAlpha = 1; ctx.lineJoin = 'miter';
}
