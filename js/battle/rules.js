'use strict';
// Battle: the rules of a match: Ultimates, items, the ladder's strengths, moves, hits, status, zones, and one tick of it (step).
function itemIcon(g, k, x, y, s) { const im = artImg(ITEM_URL); if (!im || ICON[k] === undefined) return false; g.drawImage(im, ICON[k] * 32, 0, 32, 32, Math.round(x - 16 * s), Math.round(y - 16 * s), 32 * s, 32 * s); return true; }

// ===== RULES =====
const AW = 1040, AH = 720, PR = 15, ULT_MAX = 100, KD = /*KD*/0.17;
// Every Pokemon's ultimate is its own biggest move, played in that move's style at full scale.
// Some famous moves have a style of their own: a barrage falling from the sky, or an eruption racing along the ground.
const USTYLE = { 'Thunder': 'rain', 'Draco Meteor': 'rain', 'Origin Pulse': 'rain', 'Rock Slide': 'rain', 'Ancient Power': 'rain', 'Meteor Beam': 'rain', 'Make It Rain': 'rain', 'Wildbolt Storm': 'rain', 'Doom Desire': 'rain', 'Future Sight': 'rain', 'Icicle Crash': 'rain', 'Star Assault': 'rain', 'Diamond Storm': 'rain', 'Rock Wrecker': 'rain', 'Seed Flare': 'rain', 'Judgment': 'rain', 'Thunderbolt': 'rain', 'Hurricane': 'rain', 'Power Gem': 'rain',
  'Blast Burn': 'erupt', 'Frenzy Plant': 'erupt', 'Eruption': 'erupt', 'Earth Power': 'erupt', 'Precipice Blades': 'erupt', 'Stone Edge': 'erupt', 'Magma Storm': 'erupt', 'Power Whip': 'erupt', 'Solar Beam': 'beam', 'Leaf Storm': 'erupt', 'Overheat': 'erupt', 'Fire Blast': 'erupt', 'Sludge Wave': 'erupt', 'Land’s Wrath': 'erupt', 'Thousand Arrows': 'rain', 'Water Spout': 'erupt', 'Surf': 'erupt', 'Muddy Water': 'erupt', 'Inferno': 'erupt', 'Petal Blizzard': 'nova', 'Explosion': 'nova' };
// Two kinds of beam Ultimate move as they fire (since 1.117.0). A laser (Hyper Beam, Psybeam) starts at one side of where it was
// aimed and sweeps across to the other; Hydro Cannon turns three jets of water round its user. They hurt for as long as they are on you, so
// a roll through (even a late one), a rock, Protect or a step outside the fan or the ring helps. Yours lean toward where you aim as they
// turn, as a straight beam does; the CPU's go exactly where the mark on the ground says. (sw: half the angle a laser sweeps; spin: how far
// the jets turn a tick; lean: how far yours can be bent a tick, all in radians; bend: how much a jet curves back, in ticks a px; in: ticks it builds up in place first; every: ticks
// between strikes on a body it is touching; hit: the share of the move's power in each; max: the most of them one pass deals; walk: the
// pace you can walk at while the jets spin: the CPU stands still, so the ring it marked stays put.)
const UBEAM = { 'Hyper Beam': 'sweep', 'Psybeam': 'sweep', 'Hydro Cannon': 'jets' };
const UQ = { sweep: { wind: 42, dur: 50, len: 520, w: 18, sw: 0.62, in: 10, lean: 0.018, every: 3, hit: 0.17, max: 6 }, jets: { wind: 42, dur: 100, len: 260, w: 12, jets: 3, spin: 0.034, bend: 0.035, in: 14, lean: 0.018, walk: 0.6, every: 3, hit: 0.15, max: 5 }, rain: { wind: 42, n: 5, r: 78, frac: 0.42 }, erupt: { wind: 42, n: 6, r: 64, frac: 0.6 }, beam: { wind: 42, dur: 40, len: 520, w: 24, every: 5 }, nova: { wind: 42, r: 185 }, cone: { wind: 42, range: 270, half: 0.7 }, shot: { wind: 42, spd: 8.5, r: 20, life: 90 }, dash: { wind: 42, t: 20, spd: 12.5 }, flurry: { wind: 42, hits: 5, gap: 6, range: 74 }, air: { wind: 30, T: 78, r: 150 }, leap: { wind: 30, T: 26, r: 135, reach: 330 }, burrow: { wind: 30, T: 64, r: 150 } };
MONS.forEach(function (m) { const b = MOVES[m.ult === undefined ? m.mv[0] : m.ult], ub = CROSS[m.dex] ? 0 : UBEAM[b.n], k = ub ? 'beam' : USTYLE[b.n] || (b.k === 'melee' ? 'flurry' : b.k === 'multi' ? 'shot' : UQ[b.k] ? b.k : 'nova'); m.ultMv = { n: b.n, t: b.t, p: Math.min(240, Math.max(110, b.p) * 1.6), k: k, sp: b.sp, drain: b.drain, ail: b.ail, ch: b.ch, ult: true, q: UQ[ub || k], kl: ub || k }; }); // (a crossover fighter's Kamehameha stays a straight beam)
// A crossover fighter's moves are Pokémon moves underneath (type, power, kind, sounds and animations all come from the
// move), shown under the fighter's own names: CROSS[dex].mvn holds its 4 moves', then its Ultimate's (Kamehameha, not Hyper Beam).
MONS.forEach(function (m) { const c = CROSS[m.dex]; if (c && c.mvn) { m.mvN = c.mvn.slice(0, 4); m.ultMv.dn = c.mvn[4]; } });
Object.keys(MEGA).forEach(function (d) { MEGA[d].ultMv = BYDEX[d].ultMv; }); // (a Mega form keeps its Pokemon's Ultimate)
function MV(M, mi) { return mi === 9 ? M.ultMv : MOVES[M.mv[mi]]; } // slot 9 is the ultimate
function ultRange(S, me, foe, d) { const u = act(me).m.ultMv, k = u.k; return u.q.jets ? d < u.q.len * 0.8 : k === 'nova' ? d < 150 : k === 'cone' ? d < 220 : k === 'flurry' ? d < 210 : k === 'dash' ? d < 300 : k === 'leap' ? d < 300 : k === 'air' || k === 'burrow' || k === 'rain' ? d < 460 : k === 'erupt' ? d < 400 : d < 440 && los(S, me.x, me.y, foe.x, foe.y); }
function effMul(t, A, D) { const e = typeMul(t, D); return e === 0 && CROSS[A.dex] ? 0.5 : e; } // a crossover fighter's move is never wasted on a type: where a Pokémon's would do nothing, it does half (since 1.67.0: 21 of them had only Normal and Fighting moves, so none of their moves could touch a Ghost)
function mhpOf(m) { return Math.round(110 + m.es[0] * 1.1); }
function spdOf(m) { return clamp(2.0 + m.es[5] * 0.011, 2.1, 3.5); }
// The CPU differs by how fast it reacts, how well it aims and how often it dodges. It never gets damage bonuses beyond held items (see cpuItems).
const DIFF = { easy: { tell: 12, see: 30, react: 36, err: 66, dodge: 0.12, swap: 0, burst: 2, pause: 64, lazy: 95, clash: 0, mv: 0.82, avoid: 0.3, out: 0.85, lead: 0, smart: false }, normal: { tell: 8, see: 20, react: 24, err: 38, dodge: 0.35, swap: 0.25, burst: 2, pause: 60, clash: 0.15, mv: 0.88, avoid: 0.5, out: 0.9, lead: 0.5, smart: true }, hard: { tell: 4, cdRead: true, see: 16, react: 8, err: 16, dodge: 0.65, swap: 0.9, burst: 2, pause: 56, clash: 0.35, mv: 1, avoid: 1, out: 1, lead: 0.75, smart: true } }; // see: ticks a threat must be in sight before the CPU can dodge it (a person's reaction time). Tuned against a bot with human reaction times and aim: on Hard a casual player wins about a third (since 1.61.0 Hard reacts in 16 ticks, not 13, and attacks in twos with a longer rest, not threes: it had won 9 in 10 against a casual player; now 32% with a mouse, 44% with auto-aim, and Normal 79%). tell: extra wind-up ticks on the CPU's strikes, flurries and sprays, which had hit faster than a person reacts; cdRead: it times its ultimate to your roll's cooldown, which you cannot see on it (both since 1.72.0)
const ARENAS = [
  { n: 'Stadium', g: ['#7cc860', '#70bc56'], sp: ['#a8e078', '#fff', '#ffd23f'], wall: '#28315a', ob: ['#9a9fa8', '#5c6068'], O: [[300, 220, 34], [520, 130, 26], [420, 500, 30]] },
  { n: 'Forest', g: ['#4f9a50', '#458e48'], sp: ['#2f6f3a', '#7fd27a', '#c8f08e'], wall: '#1f4f2c', ob: ['#8a7a5a', '#4a3c28'], O: [[240, 180, 40], [380, 380, 36], [520, 200, 34], [300, 560, 38]] },
  { n: 'Seaside', g: ['#e8d8a0', '#dccb90'], sp: ['#fff6d0', '#c8b070', '#8fd0e8'], wall: '#3f8fd0', ob: ['#c0a878', '#8a744c'], O: [[320, 160, 30], [470, 430, 36], [250, 520, 26]] },
  { n: 'Volcano', g: ['#6a5650', '#5e4a46'], sp: ['#ff8a3a', '#3a2a28', '#ffd23f'], wall: '#2a1a1a', ob: ['#5a4644', '#2e2020'], O: [[280, 240, 36], [520, 360, 30], [400, 560, 34], [460, 140, 24]] },
  { n: 'Ice', g: ['#d8f0fa', '#c8e6f4'], sp: ['#ffffff', '#a8d4ec', '#8ab8dc'], wall: '#6a9cc8', ob: ['#b8e0f4', '#6aa8d0'], O: [[330, 200, 32], [500, 500, 34], [260, 440, 28]] },
  { n: 'Ruins', g: ['#b8ac90', '#ac9f84'], sp: ['#8a7e66', '#d8ccb0', '#6f8a5a'], wall: '#5c5240', ob: ['#d0c4a8', '#8a7e66'], O: [[260, 200, 28], [260, 520, 28], [440, 280, 28], [440, 440, 28], [520, 140, 22]] }
];
// Held items (one per Pokemon, chosen on its page) and pick-ups. Icons: RPG Arsenal by LimeZu, in assets/items.png.
const ITEMS = [{ id: 'sword', n: 'Power Sword', d: 'Physical moves hit 12% harder.' }, { id: 'wand', n: 'Mystic Wand', d: 'Special moves hit 12% harder.' }, { id: 'ring', n: 'Swift Ring', d: 'Moves 8% faster.' },
  { id: 'amulet', n: 'Guard Amulet', d: 'Burns, poison, sleep, paralysis and freezing last half as long.' }, { id: 'potion', n: 'Potion', d: 'Once a battle, heals 30% when health falls below a third.' }, { id: 'fan', n: 'Wind Fan', d: 'The ultimate charges 20% faster.' }];
