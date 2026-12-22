// The game in a real browser, as people use it: with a mouse and keys, with a finger, with a friend, and without a connection.
//
//   node tests/browser.js                      all four, two at a time
//   node tests/browser.js phone                only this one: desk, phone, room, offline
//   node tests/browser.js phone --shots out    and a picture of every step in the folder out
//
// It needs Playwright, and says SKIP without it:  npm install --no-save playwright && npx playwright install chromium
// Nothing comes from the internet: server.js gives the game, drawn stand-ins for the Pokémon, and brings rooms together. What fails here fails for players.
'use strict';
const fs = require('fs'), path = require('path'), listen = require('./server.js').listen;
let PW = null; try { PW = require('playwright'); } catch { /* skipped below */ }
const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
const FLAGS = ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--no-proxy-server', '--disable-features=WebRtcHideLocalIpsWithMdns'].concat(process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : []);
const SIZES = { desk: { viewport: { width: 1280, height: 720 } }, phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, land: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };

async function test(name, shots) {
  const T0 = Date.now(), server = await listen(0), browser = await PW.chromium.launch({ args: FLAGS }), wrong = [], base = 'http://127.0.0.1:' + server.port + '/';
  const T = { server: server, n: 0, ok: function (yes, what) { T.n++; if (!yes) wrong.push(what); return yes; } };
  // a page of its own, with its own storage, as if on another machine
  T.open = async function (size, query, save) {
    const c = await browser.newContext(SIZES[size]), p = await c.newPage(); await c.addInitScript(function (s) { try { if (!localStorage.getItem('pokemon-royale-v1')) localStorage.setItem('pokemon-royale-v1', JSON.stringify(s)); } catch { /* storage is off */ } }, Object.assign({ snd: false, mus: false }, save));
    p.on('pageerror', function (e) { wrong.push('an error: ' + String(e.stack || e).split('\n').slice(0, 3).join(' | ')); });
    p.on('console', function (m) { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) wrong.push('on the console: ' + m.text().slice(0, 300)); });
    await p.goto(base + '?sc=stand-in/&cry=none/&mv=none/&mfx=none/&sd=none/&peer=127.0.0.1:' + server.port + '/peer' + (query || '')); await T.ready(p); return p;
  };
  T.until = async function (p, what, f, a, secs) { try { await p.waitForFunction(f, a === undefined ? null : a, { timeout: (secs || 40) * 1000, polling: 50 }); T.n++; return true; } catch { throw new Error('waited in vain for: ' + what); } };
  T.ready = function (p) { return T.until(p, 'the start screen', function () { return !document.body.classList.contains('boot'); }); };
  T.shot = async function (p, what) { if (shots) { fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, name + '_' + what + '.png') }); } };
  // presses something the game draws on its canvas, by a word in what it does
  T.press = async function (p, word, touch) {
    const q = await p.evaluate(function (w) { const u = BR && BR.ui.find(function (e) { return String(e.f).indexOf(w) >= 0; }); return u ? [u.x + u.w / 2, u.y + u.h / 2] : null; }, word); if (!q) throw new Error('nothing on the screen does ' + word);
    if (touch) await p.touchscreen.tap(q[0], q[1]); else await p.mouse.click(q[0], q[1]);
  };
  T.fits = async function (p, what) { // nothing sticks out of the page, and nothing in it is pushed sideways except what scrolls by itself
    const d = await p.evaluate(function () { return [document.documentElement.scrollWidth - innerWidth].concat([].filter.call(document.querySelectorAll('#menu, #menu *'), function (e) { return e.scrollLeft && getComputedStyle(e).overflowX === 'hidden'; }).map(function (e) { return e.id || e.className || e.tagName; })); });
    T.ok(d[0] <= 0, what + ': the page is ' + d[0] + ' px too wide'); T.ok(d.length === 1, what + ': pushed sideways: ' + d.slice(1).join());
  };
  T.match = function (p, n) { return p.evaluate(function (k) { brSeedQ = k; }, n); }; // the next match is this one, so that every run is the same
  // from the choice of a partner to the ground
  T.land = async function (p, touch) {
    await T.until(p, 'the choice of a partner', function () { return BR && BR.ph === 'pick' && BR.t > 30; }); await T.shot(p, 'pick'); if (touch) await T.press(p, 'brPickStarter', true); else await p.keyboard.press('1');
    await T.until(p, 'the airship', function () { return BR.ph !== 'pick' && BR.self.party.length === 1 && BR.ship && BR.ship.t > 200 && brOpen(BR.map, BR.self.x, BR.self.y); }); await T.shot(p, 'airship');
    if (touch) { const v = p.viewportSize(); await p.touchscreen.tap(v.width / 2, v.height * 0.4); } else await p.keyboard.press('Space');
    await T.until(p, 'the jump', function () { return BR.self.sky === 2 || !BR.self.sky; }); await T.until(p, 'the landing', function () { return !BR.self.sky && BR.self.poke; }); await sleep(400);
  };
  const where = function (p) { return p.evaluate(function () { return [BR.self.x, BR.self.y]; }); };
  T.moves = async function (p, how, go) { // the trainer walks, one way or another (a tree or a wall can be in the way)
    let most = 0; for (let k = 0; k < 4 && most < 60; k++) { const a = await where(p); await go(k); const b = await where(p); most = Math.max(most, Math.hypot(a[0] - b[0], a[1] - b[1])); } T.ok(most >= 60, how + ' moves the trainer by only ' + Math.round(most));
  };
  T.pictures = async function (p) { const bad = await p.evaluate(function () { return [].filter.call(document.images, function (i) { return i.src.indexOf(location.origin) === 0 && i.src.indexOf('/none/') < 0 && i.complete && !i.naturalWidth; }).map(function (i) { return i.src; }); }); T.ok(!bad.length, 'pictures that do not show: ' + bad.slice(0, 4).join(' ')); };

  try { await PARTS[name](T); } catch (e) { wrong.push(String(e.message || e).split('\n')[0]); }
  if (server.missing.length) wrong.push('files that are not there: ' + Array.from(new Set(server.missing)).slice(0, 8).join(' '));
  await browser.close().catch(function () { }); server.close();
  console.log((wrong.length ? 'FAIL ' : 'PASS ') + 'browser ' + name + ': ' + T.n + ' checks (' + ((Date.now() - T0) / 1000).toFixed(0) + ' s)'); wrong.slice(0, 8).forEach(function (w) { console.log('     ' + w); }); return !wrong.length;
}

