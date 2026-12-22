'use strict';
// Battle: the crowd that cheers, camera flashes and confetti.
// ===== STADIUM EXTRAS (since 1.33.0; Battle, looks only): a crowd that cheers, camera flashes and confetti =====
// Pokemon that suit the arena watch from just outside the field: in front of the stadium's stands, under the forest's
// trees, on the beach and in the sea round the pier, on the volcano's basalt, at the edge of the ice and among the ruins. They are the HeartGold/SoulSilver
// walkers (assets/ow/pokemon), turned to face the fight. A knockout sets the whole crowd hopping, and an ultimate or
// one of the hardest hits sets off the ones near it, some with a "!", a heart or a note over their heads. In the
// stadium, cameras flash in the stands, more at the big moments. The last knockout of a match brings confetti down
// over the field.
const SP = [], SPF = [], SPC = []; let spFq = 0, spCq = 0; // (SPF: camera flashes; SPC: confetti; spFq, spCq: how many more to come)
const SP_DEX = [[25, 35, 39, 52, 54, 133, 1, 4, 7, 66, 113, 143, 122, 106, 107], // Stadium: fans on the floor round the stage
  [10, 11, 12, 13, 14, 16, 21, 25, 46, 48, 56, 102, 123, 127], // Forest: bugs, birds, Mankey and Exeggcute under the trees round the clearing
  [54, 79, 86, 116, 118, 120, 129, 131, 7, 60, 72, 98], // Seaside: swimming round the pier
  [37, 58, 77, 126, 4, 5, 74, 111, 136, 66], // Volcano: fire and rock types on the basalt's edge
  [86, 87, 124, 131, 90, 91, 79, 133, 143, 27], // Ice: along the edge of the ice
  [74, 41, 92, 93, 63, 104, 105, 138, 140, 142, 66, 27, 50, 96]]; // Ruins: ghosts, fossils and diggers at the platform's edge
