'use strict';
// Core: pixel-art effects drawn in code (assets/vendor/pixelfx.js).

// ===== PIXELFX: code-drawn pixel art effects =====
// Status conditions, speed boosts, supply pickups, level-ups, Center heals, faints and the winner's confetti also play an
// effect from pixelfx (MIT, assets/vendor/pixelfx, built by tools/pixelfx_bundle.mjs). Each effect is a small piece of
// code that writes pixels into a low-resolution frame at the effect layers' grain (PXS world px a pixel). The status
// effects wrap the Pokémon's own sprite: the frame it is showing becomes the effect's body, so a frozen Pokémon turns
// into an ice statue of itself and flames lick off its own outline. The crossover fighters' attacks take theirs from it
// too (see "Crossover fighters' moves" below). The 187 KB script (78 KB gzipped) loads with the first battle; until it
// is ready, or with PIXEL EFFECTS off, the drawn particles and the Pokémon move looks carry on alone.
const PFX_LIB = 'assets/vendor/pixelfx/pixelfx.min.js?v=5294518-2';
const PFX_ST = { 1: 'lightning/electrified', 2: 'status/sleep', 3: 'status/frozen', 4: 'status/burning', 5: 'status/poisoned' };
let PFX = null, pfxLibP = null, pfxSeq = 0;
const pfxCv = document.createElement('canvas'), pfxCg = pfxCv.getContext('2d', { willReadFrequently: true });
function pfxOn() { return !!(PFX && st.pfx !== false); }
function pfxLoad() {
  if (pfxLibP || st.pfx === false) return;
  pfxLibP = new Promise(function (ok, no) { if (window.PIXELFX) return ok(); const s = document.createElement('script'); s.src = PFX_LIB; s.onload = ok; s.onerror = no; document.head.appendChild(s); })
    .then(function () { if (!window.PIXELFX || !window.PIXELFX.fx) throw new Error('pixelfx'); PFX = { L: window.PIXELFX, live: [], att: new Map(), t: -1, fr: 0 }; }).catch(function () { PFX = null; }); // (since 1.103.0 a file that loads without the library in it counts as not loaded: the first effect had thrown, every frame)
}
function pfxNew(id, o) {
  const mod = PFX.L.fx[id]; if (!mod) return null; const m = mod.meta || {}, sz = m.size || [64, 64], og = m.origin || [sz[0] / 2, sz[1]];
  const fx = PFX.L.createFx(mod, o);
  return { id: id, mod: mod, fx: fx, o: fx.options, f: null, cv: null, g: null, img: null, l: Math.max(og[0], sz[0] - og[0]) + 6, u: og[1] + 6, d: sz[1] - og[1] + 6, seen: 0, age: 0 };
}
// The sprite frame a Pokémon is showing, as an effect body: { mask, pixels, x, y, w, h, head, chest } with its feet at 0, 0,
// at one pixel per PXS world px. Worked out once per frame of the sheet and kept on the animation.
// (since 1.73.0) Only the PFXA_MAX frames used last are kept (pfxAL, oldest first): before, every frame of every Pokemon met
// stayed for good, with pixelfx's own copy of its body beside it, about 45 KB a frame and 1.5 MB a Pokemon, so a long ladder
// run or Royale kept growing (14 MB to 41 MB of heap over 12 Battles). A fight uses about 75 at a time.
const pfxAL = new Map(), PFXA_MAX = 384;
function pfxActor(set, name, time, row, sc) {
  const C = scCell(set, name, time, row), a = C.a, key = C.col * 16 + C.r + ':' + Math.round(sc * 20); if (!a.img || !a.img.width) return null;
  const memo = a.pfx || (a.pfx = new Map()); if (memo.has(key)) { const A0 = memo.get(key), r = A0 && pfxAL.get(A0); if (r) { pfxAL.delete(A0); pfxAL.set(A0, r); } return A0; }
  const W = Math.max(1, Math.round(a.fw * sc / PXS)), H = Math.max(1, Math.round(a.fh * sc / PXS));
  pfxCv.width = W; pfxCv.height = H; pfxCg.imageSmoothingEnabled = false; pfxCg.clearRect(0, 0, W, H); pfxCg.drawImage(a.img, C.col * a.fw, C.r * a.fh, a.fw, a.fh, 0, 0, W, H);
  let px; try { px = new Uint32Array(pfxCg.getImageData(0, 0, W, H).data.buffer); } catch (e) { memo.set(key, null); return null; } // a sheet from another origin cannot be read
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((px[y * W + x] >>> 24) >= 128) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { memo.set(key, null); return null; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, mask = new Uint8Array(w * h), cols = new Uint32Array(w * h); let tl = -1, tr = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = px[(y + y0) * W + x + x0]; if ((c >>> 24) >= 128) { mask[y * w + x] = 1; cols[y * w + x] = (c | 0xff000000) >>> 0; if (y === 0) { if (tl < 0) tl = x; tr = x; } } }
  const ax = Math.round(x0 - W / 2), ay = Math.round(y0 - (set.foot * sc + a.fh * sc / 2) / PXS);
  const A = { mask: { w: w, h: h, data: mask }, pixels: cols, x: ax, y: ay, w: w, h: h, k: 2, head: [ax + ((tl + tr) >> 1), ay], chest: [ax + (w >> 1), ay + Math.round(h * 0.38)] };
  memo.set(key, A); pfxAL.set(A, [memo, key]);
  if (pfxAL.size > PFXA_MAX) { const old = pfxAL.keys().next().value, r = pfxAL.get(old); pfxAL.delete(old); if (r[0].get(r[1]) === old) r[0].delete(r[1]); } // (the oldest frame goes; met again, it is worked out again)
  return A;
}
// Paint one layer ('back', 'front', or both) of an effect into its own little canvas, with its origin at frame pixel
// (ox, oy): world pixels for an effect drawn where it stands, or null for the canvas's own (an effect turned to an aim).
function pfxRaster(I, ox, oy, layer, A) {
  const L = PFX.L; let l = I.l, u = I.u, d = I.d; if (A) { l = Math.max(l, A.w / 2 + 30); u = Math.max(u, -A.y + 30); }
  l = Math.ceil(l); u = Math.ceil(u); d = Math.ceil(d);
  if (!I.f || l > I.fl || u > I.fu || d > I.fd) { I.fl = Math.max(l, I.fl || 0); I.fu = Math.max(u, I.fu || 0); I.fd = Math.max(d, I.fd || 0); I.f = L.createFrame(I.fl * 2, I.fu + I.fd); I.cv = document.createElement('canvas'); I.cv.width = I.f.w; I.cv.height = I.f.h; I.g = I.cv.getContext('2d'); I.img = I.g.createImageData(I.f.w, I.f.h); }
  if (ox === null) { ox = I.fl; oy = I.fu; }
  const f = I.f; f.ox = ox - I.fl; f.oy = oy - I.fu; I.o.x = ox; I.o.y = oy; if (A) I.o.actor = A;
  L.clearFrame(f); I.fx.draw(f, layer); L.composite(f, I.img.data, null); I.g.putImageData(I.img, 0, 0);
}
// Draw one layer of an effect with its origin at world (x, y), over the world.
function pfxRender(I, x, y, layer, A) {
  pfxRaster(I, Math.round(x / PXS), Math.round(y / PXS), layer, A); const f = I.f;
  const sm = ctx.imageSmoothingEnabled, ga = ctx.globalAlpha; ctx.imageSmoothingEnabled = false; ctx.globalAlpha = ga * (I.id === 'status/haste' ? 0.7 : 1); // the after-images stay a hint
  ctx.drawImage(I.cv, f.ox * PXS, f.oy * PXS, f.w * PXS, f.h * PXS); ctx.imageSmoothingEnabled = sm; ctx.globalAlpha = ga;
}
// Draw an effect into an effect layer g (gA) with its origin at world (x, y), turned by ang, mirrored when mir and
// stretched sx along its length; (ax, ay) moves the anchor off the origin, in effect pixels. The layer's own grain keeps
// a turned effect on whole pixels. Painted once a frame however many times it is drawn (one shot effect serves every shot).
function pfxBlit(I, g, x, y, ang, mir, sx, ax, ay) {
  if (I.rf !== PFX.fr) { I.rf = PFX.fr; pfxRaster(I, null, null); }
  const f = I.f; g.save(); g.imageSmoothingEnabled = false; g.translate(x, y); if (ang) g.rotate(ang); g.scale((mir ? -1 : 1) * (sx || 1), 1);
  g.drawImage(I.cv, -(I.fl + (ax || 0)) * PXS, -(I.fu + (ay || 0)) * PXS, f.w * PXS, f.h * PXS); g.restore();
}
// How visible the effect wants the Pokémon's own sprite (frozen and poisoned draw the whole body themselves).
function pfxBodyA(I) { const m = I.mod, D = m.meta.duration || 1; return typeof m.actorAlpha === 'function' ? m.actorAlpha(m.meta.loop ? I.fx.t % D : I.fx.t, I.o) : 1; }
// The looping effect id held on key this frame (a status, a speed boost, a guard, a beam, a kind of shot), made with
// the effect options opt, or null to let it go.
function pfxAtt(key, id, opt) {
  if (!pfxOn()) return null; let I = PFX.att.get(key);
  if (I && I.id !== id) { PFX.att.delete(key); I = null; }
  if (!id) return null;
  if (!I) { I = pfxNew(id, Object.assign({ seed: 1 + Math.floor(Math.random() * 9998) }, opt || {})); if (!I) return null; PFX.att.set(key, I); }
  I.seen = PFX.fr; return I;
}
// A one-shot at world (x, y). o: opt (the effect's options), life (frames before it is cut short), f (follow: returns
// { x, y }, or null once what it follows is gone), and for a move's effect lay: 'a' (drawn in the effect layer, under
// the floating text), ang (turned to an aim) and mir (mirrored, facing left).
function pfxPlay(id, x, y, o) {
  if (!pfxOn() || PFX.live.length >= 18) return null; o = o || {}; const I = pfxNew(id, Object.assign({ seed: 1 + Math.floor(Math.random() * 9998) }, o.opt || {})); if (!I) return null;
  I.x = x; I.y = y; I.life = o.life || 0; I.f = null; I.fw = o.f || null; I.lay = o.lay || ''; I.ang = o.ang || 0; I.mir = !!o.mir; PFX.live.push(I); return I;
}
// step everything by the clock t (the match's, so effects freeze with the battle); called once a frame before drawing
function pfxTick(t) {
  if (!PFX) return; const n = still() ? 0 : PFX.t < 0 ? 1 : clamp(t - PFX.t, 0, 6), dt = n / 60; PFX.t = t; PFX.fr++;
  PFX.att.forEach(function (I, k) { if (I.seen < PFX.fr - 1 || st.pfx === false) PFX.att.delete(k); else if (dt) I.fx.update(dt); });
  for (let i = PFX.live.length - 1; i >= 0; i--) { const I = PFX.live[i]; if (dt) I.fx.update(dt); if (I.life && (I.age += n) >= I.life) { I.fx.stop(); I.life = 0; } if (I.fx.done() || st.pfx === false) PFX.live.splice(i, 1); }
}
function pfxFollow(I) { if (!I.fw) return; const p = I.fw(); if (p) { I.x = p.x; I.y = p.y; } else if (p === null) { I.fw = null; I.fx.stop(); } }
// draw the one-shots, over the world
function pfxDraw() {
  if (!pfxOn() || !PFX.live.length) return;
  for (let i = 0; i < PFX.live.length; i++) { const I = PFX.live[i]; if (I.lay) continue; pfxFollow(I); pfxRender(I, I.x, I.y); }
}
// draw the moves' one-shots into the effect layer; called just before it goes on screen
function pfxDrawA() {
  if (!pfxOn() || !PFX.live.length) return;
  for (let i = 0; i < PFX.live.length; i++) { const I = PFX.live[i]; if (!I.lay) continue; pfxFollow(I); pfxBlit(I, gA, I.x, I.y, I.ang, I.mir); }
}
function pfxStop() { dfxStop(); if (PFX) { PFX.live.length = 0; PFX.att.clear(); PFX.t = -1; } }
// A Pokémon's status and speed boost, drawn around its sprite: call pfxMon(..., 'back') before the sprite and 'front' after.
// key names the Pokémon's place; fast is 1 running right, -1 running left (the after-images stream behind), 0 none.
// Returns how visible its own sprite should be.
function pfxMon(key, stk, fast, set, name, time, row, sc, x, y, layer) {
  if (!pfxOn() || !set) return 1; let A = null, vis = 1;
  const want = [[':st', stk ? PFX_ST[stk] : null], [':spd', fast && !stk ? 'status/haste' : null]];
  for (let i = 0; i < 2; i++) {
    const I = layer === 'back' ? pfxAtt(key + want[i][0], want[i][1]) : PFX.att.get(key + want[i][0]); if (!I || I.bad || (layer !== 'back' && I.id !== want[i][1])) continue;
    if (!A) { A = pfxActor(set, name, time, row, sc); if (!A) return 1; }
    I.o.flip = fast < 0; try { pfxRender(I, x, y, layer, A); } catch (e) { I.bad = true; continue; } // (poisoned on a body too small to find its veins in: plain sprite, not a broken frame)
    vis = Math.min(vis, pfxBodyA(I));
  }
  return vis;
}

