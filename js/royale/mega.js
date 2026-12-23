'use strict';
// Royale: Mega Evolution on the island: the Key Stone and the raid that changes in front of you.
// ===== MEGA EVOLUTION ON THE ISLAND (since 1.127.0) =====
// In about half the matches the raid is not a legendary bird but one of the seven below. It lands as itself, waits, and Mega Evolves in front of the
// first person who comes near, or as soon as anyone hits it. Beaten, it leaves a Key Stone beside its Master Ball; caught, it turns back and leaves one
// too. A Key Stone (a rare find in the best item balls as well) does the same for your own Pokemon of the seven while it is out, for BR_MG_T ticks.
// P.dex never changes, only P.m, its record: with the Mega's (its .base is the ordinary one) come its stats, types, name and sprites, while what it
// learns, where it lives and how it carries you stay its own. P.mgT is the time left, counted only while it is out; a raid's is 0, for good. P.evo.mg:
// it is changing just now, for MG_POP ticks, and nothing can touch it. P.mgB: when its shell burst.
const BR_MEGA = {}, BR_MG_T = 5400, BR_MG_SEE = 300, BR_MGLV = { 115: 3, 150: 4 }, BR_MGD = { 6: 0.5, 65: 0.34, 80: 0.38, 94: 0.4, 115: 0.36, 142: 0.6, 150: 0.42 }; // each one's moves as a raid (it keeps them once caught); 90 s; how near you must be to see it happen; how many levels lower Kangaskhan and Mewtwo come; how hard each hits (the birds: BR_RAID_DMG): set so that a stand-in player alone, with three Pokemon at the middle level, beats each one in about 6 fights of 10 (a bird in 7 to 8)
(function (o) { for (const d in o) BR_MEGA[d] = o[d].map(function (n) { return MOVES.indexOf(MBYN[n]); }); })({
  6: ['Flamethrower', 'Dragon Claw', 'Heat Wave', 'Fire Spin'], 65: ['Psychic', 'Shadow Ball', 'Future Sight', 'Psybeam'], 80: ['Surf', 'Psychic', 'Ice Beam', 'Zen Headbutt'], 94: ['Shadow Ball', 'Sludge Bomb', 'Shadow Punch', 'Confuse Ray'],
  115: ['Earthquake', 'Stomp', 'Crunch', 'Dizzy Punch'], 142: ['Stone Edge', 'Take Down', 'Wing Attack', 'Ancient Power'], 150: ['Psychic', 'Shadow Ball', 'Ice Beam', 'Swift'] });
function brRaidN(B, w) { const d = B.plan.raid ? B.plan.raid.d : 0; return w.raid && d === MGA + w.dex ? d : w.dex; } // the raid's number: from MGA up for one that Mega Evolves
function brRaidMv(B, P) { return B.plan.raid && B.plan.raid.d === MGA + P.dex ? BR_MEGA[P.dex].slice() : brMovesAt(BYDEX[P.dex], Math.max(P.lv + 10, 50)); } // what a raid fights with
function brRaidDmg(w) { return w.poke.m.base ? BR_MGD[w.dex] : BR_RAID_DMG; } // how hard a raid hits: what its attacks are multiplied by
function brFlies(P) { return (P.m.base || P.m).ty.indexOf(2) >= 0; }
function brNm0(P) { return (P.m.base || P.m).name; } // its ordinary name, for the small cards: the sign says the rest
function brVo(P) { const d = P.m.dex; if (d === P.dex || cries[d]) return d; cryLoad(d); return P.dex; } // whose cry it gives: its Mega form's, once that is in
function brForm(P, on) { const h = P.hp, H = P.mhp, G = on ? MEGA[P.dex] : null; P.m = G || BYDEX[P.dex]; brLevel(P, P.lv); P.hp = h; P.mhp = H; P.an = ''; if (!G) P.mgT = 0; } // into its Mega form, or out of it (its HP stays as it is, a raid's three and a half times as much too)
function brMgFetch(d, urgent) { scGet(MGA + d, urgent); cryLoad(MGA + d); megaSnd(); }
function brMgWhy(t, P) { // why a Key Stone would do nothing for P ('' if it would work)
  if (!P) return 'Send out a Pokémon first'; if (!BR_MEGA[P.dex]) return P.m.name + " can't Mega Evolve"; if (P !== t.poke || (t.ride && t.ride.W)) return 'Only for the Pokémon that is out';
  return P.hp <= 0 ? P.m.name + ' has fainted' : P.m.base ? P.m.name + ' has Mega Evolved already' : P.evo ? P.m.name + ' is evolving' : t.ride ? 'Not while it carries you' : ''; }
