'use strict';
// Battle: the Ultimate's cut-in, Mega Evolution on screen, the camera's punch, and combos.
// Ultimate cut-in: a banner in the move's type colour slashes across the screen for 0.4 s with the Pokemon's portrait and the
// move's name. The match itself freezes for a beat when the ultimate starts (S.hitstop in step), so the banner lands on a still frame.
const CUT_MS = 400, cutImg = {}; let cut = null;
// The camera leans in on big moments (FEEL zoom: ultimates, beam clashes, KOs): fast in, a hold, eased back out, in real time,
// so it plays through the freeze frames. A stronger lean takes over from a weaker one. A heavy hit also kicks the camera a few
// pixels along the blow. SHAKE OFF in Settings turns both off.
let zp = null, zk = 1, zw = 0, kickX = 0, kickY = 0;
function ultShow(pi, ty) { const P = S.pl[pi], M = act(P).m; spCheer(P.x, P.y, 480, 2, 0.3); spFq += 10; if (!mdOn()) efkCharge(P, ty, function (P) { return P.cast && P.cast.ult; }); cutIn(pi); ledSay(mvName(M, 9) + '!', TLT[M.ultMv.t], 1900); } // an Ultimate begins
function mgStart(e) { const G = MEGA[e.d], o = scGet(e.d); if (!G) return; mgS[e.pi] = { t: 0, G: G, ty: e.ty, h: o ? o.h * o.s : 44, rgb: G.c.map(mgRgb) };
  if (!msndPlay('#mega', 'cast')) sfx('charge'); padRumble(600, 0.15, 0.35); ledSay(G.how + '!', G.c[1], 1500); }
function mgTick() { // one of the effects' ticks, for each side's show
  for (let k = 0; k < 2; k++) { const Q = mgS[k]; if (!Q) continue; const P = S.pl[k], c = Q.G.c, n = ++Q.t, x = P.x, y = P.y, rm = RMQ.matches;
    if (n < MG_POP - 6 && !rm) for (let q = 0; q < 3; q++) { const a = Math.random() * 6.2832, d = 74 + Math.random() * 60, T = 12 + Math.floor(Math.random() * 9), u = Math.cos(a) * d, v = Math.sin(a) * d; P2({ k: 'mote', x: x + u, y: y + v * 0.3, z: Q.h * 0.45 + v * 0.55, vx: -u / T, vy: -v * 0.3 / T, vz: -v * 0.55 / T, life: T, max: T, s: 3 + Math.random() * 2, c: q ? c[q - 1] : '#ffffff', d: 0 }); }
    if (n === MG_POP) { const N = scGet(Q.G.dex), h = Q.h; if (N) Q.h = N.h * N.s;
      if (!msndPlay('#mega', 'boom')) sfx('ult'); cry(Q.G.dex, 1, 0.6); padRumble(320, 0.9, 0.7); spCheer(x, y, 0, 4, 0.6); spFq += 16; if (st.shake) trauma = Math.min(1, trauma + 0.45); gsAdd(x, y, 110, 3.5);
      vfx.push({ k: 'shock', x: x, y: y, r: 130, life: 22, max: 22, c: c[0], rgb: Q.rgb[0] }, { k: 'shock', x: x, y: y, r: 84, life: 15, max: 15, c: '#ffffff', rgb: '255,255,255' });
      if (!rm) { for (let q = 0; q < 34; q++) { const a = q * 0.1848 + Math.random() * 0.1, w = 1.6 + Math.random() * 2.6, L = 26 + Math.random() * 18; P2({ k: 'debris', x: x + Math.cos(a) * h * 0.4, y: y + Math.sin(a) * h * 0.2, z: h * (0.15 + Math.random() * 0.8), vx: Math.cos(a) * w, vy: Math.sin(a) * w * 0.6, vz: 1.5 + Math.random() * 3.2, life: L, max: L, s: 3 + Math.random() * 3, c: q % 3 ? c[q % 2] : MG_RB[q % 6], d: 0 }); } emit('spark', x, y, h * 0.5, 16, { spd: 6, up: 3, life: 16 }); } } // the shell's pieces
    if (n === MG_END) { ultShow(k, Q.ty); sfx('charge'); } if (n >= MG_END + MG_OUT) mgS[k] = null; }
}
function mgDark() { // the ground goes dark round it, and it lights the ground
  for (let k = 0; k < 2; k++) { const Q = mgS[k]; if (!Q) continue; const P = S.pl[k], t = Q.t, out = t > MG_END ? Math.max(0, 1 - (t - MG_END) / MG_OUT) : 1, b = Math.min(1, t / MG_POP); ctx.fillStyle = 'rgba(6,6,24,' + (0.68 * Math.min(1, t / 9) * out).toFixed(3) + ')'; ctx.fillRect(-MG, -MG, AW + MG * 2, AH + MG * 2); light(P.x, P.y, 80 + 90 * b, Q.rgb[0], (0.2 + 0.6 * b) * out); light(P.x, P.y, 50 + 40 * b, Q.rgb[1], 0.5 * b * out); } }
