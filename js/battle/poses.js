'use strict';
// Battle: how a fighter moves: the official pose of each move, its blow on the pose's own hit frame, and turning round a step at a time.
// ===== POSES (since 1.138.0; looks only) =====
// SpriteCollab has far more than the eight poses the game had used: a punch, a kick, a bite, a swing of the tail, a spin, a roar, a faint. Every move
// now plays the one Mystery Dungeon would (PO_MOVES), or the nearest the Pokémon has. And each sheet says on which frame the body rushes in, on which the
// blow lands and on which it draws back, so the pose is fitted to the move and not the other way round: it is wound up and held, it snaps, and it lands on
// the very tick the match says it does, which is also the frame that is seen while a hard hit holds everything still.
// The match never reads any of this. What is loaded: only the poses a team's own moves need, after its walk and before the effects.
const PO_KIN = { // a family of moves: the poses that suit it, best first (each ends in one that every Pokémon has)
  hit: 'Attack', arm: 'Strike Punch Attack', punch: 'Punch Uppercut Strike Attack', upper: 'Uppercut Punch Strike Attack', chop: 'Chop Strike Punch Attack', kick: 'Kick Stomp Strike Attack', claw: 'Scratch Slice Strike MultiScratch Attack', cut: 'Slice Scratch Strike Attack', bite: 'Bite Strike Attack', jab: 'Jab Strike Attack',
  tail: 'Swing', whip: 'TailWhip Swing', spin: 'Rotate', wing: 'FlapAround Strike Attack', slam: 'Slam Stomp Attack', quake: 'Stomp Slam Hop', quick: 'QuickStrike Attack', roll: 'Ricochet Rotate', lick: 'Lick Attack', shove: 'Slap Strike Attack', hammer: 'Slam Chop Swing',
  shot: 'Shoot SpAttack Charge', mind: 'SpAttack Emit Shoot RearUp Charge', out: 'Emit SpAttack RearUp Swell Shoot Charge', shock: 'Shock Emit SpAttack Shoot Charge', roar: 'Sound RearUp Shoot SpAttack Charge', sing: 'Sing Sound Dance Shoot Charge', gust: 'FlapAround Twirl Rotate', whirl: 'Twirl Rotate', gas: 'Gas Shoot SpAttack Charge', throw: 'Strike Punch Shoot Attack',
  brace: 'Withdraw Swell Charge', pump: 'RearUp Swell Special0 Charge', dance: 'Dance Twirl Rotate', calm: 'DeepBreath Charge', blur: 'Double', eat: 'Eat Charge', rest: 'Laying Sit Sleep', sleep: 'Sleep', dig: 'Rotate', show: 'Appeal Pose Hop' };
