// Online matches in node: several copies of the game play one match over a pretend line, with a stand-in player each (player.js).
//
//   node tests/net.js              all of them, four at a time
//   node tests/net.js cuts         only this one
//   node tests/net.js cuts --log   and what everyone sees, every ten seconds
//
// Once a second every copy is asked what it knows: all trainers and their Pokémon, wild Pokémon near its own player, items, rides, the storm, the clock.
// They must agree with whoever decides about each (docs/ONLINE.md), give or take what is on its way. In between, lines are cut, pages reload or freeze,
// and someone leaves.
'use strict';
const load = require('./load.js').load, player = require('./player.js');
const NAMES = ['Ann', 'Ben', 'Cy', 'Dee', 'Eli', 'Fay', 'Gus', 'Hal'];
// people: how many; secs: how long at most; hunt: 1 every other player looks for trouble, 2 all do;
// cut, reload, freeze: [[who, from second, to second]]; leave: [[who, second]]. 0 is the host
const GAMES = {
  start: { seed: 51, people: 4, secs: 120, hunt: 1, cut: [[1, 30, 42]], reload: [[2, 60, 64]], freeze: [[3, 80, 92]] },
  reload: { seed: 57, people: 3, rule: { at: 'half' }, secs: 200, hunt: 2, reload: [[1, 30, 33], [2, 60, 63], [1, 100, 104], [2, 150, 152]] },
  eight: { seed: 59, people: 8, rule: { at: 'half' }, secs: 75, hunt: 1, cut: [[4, 20, 35]], reload: [[5, 40, 43]] },
  cuts: { seed: 53, people: 4, rule: { at: 'half' }, secs: 120, hunt: 1, cut: [[1, 15, 16], [1, 40, 41], [2, 60, 61.5], [3, 80, 110]], leave: [[2, 100]] },
  end: { seed: 55, people: 2, rule: { at: 'final' }, secs: 300, hunt: 2, cut: [[1, 40, 55]] }
};
const DELAY = 60, WOBBLE = 30; // (ms each way)

// What a copy knows, as it runs inside the game. Trainers: [in, x, y, sky, HP, room, dex, level, HP of it, most, its number, ride, KOs, a puppet?, x, y of it]
const KNOWS = `globalThis.KNOWS = function () { const B = BR, W = {}, L = {}, Z = B.zone;
  const R = B.nt.map(function (t) { const P = t.poke; return [t.alive ? 1 : 0, t.sky ? 0 : t.x, t.sky ? 0 : t.y, t.sky, t.hp, t.room ? B.map.rooms.indexOf(t.room) : -1, P ? P.dex : 0, P ? P.lv : 0, P ? P.hp : 0, P ? P.mhp : 0, P ? P.no || 0 : 0,
    t.hop ? 200 + t.hop.W.id : !t.ride ? 0 : t.ride.W ? 100 + t.ride.W.id : t.ride.k, t.kills || 0, t.net ? 1 : 0, P ? P.x : 0, P ? P.y : 0]; });
  RN.W.forEach(function (w, id) { if (w.alive) W[id] = [w.x, w.y, w.poke.hp, w.poke.m.name]; }); for (const l of B.loot) L[l.id] = 1;
  return JSON.stringify({ t: B.t - (RN.sk || 0), pick: B.ph === 'pick', R: R, W: W, L: L, Z: [Z.state, Z.phase, Z.r], M: B.mnts.map(function (m) { return [m.id, m.x, m.y, m.who ? m.who.ni : -1]; }), won: B.won ? 1 : 0, winner: B.winner ? B.winner.ni : -1, place: B.place,
    lost: !!RN.lost, errs: RN.errs || 0, future: B.nt.filter(function (t) { return t.fightT > B.t || t.nT > B.t; }).length, away: RN.host ? RN.peers.map(function (p) { return !!p && !!(p.away || p.off); }) : [], team: B.self.party.map(function (p) { return p.m.name + ' ' + p.lv; }) }); };`;

