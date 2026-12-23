'use strict';
// Battle: the trainer ladder and the draft.
// The trainer ladder: eight trainers to beat in order with your own team, each with a speciality (t: a type, -1 mixed), a home arena and a set team.
// Only the next trainer waits for the one before; every Pokemon, arena and item stays open whatever the ladder says.
const LADDER = [
  { n: 'Mira', r: 'Bug Catcher', t: 6, ar: 1, diff: 'easy', team: [12, 15, 123] },
  { n: 'Bram', r: 'Hiker', t: T_ROCK, ar: 5, diff: 'easy', team: [95, 28, 76] },
  { n: 'Coral', r: 'Swimmer', t: T_WATER, ar: 2, diff: 'normal', team: [121, 134, 130] },
  { n: 'Blaze', r: 'Fire Breather', t: T_FIRE, ar: 3, diff: 'normal', team: [126, 38, 59] },
  { n: 'Yuki', r: 'Skier', t: T_ICE, ar: 4, diff: 'normal', team: [91, 461, 131] },
  { n: 'Sage', r: 'Psychic', t: T_PSY, ar: 0, diff: 'normal', team: [65, 196, 282] }, // (Normal since 1.68.0: on Hard its three beam users won 75 to 92% against a stand-in player with human reactions, harder than the two trainers after it)
  { n: 'Rex', r: 'Dragon Tamer', t: T_DRAGON, ar: 1, diff: 'hard', team: [445, 373, 149] },
  { n: 'Nova', r: 'Champion', t: -1, ar: 5, diff: 'hard', team: [448, 376, 248] }
];
function ladTip(L) { // after a loss: the attack types that hit this trainer's team hardest (since 1.68.0)
  const sc = []; for (let t = 0; t < TY.length; t++) { let v = 0, z = 0; L.team.forEach(function (d) { const e = typeMul(t, BYDEX[d]); v += e; if (e === 0) z++; }); if (!z) sc.push([v / L.team.length, t]); }
  sc.sort(function (a, b) { return b[0] - a[0]; }); const top = sc.filter(function (q) { return q[0] >= 1.5; }).slice(0, 2).map(function (q) { return cap(TY[q[1]]); });
  return top.length ? top.join(' and ') + ' moves hit their team hard: try a fighter that has them.' : 'Try again, or change your team.';
}
function ladDiff(L) { const D = ['easy', 'normal', 'hard'], i = D.indexOf(L.diff) + (st.diff === 'easy' ? -1 : st.diff === 'hard' ? 1 : 0); return D[Math.max(0, Math.min(2, i))]; } // the menu's difficulty moves each ladder trainer a step easier or harder (since 1.68.0: the ladder had ignored it)
// ----- the two ways in besides a free battle: the trainer ladder and the draft -----
let mode = null; // null: a free battle; { k: 'lad', i }: ladder trainer i; { k: 'draft', mine, foes }: a drafted match
function drawModes() {
  const n = st.lad.n, b = $('ladb'), d = $('drb'); b.textContent = ''; d.textContent = '';
  b.appendChild(el('b', '', 'Trainer ladder')); const pp = el('i', 'pips2'); LADDER.forEach(function (L, i) { const u = el('u'); if (i < n) u.style.background = L.t < 0 ? '#ffd23f' : TCOL[L.t]; pp.appendChild(u); }); b.appendChild(pp);
  b.appendChild(el('span', '', n >= LADDER.length ? 'Champion! All ' + LADDER.length + ' badges' : 'Next: ' + LADDER[n].r + ' ' + LADDER[n].n));
  d.appendChild(el('b', '', 'Draft')); d.appendChild(el('span', '', DR && DR.k < 6 ? 'Draft in progress' : DR ? 'Teams drafted · battle or draft again' : 'Take turns picking from 10')); // (since 1.68.0 a finished draft says so: it had read as a fresh one)
}
function openLadder() {
  const box = $('ladl'), n = st.lad.n, T = team(); box.textContent = '';
  $('ladp').textContent = 'Beat each trainer with your team to earn their badge, then the next one steps up. ' + (T.length ? 'Your team: ' + T.map(function (d) { return BYDEX[d].name; }).join(', ') + (T.length < 3 ? ', plus ' + (3 - T.length) + ' random.' : '.') : 'Your team is empty, so three random Pokémon will fight.');
  LADDER.forEach(function (L, i) {
    const r = el('div', 'lrow ' + (i < n ? 'won' : i === n ? 'next' : 'later')), bd = el('i', 'badge', i < n ? '✓' : String(i + 1)); bd.style.setProperty('--c', L.t < 0 ? '#e0a820' : TCOL[L.t]); r.appendChild(bd);
    const mid = el('div', 'lmid'); mid.appendChild(el('b', '', L.r + ' ' + L.n));
    mid.appendChild(el('span', '', (L.t < 0 ? 'Mixed' : cap(TY[L.t])) + ' team · ' + ARENAS[L.ar].n + (L.ar ? ' arena · ' : ' · ') + cap(ladDiff(L)) + (st.lad.t[i] ? ' · best ' + mmss(st.lad.t[i]) : ''))); // (since 1.68.0 'team' and 'arena': Yuki's row had read Ice · Ice · Normal)
    const pr = el('div', 'lmons'); L.team.forEach(function (d) { const im = pimg(d); im.title = BYDEX[d].name; pr.appendChild(im); }); mid.appendChild(pr); r.appendChild(mid);
    const b = el('button', 'btn' + (i === n ? ' primary' : ''), i < n ? 'Rematch' : i === n ? 'Battle' : 'Locked'); b.type = 'button'; b.disabled = i > n;
    b.onclick = function () { mode = { k: 'lad', i: i }; hideSheet('ladder'); startBattle(); }; r.appendChild(b); box.appendChild(r);
  });
  openSheet('ladder'); const nx = box.children[Math.min(n, LADDER.length - 1)]; if (nx && n > 2) setTimeout(function () { nx.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 280);
}
// Snake draft: 10 Pokemon, picks go you 1, CPU 2, you 2, CPU 1. The CPU weighs strength, type matchups against your picks and what is left, and variety.
let DR = null;
const DR_ORDER = [0, 1, 1, 0, 0, 1];
function newDraft() {
  if (DR) clearTimeout(DR.timer); const pool = [], byT = {}; let guard = 0;
  while (pool.length < 10 && guard++ < 200) { const L = XMON.length && Math.random() < XSHARE ? XMON : PKMN; let m = null; // each slot is a crossover one time in ten, chosen before the filters (since 1.68.0: drawing again after a refusal had made it 16%, as only Pokemon fail the 400 floor)
    for (let k = 0; k < 400 && !m; k++) { const c = L[Math.floor(Math.random() * L.length)]; if (!(c.mv.length < 3 || c.bst < 400 || c.bst > 600 || pool.indexOf(c.dex) >= 0 || (byT[c.ty[0]] || 0) >= 2)) m = c; }
    if (m) { byT[m.ty[0]] = (byT[m.ty[0]] || 0) + 1; pool.push(m.dex); } }
  DR = { pool: pool, by: pool.map(function () { return -1; }), ord: [], k: 0, sel: -1, last: -1, timer: 0 };
}
function drSide(side) { return DR.ord.filter(function (i) { return DR.by[i] === side; }).map(function (i) { return DR.pool[i]; }); }
function drCpuPick() {
  const me = drSide(1).map(function (d) { return BYDEX[d]; }), them = drSide(0).map(function (d) { return BYDEX[d]; }), noise = st.diff === 'easy' ? 1.2 : st.diff === 'hard' ? 0.1 : 0.4, cw = st.diff === 'easy' ? 0.2 : st.diff === 'hard' ? 0.9 : 0.45;
  const rest = []; DR.pool.forEach(function (d, i) { if (DR.by[i] < 0) rest.push(BYDEX[d]); });
  let best = -1, bs = -1e9;
  DR.pool.forEach(function (d, i) { if (DR.by[i] >= 0) return; const c = BYDEX[d]; let s = c.bst / 120;
    them.forEach(function (y) { s += (aiReach(c, y) - aiReach(y, c)) * cw / them.length; }); // beats what you already have (cw by difficulty since 1.68.0: at 0.9 everywhere its lead had the type edge over yours 83 to 91% of the time)
    rest.forEach(function (y) { if (y !== c) s += (aiReach(c, y) - aiReach(y, c)) * 0.25 / (rest.length - 1); }); // and what you might take next
    me.forEach(function (y) { c.ty.forEach(function (t) { if (y.ty.indexOf(t) >= 0) s -= 0.5; }); }); // without doubling up its own types
    s += (Math.random() * 2 - 1) * noise; if (s > bs) { bs = s; best = i; } });
  return best;
}
function drTake(i) { if (!DR || DR.k >= 6 || i < 0 || DR.by[i] >= 0) return; DR.by[i] = DR_ORDER[DR.k]; DR.ord.push(i); DR.k++; DR.last = i; if (DR.sel === i) DR.sel = -1; if (DR.by[i] === 0) scGet(DR.pool[i], true); drawDraft(); drawModes(); drNext(); }
function drNext() { clearTimeout(DR.timer); if (DR.k < 6 && DR_ORDER[DR.k] === 1) DR.timer = setTimeout(function () { if (DR && DR.k < 6 && DR_ORDER[DR.k] === 1) drTake(drCpuPick()); }, 800); }
function openDraft(fresh) { if (fresh || !DR) newDraft(); drawDraft(); drawModes(); if ($('draft').classList.contains('hid')) openSheet('draft'); drNext(); }
function drawDraft() {
  const ae = document.activeElement, fr = ae && ae.parentNode === $('drpool') ? Array.prototype.indexOf.call($('drpool').children, ae) : ae && ae.parentNode === $('dracts') ? -2 : -1, ring = !!(ae && ae.classList && ae.classList.contains('padf')); // what had the keyboard (and the controller's ring), to give it back after the rebuild (since 1.61.0; it fell to the page, the ring to the close button)
  const turn = DR.k < 6 ? DR_ORDER[DR.k] : -1, mine = drSide(0), foe = drSide(1);
  $('drp').textContent = turn === 0 ? 'Your pick: ' + (mine.length + 1) + ' of 3' + (DR.k === 3 ? ', then pick again' : '') + '.' : turn === 1 ? 'The CPU is picking…' : 'Teams are set. The CPU fights on ' + cap(st.diff) + '; your first pick leads.';
  const g = $('drpool'); g.textContent = '';
  DR.pool.forEach(function (d, i) { const m = BYDEX[d], by = DR.by[i], c = el('button', 'dc' + (by === 0 ? ' you' : by === 1 ? ' cpu' : '') + (DR.sel === i ? ' sel' : '') + (DR.last === i ? ' new' : '')); c.type = 'button';
    c.appendChild(pimg(d, true)); { const lw = Math.max.apply(null, m.name.split(/[\s(]+/).map(function (w) { return w.length; })); c.appendChild(el('span', lw >= 13 ? 'xs' : lw >= 11 ? 'sm' : '', m.name)); } c.appendChild(typeDots(m)); if (by >= 0) c.appendChild(el('em', '', by ? 'CPU' : 'YOU')); // a long single word gets smaller type rather than breaking (since 1.68.0)
    c.onclick = function () { DR.sel = i; DR.last = -1; drawDraft(); const f = $('drinfo'), a = $('dracts'), t = a && a.getBoundingClientRect().bottom > innerHeight ? a : f; if (t.scrollIntoView) t.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; /* (since 1.70.0 the Pick button when it is below the screen, as on a phone held sideways) */ g.appendChild(c); });
  const inf = $('drinfo'); inf.textContent = '';
  if (DR.sel >= 0) { const m = BYDEX[DR.pool[DR.sel]], h = el('div', 'drh'); h.appendChild(el('b', '', m.name)); m.ty.forEach(function (t) { h.appendChild(tagEl(t)); }); h.appendChild(el('span', 'num', 'Base stats ' + m.bst)); inf.appendChild(h);
    const ml = el('div', 'drm'); m.mv.forEach(function (id, i) { const mv = MOVES[id], s = el('span', '', mvName(m, i)); s.style.setProperty('--c', TCOL[mv.t]); ml.appendChild(s); }); const u = el('span', 'u', '★ ' + mvName(m, 9)); u.style.setProperty('--c', TCOL[m.ultMv.t]); ml.appendChild(u); inf.appendChild(ml); }
  else inf.appendChild(el('p', '', turn === 0 ? 'Tap a Pokémon to see its moves, then pick it. Picks go you 1, CPU 2, you 2, CPU 1.' : turn === 1 ? 'It looks for Pokémon that beat yours.' : 'Tap any Pokémon to see its moves.'));
  [[mine, 'drmine'], [foe, 'drfoe']].forEach(function (q) { const w = $(q[1]); w.textContent = ''; for (let k = 0; k < 3; k++) { const d = q[0][k], s = el('div', 'drs' + (d ? '' : ' empty')); if (d) { s.appendChild(pimg(d, true)); s.appendChild(el('span', '', BYDEX[d].name)); } w.appendChild(s); } });
  const a = $('dracts'); a.textContent = '';
  if (turn === 0) { const ok = DR.sel >= 0 && DR.by[DR.sel] < 0, b = el('button', 'btn primary', ok ? 'Pick ' + BYDEX[DR.pool[DR.sel]].name : 'Choose a Pokémon'); b.type = 'button'; b.disabled = !ok; b.onclick = function () { drTake(DR.sel); }; a.appendChild(b); }
  else if (turn < 0) { const b = el('button', 'btn primary', 'Battle'), nb = el('button', 'btn', 'New draft'); b.type = nb.type = 'button';
    b.onclick = function () { mode = { k: 'draft', mine: drSide(0), foes: drSide(1) }; hideSheet('draft'); startBattle(); }; nb.onclick = function () { openDraft(true); }; a.appendChild(b); a.appendChild(nb); }
  if (fr !== -1) { const t = fr >= 0 ? g.children[fr] : a.querySelector('button:not([disabled])') || g.children[DR.last >= 0 ? DR.last : 0]; if (t) { t.focus({ preventScroll: true }); if (ring) t.classList.add('padf'); } } // (a pick: the button's gone, so the card just taken, or Battle once the teams are set)
}
