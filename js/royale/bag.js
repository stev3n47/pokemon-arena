'use strict';
// Royale: the bag, the Pokemon screen's second tab.
// ===== THE BAG (since 1.48.0): the Pokemon screen's other tab. B opens it, or the bag at the start of your item bar; the match waits here too.
// Everything you carry, by pocket. Choose an item to read what it does and see who it would help, then tap who to use it on (your party
// and pen, or you yourself for a drink); Enter or the big button uses it on the one it helps most. A ball goes at a wild Pokemon in reach.
const BR_POCKETS = [['MEDICINE', ['heal', 'cure', 'rev', 'drink'], 'potion'], ['BALLS', ['ball'], 'poke'], ['BOOSTS', ['x', 'vit', 'candy'], 'xatk'], ['EVOLVE', ['evo', 'mega'], 'fire'], ['TMs', ['tm'], 'tm0'], ['HELD', ['held'], 'left']]; // [name, item kinds, icon]
function brPocket(id) { const K = BR_IT[id][2]; for (let i = 0; i < BR_POCKETS.length; i++) if (BR_POCKETS[i][1].indexOf(K) >= 0) return i; return 0; }
function brPocketIds(s, p) { return BR_BAG.filter(function (id) { return s.bag[id] > 0 && BR_POCKETS[p][1].indexOf(BR_IT[id][2]) >= 0; }); }
function brBagIsNew(B, id) { const s = B.self, N = s.bagNew; return !!(N && N[id] && s.bag[id] > 0); } // (since 1.49.0) picked up since you last looked. Since 1.50.0 the tag stays while the bag is open, and goes when it closes for every pocket you looked at
function brBagNewest(B) { const s = B.self, N = s.bagNew; const Sn = B.mgr && B.mgr.seen; let best = null, bt = -1; if (N) for (const id in N) if (s.bag[id] > 0 && !(Sn && Sn[id]) && N[id] > bt) { bt = N[id]; best = id; } return best; } // the latest find you have not looked at
function brBagAnyNew(B) { const s = B.self, N = s.bagNew; if (N) for (const id in N) if (s.bag[id] > 0) return true; return false; }
function brBagFix(B, open) { // keep the choice on something you still have: on opening, what you chose last time, else the first pocket with anything in it; one used up hands over to the next along
  const s = B.self, M = B.mgr;
  if (open) { const L0 = B.bagLast, nw = brBagNewest(B); M.it = null; M.itJ = 0; M.seen = M.seen || {}; if (nw) { M.pk = brPocket(nw); M.it = nw; } else if (L0 && brHas(s, L0)) { M.pk = brPocket(L0); M.it = L0; } else { M.pk = 0; for (let p = 0; p < BR_POCKETS.length; p++) if (brPocketIds(s, p).length) { M.pk = p; break; } } }
  const ids = brPocketIds(s, M.pk); if (!M.it || ids.indexOf(M.it) < 0) M.it = ids[Math.min(M.itJ || 0, ids.length - 1)] || null;
  M.itJ = Math.max(0, ids.indexOf(M.it)); if (M.it) B.bagLast = M.it; }
function brBagPocket(B, p) { const M = B.mgr; if (M.pk === p) return; M.pk = p; M.it = null; M.itJ = 0; M.msg = null; brBagFix(B); sfx('cursor'); }
function brBagPick(B, id) { const M = B.mgr; if (M.it === id) return; M.it = id; M.msg = null; brBagFix(B); sfx('cursor'); }
function brBagStep(B, d) { const M = B.mgr, ids = brPocketIds(B.self, M.pk); if (!ids.length) return; const j = clamp(M.itJ + d, 0, ids.length - 1); if (ids[j] !== M.it) brBagPick(B, ids[j]); }
function brBagBest(B, id, pick) { // who Enter and the big button use it on: you for a drink; for a potion the one lowest on HP (the Pokemon out a little ahead); else the Pokemon out, then the first it works on (pick: the bag screen asks, and since 1.97.0 the Pokemon you had chosen on the POKEMON tab comes first when the item helps it, as its hint says)
  const s = B.self, K = BR_IT[id][2]; if (K === 'drink') return brThirsty(s) ? s : null; if (K === 'ball') return null;
  const L = brMgrList(s), F = pick && B.mgr && B.mgr.forP; if (F && L.indexOf(F) >= 0 && !brUseWhy(B, s, id, F)) return F; let best = null, bf = 1e9;
  for (let i = 0; i < L.length; i++) { const P = L[i]; if (!P || brUseWhy(B, s, id, P)) continue; const f = (K === 'heal' ? P.hp / P.mhp * 10 : 0) + (P === s.poke ? 0 : 1 + i * 0.01); if (f < bf) { bf = f; best = P; } }
  return best; }
