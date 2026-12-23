'use strict';
// Royale: what the shared code asks of it (see GAMES in core/base.js), its keys and buttons, and its frame loop.
let brK = 1, brKs = null, brDomK = 1; // (since 1.51.0) the Royale's HUD size: while its HUD is drawn, vw, vh and dpr stand for a screen brK times smaller (brKs keeps the real ones), and its touch buttons are scaled by brDomK
function brTrack() { musTurn++; return (st.diff === 'hard' ? 'decisive' : 'battle') + (1 + musTurn % 2); } // the Royale's, by its own difficulty (since 1.104.0: it had taken the last fight's)
// a Battle Royale Pokémon's body as an effect actor
function pfxBrActor(B, P) { const set = brPk(P); return set && PFX ? pfxActor(set, P.an || 'Idle', brMonAnim(B, P), P.row, 1.3) : null; }
function brMfxWant(ids) { mfxWantMv(ids); if (mfxOn()) ids.forEach(function (i) { const m = BRM[i]; if (m && m.z) gzImg(GZ_ART[m.z] || ''); }); } // the Royale's: also what burns or drifts on a patch (since 1.122.0)
// ===== THE ROYALE, AS THE PAGE HAS IT (since 1.128.0): what the shared code asks of it (see GAMES) =====
const mvHold = []; // the move keys and mouse buttons held down, newest last: [source, move]
function mvHoldSet(src, i) { mvHoldOff(src); mvHold.push([src, i]); }
function mvHoldOff(src) { for (let j = mvHold.length - 1; j >= 0; j--) if (mvHold[j][0] === src) mvHold.splice(j, 1); }
function mvHoldBtns(bs) { for (let j = mvHold.length - 1; j >= 0; j--) { const m = /^m(\d)$/.exec(mvHold[j][0]); if (m && !(bs & [1, 4, 2][+m[1]])) mvHold.splice(j, 1); } } // (a button let go while another is held only shows in e.buttons)
function brDrags() { return held.drags || (held.drags = {}); } // the move buttons being dragged, one per finger
function brAimReset() { held.drag = null; held.drags = {}; held.aimDir = null; held.lockAt = null; } // drop any aim in progress (pause, quit, a switch)
function brKeyDn(e, k) { // a key pressed. True: it was one of the match's
  const B = BR, o = B.learn && B.learn[0], armed = !!o && o.arm > B.t, out = !B.self.alive || B.won; if (e.target.tagName === 'INPUT') return false; // (o: a move on offer; armed: its card waits for 1-4 or N)
  if (RN && RN.over && !out) { if ((k === 'enter' || k === 'escape' || k === ' ') && !e.repeat) brQuit(); return true; } // (an online match that has ended without a winner)
  if (pauseKey(e, k)) return false;
  if (B.mgr && !paused) { if (o && (k === 't' || ((/^[1-4]$/.test(k) || k === 'n') && armed))) { if (!e.repeat) { if (k === 't') o.arm = armed ? 0 : B.t + 300; else held.brCmd = k === 'n' ? 'nolearn' : 'learn' + (+k - 1); } } else if (!e.repeat || /^arrow|^[wasd]$/.test(k)) brMgrKey(B, k); return true; } // the Pokemon screen is open: it takes every key (a move card over it takes T, then 1-4 or N, as the card says; a bare digit picks a pocket or a Pokemon and a bare N switches tabs, so neither costs a move: since 1.49.0 and 1.50.0)
  if (moveKey(k, 1)) return true;
  if (k === 'tab' || k === 'i' || k === 'b') { if (!e.repeat && !paused) brMgrOpen(B, k === 'b' ? 'bag' : 'mon'); return true; } // Tab or I: your Pokemon; B: your bag (since 1.48.0)
  if (k === 'escape' || k === 'p') { if (!out && B.ph !== 'pick') togglePause(); else if (k === 'escape' && !e.repeat) { if (B.ph === 'pick') brQuit(); else if (B.specOn && !B.won) B.specOn = false; else if (brResUp(B)) brQuit(); } return true; }
  if (paused) return false; const BK = { q: 'prev', e: 'next', g: 'ball', r: 'heal', x: 'use', v: 'rel', t: 'teach', n: 'nolearn', shift: 'lock', m: 'ride' }; // Q/E switch Pokemon, G throws a ball, R heals, X uses an item, V (twice) releases, T then 1-4 / N: a move on offer, Shift locks on, M rides
  if (k === 'enter' || (k === 'r' && out)) { if (out && brResUp(B) && !e.repeat && !(RN && B.specOn && !B.won)) brRestart(k === 'r'); }
  else if (k === 'c') held.sneak = 1;
  else if (k === 'n' && !armed) { if (!e.repeat) brMgrOpen(B, 'map'); }
  else if (armed && k in MV_KEYS) { if (!e.repeat) held.brCmd = 'learn' + MV_KEYS[k]; }
  else if (k in BK) { if (!e.repeat) held.brCmd = BK[k]; }
  else if (B.ph === 'pick' && (k === '5' || k === '6')) { if (!e.repeat) press(+k - 1); }
  else if (k === '[' || k === ',' || k === ']' || k === '.') { if (!e.repeat) brTurn(B, k === '[' || k === ',' ? -1 : 1); }
  else if (k === '-' || k === '_' || k === '=' || k === '+') { if (!e.repeat) brCamStep(B, k === '=' || k === '+' ? 1 : -1); }
  else if (k in MV_KEYS || k === 'f' || k === 'h') { if (!e.repeat) { const i = k in MV_KEYS ? MV_KEYS[k] : 0; press(i, k in MV_KEYS && held.rpt); if (e.isTrusted) mvHoldSet('k' + k, i); } }
  else if (k === ' ') held.dodgeT = 12; else return false;
  return true; }