// ----- Crossover fighters' moves -----
// A crossover fighter (Goku, Naruto, Ryu, Sonic...) fights with Pokémon moves. With PIXEL EFFECTS on, those moves drop
// the Pokémon look they borrow and take one from pixelfx: shots fly as ki blasts, spinning discs, bolts or fireballs;
// beams fire as energy beams or water jets; blade, claw and hammer strikes cut; blows land as sparks, crackles, an
// uppercut's burst, or a heavy hit's star (a comic-book POW! in comedy series); blasts go off as plasma; landings slam
// the ground; sprays breathe fire or frost; power-ups charge; guards raise a force field. Colours follow the move's
// type, and Normal moves take the series' own energy colour. Everything goes by the fighter's dex number (d), carried on
// the move's events, shots and strikes, so the online guest draws the same; Pokémon keep their own look.
const PFX_KI = { 'Dragon Ball': ['#58b0ff', '#ffd040'], 'Naruto': ['#58b0ff', '#ff9a30'], 'Street Fighter': ['#4aa0ff', '#4aa0ff'], 'Sonic the Hedgehog': ['#4a8aff', '#ffd040'], 'Mega Man': ['#7fe0ff', '#7fe0ff'], 'Mega Man Zero': ['#7fe0ff', '#7fe0ff'],
  'Yu Yu Hakusho': ['#58b0ff', '#58b0ff'], 'Bleach': ['#8fd0ff', '#8fd0ff'], 'Saint Seiya': ['#ffd040', '#ffd040'] }; // a series' [energy, power-up aura] colours
