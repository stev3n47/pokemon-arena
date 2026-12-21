// Pokémon Arena's service worker (since 1.78.0): once the game has been opened online, it starts and plays offline.
// Registered by index.html over https only (or with ?sw=1 to try it on a local server; ?sw=0 leaves it out).
// The game keeps its own downloads (sprites, cries, effect pictures: getAsset's cache, 30 days), so this worker only
// keeps what that does not: the page itself, its code and the effects library's .wasm, the manifest and icons.
// They go network first, so a new version is never held back; the saved copy is only for when the network fails.
// To switch it off for everyone, publish a sw.js that only calls self.registration.unregister().
'use strict';
const CORE = 'pa-core-1';
const PRE = ['index.html', 'manifest.webmanifest', 'assets/icons/icon-32.png', 'assets/icons/icon-180.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CORE).then(function (c) { return Promise.all(PRE.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () { }); })); }).then(function () { return self.skipWaiting(); }));
});
const GONE = /\/js\/hd2d\.js$|\/assets\/vendor\/three\//; // (since 1.106.0) the 3D view's code, taken out of the game: a saved copy goes
self.addEventListener('activate', function (e) { // only this worker's own older caches go: never the game's (pokemon-arena-assets-...)
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('pa-') === 0 && k !== CORE; }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return caches.open(CORE).then(function (c) { return c.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return GONE.test(new URL(k.url).pathname); }).map(function (k) { return c.delete(k); })); }); }).catch(function () { }); })
    .then(function () { return self.clients.claim(); }));
});

const PAGE = new URL('index.html', self.registration.scope).href; // the game's page, saved once whatever its address (./, index.html, ?seed=...)
function page(u) { const a = u.origin + u.pathname; return a === PAGE || a === self.registration.scope; }
function keep(res) { return res && res.status === 200 && res.type === 'basic' && !res.redirected; }
function code(u) { return /\.(m?js|wasm|webmanifest)$/.test(u.pathname); }
function mine(req, u) { return req.destination !== '' || code(u); } // the page, code, styles, icons: a fetch() of anything else is the game's own download, which it keeps itself
function same(a, b) { const h = function (r, k) { return r.headers.get(k) || ''; }; return !!a && (h(a, 'etag') || h(a, 'last-modified')) !== '' && h(a, 'etag') === h(b, 'etag') && h(a, 'last-modified') === h(b, 'last-modified') && h(a, 'content-length') === h(b, 'content-length'); } // (the saved copy is this file already: not written again)
function save(req, res) {
  const u = new URL(req.url); if (GONE.test(u.pathname)) return Promise.resolve(); if (page(u)) req = new Request(PAGE); // (since 1.108.0) the 3D view's code, asked for by a page from before 1.106.0 still open: passed on, not saved again
  return caches.open(CORE).then(function (c) {
    return c.match(req).then(function (m) { if (!same(m, res)) return c.put(req, res); }).then(function () {
      if (!u.search || page(u)) return; // a file with ?v= keeps only its newest version
      return c.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { const q = new URL(k.url); return q.pathname === u.pathname && q.href !== u.href; }).map(function (k) { return c.delete(k); })); });
    });
  }).catch(function () { });
}
function saved(req) {
  return caches.open(CORE).then(function (c) {
    if (page(new URL(req.url))) return c.match(PAGE);
    return c.match(req); // (exactly this version: since 1.90.0 an older ?v= copy is no longer handed to a newer page, whose code it may not fit)
  });
}
self.addEventListener('fetch', function (e) {
  const req = e.request; if (req.method !== 'GET' || req.headers.has('range')) return;
  const u = new URL(req.url); if (u.origin !== self.location.origin || !mine(req, u)) return; // other hosts, and the game's own downloads: as without this worker
  e.respondWith(fetch(req).then(function (res) {
    if (keep(res)) { const cp = res.clone(); e.waitUntil(save(req, cp)); }
    return res;
  }, function (err) { return saved(req).then(function (m) { if (m) return m; throw err; }); }));
});
// The first visit loads before this worker answers for it: the page then sends the list of its code and pictures to save.
self.addEventListener('message', function (e) {
  const d = e.data; if (!d || d.k !== 'warm' || !Array.isArray(d.urls)) return;
  e.waitUntil(caches.open(CORE).then(function (c) {
    return d.urls.slice(0, 500).reduce(function (p, s) {
      return p.then(function () {
        let u; try { u = new URL(s, self.location.href); } catch { return; }
        if (u.origin !== self.location.origin || page(u) || GONE.test(u.pathname)) return; // (the page itself was saved on install; since 1.108.0 the 3D view's code, taken out in 1.106.0, is not saved again)
        return c.match(u.href).then(function (m) { if (m) return; return fetch(u.href).then(function (res) { if (keep(res)) return c.put(u.href, res); }).catch(function () { }); });
      });
    }, Promise.resolve());
  }));
});