const SP_BEACH = [54, 79, 7, 60, 98, 99, 90, 120, 52, 25, 39, 133, 1]; // (and the ones on the sand behind the pier)
// where each arena's Pokémon stand: [top row y, bottom row y, left x, right x, swimming, the top row's first x, and its last]
const SP_AT = [[STD.top + 3, AH + 66, -22, AW + 22, 0], [2, AH + 7, -4, AW + 4, 0], [-52, AH + 100, -42, AW + 48, 1, 10, 640], [4, AH + 9, -4, AW + 4, 0], [-8, AH + 7, -11, AW + 11, 0], [-6, AH + 8, -8, AW + 8, 0]];
const SP_ICON = { '!': ['..X..', '..X..', '..X..', '.....', '..X..'], h: ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..'], n: ['..XX.', '..X.X', '..X..', 'XXX..', 'XX...'] }, SP_ICOL = { '!': '#e0303a', h: '#f04878', n: '#3050c8' };
const SP_CONF = [['#ff5a5a', '#b83030'], ['#ffd23f', '#c09018'], ['#4a8cf0', '#2a58b0'], ['#58d070', '#2e9048'], ['#f08ac0', '#b8508a'], ['#ffffff', '#c8ccd8'], ['#b070e0', '#7840a8']];
function spBuild(ai) { // a fresh crowd for this match
  SP.length = SPF.length = SPC.length = 0; spFq = spCq = 0; const A = SP_AT[ai] || SP_AT[0]; let last = -1, L = ai === 2 ? SP_BEACH : SP_DEX[ai] || SP_DEX[0], sw = 0;
  const pick = function () { let d = L[Math.floor(Math.random() * L.length)]; if (d === last) d = L[(L.indexOf(d) + 1) % L.length]; last = d; owGet(d); return d; };
  const add = function (x, y) { SP.push({ x: Math.round(x), y: Math.round(y), dex: pick(), row: 0, ph: Math.floor(Math.random() * 48), rt: 0, c: 0, h: 0, ht: 0, em: null, et: 0, sw: sw }); };
  const line = function (y, n, j, x0, x1) { for (let i = 0; i < n; i++) add(x0 + (x1 - x0) * (i + 0.5) / n + (Math.random() - 0.5) * j, y + (sw ? (Math.random() - 0.5) * 10 : 0)); };
  line(A[0], ai ? 7 : 4, 70, A[5] || 70, A[6] || AW - 70); if (A[4]) { L = SP_DEX[ai]; sw = 1; } line(A[1], 7, 70, 70, AW - 70);
  for (const x of [A[2], A[3]]) for (let i = 0; i < 2; i++) add(x, AH * (0.33 + i * 0.34) + (Math.random() - 0.5) * 60);
}
function spCheer(x, y, R, hops, emo) { // the crowd within R of (x, y) (R 0: all of it) hops and cheers
  crCheer(x, y, R && R + 160, hops * 2.7 + 3);
  for (let i = 0; i < SP.length; i++) { const s = SP[i]; if (R && Math.hypot(s.x - x, s.y - y) > R) continue; if (R && Math.random() < 0.3) continue; // (not all of them at a nearer moment)
    if (s.h === 0) { s.c = 1 + Math.floor(Math.random() * 12); s.ht = 0; } s.h = Math.max(s.h, hops + (Math.random() < 0.5 ? 1 : 0));
    if (Math.random() < emo) { s.em = Math.random() < 0.5 ? '!' : Math.random() < 0.5 ? 'h' : 'n'; s.et = 70; } }
}
function spConfetti() { spCq = 300; const v = spView(), y = v[1] + (v[3] - v[1]) * 0.6; for (let k = 0; k < 2; k++) for (let i = 0; i < 120; i++) { const sd = k ? -1 : 1; spPiece(k ? v[2] - 10 : v[0] + 10, y, sd * (2 + Math.random() * 5), -(4.5 + Math.random() * 5)); } } // two cannons from the sides of the view (above the move buttons), then a fall over it
function spPiece(x, y, vx, vy) { if (SPC.length < 600) SPC.push({ x: x, y: y, vx: vx, vy: vy, ph: Math.random() * 6.28, w: 0.08 + Math.random() * 0.14, f: Math.random(), c: SP_CONF[Math.floor(Math.random() * SP_CONF.length)], t: 0 }); }
function spView() { return [camX - vw / 2 / zoom, camY - vh * 0.44 / zoom, camX + vw / 2 / zoom, camY + vh * 0.56 / zoom]; } // the world box on screen
function spStep() { // once a frame, with the particles
  const P0 = S.pl[0], P1 = S.pl[1], mx = (P0.x + P1.x) / 2, my = (P0.y + P1.y) / 2;
  for (let i = 0; i < SP.length; i++) { const s = SP[i]; s.ph++;
    if (--s.rt <= 0) { s.rt = 20 + Math.floor(Math.random() * 30); const a = Math.atan2(my - s.y, mx - s.x); s.row = ((2 - Math.round(a / 0.7854)) % 8 + 8) % 8; } // (turned to the fight, now and then)
    if (s.c > 0) s.c--; else if (s.h > 0 && ++s.ht >= 16) { s.ht = 0; s.h--; } if (s.et > 0) s.et--; }
  const v = spView();
  if (S.arena === 0) { // cameras flash in the stands that are on screen
    if (RMQ.matches) spFq = 0; else if (Math.random() < 0.04 || (spFq > 0 && Math.random() < 0.5)) { if (spFq > 0) spFq--; const B = []; /* (no camera flashes when the device asks for less motion) */
      if (v[1] < STD.top) B.push([Math.max(v[0], -MG), -MG + 4, Math.min(v[2], AW + MG), STD.top - 12]);
      if (v[3] > AH + STD.bot) B.push([Math.max(v[0], -MG), AH + STD.bot + 8, Math.min(v[2], AW + MG), AH + MG - 4]);
      if (v[0] < -40) B.push([-MG + 4, Math.max(v[1], -26), -40, Math.min(v[3], AH + 26)]);
      if (v[2] > AW + 40) B.push([AW + 40, Math.max(v[1], -26), AW + MG - 4, Math.min(v[3], AH + 26)]);
      if (B.length) { const b = B[Math.floor(Math.random() * B.length)], y0 = Math.max(b[1], v[1] + 80 / zoom), // (not under the bars at the top of the screen)
         y1 = Math.min(b[3], v[3] - 6); if (b[2] > b[0] && y1 > y0) SPF.push({ x: Math.round(b[0] + Math.random() * (b[2] - b[0])), y: Math.round(y0 + Math.random() * (y1 - y0)), t: 0 }); } } }
  for (let i = SPF.length - 1; i >= 0; i--) if (++SPF[i].t >= 7) SPF.splice(i, 1);
  if (spCq > 0) for (let k = 0; k < 3 && spCq > 0; k++, spCq--) spPiece(v[0] + Math.random() * (v[2] - v[0]), v[1] - 8 - Math.random() * 30, (Math.random() - 0.5) * 1.2, 0.4 + Math.random() * 0.6);
  for (let i = SPC.length - 1; i >= 0; i--) { const c = SPC[i]; c.t++; c.vy = Math.min(c.vy + 0.16, 0.7 + c.f * 0.5); c.vx *= 0.97; c.ph += c.w; c.x += c.vx + Math.sin(c.ph) * 0.45; c.y += c.vy; if (c.y > v[3] + 30 || c.t > 520) SPC.splice(i, 1); }
}
function spDraw(s) { // one of the crowd, feet at (x, y)
  const set = owGet(s.dex); if (!set) return; const k = clamp(set.s * 0.72, 0.8, 1.35), hop = s.c === 0 && s.h > 0 && !RMQ.matches ? Math.round(Math.sin(s.ht / 16 * Math.PI) * 5) : 0, x = s.x, y = s.y - hop;
  if (s.sw) { const wl = s.y - 7 + Math.round(Math.sin((s.ph + s.x) * 0.06) * 1.5); ctx.save(); ctx.beginPath(); ctx.rect(x - 40, wl - 90, 80, 90); ctx.clip(); scDraw(ctx, set, hop ? 'Hop' : 'Idle', hop ? s.ht : s.ph, s.row, x, y, k); ctx.restore(); // (swimming: under the water line it is hidden)
    ctx.globalAlpha = 0.55; ctx.strokeStyle = '#e8f6ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, wl, 11 + (s.ph >> 3) % 3, 3.5, 0, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1; }
  else { ctx.globalAlpha = 0.3 - hop * 0.03; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, s.y, 9, 3.5, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; scDraw(ctx, set, hop ? 'Hop' : 'Idle', hop ? s.ht : s.ph, s.row, x, y, k); }
  if (s.et > 0 && s.em) { const top = Math.round(y - set.h * k - 18), bx = x - 7, I = SP_ICON[s.em]; ctx.globalAlpha = Math.min(1, s.et / 10);
    ctx.fillStyle = '#16203a'; ctx.fillRect(bx - 1, top - 1, 16, 16); ctx.fillRect(x - 2, top + 15, 4, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(bx, top, 14, 14); ctx.fillRect(x - 1, top + 14, 2, 2);
    ctx.fillStyle = SP_ICOL[s.em]; for (let r = 0; r < 5; r++) for (let q = 0; q < 5; q++) if (I[r][q] === 'X') ctx.fillRect(bx + 2 + q * 2, top + 2 + r * 2, 2, 2); ctx.globalAlpha = 1; }
}
function spDrawTop() { // camera flashes and confetti, over everything on the field
  for (let i = 0; i < SPF.length; i++) { const f = SPF[i], a = f.t < 2 ? 7 : f.t < 4 ? 4 : 1, x = f.x, y = f.y;
    if (f.t < 4) { ctx.globalAlpha = f.t < 2 ? 0.45 : 0.22; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, a * 2.2, 0, 6.2832); ctx.fill(); }
    ctx.globalAlpha = f.t < 5 ? 1 : 0.6; ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y - 1, 3, 3); if (a > 1) { ctx.fillRect(x - a, y, a * 2 + 1, 1); ctx.fillRect(x, y - a, 1, a * 2 + 1); } }
  for (let i = 0; i < SPC.length; i++) { const c = SPC[i], fl = Math.cos(c.ph * 1.3); ctx.globalAlpha = c.t > 460 ? (520 - c.t) / 60 : 1; ctx.fillStyle = fl < 0 ? c.c[1] : c.c[0]; const w = Math.abs(fl) > 0.7 ? 4 : Math.abs(fl) > 0.3 ? 2 : 1; ctx.fillRect(Math.round(c.x) - (w >> 1), Math.round(c.y), w, 3); } // (a 4x3 slip turning over: narrower edge-on, its back darker)
  ctx.globalAlpha = 1;
}
// Screen shake: two sines at unrelated rates on the real clock, so a shake rolls and settles instead of buzzing like
// static the way a fresh random offset every frame does. a is the full swing in world px.
const CLOUDY = [1, 0.6, 1, 0, 1, 1]; // how much cloud shade drifts over each arena (Grass, Forest under its canopy, Seaside, Volcano in its own smoke, Ice, Ruins)