function play(name, log) {
  const O = Object.assign({ rule: {}, cut: [], reload: [], freeze: [], leave: [], hunt: 0 }, GAMES[name]), n = O.people, t0 = Date.now(), G = [], lines = [], bad = {}, errs = [];
  let now = 1000, rs = O.seed * 7919 + 13, rm = O.seed * 104729 + 7, sent = 0, big = 0;
  const wobble = function () { rs = (rs * 48271) % 2147483647; return rs / 2147483647 * WOBBLE; };
  Math.random = function () { rm = (rm * 16807) % 2147483647; return (rm - 1) / 2147483646; }; // (all copies draw from this one: each gets numbers of its own, the same in every run)
  console.error = function () { if (errs.length < 20) errs.push([].map.call(arguments, function (x) { return x && x.stack ? x.stack.split('\n').slice(0, 4).join(' | ') : String(x); }).join(' ').slice(0, 600)); };
  const say = function (what, s, k) { const b = bad[what] = bad[what] || { n: 0, first: k + ' at ' + s + ' s' }; b.n++; };
  // something is wrong only when it stays wrong: `times` looks in a row
  const since = {}, stays = function (yes, key, times) { since[key] = yes ? (since[key] || 0) + 1 : 0; return since[key] === times; };

  // ----- the line: messages arrive in order, a little late -----
  const line = function (a, b) {
    const c = { a: a, b: b, q: [], due: 0, down: false }; lines.push(c);
    return function (s) { if (c.down) return; sent += s.length; big = Math.max(big, s.length); c.due = Math.max(c.due, now + DELAY + wobble()); c.q.push([c.due, s]); };
  };
  const both = function (k, f) { lines.forEach(function (c) { if (c.a === k || c.b === k) f(c); }); }, out = [], back = [];
  const fresh = function (k) {
    const g = G[k] = load(); g.setNow(now); g.ctx.RULE = O.rule;
    g.run(player((O.seed + k * 17) * 31 + 5, O.hunt === 2 || (O.hunt === 1 && k % 2 === 0), 200 + k * 260 + (O.seed % 5) * 80) + KNOWS + 'brInput = function () { return PLAY(BR); }; RN = rnNew(' + k + ', ' + n + ', ' + JSON.stringify(NAMES.slice(0, n)) + ');');
    return g;
  };
  const begin = function (g) { g.run('brSeedQ = ' + O.seed + '; brRuleQ = Object.assign({}, globalThis.RULE); brStart();'); };
  for (let k = 0; k < n; k++) { fresh(k); if (k) { out[k] = line(0, k); back[k] = line(k, 0); } }
  for (let k = 0; k < n; k++) {
    const g = G[k];
    if (k) { g.ctx.SEND = back[k]; g.run('RN.peers[0] = rnPeer(0, globalThis.SEND);'); } else for (let j = 1; j < n; j++) { g.ctx.SEND = out[j]; g.run('RN.peers[' + j + '] = rnPeer(' + j + ', globalThis.SEND);'); }
    begin(g); g.run('for (const p of RN.peers) if (p) p.last = performance.now();');
  }
  // the line is back: the host lets this seat in again, on a new page or the old one
  const rejoin = function (k, page) {
    both(k, function (c) { c.down = false; }); const h = G[0]; h.setNow(now); h.ctx.SEND = out[k]; h.run('rnRejoin(BR, ' + k + ', globalThis.SEND)');
    if (page) { const g = fresh(k); g.run('RN.peers[0] = rnPeer(0, null);'); begin(g); }
    G[k].ctx.SEND = back[k]; G[k].run('rnRelink(BR, globalThis.SEND)');
  };

  // ----- the match -----
  const during = function (L, k, s, a, b) { return L.some(function (u) { return u[0] === k && s >= u[1] - (a || 0) && s < u[2] + (b || 0); }); };
  const gone = []; let went = 0, over = 0, last = null;
  for (let f = 1; f <= O.secs * 60 && errs.length < 20; f++) {
    now += 1000 / 60; const s = f / 60, at = function (x) { return Math.round(x * 60) === f; };
    for (let k = 0; k < n; k++) {
      O.cut.concat(O.reload).forEach(function (u) { if (u[0] !== k) return; if (at(u[1])) both(k, function (c) { c.down = true; c.q = []; }); if (at(u[2])) rejoin(k, O.reload.indexOf(u) >= 0); });
      const g = G[k]; g.setNow(now); if (gone[k] || during(O.freeze, k, s) || (during(O.reload, k, s) && !O.reload.some(function (u) { return u[0] === k && at(u[2]); }))) continue;
      lines.forEach(function (c) { if (c.b !== k) return; while (c.q.length && c.q[0][0] <= now) { g.ctx.MSG = c.q.shift()[1]; g.run('rnIn(RN.peers[' + c.a + '], globalThis.MSG)'); } });
      if (f === 60 + k * 45) g.run('rnPick(BR, ' + (O.seed + k) % 6 + ')');
      if (O.leave.some(function (u) { return u[0] === k && at(u[1]); })) { g.run("rnTo(0, ['bye']); for (const p of RN.peers) if (p) { const ev = p.ev; p.ev = []; rnSend(p, [BR.t, 0, ev, [], []]); }"); gone[k] = true; continue; }
      try { g.run('BR.zoom = brZoom(BR.zk); rnFrame(1000 / 60);'); } catch (e) { errs.push('copy ' + k + ' at ' + s.toFixed(1) + ' s: ' + String(e.stack).split('\n').slice(0, 5).join(' | ')); }
    }
    if (f % 60) continue;
    const D = G.map(function (g, k) { return gone[k] ? null : JSON.parse(g.run('KNOWS()')); }); last = D; if (D[0].pick) continue; if (!went) went = s;
    for (let k = 1; k < n; k++) if (D[k] && !D[k].lost && !during(O.freeze, k, s) && !during(O.cut.concat(O.reload), k, s, 0.5, 1.5)) agree(D, k, s);
    if (log && s % 10 === 0) console.log(s + ' s: ' + D[0].R.filter(function (r) { return r[0]; }).length + ' in, ' + D.map(function (d, k) { return NAMES[k] + ' ' + (!d ? 'left' : d.R[k][0] ? Math.round(d.R[k][4]) + ' HP, ' + d.team.join(', ') : 'out, #' + d.place); }).join(' | '));
    if (!over && D.every(function (d) { return !d || d.won; })) over = s; if (over && s > over + 2) break;
  }

  // copy k and the ones that decide
  function agree(D, k, s) {
    const H = D[0], d = D[k]; if (d.pick) { say('still choosing a partner', s, k); return; }
    if (Math.abs(d.t - H.t) > 25) say('the clock', s, k); if (d.future) say('something lies in the future', s, k);
    for (let i = 0; i < H.R.length; i++) {
      const theirs = i > 0 && i < n && D[i] && !D[i].lost && !H.away[i] && !during(O.freeze, i, s) && !during(O.cut.concat(O.reload), i, s, 0.5, 1.5) ? i : 0; // who decides about trainer i just now
      if (i === k && H.away[k]) continue; // (a rival plays on for it)
      const a = D[theirs].R[i], b = theirs === k ? H.R[i] : d.R[i], key = i + '-' + (theirs === k ? 'host' : k), who = 'trainer ' + i + ' seen by ' + (theirs === k ? 0 : k); // its own trainer: what the host has of it
      if (stays(a[0] !== b[0], 'in' + key, 2)) say('who is still in', s, who); if (!a[0] || !b[0]) continue;
      if (stays([3, 5, 6, 10, 11].some(function (q) { return String(a[q]) !== String(b[q]); }), 'st' + key, 3)) say('what a trainer is doing', s, who);
      const me = d.R[k], close = theirs === k || (!me[3] && Math.abs(a[1] - me[1]) < 1300 && Math.abs(a[2] - me[2]) < 1300); if (a[3] || b[3] || !close) continue; // (far away ones are told about once a second)
      if (stays(Math.hypot(a[1] - b[1], a[2] - b[2]) > 110, 'at' + key, 2)) say('where a trainer is', s, who);
      const one = a[10] === b[10]; if (stays(one && a[6] && a[8] > 0 && b[8] > 0 && Math.hypot(a[14] - b[14], a[15] - b[15]) > 140, 'pk' + key, 2)) say('where a Pokémon is', s, who);
      if (stays(Math.abs(a[4] - b[4]) > 12 || (one && (Math.abs(a[8] - b[8]) > 45 || (a[8] > 0) !== (b[8] > 0))), 'hp' + key, 3)) say('HP', s, who);
    }
    const me = d.R[k]; if (!me[3]) {
      Object.keys(H.W).forEach(function (id) {
        const w = H.W[id], q = d.W[id], key = k + '-' + id; if (Math.abs(w[0] - me[1]) > 1300 || Math.abs(w[1] - me[2]) > 1300) return;
        if (stays(!q, 'no' + key, 2)) say('a wild Pokémon is missing', s, w[3] + ' for ' + k); if (!q) return;
        if (stays(Math.hypot(w[0] - q[0], w[1] - q[1]) > 90, 'wa' + key, 2)) say('where a wild Pokémon is', s, w[3] + ' for ' + k); if (stays(Math.abs(w[2] - q[2]) > 40, 'wh' + key, 2)) say("a wild Pokémon's HP", s, w[3] + ' for ' + k); if (stays(w[3] !== q[3], 'wf' + key, 3)) say("a wild Pokémon's form", s, w[3] + ' for ' + k);
      });
      Object.keys(d.W).forEach(function (id) { if (stays(!H.W[id], 'gh' + k + '-' + id, 3)) say('a wild Pokémon that is gone', s, d.W[id][3] + ' for ' + k); });
    }
    const extra = Object.keys(d.L).filter(function (l) { return !H.L[l]; }).length + Object.keys(H.L).filter(function (l) { return !d.L[l]; }).length; if (stays(extra > 0, 'items' + k, 3)) say('items on the ground', s, extra + ' for ' + k);
    if (stays(H.Z[0] !== d.Z[0] || H.Z[1] !== d.Z[1] || Math.abs(H.Z[2] - d.Z[2]) > 60, 'storm' + k, 2)) say('the storm', s, k);
    H.M.forEach(function (a) { const b = d.M.find(function (m) { return m[0] === a[0]; }); if (stays(!b || a[3] !== b[3] || (a[3] < 0 && Math.hypot(a[1] - b[1], a[2] - b[2]) > 40), 'ride' + k + '-' + a[0], 3)) say('a ride', s, a[0] + ' for ' + k); });
  }

  if (over) { const w = last.filter(Boolean).map(function (d) { return d.winner; }); if (w.some(function (x) { return x !== w[0]; })) say('who won', over, w.join()); } else if (O.rule.at === 'final') say('no winner', O.secs, 'everyone');
  last.forEach(function (d, k) { if (d && d.errs) errs.push('copy ' + k + ' skipped ' + d.errs + ' bad messages'); });
  const wrong = Object.keys(bad), ok = !wrong.length && !errs.length;
  console.log((ok ? 'PASS ' : 'FAIL ') + 'online ' + name + ': ' + n + ' people, ' + (over ? 'won by ' + (last[0].winner < n ? NAMES[last[0].winner] : 'a rival') + ' after ' + over + ' s' : O.secs + ' s') + ', ' + (sent / 1024 / ((over || O.secs) - went)).toFixed(0) + ' KB a second in all, biggest message ' + (big / 1024).toFixed(0) + ' KB (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s to play)');
  wrong.forEach(function (w) { console.log('     they differ about ' + w + ', ' + bad[w].n + ' times, first: ' + bad[w].first); }); errs.slice(0, 6).forEach(function (e) { console.log('     ' + e); });
  return ok;
}

const args = process.argv.slice(2), one = args.filter(function (a) { return GAMES[a]; })[0];
if (one) process.exit(play(one, args.indexOf('--log') >= 0) ? 0 : 1);
else require('./many.js')(__filename, Object.keys(GAMES));
