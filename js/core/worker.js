'use strict';
// Core: the service worker: what it saves, and when a saved copy answers. Loaded by the game's sw.js, not by its page.
// sw.js says CORE (the cache it keeps), OWN (how its caches' names begin), PRE (what to save at once) and GONE (code that left the game, or null).
// The game keeps its own downloads (sprites, cries, effect pictures: getAsset's cache, 30 days), so this worker only keeps what that does
// not: the page, the files it is made of (js/, css/), the effects libraries, the manifest and icons.
// They go network first, so a new version is never held back, and the saved copy is for when the network fails. One exception (since 1.128.0):
// when the page is the very one saved, and its files have been seen to be right (SURE), they answer from the saved copy at once: on a shaky
// connection only the page has to come through.
const SCOPE = self.registration.scope, PAGE = new URL('index.html', SCOPE).href; // the game's page, saved once whatever its address (./, index.html, ?seed=...)
const SURE = PAGE + '?sure'; // in the cache once the network has given every file of the saved page a second time, the same as the first
function page(u) { const a = u.origin + u.pathname; return a === PAGE || a === SCOPE; }
function part(u) { return u.search !== '' && (u.href.indexOf(SCOPE + 'js/') === 0 || u.href.indexOf(SCOPE + 'css/') === 0) && !gone(u); } // one of the files the page is made of, named with its version (?v=)
function gone(u) { return !!GONE && GONE.test(u.pathname); }
function keep(res) { return res && res.status === 200 && res.type === 'basic' && !res.redirected; }
function code(u) { return /\.(m?js|css|wasm|webmanifest)$/.test(u.pathname); }
function mine(req, u) { return req.destination !== '' || code(u); } // the page, code, styles, icons: a fetch() of anything else is the game's own download, which it keeps itself
function same(a, b) { const h = function (r, k) { return r.headers.get(k) || ''; }; return !!a && (h(a, 'etag') || h(a, 'last-modified')) !== '' && h(a, 'etag') === h(b, 'etag') && h(a, 'last-modified') === h(b, 'last-modified') && h(a, 'content-length') === h(b, 'content-length'); } // (the saved copy is this file already: not written again)
function drop(c, old) { return c.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return old(new URL(k.url)); }).map(function (k) { return c.delete(k); })); }); }
function saved(req) { return caches.open(CORE).then(function (c) { return c.match(typeof req !== 'string' && page(new URL(req.url)) ? PAGE : req); }); } // (exactly this version: since 1.90.0 an older ?v= copy is no longer handed to a newer page, whose code it may not fit)

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CORE).then(function (c) { return Promise.all(PRE.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () { }); })); })
    .then(function () { return fetch(new Request(PAGE, { cache: 'reload' })).then(function (r) { if (keep(r)) return whole(r); }); }).catch(function () { }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf(OWN) === 0 && k !== CORE; }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return caches.open(CORE).then(function (c) { return drop(c, gone); }).catch(function () { }); })
    .then(function () { return self.clients.claim(); }));
});