const PO_MOVES = `
arm: Knock Off, Assurance, Payback, Retaliate, Facade, Force Palm, Vital Throw, Chip Away, Thief, Covet, Feint Attack, Pursuit, Lash Out, Superpower, Strength, Foul Play, Smack Down, Thrash, Outrage, Raging Fury, Upper Hand
punch: Thunder Punch, Fire Punch, Ice Punch, Drain Punch, Shadow Punch, Dizzy Punch, Dynamic Punch, Meteor Mash, Close Combat, Arm Thrust, Plasma Fists, Bullet Punch, Double Iron Bash, Headlong Rush, Dual Chop
upper: Sky Uppercut
chop: Brick Break, Cross Chop, Karate Chop
kick: Double Kick, Jump Kick, High Jump Kick, Mega Kick, Axe Kick, Pyro Ball
claw: Scratch, Fury Swipes, Crush Claw, Dragon Claw, Metal Claw, Shadow Claw, Hone Claws
cut: Slash, Night Slash, X-Scissor, Cross Poison, Razor Shell, Leaf Blade, Aqua Cutter, Psyblade, Solar Blade, Sacred Sword, Psycho Cut, Air Slash, Kowtow Cleave, Glaive Rush, False Surrender, Lunge, Leech Life
bite: Bite, Crunch, Bug Bite, Poison Fang, Fire Fang, Ice Fang, Thunder Fang, Hyper Fang, Psychic Fangs, Jaw Lock, Bolt Beak, Clamp
jab: Poison Jab, Peck, Drill Peck, Drill Run, Hyper Drill, Pluck, Horn Attack, Horn Leech, Megahorn, Smart Strike, Fury Attack, Needle Arm, Branch Poke
tail: Dragon Tail, Iron Tail, Aqua Tail, Tail Slap, Brutal Swing, Breaking Swipe, Slam, Vine Whip, Power Whip, Fire Lash, Double Hit
spin: Rapid Spin, Flame Wheel, Ice Spinner, Spin Out, Gear Grind, Aura Wheel, Twister, Whirlpool, Leaf Tornado, Hurricane, Water Spout
roll: Rollout, Autotomize, Rock Polish
wing: Wing Attack, Dual Wingbeat, Steel Wing, Aerial Ace, Acrobatics, Air Cutter, Brave Bird, Dragon Ascent
slam: Body Slam, Body Press, Dragon Rush, Supercell Slam, High Horsepower, Pounce
hammer: Wood Hammer, Ice Hammer, Hammer Arm, Crabhammer, Gigaton Hammer
quake: Earthquake, Bulldoze, Stomp, Stomping Tantrum, Precipice Blades, Stone Edge, Rock Slide, Rock Tomb, Earth Power, Surf, Muddy Water, Frenzy Plant, Scorching Sands
quick: Quick Attack, Aqua Jet, Shadow Sneak, Feint, U-turn, Volt Switch
lick: Astonish
shove: Wake-Up Slap, Pound, Play Rough
shock: Thunderbolt, Discharge, Thunder, Thunder Wave, Thunder Shock, Spark, Charge, Zap Cannon, Charge Beam, Fusion Bolt, Bolt Strike, Electroweb, Double Shock
mind: Psychic, Psyshock, Psybeam, Psystrike, Confusion, Extrasensory, Future Sight, Hypnosis, Expanding Force, Psycho Boost, Moonblast, Hidden Power, Ancient Power, Power Gem, Tri Attack, Will-O-Wisp, Glare, Magical Leaf, Mystical Fire, Dark Void, Lovely Kiss, Draining Kiss, Judgment, Doom Desire, Draco Meteor, Meteor Beam, Roar of Time, Spacial Rend, Hex, Ominous Wind, Terrain Pulse, Origin Pulse, Tera Blast, Secret Power, Night Daze
out: Lava Plume, Sludge Wave, Mind Blown, Overheat, Blast Burn, Inferno, Eruption, Heat Wave, Dazzling Gleam, Swift, Blizzard, Glaciate, Shell Trap, Struggle Bug, Tail Glow, Cosmic Power, Tera Starstorm, Dragon Energy, Prismatic Laser
roar: Hyper Voice, Boomburst, Uproar, Echoed Voice, Snarl, Howl, Bug Buzz, Round, Alluring Voice, Disarming Voice, Psychic Noise
sing: Sing, Grass Whistle
gust: Gust, Fairy Wind, Silver Wind, Icy Wind, Razor Wind, Springtide Storm, Tailwind, Powder Snow
whirl: Petal Dance, Petal Blizzard, Leaf Storm, Razor Leaf
gas: Poison Gas, Smog, Clear Smog, Sleep Powder, Poison Powder, Stun Spore, Spore
throw: Bonemerang, Bone Rush, Barrage, Rock Blast, Seed Bomb, Mud Bomb, Gunk Shot, Pin Missile, Icicle Spear, Water Shuriken, Ivy Cudgel, Rock Wrecker
brace: Harden, Acid Armor, Defense Curl, Iron Defense, Withdraw, Protect, Light Screen, Reflect, Detect
pump: Bulk Up, Work Up, Shell Smash, Growth, Sharpen, Focus Energy
dance: Swords Dance, Dragon Dance, Quiver Dance
calm: Calm Mind, Meditate, Nasty Plot
blur: Agility, Double Team
eat: Milk Drink
sleep: Rest
rest: Slack Off, Roost
dig: Dig, Dive, Phantom Force, Shadow Force
`;
const PO_BY = {}, PO_KD = { melee: 'hit', flurry: 'hit', dash: 'hit', leap: 'slam', air: 'hit', burrow: 'dig', shot: 'shot', multi: 'shot', hex: 'shot', beam: 'shot', cone: 'shot', nova: 'out', rain: 'mind', erupt: 'quake', guard: 'brace', power: 'pump', haste: 'pump', heal: 'calm' }; // a move by its name, and any that isn't there by its kind
PO_MOVES.trim().split('\n').forEach(function (l) { const k = l.indexOf(': '); l.slice(k + 2).split(', ').forEach(function (n) { PO_BY[n] = PO_KIN[l.slice(0, k)].split(' '); }); });
const PO_NEAR = { melee: 1, flurry: 1, dash: 1, leap: 1, air: 1, burrow: 1 }, PO_REST = { near: ['Attack'], far: ['Shoot', 'Charge', 'Attack'] }, PO_X = { near: ['Attack'], far: ['Shoot', 'Attack'], self: ['Charge', 'Shoot'] }; // (PO_X: a fighter from another game has these three)
Object.keys(PO_KIN).forEach(function (k) { PO_KIN[k].split(' ').concat(['Faint', 'Pose', 'Tumble']).forEach(function (n) { if (!SC_FALL[n]) SC_FALL[n] = [n, 'Attack', 'Shoot', 'Walk', 'Idle']; }); }); SC_FALL.Strike = ['Strike', 'Attack', 'Shoot', 'Walk', 'Idle'];