const ICON = { sword: 0, wand: 1, ring: 2, amulet: 3, potion: 4, fan: 5, heal: 6, speed: 7, energy: 8, power: 9 }, LOOTC = { heal: '#6ae08a', energy: '#ffd23f', speed: '#8fd0ff', power: '#ff8a6a' };
// A Mega Stone (since 1.126.0) is a held item like the others, for the Pokemon that have one, and theirs until you choose something else: with
// it, their first Ultimate Mega Evolves them and then goes off (megaCan). st.held keeps only what you chose: 'none' is "nothing, not even its stone".
function heldOf(d) { const k = st.held[d]; return k ? k === 'none' ? null : k : MEGA[d] ? 'mega' : null; } // what a fighter takes into battle
function itemOf(k, d) { if (k !== 'mega') return ITEMS[ICON[k]]; const G = MEGA[d]; return { n: G.stone, d: 'Its first Ultimate ' + (G.how === 'Mega Evolution' ? 'Mega Evolves it into ' : 'turns it into ') + G.name + ', then goes off. Once a battle for each side.' }; } // (k: the item, d: who holds it)
function itemLook(k, d) { const G = k === 'mega' ? MEGA[d] : null; return !G ? ['', ICON[k], ''] : G.ic === undefined ? [' pw', 0, 'url(' + portrait(G.dex) + ')'] : [' mg', G.ic, '']; } // its picture: [class, cell, image]
function itemEl(k, d, cls) { const q = itemLook(k, d), e = el('i', 'ic' + q[0] + (cls || '')); e.style.setProperty('--i', q[1]); if (q[2]) e.style.backgroundImage = q[2]; return e; }
function cpuItems(foes, mine, diff, plain) { // the CPU's held items (since 1.61.0): on Hard one each; on Easy and Normal only as many as you brought, so a new player with none faces none. (Since 1.126.0) its last one with a stone brings it, on Hard always, else only when you bring one (plain: no stones)
  const hard = diff === 'hard'; let n = hard ? foes.length : mine.filter(function (x) { return x && x !== 'mega'; }).length, g = -1; if (!plain && (hard || mine.indexOf('mega') >= 0)) foes.forEach(function (d, i) { if (MEGA[d]) g = i; });
  return foes.map(function (d, i) { return i === g ? 'mega' : n-- > 0 ? cpuItem(BYDEX[d]) : null; }); }