const PARTS = {
  // a computer: the start screen, then a match with keys and mouse
  desk: async function (T) {
    const p = await T.open('desk'), cards = function () { return p.locator('#grid > :not(.hid)').count(); }; await T.fits(p, 'at 1280'); await T.shot(p, 'start');
    T.ok(await p.evaluate(function () { return document.title === SITE.name; }), 'the title is not the name'); T.ok(await cards() === 150, 'the field guide shows ' + await cards() + ' Pokémon'); // (all of the first 151 but Ditto)
    await p.fill('#q', 'charma'); T.ok(await cards() === 1, 'searching for charma finds ' + await cards()); await p.locator('#grid > :not(.hid)').first().click(); await T.until(p, "a Pokémon's page", function () { return document.querySelector('#detail.open') && /Charmander/.test(document.getElementById('dbox').textContent); }); await sleep(300); await T.shot(p, 'guide');
    await p.keyboard.press('Escape'); await T.until(p, 'its page closes', function () { return !document.querySelector('.sheet.open'); }); await p.fill('#q', '');
    for (const b of [['gear', 'settings'], ['helpq', 'how']]) { await p.click('#' + b[0]); await T.until(p, 'the sheet ' + b[1], function (id) { return document.getElementById(id).classList.contains('open'); }, b[1]); await sleep(300); await T.fits(p, b[1]); await T.shot(p, b[1]); await p.keyboard.press('Escape'); await T.until(p, 'it closes', function () { return !document.querySelector('.sheet.open'); }); }
    await T.pictures(p); await T.match(p, 151); await p.click('#brgo'); await T.land(p, false); await T.shot(p, 'landed');
    await T.moves(p, 'a key', async function (k) { const key = 'dsaw'.charAt(k); await p.keyboard.down(key); await sleep(900); await p.keyboard.up(key); });
    await p.mouse.move(900, 300); await p.mouse.down(); const hit = await p.waitForFunction(function () { return BR.self.poke && BR.self.poke.cds.some(function (c) { return c > 0; }); }, null, { timeout: 10000, polling: 20 }).catch(function () { return null; }); await p.mouse.up(); T.ok(hit, 'a click does not attack'); await T.shot(p, 'attack');
    for (const s of [['b', 'bag'], ['n', 'map'], ['Tab', 'mon']]) { await p.keyboard.press(s[0]); await T.until(p, 'the screen that ' + s[0] + ' opens', function (t) { return BR.mgr && BR.mgr.tab === t; }, s[1]); await sleep(250); await T.shot(p, s[1]); await p.keyboard.press('Escape'); await T.until(p, 'it closes', function () { return !BR.mgr; }); }
    await p.keyboard.press('Escape'); await T.until(p, 'the pause card', function () { return paused; }); const t = await p.evaluate(function () { return BR.t; }); await sleep(400); T.ok(await p.evaluate(function () { return BR.t; }) === t, 'the match goes on while it is paused'); await T.shot(p, 'pause');
    await p.click('#quit'); await p.click('#quit'); await T.until(p, 'the start screen again', function () { return !BR && !document.getElementById('menu').classList.contains('hid'); });
    T.ok(await p.evaluate(function () { return st.br.n === 1 && !document.getElementById('rec').classList.contains('hid'); }), 'the match is not in the record'); await T.shot(p, 'after');
  },

  // a phone: every width without a sideways scroll, then a match with a finger, held upright and then sideways
  phone: async function (T) {
    const p = await T.open('phone'); await T.shot(p, 'start'); for (const w of [320, 360, 390, 430]) { await p.setViewportSize({ width: w, height: 700 }); await sleep(120); await T.fits(p, 'at ' + w); } await p.setViewportSize({ width: 390, height: 844 });
    T.ok(await p.evaluate(function () { const r = document.getElementById('brgo').getBoundingClientRect(); return r.top > 0 && r.bottom <= innerHeight; }), 'PLAY is not on the first screen'); await T.pictures(p);
    await p.locator('#grid > :not(.hid)').nth(24).tap(); await T.until(p, "a Pokémon's page", function () { return document.querySelector('#detail.open'); }); await sleep(300); await T.fits(p, "a Pokémon's page"); await T.shot(p, 'guide'); await p.goBack(); await T.until(p, 'Back closes it', function () { return !document.querySelector('.sheet.open'); });
    await T.match(p, 152); await p.tap('#brgo'); await T.land(p, true); await T.shot(p, 'landed'); const cdp = await p.context().newCDPSession(p);
    const stick = async function (k) { // a thumb on the stick, pushed one way and held
      const b = await p.locator('#stick').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2, d = [[1, 0], [0, 1], [-1, 0], [0, -1]][k], at = function (type, r) { return cdp.send('Input.dispatchTouchEvent', { type: type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + d[0] * r, y: y + d[1] * r, id: 1 }] }); };
      await at('touchStart', 2); await at('touchMove', 20); await at('touchMove', 46); await sleep(900); await at('touchEnd', 0);
    };
    await T.moves(p, 'the stick', stick); await p.tap('#dodge'); T.ok(await p.waitForFunction(function () { return BR.self.rollT > 0; }, null, { timeout: 5000, polling: 10 }).catch(function () { return null; }), 'DODGE does not roll');
    await sleep(600); await p.tap('#m0'); T.ok(await p.waitForFunction(function () { return BR.self.poke && BR.self.poke.cds[0] > 0; }, null, { timeout: 8000, polling: 20 }).catch(function () { return null; }), 'the first move does nothing'); await T.shot(p, 'attack');
    await T.press(p, "'bag'", true); await T.until(p, 'the bag', function () { return BR.mgr && BR.mgr.tab === 'bag'; }); await sleep(250); await T.shot(p, 'bag'); await p.evaluate(function () { brMgrClose(BR); });
    await p.setViewportSize({ width: 844, height: 390 }); await sleep(500); await T.moves(p, 'the stick, held sideways,', stick); await T.shot(p, 'sideways'); await p.setViewportSize({ width: 390, height: 844 }); await sleep(300);
    await p.tap('#pz'); await T.until(p, 'the pause card', function () { return paused; }); await T.shot(p, 'pause'); await p.tap('#quit'); await p.tap('#quit'); await T.until(p, 'the start screen again', function () { return !BR && !document.getElementById('menu').classList.contains('hid'); }); await T.fits(p, 'after a match');
  },

  // two people in one room: the code, the start, one island, one of them leaves
  room: async function (T) {
    const A = await T.open('desk', '', { nick: 'Ann' }), B = await T.open('phone', '', { nick: 'Ben' }), IN = function () { return ROOM && ROOM.in; };
    await A.click('#rmb'); await A.click('#rmhostb'); await T.until(A, 'a room', IN); const code = await A.evaluate(function () { return ROOM.code; }); T.ok(/^[A-Z2-9]{5}$/.test(code), 'the code is ' + code);
    await B.tap('#rmb'); await B.fill('#rmcode', code.toLowerCase()); await B.tap('#rmjoinb'); await T.until(B, 'the guest is in', IN); await T.until(A, 'the host sees the guest', function () { return document.querySelectorAll('#rmlist li').length === 2; }); await sleep(300); await T.shot(A, 'host'); await T.shot(B, 'guest');
    await A.click('#rmgo'); for (const p of [A, B]) await T.until(p, 'the match', function () { return BR && BR.ph === 'pick' && BR.t > 30; }); await A.keyboard.press('2'); await T.press(B, 'brPickStarter', true); for (const p of [A, B]) await T.until(p, 'both on the airship', function () { return BR.ph !== 'pick'; });
    const S = [await A.evaluate(function () { return [BR.seed, BR.nt.length, BR.map.towns.map(function (t) { return Math.round(t.x); }).join()].join(' '); }), await B.evaluate(function () { return [BR.seed, BR.nt.length, BR.map.towns.map(function (t) { return Math.round(t.x); }).join()].join(' '); })]; T.ok(S[0] === S[1], 'they are not on the same island');
    await T.until(A, 'land below', function () { return BR.ship && BR.ship.t > 200 && brOpen(BR.map, BR.self.x, BR.self.y); }); await A.keyboard.press('Space'); await T.until(A, 'the host lands', function () { return !BR.self.sky; }); await A.keyboard.down('d'); await sleep(700); await A.keyboard.up('d'); await sleep(1200);
    const h = await A.evaluate(function () { return [BR.self.x, BR.self.y]; }), g = await B.evaluate(function () { const t = BR.nt[0]; return [t.x, t.y, t.sky || 0]; }); T.ok(!g[2] && Math.hypot(h[0] - g[0], h[1] - g[1]) < 80, 'the guest sees the host ' + Math.round(Math.hypot(h[0] - g[0], h[1] - g[1])) + ' px from where they stand'); await T.shot(A, 'host_on_land'); await T.shot(B, 'guest_in_the_air');
    T.ok(await A.evaluate(function () { return !RN.lost && RN.errs === undefined || !RN.errs; }), 'the host skipped messages'); const t = await A.evaluate(function () { return BR.t; });
    await B.tap('#pz'); await T.until(B, "the guest's pause card", function () { return paused || !document.getElementById('paused').classList.contains('hid'); }); await B.tap('#quit'); await B.tap('#quit').catch(function () { }); await T.until(B, 'the guest is out of the match', function () { return !BR; }); await sleep(800);
    T.ok(await A.evaluate(function () { return !!BR && !BR.won && BR.t; }) > t, 'the match does not go on without the guest'); await A.close(); await sleep(300);
  },

  // once opened, it starts and plays without a connection
  offline: async function (T) {
    const p = await T.open('phone', '&sw=1&seed=153'), all = function () { return p.evaluate(async function () { let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length; return n; }); };
    await T.until(p, 'the service worker', function () { return navigator.serviceWorker.controller; });
    await T.until(p, 'the match that the link names', function () { return document.querySelector('#brset.open') && document.getElementById('brsn').value === '153'; }); await sleep(300); await T.shot(p, 'link'); await p.tap('#brsgo'); await T.land(p, true); await p.evaluate(function () { brQuit(); }); let n = 0; for (let k = 0; k < 20; k++) { const m = await all(); if (m && m === n) break; n = m; await sleep(700); } T.ok(n > 50, 'only ' + n + ' files are kept');
    T.server.drop(true); await p.reload(); await T.ready(p); T.ok(await p.evaluate(function () { return !window.partMissing; }), 'a part of the game is missing without a connection'); await sleep(500); await T.shot(p, 'start'); await T.pictures(p);
    await p.tap('#brsgo'); await T.land(p, true); await T.shot(p, 'landed'); T.ok(await p.evaluate(function () { return !!(BR.self.poke && SC[BR.self.poke.dex] && BR.map); }), 'the partner has no picture'); await p.evaluate(function () { brQuit(); }); await sleep(600); // (leaving a match goes one step back in the browser's history: a reload at the same moment would be called off)
    T.server.drop(false); await p.reload(); await T.ready(p);
  }
};

const args = process.argv.slice(2), at = args.indexOf('--shots'), shots = at >= 0 ? path.resolve(args.splice(at, 2)[1] || 'shots') : '', one = args.filter(function (a) { return PARTS[a]; })[0];
if (!PW) { console.log('SKIP browser: Playwright is not installed (npm install --no-save playwright && npx playwright install chromium)'); process.exit(0); }
else if (one) test(one, shots).then(function (ok) { process.exit(ok ? 0 : 1); }, function (e) { console.log('FAIL browser ' + one + ': ' + (e.stack || e)); process.exit(1); });
else require('./many.js')(__filename, Object.keys(PARTS), shots ? ['--shots', shots] : [], 2);
