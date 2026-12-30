'use strict';
// Battle: beams, made of Mystery Dungeon's own beam pictures.
// ===== BEAMS (since 1.137.0; looks only) =====
// A beam was light the game painted itself (1.133.0), beside moves that were the games' own art. Mystery Dungeon has beams of its own: the two of
// Solar Beam and Hyper Beam, and the pillars of light it stands on the ground, in nine colours, which swell open, throb, and close. Laid along the
// way a beam goes, they are what every beam is made of now, in the fighters' own pixels, with what the move itself is made of (flames, foam,
// petals) running down it (mdBeam, js/battle/attacks.js). Which sheet a move has: part b of its art (js/battle/attackart.js), or its type's here.
const BM_TYPE = mdTypes('', '/3', 'Column_White Column_Blue Column_White Column_Purple Column_Brown Column_Brown Column_Green Column_Purple Column_White Column_Red Column_Blue Column_Green Column_Yellow Column_Pink Beam_2 Column_Purple Column_Black Beam_Pink');
const bmCv = [null, null], bmNow = []; let bmS = null; // each fighter's beam, drawn small and turned; what mdDraw has to lay down this frame; a small canvas a body is cut out on
function bmOf(mv, d) { const X = mdRaw(mv, d); return (X && X.b || [BM_TYPE[mv.t]])[0]; }
// Which of its pictures: age ticks since it went off, left ticks to go. A pillar opens over three, throbs, and closes over three.
function bmFrame(E, age, left, t) { const n = MFX_F[E.f].v[0], calm = RMQ.matches; if (n < 14) return calm ? 0 : Math.floor(t / E.ft) % Math.min(3, n); if (left <= 6) return 13 - (left >> 1); return age < 6 ? age >> 1 : calm ? 5 : 3 + Math.floor(t / 3) % 7; }
// A beam in g from (0, 0) downwards, n of its pixels long and s times as wide as its sheet has it, rounded at both ends.
function bmRod(g, f, fr, n, s) {
  const im = mdImg(f); if (!im) return false; const v = MFX_F[f].v, w = v[3] * s, h = v[2] >> 1, cap = function () { g.drawImage(im, fr * v[1], h, v[1], h, -v[1] * s / 2, 0, v[1] * s, h * s); };
  if (v[4] <= 1) g.drawImage(im, fr * v[3], v[2], v[3], 1, -w / 2, 0, w, n); else for (let y = 0; y < n; y += v[4]) { const q = Math.min(v[4], n - y); g.drawImage(im, fr * v[3], v[2], v[3], q, -w / 2, y, w, q); }
  if (v[1] <= 1) return true; g.save(); g.translate(0, n); cap(); g.restore(); if (v[6] > 1) { const q = v[6] >> 1; g.drawImage(im, fr * v[5], v[2] + v[4], v[5], q, -v[5] * s / 2, -q * s, v[5] * s, q * s); } else { g.save(); g.scale(1, -1); cap(); g.restore(); } return true; }
