// The game in node: the page's scripts, run against a stand-in browser that draws nothing and never answers a download.
//
//   const g = require('./load.js').load();
//   g.run('VERSION')      evaluates code among the game's own names (its files are plain scripts: every top-level name can be reached)
//   g.setNow(5000)        what performance.now() says
//   g.ctx.x = [1, 2]      hands a value over: the game sees it as globalThis.x
//
// PAGE=<another index.html> loads another copy of the game, to compare two versions.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const PAGE = path.resolve(process.env.PAGE || path.join(__dirname, '..', 'index.html'));

// the page's scripts in the order they load: its own one (VERSION, SITE), then the files
function source(page) {
  const html = fs.readFileSync(page, 'utf8'), out = [], tag = /<script(?: src="([^"?]+)[^"]*")?>\n?([\s\S]*?)<\/script>/g; let m;
  while ((m = tag.exec(html))) {
    if (m[1]) out.push(fs.readFileSync(path.join(path.dirname(page), m[1]), 'utf8'));
    else if (!/partMissing/.test(m[2])) out.push(m[2]); // (not the page's watch for files that don't arrive)
  }
  return out.join('\n');
}

// ----- the stand-in browser -----
// thing(): something that can be read, written, called and built with new, as deep as anyone likes. It stands for an element, a canvas, a sound.
const NONE = new Set(['firstChild', 'offsetParent', 'then', 'controller', 'activeElement', 'nextElementSibling', 'previousElementSibling']);
const EMPTY = new Set(['textContent', 'innerHTML', 'value', 'id', 'className']), NO = new Set(['matches', 'disabled', 'checked', 'hidden']);
const LISTS = new Set(['querySelectorAll', 'getElementsByTagName', 'getElementsByClassName']);
function classes() {
  const s = new Set();
  return {
    contains: function (c) { return s.has(c); },
    add: function () { for (const c of arguments) s.add(c); },
    remove: function () { for (const c of arguments) s.delete(c); },
    toggle: function (c, on) { if (on === undefined) on = !s.has(c); if (on) s.add(c); else s.delete(c); return on; }
  };
}
function thing() {
  const kept = {};
  return new Proxy(function () { }, {
    get: function (t, k) {
      if (k in kept) return kept[k];
      if (k === Symbol.toPrimitive) return function () { return 0; };
      if (typeof k === 'symbol') return undefined;
      if (k === 'length') return 0;
      if (NONE.has(k)) return null;
      if (NO.has(k)) return false;
      if (EMPTY.has(k)) return '';
      if (LISTS.has(k)) return function () { return []; };
      if (k === 'classList') return (kept.classList = classes());
      if (k === 'dataset' || k === 'style') return (kept[k] = thing());
      if (k === 'closest') return function () { return null; };
      if (k === 'getBoundingClientRect') return function () { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 }; };
      if (k === 'measureText') return function (s) { return { width: String(s).length * 7 }; };
      return thing();
    },
    set: function (t, k, v) { kept[k] = v; return true; },
    apply: function () { return thing(); },
    construct: function () { return thing(); },
    has: function () { return true; }
  });
}
function browser() {
  let now = 0; const byId = {}, doc = thing(), never = function () { return new Promise(function () { }); }, nothing = function () { };
  const watcher = function () { return { observe: nothing, disconnect: nothing }; }, made = function () { return thing(); }, blank = function () { return {}; };
  const store = function () { const m = {}; return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; };
  const document = new Proxy({}, {
    get: function (t, k) {
      if (k === 'getElementById') return function (id) { return byId[id] || (byId[id] = thing()); };
      if (k === 'createElement') return made;
      if (k === 'querySelectorAll') return function () { return []; };
      if (k === 'activeElement') return null;
      if (k === 'hidden') return false;
      if (k === 'visibilityState') return 'visible';
      if (k === 'fonts') return { ready: never(), load: never };
      return doc[k];
    }
  });
  const w = {
    console, Math, JSON, Date, Promise, Map, Set, WeakMap, WeakSet, Array, Object, String, Number, Boolean, RegExp, Error, Symbol, Proxy, Reflect,
    Float32Array, Float64Array, Int16Array, Int32Array, Uint8Array, Uint8ClampedArray, Uint16Array, Uint32Array, ArrayBuffer, DataView,
    URL, URLSearchParams, TextEncoder, TextDecoder, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, atob, btoa,
    document,
    navigator: { onLine: true, userAgent: 'node', maxTouchPoints: 0, hardwareConcurrency: 4, language: 'en', getGamepads: function () { return []; }, vibrate: nothing },
    location: { protocol: 'file:', search: '', pathname: '/index.html', origin: 'null', hash: '', href: 'file:///index.html', reload: nothing },
    localStorage: store(), sessionStorage: store(),
    matchMedia: function (q) { return { matches: false, media: q, addEventListener: nothing, addListener: nothing }; },
    performance: { now: function () { return now; }, setResourceTimingBufferSize: nothing, getEntriesByType: function () { return []; } },
    requestAnimationFrame: function () { return 0; }, cancelAnimationFrame: nothing, setTimeout: function () { return 0; }, clearTimeout: nothing, setInterval: function () { return 0; }, clearInterval: nothing,
    queueMicrotask: queueMicrotask, fetch: never, Image: made, Audio: made, Path2D: made, DOMMatrix: made,
    ResizeObserver: watcher, IntersectionObserver: watcher, MutationObserver: watcher,
    addEventListener: nothing, removeEventListener: nothing, dispatchEvent: nothing, scrollTo: nothing, alert: nothing, confirm: function () { return false; },
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, scrollY: 0, isSecureContext: false, screen: { width: 1280, height: 720, orientation: null },
    history: { state: null, length: 1, pushState: nothing, replaceState: nothing, back: nothing, go: nothing },
    getComputedStyle: function () { return { getPropertyValue: function () { return ''; }, visibility: 'visible' }; },
    Blob: blank, Response: blank, Event: blank, CustomEvent: blank
  };
  w.window = w.self = w.globalThis = w;
  return { w: w, setNow: function (t) { now = t; } };
}

// The scripts run inside one function that takes the browser's names as its arguments. As globals of a vm context every use of a name would cost a
// lookup, which makes a match 10 to 20 times slower. run(code) evaluates in that function's scope.
function load(page) {
  const b = browser(), ctx = vm.createContext(b.w), names = Object.keys(b.w);
  const make = vm.runInContext('(function (' + names.join(',') + ') {' + source(page || PAGE) +
    '\n;function* __run() { let r; for (;;) { const c = yield r; try { r = { v: eval(c) }; } catch (e) { r = { e: e, bad: true }; } } } const __g = __run(); __g.next(); return function (c) { return __g.next(c).value; }; })', ctx, { filename: 'game.js' });
  const ev = make.apply(b.w, names.map(function (n) { return b.w[n]; }));
  const run = function (code) { const r = ev(code); if (r.bad) throw r.e; return r.v; };
  run('vw = 1280; vh = 720; dpr = 1;');
  return { ctx: ctx, run: run, setNow: b.setNow };
}
module.exports = { load: load, PAGE: PAGE };
if (require.main === module) { const g = load(); console.log('loaded: version ' + g.run('VERSION') + ', ' + g.run('BRM.length') + ' moves'); }
