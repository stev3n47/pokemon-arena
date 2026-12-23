// Catching wild Pokemon in the Royale, from a person's point of view.
// Usage: node royale_catch.js [runs=3] [minutes=4] [weaken,direct]
// Needs the repo served locally (python3 -m http.server 8099 --bind 127.0.0.1 from the repo root) and Playwright with Chromium.
// PORT=8098 tests another copy of the game (e.g. the last release: git worktree add ../last <its commit>, served on that port).
// The walker heads for the nearest wild Pokemon it can see, stepping sideways round anything that blocks it. 'weaken' hits it with human aim until its health bar looks low
// (a threshold drawn between 25% and 60%), then presses G; 'direct' presses G straight away, as a new player does.
// It sees everything a reaction time late (270-480 ms) and points the mouse where it saw the target, a little off.
// MYLV=n starts it with a level-n Pokemon instead of the starter. Only Poke Balls are used (topped up to 5). Its own Pokemon is topped up when low, so the test is about catching, not surviving.
// Per attempt: caught, fainted (knocked out by mistake), fled (got away) or gave up (60 s); per throw: missed, broke free or caught.
const { chromium } = require('playwright');
const RUNS = +(process.argv[2] || 3), MIN = +(process.argv[3] || 4), STYLES = (process.argv[4] || 'weaken,direct').split(',');
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')); });
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8099) + '/' + (process.env.PAGE || 'index.html'), { waitUntil: 'load' }); await p.waitForTimeout(1500);
  const tot = {};
  for (const style of STYLES) for (let run = 0; run < RUNS; run++) {
    await p.evaluate(() => { if (BR) brQuit(); document.getElementById('brgo').click(); }); await p.waitForTimeout(600);
    const r = await p.evaluate(([style, MIN, run, MYLV]) => {
      const B = BR; brPickStarter(B, run % 3); cancelAnimationFrame(raf); B.tips = [];
      const I = (o) => Object.assign({ mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null }, o || {});
      for (let k = 0; k < 1400 && B.tr.some(t => t.sky); k++) brStep(B, I({ roll: k === 30 + run * 20 }));
      const s = B.self, M = B.map; if (+MYLV) { const N = brMon(s.poke.dex, +MYLV, s.x + 18, s.y + 2); s.party = [N]; s.poke = N; s.act = 0; } // MYLV=n: a stronger Pokemon, as later in a match
      const park = () => B.tr.forEach(t => { if (t !== s && t.alive) { const q = islLand(M, Math.random, s.x > 2048 ? 400 : 3700, s.y > 2048 ? 400 : 3700, 300, 200) || { x: 300, y: 300 }; t.x = q.x; t.y = q.y; t.destX = t.x; t.destY = t.y; t.holdT = 99999; t.hp = t.mhp; if (t.poke) { t.poke.x = t.x; t.poke.y = t.y; } } }); park();
      B.zone.state = 'calm'; B.zone.closing = false; B.zone.left = 1e9;
      const RT = () => 16 + Math.floor(Math.random() * 14), gauss = () => Math.random() + Math.random() + Math.random() - 1.5;
      // the mouse: where the walker points (a world point), read by the game through brMousePt
      let aimW = null; const mp0 = brMousePt; brMousePt = function (B2) { return aimW ? { x: aimW.x, y: aimW.y } : mp0(B2); }; useMouse = true; mouseAim = { x: 0, y: 0 };
      const th0 = brThrow, cs0 = brCapStart, tx0 = brTxt; brTxt = function (B2, x, y, msg) { if (cur && typeof msg === 'string') { const k = msg.slice(0, 24); cur.msgs[k] = (cur.msgs[k] || 0) + 1; } return tx0.apply(this, arguments); };
      brThrow = function (B2, t, id, ax, ay) { const ok = th0.apply(this, arguments); if (ok && t === s && cur) { cur.throws++; cur.ps.push(brCatchP(s, cur.w, id)); } return ok; };
      brCapStart = function (B2, w, bb) { if (bb.own === s && cur && w === cur.w) cur.ins++; return cs0.apply(this, arguments); };
      const hist = []; // what the walker saw, tick by tick: [x, y, hp fraction, in a ball, sleeping]
      let tgt = null, stuck = 0, lx = s.x, ly = s.y, cur = null, walkT = 0, heals = 0; const att = [];
      const newTgt = () => { const Z = B.zone; for (let k = 0; k < 40; k++) { const a = Math.random() * 6.283, d = 250 + Math.random() * 400, x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d; if ((x - Z.cx) ** 2 + (y - Z.cy) ** 2 < (Z.r - 120) ** 2 && islFree(M, x, y)) { tgt = { x, y }; return; } } tgt = { x: Z.cx, y: Z.cy }; };
      const seen = (w) => { let best = null, bd = 560 * 560; for (const o of B.wilds) { if (!o.alive || o.cap || o.raid || o.poke.hp <= 0) continue; const d = (o.poke.x - s.x) ** 2 + (o.poke.y - s.y) ** 2; if (d < bd) { bd = d; best = o; } } return best; };
      newTgt();
      for (let k = 0; k < 60 * 60 * MIN; k++) {
        if (!s.alive || B.ph !== 'play') break; if (k % 600 === 0) park();
        let P = s.poke; if (!P || P.hp <= 0 || P.hp < P.mhp * 0.35) { s.party.forEach(q => { q.hp = q.mhp; q.st = null; }); heals++; P = s.poke; if (!P) { const j = s.party.findIndex(q => q.hp > 0); brSwap(B, s, j, true); P = s.poke; } }
        if (s.party.length > 1) { s.party = s.party.filter(q => q === s.poke); s.act = 0; } // a catch is put away, so the same Pokemon fights every time
        if (!cur) { const w = seen(); if (w) { s.bag.poke = Math.max(s.bag.poke || 0, 5); s.bag.great = s.bag.ultra = s.bag.master = 0; hist.length = 0;
            cur = { w, t0: B.t, dex: w.dex, lv: w.poke.lv, mylv: P.lv, rate: brRate(w.poke.m), shy: !!w.shy, agg: !!w.agg, nap: w.poke.nap > 0, thr: style === 'direct' ? 1.01 : 0.25 + Math.random() * 0.35, throws: 0, ins: 0, ps: [], next: 0, caught0: s.caught || 0, hitN: 0, msgs: {}, minD: 1e9, minHp: 1, stuckN: 0, hab: islTerAt(M, w.poke.x, w.poke.y) }; } }
        let mx = 0, my = 0, cmd = null;
        if (cur) { const w = cur.w, W = w.poke;
          hist.push([W.x, W.y, W.hp / W.mhp, !!w.cap]); cur.minD = Math.min(cur.minD, Math.hypot(W.x - s.x, W.y - s.y)); cur.minHp = Math.min(cur.minHp, W.hp / W.mhp); if (stuck > 20) cur.stuckN++; const rt = RT(), sn = hist[Math.max(0, hist.length - 1 - rt)];
          let end = null; if ((s.caught || 0) > cur.caught0) end = 'caught'; else if (!w.alive || W.hp <= 0) end = 'fainted'; else if (Math.hypot(W.x - s.x, W.y - s.y) > 700) end = 'fled'; else if (B.t - cur.t0 > 3600) end = 'gave up';
          if (end) { cur.end = end; cur.dur = (B.t - cur.t0) / 60; att.push(cur); cur = null; aimW = null; s.party.forEach(q => { q.hp = q.mhp; q.st = null; }); newTgt(); }
          else { const dx = sn[0] - s.x, dy = sn[1] - s.y, d = Math.hypot(dx, dy) || 1, low = sn[2] <= cur.thr, inBall = sn[3] || !!w.cap;
            const reach = (mv) => { const q = mv.q, k = mv.k; return k === 'shot' || k === 'multi' ? q.spd * q.life * 0.8 : k === 'beam' ? q.len * 0.9 : k === 'melee' || k === 'flurry' ? 110 : k === 'dash' ? q.spd * q.t + 16 : k === 'cone' ? q.range * 0.9 : k === 'nova' ? q.r * 0.85 : k === 'hex' ? q.spd * q.life * 0.7 : 0; };
            let top = null; for (let i = 0; i < 4; i++) { const id = P.mv[i]; if (id === undefined || !MOVES[id].p) continue; const mv = MOVES[id], pw = mv.p * typeMul(mv.t, W.m); if (pw > 0 && (!top || pw > top.pw)) top = { mv, pw }; }
            const want = low ? 170 : top ? Math.min(150, reach(top.mv) * 0.75) : 150; // how close a person walks up before throwing or fighting (into reach of their best move)
            if (d > want + 25) { mx = dx / d; my = dy / d; } else if (!low && d < Math.min(80, want * 0.5)) { mx = -dx / d; my = -dy / d; }
            if (stuck > 20 && !(cur.sideT > 0)) { cur.sideT = 40; cur.sideS = Math.random() < 0.5 ? 1 : -1; stuck = 0; } // blocked (a tree, a wall): step round it, as a person would
            if (cur.sideT > 0) { cur.sideT--; const ux = mx, uy = my; mx = -uy * cur.sideS + ux * 0.3; my = ux * cur.sideS + uy * 0.3; }
            if (!inBall && B.t >= cur.next) {
              if (low) { if (d < BR_BALL_R - 10 && s.ballCd <= 0 && !B.balls.some(q => q.own === s)) { aimW = { x: sn[0] + gauss() * 14, y: sn[1] - 12 + gauss() * 14 }; cmd = 'ball'; cur.next = B.t + rt + 10; } }
              else if (!P.cast && !P.act && P.gcd <= 0 && Math.random() < 0.15) { let bi = -1, bp = -1; for (let i = 0; i < 4; i++) { const id = P.mv[i]; if (id === undefined || P.cds[i] > 0) continue; const mv = MOVES[id]; if (!mv.p || reach(mv) < d) continue; const pw = mv.p * typeMul(mv.t, W.m); if (pw > bp) { bp = pw; bi = i; } }
                if (bi >= 0) { const e = gauss() * 0.3, a = Math.atan2(sn[1] - 12 - (P.y - 12), sn[0] - P.x) + e; aimW = { x: P.x + Math.cos(a) * d, y: P.y - 12 + Math.sin(a) * d }; brCast(B, s, bi, aimW.x, aimW.y); cur.hitN++; cur.next = B.t + 6; } } } } }
        else { walkT++; const dx = tgt.x - s.x, dy = tgt.y - s.y, d = Math.hypot(dx, dy); if (d < 30 || stuck > 45) { newTgt(); stuck = 0; } else { mx = dx / d; my = dy / d; } }
        brStep(B, I({ mx, my, cmd }));
        if (Math.abs(s.x - lx) + Math.abs(s.y - ly) < 0.4) stuck++; else stuck = 0; lx = s.x; ly = s.y;
      }
      brThrow = th0; brCapStart = cs0; brMousePt = mp0; brTxt = tx0;
      return att.map(c => ({ end: c.end, dur: +c.dur.toFixed(1), throws: c.throws, ins: c.ins, p: c.ps.map(x => +x.toFixed(2)), dex: c.dex, lv: c.lv, mylv: c.mylv, rate: c.rate, shy: c.shy, agg: c.agg, nap: c.nap, thr: +c.thr.toFixed(2), hits: c.hitN, msgs: c.msgs, minD: Math.round(c.minD), minHp: +c.minHp.toFixed(2), stuckN: c.stuckN, hab: c.hab }));
    }, [style, MIN, run, process.env.MYLV || 0]);
    const T = tot[style] || (tot[style] = []); T.push(...r);
    const n = r.length, c = r.filter(a => a.end === 'caught').length; console.log(style, 'run', run, 'attempts', n, 'caught', c, r.map(a => a.dex + '@' + a.lv + (a.shy ? 's' : a.agg ? 'a' : '') + ':' + a.end[0] + a.throws + '/' + a.ins + '/' + a.dur + 's').join(' '));
    if (process.env.DIAG) r.filter(a => a.end !== 'caught').forEach(a => console.log('  ', JSON.stringify(a)));
  }
  for (const k in tot) { const A = tot[k], n = A.length, by = e => A.filter(a => a.end === e).length, C = A.filter(a => a.end === 'caught'), th = A.reduce((s, a) => s + a.throws, 0), ins = A.reduce((s, a) => s + a.ins, 0), ps = [].concat(...A.map(a => a.p));
    console.log(k, 'TOTAL attempts', n, '| caught', by('caught'), '(' + Math.round(100 * by('caught') / Math.max(1, n)) + '%) | knocked out by mistake', by('fainted'), '| got away', by('fled'), '| gave up', by('gave up'),
      '| throws', th, '| balls that hit', ins, '(' + Math.round(100 * ins / Math.max(1, th)) + '%) | throws per catch', (C.reduce((s, a) => s + a.throws, 0) / Math.max(1, C.length)).toFixed(1), '| secs per catch', (C.reduce((s, a) => s + a.dur, 0) / Math.max(1, C.length)).toFixed(1), '| mean catch chance at throw', ps.length ? (ps.reduce((s, x) => s + x, 0) / ps.length).toFixed(2) : '-'); }
  console.log('errors', errs.length); await b.close();
})();