// ----- the page and its files -----
let sure = Promise.resolve(false), got = {}; // about the page sent last. sure: its files may answer from the saved copy at once; got: the ones the network has been asked for since
// One of its files from the network, asked for once: the page and the saved copy share the download. res: the answer (take a clone of it; null once it is saved);
// kept: 'same' when the saved copy was right, 'new' when it is saved now, '' when it did not come
function ask(h, req) {
  let f = got[h]; if (f) return f; f = got[h] = { res: fetch(req || h) };
  f.kept = f.res.then(function (r) {
    if (!keep(r)) return ''; const cp = r.clone();
    return caches.open(CORE).then(function (c) { return c.match(h).then(function (m) { return same(m, cp) ? 'same' : c.put(h, cp).then(function () { return 'new'; }); }); });
  }).catch(function () { return ''; });
  f.kept.then(function (k) { if (k) f.res = null; }); return f;
}
// The saved copy of the game is always a whole one (since 1.128.0): first every file the page names, then the page, and only then do the files of
// the version before go. When a file does not come, the version before stays, page and files, and starts offline as it did.
function whole(res) {
  const pg = res.clone();
  return Promise.all([caches.open(CORE), res.text()]).then(function (a) {
    const c = a[0], P = []; a[1].replace(/(?:src|href)="((?:js|css)\/[^"]+)"/g, function (m, f) { P.push(new URL(f, PAGE).href); });
    return Promise.all(P.map(function (h) { return ask(h).kept; })).then(function (K) {
      if (K.indexOf('') >= 0) return; return c.match(PAGE).then(function (m) {
        if (same(m, pg)) return K.indexOf('new') < 0 ? c.put(SURE, new Response('')) : null; // (a file that came differently the second time, from a page caught between two versions, is looked at once more)
        return c.delete(SURE).then(function () { return c.put(PAGE, pg); }).then(function () { return drop(c, function (u) { return part(u) && P.indexOf(u.href) < 0; }); });
      });
    });
  }).catch(function () { });
}
function sendPage(e, req) {
  let say; got = {}; sure = new Promise(function (r) { say = r; });
  const old = function () { return saved(req).then(function (m) { say(!!m); return m; }, function () { say(false); }); }; // the saved page, with its saved files
  e.respondWith(fetch(req).then(function (res) {
    if (res.status >= 500) return old().then(function (m) { return m || res; }); // (since 1.128.0) the server is in trouble: the saved copy plays
    if (!keep(res)) { say(false); return res; }
    const cp = res.clone(); e.waitUntil(caches.open(CORE).then(function (c) { return Promise.all([c.match(PAGE), c.match(SURE)]); }).then(function (a) { return same(a[0], cp) && !!a[1]; }).catch(function () { return false; }).then(function (ok) { say(ok); if (!ok) return whole(cp); }));
    return res;
  }, function (err) { return old().then(function (m) { if (m) return m; throw err; }); }));
}
function sendPart(e, req, h) {
  e.respondWith(sure.then(function (ok) { return ok ? saved(h) : null; }).then(function (m) {
    if (m) return m; const f = ask(h, req), old = function (r, err) { return saved(h).then(function (m) { if (m) return m; if (r) return r.clone(); throw err; }); }; e.waitUntil(f.kept);
    return f.res ? f.res.then(function (r) { return r.ok ? r.clone() : old(r); }, function (err) { return old(null, err); }) : saved(h).then(function (m) { return m || fetch(req); });
  }));
}

// ----- everything else -----
function save(req, res) { // a file with ?v= keeps only its newest version
  const u = new URL(req.url); if (gone(u)) return Promise.resolve(); // (since 1.108.0) the 3D view's code, asked for by a page from before 1.106.0 still open: passed on, not saved again
  return caches.open(CORE).then(function (c) {
    return c.match(req).then(function (m) { if (!same(m, res)) return c.put(req, res); }).then(function () {
      if (u.search) return drop(c, function (q) { return q.pathname === u.pathname && q.href !== u.href; });
    });
  }).catch(function () { });
}
self.addEventListener('fetch', function (e) {
  const req = e.request; if (req.method !== 'GET' || req.headers.has('range')) return;
  const u = new URL(req.url); if (u.origin !== self.location.origin || !mine(req, u)) return; // other hosts, and the game's own downloads: as without this worker
  if (page(u)) { sendPage(e, req); return; } if (part(u)) { sendPart(e, req, u.href); return; }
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
        if (u.origin !== self.location.origin || page(u) || part(u) || gone(u)) return; // (the page and its files were saved on install; since 1.108.0 the 3D view's code, taken out in 1.106.0, is not saved again)
        return c.match(u.href).then(function (m) { if (m) return; return fetch(u.href).then(function (res) { if (keep(res)) return c.put(u.href, res); }).catch(function () { }); });
      });
    }, Promise.resolve());
  }));
});
