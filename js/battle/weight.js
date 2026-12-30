'use strict';
// Battle: weight: bodies that squash, stretch and recoil, knock-outs that fly, health that drains, and who is standing on the floor.
// ===== WEIGHT (since 1.131.0; looks only) =====
// Each side has a body on two springs: one for its height (wound up in a cast, stretched as it lets go, flattened by a landing), one for where a blow
// has knocked it. They are driven by what changed in the match since the last effects tick, so they work the same online, and go on while a hard hit
// holds the match still. The match itself never reads them.
const WT = [null, null];
function wtNew(P) { const F = act(P); return { F: F, hp: F.hp, lag: F.hp, hold: 0, sq: 0, sv: 0, jx: 0, jy: 0, ux: 0, uy: 0, x: P.x, y: P.y, run: 0, sd: 1, cast: null, air: false, dodge: false, dash: false, mv: false, ko: 0, kx: 0, ky: 0, kz: 0, vx: 0, vy: 0, vz: 0, hid: true, ht: 99, hs: 0, hx: 0, hy: 0, ct: 99 }; }
function wtStart() { WT[0] = WT[1] = null; }
function wtHid(pi) { const w = swapA[pi]; return !!w && S.t - w.t0 < SW_OPEN + (w.out ? SW_R : 0); } // still in its ball
function wtAway(P, E) { const dx = P.x - E.x, dy = P.y - E.y, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }
function wtTick() { // once an effects tick
  alWho.length = 0; const calm = RMQ.matches;
  for (let pi = 0; pi < 2; pi++) { const P = S.pl[pi], E = S.pl[1 - pi], F = act(P), M = F.m; let b = WT[pi]; if (!b || b.F !== F) b = WT[pi] = wtNew(P);
    let vx = P.x - b.x, vy = P.y - b.y; if (Math.abs(vx) + Math.abs(vy) > 40) vx = vy = 0; b.x = P.x; b.y = P.y; const hid = wtHid(pi), sp = Math.hypot(vx, vy), a = P.air, low = !a && !hid && P.koT === 0 && F.hp > 0;
    if (b.hid && !hid) { b.sv += 0.17; alWave(P.x, P.y, 70, 0.8); } b.hid = hid;
    const d = b.hp - F.hp, stop = S.hitstop > 0; b.hp = F.hp; b.ht++; b.ct++; if (d > 0.4) { b.hold = 22; const k = clamp(d / F.mhp * 3.2, 0.1, 1); if (d > F.mhp * 0.03) { const u = wtAway(P, E); if (b.ht > 5 || k > b.hs) { b.ht = 0; b.hs = k; b.hx = u[0]; b.hy = u[1]; } b.ux += u[0] * (2 + 7 * k); b.uy += u[1] * (1.2 + 4 * k); b.sv += 0.05 + 0.15 * k; } else { b.sv += 0.03; if (b.ct > 7) b.ct = 0; } } else if (d < -0.4) { b.sv -= 0.06; b.lag = Math.max(b.lag, 0); }
    if (F.hp >= b.lag) b.lag = F.hp; else if (b.hold > 0) b.hold--; else { b.lag += (F.hp - b.lag) * 0.14; if (b.lag - F.hp < 0.4) b.lag = F.hp; }
    let to = 0; const C = P.cast; if (C) to = (C.ult ? 0.2 : 0.11) * (1 - C.t / C.t0); else if (P.beam) to = 0.05 + (calm ? 0 : Math.random() * 0.03); else if (P.guard > 0) to = 0.05;
    if (b.cast && !C && low) { b.sv -= b.cast === 2 ? 0.2 : 0.12; if (!P.dash && !P.flurry) { b.ux -= (P.fx || 0) * (b.cast === 2 ? 5 : 2.4); b.uy -= (P.fy || 0) * (b.cast === 2 ? 3 : 1.4); } if (b.cast === 2) alWave(P.x, P.y, 120, 1.3); } b.cast = C ? (C.ult ? 2 : 1) : null; // (it lets go: up on its toes, and pushed back by its own shot)
    if (!!a !== b.air) { b.air = !!a; if (a) b.sv -= 0.14; else if (low) { b.sv += 0.24; alLand(P.x, P.y, 1); } }
    const dg = P.dodgeT > 0, ds = !!P.dash; if (dg !== b.dodge) { b.dodge = dg; b.sv += dg ? -0.1 : 0.09; if (dg && low) alStep(P.x, P.y + 3, -vx, -vy, 0, true); } if (ds !== b.dash) { b.dash = ds; b.sv += ds ? 0.1 : 0.12; if (!ds && low) alWave(P.x, P.y, 60, 0.8); }
    const mv = low && sp > 0.6; if (CROSS[M.dex] && P.row !== b.row) { if (b.row !== undefined && low) b.sv += 0.07; b.row = P.row; } /* (it has only two sides to show: it squeezes as it turns) */ if (mv !== b.mv) { b.mv = mv; b.sv += mv ? -0.03 : 0.045; }
    b.sv = (b.sv + (to - b.sq) * 0.24) * 0.74; b.sq = clamp(b.sq + b.sv, -0.34, 0.42); { const g = stop && b.ht < 40 ? 0.04 : 0.3; b.ux = (b.ux - b.jx * g) * 0.68; b.uy = (b.uy - b.jy * g) * 0.68; } /* (while a hard hit holds everything still it stays where it was knocked) */ b.jx = clamp(b.jx + b.ux, -16, 16); b.jy = clamp(b.jy + b.uy, -11, 11);
    if (P.koT > 0) { if (P.koT < 32 && !b.gone) { b.gone = true; mdFade(P.x + b.kx, P.y + b.ky); } if (!b.ko) { b.ko = 1; const u = wtAway(P, E), fin = !P.team.some(function (T) { return T.hp > 0; }), f = calm ? 0 : fin ? 1.35 : 1; b.vx = u[0] * 3.1 * f; b.vy = u[1] * 1.7 * f; b.vz = 4.4 * f; b.jx = b.jy = b.ux = b.uy = 0; b.sv = -0.12 * f; } // knocked out: it flies, bounces and lies there
      if (b.ko < 4) { b.kx += b.vx; b.ky += b.vy; b.kz += b.vz; b.vz -= 0.33; const X = clamp(P.x + b.kx, 22, AW - 22), Y = clamp(P.y + b.ky, 30, AH - 12); b.kx = X - P.x; b.ky = Y - P.y; if (b.kz <= 0 && b.vz < 0) { b.kz = 0; b.sv += 0.13 + 0.03 * -b.vz; if (!calm) { alLand(X, Y, 0.8 / b.ko); mdThud(X, Y, b.ko); emit('dust', X, Y, 1, 5, { spd: 1.6, up: 0.4, life: 22, s: 6 }); } b.ko++; b.vz *= -0.46; b.vx *= 0.5; b.vy *= 0.5; if (b.ko >= 4) b.vx = b.vy = b.vz = 0; } } }
    else { b.gone = false; b.ko = b.kx = b.ky = 0; if (S.over && low && !calm && !(F.st && (F.st.k === 2 || F.st.k === 3))) { if (b.kz <= 0 && b.vz <= 0) { if (!(b.run-- > 0)) { b.vz = 3.1; b.sv -= 0.1; b.run = 9; } } else { b.kz += b.vz; b.vz -= 0.36; if (b.kz <= 0) { b.kz = b.vz = 0; b.sv += 0.13; alWave(P.x, P.y, 44, 0.6); } } } else b.kz = 0; } // (the winner jumps for joy)
    if (!low) continue; const fly = M.lo === 'f' || M.lo === 'h', wet = !!(P.wet || P.soak > 0); alWho.push([P.x, P.y]); alBody(P.x, P.y, vx, vy, 24, fly ? 0.35 : 1); if (S.over) continue;
    if (!fly && sp > 0.3) { alScrapeTo(b, P.x, P.y + 3, ds || dg); b.run += sp; if (b.run > (ds || dg ? 11 : 17)) { b.run = 0; b.sd = -b.sd; alStep(P.x, P.y + 3, vx / sp, vy / sp, 5 * b.sd, ds || dg || P.haste > 0, wet); } } else b.ix = undefined; }
  for (let i = 0; i < S.crit.length; i++) { const c = S.crit[i]; if (S.t < c.t0 || c.die > 0) continue; alWho.push([c.x, c.y]); if (!CFLY[c.k]) alBody(c.x, c.y, c.vx || 0, c.vy || 0, 15, 0.4); }
  alTick(); }
