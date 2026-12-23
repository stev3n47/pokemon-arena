'use strict';
// Core: effects drawn over the ground: lights, particles, hits, beams, bursts, scars, clouds and ground shocks.
// a shot gets a Showdown orb glowing round its head, and some types swap the drawn head for a picture
const SD_GLOW = ['wisp', 'wisp', 'wisp', 'poisonwisp', 'mudwisp', '', 'energyball', 'shadowball', 'wisp', 'flareball', 'waterwisp', 'energyball', 'electroball', 'mistball', 'iceball', 'purplewisp', 'blackwisp', 'mistball'];
function sdShot(p, t, x, y, ux, uy, r) {
  const ty = p.mv.t, n = p.mv.n, gl = !p.hex && SD_GLOW[ty] && sdImg(SD_GLOW[ty]);
  if (gl) { const s = r * (p.small ? 2.6 : 3.4); gA.globalAlpha = 0.5; gA.drawImage(gl, x - s / 2, y - s / 2, s, s); gA.globalAlpha = 1; }
  if (p.hex) return false;
  let im = null, a = Math.atan2(uy, ux), s = r * 2.6;
  if (ty === 5) { im = sdImg((Math.round(p.r * 7) & 1) ? 'rock1' : 'rock3'); a = t * 0.25; s = r * 2.4; }
  else if (ty === T_ICE && p.mv.sp === 0) { im = sdImg('icicle'); a += 0.64; s = r * 3.2; }
  else if (ty === 2 && p.mv.sp === 0) { im = sdImg('feather'); s = r * 3.4; }
  else if (ty === 11 && /leaf/i.test(n)) { im = sdImg('leaf1'); a = t * 0.4; s = r * 2.6; }
  else if (ty === 17 && /petal|blossom|fairy|flower/i.test(n)) { im = sdImg('petal'); a = t * 0.3; s = r * 2.6; }
  if (!im) return false;
  const w = s * im.width / Math.max(im.width, im.height), h = s * im.height / Math.max(im.width, im.height);
  gA.save(); gA.translate(x, y); gA.rotate(a); gA.drawImage(im, -w / 2, -h / 2, w, h); gA.restore(); return true;
}
function scarKind(t) { return t === T_FIRE ? 'scorch' : t === 15 ? 'scorchD' : t === T_WATER ? 'puddle' : t === T_ICE ? 'frost' : t === T_ELEC ? 'zap' : t === 11 || t === 6 ? 'leaf' : t === T_POISON ? 'ooze' : t === T_GHOST || t === 13 || t === 17 || t === 16 ? 'burn2' : 'crater'; }
// Obstacles suit their arena: boulders, stumps, crates and barrels, obsidian, ice crystals, pillars. All can be broken.
const OBC = [['#a8adb6', '#6a6e78', '#d4d8e0'], ['#8a6a44', '#5a4026', '#b89868'], ['#c89858', '#8a6030', '#e8c890'], ['#3a2e34', '#1a1218', '#ff8a3a'], ['#bfe6fa', '#6aa8d8', '#ffffff'], ['#d0c4a8', '#8a7e66', '#eee4cc']];
// ----- effects -----
// Effects are built from many small particles instead of drawn shapes, rendered at half size and scaled up without
// smoothing so they share the sprites' pixel grain. Light (fire, energy) is added on top; smoke, dust and debris cover.
// style groups: 0 flame, 1 water, 2 spark, 3 leaf, 4 shard, 5 rock, 6 spirit, 7 mind, 8 wind, 9 venom, 10 force
const TSTY = [10, 10, 8, 9, 5, 5, 3, 6, 5, 0, 1, 3, 2, 7, 4, 7, 6, 7];
const PKIND = ['fire', 'water', 'spark', 'leaf', 'ice', 'debris', 'shade', 'magic', 'wind', 'water', 'spark'];
const SRAMP = TCOL.map(function (c, i) { return [TLT[i], c, TDK[i], '#1a1024', '#0c0814']; });
const BRT = [0.7, 1, 0.42, 1, 0.3, 0.55]; // how much added light each floor can take before it washes out
const TRGB = TCOL.map(function (c) { const n = parseInt(c.slice(1), 16); return (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255); });
const RAMP = { fire: ['#ffffff', '#fff3a0', '#ffd23f', '#ff9a2a', '#f0501a', '#a02a10', '#4a1a10'], ice: ['#ffffff', '#e4f8ff', '#a8dcf4', '#70b8e0', '#4a88c0'], elec: ['#ffffff', '#fffbd0', '#ffe860', '#e8b818'], spark: ['#ffffff', '#fff3a0', '#ffb040', '#c85a1a'] };
const MRAMP = TCOL.map(function (c, i) { return ['#ffffff', TLT[i], c, c, TDK[i], TDK[i]]; });
const DUSTC = ['#d8e8b8', '#b8a888', '#ead8a8', '#8a7a74', '#ffffff', '#d8ccb0'];
const PXS = 2; let fxAr = 0, fxG = null, fxA = null, fxL = null, gG = null, gA = null, gL = null, fW = 0, fH = 0, vL = 0, vT = 0, eL = 0, eT = 0, eW = 0, eH = 0, lights = [], lightsNext = [];
function fxFrame(cx0, cy0, zz, ay, A) { // the effect layers cover the view: the camera's middle, its zoom and how far down the screen its middle sits; A: how far the view is turned, which the layers take in, so they stay screen-sized and go on screen straight
  if (!fxG) { fxG = document.createElement('canvas'); fxA = document.createElement('canvas'); fxL = document.createElement('canvas'); gG = fxG.getContext('2d'); gA = fxA.getContext('2d'); gL = fxL.getContext('2d'); }
  const w0 = Math.ceil(vw / zz / PXS) + 6, h0 = Math.ceil(vh / zz / PXS) + 6; // sized in steps of 64, and only shrunk by a lot, so a camera zoom easing in and out does not reallocate the layers every frame
  if (w0 > fW || h0 > fH || w0 < fW - 128 || h0 < fH - 128) { const w = Math.ceil(w0 / 64) * 64, h = Math.ceil(h0 / 64) * 64; if (w !== fW || h !== fH) { fW = w; fH = h; fxG.width = fxA.width = fxL.width = w; fxG.height = fxA.height = fxL.height = h; } }
  vL = Math.floor((cx0 - vw / 2 / zz) / PXS) * PXS - PXS * 2; vT = Math.floor((cy0 - vh * ay / zz) / PXS) * PXS - PXS * 2;
  const c = A ? Math.cos(A) : 1, s = A ? Math.sin(A) : 0; // (turned: world p goes to cam + R(p - cam), lifted as a body is in the stacked view, then into the layer)
  [gG, gA, gL].forEach(function (g) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, fW, fH);
    if (A) g.setTransform(c / PXS, s / PXS, -s / PXS, c / PXS, (cx0 - (c * cx0 - s * cy0) - 12 * s - vL) / PXS, (cy0 - (s * cx0 + c * cy0) + 12 * (c - 1) - vT) / PXS); else g.setTransform(1 / PXS, 0, 0, 1 / PXS, -vL / PXS, -vT / PXS); g.lineCap = 'butt'; g.setLineDash([]); });
  if (A) { const hx = (Math.abs(c) * vw / 2 + Math.abs(s) * vh / 2) / zz + PXS * 2, hy = (Math.abs(s) * vw / 2 + Math.abs(c) * vh / 2) / zz + PXS * 2; eL = Math.floor((cx0 - hx) / PXS) * PXS; eT = Math.floor((cy0 - hy) / PXS) * PXS; eW = Math.ceil(hx * 2 / PXS) + 2; eH = Math.ceil(hy * 2 / PXS) + 2; } // (the GPU effects keep to the island's axes: the view's box on it)
  else { eL = vL; eT = vT; eW = fW; eH = fH; }
}
function fxBlit(c, op, al) { ctx.globalAlpha = al || 1; ctx.globalCompositeOperation = op || 'source-over'; ctx.drawImage(c, vL, vT, fW * PXS, fH * PXS); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
function light(x, y, r, rgb, a) { if (lightsNext.length < 300) lightsNext.push(x, y, r, rgb, a * BRT[fxAr]); }
function drawLights() { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < lights.length; i += 5) { const x = lights[i], y = lights[i + 1], r = lights[i + 2], gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + lights[i + 3] + ',' + lights[i + 4] + ')'); gr.addColorStop(1, 'rgba(' + lights[i + 3] + ',0)'); ctx.fillStyle = gr; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.66); ctx.translate(-x, -y); ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); } ctx.globalCompositeOperation = 'source-over'; lights = lightsNext; lightsNext = []; }
function disc(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
function P2(o) { if (parts.length < 720) parts.push(o); }
// n particles of one kind. o: dir/arc (aimed) or all round, spd, up (rise speed), life, s (size), jx/jy/jz (scatter), delay, ty (type), c (colour)
function emit(kind, x, y, z, n, o) {
  o = o || {};
  for (let i = 0; i < n; i++) { const a = o.dir !== undefined ? o.dir + (Math.random() * 2 - 1) * (o.arc || 0.4) : Math.random() * 6.2832, sp = (o.spd === undefined ? 2 : o.spd) * (0.35 + Math.random() * 0.85), life = (o.life || 24) * (0.6 + Math.random() * 0.7);
    P2({ k: kind, x: x + (o.jx ? (Math.random() - 0.5) * o.jx : 0), y: y + (o.jy ? (Math.random() - 0.5) * o.jy : 0), z: z + (o.jz ? Math.random() * o.jz : 0), vx: Math.cos(a) * sp + (o.vx || 0), vy: Math.sin(a) * sp * 0.7 + (o.vy || 0), vz: (o.up || 0) * (0.5 + Math.random()), life: life, max: life, s: (o.s || 3) * 0.8 * (0.7 + Math.random() * 0.6), ty: o.ty || 0, c: o.c, d: o.delay ? Math.floor(Math.random() * o.delay) : 0 }); }
}
function tickParts() {
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; if (p.d > 0) { p.d--; continue; }
    p.x += p.vx; p.y += p.vy; p.z += p.vz; const k = p.k;
    if (k === 'fire') { p.vz += 0.05; p.vx *= 0.92; p.vy *= 0.92; } else if (k === 'magic' || k === 'shade') { p.vx *= 0.94; p.vy *= 0.94; p.vz += 0.015; } else if (k === 'smoke' || k === 'mist') { p.vx *= 0.95; p.vy *= 0.95; p.vz = p.vz * 0.96 + 0.02; }
    else if (k === 'dust') { p.vx *= 0.88; p.vy *= 0.88; p.vz *= 0.9; } else if (k === 'spark') { p.vz -= 0.22; p.vx *= 0.97; p.vy *= 0.97; if (p.z < 0) { p.z = 0; p.vz *= -0.45; } } else if (k === 'elec') { p.x += (Math.random() - 0.5) * 3; p.z += (Math.random() - 0.5) * 3; }
    else if (k === 'water') { p.vz -= 0.34; if (p.z < 0) p.life = 0; } else if (k === 'ice') { p.vz -= 0.3; if (p.z < 0) { p.z = 0; p.vz *= -0.3; p.vx *= 0.5; p.vy *= 0.5; } } else if (k === 'debris') { p.vz -= 0.36; if (p.z < 0) { p.z = 0; p.vz *= -0.38; p.vx *= 0.55; p.vy *= 0.55; } }
    else if (k === 'leaf') { p.vz = p.vz * 0.92 - 0.02; p.vx = p.vx * 0.96 + Math.sin(p.life * 0.35) * 0.1; p.vy *= 0.96; if (p.z < 0) { p.z = 0; p.vx *= 0.7; } } else if (k === 'amb' && p.z < 0) p.life = 0;
    if (--p.life <= 0) { if (k === 'fire' && Math.random() < 0.16) { p.k = 'smoke'; p.life = p.max = 26; p.vz = 0.5; p.s *= 1.4; } else parts.splice(i, 1); } }
}
function drawParts() {
  for (let i = 0; i < parts.length; i++) { const p = parts[i]; if (p.d > 0) continue; const k = p.life / p.max, kd = p.k, y = p.y - p.z;
    if (kd === 'fire' || kd === 'ice' || kd === 'elec' || kd === 'magic') { const R = kd === 'magic' ? MRAMP[p.ty] : RAMP[kd], s = Math.max(PXS, p.s * (0.45 + 0.55 * k)); const col = R[Math.min(R.length - 1, Math.floor((1 - k) * R.length))]; gA.fillStyle = col; gA.fillRect(p.x - s / 2, y - s / 2, s, s); gL.globalAlpha = 0.4; gL.fillStyle = col; gL.fillRect(p.x - s / 2 - 1, y - s / 2 - 1, s + 2, s + 2); gL.globalAlpha = 1; }
    else if (kd === 'shade') { const R = SRAMP[p.ty], s = Math.max(PXS, p.s * (0.5 + 0.7 * k)); gA.fillStyle = R[Math.min(R.length - 1, Math.floor((1 - k) * R.length))]; gA.fillRect(p.x - s / 2, y - s / 2, s, s); }
    else if (kd === 'spark') { const R = RAMP.spark; gL.strokeStyle = R[Math.min(3, Math.floor((1 - k) * 4))]; gL.lineWidth = PXS; gL.beginPath(); gL.moveTo(p.x, y); gL.lineTo(p.x - p.vx * 2.2, y - p.vy * 2.2 + p.vz * 2.2); gL.stroke(); }
    else if (kd === 'wind') { gL.globalAlpha = 0.5 * k; gL.strokeStyle = '#ffffff'; gL.lineWidth = PXS; gL.beginPath(); gL.moveTo(p.x, y); gL.lineTo(p.x - p.vx * 3.5, y - p.vy * 3.5); gL.stroke(); gL.globalAlpha = 1; }
    else if (kd === 'smoke' || kd === 'mist' || kd === 'dust') { const s = p.s * (2.2 - k * 1.2); gA.globalAlpha = (kd === 'smoke' ? 0.42 : 0.5) * k; gA.fillStyle = kd === 'smoke' ? '#3c363a' : kd === 'mist' ? '#f4fbff' : DUSTC[fxAr]; disc(gA, p.x, y, s / 2 + 1); gA.globalAlpha = 1; }
    else { const s = Math.max(PXS, p.s); gA.globalAlpha = Math.min(1, k * 4); gA.fillStyle = p.c || '#ffffff'; gA.fillRect(p.x - s / 2, y - s / 2, s, s); if (kd === 'debris') { gA.fillStyle = 'rgba(0,0,0,.35)'; gA.fillRect(p.x - s / 2, y + s / 2 - PXS, s, PXS); } else if (kd === 'water') { gA.fillStyle = '#ffffff'; gA.fillRect(p.x - s / 2, y - s / 2, PXS, PXS); } gA.globalAlpha = 1; } }
}
const WATC = ['#bfe6ff', '#6ab4f0', '#3a80d0'];
function pcol(kind, ty, i) { return kind === 'water' ? (ty === T_POISON ? [TLT[3], TCOL[3], TDK[3]][i % 3] : WATC[i % 3]) : kind === 'leaf' ? [TCOL[ty], TLT[ty], TDK[ty]][i % 3] : kind === 'debris' ? (i % 4 === 0 ? '#3a2c20' : OBC[fxAr][i % 3]) : undefined; }
// A hit throws off whatever the move is made of.
function burstParts(ty, x, y, n) {
  const sty = TSTY[ty], kd = PKIND[sty]; emit('spark', x, y + 16, 16, 2, { spd: 4, up: 2, life: 9 });
  for (let i = 0; i < n; i++) { const c = pcol(kd, ty, i);
    if (kd === 'fire') emit('fire', x, y + 16, 16, 1, { spd: 2.2, up: 1.1, life: 20, s: 4, ty: ty });
    else if (kd === 'magic' || kd === 'shade') emit(kd, x, y + 16, 16, 1, { spd: 2, up: 0.9, life: 24, s: 4, ty: ty });
    else if (kd === 'spark') { emit('spark', x, y + 16, 16, 1, { spd: 5, up: 2.4, life: 11 }); if (sty === 2 && i % 2) emit('elec', x, y + 16, 8, 1, { spd: 0.6, life: 6, jx: 24, jz: 24, s: 3 }); else if (i % 3 === 0) emit('dust', x, y + 18, 2, 1, { spd: 1.6, life: 18, s: 4 }); }
    else if (kd === 'water') emit('water', x, y + 16, 16, 1, { spd: 2.6, up: 3, life: 30, s: 3, c: c });
    else if (kd === 'ice') emit('ice', x, y + 16, 16, 1, { spd: 2.8, up: 2.8, life: 24, s: 3 });
    else if (kd === 'leaf') emit('leaf', x, y + 16, 16, 1, { spd: 2.2, up: 1.8, life: 36, s: 3, c: c });
    else if (kd === 'wind') emit('wind', x, y + 16, 16, 1, { spd: 4, life: 12 });
    else { emit('debris', x, y + 16, 14, 1, { spd: 2.6, up: 3.2, life: 30, s: 3.5, c: c }); if (i % 2) emit('dust', x, y + 18, 2, 1, { spd: 1.8, life: 20, s: 4 }); } }
}
function trail(kd, ty, x, y, z, vx, vy) {
  if (kd === 'fire') { emit('fire', x, y, z, 2, { spd: 0.5, up: 0.5, life: 14, s: 4, jx: 5, jz: 5, vx: -vx * 0.15, vy: -vy * 0.15, ty: ty }); }
  else if (kd === 'magic' || kd === 'shade') emit(kd, x, y, z, 2, { spd: 0.5, up: 0.2, life: 16, s: 4, jx: 6, jz: 6, ty: ty });
  else if (kd === 'water') emit('water', x, y, z, 1, { spd: 0.8, up: 0.8, life: 16, s: 3, jx: 4, c: pcol('water', ty, (Math.random() * 3) | 0) });
  else if (kd === 'ice') emit('ice', x, y, z, 1, { spd: 0.6, up: 0.4, life: 14, s: 3, jx: 5, jz: 5 });
  else if (kd === 'spark') emit(TSTY[ty] === 2 ? 'elec' : 'spark', x, y, z, 1, { spd: 1.4, up: 0.6, life: 7, jx: 8, jz: 8, s: 3 });
  else if (kd === 'leaf') { if (Math.random() < 0.5) emit('leaf', x, y, z, 1, { spd: 0.8, up: 0.4, life: 22, s: 3, c: pcol('leaf', ty, (Math.random() * 3) | 0) }); }
  else if (kd === 'wind') emit('wind', x, y, z, 1, { spd: 1.2, life: 9, vx: vx * 0.3, vy: vy * 0.3, jx: 8, jz: 8 });
  else if (Math.random() < 0.6) emit('dust', x, y, z, 1, { spd: 0.5, life: 14, s: 3 });
}
function drawShot(p, t) {
  const ty = p.mv.t, sty = TSTY[ty], kd = PKIND[sty], x = p.x, y = p.y, c = p.hex ? p.c : TCOL[ty], lt = TLT[ty], dk = TDK[ty];
  const sp = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / sp, uy = p.vy / sp, nx = -uy, ny = ux, r = p.small ? 7 : Math.max(8, p.r * 1.15), fl = 1 + Math.sin(t * 1.3 + x * 0.1) * 0.18;
  light(x, y + 12, r * 5.5, TRGB[ty], p.small ? 0.22 : 0.34);
  gA.globalAlpha = 0.22; gA.fillStyle = '#000'; gA.beginPath(); gA.ellipse(x, y + 13, r, r * 0.45, 0, 0, 6.2832); gA.fill(); gA.globalAlpha = 1;
  const poly = function (g, col, pts) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < pts.length; i += 2) { const px = x + ux * pts[i] + nx * pts[i + 1], py = y + uy * pts[i] + ny * pts[i + 1]; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.fill(); };
  if (p.d && pfxX(p.d) && pfxShot(p)) return; // a crossover fighter's shot
  if (dfxShot(p, t)) return; // a Mystery Dungeon one
  if (!mfxOn() && sdShot(p, t, x, y, ux, uy, r)) { }
  else if (p.hex) { gA.globalAlpha = 0.3; gA.fillStyle = dk; disc(gA, x, y, r * 1.35); gA.globalAlpha = 1; gA.fillStyle = c; disc(gA, x, y, r * 1.1 * fl); gA.fillStyle = '#ffffff'; disc(gA, x, y, r * 0.72); gL.globalAlpha = 0.4; gL.fillStyle = c; disc(gL, x, y, r * 1.5); gL.globalAlpha = 1; }
  else if (kd === 'fire') { // a comet: ragged flame tail behind a white-hot head
    poly(gA, dk, [r * 1.15, 0, 0, r * 1.2, -r * 3.8 * fl, r * 0.25, -r * 2.2, 0, -r * 3.4 / fl, -r * 0.3, 0, -r * 1.2]); poly(gA, c, [r, 0, 0, r * 0.95, -r * 2.7 * fl, 0, 0, -r * 0.95]); gA.fillStyle = c; disc(gA, x, y, r * 0.98);
    poly(gL, lt, [r * 0.8, 0, 0, r * 0.6, -r * 1.6 * fl, 0, 0, -r * 0.6]); gL.fillStyle = '#ffffff'; disc(gL, x + ux * r * 0.2, y + uy * r * 0.2, r * 0.44); }
  else if (kd === 'water') { // a pressurised slug of liquid with a glint on its nose
    poly(gA, dk, [r * 1.6, 0, r * 0.5, r * 1.05, -r * 3 * fl, 0, r * 0.5, -r * 1.05]); poly(gA, c, [r * 1.3, 0, r * 0.4, r * 0.78, -r * 2.1, 0, r * 0.4, -r * 0.78]); gA.fillStyle = lt; disc(gA, x + ux * r * 0.4, y + uy * r * 0.4, r * 0.52);
    gA.fillStyle = '#ffffff'; gA.fillRect(x + ux * r * 0.75 + nx * r * 0.3 - PXS / 2, y + uy * r * 0.75 + ny * r * 0.3 - PXS / 2, PXS, PXS); gL.globalAlpha = 0.35; gL.fillStyle = lt; disc(gL, x, y, r * 1.2); gL.globalAlpha = 1; }
  else if (sty === 2) { // a bolt that re-forks every frame
    const pts = []; for (let k = 0; k < 6; k++) { const al = r * 1.5 - k * r * 0.95, of = k === 0 ? 0 : (k % 2 ? 1 : -1) * r * 0.6 * (0.5 + Math.random() * 0.8); pts.push(x + ux * al + nx * of, y + uy * al + ny * of); }
    const st = function (g, col, w) { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1]); g.stroke(); };
    st(gA, dk, r * 0.95); st(gA, c, r * 0.6); st(gL, '#ffffff', PXS); gL.fillStyle = '#ffffff'; disc(gL, pts[0], pts[1], r * 0.5);
    if (Math.random() < 0.5) { gL.strokeStyle = lt; gL.lineWidth = PXS; gL.beginPath(); gL.moveTo(pts[4], pts[5]); gL.lineTo(pts[4] + nx * r * 1.6 * (Math.random() - 0.5) * 2 - ux * r, pts[5] + ny * r * 1.6 * (Math.random() - 0.5) * 2 - uy * r); gL.stroke(); } }
  else if (kd === 'ice') { // a faceted shard, one face catching the light
    poly(gA, dk, [r * 2.1, 0, 0, r * 0.85, -r * 2, 0, 0, -r * 0.85]); poly(gA, c, [r * 1.8, 0, 0, r * 0.6, -r * 1.6, 0, 0, -r * 0.6]); poly(gA, '#ffffff', [r * 1.7, 0, 0, r * 0.55, -r * 0.3, 0]);
    if ((t >> 1) % 3 === 0) { gL.fillStyle = '#ffffff'; gL.fillRect(x + ux * r * 1.9 - PXS, y + uy * r * 1.9 - PXS / 2, PXS * 2, PXS); gL.fillRect(x + ux * r * 1.9 - PXS / 2, y + uy * r * 1.9 - PXS, PXS, PXS * 2); } }
  else if (kd === 'debris') { const a = t * 0.3; gA.fillStyle = dk; gA.beginPath(); for (let i = 0; i < 5; i++) { const rr = r * (i % 2 ? 1.3 : 1), an = a + i * 1.257; if (i) gA.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); else gA.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } gA.fill(); gA.fillStyle = c; disc(gA, x - r * 0.2, y - r * 0.25, r * 0.72); gA.fillStyle = lt; gA.fillRect(x - r * 0.5, y - r * 0.6, PXS * 2, PXS); }
  else if (kd === 'leaf') { for (let i = 0; i < 3; i++) { const an = t * 0.5 + i * 2.094; gA.fillStyle = i % 2 ? c : dk; gA.beginPath(); gA.ellipse(x + Math.cos(an) * r * 0.7, y + Math.sin(an) * r * 0.7, r * 1.1, r * 0.4, an, 0, 6.2832); gA.fill(); } gL.fillStyle = lt; disc(gL, x, y, r * 0.35); }
  else if (kd === 'shade') { // a dark heart dragging two wisps
    poly(gA, dk, [r * 1.3, 0, 0, r * 1.25, -r * 3.2 * fl, r * 0.7, -r * 1.3, 0, -r * 3.4 / fl, -r * 0.7, 0, -r * 1.25]); gA.fillStyle = dk; disc(gA, x, y, r * 1.25 * fl); gA.fillStyle = '#140a1e'; disc(gA, x, y, r * 0.92); gA.fillStyle = c; disc(gA, x + ux * r * 0.2, y + uy * r * 0.2, r * 0.5); gL.fillStyle = lt; disc(gL, x + ux * r * 0.3, y + uy * r * 0.3, r * 0.24); }
  else if (kd === 'magic') { // an orb with a ring turning round it
    gA.globalAlpha = 0.35; gA.fillStyle = c; disc(gA, x, y, r * 1.5); gA.globalAlpha = 1; gA.fillStyle = c; disc(gA, x, y, r); gA.fillStyle = lt; disc(gA, x, y, r * 0.62); gL.fillStyle = '#ffffff'; disc(gL, x, y, r * 0.36);
    gL.strokeStyle = lt; gL.lineWidth = PXS; gL.beginPath(); gL.ellipse(x, y, r * 1.8, r * 0.55, t * 0.35, 0, 6.2832); gL.stroke(); gL.beginPath(); gL.ellipse(x, y, r * 1.8, r * 0.55, t * 0.35 + 1.57, 0, 6.2832); gL.stroke(); }
  else { // wind, normal and fighting: a crescent of force
    poly(gA, kd === 'wind' ? '#b8d4f0' : dk, [r * 1.5, 0, r * 0.6, r * 1.5, -r * 0.9, r * 2.1, r * 0, r * 1.0, r * 0.3, 0, 0, -r * 1.0, -r * 0.9, -r * 2.1, r * 0.6, -r * 1.5]);
    poly(gA, kd === 'wind' ? '#eef6ff' : lt, [r * 1.3, 0, r * 0.6, r * 1.2, -r * 0.3, r * 1.6, r * 0.5, r * 0.8, r * 0.75, 0, r * 0.5, -r * 0.8, -r * 0.3, -r * 1.6, r * 0.6, -r * 1.2]);
    poly(gL, '#ffffff', [r * 1.25, 0, r * 0.75, r * 0.8, r * 0.95, 0, r * 0.75, -r * 0.8]); }
  if (p.small ? tkN(2) : dK) trail(p.hex ? 'magic' : kd, ty, x - p.vx, y + 12 - p.vy, 12, p.vx, p.vy);
}
// What a shot does when it lands: a flash, a ground ring, and a burst of whatever it was made of, thrown mostly onward.
function impactFx(e) {
  const ty = e.ty, sty = TSTY[ty], kd = PKIND[sty], m = e.big ? (e.pw >= 90 ? 1.3 : 1) : 0.62, x = e.x, y = e.y + 12, a = Math.atan2(e.vy, e.vx), z = 12, n = function (v) { return Math.round(v * m); };
  vfx.push({ k: 'flash', x: x, y: e.y, r: 34 * m, life: 7, max: 7, c: TLT[ty], a: a, rgb: TRGB[ty] }); vfx.push({ k: 'shock', x: x, y: y, r: 46 * m, life: 12, max: 12, c: TLT[ty], rgb: TRGB[ty] });
  if (kd === 'fire') { emit('fire', x, y, z, n(22), { spd: 3.2, up: 1.5, life: 22, s: 5, ty: ty }); emit('fire', x, y, z, n(10), { dir: a, arc: 0.6, spd: 5.5, up: 1, life: 16, s: 4, ty: ty }); emit('spark', x, y, z, n(12), { spd: 4.6, up: 3.2, life: 15 }); emit('smoke', x, y, z + 8, n(5), { spd: 0.9, up: 0.8, life: 32, s: 6, delay: 8 }); }
  else if (kd === 'water') { for (let i = 0; i < n(24); i++) emit('water', x, y, 2, 1, { spd: 2.6, up: 4.8, life: 34, s: 3.5, c: pcol('water', ty, i) }); for (let i = 0; i < n(9); i++) emit('water', x, y, 8, 1, { dir: a, arc: 0.5, spd: 5, up: 2.6, life: 26, s: 3, c: pcol('water', ty, i) }); emit('mist', x, y, 6, n(5), { spd: 1.2, up: 0.5, life: 24, s: 6 }); vfx.push({ k: 'ripple', x: x, y: y, r: 54 * m, life: 22, max: 22 }); if (ty === T_POISON) emit('magic', x, y, z, n(10), { spd: 1.4, up: 0.9, life: 26, s: 4, ty: ty }); }
  else if (sty === 2) { vfx.push({ k: 'bolts', x: x, y: y, r: 56 * m, life: 7, max: 7, ty: ty }); emit('spark', x, y, z, n(20), { spd: 5.2, up: 2.8, life: 12 }); emit('elec', x, y, z, n(12), { spd: 0.6, life: 9, jx: 46 * m, jz: 30, s: 3 }); }
  else if (kd === 'ice') { emit('ice', x, y, z, n(24), { spd: 3.4, up: 3.2, life: 26, s: 3.5 }); emit('mist', x, y, 6, n(6), { spd: 1.2, up: 0.5, life: 26, s: 6 }); vfx.push({ k: 'frost', x: x, y: e.y, r: 38 * m, life: 14, max: 14, a: a }); }
  else if (kd === 'leaf') { for (let i = 0; i < n(20); i++) emit('leaf', x, y, z, 1, { spd: 3.2, up: 2.2, life: 38, s: 3, c: pcol('leaf', ty, i) }); emit('dust', x, y, 2, n(5), { spd: 1.8, life: 20, s: 5 }); }
  else if (kd === 'shade' || kd === 'magic') { emit(kd, x, y, z, n(26), { spd: 3.2, up: 0.9, life: 26, s: 5, ty: ty }); emit(kd, x, y, z, n(8), { dir: a, arc: 0.5, spd: 5, up: 0.5, life: 18, s: 4, ty: ty }); emit('spark', x, y, z, n(8), { spd: 4, up: 2.4, life: 12 }); }
  else if (kd === 'wind') { emit('wind', x, y, z, n(24), { spd: 5.5, life: 13 }); emit('dust', x, y, 2, n(9), { spd: 2.6, up: 0.4, life: 22, s: 6 }); }
  else if (kd === 'debris') { for (let i = 0; i < n(16); i++) emit('debris', x, y, z, 1, { spd: 3, up: 3.8, life: 30, s: 4, c: pcol('debris', 0, i) }); emit('dust', x, y, 2, n(10), { spd: 2.6, up: 0.5, life: 26, s: 6 }); emit('spark', x, y, z, n(6), { spd: 4, up: 2.6, life: 12 }); }
  else { emit('spark', x, y, z, n(20), { spd: 5.6, up: 2.8, life: 12 }); emit('dust', x, y, 2, n(7), { spd: 2.4, up: 0.4, life: 22, s: 6 }); }
  impSnd(e);
}
function impSnd(e) { if (!e.hit && AC && st.snd && AC.state === 'running') { try { tsfx(e.ty, 1, e.big ? 0.8 : 0.4); } catch (er) { } } }
function drawBeam(x1, y1, x2, y2, w, ty, t, d, key, mv) { // d, key: a crossover fighter's dex and a name for its beam; mv: the move
  const sty = TSTY[ty], kd = PKIND[sty], dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, n = Math.max(3, Math.floor(len / 16));
  light(x1, y1 + 12, w * 4, TRGB[ty], 0.3); light((x1 + x2) / 2, (y1 + y2) / 2 + 12, len * 0.55, TRGB[ty], 0.2); light(x2, y2 + 12, w * 7, TRGB[ty], 0.42);
  if (d && pfxX(d) && pfxBeam(key, d, ty, x1, y1, x2, y2)) return;
  if (!(d && pfxX(d)) && dfxBeam(mv, x1, y1, x2, y2, w, t, key)) return;
  const path = function (g, amp) { g.beginPath(); g.moveTo(x1, y1); for (let i = 1; i < n; i++) { const o = (Math.random() - 0.5) * amp; g.lineTo(x1 + dx * i / n + nx * o, y1 + dy * i / n + ny * o); } g.lineTo(x2, y2); g.stroke(); };
  gA.globalAlpha = 0.22; gA.strokeStyle = '#000'; gA.lineWidth = w * 1.9; path(gA, 0); gA.globalAlpha = 1;
  if (sty === 2) { gL.strokeStyle = TCOL[ty]; gL.lineWidth = w * 0.7; path(gL, w * 2.8); gL.strokeStyle = '#fffbd0'; gL.lineWidth = w * 0.4; path(gL, w * 2.2); gL.lineWidth = PXS; path(gL, w * 3.4); gL.strokeStyle = '#ffffff'; gL.lineWidth = PXS; path(gL, w * 1.4); }
  else { const pu = 1 + Math.sin(t * 1.4) * 0.14; gA.globalAlpha = 0.6; gA.strokeStyle = TDK[ty]; gA.lineWidth = w * 2.2 * pu; path(gA, w * 0.6); gA.globalAlpha = 0.95; gA.strokeStyle = TCOL[ty]; gA.lineWidth = w * 1.5 * pu; path(gA, w * 0.5); gA.strokeStyle = TLT[ty]; gA.lineWidth = w * 0.8 * pu; path(gA, w * 0.35); gA.globalAlpha = 1; gL.globalAlpha = 0.35; gL.strokeStyle = TCOL[ty]; gL.lineWidth = w * 2.6; path(gL, w * 0.4); gL.globalAlpha = 1; gL.strokeStyle = '#ffffff'; gL.lineWidth = w * 0.32; path(gL, w * 0.2); }
  gA.fillStyle = TCOL[ty]; disc(gA, x2, y2, w * 1.6); disc(gA, x1, y1, w * 1.1); gL.fillStyle = '#ffffff'; disc(gL, x1, y1, w * 0.7); disc(gL, x2, y2, w * (0.7 + Math.random() * 0.5));
  if (still()) return;
  for (let i = 0; i < 3; i++) { const k = Math.random(), px = x1 + dx * k, py = y1 + dy * k, side = Math.random() < 0.5 ? 1 : -1; trail(kd, ty, px + nx * side * w * 0.6, py + 12 + ny * side * w * 0.6, 12, dx / len * 3, dy / len * 3); }
  burstParts(ty, x2, y2 - 16, 1); if (kd === 'fire' && Math.random() < 0.3) emit('smoke', x2, y2 + 12, 14, 1, { spd: 0.6, up: 0.6, life: 26, s: 5 });
}
let vfx = [];
// A blast erupts as particles in a wave from the centre outward, behind a fast shock ring, and lights the ground.
function novaFx(e) {
  const ty = e.ty, sty = TSTY[ty], kd = PKIND[sty], R = e.r, m = e.ult ? 1.6 : 1, x = e.x, y = e.y; // an ultimate is made of the Pokemon's own element
  vfx.push({ k: 'shock', x: x, y: y, r: R, life: 18, max: 18, c: e.ult ? '#fff6c0' : TLT[ty], rgb: e.ult ? '255,220,120' : TRGB[ty], ult: e.ult }); if (e.ult) vfx.push({ k: 'pillar', x: x, y: y, life: 30, max: 30, ty: ty });
  const ring = function (kind, n, o) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.2832, q = Math.sqrt(Math.random()), rr = R * q * 0.92, sw = o.swirl || 0, lf = (o.life || 26) * (0.6 + Math.random() * 0.7); P2({ k: kind, x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr * 0.66, z: o.z || 2, vx: Math.cos(a) * (o.out || 0.6) - Math.sin(a) * sw, vy: (Math.sin(a) * (o.out || 0.6) + Math.cos(a) * sw) * 0.66, vz: (o.up || 2) * (0.5 + Math.random()), life: lf, max: lf, s: (o.s || 4) * (0.7 + Math.random() * 0.6), ty: ty, c: pcol(kind, ty, i), d: Math.floor(q * (o.wave || 9)) }); } };
  if (e.ult) ring('spark', 30, { up: 5, out: 4, life: 18 });
  if (kd === 'fire') { ring('fire', Math.round(95 * m), { up: 2.2, life: 26, s: 5 }); ring('smoke', 14, { up: 0.8, life: 34, s: 6, wave: 22 }); ring('spark', 16, { up: 4, out: 3, life: 16 }); }
  else if (kd === 'water') { ring('water', Math.round(80 * m), { up: 4.6, out: 1.2, life: 34, s: 3.5 }); if (ty === T_POISON) ring('magic', 30, { up: 1, out: 0.6, life: 26, s: 4 }); ring('mist', 12, { up: 0.6, life: 26, s: 6 }); }
  else if (kd === 'spark' && sty === 2) { vfx.push({ k: 'bolts', x: x, y: y, r: R, life: 9, max: 9, ty: ty }); ring('spark', 46, { up: 3.4, out: 3.2, life: 14 }); ring('elec', 34, { up: 0.2, out: 0.2, life: 9, s: 3, z: 10 }); }
  else if (kd === 'spark') { ring('debris', 30, { up: 4.4, out: 1.8, life: 30, s: 3.5 }); ring('dust', 34, { up: 0.5, out: 2.2, life: 26, s: 6 }); ring('spark', 20, { up: 3.6, out: 3, life: 13 }); }
  else if (kd === 'ice') { ring('ice', 64, { up: 3.6, out: 1.4, life: 28, s: 3.5 }); ring('mist', 18, { up: 0.5, out: 1, life: 30, s: 7 }); }
  else if (kd === 'leaf') { ring('leaf', 64, { up: 2.4, out: 1, swirl: 2.2, life: 40, s: 3 }); ring('dust', 12, { out: 1.6, life: 22, s: 5 }); }
  else if (kd === 'wind') { ring('wind', 60, { up: 0.6, out: 1, swirl: 4, life: 16, z: 10 }); ring('dust', 30, { up: 0.6, out: 1.4, swirl: 2, life: 26, s: 6 }); }
  else if (kd === 'magic' || kd === 'shade') { ring(kd, Math.round(90 * m), { up: 1.5, out: 0.5, swirl: 1.6, life: 30, s: 5 }); ring('spark', 10, { up: 3, out: 2, life: 12 }); }
  else { ring('debris', 52, { up: 5, out: 1.8, life: 34, s: 4 }); ring('dust', 40, { up: 0.6, out: 2.4, life: 30, s: 7 }); ring('spark', 8, { up: 3, out: 3, life: 12 }); }
}
function sprayFx(e) { // a spray fills its whole cone, sweeping outward
  const ty = e.ty, kd0 = PKIND[TSTY[ty]], kd = kd0 === 'spark' && TSTY[ty] !== 2 ? 'dust' : kd0, sp = e.r / 13;
  for (let i = 0; i < 110; i++) { const a = e.a + (Math.random() * 2 - 1) * e.h, q = Math.random(), d0 = 14 + q * e.r * 0.8, lf = 9 + Math.random() * 9;
    P2({ k: kd, x: e.x + Math.cos(a) * d0, y: e.y + Math.sin(a) * d0 * 0.8, z: 8 + Math.random() * 14, vx: Math.cos(a) * sp * (0.5 + Math.random() * 0.6), vy: Math.sin(a) * sp * 0.8 * (0.5 + Math.random() * 0.6), vz: kd === 'water' || kd === 'debris' || kd === 'ice' ? 1.4 : 0.25, life: lf, max: lf, s: 3 + Math.random() * 2, ty: ty, c: pcol(kd, ty, i), d: Math.floor(q * 7) }); }
  const mk = kd === 'fire' ? 'smoke' : kd === 'ice' || kd === 'water' ? 'mist' : kd === 'wind' || kd === 'leaf' ? 'dust' : null;
  if (mk) for (let i = 0; i < 12; i++) { const a = e.a + (Math.random() * 2 - 1) * e.h, d0 = e.r * (0.3 + Math.random() * 0.6); emit(mk, e.x + Math.cos(a) * d0, e.y + Math.sin(a) * d0 * 0.8, 12, 1, { spd: 0.8, up: 0.5, life: 26, s: 7, delay: 10 }); }
  light(e.x + Math.cos(e.a) * e.r * 0.5, e.y + Math.sin(e.a) * e.r * 0.5, e.r * 0.9, TRGB[ty], 0.4);
}
function ringA() { const g = game(); return g ? g.turn() : 0; } // (since 1.122.0) the turn that keeps a flat ring level on the screen when the camera is turned: it had leaned with the ground
function drawVfx() { const rA = ringA();
  for (let i = vfx.length - 1; i >= 0; i--) { const f = vfx[i], k = f.life / f.max, e = 1 - k * k * k;
    if (f.k === 'shock') { light(f.x, f.y, f.r * 1.7, f.rgb, 0.55 * k); gA.globalAlpha = k * 0.8; gA.strokeStyle = f.c; gA.lineWidth = 2 + 4 * k; gA.beginPath(); gA.ellipse(f.x, f.y, f.r * e, f.r * e * 0.66, rA, 0, 6.2832); gA.stroke(); gA.globalAlpha = 1; gL.globalAlpha = k * 0.7 * BRT[fxAr]; gL.strokeStyle = '#ffffff'; gL.lineWidth = 2 + 3 * k; gL.beginPath(); gL.ellipse(f.x, f.y, f.r * e, f.r * e * 0.66, rA, 0, 6.2832); gL.stroke(); gL.globalAlpha = k * 0.6; gL.strokeStyle = f.c; gL.lineWidth = 3 + 9 * k; gL.beginPath(); gL.ellipse(f.x, f.y, f.r * e * 0.86, f.r * e * 0.57, rA, 0, 6.2832); gL.stroke(); if (k > 0.6) { gL.globalAlpha = (k - 0.6) * 2 * BRT[fxAr]; gL.fillStyle = '#ffffff'; gL.beginPath(); gL.ellipse(f.x, f.y, f.r * 0.5 * e, f.r * 0.33 * e, rA, 0, 6.2832); gL.fill(); } gL.globalAlpha = 1; }
    else if (f.k === 'bolts') { for (let j = 0; j < 9; j++) { const a = j * 0.698 + f.x, ex = f.x + Math.cos(a) * f.r * 0.95, ey = f.y + Math.sin(a) * f.r * 0.62; gL.strokeStyle = j % 2 ? '#fffbd0' : TCOL[f.ty]; gL.lineWidth = j % 2 ? PXS : PXS * 2; gL.beginPath(); gL.moveTo(f.x, f.y - 14); for (let q = 1; q < 5; q++) gL.lineTo(f.x + (ex - f.x) * q / 5 + (Math.random() - 0.5) * 22, f.y - 14 + (ey - f.y + 14) * q / 5 + (Math.random() - 0.5) * 16); gL.lineTo(ex, ey); gL.stroke(); } }
    else if (f.k === 'pillar') { light(f.x, f.y, 220, '255,230,150', 0.6 * k); if (!paused) { const kd = PKIND[TSTY[f.ty]], pk = kd === 'fire' || kd === 'ice' || kd === 'magic' || kd === 'shade' ? kd : kd === 'spark' && TSTY[f.ty] === 2 ? 'elec' : 'magic'; for (let q = 0; q < 9; q++) P2({ k: pk, x: f.x + (Math.random() - 0.5) * 70 * k, y: f.y + (Math.random() - 0.5) * 20, z: Math.random() * 40, vx: 0, vy: 0, vz: 7 + Math.random() * 6, life: 22, max: 22, s: 4, ty: f.ty, d: 0 }); emit('spark', f.x, f.y, 4, 2, { spd: 3, up: 6, life: 16 }); } }
    else if (f.k === 'flash') { const s = f.r * (1.25 - k * 0.55); light(f.x, f.y + 12, f.r * 4, f.rgb, 0.7 * k); gL.globalAlpha = Math.min(1, k * 1.6) * BRT[fxAr]; gL.strokeStyle = '#ffffff'; gL.lineWidth = PXS * (k > 0.5 ? 2 : 1); gL.beginPath(); for (let j = 0; j < 4; j++) { const an = f.a + 0.785 + j * 1.5708, l2 = s * (j % 2 ? 1.7 : 1.1); gL.moveTo(f.x + Math.cos(an) * s * 0.3, f.y + Math.sin(an) * s * 0.3); gL.lineTo(f.x + Math.cos(an) * l2, f.y + Math.sin(an) * l2); } gL.stroke(); gL.fillStyle = f.c; disc(gL, f.x, f.y, s * 0.62 * k); gL.fillStyle = '#ffffff'; disc(gL, f.x, f.y, s * 0.4 * k); gL.globalAlpha = 1; }
    else if (f.k === 'ripple') { gA.globalAlpha = k * 0.8; gA.strokeStyle = '#e8f6ff'; gA.lineWidth = PXS; gA.beginPath(); gA.ellipse(f.x, f.y, f.r * e, f.r * e * 0.6, rA, 0, 6.2832); gA.stroke(); gA.beginPath(); gA.ellipse(f.x, f.y, f.r * e * 0.55, f.r * e * 0.33, rA, 0, 6.2832); gA.stroke(); gA.globalAlpha = 1; }
    else if (f.k === 'frost') { gL.globalAlpha = Math.min(1, k * 2); gL.strokeStyle = '#e6f8ff'; gL.lineWidth = PXS; gL.beginPath(); for (let j = 0; j < 6; j++) { const an = f.a + j * 1.0472, l2 = f.r * e, bx = f.x + Math.cos(an) * l2 * 0.6, by = f.y + Math.sin(an) * l2 * 0.6; gL.moveTo(f.x, f.y); gL.lineTo(f.x + Math.cos(an) * l2, f.y + Math.sin(an) * l2); gL.moveTo(bx, by); gL.lineTo(bx + Math.cos(an + 0.8) * l2 * 0.3, by + Math.sin(an + 0.8) * l2 * 0.3); gL.moveTo(bx, by); gL.lineTo(bx + Math.cos(an - 0.8) * l2 * 0.3, by + Math.sin(an - 0.8) * l2 * 0.3); } gL.stroke(); gL.globalAlpha = 1; }
    if (!still() && --f.life <= 0) vfx.splice(i, 1); }
}
// Arena damage is painted once onto a layer over the floor, so it stays for the whole fight at no cost. It is painted texel by texel on the floor's own grid (a texel is two world pixels,
// the grain the floor is baked at). A mark darkens or recolours the ground under it, so it always sits in the arena's own
// colours: hard pixel edges, ordered-dither falloff, a dirt rim that catches the light round a dark pit, pixel cracks,
// and drag streaks behind dashes, beams and big knockbacks.
const SCB4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // 4x4 ordered dither, in sixteenths
const scRGB = function (h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const SCCHAR = ['#120a06', '#26150c', '#7a4020', '#3a2416'].map(scRGB); // a scorched pit
const scarExt = function (k, streak, R) { return streak ? R * 2.2 + 3 : R * (k === 'quake' ? 2.5 : k === 'crack' || k === 'zap' || k === 'frost' ? 1.9 : 1.7) + 3; }; // how far a mark reaches from its middle, in texels (up and down 0.8 of it, but for a streak)
// one mark, texel by texel: base is the ground under it, out what it makes of it, set which texels it touched. Shared by Battle's floor
// and the Royale's island (ar: Battle's arena, or -1; D: the pit, its wall, its lit rim and the loose dirt)
function scarPaint(k, ar, ty, streak, cx, cy, ax, ay, R, x0, y0, bw, bh, base, out, set, D, rnd) {
  const n = bw * bh, SQ = 0.62;
  const at = function (X, Y) { X = Math.floor(X) - x0; Y = Math.floor(Y) - y0; return X < 0 || Y < 0 || X >= bw || Y >= bh ? -1 : Y * bw + X; };
  const dk = function (p, f) { if (p < 0) return; const b0 = base[p * 3] * f, b1 = base[p * 3 + 1] * f, b2 = base[p * 3 + 2] * f, l = (b0 + b1 + b2) / 3, v = [l + (b0 - l) * 1.4, l + (b1 - l) * 1.4, l + (b2 - l) * 1.4]; if (v[0] + v[1] + v[2] < out[p * 3] + out[p * 3 + 1] + out[p * 3 + 2]) for (let c = 0; c < 3; c++) out[p * 3 + c] = Math.max(0, v[c]); set[p] = 1; }; // darken, keeping the ground's own hue (a shade, not grey; where marks overlap the darkest wins)
  const tn = function (p, col, t, f) { if (p < 0) return; for (let c = 0; c < 3; c++) out[p * 3 + c] = base[p * 3 + c] * (f || 1) * (1 - t) + col[c] * t; set[p] = 1; }; // tint the ground toward a colour
  const pt = function (p, col) { if (p < 0) return; out[p * 3] = col[0]; out[p * 3 + 1] = col[1]; out[p * 3 + 2] = col[2]; set[p] = 1; };
  const th = function (i, j) { return (SCB4[((y0 + j) & 3) * 4 + ((x0 + i) & 3)] + 0.5) / 16; }; // a texel's dither threshold (on the canvas grid, so overlapping marks agree)
  const w1 = rnd() * 6.28, w2 = rnd() * 6.28, w3 = rnd() * 6.28, wob = function (a) { return 1 + 0.1 * Math.sin(3 * a + w1) + 0.07 * Math.sin(5 * a + w2) + 0.05 * Math.sin(7 * a + w3); }; // the outline's wobble
  // every texel in turn: its distance from the centre in mark radii (squashed to lie on the ground), and how far up (ny < 0) or left (nx < 0) it sits
  let EA = null; // each texel's distance in mark radii, worked out once for all the passes
  const each = function (fn) { if (EA === null) { EA = new Float32Array(n); for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const lx = x0 + i + 0.5 - cx, ly = (y0 + j + 0.5 - cy) / SQ; const h = Math.hypot(lx, ly); EA[j * bw + i] = h > R * 1.9 ? 9 : h / (R * wob(Math.atan2(ly, lx))); } } // (the wobble is at most 1.22, so past 1.9 radii a texel is outside every pass)
    for (let j = 0; j < bh; j++) { const ny = (y0 + j + 0.5 - cy) / SQ / R; for (let i = 0; i < bw; i++) { const p = j * bw + i; if (EA[p] < 1.5) fn(p, EA[p], ny, th(i, j), (x0 + i + 0.5 - cx) / R); } } };
  const crack = function (sx, sy, ang, len, f, side, fork) { let X = sx, Y = sy; for (let s = 0; s < len; s++) { if (s % 3 === 0) ang += (rnd() - 0.5) * 0.8; X += Math.cos(ang); Y += Math.sin(ang) * SQ; dk(at(X, Y), f); if (side) { dk(at(X + 1, Y), 0.5 + f * 0.5); dk(at(X, Y + 1), 0.5 + f * 0.5); } if (fork && s === Math.floor(len * 0.45)) crack(X, Y, ang + (rnd() < 0.5 ? 0.7 : -0.7), len * 0.45, f, false, false); } }; // a wandering pixel line
  const cracks = function (nc, r0, r1, f, side) { for (let c = 0; c < nc; c++) { const a = c / nc * 6.2832 + (rnd() - 0.5) * 0.8; crack(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * SQ, a, r1 * (0.6 + rnd() * 0.5), f, side, r1 > 8); } };
  const halo = function (from, to, f) { each(function (p, dn, ny, t) { if (dn < from) dk(p, f); else if (dn < to) { const u = (dn - from) / (to - from); if (u < 0.35 || (1 - u) / 0.65 > t) dk(p, f); } }); }; // the ground scorched round it, dithered out
  const specks = function (nn, r0, r1, cols) { for (let s = 0; s < nn; s++) { const a = rnd() * 6.2832, q = R * (r0 + rnd() * (r1 - r0)), X = cx + Math.cos(a) * q, Y = cy + Math.sin(a) * q * SQ; pt(at(X, Y), cols[s % cols.length]); if (s % 3 === 0) pt(at(X + 1, Y), cols[s % cols.length]); } };
  const pit = function (C, deep) { each(function (p, dn, ny, t) { // a dark pit inside a lit rim
    if (dn >= 0.8 || (dn >= 0.72 && t > 0.6)) return;
    if (dn >= 0.6) pt(p, ny < -0.45 && t > 0.5 ? C[1] : C[2]); // the rim, brightest at the front
    else if (deep && dn < 0.3) pt(p, [C[0][0] * 0.45, C[0][1] * 0.45, C[0][2] * 0.45]);
    else pt(p, ny > 0.15 && dn > 0.36 ? C[1] : ny < -0.1 && dn > 0.3 ? [C[0][0] * 0.8, C[0][1] * 0.8, C[0][2] * 0.8] : C[0]); // the back wall in shadow, the front wall lit
  }); };
  if (streak) { // a drag streak along the ground: fuller in the middle, ragged along its length
    const vx = ax - cx, vy = ay - cy, L2 = vx * vx + vy * vy || 1, L = Math.sqrt(L2), ph = rnd() * 6.28, tc = ty === T_FIRE || ty === T_DRAGON ? 0.42 : ty === T_ELEC ? 0.5 : 0.62;
    const tint = ty === T_WATER ? [40, 80, 150] : ty === T_ICE ? [240, 250, 255] : ty === T_POISON ? [90, 36, 112] : ty === T_GHOST || ty === T_DARK ? [42, 24, 64] : null;
    for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
      const px = x0 + i + 0.5 - cx, py = y0 + j + 0.5 - cy, u = (px * vx + py * vy) / L2; if (u < 0 || u > 1) continue;
      const dist = Math.hypot(px - vx * u, py - vy * u); if (dist > R * 1.65) continue; // past the widest a streak gets
      const m = 0.62 + 0.28 * Math.sin(u * L * 0.16 + ph) + 0.18 * Math.sin(u * L * 0.43 + ph * 2) + 0.08 * Math.sin(u * L * 1.1 + ph * 3); if (m < 0.3 && u > 0.1) continue; // a gap between blotches
      const wd = R * 1.45 * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.4 + 0.05))) * m; if (dist > wd) continue;
      const p = j * bw + i, e2 = dist / wd; if (e2 >= 0.55 && (1 - e2) / 0.45 <= th(i, j)) continue;
      const f = e2 < 0.5 ? tc * 0.86 : tc; if (ty === T_ICE) tn(p, tint, e2 < 0.5 ? 0.3 : 0.2); else if (tint) tn(p, tint, 0.22, f); else dk(p, f);
    }
    if (ty === T_FIRE) for (let s = 0; s < L / 8; s++) { const u = rnd(); pt(at(cx + vx * u + (rnd() - 0.5) * R, cy + vy * u + (rnd() - 0.5) * R * 0.6), rnd() < 0.5 ? [255, 138, 42] : [200, 70, 20]); } // embers along a fire trail
  } else if (k === 'crater' || k === 'hole') { // a pit with a lit dirt rim; a dug hole is deeper, with the dirt heaped round it
    halo(0.8, k === 'hole' ? 1.2 : 1.36, k === 'hole' ? 0.72 : 0.55); each(function (p, dn, ny, t) { if (dn >= 0.78 && dn < 0.9 && t < 0.8) dk(p, 0.38); });
    if (k === 'crater') cracks(3 + (R > 11 ? 2 : 0), R * 0.7, R * 0.7, 0.4, false);
    pit(D, k === 'hole');
    if (k === 'hole') each(function (p, dn, ny, t, nx) { if (dn >= 0.8 && dn < 1.05 && t < 0.75) pt(p, nx + ny < 0 ? D[2] : D[3]); });
    specks(Math.round(k === 'hole' ? 10 + R : 3 + R / 2), 1.0, 1.6, [D[3], D[2]]);
  } else if (k === 'scorch') { // burnt ground with embers in it; a big hit burns a pit
    halo(0.6, R > 11 ? 1.5 : 1.3, 0.42);
    each(function (p, dn, ny, t) { if (dn < 0.45 || (dn < 0.6 && t < 0.7)) tn(p, SCCHAR[0], 0.55, 0.35); });
    if (R > 11) { cracks(5, R * 0.6, R * 0.8, 0.3, false); pit(SCCHAR, true); }
    specks(Math.round(3 + R / 3), 0.3, R > 11 ? 0.8 : 0.6, [[255, 138, 42], [255, 204, 85], [200, 70, 20]]);
  } else if (k === 'quake') { // the ground split open: long forked cracks from a sunken centre, the earth turned up round them
    each(function (p, dn, ny, t) { if (dn < 0.32) dk(p, 0.45); else if (dn < 0.5 && t < (0.5 - dn) / 0.18) dk(p, 0.6); });
    for (let c = 0; c < 9; c++) { const a = c / 9 * 6.2832 + (rnd() - 0.5) * 0.6; crack(cx + Math.cos(a) * R * 0.25, cy + Math.sin(a) * R * 0.25 * SQ, a, R * (1.2 + rnd() * 1.1), 0.3, true, true); }
    specks(Math.round(10 + R / 2), 0.4, 1.8, [D[3], D[2]]);
  } else if (k === 'crack') { each(function (p, dn, ny, t) { if (dn < 0.22) dk(p, 0.4); else if (dn < 0.34 && t < 0.5) dk(p, 0.55); }); cracks(6, R * 0.15, R * 0.9, 0.32, true); }
  else if (k === 'puddle') { // soaked ground (dark wet rock on the volcano), with a glint of light
    const WC = ar === 4 ? [60, 120, 190] : [36, 84, 160];
    halo(0.85, 1.15, 0.62); // the wet ground round it
    each(function (p, dn, ny, t, nx) { if (dn >= 0.85) return; if (ar === 3) { dk(p, dn > 0.65 ? 0.42 : 0.55); return; }
      if (dn > 0.68) tn(p, WC, 0.3, 0.55); /* the water's dark edge */ else tn(p, WC, 0.42, 0.78);
      if (dn > 0.5 && dn < 0.68 && ny > 0.25 && t > 0.4) tn(p, [200, 230, 255], 0.5); }); // light on the far side of the water
    for (let g = 0; g < 2; g++) { const X = Math.round(cx - R * (0.35 - g * 0.2)), Y = Math.round(cy - R * SQ * (0.3 - g * 0.18)), w = Math.max(2, Math.round(R * (0.45 - g * 0.2))); for (let u = 0; u < w; u++) pt(at(X + u, Y), ar === 3 ? [120, 110, 110] : [235, 248, 255]); } // a glint
  } else if (k === 'frost') { // whitened ground with ice crystals spreading out
    const ice = ar === 4, wc = [240, 250, 255];
    const IC = [170, 214, 240], LN = ice ? D[1] : [120, 176, 214];
    each(function (p, dn, ny, t) { if (dn < 0.6) tn(p, IC, ice ? 0.3 : 0.5); else if (dn < 0.8) tn(p, IC, ice ? 0.2 : 0.36); else if (dn < 1.1 && (1.1 - dn) / 0.3 > t) tn(p, IC, ice ? 0.12 : 0.22); });
    for (let c = 0; c < 6; c++) { const a = c / 6 * 6.2832 + rnd() * 0.4, len = R * (0.8 + rnd() * 0.35); let X = cx, Y = cy; for (let s = 1; s <= len; s++) { X += Math.cos(a); Y += Math.sin(a) * SQ; pt(at(X, Y), s > len * 0.7 ? wc : LN); if (s === Math.round(len * 0.5)) for (const b of [-0.9, 0.9]) { let bx = X, by = Y; for (let u = 0; u < len * 0.3; u++) { bx += Math.cos(a + b); by += Math.sin(a + b) * SQ; pt(at(bx, by), LN); } } } } // six arms, each with a pair of side branches
    specks(4, 0.9, 1.3, [wc]);
  } else if (k === 'zap') { // a burn mark with jagged scorch lines, sparks still glowing at their tips
    halo(0.25, 0.7, 0.5); each(function (p, dn, ny, t) { if (dn < 0.22) dk(p, 0.3); });
    for (let c = 0; c < 5; c++) { const a = c / 5 * 6.2832 + rnd(); let X = cx, Y = cy, an = a; const len = R * (1.0 + rnd() * 0.5); for (let s = 0; s < len; s++) { if (s % 2 === 0) an = a + (rnd() < 0.5 ? -0.9 : 0.9); X += Math.cos(an); Y += Math.sin(an) * SQ; dk(at(X, Y), 0.25); if (s < len * 0.5) dk(at(X + 1, Y), 0.45); } pt(at(X, Y), [255, 232, 96]); pt(at(X + 1, Y), [255, 255, 200]); } // a jagged scorch line, its tip still glowing
  } else if (k === 'leaf') { // torn-up turf and leaves
    halo(0.35, 0.9, 0.58); each(function (p, dn, ny, t) { if (dn < 0.3) pt(p, ny < -0.1 ? D[0] : D[1]); else if (dn < 0.4 && t < 0.6) pt(p, D[3]); }); // the turf torn up, soil showing
    for (let c = 0; c < 5; c++) { const a = c / 5 * 6.2832 + rnd() * 0.6; crack(cx + Math.cos(a) * R * 0.35, cy + Math.sin(a) * R * 0.35 * SQ, a, R * 0.5, 0.45, false, false); } // grass scored outward
    const G = [[196, 232, 96], [120, 192, 64], [80, 150, 44]], OL = [30, 62, 22];
    for (let c = 0; c < 7 + R / 3; c++) { const a = rnd() * 6.2832, q = R * (0.4 + Math.sqrt(rnd()) * 0.95), X = Math.round(cx + Math.cos(a) * q), Y = Math.round(cy + Math.sin(a) * q * SQ), col = G[c % 3], v = c % 2; // a leaf: three or four texels, dark edged, with a shadow under it
      pt(at(X - 1, Y), OL); pt(at(X + 2, Y + v), OL); dk(at(X, Y + 1), 0.45); dk(at(X + 1, Y + 1 + v), 0.45); pt(at(X, Y), col); pt(at(X + 1, Y + v), col); if (v) pt(at(X + 1, Y), G[(c + 1) % 3]); pt(at(X, Y - 1), [Math.min(255, col[0] + 40), Math.min(255, col[1] + 20), col[2]]); }
  } else if (k === 'ooze') { // a poison stain, bubbling
    each(function (p, dn, ny, t) { if (dn < 0.8 || (dn < 1.05 && (1.05 - dn) / 0.25 > t)) tn(p, dn < 0.45 ? [138, 58, 176] : [90, 36, 112], dn < 0.45 ? 0.55 : 0.4, 0.6); });
    specks(Math.round(3 + R / 4), 0.1, 0.7, [[224, 160, 255], [176, 96, 220]]);
  } else if (k === 'burn2') { // a shadow burnt into the ground
    halo(0.75, 1.15, 0.5); each(function (p, dn, ny, t) { if (dn < 0.75) tn(p, [42, 24, 64], dn < 0.45 ? 0.5 : 0.38, 0.5); });
    cracks(4, R * 0.4, R * 0.8, 0.35, false); specks(3, 0.2, 0.9, [[176, 112, 224]]);
  } else if (k === 'splinter') { // broken boards: dark gaps between the planks, splinters standing up round the hole
    halo(0.75, 1.2, 0.62);
    each(function (p, dn, ny, t) { if (dn < 0.6) pt(p, (y0 + Math.floor(p / bw)) % 4 === 0 ? [20, 12, 6] : [44, 28, 14]); else if (dn < 0.78 && t < 0.65) pt(p, ny < 0 ? [232, 200, 144] : [160, 120, 72]); });
    for (let c = 0; c < 3; c++) crack(cx + (rnd() - 0.5) * R * 0.6, cy + (rnd() - 0.5) * R * 0.3, rnd() < 0.5 ? 0 : Math.PI, R * (0.8 + rnd() * 0.6), 0.35, false, false);
    specks(6, 0.8, 1.4, [[232, 200, 144], [190, 150, 96]]);
  } else if (k === 'rubble') { // a broken rock: chunks lit from the top-left, each with a shadow
    halo(0.6, 1.25, 0.7); const OC = (OBC[ar] || OBC[0]).map(scRGB);
    for (let c = 0; c < 8 + R / 4; c++) { const a = rnd() * 6.2832, q = R * Math.sqrt(rnd()) * 1.2, X = Math.round(cx + Math.cos(a) * q), Y = Math.round(cy + Math.sin(a) * q * SQ), w = 2 + (c % 2), h = c % 3 === 0 ? 3 : 2;
      for (let u = 0; u < w; u++) { dk(at(X + u, Y + h), 0.5); for (let v = 0; v < h; v++) pt(at(X + u, Y + v), u + v === 0 ? OC[2] : u === w - 1 || v === h - 1 ? OC[1] : OC[0]); } }
  }
}
function atlSway(g, n, x, y, s, amp, t) { // atl, in four bands from the foot up, each pushed along by the wind at its height
  const im = artImg(ATL_URL), q = ATL[n]; if (!im || !q) return false; s = s || (n.charAt(0) === 's' ? 2 : 1);
  const zy = y * 1.41421356, top = amp * (Math.sin(t * 1.25 + x * 0.031 + zy * 0.017) + 0.4 * Math.sin(t * 2.7 + zy * 0.05)), sn = function (v) { return Math.round(v / 2) * 2; };
  const dx = sn(x - q[2] * s / 2), dy = sn(y - q[3] * s), H = q[3];
  if (Math.abs(top) < 0.5 * s) { g.drawImage(im, q[0], q[1], q[2], H, dx, dy, q[2] * s, H * s); return true; }
  for (let b = 0; b < 4; b++) { const r0 = Math.round(H * b / 4), r1 = Math.round(H * (b + 1) / 4); if (r1 <= r0) continue;
    const off = Math.round(top * (1 - (r0 + r1) / 2 / H) / s) * s; g.drawImage(im, q[0], q[1] + r0, q[2], r1 - r0, dx + off, dy + r0 * s, q[2] * s, (r1 - r0) * s); }
  return true;
}
const CL = { T: new Map(), n: 0 }, CL_C = 2, CL_L = 16, CL_TS = 256, CL_VX = 0.006 / 0.0016, CL_VY = 0.0035 / (0.0016 * 1.41421356); // (VX, VY: the wind, in world px a second)
function clN(x, y) { // value noise from a sine hash
  const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const h = function (a, b) { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); }, a = h(ix, iy), b = h(ix + 1, iy), c = h(ix, iy + 1), d = h(ix + 1, iy + 1), u = a + (b - a) * fx;
  return u + (c + (d - c) * fx - u) * fy; }