function mgShell() { // the shell, in the pixel layers over it
  for (let k = 0; k < 2; k++) { const Q = mgS[k]; if (!Q || Q.t < 5 || Q.t >= MG_POP) continue; const t = Q.t, u = Math.min(1, (t - 5) / 17), rm = RMQ.matches, R = Math.max(28, Q.h * 0.78) * (1 - Math.pow(1 - u, 3)) + (rm ? 0 : Math.sin(t * 0.9) * 1.4), x = S.pl[k].x, y = S.pl[k].y + 2 - Q.h * 0.46; if (R >= 3) mgShellAt(gA, gL, x, y, R, Q.G.c, t, PXS); } }
function mgUrl() { return mgIcU || (mgIcU = mgSign().toDataURL()); }
function mgWords() { // over the new form: the sign and its name, inside the part of the view the floating words keep to
  for (let k = 0; k < 2; k++) { const Q = mgS[k]; if (!Q || Q.t < MG_POP + 3) continue; const u = Q.t - MG_POP - 3, al = Q.t > MG_END ? Math.max(0, 1 - (Q.t - MG_END) / 10) : Math.min(1, u / 4), rm = RMQ.matches, q = Math.min(1, u / 9) - 1, sc = rm ? 1 : 1 + 2.4 * q * q * q + 1.4 * q * q, s = Q.G.name.toUpperCase() + '!', im = Q.G.ic === undefined ? null : mgSign();
    ctx.globalAlpha = al; const wL = camX + (camFL + 4 - vw / 2) / zoom, wR = camX + ((camFR || vw) - 4 - vw / 2) / zoom, wT = camY + (Math.max(camFT, camHB) + 4 - vh * 0.44) / zoom, hw = bxWide(ctx, s, 22) / 2 + 3, x = clamp(S.pl[k].x, wL + hw, Math.max(wL + hw, wR - hw)), y = Math.max(S.pl[k].y - Q.h - 16, wT + (im ? 66 : 18));
    if (im) { light(x, y - 38, 60, '255,255,255', 0.25 * al); ctx.save(); ctx.translate(x, y - 38); ctx.scale(sc * 1.5, sc * 1.5); ctx.imageSmoothingEnabled = false; ctx.drawImage(im, -im.width / 2, -im.height / 2); ctx.restore(); }
    bxSay(ctx, s, '#ffffff', x, y, 1, 22); ctx.globalAlpha = 1; } }
function mgPose(Q, F, set) { const o = scGet(F.evD), t = Q.t; if (!o || !set) return set || o; if (t >= MG_POP) return set; if (RMQ.matches || t < 10) return o; const k = (t - 10) / (MG_POP - 10); return Math.sin(k * k * 50) <= 0 ? o : set; } // which form's picture shows: the old one, the two by turns, faster and faster, then the new one
function mgTime(Q, P, F, t, set) { animOf(P, F, t, set); if (!CROSS[F.m.dex]) P.row = P.fx < 0 ? 7 : 1; const u = Q.t - MG_POP, T = u >= 0 && set ? scAnim(set, 'Shoot').tot : 0; P.an = u < 0 ? 'Charge' : u < T ? 'Shoot' : 'Idle'; return u < 0 ? Q.t : u < T ? u : u - T; } // (the fight's clock stands still, so it moves by the show's: it turns to face you, trembles in the shell, and rears up and roars as it comes out)
function mgWash(Q) { const t = Q.t; return 'rgba(255,255,255,' + (t < MG_POP ? clamp((t - 3) / 9, 0, 1) : Math.max(0, 1 - (t - MG_POP) / 12)).toFixed(2) + ')'; }
function zoomPunch(e) { if (!st.shake) return; const now = performance.now(); if (zp && now - zp.t0 < zp.d * 0.55 && zp.z > e.z) return; zp = { x: e.x, y: e.y, z: e.z, d: e.d, t0: now }; }
function zoomTick(dt) { if (FN.on) { fnZoom(dt); return; } zw = 0;
  if (zp) { const u = (performance.now() - zp.t0) / zp.d; if (u >= 1) zp = null; else { const w = u < 0.15 ? u / 0.15 : u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45; zw = w * w * (3 - 2 * w); } }
  zk = zp ? 1 + (zp.z - 1) * zw : 1; zoom = zoomBase * zk; const kd = Math.exp(-dt / 70); kickX *= kd; kickY *= kd; }
