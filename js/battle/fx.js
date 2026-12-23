'use strict';
// Battle: its own effects: contact hits, Ultimates' beams, zones, ground marks, each move's own flavour.

// ----- one-off sprite effects: Showdown particles on contact hits and lightning, King Master fire and water bursts -----
let pops = [];
const KM = { fireball: 0, flameslash: 1, firepillar: 2, waterbolt: 3, tidalslash: 4, geyser: 5 };
function popKm(row, x, y, a, size, f0, f1, flip) { if (artImg(KM_URL) && pops.length < 40) pops.push({ km: KM[row], x: x, y: y, a: a || 0, s: size, f0: f0, f1: f1, flip: flip, life: (f1 - f0 + 1) * 3, max: (f1 - f0 + 1) * 3 }); }
function popSd(n, x, y, a, size, life, o) { if (sdImg(n) && pops.length < 40) pops.push(Object.assign({ sd: n, x: x, y: y, a: a || 0, s: size, life: life, max: life }, o || {})); }
// a contact move's look, from its name: what lands on the target
function contactOf(n) {
  return /bite|fang|crunch|jaw|chomp/i.test(n) ? 'bite' : /punch|fist|hammer|mach|uppercut|comet|meteor mash|drain p/i.test(n) ? 'fist' : /kick|stomp|axe|trop/i.test(n) ? 'foot' :
    /chop|karate|brick|cross c/i.test(n) ? 'chop' : /claw|scratch|swipe|fury|crush/i.test(n) ? 'claw' : /slash|cut|blade|scissor|sword|sacred|razor|cutter|edge/i.test(n) ? 'slash' : '';
}
let popSide = 0;
function popsOnHit(e) {
  if (!e.mn || e.n <= 2) return; const mv = MBYN[e.mn]; if (!mv) return;
  const A = S.pl[e.pi], a = A ? Math.atan2(e.y - (A.y - 18), e.x - A.x) : 0, contact = mv.k === 'melee' || mv.k === 'flurry' || mv.k === 'dash' || mv.k === 'leap';
  if (contact) {
    const c = contactOf(mv.n); popSide ^= 1;
    if (c === 'bite') { popSd('topbite', e.x, e.y - 4, 0, 46, 14, { jaw: -1 }); popSd('bottombite', e.x, e.y + 4, 0, 46, 14, { jaw: 1 }); }
    else if (c === 'fist') popSd(popSide ? 'fist' : 'fist1', e.x, e.y, 0, 34, 12, { grow: 1 });
    else if (c === 'foot') popSd('foot', e.x, e.y, a + 1.57, 34, 12, { grow: 1 });
    else if (c === 'chop') popSd(popSide ? 'leftchop' : 'rightchop', e.x, e.y, 0, 40, 12, { grow: 1 });
    else if (c === 'claw') popSd(popSide ? 'leftclaw' : 'rightclaw', e.x, e.y, 0, 40, 12, { slide: 1 });
    else if (c === 'slash') popSd(popSide ? 'leftslash' : 'rightslash', e.x, e.y, 0, 50, 10, { grow: 1 });
    else if (e.n >= 16) popSd('impact', e.x, e.y, Math.random() * 6.28, 56, 10, { grow: 1 });
    if (mv.t === T_FIRE) popKm('flameslash', e.x, e.y, a, 96, 2, 13, popSide);
    else if (mv.t === T_WATER) popKm('tidalslash', e.x, e.y, a, 96, 2, 13, popSide);
  }
}
function popsOnImpact(e) {
  if (!e.big || (e.pw || 0) < 70) return; const a = Math.atan2(e.vy, e.vx);
  if (e.ty === T_FIRE) popKm('fireball', e.x, e.y, 0, e.pw >= 90 ? 130 : 104, 4, 15); else if (e.ty === T_WATER) popKm('waterbolt', e.x, e.y, a, e.pw >= 90 ? 130 : 104, 8, 15);
}
function popsOnNova(e) {
  const sz = clamp(e.r * 1.2, 90, 170);
  if (e.ty === T_FIRE) popKm('firepillar', e.x, e.y + 26, 0, sz, 0, 15); else if (e.ty === T_WATER) popKm('geyser', e.x, e.y + 26, 0, sz, 0, 15);
  else if (e.ty === T_ELEC) popSd('lightning', e.x, e.y - 60, 0, 120, 12, { bolt: 1 });
}
function drawPops() {
  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i], k = 1 - p.life / p.max;
    if (p.km !== undefined) { const im = artImg(KM_URL), f = Math.min(p.f1, p.f0 + Math.floor(k * (p.f1 - p.f0 + 1)));
      gA.save(); gA.translate(p.x, p.y); gA.rotate(p.a); if (p.flip) gA.scale(1, -1); gA.drawImage(im, f * 100, p.km * 100, 100, 100, -p.s / 2, -p.s / 2, p.s, p.s); gA.restore(); }
    else { const im = sdImg(p.sd); let s = p.s, x = p.x, y = p.y, al = Math.min(1, (1 - k) * 2.2);
      if (p.grow) s *= 0.7 + 0.45 * Math.min(1, k * 3);
      if (p.jaw) y += p.jaw * (1 - Math.min(1, k * 2.5)) * 22;
      if (p.slide) y += (k - 0.3) * 18;
      const g = p.bolt ? gL : gA, w = s * im.width / Math.max(im.width, im.height), h = s * im.height / Math.max(im.width, im.height);
      g.save(); g.globalAlpha = p.bolt ? (Math.random() < 0.7 ? 1 : 0.3) * al : al; g.translate(x, y); g.rotate(p.a); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
    if (!paused && --p.life <= 0) pops.splice(i, 1);
  }
}
function msndWant(dexes) { if (!AC || !st.snd) return; dexes.forEach(function (d) { const m = monOf(d); if (m) msndWantMv(m.mv.concat(m.ult === undefined ? [] : [m.ult]), true); }); msndPump(); }
// ----- per-move recipe overrides: signature flavour layered on top of the type-default tsfx() and the default fx -----
// MSFX[name](n) runs extra Web Audio voices after sfx(n, ty) for a named move; it inherits the same AC/noiseBuf/sfxN budget.
// MVFX[name](kind, e) runs extra canvas particles/vfx after the default for 'nova' | 'impact' | 'spray' | 'burst'.
// A recipe is a few voices or emits that give the move a voice or a silhouette; defaults still play so a missing recipe never mutes a move.
const MSFX = {
  // Electric: bright crackle at the top, low rumble below on the big ones
  'Thunderbolt': function () { zap(0.26, 0.11, 200, 3000); nz(0.08, 0.09, 'highpass', 5000, 7000, 1); },
  'Thunder': function (n) { nz(0.52, 0.18, 'lowpass', 160, 60, 0.6); zap(0.42, 0.14, 90, 2200); if (n !== 'tick') tn(55, 28, 0.44, 'sine', 0.22); },
  'Volt Tackle': function () { zap(0.34, 0.15, 220, 2600); nz(0.3, 0.13, 'bandpass', 700, 2400, 1); },
  // Fire: whoosh + sustained burn
  'Flamethrower': function () { nz(0.6, 0.18, 'lowpass', 400, 2600, 0.8); tn(140, 80, 0.5, 'sawtooth', 0.12); },
  'Fire Blast': function (n) { nz(0.46, 0.22, 'lowpass', 520, 3200, 0.7); tn(110, 40, 0.5, 'sine', 0.22); if (n === 'boom' || n === 'heavy') for (let i = 0; i < 4; i++) nz(0.06, 0.1, 'bandpass', 1200 + i * 400, 900, 2, 0.04 + i * 0.03); },
  'Overheat': function () { nz(0.72, 0.22, 'lowpass', 300, 2000, 0.8); tn(90, 36, 0.6, 'sawtooth', 0.2); },
  'Blast Burn': function () { nz(0.6, 0.24, 'lowpass', 500, 3000, 0.7); tn(80, 32, 0.6, 'sawtooth', 0.26); zap(0.3, 0.1, 600, 2400); },
  // Water: pressurized stream
  'Hydro Pump': function () { nz(0.55, 0.22, 'bandpass', 2600, 800, 1.6); tn(520, 180, 0.3, 'sine', 0.18); tn(360, 90, 0.44, 'sine', 0.12, 0.08); },
  'Surf': function () { nz(0.72, 0.2, 'lowpass', 1200, 500, 0.8); tn(260, 110, 0.5, 'sine', 0.14); },
  'Waterfall': function () { nz(0.5, 0.18, 'lowpass', 1800, 400, 0.7); tn(300, 120, 0.3, 'sine', 0.12); },
  // Ice: chimes + crystal shatter
  'Ice Beam': function () { for (let i = 0; i < 5; i++) tn(2400 + i * 180, 1800 + i * 160, 0.14, 'sine', 0.08, i * 0.04); nz(0.3, 0.1, 'highpass', 4800, 6400, 1); },
  'Blizzard': function () { nz(0.8, 0.2, 'bandpass', 1800, 4600, 1.2); for (let i = 0; i < 6; i++) tn(2200 + Math.random() * 1800, 1600 + Math.random() * 1200, 0.11, 'triangle', 0.06, i * 0.07); },
  'Icicle Crash': function () { for (let i = 0; i < 4; i++) { tn(2600 + i * 140, 2100, 0.1, 'triangle', 0.09, i * 0.06); noise(0.06, 0.1, 5200, i * 0.06); } },
  // Grass: bright chord + leaf rustle
  'Solar Beam': function () { tn(180, 1600, 0.6, 'sine', 0.16, 0, 6, 40); tn(260, 2000, 0.55, 'sine', 0.08, 0.03); nz(0.4, 0.1, 'highpass', 4600, 6200, 1); },
  'Leaf Storm': function () { nz(0.56, 0.14, 'bandpass', 2200, 600, 1); tn(380, 220, 0.3, 'triangle', 0.1); },
  'Giga Drain': function () { tn(540, 1100, 0.3, 'sine', 0.1, 0, 10, 50); nz(0.24, 0.1, 'bandpass', 1800, 700, 1); },
  'Frenzy Plant': function () { nz(0.5, 0.18, 'lowpass', 600, 240, 0.8); tn(140, 70, 0.4, 'sawtooth', 0.18); },
  // Normal: huge roar
  'Hyper Beam': function () { nz(0.9, 0.26, 'lowpass', 420, 2800, 0.6); tn(80, 40, 0.8, 'sawtooth', 0.24, 0, 5, 18); tn(1200, 2200, 0.6, 'sine', 0.1, 0.08); },
  'Giga Impact': function () { noise(0.3, 0.3, 700); tn(110, 48, 0.4, 'sine', 0.24); },
  // Ghost/Dark: hollow wobble
  'Shadow Ball': function () { tn(420, 140, 0.4, 'sine', 0.16, 0, 11, 28); nz(0.3, 0.1, 'bandpass', 500, 1600, 2); },
  'Shadow Claw': function () { nz(0.16, 0.14, 'bandpass', 2600, 700, 1.4); tn(640, 180, 0.14, 'triangle', 0.1); },
  'Dark Pulse': function () { tn(220, 90, 0.44, 'sine', 0.18, 0, 7, 22); tn(230, 94, 0.44, 'sine', 0.16); nz(0.28, 0.1, 'lowpass', 1400, 500, 0.8); },
  // Ground/Rock: deep rumble + rock knock
  'Earthquake': function () { nz(0.9, 0.3, 'lowpass', 180, 60, 0.6); tn(60, 24, 0.7, 'sine', 0.28); },
  'Earth Power': function () { nz(0.6, 0.22, 'lowpass', 220, 80, 0.7); tn(80, 180, 0.4, 'sine', 0.18); },
  'Stone Edge': function () { for (let i = 0; i < 3; i++) { noise(0.08, 0.14, 1600, i * 0.08); tn(1200 + i * 200, 800, 0.1, 'triangle', 0.1, i * 0.08); } },
  'Rock Slide': function () { for (let i = 0; i < 4; i++) { noise(0.12, 0.14, 900, i * 0.1); tn(140 + i * 20, 50, 0.16, 'sine', 0.12, i * 0.1); } },
  'Precipice Blades': function () { nz(0.5, 0.2, 'lowpass', 500, 160, 0.7); for (let i = 0; i < 3; i++) tn(1400 - i * 200, 600, 0.12, 'square', 0.1, i * 0.08); },
  // Psychic/Fairy: warbly chords
  'Psychic': function () { for (let i = 0; i < 4; i++) tn(900 + i * 220, 880 + i * 220, 0.3, 'sine', 0.09, i * 0.05, 18, 50); },
  'Future Sight': function () { for (let i = 0; i < 3; i++) tn(1400 - i * 300, 1200 - i * 240, 0.3, 'sine', 0.1, i * 0.08, 20, 60); },
  'Moonblast': function () { const n = [1319, 1760, 2093, 2637, 3136]; for (let i = 0; i < 5; i++) tn(n[i], n[i] * 0.995, 0.3, 'sine', 0.07, i * 0.05); nz(0.2, 0.08, 'highpass', 5200, 7000, 1); },
  'Dazzling Gleam': function () { const n = [1047, 1319, 1568, 2093]; for (let i = 0; i < 4; i++) tn(n[i], n[i] * 1.005, 0.4, 'sine', 0.09, i * 0.03); nz(0.3, 0.08, 'highpass', 4800, 6800, 1); },
  'Play Rough': function () { for (let i = 0; i < 3; i++) { noise(0.06, 0.12, 2400, i * 0.06); tn(880 + i * 180, 420, 0.1, 'triangle', 0.09, i * 0.06); } },
  'Aura Sphere': function () { tn(600, 1400, 0.3, 'sine', 0.12, 0, 12, 80); tn(300, 700, 0.3, 'sine', 0.08); },
  // Dragon: growl
  'Dragon Pulse': function () { nz(0.44, 0.2, 'bandpass', 500, 1400, 1.4); tn(120, 240, 0.4, 'sawtooth', 0.16, 0, 14, 28); },
  'Draco Meteor': function () { nz(0.6, 0.24, 'lowpass', 900, 200, 0.8); tn(90, 40, 0.5, 'sawtooth', 0.22); },
  'Outrage': function () { nz(0.44, 0.18, 'bandpass', 900, 300, 1.2); tn(100, 60, 0.4, 'sawtooth', 0.2, 0, 24, 20); },
  // Fighting: combo of thuds
  'Close Combat': function () { for (let i = 0; i < 4; i++) { noise(0.06, 0.12, 2400, i * 0.05); tn(260 - i * 20, 90, 0.08, 'triangle', 0.09, i * 0.05); } },
  'Focus Blast': function () { tn(200, 90, 0.5, 'sine', 0.2, 0, 8, 30); nz(0.3, 0.14, 'lowpass', 700, 180, 0.7); },
  // Poison / Steel / Bug
  'Sludge Bomb': function () { tn(340, 120, 0.3, 'sine', 0.18); for (let i = 0; i < 4; i++) tn(240 + i * 80, 400 + i * 100, 0.06, 'sine', 0.08, 0.05 + i * 0.04); nz(0.22, 0.1, 'bandpass', 900, 300, 1.4); },
  'Flash Cannon': function () { tn(1200, 2400, 0.3, 'sine', 0.12, 0, 20, 80); nz(0.24, 0.08, 'highpass', 4400, 6200, 1); },
  'Iron Head': function () { tn(1400, 1200, 0.18, 'square', 0.1); tn(880, 760, 0.3, 'square', 0.08, 0.02); noise(0.08, 0.14, 1600); },
  'Bug Buzz': function () { for (let i = 0; i < 4; i++) tn(600 + i * 120, 600 + i * 120, 0.42, 'sawtooth', 0.08, i * 0.02, 24, 10); },
  // Wind (Flying): air sweep
  'Hurricane': function () { nz(0.8, 0.22, 'bandpass', 500, 2600, 1.6); tn(180, 480, 0.4, 'sine', 0.1); },
  'Brave Bird': function () { nz(0.3, 0.14, 'bandpass', 1800, 600, 1.4); tn(900, 220, 0.2, 'triangle', 0.12); }
};
function msfxPlay(mn, n, ty) { if (!mn || !st.snd || !AC || AC.state !== 'running' || n === 'tick') return; const r = MSFX[mn]; if (r) try { r(n, ty); } catch (er) { } }
const MVFX = {
  // Electric: extra forked bolts that radiate out from the strike point
  'Thunderbolt': function (kind, e) { if (kind !== 'impact' && kind !== 'nova') return; for (let i = 0; i < 3; i++) vfx.push({ k: 'bolts', x: e.x, y: (e.y || 0) + 12, r: 38 + i * 12, life: 5 + i * 2, max: 5 + i * 2, ty: T_ELEC }); },
  'Thunder': function (kind, e) { if (kind !== 'nova' && kind !== 'impact') return; vfx.push({ k: 'pillar', x: e.x, y: (e.y || 0), life: 24, max: 24, ty: T_ELEC }); for (let i = 0; i < 4; i++) vfx.push({ k: 'bolts', x: e.x, y: (e.y || 0) + 12, r: 46 + i * 14, life: 6 + i, max: 6 + i, ty: T_ELEC }); },
  // Fire Blast: five-point starburst that spits tongues outward
  'Fire Blast': function (kind, e) { if (kind !== 'nova' && kind !== 'impact') return; const x = e.x, y = (e.y || 0) + 12; for (let i = 0; i < 5; i++) { const a = -1.5708 + i * 1.2566; emit('fire', x, y, 14, 8, { dir: a, arc: 0.1, spd: 7, up: 2.4, life: 24, s: 5, ty: T_FIRE }); } },
  // Flamethrower cone: rising embers that linger in the spray
  'Flamethrower': function (kind, e) { if (kind !== 'spray') return; for (let i = 0; i < 20; i++) { const a = e.a + (Math.random() * 2 - 1) * e.h * 0.8, q = Math.random(); emit('fire', e.x + Math.cos(a) * q * e.r, e.y + Math.sin(a) * q * e.r * 0.8, 10, 1, { spd: 0.8, up: 2.2, life: 26, s: 4, ty: T_FIRE }); } emit('smoke', e.x + Math.cos(e.a) * e.r * 0.6, e.y + Math.sin(e.a) * e.r * 0.6, 14, 6, { spd: 0.5, up: 1, life: 30, s: 7, delay: 10 }); },
  // Blizzard cone: wider swirling snow + heavy mist
  'Blizzard': function (kind, e) { if (kind !== 'spray') return; for (let i = 0; i < 40; i++) { const a = e.a + (Math.random() * 2 - 1) * e.h * 1.2, q = Math.random(); emit('ice', e.x + Math.cos(a) * q * e.r, e.y + Math.sin(a) * q * e.r * 0.8, 6 + Math.random() * 16, 1, { spd: 1.6, up: 0.4, life: 40, s: 3 }); } emit('mist', e.x + Math.cos(e.a) * e.r * 0.5, e.y + Math.sin(e.a) * e.r * 0.5, 10, 10, { spd: 1, up: 0.4, life: 36, s: 8 }); },
  // Hydro Pump: splash column of water particles rising
  'Hydro Pump': function (kind, e) { if (kind !== 'impact') return; const x = e.x, y = (e.y || 0) + 12; for (let i = 0; i < 18; i++) emit('water', x, y, 10, 1, { spd: 1.6, up: 5.6, life: 36, s: 3, c: pcol('water', T_WATER, i) }); emit('mist', x, y, 8, 8, { spd: 0.6, up: 0.8, life: 32, s: 7 }); },
  // Ice Beam impact: frost scar + crystal shard spread
  'Ice Beam': function (kind, e) { if (kind !== 'impact' && kind !== 'nova') return; const x = e.x, y = (e.y || 0) + 12; vfx.push({ k: 'frost', x: x, y: (e.y || 0), r: 48, life: 18, max: 18, a: Math.atan2(e.vy || 0, e.vx || 1) }); emit('ice', x, y, 14, 16, { spd: 3.6, up: 2.8, life: 30, s: 4 }); },
  // Solar Beam: bright white-gold flash + spark spray
  'Solar Beam': function (kind, e) { if (kind !== 'impact' && kind !== 'nova') return; const x = e.x, y = (e.y || 0) + 12; for (let i = 0; i < 22; i++) emit('spark', x, y, 12, 1, { spd: 5.4, up: 3.2, life: 18 }); vfx.push({ k: 'flash', x: x, y: (e.y || 0), r: 56, life: 10, max: 10, c: '#fff6c0', rgb: '255,240,160' }); },
  // Hyper Beam: white pillar of light + heavy shock ring
  'Hyper Beam': function (kind, e) { if (kind !== 'impact' && kind !== 'nova') return; vfx.push({ k: 'pillar', x: e.x, y: (e.y || 0), life: 28, max: 28, ty: 0 }); vfx.push({ k: 'shock', x: e.x, y: (e.y || 0) + 12, r: 70, life: 16, max: 16, c: '#ffffff', rgb: '255,255,255', ult: true }); },
  // Shadow Ball: a ring of orbiting ghost particles
  'Shadow Ball': function (kind, e) { if (kind !== 'impact') return; const x = e.x, y = (e.y || 0) + 12; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; emit('shade', x + Math.cos(a) * 30, y + Math.sin(a) * 20, 12, 1, { spd: 1.6, up: 0.6, life: 28, s: 5, ty: T_GHOST }); } },
  // Earthquake: three concentric dust rings and a dust cloud
  'Earthquake': function (kind, e) { if (kind !== 'nova') return; for (let i = 0; i < 3; i++) vfx.push({ k: 'shock', x: e.x, y: e.y, r: e.r * (0.5 + i * 0.28), life: 14 + i * 4, max: 14 + i * 4, c: '#c2b89a', rgb: '194,184,154' }); emit('dust', e.x, e.y, 2, 24, { spd: 3.2, up: 0.5, life: 32, s: 7 }); },
  // Earth Power: upward crack plumes of debris
  'Earth Power': function (kind, e) { if (kind !== 'nova') return; for (let i = 0; i < 14; i++) { const a = Math.random() * 6.2832, q = Math.random() * e.r; emit('debris', e.x + Math.cos(a) * q, e.y + Math.sin(a) * q * 0.7, 2, 1, { spd: 1, up: 5.6, life: 26, s: 4 }); } },
  // Stone Edge: jagged shards radiating around the target
  'Stone Edge': function (kind, e) { if (kind !== 'impact' && kind !== 'nova') return; const x = e.x, y = (e.y || 0) + 12; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; emit('debris', x + Math.cos(a) * 24, y + Math.sin(a) * 16, 4, 1, { spd: 1, up: 5.2, life: 30, s: 5 }); } },
  // Psychic: twin lavender halos
  'Psychic': function (kind, e) { if (kind !== 'impact' && kind !== 'nova') return; vfx.push({ k: 'shock', x: e.x, y: (e.y || 0) + 12, r: 54, life: 20, max: 20, c: '#f5a0e0', rgb: '245,160,224' }); vfx.push({ k: 'shock', x: e.x, y: (e.y || 0) + 12, r: 34, life: 18, max: 18, c: '#f5a0e0', rgb: '245,160,224' }); },
  // Moonblast: pink star burst + flash
  'Moonblast': function (kind, e) { if (kind !== 'impact' && kind !== 'nova') return; const x = e.x, y = (e.y || 0) + 12; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; emit('magic', x, y, 12, 1, { dir: a, arc: 0.02, spd: 4.6, up: 1.4, life: 24, s: 4, ty: T_FAIRY }); } vfx.push({ k: 'flash', x: x, y: (e.y || 0), r: 42, life: 10, max: 10, c: '#ffcff0', rgb: '255,207,240' }); },
  // Dazzling Gleam: bright radial bloom
  'Dazzling Gleam': function (kind, e) { if (kind !== 'impact' && kind !== 'nova') return; vfx.push({ k: 'flash', x: e.x, y: (e.y || 0), r: 54, life: 12, max: 12, c: '#fff4d8', rgb: '255,244,216' }); for (let i = 0; i < 20; i++) emit('spark', e.x, (e.y || 0) + 12, 14, 1, { spd: 5.4, up: 2.2, life: 16 }); },
  // Dragon Pulse: violet shock ring + magic motes
  'Dragon Pulse': function (kind, e) { if (kind !== 'impact') return; const x = e.x, y = (e.y || 0) + 12; vfx.push({ k: 'shock', x: x, y: y, r: 44, life: 14, max: 14, c: TLT[T_DRAGON], rgb: TRGB[T_DRAGON] }); for (let i = 0; i < 10; i++) emit('magic', x, y, 10, 1, { spd: 3, up: 1.2, life: 24, s: 4, ty: T_DRAGON }); },
  // Dark Pulse: pair of expanding dark rings
  'Dark Pulse': function (kind, e) { if (kind !== 'impact') return; vfx.push({ k: 'shock', x: e.x, y: (e.y || 0) + 12, r: 40, life: 16, max: 16, c: TLT[T_DARK], rgb: TRGB[T_DARK] }); vfx.push({ k: 'shock', x: e.x, y: (e.y || 0) + 12, r: 60, life: 20, max: 20, c: TLT[T_DARK], rgb: TRGB[T_DARK] }); },
  // Aura Sphere: bright ring + inner flash
  'Aura Sphere': function (kind, e) { if (kind !== 'impact') return; vfx.push({ k: 'flash', x: e.x, y: (e.y || 0), r: 34, life: 10, max: 10, c: '#bfe6fa', rgb: '191,230,250' }); vfx.push({ k: 'shock', x: e.x, y: (e.y || 0) + 12, r: 42, life: 14, max: 14, c: '#bfe6fa', rgb: '191,230,250' }); },
  // Flash Cannon: steel-white ring + chrome sparks
  'Flash Cannon': function (kind, e) { if (kind !== 'impact') return; vfx.push({ k: 'shock', x: e.x, y: (e.y || 0) + 12, r: 48, life: 14, max: 14, c: '#e6ebf4', rgb: '230,235,244' }); for (let i = 0; i < 14; i++) emit('spark', e.x, (e.y || 0) + 12, 12, 1, { spd: 5, up: 2.6, life: 14 }); }
};
function mvfxPlay(kind, e) { if (!e || !e.mn) return; const r = MVFX[e.mn]; if (r) try { r(kind, e); } catch (er) { } }
// Where a moving beam will go, marked on the ground while it is readied: a laser's fan, with the side it starts from solid and arrows
// the way it sweeps; the ring the jets reach, their three lanes and the way they turn.
function castTurn(P, C, q, foe, tc, t) {
  const g = gG, x = P.x, y = P.y - 6, k = 1 - C.t / C.t0, B = { a0: Math.atan2(C.ay, C.ax), sw: C.sw || 1 }, w = foe ? '#ff3a2a' : '#8fd0ff', ph = RMQ.matches ? 0.5 : (t % 40) / 40, D = function (a, r) { return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
  const lane = function (a, r, al) { const p = D(a, 22), e = D(a, r); g.globalAlpha = al; g.lineWidth = q.w * 2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(e[0], e[1]); g.stroke(); };
  const chev = function (a, r, al) { const p = D(a, r - 9), e = D(a, r + 9), m = D(a + B.sw * 12 / r, r); g.globalAlpha = al; g.lineWidth = PXS * 2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(m[0], m[1]); g.lineTo(e[0], e[1]); g.stroke(); };
  g.save(); g.beginPath(); g.rect(26, 20, AW - 52, AH - 46); g.clip(); g.fillStyle = tc; g.strokeStyle = w;
  if (q.jets) {
    g.globalAlpha = 0.08 + 0.12 * k; g.beginPath(); g.arc(x, y, q.len + q.w, 0, 6.2832); g.fill(); g.globalAlpha = 0.9; g.lineWidth = PXS; g.setLineDash([10, 8]); g.stroke(); g.setLineDash([]);
    for (let j = 0; j < q.jets; j++) { const a = turnA(q, B, j, 0); lane(a, q.len, 0.16 + 0.3 * k); for (let i = 1; i < 5; i++) { const b = (i + ph) / 5; chev(a + B.sw * (0.12 + b * 1.6), q.len * 0.62, (1 - b) * (0.4 + 0.6 * k)); } }
  } else {
    const a0 = turnA(q, B, 0, 0), a1 = turnA(q, B, 0, q.dur); g.globalAlpha = 0.1 + 0.14 * k; g.beginPath(); g.moveTo(x, y); g.arc(x, y, q.len, Math.min(a0, a1), Math.max(a0, a1)); g.closePath(); g.fill(); g.globalAlpha = 0.9; g.lineWidth = PXS; g.setLineDash([10, 8]); g.stroke(); g.setLineDash([]);
    lane(a0, q.len, 0.22 + 0.4 * k); for (let r = 130; r < q.len; r += 120) for (let i = 0; i < 4; i++) { const b = (i + ph) / 4; chev(a0 + (a1 - a0) * (0.1 + b * 0.85), r, (1 - b * 0.7) * (0.35 + 0.6 * k)); }
  }
  g.restore(); g.globalAlpha = 1;
}
// The beam itself. A laser drags a glow behind it and throws sparks where it bites into the ground; the jets are drawn as water under pressure.
function drawTurn(P, M, pi, mv, B, t) {
  const q = mv.q, n = q.dur - B.t, x = P.x, y = P.y - 12, on = !still();
  if (q.jets) { for (let j = 0; j < q.jets; j++) drawJet(x, y, q, B, j, n, B.ln[j] || 20, t, on); return; }
  const a = turnA(q, B, 0, n), len = B.ln[0] || 20;
  for (let i = 7; i > 0; i--) { const b = turnA(q, B, 0, n - i); if (Math.abs(b - a) < 0.004) continue; gL.globalAlpha = 0.05 + 0.035 * (7 - i); gL.strokeStyle = TCOL[mv.t]; gL.lineWidth = q.w * 1.5; gL.beginPath(); gL.moveTo(x + Math.cos(b) * 20, y + Math.sin(b) * 20); gL.lineTo(x + Math.cos(b) * len, y + Math.sin(b) * len); gL.stroke(); } gL.globalAlpha = 1;
  const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; drawBeam(x + Math.cos(a) * 16, y + Math.sin(a) * 16, x2, y2, q.w, mv.t, t, M.dex, 'xb' + pi, mv);
  if (on) { emit('spark', x2, y2 + 12, 4, 2, { dir: a + 3.1416, arc: 1.1, spd: 4, up: 3, life: 14 }); emit('debris', x2, y2 + 12, 2, 1, { dir: a + 3.1416, arc: 1.3, spd: 2.2, up: 3.2, life: 20, s: 3, c: pcol('debris', 0, t) }); const r = 60 + Math.random() * (len - 60); emit('dust', x + Math.cos(a) * r, y + 14 + Math.sin(a) * r, 0, 1, { spd: 0.7, up: 0.3, life: 18, s: 5 }); }
}
// One jet: a stream that curves back from its turn, with foam along its edges, a sheet of spray behind it and a splash where it ends.
function drawJet(x, y, q, B, j, n, len, t, on) {
  const R = [], sw = B.sw; for (let r = 16; r < len; r += 9) R.push(r); R.push(len);
  const at = function (r, m) { const a = turnA(q, B, j, n - (m || 0), r); return [x + Math.cos(a) * r, y + Math.sin(a) * r, -Math.sin(a), Math.cos(a), a]; };
  const wd = function (r) { return q.w * (0.5 + 0.5 * Math.min(1, r / 70)) * (1 + 0.13 * Math.sin(r * 0.12 - t * 1.1 + j * 2)) + Math.max(0, 7 - (len - r) * 0.2); }, C = R.map(function (r) { return at(r); }), W = R.map(wd);
  const body = function (g, c, k, off, jit) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < R.length; i++) { const p = C[i], o = W[i] * (off + k) + (Math.random() - 0.5) * jit; g.lineTo(p[0] + p[2] * o, p[1] + p[3] * o); } for (let i = R.length - 1; i >= 0; i--) { const p = C[i], o = W[i] * (off - k) + (Math.random() - 0.5) * jit; g.lineTo(p[0] + p[2] * o, p[1] + p[3] * o); } g.closePath(); g.fill(); };
  const line = function (g, off, from, to) { g.beginPath(); for (let i = 0; i < R.length; i++) if (R[i] >= from && R[i] <= to) g.lineTo(C[i][0] + C[i][2] * W[i] * off, C[i][1] + C[i][3] * W[i] * off); g.stroke(); };
  const tip = C[C.length - 1], sp = turnN(q, n) > 1;
  if (sp) for (let m = 9; m > 0; m -= 2) { gG.globalAlpha = 0.26 - m * 0.02; gG.strokeStyle = m > 5 ? '#6ab4f0' : '#cdeeff'; gG.lineWidth = q.w * 1.8; gG.beginPath(); for (let i = 0; i < R.length; i++) { const p = at(R[i], m); gG.lineTo(p[0], p[1] + 13); } gG.stroke(); } // the sheet of spray it drags over the floor
  gG.globalAlpha = 0.3; gG.strokeStyle = '#0a2448'; gG.lineWidth = q.w * 1.5; gG.beginPath(); for (let i = 0; i < R.length; i++) gG.lineTo(C[i][0], C[i][1] + 15); gG.stroke(); gG.globalAlpha = 1;
  light(tip[0], tip[1] + 12, 90, TRGB[T_WATER], 0.32); light((x + tip[0]) / 2, (y + tip[1]) / 2 + 12, len * 0.45, TRGB[T_WATER], 0.14);
  body(gA, '#143f7c', 1.12, 0, 3); body(gA, '#2a72c8', 0.92, 0, 2); body(gA, '#5aa8ee', 0.56, sw * 0.24, 2); body(gA, '#a6dcff', 0.26, sw * 0.38, 2); // lit along the edge it leads with
  gA.lineCap = 'butt'; gA.lineWidth = PXS; const F = [[0.05, '#ffffff', 9, 27, 15], [-0.45, '#8fd0ff', 14, 24, 12], [0.62, '#ffffff', 16, 13, 17], [-0.78, '#0f3468', 10, 16, 10]]; for (let i = 0; i < F.length; i++) { const f = F[i]; gA.strokeStyle = f[1]; gA.setLineDash([f[2], f[3]]); gA.lineDashOffset = -t * f[4] - j * 13; line(gA, sw * f[0], 22, len); } gA.setLineDash([]);
  for (let i = Math.floor(len / 26); i > 0; i--) { const k = 1 + Math.floor(Math.random() * (R.length - 2)), p = C[k]; if (!p) continue; const o = Math.random() < 0.7 ? -sw : sw, e = W[k] * (0.8 + Math.random() * 0.5) * o; gA.fillStyle = Math.random() < 0.6 ? '#ffffff' : '#cdeeff'; disc(gA, p[0] + p[2] * e, p[1] + p[3] * e, 1.5 + Math.random() * 2.5); } // foam
  for (let i = 0; i < 9; i++) { const a = i * 0.698 + t * 0.4, r = q.w * (0.4 + Math.random() * 1.2); gA.fillStyle = i % 3 ? '#e8f8ff' : '#8fd0ff'; disc(gA, tip[0] + Math.cos(a) * r, tip[1] + Math.sin(a) * r * 0.8, 3 + Math.random() * 4); } gL.globalAlpha = 0.4; gL.fillStyle = '#bfe6ff'; disc(gL, tip[0], tip[1], q.w * 1.2); gL.globalAlpha = 1;
  if (!on) return; emit('water', tip[0], tip[1] + 12, 4, 5, { dir: tip[4], arc: 1.5, spd: 3.4, up: 3.6, life: 28, s: 3.8, c: WATC[t % 3] }); if (t % 2) emit('mist', tip[0], tip[1] + 10, 4, 1, { spd: 1.2, up: 0.5, life: 18, s: 7 });
  for (let i = 0; i < 2; i++) { const k = Math.floor(Math.random() * R.length), p = C[k]; emit('water', p[0] - p[2] * sw * W[k], p[1] + 12 - p[3] * sw * W[k], 12, 1, { dir: p[4] - sw * 0.9, arc: 0.35, spd: 2.6, up: 1.1, life: 20, s: 3, c: WATC[(t + i) % 3] }); } // drops flung off behind it
}
function drawZones(t) {
  for (let k = 0; k < 2; k++) { const Q = S.pl[k], C = Q.cast, B = Q.beam; if (B && B.ln && alive(Q)) { const q = MV(act(Q).m, B.mi).q; if (q.jets) { gG.globalAlpha = 0.7; gG.strokeStyle = k ? '#ff3a2a' : '#8fd0ff'; gG.lineWidth = PXS; gG.setLineDash([10, 8]); gG.beginPath(); gG.arc(Q.x, Q.y - 6, q.len + q.w, 0, 6.2832); gG.stroke(); gG.setLineDash([]); gG.globalAlpha = 1; } } /* (the ring the jets reach stays marked while they spin) */ if (C && alive(Q)) { const mv = MV(act(Q).m, C.mi); if (mv.q.in) castTurn(Q, C, mv.q, k === 1, TCOL[mv.t], t); } }
  if (S.haz) { const h = S.haz, k = 1 - h.t / h.t0, c = h.k === 'fire' ? '#ff5a1a' : '#2a8ae0'; gG.globalAlpha = 0.12 + 0.3 * k; gG.fillStyle = c; gG.beginPath(); gG.ellipse(h.x, h.y, h.r, h.r * 0.66, 0, 0, 6.2832); gG.fill(); gG.globalAlpha = 0.95; gG.strokeStyle = !RMQ.matches && (t >> 2) % 2 ? '#ffffff' : c; /* (the edge flashes white, but not when the device asks for less motion) */ gG.lineWidth = PXS; gG.stroke(); gG.beginPath(); gG.ellipse(h.x, h.y, h.r * k, h.r * k * 0.66, 0, 0, 6.2832); gG.stroke(); gG.globalAlpha = 1; if (!paused && h.k === 'fire') emit('fire', h.x, h.y, 0, 1, { spd: 0.4, up: 1.6, life: 18, s: 4, jx: h.r * k * 2 }); else if (!paused) emit('water', h.x, h.y, 0, 1, { spd: 0.6, up: 2.4, life: 18, s: 3, jx: h.r * k * 2, c: WATC[t % 3] }); }
  for (let i = 0; i < S.tele.length; i++) { const q = S.tele[i], k = 1 - q.t / q.t0, foe = q.own === 1, c = TCOL[q.mv.t]; gG.globalAlpha = 0.1 + 0.25 * k; gG.fillStyle = c; gG.beginPath(); gG.ellipse(q.x, q.y, q.r, q.r * 0.66, 0, 0, 6.2832); gG.fill(); gG.globalAlpha = 0.95; gG.strokeStyle = foe ? '#ff3030' : '#8fd0ff'; gG.lineWidth = PXS; gG.stroke(); gG.beginPath(); gG.ellipse(q.x, q.y, q.r * k, q.r * k * 0.66, 0, 0, 6.2832); gG.stroke(); gG.globalAlpha = 1;
    if (q.sky && q.t < 12) { const h = q.t * 44, kd = PKIND[TSTY[q.mv.t]]; gA.strokeStyle = TCOL[q.mv.t]; gA.lineWidth = 10; gA.beginPath(); gA.moveTo(q.x + h * 0.25, q.y - h - 70); gA.lineTo(q.x + h * 0.08, q.y - h); gA.stroke(); gL.strokeStyle = '#ffffff'; gL.lineWidth = 4; gL.beginPath(); gL.moveTo(q.x + h * 0.2, q.y - h - 50); gL.lineTo(q.x + h * 0.08, q.y - h); gL.stroke(); gA.fillStyle = TLT[q.mv.t]; disc(gA, q.x + h * 0.08, q.y - h, 9); if (!paused) trail(kd, q.mv.t, q.x + h * 0.1, q.y, h + 20, 0, 0); light(q.x, q.y, q.r * 1.5, TRGB[q.mv.t], 0.3); } }
  for (let i = 0; i < S.zones.length; i++) { const z = S.zones[i]; gG.globalAlpha = Math.min(1, z.t / 50); gG.setLineDash([6, 5]); gG.lineDashOffset = -t * 0.4; gG.strokeStyle = z.k === 'fire' ? '#ffb040' : z.k === 'water' ? '#40d8ff' : '#2a60c0'; gG.lineWidth = PXS; gG.beginPath(); gG.ellipse(z.x, z.y, z.r + 3, (z.r + 3) * 0.64, 0, 0, 6.2832); gG.stroke(); gG.setLineDash([]); gG.globalAlpha = 1; }
  for (let i = 0; i < S.zones.length; i++) { const z = S.zones[i], fade = Math.min(1, z.t / 50) * Math.min(1, (z.t0 - z.t) / 12 + 0.2);
    if (z.k === 'fire') { gG.globalAlpha = 0.42 * fade; gG.fillStyle = '#140a06'; gG.beginPath(); gG.ellipse(z.x, z.y, z.r, z.r * 0.64, 0, 0, 6.2832); gG.fill(); gG.globalAlpha = 1; light(z.x, z.y, z.r * 1.9, '255,120,40', 0.34 * fade * (0.85 + Math.random() * 0.3));
      if (!paused) { const a = Math.random() * 6.2832, q = Math.sqrt(Math.random()) * z.r * 0.9; emit('fire', z.x + Math.cos(a) * q, z.y + Math.sin(a) * q * 0.64, 0, fade > 0.5 ? 2 : 1, { spd: 0.3, up: 1.3, life: 22, s: 5, jx: 8 }); if (Math.random() < 0.12) emit('smoke', z.x, z.y, 20, 1, { spd: 0.4, up: 0.7, life: 34, s: 6, jx: z.r }); } }
    else if (z.k === 'water') { gG.globalAlpha = 0.4 * fade; gG.fillStyle = '#1f5fa8'; gG.beginPath(); gG.ellipse(z.x, z.y, z.r, z.r * 0.64, 0, 0, 6.2832); gG.fill(); gG.globalAlpha = 0.32 * fade; gG.fillStyle = '#7fc0f0'; gG.beginPath(); gG.ellipse(z.x - z.r * 0.1, z.y - z.r * 0.08, z.r * 0.72, z.r * 0.42, 0, 0, 6.2832); gG.fill(); const rp = ((t + i * 40) % 90) / 90; gG.globalAlpha = (1 - rp) * 0.6 * fade; gG.strokeStyle = '#e8f6ff'; gG.lineWidth = PXS; gG.beginPath(); gG.ellipse(z.x + Math.sin(i * 9) * z.r * 0.3, z.y, z.r * 0.7 * rp, z.r * 0.45 * rp, 0, 0, 6.2832); gG.stroke(); gG.globalAlpha = 1; }
    else { gG.globalAlpha = 0.5 * fade; gG.fillStyle = S.arena === 4 ? '#7fb4e0' : '#eaf8ff'; gG.beginPath(); gG.ellipse(z.x, z.y, z.r, z.r * 0.64, 0, 0, 6.2832); gG.fill(); gG.globalAlpha = 0.5 * fade; gG.strokeStyle = '#a8d4f0'; gG.lineWidth = PXS; gG.stroke(); gG.globalAlpha = 1; if (Math.random() < 0.3) { const a = Math.random() * 6.2832, q = Math.random() * z.r * 0.9; gL.fillStyle = '#ffffff'; gL.fillRect(z.x + Math.cos(a) * q, z.y + Math.sin(a) * q * 0.64, PXS, PXS); } } }
}
function drawSimFx() {
  for (let i = 0; i < S.fx.length; i++) { const f = S.fx[i], k = f.life / f.max;
    if (f.k === 'ring') { if (!f.seen) { f.seen = 1; if (f.c === '#6ae08a') emit('magic', f.x, f.y, 4, 26, { spd: 0.8, up: 1.6, life: 30, s: 4, jx: 30, jy: 14, ty: 11 }); else if (f.r === 50) emit('magic', f.x, f.y, 6, 16, { spd: 2.4, up: 1.2, life: 16, s: 4, ty: 0 }); }
      gL.globalAlpha = k; gL.strokeStyle = f.c; gL.lineWidth = 1 + 4 * k; const e = 1 - k * k; gL.beginPath(); gL.ellipse(f.x, f.y, f.r * (0.3 + 0.7 * e), f.r * (0.3 + 0.7 * e) * 0.66, 0, 0, 6.2832); gL.stroke(); gL.globalAlpha = 1; }
    else if (f.k === 'slash') { const sw = 1.0, a0 = f.a - sw + (1 - k) * 1.5, a1 = f.a + sw; if (!f.seen) { f.seen = 1; f.px = !!(f.d && pfxX(f.d) && pfxSlash(f)) || dfxSlash(f); if (!f.px) emit('spark', f.x + Math.cos(f.a) * f.r * 0.8, f.y + 14 + Math.sin(f.a) * f.r * 0.8, 14, 4, { dir: f.a + 1.2, arc: 0.6, spd: 4, up: 1.5, life: 9 }); }
      if (f.px) { } else if (a1 > a0) { gA.globalAlpha = k * 0.85; gA.strokeStyle = f.c; gA.lineWidth = 4 * k + 2; gA.beginPath(); gA.arc(f.x, f.y, f.r * 0.7, a0, a1); gA.stroke(); gA.globalAlpha = 1; gL.globalAlpha = k; gL.strokeStyle = '#ffffff'; gL.lineWidth = 2 * k + 1; gL.beginPath(); gL.arc(f.x, f.y, f.r * 0.72, a0 + 0.15, a1); gL.stroke(); gL.globalAlpha = 1; } }
    else if (f.k === 'hit') { if (k > 0.55 && !(mfxOn() && mfxI[0])) { const s = 22 * (k - 0.4), w = 3; gL.fillStyle = '#ffffff'; gL.fillRect(f.x - s, f.y - w / 2, s * 2, w); gL.fillRect(f.x - w / 2, f.y - s, w, s * 2); disc(gL, f.x, f.y, s * 0.42); gL.fillStyle = f.c; disc(gL, f.x, f.y, s * 0.7); } light(f.x, f.y + 20, 60, '255,255,255', 0.35 * k); } }
}
const AMB = [{ k: 'flash', n: 0.25 }, { k: 'leaf', c: ['#c8882a', '#7fd27a', '#e8b040'], n: 0.1, vx: 0.4, vz: -0.5, z: 150 }, null, { k: 'fire', n: 0.3, vx: 0.1, vz: 0.5, z: 0 }, { k: 'amb', c: ['#ffffff', '#eaf6ff'], n: 0.35, vx: -0.5, vz: -1, z: 220 }, { k: 'amb', c: ['#e8dcc0', '#fff6d8'], n: 0.06, vx: 0.2, vz: 0.15, z: 20 }];
function ambient() { const A = AMB[S.arena]; if (!A || Math.random() > A.n || parts.length > 500) return;
  if (A.k === 'flash') { const top = Math.random() < 0.5, x = camX + (Math.random() - 0.5) * vw / zoom, y = top ? -30 - Math.random() * (MG - 40) : AH + 30 + Math.random() * (MG - 40); P2({ k: 'elec', x: x, y: y, z: 0, vx: 0, vy: 0, vz: 0, life: 4, max: 4, s: 4, ty: 0, d: 0 }); return; } // camera flashes in the stands
  const life = A.k === 'fire' ? 50 : 160; P2({ k: A.k, x: camX + (Math.random() - 0.5) * vw / zoom * 1.2, y: camY + (Math.random() - 0.3) * vh / zoom, z: A.z * (0.5 + Math.random() * 0.5), vx: A.vx + (Math.random() - 0.5) * 0.4, vy: 0, vz: A.vz, life: life, max: A.k === 'fire' ? 110 : life, c: A.c ? A.c[Math.floor(Math.random() * A.c.length)] : undefined, s: 2 + Math.random() * 2, ty: 9, d: 0 }); }
