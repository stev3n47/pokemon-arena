// Whole matches in node, played by a stand-in player (player.js).
//
//   node tests/match.js             all of them, four at a time
//   node tests/match.js 8           only the match with this number
//   node tests/match.js 8 --hash    and, every five seconds of play, one number made from everything in it
//
// Each match must run without an error, keep to the rules at every second (watch, below) and end with one winner; and a match number must give the
// same start every time. The random numbers of these runs are fixed, so --hash compares two versions: where the numbers are the same, nothing in the
// match has changed. PAGE=<index.html> picks the other version.
'use strict';
const load = require('./load.js').load, player = require('./player.js');
const MATCHES = { 3: {}, 12: { at: 'land', wild: 'many', diff: 'easy', storm: 'fast' }, 34: { storm: 'fast', bag: 'full' }, 21: { at: 'half', diff: 'hard' }, 5: { at: 'half' }, 11: { at: 'half', storm: 'fast', diff: 'hard' }, 8: { at: 'final', diff: 'hard' } };
const ORDER = [3, 12, 34, 21, 5, 11, 8]; // (the long ones first: the first is a match as it usually is, the whole fifteen minutes)
const HUNTS = [5, 8, 21], LONG = 20 * 60; // (seconds: no match may take longer)

// ----- what runs inside the game -----
// a match as it stands before the first step: the same for the same number
const START = `globalThis.START = function (B) { const at = function (o) { return [Math.round(o.x * 100), Math.round(o.y * 100)].join(); }, M = B.map;
  return JSON.stringify({ places: M.towns.map(function (t) { return t.name + ' ' + at(t); }), props: M.props.map(function (p) { return p.k + at(p); }).join(' '), rooms: M.rooms.length, offer: B.offer, ship: [B.ship.x0, B.ship.y0, B.ship.x1, B.ship.y1].map(Math.round),
    trainers: B.others.map(function (t) { return [t.dex, t.party.map(function (p) { return p.dex; }).join('+')].join(' '); }), items: B.loot.map(function (l) { return at(l) + JSON.stringify(l.items || 0); }), wild: B.wilds.map(function (w) { return w.dex + ' ' + at(w); }), rides: B.mnts.map(at), plan: B.plan }); };`;
// everything in a match as one number
const HASH = `globalThis.HASH = function (B) { let h = 2166136261; const mix = function (n) { h ^= n; h = Math.imul(h, 16777619); };
  const add = function (v) { if (typeof v === 'string') { for (let i = 0; i < v.length; i++) mix(v.charCodeAt(i)); return; } v = Math.round((+v || 0) * 1000) | 0; mix(v & 65535); mix(v >>> 16); };
  const all = function (L) { for (const v of L) add(v); };
  all([RS, B.t, B.loot.length, B.proj.length, B.balls.length, B.gz.length, B.zone.state, B.zone.r, B.zone.cx, B.zone.cy, B.feed.length, B.won, B.place]);
  for (const t of B.tr) { all([t.x, t.y, t.hp, t.alive, t.sky, t.kills || 0, t.dir, t.act, !!t.ride, JSON.stringify(t.bag)]);
    for (const p of t.party.concat(t.pen || [])) all([p.dex, p.lv, p.hp, p.xp, p.x, p.y, p.st ? p.st.k : 0, p.mv.join(), p.held || '', p.cds.join()]); }
  for (const w of B.wilds) all([w.dex, w.x, w.y, w.poke.hp, w.alive, w.foe ? B.tr.indexOf(w.foe) : -1]); for (const p of B.proj) all([p.x, p.y]); for (const f of B.feed) add(f.msg);
  return h | 0; };`;