function cpuItem(m) { const phys = m.es[1] > m.es[3] * 1.05; return m.dex % 4 === 0 ? (phys ? 'fan' : 'potion') : m.dex % 4 === 1 ? 'ring' : phys ? 'sword' : 'wand'; }
// Wild critters (Pixemith Free Monster Pack, CC0, in assets/critters.png): rows of 16 px frames, idle 0-3, move 4-7, hurt 8-10, death 11-16
const CRK = [[0, 1, 2], [3, 2, 4], [5, 6, 0], [7, 8, 9], [10, 11, 12], [13, 1, 14, 15]], CFLY = { 7: 1, 9: 1, 11: 1, 12: 1, 13: 1, 15: 1 };
const SUP_PTS = [[AW / 2, 150], [AW / 2, AH - 150], [250, AH / 2], [AW - 250, AH / 2], [300, 130], [AW - 300, AH - 130], [300, AH - 130], [AW - 300, 130]];
let seed = 1; function rnd() { seed = (seed + 0x6D2B79F5) | 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function mkAI() { return { think: 20, strafe: 1, burst: 0, pause: 0, aim: null, dng: false, alert: true, inp: { mx: 0, my: 0, move: -1, basic: false, dodge: false, swap: -1, ult: false, aim: null } }; }
function mkSide(team, x, its) {
  return { team: team.map(function (dex, i) { const m = BYDEX[dex]; return { m: m, hp: mhpOf(m), mhp: mhpOf(m), cds: [0, 0, 0, 0], ult: 50, st: null, ccT: 0, ccN: 0, heals: 0, it: its && its[i] && (its[i] !== 'mega' || MEGA[dex]) ? its[i] : null, itUsed: false }; }), act: 0, mega: 0, x: x, y: AH / 2, fx: x < AW / 2 ? 1 : -1, fy: 0, kx: 0, ky: 0,
    cast: null, dash: null, beam: null, flurry: null, air: null, inv: 0, flash: 0, koT: 0, swapCd: 0, dodgeCd: 0, dodgeT: 0, ddx: 0, ddy: 0, guard: 0, haste: 0, power: 0, boost: 0, rec: 0, lock: 0, basicCd: 0, wet: false, slowZ: false, soak: 0, combo: 0, comboT: 0, noDash: 0, moving: false, accFx: null, accV: 0, dealt: 0,
    sn: 0, snSeen: 0, alen: 30, sk: '', an: '', at0: 0, row: x < AW / 2 ? 2 : 6, once: false };
}
function newMatch(a, b, diff, arena, ia, ib) {
  const A = ARENAS[arena], ob = [];
  A.O.forEach(function (o) { ob.push({ x: o[0], y: o[1], r: o[2], hp: 3 }); if (Math.abs(AW - o[0] * 2) > 1 || Math.abs(AH - o[1] * 2) > 1) ob.push({ x: AW - o[0], y: AH - o[1], r: o[2], hp: 3 }); });
  return { t: 0, intro: 100, diff: DIFF[diff], arena: arena, ob: ob, pl: [mkSide(a, 240, ia), mkSide(b, AW - 240, ib)], tele: [], proj: [], fx: [], ev: [], zones: [], sup: null, supAt: 600, crit: [], loot: [], critAt: 1000, hitstop: 0, over: null, haz: null, clash: null, ais: [mkAI(), mkAI()] }; // trSpawn moved to the BR mode so 1v1 duels stay unchanged
}
const act = function (P) { return P.team[P.act]; };
const alive = function (P) { return act(P).hp > 0 && P.koT === 0; };
function ev(S, o) { if (S.ev.length < 240) { if (o.t === 'shake') o.tk = S.t; S.ev.push(o); } } // (a shake carries its tick: since 1.100.0 drainEvents adds up each tick's strongest)
// Airborne and underground Pokemon cannot be hit, except right at take-off and landing.
function untarget(P) { const a = P.air; if (!a) return false; const T = a.q.T; return a.k === 'air' ? a.t > 8 && a.t < T - 4 : a.k === 'leap' ? a.t > 4 && a.t < T - 4 : a.t > 10 && a.t < T - 6; }
function zOf(P) { const a = P.air; if (!a) return 0; const T = a.q.T; if (a.k === 'air') return a.t < 18 ? 72 * a.t / 18 : a.t > T - 15 ? 72 * (T - a.t) / 15 : 72; if (a.k === 'leap') { const k = a.t / T; return 190 * k * (1 - k); } return 0; }
function moveP(S, P, dx, dy, fly) {
  P.x += dx; P.y += dy; let hit = -1;
  if (!fly) for (let i = 0; i < S.ob.length; i++) { const o = S.ob[i], ex = P.x - o.x, ey = P.y - o.y, d = Math.hypot(ex, ey), m = o.r + PR; if (d < m) { hit = i; if (d < 0.01) P.x += m; else { P.x = o.x + ex / d * m; P.y = o.y + ey / d * m; } } }
  P.x = clamp(P.x, 30 + PR, AW - 30 - PR); P.y = clamp(P.y, 30 + PR, AH - 30 - PR); return hit;
}
function fxText(S, x, y, s, c, big) { for (let i = 0; i < S.fx.length; i++) { const f = S.fx[i]; if (f.k === 'txt' && f.life > f.max - 12 && Math.abs(f.x - x) < 40 && Math.abs(f.y - y) < 16) y = Math.min(y, f.y - 18); } S.fx.push({ k: 'txt', x: x, y: y, s: s, c: c, life: 50, max: 50, big: big }); } // (a word lands above a fresh one at the same spot, not on it: since 1.100.0)
// Game feel: how hard each kind of moment lands, all in one table. hs: ticks the fight freezes; tr: screen shake (0 to 1);
// kb: how far a hit knocks its target; kick: the camera jolts this many px along the hit; zoom: the camera leans in this
// much on the spot for zd ms; slow: the fight runs at this speed for this many ticks. Several in one tick give the strongest
// once, never the sum: S.hitstop keeps the largest, and drainEvents takes the largest shake, kick and zoom of each frame.
const FEEL = {
  tick: { hs: 0, tr: 0.03, kb: 4 }, tap: { hs: 2, tr: 0.06, kb: 8 }, light: { hs: 3, tr: 0.1, kb: 12 }, mid: { hs: 5, tr: 0.2, kb: 28 }, // beam ticks, basic attacks and multi-hit hits, then moves by power
  heavy: { hs: 7, tr: 0.35, kb: 48, kick: 3 }, huge: { hs: 9, tr: 0.5, kb: 72, kick: 5 }, ult: { hs: 12, tr: 0.7, kb: 96, kick: 8 },
  ultCast: { hs: 9, zoom: 1.16, zd: 700 }, mega: { hs: 83, zoom: 1.24, zd: 1900 }, clash: { zoom: 1.1, zd: 600 }, overpower: { hs: 6, tr: 0.3, kick: 5 },
  ko: { hs: 10, tr: 0.4, zoom: 1.18, zd: 650 }, final: { hs: 10, tr: 0.6, zoom: 1.3, zd: 1700, slow: [0.4, 36] } // the last KO of a match
};
function feel(S, k, x, y, dx, dy, o) { const f = FEEL[k], hs = o && o.hs !== undefined ? o.hs : f.hs || 0, tr = o && o.tr !== undefined ? o.tr : f.tr || 0;
  if (hs > 0) S.hitstop = Math.max(S.hitstop, hs);
  if (tr > 0 || f.kick) ev(S, { t: 'shake', v: tr, kx: f.kick ? Math.round(dx * f.kick * 10) / 10 : 0, ky: f.kick ? Math.round(dy * f.kick * 10) / 10 : 0 });
  if (f.zoom) ev(S, { t: 'zoom', x: Math.round(x), y: Math.round(y), z: f.zoom, d: f.zd });
  if (f.slow) { S.slowK = f.slow[0]; S.slowT = f.slow[1]; } }
function hitRock(S, i, n) {
  const o = S.ob[i]; o.hp = Math.round((o.hp - n) * 1000) / 1000; // (rounded since 1.104.0: ten 0.3 hits break a 3 HP rock)
  if (o.hp > 0) { ev(S, { t: 'chip', x: o.x, y: o.y, r: o.r }); return; }
  S.ob.splice(i, 1); ev(S, { t: 'scar', k: 'rubble', x: o.x, y: o.y, r: o.r }); ev(S, { t: 'debris', x: o.x, y: o.y, n: 14 }); ev(S, { t: 'snd', n: 'smash' }); ev(S, { t: 'shake', v: 0.25 });
}
function addZone(S, k, x, y, r, ttl) {
  for (let i = S.zones.length - 1; i >= 0; i--) { const z = S.zones[i]; if (Math.hypot(z.x - x, z.y - y) > z.r + r * 0.6) continue;
    if ((k === 'fire' && z.k === 'ice') || (k === 'water' && z.k === 'fire') || (k === 'ice' && z.k === 'fire')) { S.zones.splice(i, 1); fxText(S, z.x, z.y - 20, k === 'water' ? 'DOUSED' : 'MELTED', '#bfe6fa'); }
    else if (k === 'ice' && z.k === 'water') { z.k = 'ice'; z.t = ttl; fxText(S, z.x, z.y - 20, 'FROZEN OVER', '#bfe6fa'); return; }
    else if (z.k === k) { z.t = Math.max(z.t, ttl); return; } }
  S.zones.push({ k: k, x: x, y: y, r: r, t: ttl, t0: ttl }); if (S.zones.length > 8) S.zones.shift();
}
function elemental(S, t, x, y, r) { if (t === T_FIRE) addZone(S, 'fire', x, y, r, S.arena === 3 ? 480 : 330); else if (t === T_WATER) addZone(S, 'water', x, y, r, S.arena === 2 ? 720 : 480); else if (t === T_ICE) addZone(S, 'ice', x, y, r, S.arena === 4 ? 720 : 480); }
function applyStatus(S, P, F, k) {
  if (F.st || F.hp <= 0) return false; const im = STIMM[k]; if (im) for (let i = 0; i < im.length; i++) if (F.m.ty.indexOf(im[i]) >= 0) return false;
  let dur = STAT[k].t;
  if (k === 2 || k === 3) { if (F.ccT > 0) F.ccN++; else F.ccN = 0; dur = F.ccN === 0 ? dur : F.ccN === 1 ? dur >> 1 : 0; if (dur <= 0) { fxText(S, P.x, P.y - 60, 'RESISTED', '#c5cde4'); return false; } F.ccT = 480; if (F === act(P)) { P.cast = P.dash = P.beam = P.flurry = null; if (P.air) { P.air = null; moveP(S, P, 0, 0); } } } /* (since 1.104.0 a Pokémon put to sleep or frozen as it takes off or lands drops to the ground, and does not hang there) */
  if (F.it === 'amulet') dur = Math.max(1, dur >> 1); F.st = { k: k, t: dur, t0: dur }; fxText(S, P.x, P.y - 62, ['', 'PARALYZED', 'ASLEEP', 'FROZEN', 'BURNED', 'POISONED'][k], STAT[k].c, true); ev(S, { t: 'snd', n: 'st' + k }); return true;
}
// cls: 'p' projectile, 'b' beam tick, 'm' one hit of a multi-hit; frac is the share of the move's power this hit carries
function hurt(S, ti, mv, frac, kx, ky, cls, src) {
  const P = S.pl[ti], A = S.pl[1 - ti], F = act(P), AF = src || act(A);
  if (F.hp <= 0 || P.koT > 0) return false;
  const under = P.air && P.air.k === 'burrow' && mv.k === 'nova' && mv.t === T_GROUND;
  if (untarget(P) && !under) return false;
  if (P.inv > 0) { if (S.t % 6 === 0) fxText(S, P.x, P.y - 50, 'DODGE', '#8fd0ff'); return false; }
  if (P.guard > 0) { if (cls !== 'b' || S.t % 10 === 0) { fxText(S, P.x, P.y - 50, 'BLOCKED', '#bfe6fa'); ev(S, { t: 'snd', n: 'block' }); } return false; }
  const t = mv.t === undefined ? AF.m.ty[0] : mv.t; let e = effMul(t, AF.m, F.m), v;
  if (mv.basic || mv.ult) e = Math.max(e, 0.5); // the basic attack and the ultimate always do something
  if (e === 0) { if (cls !== 'b' || S.t % 10 === 0) fxText(S, P.x, P.y - 50, 'IMMUNE', '#c5cde4'); return false; } // (a beam says it every 1/6 s, as BLOCKED does: since 1.68.0, its ticks had piled up to 5 labels)
  { const sp = mv.sp === undefined ? (AF.m.es[3] > AF.m.es[1] ? 1 : 0) : mv.sp, at = sp ? AF.m.es[3] : AF.m.es[1], df = sp ? F.m.es[4] : F.m.es[2];
    v = mv.p * frac * KD * ((at + 60) / (df + 60)) * (AF.m.ty.indexOf(t) >= 0 ? 1.3 : 1) * e;
    if (!sp && AF.st && AF.st.k === 4) v *= 0.75; if ((AF.it === 'sword' && !sp) || (AF.it === 'wand' && sp)) v *= 1.12; if (CROSS[AF.m.dex] && !mv.ult && !mv.basic) v *= XPOW; }
  const surge = t === T_ELEC && (P.wet || P.soak > 0); /* Electric on a soaked target surges */ if (A.power > 0) v *= 1.3; if (surge) v *= 1.3; if (under) v *= 1.5; if (ti === 0) v *= S.diff.out; // Easy softens the CPU's hits
  v = Math.max(1, Math.round(v)); F.hp = Math.max(0, F.hp - v); P.flash = 10; AF.dmg = (AF.dmg || 0) + v; F.took = (F.took || 0) + v; frNote(F, AF, t, e, v);
  // weight of the hit: freeze-frame, shake and knockback grow with the move (a beam Ultimate's small aftershocks, 0.12 of its power each, land as a middling hit since 1.117.0: each had frozen the fight as long as an Ultimate's full hit)
  const fk = cls === 'b' ? 'tick' : cls === 'm' || mv.basic ? 'tap' : mv.ult ? (frac <= 0.12 ? 'mid' : 'ult') : mv.p <= 50 ? 'light' : mv.p <= 85 ? 'mid' : mv.p <= 110 ? 'heavy' : 'huge', kb = FEEL[fk].kb, kl = Math.hypot(kx || 0, ky || 0); let hs = FEEL[fk].hs, tr = FEEL[fk].tr;
  if (e > 1 && !mv.basic && cls !== 'b') { hs += 2; tr += 0.1; } if (cls === 'p') hs = Math.max(0, hs - 2); if (t === T_ELEC && hs > 0) hs += 2;
  feel(S, fk, P.x, P.y, kl > 0.01 ? kx / kl : 0, kl > 0.01 ? ky / kl : 0, { hs: hs, tr: tr }); ev(S, { t: 'snd', n: cls === 'b' ? 'tick' : e > 1 ? 'super' : e < 1 ? 'weak' : hs >= 7 ? 'heavy' : 'hit', ty: t, mn: mv.n });
  if (cls !== 'b') { A.combo = (A.comboT > 0 ? A.combo : 0) + 1; A.comboT = 100; } P.combo = 0; P.comboT = 0; // hits in a row; being hit ends your own run
  if (kl > 0.01) { P.kx += kx / kl * kb / 4.5; P.ky += ky / kl * kb / 4.5; if (kb >= 48 && !P.air) ev(S, { t: 'scar', k: 'skid', x: P.x, y: P.y, x2: clamp(P.x + kx / kl * kb * 0.85, 30, AW - 30), y2: clamp(P.y + ky / kl * kb * 0.85, 30, AH - 30), r: 8 }); } /* (a hard hit drags it across the ground) */
  const gain = Math.max(cls === 'b' ? 0.3 : 1, 0.3 * v / F.mhp * 100); AF.ult = Math.min(ULT_MAX, AF.ult + gain * (AF.it === 'fan' ? 1.2 : 1)); if (!mv.ult) F.ult = Math.min(ULT_MAX, F.ult + gain * (F.it === 'fan' ? 1.2 : 1));
  potionCheck(S, P, F);
  if (mv.drain && AF.hp > 0) AF.hp = Math.min(AF.mhp, AF.hp + Math.round(v * 0.5));
  S.fx.push({ k: 'hit', x: P.x, y: P.y - 20 - zOf(P), c: TCOL[t], life: 14, max: 14 }); ev(S, { t: 'burst', ty: t, x: P.x, y: P.y - 18 - zOf(P), n: cls === 'b' ? 2 : hs >= 7 ? 16 : 9, mn: mv.n, pi: 1 - ti, d: AF.m.dex, fe: e });
  if ((cls === 'b' || cls === 'm') && P.accFx && P.accFx.life > 8) { P.accV += v; P.accFx.s = String(P.accV); P.accFx.life = P.accFx.max; } // beam ticks and combo hits add up in one number
  else { fxText(S, P.x + (rnd() - 0.5) * 20, P.y - 46, String(v), e > 1 ? '#ffd23f' : e < 1 ? '#aab4d0' : '#ffffff', e > 1); if (cls === 'b' || cls === 'm') { P.accFx = S.fx[S.fx.length - 1]; P.accV = v; } else P.accFx = null; }
  if (cls !== 'b' && cls !== 'm' && !mv.basic) { if (e > 1) fxText(S, P.x, P.y - 70, 'SUPER EFFECTIVE!', '#ffd23f'); else if (e < 1) fxText(S, P.x, P.y - 70, 'RESISTED', '#aab4d0'); }
  if (surge) { P.soak = 0; if (cls !== 'b' || S.t % 12 === 0) fxText(S, P.x, P.y - 88, 'SURGE!', '#ffe14a', true); } // (it uses the soaking up)
  else if (t === T_WATER && F.hp > 0) { if (!(P.soak > 0) && !P.wet) fxText(S, P.x, P.y - 58, 'SOAKED!', '#8fd0ff', true); P.soak = 240; } // a Water hit soaks for 4 s
  if (F.st) { if (F.st.k === 2 && F.st.t0 - F.st.t > 30) F.st = null; else if (F.st.k === 3 && t === T_FIRE) F.st = null; }
  if (mv.ail && F.hp > 0 && rnd() < mv.ch / 100 * (cls === 'b' || cls === 'm' ? frac : 1)) applyStatus(S, P, F, mv.ail);
  if (F.hp <= 0) knockOut(S, ti, AF); // (since 1.104.0 the KO goes to the Pokémon that dealt the hit, as the damage does)
  return true;
}
// A held Potion heals once when health falls below a third: from a hit, and (since 1.104.0) from burn, poison, burning ground or a hazard
function potionCheck(S, P, F) { if (F.it === 'potion' && !F.itUsed && F.hp > 0 && F.hp < F.mhp / 3) { F.itUsed = true; const hv = Math.round(F.mhp * 0.3); F.hp = Math.min(F.mhp, F.hp + hv); fxText(S, P.x, P.y - 78, 'POTION +' + hv, '#6ae08a', true); ev(S, { t: 'snd', n: 'pick' }); } }
function knockOut(S, ti, by) { const P = S.pl[ti], K = by || act(S.pl[1 - ti]); K.kos = (K.kos || 0) + 1; P.koT = 70; P.cast = P.dash = P.beam = P.flurry = P.air = null; P.guard = P.dodgeT = 0; act(P).st = null; S.fx.push({ k: 'ring', x: P.x, y: P.y, r: 60, c: '#ffffff', life: 24, max: 24 }); fxText(S, P.x, P.y - 84, 'KO!', '#ffffff', true); ev(S, { t: 'ko', x: P.x, y: P.y, fin: P.team.some(function (T) { return T.hp > 0; }) ? 0 : 1 }); ev(S, { t: 'snd', n: 'ko' }); ev(S, { t: 'cry', dex: act(P).m.dex, rate: 0.78, vol: 0.5 }); ev(S, { t: 'burst', ty: act(P).m.ty[0], x: P.x, y: P.y - 18, n: 22 }); feel(S, P.team.some(function (T) { return T.hp > 0; }) ? 'ko' : 'final', P.x, P.y - 20, 0, 0); }
// A burst centred on a point: novas, landings, eruptions and ultimates. It marks the ground and can crack rocks.
// Wild critters wander in now and then. Any attack hurts them; a beaten one drops a pick-up that either side can grab.
function critDmg(mv) { return mv.basic ? 14 : clamp((mv.p || 40) * 0.45, 16, 60); }
function critHit(S, c, dmg, kx, ky) {
  if (c.die > 0 || c.hurt > 4 || S.t < c.t0) return false; c.hp -= dmg; c.hurt = 12; c.wt = 0; const l = Math.hypot(kx || 0, ky || 0) || 1; c.x = clamp(c.x + (kx || 0) / l * 10, 50, AW - 50); c.y = clamp(c.y + (ky || 0) / l * 10, 50, AH - 50);
  fxText(S, c.x, c.y - 34, String(Math.round(dmg)), '#ffffff'); ev(S, { t: 'snd', n: 'hit' });
  if (c.hp <= 0) { c.die = 36; const q = rnd(); S.loot.push({ x: c.x, y: c.y, k: q < 0.3 ? 'heal' : q < 0.55 ? 'energy' : q < 0.8 ? 'power' : 'speed', life: 600, t0: 20 }); ev(S, { t: 'burst', ty: 0, x: c.x, y: c.y - 10, n: 10 }); }
  return true;
}
function critsAt(S, x, y, r, dmg, kx, ky) { for (let i = 0; i < S.crit.length; i++) { const c = S.crit[i]; if (Math.hypot(c.x - x, c.y - y) < r + 10) critHit(S, c, dmg, kx === undefined ? c.x - x : kx, ky === undefined ? c.y - y : ky); } }
function critsArc(S, P, ax, ay, range, cmin, dmg) { for (let i = 0; i < S.crit.length; i++) { const c = S.crit[i], dx = c.x - P.x, dy = c.y - P.y, d = Math.hypot(dx, dy) || 1; if (d < range + 10 && (dx * ax + dy * ay) / d > cmin) critHit(S, c, dmg, ax, ay); } }
function giveItem(S, P, k) { const F = act(P);
  if (k === 'heal') { const v = Math.round(F.mhp * 0.2); F.hp = Math.min(F.mhp, F.hp + v); fxText(S, P.x, P.y - 54, '+' + v, '#6ae08a', true); } else if (k === 'energy') { F.ult = Math.min(ULT_MAX, F.ult + 20); fxText(S, P.x, P.y - 54, 'ENERGY +20', '#ffd23f', true); }
  else if (k === 'power') { P.power = Math.max(P.power, 300); fxText(S, P.x, P.y - 54, 'POWER UP', '#ff8a6a', true); } else { P.boost = 360; fxText(S, P.x, P.y - 54, 'SPEED', '#8fd0ff', true); }
  ev(S, { t: 'snd', n: 'pick' }); ev(S, { t: 'pick', k: k, x: P.x, y: P.y }); S.fx.push({ k: 'ring', x: P.x, y: P.y, r: 44, c: '#ffffff', life: 18, max: 18 });
}
function critStep(S) {
  const A = S.pl[0], B = S.pl[1];
  if (S.t >= S.critAt && !S.crit.length) { let best = null, bs = -1;
    for (let i = 0; i < 10; i++) { const x = 90 + rnd() * (AW - 180), y = 90 + rnd() * (AH - 180); let ok = true; for (let j = 0; j < S.ob.length; j++) if (Math.hypot(S.ob[j].x - x, S.ob[j].y - y) < S.ob[j].r + 40) ok = false; if (!ok) continue; const s = Math.min(280, Math.hypot(A.x - x, A.y - y), Math.hypot(B.x - x, B.y - y)) - Math.hypot(x - AW / 2, y - AH / 2) * 0.15; if (s > bs) { bs = s; best = { x: x, y: y }; } } // clear of both fighters, but not pinned to a wall
    if (best) { const ks = CRK[S.arena], n = rnd() < 0.5 ? 3 : 2; for (let i = 0; i < n; i++) S.crit.push({ k: ks[Math.floor(rnd() * ks.length)], x: clamp(best.x + (rnd() - 0.5) * 80, 50, AW - 50), y: clamp(best.y + (rnd() - 0.5) * 60, 50, AH - 50), hp: 40, mhp: 40, vx: 0, vy: 0, wt: 0, hurt: 0, die: 0, fx: 1, t0: S.t + i * 8 }); }
    S.critAt = S.t + 1500 + Math.floor(rnd() * 600); }
  for (let i = S.crit.length - 1; i >= 0; i--) { const c = S.crit[i];
    if (c.die > 0) { if (--c.die === 0) S.crit.splice(i, 1); continue; } if (S.t < c.t0) continue; if (c.hurt > 0) c.hurt--;
    if (--c.wt <= 0) { let ax = 0, ay = 0; for (let k = 0; k < 2; k++) { const P = S.pl[k]; if (!alive(P)) continue; const dx = c.x - P.x, dy = c.y - P.y, d = Math.hypot(dx, dy) || 1; if (d < 110) { ax += dx / d; ay += dy / d; } } // wander, and scurry away from anyone close
      const run = Math.hypot(ax, ay) > 0.1, a = run ? Math.atan2(ay, ax) + (rnd() - 0.5) * 0.8 : rnd() * 6.2832, sp = run ? 1.25 : rnd() < 0.35 ? 0 : 0.7; c.vx = Math.cos(a) * sp; c.vy = Math.sin(a) * sp; c.wt = 40 + Math.floor(rnd() * 60); }
    c.x += c.vx; c.y += c.vy; if (Math.abs(c.vx) > 0.05) c.fx = c.vx > 0 ? 1 : -1;
    if (!CFLY[c.k]) for (let j = 0; j < S.ob.length; j++) { const o = S.ob[j], ex = c.x - o.x, ey = c.y - o.y, d = Math.hypot(ex, ey) || 1, m = o.r + 10; if (d < m) { c.x = o.x + ex / d * m; c.y = o.y + ey / d * m; c.wt = Math.min(c.wt, 8); } }
    if (c.x < 50 || c.x > AW - 50) { c.vx = -c.vx; c.x = clamp(c.x, 50, AW - 50); } if (c.y < 50 || c.y > AH - 50) { c.vy = -c.vy; c.y = clamp(c.y, 50, AH - 50); } }
  for (let i = S.loot.length - 1; i >= 0; i--) { const L = S.loot[i]; if (--L.life <= 0) { S.loot.splice(i, 1); continue; } if (L.t0 > 0) { L.t0--; continue; }
    for (let k = 0; k < 2; k++) { const P = S.pl[k]; if (!alive(P) || P.air || Math.hypot(P.x - L.x, P.y - L.y) > 28) continue; giveItem(S, P, L.k); S.loot.splice(i, 1); break; } }
}
function dashTrail(S, P, mv) { const D = P.dash; if (D && D.x0 !== undefined && Math.hypot(P.x - D.x0, P.y - D.y0) > 50) ev(S, { t: 'scar', k: 'trail', x: D.x0, y: D.y0, x2: P.x, y2: P.y, r: mv.ult ? 12 : 9, ty: mv.t }); } // a dash leaves its track on the floor
function blast(S, pi, x, y, r, mv, col, frac, src) { // (since 1.72.0 the hit test is the ellipse the ring is drawn as, 0.66 as tall as wide: a circle had reached 64 px past the drawn ring up and down)
  const E = S.pl[1 - pi], t = mv.t === undefined ? act(S.pl[pi]).m.ty[0] : mv.t, d = Math.hypot(E.x - x, (E.y - y) / (pi === 0 && !netGame ? 1 : 0.66)); /* (since 1.92.0 your own rings against the CPU keep the wider circle, as in the Royale; online both sides have the drawn ellipse) */
  ev(S, { t: 'nova', ty: t, x: x, y: y, r: r, ult: !!mv.ult, mn: mv.n, d: (src || act(S.pl[pi])).m.dex, k: mv.k });
  ev(S, { t: 'scar', k: mv.k === 'burrow' ? (t === T_GHOST ? 'burn2' : t === T_WATER ? 'puddle' : 'hole') : t === T_GROUND && (mv.k === 'nova' || mv.ult) ? 'quake' : scarKind(t), x: x, y: y, r: r * 0.62 }); ev(S, { t: 'debris', x: x, y: y, n: 8 }); /* Dig comes up through a dug hole, Earthquake splits the ground */ ev(S, { t: 'snd', n: 'boom', ty: t, mn: mv.n }); ev(S, { t: 'shake', v: mv.ult && !(frac <= 0.12) ? 0.5 : 0.18 });
  if (alive(E) && d < r + PR) hurt(S, 1 - pi, mv, frac || 1, d > 1 ? E.x - x : 1, d > 1 ? E.y - y : 0, undefined, src); critsAt(S, x, y, r, critDmg(mv) * (frac || 1) + 10);
  for (let i = S.ob.length - 1; i >= 0; i--) if (Math.hypot(S.ob[i].x - x, S.ob[i].y - y) < r + S.ob[i].r * 0.5) hitRock(S, i, t === T_GROUND || t === T_ROCK || t === T_FIGHT || t === T_STEEL || mv.ult ? 2 : 1);
  elemental(S, t, x, y, Math.min(70, r * 0.55));
}
function fire(S, pi, mi, ax, ay, isUlt, sw) {
  const P = S.pl[pi], E = S.pl[1 - pi], F = act(P), M = F.m;
  const mv = MV(M, mi), q = mv.q, col = TCOL[mv.t]; ev(S, { t: 'cast', pi: pi, mn: mv.n });
  if (isUlt) { P.inv = Math.max(P.inv, 20); ev(S, { t: 'snd', n: 'ult' }); }
  P.fx = ax; P.fy = ay; P.sn++; P.sk = mv.k; P.rec = mv.k === 'nova' || mv.k === 'cone' ? 14 : mv.k === 'melee' || mv.k === 'shot' ? 8 : 0;
  const d = Math.hypot(E.x - P.x, E.y - P.y);
  if (mv.k === 'melee') {
    S.fx.push({ k: 'slash', x: P.x, y: P.y - 14, a: Math.atan2(ay, ax), r: q.range, c: col, life: 10, max: 10, d: M.dex, n: mv.n, ty: mv.t }); ev(S, { t: 'snd', n: 'swing', ty: mv.t, mn: mv.n });
    const ex = (E.x - P.x) / (d || 1), ey = (E.y - P.y) / (d || 1);
    if (mv.hm && alive(E) && !untarget(E) && d < q.range + 44 && d > PR * 2) { moveP(S, P, ex * Math.min(40, d - PR * 2), ey * Math.min(40, d - PR * 2)); P.fx = ex; P.fy = ey; }
    critsArc(S, P, ax, ay, q.range + PR, 0.3, critDmg(mv));
    if (alive(E) && Math.hypot(E.x - P.x, E.y - P.y) < q.range + PR && (mv.hm || d < PR * 2 || ex * ax + ey * ay > 0.3)) { if (hurt(S, 1 - pi, mv, 1, ax, ay) && mv.p >= 80) ev(S, { t: 'scar', k: 'crack', x: E.x, y: E.y, r: 26 }); }
  } else if (mv.k === 'flurry') { if (mv.ult && alive(E) && !untarget(E) && d > q.range && d < 240) { ev(S, { t: 'turn', ty: mv.t, x: P.x, y: P.y }); moveP(S, P, (E.x - P.x) / d * (d - PR * 2 - 6), (E.y - P.y) / d * (d - PR * 2 - 6)); } P.flurry = { n: q.hits, t: 1, mi: mi }; }
  else if (mv.k === 'dash') { P.dash = { t: q.t, dx: ax, dy: ay, mi: mi, hit: false, pass: 0, x0: P.x, y0: P.y }; ev(S, { t: 'snd', n: 'dash', ty: mv.t, mn: mv.n }); }
  else if (mv.k === 'shot' || mv.k === 'multi' || mv.k === 'hex') {
    const n = q.count || 1, base = Math.atan2(ay, ax); ev(S, { t: 'snd', n: 'shot', ty: mv.t, mn: mv.n });
    for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * 0.2; S.proj.push({ x: P.x + Math.cos(a) * 18, y: P.y - 12 + Math.sin(a) * 18, vx: Math.cos(a) * q.spd, vy: Math.sin(a) * q.spd, r: q.r, own: pi, mv: mv, frac: 1 / n, life: q.life, c: mv.k === 'hex' ? STAT[mv.ail].c : col, hex: mv.k === 'hex', multi: n > 1, src: F, boom: mv.ult ? 96 : 0, hm: !!mv.hm && !mv.ult && !P.tgC, d: M.dex }); if (mv.hm && !mv.ult) S.proj[S.proj.length - 1].life = Math.round(q.life * 1.5); }
  } else if (mv.k === 'beam') { P.beam = q.in ? { t: q.dur, ax: ax, ay: ay, mi: mi, a0: Math.atan2(ay, ax), sw: sw || 1, ln: [], nx: [], hits: [], R: Math.round(clamp(d, 120, 400)) } : { t: q.dur, ax: ax, ay: ay, mi: mi }; ev(S, { t: 'snd', n: 'beam', ty: mv.t, mn: mv.n }); }
  else if (mv.k === 'cone') {
    ev(S, { t: 'spray', ty: mv.t, x: P.x, y: P.y, a: Math.atan2(ay, ax), r: q.range, h: q.half, mn: mv.n, d: M.dex }); ev(S, { t: 'snd', n: 'boom', ty: mv.t, mn: mv.n });
    let da = Math.atan2(E.y - P.y, E.x - P.x) - Math.atan2(ay, ax); while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832;
    if (alive(E) && d < q.range + PR && Math.abs(da) < q.half + (mv.hm ? 0.5 : 0.15)) hurt(S, 1 - pi, mv, mv.ult ? 0.7 : 1, ax, ay); critsArc(S, P, ax, ay, q.range, Math.cos(q.half + 0.15), critDmg(mv));
    if (mv.ult) for (let i = -1; i <= 1; i++) { const a2 = Math.atan2(ay, ax) + i * q.half * 0.7, dl = 12 + Math.abs(i) * 6; S.tele.push({ x: clamp(P.x + Math.cos(a2) * q.range * 0.8, 40, AW - 40), y: clamp(P.y + Math.sin(a2) * q.range * 0.8, 40, AH - 40), r: 72, t: dl, t0: dl, own: pi, mv: mv, frac: 0.2, src: F }); }
    ev(S, { t: 'scar', k: scarKind(mv.t), x: P.x + ax * q.range * 0.6, y: P.y + ay * q.range * 0.6, r: 40 }); elemental(S, mv.t, P.x + ax * q.range * 0.6, P.y + ay * q.range * 0.6, 44);
  } else if (mv.k === 'nova') {
    if (mv.ult) { blast(S, pi, P.x, P.y, q.r * 0.7, mv, col, 0.65); S.tele.push({ x: P.x, y: P.y, r: q.r * 1.25, t: 22, t0: 22, own: pi, mv: mv, frac: 0.5, src: F }); } else blast(S, pi, P.x, P.y, q.r, mv, col);
  } else if (mv.k === 'rain') { // strikes fall around the foe one after another
    for (let i = 0; i < q.n; i++) { const a = rnd() * 6.2832, o = i === 0 ? 0 : 40 + rnd() * 110, dl = 26 + i * 10; S.tele.push({ x: clamp(E.x + Math.cos(a) * o, 50, AW - 50), y: clamp(E.y + Math.sin(a) * o * 0.8, 50, AH - 50), r: q.r, t: dl, t0: dl, own: pi, mv: mv, frac: q.frac, src: F, sky: 1 }); }
  } else if (mv.k === 'erupt') { // bursts race along the ground toward the foe
    for (let i = 0; i < q.n; i++) { const dl = 8 + i * 5; S.tele.push({ x: clamp(P.x + ax * (62 + i * 62), 40, AW - 40), y: clamp(P.y + ay * (62 + i * 62), 40, AH - 40), r: q.r, t: dl, t0: dl, own: pi, mv: mv, frac: q.frac, src: F }); }
  } else if (mv.k === 'air' || mv.k === 'burrow') { P.air = { k: mv.k, t: 0, mi: mi, q: q }; ev(S, { t: 'snd', n: mv.k === 'air' ? 'dash' : 'dig', ty: mv.t, mn: mv.n }); if (mv.k === 'burrow') ev(S, { t: 'scar', k: mv.t === T_GHOST ? 'burn2' : mv.t === T_WATER ? 'puddle' : 'hole', x: P.x, y: P.y, r: 22 }); }
  else if (mv.k === 'leap') { const dd = Math.min(Math.max(d, 40), q.reach); P.air = { k: 'leap', t: 0, mi: mi, q: q, sx: P.x, sy: P.y, tx: clamp(P.x + ax * dd, 50, AW - 50), ty: clamp(P.y + ay * dd, 50, AH - 50) }; ev(S, { t: 'snd', n: 'dash', ty: mv.t, mn: mv.n }); }
  else if (mv.k === 'heal') { const v = Math.round(F.mhp * [0.25, 0.15, 0.08][Math.min(2, F.heals)] * (F.st && F.st.k === 4 ? 0.5 : 1)); F.heals++; F.hp = Math.min(F.mhp, F.hp + v); fxText(S, P.x, P.y - 50, '+' + v, '#6ae08a', true); S.fx.push({ k: 'ring', x: P.x, y: P.y, r: 44, c: '#6ae08a', life: 20, max: 20 }); ev(S, { t: 'snd', n: 'pick' }); }
  else if (mv.k === 'guard') { P.guard = P.guard0 = q.t; fxText(S, P.x, P.y - 50, 'PROTECT', '#bfe6fa'); ev(S, { t: 'snd', n: 'block' }); }
  else if (mv.k === 'haste') { P.haste = q.t; fxText(S, P.x, P.y - 50, 'SPEED UP', '#8fd0ff'); ev(S, { t: 'snd', n: 'pick' }); }
  else { P.power = q.t; fxText(S, P.x, P.y - 50, 'POWER UP', '#ff8a6a'); ev(S, { t: 'snd', n: 'pick' }); }
}
function stepAir(S, pi, P, E, ix, iy, il) {
  const a = P.air, q = a.q, M = act(P).m, mv = MV(M, a.mi), sp = spdOf(M); a.t++; P.moving = true;
  if (il < 0.15) { const dx = E.x - P.x, dy = E.y - P.y, d = Math.hypot(dx, dy); if (d > 12) { ix = dx / d * 0.75; iy = dy / d * 0.75; } }
  if (a.k === 'air') { if (a.t > 18 && a.t <= q.T - 15) { moveP(S, P, ix * sp * 1.25, iy * sp * 1.25, true); if (Math.abs(ix) + Math.abs(iy) > 0.1) { P.fx = ix; P.fy = iy; } } }
  else if (a.k === 'leap') { const k = a.t / q.T; P.x = a.sx + (a.tx - a.sx) * k; P.y = a.sy + (a.ty - a.sy) * k; }
  else { if (a.t > 14 && a.t <= q.T - 16) moveP(S, P, ix * sp * 1.3, iy * sp * 1.3); }
  if (a.t >= q.T) { P.air = null; moveP(S, P, 0, 0); P.rec = a.k === 'leap' ? 14 : 20; P.sn++; P.sk = 'melee'; blast(S, pi, P.x, P.y, q.r, mv, TCOL[mv.t], mv.ult ? 0.8 : 1);
    if (mv.ult) for (let i = 0; i < 6; i++) { const a2 = i * 1.047; S.tele.push({ x: clamp(P.x + Math.cos(a2) * q.r * 0.95, 40, AW - 40), y: clamp(P.y + Math.sin(a2) * q.r * 0.7, 40, AH - 40), r: 62, t: 10 + i * 3, t0: 10 + i * 3, own: pi, mv: mv, frac: 0.14, src: act(P) }); } }
}
// How far a beam reaches before a rock stops it (the same cut as in stepSide)
function beamReach(S, P, B, len) { for (let i = 0; i < S.ob.length; i++) { const o = S.ob[i], wx = o.x - P.x, wy = o.y - P.y, al = wx * B.ax + wy * B.ay; if (al > 0 && al < len + o.r && Math.abs(wx * B.ay - wy * B.ax) < o.r) len = Math.max(20, al - o.r * 0.7); } return len; }
// The beams that move (UBEAM). Which way one turns (1 clockwise on screen, -1 the other way) is set as its wind-up starts, so the mark on
// the ground shows it. Yours comes at a foe from the side it is walking toward; the CPU's from either. A jet is water: what comes out
// takes (bend) ticks a px to get there, so it curves back from its turn, and hits where it is drawn.
function turnSide(S, pi, ax, ay) { const E = S.pl[1 - pi], c = ax * E.fy - ay * E.fx; return (pi === 0 || netGame) && E.moving && Math.abs(c) > 0.2 ? (c > 0 ? -1 : 1) : rnd() < 0.5 ? -1 : 1; }
function turnN(q, n) { n -= q.in; return n <= 0 ? 0 : n < 8 ? n * n / 16 : n - 4; } // how much of its turn it has made n ticks in, in ticks at full speed (it gathers speed over the first 8)
function turnA(q, B, j, n, r) { const k = turnN(q, n - (r || 0) * (q.bend || 0)); return q.jets ? B.a0 + B.sw * (q.spin * k - 3.1416 / q.jets) + j * 6.2832 / q.jets : B.a0 + B.sw * q.sw * (2 * k / turnN(q, q.dur) - 1); } // where it (jet j) points n ticks in, r px out; the jets start either side of the aim
function turnAt(q, P, B, j, n, len, x, y, r) { // how far along it touches a body of radius r at (x, y), or -1
  const dx = x - P.x, dy = y - P.y, d = Math.hypot(dx, dy); if (d > len + r) return -1;
  const g = Math.atan2(dy, dx) - turnA(q, B, j, n, d), c = Math.cos(g); return c > 0 && Math.abs(Math.sin(g)) * d < q.w + r ? d * c : -1;
}
function turnEta(q, P, B, x, y) { // ticks until one reaches a body at (x, y): 0 while it is on it, 1e9 if none will
  const dx = x - P.x, dy = y - P.y, d = Math.hypot(dx, dy), n = q.dur - B.t; if (d > q.len + PR) return 1e9;
  const wd = Math.asin(Math.min(1, (q.w + PR) / Math.max(d, 1))), at = Math.atan2(dy, dx), sp = q.jets ? q.spin : 2 * q.sw / turnN(q, q.dur); let best = 1e9;
  for (let j = 0; j < (q.jets || 1); j++) { let g = B.sw * (at - turnA(q, B, j, n, d)); g -= Math.floor(g / 6.2832) * 6.2832; const e = g > 6.2832 - wd || g < wd ? 0 : (g - wd) / sp + Math.max(0, q.in + 4 + d * (q.bend || 0) - n); if (e < B.t && e < best) best = e; }
  return best;
}
function stepTurn(S, pi, P, E, mv, B, ax, ay, ix, iy, il) { // one tick of it
  const q = mv.q, n = q.dur - B.t, nb = q.jets || 1, my = pi === 0 || netGame, F = act(P);
  if (!B.hold && n > q.in && my) { let da = 9; for (let j = 0; j < nb; j++) { let x = Math.atan2(ay, ax) - turnA(q, B, j, n); x -= Math.round(x / 6.2832) * 6.2832; if (Math.abs(x) < Math.abs(da)) da = x; } B.a0 = Math.round((B.a0 + clamp(da, -q.lean, q.lean)) * 1e4) / 1e4; } // yours leans toward your aim: the nearest jet does
  for (let j = 0; j < nb; j++) {
    let len = q.len * Math.min(1, (n + 3) / q.in), rock = -1; if (j === 0 && B.clip > 0) len = Math.min(len, B.clip); // (another beam it has locked with, the walls and a rock stop it)
    for (let r = 20; r < len; r += 10) { const a = turnA(q, B, j, n, r), x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; if (x < 26 || y < 26 || x > AW - 26 || y > AH - 26) len = r; }
    for (let i = 0; i < S.ob.length; i++) { const o = S.ob[i], al = turnAt(q, P, B, j, n, len, o.x, o.y, o.r - q.w); if (al >= 0) { len = Math.max(20, al - o.r * 0.7); rock = i; } }
    const a = turnA(q, B, j, n), ux = Math.cos(a), uy = Math.sin(a); B.ln[j] = Math.round(len); if (j === 0) { B.ax = P.fx = ux; B.ay = P.fy = uy; B.len = len; } if (B.hold) continue;
    if (alive(E) && n >= (B.nx[j] || 0) && (B.hits[j] || 0) < q.max && turnAt(q, P, B, j, n, len, E.x, E.y, PR) >= 0) { B.nx[j] = n + q.every; if (hurt(S, 1 - pi, mv, q.hit, ux, uy, 'b')) B.hits[j] = (B.hits[j] || 0) + 1; }
    if (rock >= 0 && n % 5 === 0) hitRock(S, rock, 0.4);
    if (n % 3 === 0) for (let i = 0; i < S.crit.length; i++) { const c = S.crit[i]; if (turnAt(q, P, B, j, n, len, c.x, c.y, 10) >= 0) critHit(S, c, 30, ux, uy); }
    if (q.jets) for (let i = S.proj.length - 1; i >= 0; i--) { const p = S.proj[i]; if (p.own !== pi && !p.boom && turnAt(q, P, B, j, n, len, p.x, p.y + 12, p.r) >= 0) { ev(S, { t: 'impact', ty: mv.t, x: p.x, y: p.y, vx: ux * 6, vy: uy * 6, big: false, pw: 0, hit: false, mn: p.mv.n, d: p.d }); S.proj.splice(i, 1); } } // the water washes shots away
    else { const k0 = turnN(q, n - 1), k1 = turnN(q, n), K = turnN(q, q.dur) / 5; for (let i = 0; i < 5; i++) { const at = (i + 0.5) * K; if (k0 < at && at <= k1) { ev(S, { t: 'scar', k: 'trail', x: P.x + ux * 60, y: P.y + uy * 60, x2: P.x + ux * len, y2: P.y + uy * len, r: 11, ty: mv.t }); if (B.R < len) S.tele.push({ x: clamp(P.x + ux * B.R, 40, AW - 40), y: clamp(P.y + uy * B.R, 40, AH - 40), r: 46, t: 34, t0: 34, own: pi, mv: mv, frac: 0.12, src: F }); } } } // where it has been, the ground bursts half a second later
  }
  if (n % 6 === 0) ev(S, { t: 'shake', v: 0.07 });
  if (q.walk && il > 0.12 && my) { const sp = spdOf(F.m) * walkMul(P, F, F.m, q.walk); moveP(S, P, ix * sp, iy * sp); P.moving = true; }
  if (!B.hold && --B.t <= 0) { for (let j = 0; j < nb; j++) { const a = turnA(q, B, j, n, B.ln[j]), x = P.x + Math.cos(a) * B.ln[j], y = P.y + Math.sin(a) * B.ln[j]; ev(S, { t: 'scar', k: scarKind(mv.t), x: x, y: y, r: 30 }); elemental(S, mv.t, x, y, 36); } P.beam = null; P.rec = 12; }
}
// Two beams that meet lock together. The stronger one drives the meeting point back until it breaks through.
function clash(S, A, B) {
  const a = A.beam, b = B.beam, ax = A.x, ay = A.y - 12, bx = B.x, by = B.y - 12, FA = act(A), FB = act(B), ma = MV(FA.m, a.mi), mb = MV(FB.m, b.mi);
  const den = a.ax * b.ay - a.ay * b.ax, dx = bx - ax, dy = by - ay, off = function () { a.clip = b.clip = 0; a.hold = b.hold = false; S.clash = null; }; let ta, tb, head = false;
  if (a.spent || b.spent || ma.q.jets || mb.q.jets) { a.hold = b.hold = false; S.clash = null; return; } // (since 1.104.0) two beams that drew fizzle out where they met, and do not lock again
  if (Math.abs(den) < 0.24) { const along = dx * a.ax + dy * a.ay, perp = Math.abs(dx * a.ay - dy * a.ax); if (a.ax * b.ax + a.ay * b.ay > 0 || along <= 20 || perp > ma.q.w + mb.q.w + 8) return off(); head = true; ta = tb = along / 2; }
  else { ta = (dx * b.ay - dy * b.ax) / den; tb = (dx * a.ay - dy * a.ax) / den; }
  if (ta <= 10 || tb <= 10 || ta > beamReach(S, A, a, ma.q.len) || tb > beamReach(S, B, b, mb.q.len)) return off(); // (since 1.104.0 a beam stopped short by a rock cannot reach the other one)
  let C = S.clash; if (!C) { C = S.clash = { push: 0, t: 0 }; fxText(S, ax + a.ax * ta, ay + a.ay * ta - 34, 'BEAM CLASH!', '#ffffff', true); ev(S, { t: 'snd', n: 'heavy' }); feel(S, 'clash', ax + a.ax * ta, ay + a.ay * ta, 0, 0); }
  const sa = ma.p * (FA.m.es[ma.sp ? 3 : 1] + 60) * (A.power > 0 ? 1.3 : 1), sb = mb.p * (FB.m.es[mb.sp ? 3 : 1] + 60) * (B.power > 0 ? 1.3 : 1), adv = (sa - sb) / Math.max(sa, sb);
  C.t++; if (Math.abs(adv) > 0.03) C.push += adv * 6 + (adv > 0 ? 0.8 : -0.8);
  const lim = head ? ta - 16 : 70, done = Math.abs(C.push) >= lim || C.t > 80;
  if (head) { a.clip = Math.max(12, ta + C.push); b.clip = Math.max(12, tb - C.push); } else { a.clip = ta + Math.max(0, C.push); b.clip = tb + Math.max(0, -C.push); }
  const cx = head ? ax + a.ax * a.clip : ax + a.ax * ta, cy = head ? ay + a.ay * a.clip : ay + a.ay * ta;
  a.hold = b.hold = true; C.x = cx; C.y = cy; ev(S, { t: 'clash', x: cx, y: cy, ta: ma.t, tb: mb.t }); if (C.t % 5 === 0) ev(S, { t: 'shake', v: 0.08 });
  if (done) { const win = C.push > 0 ? A : C.push < 0 ? B : null, lose = win === A ? B : A, ca = a.clip, cb = b.clip; off();
    if (win) { lose.beam = null; lose.rec = 30; if (!win.beam.ln) win.beam.t = Math.max(win.beam.t, 16); /* (a laser goes on with its sweep) */ fxText(S, lose.x, lose.y - 70, 'OVERPOWERED!', '#ff8a6a', true); { const ox = lose.x - win.x, oy = lose.y - win.y, od = Math.hypot(ox, oy) || 1; feel(S, 'overpower', lose.x, lose.y, ox / od, oy / od); } ev(S, { t: 'snd', n: 'boom' }); }
    else { a.t = Math.min(a.t, 4); b.t = Math.min(b.t, 4); a.spent = b.spent = true; a.clip = ca; b.clip = cb; } }
}
function los(S, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1; for (let i = 0; i < S.ob.length; i++) { const o = S.ob[i], t = clamp(((o.x - x0) * dx + (o.y - y0) * dy) / l2, 0, 1); if (Math.hypot(x0 + dx * t - o.x, y0 + dy * t - o.y) < o.r * 0.9) return false; } return true; }
function stepSide(S, pi, inp) {
  const P = S.pl[pi], E = S.pl[1 - pi];
  for (let i = 0; i < P.team.length; i++) { const T = P.team[i]; for (let j = 0; j < 4; j++) if (T.cds[j] > 0) T.cds[j]--; if (T.ccT > 0) T.ccT--; }
  if (P.comboT > 0 && --P.comboT === 0) P.combo = 0; if (P.soak > 0) P.soak--; if (P.noDash > 0) P.noDash--; if (P.swapCd > 0) P.swapCd--; if (P.dodgeCd > 0) P.dodgeCd--; if (P.inv > 0) P.inv--; if (P.flash > 0) P.flash--; if (P.basicCd > 0) P.basicCd--; if (P.rec > 0) P.rec--;
  if (P.guard > 0) P.guard--; if (P.haste > 0) P.haste--; if (P.power > 0) P.power--; if (P.boost > 0) P.boost--;
  P.moving = false;
  if (P.koT > 0) {
    if (--P.koT === 0) { let n = -1; for (let i = 1; i <= P.team.length; i++) { const j = (P.act + i) % P.team.length; if (P.team[j].hp > 0) { n = j; break; } }
      if (n < 0) { const O = S.pl[1 - pi]; S.over = { win: !netGame && pi === 0 && O.koT === 1 && !O.team.some(function (T) { return T.hp > 0; }) ? 0 : 1 - pi, t: S.t }; } else { /* (since 1.104.0 when both last Pokémon fall on the same tick, the player wins: side 1 counts down after side 0) */ P.act = n; P.inv = 60; P.lock = 12; P.kx = P.ky = 0; P.haste = P.power = P.soak = 0; ev(S, { t: 'ball', pi: pi, out: 0 }); } }
    return;
  }
  const F = act(P), M = F.m; if (F.hp <= 0) return;
  if (F.st) { const s = F.st; s.t--; if ((s.k === 4 || s.k === 5) && s.t % 30 === 0) { const v = Math.max(1, Math.round(F.mhp * (s.k === 4 ? 0.01 : 0.0075))); F.hp = Math.max(0, F.hp - v); fxText(S, P.x + (rnd() - 0.5) * 16, P.y - 44, String(v), STAT[s.k].c); if (F.hp <= 0) { knockOut(S, pi); return; } potionCheck(S, P, F); } if (s.t <= 0) F.st = null; }
  F.ult = Math.min(ULT_MAX, F.ult + (F.it === 'fan' ? 1.2 : 1) / 60);
  if (Math.abs(P.kx) + Math.abs(P.ky) > 0.1) { if (!P.air) moveP(S, P, P.kx, P.ky); P.kx *= 0.78; P.ky *= 0.78; } else P.kx = P.ky = 0;
  if (P.lock > 0) { P.lock--; return; }
  if (F.st && (F.st.k === 2 || F.st.k === 3)) { P.cast = P.dash = P.beam = P.flurry = null; return; }
  let ix = inp.mx || 0, iy = inp.my || 0; const il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
  if (P.air) { stepAir(S, pi, P, E, ix, iy, il); return; }
  const busy = P.cast || P.dash || P.beam || P.flurry;
  if (inp.swap >= 0 && inp.swap < P.team.length && inp.swap !== P.act && P.swapCd === 0 && !busy && P.team[inp.swap].hp > 0) {
    ev(S, { t: 'ball', pi: pi, out: act(P).m.dex }); P.act = inp.swap; P.swapCd = 210; P.lock = 40; P.inv = Math.max(P.inv, 22); P.guard = P.haste = P.power = P.dodgeT = P.soak = 0; ev(S, { t: 'snd', n: 'recall' }); return; // recalled into its ball, the next one thrown in (since 1.79.0 it does not finish the roll the last one was in once it lands)
  }
  let ax = E.x - P.x, ay = E.y - P.y; const ad = Math.hypot(ax, ay); if (ad < 0.5) { ax = P.fx; ay = P.fy; } else { ax /= ad; ay /= ad; }
  if (inp.aim && Math.abs(inp.aim.x) + Math.abs(inp.aim.y) > 0.1) { ax = inp.aim.x; ay = inp.aim.y; }
  if (P.beam && P.beam.ln) { stepTurn(S, pi, P, E, MV(M, P.beam.mi), P.beam, ax, ay, ix, iy, il); return; }
  if (P.beam) {
    const mv = MV(M, P.beam.mi), q = mv.q, B = P.beam, cur = Math.atan2(B.ay, B.ax); let da = Math.atan2(ay, ax) - cur; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832;
    const tr = mv.ult && pi === 1 && !netGame ? 0 : mv.hm ? 0.06 : 0.02, na = cur + clamp(da, -tr, tr); B.ax = Math.cos(na); B.ay = Math.sin(na); P.fx = B.ax; P.fy = B.ay;
    let len = B.clip > 0 ? Math.min(q.len, B.clip) : q.len, rock = -1; for (let i = 0; i < S.ob.length; i++) { const o = S.ob[i], wx = o.x - P.x, wy = o.y - P.y, al = wx * B.ax + wy * B.ay; if (al > 0 && al < len + o.r && Math.abs(wx * B.ay - wy * B.ax) < o.r) { len = Math.max(20, al - o.r * 0.7); rock = i; } }
    B.len = len;
    if (B.t % q.every === 0 && !B.hold) { const rx = E.x - P.x, ry = E.y - P.y, al = rx * B.ax + ry * B.ay, pe = Math.abs(rx * B.ay - ry * B.ax); if (alive(E) && al > 0 && al < len + PR && pe < q.w + PR) hurt(S, 1 - pi, mv, (mv.ult ? 0.85 : 1.1) / (q.dur / q.every), B.ax, B.ay, 'b'); if (rock >= 0) hitRock(S, rock, 0.3);
      for (let i = 0; i < S.crit.length; i++) { const c = S.crit[i], cx = c.x - P.x, cy = c.y - P.y, ca = cx * B.ax + cy * B.ay; if (ca > 0 && ca < len && Math.abs(cx * B.ay - cy * B.ax) < q.w + 10) critHit(S, c, 14, B.ax, B.ay); } }
    if (!B.hold && --B.t <= 0) { if (mv.ult) for (let i = 1; i <= 4; i++) S.tele.push({ x: clamp(P.x + B.ax * len * i / 4, 40, AW - 40), y: clamp(P.y + B.ay * len * i / 4, 40, AH - 40), r: 58, t: 3 + i * 5, t0: 3 + i * 5, own: pi, mv: mv, frac: 0.12, src: act(P) }); ev(S, { t: 'scar', k: scarKind(mv.t), x: P.x + B.ax * len, y: P.y + B.ay * len, r: 30 }); if (mv.ult || mv.p >= 90) { const b0 = Math.max(34, len - 240); ev(S, { t: 'scar', k: 'trail', x: P.x + B.ax * b0, y: P.y + B.ay * b0, x2: P.x + B.ax * len, y2: P.y + B.ay * len, r: mv.ult ? 14 : 9, ty: mv.t }); } /* a strong beam scores the ground where it bites in */ elemental(S, mv.t, P.x + B.ax * len, P.y + B.ay * len, 36); P.beam = null; P.rec = 12; } return;
  }
  if (P.flurry) {
    const mv = MV(M, P.flurry.mi), q = mv.q, Fl = P.flurry;
    if (--Fl.t <= 0) { const dd = inp.tx !== undefined ? Math.hypot(inp.tx - P.x, inp.ty - P.y) + PR : Math.hypot(E.x - P.x, E.y - P.y); if (dd > PR * 2) moveP(S, P, ax * Math.min(14, dd - PR * 2), ay * Math.min(14, dd - PR * 2)); P.fx = ax; P.fy = ay; P.sn++; P.sk = 'melee';
      S.fx.push({ k: 'slash', x: P.x, y: P.y - 14, a: Math.atan2(ay, ax) + (Fl.n % 2 ? 0.5 : -0.5), r: q.range, c: TCOL[mv.t], life: 8, max: 8, d: M.dex, n: mv.n, ty: mv.t, fl: 1 }); ev(S, { t: 'snd', n: 'swing', ty: mv.t, mn: mv.n });
      if (alive(E) && Math.hypot(E.x - P.x, E.y - P.y) < q.range + PR) hurt(S, 1 - pi, mv, 1 / q.hits, ax, ay, Fl.n > 1 ? 'm' : undefined); critsArc(S, P, ax, ay, q.range + PR, 0.2, critDmg(mv));
      Fl.t = q.gap; if (--Fl.n <= 0) { P.flurry = null; P.rec = 10; if (mv.ult) { ev(S, { t: 'nova', ty: mv.t, x: E.x, y: E.y, r: 90, ult: true, d: M.dex, k: 'flurry' }); ev(S, { t: 'scar', k: scarKind(mv.t), x: E.x, y: E.y, r: 44 }); S.tele.push({ x: E.x, y: E.y, r: 84, t: 14, t0: 14, own: pi, mv: mv, frac: 0.2, src: act(P) }); } } }
    P.moving = true; return;
  }
  if (P.dash) {
    const mv = MV(M, P.dash.mi), q = mv.q; if (mv.ult && pi === 1 && !netGame && E.dodgeT > 0) P.dash.dodged = true; // (since 1.72.0) a CPU ultimate charge that you roll through does not wheel round for you again
    if (mv.hm && !P.tgC && alive(E) && !untarget(E)) { const cur = Math.atan2(P.dash.dy, P.dash.dx); let da = Math.atan2(E.y - P.y, E.x - P.x) - cur; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; const na = cur + clamp(da, -0.09, 0.09); P.dash.dx = Math.cos(na); P.dash.dy = Math.sin(na); }
    const hitOb = moveP(S, P, P.dash.dx * q.spd, P.dash.dy * q.spd); P.moving = true; critsAt(S, P.x, P.y, PR + 6, critDmg(mv), P.dash.dx, P.dash.dy);
    if (!P.dash.hit && alive(E) && Math.hypot(E.x - P.x, E.y - P.y) < PR * 2 + (mv.ult ? 22 : 8)) { P.dash.hit = true; const last = !mv.ult || P.dash.pass >= 2; hurt(S, 1 - pi, mv, mv.ult ? (last ? 0.4 : 0.25) : 1, P.dash.dx, P.dash.dy, last ? undefined : 'm'); if (mv.ult) { ev(S, { t: 'nova', ty: mv.t, x: E.x, y: E.y, r: last ? 120 : 54, ult: last, d: M.dex, k: 'dash' }); if (last) ev(S, { t: 'scar', k: scarKind(mv.t), x: E.x, y: E.y, r: 44 }); else ev(S, { t: 'shake', v: 0.2 }); } }
    if (P.dash && hitOb >= 0) { hitRock(S, hitOb, mv.p >= 100 ? 2 : 1); ev(S, { t: 'shake', v: 0.15 }); if (mv.ult && P.dash.pass < 2) P.dash.t = 1; else { dashTrail(S, P, mv); P.dash = null; P.rec = 16; P.kx = -ax * 2; P.ky = -ay * 2; return; } }
    if (P.dash && --P.dash.t <= 0) { // an ultimate charge wheels round and comes back through twice more
      if (mv.ult && P.dash.pass < 2 && alive(E) && !P.dash.dodged) { dashTrail(S, P, mv); const rx = E.x - P.x, ry = E.y - P.y, rd = Math.hypot(rx, ry) || 1; P.dash = { t: 16, dx: rx / rd, dy: ry / rd, mi: P.dash.mi, hit: false, pass: P.dash.pass + 1, x0: P.x, y0: P.y }; P.fx = rx / rd; P.fy = ry / rd; P.inv = Math.max(P.inv, 16); ev(S, { t: 'snd', n: 'dash' }); ev(S, { t: 'turn', ty: mv.t, x: P.x, y: P.y }); }
      else { dashTrail(S, P, mv); P.dash = null; P.rec = 14; } } return;
  }
  if (inp.dodge && P.dodgeCd > 11 && P.dodgeT === 0 && !(P.noDash > 0)) { P.noDash = 45; fxText(S, P.x, P.y - 58, 'NO DASH!', '#c5cde4'); } // (a press with 11 ticks or fewer left still goes, as it is held 12 ticks; since 1.100.0 one 12 ticks early says NO DASH! too, where it had done neither)
  if (inp.dodge && P.dodgeCd === 0 && P.dodgeT === 0) { let dx = ix, dy = iy; if (il < 0.2) { dx = -ax; dy = -ay; } else { const n = Math.hypot(dx, dy); dx /= n; dy /= n; } P.cast = null; P.rec = 0; P.ddx = dx; P.ddy = dy; P.dodgeT = 11; P.inv = Math.max(P.inv, 18); P.dodgeCd = 150; ev(S, { t: 'snd', n: 'dash' }); }
  if (P.dodgeT > 0) { P.dodgeT--; moveP(S, P, P.ddx * 7.4, P.ddy * 7.4); P.moving = true; return; }
  let mult = 1;
  if (P.cast) {
    const C = P.cast, q = MV(M, C.mi).q;
    if (C.t > C.t0 * 0.4) { C.ax = ax; C.ay = ay; C.cr = inp.tx !== undefined; } P.fx = C.ax; P.fy = C.ay; mult = q.wind >= 18 ? 0.25 : 0.55;
    if (--C.t <= 0) { P.cast = null; if (C.ult) F.ult = 0; else F.cds[C.mi] = q.cd; P.tgC = !!C.cr; fire(S, pi, C.mi, C.ax, C.ay, C.ult, C.sw); if (P.dash || P.flurry || P.beam || P.air) return; }
  } else if (P.rec === 0 && inp.ult && F.ult >= ULT_MAX && !evoShut(F, 9)) { P.cast = { ult: true, mi: 9, t: M.ultMv.q.wind, t0: M.ultMv.q.wind, ax: ax, ay: ay }; if (M.ultMv.q.in) P.cast.sw = turnSide(S, pi, ax, ay); if (megaCan(S, P, F)) megaGo(S, pi); else { feel(S, 'ultCast', P.x, P.y - 20, 0, 0); fxText(S, P.x, P.y - 74, mvName(M, 9).toUpperCase().replace(/!*$/, '!'), '#ffd23f', true); ev(S, { t: 'ultc', pi: pi, ty: M.ultMv.t }); ev(S, { t: 'snd', n: 'charge' }); ev(S, { t: 'cry', dex: M.dex, rate: 1.08, vol: 0.6 }); } }
  else if (P.rec === 0 && inp.move >= 0 && inp.move < M.mv.length && F.cds[inp.move] === 0 && !evoShut(F, inp.move)) { const mv0 = MOVES[M.mv[inp.move]], q = mv0.q, k0 = mv0.k, tl = S.diff.tell || 0, tell = pi !== 1 || netGame ? 0 : k0 === 'melee' || k0 === 'flurry' || k0 === 'cone' ? tl : k0 === 'dash' || k0 === 'shot' || k0 === 'multi' || k0 === 'hex' ? Math.max(0, Math.round(8 + tl - q.wind - Math.max(0, Math.hypot(E.x - P.x, E.y - P.y) - 40) / q.spd)) : 0; P.cast = { mi: inp.move, t: q.wind + tell, t0: q.wind + tell, ax: ax, ay: ay }; fxText(S, P.x, P.y - 64, mvName(M, inp.move), TLT[mv0.t] || '#ffffff'); } // every move says its name as it starts. (Since 1.104.0 the CPU's close shots, volleys, status shots and dashes get its wind-up too, scaled so that from its first sign to the hit takes as long as its strike)
  else if (inp.basic && P.basicCd === 0 && P.rec === 0 && (E.koT === 0 || inp.tx !== undefined)) { // the always-ready basic attack: a quick lunge for physical Pokemon, a bolt for special ones
    P.basicCd = 30; P.fx = ax; P.fy = ay; P.sn++;
    if (M.es[1] > M.es[3] * 1.05) { P.sk = 'melee'; S.fx.push({ k: 'slash', x: P.x, y: P.y - 14, a: Math.atan2(ay, ax), r: 50, c: '#ffffff', life: 8, max: 8 }); ev(S, { t: 'snd', n: 'swing', ty: M.ty[0] }); const dd = Math.hypot(E.x - P.x, E.y - P.y), ex = (E.x - P.x) / (dd || 1), ey = (E.y - P.y) / (dd || 1); if (inp.tx !== undefined) { const cd = Math.hypot(inp.tx - P.x, inp.ty - P.y); if (cd < 90 && cd > 30) moveP(S, P, ax * Math.min(16, cd - 30), ay * Math.min(16, cd - 30)); } else if (dd < 86 && dd > PR * 2) moveP(S, P, ax * Math.min(16, dd - PR * 2), ay * Math.min(16, dd - PR * 2)); if (alive(E) && Math.hypot(E.x - P.x, E.y - P.y) < 62 && ex * ax + ey * ay > 0.2) hurt(S, 1 - pi, { basic: true, p: 17, sp: 0, t: M.ty[0] }, 1, ax, ay); critsArc(S, P, ax, ay, 62, 0.2, 14); }
    else { P.sk = 'shot'; ev(S, { t: 'snd', n: 'pew', ty: M.ty[0] }); S.proj.push({ x: P.x + ax * 16, y: P.y - 12 + ay * 16, vx: ax * 9.5, vy: ay * 9.5, r: 7, own: pi, mv: { basic: true, p: 12, sp: 1, t: M.ty[0] }, src: F, frac: 1, life: 40, c: TCOL[M.ty[0]], small: true }); }
  }
  const sp = spdOf(M) * walkMul(P, F, M, mult);
  if (il > 0.12) { moveP(S, P, ix * sp, iy * sp); P.moving = true; if (!P.cast) { P.fx = ix / il; P.fy = iy / il; } }
}
function walkMul(P, F, M, mult) { if (F.st && F.st.k === 1) mult *= 0.6; if (F.it === 'ring') mult *= 1.08; if (P.haste > 0) mult *= 1.3; if (P.boost > 0) mult *= 1.3; if (P.rec > 0) mult *= 0.6; if (P.slowZ && M.ty.indexOf(T_ICE) < 0) mult *= 0.82; return mult; } // (shared with the online guest's own steps, netStep)
// Mega Evolution: once a battle for each side, the first Ultimate of a fighter holding its stone changes it, for as long as it stands, and then
// goes off as it would have. In an Evolution battle a last form that has one needs no stone. The fight stands still while it happens (FEEL.mega: the
// 74 ticks of the show, see mgStart, and an Ultimate's own 9), for both sides alike, so nobody is hit in the middle of it.
function megaCan(S, P, F) { return !P.mega && !!MEGA[F.m.dex] && (S.evo ? F.lvl > 4 : F.it === 'mega'); }
function megaGo(S, pi) { const P = S.pl[pi], F = act(P), o = F.m; P.mega = 1; F.m = MEGA[o.dex]; F.evD = o.dex; F.evG = false; F.evT = 0; feel(S, 'mega', P.x, P.y - 20, 0, 0); ev(S, { t: 'mga', pi: pi, d: o.dex, ty: o.ultMv.t }); } // (evD: until the new sheets are in, evoSet draws it as it was)
function step(S, inputs) {
  if (S.over) return; S.ev.length = Math.min(S.ev.length, 200);
  if (S.hitstop > 0) { S.hitstop--; return; }
  S.t++; if (S.slowT > 0) S.slowT--;
  for (let i = S.fx.length - 1; i >= 0; i--) if (--S.fx[i].life <= 0) S.fx.splice(i, 1);
  if (S.intro > 0) { S.intro--; return; }
  stepSide(S, 0, inputs[0]); if (S.over) return; stepSide(S, 1, inputs[1]); if (S.over) return; if (S.evo) evoStep(S, inputs);
  const A = S.pl[0], B = S.pl[1];
  if (A.beam && B.beam && alive(A) && alive(B)) clash(S, A, B); else { S.clash = null; if (A.beam) { A.beam.clip = 0; A.beam.hold = false; } if (B.beam) { B.beam.clip = 0; B.beam.hold = false; } }
  if (alive(A) && alive(B) && !A.dash && !B.dash && !A.air && !B.air) { const ex = B.x - A.x, ey = B.y - A.y, d = Math.hypot(ex, ey); if (d <= 0.01) { moveP(S, A, -2, -1); moveP(S, B, 2, 1); } else if (d < PR * 2 - 2) { const p = (PR * 2 - 2 - d) / 2; moveP(S, A, -ex / d * p, -ey / d * p); moveP(S, B, ex / d * p, ey / d * p); } }
  for (let i = S.proj.length - 1; i >= 0; i--) {
    const p = S.proj[i]; if (p.hm) { const T = S.pl[1 - p.own]; if (!alive(T) || untarget(T) || T.inv > 0) { if (T.inv > 0 && Math.hypot(T.x - p.x, T.y - p.y) < 150) p.hm = false; } else { const sp = Math.hypot(p.vx, p.vy), cur = Math.atan2(p.vy, p.vx); let da = Math.atan2(T.y - 12 - p.y, T.x - p.x) - cur; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; const na = cur + clamp(da, -0.075, 0.075); p.vx = Math.cos(na) * sp; p.vy = Math.sin(na) * sp; } }
    p.x += p.vx; p.y += p.vy; p.age = (p.age || 0) + 1; let dead = --p.life <= 0 || p.x < 30 || p.x > AW - 30 || p.y < 30 || p.y > AH - 30, rock = -1;
    for (let j = 0; j < S.ob.length && !dead; j++) if (Math.hypot(S.ob[j].x - p.x, S.ob[j].y - (p.y + 12)) < S.ob[j].r + p.r * 0.5) { dead = true; rock = j; }
    for (let j = 0; j < S.crit.length && !dead; j++) { const c = S.crit[j]; if (Math.hypot(c.x - p.x, c.y - 10 - p.y) < p.r + 10 && critHit(S, c, p.small ? 14 : critDmg(p.mv) * p.frac * (p.multi ? 2 : 1), p.vx, p.vy)) dead = true; }
    const E = S.pl[1 - p.own]; let struck = false;
    if (!dead && alive(E) && !untarget(E) && Math.hypot(E.x - p.x, E.y - 12 - p.y) < p.r + PR) {
      if (p.boom) { } else if (p.hex) { if (E.inv === 0 && E.guard === 0) { applyStatus(S, E, act(E), p.mv.ail); ev(S, { t: 'land', pi: p.own, mn: p.mv.n }); } } else hurt(S, 1 - p.own, p.mv, p.frac, p.vx, p.vy, p.multi ? 'm' : 'p', p.src); dead = struck = true; }
    if (dead && p.boom) { blast(S, p.own, p.x, p.y + 12, p.boom, p.mv, p.c); S.proj.splice(i, 1); for (let k = 0; k < 6; k++) { const a = k * 1.047 + 0.52; S.proj.push({ x: clamp(p.x + Math.cos(a) * 44, 34, AW - 34), y: clamp(p.y + Math.sin(a) * 44, 34, AH - 34), vx: Math.cos(a) * 6.5, vy: Math.sin(a) * 6.5, r: 8, own: p.own, mv: p.mv, frac: 0.07, life: 20, c: p.c, src: p.src, boom: 0, multi: true, d: p.d }); } continue; } // an ultimate shot bursts where it lands
    if (dead) { if (p.hex) S.fx.push({ k: 'ring', x: p.x, y: p.y, r: p.r * 2.4, c: p.c, life: 10, max: 10 }); else ev(S, { t: 'impact', ty: p.mv.t, x: p.x, y: p.y, vx: p.vx, vy: p.vy, big: !p.small && !p.multi, pw: p.mv.p || 0, hit: struck, mn: p.mv.n, d: p.d }); if (!p.small && !p.hex) { if (rock >= 0) hitRock(S, rock, 0.34); else if (!struck || p.mv.p >= 80) ev(S, { t: 'scar', k: scarKind(p.mv.t), x: p.x, y: p.y + 12, r: 13 + p.r }); } S.proj.splice(i, 1); }
  }
  for (let i = S.tele.length - 1; i >= 0; i--) { const q = S.tele[i]; if (--q.t <= 0) { S.tele.splice(i, 1); blast(S, q.own, q.x, q.y, q.r, q.mv, TCOL[q.mv.t], q.frac, q.src); } }
  // ground patches left by fire, water and ice moves
  const pw = [A.wet, B.wet], ps = [A.slowZ, B.slowZ]; A.wet = B.wet = A.slowZ = B.slowZ = false;
  for (let i = S.zones.length - 1; i >= 0; i--) { const z = S.zones[i]; if (--z.t <= 0) { S.zones.splice(i, 1); continue; }
    for (let k = 0; k < 2; k++) { const P = S.pl[k]; if (!alive(P) || P.air || Math.hypot(P.x - z.x, (P.y - z.y) / 0.64) > z.r) continue; const F = act(P);
      if (z.k === 'water') P.wet = true; else if (z.k === 'ice') P.slowZ = true;
      else if (S.t % 30 === 0 && F.m.ty.indexOf(T_FIRE) < 0 && F.hp > 1) { const v = Math.min(F.hp - 1, Math.max(1, Math.round(F.mhp * 0.01))); F.hp -= v; fxText(S, P.x, P.y - 44, String(v), '#f07828'); potionCheck(S, P, F); } } }
  for (let k = 0; k < 2; k++) { const P = S.pl[k]; if (P.slowZ && !ps[k] && act(P).m.ty.indexOf(T_ICE) < 0) fxText(S, P.x, P.y - 58, 'SLOWED', '#bfe6fa'); if (P.wet && !pw[k] && !(P.soak > 0)) fxText(S, P.x, P.y - 58, 'SOAKED!', '#8fd0ff', true); if (pw[k] && !P.wet && alive(P)) P.soak = 240; } // (out of the water, still dripping for 4 s: since 1.100.0)
  // each arena has a hazard of its own: the volcano vents fire, waves wash over the pier
  if ((S.arena === 3 || S.arena === 2) && S.t % 1200 === 700) S.haz = { x: 130 + rnd() * (AW - 260), y: 120 + rnd() * (AH - 240), r: 66, t: 110, t0: 110, k: S.arena === 3 ? 'fire' : 'water' };
  if (S.haz && --S.haz.t <= 0) { const h = S.haz, ty = h.k === 'fire' ? T_FIRE : T_WATER; S.haz = null; ev(S, { t: 'nova', ty: ty, x: h.x, y: h.y, r: h.r, ult: false }); ev(S, { t: 'scar', k: scarKind(ty), x: h.x, y: h.y, r: h.r * 0.6 }); ev(S, { t: 'snd', n: 'boom' }); ev(S, { t: 'shake', v: 0.2 }); addZone(S, h.k, h.x, h.y, h.r * 0.8, 420);
    for (let k = 0; k < 2; k++) { const P = S.pl[k], F = act(P); if (!alive(P) || untarget(P) || P.inv > 0 || Math.hypot(P.x - h.x, (P.y - h.y) / 0.66) > h.r + PR || F.m.ty.indexOf(ty) >= 0) continue; const v = Math.min(F.hp - 1, Math.round(F.mhp * 0.07)); if (v > 0) { F.hp -= v; P.flash = 10; fxText(S, P.x, P.y - 46, String(v), '#ffffff'); potionCheck(S, P, F); } } }
  // supply drops give both sides a reason to move
  if (!S.sup && S.t >= S.supAt) { let best = -1, bs = 1e9; for (let i = 0; i < SUP_PTS.length; i++) { const p = SUP_PTS[i]; let ok = true; for (let j = 0; j < S.ob.length; j++) if (Math.hypot(S.ob[j].x - p[0], S.ob[j].y - p[1]) < S.ob[j].r + 24) ok = false; if (!ok) continue; const s = Math.abs(Math.hypot(A.x - p[0], A.y - p[1]) - Math.hypot(B.x - p[0], B.y - p[1])) + rnd() * 60; if (s < bs) { bs = s; best = i; } }
    if (best >= 0) { const q = rnd(); S.sup = { x: SUP_PTS[best][0], y: SUP_PTS[best][1], k: q < 0.4 ? 'energy' : q < 0.7 ? 'heal' : 'speed', warn: 150, life: 720 }; } S.supAt = S.t + 1080; }
  if (S.sup) { const s = S.sup; if (s.warn > 0) s.warn--; else if (--s.life <= 0) S.sup = null; else for (let k = 0; k < 2; k++) { const P = S.pl[k]; if (!alive(P) || P.air || Math.hypot(P.x - s.x, P.y - s.y) > 30) continue; const F = act(P);
      giveItem(S, P, s.k); S.sup = null; break; } }
  critStep(S);
}