// Combo counter: hits in a row by one side (a hit on them ends it), shown at that side's edge of the screen from the second hit.
const comboSeen = [{ n: 0, t: 0 }, { n: 0, t: 0 }];
function comboX(right, y) { // where a side's counter starts: at its edge of the screen, or clear of whatever stands there: the pause button, the moves, the team (since 1.138.1: on a phone held sideways it had counted under them)
  const cr = cv.getBoundingClientRect(); let x = right ? vw - 16 : 16; for (const n of ['pz', 'btns', 'teambar', 'stick']) { const e = $(n), r = e && e.getBoundingClientRect(); if (!r || !r.width || r.top - cr.top > y + 4 || r.bottom - cr.top < y - 40) continue; const a = r.left - cr.left, b = r.right - cr.left; if (right ? b > vw - 90 : a < 90) x = right ? Math.min(x, a - 12) : Math.max(x, b + 12); } return x; }
function drawCombo() {
  for (let k = 0; k < 2; k++) { const Q = S.pl[k], C = comboSeen[k], n = Q.comboT > 0 ? Q.combo : 0; if (n > C.n) C.t = performance.now(); C.n = n; if (n < 2) continue;
    const pop = Math.max(0, 1 - (performance.now() - C.t) / 160), up = RMQ.matches ? 0 : pop > 0.6 ? 2 : pop > 0.2 ? 1 : 0, right = k === 1, y = Math.max(vh < 520 ? 96 : 116, camHB + 50), /* (since 1.70.0 under the health bars wherever they are: under an iPhone's top inset they hid it) */ x = comboX(right, y), col = n >= 8 ? '#ff5a6a' : n >= 5 ? '#ff9a3c' : '#ffd23f';
    ctx.imageSmoothingEnabled = false; ctx.globalAlpha = Math.min(1, Q.comboT / 20); const w = right ? bxSay(ctx, 'HITS', '#ffffff', x, y, 2, 18) : bxSay(ctx, String(n), col, x, y, 0, 42, up); if (right) bxSay(ctx, String(n), col, x - w - 8, y, 2, 42, up); else bxSay(ctx, 'HITS', '#ffffff', x + w + 8, y, 0, 18); ctx.globalAlpha = 1; }
  ctx.textAlign = 'center'; }