// ----- what a fighter's sheets have -----
// set.po: { A: by pose { d: its frames' lengths, r, h, b: the frames it rushes, hits and draws back on, f: whose file it is }, M: by pose and facing, where the mouth is }
function poRead(xml) { const A = {}; xml.split('<Anim>').slice(1).forEach(function (s) { const g = function (t) { const m = s.match(new RegExp('<' + t + '>\\s*([^<]*?)\\s*<')); return m ? m[1] : ''; }, n = function (t) { const v = g(t); return v === '' ? -1 : +v; }; A[g('Name')] = { of: g('CopyOf'), w: +g('FrameWidth') || 0, h0: +g('FrameHeight') || 0, d: (s.match(/<Duration>\s*\d+/g) || []).map(function (q) { return Math.max(1, +q.replace(/\D/g, '')); }), r: n('RushFrame'), h: n('HitFrame'), b: n('ReturnFrame') }; });
  Object.keys(A).forEach(function (n) { let f = n; for (let i = 0; A[f] && A[f].of && i < 4; i++) f = A[f].of; if (A[f] && f !== n) A[n] = Object.assign({}, A[f], { f: f }); else A[n].f = n; }); return A; }
function poAsk(set, m) { // once a fighter's sheets are in: which poses it has, then those its moves need
  if (CROSS[m.dex] || set.ow) return; const P = set.po; if (P) { if (P.A && P.k !== poKey(m)) poNeed(set, m); return; } const dir = SC_BASE + 'sprite/' + scDir(m.dex), N = set.po = { A: null, M: {}, dir: dir, k: '' };
  getAsset(dir + 'AnimData.xml').then(function (r) { return r.text(); }).then(function (x) { N.A = poRead(x); set.pm = {}; poNeed(set, m); }, function () { setTimeout(function () { if (!N.A) set.po = null; }, 20000); }); }
