'use strict';
// Core: the canvas a match is drawn on, its size and sharpness, no page zoom over a match, and smooth motion between ticks.

// A game must never zoom: iOS ignores the viewport lock, so pinch and double-tap are refused here as well.
['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });
document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
document.addEventListener('touchmove', function (e) { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, { passive: false });
(function () { document.addEventListener('touchend', function (e) { const b = document.getElementById('battle'); if (b && !b.classList.contains('hid') && b.contains(e.target) && !e.target.closest('#paused,#over,#coach,#pz')) { if (e.cancelable) e.preventDefault(); } }, { passive: false }); })();
// ===== THE MATCH ON THE SCREEN: what every game draws on, and runs by =====
const cv = $('cv'), ctx = cv.getContext('2d'); let vw = 0, vh = 0, dpr = 1, paused = false, raf = 0, last = 0, acc = 0, mouseAim = null, useMouse = false, parts = [];
const held = { up: 0, dn: 0, lf: 0, rt: 0, sx: 0, sy: 0, gx: 0, gy: 0, padAim: null, move: -1, moveT: 0, dodgeT: 0, swap: -1, swapT: 0, ultT: 0, basic: false, basicT: 0 };
function resize() { rsGen++; dpr = Math.min(rsCap, window.devicePixelRatio || 1); vw = cv.clientWidth; vh = cv.clientHeight; cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); const g = game(); if (g) g.sized(); }
let rsCap = 2, rsLast = 0, rsAcc = 0, rsCnt = 0, rsBad = 0, rsDue = false, rsGen = 0; // (since 1.75.0) the most canvas pixels per screen pixel: a phone too slow to draw at its full sharpness draws at 1.5, then 1 (the pixel art looks the same; only the text softens)
function rsWatch() { const t = performance.now(), d = t - rsLast; rsLast = t; if (paused || d > 1000 || rsCap <= 1 || dpr <= 1) return; rsAcc += Math.min(d, 250); rsCnt++; if (rsAcc < 3000) return; const avg = rsAcc / rsCnt; rsAcc = rsCnt = 0;
  if (avg < 40) { rsBad = 0; return; } if (++rsBad >= 2) { rsBad = 0; rsCap = dpr > 1.5 ? 1.5 : 1; rsDue = true; } } // under 25 frames a second for 6 s running (a phone held to 30 in low power mode stays as it is); for the rest of the visit
function mix(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; if (k > 0) { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; } else { r *= 1 + k; g *= 1 + k; b *= 1 + k; } return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')'; }
const TLT = TCOL.map(function (c) { return mix(c, 0.55); }), TDK = TCOL.map(function (c) { return mix(c, -0.45); });
const snapR = new Float64Array(60), snapW = new Float64Array(60); let snapK = 0, snapN = 0, snapC = 0, snapB = 0, snapM = 0; // the last 60 frame times; the screen's rate (ms a frame) when it is one of RATES, else 0; the usual frame time
function snapDt(dt) { // a frame's time, snapped to a whole number of the screen's frames (since 1.90.0: each frame was snapped on its own to the nearest rate within 1 ms, so a 155 to 175 Hz screen's frames came out as 144 Hz ones and the game ran up to 14% fast)
  if (dt > 0 && dt < 70) { snapR[snapK] = dt; snapK = (snapK + 1) % 60; if (snapN < 60) snapN++; if (++snapC >= 15 && snapN >= 8) { snapC = 0; snapRate(); } }
  if (snapB) { const q = Math.round(dt / snapB); if (q >= 1 && q <= 4 && Math.abs(dt - q * snapB) < 1) return q * snapB; } return dt;
}
function snapRate() { const n = snapN, w = snapW.subarray(0, n); w.set(snapR.subarray(0, n)); w.sort(); const md = w[n >> 1]; let a = 0, c = 0; for (let i = 0; i < n; i++) if (w[i] > md * 0.6 && w[i] < md * 1.5) { a += w[i]; c++; } snapM = a / c; snapB = 0; for (let i = 0; i < RATES.length; i++) if (Math.abs(snapM - RATES[i]) < RATES[i] * 0.03) { snapB = RATES[i]; break; } } // the mean of the frames near the median (a dropped frame or a stall is left out); within 3% of a known rate, that rate

let restAt = 0, restRs = -1; // (the last still frame drawn, the canvas it was drawn on)
function shakeX(a) { return a ? a * 0.5 * Math.sin(performance.now() * 0.051) : 0; }
function shakeY(a) { return a ? a * 0.5 * Math.sin(performance.now() * 0.069 + 1.3) : 0; }
