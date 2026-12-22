'use strict';
// Royale: a match from its number: the six partners on offer, the rules it is played by, who starts where, the storm.
// ---- the six partners on offer (since 1.44.0): drawn from the match's seed, and checked to be a fair set, else the classic six ----
const BR_START_NO = [10, 13, 46, 100, 129, 133]; // Caterpie and Weedle (weak at the end), Paras and Voltorb (weak all match), Magikarp (Splash until Lv 14), Eevee (a stone decides what it becomes)
const BR_START_LV = [5, 7, 8, 10, 12, 14, 16, 18, 21, 24, 29, 33, 40, 46, 50]; // the middle trainer's level each minute of a match (in tests), which the strength score averages over
const BR_START_BAND = [380, 432]; // the strength a line needs to be offered: its average base stat total over a match (the classic six score 383-430)
const BR_START_HIT = [35, 75]; // and it must learn an attack of its own type this strong by this level (since 1.116.0 all but Meowth's and Kangaskhan's lines do)
function brStartHit(dex) { let best = 0; for (let L = BR_LV0; L <= BR_START_HIT[0]; L++) { const f = brWildForm(dex, L), m = BYDEX[f], E = BR_LEARN[f] || []; // the strongest same-type attack its line learns by then
    for (let i = 0; i < E.length; i += 2) { const M = BRM[E[i + 1]]; if (E[i] <= L && M.p > best && m.ty.indexOf(M.t) >= 0) best = M.p; } } return best; }
function brStartScore(dex) { let s = 0; for (let i = 0; i < BR_START_LV.length; i++) s += BYDEX[brWildForm(dex, BR_START_LV[i])].bst; return Math.round(s / BR_START_LV.length); }
let brStartPool = null;
function brStartPoolGet() { // first stages that evolve within a match, are about as strong as the others over one, and learn a strong attack of their own type
  if (brStartPool) return brStartPool; const pre = {}; for (const f in BR_EVO) BR_EVO[f].forEach(function (e) { pre[e[0]] = 1; }); brStartPool = [];
  for (let d = 1; d <= 151; d++) if (BYDEX[d] && !pre[d] && brEvoNext(d) && BR_LEARN[d] && BR_START_NO.indexOf(d) < 0) { const v = brStartScore(d); if (v >= BR_START_BAND[0] && v <= BR_START_BAND[1] && brStartHit(d) >= BR_START_HIT[1]) brStartPool.push(d); }
  return brStartPool; }
function brStartFair(L) { // no type shared by any two of the six, and at most two that carry you from the start (the bots bring their own Pokemon, so what matters is that each is as good a pick as the others)
  const ty = {}; let ride = 0;
  for (let i = 0; i < L.length; i++) { const m = BYDEX[L[i]]; for (let j = 0; j < m.ty.length; j++) { if (ty[m.ty[j]]) return false; ty[m.ty[j]] = 1; } if (brRideKind({ dex: L[i], m: m })) ride++; }
  return ride <= 2; }