function poKey(m) { return m.mv.join() + (m.ultMv ? m.ultMv.n : ''); }
function poNeed(set, m) {
  const P = set.po, L = [], got = set.got || (set.got = {}); P.k = poKey(m); poList(m).forEach(function (q) { const n = q[0].find(function (k) { return P.A[k]; }); if (n && L.indexOf(n) < 0) L.push(n); if (n && q[1] && !P.M[n]) poMouth(set, n); if (q[1] && P.A.Charge && !P.M.Charge) poMouth(set, 'Charge'); }); ['Faint', 'Pose'].forEach(function (n) { if (P.A[n] && L.indexOf(n) < 0) L.push(n); });
  scLater(netLocal(SC_BASE) ? 1 : 0, L.filter(function (n) { return !set.an[n] && !got[n] && SC_ANIMS.indexOf(n) < 0; }).map(function (n) { got[n] = 1; return function () { const q = set.load(n); return q ? q.then(function () { if (!set.an[n]) got[n] = 0; }) : null; }; }), m.dex, 1); }
function poBench() { // those waiting in their balls, so that they come out with theirs
  for (let k = 0; k < 2; k++) S.pl[k].team.forEach(function (T) { const s = SC[T.m.dex]; if (s && s.st === 1 && s.load) poAsk(s, T.m); }); }
function poList(m) { const L = m.mv.map(function (i) { return MOVES[i]; }); if (m.ultMv) L.push(m.ultMv); const R = L.map(function (mv) { return [poKin(mv), !PO_NEAR[mv.k]]; }); R.push(mbNear(m) ? [PO_KIN.arm.split(' '), false] : [PO_REST.far, true]); return R; } // [the poses that suit it, whether something comes out of the mouth]
function poKin(mv) { return PO_BY[mv.n] || (PO_BY[mv.n] = PO_KIN[PO_KD[mv.k] || 'hit'].split(' ')); }
function poMouth(set, n) { // the official marks (…-Offsets.png): a black dot at the head in every frame and facing. Also which frames let go: from the hit on, those that reach forward (a few sheets mark theirs a frame early, and a beam came out of a head thrown back)
  const P = set.po, q = P.A[n]; P.M[n] = 1; getAsset(P.dir + q.f + '-Offsets.png').then(function (r) { return r.blob(); }).then(function (b) { return createImageBitmap(b); }).then(function (im) {
    const N = q.d.length, M = { im: im, w: q.w, h: q.h0, N: N, rows: Math.round(im.height / q.h0), k: {}, a: clamp(q.h, 0, N - 1) }; if (q.r >= 0) M.a = poBlow(q);
    else if (n !== 'Charge' && M.rows >= 8) { const X = q.d.map(function (_, f) { const m = f < M.a ? null : poAt(M, f, 2); return m ? m[0] : -999; }), top = Math.max.apply(null, X); if (top > -999) { let a = X.findIndex(function (x) { return x >= top - 3; }); q.c = M.a = a; while (a + 1 < N && X[a + 1] >= top - 4) a++; q.e = a + 1; delete set.pm[n]; } }
    P.M[n] = M; }).catch(function () { }); }
let poCv = null; function poAt(M, f, r) { // the head in frame f, facing r, about the frame's middle in its own pixels: read off the sheet the first time it is asked for
  r = r % M.rows; const k = f * 8 + r; if (k in M.k) return M.k[k]; if (!poCv) poCv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); const w = M.w, h = M.h, c = poCv.canvas; if (c.width < w) c.width = w; if (c.height < h) c.height = h; poCv.clearRect(0, 0, w, h); poCv.drawImage(M.im, f * w, r * h, w, h, 0, 0, w, h); const d = poCv.getImageData(0, 0, w, h).data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] + d[i + 1] + d[i + 2] < 24) return M.k[k] = [i / 4 % w - w / 2, Math.floor(i / 4 / w) - h / 2]; return M.k[k] = null; }