// A clean canvas for fighter pi's, W by H of the art's pixels, whose corner stands at (x, y) in the world.
function bmPage(pi, W, H, x, y) { let c = bmCv[pi]; if (!c) { c = bmCv[pi] = document.createElement('canvas'); c.width = c.height = 1; c.g = c.getContext('2d'); } if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); } const g = c.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; bmNow.push({ c: c, w: W, h: H, x: x, y: y }); return g; }
function bmLayAll() { for (let i = 0; i < bmNow.length; i++) { const b = bmNow[i]; ctx.drawImage(b.c, 0, 0, b.w, b.h, b.x, b.y, b.w * mdK, b.h * mdK); } bmNow.length = 0; }
// The other fighter, when it stands in a wide beam from (x1, y1) along (ux, uy), len long and w to each side: dark against the light. (Beams go over the fighters, so it is drawn into it.)
function bmCaught(pi, g, x0, y0, x1, y1, ux, uy, len, w, ink) {
  const Q = S.pl[pi], R = fpS[pi]; if (!R || !R.set || !alive(Q) || Q.air || wtHid(pi)) return; const px = Q.x - x1, py = Q.y - 12 - y1, al = px * ux + py * uy; if (al < 0 || al > len + 20 || Math.abs(px * uy - py * ux) > w * 1.3 + PR) return;
  const K = mdK, W = Math.ceil(130 * R.sc / K), H = W, x = Math.round((Q.x - x0) / K) - (W >> 1), y = Math.round((Q.y - y0) / K) - Math.round(H * 0.66); if (!bmS) { bmS = document.createElement('canvas'); bmS.g = bmS.getContext('2d'); } if (bmS.width < W || bmS.height < H) { bmS.width = Math.max(bmS.width, W); bmS.height = Math.max(bmS.height, H); }
  const s = bmS.g, B = wtBody(pi), k = R.sc / K; s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.globalAlpha = 1; s.clearRect(0, 0, bmS.width, bmS.height); s.imageSmoothingEnabled = false; s.setTransform(1, 0, 0, 1, -x, -y); scDraw(s, R.set, Q.an, R.tm, Q.row, Math.round((Q.x + poOff[pi][0] + B.kx - x0) / K), Math.round((Q.y + 2 + poOff[pi][1] + B.ky - y0) / K), Math.abs(k - 1) < 0.05 ? 1 : k, null);
  s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-atop'; s.globalAlpha = 0.5; s.fillStyle = ink; s.fillRect(0, 0, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.85; g.drawImage(bmS, 0, 0, W, H, x, y, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
// Fighter pi's beam as it is this frame (B: P.beam), from (x1, y1) to (x2, y2), w to each side. How far it reaches yet, in world px; 0: its sheet isn't in
function bmDraw(pi, mv, d, B, x1, y1, x2, y2, w, t) {
  const E = bmOf(mv, d), v = MFX_F[E.f].v; if (!mdImg(E.f)) return 0; const K = mdK = bxSc(MD_SC), T = mv.q.dur || 25, age = B.hold ? 9 : T - B.t, left = B.hold ? 99 : B.t; // (in a clash its time stands still: it is all there)
  const a = Math.atan2(y2 - y1, x2 - x1), ux = Math.cos(a), uy = Math.sin(a), n = Math.hypot(x2 - x1, y2 - y1) * (B.ln ? 1 : Math.min(1, (age + 1) / 4)), k = v[0] < 14 ? Math.min(1, (age + 2) / 6, Math.max(0.2, left / 5)) : 1, s = w * 2.24 / K / v[3] * k, pad = Math.ceil(w * 2.4 / K) + 4;
  const x0 = bxOn(Math.min(x1, x1 + ux * n)) - pad * K, y0 = bxOn(Math.min(y1, y1 + uy * n)) - pad * K, W = Math.ceil(Math.abs(ux) * n / K) + pad * 2, H = Math.ceil(Math.abs(uy) * n / K) + pad * 2, g = bmPage(pi, W, H, x0, y0);
  g.translate((x1 - x0) / K, (y1 - y0) / K); g.rotate(a - 1.5708); bmRod(g, E.f, bmFrame(E, age, left, t), n / K, s); if (w >= 16) bmCaught(1 - pi, g, x0, y0, x1, y1, ux, uy, n, w, TDK[mv.t]); return Math.max(1, n); }
// An Ultimate's jets (turnA, js/battle/rules.js): each bends back from the way it turns, so it is laid in short lengths. False: its sheet isn't in
function bmJets(pi, mv, d, x, y, q, B, n, t) {
  const E = bmOf(mv, d), v = MFX_F[E.f].v, im = mdImg(E.f); if (!mdOn() || !im) return false; const K = mdK = bxSc(MD_SC), R = q.len + q.w * 3, W = Math.ceil(R * 2 / K), x0 = bxOn(x) - (W >> 1) * K, y0 = bxOn(y) - (W >> 1) * K, g = bmPage(pi, W, W, x0, y0), fr = bmFrame(E, n, B.t, t), M = mdOf(mv, 'beam', d), run = M && M.run;
  const at = function (j, r) { const a = turnA(q, B, j, n, r); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
  for (let j = 0; j < q.jets; j++) { const len = B.ln[j] || 20; let p = at(j, 14); for (let r = 22; ; r += 8) { const e = r >= len, u = at(j, Math.min(r, len)), a = Math.atan2(u[1] - p[1], u[0] - p[0]), L = Math.hypot(u[0] - p[0], u[1] - p[1]) / K, s = q.w * 2.24 * (0.5 + 0.5 * Math.min(1, r / 70)) / K / v[3]; g.setTransform(1, 0, 0, 1, (p[0] - x0) / K, (p[1] - y0) / K); g.rotate(a - 1.5708); if (e) bmRod(g, E.f, fr, L, s); else g.drawImage(im, fr * v[3], v[2], v[3], 1, -v[3] * s / 2, -0.5, v[3] * s, L + 1.5); p = u; if (e) break; }
    if (run && mdIn(run)) for (let r = 26 + (t * 9 + j * 41) % 104; r < len; r += 104) { const u = at(j, r), o = at(j, r - 6), F = run[Math.floor(r / 104) % run.length]; mdPut(F, F.s + (Math.floor(t / F.ft) + Math.floor(r / 104)) % F.n, u[0], u[1], Math.atan2(u[1] - o[1], u[0] - o[0])); } } return true; }
function bmClash(x, y, t) { // where two beams meet: a star that throbs, and puffs of both their colours thrown off it. false: the old one stands in
  const E = MD_CLASH; if (!mdOn() || !mdIn([E])) return false; mdPut(E, E.s + (RMQ.matches ? 0 : Math.floor(t / E.ft) % E.n), x, y, 0); if (still() || !mdOnce('clash', RMQ.matches ? 12 : 5)) return true;
  for (let k = 0; k < 2; k++) { const P = S.pl[k], B = P.beam; if (!B) continue; const a = Math.random() * 6.2832; mdAdd(MD_PUFF[mdInk(MV(act(P).m, B.mi), act(P).m.dex)], x + Math.cos(a) * 16, y + 14 + Math.sin(a) * 14, 0, { up: 14, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.4 }); } return true; }
