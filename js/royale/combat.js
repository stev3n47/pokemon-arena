'use strict';
// Royale: fights: levels, strength, aiming, hits, status and knockback.
// ===== BR COMBAT: you, and the Pokemon at your side =====
// Your Pokemon fights beside you with its four real moves, aimed where you point. Levels and stats come from the real base
// stats and damage from the main-series formula. While your Pokemon is up, a hit on you only staggers you; once it faints,
// hits land on you. A hit from behind deals 1.5x, and a roll dodges through anything.
const BR_TIER = [[2.4, 0.05, 1.5], [1.0, 0.10, 1.0], [0.6, 0.18, 0.65], [0.35, 0.30, 0.45]]; const BR_LEAD = [0.25, 0.5, 0.65, 0.7]; // (since 1.63.0 a Rookie's aim is wider, 1.7 before, and a lower rung leads a moving target less: 0.7 for all before) // four rungs: Rookie / Ace / Veteran / Leader — a bot's own aim error, dodge chance, think time
const BR_TIER_MIX = { easy: [0.55, 0.35, 0.10, 0], normal: [0.35, 0.40, 0.20, 0.05], hard: [0.15, 0.35, 0.35, 0.15] }; // the Difficulty setting now shapes the roster instead of every bot at once
function brTdf(t, i) { return (BR_TIER[t.tier] || BR_TIER[1])[i]; }
let BR_DMIN = 3; // a kit has at least this many attacks: the level-up moves, topped up with basic ones (two left the first minutes nearly fightless)
const BR_REST_T = 300, BR_REST_F = [0.01, 0.04], BR_ROUND_T = 2700; // a Pokemon in its ball heals 1% of its HP a second, 4% once its trainer has been out of a fight with another trainer this long; a fainted one comes round after BR_ROUND_T of that calm (45 s), at 15%
function brRoundIn(t) { let b = 1e9; for (let k = 0; k < t.party.length; k++) { const p = t.party[k]; if (p.hp <= 0 && !p.evo) b = Math.min(b, BR_ROUND_T - (p.ko || 0)); } return b < 1e9 ? Math.max(1, Math.ceil(b / 60)) : 0; } // seconds until the first fainted one in your party comes round (0: none will)
const BR_WADE_SP = 0.72; // a trainer on foot in shallow water walks at 72% (deep water still needs a Pokemon to carry you)
// Pokemon that fly or float stay above the water and are not slowed; Water types swim it at full speed; the rest wade at 75%
const BR_HOVER = new Set([41, 42, 81, 82, 92, 93, 109, 110, 144, 145, 146, 150, 151]);
function brHovers(P) { return (P.m.base || P.m).ty.indexOf(2) >= 0 || BR_HOVER.has(P.dex); }
function brSwims(P) { return P.m.ty.indexOf(10) >= 0 || brHovers(P); }
const BR_LV0 = 5, BR_LVMAX = 50, BR_ROLL_T = 11, BR_ROLL_SP = 5.6, BR_ROLL_CD = 90, BR_EXPOSE = 1, BR_PC_T = 120, BR_PC_CD = 2400, BR_SEEK = 520;
const BR_HPX = 2.2, BR_DMGX = 0.8; // real-time fights need more health than the turn-based formula gives: about 4 strong hits or 9 weak ones between equals
const BR_STT = { 1: 600, 2: 240, 3: 120, 4: 600, 5: 960, 6: 999999 }; // how long each status lasts, in ticks (TOX does not lift on its own)
const BR_PR = 14, BR_TR = 11; // body radius of a Pokemon and of a trainer
function brSt(b, L) { return Math.floor(2 * b * L / 100) + 5; }
function brHpOf(b, L) { return Math.round((Math.floor(2 * b * L / 100) + L + 10) * BR_HPX); }
// a basic move of each type, to make up a Pokemon's second and third attacks when its level-up moves have fewer (or none: Abra knows only Teleport)
const BR_BASIC = ['Tackle', 'Low Kick', 'Gust', 'Acid', 'Mud Shot', 'Rock Throw', 'Bug Bite', 'Lick', 'Metal Claw', 'Ember', 'Water Gun', 'Leafage', 'Thunder Shock', 'Confusion', 'Powder Snow', 'Dragon Breath', 'Bite', 'Fairy Wind'].map(function (n) { return MOVES.indexOf(MBYN[n]); });
function brAtk(m) { return m.p > 0 && !m.boom; } // (since 1.125.0) a move to fight with: not one that knocks its user out
function brMovesAt(m, L) { // what a wild-caught Pokemon of level L knows: its latest four level-up moves, as in the games
  const E = BR_LEARN[m.dex]; if (!E && m.dex > 151) return m.mv.slice(0, 4); const mv = [];
  if (E) for (let i = 0; i < E.length; i += 2) if (E[i] <= L) { const k = mv.indexOf(E[i + 1]); if (k >= 0) mv.splice(k, 1); mv.push(E[i + 1]); }
  { const b = mv.filter(function (id) { return BRM[id].boom; }); if (b.length > 1) mv.splice(mv.indexOf(b[0]), 1); } // (one way to blow up is enough)
  while (mv.length > 4) mv.shift();
  if (m.dex === 129) return mv.length ? mv : [BR_BASIC[0]]; // Magikarp: Splash is all it has (and Splash is no move here), so a Tackle
  const dmg = function () { let n = 0; for (let i = 0; i < mv.length; i++) if (brAtk(BRM[mv[i]])) n++; return n; }, fill = [BR_BASIC[m.ty[0]], m.ty.length > 1 ? BR_BASIC[m.ty[1]] : -1, BR_BASIC[0], MOVES.indexOf(MBYN['Quick Attack']), MOVES.indexOf(MBYN.Scratch), MOVES.indexOf(MBYN.Pound)];
  for (let i = 0; i < fill.length && dmg() < BR_DMIN; i++) { const id = fill[i]; if (id < 0 || mv.indexOf(id) >= 0 || (dmg() >= 2 && mv.some(function (k) { return BRM[k].p > 0 && BRM[k].t === BRM[id].t && BRM[k].k === BRM[id].k; }))) continue; /* (a third attack unlike the two it has: Quick Attack beside Scratch, not Tackle) */ if (mv.length >= 4) { let j = 0; while (j < mv.length && BRM[mv[j]].p > 0) j++; if (j >= mv.length) break; mv.splice(j, 1); } mv.push(id); }
  if (!mv.some(function (id) { return BRM[id].p > 0 && m.ty.indexOf(BRM[id].t) >= 0; })) { const b = BR_BASIC[m.ty[0]]; if (mv.indexOf(b) < 0) { // no attack of its own type (Pikachu with Quick Attack and Slam): its type's basic move takes the place of a status move, else the weakest attack
    if (mv.length < 4) mv.push(b); else { let j = mv.findIndex(function (id) { return !(BRM[id].p > 0); }); if (j < 0) { j = 0; for (let i = 1; i < mv.length; i++) if (BRM[mv[i]].p < BRM[mv[j]].p) j = i; } mv[j] = b; } } }
  return mv;
}
// confusion (a Royale-only condition, on top of the five): moves that may cause it, in percent
const BR_CONF = { 'Supersonic': 55, 'Confuse Ray': 100, 'Dynamic Punch': 50, 'Confusion': 10, 'Psybeam': 10, 'Signal Beam': 10, 'Water Pulse': 20, 'Dizzy Punch': 20, 'Hurricane': 30, 'Rock Climb': 20 };
for (const n in BR_CONF) if (MBYN[n]) MBYN[n].cf = BR_CONF[n];
// The Royale's own kinds of moves (since 1.122.0). A move keeps its place and its row in the move list (an online battle sends
// moves by that place), and the Royale reads BRM, its own copy of the list, where some have another kind or an extra mark:
// zone leaves a patch on the ground (z: which sort), hold grips and squeezes, rage is blow after blow and then confusion; seed
// saps, and kg goes by weight (1: the target's, 2: how much heavier the user is).
const BR_GZ = { // the patches: r its reach, T how long it lies, sp how fast you walk in it, pull toward its middle, px a tick
  fire: { r: 62, T: 314 }, sand: { r: 62, T: 314, sp: 0.5, pull: 0.35 }, whirl: { r: 62, T: 314, sp: 0.8, pull: 0.6 }, gas: { r: 66, T: 374 }, smoke: { r: 80, T: 434 }, fate: { r: 84, T: 136 } };
const BR_GZ_T0 = 18, BR_GZ_DT = 30, BR_GZ_F = 0.4, BR_GZ_PSN = 54, BR_GZ_MAX = 24, BR_GZ_END = 14; // it first bites 0.3 s after someone is in it, then every half second, for 0.4 of a hit each (gas poisons after 0.9 s instead); its last 14 ticks it dies down and does nothing
const BR_SM_SEE = 70, BR_SM_SHOW = 60, BR_HOLD_FAR = 170, BR_HOLD_OFF = 0.12, BR_RAGE_GO = 48, BR_RAGE_F = 0.5, BR_RAGE_FR = 0.42, BR_SEED_T = 720, BR_SEED_C = '#8fe07a'; // smoke: seen from this near, and for this long after an attack; a hold: how far its trainer may be, and how hard a hit makes it let go; a rampage's lunge and each blow's share of its power (a ring's); how long a seed saps
const BRM = MOVES.slice();
(function () { const put = function (n, o) { const m = MBYN[n]; if (!m) return; const c = Object.assign({}, m, o); c.q = Object.assign(mp(c), c.qx); if (c.z) c.q.r = BR_GZ[c.z].r; if (c.z === 'smoke') { c.q.reach = 0; c.q.cd = 900; } BRM[MOVES.indexOf(m)] = c; };
  put('Fire Spin', { z: 'fire', nt: 'fire on the ground for 5 s' }); put('Sand Tomb', { z: 'sand', nt: 'sand that slows and drags, for 5 s' }); put('Whirlpool', { k: 'zone', z: 'whirl', nt: 'a whirlpool that drags, for 5 s' });
  put('Poison Gas', { k: 'zone', z: 'gas', lab: 'cloud', nt: 'poisons whoever stays in it; it lasts 6 s' }); put('Smokescreen', { z: 'smoke', lab: 'smoke', nt: 'hides you for 7 s' });
  put('Wrap', { nt: 'grips for 2.5 s; a roll breaks it' }); put('Bind', { nt: 'grips for 2.5 s; a roll breaks it' }); put('Clamp', { k: 'hold', nt: 'grips for 2.5 s; a roll breaks it' });
  put('Thrash', { k: 'rage', nt: '4 blows, then it is confused' }); put('Outrage', { k: 'rage', nt: '4 blows, then it is confused' }); put('Petal Dance', { k: 'rage', ring: 84, nt: '4 blows all round, then it is confused' });
  put('Leech Seed', { seed: 1, nt: 'saps its HP to yours for 12 s' }); put('Low Kick', { kg: 1, pl: '40–120', nt: 'the heavier the target, the harder' }); put('Heavy Slam', { kg: 2, pl: '40–120', nt: 'the more it outweighs the target, the harder' });
  put('Solar Beam', { p: 160, chg: 60, wo: 110, qx: { len: 460, w: 22 }, nt: 'charges for a second, then a long beam' }); put('Skull Bash', { p: 150, chg: 45, rp: 21, tuck: 1, wo: 105, qx: { t: 20, spd: 11 }, nt: 'tucks its head in and is hurt less, then a long charge' });
  put('Sky Attack', { chg: 45, rp: 18, wo: 115, nt: 'charges for a moment, then strikes hard' }); put('Hyper Beam', { p: 185, rest: 80, wo: 120, qx: { len: 440, w: 20 }, nt: 'a huge beam, then it must rest' });
  put('Rollout', { k: 'roll', pl: '30–99', wo: 75, nt: 'up to 5 rolls, each harder; a miss ends it' }); put('Future Sight', { k: 'zone', z: 'fate', lab: 'foretold', wo: 80, qx: { reach: 320 }, nt: 'strikes that spot 2 seconds later' });
  put('Magnitude', { mag: 1, pl: '10–150', wo: 71, nt: 'a quake of random strength' }); put('Fury Cutter', { fc: 1, pl: '40–80', wo: 60, nt: 'harder with each hit in a row' });
  put('Self-Destruct', { chg: 60, boom: 2.4, wo: 40, qx: { r: 150 }, nt: 'blows up after a second, and faints. Use it again to stop' }); put('Explosion', { chg: 60, boom: 2.4, wo: 45, qx: { r: 185 }, nt: 'blows up after a second, and faints. Use it again to stop' }); })();