function clAt(wx, wy, t) { const px = wx * 0.0016 + t * 0.006, py = wy * 1.41421356 * 0.0016 + t * 0.0035, v = clN(px, py) * 0.65 + clN(px * 2.3, py * 2.3) * 0.35, k = Math.min(1, Math.max(0, (v - 0.52) / 0.26)); return k * k * (3 - 2 * k); } // (hdCloud)
function clTile(ti, tj) { // one 256 px tile of the cloud pattern, in pattern space (the world slid along the wind: the clouds only drift, they never change shape); 2 px cells, solid inside a cloud and half as dark along its edge; null where it is clear sky
  const key = (ti + 30000) * 60000 + tj + 30000; let e = CL.T.get(key);
  if (e !== undefined) { CL.T.delete(key); CL.T.set(key, e); return e; } // (set again: the Map keeps the most recently used last)
  if (CL.n <= 0) return undefined; CL.n--; // (a few new tiles a frame)
  const TS = CL_TS, C = CL_C, L = CL_L, N = TS / C, k = L / C, lw = TS / L + 1, X0 = ti * TS, Y0 = tj * TS, lat = new Float32Array(lw * lw);
  let hi = 0; for (let j = 0; j < lw; j++) for (let i = 0; i < lw; i++) { const v = clAt(X0 + i * L, Y0 + j * L, 0); lat[j * lw + i] = v; if (v > hi) hi = v; }
  e = null;
  if (hi > 0.44) { const cv = document.createElement('canvas'); cv.width = cv.height = N; const cg = cv.getContext('2d'), id = cg.createImageData(N, N), px = new Uint32Array(id.data.buffer), sh = ((51 << 24) | (54 << 16) | (22 << 8) | 12) >>> 0, sh2 = ((26 << 24) | (54 << 16) | (22 << 8) | 12) >>> 0; // (sh: rgba 12,22,54,.2 as an ABGR word; sh2 half as dark, along the edge)
    for (let y = 0; y < N; y++) { const ly = y / k, j = ly | 0, fy = ly - j; for (let x = 0; x < N; x++) { const lx = x / k, i = lx | 0, fx = lx - i, o = j * lw + i, a = lat[o] + (lat[o + 1] - lat[o]) * fx, b = lat[o + lw] + (lat[o + lw + 1] - lat[o + lw]) * fx, v = a + (b - a) * fy;
      if (v > 0.56) px[y * N + x] = sh; else if (v > 0.44) px[y * N + x] = sh2; } }
    cg.putImageData(id, 0, 0); e = cv; }
  CL.T.set(key, e); if (CL.T.size > 96) CL.T.delete(CL.T.keys().next().value); return e;
}
function clDraw(g, x0, y0, x1, y1, t, f) { // the cloud shade over this world box (f: how strong, 1 in the open)
  const C = CL_C, TS = CL_TS, ox = Math.round(CL_VX * t / C) * C, oy = Math.round(CL_VY * t / C) * C, // (the wind's drift so far, in whole cells: pattern = world + o)
    i0 = Math.floor((x0 + ox) / TS), i1 = Math.floor((x1 + ox) / TS), j0 = Math.floor((y0 + oy) / TS), j1 = Math.floor((y1 + oy) / TS);
  CL.n = CL.T.size ? 2 : 64; const sm = g.imageSmoothingEnabled, ga = g.globalAlpha; g.imageSmoothingEnabled = false; g.globalAlpha = f;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const e = clTile(i, j); if (e) g.drawImage(e, i * TS - ox, j * TS - oy, TS, TS); }
  g.imageSmoothingEnabled = sm; g.globalAlpha = ga;
  for (let j = j0 - 1; j <= j1 + 1 && CL.n > 0; j++) for (let i = i0 - 1; i <= i1 + 1 && CL.n > 0; i++) clTile(i, j); // (the ring just outside the view, worked out ahead when there is time)
}
// ===== GROUND SHOCKS (since 1.31.0; looks only): a big hit sends a ridge running out through the ground =====
// Under each ring the floor is drawn again lifted a few px, with the earth of its face showing under it and its top
// edge in the sun: the ground heaves up as the wave passes. Scenery, obstacles and item balls ride up on it as it
// reaches their feet, dust kicks up along it, and in the Royale it ripples any water it crosses. SHAKE OFF in Settings
// turns it off with the camera shake. A ring is an ellipse 0.7 as tall as wide, like the hit rings.
const GS = [], GS_SQ = 0.7, GS_W = 8; let gsClock = 0, gsLastT = -1e9, gsLastA = 0, gsOff = false; // (gsOff: the ridge isn't drawn, so nothing rides it: the Royale's turned stacked view, since 1.99.0)
function gsAdd(x, y, R, a) { if (!st.shake) return; if (gsClock - gsLastT < 48 && a <= gsLastA + 0.5) return; gsLastT = gsClock; gsLastA = a; if (GS.length >= 4) GS.shift(); // (one at a time: a flurry of hits makes one ridge, so a big hit stays big)
   GS.push({ x: x, y: y, R: R, a0: a, t: 0, T: Math.round(R / 4.5) + 10, r: 0, a: a }); }
