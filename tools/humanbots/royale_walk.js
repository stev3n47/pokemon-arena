// Royale wild Pokemon, from a person's point of view.
// Usage: node royale_walk.js [runs=4] [minutes=4] [run,fight]
// Needs the repo served locally (python3 -m http.server 8099 --bind 127.0.0.1 from the repo root) and Playwright with Chromium.
// PORT=8098 tests another copy of the game (e.g. the last release: git worktree add ../last <its commit>, served on that port).
// Human-proxy walker in the Royale: lands, then walks from spot to spot like a player heading for loot (no sneaking).
// When a wild Pokemon goes for it, it notices a reaction time later and either runs off or fights back with human aim.
const { chromium } = require('playwright');
const RUNS = +(process.argv[2] || 4), MIN = +(process.argv[3] || 4), STYLES = (process.argv[4] || 'run,fight').split(',');
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')); });
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8099) + '/' + (process.env.PAGE || 'index.html') + '', { waitUntil: 'load' }); await p.waitForTimeout(1500);
  const tot = {};
  for (const style of STYLES) for (let run = 0; run < RUNS; run++) {
    await p.evaluate(() => { if (BR) brQuit(); document.getElementById('brgo').click(); }); await p.waitForTimeout(600);
    const r = await p.evaluate(([style, MIN, run]) => { const B = BR; brPickStarter(B, run % 3); cancelAnimationFrame(raf); B.tips = [];
      const I = (o) => Object.assign({ mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null }, o || {});
      for (let k = 0; k < 1400 && B.tr.some(t => t.sky); k++) brStep(B, I({ roll: k === 30 + run * 20 }));
      const s = B.self, M = B.map; let lands = 0;
      const park = () => B.tr.forEach(t => { if (t !== s && t.alive) { const q = islLand(M, Math.random, s.x > 2048 ? 400 : 3700, s.y > 2048 ? 400 : 3700, 300, 200) || { x: 300, y: 300 }; t.x = q.x; t.y = q.y; t.destX = t.x; t.destY = t.y; t.holdT = 99999; t.hp = t.mhp; if (t.poke) { t.poke.x = t.x; t.poke.y = t.y; } } }); park(); // just you and the wild Pokemon
      B.zone.state = "calm"; B.zone.closing = false; B.zone.left = 1e9; const RT = () => 16 + Math.floor(Math.random() * 14); // 270-480 ms to notice the red '!'
      let tgt = null, stuck = 0, lx = s.x, ly = s.y, inc = [], cur = null, walkT = 0;
      const newTgt = () => { const Z = B.zone; for (let k = 0; k < 40; k++) { const a = Math.random() * 6.283, d = 250 + Math.random() * 400, x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d; if ((x - Z.cx) ** 2 + (y - Z.cy) ** 2 < (Z.r - 120) ** 2 && islFree(M, x, y)) { tgt = { x, y }; return; } } tgt = { x: B.zone.cx, y: B.zone.cy }; };
      newTgt();
      for (let k = 0; k < 60 * 60 * MIN; k++) {
        if (!s.alive || B.ph !== 'play') break; if (k % 600 === 0) park(); const P = s.poke;
        if (!P || P.hp <= 0) { if (cur) { cur.faint = true; } const j = s.party.findIndex(q => q.hp > 0); if (j < 0) { s.party.forEach(q => { q.hp = q.mhp; q.st = null; }); } brStep(B, I()); continue; }
        // a wild that has picked you
        const w = B.wilds.find(o => o.alive && o.foe === s && !o.cap);
        if (w && !cur) { cur = { w, t0: B.t, hp0: P.hp, mhp: P.mhp, seeAt: B.t + RT(), dex: w.dex, lv: w.poke.lv, mylv: P.lv, riled: false, faint: false }; }
        if (cur && (!cur.w.alive || cur.w.foe !== s || cur.w.poke.hp <= 0)) { cur.dur = (B.t - cur.t0) / 60; cur.won = !cur.w.alive || cur.w.poke.hp <= 0; cur.lost = cur.faint ? 1 : Math.max(0, cur.hp0 - (s.poke ? s.poke.hp : 0)) / cur.mhp; inc.push(cur); cur = null; s.party.forEach(q => { q.hp = q.mhp; q.st = null; }); newTgt(); }
        let mx = 0, my = 0;
        if (cur && B.t >= cur.seeAt) { const W = cur.w.poke, dx = W.x - s.x, dy = W.y - s.y, d = Math.hypot(dx, dy) || 1;
          if (style === 'run') { mx = -dx / d; my = -dy / d; if (stuck > 20) { mx = -dy / d; my = dx / d; } }
          else { if (d > 200) { mx = dx / d; my = dy / d; } else if (d < 90) { mx = -dx / d; my = -dy / d; }
            if (!P.cast && !P.act && P.gcd <= 0 && B.t % 4 === 0) { let bi = -1, bp = -1; for (let i = 0; i < 4; i++) { const id = P.mv[i]; if (id === undefined || P.cds[i] > 0) continue; const mv = MOVES[id]; const pw = mv.p * typeMul(mv.t, W.m); if (pw > bp) { bp = pw; bi = i; } }
              if (bi >= 0 && Math.random() < 0.08) { const e = (Math.random() + Math.random() - 1) * 0.25, a = Math.atan2(W.y - 12 - (P.y - 12), W.x - P.x) + e; brCast(B, s, bi, P.x + Math.cos(a) * d, P.y - 12 + Math.sin(a) * d); } } } }
        else { walkT++; const dx = tgt.x - s.x, dy = tgt.y - s.y, d = Math.hypot(dx, dy); if (d < 30 || stuck > 45) { newTgt(); stuck = 0; } else { mx = dx / d; my = dy / d; } }
        brStep(B, I({ mx, my }));
        if (Math.abs(s.x - lx) + Math.abs(s.y - ly) < 0.4) stuck++; else stuck = 0; lx = s.x; ly = s.y;
      }
      const n = inc.length, avg = f => n ? inc.reduce((a, c) => a + f(c), 0) / n : 0;
      return { style, run, walkMin: +(walkT / 3600).toFixed(2), inc: n, perMin: +(n / Math.max(0.01, walkT / 3600)).toFixed(2), hit: inc.filter(c => c.lost > 0.001).length, avgLost: Math.round(100 * avg(c => c.lost)), faint: inc.filter(c => c.faint).length, won: inc.filter(c => c.won).length, avgDur: +avg(c => c.dur).toFixed(1), lvGap: +avg(c => c.lv - c.mylv).toFixed(1), list: inc.map(c => c.dex + '@' + c.lv + ':' + Math.round(100 * c.lost) + '%' + (c.faint ? 'F' : '') + (c.won ? 'W' : '') + '/' + c.dur.toFixed(0) + 's').join(' ') };
    }, [style, MIN, run]);
    console.log(JSON.stringify(r)); const T = tot[style] || (tot[style] = { walk: 0, inc: 0, hit: 0, lost: 0, faint: 0, won: 0 }); T.walk += r.walkMin; T.inc += r.inc; T.hit += r.hit; T.lost += r.avgLost * r.inc; T.faint += r.faint; T.won += r.won;
  }
  for (const k in tot) { const T = tot[k]; console.log(k, 'TOTAL: incidents/min of walking', (T.inc / T.walk).toFixed(2), '| took damage in', Math.round(100 * T.hit / Math.max(1, T.inc)) + '%', '| avg HP lost', Math.round(T.lost / Math.max(1, T.inc)) + '%', '| fainted', T.faint, '/', T.inc, '| beat it', T.won); }
  console.log('errors', errs.length); await b.close();
})();