function brStartOffer(seed) { // the same seed always offers the same six
  const R = islRng((seed ^ 0x51a7e5) >>> 0), P = brStartPoolGet(), w = {};
  P.forEach(function (d) { const n = P.filter(function (e) { return BYDEX[e].ty.some(function (t) { return BYDEX[d].ty.indexOf(t) >= 0; }); }).length; w[d] = n > 8 ? n * 10 : Math.sqrt(n); }); // n: how many of them share a type with it (itself too)
  for (let k = 0; k < 400 && P.length >= 6; k++) { // a shuffle weighted by that: ten Water and ten Poison types go for one place each, so those two places are drawn first (since 1.116.0; each of the 33 is offered in 9 to 35% of matches)
    const pool = P.map(function (d) { return [Math.pow(R(), 1 / w[d]), d]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).map(function (e) { return e[1]; });
    const L = []; for (let i = 0; i < pool.length && L.length < 6; i++) if (brStartFair(L.concat([pool[i]]))) L.push(pool[i]); // take them in that order, skipping any that would break a rule
    if (L.length === 6) return L.sort(function (a, b) { return a - b; }); }
  return BR_STARTERS.slice(); }
function brStartLine(dex, L) { // the card's line: what it becomes and when, and when it starts carrying you ("→ Charizard at 25 · flies")
  let d = dex, lv = BR_LV0, ride = null, rLv = 0, ride2 = null, r2Lv = 0;
  for (let k = 0; k < 4; k++) { const kd = brRideKind({ dex: d, m: BYDEX[d] }); if (kd && !ride) { ride = kd; rLv = lv; } else if (kd && kd !== ride && !ride2) { ride2 = kd; r2Lv = lv; } const e = k < 3 && brEvoNext(d); if (!e) break; d = e[0]; lv = e[1]; } // ride2: a later form carries you another way (Dratini surfs, Dragonite flies: since 1.65.0)
  const W = { fly: 'flies', surf: 'surfs', land: 'rides' };
  return (d !== dex ? '→ ' + BYDEX[d].name + ' at ' + lv : L > BR_LV0 ? 'Lv ' + L : BYDEX[d].name) + (ride ? ' · ' + W[ride] + (rLv <= BR_LV0 ? ' now' : rLv === lv && !ride2 ? '' : ' at ' + rLv) : '') + (ride2 ? ' · ' + W[ride2] + ' at ' + r2Lv : ''); }
let brSeedQ = Math.floor(+QS.get('seed')) || 0; // ?seed=N plays that match (the first one only; PLAY AGAIN draws a new number)
// ---- a match from its number, and the rules it is played by (since 1.120.0) ----
// The number decides everything before the first step: the island and the six partners, who the rivals are, how good, what they bring and where they land, the airship's path,
// every item ball and what is in it, the first wild Pokemon, all six storm circles, the raid and where it lands, and the supply drops. From there on it is up to you and them.
function brRng(seed, k) { return islRng((seed ^ Math.imul(k, 0x9e3779b1)) >>> 0); } // every part draws from a stream of its own, so a change to one (fewer rivals, another level) leaves the others as they were
function brWith(R, f) { const M = Math.random; Math.random = R; try { return f(); } finally { Math.random = M; } } // f throws R's dice: for setting up, which runs in one go with nothing in between
const BR_RULE = { // what can be changed: [its name in a link, its row on the sheet, the choices]
  at: ['start', 'Start', [['', 'Airship'], ['land', 'On foot'], ['half', 'Halfway'], ['final', 'Final circle']]],
  foes: ['foes', 'Rivals', [[1, '1'], [5, '5'], [11, '11'], [19, '19'], [23, '23']]],
  lv: ['lv', 'Level', [[5, '5'], [20, '20'], [30, '30'], [40, '40'], [50, '50']]],
  storm: ['storm', 'Storm', [['', 'Normal'], ['fast', 'Fast'], ['off', 'Off']]],
  bag: ['bag', 'Bag', [['', 'Normal'], ['full', 'Full'], ['none', 'Empty']]],
  wild: ['wilds', 'Wild ones', [['', 'Normal'], ['many', 'Many'], ['none', 'None']]],
  diff: ['diff', 'Difficulty', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']]] };
const BR_AT = { // for each start: how many circles have closed, and by then the usual level, number of rivals and Pokemon each (as measured in matches between bots)
  '': [0, BR_LV0, BR_ROSTER - 1, 1], land: [0, BR_LV0, BR_ROSTER - 1, 1], half: [2, 20, 19, 3], final: [5, 40, 5, 3] };
const BR_BAGS = { full: { great: 8, ultra: 4, super: 4, hyper: 3, revive: 3, fullheal: 2, soda: 2, xatk: 2, xspd: 2 }, none: {}, late: { poke: 4, great: 4, super: 3, hyper: 1, revive: 1, fullheal: 1, soda: 1 } }; // (late: the usual bag of a match that starts halfway or later)
function brRuleV(r, k) { const A = BR_AT[r.at || '']; return k === 'lv' ? r.lv || A[1] : k === 'foes' ? r.foes || A[2] : k === 'diff' ? r.diff || st.diff : r[k] || ''; } // what a rule comes to: one not set is the usual for that start
function brRuleSet(r, k, v) { r[k] = v; const A = BR_AT[r.at || '']; if (r.lv === A[1]) r.lv = 0; if (r.foes === A[2]) r.foes = 0; if (r.diff === st.diff) r.diff = ''; for (const q in r) if (!r[q]) delete r[q]; return r; } // (set to the usual, it is no rule)
function brRuleAny(r) { for (const k in r) if (k !== 'diff' && r[k]) return true; return false; } // a changed match is practice: it is not in your record
function brRuleRead(q) { const r = {}, num = function (k, a, b) { const v = Math.floor(+q.get(BR_RULE[k][0])); return v >= a && v <= b ? v : 0; }; // the rules in a link, whatever else is in it
  ['at', 'storm', 'bag', 'wild', 'diff'].forEach(function (k) { let v = q.get(BR_RULE[k][0]); if (v === '0') v = k === 'storm' ? 'off' : 'none'; if (v && BR_RULE[k][2].some(function (o) { return o[0] === v; })) r[k] = v; }); if (!r.at && q.get('drop') === '0') r.at = 'land';
  r.foes = num('foes', 1, BR_ROSTER - 1); r.lv = num('lv', BR_LV0, BR_LVMAX); return brRuleSet(r, 'at', r.at || ''); }
function brRuleTxt(r) { const A = BR_AT[r.at || ''], L = [], f = brRuleV(r, 'foes'), nm = function (k, a, b) { if (r[k]) L.push(r[k] === 'fast' || r[k] === 'full' || r[k] === 'many' ? a : b); }; // 'Final circle · 5 rivals · Lv 40'
  if (r.at) L.push(BR_RULE.at[2].find(function (o) { return o[0] === r.at; })[1]); if (r.foes || A[0]) L.push(f + (f === 1 ? ' rival' : ' rivals')); if (r.lv || A[0]) L.push('Lv ' + brRuleV(r, 'lv'));
  nm('storm', 'fast storm', 'no storm'); nm('bag', 'full bags', 'empty bags'); nm('wild', 'many wild Pokémon', 'no wild Pokémon'); if (r.diff) L.push(r.diff); return L.length ? cap(L.join(' · ')) : ''; }
function brRuleQs(r) { const q = []; for (const k in BR_RULE) if (r[k]) q.push(BR_RULE[k][0] + '=' + r[k]); return q.join('&'); }
function brLink(seed, r) { return location.href.split(/[?#]/)[0] + '?seed=' + seed + '&' + brRuleQs(Object.assign({}, r, { diff: brRuleV(r, 'diff') })); } // (the difficulty always: it decides how good the rivals are)
let brRuleQ = (function () { const r = brRuleRead(QS); return Object.keys(r).length ? r : null; })(); // the next match's rules, when a link or the sheet set any
function brTeamAt(d, L, n, not) { // a team as it stands at level L: d, or what it has become by then, and wild-caught ones a little below it (none that is in the list not)
  const T = [brMon(brWildForm(d, L), L, 0, 0)];
  for (let k = 0; k < 60 && T.length < n; k++) { const q = Math.max(2, L - 1 - Math.floor(Math.random() * 3)), f = brWildForm(brWildPick(['tall', 'forest', 'rock', 'shore'][Math.floor(Math.random() * 4)], 1), q); if (!T.some(function (P) { return P.dex === f; }) && !(not && not.indexOf(f) >= 0)) T.push(brMon(f, q, 0, 0)); }
  return T; }
function brPlan(M, seed, z0, rule) { // the storm's six circles, each inside the one before, and the raid (its number: a Mega's from MGA up) with its landing spot in the second (in a match that starts halfway, the third)
  const C = [], Z = { cx: z0.x, cy: z0.y, r: 6000 };
  brWith(brRng(seed, 5), function () { for (let i = 0; i < BR_STORM.length; i++) { const r = BR_STORM[i][2] * ISL_W, c = brZoneCenter(M, Z, r); C.push({ x: c.x, y: c.y, r: r }); Z.cx = c.x; Z.cy = c.y; Z.r = r; } });
  const n = BR_AT[rule.at || ''][0], N = C[Math.max(1, n)], R = brRng(seed, 6), d = 144 + Math.floor(R() * 3), q = N && islLand(M, R, N.x, N.y, Math.max(60, N.r * 0.6), 120) || N, L = Object.keys(BR_MEGA), mg = R() < 0.5 ? MGA + +L[Math.floor(R() * L.length)] : 0; // (since 1.127.0 in about half the matches it is one that Mega Evolves; it lands where the bird would have)
  return { z: C, raid: rule.wild === 'none' || n > 3 ? null : { d: mg || d, x: q.x, y: q.y } }; } // (the last circles are for trainers: none in a match that starts there)
function brCircle(B, nr) { const Z = B.zone, c = B.plan.z[Z.phase - 1]; return c && Math.hypot(c.x - Z.cx, c.y - Z.cy) <= Z.r - nr + 1 ? c : brZoneCenter(B.map, Z, nr); } // the next circle, as the number has it
function brSpots(B) { // a match without the airship: where everyone stands as it begins. On foot the rivals are where they would have landed and you are in a town; later in a match you are all spread out inside the circle
  const M = B.map, R = Math.random, late = BR_AT[B.rule.at][0], C = late ? B.plan.z[late - 1] : null, L = C ? B.nt : B.hum, put = C ? [] : B.nt.filter(function (t) { return !t.hum; }).map(function (t) { return { x: t.dropX, y: t.dropY }; });
  let gap = C ? C.r * 1.5 / Math.sqrt(L.length) : 900; const clear = function (q) { return put.every(function (p) { return (p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y) > gap * gap; }); };
  for (let i = 0; i < L.length; i++) { let q = null;
    for (let k = 0; k < 500; k++) { const T = C ? { x: C.x, y: C.y, r: C.r * 0.85 } : M.towns[Math.floor(R() * M.towns.length)], p = T ? islLand(M, R, T.x, T.y, T.r, 30) : islLand(M, R); if (!p) continue; if (!q) q = p; if (clear(p)) { q = p; break; } if (k % 8 === 7) gap *= 0.94; }
    if (!q) q = C ? { x: C.x, y: C.y } : islLand(M, R) || { x: ISL_W / 2, y: ISL_W / 2 }; put.push(q); L[i].dropX = q.x; L[i].dropY = q.y; }
}
function brSetDown(B) { // and as you choose your partner, there you all are (later in a match nobody is new to the ground: the rivals fight as they do by then. But everyone is safe for three seconds first, you for five or until you attack)
  const s = B.self, late = BR_AT[B.rule.at][0]; for (let i = 0; i < B.tr.length; i++) { const t = B.tr[i]; t.x = t.dropX; t.y = t.dropY; t.z = 0; brLand(B, t); if (late) { t.landT = B.t - (t.hum ? BR_FRESH - 300 : BR_QUIET); t.shieldT = B.t + (t.hum ? 300 : 180); } } B.ph = 'play'; B.camX = s.x; B.camY = s.y; B.zk = 1;
  if (late) { B.banner = { name: late > 3 ? 'Final circle' : 'Halfway', t: B.t }; B.feed.push({ msg: B.tr.length + ' trainers left', col: '#ffd23f', life: 240 }, { msg: 'Safe for 5 seconds, or until you attack', col: '#ff8ab0', life: 300 }); } }
