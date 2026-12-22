// Six starters against each other, trainer against trainer at equal level, on open ground with nobody else near.
// Rows: you, played at a person's speed (a move pressed a reaction time after it comes back, keeping to the range your moves like).
// Columns: a rival Ace bot with that starter. Each cell is how many of the fights the row won; a fight ends when one Pokemon faints
// (or after 45 s, a draw). Neither side walks off to a Pokemon Center when hurt, as bots do in a match. The last columns score each starter both ways:
// as you (row wins) and as the bot (fights it won against you), and the mean of the two.
// Usage: node royale_starters.js [levels=5,16,36] [reps=8]   (each level takes about two minutes at 8 reps)
// Needs the repo served locally (python3 -m http.server 8099 --bind 127.0.0.1 from the repo root) and Playwright with Chromium.
// PORT=8098 tests another copy of the game (e.g. the last release: git worktree add ../last <its commit>, served on that port).
// SET=1,4,7,74,63,147 tests those six (the default is the classic six, BR_STARTERS); SEED=n tests the six a match with that seed offers.
// Above a stage's evolution level the evolved form fights, by the page's own rules (brWildForm: since 1.44.0, Charmeleon at 11).
const { chromium } = require('playwright');
const LVS = (process.argv[2] || '5,16,36').split(',').map(Number), REPS = +(process.argv[3] || 8), SET = process.env.SET ? process.env.SET.split(',').map(Number) : null, SEED = +process.env.SEED || 0;
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8099) + '/' + (process.env.PAGE || 'index.html'), { waitUntil: 'load' }); await p.waitForTimeout(1500);
  await p.evaluate(() => { st.snd = false; st.mus = false; document.getElementById('brgo').click(); }); await p.waitForTimeout(600);
  const setup = await p.evaluate(() => { const B = BR; brPickStarter(B, 0); cancelAnimationFrame(raf); window.brWildSpawn = function () { return false; }; // no wild Pokemon walking into a fight
    const I = o => Object.assign({ mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null }, o || {}); for (let k = 0; k < 1400 && B.self.sky; k++) brStep(B, I());
    for (const t of B.tr) if (t.sky) brLand(B, t); B.ph = 'play'; B.tips = []; B.zone.state = 'calm'; B.zone.closing = false; B.zone.left = 1e9;
    window.__open = function () { for (let k = 0; k < 40000; k++) { const x = 900 + Math.random() * (ISL_W - 1800), y = 900 + Math.random() * (ISL_W - 1800); let ok = true; for (let dx = -260; dx <= 260 && ok; dx += 16) for (let dy = -130; dy <= 130 && ok; dy += 16) if (!islFree(B.map, x + dx, y + dy) || islTerAt(B.map, x + dx, y + dy) === TT.SHAL) ok = false; if (ok) return (window.__spot = { x, y }); } return window.__spot || null; }; // (on an island with little open ground a search can come up empty: the last spot found does again)
    return window.__open() ? 'ok' : 'no open ground'; });
  if (setup !== 'ok') { console.log(setup); await b.close(); return; }
  const SIX = await p.evaluate(([SET, SEED]) => SET || (SEED && typeof brStartOffer === 'function' ? brStartOffer(SEED) : BR_STARTERS.slice()), [SET, SEED]);
  console.log('Starters: ' + (await p.evaluate(S => S.map(d => BYDEX[d].name).join(', '), SIX)));
  for (const L of LVS) { const grid = [];
    for (let a = 0; a < 6; a++) for (let c = 0; c < 6; c++) grid.push(await p.evaluate(([L, a, c, REPS, SIX]) => {
      const B = BR, s = B.self, I = o => Object.assign({ mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null }, o || {});
      const evo = function (d) { return brWildForm(d, L); };
      const rv = B.others.find(o => o.alive), out = { won: 0, lost: 0, draw: 0, a: BYDEX[evo(SIX[a])].name, c: BYDEX[evo(SIX[c])].name };
      for (let r = 0; r < REPS; r++) { const spot = window.__open(), Z = B.zone;
        B.t0 = B.t; Z.state = 'calm'; Z.closing = false; Z.left = Z.len = 1e9; Z.r = Z.targetR = Z.sr = 6000; Z.sdT = 0; // a fresh match clock and no storm for every fight (hundreds of fights would otherwise run the clock past overtime, and the storm would close on them)
        B.wilds.forEach(w => { w.alive = false; if (w.poke) w.poke.hp = 0; }); B.wilds.length = 0; B.all = B.all.filter(o => !o.wild); B.proj.length = 0;
        B.tr.forEach(t => { if (t !== s && t !== rv && t.alive) { const q = islLand(B.map, Math.random, spot.x > ISL_W / 2 ? 700 : ISL_W - 700, spot.y > ISL_W / 2 ? 700 : ISL_W - 700, 300, 200) || { x: 300, y: 300 }; t.x = q.x; t.y = q.y; t.destX = t.x; t.destY = t.y; t.holdT = 99999; t.room = null; if (t.poke) { t.poke.x = t.x; t.poke.y = t.y; } } });
        const mk = function (t, dex, x) { const P = brMon(evo(dex), L, x - 18, spot.y + 2); t.party.length = 0; t.party.push(P); t.poke = P; t.act = 0; t.pref = brPref(P); t.x = x; t.y = spot.y; t.hp = t.mhp; t.stagT = 0; t.rollT = 0; t.rollCd = 0; t.vx = t.vy = 0; t.alive = true; t.room = null; t.ride = null; t.landT = -1e9; t.shieldT = 0; t.sky = 0; t.bag = { poke: 0 }; t.pcCd = 1e9; return P; }; // (no walking off to a Pokemon Center mid-fight: a fight is to the finish)
        const A = mk(s, SIX[a], spot.x - 90), D = mk(rv, SIX[c], spot.x + 90); rv.tier = 1; rv.agg = 1; rv.think = 10; rv.holdT = 0; rv.chase = s;
        const hp_ = { t: 0 }; let who = 'draw';
        for (let k = 0; k < 60 * 45; k++) {
          let mx = 0, my = 0; const d = Math.hypot(D.x - A.x, D.y - A.y) || 1, want = brPref(A); // keep to the range your moves like (a mixed kit, 150, still steps in close enough to strike)
          if (d > want) { mx = (D.x - A.x) / d; my = (D.y - A.y) / d; } else if (d < want - 70) { mx = -(D.x - A.x) / d; my = -(D.y - A.y) / d; }
          if (!A.cast && !A.act && A.gcd <= 0) { if (!(hp_.t > 0)) hp_.t = 14 + Math.floor(Math.random() * 18); if (--hp_.t <= 0) brBotFight(B, s, rv); } else hp_.t = 0; // a move pressed a reaction time after it comes back
          brStep(B, I({ mx, my }));
          if (s.poke !== A || A.hp <= 0 || !s.alive) { who = 'lost'; break; } if (rv.poke !== D || D.hp <= 0 || !rv.alive) { who = 'won'; break; }
        }
        out[who]++; if (who === 'draw') (out.why = out.why || []).push([Math.round(Math.hypot(D.x - A.x, D.y - A.y)), Math.round(100 * A.hp / A.mhp), Math.round(100 * D.hp / D.mhp), Math.round(Math.hypot(rv.x - s.x, rv.y - s.y)), Z.state]);
      }
      return out;
    }, [L, a, c, REPS, SIX]));
    const pad = (x, n) => (String(x) + ' '.repeat(n)).slice(0, n), rowN = i => grid[i * 6].a, colN = j => grid[j].c;
    console.log('\nLevel ' + L + '. Rows: you, at human speed. Columns: an Ace bot. Fights won by the row, of ' + REPS + '.');
    console.log(pad('', 12) + [0, 1, 2, 3, 4, 5].map(j => pad(colN(j), 11)).join('') + '| as you | as bot | both');
    for (let i = 0; i < 6; i++) { let w = 0, bw = 0; for (let j = 0; j < 6; j++) { w += grid[i * 6 + j].won; bw += grid[j * 6 + i].lost; }
      const n = 6 * REPS; console.log(pad(rowN(i), 12) + [0, 1, 2, 3, 4, 5].map(j => pad(grid[i * 6 + j].won + '/' + REPS, 11)).join('') + '| ' + pad(Math.round(100 * w / n) + '%', 7) + '| ' + pad(Math.round(100 * bw / n) + '%', 7) + '| ' + Math.round(50 * (w + bw) / n) + '%'); }
    console.log('draws (45 s): ' + grid.reduce((n, g) => n + g.draw, 0) + ' of ' + 36 * REPS); if (process.env.WHY) grid.forEach(g => { if (g.why) console.log('  draw ' + g.a + ' v ' + g.c + ' [Pokemon apart, your HP%, its HP%, trainers apart, storm]: ' + JSON.stringify(g.why)); });
  }
  console.log('errors', errs.length); await b.close();
})();