function brKeyTip(B, t) { // for your first Key Stone
  const P = t.party.concat(t.pen || []).find(function (p) { return BR_MEGA[p.dex]; });
  return P ? brKey(B, 'Press X in a fight', 'Use the Key Stone from your bag (View, then RB)', 'Tap the Key Stone in your item bar') + ' and your ' + brNm0(P) + ' Mega Evolves for ' + BR_MG_T / 60 + ' seconds' : 'A Key Stone! It Mega Evolves Charizard, Alakazam, Slowbro, Gengar, Kangaskhan, Aerodactyl or Mewtwo: catch one of them'; }
function brMgWake(B, w) { // the raid stands there as itself until a person close by has it on their screen, or someone hits it. Only once it has Mega Evolved does it pick a fight
  const P = w.poke; w.calmT = Math.max(w.calmT || 0, B.t + MG_POP + 60);
  if (P.hp >= P.mhp && !B.hum.some(function (t) { if (!t.alive || t.sky || t.room) return false; const d2 = (t.x - P.x) * (t.x - P.x) + (t.y - P.y) * (t.y - P.y); return d2 < 110 * 110 || (d2 < BR_MG_SEE * BR_MG_SEE && brSeen(B, t, P.x, P.y - 30, 30)); })) return; w.mgW = 0; brMegaGo(B, w, P); }
function brMegaGo(B, t, P) { // it begins: light is drawn in, and a shell of it closes round the Pokemon
  P.evo = { t: 0, T: MG_POP, to: MGA + P.dex, mg: 1 }; P.cast = P.act = null; P.z = 0; if (t.wild) t.nUp = B.t; brMgFetch(P.dex, !!t.self); if (P.shiny) scGet(MGA + SHI + P.dex, !!t.self);
  if (brNear(B, P.x, P.y)) { if (!msndPlay('#mega', 'cast')) sfx('charge'); if (t.self) padRumble(600, 0.15, 0.35); }
  if (t.self) B.feed.push({ msg: P.m.name + ' is reacting to your Key Stone!', col: '#ffe08a', life: 160, dex: t.dex }); }
function brMgDone(B, t, P) { P.evo = null; brForm(P, true); P.mgT = t.wild ? 0 : BR_MG_T; if (t.wild) t.nUp = B.t; if (P === t.poke) { t.pref = brPref(P); brMgFx(B, t, P); } } // the shell bursts: there it stands
function brMgFx(B, t, P) { // and what every screen that shows it makes of that
  const G = P.m, c = G.c, x = P.x, y = P.y, near = brNear(B, x, y), s = scGet(G.dex), h = ((s && s.h) || 34) * 1.3 * (P.big || 1); P.mgB = B.t;
  if (near || t.self) B.feed.push({ msg: (t.self || t.wild ? '' : brName(t) + "'s ") + G.base.name + ' Mega Evolved into ' + G.name + '!', col: '#ffe08a', life: 260, dex: t.wild ? null : t.dex });
  if (!near) return; if (!msndPlay('#mega', 'boom')) sfx('ult'); cry(brVo(P), 1, t.self || t.raid ? 0.5 : 0.3); if (t.self || t.raid) { B.shake = Math.max(B.shake, 12); padRumble(320, 0.9, 0.7); } gsAdd(x, y, 110, 3.5);
  vfx.push({ k: 'shock', x: x, y: y, r: 60 + h, life: 22, max: 22, c: c[0], rgb: mgRgb(c[0]) }, { k: 'shock', x: x, y: y, r: 36 + h * 0.7, life: 15, max: 15, c: '#ffffff', rgb: '255,255,255' });
  if (RMQ.matches) return; for (let q = 0; q < 26; q++) { const a = q * 0.2417 + Math.random() * 0.1, w = 1.5 + Math.random() * 2.4, L = 24 + Math.random() * 16; P2({ k: 'debris', x: x + Math.cos(a) * h * 0.4, y: y + Math.sin(a) * h * 0.2, z: h * (0.15 + Math.random() * 0.8), vx: Math.cos(a) * w, vy: Math.sin(a) * w * 0.6, vz: 1.4 + Math.random() * 3, life: L, max: L, s: 2.6 + Math.random() * 2.6, c: q % 3 ? c[q % 2] : MG_RB[q % 6], d: 0 }); } emit('spark', x, y, h * 0.5, 14, { spd: 5, up: 3, life: 16 }); } // (the shell's pieces)
