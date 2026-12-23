'use strict';
// Core: Effekseer, GPU effects for the big moments (assets/vendor/effekseer/).
// ===== EFFEKSEER: GPU effects for the big moments =====
// Ultimates, Protect, heals and KOs (and level-ups, with PIXEL EFFECTS off) also play an effect made in the Effekseer editor, run by Effekseer's WebGL
// runtime (MIT, assets/vendor/effekseer). The effects are CC0 samples that ship with the editor, exported by
// tools/efk_export.py (credits in assets/efk/README.md). They draw into a small WebGL canvas at two world pixels per pixel,
// so they keep the sprites' grain, through an orthographic camera tilted like the arena art. That canvas is drawn into the
// battle like the other effect layers. The runtime (1.4 MB of WebAssembly) loads when the first battle starts; until it is
// ready, or without WebGL, or with GPU EFFECTS off, the drawn effects carry on alone.
const EFK_LIB = 'assets/vendor/effekseer/effekseer.min.js?v=1.80.8', EFK_WASM = 'assets/vendor/effekseer/effekseer.wasm', EFK_DIR = ART_BASE + 'efk/';
const EFK_MAX = 10, EFK_U = 24, EFK_SIN = Math.sin(50 * Math.PI / 180), EFK_COS = Math.cos(50 * Math.PI / 180); // world px per effect unit; camera 50 degrees above the ground
const EFX = { // name: [file under assets/efk, scale, speed]
  thunder: ['ns/MagicThunder', 1, 1], tornado: ['ns/MagicTornade', 0.6, 1.2], sword: ['ns/MagicSword', 0.7, 1.1], dark: ['ns/MagicDark', 1.1, 1.2],
  heal: ['ns/MagicHeal2', 0.6, 1.3], cold: ['ns/MagicCold', 1, 1.1], meteor: ['ns/MagicMeteo', 1, 1.2], power: ['ns/PowerUp', 1.2, 1],
  water: ['tk/ToonWater', 0.55, 1.1], hit: ['tk/ToonHit', 0.8, 1.1], leaf: ['v16/Aura01', 0.9, 1.2], shield: ['v16/Barrior01', 0.4, 1],
  burst: ['afm/actionLines_radial2', 0.45, 1], fire: ['afm/fire', 0.7, 1.1], bless: ['pr/Benediction', 0.32, 1.2]
};
let EFK = null, efkLibP = null;
function efkOn() { return !!(EFK && st.efk !== false); }
function efkLoad() {
  if (efkLibP || st.efk === false || typeof WebAssembly !== 'object') return;
  efkLibP = new Promise(function (ok, no) { if (window.effekseer) return ok(); const s = document.createElement('script'); s.src = EFK_LIB; s.onload = ok; s.onerror = no; document.head.appendChild(s); })
    .then(function () { return new Promise(function (ok, no) { effekseer.initRuntime(EFK_WASM, ok, no); }); })
    .then(efkSetup).catch(function () { EFK = null; });
}
function efkSetup() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 16;
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); // no depth: effects layer in play order, like the 2D layers
  if (!gl) return;
  const c = effekseer.createContext(); c.init(gl, { instanceMaxCount: 4000, squareMaxCount: 16000, enablePremultipliedAlpha: true }); c.setRestorationOfStatesFlag(false);
  const E = EFK = { c: c, gl: gl, cv: cv, fx: {}, live: [], t: -1, ut: {} };
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (EFK === E) EFK = null; });
  const L = Object.keys(EFX).filter(function (k) { return GAMES.some(function (g) { return !g.efx || g.efx.indexOf(k) >= 0; }); }); // (since 1.129.0 only those that a game on the page plays: all of them are 1.6 MB)
  let left = L.length; const done = function () { if (--left === 0 && EFK === E) efkWarm(E); };
  L.forEach(function (k) { const ef = c.loadEffect(EFK_DIR + EFX[k][0] + '.efk', EFX[k][1], function () { E.fx[k] = ef; done(); }, done); });
}
// draw every effect once, out of sight, so their shaders are built now and not on the frame a player's first ultimate lands
function efkWarm(E) {
  const c = E.c, w = E.cv.width, h = E.cv.height, hs = Object.keys(E.fx).map(function (k) { return c.play(E.fx[k], 0, -500, 0); });
  E.cv.width = E.cv.height = 64; c.setProjectionOrthographic(4, 4, 1, 400); c.setCameraLookAt(0, 0, 100, 0, 0, 0, 0, 1, 0); c.update(1); E.gl.viewport(0, 0, 64, 64); c.draw();
  hs.forEach(function (x) { x.stop(); }); E.cv.width = w; E.cv.height = h;
}
// play effect k on the ground at world (x, y). o: { z: height, s: scale, sp: speed, c: [r, g, b] tint, a: ground angle, life: match ticks, f: follow }
// f is called every frame and returns the position to move to, or null to let the effect end; life ends looping effects
function efkPlay(k, x, y, o) {
  if (!efkOn() || EFK.live.length >= EFK_MAX) return null; const ef = EFK.fx[k]; if (!ef) return null; o = o || {};
  const h = EFK.c.play(ef, x / EFK_U, (o.z || 0) / EFK_U / EFK_COS, y / EFK_U / EFK_SIN);
  if (o.s) h.setScale(o.s, o.s, o.s); h.setSpeed((o.sp || 1) * EFX[k][2]); if (o.c) h.setAllColor(o.c[0], o.c[1], o.c[2], 255); if (o.a !== undefined) h.setRotation(0, -o.a, 0);
  EFK.live.push({ h: h, f: o.f, z: o.z || 0, life: o.life || 0, age: 0 }); return h;
}
// step and draw the live effects into the view fxFrame just framed; t is the match clock, so effects freeze with the battle
function efkDraw(t) {
  if (!EFK) return false; const E = EFK, n = still() ? 0 : E.t < 0 ? 1 : clamp(t - E.t, 0, 6); E.t = t; // (online the fight goes on under the pause card, and so do its effects, since 1.103.0)
  for (let i = E.live.length - 1; i >= 0; i--) { const L = E.live[i]; if (!L.h.exists) { E.live.splice(i, 1); continue; } if (L.life && (L.age += n) >= L.life) { L.h.stopRoot(); L.life = 0; L.f = null; } if (L.f) { const p = L.f(); if (p) L.h.setLocation(p.x / EFK_U, (p.z === undefined ? L.z : p.z) / EFK_U / EFK_COS, p.y / EFK_U / EFK_SIN); else { L.h.stopRoot(); L.f = null; } } }
  if (!E.live.length || st.efk === false) return false;
  if (n) E.c.update(n);
  const W = eW, H = eH, WW = eW * PXS, HW = eH * PXS; if (E.cv.width !== W || E.cv.height !== H) { E.cv.width = W; E.cv.height = H; } // (at the effects layers' 2 px grain since 1.34.0: a quarter of the pixels to draw and copy over)
  const gx = (eL + WW / 2) / EFK_U, gz = (eT + HW / 2) / EFK_U / EFK_SIN, gl = E.gl;
  E.c.setProjectionOrthographic(WW / EFK_U, HW / EFK_U, 1, 400); E.c.setCameraLookAt(gx, EFK_SIN * 100, gz + EFK_COS * 100, gx, 0, gz, 0, 1, 0);
  gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); E.c.draw();
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(E.cv, eL, eT, WW, HW); ctx.imageSmoothingEnabled = sm; return true;
}
function efkStop() { if (EFK) { EFK.c.stopAll(); EFK.live.length = 0; EFK.t = -1; EFK.ut = {}; } }