function gsStep(dusty) { // once a tick: rings grow (fast, then slowing) and sink back; dust along them
  gsClock++; for (let i = GS.length - 1; i >= 0; i--) { const s = GS[i], k = ++s.t / s.T; if (k >= 1) { GS.splice(i, 1); continue; } s.r = s.R * (1 - (1 - k) * (1 - k)); s.a = s.a0 * (1 - k) * (1 - k * 0.3);
    if (s.t % 2 === 0 && s.a > 1) for (let q = 0; q < 2; q++) { const an = Math.random() * 6.2832, x = s.x + Math.cos(an) * s.r, y = s.y + Math.sin(an) * s.r * GS_SQ; if (!dusty || dusty(x, y)) emit('dust', x, y, 2, 1, { spd: 0.6, up: 0.9, life: 20, s: 4 }); } }
}
function gsLift(x, y) { // how far (px) the ground at (x, y) is lifted: whatever stands there rides up on the ridge
  if (gsOff) return 0; let h = 0; for (let i = 0; i < GS.length; i++) { const s = GS[i], d = Math.abs(Math.hypot(x - s.x, (y - s.y) / GS_SQ) - s.r); if (d < GS_W + 3) h += s.a * Math.min(1, (GS_W + 3 - d) / 3); } return h; }