function brKl(mv) { return mv.lab || KLABEL[mv.k]; } // its kind and its power, as the bar and the cards write them
function brPl(mv) { return mv.pl || (mv.p > 0 ? String(mv.p) : ''); }
const BR_KG = [6.9,13,100,8.5,19,90,9,22,86,2.9,9.9,32,3.2,10,30,1.8,30,40,3.5,18,2,38,6.9,65,6,30,12,30,7,20,60,9,20,62,7.5,40,9.9,20,5.5,12,7.5,55,5.4,8.6,19,5.4,30,30,12,0.8,33,4.2,32,20,77,28,32,19,155,12,20,54,20,56,48,20,70,130,4,6.4,16,46,55,20,105,300,30,95,36,78,6,60,15,39,85,90,120,30,30,4,132,0.1,0.1,40,210,32,76,6.5,60,10,67,2.5,120,6.5,45,50,50,66,1,9.5,115,120,35,35,80,8,25,15,39,34,80,54,56,41,30,44,55,88,10,235,220,4,6.5,29,24,25,36,7.5,35,12,40,59,460,55,53,60,3.3,16,210,122,4]; // what each of the 151 weighs, in kg
function brKg(P) { return BR_KG[P.dex - 1] || 60; }
function brPw(mv, A, D) { // a move's power, by weight where it goes by that (D null: a trainer, 60 kg)
  if (!mv.kg) return mv.p; const w = D ? brKg(D) : 60; if (mv.kg === 1) return w < 25 ? 40 : w < 50 ? 60 : w < 100 ? 80 : w < 200 ? 100 : 120;
  const r = brKg(A) / w; return r >= 5 ? 120 : r >= 4 ? 100 : r >= 3 ? 80 : r >= 2 ? 60 : 40; }
function brMl(mv, all) { return ((all && mv.nt && mv.p > 0 ? brKl(mv).toUpperCase() + ' ' : '') + brPl(mv)) || brKl(mv).toUpperCase(); } // the short of it, for a small cell (all: a new kind's name before its power)
function brMvSay(mv) { return cap(TY[mv.t]) + ' · ' + brKl(mv) + (brPl(mv) ? ' · ' + brPl(mv) + ' power' : '') + (mv.nt ? ': ' + mv.nt : ''); }
function brNote(B, mv) { if (!mv.nt) return; const S = B.ntS || (B.ntS = {}); if (S[mv.nt]) return; S[mv.nt] = 1; brTip(B, mv.n + ': ' + mv.nt, true, '', 420); } // what a new kind of move does, said once a match: when yours learns one, or first uses it
const BR_CONF_T = 240, BR_CONF_NO = 240, STAT_CNF = { n: 'CNF', c: '#e8a0ff' };
function brMon(dex, L, x, y) {
  const m = BYDEX[dex] || BYDEX[25]; scGet(m.dex); brOw(m.dex); // (its cry loads once it is on screen)
  const P = { dex: m.dex, m: m, mv: brMovesAt(m, L), own: [0, 0, 0, 0], lv: L, xp: L * L * L, x: x, y: y, z: 0, fx: 0, fy: 1, row: 0, hit: 0, hurtT: 0, faintT: 0, moving: false, cds: [0, 0, 0, 0], cast: null, act: null, st: null, guard: 0, haste: 0, power: 0, aimT: 0, fireT: 0, fireK: '', an: 'Idle', at0: 0, hp: 0, mhp: 0, gcd: 0, hpx: BR_HPX };
  brLevel(P, L); P.hp = P.mhp; return P;
}
function brLevel(P, L) { const s = P.m.st, old = P.mhp, V = P.vit, f = function (i) { return V ? 1 + 0.1 * V[i] : 1; }; P.lv = L; P.mhp = Math.round(brHpOf(s[0], L) * f(0)); P.atk = Math.round(brSt(s[1], L) * f(1)); P.def = Math.round(brSt(s[2], L) * f(2)); P.spa = Math.round(brSt(s[3], L) * f(3)); P.sdf = Math.round(brSt(s[4], L) * f(4)); P.spe = brSt(s[5], L); /* (vitamins: +10% a dose) */ if (old && P.hp > 0) P.hp = Math.min(P.mhp, P.hp + P.mhp - old); }
function brMvN(P, i) { return P.mv[i] === P.m.mv[i] ? mvName(P.m, i) : BRM[P.mv[i]].n; } // what move slot i is called on screen
function brPref(P) { // the range a bot likes to fight at, from the moves it has
  let close = 0, far = 0; for (let i = 0; i < 4; i++) { const id = P.mv[i]; if (id === undefined || !brAtk(BRM[id])) continue; const k = BRM[id].k; if (k === 'melee' || k === 'flurry' || k === 'dash' || k === 'nova' || k === 'cone' || k === 'leap' || k === 'hold' || k === 'rage' || k === 'roll') close++; else far++; }
  return far > close ? 230 : far === close ? 150 : 80;
}
function brNear(B, x, y) { if (B.hush) return false; const z = B.zoom / Math.max(1, B.uk || 1), m = B.sa ? Math.max(vw, vh) : 0; return Math.abs(x - B.camX) < (m || vw) / z * 0.6 + 80 && Math.abs(y - B.camY) < (m || vh) / z * 0.6 + 80; } // on screen or nearly: worth effects and sound (as far as the FAR camera sees, so a closer camera doesn't mute fights or drop a lock sooner) With the stacked view's camera turned, the screen's long side can lie along either axis: both get it (since 1.62.0)
function brName(t) { return t.self ? 'You' : t.nick ? t.nick : t.wild ? (t.raid ? '' : 'Wild ') + t.poke.m.name : ((TRAINER[t.dex] && TRAINER[t.dex].name) || 'Rival'); }
function brTxt(B, x, y, s, c, big, fy) { // a floating word; one that would land on a word just shown goes above it. fy: the feet of whoever it is about (since 1.62.0, so a turned camera puts it over them, not 50 px off)
  if (B.txt.length >= 70 || !brNear(B, x, y)) return; for (let k = 0; k < 3; k++) { let hit = false; for (let i = 0; i < B.txt.length && !hit; i++) { const e = B.txt[i]; hit = e.life > 30 && Math.abs(e.x - x) < 50 && Math.abs(e.y - y) < 12; } if (!hit) break; y -= 14; }
  B.txt.push({ x: x + (Math.random() - 0.5) * 12, y: y, h: fy === undefined ? 50 : Math.max(0, fy - y), s: s, c: c, big: !!big, life: 48, max: 48 });
}
function brTgtPt(o) { const D = o.poke; return o.ride && o.alive ? { x: o.x, y: o.y - 14 - brLy(o) } : D && D.hp > 0 && D.z < 6 ? { x: D.x, y: D.y - 12 } : { x: o.x, y: o.y - 14 }; }
function brLy(o) { return o.ride && o.alive && o.ride.k === 'fly' ? 34 : 0; } // a flier (and its mount) is hit up where it is drawn, not at its shadow
function brOnScr(B, x, y, m) { const z = B.zoom || 1, s = B.sa ? Math.min(vw, vh) : 0; m = m || 0; return Math.abs(x - B.camX) < (s || vw) / z * 0.5 - m && Math.abs(y - B.camY) < (s || vh) / z * 0.5 - m; } // on your screen now (m: that far inside its edge; less than 0, past it), with the camera as it is; turned, the short side both ways (since 1.68.0)
function brScrOf(B, o, x, y, m) { return o.self ? brOnScr(B, x, y, m) : Math.abs(x - o.x) < (o.vhw || 300) - m && Math.abs(y - o.y) < (o.vhh || 180) - m; } // is that spot on person o's screen? (another player's, online: as big as their page says it is, with them in the middle)
function brScrAny(B, x, y, m) { if (brOnScr(B, x, y, m)) return true; for (let i = 0; i < B.hum.length; i++) { const o = B.hum[i]; if (!o.self && o.alive && brScrOf(B, o, x, y, m)) return true; } return false; } // or on anybody's
function brSeen(B, o, x, y, m) { return brScrOf(B, o, x, y, m) && !(o.self && brUnderHud(B, x, y)); } // on person o's screen, and not under the HUD
function brViewW(B, o) { return o.self ? vw / (B.zoom || 1) : (o.vhw || 300) * 2; } // how wide person o's view is, in world px
function brNearAny(B, x, y) { if (brNear(B, x, y)) return true; for (let i = 0; i < B.hum.length; i++) { const o = B.hum[i]; if (!o.self && o.alive && brScrOf(B, o, x, y, -140)) return true; } return false; } // on anybody's screen, or nearly
function brFoe(B, t, R, wo, vis) { // the nearest rival within R, by whichever of trainer or Pokemon is closer; wo: wild Pokemon only; vis: only one on your screen
  const P = t.poke, ox = P ? P.x : t.x, oy = P ? P.y : t.y; let best = null, bd = R * R;
  for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (o === t || !o.alive || o.cap || o.sky || (wo && !o.wild) || (o.room || null) !== (t.room || null) || brHid(B, o, ox, oy)) continue; if (vis && !o.room) { const q = brTgtPt(o); if (!brOnScr(B, q.x, q.y, 6)) continue; } let dx = o.x - ox, dy = o.y - oy, d2 = dx * dx + dy * dy; if (o.poke && o.poke.hp > 0) { dx = o.poke.x - ox; dy = o.poke.y - oy; d2 = Math.min(d2, dx * dx + dy * dy); } if (d2 < bd) { bd = d2; best = o; } }
  return best;
}
function brLos(M, x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 16); for (let i = 1; i < n; i++) { const k = i / n; if (islSol(M, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + 12) === 2) return false; } return true; }
function brMousePt(B) { return brS2W(B, mouseAim.x, mouseAim.y); }
function brS2W(B, sx, sy) { // a point on the screen to the island
  const a = B.sa || 0; if (a) { const c = Math.cos(a), s = Math.sin(a), u = (sx - vw / 2) / B.zoom + 12 * s, v = (sy - vh / 2) / B.zoom - 12 * (c - 1); return { x: B.camX + c * u + s * v, y: B.camY - s * u + c * v }; } // the stacked view, turned: back through the turn, at a body's height
  return { x: B.camX + (sx - vw / 2) / B.zoom, y: B.camY + (sy - vh / 2) / B.zoom }; }
function brW2S(B, x, y) { // (since 1.73.0) a spot on the island to the screen: brS2W the other way (without its lift to a body's height)
  const a = B.sa || 0, c = Math.cos(a), s = Math.sin(a), dx = x - B.camX, dy = y - B.camY; return { x: vw / 2 + (c * dx - s * dy) * B.zoom, y: vh / 2 + (s * dx + c * dy) * B.zoom }; } // (turned: the stacked view's turn)