function poBlow(q) { return q.r >= 0 && q.b > q.h + 1 ? q.b - 1 : q.h; } // the frame of a blow: a lunge is seen to land a frame before it draws back, where the smear of a claw or a fist is drawn
// The moments of a pose, in ticks: { nm, w: wound up, held until, c: the blow lands, b: it draws back, n: its end }
function poMarks(set, nm) {
  const K = set.pm || (set.pm = {}); if (K[nm]) return K[nm]; const a = set.an[nm]; if (!a) return null; const d = a.dur, at = function (i) { let s = 0; for (let j = 0; j < i && j < d.length; j++) s += d[j]; return s; }, q = set.po && set.po.A && set.po.A[nm]; let c = 0, b = a.tot;
  if (set.po && !q) return null; let m = null; if (!q) { m = poReach(a); c = m[0]; } else if (q.c !== undefined) { c = q.c; b = at(q.e); } else if (q.h >= 0) { c = poBlow(q); if (q.b > c) b = at(q.b); } else c = nm === 'Rotate' ? d.length - 1 : Math.floor(d.length / 2);
  let l = 0; if (m) l = m[3]; else for (let i = 0; i < c; i++) if (d[i] >= d[l]) l = i; const C = at(c), w = c ? Math.min(C, at(l) + d[l] - 1) : 0; return K[nm] = { nm: nm, w: w, c: C, b: Math.max(b, C + Math.min(4, a.tot - C)), n: a.tot, m: m }; }
function poReach(a) { // a fighter from another game: its sheets don't say, so the frame that reaches furthest, where its fist or hand is then, and before it the frame that is drawn back the most: [frame, x, y, frame]
  let best = 0, bv = -1, X = 0, Y = 0, L = 0; const F = []; try { const c = document.createElement('canvas'), n = a.dur.length, r = Math.round(a.img.height / a.fh) >= 8 ? 2 : 0; c.width = a.fw * n; c.height = a.fh; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(a.img, 0, r * a.fh, a.fw * n, a.fh, 0, 0, a.fw * n, a.fh); const D = g.getImageData(0, 0, c.width, c.height).data;
    for (let i = 0; i < n; i++) { let far = 0, m = 0, fy = 0; for (let y = 0; y < a.fh; y++) for (let x = a.fw - 1; x > a.fw / 2; x--) if (D[(y * c.width + i * a.fw + x) * 4 + 3] > 60) { if (x - a.fw / 2 > far) { far = x - a.fw / 2; fy = y; } m++; } F.push(far); if (far * 6 + m > bv * 1.04) { bv = far * 6 + m; best = i; X = far; Y = fy - a.fh / 2; } } for (let i = 0; i < best; i++) if (F[i] <= F[L] + 1) L = i; } catch (e) { } return [best, X, Y, L]; }
function poPick(set, m, mv, basic) { // the pose for a move, by what is here now
  const near = basic ? basic === 'near' : PO_NEAR[mv.k], L = CROSS[m.dex] ? near ? PO_X.near : MD_SELF[mv && mv.k] ? PO_X.self : PO_X.far : basic ? near ? PO_REST.near : PO_REST.far : poKin(mv); let R = null;
  for (let i = 0; i < L.length && !R; i++) if (set.an[L[i]] && (!set.po || !set.po.A || set.po.A[L[i]])) R = poMarks(set, L[i]); if (!R) (near ? PO_REST.near : PO_REST.far).forEach(function (n) { R = R || poMarks(set, n); }); return R; }