function brMgEnd(B, t, P) { const n = P.m.name; brForm(P, false); if (t.poke === P) t.pref = brPref(P); brMgOff(B, t, P); if (t.self) B.feed.push({ msg: n + ' turned back into ' + P.m.name, col: '#c5cde4', life: 200, dex: t.dex }); } // its time is up
function brMgOff(B, t, P) { if (!brNear(B, P.x, P.y)) return; brBallPuff(P); sfx('swap'); brTxt(B, P.x, P.y - 56, 'BACK TO NORMAL', '#c5cde4', !!t.self, P.y); }
let brMgC = null; // the little canvas the shell is drawn on, at half size: its pixels come out as big as the sprites'
function brMgShow(B, P, set, sc, tm) { // while it changes: the ground lights up, and in the closing shell its white shape flickers between the two forms, faster and faster (with the device set to reduce motion it keeps its old shape until the shell opens)
  const t = P.evo.t, c = MEGA[P.dex].c, rm = RMQ.matches, s2 = brShi(P.evo.to, P.shiny), h = set.h * sc, q = (t - 10) / (MG_POP - 10), b = Math.min(1, t / MG_POP); light(P.x, P.y, (70 + 70 * b) * (P.big ? 1.4 : 1), mgRgb(c[0]), 0.2 + 0.5 * b);
  scDraw(ctx, s2 && !rm && t >= 10 && Math.sin(q * q * 50) > 0 ? s2 : set, P.an, tm, P.row, P.x, P.y, sc, 'rgba(255,255,255,' + clamp((t - 3) / 9, 0, 1).toFixed(2) + ')');
  if (!rm && t < MG_POP - 6 && tkN(1)) for (let k = 0; k < 3; k++) { const a = Math.random() * 6.2832, d = h * 1.2 + 24 + Math.random() * 50, T = 12 + Math.floor(Math.random() * 9), u = Math.cos(a) * d, v = Math.sin(a) * d; P2({ k: 'mote', x: P.x + u, y: P.y + v * 0.3, z: h * 0.45 + v * 0.55, vx: -u / T, vy: -v * 0.3 / T, vz: -v * 0.55 / T, life: T, max: T, s: 2.6 + Math.random() * 1.8, c: k ? c[k - 1] : '#ffffff', d: 0 }); }
  const R = Math.max(24, h * 0.78) * (1 - Math.pow(1 - Math.min(1, (t - 5) / 17), 3)) / 2 + (rm ? 0 : Math.sin(t * 0.9) * 0.6); if (t < 5 || R < 2) return;
  const m = Math.ceil(R) + 4, W = m * 2, C = brMgC || (brMgC = document.createElement('canvas')), g = C.getContext('2d'), sm = ctx.imageSmoothingEnabled, x = P.x - W, y = P.y + 2 - h * 0.46 - W; if (C.width < W) C.width = C.height = W; ctx.imageSmoothingEnabled = false;
  g.clearRect(0, 0, C.width, C.height); mgShellAt(g, null, m, m, R, c, t, 1); ctx.drawImage(C, 0, 0, W, W, x, y, W * 2, W * 2);
  g.clearRect(0, 0, C.width, C.height); mgShellAt(null, g, m, m, R, c, t, 1); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7; ctx.drawImage(C, 0, 0, W, W, x, y, W * 2, W * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = sm; }
function brMgGlow(B, P, x, y, h) { // motes in the colours of the rainbow rise round a Mega form, worked out from the match's clock
  if (RMQ.matches) return; for (let i = 0; i < 5; i++) { const n = B.t + i * 19 + P.dex * 7, k = Math.floor(n / 95), u = n % 95 / 95, a = k * 2.4 + i * 1.3; ctx.globalAlpha = 0.85 * Math.sin(u * 3.1416); ctx.fillStyle = MG_RB[(k + i) % 6]; const s = u < 0.6 ? 3 : 2; ctx.fillRect(Math.round(x + Math.cos(a) * h * 0.42 - 1), Math.round(y + 2 + Math.sin(a) * 4 - u * h * 0.95), s, s); } ctx.globalAlpha = 1; }
function brMgWords(B, t, P, lab) { // over the new form: the Mega sign, and its name (a raid's name is on its plate, and the sign above that)
  const u = B.t - P.mgB - 3; if (!(u >= 0 && u < 84)) return; const s = brPk(P), h = ((s && s.h) || 34) * 1.3 * (P.big || 1), q = Math.min(1, u / 9) - 1, k = RMQ.matches ? 1 : 1 + 2.4 * q * q * q + 1.4 * q * q, y = P.y - Math.max(h, t.raid ? brRaidH(P) + 14 : 0) - 24, n = P.m.name.toUpperCase() + '!';
  lab(P.x, P.y, P.x, y); ctx.globalAlpha = u > 72 ? 1 - (u - 72) / 12 : Math.min(1, u / 4); mgSignAt(P.x, y - (t.raid ? 0 : 12), 1.1 * k); if (!t.raid) { ctx.font = '800 14px "Trebuchet MS",system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#1a1236'; ctx.strokeText(n, P.x, y + 20); ctx.fillStyle = '#ffffff'; ctx.fillText(n, P.x, y + 20); ctx.lineJoin = 'miter'; ctx.textAlign = 'left'; } ctx.globalAlpha = 1; }
function brRaidH(P) { return 30 * (P.big || 1) + 30; } // how high over its feet a raid's plate is
function brMgHue(T) { return RMQ.matches ? '#e6a0ff' : 'hsl(' + T * 2 % 360 + ',95%,70%)'; } // a slow rainbow: the Mega raid's star on the maps, and the Key Stone that would work now
function brRaidCol(B, T) { return B.raid && brRaidN(B, B.raid) > MGA ? brMgHue(T) : '#ffd23f'; }
function brRaidMark(B, x, y, r, T) { // the raid's star on the maps. The dark edge keeps it apart from the land and the sea, whatever its colour just then
  ctx.fillStyle = brRaidCol(B, T); ctx.strokeStyle = '#120e28'; ctx.lineWidth = r * 0.5; ctx.lineJoin = 'round'; brStar(ctx, x, y, r * (1 + throb(T * 0.15) * 0.12)); ctx.stroke(); ctx.fill(); ctx.lineJoin = 'miter'; }
function brMgSec(P) { return Math.ceil((P.mgT || 0) / 60) + ' s'; }
function brMgLeft(P, x, y) { // on your card, over the foot of its picture: the sign and the seconds left, orange for the last ten
  const n = Math.ceil((P.mgT || 0) / 60), lb = n + ' s', low = n <= 10; ctx.font = '900 10px system-ui,sans-serif'; const w = ctx.measureText(lb).width + 21; hudRound(ctx, x - w / 2, y - 7, w, 14, 5); ctx.fillStyle = 'rgba(10,8,30,.86)'; ctx.fill(); ctx.strokeStyle = low ? '#ff9a5a' : brMgHue(BR ? BR.t : 0); ctx.lineWidth = 1.5; ctx.stroke(); mgSignAt(x - w / 2 + 9, y, 0.38); ctx.fillStyle = low ? '#ff9a5a' : '#ffffff'; ctx.fillText(lb, x - w / 2 + 16, y + 3.6); }
