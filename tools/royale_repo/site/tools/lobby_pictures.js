#!/usr/bin/env node
// Takes the start screen's pictures (assets/lobby/) from the game itself.
//
//   node tools/lobby_pictures.js                   all of them
//   node tools/lobby_pictures.js isle step3        only these: isle, isle-tall, step1, step2, step3, step4, share
//   node tools/lobby_pictures.js --keep folder     keeps the sprites it fetches there: the next run does without the internet
//
// Each is one match, by its number, stopped and set up as SCENES says, then drawn by the game without its words, bars and buttons; share is the start
// screen's own top, so it comes last. It needs Playwright with its browser (npm install --no-save playwright && npx playwright install chromium), curl,
// and the internet for the Pokémon's sprites. After a change to the island the places in SCENES may have to be chosen anew: look at what comes out.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), listen = require('../tests/server.js').listen;
const OUT = path.join(__dirname, '..', 'assets', 'lobby'), SPRITES = /^https:\/\/raw\.githubusercontent\.com\/([\w./-]+)$/;

// name: [width, height, quality, the match's number, what is on it]
const SCENES = {
  isle: [1920, 1080, 0.82, 7, function (B, K) { K.look(K.town('Cerulean City'), 1.5, -45, 175, 75); K.ship(235, -95, 160); K.fall(1, 30001, 50, -55, 170); K.fall(2, 30002, -80, 5, 110); K.fall(3, 30016, 405, 50, 140); }],
  'isle-tall': [1000, 1250, 0.82, 7, function (B, K) { K.look(K.town('Cerulean City'), 1.5, -45, 285, 30); K.ship(65, -165, 160); K.fall(1, 30001, -170, -70, 170); K.fall(2, 30002, -65, 5, 110); K.fall(3, 30016, 215, -5, 140); }],
  step1: [640, 360, 0.9, 7, function (B, K) { K.look(K.lawn('Pallet Town', 90, 40), 3, 0, 0, -6); K.stand(1, 30001, 0, 36, 0); [[1, -82, 30, 1], [4, -56, -2, 1], [7, -20, -20, 0], [25, 20, -20, 0], [63, 56, -2, 7], [147, 82, 30, 7]].forEach(function (q) { K.wild(q[0], q[1], q[2], q[3]); }); }],
  step2: [640, 360, 0.9, 7, function (B, K) { K.look({ x: 4900, y: 7150 }, 1.5, -45, 0, 0); K.ship(78, -56, 160); K.fall(1, 30001, -104, 30, 150); K.fall(2, 30002, -42, 82, 90); K.fall(3, 30016, -166, -34, 220); }],
  step3: [640, 360, 0.9, 7, function (B, K) { K.look(K.grass(), 3, 0, -14, -2); const t = K.stand(1, 30001, -58, 26, 2), w = K.wild(25, 34, 10, 7); K.ball(t, w, 0.55); }],
  step4: [640, 360, 0.9, 7, function (B, K) { K.look(K.lawn('Pallet Town', 90, 20), 3, 0, 0, -6); K.storm(-34); K.stand(1, 30001, 8, 22, 2); K.wild(25, 46, 24, 2); }]
};

