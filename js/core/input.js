'use strict';
// Core: controller, keys, mouse and touch, the pause card and the switches in Settings; each goes on to the game on screen.
const hc = {}; // what the buttons and labels over a match show now, so that only a change is written
function setc(id, k, v) { const key = id + k; if (hc[key] === v) return; hc[key] = v; const e = $(id); if (!e) return; if (k === 'txt') e.textContent = v; else if (k === 'cls') e.className = v; else if (k === 'title') e.title = v; else if (k.charAt(0) === '-') e.style.setProperty(k, v); else e.style[k] = v; }
function hpCol(f) { return f > 0.5 ? '#48d868' : f > 0.22 ? '#f0c030' : '#f05040'; }
// ===== CONTROLLER (since 1.52.0): the first gamepad, read every frame and turned into the game's own keys and stick (what each button does in a match is the game's: its pad) =====
let padOn = false, padPrev = [], padRep = {}; const PAD_MB = [7, 6, 2, 3]; // (the four moves: RT, LT, X, Y)
function padKey(k, up) { window.dispatchEvent(new KeyboardEvent(up ? 'keyup' : 'keydown', { key: k, code: /^[0-9]$/.test(k) ? 'Digit' + k : '' })); }
function padPause(p) { // the pause card (since 1.60.0): the D-pad moves between its buttons, A presses one, B or Menu resumes, View quits
  const tap = p.tap, rep = p.rep, bs = Array.prototype.slice.call($('paused').querySelectorAll('button')).filter(function (x) { return x.offsetParent; }), i = bs.indexOf(document.activeElement), d = rep('u', p.up) || rep('l', p.lf) ? -1 : rep('d', p.dn) || rep('r', p.rt) ? 1 : 0;
  if (d && bs.length) { const n = bs[i < 0 ? 0 : (i + d + bs.length) % bs.length]; bs.forEach(function (x) { x.classList.remove('padf'); }); n.classList.add('padf'); n.focus({ preventScroll: true }); }
  else if (tap(0)) { if (i >= 0) bs[i].click(); else togglePause(); } else if (tap(1) || tap(9)) togglePause(); else if (tap(8)) $('quit').click(); }
function padPoll() {
  const L = navigator.getGamepads ? navigator.getGamepads() : null; let g = null; if (L) for (let i = 0; i < L.length; i++) if (L[i] && L[i].connected) { g = L[i]; break; }
  if (!g) { held.gx = held.gy = 0; held.padAim = null; padPrev = []; return; }
  const b = []; for (let i = 0; i < 17; i++) { const q = g.buttons[i]; b[i] = !!q && (q.pressed || q.value > 0.45); }
  const dz = function (x, y) { const m = Math.hypot(x, y); if (m < 0.2) return null; const k = Math.min(1, (m - 0.2) / 0.75); return { x: x / m * k, y: y / m * k, m: k }; }; // a dead zone in the middle, then the full range
  const ls = dz(g.axes[0] || 0, g.axes[1] || 0), rs = dz(g.axes[2] || 0, g.axes[3] || 0), P0 = padPrev; padPrev = b;
  if (ls || rs || b.indexOf(true) >= 0) { padOn = true; useMouse = false; }
  const tap = function (i) { return b[i] && !P0[i]; }, rel = function (i) { return !b[i] && P0[i]; };
  const rep = function (id, on) { if (!on) { padRep[id] = 0; return false; } const n = padRep[id] = (padRep[id] || 0) + 1; return n === 1 || (n > 18 && (n - 18) % 6 === 0); }; // a held direction repeats
  const ax = function (v, w) { return ls && Math.abs(v) > 0.55 && Math.abs(v) > Math.abs(w); }, up = b[12] || (ax(ls && ls.y, ls && ls.x) && ls.y < 0), dn = b[13] || (ax(ls && ls.y, ls && ls.x) && ls.y > 0), lf = b[14] || (ax(ls && ls.x, ls && ls.y) && ls.x < 0), rt = b[15] || (ax(ls && ls.x, ls && ls.y) && ls.x > 0);
  const p = { b: b, tap: tap, rel: rel, rep: rep, ls: ls, rs: rs, up: up, dn: dn, lf: lf, rt: rt }, G = game(); // (the buttons as they are, just pressed, just let go; a direction held; the sticks; the D-pad or left stick as directions)
  held.gx = held.gy = 0; if (!G || document.querySelector('.sheet.open')) padMenu(p); else G.pad(p); } // the menus (since 1.54.0), or a sheet over a match; else the match