function brTurn(B, d) { // the stacked view's camera turns 45 degrees: [ and ] (or , and .), or the turn buttons by the map
  if (!st.stk) { if (!B.tipTurn) { B.tipTurn = true; brTip(B, 'The camera turns in the stacked view (pause, then VIEW)', true); } return; }
  if (B.vr) return; B.caT = (B.caT || 0) + d * Math.PI / 4;
}
function brCamTurn(B, dt) { // eases the camera round to where it was turned (about a quarter of a second), then settles it exactly on one of the 8 ways
  const T = B.caT || 0, a = B.ca || 0, d = T - a; if (!d) return;
  if (Math.abs(d) < 0.003) { const k = ((Math.round(T / (Math.PI / 4)) % 8) + 8) % 8; B.ca = B.caT = k * Math.PI / 4; return; }
  B.ca = a + d * (1 - Math.exp(-dt / 50));
}
function brLockOk(B, t) { // the target you locked onto, while it is still there to hit
  const L = t.lock; if (!L) return null; const P = t.poke, ox = P && P.hp > 0 ? P.x : t.x, oy = P && P.hp > 0 ? P.y : t.y;
  if (!L.alive || L.sky || (L.room || null) !== (t.room || null)) { t.lock = null; return null; }
  if (L.cap || brHid(B, L, ox, oy)) return null; // a ball is on it: the lock holds in case it breaks free (since 1.122.0 so does one that is out of sight in smoke)
  const p = brTgtPt(L); if ((p.x - ox) * (p.x - ox) + (p.y - oy) * (p.y - oy) > 800 * 800 || (t.self && !t.room && !brOnScr(B, p.x, p.y, -40))) { t.lock = null; return null; } return L; // (out of reach, or 40 px past the edge of your screen: let go; since 1.68.0, not as far as the far camera sees, about 100 px further, as a locked move went on at a rival you could no longer see)
}
function brLock(B, t, at) { // Shift, or a tap on a target: keep your moves on one rival or wild Pokemon until it falls or gets away; again to let go
  const p = at || (useMouse && mouseAim ? brMousePt(B) : null); let best = null;
  if (p) { let bd = at ? 60 * 60 : 110 * 110; for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (o === t || !o.alive || o.cap || o.sky || (o.room || null) !== (t.room || null) || brHid(B, o, t.x, t.y)) continue; const q = brTgtPt(o); let d2 = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y); if (!o.wild) d2 = Math.min(d2, (o.x - p.x) * (o.x - p.x) + (o.y - 14 - brLy(o) - p.y) * (o.y - 14 - brLy(o) - p.y)); if (d2 < bd) { bd = d2; best = o; } } }
  if (!best && !at && !t.lock) best = brFoe(B, t, 700, 0, !!t.self); // nothing by the cursor: the nearest one (since 1.93.0 on your screen: one off it was let go again the next frame)
  if (!best && at) return; // a tap on open ground: the lock stays
  if (!best || best === t.lock) { if (t.lock) { t.lock = null; sfx('unlock'); } return; }
  t.lock = best; sfx('lock'); if (!B.tipLock) { B.tipLock = true; brTip(B, 'Locked on: your moves follow this target. ' + brKey(B, 'Shift again to let go', 'R3 again to let go', 'Tap it again to let go'), true); }
}
function brAimLen(mv, f) { // how far along a dragged aim the move goes
  const k = mv.k, q = mv.q; return k === 'leap' || k === 'zone' ? q.reach * f : k === 'air' || k === 'burrow' ? 280 * f : k === 'melee' || k === 'flurry' || k === 'hold' || k === 'rage' || k === 'roll' ? 130 : 220;
}
function brAimDir(B, t, mi, A) { // a dragged aim: that way, as far as the drag says; a close-range move dragged at someone goes at them, not past them
  const P = t.poke, id = P.mv[mi], mv = id === undefined ? null : BRM[id], L = mv ? brAimLen(mv, A.f) : 220;
  if (mv && (mv.k === 'melee' || mv.k === 'flurry' || mv.k === 'dash' || mv.k === 'hold' || mv.k === 'rage' || mv.k === 'roll')) { let best = null, bd = 300 * 300; for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (o === t || !o.alive || o.cap || o.sky || (o.room || null) !== (t.room || null) || brHid(B, o, P.x, P.y)) continue; const q = brTgtPt(o), dx = q.x - P.x, dy = q.y - (P.y - 12), d2 = dx * dx + dy * dy; if (d2 < bd && dx * A.x + dy * A.y > Math.sqrt(d2) * 0.85) { bd = d2; best = q; } } if (best) return { x: best.x, y: best.y }; }
  return { x: P.x + A.x * L, y: P.y - 12 + A.y * L };
}
function brAimPt(B, t, mi) { // where you are pointing: a locked target, the cursor, or with no mouse the nearest rival (led); mi: the move about to be used
  const LK = brLockOk(B, t); if (LK) return brLeadPt(t, LK, mi);
  if (t.self && useMouse && mouseAim) return brMousePt(B);
  if (t.self && held.padAim) { const A = held.padAim, a = B.sa || 0, c = Math.cos(a), sn = Math.sin(a), P0 = t.poke, pt = { x: P0.x + (c * A.x + sn * A.y) * 220, y: P0.y - 12 + (c * A.y - sn * A.x) * 220 }, f = brPadSnap(B, t, pt); return f ? brLeadPt(t, f, mi) : pt; } // (since 1.52.0) a controller's right stick, turned with the camera; since 1.66.0 it snaps to a rival a few degrees off it
  const P = t.poke, vs = !!t.self, fr = t.self && !t.sky && B.t - (t.landT || 0) < BR_FRESH, f = (fr && brFoe(B, t, 600, 1, vs)) || (t.self && !fr && brHitBy(B, t, 600, vs)) || brFoe(B, t, 600, 0, vs); if (f) return brLeadPt(t, f, mi); /* yours goes only at what your screen shows (since 1.68.0: on a phone, a tap had sent a move at a wild Pokemon or a trainer 300 px off the screen) */ /* while you are new on the ground a wild Pokemon comes first, so a tap meant for it doesn't hit a rival and end your cover (since 1.63.0); after that a trainer who has just hit you comes before a nearer wild one (since 1.66.0) */
  return { x: P.x + (t.fx || 0) * 200, y: P.y - 12 + (t.fy || 1) * 200 };
}
function brLeadPt(t, f, mi) { // aim ahead of a moving target: for a shot, by its wind-up and its flight to there (since 1.66.0: 10 ticks for all, so from about 180 px a shot always fell behind someone walking)
  const p = brTgtPt(f), P = t.poke, id = P && mi >= 0 ? P.mv[mi] : undefined, mv = id !== undefined ? BRM[id] : null; let k = 10;
  if (mv && (mv.k === 'shot' || mv.k === 'multi' || mv.k === 'hex')) k = Math.min(48, 0.8 * (Math.max(3, Math.round(mv.q.wind * 0.75)) + Math.max(0, Math.hypot(p.x - P.x, p.y - (P.y - 12)) - 16) / mv.q.spd)); // (0.8 of it: a rival who turns is still near the line; in tests the best share for walkers and strafers both)
  return { x: p.x + (f.vx || 0) * k, y: p.y + (f.vy || 0) * k }; }
function brHitBy(B, t, R, vis) { // the nearest trainer who hit you or your Pokemon in the last 3 s, within R; vis: only one on your screen
  const H = t.hurtBy; if (!H) return null; const P = t.poke, ox = P ? P.x : t.x, oy = P ? P.y : t.y; let best = null, bd = R * R;
  for (const k in H) { if (B.t - H[k] > 180) continue; const o = B.tr[k]; if (!o || o === t || !o.alive || (o.room || null) !== (t.room || null) || brHid(B, o, ox, oy)) continue; const q = brTgtPt(o); if (vis && !o.room && !brOnScr(B, q.x, q.y, 6)) continue; const d2 = (q.x - ox) * (q.x - ox) + (q.y - oy) * (q.y - oy); if (d2 < bd) { bd = d2; best = o; } }
  return best; }
function brPadSnap(B, t, pt) { // aim help for a thumb: the rival nearest the stick's line, if one is within about 11 degrees of it and in reach (since 1.66.0)
  const P = t.poke; if (!P) return null; const a0 = Math.atan2(pt.y - (P.y - 12), pt.x - P.x); let best = null, bs = 0.2;
  for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (o === t || !o.alive || o.cap || (o.room || null) !== (t.room || null) || brHid(B, o, P.x, P.y)) continue; const q = brTgtPt(o), dx = q.x - P.x, dy = q.y - (P.y - 12), d = Math.hypot(dx, dy); if (d > 560 || d < 1) continue;
    const da = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - a0), Math.cos(Math.atan2(dy, dx) - a0))), sc = da + d / 6000; if (da < 0.2 && sc < bs) { bs = sc; best = o; } }
  return best; }