// what must hold at every moment: the list of what does not
const WATCH = `globalThis.WATCH = function (B) { const bad = [], ok = function (yes, what) { if (!yes && bad.length < 5) bad.push(what); }, num = Number.isFinite, inside = function (o, room) { return num(o.x) && num(o.y) && (!!room || (o.x > -200 && o.y > -200 && o.x < BR_MAP_W + 200 && o.y < BR_MAP_H + 200)); }; // (rooms lie beside the island)
  const poke = function (p, who, room) { ok(p.hp >= 0 && p.hp <= p.mhp && num(p.hp), who + ': HP ' + p.hp + ' of ' + p.mhp); ok(p.lv >= 1 && p.lv <= 100, who + ': level ' + p.lv); ok(p.mv.length <= 4 && new Set(p.mv).size === p.mv.length && p.mv.every(function (m) { return !!BRM[m]; }), who + ': moves ' + p.mv); ok(inside(p, room), who + ' is at ' + p.x + ', ' + p.y); };
  for (const t of B.tr) { const who = brName(t) + ' (' + B.tr.indexOf(t) + ')'; ok(inside(t, t.room), who + ' is at ' + t.x + ', ' + t.y); ok(num(t.hp) && t.hp <= 100 && (t.alive ? t.hp > 0 : true), who + ': HP ' + t.hp + (t.alive ? ', standing' : ', out')); ok(t.party.length <= BR_PARTY && (t.pen || []).length <= BR_PEN, who + ' has ' + t.party.length + ' and ' + (t.pen || []).length);
    ok(Object.values(t.bag).every(function (n) { return num(n) && n >= 0; }), who + "'s bag " + JSON.stringify(t.bag)); if (t.alive) for (const p of t.party) poke(p, who + "'s " + p.m.name, t.room || p !== t.poke); } // (one in its ball keeps the place it was last at)
  for (const w of B.wilds) if (w.alive) poke(w.poke, 'a wild ' + w.poke.m.name);
  ok(B.wilds.length < 320 && B.proj.length < 400 && B.loot.length < 900 && B.txt.length < 400, 'too much: ' + [B.wilds.length, B.proj.length, B.loot.length, B.txt.length]); ok(num(B.zone.r) && num(B.zone.cx) && num(B.zone.cy), 'the circle: ' + [B.zone.cx, B.zone.cy, B.zone.r]);
  return bad; };`;

function start(seed, rule, rs) {
  const g = load(); g.ctx.RULE = rule;
  g.run('globalThis.RS = ' + rs + '; Math.random = function () { RS = (RS * 16807) % 2147483647; return (RS - 1) / 2147483646; };');
  g.run(START + HASH + WATCH + 'brSeedQ = ' + seed + '; brRuleQ = Object.assign({}, globalThis.RULE); brStart();');
  return g;
}
function play(seed, hash) {
  const rule = MATCHES[seed] || {}, bad = [], t0 = Date.now();
  // the same number, other random numbers: the same match. (The one that is played comes last: Math is one for both, and so is its random())
  const b = JSON.parse(start(seed, rule, 99991).run('START(BR)')), g = start(seed, rule, seed * 7919 + 13), a = JSON.parse(g.run('START(BR)'));
  Object.keys(a).forEach(function (k) { if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) bad.push('at the start, ' + k + ' is not the same for the same number'); });
  g.run(player(seed * 31 + 5, HUNTS.indexOf(seed) >= 0, 300 + (seed % 5) * 200) + 'brPickStarter(BR, ' + (seed % 6) + ');');
  let now = 0, i = 0, left = 24, won = 0;
  for (i = 1; i <= LONG * 60 && !won; i++) {
    now += 1000 / 60; g.setNow(now);
    try { g.run('BR.zoom = brZoom(BR.zk); brStep(BR, PLAY(BR));'); } catch (e) { bad.push('at ' + (i / 60).toFixed(1) + ' s: ' + String(e.stack).split('\n').slice(0, 4).join(' | ')); break; }
    if (i % 60) continue;
    if (hash && i % 300 === 0) console.log(i / 60 + ' s  ' + g.run('HASH(BR)'));
    g.run('WATCH(BR)').forEach(function (w) { if (bad.length < 12) bad.push('at ' + i / 60 + ' s: ' + w); });
    const n = g.run('BR.tr.filter(function (t) { return t.alive; }).length'); if (n > left) bad.push('at ' + i / 60 + ' s: ' + n + ' trainers are in, and there were ' + left); left = n; won = g.run('BR.won ? 1 : 0');
  }
  if (!won && !bad.length) bad.push('no winner after ' + LONG / 60 + ' minutes, ' + left + ' are still in');
  const r = JSON.parse(g.run('JSON.stringify({ who: BR.winner ? brName(BR.winner) : "nobody", place: BR.place, kos: BR.self.kills || 0, caught: BR.self.caught || 0, team: BR.self.party.map(function (p) { return p.m.name + " " + p.lv; }) })'));
  console.log((bad.length ? 'FAIL ' : 'PASS ') + 'match ' + seed + ' ' + JSON.stringify(rule) + ': ' + (i / 3600).toFixed(1) + ' minutes, won by ' + r.who + '; the player: place ' + r.place + ', ' + r.kos + ' KOs, ' + r.caught + ' caught, ' + r.team.join(', ') + ' (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s to play)');
  bad.forEach(function (w) { console.log('     ' + w); });
  return !bad.length;
}

const args = process.argv.slice(2), hash = args.indexOf('--hash') >= 0, one = args.filter(function (a) { return /^\d+$/.test(a); })[0];
if (one) process.exit(play(+one, hash) ? 0 : 1);
else require('./many.js')(__filename, ORDER, hash ? ['--hash'] : []);