function brBagNone(B, id) { const s = B.self; if (BR_IT[id][2] === 'drink') return 'You have all your HP'; const P = s.poke || brMgrList(s).find(Boolean); return (P && brUseWhy(B, s, id, P)) || 'No one can use it just now'; } // why the big button is off
function brBagWild(B) { const s = B.self; if (s.lock && s.lock.wild && s.lock.alive && s.lock.cap) return s.lock; /* (since 1.105.0 the one with your ball on it, which a throw waits for: the card had offered the next wild in reach) */ const lk = brLockOk(B, s); if (lk && lk.wild) { const P = lk.poke; return Math.hypot(P.x - s.x, P.y - s.y) <= BR_BALL_R + 30 ? lk : null; } return brBallTarget(B, s); } // the wild Pokemon a ball from here would go at (the one you locked onto, else the nearest in reach)
function brBallNo(B, s, w) { const pend = B.balls.filter(function (b) { return b.own === s; }).length + B.wilds.filter(function (x) { return x.cap && x.cap.by === s; }).length; return w.cap ? 'A ball is on it: wait' : w.free === s ? 'You let it go: it won’t come back to you' : w.raid && !w.downed ? 'Too strong: knock it below the gold mark first' : s.party.length + pend >= BR_PARTY && (s.pen ? s.pen.length : 0) + Math.max(0, s.party.length + pend - BR_PARTY) >= BR_PEN ? (pend ? 'Your last free slot is for the catch under way' : 'Party and pen full: release one first (POKÉMON tab)') : ''; } // (since 1.97.0) why brThrowSmart would refuse a ball at wild w ('' if it would go): the bag had promised A SURE CATCH, closed, and then the throw was refused
function brBagThrow(B, id) { const s = B.self, wd = brBagWild(B); // close the bag and throw, as a tap on the ball in your item bar does
  const no = s.lock && s.lock.wild && s.lock.alive && s.lock.cap ? 'A ball is on it: wait' : s.ride ? 'Get down to throw first (' + brKey(B, 'M', 'D-pad left', 'GET DOWN') + ')' : !wd ? 'No wild Pokémon in reach: walk up to one first' : s.ballCd > 0 ? 'Your last ball is still in the air' : brBallNo(B, s, wd);
  if (no) { brMgrMsg(B, no, '#ffb0a0'); sfx('deny'); return; } brMgrClose(B); brUse(B, s, id); }
function brBagOn(B, id, P) { if (BR_IT[id][2] === 'ball') { brBagThrow(B, id); return; } brItemOn(B, id, P); brBagFix(B); }
function brBagGo(B) { const id = B.mgr.it; if (!id) return; if (BR_IT[id][2] === 'ball') { brBagThrow(B, id); return; } const P = brBagBest(B, id, true); if (!P) { brMgrMsg(B, brBagNone(B, id), '#ffb0a0'); sfx('deny'); return; } brBagOn(B, id, P); }
function brBagKey(B, k) { const M = B.mgr, n = BR_POCKETS.length; // keys while the bag is open
  if (k === 'escape' || k === 'b') brMgrClose(B); else if (k === 'tab' || k === 'i') brMgrTab(B, 'mon'); else if (k === 'n') brMgrTab(B, 'map');
  else if (k === 'a' || k === 'arrowleft') brBagStep(B, -1); else if (k === 'd' || k === 'arrowright') brBagStep(B, 1);
  else if (k === 'w' || k === 'arrowup') brBagStep(B, -(M.bcols || 7)); else if (k === 's' || k === 'arrowdown') brBagStep(B, M.bcols || 7);
  else if (k === 'q' || k === '[' || k === ',') brBagPocket(B, (M.pk + n - 1) % n); else if (k === 'e' || k === ']' || k === '.') brBagPocket(B, (M.pk + 1) % n);
  else if (/^[1-6]$/.test(k)) brBagPocket(B, +k - 1); else if (k === 'enter') brBagGo(B); }