// Each arena's dark, mid and light ground colours (the mound over a burrowing fighter uses them).
const SCARP = [['#2c2416', '#4a3a24', '#7a6644'], ['#221c12', '#3e3020', '#6a5a3c'], ['#3a2410', '#5a3c1e', '#e8c890'], ['#120c0c', '#2a1c1c', '#ff7a1a'], ['#4a7aa8', '#7fb0d4', '#ffffff'], ['#2e2a20', '#4e4636', '#d8ccb0']];
let scarPts = [];
const SCDIRT = [['#2e1d10', '#4d3320', '#dcb67e', '#9c7448'], ['#28190c', '#45301c', '#cfa86c', '#8a6a40'], ['#24160c', '#3e2814', '#e8c890', '#a07a4a'], // each arena's pit, pit wall, lit rim and loose dirt
  ['#140b09', '#2c1913', '#ff8c3c', '#5a3a2a'], ['#2c5a88', '#4a7eab', '#ffffff', '#a8d4ec'], ['#2c261c', '#4a4232', '#e8dcc0', '#8a7e66']].map(function (a) { return a.map(scRGB); });
let scBgD = null; // the baked floor's texels, read once per bake
function stampScar(k, x, y, r, e) {
  const drg = k === 'scorchD'; if (drg) k = 'scorch'; // (Dragon chars the ground as Fire does, but it does not melt the ice: since 1.100.0)
  const streak = k === 'skid' || k === 'trail';
  if (!streak) { r = Math.min(r, k === 'rubble' ? 60 : k === 'quake' ? 64 : 44); let near = 0; for (let i = 0; i < scarPts.length; i += 3) if (Math.hypot(scarPts[i] - x, scarPts[i + 1] - y) < Math.max(r, scarPts[i + 2]) * 0.7) near++; if (near >= 4) return; scarPts.push(x, y, r); if (scarPts.length > 240) scarPts.splice(0, 30); }
  const ar = S.arena, ty = e ? e.ty : undefined;
  if (ar === 4 && k === 'scorch' && !drg) k = 'puddle'; // fire on the ice melts it
  if (ar === 2 && (k === 'crater' || k === 'hole')) k = 'splinter'; // the pier's boards break instead
  const W = scar.width, H = scar.height, cx = x / 2, cy = y / 2, R = Math.max(2.5, r / 2), rnd = Math.random;
  const ax = streak ? e.x2 / 2 : cx, ay = streak ? e.y2 / 2 : cy, ext = scarExt(k, streak, R), ey = streak ? ext : ext * 0.8;
  const x0 = Math.max(0, Math.floor(Math.min(cx, ax) - ext)), x1 = Math.min(W, Math.ceil(Math.max(cx, ax) + ext)), y0 = Math.max(0, Math.floor(Math.min(cy, ay) - ey)), y1 = Math.min(H, Math.ceil(Math.max(cy, ay) + ey)), bw = x1 - x0, bh = y1 - y0;
  if (bw <= 0 || bh <= 0) return;
  if (scBgD === null) try { scBgD = bg.getContext('2d').getImageData(0, 0, bg.width, bg.height); } catch (err) { scBgD = false; }
  // each texel as the floor shows it now (the ground, with any earlier marks over it); what this mark makes of it goes in out
  const im = scarG.getImageData(x0, y0, bw, bh), d = im.data, n = bw * bh, base = new Float32Array(n * 3), out = new Float32Array(n * 3), set = new Uint8Array(n), BW = bg.width, o = MG >> 1;
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const p = j * bw + i, q = p * 4, a = d[q + 3] / 255, s = scBgD ? ((y0 + j + o) * BW + x0 + i + o) * 4 : -1; for (let c = 0; c < 3; c++) { const g0 = s >= 0 ? scBgD.data[s + c] : 110; base[p * 3 + c] = out[p * 3 + c] = g0 + (d[q + c] - g0) * a; } }
  scarPaint(k, ar, ty, streak, cx, cy, ax, ay, R, x0, y0, bw, bh, base, out, set, SCDIRT[ar] || SCDIRT[0], rnd);
  for (let p = 0; p < n; p++) if (set[p]) { const q = p * 4; d[q] = out[p * 3]; d[q + 1] = out[p * 3 + 1]; d[q + 2] = out[p * 3 + 2]; d[q + 3] = 255; }
  scarG.putImageData(im, x0, y0);
  if (++scarN > 40 && scarN % 6 === 0) { const g = scarG; g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.07; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } // a long fight's oldest marks fade
}
// each type's ultimate lands with: [effect, tint] (tint multiplies the effect's own colours)
const EFK_ULT = [['hit'], ['hit'], ['tornado'], ['dark', [200, 120, 255]], ['meteor', [255, 210, 150]], ['meteor'], ['leaf', [230, 255, 120]], ['dark'], ['sword'], ['fire'],
  ['water'], ['leaf'], ['thunder'], ['bless', [255, 150, 230]], ['cold'], ['tornado', [190, 150, 255]], ['dark', [255, 130, 140]], ['bless', [255, 190, 240]]];