function padMenu(p) { // (since 1.54.0) the menu and its sheets: the D-pad or stick moves a gold ring between buttons, A presses, B closes the sheet, the right stick scrolls
  const tap = p.tap, rep = p.rep, rs = p.rs, sheets = document.querySelectorAll('.sheet.open'), sh = sheets.length ? sheets[sheets.length - 1] : null, root = sh || $('menu'), cur = document.querySelector('.padf');
  const vis = function (e) { if (e.disabled || e.id === 'skipb' || e.closest('.hid')) return false; const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0) || getComputedStyle(e).visibility === 'hidden') return false;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2; if (cx >= 0 && cy >= 0 && cx < innerWidth && cy < innerHeight) { const h = document.elementFromPoint(cx, cy); if (h && h !== e && !e.contains(h) && !h.contains(e)) return false; } return true; }; // (not one hidden under the bottom bar or another layer)
  const all = function () { const L = Array.prototype.slice.call(root.querySelectorAll('button, input, textarea, select, a[href], [tabindex]:not([tabindex="-1"]), #grid .card')).filter(vis); if (!sh) { L.push.apply(L, Array.prototype.slice.call($('bar').querySelectorAll('button')).filter(vis)); if (vis($('toastb'))) L.push($('toastb')); } return L; }; // (since 1.104.0 with the UNDO of the Random toast)
  const put = function (e) { if (!e) return; if (cur && cur !== e) cur.classList.remove('padf'); e.classList.add('padf'); try { e.focus({ preventScroll: true }); } catch (x) { e.focus(); } e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
  const ok = cur && root.contains(cur) && !cur.closest('.hid') || (cur && !sh && ($('bar').contains(cur) || (cur.id === 'toastb' && vis(cur)))) ? cur : null;
  const dir = rep('u', p.up) ? [0, -1] : rep('d', p.dn) ? [0, 1] : rep('l', p.lf) ? [-1, 0] : rep('r', p.rt) ? [1, 0] : null;
  if (dir) { const L = all(); if (!ok) { const f = document.activeElement; put(f && f.tabIndex >= 0 && L.indexOf(f) >= 0 ? f : sh ? L[0] : $(PAGE.first)); return; } const r0 = ok.getBoundingClientRect(), x0 = r0.left + r0.width / 2, y0 = r0.top + r0.height / 2; let best = null, bs = 1e9;
    for (let i = 0; i < L.length; i++) { const e = L[i]; if (e === ok) continue; const r = e.getBoundingClientRect(), dx = r.left + r.width / 2 - x0, dy = r.top + r.height / 2 - y0, along = dx * dir[0] + dy * dir[1], across = Math.abs(dx * dir[1] - dy * dir[0]); if (along < 4) continue; const gap = dir[0] ? Math.max(0, r.top - r0.bottom, r0.top - r.bottom) : Math.max(0, r.left - r0.right, r0.left - r.right), sc = along + gap * 2.5 + across * 0.1 + (gap > 0 ? 400 : 0); if (sc < bs) { bs = sc; best = e; } }
    put(best || ok); return; }
  if (rs && Math.abs(rs.y) > 0.1) { const box = sh ? sh.firstElementChild : document.scrollingElement; if (box) box.scrollBy(0, rs.y * 22); }
  if (tap(0)) { if (ok) ok.click(); else put(sh ? all()[0] : $(PAGE.first)); }
  else if (tap(1)) { if (sh) { closeSheet(sh.id); if (ok) ok.classList.remove('padf'); const f = document.activeElement; if (f && f !== document.body && f.tabIndex >= 0 && !sh.contains(f)) f.classList.add('padf'); } else if (ok) { ok.classList.remove('padf'); ok.blur(); } }
  else if (tap(9)) { if (sh) closeSheet(sh.id); else $('gear').click(); }
}
let padLoopOn = false; // the menus have no game loop of their own, so a small one reads the controller there (since 1.54.0)
function padLoop() { const L = navigator.getGamepads ? navigator.getGamepads() : null; let any = false; if (L) for (let i = 0; i < L.length; i++) if (L[i] && L[i].connected) any = true; if (!any) { padLoopOn = false; return; } if (!game()) padPoll(); requestAnimationFrame(padLoop); }
window.addEventListener('pointerdown', function () { const c = document.querySelector('.padf'); if (c) c.classList.remove('padf'); }, true); // a tap or click hands back to the pointer
let padRumT = 0, padRumS = 0; const PAD_LB = { ult: 'B', basic: 'RB', dodge: 'A', m0: 'RT', m1: 'LT', m2: 'X', m3: 'Y' };
function padRumble(ms, lo, hi) { // (since 1.53.0) a short buzz in the controller: lo the strong motor, hi the weak one; SHAKE OFF in Settings stills it too
  if (!padOn || !st.shake) return; const now = performance.now(); if (now - padRumT < 70 && lo + hi <= padRumS) return; padRumT = now; padRumS = lo + hi; // (a run of hits is one buzz; a stronger one still comes through)
  const L = navigator.getGamepads ? navigator.getGamepads() : null; let g = null; if (L) for (let i = 0; i < L.length; i++) if (L[i] && L[i].connected) { g = L[i]; break; }
  const v = g && g.vibrationActuator; if (!v || !v.playEffect) return;
  try { const r = v.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: clamp(lo, 0, 1), weakMagnitude: clamp(hi, 0, 1) }); if (r && r.catch) r.catch(function () {}); } catch (e) { return; }
}
function padLabels() { // (since 1.53.0) the on-screen buttons' key labels show the controller's buttons while it is in use
  const L = padLabels.L || (padLabels.L = $('btns').getElementsByClassName('key')), g = game(), own = g ? g.padKeys : {};
  for (let i = 0; i < L.length; i++) { const e = L[i], id = e.parentNode && e.parentNode.id; if (e.dataset.k === undefined) e.dataset.k = e.textContent; const w = padOn && PAD_LB[id] ? own[id] || PAD_LB[id] : e.dataset.k; if (e.textContent !== w) e.textContent = w; }
}
window.addEventListener('gamepadconnected', function () { if (!padLoopOn) { padLoopOn = true; requestAnimationFrame(padLoop); } }); // (since 1.52.0)
// ===== KEYS, MOUSE, TOUCH AND THE PAUSE CARD: what every game shares. A press is kept for a moment in held; the game playing takes it from there =====
const MV_KEYS = { j: 0, k: 1, l: 2, ';': 3, '1': 0, '2': 1, '3': 2, '4': 3 };
function press(i, again) { held.move = i; held.moveT = 20; held.fresh = again ? 0 : 1; } // (again, since 1.125.0: a button still held down, not pressed anew)
function mouseAt(e) { useMouse = true; mouseAim = { x: e.clientX, y: e.clientY }; }
function keyOf(e) { return /^Digit\d$/.test(e.code) ? e.code.slice(5) : (e.key || '').toLowerCase(); } // (digits by their key: Shift+1 is still 1)
function moveKey(k, v) { const d = k === 'w' || k === 'arrowup' ? 'up' : k === 's' || k === 'arrowdown' ? 'dn' : k === 'a' || k === 'arrowleft' ? 'lf' : k === 'd' || k === 'arrowright' ? 'rt' : ''; if (d) held[d] = v; return !!d; } // one of the keys that walk: down (1) or up (0)
function pauseKey(e, k) { // the pause card works from the keyboard (since 1.60.0): Tab or the arrows move between its buttons, Enter or Space presses one. True: the card has the key
  if (!paused || $('paused').classList.contains('hid') || k === 'escape' || k === 'p') return false; const bs = Array.prototype.slice.call($('paused').querySelectorAll('button')).filter(function (b) { return b.offsetParent; }), i = bs.indexOf(document.activeElement);
  if (k === 'tab' || k === 'arrowright' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowup') { e.preventDefault(); const d = (k === 'tab' && e.shiftKey) || k === 'arrowleft' || k === 'arrowup' ? -1 : 1; if (bs.length) bs[i < 0 ? (d > 0 ? 0 : bs.length - 1) : (i + d + bs.length) % bs.length].focus(); } else if ((k === 'enter' || k === ' ') && i < 0) { e.preventDefault(); $('resume').click(); } return true; } // (Enter on a button is the browser's own press)
function bindBtn(id, fn, up2) { const b = $(id); if (!b) return; b.addEventListener('pointerdown', function (e) { e.preventDefault(); audio(); if (e.pointerType !== 'mouse') useMouse = false; b.classList.add('dn'); fn(); }); const up = function () { b.classList.remove('dn'); if (up2) up2(); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); }
function bindInput() {
  for (let i = 0; i < 4; i++) bindBtn('m' + i, function () { const g = game(); if (g) g.move(i); });
  bindBtn('dodge', function () { held.dodgeT = 12; }); bindBtn('ult', function () { held.ultT = 16; });
  bindBtn('basic', function () { held.basic = true; held.basicT = 6; }, function () { held.basic = false; });
  const stick = $('stick'), knob = $('knob'); let sid = null;
  const mv = function (e) { const r = stick.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy), m = r.width / 2 - 14, k = d > m ? m / d : 1, q = r.width / (stick.offsetWidth || r.width) || 1; knob.style.transform = 'translate(' + dx * k / q + 'px,' + dy * k / q + 'px)'; const u = Math.min(1, d / m), g = game(), dz = d < 8 ? 0 : g ? g.stick(u) : u; held.sx = d ? dx / d * dz : 0; held.sy = d ? dy / d * dz : 0; };
  stick.addEventListener('pointerdown', function (e) { e.preventDefault(); sid = e.pointerId; stick.setPointerCapture(sid); useMouse = false; mv(e); });
  stick.addEventListener('pointermove', function (e) { if (e.pointerId === sid) mv(e); });
  const end = function (e) { if (e.pointerId !== sid) return; sid = null; held.sx = held.sy = 0; knob.style.transform = ''; };
  stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
  window.addEventListener('keydown', function (e) {
    if (e.isTrusted) padOn = false; const o = document.querySelectorAll('.sheet.open'), g = game();
    if (o.length) { if (e.key === 'Escape') { e.preventDefault(); closeSheet(o[o.length - 1].id); } return; } // an open sheet has the keys, over a match too (since 1.120.0): Esc closes it (since 1.56.0)
    if (g && g.key(e, keyOf(e))) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { const k = keyOf(e), g = game(); if (!moveKey(k, 0) && (k === 'f' || k === 'h')) held.basic = false; if (g) g.keyUp(e, k); });
  const MBIT = [1, 4, 2]; // e.buttons bit for buttons 0 (left), 1 (middle), 2 (right)
  let mNudge = 0, mNudgeT = 0; // how far the mouse has moved lately while it was not the aim (since 1.62.0 a nudge of the mouse or trackpad, under 24 px in 0.6 s, no longer takes the aim from the keys or the controller)
  const down = function (e) { const g = game(); if (g) g.down(e); };
  cv.addEventListener('pointermove', function (e) { const g = game(); if (g) g.moved(e); if (e.pointerType !== 'mouse') return;
    if (!useMouse || padOn) { const now = performance.now(); if (now - mNudgeT > 600) mNudge = 0; mNudgeT = now; mNudge += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0); if (!e.buttons && mNudge < 24) return; } mNudge = 0; padOn = false; mouseAt(e); if (g) g.held(e.buttons); if (e.button >= 0 && e.button <= 2 && (e.buttons & MBIT[e.button])) down(e); }); // (a second button pressed while one is held arrives as a move ("chorded"), never as a pointerdown)
  cv.addEventListener('pointerdown', down);
  window.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse' && (e.button === 0 || !(e.buttons & 1))) held.basic = false; const g = game(); if (g) g.up(e); });
  window.addEventListener('pointercancel', function (e) { const g = game(); if (g) g.up(e); });
  $('battle').addEventListener('contextmenu', function (e) { e.preventDefault(); }); document.addEventListener('contextmenu', function (e) { if (e.target && e.target.tagName === 'IMG') e.preventDefault(); }); // (since 1.76.0 all of a match's screen, not just its canvas: holding a team button on Android opened the picture's menu; a Pokemon's picture in the menu neither)
  window.addEventListener('resize', function () { if (game()) resize(); });
  $('pz').addEventListener('pointerdown', function (e) { e.preventDefault(); togglePause(); }); // pointerdown, not click: a click never fires while another finger is on the joystick
  $('resume').addEventListener('click', togglePause); $('quit').addEventListener('click', function () { const g = game(); if (g) g.quit(); });
  window.addEventListener('blur', function () { held.up = held.dn = held.lf = held.rt = 0; held.basic = false; held.sx = held.sy = 0; const g = game(); if (g) g.letGo(); });
  document.addEventListener('visibilitychange', function () { const g = game(); if (document.hidden && g && !paused && g.away()) togglePause(); if (!document.hidden && AC) audio(); musBusSet(); });
  // settings; SOUND, MUSIC and SHAKE sit on the pause card too (SOUND and MUSIC since 1.56.0, SHAKE since 1.60.0: it can be turned off mid-match)
  const sr = $('setrow'), pr = $('pzset'); volPill('snd', 'sv', 'SOUND', sr); volPill('mus', 'mv', 'MUSIC', sr); setPill('shake', 'SHAKE ON', 'SHAKE OFF', sr); setPill('efk', 'GPU EFFECTS ON', 'GPU EFFECTS OFF', sr); setPill('pfx', 'PIXEL EFFECTS ON', 'PIXEL EFFECTS OFF', sr); setPill('mfx', 'MOVE ART: MYSTERY DUNGEON', 'MOVE ART: CLASSIC', sr); setPill('left', 'LEFT-HANDED', 'RIGHT-HANDED', sr).id = 'setleft'; sr.appendChild(tsPill());
  volPill('snd', 'sv', 'SOUND', pr); volPill('mus', 'mv', 'MUSIC', pr); setPill('shake', 'SHAKE ON', 'SHAKE OFF', pr);
  // browsers start sound only after a tap or key press: the first one starts whatever music is waiting
  const wake = function () { if (!st.snd && !st.mus) return; audio(); if (st.mus && musWant && !musCur) music(musWant); };
  document.addEventListener('pointerdown', wake, true); document.addEventListener('keydown', wake, true);
}
const setDraw = []; // each switch's own drawing: one that is shown twice, in Settings and on the pause card, changes in both
function setPill(key, on, off, par) { const b = el('button', 'pill'); b.type = 'button'; const draw = function () { b.textContent = st[key] ? on : off; b.classList.toggle('on', !!st[key]); }; setDraw.push(draw);
  b.onclick = function () { st[key] = !st[key]; if (key === 'shake') st.shkSet = true; save(); setDraw.forEach(function (f) { f(); }); if (key === 'efk') { if (st.efk) efkLoad(); else efkStop(); } if (key === 'pfx') { if (st.pfx) pfxLoad(); else pfxStop(); } if (key === 'mfx' && !st.mfx) dfxStop(); }; draw(); par.appendChild(b); return b; }