// In the page: the match stands still, and these put things on it. Places are world px from the middle of the picture, as it is turned; rows are the sheets'
// eight directions (0 down, 2 right, 4 up, 6 left).
function kit() {
  const CUT = {}, wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }; let B, M;
  const at = function (dx, dy) { const c = Math.cos(B.ca), s = Math.sin(B.ca); return { x: B.camX + c * dx + s * dy, y: B.camY - s * dx + c * dy }; };
  const row = function (r) { return STK.rowFor(r, -B.ca); };
  const draw = function () { brMark(B); try { brRender(B); } catch (e) { if (e !== CUT) throw e; } };
  const K = {
    start: async function (n) {
      st.stk = true; st.shake = st.snd = st.mus = false; brSeedQ = n; brStart(); cancelAnimationFrame(raf); B = BR; M = B.map; while (!artImg(ATL_URL)) await wait(50);
      brPickStarter(B, 0); B.ph = 'play'; B.self.sky = 1; B.ship.x = B.ship.y = -9999; B.zone.phase = 0; B.t = 600; document.querySelectorAll('#battle > :not(#cv), #brload').forEach(function (e) { e.style.display = 'none'; });
      brLabK = function () { throw CUT; }; /* the names and everything drawn over the world come after this */ resize();
    },
    look: function (p, zoom, deg, dx, dy) { // the camera at (dx, dy) from the place p, with nobody around
      if (!p) throw new Error('that place is not on this island'); B.camX = p.x; B.camY = p.y; B.zoom = zoom; brZoom = function () { return zoom; }; B.ca = B.caT = B.sa = deg * Math.PI / 180; const q = at(dx, dy), far = Math.hypot(vw, vh) / zoom; B.camX = q.x; B.camY = q.y;
      B.wilds.forEach(function (w) { if (Math.hypot(w.poke.x - q.x, w.poke.y - q.y) < far) { w.alive = false; w.poke.hp = w.poke.faintT = 0; } }); brWildSweep(B); B.mnts.forEach(function (W) { if (Math.hypot(W.x - q.x, W.y - q.y) < far) W.away = true; }); B.birds.length = 0;
    },
    town: function (name) { return M.towns.find(function (t) { return t.name === name; }); },
    lawn: function (name, w, h) { const T = K.town(name); for (let k = 0; k < 6000; k++) { const a = k * 2.39996, d = 2600 * Math.sqrt(k / 6000), x = Math.round(T.x + Math.cos(a) * d), y = Math.round(T.y + Math.sin(a) * d); let ok = true; // the first open lawn round a town, w by h to each side
      for (let i = -w; i <= w && ok; i += 12) for (let j = -h; j <= h && ok; j += 12) ok = brOpen(M, x + i, y + j) && islTerAt(M, x + i, y + j) === TT.GRASS; if (ok) return { x: x, y: y }; } return null; },
    grass: function () { const H = B.hab.tall; for (let i = 0; i < H.length; i += 37) { const x = H[i] % ISL_N * 8, y = Math.floor(H[i] / ISL_N) * 8; if (brOpen(M, x, y) && brOpen(M, x - 60, y + 20)) return { x: x, y: y }; } return null; }, // long grass with room beside it
    ship: function (dx, dy, deg) { const S = B.ship, q = at(dx, dy + BR_SHIP_Z); S.x = q.x; S.y = q.y; S.a = deg * Math.PI / 180 - B.ca; S.t = 700; },
    stand: function (i, dex, dx, dy, r) { const t = B.tr[i], q = at(dx, dy); t.dex = dex; t.sky = t.vx = t.vy = 0; t.x = q.x; t.y = q.y; t.dir = row(r); t.poke = null; t.party = []; if (B.all.indexOf(t) < 0) B.all.push(t); return t; },
    fall: function (i, dex, dx, dy, z) { const t = K.stand(i, dex, dx, dy + z, 0); t.sky = 2; t.z = z; t.fT = 120; B.all.splice(B.all.indexOf(t), 1); return t; }, // under a parachute, z above the ground
    wild: function (dex, dx, dy, r) { const q = at(dx, dy), w = brWild(B, dex, 5, q.x, q.y, false, false), P = w.poke; P.nap = P.shiny = w.shiny = w.cocoon = 0; P.row = row(r); return w; },
    ball: function (t, w, k) { const P = w.poke, T = 20, x = t.x + (P.x - t.x) * k, y = t.y + (P.y - t.y) * k; B.balls.push({ id: 'poke', own: t, x0: t.x, y0: t.y, x1: P.x, y1: P.y, t: Math.round(T * k), T: T, x: x, y: y, z: 40, spin: 1, tw: w, un: 0 }); },
    storm: function (dx) { const Z = B.zone, r = 900, q = at(dx + r, 40); Z.phase = 3; Z.state = 'shrink'; Z.closing = true; Z.r = r; Z.cx = Z.tcx = q.x; Z.cy = Z.tcy = q.y; Z.targetR = 300; }, // its wall dx from the middle, blowing in from the left
    shoot: async function (quality) { // everything in: the ground, the art, the sprites; then the picture
      const r = Math.hypot(vw, vh) / 2 / B.zoom + 60, C = ISL_CH, in1 = function (v) { return Math.max(0, Math.min(ISL_NCH - 1, Math.floor(v / C))); };
      for (let j = in1(B.camY - r); j <= in1(B.camY + r); j++) for (let i = in1(B.camX - r); i <= in1(B.camX + r); i++) { const k = j * ISL_NCH + i; if (!M.chunks[k] || !M.chunks[k].art) M.chunks[k] = islBakeChunk(M, i, j); }
      const need = B.wilds.filter(function (w) { return Math.hypot(w.poke.x - B.camX, w.poke.y - B.camY) < r; }).map(function (w) { return w.dex; }).concat(B.tr.slice(1, 4).map(function (t) { return t.dex; }));
      for (let k = 0; k < 400 && !need.every(function (d) { return scGet(d, true); }); k++) await wait(50); const none = need.filter(function (d) { return !scGet(d); }); if (none.length) throw new Error('no sprites for ' + none.join());
      for (let k = 0; k < 8; k++) { draw(); await wait(60); } draw(); return document.getElementById('cv').toDataURL('image/webp', quality);
    }
  };
  window.KIT = K;
}

