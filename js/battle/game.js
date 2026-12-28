'use strict';
// Battle: what the shared code asks of it (see GAMES in core/base.js).
// ===== BATTLE, AS THE PAGE HAS IT (since 1.128.0): what the shared code asks of it (see GAMES) =====
function btKey(e, k) { // a key pressed. True: it was one of the battle's
  if (!$('coach').classList.contains('hid')) { if (!e.repeat && !/^(Shift|Control|Alt|Meta|Tab)$/.test(e.key)) coachGo(); return true; } // the How to fight card: any key starts the fight
  if (S.over && !$('over').classList.contains('hid')) { overKey(e); return false; } // the result card (since 1.61.0 the keys respect the button with focus, and Tab stays on the card)
  if (e.target.tagName === 'INPUT' || pauseKey(e, k)) return false; if (moveKey(k, 1)) return true;
  if (k in MV_KEYS) { if (!e.repeat) press(MV_KEYS[k]); } else if (k === ' ') { if (!paused) held.dodgeT = 12; } else if (k === 'r') { if (!paused) held.ultT = 16; } else if (k === 'f' || k === 'h') { held.basic = true; if (!e.repeat && !paused) held.basicT = 6; /* (a tap is kept for 6 ticks, as a touch tap is, since 1.89.0: one in a hit's freeze was lost) */ } else if (k === 'p' || k === 'escape') togglePause();
  else if ((k === 'q' || k === 'e') && !e.repeat) { const P = S.pl[0], n = P.team.length; for (let i = 1; i < n; i++) { const j = (P.act + (k === 'e' ? i : n - i)) % n; if (P.team[j].hp > 0) { held.swap = j; held.swapT = 26; break; } } } else return false;
  return true; }
function btPad(p) { // the controller: the left stick moves, RT / LT / X / Y the four moves, RB attacks, A dodges, B the ultimate, LB and the D-pad switch, Menu pauses
  const tap = p.tap;
  if (!$('coach').classList.contains('hid')) { $('coach').classList.add('pad'); if (tap(0) || tap(1) || tap(9)) coachGo(); return; } // the How to fight card: it speaks the controller's buttons once one is used, and A, B or Menu starts (View no longer quits from it: since 1.61.0)
  if (paused) { padPause(p); return; } if (S.over) { padOver(p); return; } if (VS.on && (tap(0) || tap(1) || tap(9)) && vsSkip()) return;
  held.gx = p.ls ? p.ls.x : 0; held.gy = p.ls ? p.ls.y : 0;
  for (let j = 0; j < 4; j++) if (tap(PAD_MB[j])) padKey(String(j + 1));
  if (tap(0)) padKey(' '); if (tap(1)) padKey('r'); if (tap(5)) padKey('f'); if (p.rel(5)) padKey('f', true); if (tap(4) || tap(14)) padKey('q'); if (tap(15)) padKey('e'); if (tap(9)) padKey('Escape'); }
function btDown(e) { if (e.pointerType !== 'mouse') return; e.preventDefault(); audio(); mouseAt(e); if (e.button === 2) press(0); else { held.basic = true; if (!paused) held.basicT = 6; } } // the mouse: attack, and the right button the first move
function btSized() { // a new canvas: how close the camera is, what it frames, and the dark round the edges
  zoomBase = zoom = bxZoom(Math.max(clamp(Math.min(vw, vh) / 400, 0.9, 1.7), Math.min(vw / 1300, vh / 560))); camBand(); fnLay(); // (since 1.131.0 a floor texel is a whole number of screen pixels, and on a very large screen the camera comes closer, so the scenery fills it)
  vig = document.createElement('canvas'); vig.width = Math.max(2, vw >> 1); vig.height = Math.max(2, vh >> 1); const g = vig.getContext('2d'), vg = g.createRadialGradient(vig.width / 2, vig.height * 0.44, Math.min(vig.width, vig.height) * 0.35, vig.width / 2, vig.height * 0.44, Math.max(vig.width, vig.height) * 0.8); vg.addColorStop(0, 'rgba(8,10,30,0)'); vg.addColorStop(1, 'rgba(8,10,30,.42)'); g.fillStyle = vg; g.fillRect(0, 0, vig.width, vig.height); }
function btBind() {
  pnBind();
  $('again').addEventListener('click', function () { if (netGame) netAgain(); else startBattle(true); }); $('back').addEventListener('click', endBattle); $('coach').addEventListener('pointerdown', function (e) { e.preventDefault(); coachGo(); });
  document.addEventListener('visibilitychange', function () { // online: tabbing away lets go of the controls, it cannot stop the match (since 1.81.0 the let-go carries a tick number, as the host's queue from 1.79.0 played the last controls on over it, and the rival is told you are away)
    if (NET && !document.hidden) NET.visAt = performance.now(); if (!NET || !NET.live || !NET.open) return; if (!document.hidden) { netIsBack(); return; }
    if (NET.role === 'guest') { NET.inS = ''; NET.tick++; netTx('{"k":"i","n":' + NET.tick + ',"i":' + JSON.stringify(IDLE) + '}'); } netTx('{"k":"away"}'); });
  window.addEventListener('pagehide', function () { if (NET && NET.open) { netTx('{"k":"bye"}'); netRjForget(); } }); // closing the tab mid-match: say goodbye, so the rival reads 'Your rival left' at once (since 1.62.0)
}
const btGame = addGame({
  on: function () { return !!S; }, stop: function () { if (S) { cancelAnimationFrame(raf); S = null; } }, clock: function () { return S.t; },
  goes: function () { return netGame ? 'The battle goes on!' : ''; }, hush: function () { return !S.over; }, sized: btSized, bind: btBind, key: btKey, pad: btPad, move: press, down: btDown,
  pausing: function () { if (S.over) return false; if ($('coach').classList.contains('hid')) return true; coachGo(); return false; }, away: function () { return !S.over && !netGame; }, quit: endBattle,
  back: function () { if (!$('coach').classList.contains('hid')) endBattle(); else if (S.over) $('back').click(); else togglePause(); }, // (Back pauses, and again resumes; on the result it is TEAMS)
  saved: function (v) { return Array.isArray(v.teams) || (!!v.lad && typeof v.lad === 'object'); },
  sum: function (v) { let tm = 0, w = 0; if (Array.isArray(v.teams)) v.teams.forEach(function (t) { if (Array.isArray(t) && t.length) tm++; }); if (v.rec && typeof v.rec === 'object') ['easy', 'normal', 'hard'].forEach(function (k) { if (v.rec[k]) w += cnt(v.rec[k].w); });
    return plur(tm, 'team') + ', ' + Math.min(cnt((v.lad || {}).n), LADDER.length) + ' of ' + LADDER.length + ' badges, ' + plur(w, 'battle') + ' won'; }
});
ROOMS.room = { open: function (v) { openOnline(netCodeIn(v)); }, due: netRjDue, forget: netRjForget }; // an online battle's
SHEET.online = { shut: function () { if (NET && !NET.live) netClose(); } }; // closing it closes a waiting room