// a fighter gathering power, or holding Protect / healing: the effect follows them while keep(P) holds
function efkCharge(P, ty, keep) { if (P) efkPlay('power', P.x, P.y, { c: TRGB[ty].split(',').map(Number), f: function () { return keep(P) ? { x: P.x, y: P.y, z: zOf(P) } : null; } }); }
function efkCast(e) {
  const mv = MBYN[e.mn], P = S && S.pl[e.pi]; if (!mv || !P) return;
  if (mv.k === 'guard') efkPlay('shield', P.x, P.y, { z: 4, f: function () { return P.guard > 0 && P.koT <= 0 ? { x: P.x, y: P.y } : null; } });
  else if (mv.k === 'heal') efkPlay('heal', P.x, P.y, { life: 70, f: function () { return { x: P.x, y: P.y }; } }); // (70 match ticks: since 1.103.0, not 70 drawn frames, half as long at 144 Hz)
}
// ultimates that land as a run of blasts (meteor rains, multi-hit charges) get one effect every 16 frames, not one per blast
function efkUlt(ty, x, y, r) { if (!efkOn() || EFK.t - (EFK.ut[ty] || -99) < 16) return; EFK.ut[ty] = EFK.t; const u = EFK_ULT[ty] || EFK_ULT[0]; efkPlay(u[0], x, y, { c: u[1], s: clamp((r || 90) / 90, 0.7, 1.4), life: 70 }); }
const PFX_SUP = { // collect-burst colours for each supply, dark to bright
  heal: ['#08200e', '#11401c', '#1d6a2c', '#2f9a44', '#5fd46a', '#9cf09a', '#d8ffd2', '#ffffff'], energy: ['#2a1405', '#5c3008', '#9a5a0e', '#d48e18', '#f5b92c', '#ffde5e', '#fff4bc', '#ffffff'],
  speed: ['#08122e', '#10265a', '#1d4a9a', '#2f6ad0', '#5fa8f4', '#a0d8ff', '#dcf4ff', '#ffffff'], power: ['#2a0808', '#5a1010', '#9a1c18', '#d8402a', '#ff7a4a', '#ffb08a', '#ffe2d2', '#ffffff'] };