// ----- what each is doing -----
// PV: by side { F, sn: the last blow seen, q: the marks of the pose for the move in hand, act: one that has landed and is being followed through { q, at, near }, wk: its stride, row, rt: when it last turned, ... }
const PV = [null, null];
function poStart() { PV[0] = PV[1] = null; }
function poOf(pi) { const P = S.pl[pi], F = act(P); let V = PV[pi]; if (!V || V.F !== F || V.P !== P) V = PV[pi] = { P: P, F: F, sn: P.sn, q: null, act: null, wk: 0, t: S.t, x: P.x, y: P.y, sp: 0, row: -1, rt: 0, fl: 0, h0: 0, dh: false, bt: 0, bs: 0, lie: -1, L: 0 }; return V; }
function poTurn(V, want, fast) { // an eighth of a turn at a time, past the face when it goes right round
  if (V.row < 0) V.row = want; let d = ((want - V.row + 12) % 8) - 4; if (d === -4) d = V.row >= 1 && V.row <= 4 ? -4 : 4; const gap = fast ? 1 : 2; if (d && S.t - V.rt >= gap) { V.row = (V.row + Math.sign(d) + 8) % 8; V.rt = S.t; } else if (!d) V.rt = S.t - gap; return V.row; }
function animOf(P, F, t, set) { // which pose it is in (P.an), facing where (P.row), and how far on in it
  const pi = S.pl[0] === P ? 0 : 1, V = poOf(pi), ko = P.koT > 0, x = !!CROSS[F.m.dex], E = S.pl[1 - pi], dt = clamp(t - V.t, 0, 8), M = F.m, slp = F.st && F.st.k === 2, ice = F.st && F.st.k === 3; let hard = false;
  if (set && set.st === 1) poAsk(set, M); if (t % 60 === 30 && dt) poBench(); if (!set || !set.an) { P.an = 'Idle'; P.row = V.row < 0 ? 0 : V.row; return 0; }
  if (dt) { const sp = Math.hypot(P.x - V.x, P.y - V.y) / dt; V.sp += ((sp > 30 ? 0 : sp) - V.sp) * 0.4; V.wk += dt * clamp(V.sp / 2.2, 0.75, 2.6); V.x = P.x; V.y = P.y; V.t = t; } if (P.flash > V.fl + 5 || (P.flash > 0 && V.fl === 0)) V.h0 = t; V.fl = P.flash;
  const face = function (now) { const w = x ? xRow(P) : ((2 - Math.round(Math.atan2(P.fy, P.fx) / 0.7854)) % 8 + 8) % 8; P.row = V.row = x || now ? w : poTurn(V, w, hard); if (now) V.rt = t; }, say = function (n, tm) { P.an = n; return tm; }, play = function (q, tm) { return say(q.nm, clamp(tm, 0, q.n - 0.01)); };
  if (!ko) V.lie = -1; else { const d = wtBody(pi).ko >= 4; if (d && V.lie < 0) V.lie = t; const n = d ? set.an.Faint ? 'Faint' : !x && set.an.Sleep ? 'Sleep' : 'Hurt' : 'Hurt', a = scAnim(set, n); return say(n, n === 'Faint' ? Math.min(a.tot - 0.01, a.dur[0] + (t - V.lie) * 1.6) : n === 'Sleep' ? 0 : Math.min(a.tot - 0.01, t - V.h0)); } // (knocked out: it is thrown, and once it lies still it has fainted)
  const C = P.cast, A = P.air, D = P.dash, mi = C ? C.mi : A ? A.mi : D ? D.mi : P.flurry ? P.flurry.mi : P.beam ? P.beam.mi : -1, mv = mi >= 0 ? MV(M, mi) : null; if (mv) { V.q = poPick(set, M, mv); V.near = !!PO_NEAR[mv.k]; V.qt = t; }
  if (P.sn !== V.sn) { V.sn = P.sn; const own = V.q && t - V.qt <= 3, near = own ? V.near : P.sk === 'melee', q = own ? V.q : near && P.sn % 3 === 0 && !x && set.an.Strike && poMarks(set, 'Strike') || poPick(set, M, null, near ? 'near' : 'far'); V.act = q && !D && !A ? { q: q, at: t - q.c, near: near } : null; if (V.act) poAim(V, P, E); face(true); } // (something has just gone off, or landed: whatever was drawn before, this is that moment)
  if (D && D.hit && !V.dh && V.q) { V.act = { q: V.q, at: t - V.q.c, near: true }; V.L = 0; } V.dh = !!(D && D.hit);
  const K = V.act, u = K ? t - K.at : 0; if (K && (u >= K.q.n || slp || ice || ((P.moving && !P.flurry || P.flash > 0) && !D && u > K.q.b + 2))) V.act = null; // (it can walk out of the end of a swing, or be knocked out of it)
  if (slp || ice) { V.act = null; if (V.row < 0) face(true); P.row = V.row; return slp && !x ? say('Sleep', t) : say('Idle', 0); }
  if (A) { V.act = null; hard = true; face(); const left = A.q.T - A.t, q = V.q, hop = scAnim(set, 'Hop'); if (q && left <= Math.max(10, q.c - q.w + 4) && A.t > 8) return play(q, Math.max(q.w, q.c - left)); if (A.k === 'burrow') return say('Rotate' in set.an ? 'Rotate' : 'Hop', A.t * 1.6 % 18); if (A.t < 20 || A.k === 'leap') return say('Hop', Math.min(A.t, hop.tot * 0.5)); return say(set.an.FlapAround ? 'FlapAround' : 'Walk', V.wk); }
  if (P.dodgeT > 0) { V.act = null; hard = true; face(); return set.an.Hop ? say('Hop', (11 - P.dodgeT) / 11 * (scAnim(set, 'Hop').tot - 1)) : say('Walk', V.wk); } // (a whole hop to a dodge: it lands as the dodge does)
  if (P.beam && V.q) { V.act = null; hard = true; face(); const q = V.q; if (V.bt < t - 3) V.bs = t; V.bt = t; return play(q, q.c + (q.b - q.c > 5 ? (t - V.bs) % (q.b - q.c) : 0)); } // (it keeps on breathing)
  if (D && !(V.act && u < V.act.q.b)) { hard = true; face(); const q = V.q, d = Math.hypot(E.x - P.x, E.y - P.y) - 40, s = (mv.q.spd || 8); if (q && q.nm === 'Rotate') return say('Rotate', t * 1.5); if (q && !D.hit && alive(E) && d < s * (q.c - q.w) && (E.x - P.x) * D.dx + (E.y - P.y) * D.dy > 0) return play(q, q.c - Math.max(0, d / s)); return M.lo === 'f' || M.lo === 'h' ? play(q || { nm: 'Walk', n: 999 }, q ? q.w : V.wk) : say('Walk', V.wk); } // (it runs, and strikes as it gets there)
  if (P.flurry && V.act && V.q) { hard = true; face(); const q = V.q, f = P.flurry.t; return play(q, f < q.c - q.w && f <= 5 ? q.c - f : Math.min(u, q.b)); }
  if (C && V.q) { hard = true; face(); const q = V.q, r = C.t, e = C.t0 - r; if (V.near && q.c < 1 && set.an.Charge) return say('Charge', Math.min(e, set.an.Charge.dur[0] - 0.01)); if (V.near || !set.an.Charge) return poWound(q, r, e, C.t0, play); return r <= Math.max(q.c, 1) ? play(q, q.c - r) : say('Charge', e); } // (what is breathed or thrown is gathered first; and a sword stroke that starts at its fullest is not held there)
  if (V.act) { hard = true; face(); return play(V.act.q, u); }
  if (P.flash > 0 || t - V.h0 < 10 && V.h0 > 0) { face(); return say('Hurt', Math.min(scAnim(set, 'Hurt').tot - 0.01, t - V.h0)); }
  face(); if (P.moving) return say('Walk', V.wk); return poIdle(P, V, set, pi, t, x); }