function brDmg(A, mv, frac, D) { // the main-series damage formula; D null is a trainer with no Pokemon in front of them
  const sp = mv.sp === undefined ? (A.spa > A.atk ? 1 : 0) : mv.sp, at = (sp ? A.spa : A.atk) * (A.power > 0 ? 1.3 : 1) * (!sp && A.st && A.st.k === 4 ? 0.75 : 1);
  const df = D ? (sp ? D.sdf : D.def) : brSt(70, A.lv), e = D ? typeMul(mv.t, D.m) : 1, stab = A.m.ty.indexOf(mv.t) >= 0 ? 1.3 : 1, L = D ? A.lv : Math.min(A.lv, 25); // a trainer's 100 HP does not grow, so blows on one stop growing at Lv 25
  return { v: ((2 * L / 5 + 2) * Math.max(10, brPw(mv, A, D)) * at / df / 50 + 2) * stab * (A.held === 'hb' + mv.t ? 1.2 : 1) * e * frac * (0.85 + Math.random() * 0.15) * (D ? 1 : BR_EXPOSE) * (D && D.cast && D.cast.mv.tuck ? 0.6 : 1) * BR_DMGX, e: e };
}
function brBack(x, y, fx, fy, ax, ay) { const dx = x - ax, dy = y - ay; return dx * fx + dy * fy > 0.45 * Math.hypot(dx, dy); } // struck from behind: the blow travels the way the target faces
// One hit from src's Pokemon on tgt, landing on its Pokemon (mon) or on the trainer; (ax, ay) is where it came from.
// Returns false when it passed through (a roll, a Pokemon in the air or underground) so a shot flies on.
function brUnderAttack(B, A, src) { const o = A && A.hp > 0 ? A : src; if (!(B.uaT > B.t - 20)) B.ua0 = B.t; B.uaT = B.t; B.uaX = o.x; B.uaY = o.y; } // a rival hit you or your Pokemon: UNDER ATTACK, and which way it came from
function brMvSnd(n, mv) { if (!msndPlay(mv.n, n)) sfx(n, mv.t); } // a move's Mystery Dungeon sound, or the synthesised one
function brHitSnd(B, q, mv, n, gap) { if (q.sndT > B.t || !brNear(B, q.x, q.y)) return; q.sndT = B.t + gap; const m = mv && msndPlay(mv.n, 'hit'); sfx(n, m || !mv ? -1 : mv.t); } // (gap: frames before the next, so a beam's every tick doesn't thud)
let RN = null; // the online Royale's room and connection, null offline
function brHitFx(B, A, mv, tgt, mon, v, e, back, ax, ay) { // what a hit looks and sounds like: the number, the thud, the move's own impact and the words over it (mon: on the Pokemon, else on the trainer)
  const o = mon ? tgt.poke : tgt, beam = mv.k === 'beam';
  if (mon) { brTxt(B, o.x, o.y - 36, String(v), e > 1 ? '#ffd23f' : e < 1 ? '#aeb8d4' : '#ffffff', e > 1 || back, o.y); brHitSnd(B, o, mv, e > 1 ? 'super' : e < 1 ? 'weak' : 'hit', beam ? 24 : 6); if (brNear(B, o.x, o.y) && !pfxX(A.dex)) dfxHit(mv, o.x, o.y - 14 - o.z, Math.atan2(o.y - ay, o.x - ax), e > 1, o, beam ? 10 : 0);
    if (back) brTxt(B, o.x, o.y - 54, 'BACK HIT!', '#ff9a5a', false, o.y); else if (e > 1) brTxt(B, o.x, o.y - 54, "IT'S SUPER EFFECTIVE!", '#ffd23f', false, o.y); return; }
  brTxt(B, o.x, o.y - 40, String(v), '#ff7070', back, o.y); brHitSnd(B, o, mv, 'hit', 8); if (brNear(B, o.x, o.y) && !pfxX(A.dex)) dfxHit(mv, o.x, o.y - 18, Math.atan2(o.y - ay, o.x - ax), false, o, beam ? 10 : 0); if (back) brTxt(B, o.x, o.y - 58, 'BACK HIT!', '#ff9a5a', false, o.y);
}
function brKnock(tgt, D, A, mv, frac, ax, ay) { // (since 1.113.0) a hit knocks it back, harder for a stronger move; it runs back to its trainer's side. Not a raid boss, nor one in the middle of a move that carries it (since 1.122.0 a light one flies further than a heavy one)
  if (tgt.raid || D.act || (D.cast && (D.cast.lx || D.cast.ly))) return; const kx = D.x - ax, ky = D.y - ay, kl = Math.hypot(kx, ky), kb = Math.min(18, 5 + brPw(mv, A, D) * 0.1) * Math.min(frac, 1.6) * (mv.k === 'flurry' ? 0.7 : mv.k === 'hold' ? 0 : 1) * clamp(Math.pow(60 / brKg(D), 0.25), 0.6, 1.4); if (kl > 1) { D.kx = (D.kx || 0) + kx / kl * kb; D.ky = (D.ky || 0) + ky / kl * kb; D.kT = 10; }
}
function brDrain(A, mv, n) { // what a hit that took n HP gives back to the one that made it
  if (mv.drain && A.hp > 0) A.hp = Math.min(A.mhp, A.hp + Math.round(n * 0.5)); // half of what it really took
  if (A.held === 'bell' && A.hp > 0 && n > 0) { A.bellF = (A.bellF || 0) + n / 8; const hb = Math.floor(A.bellF); A.bellF -= hb; A.hp = Math.min(A.mhp, A.hp + hb); } // Shell Bell (since 1.111.0 an eighth of the damage, what is left over carried to the next hit: rounded up on every hit, a beam's five small hits gave back a third)
}
function brHit(B, src, mv, frac, tgt, mon, ax, ay, A0, H) { // A0: the Pokemon that threw it (a shot keeps its thrower through a swap); H: (online) the numbers another player's machine worked out for a hit of theirs, { v, e, back }
  const A = A0 || src.poke; if (!A || !src.alive || !tgt.alive || tgt === src || tgt.cap || (tgt.wild && (!mon || src.wild)) || (src.wild && !mon)) return false; // wild Pokemon fight Pokemon, never trainers
  if ((src.room || null) !== (tgt.room || null)) return false; // walls between them
  if (tgt.rollT > 0 && !H && (!mon || src.wild || tgt.hum)) { if (B.t % 8 === 0) { const o = mon && tgt.poke ? tgt.poke : tgt; brTxt(B, o.x, o.y - 46, 'DODGE', '#8fd0ff', false, o.y); } return false; } // a roll saves the trainer, and since 1.67.0 their Pokemon from a wild one's attack (it is a step behind you, so a person could not get it out of the way of a wild shot), not from a rival's; since 1.73.0 yours from a rival's too (a bot nova had been 10% dodgeable, a cone 0%; bots keep the old rule)
  const D = tgt.poke, out = D && D.hp > 0;
  if (!tgt.wild && tgt.shieldT > B.t) { if (!(tgt.safeT > B.t)) { tgt.safeT = B.t + 30; const q = mon && tgt.poke ? tgt.poke : tgt; brTxt(B, q.x, q.y - 50, 'SAFE', '#ff8ab0', false, q.y); } return true; } // healing on a Pokemon Center mat
  if (RN && !H) { const g = rnGate(src, tgt); if (g) return g === 1 ? rnClaim(B, src, mv, frac, tgt, mon, ax, ay, A) : rnShow(B, src, tgt, mon); } // (online: a hit somebody else's machine decides)
  if (tgt.ride && tgt.ride.W) { if (src.wild) return false; return brMntHit(B, tgt, src, A, mv); } // (since 1.121.0 one of the island's rides takes the blow; wild ones leave it be)
  if (tgt.offT > B.t && !src.wild) return true; // (the rest of the blow that has just knocked them off one: nobody is hurt by it)
  if (tgt.ride) brDismount(B, tgt, 1); // any hit knocks a rider off
  if (!src.wild) src.fightT = B.t; if (!tgt.wild) tgt.fightT = B.t; if (!src.wild && !tgt.wild) src.pvpT = tgt.pvpT = B.t; // pvpT: a fight with another trainer (wild Pokemon do not count)
  if (mon) {
    if (!out || (!H && (D.z > 6 || (D.act && D.act.k === 'burrow'))) || D.evo) return false;
    if (tgt.wild) { D.nap = 0; if (!src.wild) brWildRile(B, tgt, src, 600); }
    if (D.guard > 0) { if (B.t % 6 === 0) brTxt(B, D.x, D.y - 42, 'BLOCKED', '#bfe6fa', false, D.y); brHitSnd(B, D, null, 'block', 20); return true; }
    const r = H || brDmg(A, mv, frac, D); if (r.e === 0) { brTxt(B, D.x, D.y - 42, 'NO EFFECT', '#c5cde4', false, D.y); return true; }
    const back = H ? H.back : brBack(D.x, D.y, D.fx, D.fy, ax, ay); let v = H ? H.v : Math.max(1, Math.round(r.v * (back ? 1.5 : 1) * (src.wild && !tgt.wild ? (src.raid ? brRaidDmg(src) : BR_WILD_DMG) : 1))); // a wild Pokemon hits a trainer's a little softer (a raid boss too, since 1.42.0)
    if (!tgt.wild && D.hp >= D.mhp * 0.9) v = Math.min(v, Math.max(1, Math.round(D.mhp * BR_ONE_HIT))); // since 1.42.0 nothing knocks a trainer's Pokemon out in one hit from (nearly) full HP: a 4x Water Gun or a raid boss's best did
    const hp0 = D.hp; D.hp = Math.max(0, D.hp - v); D.hit = 8; D.hurtT = 14; brKnock(tgt, D, A, mv, frac, ax, ay);
    if (!src.wild) { const si = src._i !== undefined ? src._i : (src._i = B.tr.indexOf(src)); if (tgt.wild) { tgt.dmg = tgt.dmg || {}; tgt.dmg[si] = (tgt.dmg[si] || 0) + v; tgt.dmgAll = (tgt.dmgAll || 0) + v; } else { tgt.hurtBy = tgt.hurtBy || {}; tgt.hurtBy[si] = B.t; } } // who has been hitting whom: raid catch-share and kill assists both read this
    brRaidDown(B, tgt);
    if (tgt.wild && !tgt.raid && !src.wild && ((D.hp <= 0 && hp0 > 1) || D.holdT > B.t)) { // a wild Pokemon holds on at 1 HP instead of fainting (and for a moment after), so weakening it never costs the catch: hit it again to knock it out
      D.hp = Math.max(1, D.hp); if (!(D.holdT > B.t)) { D.holdT = B.t + BR_HOLD_T; brHoldSay(B, D, src.self); } }
    if (D.hp <= 0 && D.held === 'band' && hp0 > 1 && Math.random() < 0.1) { D.hp = 1; brTxt(B, D.x, D.y - 68, 'HUNG ON!', '#ffd23f', true, D.y); if (tgt.self) B.feed.push({ msg: D.m.name + ' hung on using its Focus Band!', col: '#ffe08a', life: 180, dex: tgt.dex }); } // Focus Band
    if (D.st && D.st.k === 2 && D.st.t < BR_STT[2] - 60) D.st = null; // a hit wakes a sleeper
    if (D.act && D.act.k === 'hold' && v >= D.mhp * BR_HOLD_OFF) brUnhold(B, D, 'LET GO', true); // (since 1.122.0) a hard enough one makes it let go of whoever it holds
    brHitFx(B, A, mv, tgt, true, v, r.e, back, ax, ay); if (RN) rnHitOut(B, src, A, mv, tgt, true, v, r.e, back, ax, ay);
    if (!H && !(RN && src.net)) brDrain(A, mv, hp0 - D.hp); // (online its own machine does that: rnClaim, rnHitSeen)
    if (mv.ail && D.hp > 0 && Math.random() < mv.ch / 100) brStatus(B, D, mv.ail === 5 && mv.n === 'Toxic' ? 6 : mv.ail, src);
    if (mv.cf && D.hp > 0 && Math.random() * 100 < mv.cf) brConfuse(B, D, src);
    if (tgt.self) { B.shake = Math.min(14, B.shake + 3); padRumble(70, 0.15, 0.45); if (!src.wild || tgt.room || !brOnScr(B, A.x, A.y, 8)) brUnderAttack(B, A, src); } /* a wild one too when you can't see it (since 1.68.0): an arrow shows where it is */
    if (tgt.self && !src.wild && !B.tipOut && A.lv >= D.lv + 3 && D.hp > 0) { B.tipOut = 1; brTip(B, brName(src) + "'s " + A.m.name + ' is Lv ' + A.lv + ', well above yours. Run! ' + brKey(B, 'Space', 'A', 'DODGE') + ' rolls you out of its shots', 2, '', 240); } // (since 1.69.0) running at once got away 23 of 24 times; standing to fight, 5
    if (D.hp <= 0) brFaint(B, tgt, src);
    const qb = brBldAt(B.map, tgt.x, tgt.y, 26); if (qb) brBldHit(B, qb, Math.round(v * 0.5)); // collateral: walls catch half of what lands beside them
    return true;
  }
  if (tgt.self) brUnderAttack(B, A, src);
  if (out || tgt.sendT > 0) { tgt.stagT = 22; tgt.hit = 8; if (tgt.self || B.t % 5 === 0) brTxt(B, tgt.x, tgt.y - 48, 'STAGGER', '#ffe08a', false, tgt.y); brHitSnd(B, tgt, null, 'weak', 12); return true; } // (since 1.69.0 also while the next Pokemon is on its way: the 0.8 s gap cost a player about half the trainer's HP a match)
  const r = H || brDmg(A, mv, frac, null), back = H ? H.back : brBack(tgt.x, tgt.y, tgt.fx, tgt.fy, ax, ay), v = H ? H.v : Math.min(BR_TR_ONE, Math.max(1, Math.round(r.v * (back ? 1.5 : 1))));
  tgt.hp = Math.max(0, tgt.hp - v); tgt.hit = 10; tgt.stagT = 14; brHitFx(B, A, mv, tgt, false, v, 1, back, ax, ay); if (RN) rnHitOut(B, src, A, mv, tgt, false, v, 1, back, ax, ay);
  if (!src.wild) { const si = src._i !== undefined ? src._i : (src._i = B.tr.indexOf(src)); tgt.hurtBy = tgt.hurtBy || {}; tgt.hurtBy[si] = B.t; }
  if (tgt.self) { B.shake = Math.min(16, B.shake + 7); padRumble(130, 0.55, 0.5); }
  if (tgt.hp <= 0) brElim(B, tgt, src);
  return true;
}
function brHex(B, src, mv, o, mon, A, H) { // a status shot landing on o's Pokemon (mon), or on the trainer: the shot ends there (H: online, another player's machine says it landed)
  const D = o.poke; if (!o.wild && o.shieldT > B.t) return 2; // (2: on a bubble, no impact is drawn)
  if (RN && !H) { const g = rnGate(src, o); if (g) return g === 1 ? rnHexClaim(B, src, mv, o, mon, A) : true; }
  if (!src.wild) { src.fightT = B.t; if (!o.wild) src.pvpT = o.pvpT = B.t; } if (!o.wild) { o.fightT = B.t; if (o.ride) brDismount(B, o, 1); } else if (!src.wild) brWildRile(B, o, src, 600);
  if (mon && mv.n === 'Thunder Wave' && typeMul(mv.t, D.m) === 0) brTxt(B, D.x, D.y - 42, 'NO EFFECT', '#c5cde4', false, D.y); else if (mon && !(D.guard > 0)) { brStatus(B, D, mv.ail === 5 && mv.n === 'Toxic' ? 6 : mv.ail, src); if (mv.cf) brConfuse(B, D, src); if (mv.seed) brSeed(B, D, src); } else if (!mon && D && D.hp > 0) o.stagT = 22; if (!o.wild) { brHurtBy(B, o, src, A); if (RN && src !== o) rnNipOut(B, src, o, mon, 0, '', 3); } // (since 1.110.0 only Thunder Wave is stopped by type, as in the main games: Confuse Ray had never worked on a Normal type, nor Supersonic, Sing or Glare on a Ghost type)
  return true;
}
function brStatus(B, D, k, src) {
  if (!k || D.st || D.hp <= 0) return; const im = STIMM[k]; if (im && im.some(function (ty) { return D.m.ty.indexOf(ty) >= 0; })) return;
  D.st = { k: k, t: BR_STT[k], src: src }; brTxt(B, D.x, D.y - 56, STAT[k].n, STAT[k].c, true, D.y); if (brNear(B, D.x, D.y)) sfx('st' + k);
  if (k === 2 || k === 3) { D.cast = null; if (D.act && D.act.k !== 'air' && D.act.k !== 'leap' && D.act.k !== 'burrow') D.act = null; } // asleep or frozen: a move it was winding up never comes
}
function brConfuse(B, D, src) { // four seconds of confusion: its aim wanders and a third of its moves hurt itself instead; going back in its ball ends it. Then four seconds it can't be confused again
  if (D.hp <= 0 || D.conf > 0 || D.confNo > B.t) return; D.conf = BR_CONF_T; D.confNo = B.t + BR_CONF_T + BR_CONF_NO; brTxt(B, D.x, D.y - 56, 'CONFUSED', STAT_CNF.c, true, D.y); if (brNear(B, D.x, D.y)) sfx('conf');
}
function brConfFx(P, T) { // three little stars circling its head
  const g = P.big || 1, y = P.y - P.z - 40 * g; ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(48,20,70,.75)'; for (let k = 0; k < 3; k++) { const a = T * 0.12 + k * 2.094; ctx.fillStyle = k ? '#ffe08a' : '#ffffff'; ctx.globalAlpha = 0.65 + 0.35 * Math.sin(a); const x = P.x + Math.cos(a) * 12 * g, yy = y + Math.sin(a) * 4 * g; ctx.beginPath(); for (let j = 0; j < 8; j++) { const r = (j % 2 ? 1.8 : 4.4) * Math.sqrt(g), b = j * 0.785 - 1.571; ctx.lineTo(x + Math.cos(b) * r, yy + Math.sin(b) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.globalAlpha = 1; // (over a big raid bird's head too, outlined to read on any ground)
}
function brFaintSay(B, t, src, next) { const D = t.poke;
  if (t.self || (src && src.self) || brNear(B, D.x, D.y)) B.feed.push({ msg: t.self ? 'Your ' + D.m.name + (next ? ' fainted!' : ' fainted! You are exposed') : brName(t) + "'s " + D.m.name + ' fainted', col: t.self ? '#ff9a5a' : '#ffb060', life: 200, dex: t.dex }); // (a rival's faint far away is not news)
}
function brFaintFx(B, D) {
  if (brNear(B, D.x, D.y)) { cry(brVo(D), 0.8, 0.2); burstParts(D.m.ty[0], D.x, D.y - 14, 12); sfx('ko'); efkPlay('burst', D.x, D.y, { z: 20, life: 24 }); pfxPlay('spawn/poof', D.x, D.y + 2); }
}
function brFaint(B, t, src, boom) {
  if (t.wild) { brWildDown(B, t, src); return; }
  const D = t.poke, evoTo = D.evo && D.evo.to; D.hp = 0; D.ko = 0; /* (since 1.108.0 every faint starts its 45 s afresh: a count left from before a Revive or a Center had been cleared only at the next half second) */ D.faintT = 30; D.st = null; D.conf = 0; D.cast = null; D.act = null; D.z = 0; D.guard = D.haste = D.power = 0; D.evo = null; D.seed = D.grip = null;
  if (evoTo && evoTo < MGA) brEvoDone(B, t, D, evoTo); // knocked out mid-evolution (a status tick): it still evolves (not into its Mega form)
  const next = t.party.some(function (p) { return p.hp > 0; }) || !!brPenBest(t); if (next) t.sendT = BR_SEND_T; // (the pen's fighter counts: it swaps in)
  brFaintSay(B, t, src, next);
  if (src && src !== t && src.poke) brXp(B, src, brXpFor(D.lv, src.poke.lv)); // (since 1.68.0 as for a wild one, not half again: the bots took 37-55% of their EXP from each other's Pokémon, and a player who trained on wild ones fell 15 levels behind by 11:00)
  brFaintFx(B, D); if (RN) rnFaint(B, t, src, boom); if (D.m.base) brForm(D, false); // (a Mega form ends as it faints)
  if (t.self) { B.shake = 14; padRumble(280, 0.8, 0.4); }
  if (t.hum && src && src !== t && !src.wild) { brMercyGo(B, t, src);
    if (t.self && (B.tipMercy || 0) < 2) { B.tipMercy = (B.tipMercy || 0) + 1; brTip(B, 'Rivals hold fire for a few seconds after beating your Pokémon: run, and ' + brKey(B, 'roll (Space)', 'roll (A)', 'tap DODGE') + ' to get away', 2, '', 240); }
  }
}
function brIx(B, o) { return o._i !== undefined ? o._i : (o._i = B.tr.indexOf(o)); } // a trainer's place in the roster, by which the marks of who hurt whom are kept
function brMercyGo(B, t, src) { // (since 1.69.0) mercy: every rival that hurt you in the last 10 s holds fire on you for 5 s, unless you hit it. One lost fight sent the bench in one by one and then the trainer out: 22 of 29 wipes on a phone
  const mi = brIx(B, t); for (let k = 0; k < B.tr.length; k++) { const o = B.tr[k]; if (o === t || !o.alive || !(o === src || (t.hurtBy && t.hurtBy[k] > B.t - 600) || (t.dotBy && t.dotBy[k] > B.t - 600))) continue; (o.mc = o.mc || {})[mi] = [B.t + BR_MERCY_T, B.t + 75]; if (o.chase === t) o.chase = null; } /* (since 1.109.0 only your hits from 1.25 s on lift it: a shot of yours still in the air, 75 ticks at most, had counted as hitting back and ended the mercy at once) */
  t.hunt = src; t.huntT = B.t + BR_MERCY_T; // and no one else takes up the hunt meanwhile (while more than four are left)
}
function brMercy(B, t, o) { const i = brIx(B, o), m = t.mc && t.mc[i]; return !!m && m[0] > B.t && !(t.hurtBy && t.hurtBy[i] >= m[1]); } // is t holding fire on o?
function brHurtBy(B, tgt, src, A, dot) { // (since 1.99.0) a status move landing on a trainer or its Pokemon, or its poison biting, counts for the assist list as brHit's hits do; one landing on yours raises UNDER ATTACK (A: the Pokemon that threw it)
  if (!src.wild) { const si = src._i !== undefined ? src._i : (src._i = B.tr.indexOf(src)); const H = dot ? (tgt.dotBy = tgt.dotBy || {}) : (tgt.hurtBy = tgt.hurtBy || {}); H[si] = B.t; } // (since 1.107.0) a poison or burn tick (dot) goes in its own mark: it counts for assists and mercy, but the bots do not read it as a fresh hit, so it ends no mercy and lifts no one-hunter cap
  if (tgt.self && A && (!src.wild || tgt.room || !brOnScr(B, A.x, A.y, 8))) brUnderAttack(B, A, src);
}
function brOutSay(B, t, src, storm, L) { // that t is out, and by whom, in the feed (L: who helped)
  const who = src && src !== t ? brName(src) : null, asN = L.length ? ' (assist: ' + L.map(brName).join(', ') + ')' : '';
  B.feed.push({ msg: storm ? (t.self ? 'The storm got you' : brName(t) + ' lost to the storm') + asN : t.self ? (who ? who + ' eliminated you' : 'You were eliminated') + asN : (who ? who + ' eliminated ' + brName(t) : brName(t) + ' was eliminated') + asN, col: t.self ? '#ff6060' : storm ? '#c98fff' : src && src.self ? '#ffd23f' : '#8fd0ff', life: 240, dex: t.dex });
}
function brElim(B, t, src, storm) { // storm: lost to the storm (since 1.99.0 that comes here too)
  if (t.self) { B.wp = null; padRumble(450, 1, 0.7); } // (since 1.50.0) your waypoint goes when you are out
  t.hp = 0; t.alive = false; t.elimT = 45; t.rollT = 0; t.ride = null; if (t.poke) { t.poke.cast = null; t.poke.act = null; t.poke.z = 0; }
  const L = [];
  if (t.hurtBy || t.dotBy) { const HB = Object.assign({}, t.dotBy || {}); if (t.hurtBy) for (const k in t.hurtBy) HB[k] = Math.max(HB[k] === undefined ? -1e9 : HB[k], t.hurtBy[k]); for (const k in HB) { const o = B.tr[+k]; if (o && o !== src && o.alive && B.t - HB[k] < 900) L.push(o); } } // anyone who hurt them in the last 15 s, a hit or their poison, shares the credit
  brOutSay(B, t, src, storm, L);
  if (src && src !== t) { src.kills = (src.kills || 0) + 1; if (src.poke) brXp(B, src, brXpFor(t.poke ? t.poke.lv : 10, src.poke.lv) * 1.25); } // (since 1.68.0: was twice)
  const it = brGone(B, t, src); if (RN) rnElim(B, t, src, storm, L, it);
  if (brNear(B, t.x, t.y)) sfx('ko');
}
function brMonMove(M, P, dx, dy) { // Pokemon stop at water and walls: whole feet clear, in small steps so a lunge cannot hop a hedge
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4));
  for (let i = 0; i < n; i++) { const nx = P.x + dx / n, ny = P.y + dy / n; if (!islFree(M, nx, ny)) return false; P.x = nx; P.y = ny; }
  return true;
}
function brIn(x, y, r, a, half, px, py) { const dx = px - x, dy = py - y, d2 = dx * dx + dy * dy; if (d2 > r * r) return false; if (!half || d2 < 144) return true; let da = Math.atan2(dy, dx) - a; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; return Math.abs(da) <= half; }
function brFlatD(B, dx, dy) { const a = B.sa || 0, c = Math.cos(a), s = Math.sin(a); return Math.hypot(c * dx - s * dy, (s * dx + c * dy) / 0.66); } // how far out that is in a ring lying flat on your screen, 0.66 as tall as wide (since 1.122.0 level with the screen when the camera is turned)
function brArea(B, t, mv, frac, x, y, r, a, half) { // every rival Pokemon and trainer inside a circle, or inside a wedge of it when half > 0
  const P = t.poke, M = B.map; let n = 0; if (B.gz.length) { const u = half ? r * 0.5 : 0; brGzDouse(B, t, mv.t, x + Math.cos(a) * u, y + Math.sin(a) * u, half ? r * 0.5 : r); }
  for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (o === t || !o.alive || o.cap || (o.wild && t.wild)) continue; const D = o.poke, up = D && D.hp > 0, el = !half && o.self; /* (since 1.73.0 a ring finds you, and your Pokemon, in the 0.66-tall ellipse it is drawn as, not a circle: 23% of ring hits had landed past the drawn edge, up to 66 px on a phone; your own rings keep the wider circle) */
    if (up && brIn(x, y, r + BR_PR, a, half, el ? x + brFlatD(B, D.x - x, D.y - brLy(o) - y) : D.x, el ? y : D.y - brLy(o)) && brLos(M, x, y - 12, D.x, D.y - 12) && brHit(B, t, mv, frac, o, true, P.x, P.y)) { n++; if (brNear(B, D.x, D.y)) brImp({ ty: mv.t, x: D.x, y: D.y - 14, vx: D.x - P.x, vy: D.y - P.y, big: true, pw: mv.p, hit: true, d: P.dex, mn: mv.n, br: 1, ar: mv.k !== 'melee' && mv.k !== 'flurry' && (mv.k !== 'rage' || !!mv.ring) }); }
    if (up && D.hp <= 0) continue; // the blow that knocked the Pokemon out does not carry on into its trainer
    if (brIn(x, y, r + BR_TR, a, half, el ? x + brFlatD(B, o.x - x, o.y - brLy(o) - y) : o.x, el ? y : o.y - brLy(o)) && brLos(M, x, y - 12, o.x, o.y - 14) && brHit(B, t, mv, frac, o, false, P.x, P.y)) n++; } // walls, trees and rocks block a blast as they block a shot
  return n;
}
// a blow landing in the Battle Royale: a crossover fighter's own (pixelfx), or the Pokémon kind
function brImp(e) { if (e.big && e.pw >= 90 && e.hit !== false) gsAdd(e.x, (e.y || 0) + 14, 64, 2.5); if (xImpact(e) || dfxImpact(e)) impSnd(e); else impactFx(e); const y = (e.y || 0) + 14; if (WV.src && wvAt(e.x, y)) { wvPush(e.x, y, e.big ? 14 : 9, e.big ? -1 : -0.55); emit('water', e.x, y, 2, e.big ? 8 : 4, { spd: 1.4, up: 3.2, life: 22, s: 3, c: '#e6f6ff' }); } } // (on the water: a splash, and a ring that runs out from it)
const BR_CUT_T = 10; // how long after the dart in a close blow still meets a shot
function brCut(B, p) { // (since 1.113.0) has your Pokemon's close blow met this shot? Any but your own. Only yours cuts: rivals', which swing at you and not at shots, had knocked down one of yours every 50 s or so by luck
  const t = B.self, P = t.poke; if (!t.alive || t === p.own || !P || !(P.cutT > 0) || P.hp <= 0) return false; const dx = p.x - P.x, dy = p.y - (P.y - 12), d = Math.hypot(dx, dy); if (d > P.cutR + p.r) return false;
  let da = Math.abs(Math.atan2(dy, dx) - P.cutA) % 6.2832; if (da > Math.PI) da = 6.2832 - da; if (da > 1.3 && d > 22) return false; // (in front of it, or right on top of it)
  B.fx.push({ k: 'cut', x: p.x, y: p.y, a: Math.atan2(p.vy, p.vx) + 1.57, c: p.c, life: 12, max: 12 }); emit('spark', p.x, p.y, 2, 7, { spd: 2.6, up: 1.4, life: 16, s: 3, c: p.c }); if (!(P.cutTx > B.t)) { P.cutTx = B.t + 20; brTxt(B, p.x, p.y - 14, 'CUT!', '#ffe08a', true, p.y); } brHitSnd(B, P, null, 'block', 6); padRumble(50, 0.2, 0.3); return true; }