// the body a fighter showed last (power-ups light its edge, heals glow over it); an empty one if there is none
function pfxFActor(pi) { const a = pfxFA[pi]; return (a && a[0] && pfxActor(a[0], a[1], a[2], a[3], a[4])) || { mask: { w: 1, h: 1, data: new Uint8Array(1) }, pixels: new Uint32Array(1), x: 0, y: -1, w: 1, h: 1, k: 2, head: [0, -28], chest: [0, -16] }; }
// 'burst' (a blow lands, 1v1): not a basic attack's
function xBurst(e) { if (e.n <= 2 || !pfxX(e.d)) return false; const A = S.pl[e.pi]; return pfxHit(e, e.n >= 16, A ? e.x - A.x : 1); }
// 'cast' and 'land' (1v1): a crossover fighter's own moves, and none of the Pokémon move animations
function xCast(e) {
  const P = S.pl[e.pi], F = P && act(P), d = F && F.m.dex; if (!pfxX(d)) return false; if (e.t === 'land') return true;
  const mv = MBYN[e.mn]; return !!mv && xBuff(mv.k, d, mv.t, P.x, P.y, function () { return P.koT > 0 ? null : { x: P.x, y: P.y }; }, pfxFActor(e.pi));
}
function mfxWant(dexes) { let L = []; dexes.forEach(function (d) { const m = monOf(d); if (m) L = L.concat(m.mv, m.ult === undefined ? [] : [m.ult]); }); mfxWantMv(L); }
// 'cast' and 'land' (1v1): a move used, and a status shot landing on the foe
function dfxCastEv(e) {
  const P = S.pl[e.pi], mv = e.mn && MBYN[e.mn]; if (!P || !mv) return false;
  if (e.t === 'land') { const Q = S.pl[1 - e.pi], M = MFX[mv.n]; return !!(Q && M && M.h && mfxOn()) && dfxPlay(M.h, Q.x, Q.y - 18, Math.atan2(Q.y - P.y, Q.x - P.x)); }
  return dfxCast(mv, P.x, P.y, Math.atan2(P.fy || 0, P.fx || 1), function () { return P.koT > 0 ? null : { x: P.x, y: P.y }; }, -16, act(P) && act(P).m.dex); // (since 1.103.0 with the fighter's dex: a crossover fighter gets no Pokemon move's cast art, as in the Royale)
}
// 'burst' (1v1): a blow lands (not a critter's end, which has no attacker)
function dfxBurst(e) {
  if (e.pi === undefined || pfxX(e.d)) return false; const A = S.pl[e.pi], mv = e.mn ? MBYN[e.mn] : null;
  return dfxHit(mv, e.x, e.y, A ? Math.atan2(e.y - (A.y - 18), e.x - A.x) : 0, e.fe > 1, S.pl[1 - e.pi], e.n <= 2 ? 10 : 0);
}