function poWound(q, r, e, T, play) { const s = q.c - q.w; return play(q, r <= s ? q.c - r : Math.min(q.w, e * Math.max(1, q.w / Math.max(1, T - s)))); } // a blow drawn back: up to its hold, held, then let go so that it lands as the wind-up ends
function poIdle(P, V, set, pi, t, x) { // standing: a flourish as it comes out of its ball, and one for a win
  const sw = swapA[pi], g = sw ? t - sw.t0 - SW_OPEN - (sw.out ? SW_R : 0) - SW_GROW : -1, n = set.an.Pose ? 'Pose' : ''; if (n && g >= 0 && g < 26) return P.an = n, P.row = 0, Math.min(g, set.an[n].tot - 0.01);
  if (n && FN.on && pi === FN.win && !RMQ.matches) { const q = FN.n % 150; if (q > 126 || FN.n > 30 && q < 60) return P.an = n, Math.min(q > 126 ? q - 126 : q + 24, set.an[n].tot - 0.01); }
  P.an = 'Idle'; return t; }
function poAim(V, P, E) { const d = Math.hypot(E.x - P.x, E.y - P.y); V.L = V.act.near ? d < 104 && alive(E) ? clamp(d - (CROSS[V.F.m.dex] ? 40 : 56), -12, 24) : 6 : 0; } // how far a blow must carry its body to touch (the sheets of Mystery Dungeon have a lunge of their own)
function poLunge(pi) { // that lunge, and the lean back before it: [x, y]
  const P = S.pl[pi], V = PV[pi], calm = RMQ.matches ? 0.4 : 1; let k = 0; if (!V || P.koT > 0 || P.air || P.dash) return [0, 0]; const C = P.cast, K = V.act;
  if (C && V.q && V.near && !C.ult) { const s = Math.max(1, V.q.c - V.q.w), r = C.t; k = r <= s ? -4 + 8 * (1 - r / s) : -4 * Math.min(1, (C.t0 - r) / Math.max(1, C.t0 - s)); }
  else if (K && K.near) { const u = S.t - K.at, q = K.q; if (u >= 0) k = u <= q.b ? V.L : V.L * Math.max(0, 1 - (u - q.b) / Math.max(4, Math.min(8, q.n - q.b))); }
  return [P.fx * k * calm, P.fy * k * 0.8 * calm]; }