function brStrike(B, t, mv, frac) { // a close blow in an arc in front of the Pokemon
  const P = t.poke, a = Math.atan2(P.fy, P.fx), r = mv.q.range || 58;
  const n = brArea(B, t, mv, frac, P.x + P.fx * 8, P.y + P.fy * 8, r, a, 1.15); if (n && mv.p >= 80) brScar(B, 'crack', P.x + P.fx * r * 0.7, P.y + P.fy * r * 0.7, 22); // (a hard blow that lands cracks the ground: since 1.112.0)
  if (brNear(B, P.x, P.y)) { B.fx.push({ k: 'slash', x: P.x + P.fx * 14, y: P.y - 12 + P.fy * 10, a: a, r: r, c: TCOL[mv.t], life: 10, max: 10, d: P.dex, n: mv.n, ty: mv.t, fl: frac < 1 }); brMvSnd('swing', mv); }
  return n;
}
function brCast(B, t, mi, ax, ay) { // start a move: a short wind-up, then brFire
  const P = t.poke; if (t.self && P && P.act && P.act.k === 'hold' && P.hp > 0 && !(P.gcd > 0) && !(P.cds[mi] > 0) && P.mv[mi] !== undefined) brUnhold(B, P, 'LET GO', true); // (since 1.122.0) yours lets go of the one it holds to use another move
  if (!t.alive || !P || P.hp <= 0 || P.cast || P.act || P.evo || P.gcd > 0 || P.cds[mi] > 0) return false;
  if (t.ride) { if (t.self && !(t.rideMsgT > B.t)) { t.rideMsgT = B.t + 60; brTxt(B, t.x, t.y - 66 - brRideLift(t), 'Get down to attack (' + brKey(B, 'M', 'D-pad left', 'GET DOWN') + ')', '#c5cde4', false, t.y); } return false; } // (a Pokemon carrying you cannot attack)
  if (P.st && (P.st.k === 2 || P.st.k === 3)) return false;
  const id = P.mv[mi]; if (id === undefined) return false; if (!t.wild) { t.shieldT = 0; if (t.pcT > 0) { t.pcT = 0; t.pcNo = B.t + 120; } } // attacking from the mat ends its protection and stops the heal
  if (P.conf > 0) { if (Math.random() < 0.33) { const v = Math.max(1, Math.round(((2 * P.lv / 5 + 2) * 40 * P.atk / P.def / 50 + 2) * BR_DMGX)); P.hp = Math.max(t.wild && !t.raid ? 1 : 0, P.hp - v); /* (a wild one keeps 1 HP, so it can still be caught: since 1.99.0) */ P.hit = 8; P.cds[mi] = BRM[id].q.cd; P.gcd = P.gcd0 = 40; brTxt(B, P.x, P.y - 36, String(v), STAT_CNF.c, false, P.y); brTxt(B, P.x, P.y - 54, 'IT HURT ITSELF!', STAT_CNF.c, !!t.self, P.y); if (RN) rnNipOut(B, null, t, true, v, STAT_CNF.c, 2); if (P.hp <= 0) brFaint(B, t, null); return true; } // confused: a third of the time it hits itself
    const a = Math.atan2(ay - P.y, ax - P.x) + (Math.random() * 2 - 1) * 0.55, r = Math.hypot(ax - P.x, ay - P.y); ax = P.x + Math.cos(a) * r; ay = P.y + Math.sin(a) * r; } // and its aim wanders
  const mv = BRM[id], q = mv.q, dx = ax - P.x, dy = ay - (P.y - 12), d = Math.hypot(dx, dy) || 1, w = mv.chg ? mv.chg + (mv.boom && t.wild ? 15 : 0) : Math.max(t.wild ? (t.raid ? (mv.k === 'beam' || mv.k === 'cone' || mv.k === 'nova' ? 36 : 24) : 20) : !t.self && brScrAny(B, P.x, P.y - 12, -40) ? 21 : 3, Math.round(q.wind * 0.75)); // a wild Pokémon winds up for at least 1/3 s, so a person who sees the mark has time to roll, and a raid boss 0.4 s (0.6 s for a beam, a cone or a blast), shown on the ground by brTell (since 1.67.0: it had been 1/10 s, too quick to step aside from); since 1.73.0 another trainer's Pokémon on your screen too (21: the count starts on the tick it is cast, so it lands at 1/3 s as a wild one's does), marked the same: theirs had landed in 83 ms, 97% of their hits on you under 1/3 s, and 2% of close blows could be dodged
  if (dx || dy) { P.fx = dx / d; P.fy = dy / d; } if (mv.z !== 'smoke') { t.showT = B.t + BR_SM_SHOW; if (t.self) brNote(B, mv); } P.aimT = 40; P.cds[mi] = q.cd; if (P.held === 'claw' && Math.random() < 0.2) { P.cds[mi] = q.cd / 2; if (brNear(B, P.x, P.y)) brTxt(B, P.x, P.y - 50, 'QUICK CLAW!', '#ffe08a', false, P.y); } P.gcd = P.gcd0 = w + 30 + (mv.rest || 0); // a beat of recovery after every move, so a kit can't be dumped in one go
  const C = P.cast = { mi: mi, mv: mv, t: w, t0: w, ax: ax, ay: ay, lx: 0, ly: 0, f: brCastF(B, t, P, mv), cnf: P.conf > 0 };
  if (mv.k === 'melee' || mv.k === 'flurry' || mv.k === 'hold') { const s = Math.max(0, Math.min(d - 30, 100)) / w; C.lx = dx / d * s; C.ly = dy / d * s; if (t.self) { P.cutT = w + BR_CUT_T + (mv.k === 'flurry' ? q.gap * (q.hits - 1) : 0); P.cutA = Math.atan2(dy, dx); P.cutR = (q.range || 58) + 8; } } // dart in to strike (since 1.113.0 your blow knocks shots out of its way from the start of the dart: brCut)
  if (brNear(B, P.x, P.y)) brCastFx(B, t, C);
  if (RN) rnCast(B, t, C, id);
  return true;
}
function brFol(P) { return function () { return P.hp > 0 ? { x: P.x, y: P.y - P.z } : null; }; } // a Battle Royale Pokémon, for an effect to follow
function brFire(B, t, C) {
  const P = t.poke, M = B.map, mv = C.mv, q = mv.q, k = mv.k, near = brNear(B, P.x, P.y);
  const dx = C.ax - P.x, dy = C.ay - (P.y - 12), d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, a = Math.atan2(uy, ux);
  if (dx || dy) { P.fx = ux; P.fy = uy; } P.aimT = 40; P.fireT = 14; P.fireK = k; if (mv.n === 'Rapid Spin') { P.seed = null; const g = brGripped(P); if (g) brUnhold(B, g.P, 'SPUN FREE!'); } if (mv.rest) P.restT = B.t + 30 + mv.rest; const mc = near && !mv.chg && dfxCast(mv, P.x, P.y, a, brFol(P), -12, P.dex); // (mc: its Mystery Dungeon look played)
  if (k === 'shot' || k === 'hex' || k === 'multi') {
    const n = k === 'multi' ? q.count : 1; let hm = null;
    if (mv.hm) { let bd = 160 * 160; for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (o === t || !o.alive || o.cap || (o.wild && t.wild) || brHid(B, o, P.x, P.y)) continue; const p = brTgtPt(o), e2 = (p.x - C.ax) * (p.x - C.ax) + (p.y - C.ay) * (p.y - C.ay); if (e2 < bd) { bd = e2; hm = o; } } } // never-miss moves curve onto whoever you pointed at
    for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * 0.16; B.proj.push({ t0: B.t, x: P.x + Math.cos(b) * 16, y: P.y - 12 + Math.sin(b) * 16, vx: Math.cos(b) * q.spd, vy: Math.sin(b) * q.spd, r: q.r, life: q.life, mv: mv, own: t, frac: k === 'multi' ? 0.45 : 1, hex: k === 'hex', c: k === 'hex' && STAT[mv.ail] ? STAT[mv.ail].c : k === 'hex' && mv.cf ? STAT_CNF.c : TCOL[mv.t], small: k === 'multi', hm: hm, d: P.dex, P: P }); }
    if (near) brMvSnd(k === 'multi' ? 'pew' : 'shot', mv);
  } else if (k === 'melee') { const n = brStrike(B, t, mv, C.f || 1); if (mv.fc && !t.net) { if (n) { P.fcN = Math.min(2, (P.fcT > B.t ? P.fcN : 0) + 1); P.fcT = B.t + 240; } else P.fcN = P.fcT = 0; } }
  else if (k === 'flurry') P.act = { k: 'flurry', mv: mv, n: q.hits, gap: q.gap, t: 0 };
  else if (k === 'dash') { P.act = { k: 'dash', mv: mv, t: q.t, ux: ux, uy: uy, sp: q.spd, hit: [], hitT: [], x0: P.x, y0: P.y }; if (near) brMvSnd('dash', mv); }
  else if (k === 'beam') { P.act = { k: 'beam', mv: mv, t: q.dur, dur: q.dur, every: q.every, ux: ux, uy: uy, len: q.len, w: q.w, ex: P.x, ey: P.y - 12 }; if (near) brMvSnd('beam', mv); }
  else if (k === 'cone') { brArea(B, t, mv, 1, P.x, P.y, q.range, a, q.half); if (near) { const o = { ty: mv.t, x: P.x, y: P.y - 4, a: a, r: q.range, h: q.half, d: P.dex, mn: mv.n }; if (!xSpray(o) && !dfxSpray(o)) sprayFx(o); brMvSnd('swing', mv); brScar(B, scarKind(mv.t), P.x + ux * q.range * 0.6, P.y + uy * q.range * 0.6, 32); } }
  else if (k === 'nova') { brArea(B, t, mv, C.f || 1, P.x, P.y, q.r, 0, 0); if (near) { const o = { ty: mv.t, x: P.x, y: P.y, r: q.r, d: P.dex, k: k, mn: mv.n }; if (!xNova(o) && !dfxNova(o)) novaFx(o); if (mv.boom && mfxOn() && MFX[mv.n]) dfxScatter(MFX[mv.n].x, P.x, P.y - 10, q.r); if (!(mv.boom && msndPlay(mv.n, 'cast'))) brMvSnd('boom', mv); brScarHit(B, mv, P.x, P.y, q.r * 0.5); gsAdd(P.x, P.y, q.r * 1.25 + 24, mv.boom ? 5.5 : mv.t === T_GROUND || mv.t === T_ROCK ? 4 * clamp(C.f || 1, 0.5, 1.5) : 3); } if (t.self) B.shake = Math.min(14, B.shake + 5); if (mv.boom) brBlewUp(B, t); }
  else if (k === 'air' || k === 'leap' || k === 'burrow') { // jump, fly or tunnel to the spot you pointed at, then come down in a blast
    const L = brLandPt(B, t, k, q, C.ax, C.ay), x1 = L.x, y1 = L.y; // (since 1.103.0 the rule is shared with the foe's ring in brTell, so the ring is where it comes down)
    P.act = { k: k, mv: mv, t: 0, T: k === 'leap' ? 24 : k === 'air' ? 50 : 44, x0: P.x, y0: P.y, x1: x1, y1: y1, r: q.r }; if (near) brMvSnd(k === 'burrow' ? 'dig' : 'dash', mv);
  } else if (k === 'zone') brGzNew(B, t, mv, C.ax, C.ay); // (since 1.122.0: see BRM)
  else if (k === 'hold') brGrab(B, t, mv);
  else if (k === 'rage') P.act = { k: 'rage', mv: mv, n: q.n, t: 0, ux: ux, uy: uy, go: clamp(d - 22, 0, BR_RAGE_GO), bT: -99 };
  else if (k === 'roll') { P.act = { k: 'roll', mv: mv, n: 0, t: 0, ux: ux, uy: uy, hit: [], hitT: [], got: 0 }; if (near) { brMvSnd('dash', mv); brRlArt(P, P.act); } }
  else if (k === 'heal') { const rest = mv.n === 'Rest'; if (!t.net) { P.hp = rest ? P.mhp : Math.min(P.mhp, P.hp + Math.round(P.mhp * 0.5)); if (rest) P.st = { k: 2, t: BR_STT[2], src: null }; } brTxt(B, P.x, P.y - 46, 'HEALED', '#6ae08a', true, P.y); if (near && !xBuff(k, P.dex, mv.t, P.x, P.y, brFol(P), pfxBrActor(B, P)) && !mc) emit('magic', P.x, P.y + 2, 4, 26, { spd: 0.8, up: 1.6, life: 30, s: 4, jx: 30, jy: 14, ty: 11 }); }
  else if (k === 'guard') { P.guard = q.t; brTxt(B, P.x, P.y - 46, 'PROTECT', '#bfe6fa', false, P.y); }
  else if (k === 'haste') { P.haste = Math.max(P.haste || 0, q.t); brTxt(B, P.x, P.y - 46, 'SPEED UP', '#8fd0ff', false, P.y); if (near && !mc) emit('wind', P.x, P.y, 10, 14, { spd: 3, life: 12 }); }
  else { P.power = Math.max(P.power || 0, q.t); brTxt(B, P.x, P.y - 46, 'POWER UP', '#ff9a5a', false, P.y); if (near && !xBuff('power', P.dex, mv.t, P.x, P.y, brFol(P), pfxBrActor(B, P)) && !mc) emit('fire', P.x, P.y, 6, 16, { spd: 1.2, up: 1.4, life: 22, s: 4, ty: 9 }); }
}
function brAct(B, t) { // a move that plays out over several ticks
  const P = t.poke, A = P.act, M = B.map, near = brNear(B, P.x, P.y);
  if (A.k === 'hold') brHoldAct(B, t, P, A); else if (A.k === 'rage') brRageAct(B, t, P, A); else if (A.k === 'roll') brRlAct(B, t, P, A);
  else if (A.k === 'flurry') { if (A.t % A.gap === 0) { brMonMove(M, P, P.fx * 5, P.fy * 5); brStrike(B, t, A.mv, 0.45); if (--A.n <= 0) P.act = null; } A.t++; }
  else if (A.k === 'dash') {
    let stop = false; for (let s = 0; s < 3 && !stop; s++) if (!brMonMove(M, P, A.ux * A.sp / 3, A.uy * A.sp / 3)) stop = true; if (B.gz.length) brGzDouse(B, t, A.mv.t, P.x, P.y, 14);
    for (let i = 0; i < B.all.length && !stop; i++) { const o = B.all[i]; if (o === t || !o.alive || o.cap || (o.wild && t.wild)) continue; const D = o.poke, ly = brLy(o), bx = P.x - A.ux * 30, by = P.y - A.uy * 30; // (since 1.102.0 a flier is met up where it is drawn, as by every other hit: a dash from the side had passed under it)
      if (D && D.hp > 0 && A.hit.indexOf(o) < 0 && (D.x - P.x) * (D.x - P.x) + (D.y - ly - P.y) * (D.y - ly - P.y) < 26 * 26 && brHit(B, t, A.mv, 1, o, true, bx, by)) { A.hit.push(o); stop = true; if (brNear(B, D.x, D.y)) brImp({ ty: A.mv.t, x: D.x, y: D.y - 14 - ly, vx: A.ux, vy: A.uy, big: true, pw: A.mv.p, d: P.dex, mn: A.mv.n, br: 1 }); if (t.self || o.self) B.shake = Math.min(14, B.shake + 5); }
      else if (A.hitT.indexOf(o) < 0 && (o.x - P.x) * (o.x - P.x) + (o.y - ly - P.y) * (o.y - ly - P.y) < 22 * 22 && brHit(B, t, A.mv, 1, o, false, bx, by)) A.hitT.push(o); }
    if (near && B.t % 2 === 0) emit('dust', P.x, P.y, 2, 1, { spd: 0.6, life: 16, s: 4 });
    if (stop || --A.t <= 0) { P.act = null; if (near && Math.hypot(P.x - A.x0, P.y - A.y0) > 50) brScar(B, 'trail', A.x0, A.y0, 8, { x2: P.x, y2: P.y, ty: A.mv.t }); }
  } else if (A.k === 'beam') {
    const sx = P.x + A.ux * 12, sy = P.y - 12 + A.uy * 12; let ex = sx, ey = sy, hitO = null, hitMon = false;
    for (let d = 8; d <= A.len && !hitO; d += 8) { ex = sx + A.ux * d; ey = sy + A.uy * d; if (islSol(M, ex, ey + 12) === 2) break; if (B.gz.length && d % 40 === 0) brGzDouse(B, t, A.mv.t, ex, ey + 12, A.w);
      for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (o === t || !o.alive || o.cap || (o.wild && t.wild)) continue; const D = o.poke, rm = BR_PR + A.w * 0.5, rt = BR_TR + A.w * 0.4, ly = brLy(o);
        if (D && D.hp > 0 && D.z < 6 && !(D.act && D.act.k === 'burrow') && (D.x - ex) * (D.x - ex) + (D.y - 12 - ly - ey) * (D.y - 12 - ly - ey) < rm * rm) { hitO = o; hitMon = true; break; }
        if (!o.wild && !t.wild && o.rollT <= 0 && (o.x - ex) * (o.x - ex) + (o.y - 14 - ly - ey) * (o.y - 14 - ly - ey) < rt * rt) { hitO = o; break; } } }
    A.ex = ex; A.ey = ey;
    if (hitO && (A.dur - A.t) % A.every === 0) brHit(B, t, A.mv, A.every / A.dur, hitO, hitMon, P.x, P.y);
    if (--A.t <= 0) { P.act = null; if (near) brScar(B, scarKind(A.mv.t), ex, ey + 12, 24); if (near && A.mv.rest) brTxt(B, P.x, P.y - 52, 'MUST RECHARGE', '#aeb8d4', !!t.self, P.y); }
  } else { // air, leap, burrow
    A.t++; const k = Math.min(1, A.t / A.T), e = k * k * (3 - 2 * k);
    P.x = A.x0 + (A.x1 - A.x0) * e; P.y = A.y0 + (A.y1 - A.y0) * e; P.z = A.k === 'burrow' ? 0 : Math.sin(k * Math.PI) * (A.k === 'air' ? 90 : 38);
    if (A.k === 'burrow' && near && B.t % 3 === 0) emit('dust', P.x, P.y, 2, 2, { spd: 1, life: 18, s: 5 });
    if (A.t >= A.T) { P.z = 0; P.act = null; brArea(B, t, A.mv, 1, P.x, P.y, A.r, 0, 0); if (near) { const o = { ty: A.mv.t, x: P.x, y: P.y, r: A.r, d: P.dex, k: A.k, mn: A.mv.n }; if (!xNova(o) && !dfxNova(o)) novaFx(o); brMvSnd('heavy', A.mv); brScarHit(B, A.mv, P.x, P.y, A.r * 0.55); gsAdd(P.x, P.y, A.r * 1.3 + 30, 4.5); } if (t.self) B.shake = Math.min(16, B.shake + 6); }
  }
}
function brMonTick(B, t) { // timers, status, wind-up and moves for one trainer's Pokemon
  const P = t.poke, M = B.map;
  if (P.hit > 0) P.hit--; if (P.hurtT > 0) P.hurtT--; if (P.faintT > 0) P.faintT--; if (P.aimT > 0) P.aimT--; if (P.fireT > 0) P.fireT--; if (P.gcd > 0) P.gcd--;
  if (P.cutT > 0) P.cutT--; if (P.kT > 0) { P.kT--; brMonMove(M, P, P.kx * 0.4, P.ky * 0.4); P.kx *= 0.6; P.ky *= 0.6; if (!P.kT) P.kx = P.ky = 0; } // knocked back (brHit)
  if (P.hp <= 0) return;
  const rate = (P.st && P.st.k === 1 ? 0.6 : 1) * (P.vit ? 1 + 0.06 * P.vit[5] : 1); for (let i = 0; i < 4; i++) if (P.cds[i] > 0) P.cds[i] = Math.max(0, P.cds[i] - rate); // paralysis slows recharge
  if (P.guard > 0) P.guard--; if (P.haste > 0) P.haste--; if (P.power > 0) P.power--; if (P.conf > 0 && !--P.conf && P.hp > 0 && brNear(B, P.x, P.y)) brTxt(B, P.x, P.y - 56, 'SNAPPED OUT OF IT!', STAT_CNF.c, !!t.self, P.y);
  if (P.evo) { P.moving = false; if (++P.evo.t >= P.evo.T) brEvoDone(B, t, P, P.evo.to); return; } if (P.mgT > 0 && !--P.mgT) brMgEnd(B, t, P);
  if (P.st) { const s = P.st; s.t--;
    if ((s.k === 4 || s.k === 5) && s.t > 0 && s.t % 120 === 0) { const v = Math.max(1, Math.round(P.mhp / (P.hpx || 1) / (s.k === 4 ? 16 : 20))); P.hp = Math.max(t.wild && !t.raid ? 1 : 0, P.hp - v); P.hit = 6; brTxt(B, P.x, P.y - 36, String(v), STAT[s.k].c, false, P.y); if (RN) rnNipOut(B, s.src, t, true, v, STAT[s.k].c, 0); if (s.src && !s.src.wild && !t.wild) brHurtBy(B, t, s.src, null, true); if (P.hp <= 0) { brFaint(B, t, s.src); return; } } // (poison and burn leave a wild Pokemon at 1 HP: ready to catch)
    else if (s.k === 6 && s.t > 0 && s.t % 120 === 0) { s.n = Math.min(8, (s.n || 0) + 1); const v = Math.max(1, Math.round(P.mhp / (P.hpx || 1) / 16 * s.n)); P.hp = Math.max(t.wild && !t.raid ? 1 : 0, P.hp - v); P.hit = 6; brTxt(B, P.x, P.y - 36, String(v), STAT[6].c, false, P.y); if (RN) rnNipOut(B, s.src, t, true, v, STAT[6].c, 0); if (s.src && !s.src.wild && !t.wild) brHurtBy(B, t, s.src, null, true); if (P.hp <= 0) { brFaint(B, t, s.src); return; } } // badly poisoned: every tick bites deeper, up to half its HP each time
    if (s.t <= 0) P.st = null; }
  if (P.held) brHeldTick(B, t, P);
  if (P.seed) { brSeedTick(B, t, P); if (P.hp <= 0) return; }
  if (P.cast && P.st && (P.st.k === 2 || P.st.k === 3)) P.cast = null; // fell asleep or froze mid wind-up
  if (P.cast) { const C = P.cast; if (C.mv.chg) brChg(B, t, P, C); if (C.lx || C.ly) brMonMove(M, P, C.lx, C.ly); if (--C.t <= 0) { P.cast = null; brFire(B, t, C); } }
  if (P.act) { t.showT = B.t + BR_SM_SHOW; brAct(B, t); }
}
function brUnderHud(B, x, y) { // (since 1.73.0) is this spot of the island under the HUD on your screen: a panel drawn last frame (B.uiP, the tap targets, and B.covP, the rest) or a touch control
  const S = brW2S(B, x, y), sx = S.x, sy = S.y;
  const L = (B.uiP || []).concat(B.covP || []); for (let i = 0; i < L.length; i++) { const u = L[i]; if (u.w >= vw * 0.8 || u.h >= vh * 0.8) continue; if (sx >= u.x && sx <= u.x + u.w && sy >= u.y && sy <= u.y + u.h) return true; } // (not a backdrop over the whole screen)
  if (!B.touch) return false;
  if (!(B.hudDomT > B.t - 60)) { B.hudDomT = B.t; B.hudDom = []; ['pz', 'stick', 'btns'].forEach(function (id) { const e = $(id), q = e && e.getBoundingClientRect(); if (q && q.width > 0 && q.height > 0) B.hudDom.push(q); }); } // (the stick and the buttons, measured once a second)
  for (let i = 0; i < B.hudDom.length; i++) { const q = B.hudDom[i]; if (sx >= q.left && sx <= q.right && sy >= q.top && sy <= q.bottom) return true; }
  return false;
}
function brBotFight(B, t, foe) { // pick the best move for the range and fire it, aimed with a little lead and a little error
  const P = t.poke; if (!P || P.hp <= 0 || P.cast || P.act || P.gcd > 0 || (P.st && (P.st.k === 2 || P.st.k === 3))) return;
  if (foe.hum && !brSeen(B, foe, P.x, P.y - 12, 4)) return; // nothing, wild or trainer, opens fire on you from off your screen (since 1.68.0: on a phone, 1 hit in 11 had), nor since 1.73.0 from under the HUD, where its wind-up and mark are hidden (2-3% of the casts at you had been); since 1.103.0 indoors too, where a Gym is wider than a phone's view
  if (foe.hum && !t.wild) { if (!(B.t - (t.meT || -1e9) < 180)) t.meW = B.t + BR_TWARN; t.meT = B.t; if (t.meW > B.t) return; } // (since 1.69.0) a rival turning on you shows a red '!' first, as a wild one does: 1 first shot in 7 came within 0.5 s of it coming on screen
  const tp = brTgtPt(foe), D = foe.poke && foe.poke.hp > 0 ? foe.poke : null, dd = Math.hypot(tp.x - P.x, tp.y - (P.y - 12));
  let best = -1, bs = 0, los = -1; const far = !foe.hum && !brScrAny(B, P.x, P.y - 12, -40); // (since 1.103.0) off your screen, so not drawn, with no mark and a short wind-up
  const seen = function () { if (los < 0) los = brLos(B.map, P.x, P.y - 12, tp.x, tp.y) ? 1 : 0; return los === 1; };
  for (let i = 0; i < 4; i++) { if (P.cds[i] > 0) continue; const id = P.mv[i]; if (id === undefined) continue; const mv = BRM[id], q = mv.q, k = mv.k; let ok = false, s = 0;
    if (mv.boom) { ok = brBoomWant(t, foe, D, dd, mv) && seen(); s = 1000; }
    else if (k === 'shot' || k === 'multi') ok = dd < q.spd * q.life * 0.8 && seen();
    else if (mv.seed) { ok = D && !D.seed && D.m.ty.indexOf(T_GRASS) < 0 && dd < q.spd * q.life * 0.7 && seen(); s = 60; }
    else if (k === 'hex') { const im = STIMM[mv.ail]; ok = D && (mv.ail ? !D.st : !(D.conf > 0) && !(D.confNo > B.t)) && (mv.n !== 'Thunder Wave' || typeMul(mv.t, D.m) > 0) && dd < q.spd * q.life * 0.7 && !(im && im.some(function (ty) { return D.m.ty.indexOf(ty) >= 0; })) && seen(); s = 55; } // (since 1.110.0 type stops only Thunder Wave, as for your own casts)
    else if (k === 'beam') ok = dd < q.len * 0.9 && seen();
    else if (k === 'melee' || k === 'flurry') ok = dd < 118;
    else if (k === 'hold') { ok = D && !foe.raid && dd < 118 && !brGripped(D) && typeMul(mv.t, D.m) > 0; s = 62; }
    else if (k === 'rage') ok = dd < (mv.ring || 130);
    else if (k === 'zone') { s = brGzWant(B, t, foe, D, mv, dd); ok = s > 0 && (mv.z === 'smoke' || seen()); }
    else if (k === 'dash') ok = dd < q.spd * q.t + 16;
    else if (k === 'roll') ok = dd < q.spd * q.t + 10;
    else if (k === 'cone') ok = dd < q.range * 0.9;
    else if (k === 'nova') ok = dd < q.r * 0.85;
    else if (k === 'air' || k === 'leap' || k === 'burrow') ok = dd < 250;
    else if (k === 'heal') { ok = P.hp < P.mhp * 0.45; s = 200; }
    else if (k === 'guard') { ok = dd < 220 && P.hp < P.mhp * 0.7 && Math.random() < 0.3; s = 45; }
    else if (k === 'haste') { ok = !P.haste; s = 50; }
    else { ok = !P.power && dd < 360; s = 70; }
    if (!ok || (far && (k === 'beam' || k === 'cone' || k === 'nova' || k === 'dash' || k === 'rage' || k === 'roll') && brScrAny(B, P.x, P.y - 12, -40 - (k === 'beam' ? q.len : k === 'cone' ? q.range : k === 'nova' ? q.r : k === 'rage' ? 200 : k === 'roll' ? 340 : q.spd * q.t))) || (far && (k === 'air' || k === 'leap' || k === 'burrow' || k === 'zone') && brScrAny(B, tp.x, tp.y, -40 - q.r))) continue; // (since 1.103.0) one you cannot see sends no lane, wedge, blast or charge that reaches onto your screen, even at someone else: you could be the first thing in its way; (since 1.107.0) nor a leap, flight or dig that comes down in a blast there
    if (!s) s = (mv.wo || brPw(mv, P, D)) * (D ? typeMul(mv.t, D.m) : 1) * (P.m.ty.indexOf(mv.t) >= 0 ? 1.3 : 1);
    s *= 0.8 + Math.random() * 0.4; if (s > bs) { bs = s; best = i; } }
  if (best < 0) return;
  const mv = BRM[P.mv[best]], q = mv.q; let ax = tp.x, ay = tp.y;
  if (mv.k === 'shot' || mv.k === 'multi' || mv.k === 'hex') { const tt = dd / q.spd * (BR_LEAD[t.tier] === undefined ? 0.5 : BR_LEAD[t.tier]); ax += (foe.vx || 0) * tt; ay += (foe.vy || 0) * tt; }
  const first = t.aimAt !== foe; t.aimAt = foe; // the first move at someone new is a snap shot, a wider one (since 1.63.0)
  const err = (14 + dd * 0.07) * brTdf(t, 0) * (first ? 1.6 : 1); ax += (Math.random() - 0.5) * err; ay += (Math.random() - 0.5) * err;
  brCast(B, t, best, ax, ay);
}
function brBotRoll(B, t) { // roll out of the way of a shot about to land: once per shot, after a reaction time (since 1.60.0: the dodge chance was rolled every frame the shot was close, so a 5% Rookie dodged about 4 shots in 10 and a 30% Leader nearly all, the instant they were fired)
  const rd = Math.round(6 + 6 * brTdf(t, 2)); // frames to notice a shot: a Rookie 0.25 s, a Leader 0.15 s, as a person does (so a shot fired from close in lands before any of them can react)
  for (let i = 0; i < B.proj.length; i++) { const p = B.proj[i]; if (p.own === t || (p.seen && p.seen.indexOf(t) >= 0)) continue; const dx = t.x - p.x, dy = t.y - 14 - p.y, d2 = dx * dx + dy * dy; if (d2 > 130 * 130 || dx * p.vx + dy * p.vy <= 0 || B.t - (p.t0 == null ? -1e9 : p.t0) < rd) continue;
    const sp = Math.hypot(p.vx, p.vy) || 1; if (Math.abs(dx * p.vy - dy * p.vx) / sp > 26) continue;
    (p.seen = p.seen || []).push(t); if (Math.random() > brTdf(t, 1)) continue; // (one try at it)
    const s = Math.random() < 0.5 ? 1 : -1; brRoll(t, -p.vy / sp * s, p.vx / sp * s); return; }
}
function brRoll(t, ux, uy) { const l = Math.hypot(ux, uy) || 1; t.rollT = BR_ROLL_T; t.rollCd = BR_ROLL_CD; t.rx = ux / l; t.ry = uy / l; t.stagT = 0; if (RN && !t.net) rnRoll(t); }
function brBldAt(M, x, y, pad) { // the building whose walls cover this point (the roof overhangs the footprint a little)
  for (let i = 0; i < M.props.length; i++) { const p = M.props[i]; if (p.k !== 'bld' || p.gone) continue; if (x > p.x - p.w / 2 - pad && x < p.x + p.w / 2 + pad && y > p.y - p.d - pad && y < p.y + 6) return p; }
  return null;
}
function brBldHit(B, p, dmg) { // wear it down: four stages of cracks, then it comes down (how much it takes goes by its footprint: area x 4)
  if (p.gone || (RN && !RN.host)) return;
  if (p.wear == null) p.wear0 = p.wear = Math.min(480, Math.round(p.w * p.d / (ISL_C * ISL_C)) * 4);
  p.wear -= dmg; const st = Math.min(4, 4 - Math.floor(p.wear / p.wear0 * 4)); if (st > (p.stg || 0)) { p.stg = st; brBldFx(B, p, st); if (RN) rnBldOut(B, p, 'bs', st); }
  if (p.wear <= 0) brBldFall(B, p);
}
function brBldFx(B, p, st) { if (brNear(B, p.x, p.y - p.d / 2)) { emit('debris', p.x, p.y - p.d * 0.6, 8, 6 + st * 2, { spd: 2.5, up: 0.5, life: 26 }); sfx('crack'); } }
function brBldFall(B, p, quiet) { // a building gives way: walls down, loot in the rubble, anyone inside thrown out the door
  const M = B.map; p.gone = true; STK.forget(M, p.x, p.y); // (the stacked view's shadows are made again without it)
  for (let cy = Math.floor((p.y - p.d) / ISL_C); cy <= Math.floor(p.y / ISL_C); cy++) for (let cx = Math.floor((p.x - p.w / 2) / ISL_C); cx <= Math.floor((p.x + p.w / 2) / ISL_C); cx++) { const i = cy * ISL_N + cx; if (M.sol[i] === 2) M.sol[i] = 0; }
  const gone = []; for (let i = 0; i < M.rooms.length; i++) { const R = M.rooms[i]; if (R.dead || Math.abs(R.dx - p.x) > p.w / 2 + 20 || Math.abs(R.dy - p.y) > 24) continue; R.dead = true; gone.push(R);
    for (let j = 0; j < B.all.length; j++) { const t = B.all[j]; if (t.room === R && t.alive && !t.net) brWarp(B, t, R, false); } }
  const lt = B.loot.filter(function (L) { return L.room && gone.indexOf(L.room) >= 0; }); lt.forEach(function (L, k) { L.room = null; L.x = Math.round(p.x + (k - (lt.length - 1) / 2) * 22); L.y = Math.round(p.y - p.d * 0.4); }); if (RN && RN.host) rnBldOut(B, p, 'bd', lt.map(function (L) { return [L.id, L.x, L.y]; })); // (since 1.99.0 the building's own item ball, and any bag dropped inside, land in the rubble: they had stayed behind the door, on both maps but out of reach, and a new ball was made, even for a building already emptied)
  if (quiet) return; if (brNear(B, p.x, p.y - p.d / 2)) { B.shake = Math.min(14, B.shake + 8); emit('debris', p.x, p.y - p.d * 0.5, 10, 26, { spd: 3.4, up: 1.2, life: 44 }); emit('smoke', p.x, p.y - p.d * 0.6, 12, 12, { spd: 1.4, up: 0.8, life: 50, s: 9 }); sfx('smash'); }
  B.feed.push({ msg: (p.kind === 'center' ? 'A Pokémon Center' : p.kind === 'mart' ? 'A Poké Mart' : p.kind === 'gym' ? 'A gym' : p.lmk && p.name ? 'The ' + p.name : 'A house') + ' collapsed!', col: '#ffb060', life: 200 });
}
