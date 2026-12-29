// How well each fighter does in a new player's hands. Usage: node rate.js <out.json> [fights=48] [part=0] [parts=1] [hand|foe]   (PORT as in battle.js)
// Three of the same fighter meet the same set of foe teams on Normal, half of them led by someone in their first matches, half by a new player who
// has got the hang of it. The score is the health you have left less the health the foe has left, from -1 to 1: steadier than counting wins.
// With `foe` it is the other way round: how that player does with the same mixed teams against three of this fighter (a high score is an easy foe).
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const [out, n, part, parts, foe] = [process.argv[2], +(process.argv[3] || 48), +(process.argv[4] || 0), +(process.argv[5] || 1), process.argv[6] === 'foe'];
  const b = await chromium.launch({ args: ['--no-sandbox'] }), p = await (await b.newContext({ viewport: { width: 800, height: 600 } })).newPage(); p.on('pageerror', e => console.log('[pageerror]', e.message));
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8099) + '/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1500); await p.evaluate(require('./bot.js'));
  await p.evaluate(() => { window.rate1 = function (dex, n, foe) { let sc = 0, w = 0; for (let k = 0; k < n; k++) {
    seed = (k * 7919 + 13) | 1; const pool = MONS.filter(m => m.mv.length >= 3), fo = []; while (fo.length < 3) { const m = pool[Math.floor(rnd() * pool.length)]; if (fo.indexOf(m.dex) < 0) fo.push(m.dex); }
    let q = k * 101 + 7; Math.random = () => (q = q * 16807 % 2147483647) / 2147483647; // the stand-in's own luck is the same for every fighter too
    const it = MEGA[dex] ? 'mega' : null, us = [dex, dex, dex], Z = newMatch(foe ? fo : us, foe ? us : fo, 'normal', k % ARENAS.length, foe ? [null, null, null] : [it, it, it], [null, null, null]), H = HUM[k % 2 ? 'fresh' : 'first'], m = { q: [], seen: new WeakSet(), evT: 0, dodgeT: 0, ultT: 0, swapT: 0, moveT: 0 };
    while (!Z.over && Z.t < 60 * 300) { const i0 = humanInput(Z, H, m), i1 = aiInput(Z, 1); step(Z, [i0, i1]); Z.ev.length = 0; }
    const hp = P => P.team.reduce((s, T) => s + Math.max(0, T.hp) / T.mhp, 0) / 3; sc += hp(Z.pl[0]) - hp(Z.pl[1]); if (Z.over && Z.over.win === 0) w++; } return [+(sc / n).toFixed(3), +(w / n).toFixed(3)]; }; });
  const L = (await p.evaluate(() => MONS.map(m => m.dex))).filter((_, i) => i % parts === part), R = {}; const t0 = Date.now();
  for (let i = 0; i < L.length; i += 6) { Object.assign(R, await p.evaluate(([L, n, foe]) => { const o = {}; L.forEach(d => { o[d] = rate1(d, n, foe); }); return o; }, [L.slice(i, i + 6), n, foe])); fs.writeFileSync(out, JSON.stringify(R)); }
  console.log('done', L.length, Math.round((Date.now() - t0) / 1000) + ' s'); await b.close(); })();