function brKeyUp(e, k) { mvHoldOff('k' + k); if (k === ' ') held.basic = false; else if (k === 'c') held.sneak = 0; }
const PAD_MV = ['RT', 'LT', 'X', 'Y']; // the controller: left stick moves, right stick aims, RT / LT / X / Y the four moves (held, they fire again as soon as they can), A rolls (and jumps
// from the airship), B heals, LB / RB switch Pokemon, d-pad up a ball, down an item, left ride, right the map, View the Pokemon screen,
// L3 (held) sneaks, R3 locks on, Menu pauses. On a screen: d-pad or left stick choose, A picks, B goes back, LB / RB change tab.
function brPad(p) {
  const B = BR, s = B.self, o = B.learn && B.learn[0], armed = !!o && o.arm > B.t, b = p.b, tap = p.tap, rel = p.rel, rep = p.rep, ls = p.ls, rs = p.rs, up = p.up, dn = p.dn, lf = p.lf, rt = p.rt;
  if (paused) { padPause(p); return; }
  if (RN && RN.over && s.alive && !B.won) { if (tap(0) || tap(1) || tap(9)) brQuit(); return; }
  if (B.ph === 'pick') { const n = B.offer.length; if (!(B.pickSel >= 0)) B.pickSel = 0;
    if (rep('l', lf)) B.pickSel = (B.pickSel + n - 1) % n; if (rep('r', rt)) B.pickSel = (B.pickSel + 1) % n; if (rep('u', up)) B.pickSel = (B.pickSel + n - (B.pickCols || 3)) % n; if (rep('d', dn)) B.pickSel = (B.pickSel + (B.pickCols || 3)) % n;
    if (tap(0) && B.t > 20) brPickStarter(B, B.pickSel); else if (tap(9)) padKey('Escape'); return; }
  if (B.mgr) { held.padAim = null;
    if (armed) { for (let j = 0; j < 4; j++) if (tap(PAD_MB[j])) padKey(String(j + 1)); if (tap(1)) padKey('n'); if (tap(8)) padKey('t'); return; } // a move card over the screen, armed: the move buttons pick, B skips
    if (o && tap(8)) { padKey('t'); return; }
    if (rep('u', up)) padKey('ArrowUp'); if (rep('d', dn)) padKey('ArrowDown'); if (rep('l', lf)) padKey('ArrowLeft'); if (rep('r', rt)) padKey('ArrowRight');
    const tab = B.mgr.tab; if (tap(0)) padKey('Enter'); if (tap(1) || tap(9) || (!o && tap(8))) padKey('Escape');
    if (tap(5)) padKey(tab === 'mon' ? 'b' : tab === 'bag' ? 'n' : 'Tab'); if (tap(4)) padKey(tab === 'mon' ? 'n' : tab === 'bag' ? 'Tab' : 'b');
    if (tap(6)) padKey('q'); if (tap(7)) padKey('e');
    if (tab === 'map') { if (tap(2)) padKey('z'); if (tap(3)) padKey('h'); if (tap(11)) padKey('c'); } else if (tab === 'mon') { if (tap(2)) padKey('x'); if (tap(3)) padKey('v'); }
    return; }
  held.gx = ls ? ls.x : 0; held.gy = ls ? ls.y : 0; held.padAim = rs ? { x: rs.x, y: rs.y } : null; padRep.u = up ? -1e9 : 0; padRep.d = dn ? -1e9 : 0; padRep.l = lf ? -1e9 : 0; padRep.r = rt ? -1e9 : 0; // (since 1.121.0 a direction still held as a screen opens is no press in it until you let go: the D-pad left that brought up the flight map had also stepped to the next town, and a held stick moved the pause card's ring)
  if (!s.alive || B.won) { // out, or the winner: the result card, spectating, the map
    if (B.specOn) { if (tap(4) || tap(14)) brSpecNext(B, -1); if (tap(5) || tap(15)) brSpecNext(B, 1); if (tap(1)) B.specOn = false; } else if (tap(2)) padKey(' ');
    if (tap(0)) padKey('Enter'); if (tap(3) && !B.specOn) padKey('r'); if (tap(9)) padKey('Escape'); if (tap(8) || (!B.specOn && tap(15))) brMgrOpen(B, 'map'); return; }
  for (let j = 0; j < 4; j++) { const bi = PAD_MB[j]; if (armed) { if (tap(bi)) padKey(String(j + 1)); continue; } // with a move card armed, the move buttons answer it
    if (!b[bi]) { padRep['m' + j] = 0; continue; } const n = padRep['m' + j] = (padRep['m' + j] || 0) + 1;
    if (n === 1 || (held.moveT === 0 && n % 8 === 0)) { held.aimDir = rs ? { x: rs.x, y: rs.y, f: clamp(rs.m * 1.1, 0.2, 1) } : null; held.rpt = n > 1; padKey(String(j + 1)); held.rpt = false; } }
  if (tap(0)) padKey(' ');
  if (armed) { if (tap(1)) padKey('n'); if (tap(8)) padKey('t'); } else { if (tap(1)) padKey('r'); if (o) { if (tap(8)) padKey('t'); } else { if (tap(8)) padRep.vdown = 1; if (rel(8) && padRep.vdown && !padRep.vturn) padKey('Tab'); } } // (View opens the Pokémon screen as it lets go, unless it turned the camera while held)
  if (b[8] && padRep.vdown) { if (tap(4) || tap(5)) { brTurn(B, tap(4) ? -1 : 1); padRep.vturn = 1; } } else { if (tap(4)) padKey('q'); if (tap(5)) padKey('e'); } if (!b[8]) padRep.vturn = padRep.vdown = 0; // View held, then LB or RB: the stacked view's camera turns (since 1.62.0)
  if (tap(12)) padKey('g'); if (tap(13)) padKey('x'); if (tap(14)) padKey('m'); if (tap(15)) brMgrOpen(B, 'map');
  if (tap(10)) { padKey('c'); padRep.sn = 1; } if (padRep.sn && !b[10]) { padRep.sn = 0; padKey('c', true); } if (tap(11)) padKey('Shift'); if (tap(9)) padKey('Escape'); // (L3 held sneaks; let go of it while paused or in a screen, the sneak ends once you are back: since 1.96.0)
}
function brMoved(e) { const D = BR.dropHold, U = BR.uiHold; if (D && D.pid === e.pointerId) { D.x = e.clientX; D.y = e.clientY; } if (U && U.pid === e.pointerId && Math.hypot(e.clientX - U.x, e.clientY - U.y) > 14) BR.uiHold = null; }
function brDown(e) { // the mouse or a finger on the canvas
  const mouse = e.pointerType === 'mouse', s = BR.self;
  if (!paused && brUiHit(e.clientX, e.clientY, e.pointerId, mouse, e.button)) { e.preventDefault(); audio(); if (mouse) mouseAt(e); return; } // the buttons drawn there: party, bag, starters, results
  if (!paused && s.alive && s.sky === 2 && (!mouse || e.button === 0)) { e.preventDefault(); audio(); BR.dropTgt = brS2W(BR, e.clientX, e.clientY); BR.dropHold = { pid: e.pointerId, x: e.clientX, y: e.clientY, t0: performance.now() }; if (mouse) mouseAt(e); return; } // on the way down: click (or tap) where to land; held down, the spot keeps moving on ahead (since 1.65.0: only what was on screen could be reached)
  const on = BR.ph === 'play' && !paused && !s.sky; if (!mouse) { if (on && s.alive) { held.lockAt = brS2W(BR, e.clientX, e.clientY); held.brCmd = 'lock'; } return; } // touch: tap a rival or a wild Pokemon to lock on, tap it again to let go
  e.preventDefault(); audio(); mouseAt(e); if (!on) return; if (e.button === 1) held.brCmd = 'ball'; else { const i = e.button === 2 ? 1 : 0; press(i); mvHoldSet('m' + e.button, i); } }