const PFX_FUN = { 'Dr. Slump': 1, 'One Piece': 1, 'Bobobo-bo Bo-bobo': 1, 'Gintama': 1, 'Kochikame': 1, 'Pyuu to Fuku! Jaguar': 1, 'Kinnikuman': 1, 'Sakigake!! Otokojuku': 1, 'Taizo Mote King Saga': 1 }; // comedy series
const PFX_POW = ['POW!', 'BAM!', 'WHAM!', 'SMASH!'], PFX_RAMP = {}, pfxNovaF = {}, pfxFA = [null, null];
function pfxX(d) { return !!(d && CROSS[d] && pfxOn()); }
function pfxHex(c, k) { const n = parseInt(c.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { v = Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
// eight steps, dark to white, of the move's type colour (aura: the series' power-up colour, if it has one)
function pfxRamp(ty, d, aura) {
  const k = CROSS[d] && PFX_KI[CROSS[d].from], c = aura && k ? k[1] : ty === 0 ? (k ? k[0] : '#7cc8ff') : ty === T_DARK ? '#8a5ad0' : TCOL[ty];
  return PFX_RAMP[c] || (PFX_RAMP[c] = [-0.85, -0.66, -0.42, -0.16, 0, 0.36, 0.7, 1].map(function (v) { return pfxHex(c, v); }));
}
// the turn and mirror that point a sideways effect along angle a without standing it on its head
function pfxAim(a) { const c = Math.cos(a); return c < 0 ? [Math.atan2(-Math.sin(a), -c), true] : [a, false]; }
// a shot in flight. Each kind of shot is one looping effect, painted once a frame and drawn at every shot of its kind.
function pfxShot(p) {
  const ty = p.mv.t, id = ty === T_FIRE ? 'fire/fireball' : /cut|slash|shuriken|wind|razor|blade|gust|air/i.test(p.mv.n) ? 'projectiles/energy-disc' : ty === T_ELEC ? 'projectiles/laser-bolt' : 'projectiles/plasma-shot';
  const sz = p.small ? 4 : clamp(Math.round(p.r * 0.5), 4, 8), o = id === 'fire/fireball' ? { radius: sz - 1 } : { palette: pfxRamp(ty, p.d), size: id === 'projectiles/energy-disc' ? sz + 2 : sz };
  const I = pfxAtt('xs' + id + ty + ':' + sz + ':' + p.d, id, o); if (!I) return false;
  const A = pfxAim(Math.atan2(p.vy, p.vx)); pfxBlit(I, gA, p.x, p.y, A[0], A[1]); return true;
}
// a beam from (x1, y1) to (x2, y2): an energy beam stretched to reach, or a water jet that runs to length
function pfxBeam(key, d, ty, x1, y1, x2, y2) {
  const len = Math.hypot(x2 - x1, y2 - y1), A = pfxAim(Math.atan2(y2 - y1, x2 - x1));
  if (ty === T_WATER) { const I = pfxAtt(key + 'w', 'water/water-jet'); if (!I) return false; const L = Math.max(16, Math.round(len / PXS)); I.o.length = L; I.l = Math.max(I.l, L + 12); pfxBlit(I, gA, x1, y1, A[0], A[1]); return true; }
  const I = pfxAtt(key + ty, 'arcane/arcane-beam', { palette: pfxRamp(ty, d) }); if (!I) return false;
  pfxBlit(I, gA, x1, y1, A[0], A[1], clamp(len / (168 * PXS), 0.3, 1.8), 15, -24); return true; // the beam leaves the hand 15, -24 from the origin and runs 168
}
// a blade, claw or hammer strike, turned toward the aim (a little: these are drawn side on). Fists, kicks and bites keep
// the plain swing; their blow lands as a hit (pfxHit).
function pfxSlash(f) {
  const n = f.n || '', id = /claw|scratch|swipe|fury|crush/i.test(n) ? 'melee/claw-swipe' : /hammer/i.test(n) ? 'melee/hammer-smash' : /slash|cut|blade|scissor|sword|sacred|razor|edge|strike|wing|ace|tail|lash|whip|thief|knock|psycho|leaf/i.test(n) ? (f.fl ? 'melee/double-slash' : 'melee/sword-slash') : '';
  if (!id) return false; const A = pfxAim(f.a);
  return !!pfxPlay(id, f.x, f.y + 40, { opt: { palette: pfxRamp(f.ty, f.d) }, lay: 'a', ang: clamp(A[0], -0.9, 0.9), mir: A[1] }); // drawn for a taller body than ours, so set lower
}
// a blow landing on the body at (e.x, e.y), struck from the side dx points from
function pfxHit(e, big, dx) {
  const X = CROSS[e.d], up = /uppercut/i.test(e.mn || ''), id = up ? 'melee/uppercut' : e.ty === T_ELEC ? 'lightning/zap-hit' : big ? (X && PFX_FUN[X.from] ? 'explosions/cartoon-pow' : 'impacts/crit-hit') : 'impacts/hit-spark';
  const o = {}, pow = id === 'explosions/cartoon-pow', mid = pow || id === 'lightning/zap-hit', mir = dx < 0;
  if (e.ty !== 0 && e.ty !== T_FIGHT && !pow && id !== 'lightning/zap-hit') o.palette = pfxRamp(e.ty, e.d); // fists keep the warm sparks
  if (pow) o.text = PFX_POW[Math.floor(Math.random() * PFX_POW.length)]; else if (!up && !mid) o.height = 9;
  return !!pfxPlay(id, e.x + (up ? (mir ? 14 : -14) : 0), mid ? e.y : e.y + (up ? 44 : 18), { opt: o, lay: 'a', mir: mir, life: pow ? 40 : 0 }); // the comic word does not linger
}
// 'impact': a shot ends (its blow shows as the hit), or in the Battle Royale (br) any blow lands
function xImpact(e) {
  if (!pfxX(e.d)) return false; if (e.br) return pfxHit(e, e.big && e.pw >= 80, e.vx); if (e.hit) return true;
  const z = e.ty === T_ELEC; return !!pfxPlay(z ? 'lightning/zap-hit' : 'impacts/hit-spark', e.x, z ? e.y : e.y + 14, { opt: z ? {} : { palette: pfxRamp(e.ty, e.d), height: 7 }, lay: 'a', mir: e.vx < 0 });
}
// 'nova': a blast. An ultimate's goes off as plasma; a strike from the sky (rain) lands as a star or a crackle; the rest,
// landings included, slam the ground out to the blast's reach. A run of blasts from one fighter gets one every 8 frames.
function xNova(e) {
  if (!pfxX(e.d)) return false; if (PFX.fr - (pfxNovaF[e.d] || -99) < 8) return true; pfxNovaF[e.d] = PFX.fr;
  const k = e.k, R = pfxRamp(e.ty, e.d), warm = e.ty === 0 || e.ty === T_FIGHT || e.ty === T_GROUND || e.ty === T_ROCK;
  if (k === 'rain') return e.ty === T_ELEC ? !!pfxPlay('lightning/zap-hit', e.x, e.y - 16, { lay: 'a' }) : !!pfxPlay('impacts/crit-hit', e.x, e.y, { opt: warm ? { height: 9 } : { palette: R, height: 9 }, lay: 'a' });
  if (e.ult && k !== 'leap' && k !== 'air' && k !== 'burrow' && k !== 'erupt' && e.ty !== T_GROUND) return !!pfxPlay('explosions/plasma-explosion', e.x, e.y - 16, { opt: { palette: R, accent: [R[0], R[2], R[4], R[5], R[6]] }, lay: 'a' });
  // earth-brown dust (its own is a violet grey, which reads as smoke on grass)
  return !!pfxPlay('impacts/ground-slam', e.x, e.y, { opt: Object.assign({ reach: clamp(Math.round(e.r / PXS * 0.9), 30, 104), stone: '#6a5640' }, warm ? {} : { palette: R }), lay: 'a' });
}
// 'spray': a cone breathed from the mouth
function xSpray(e) {
  if (!pfxX(e.d)) return false; const ice = e.ty === T_ICE, A = pfxAim(e.a), o = { spread: clamp(e.h * 0.6, 0.14, 0.45) };
  if (!ice) { o.speed = Math.round(320 * clamp(e.r / 290, 0.45, 1.2)); if (e.ty !== T_FIRE) o.palette = pfxRamp(e.ty, e.d); }
  return !!pfxPlay(ice ? 'ice/frost-breath' : 'fire/fire-breath', e.x + Math.cos(e.a) * 10, e.y - 14 + Math.sin(e.a) * 8, { opt: o, lay: 'a', ang: A[0], mir: A[1], life: 26 });
}
// a move used on itself: a power-up charges round the body, a heal glows over it (f follows it; A is its body).
// A speed-up shows as after-images and a guard as a force field (xGuard), so those only stand the old look down.
function xBuff(k, d, ty, x, y, f, A) {
  if (!pfxX(d)) return false;
  if (k === 'power') return !!pfxPlay('lightning/charge-up', x, y, { opt: { palette: pfxRamp(ty, d, true), actor: A }, f: f });
  if (k === 'heal') return !!pfxPlay('holy/heal', x, y, { opt: { actor: A }, f: f });
  return k === 'haste' || k === 'guard';
}
// a guard held: a force field round the fighter while it lasts
function xGuard(key, d, x, y) { const I = pfxX(d) && pfxAtt(key, 'scifi/force-field', { radius: 24 }); if (!I) return false; pfxBlit(I, gA, x, y); return true; }