function volPill(key, vk, nm, par) { const b = el('button', 'pill'); b.type = 'button'; const draw = function () { b.textContent = nm + (st[key] ? ' ' + VOL_N[st[vk]] : ' OFF'); b.classList.toggle('on', !!st[key]); }; setDraw.push(draw); // (since 1.86.0) a level, then off
  b.onclick = function () { if (!st[key]) { st[key] = true; st[vk] = 0; } else if (st[vk] < 2) st[vk]++; else st[key] = false; save(); setDraw.forEach(function (f) { f(); }); audio(); volSet(); if (key === 'mus') music(musWant); else if (st.snd) { sfxN = 0; sfx('cursor'); } }; draw(); par.appendChild(b); return b; } // (a sound at the new level, to hear it by: since 1.104.0 on every press, also on the menu, where no match frame clears the six-a-frame cap and the seventh press had been silent)
function togglePause() { const g = game(); if (!g || !g.pausing()) return; held.up = held.dn = held.lf = held.rt = 0; held.basic = false; held.moveT = 0; held.dodgeT = 0; held.basicT = 0; paused = !paused; $('paused').classList.toggle('hid', !paused); $('paused').querySelectorAll('.padf').forEach(function (x) { x.classList.remove('padf'); });
  if (paused) { const r = $('resume'); r.focus({ preventScroll: true }); if (padOn) r.classList.add('padf'); $('pzk').textContent = padOn ? 'B or Menu resumes · the D-pad moves · A chooses · View quits' : 'Esc or P resumes · Tab or the arrows move · Enter chooses'; $('pzk').classList.toggle('pad', padOn); } else if (document.activeElement && $('paused').contains(document.activeElement)) document.activeElement.blur(); const on = g.goes(); $('paused').firstElementChild.textContent = on || 'Paused'; $('resume').textContent = on ? 'BACK' : 'RESUME'; $('quit').textContent = on ? 'LEAVE' : 'QUIT'; last = performance.now(); musBusSet(); }