function gsFloor(g, draw) { // the floor again in a band under each ring, lifted: the face of the ridge in shadow under it, its top edge lit
  for (let i = 0; i < GS.length; i++) { const s = GS[i], r = s.r, a = Math.round(s.a); if (r < GS_W + 4 || a < 1) continue; const ro = r + GS_W, ri = r - GS_W, f = Math.min(1, s.a / 3);
    const band = function (dy) { g.beginPath(); g.ellipse(s.x, s.y + dy, ro, ro * GS_SQ, 0, 0, 6.2832); g.ellipse(s.x, s.y + dy, ri, ri * GS_SQ, 0, 0, 6.2832); g.clip('evenodd'); };
    g.save(); band(0); g.globalAlpha = 0.55 * f; g.fillStyle = '#3a2a1a'; g.fillRect(s.x - ro, s.y - ro, ro * 2, ro * 2); g.globalAlpha = 1; // (the face, where the lifted band no longer covers)
    band(-a); g.translate(0, -a); draw(g, s.x - ro, s.y - ro * GS_SQ, s.x + ro, s.y + ro * GS_SQ + a); g.restore();
    g.globalAlpha = 0.35 * f; g.strokeStyle = '#fff4d6'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(s.x, s.y - a, ro - 0.75, (ro - 0.75) * GS_SQ, 0, 3.4, 6.02); g.stroke(); g.beginPath(); g.ellipse(s.x, s.y - a, ri + 0.75, (ri + 0.75) * GS_SQ, 0, 0.3, 2.84); g.stroke(); g.globalAlpha = 1; } // (the sunlit lips: the outer one at the back, the inner one in front)
}