function cutPortrait(dex) { let im = cutImg[dex]; if (!im) { im = cutImg[dex] = new Image(); purl(dex).then(function (u) { im.src = u; }, function () {}); } return im; }
function cutIn(pi) { const M = act(S.pl[pi]).m; cut = { pi: pi, im: cutPortrait(M.dex), who: CROSS[M.dex] ? CROSS[M.dex].name : M.name, s: mvName(M, 9).toUpperCase().replace(/!*$/, '!'), c: TCOL[M.ultMv.t] || '#ffd23f', t0: performance.now() }; }
function drawCut() {
  if (!cut) return; const now = performance.now(), p = (now - cut.t0) / CUT_MS; if (p >= 1 || p < 0) { cut = null; return; }
  const dir = cut.pi ? -1 : 1, H = Math.round(Math.min(150, Math.max(86, vh * 0.17))), W = Math.hypot(vw, vh) + 80, cy = vh * 0.4;
  const ein = 1 - Math.pow(1 - Math.min(1, p / 0.18), 3), eout = p > 0.78 ? Math.pow((p - 0.78) / 0.22, 2) : 0, rm = RMQ.matches, off = rm ? 0 : dir * ((ein - 1) * W + eout * W); // slides in, holds, slides out the far side (when the device asks for less motion: fades in and out where it stands, since 1.61.0)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(6,6,24,' + (0.4 * ein * (1 - eout)) + ')'; ctx.fillRect(0, 0, vw, vh);
  ctx.translate(Math.round(vw / 2 + off), Math.round(cy)); if (rm) ctx.globalAlpha = ein * (1 - eout);
  const Z = vh < 520 ? 3 : 4, sl = function (x) { return -dir * Math.round(x * 0.125 / Z) * Z; }; // (since 1.131.0 its slope climbs in steps, Z px at a time, so nothing on it is turned or blurred)
  for (let x = -Math.ceil(W / 2 / Z / 8) * Z * 8; x < W / 2; x += Z * 8) { const y = sl(x + Z * 4), b = function (c, y0, h) { ctx.fillStyle = c; ctx.fillRect(x, y + y0, Z * 8, h); }; b('#101830', -H / 2 - Z * 3, H + Z * 7); b('#ffffff', -H / 2 - Z * 2, H + Z * 4); b(cut.c, -H / 2, H); b(bxMix(cut.c, 0.4), -H / 2, Z); b(bxMix(cut.c, -0.22), H * 0.18, H * 0.32); b(bxMix(cut.c, -0.4), H / 2 - Z, Z); }
  ctx.fillStyle = 'rgba(255,255,255,.42)'; for (let i = 0; i < 16; i++) { const len = 70 + (i * 53) % 130, x = Math.round((((i * 211 + (rm ? 0 : now * 2.2 * dir)) % (W + 300) + W + 300) % (W + 300) - W / 2 - 150) / Z) * Z, y = Math.round((-H / 2 + 8 + ((i * 37) % (H - 16))) / Z) * Z; for (let q = 0; q < len; q += Z * 4) ctx.fillRect(x + q, sl(x + q) + y, Z * 4, Z > 3 && i % 3 ? 2 : Z); } // speed lines
  const sb = camFR - camFL > 0 && camFR - camFL < vw - 1, Lx = sb ? camFL - vw / 2 + 8 : -vw / 2 + Math.max(0, (vw - 900) / 2), Rx = sb ? camFR - vw / 2 - 8 : vw / 2 - Math.max(0, (vw - 900) / 2); // where the portrait and words go: the middle 900 px, or (since 1.70.0) on a phone held sideways the strip between the stick and the buttons, which had hidden the foe's
  const ps = Math.round(H * 0.94 / 40) * 40 || 80, px = dir > 0 ? Lx + 18 : Rx - 18 - ps, im = cut.im; // the portrait, at a whole-number scale
  const py = sl(px + ps / 2) - ps / 2, fr = function (c, e, y) { ctx.fillStyle = c; ctx.fillRect(px - e, py - e + Z + y, ps + e * 2, ps + e * 2 - Z * 2); ctx.fillRect(px - e + Z, py - e + y, ps + e * 2 - Z * 2, ps + e * 2); }; fr('#101830', Z * 2, Z); fr('#101830', Z * 2, 0); fr('#ffffff', Z, 0); ctx.fillStyle = bxMix(cut.c, -0.55); ctx.fillRect(px, py, ps, ps);
  if (im.complete && im.naturalWidth) ctx.drawImage(im, px, py, ps, ps);
  const room = Rx - Lx - ps - 70, tx = dir > 0 ? px + ps + 22 : px - 22, al = dir > 0 ? 0 : 2, f1 = bxFit(ctx, cut.s, H * 0.44, room), ws = cut.s.split(' '); let ln = [cut.s], fs = f1;
  if (f1 < H * 0.3 && ws.length > 1) { let two = null; for (let k = 1; k < ws.length; k++) { const a = ws.slice(0, k).join(' '), b = ws.slice(k).join(' '), f = Math.min(bxFit(ctx, a, H * 0.32, room), bxFit(ctx, b, H * 0.32, room)); if (!two || f > two.f) two = { a: a, b: b, f: f }; } if (two.f > f1) { fs = two.f; ln = [two.a, two.b]; } } // (since 1.70.0) too long for one line: two, else smaller
  const wm = Math.max.apply(null, ln.map(function (s) { return bxWide(ctx, s, fs); })), ty = sl(tx + (dir > 0 ? 1 : -1) * wm / 2); for (let k = 0; k < ln.length; k++) bxSay(ctx, ln[k], '#ffffff', tx, ty + H * 0.13 + (ln.length > 1 ? (k ? 0.85 : -0.15) * fs : fs * 0.35), al, fs);
  bxSay(ctx, cut.who.toUpperCase(), '#ffd23f', tx, ty - H * 0.22, al, bxFit(ctx, cut.who.toUpperCase(), Math.max(14, H * 0.19), room));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.globalAlpha = 1;
}
