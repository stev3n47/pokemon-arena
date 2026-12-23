// One aggressive wild Pokemon next to your starter on open ground, from a person's point of view.
// Usage: node royale_duel.js [dex list=21,23,56,72,98] [wild level=8] [reps=6] [run|fight]
// Needs the repo served locally (python3 -m http.server 8099 --bind 127.0.0.1 from the repo root) and Playwright with Chromium.
// PORT=8098 tests another copy of the game (e.g. the last release: git worktree add ../last <its commit>, served on that port).
// One aggressive wild at about 100 px on open ground. The human notices after a reaction time and runs straight away (or fights).
const { chromium } = require('playwright');
const DEX = (process.argv[2] || '21,23,56,72,98').split(',').map(Number), LV = +(process.argv[3] || 8), REPS = +(process.argv[4] || 6), STYLE = process.argv[5] || 'run';
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8099) + '/' + (process.env.PAGE || 'index.html'), { waitUntil: 'load' }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.getElementById('brgo').click()); await p.waitForTimeout(600);
  console.log(await p.evaluate(([DEX, LV, REPS, STYLE]) => { const B = BR; brPickStarter(B, 0); cancelAnimationFrame(raf); const I = o => Object.assign({ mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null }, o || {});
    for (let k = 0; k < 1400 && B.self.sky; k++) brStep(B, I()); B.tips = []; B.zone.state = 'calm'; B.zone.closing = false; B.zone.left = 1e9; const s = B.self, out = [];
    let spot = null; for (let k = 0; k < 20000 && !spot; k++) { const a = Math.random() * 6.28, rr = Math.random() * (B.zone.r - 700), x = B.zone.cx + Math.cos(a) * rr, y = B.zone.cy + Math.sin(a) * rr; let ok = true; for (let dx = -520; dx <= 220 && ok; dx += 12) for (let dy = -36; dy <= 36 && ok; dy += 18) if (!islFree(B.map, x + dx, y + dy)) ok = false; if (ok) spot = { x, y }; }
    if (!spot) return 'no open ground';
    const park = () => B.tr.forEach(t => { if (t !== s && t.alive) { const q = islLand(B.map, Math.random, spot.x > 2048 ? 400 : 3700, spot.y > 2048 ? 400 : 3700, 300, 200) || { x: 300, y: 300 }; t.x = q.x; t.y = q.y; t.destX = t.x; t.destY = t.y; t.holdT = 99999; if (t.poke) { t.poke.x = t.x; t.poke.y = t.y; } } });
    for (const sd of [0, 1, 2]) for (const dex of DEX) { const res = []; for (let r = 0; r < REPS; r++) {
      park(); B.wilds.forEach(w => { w.alive = false; if (w.poke) w.poke.hp = 0; }); B.wilds.length = 0; B.all = B.all.filter(o => !o.wild);
      s.party.length = 0; const P = brMon(brBase(BR_STARTERS[sd]), BR_LV0, spot.x - 18, spot.y + 2); s.party.push(P); s.poke = P; s.act = 0; s.x = spot.x; s.y = spot.y; s.hp = s.mhp; s.stagT = 0; s.rollT = 0; s.vx = s.vy = 0;
      B.zone.left = 1e9; s.alive = true; s.landT = -1e9; const w = brWild(B, dex, LV, spot.x + 100, spot.y + 8); w.agg = true; w.poke.nap = 0; w.awake = true;
      const hp_ = { t: 0 }, st_ = { hitMe: 0, dmgMe: 0, hitW: 0, dmgW: 0, castMe: 0, castW: 0 }; let t0 = -1, see = -1, end = -1, hp0 = P.hp, faint = false, minD = 1e9, maxRun = 0;
      for (let k = 0; k < 60 * 30; k++) { if (t0 < 0 && w.foe === s) { t0 = k; see = k + 16 + Math.floor(Math.random() * 14); }
        let mx = 0, my = 0; if (see >= 0 && k >= see) { if (STYLE === 'run') mx = -1; else { const W = w.poke, d = Math.hypot(W.x - P.x, W.y - P.y), melee = P.mv.some(id => id !== undefined && ['melee', 'flurry', 'dash'].indexOf(MOVES[id].k) >= 0); const want = melee ? 100 : 170; if (d > want) mx = (W.x - P.x) / d, my = (W.y - P.y) / d; else if (d < want - 60) mx = -(W.x - P.x) / d, my = -(W.y - P.y) / d;
          if (!P.cast && !P.act && P.gcd <= 0) { if (!(hp_.t > 0)) hp_.t = 14 + Math.floor(Math.random() * 18); if (--hp_.t <= 0) brBotFight(B, s, w); } else hp_.t = 0; } } // a person pressing moves as they come back, a reaction time late
        const ph = P.hp, wh = w.poke.hp; brStep(B, I({ mx, my })); if (P.hp < ph) { st_.hitMe++; st_.dmgMe += ph - P.hp; } if (w.poke.hp < wh) { st_.hitW++; st_.dmgW += wh - w.poke.hp; } if (P.cast && !st_.pc) st_.castMe++; st_.pc = !!P.cast || !!P.act; if ((w.poke.cast || w.poke.act) && !st_.wc) st_.castW++; st_.wc = !!w.poke.cast || !!w.poke.act; if (P.hp <= 0) { faint = true; end = k; break; } if (w.poke.hp <= 0) { end = k; break; }
        if (t0 >= 0) minD = Math.min(minD, Math.hypot(w.poke.x - P.x, w.poke.y - P.y)); if (t0 >= 0 && w.foe !== s) { end = k; break; } }
      res.push({ st: st_, myHp: P.mhp, wHp: w.poke.mhp, spot: t0, ends: end < 0 ? 'still' : ((end - t0) / 60).toFixed(1), lost: Math.round(100 * (hp0 - Math.max(0, P.hp)) / P.mhp), faint, won: w.poke.hp <= 0, minD: Math.round(minD) }); }
      const n = res.length; out.push(BR_STARTERS[sd] + ' Lv' + BR_LV0 + ' vs ' + BYDEX[dex].name + ' Lv' + LV + ' (' + STYLE + '): spotted after ' + res.map(r => r.spot).join('/') + ' ticks; chase ends after ' + res.map(r => r.ends).join('/') + ' s; HP lost ' + res.map(r => r.lost + '%' + (r.faint ? 'F' : '') + (r.won ? 'W' : '')).join(' ') + '; avg ' + Math.round(res.reduce((a, r) => a + r.lost, 0) / n) + '%' + '\n     HP ' + res[0].myHp + ' vs ' + res[0].wHp + ' | casts me/wild ' + res.map(r => r.st.castMe + '/' + r.st.castW).join(' ') + ' | hits landed me/wild ' + res.map(r => r.st.hitW + '/' + r.st.hitMe).join(' ') + ' | dmg per hit me/wild ' + res.map(r => (r.st.dmgW / Math.max(1, r.st.hitW)).toFixed(1) + '/' + (r.st.dmgMe / Math.max(1, r.st.hitMe)).toFixed(1)).join(' ')); }
    return out.join('\n'); }, [DEX, LV, REPS, STYLE]));
  console.log('errors', errs.length); await b.close();
})();