function brBagCard(B, P, x, y, w, h, i, T) { // a Pokemon as one row of the bag's USE ON list (i: 0-2 the party, 3-5 the pen; an empty slot is a dashed outline); gives back where its HP bar is
  const s = B.self; hudRound(ctx, x, y, w, h, 8);
  if (!P) { ctx.fillStyle = 'rgba(255,255,255,.03)'; ctx.fill(); ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(200,210,240,.2)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]); ctx.font = '800 9px system-ui,sans-serif'; ctx.fillStyle = 'rgba(200,210,240,.35)'; ctx.textAlign = 'center'; ctx.fillText(i < 3 ? 'EMPTY' : 'PEN · FREE', x + w / 2, y + h / 2 + 3); ctx.textAlign = 'left'; return null; }
  const alive = P.hp > 0, out = P === s.poke, set = brPk(P, true), bs = h - 6;
  ctx.fillStyle = 'rgba(22,30,58,.92)'; ctx.fill(); ctx.strokeStyle = out ? 'rgba(255,210,63,.45)' : 'rgba(200,210,240,.12)'; ctx.lineWidth = 1.2; ctx.stroke();
  if (set) { const a = set.an.Idle || set.an.Walk, k = a ? clamp(bs * 0.92 / Math.max(a.fw, a.fh) * 1.25, 0.5, 1.4) : 1; ctx.save(); hudRound(ctx, x + 3, y + 3, bs, bs, 6); ctx.clip(); ctx.globalAlpha = alive ? 1 : 0.4; scDraw(ctx, set, alive ? 'Idle' : 'Sleep', T + i * 17, 0, x + 3 + bs / 2, y + 3 + bs * 0.62 + set.foot * k, k); ctx.restore(); ctx.globalAlpha = 1; } brShMk(P, x + 10, y + 10, 4); if (P.m.base) mgSignAt(x + bs - 4, y + bs - 5, 0.42);
  const tx = x + bs + 9, room = x + w - tx - (P.held ? 18 : 6); let nm = brNm0(P), fs = 11; ctx.font = '800 11px "Trebuchet MS",system-ui,sans-serif';
  while (fs > 9 && ctx.measureText(nm).width > room) { fs--; ctx.font = '800 ' + fs + 'px "Trebuchet MS",system-ui,sans-serif'; } if (ctx.measureText(nm).width > room) { while (nm.length > 3 && ctx.measureText(nm + '…').width > room) nm = nm.slice(0, -1); nm += '…'; }
  ctx.fillStyle = alive ? '#ffffff' : '#9aa3bf'; ctx.fillText(nm, tx, y + 14);
  ctx.font = '900 9px system-ui,sans-serif'; const lv = !alive ? 'FAINTED' : 'Lv ' + P.lv; ctx.fillStyle = !alive ? '#ff8a8a' : '#ffd23f'; ctx.fillText(lv, tx, y + 26); let bx = tx + ctx.measureText(lv).width + 5;
  const tag = function (t, bg, fg) { ctx.font = '900 8px system-ui,sans-serif'; const tw = ctx.measureText(t).width + 8; hudRound(ctx, bx, y + 18, tw, 10, 3); ctx.fillStyle = bg; ctx.fill(); ctx.fillStyle = fg; ctx.fillText(t, bx + 4, y + 25.5); bx += tw + 3; };
  if (out) tag('OUT', '#ffd23f', '#16203a'); if (i >= 3) tag('PEN', 'rgba(159,224,255,.85)', '#16203a'); if (P.st && alive) tag(STAT[P.st.k].n, STAT[P.st.k].c, '#16203a');
  if (alive) { const ht = P.hp + '/' + P.mhp; ctx.font = '800 9px system-ui,sans-serif'; if (ctx.measureText(ht).width < x + w - 6 - bx) { ctx.textAlign = 'right'; ctx.fillStyle = '#9aa6c8'; ctx.fillText(ht, x + w - 6, y + 26); ctx.textAlign = 'left'; } } // (its HP, where the tags leave room)
  if (P.held) brIcon(ctx, P.held, x + w - 10, y + 10, 0.42);
  const hx = tx, hw = x + w - tx - 6, hy = y + h - 8, f = Math.max(0, P.hp) / P.mhp; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(hx, hy, hw, 4); ctx.fillStyle = alive ? hpCol(f) : '#5a6078'; ctx.fillRect(hx, hy, hw * f, 4);
  return { hx: hx, hw: hw, hy: hy }; }