function brUp(e) { const D = BR.dropHold, U = BR.uiHold; if (D && D.pid === e.pointerId) BR.dropHold = null; if (U && U.pid === e.pointerId) BR.uiHold = null; if (e.type === 'pointerup' && e.pointerType === 'mouse') mvHoldBtns(e.buttons); }
function brBind() {
  for (let i = 0; i < 4; i++) { // a move goes on release: tap to aim by itself, or drag to aim
    const b = $('m' + i), end = function (e, ok) { const DS = brDrags(), D = DS[e.pointerId]; if (!D) return; delete DS[e.pointerId]; if (held.drag === D) held.drag = null; if (!ok || !BR || paused) return; const l = Math.hypot(D.dx, D.dy); if (D.on && l < 22) return; // dragged back onto the button: cancelled
      held.aimDir = D.on ? { x: D.dx / l, y: D.dy / l, f: clamp((l - 22) / 60, 0.2, 1) } : null; press(i); };
    b.addEventListener('pointerdown', function (e) { if (!BR) return; const D = { i: i, pid: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, on: false }; brDrags()[e.pointerId] = D; held.drag = D; /* (each finger its own drag) */ try { b.setPointerCapture(e.pointerId); } catch (er) { } });
    b.addEventListener('pointermove', function (e) { const D = brDrags()[e.pointerId]; if (!D) return; D.dx = e.clientX - D.x0; D.dy = e.clientY - D.y0; if (Math.hypot(D.dx, D.dy) > 22) D.on = true; if (D.on) held.drag = D; });
    b.addEventListener('pointerup', function (e) { end(e, true); }); b.addEventListener('pointercancel', function (e) { end(e, false); }); }
  { let wAcc = 0, wT = 0, wLock = 0; cv.addEventListener('wheel', function (e) { if (!BR || paused || BR.mgr) return; e.preventDefault(); const now = performance.now(); if (now < wLock) return; if (now - wT > 300) wAcc = 0; wT = now; wAcc += e.deltaY * (e.deltaMode === 1 ? 40 : 1); // the wheel: one camera step per notch (a trackpad's flick adds up to one)
    if (Math.abs(wAcc) >= 60) { brCamStep(BR, wAcc < 0 ? 1 : -1); wAcc = 0; wLock = now + 280; } }, { passive: false }); }
  window.addEventListener('gamepadconnected', function () { if (BR && BR.ph === 'play') brTip(BR, 'Controller ready: left stick moves, right stick aims, RT LT X Y are your moves, A rolls, B heals', true); });
  const sr = $('setrow'); if (GAMES.length > 1) sr.appendChild(el('h3', 'setsub', 'ROYALE')); sr.appendChild(brViewPill()); sr.appendChild(brCamPill()); sr.appendChild(brHudPill()); // Settings: the view (stacked, since 1.37.0, or flat), the camera's distance, the size of the HUD (since 1.51.0)
  { const row = $('pzset'), b = brHudPill(), v = brViewPill(), c = brCamPill(), s = el('button', 'pill on', 'SHARE THIS MATCH'); b.id = 'pzhud'; v.id = 'pzview'; c.id = 'pzcam'; s.id = 'pzshare'; s.type = 'button'; s.onclick = function () { brShOpen(true); }; [b, v, c, s].forEach(function (q) { q.classList.add('inbr'); row.appendChild(q); }); brHudPills(); } // and on its pause card (VIEW and CAMERA too since 1.62.0: Settings cannot be opened mid-match)
  $('brgo').onclick = function () { brLaunch(); }; bindBrSheet(); bindRoom(); brgoSub(); }
