'use strict';
// Core: every download (getAsset, kept 30 days), the service worker, and the art atlas.

// ===== ASSETS: every download goes through getAsset =====
// GitHub only lets a browser keep a file for 5 minutes, so files are also kept in the page's own Cache Storage for 30 days:
// a visitor downloads each file once instead of on every visit. A rate limit (429) or a dropped connection pauses all
// downloads and retries with a growing wait, so a busy moment delays art instead of losing it; a 404 fails at once.
const ASSET_CACHE = SITE.cache, ASSET_TTL = 30 * 864e5, ART_TAG = {}; // ART_TAG: a file of our own with a version of its own (its ?v=), by its name
let assetCacheP = null, netPause = 0, netBack = 0, netOk = false, netWarned = false, netFails = 0; const inflight = {}; // netOk: a remote file has come in this session (a game file's success no longer resets the remote backoff: since 1.75.0)
function assetCache() { if (!assetCacheP) assetCacheP = Promise.resolve().then(function () { return window.caches && window.isSecureContext ? caches.open(ASSET_CACHE) : null; }).catch(function () { return null; }); return assetCacheP; }
function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function assetPrune() { // a while after the page opens: drop stored copies of an older version of our own files, and anything unused for two months
  assetCache().then(function (c) { if (!c) return; return c.keys().then(function (ks) { ks.forEach(function (rq) { const u = rq.url, m = u.match(/\?v=\d+$/), want = ART_TAG[u.replace(/^.*\/|\?.*$/g, '')] || ART_V;
    if (u.indexOf(location.origin) === 0 && ((m && m[0] !== want) || /\/assets\/models\//.test(u))) { c.delete(rq); return; } // (since 1.108.0 also the 3D view's models, which 1.101.0 to 1.105.0 kept here: taken out in 1.106.0)
    c.match(rq).then(function (r) { if (r && Date.now() - (+r.headers.get('x-t') || 0) > 2 * ASSET_TTL) c.delete(rq); }); }); }); }).catch(function () { });
}
setTimeout(assetPrune, 9000);
function netLocal(url) { return !/^[a-z][a-z0-9+.-]*:/i.test(url) || url.indexOf(location.origin + '/') === 0; } // the game's own files: never held up by a remote host's backoff
function netFetch(url, tries) {
  const loc = netLocal(url), d = loc ? 0 : netPause - Date.now(); if (d > 0) return wait(d).then(function () { return netFetch(url, tries); });
  const ac = !loc && window.AbortController ? new AbortController() : null, tm = ac ? setTimeout(function () { ac.abort(); }, 15000) : 0; // (since 1.75.0) a remote host that never answers (a network that drops it) fails after 15 s, as a refusal does, instead of holding a loading slot for good; only until it answers, so a slow download is not cut off
  return fetch(url, ac ? { signal: ac.signal } : undefined).then(function (r) { clearTimeout(tm); if (r.ok) { if (!loc) { netBack = 0; netOk = true; netFails = 0; } return r; } const e = new Error('HTTP ' + r.status); e.missing = r.status === 404 || r.status === 410; throw e; }).catch(function (e) {
    clearTimeout(tm);
    if (e.missing || (tries | 0) >= 5) throw e;
    if (loc) return wait(1500 * ((tries | 0) + 1)).then(function () { return netFetch(url, (tries | 0) + 1); });
    if (Date.now() >= netPause) { netBack = Math.min(240000, netBack ? netBack * 2 : 15000); netPause = Date.now() + netBack; }
    if ((!netOk && ++netFails >= 3) || netBack >= 30000) netWarn(); // (since 1.75.0) the picture host failing from the start, or twice running: say so once (from the start, since 1.90.0, three downloads in a row: one dropped connection said it at once)
    return netFetch(url, (tries | 0) + 1);
  });
}
function getAsset(url) {
  let p = inflight[url];
  if (!p) {
    p = inflight[url] = assetCache().then(function (c) {
      return (c ? c.match(url).catch(function () { }) : Promise.resolve()).then(function (hit) {
        if (hit && Date.now() - (+hit.headers.get('x-t') || 0) < ASSET_TTL) return hit;
        return netFetch(url).then(function (r) {
          if (!c) return r;
          return r.blob().then(function (b) { const res = new Response(b, { headers: { 'content-type': r.headers.get('content-type') || '', 'x-t': String(Date.now()) } }); c.put(url, res.clone()).catch(function () { }); return res; });
        }, function (e) { if (hit && !e.missing) return hit; throw e; }); // offline or throttled: an expired copy beats nothing
      });
    });
    const clear = function () { delete inflight[url]; }; p.then(clear, clear);
  }
  return p.then(function (r) { return r.clone(); });
}
try { performance.setResourceTimingBufferSize(2000); } catch (e) { } // (the list of what the first visit loaded, for the service worker)
if ('serviceWorker' in navigator && (location.protocol === 'https:' || QS.get('sw') === '1') && QS.get('sw') !== '0') { // since 1.78.0 sw.js keeps what the game has loaded, so once opened online it starts and plays offline (?sw=1 tries it on a local server, ?sw=0 leaves it out)
  navigator.serviceWorker.addEventListener('controllerchange', function () { const t0 = performance.now(), send = function () { const c = navigator.serviceWorker.controller; if (c) try { c.postMessage({ k: 'warm', urls: [location.href].concat(performance.getEntriesByType('resource').filter(function (e) { return e.startTime < t0 && (e.initiatorType !== 'fetch' && e.initiatorType !== 'xmlhttprequest' || /\.(m?js|wasm)(\?|$)/.test(e.name)); }).map(function (e) { return e.name; })) }); } catch (e) { } }; send(); setTimeout(send, 5000); setTimeout(send, 30000); }); // the worker answers from now on: the code and pictures asked for before it did are sent to be saved (the game keeps its own downloads), now and again once the downloads still under way have come in (a file is listed only once it has)
  addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
}
const SD_BASE = QS.get('sd') || 'https://raw.githubusercontent.com/smogon/pokemon-showdown-client/master/play.pokemonshowdown.com/fx/';
const ART_BASE = QS.get('art') || 'assets/', ART_V = '?v=4'; // bump ART_V when the 1v1's assets change so the 30-day cache lets go (a file with a version of its own is in ART_TAG)
const IMGS = {};
function artImg(url) { // the picture once it has arrived, otherwise null (and it is asked for)
  let e = IMGS[url];
  if (!e) {
    e = IMGS[url] = { im: null, cb: [] };
    getAsset(url).then(function (r) { return r.blob(); }).then(function (b) { return createImageBitmap(b); }).then(function (bm) { e.im = bm; e.cb.forEach(function (f) { f(); }); e.cb = null; },
      function (er) { if (!(er && er.missing)) setTimeout(function () { if (IMGS[url] === e) delete IMGS[url]; }, 20000); });
  }
  return e.im;
}
function artWhen(url, f) { const im = artImg(url); if (im) f(); else if (IMGS[url].cb) IMGS[url].cb.push(f); }
function sdImg(n) { return artImg(SD_BASE + n + '.png'); }
const ATL_URL = ART_BASE + 'arena.png' + ART_V, KM_URL = ART_BASE + 'vfx.png' + ART_V, CRIT_URL = ART_BASE + 'critters.png' + ART_V, ITEM_URL = ART_BASE + 'items.png' + ART_V;
const ATL = {"cp_tree1":[0,0,113,139],"cp_tree2":[114,0,96,136],"cp_tree3":[211,0,79,120],"cp_slab":[291,0,96,96],"cp_pillar":[388,0,32,77],"cp_statue":[421,0,37,73],"cp_tablet":[459,0,26,66],"cp_pillar2":[0,140,32,57],"cp_ring":[33,140,55,49],"cp_chest_open":[89,140,32,49],"cp_crate":[122,140,32,46],"cp_bigrock":[155,140,57,42],"cp_bush2":[213,140,47,42],"cp_crate2":[261,140,26,39],"sv_tree1":[288,140,32,38],"sv_tree2":[321,140,32,38],"sv_tree3":[354,140,32,38],"sv_tree4":[387,140,32,38],"cp_lantern":[420,140,22,38],"cp_barrel":[443,140,28,36],"cp_bush3":[472,140,40,35],"cp_vase":[0,198,21,34],"cp_bush1":[22,198,38,32],"cp_st1":[61,198,32,32],"cp_st2":[94,198,32,32],"cp_st3":[127,198,32,32],"cp_st4":[160,198,32,32],"cp_chest":[193,198,32,31],"sv_tree5":[226,198,26,28],"cp_rk2":[253,198,27,27],"cp_bush4":[281,198,27,25],"sv_rk4":[309,198,28,23],"sv_rk3":[338,198,24,22],"cp_rk1":[363,198,27,22],"sv_rk2":[391,198,24,19],"cp_rk3":[416,198,24,19],"cp_rubble":[441,198,31,19],"sv_rk1":[473,198,21,18],"sv_wave":[0,233,224,16],"sv_bush":[225,233,14,14],"sv_fl1":[240,233,14,13],"sv_fl2":[255,233,14,13],"sv_fl3":[270,233,14,13],"sv_fl4":[285,233,14,13],"sv_fl5":[300,233,14,13],"sv_pb1":[315,233,13,12],"sv_pb2":[329,233,13,12],"cp_g4":[343,233,17,11],"cp_g2":[361,233,16,10],"cp_g3":[378,233,15,10],"cp_g1":[394,233,17,9],"hg_tree":[65,250,42,43],"hg_rock":[273,250,30,30],"hg_tuft":[370,250,13,11],"hg_fl1":[304,250,15,16],"hg_fl2":[320,250,15,16],"hg_g_grass":[108,250,32,32],"hg_g_grass2":[336,250,16,16],"hg_g_tall":[353,250,16,16],"hg_g_path":[141,250,32,32],"hg_g_beach":[174,250,32,32],"hg_g_rock":[207,250,32,32],"hg_g_town":[0,250,64,64],"hg_g_sea":[240,250,32,32],"tw_mail":[0,315,14,19],"tw_sign":[15,315,24,18],"tw_lamp":[40,315,8,30],"tw_bench":[49,315,26,14],"tw_plant":[76,315,22,15],"tw_fount":[99,315,44,34],"tw_fw":[144,315,16,14],"tw_fb":[161,315,16,13],"tw_fs":[178,315,16,12],"tw_fh":[195,315,16,14]};
function atl(g, n, x, y, s) { const im = artImg(ATL_URL), q = ATL[n]; if (!im || !q) return false; s = s || (n.charAt(0) === 's' ? 2 : 1); const sn = function (v) { return Math.round(v / 2) * 2; }; g.drawImage(im, q[0], q[1], q[2], q[3], sn(x - q[2] * s / 2), sn(y - q[3] * s), q[2] * s, q[3] * s); return true; } // on the 2-unit grid the floor is shrunk to, so pixels stay whole