function alScrapeTo(b, x, y, hard) { if (hard && b.ix !== undefined) alScrape(b.ix, b.iy, x, y); b.ix = x; b.iy = y; }
function wtBody(pi) { return WT[pi] || (WT[pi] = wtNew(S.pl[pi])); }
function wtScale(b) { const q = RMQ.matches ? b.sq * 0.35 : b.sq; return Math.abs(q) < 0.014 ? [1, 1] : [1 + q * 0.85, 1 - q]; } // (at rest its pixels are square)
function wtLag(b, F) { return F.mhp ? clamp(b.lag / F.mhp, 0, 1) : 0; }
// A body that has been struck: white for a moment, then its hurt pose, shaking along the blow for as long as the fight is held still (since 1.138.0: it had stayed a white shape all that time)
function wtFlash(b) { const m = RMQ.matches, w = 2 + Math.round(b.hs * 2); return b.ht < w ? m ? 0.5 : 1 : b.ht < w + 3 ? 0.4 : b.ct < 2 ? 0.45 : 0; }
function wtShake(b) { if (RMQ.matches || b.ht > 40) return null; const k = S.hitstop > 0 ? 1 : 1 - b.ht / 10; if (k <= 0) return null; const a = (1.3 + 2.6 * b.hs) * k * (b.ht >> 1 & 1 ? 1 : -1); return [b.hx * a, b.hy * a * 0.5]; }