(async function () {
  const a = process.argv.slice(2), k = a.indexOf('--keep'), keep = k >= 0 ? path.resolve(a.splice(k, 2)[1]) : null, all = Object.keys(SCENES).concat('share'), odd = a.filter(function (n) { return all.indexOf(n) < 0; });
  if (odd.length) { console.error('Not a picture: ' + odd.join(' ') + '. There are ' + all.join(', ')); process.exit(1); }
  const chromium = require('playwright').chromium, server = await listen(0), browser = await chromium.launch({ args: process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : [] }), base = 'http://127.0.0.1:' + server.port + '/'; fs.mkdirSync(OUT, { recursive: true });
  const fetched = function (u) { // a sprite from the internet, or from the folder it was kept in
    const f = keep && path.join(keep, SPRITES.exec(u)[1]); if (f && fs.existsSync(f)) return fs.readFileSync(f);
    let d; try { d = cp.execFileSync('curl', ['-fsSL', '--max-time', '30', u], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } if (f) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); } return d;
  };
  const open = async function (w, h) {
    const p = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); p.on('pageerror', function (e) { console.log('     an error in the page: ' + e.message); });
    await p.route(function (u) { return u.hostname !== '127.0.0.1'; }, function (r) { const u = r.request().url(), d = SPRITES.test(u) && u.indexOf('..') < 0 ? fetched(u) : null; if (!d) return r.fulfill({ status: 404, body: '' }); return r.fulfill({ body: d, contentType: /\.xml$/.test(u) ? 'text/xml' : 'image/png', headers: { 'access-control-allow-origin': '*' } }); });
    await p.goto(base + '?sw=0&cry=none/&mv=none/&sd=none/'); await p.waitForFunction(function () { return !document.body.classList.contains('boot'); }); return p;
  };
  const save = function (f, d) { fs.writeFileSync(path.join(OUT, f), d); console.log(f + '  ' + Math.round(d.length / 1024) + ' KB'); };
  for (const n of Object.keys(SCENES)) { if (a.length && a.indexOf(n) < 0) continue; const s = SCENES[n], p = await open(s[0], s[1]);
    await p.evaluate('(' + kit + ')()'); const u = await p.evaluate('KIT.start(' + s[3] + ').then(function () { (' + s[4] + ')(BR, KIT); return KIT.shoot(' + s[2] + '); })'); save(n + '.webp', Buffer.from(u.split(',')[1], 'base64')); await p.close(); }
  if (!a.length || a.indexOf('share') >= 0) { const p = await open(1200, 1050); /* (the top is 60 % of the window's height) */ await p.addStyleTag({ content: '#bar,#hero button{display:none!important}#hero{height:630px!important}' }); await p.waitForFunction(function () { const i = document.querySelector('#art img'); return i.complete && i.naturalWidth; }); await p.waitForTimeout(300);
    save('share.jpg', await p.locator('#hero').screenshot({ type: 'jpeg', quality: 86 })); }
  await browser.close(); server.close();
})().catch(function (e) { console.error(e); process.exit(1); });
