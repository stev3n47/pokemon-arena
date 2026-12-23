// A stand-in player for the tests in node. It walks about, fights what is near, picks things up, keeps inside the circle and presses every button now
// and then. It plays badly; it is there to make things happen. Its random numbers are its own, so it does the same again in the same match.
//
// player() runs inside the game (it uses the game's names): module.exports(seed, hunts, jump) is the code that puts it there, as globalThis.PLAY(B).
'use strict';
/* global clamp, brGripped */
function player(seed, hunts, jump) {
  let r = seed, dir = 0, dirT = 0, move = 0, wait = 100, at = seed % 7;
  const DO = ['heal', 'use', 'ball', 'next', 'ride', 'ball', 'teach', 'learn1', 'prev', 'lock', 'ball', 'nolearn', 'heal', 'ride', 'learn2'];
  const rnd = function () { r = (r * 48271) % 2147483647; return r / 2147483647; }, far = function (a, b) { return (a.x - b.x) ** 2 + (a.y - b.y) ** 2; };
  // the nearest of a list within a distance
  const near = function (list, s, max, ok, k) { let q = null, d = max * max; for (const o of list) { if (!ok(o)) continue; const e = far(o, s) * (k || 1); if (e < d) { d = e; q = o; } } return q && { o: q, d: d }; };
  const toward = function (o, s, spread) { return Math.atan2(o.y - s.y, o.x - s.x) + (rnd() - 0.5) * spread; };
  return function (B) {
    const s = B.self, I = { mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null, at: null };
    if (B.ph === 'pick') return I;
    if (!s.alive) { if (B.t % 700 === 0) I.mx = 1; return I; } // (watching: on to the next trainer)
    if (s.sky === 1) { I.roll = B.t - B.t0 > jump; return I; }
    if (s.sky) { I.mx = Math.cos(dir); I.my = Math.sin(dir); return I; }
    const here = function (o) { return o.alive && !o.sky && (o.room || null) === (s.room || null); };
    const wild = near(B.wilds, s, 420, function (w) { return w.alive && !w.cap; }), foe = near(B.others, s, 420, here, 0.5), T = foe && (!wild || foe.d < wild.d) ? foe : wild;
    if (--dirT <= 0) { // where to next: the circle, a trainer, a wild one, an item, or anywhere
      dirT = 40 + Math.floor(rnd() * 80); dir = rnd() * 6.2832;
      const Z = B.zone, c = Z.closing ? { x: Z.tcx, y: Z.tcy, r: Z.targetR } : { x: Z.cx, y: Z.cy, r: Z.r };
      const out = Z.state !== 'off' && far(c, s) > (c.r * 0.8) ** 2, prey = hunts && near(B.others, s, 1e5, function (o) { return o.alive && !o.sky; }), item = near(B.loot, s, 500, function (l) { return !l.room; });
      if (out) dir = toward(c, s, 1.2); else if (prey) dir = toward(prey.o, s, prey.d < 90000 ? 3 : 0.7); else if (T && rnd() < 0.6) dir = toward(T.o, s, 0.8); else if (item && rnd() < 0.8) dir = toward(item.o, s, 0);
    }
    if (rnd() < 0.9) { I.mx = Math.cos(dir); I.my = Math.sin(dir); }
    if (s.room) { I.mx = clamp((s.room.ex - s.x) / 10, -1, 1); I.my = 1; } // (out of the door again)
    if (T && T.d < 330 * 330 && B.t % 9 === 0) { move = (move + 1) % 4; I.move = move; }
    if ((s.poke && brGripped(s.poke)) || rnd() < 0.004) I.roll = true;
    if (--wait <= 0) { wait = 30 + Math.floor(rnd() * 60); I.cmd = DO[at++ % DO.length]; if (hunts && I.cmd === 'ride') I.cmd = null; }
    I.sneak = rnd() < 0.02;
    return I;
  };
}
module.exports = function (seed, hunts, jump) { return 'globalThis.PLAY = (' + player.toString() + ')(' + [seed, !!hunts, jump].join(', ') + ');'; };