let quitArm = 0;
function brQuitAsk() { // QUIT on the pause card; mid-match it asks first, and leaving counts as being out (since 1.55.0; on the airship and in the fall, before you land, it leaves at once and counts nothing, since 1.96.0)
  if (RN) { const n = rmLeft(BR), t0 = performance.now(); if (n && !(quitArm > t0)) { quitArm = t0 + 3000; $('quit').textContent = n === 2 ? 'LEAVE? ENDS IT FOR ALL' : 'LEAVE? COUNTS AS OUT'; setTimeout(function () { if (!(quitArm > performance.now())) $('quit').textContent = RN ? 'LEAVE' : 'QUIT'; }, 3050); return; } quitArm = 0; rmBack(); return; }
  const B = BR, mid = B.ph === 'play' && B.self.alive && !B.won, now = performance.now();
  if (mid && !(quitArm > now)) { quitArm = now + 3000; $('quit').textContent = 'LEAVE? COUNTS AS OUT'; setTimeout(function () { if (!(quitArm > performance.now()) && $('quit').textContent !== 'QUIT') $('quit').textContent = 'QUIT'; }, 3050); return; }
  quitArm = 0; if (mid) { let n = 0; for (let i = 0; i < B.others.length; i++) if (B.others[i].alive) n++; B.place = n + 1; brRecord(B); }
  brQuit();
}
function brMonPage(m, box, live) { // on a Pokemon's page: how it grows here, level by level (since 1.116.0), and its shiny colours (since 1.124.0)
  if (BR_LEARN[m.dex]) { const G = brGrows(m.dex), p = el('p', 'dwk'), t = el('div', 'lvt'), F = BYDEX[G.first], nm = G.mv0.map(function (id) { return MOVES[id].n; }), chip = function (lv, tx, c, evo) { const q = el('span', evo ? 'nf' : ''); if (c) q.style.setProperty('--c', c); q.appendChild(el('b', '', lv)); q.appendChild(document.createTextNode(' ' + tx)); t.appendChild(q); }; // (since 1.116.0) and in the Royale, level by level
    p.appendChild(el('b', '', GAMES.length > 1 ? 'Royale ' : 'Moves ')); p.appendChild(document.createTextNode((F === m ? 'Starts' : F.name + ' starts') + ' with ' + (nm.length > 1 ? nm.slice(0, -1).join(', ') + ' and ' : '') + nm[nm.length - 1] + (G.ev.length ? ', then by level:' : '.'))); box.appendChild(p);
    G.ev.forEach(function (e) { if (e[1] < 0) chip('Lv ' + e[0], '→ ' + BYDEX[e[2]].name, '', true); else chip('Lv ' + e[0], MOVES[e[1]].n, TCOL[MOVES[e[1]].t]); });
    if (!brEvoNext(G.last) && BR_EVO[G.last]) chip('Stone', '→ ' + BR_EVO[G.last].map(function (e) { return BYDEX[e[0]] ? BYDEX[e[0]].name : ''; }).filter(Boolean).join(', '), '', true); box.appendChild(t); }
  if (m.dex < 152) { const w = el('div', 'shr'), p = el('p', 'dwk'), got = st.br.sh.indexOf(m.dex) >= 0, can = brShinyCan(m.dex), at = GAMES.length > 1 ? ' in the Royale' : ''; // (since 1.124.0) its usual and its shiny colours, moving, and whether you have had a shiny one
    [[m.dex, 'Usual'], [m.dex + SHI, '★ Shiny']].forEach(function (q, i) { const f = el('figure'), c = el('canvas'); c.width = c.height = 144; c.setAttribute('role', 'img'); c.setAttribute('aria-label', (i ? 'Shiny ' : '') + m.name); f.appendChild(c); f.appendChild(el('figcaption', '', q[1])); w.appendChild(f); live.push({ cv: c, dex: q[0], y: 116, mh: 84 }); });
    p.appendChild(el('b', '', got ? '★ In your shiny collection. ' : 'Shiny colours. ')); p.appendChild(document.createTextNode(got ? 'You have had a shiny ' + m.name + at + '.' : can ? 'About one wild Pokémon in 300 is shiny' + at + '. ' + (can > 1 ? 'Catch a shiny ' + m.name + ', or evolve a shiny one into it,' : 'Catch a shiny ' + m.name) + ' and it joins your collection.' : m.name + ' is never shiny' + at + '.'));
    w.appendChild(p); box.appendChild(w); }
}
const brGame = addGame({
  on: function () { return !!BR; }, busy: function () { return !!brLoadEl; }, stop: function () { if (BR) brClear(); }, clock: function () { return BR.t; },
  goes: function () { return RN ? 'The match goes on!' : ''; }, turn: function () { return BR.sa ? -BR.sa : 0; }, cries: 3, efx: ['heal', 'burst', 'power'], // (since 1.122.0 a flat ring is turned with the camera: it had leaned with the ground)
  tell: function (msg) { if (!BR.self) return false; BR.tipNet = true; brTip(BR, msg, true); return true; }, // (as a tip: a toast would sit on the touch controls)
  bind: brBind, sets: brHudPills, mon: brMonPage, key: brKeyDn, keyUp: brKeyUp, pad: brPad, padKeys: { basic: 'B' }, down: brDown, moved: brMoved, held: mvHoldBtns, up: brUp,
  stick: function (u) { return u < 0.4 ? u * 1.25 : Math.min(1, 0.5 + (u - 0.4) * 2); }, // (since 1.69.0) full speed from two thirds of the way out, half speed (sneaking) up to 40%: a thumb at 70% walked slower than the bots, and 0 of 24 got away
  letGo: function () { mvHold.length = 0; held.sneak = 0; brAimReset(); },
  pausing: function () { if (RN && RN.over) return false; brHudPills(); quitArm = 0; held.brCmd = null; brAimReset(); $('pzshare').classList.toggle('hid', !!RN); return true; },
  away: function () { return !RN && BR.ph !== 'pick' && BR.self.alive && !BR.won; }, quit: brQuitAsk,
  back: function () { if (BR.mgr) brMgrClose(BR); else if (BR.ph === 'pick' || !BR.self.alive || BR.won || (RN && RN.over)) brQuit(); else togglePause(); },
  saved: function (v) { return !!v.br && typeof v.br === 'object'; }, sum: function (v) { const r = v.br || {}; return plur(cnt(r.n), 'Royale match', 'Royale matches') + ' (' + plur(cnt(r.w), 'win') + ')'; }
});
ROOMS.royale = { open: function (v) { rmOpen(); $('rmcode').value = rmCodeIn(v); rmJoin(v); }, due: function () { return !!rmDue(); }, forget: rmForget };
SHEET.rmset = { hold: rmHold }; SHEET.brset = { shut: rmRulesOff };
function brMark(B) { // before a step: where everything that moves stands
  B._pcx = B.camX; B._pcy = B.camY; const A = B.all, P = B.proj, L = B.balls;
  for (let i = 0; i < A.length; i++) { const o = A[i], q = o.poke; o._px = o.x; o._py = o.y; if (q) { q._px = q.x; q._py = q.y; } }
  for (let i = 0; i < P.length; i++) { P[i]._px = P[i].x; P[i]._py = P[i].y; }
  for (let i = 0; i < L.length; i++) { L[i]._px = L[i].x; L[i]._py = L[i].y; }
  if (B.ship) { B.ship._px = B.ship.x; B.ship._py = B.ship.y; }
  for (let i = 0; i < B.birds.length; i++) { const b = B.birds[i]; b._px = b.x; b._py = b.y; b._pz = b.z; }
  for (let i = 0; i < B.tr.length; i++) { const t = B.tr[i]; if (t.sky > 1) { t._px = t.x; t._py = t.y; t._pz = t.z; } } // trainers still falling (not yet in B.all), and how high (since 1.99.0)
}
const brLZ = []; // (and how high: object, z)
function brLerp(B, a) { // draw everything that moves a part a (0 to 1) of the way through the last step; brUnlerp puts it all back
  lerpL.length = 0; brLZ.length = 0; B._cx = B.camX; B._cy = B.camY; if (a >= 1) return;
  if (B._pcx !== undefined && Math.abs(B.camX - B._pcx) + Math.abs(B.camY - B._pcy) < 200) { B.camX = B._pcx + (B.camX - B._pcx) * a; B.camY = B._pcy + (B.camY - B._pcy) * a; }
  const A = B.all, P = B.proj, L = B.balls;
  for (let i = 0; i < A.length; i++) { lerp1(A[i], a); lerp1(A[i].poke, a); }
  for (let i = 0; i < P.length; i++) lerp1(P[i], a);
  for (let i = 0; i < L.length; i++) lerp1(L[i], a);
  lerp1(B.ship, a);
  for (let i = 0; i < B.birds.length; i++) { const b = B.birds[i]; lerp1(b, a); if (b._pz !== undefined) { brLZ.push(b, b.z); b.z = b._pz + (b.z - b._pz) * a; } }
  for (let i = 0; i < B.tr.length; i++) { const t = B.tr[i]; if (!(t.sky > 1)) continue; lerp1(t, a); if (t._pz !== undefined && t.z !== t._pz && Math.abs(t.z - t._pz) < 64) { brLZ.push(t, t.z); t.z = t._pz + (t.z - t._pz) * a; } } // the drop, smooth on a fast screen: until 1.99.0 the camera slid between steps and a falling trainer didn't, so it shook on screen at 90 Hz and up
}
function brUnlerp(B) { for (let i = 0; i < lerpL.length; i += 3) { lerpL[i].x = lerpL[i + 1]; lerpL[i].y = lerpL[i + 2]; } lerpL.length = 0; for (let i = 0; i < brLZ.length; i += 2) brLZ[i].z = brLZ[i + 1]; brLZ.length = 0; B.camX = B._cx; B.camY = B._cy; }
function brFrame(now) {
  raf = requestAnimationFrame(brFrame); if (!BR) return; sfxN = 0; padPoll(); if (!BR) return; padLabels(); if (rsDue) { rsDue = false; resize(); } // (the sound cap counts per frame; padPoll: a controller, since 1.52.0; rsDue: a softer canvas, since 1.75.0)
  let dt = snapDt(now - last); last = now; if (dt > 100) dt = 100; fDt = dt;
  if (RN) { rnFrame(dt); if (!BR) return; }
  else if (!paused && (!BR.mgr || brMapLive(BR))) { acc += dt; let n = 0; while (acc >= TICK && n < 4) { acc -= TICK; n++; brMark(BR); brStep(BR, BR.mgr ? brMapInp(brInput()) : brInput()); if (!BR) return; tickParts(); gsStep(brDusty); } if (n === 4) acc = 0; }
  else if (BR.mgr) { acc = 0; if (!paused && BR.self.swapCd > 0) BR.self.swapCd -= dt / TICK; const c = held.brCmd; held.brCmd = null; if (c === 'nolearn') brLearnPick(BR, BR.self, -1); else if (c && c.slice(0, 5) === 'learn') brLearnPick(BR, BR.self, +c.slice(5)); } // the Pokemon screen: the match waits (a move card over it still takes its answer; since 1.98.0 the switch wait runs down, so a swap it refused goes through a second later: it had never run out while the screen was open)
  if (!!BR.mgr !== !!BR.mgrCls) { BR.mgrCls = !!BR.mgr; $('battle').classList.toggle('brmgr', BR.mgrCls); brStkT = -1e9; } // (the touch controls step aside)
  if (paused || BR.mgr) BR.uiHold = null; else brUiHoldTick(BR);
  const B = BR, idle = (paused && !RN) || (B.won && B.t - B.wonT > 240); brCamTurn(B, dt); if (!(idle && now - restAt < 100 && restRs === rsGen)) { restAt = now; restRs = rsGen; brLerp(B, (paused || (B.mgr && !brMapLive(B))) && !RN ? 1 : acc / TICK); try { brRender(B); } finally { brUnlerp(B); if (brLoadEl && brLoadEl.old !== B) { brLoadEl.remove(); brLoadEl = null; } } } brCursor(B); /* (paused, the island is drawn 10 times a second, not 60: since 1.83.0, as in Battle; since 1.102.0 also 4 s after the match is decided, as Battle's result card) */ // (the new match's first frame: PLAY AGAIN's old match draws on till then)
}
