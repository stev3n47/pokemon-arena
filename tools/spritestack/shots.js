// Screenshots of the sprite stacking prototype (stack.js) on a real Royale island, beside the flat 2D view.
// (The game has had its own stacked view since 1.37.0, as the global STK; the prototype is window.STK.)
// Serve the repo (python3 -m http.server 8099 --bind 127.0.0.1) and run:  node shots.js
// Env: OUT (folder, default .), SEED (same island every run), RES (1 or 2 pixels a voxel), PROF=1 (time each part), TOWN (index into the island's towns, default 0), DX, DY (camera offset from the town),
//      ANGLES (degrees, comma-separated), ORBIT=n (also n frames of a full turn, for a video), W, H (viewport), DPR.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const OUT = process.env.OUT || '.', TOWN = +(process.env.TOWN || 0), DX = +(process.env.DX || 0), DY = +(process.env.DY || 0);
const ANGLES = (process.env.ANGLES || '0,35,90,200').split(',').map(Number), ORBIT = +(process.env.ORBIT || 0);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: +(process.env.W || 1280), height: +(process.env.H || 720) }, deviceScaleFactor: +(process.env.DPR || 1) })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8099/' + (process.env.PAGE || 'index.html'), { waitUntil: 'load' }); await p.waitForTimeout(1500);
  if (process.env.SEED) await p.evaluate(sd => { let a = sd >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, +process.env.SEED); // the same island every run
  await p.evaluate(() => { st.hd = false; st.stk = false; st.seen = true; const c = document.getElementById('coach'); if (c) c.classList.add('hid'); document.getElementById('brgo').click(); }); await p.waitForTimeout(800);
  const where = await p.evaluate(async ([TOWN, DX, DY]) => { const B = BR, M = B.map; brPickStarter(B, 1); B.tips = [];
    for (let i = 0; i < 100 && !artImg(ATL_URL); i++) await new Promise(r => setTimeout(r, 100));
    const I = (o) => Object.assign({ mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null }, o || {});
    for (let k = 0; k < 1400 && B.self.sky; k++) { brStep(B, I({ roll: k === 40 })); islPrebake(M); }
    for (let k = 0; k < 80; k++) { M.bakedNow = false; islPrebake(M); }
    cancelAnimationFrame(raf); // (this script draws the frames)
    const s = B.self, T = M.towns[TOWN % M.towns.length], q = islLand(M, Math.random, T.x + DX, T.y + DY, 60, 40) || { x: T.x + DX, y: T.y + DY };
    s.x = q.x; s.y = q.y; s.vx = s.vy = 0; s.dir = 0; if (s.poke) { s.poke.x = s.x + 26; s.poke.y = s.y + 8; s.poke.row = 7; }
    B.zone.state = 'calm'; B.zone.left = 1e9;
    B.tr.forEach(t => { if (t !== s && Math.hypot(t.x - s.x, t.y - s.y) < 900) { t.x = t.y = 300; if (t.poke) t.poke.x = t.poke.y = 300; } });
    for (const w of B.wilds) if (Math.hypot(w.poke.x - s.x, w.poke.y - s.y) < 700) { w.alive = false; w.poke.hp = 0; w.poke.faintT = 0; }
    const put = (dex, dx, dy, row) => { const z = islLand(M, Math.random, s.x + dx, s.y + dy, 40, 30); if (!z) return; const w = brWild(B, dex, 6, z.x, z.y, false, false); w.poke.nap = 0; w.poke.row = row; w.leash = 0; w.wT = 1e9; };
    put(25, -150, 60, 1); put(133, 170, -40, 6); put(16, 60, 150, 0); put(1, -90, -120, 2);
    // a rival nearby, for scale
    const r = B.tr.find(t => t !== s && t.alive && !t.sky); if (r) { const z = islLand(M, Math.random, s.x - 60, s.y + 90, 40, 30); if (z) { r.x = z.x; r.y = z.y; r.vx = r.vy = 0; r.dir = 3; if (r.poke) { r.poke.x = r.x - 22; r.poke.y = r.y + 6; r.poke.row = 2; } } }
    B.camX = s.x; B.camY = s.y; B.shake = 0;
    for (let i = 0; i < 4; i++) { brMark(B); brRender(B); } // fetch the sprites
    return { town: T.name, x: Math.round(s.x), y: Math.round(s.y) }; }, [TOWN, DX, DY]);
  await p.addScriptTag({ path: path.join(__dirname, 'stack.js') });
  await p.waitForTimeout(2500);
  const freeze = () => p.evaluate(() => { const B = BR; B.camX = B.self.x; B.camY = B.self.y; B.ui.length = 0; });
  await freeze(); await p.evaluate(() => brRender(BR)); await p.screenshot({ path: path.join(OUT, 'now_2d.png') });
  const t0 = Date.now(); let ms = 0;
  if (process.env.RES) await p.evaluate(r => window.STK.res(r), +process.env.RES);
  for (const a of ANGLES) { await freeze(); ms += await p.evaluate(a => { const t = performance.now(); window.STK.render(BR, a * Math.PI / 180); return performance.now() - t; }, a); await p.waitForTimeout(150); await p.evaluate(a => window.STK.render(BR, a * Math.PI / 180), a); await p.screenshot({ path: path.join(OUT, 'stack_' + a + '.png') }); }
  const perf = await p.evaluate(() => { const B = BR, n = 30; let t = performance.now(); for (let i = 0; i < n; i++) window.STK.render(B, 0.6); const still = (performance.now() - t) / n; t = performance.now(); for (let i = 0; i < n; i++) window.STK.render(B, 0.6 + i * 0.02); const turning = (performance.now() - t) / n; t = performance.now(); for (let i = 0; i < n; i++) brRender(B); return { still: still.toFixed(1), turning: turning.toFixed(1), now2d: ((performance.now() - t) / n).toFixed(1), models: Object.keys(window.STK.MODELS).length }; });
  if (process.env.PROF) perf.parts = await p.evaluate(() => { const B = BR, n = 20, T = (f) => { const t = performance.now(); for (let i = 0; i < n; i++) f(i); return ((performance.now() - t) / n).toFixed(1); };
    return { bare: T(() => window.STK.render(B, 0.6, { shadows: false, stacks: false, clouds: false })), clouds: T(() => window.STK.render(B, 0.6, { shadows: false, stacks: false })),
      shadows: T(() => window.STK.render(B, 0.6, { stacks: false, clouds: false })), stacksStill: T(() => window.STK.render(B, 0.6, { shadows: false, clouds: false })),
      stacksTurn: T((i) => window.STK.render(B, 1.6 + i * 0.02, { shadows: false, clouds: false })),
      res1Turn: (window.STK.res(1), T((i) => window.STK.render(B, 2.6 + i * 0.02, { shadows: false, clouds: false }))), res1All: T((i) => window.STK.render(B, 3.6 + i * 0.02)), res: window.STK.res(2) }; });
  if (ORBIT) { const dir = path.join(OUT, 'orbit'); fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i < ORBIT; i++) { await p.evaluate(a => { const B = BR; B.t += 1; window.STK.render(B, a); }, i / ORBIT * Math.PI * 2); await p.screenshot({ path: path.join(dir, 'f' + String(i).padStart(3, '0') + '.png') }); } }
  console.log(JSON.stringify({ where, perf, errors: errs.slice(0, 5) }));
  await b.close();
})();
