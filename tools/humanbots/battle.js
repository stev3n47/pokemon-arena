// Battle difficulty, measured with human-speed bots instead of the CPU playing itself.
// Usage: node battle.js [fights=120] [first,fresh,casual,decent] [easy,normal,hard] ['{"hard":{"err":16}}' to try DIFF changes]
// Needs the repo served locally (python3 -m http.server 8099 --bind 127.0.0.1 from the repo root) and Playwright with Chromium.
// PORT=8098 tests another copy of the game (e.g. the last release: git worktree add ../last <its commit>, served on that port).
// ITEMS=both (default): every fighter on both sides holds an ordinary item. ITEMS=new: what a new player has (nothing, but a Mega Stone on
// those that have one), and the CPU what startBattle gives it. FIRST=6,65,94: the player's first fighter is one of these, in turn.
// EASE=2: with the helping hand of so many losses in a row (0 to 4, js/battle/fair.js).
// Human-proxy bot vs the Battle CPU. The bot plays with human limits: it reacts 200-470 ms after it sees something,
// often doesn't react at all, aims the way the game aims for keyboard/touch players (at where the foe is now, no lead),
// and picks moves like a player who knows their moves (the CPU's own chooser with its dodging and evasion turned off).
const { chromium } = require('playwright');
const N = +(process.argv[2] || 120), WHO = (process.argv[3] || 'casual,decent').split(','), DIFFS = (process.argv[4] || 'easy,normal,hard').split(',');
const ITEMS = process.env.ITEMS || 'both', FIRST = (process.env.FIRST || '').split(',').filter(Boolean).map(Number);
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await (await b.newContext({ viewport: { width: 800, height: 600 } })).newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8099) + '/' + (process.env.PAGE || 'index.html') + '', { waitUntil: 'load' }); await p.waitForTimeout(1500);
  if (process.argv[5]) await p.evaluate(o => { const j = JSON.parse(o); for (const k in j) Object.assign(DIFF[k], j[k]); }, process.argv[5]);
  await p.evaluate(require('./bot.js')); await p.evaluate(e => { st.ease = e; }, +(process.env.EASE || 0));
  await p.evaluate(() => {
    window.humanBatch = function (n, who, diff, s0, ITEMS, FIRST) {
      const H = HUM[who]; let w = 0, l = 0, to = 0, len = 0, hpL = 0, hpW = 0, mg = [0, 0];
      for (let k = 0; k < n; k++) { seed = ((s0 + k) * 7919 + 13) | 1; const a = FIRST.length ? [FIRST[k % FIRST.length]] : []; while (a.length < 3) { const mm = rmon(); if (a.indexOf(mm.dex) < 0 && mm.mv.length >= 3) a.push(mm.dex); }
        const nw = ITEMS === 'new', ia = a.map(d => nw ? (typeof MEGA !== 'undefined' && MEGA[d] ? 'mega' : null) : cpuItem(BYDEX[d])); st.diff = diff; const fo = pickFoes(a, nw && (diff === 'hard' || ia.some(Boolean))), Z = newMatch(a, fo, diff, k % ARENAS.length, ia, nw ? cpuItems(fo, ia, diff) : fo.map(d => cpuItem(BYDEX[d]))); if (typeof frDiff === 'function') Z.diff = frDiff(diff); const m = { q: [], seen: new WeakSet(), evT: 0, dodgeT: 0, ultT: 0, swapT: 0, moveT: 0 };
        while (!Z.over && Z.t < 60 * 600) { const i0 = humanInput(Z, H, m), i1 = aiInput(Z, 1); step(Z, [i0, i1]); Z.ev.length = 0; }
        len += Z.t / 60; Z.pl.forEach((P, i) => { if (P.mega) mg[i]++; }); const hp = S2 => S2.team.reduce((s, T) => s + Math.max(0, T.hp) / T.mhp, 0) / 3;
        if (!Z.over) to++; else if (Z.over.win === 0) { w++; hpW += hp(Z.pl[0]); } else { l++; hpL += hp(Z.pl[1]); } }
      return { who, diff, n, mega: mg, win: Math.round(100 * w / n), lose: Math.round(100 * l / n), timeout: to, avgLen: +(len / n).toFixed(1), winnerHpLeftWhenYouWin: w ? Math.round(100 * hpW / w) : '-', cpuHpLeftWhenYouLose: l ? Math.round(100 * hpL / l) : '-' };
    };
  });
  for (const who of WHO) for (const diff of DIFFS) console.log(JSON.stringify(await p.evaluate(([n, who, diff, items, first]) => humanBatch(n, who, diff, 1000, items, first), [N, who, diff, ITEMS, FIRST])));
  console.log('errors', errs.length); await b.close();
})();