function poMid(pi) { const p = fpS[pi]; return p && p.set ? clamp(p.set.h * p.sc * 0.48, 11, 46) : 16; } // the middle of its body, above the ground
function poMuz(pi, ax, ay) { // where what it gathers, breathes or throws comes from, about (P.x, P.y): the head as its sheets mark it, frame by frame; a fighter from another game's fist; or a little in front of it
  const p = fpS[pi], P = S.pl[pi], V = PV[pi], O = poOff[pi], z = zOf(P), set = p && p.set, q = V && (V.q && S.t - V.qt < 4 ? V.q : V.act && V.act.q), L = set && set.po && set.po.M; if (q && q.m && q.m[1] && set) return [(P.row < 4 ? 1 : -1) * Math.min(q.m[1], 24) * p.sc + O[0], (q.m[2] - set.foot) * p.sc + 2 - z + O[1]];
  let o = null; if (q && L) { const an = P.an === 'Charge' || P.an === q.nm ? P.an : q.nm, M = L[an], a = set.an[an], row = ((2 - Math.round(Math.atan2(ay, ax) / 0.7854)) % 8 + 8) % 8; if (M && M.im && a) { let f = M.a; if (an === P.an && (P.cast || P.beam)) { let u = an === 'Charge' ? p.tm % a.tot : p.tm; for (f = 0; f < a.dur.length - 1 && u >= a.dur[f]; f++) u -= a.dur[f]; } o = poAt(M, f, row) || poAt(M, M.a, row); } }
  if (o) return [o[0] * p.sc + ax * 4 * p.sc + O[0], (o[1] - set.foot) * p.sc + 2 + ay * 4 * p.sc - z + O[1]]; const w = set ? clamp(set.h * p.sc * 0.36, 12, 24) : 16, m = poMid(pi); return [ax * w + O[0], ay * w * 0.7 - (CROSS[act(P).m.dex] ? m : Math.min(24, m)) - z + O[1]]; }