function brWrapTxt(txt, w) { const ws = txt.split(' '), L = []; let ln = ''; for (let i = 0; i < ws.length; i++) { const t2 = ln ? ln + ' ' + ws[i] : ws[i]; if (ln && ctx.measureText(t2).width > w) { L.push(ln); ln = ws[i]; } else ln = t2; } if (ln) L.push(ln); return L; } // lines in the current font
function brDrawBag(B, X, Y, W, H, tall, touch, sc, U, T, now) { // the bag tab: the pockets, the items in one, and the item chosen with who it would help
  const s = B.self, M = B.mgr; brBagFix(B); let tip = null; if (M.it) { M.seen = M.seen || {}; M.seen[M.it] = 1; }
  const lab = function (txt, sub, x, y) { ctx.font = '900 11px system-ui,sans-serif'; ctx.fillStyle = '#ffd23f'; ctx.fillText(txt, x, y); if (sub) { const w0 = ctx.measureText(txt).width; ctx.font = '700 9px system-ui,sans-serif'; ctx.fillStyle = '#8f9abd'; ctx.fillText(sub, x + w0 + 8, y); } };
  const hov = function (x, y, w, h) { if (!useMouse || !mouseAim) return false; const mx = mouseAim.x / sc, my = mouseAim.y / sc; return mx >= x && mx <= x + w && my >= y && my <= y + h; };
  const pill = function (lb, x, y, c) { ctx.font = '900 9px system-ui,sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(lb, x, y); ctx.fillStyle = c; ctx.fillText(lb, x, y); };
  // the pockets
  const PX = X + (tall ? 14 : 16), PW = tall ? W - 28 : 360, PY = Y + 56, ph = 44, pw = (PW - 4 * (BR_POCKETS.length - 1)) / BR_POCKETS.length, any = BR_BAG.some(function (id) { return s.bag[id] > 0; });
  for (let p = 0; p < BR_POCKETS.length; p++) { const x = PX + p * (pw + 4), on = M.pk === p, n = brPocketIds(s, p).length, K0 = BR_POCKETS[p];
    hudRound(ctx, x, PY, pw, ph, 9); ctx.fillStyle = on ? 'rgba(44,58,108,.95)' : 'rgba(22,30,58,.92)'; ctx.fill(); ctx.strokeStyle = on ? '#ffd23f' : 'rgba(200,210,240,.12)'; ctx.lineWidth = on ? 2 : 1.2; ctx.stroke();
    ctx.globalAlpha = n || on ? 1 : 0.35; brIcon(ctx, K0[2], x + pw / 2, PY + 17, 0.62); ctx.globalAlpha = 1;
    ctx.font = '900 ' + (touch && pw > 54 ? 10 : 9) + 'px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = on ? '#ffffff' : n ? '#c5cde4' : '#6f7899'; ctx.fillText(K0[0], x + pw / 2, PY + ph - 6);
    if (n) { ctx.textAlign = 'right'; ctx.fillStyle = '#ffd23f'; ctx.fillText(String(n), x + pw - 5, PY + 11); }
    if (!touch) { ctx.textAlign = 'left'; ctx.fillStyle = '#6f7899'; ctx.fillText(String(p + 1), x + 5, PY + 11); }
    if (brPocketIds(s, p).some(function (id) { return brBagIsNew(B, id); })) { ctx.fillStyle = 'rgba(8,12,24,.9)'; ctx.beginPath(); ctx.arc(x + pw / 2 + 13, PY + 8, 4.6, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#ff5a5a'; ctx.beginPath(); ctx.arc(x + pw / 2 + 13, PY + 8, 3.4, 0, 6.2832); ctx.fill(); } // something NEW in this pocket
    ctx.textAlign = 'left'; U(x, PY, pw, ph, function () { const S0 = BR; if (S0 && S0.mgr) brBagPocket(S0, p); }); }
  // what is in the pocket
  const ids = brPocketIds(s, M.pk); M.seen = M.seen || {}; for (let i = 0; i < ids.length; i++) M.seen[ids[i]] = 1; // you have seen this pocket: its NEW tags go when the bag closes (since 1.50.0)
  const S = 44, gp = 4, cols = Math.floor((PW + gp) / (S + gp)), rows = tall ? 3 : 5, per = cols * rows, GX = PX + Math.floor((PW - (cols * (S + gp) - gp)) / 2), GY = PY + ph + 10;
  const pgN = Math.max(1, Math.ceil(ids.length / per)), pg0 = Math.min(pgN - 1, Math.floor(M.itJ / per)); M.bcols = cols;
  for (let j = 0; j < per; j++) { const x = GX + (j % cols) * (S + gp), y = GY + Math.floor(j / cols) * (S + gp), id = ids[pg0 * per + j]; hudRound(ctx, x, y, S, S, 8);
    if (!id) { ctx.fillStyle = 'rgba(255,255,255,.03)'; ctx.fill(); continue; }
    const on = id === M.it, K = BR_IT[id][2]; ctx.fillStyle = on ? 'rgba(44,58,108,.95)' : 'rgba(22,30,58,.92)'; ctx.fill(); ctx.strokeStyle = on ? '#ffd23f' : 'rgba(200,210,240,.14)'; ctx.lineWidth = on ? 2 : 1.2; ctx.stroke();
    brIcon(ctx, id, x + S / 2, y + S / 2 - 1, S / 38);
    if (K === 'tm') pill(BR_TMS[BR_IT[id][3]][0], x + 3, y + 10, '#ffffff'); else if (K === 'drink') pill('YOU', x + 3, y + 10, '#9fe0ff');
    if (brBagIsNew(B, id)) { hudRound(ctx, x + 3, y + S - 14, 23, 11, 4); ctx.fillStyle = '#ff5a5a'; ctx.fill(); ctx.font = '900 ' + (touch ? 9 : 8) + 'px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText('NEW', x + 14.5, y + S - 5.6); ctx.textAlign = 'left'; } // picked up since you last looked (since 1.49.0)
    if ((BR_CAP[id] || 5) > 1) { ctx.font = '900 11px "Trebuchet MS",system-ui,sans-serif'; ctx.textAlign = 'right'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(String(s.bag[id]), x + S - 3, y + S - 3); ctx.fillStyle = '#ffffff'; ctx.fillText(String(s.bag[id]), x + S - 3, y + S - 3); ctx.textAlign = 'left'; }
    U(x, y, S, S, function () { const S0 = BR; if (S0 && S0.mgr) brBagPick(S0, id); });
    if (hov(x, y, S, S)) tip = [BR_IT[id][0], '#e8eeff']; }
  if (!ids.length) { ctx.font = '700 11px system-ui,sans-serif'; ctx.fillStyle = 'rgba(200,210,240,.55)'; ctx.fillText(any ? 'Nothing in this pocket yet' : 'Your bag is empty', GX + 4, GY + S / 2 + 4); }
  if (pgN > 1) { const py = GY + rows * (S + gp) + 2; ctx.font = '800 9px system-ui,sans-serif'; ctx.fillStyle = '#8f9abd'; ctx.fillText('PAGE ' + (pg0 + 1) + ' OF ' + pgN, GX, py + 13);
    for (let k = 0; k < 2; k++) { const bx = GX + cols * (S + gp) - gp - 56 + k * 30; hudRound(ctx, bx, py, 26, 18, 5); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.font = '900 10px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(k ? '▶' : '◀', bx + 13, py + 13); ctx.textAlign = 'left';
      U(bx, py, 26, 18, function () { const S0 = BR; if (!S0 || !S0.mgr) return; const L2 = brPocketIds(S0.self, S0.mgr.pk), q = ((pg0 + (k ? 1 : pgN - 1)) % pgN) * per; if (L2[q]) brBagPick(S0, L2[q]); }); } }
  if (!tall) { ctx.font = '700 9px system-ui,sans-serif'; ctx.fillStyle = '#6f7a9c'; ctx.fillText(touch ? 'Tap an item to read about it, then tap who to use it on' : padOn ? 'D-pad choose · LT / RT pocket · A use · B close · LB / RB tabs' : '← → ↑ ↓ choose · Q / E or 1-6 pocket · Enter use · B or Esc close', PX, Y + H - 20); }
  // the item chosen: what it is, what it does, and who it would help
  let RX, RY, RW, RH; if (tall) { RX = X + 14; RY = Y + 278; RW = W - 28; RH = H - 278 - 14; } else { RX = X + 392; RY = Y + 56; RW = W - 392 - 16; RH = H - 56 - 16; }
  hudRound(ctx, RX, RY, RW, RH, 12); ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.fill();
  const id = M.it, AY = RY + RH - 50, msg = M.msg && M.msg.until > now ? M.msg : null;
  if (!id) { brBagIcon(ctx, RX + RW / 2, RY + RH / 2 - 34, 2); ctx.textAlign = 'center'; ctx.font = '800 13px "Trebuchet MS",system-ui,sans-serif'; ctx.fillStyle = '#c5cde4'; ctx.fillText(any ? 'Nothing in this pocket' : 'Your bag is empty', RX + RW / 2, RY + RH / 2 + 24);
    ctx.font = '700 10px system-ui,sans-serif'; ctx.fillStyle = '#8f9abd'; ctx.fillText('Item balls and fallen trainers\u2019 bags fill it', RX + RW / 2, RY + RH / 2 + 42); ctx.textAlign = 'left'; return; }
  const K = BR_IT[id][2], v = BR_IT[id][3], ib = tall ? 56 : 64, cap = BR_CAP[id] || 5;
  hudRound(ctx, RX + 10, RY + 10, ib, ib, 10); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill(); brIcon(ctx, id, RX + 10 + ib / 2, RY + 10 + ib / 2, ib / 36);
  const NX = RX + ib + 22, NW = RX + RW - 12 - NX; { let nm = BR_IT[id][0], fs = 16; ctx.font = '800 16px "Trebuchet MS",system-ui,sans-serif'; while (fs > 11 && ctx.measureText(nm).width > NW) { fs--; ctx.font = '800 ' + fs + 'px "Trebuchet MS",system-ui,sans-serif'; } while (nm.length > 3 && ctx.measureText(nm).width > NW) nm = nm.slice(0, -1); ctx.fillStyle = '#ffffff'; ctx.fillText(nm, NX, RY + 30); }
  ctx.font = '800 10px system-ui,sans-serif'; ctx.fillStyle = '#c5cde4'; ctx.fillText(s.bag[id] + ' in your bag · room for ' + cap, NX, RY + 47);
  { const tg = K === 'drink' ? ['FOR YOU, THE TRAINER', '#9fe0ff'] : K === 'ball' ? ['THROW AT A WILD POKÉMON', '#ff9a8a'] : K === 'x' ? ['FOR THE POKÉMON THAT IS OUT', '#ff9a5a'] : K === 'mega' ? ['FOR THE POKÉMON THAT IS OUT', '#e6a0ff'] : K === 'held' ? ['A POKÉMON HOLDS IT', '#ffe08a'] : K === 'tm' ? ['TEACHES A MOVE', '#d8def0'] : ['FOR YOUR POKÉMON', '#b8f0c8'];
    ctx.font = '900 9px system-ui,sans-serif'; const tw = ctx.measureText(tg[0]).width + 12; hudRound(ctx, NX, RY + 55, tw, 14, 4); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill(); ctx.fillStyle = tg[1]; ctx.fillText(tg[0], NX + 6, RY + 65); }
  let ds; if (K === 'held') ds = 'Give it to a Pokémon to hold: ' + BR_HELD[id][2].replace(/\.$/, '') + '. One each; giving another puts the old one back in your bag.';
  else if (K === 'tm') { const mv = BRM[BR_TMS[v][1]]; ds = 'Teaches ' + mv.n + ' (' + TY[mv.t].charAt(0).toUpperCase() + TY[mv.t].slice(1) + ', ' + brKl(mv) + (brPl(mv) ? ', power ' + brPl(mv) : '') + (mv.nt ? ': ' + mv.nt : '') + '). It is used up once the move is learned.'; }
  else ds = brItDesc(id).replace(' (G)', '') + '.' + (K === 'drink' ? ' You have ' + Math.ceil(s.hp) + ' of ' + s.mhp + ' HP.' : K === 'x' ? ' Only for the Pokémon that is out.' : K === 'mega' ? ' It works on Charizard, Alakazam, Slowbro, Gengar, Kangaskhan, Aerodactyl and Mewtwo.' : K === 'heal' || K === 'rev' || K === 'cure' ? ' Out on the island, ' + (B.touch ? 'HEAL' : padOn ? 'B' : 'R') + ' picks the right one by itself.' : '');
  ctx.font = '700 11px system-ui,sans-serif'; const DL = brWrapTxt(ds, RW - 24).slice(0, 3); ctx.fillStyle = '#d8def0'; for (let i = 0; i < DL.length; i++) ctx.fillText(DL[i], RX + 12, RY + ib + 30 + i * 15);
  const cy = RY + ib + 30 + (DL.length - 1) * 15 + 24, best = brBagBest(B, id, true), wd = K === 'ball' ? brBagWild(B) : null, wn = wd ? brBallNo(B, s, wd) : '';
  if (K === 'ball') { lab('THROW IT AT', wd ? 'the wild Pokémon in reach' : '', RX + 12, cy); const x = RX + 10, y = cy + 6, w = RW - 20, h = 58;
    hudRound(ctx, x, y, w, h, 9); ctx.fillStyle = wd ? 'rgba(22,30,58,.92)' : 'rgba(255,255,255,.03)'; ctx.fill(); if (wd && !wn) { ctx.strokeStyle = 'rgba(255,210,63,' + (0.6 + 0.4 * throb(T * 0.15)) + ')'; ctx.lineWidth = 2; } else { ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(200,210,240,.22)'; ctx.lineWidth = 1.5; } ctx.stroke(); ctx.setLineDash([]);
    if (wd) { const P = wd.poke, set = brPk(P, true), pc = brCatchP(s, wd, id), f = Math.max(0, P.hp) / P.mhp;
      if (set) { const a = set.an.Idle || set.an.Walk, k = a ? clamp(46 * 1.25 / Math.max(a.fw, a.fh), 0.5, 1.5) : 1; ctx.save(); hudRound(ctx, x + 4, y + 4, 50, 50, 7); ctx.clip(); scDraw(ctx, set, 'Idle', T, 0, x + 29, y + 4 + 50 * 0.62 + set.foot * k, k); ctx.restore(); } brShMk(P, x + 12, y + 12, 4.5);
      ctx.font = '800 13px "Trebuchet MS",system-ui,sans-serif'; ctx.fillStyle = '#ffffff'; const wdN = (P.shiny ? 'Shiny ' : 'Wild ') + P.m.name; ctx.fillText(wdN, x + 62, y + 20); { const nw = ctx.measureText(wdN).width; ctx.font = '800 10px "Trebuchet MS",system-ui,sans-serif'; ctx.fillStyle = '#ffd23f'; ctx.fillText('Lv ' + P.lv, x + 68 + nw, y + 20); }
      ctx.font = '900 9px system-ui,sans-serif'; ctx.fillStyle = wn ? '#ffb060' : '#ffd23f'; ctx.fillText(wn ? (wd.cap ? 'A BALL IS ON IT: WAIT' : wd.free === s ? 'YOU LET IT GO: IT WON’T COME BACK' : wd.raid && !wd.downed ? 'TOO STRONG: KNOCK IT BELOW THE GOLD MARK' : 'NO ROOM: RELEASE ONE ON THE POKÉMON TAB') : pc >= 0.995 ? 'A SURE CATCH WITH THIS BALL' : 'ABOUT ' + Math.round(pc * 100) + '% TO CATCH IT WITH THIS BALL', x + 62, y + 35);
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x + 62, y + 42, w - 74, 6); ctx.fillStyle = hpCol(f); ctx.fillRect(x + 62, y + 42, (w - 74) * f, 6);
      U(x, y, w, h, function () { const S0 = BR; if (S0 && S0.mgr) brBagThrow(S0, id); }); if (hov(x, y, w, h)) tip = ['Throw the ' + BR_IT[id][0] + ' at the wild ' + P.m.name, '#b8f0c8']; }
    else { ctx.font = '700 11px system-ui,sans-serif'; ctx.fillStyle = '#c5cde4'; ctx.textAlign = 'center'; ctx.fillText('No wild Pokémon in reach: walk up to one first', x + w / 2, y + h / 2 + 4); ctx.textAlign = 'left'; }
    ctx.font = '700 10px system-ui,sans-serif'; ctx.fillStyle = '#8f9abd'; ctx.fillText(touch ? 'On the island, a tap on a ball in your item bar throws it' : 'On the island, G or a middle-click throws the right ball', RX + 12, y + h + 20); }
  else if (K === 'drink') { lab('USE ON', (touch ? 'tap' : 'click') + ' yourself to drink it', RX + 12, cy); const x = RX + 10, y = cy + 6, w = RW - 20, h = 58, ok = brThirsty(s), f = s.hp / s.mhp, bw = w - 74;
    hudRound(ctx, x, y, w, h, 9); ctx.fillStyle = 'rgba(22,30,58,.92)'; ctx.fill(); ctx.strokeStyle = ok ? 'rgba(255,210,63,' + (0.6 + 0.4 * throb(T * 0.15)) + ')' : 'rgba(200,210,240,.12)'; ctx.lineWidth = ok ? 2 : 1.2; ctx.stroke();
    drawPortraitCircle(ctx, s.dex, x + 30, y + h / 2, 21);
    ctx.font = '800 13px "Trebuchet MS",system-ui,sans-serif'; ctx.fillStyle = '#ffffff'; ctx.fillText('You', x + 62, y + 21); ctx.font = '900 9px system-ui,sans-serif'; ctx.fillStyle = '#9fe0ff'; ctx.fillText('TRAINER ' + Math.ceil(s.hp) + ' / ' + s.mhp + (ok ? '   +' + Math.round(Math.min(s.mhp - s.hp, v)) + ' HP' : ''), x + 62, y + 35);
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x + 62, y + 42, bw, 6); ctx.fillStyle = hpCol(f); ctx.fillRect(x + 62, y + 42, bw * f, 6);
    if (ok) { ctx.fillStyle = 'rgba(159,224,255,' + (0.5 + 0.3 * throb(T * 0.15)) + ')'; ctx.fillRect(x + 62 + bw * f, y + 42, bw * Math.min(s.mhp - s.hp, v) / s.mhp, 6); } else { hudRound(ctx, x, y, w, h, 9); ctx.fillStyle = 'rgba(8,12,26,.55)'; ctx.fill(); }
    U(x, y, w, h, function () { const S0 = BR; if (S0 && S0.mgr) brBagOn(S0, id, S0.self); }); if (hov(x, y, w, h)) tip = ok ? ['Drink the ' + BR_IT[id][0] + ': +' + Math.round(Math.min(s.mhp - s.hp, v)) + ' HP', '#b8f0c8'] : ['You have all your HP', '#ffb0a0']; }
  else { lab('USE ON', (touch ? 'tap' : 'click') + ' one · party left, pen right', RX + 12, cy); const L = brMgrList(s), cw = (RW - 20 - 6) / 2, ch = tall ? 38 : 40;
    for (let i = 0; i < 6; i++) { const P = L[i], x = RX + 10 + (i < 3 ? 0 : cw + 6), y = cy + 7 + (i % 3) * (ch + 5), G = brBagCard(B, P, x, y, cw, ch, i, T); if (!P) continue;
      const why = brUseWhy(B, s, id, P);
      if (why) { hudRound(ctx, x, y, cw, ch, 8); ctx.fillStyle = 'rgba(8,12,26,.6)'; ctx.fill(); }
      else { if ((K === 'heal' && P.hp > 0) || K === 'rev') { const f = Math.max(0, P.hp) / P.mhp, add = K === 'heal' ? Math.min(P.mhp - P.hp, Math.ceil(P.mhp * v)) / P.mhp : Math.max(1, Math.round(P.mhp * v)) / P.mhp; ctx.fillStyle = 'rgba(106,224,138,' + (0.5 + 0.3 * throb(T * 0.15)) + ')'; ctx.fillRect(G.hx + G.hw * f, G.hy, G.hw * add, 4); } // what it would heal
        hudRound(ctx, x, y, cw, ch, 8); ctx.strokeStyle = P === best ? 'rgba(255,210,63,' + (0.6 + 0.4 * throb(T * 0.15)) + ')' : 'rgba(106,224,138,.85)'; ctx.lineWidth = 2; ctx.stroke(); }
      U(x, y, cw, ch, function () { const S0 = BR; if (S0 && S0.mgr) brBagOn(S0, id, P); });
      if (hov(x, y, cw, ch)) tip = why ? [why, '#ffb0a0'] : [(K === 'held' ? 'Give it to ' : K === 'tm' ? 'Teach it to ' : 'Use it on ') + P.m.name, '#b8f0c8']; } }
  // a line for what just happened (or what the pointer is over), then the big button
  const ok = K === 'ball' ? !!wd && !s.ride && !(s.ballCd > 0) && !wn : !!best, bn = best && best !== s ? best.m.name.toUpperCase() : '';
  const line = tip || (msg ? [msg.t, msg.c] : K === 'ball' ? ['', ''] : ok ? [padOn && !touch ? (K === 'drink' ? 'A drinks it' : 'A uses it on the Pokémon it helps most') : (touch ? 'Tap' : 'Click') + (K === 'drink' ? ' the card, or the button, to drink it' : ' any Pokémon with a lit edge, or the button'), '#8f9abd'] : [brBagNone(B, id), '#ffb0a0']);
  if (line[0]) { let t0 = line[0]; ctx.font = '700 11px system-ui,sans-serif'; while (t0.length > 8 && ctx.measureText(t0).width > RW - 24) t0 = t0.slice(0, -2); if (t0 !== line[0]) t0 += '…'; ctx.fillStyle = line[1]; ctx.fillText(t0, RX + 12, AY - 10); }
  const lbl = K === 'ball' ? (ok ? 'THROW AT ' + wd.poke.m.name.toUpperCase() : s.ride ? 'GET DOWN TO THROW' : wn ? (wd.cap ? 'A BALL IS ON IT' : wd.free === s ? 'IT WON’T COME BACK' : wd.raid && !wd.downed ? 'TOO STRONG TO CATCH YET' : 'NO ROOM FOR A CATCH') : wd ? 'WAIT A MOMENT' : 'NO WILD POKÉMON IN REACH') : !ok ? (K === 'drink' ? (!brThirsty(s) ? 'YOU HAVE ALL YOUR HP' : 'NOT NOW') : 'NO ONE CAN USE IT NOW') : K === 'drink' ? 'DRINK IT' : K === 'held' ? 'GIVE TO ' + bn : K === 'tm' ? 'TEACH ' + bn : 'USE ON ' + bn;
  hudRound(ctx, RX + 10, AY, RW - 20, 40, 10); ctx.fillStyle = ok ? '#ffd23f' : 'rgba(255,255,255,.06)'; ctx.fill(); ctx.font = '900 12px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = ok ? '#16203a' : '#6f7899'; ctx.fillText(lbl, RX + RW / 2, AY + (touch || !ok ? 25 : 21));
  if (!touch && ok) { ctx.font = '800 9px system-ui,sans-serif'; ctx.fillText(padOn ? 'A' : 'ENTER', RX + RW / 2, AY + 34); } ctx.textAlign = 'left';
  U(RX + 10, AY, RW - 20, 40, function () { const S0 = BR; if (S0 && S0.mgr) brBagGo(S0); });
}
