// The stand-in players: people of four kinds, with human reactions and human mistakes. install() runs in the game's page and leaves there
// HUM (what each kind notices, how fast, and how it plays) and humanInput(Z, H, m), its controls for one tick of the match Z (m: its memory).
module.exports = function install() {
  window.HUM = {
    // someone's first matches: walks at the foe, drifts or stands still, presses whichever move is ready whatever its type or reach, attacks in fits and starts, hardly ever dodges, and changes Pokemon only when one faints
    first: { rt: [26, 46], pCast: 0.06, pProj: 0.08, pTele: 0.2, pDodge: 0.25, wild: 1, plain: true, D: { react: 34, err: 0, dodge: 0, swap: 0, burst: 99, pause: 0, lazy: 0, clash: 0, mv: 1, avoid: 0, out: 1, lead: 0, smart: false } },
    casual: { rt: [16, 28], pCast: 0.3, pProj: 0.35, pTele: 0.5, pDodge: 0.35, D: { react: 16, err: 0, dodge: 0, swap: 0.1, burst: 99, pause: 0, lazy: 0, clash: 0.1, mv: 1, avoid: 0, out: 1, lead: 0, smart: false } },
    fresh: { rt: [20, 34], pCast: 0.15, pProj: 0.2, pTele: 0.35, pDodge: 0.3, wild: 0.4, idle: 0.35, D: { react: 20, err: 0, dodge: 0, swap: 0.05, burst: 99, pause: 0, lazy: 0, clash: 0, mv: 1, avoid: 0, out: 1, lead: 0, smart: false } },
    decent: { rt: [12, 20], pCast: 0.55, pProj: 0.6, pTele: 0.8, pDodge: 0.5, D: { react: 12, err: 0, dodge: 0, swap: 0.4, burst: 99, pause: 0, lazy: 0, clash: 0.3, mv: 1, avoid: 0, out: 1, lead: 0, smart: true } } };
  window.humanInput = function (Z, H, m) {
    const shut = (F, i) => typeof evoShut === 'function' && evoShut(F, i); // a move that has not opened yet (an Evolution battle)
    const me = Z.pl[0], foe = Z.pl[1], t = Z.t, R = () => H.rt[0] + Math.floor(Math.random() * (H.rt[1] - H.rt[0] + 1));
    const d0 = Z.diff; Z.diff = H.D; const a = Object.assign({}, aiInput(Z, 0)); Z.diff = d0;
    const inp = { mx: a.mx, my: a.my, move: -1, basic: a.basic, dodge: false, swap: -1, ult: false, aim: null };
    // things a player notices, and reacts to a moment later (or doesn't)
    if (alive(foe) && foe.cast && foe.cast !== m.cast && Math.hypot(foe.x - me.x, foe.y - me.y) < 360) { m.cast = foe.cast; if (Math.random() < H.pCast) { const s = Math.random() < 0.5 ? 1 : -1, dx = me.x - foe.x, dy = me.y - foe.y, l = Math.hypot(dx, dy) || 1; m.q.push({ at: t + R(), k: 'ev', dur: 30, x: -dy / l * s + dx / l * 0.4, y: dx / l * s + dy / l * 0.4, dodge: Math.random() < H.pDodge }); } }
    for (const pr of Z.proj) { if (pr.own !== 1 || pr.small || m.seen.has(pr)) continue; m.seen.add(pr); const rx = me.x - pr.x, ry = me.y - 12 - pr.y, rd = Math.hypot(rx, ry), sp = Math.hypot(pr.vx, pr.vy) || 1; if (rd > 40 && (rx * pr.vx + ry * pr.vy) / (rd * sp) > 0.85 && Math.random() < H.pProj) { const s = Math.random() < 0.5 ? 1 : -1; m.q.push({ at: t + R(), k: 'ev', dur: 24, x: -pr.vy / sp * s, y: pr.vx / sp * s, dodge: Math.random() < H.pDodge * 0.5 }); } }
    for (const q of Z.tele) { if (q.own === 0 || m.seen.has(q)) continue; m.seen.add(q); const qx = me.x - q.x, qy = me.y - q.y, qd = Math.hypot(qx, qy) || 1; if (qd < q.r + 40 && Math.random() < H.pTele) m.q.push({ at: t + R(), k: 'ev', dur: Math.max(20, q.t), x: qx / qd, y: qy / qd, dodge: false }); }
    if (alive(foe) && foe.air && foe.air !== m.air) { m.air = foe.air; if (Math.random() < H.pCast) { const dx = me.x - foe.x, dy = me.y - foe.y, l = Math.hypot(dx, dy) || 1; m.q.push({ at: t + R(), k: 'ev', dur: 40, x: dx / l, y: dy / l, dodge: Math.random() < H.pDodge }); } }
    // a beam that moves as it fires (since 1.117.0): they see it coming round and roll through it as it reaches them, a little early or late; out of the ring of jets they walk, if they are nearer its edge
    if (alive(foe) && foe.cast && foe.cast !== m.ring) { m.ring = foe.cast; const q = MV(act(foe).m, foe.cast.mi).q, dx = me.x - foe.x, dy = me.y - foe.y, l = Math.hypot(dx, dy) || 1; if (q.jets && l > 130 && l < q.len + 20 && Math.random() < H.pTele) m.q.push({ at: t + R(), k: 'ev', dur: Math.round((q.len + 25 - l) / 2.6), x: dx / l, y: dy / l, dodge: false }); }
    if (alive(foe) && foe.beam && foe.beam.ln) {
      const roll = () => Math.random() < H.pTele ? 6 + (Math.random() + Math.random() - 1) * 10 : -99;
      if (foe.beam !== m.beam) { m.beam = foe.beam; m.bmT = t + R(); m.bmIn = 0; m.bmL = roll(); }
      const B = foe.beam, q = MV(act(foe).m, B.mi).q, e = turnEta(q, foe, B, me.x, me.y); m.bmIn = e === 0 ? m.bmIn + 1 : 0;
      if (t >= m.bmT && m.bmL > -99 && (e < m.bmL || (e === 0 && m.bmIn > -m.bmL))) { const dx = me.x - foe.x, dy = me.y - foe.y, l = Math.hypot(dx, dy) || 1; m.dodgeT = 12; m.evT = t + 14; m.ex = dy / l * B.sw; m.ey = -dx / l * B.sw; m.bmT = t + 40; m.bmL = roll(); } }
    if (me.beam && me.beam.ln && MV(act(me).m, me.beam.mi).q.walk && alive(foe)) { const dx = foe.x - me.x, dy = foe.y - me.y, l = Math.hypot(dx, dy) || 1; if (l > 90) { inp.mx = dx / l; inp.my = dy / l; } } // their own jets: they walk them toward the foe
    // the decisions the move chooser made: pressed a reaction time later
    if (H.wild && a.move < 0 && !a.ult && a.swap < 0 && t % 20 === 0 && Math.random() < H.wild * 0.5) { const F = act(me), rdy = []; for (let i = 0; i < F.m.mv.length; i++) if (F.cds[i] === 0 && !shut(F, i)) rdy.push(i); if (rdy.length) a.move = rdy[Math.floor(Math.random() * rdy.length)]; }
    else if (H.wild && a.move >= 0 && Math.random() < H.wild) { const F = act(me), rdy = []; for (let i = 0; i < F.m.mv.length; i++) if (F.cds[i] === 0 && !shut(F, i)) rdy.push(i); if (rdy.length) a.move = rdy[Math.floor(Math.random() * rdy.length)]; }
    if (H.plain) { if (!(m.plT > t)) { m.plT = t + 30 + Math.floor(Math.random() * 60); const r = Math.random(), g = Math.random() * 6.283; m.plK = r < 0.5 ? 0 : r < 0.75 ? 1 : 2; m.plX = Math.cos(g); m.plY = Math.sin(g); m.plB = Math.random() < 0.55; }
      const dx = foe.x - me.x, dy = foe.y - me.y, l = Math.hypot(dx, dy) || 1; inp.mx = m.plK === 0 && l > 40 ? dx / l : m.plK === 1 ? m.plX : 0; inp.my = m.plK === 0 && l > 40 ? dy / l : m.plK === 1 ? m.plY : 0; inp.basic = m.plB; a.swap = -1; }
    if (H.idle) { if (!(m.idleT > t) && t % 60 === 0 && Math.random() < H.idle) m.idleT = t + 20 + Math.floor(Math.random() * 30); if (m.idleT > t) { a.mx = a.my = 0; } inp.mx = a.mx; inp.my = a.my; }
    if (a.move >= 0 || a.ult || a.swap >= 0) m.q.push({ at: t + R(), k: 'press', move: a.move, ult: a.ult, swap: a.swap });
    for (let i = m.q.length - 1; i >= 0; i--) { const e = m.q[i]; if (e.at > t) continue; m.q.splice(i, 1);
      if (e.k === 'ev') { m.evT = t + e.dur; m.ex = e.x; m.ey = e.y; if (e.dodge) m.dodgeT = 12; }
      else { if (e.ult) m.ultT = 20; else if (e.swap >= 0) m.swap = e.swap, m.swapT = 20; else if (e.move >= 0) m.move = e.move, m.moveT = 20; } }
    if (m.evT > t) { inp.mx = m.ex; inp.my = m.ey; }
    if (m.dodgeT > 0) { m.dodgeT--; inp.dodge = true; if (me.dodgeT > 0) m.dodgeT = 0; }
    if (m.ultT > 0) { m.ultT--; inp.ult = true; if (me.cast && me.cast.ult) m.ultT = 0; }
    if (m.swapT > 0) { m.swapT--; inp.swap = m.swap; if (me.act === m.swap) m.swapT = 0; }
    if (m.moveT > 0) { m.moveT--; inp.move = m.move; if (me.cast && !me.cast.ult && me.cast.mi === m.move) m.moveT = 0; }
    if (alive(foe) && !untarget(foe)) { const dx = foe.x - me.x, dy = foe.y - me.y, d = Math.hypot(dx, dy) || 1; inp.aim = { x: dx / d, y: dy / d }; } // auto-aim, as for keyboard and touch
    return inp;
  };
};
