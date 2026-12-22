'use strict';
// The start screen: how a match goes or your record, the difficulty, and the field guide of the island's Pokemon. PLAY itself and the sheets for a room
// and for changed rules are the game's (js/royale/).
const DIFF_SAY = { easy: 'More than half of your rivals are beginners: slow to react, wide of the mark.', normal: 'A mix of beginners and good trainers, with a leader or two.', hard: 'Good trainers for the most part, and three or four who hardly miss.' };
function lobbyDraw() { // after a match, and as the page opens
  const R = st.br, r = $('rec'), out = function (n, v, c) { const d = el('div', c || ''); d.appendChild(el('dt', '', n)); d.appendChild(el('dd', '', String(v))); r.appendChild(d); };
  $('steps').classList.toggle('hid', R.n > 0); r.classList.toggle('hid', !R.n); r.textContent = '';
  if (R.n) { out('Best place', '#' + R.best, R.best === 1 ? 'w' : ''); out(R.w === 1 ? 'Win' : 'Wins', R.w, R.w ? 'w' : ''); out('Played', R.n); out('KOs', R.k); out('Caught', R.c); out('Shiny', R.sh.length, R.sh.length ? 'w' : ''); }
}
function diffDraw() {
  const d = $('diffrow'); d.textContent = '';
  ['easy', 'normal', 'hard'].forEach(function (k) { const b = el('button', st.diff === k ? 'on' : '', cap(k)); b.type = 'button'; b.setAttribute('aria-pressed', st.diff === k ? 'true' : 'false'); b.onclick = function () { st.diff = k; save(); diffDraw(); $('diffrow').children[['easy', 'normal', 'hard'].indexOf(k)].focus({ preventScroll: true }); }; d.appendChild(b); });
  $('diffsub').textContent = DIFF_SAY[st.diff];
}

// ===== THE FIELD GUIDE: the island's Pokemon, what each is like there, and how it grows =====
const GD_WHERE = { tall: 'long grass', forest: 'the woods', rock: 'rocky ground', shore: 'beaches and shallows', grass: 'open grass', water: 'the open sea' };
const GD_RIDE = { fly: 'It carries you over anything on the island.', surf: 'It carries you across the water.', land: 'You can ride it, faster than on foot.' };
const GD_SETS = [
  { n: 'Partners', c: '#9be36b', has: function (m) { return brStartPoolGet().indexOf(m.dex) >= 0; } },
  { n: 'Rides', c: '#5ab0ff', has: function (m) { return !!brRideKind({ dex: m.dex, m: m }); } },
  { n: 'Raids', c: '#d69cff', has: function (m) { return gdRaid(m.dex) > 0; } },
  { n: 'Shiny', c: '#ffd23f', has: function (m) { return st.br.sh.indexOf(m.dex) >= 0; } } ];
const gdCards = {}, gdL = MONS.filter(function (m) { return m.dex <= 151; }); /* (150: the shared list has no Ditto) */ let gdSet = -1, gdType = -1, gdCur = null, gdLive = [], gdRaf = 0; // the cards; which set and which type is chosen; the card that Tab stops at; the moving pictures on the open page
function gdRaid(d) { return d >= 144 && d <= 146 ? 1 : BR_MEGA[d] ? 2 : 0; } // 1 a legendary bird, 2 one that Mega Evolves
let gdHomes = null; function gdHome(dex) { // where it lives, the likeliest place first, and its share of all the wild ones that come (what it grew from counts: a wild one of a higher level has evolved)
  if (!gdHomes) { gdHomes = {}; BR_HABW.forEach(function (h) { const L = BR_HAB[h[0]], w = L.map(function (e) { const p = BR_PACK[e[0]]; return e[1] / (p ? (p[0] + p[1]) / 2 : 1); }), sum = w.reduce(function (a, b) { return a + b; }, 0);
    L.forEach(function (e, i) { for (let d = e[0], k = 0; d && k < 3; k++) { const o = gdHomes[d] || (gdHomes[d] = {}), n = brEvoNext(d); o[h[0]] = (o[h[0]] || 0) + h[1] * e[1] / sum; d = n ? n[0] : 0; } }); }); }
  const o = gdHomes[dex] || {}; return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).map(function (k) { return [k, o[k]]; }); }
function gdTemper(d) { return d === 11 || d === 14 ? 'Hangs still until it is hit.' : d === 63 || d === 64 ? 'Teleports away when you come close. It is often asleep.' : BR_AGG.has(d) ? 'Attacks your Pokémon on sight.' : BR_SHY.has(d) ? 'Runs away when you come close.' : 'Fights back once you start it.'; }
function gdFrom(dex) { for (const f in BR_EVO) { const e = BR_EVO[f].find(function (q) { return q[0] === dex; }); if (e) return [+f, e[1]]; } return null; } // what it evolves from, and by what
const GD_STONE = { fire: 'a Fire Stone', water: 'a Water Stone', thunder: 'a Thunder Stone', leaf: 'a Leaf Stone', moon: 'a Moon Stone', cable: 'a Link Cable' };
function gdEvo(d) { // "From Charmeleon at Lv 25", "At Lv 24 or with a Thunder Stone it becomes Raichu"
  const out = [], f = gdFrom(d), by = function (from, how) { const n = brEvoNext(from), lv = n ? 'at Lv ' + n[1] : '', it = GD_STONE[how] ? 'with ' + GD_STONE[how] : ''; return lv && it ? lv + ' or ' + it : lv || it; };
  if (f) out.push('From ' + BYDEX[f[0]].name + ', ' + by(f[0], f[1]) + '.');
  const E = BR_EVO[d]; if (E) { if (E.length > 1) out.push('Becomes ' + E.map(function (e) { return BYDEX[e[0]].name + ' ' + by(0, e[1]); }).join(', ') + '.'); else out.push('Becomes ' + BYDEX[E[0][0]].name + ' ' + by(d, E[0][1]) + '.'); }
  return out.join(' '); }
function typeDots(m) { const w = el('i', 'dots'); m.ty.forEach(function (t) { const d = el('u'); d.style.background = TCOL[t]; d.title = TY[t]; w.appendChild(d); }); return w; }
function gdText(m) { // what the search looks through: its name, types, moves and home
  if (m.gs) return m.gs; const L = BR_LEARN[m.dex] || [], t = [m.name].concat(m.ty.map(function (i) { return TY[i]; })); for (let i = 1; i < L.length; i += 2) t.push(BRM[L[i]].n); gdHome(m.dex).forEach(function (h) { t.push(GD_WHERE[h[0]]); });
  if (gdRaid(m.dex)) t.push('raid' + (gdRaid(m.dex) > 1 ? ' mega' : ' legendary')); return (m.gs = t.join(' | ').toLowerCase()); }
function gdFilter() {
  const q = $('q').value.trim().toLowerCase(), num = /^#?\d+$/.test(q) ? +q.replace('#', '') : 0; let n = 0; $('qx').classList.toggle('hid', !q);
  gdL.forEach(function (m) { const ok = (gdSet < 0 || GD_SETS[gdSet].has(m)) && (gdType < 0 || m.ty.indexOf(gdType) >= 0) && (!q || (num ? m.dex === num : gdText(m).indexOf(q) >= 0)); gdCards[m.dex].classList.toggle('hid', !ok); if (ok) n++; });
  gdStop(gdCur); const on = [gdSet >= 0 ? GD_SETS[gdSet].n : '', gdType >= 0 ? cap(TY[gdType]) : ''].filter(Boolean);
  $('count').textContent = n === gdL.length ? n + ' Pokémon live on the island' : n ? n + ' of ' + gdL.length : on.length ? 'None with ' + on.join(' and ') + ' on. Turn ' + (on.length > 1 ? 'them' : 'it') + ' off, or try another name.' : 'None. Try a name, a type like fire, a move like surf, or a place like the woods.'; }
function gdStop(c) { if (!c || c.classList.contains('hid')) c = gdL.map(function (m) { return gdCards[m.dex]; }).find(function (x) { return !x.classList.contains('hid'); }) || null; if (gdCur && gdCur !== c) gdCur.tabIndex = -1; gdCur = c; if (c) c.tabIndex = 0; } // the grid is one Tab stop: the arrow keys move inside it
function gdArrow(c, e) {
  const k = e.key; if (!/^(Arrow(Left|Right|Up|Down)|Home|End)$/.test(k) || e.altKey || e.ctrlKey || e.metaKey) return false;
  const L = gdL.map(function (m) { return gdCards[m.dex]; }).filter(function (x) { return !x.classList.contains('hid'); }), i = L.indexOf(c); if (i < 0) return false; let w = 1; while (w < L.length && L[w].offsetTop === L[0].offsetTop) w++;
  const j = k === 'Home' ? 0 : k === 'End' ? L.length - 1 : i + { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -w, ArrowDown: w }[k], n = L[clamp(j, 0, L.length - 1)]; e.preventDefault(); if (n !== c) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); } return true; }
function gdMark() { // a gold star on the ones you have had shiny, and how many on the chip
  const L = st.br.sh, b = $('gdshiny'); L.forEach(function (d) { const c = gdCards[d]; if (!c || c.querySelector('.shs')) return; const s = el('i', 'shs', '★'); s.title = 'You have had a shiny one'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'shiny one caught'); c.appendChild(s); });
  b.classList.toggle('hid', !L.length); b.textContent = '★ Shiny ' + L.length; if (GD_SETS[gdSet] && GD_SETS[gdSet].n === 'Shiny') gdFilter(); }
function gdBuild() {
  const ch = $('chips'), chip = function (t, c, ink, f) { const b = el('button', 'chip', t); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); if (c) { b.style.setProperty('--c', c); b.style.setProperty('--ti', ink); } b.onclick = f; ch.appendChild(b); return b; };
  const show = function () { [].forEach.call(ch.querySelectorAll('.chip'), function (b) { const on = b === all ? gdSet < 0 && gdType < 0 : b === S1[gdSet] || b === T1[gdType]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); gdFilter(); }, S1 = {}, T1 = {};
  const all = chip('All', '', '', function () { gdSet = gdType = -1; show(); });
  GD_SETS.forEach(function (s, i) { S1[i] = chip(s.n, s.c, '#16203a', function () { gdSet = gdSet === i ? -1 : i; show(); }); if (s.n === 'Shiny') S1[i].id = 'gdshiny'; }); ch.appendChild(el('i', 'sep'));
  TY.forEach(function (t, i) { if (gdL.some(function (m) { return m.ty.indexOf(i) >= 0; })) T1[i] = chip(t, TCOL[i], TINK[i], function () { gdType = gdType === i ? -1 : i; show(); }); });
  const g = $('grid'), F = document.createDocumentFragment();
  gdL.forEach(function (m) { const c = el('div', 'card'); c.setAttribute('role', 'button'); c.tabIndex = -1; c.dataset.dex = m.dex; c.style.setProperty('--c', TCOL[m.ty[0]]); c.appendChild(el('em', '', String(m.dex))); c.appendChild(pimg(m.dex)); c.appendChild(el('span', '', m.name)); c.appendChild(typeDots(m)); gdCards[m.dex] = c; F.appendChild(c); }); g.appendChild(F);
  g.addEventListener('click', function (e) { const c = e.target.closest('.card'); if (c) gdOpen(BYDEX[+c.dataset.dex]); });
  g.addEventListener('focusin', function (e) { const c = e.target.closest('.card'); if (c) gdStop(c); });
  g.addEventListener('keydown', function (e) { const c = e.target.closest('.card'); if (!c || gdArrow(c, e) || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); gdOpen(BYDEX[+c.dataset.dex]); });
  $('q').addEventListener('input', gdFilter); $('q').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('q').blur(); }); $('qx').onclick = function () { $('q').value = ''; gdFilter(); $('q').focus(); };
  gdMark(); show(); bindSheet('detail'); }
function gdOpen(m) {
  const box = $('dbox'), d = m.dex, X = function (h, t) { if (!t) return; F.appendChild(el('dt', '', h)); F.appendChild(el('dd', '', t)); }, F = el('dl', 'facts'); $('detail').setAttribute('aria-label', m.name); box.textContent = ''; box.scrollTop = 0; gdLive = [];
  box.appendChild(el('div', 'grab')); { const x = el('button', 'shx', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = function () { closeSheet('detail'); }; box.appendChild(x); }
  { const top = el('div', 'dtop'), im = pimg(d, true), t = el('div'), g = el('div'); im.width = im.height = 80; t.appendChild(el('h2', '', m.name)); t.appendChild(el('span', 'num', '#' + ('00' + d).slice(-3))); m.ty.forEach(function (k) { g.appendChild(tagEl(k)); }); t.appendChild(g); top.appendChild(im); top.appendChild(t); box.appendChild(top); }
  const wk = [], rs = [], im0 = []; for (let t = 0; t < TY.length; t++) { const e = typeMul(t, m); if (e === 0) im0.push(cap(TY[t])); else if (e > 1) wk.push(cap(TY[t]) + (e >= 4 ? ' ×4' : '')); else if (e < 1) rs.push(cap(TY[t]) + (e <= 0.25 ? ' ×¼' : '')); }
  X('Weak to', wk.join(', ')); X('Resists', rs.join(', ')); X('Immune to', im0.join(', '));
  const H = gdHome(d), sum = H.reduce(function (a, h) { return a + h[1]; }, 0), R = gdRaid(d), names = H.filter(function (h) { return h[1] >= sum * 0.08; }).map(function (h) { return GD_WHERE[h[0]]; });
  X('Lives in', names.length ? cap(names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]) + (sum < 0.006 ? '. Rare.' : sum > 0.03 ? '. Common.' : '.') : R ? 'Comes only as a raid.' : BR_EVO[133].some(function (e) { return e[0] === d; }) ? 'Never wild: an Eevee has to evolve.' : 'Never wild.');
  if (names.length) X('Temper', gdTemper(d)); X('Evolves', gdEvo(d));
  { const k = brRideKind({ dex: d, m: m }); X('Ride', k ? GD_RIDE[k] : ''); }
  X('Partner', brStartPoolGet().indexOf(d) >= 0 ? 'Can be one of the six you choose from.' : '');
  X('Raid', R === 1 ? 'Lands in the middle of some matches. Beat it for a Master Ball.' : R === 2 ? 'Comes to the middle of some matches and Mega Evolves. With a Key Stone, yours does too, for 90 seconds.' : '');
  box.appendChild(F); GAMES.forEach(function (g) { g.mon(m, box, gdLive); });
  { const L = []; BR_TMS.forEach(function (T, i) { if (brTmOk(d, i)) L.push(BRM[T[1]].n); }); if (L.length) { const p = el('p', 'dwk'); p.appendChild(el('b', '', 'Learns from TMs ')); p.appendChild(document.createTextNode(L.sort().join(', ') + '.')); box.appendChild(p); } }
  { const s = el('div', 'stats2'); ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'].forEach(function (n, i) { const r = el('div', 'stat'), b = el('i'), u = el('u'); u.style.width = Math.min(100, m.st[i] / 1.8) + '%'; b.appendChild(u); r.appendChild(el('span', '', n)); r.appendChild(b); r.appendChild(el('b', '', String(m.st[i]))); s.appendChild(r); }); box.appendChild(s); }
  const cr = el('p', '', 'Sprites: loading artist credits…'); box.appendChild(cr);
  Promise.all([scCredit(d), scCredit(d, true)]).then(function (r) { cr.textContent = r[0].length ? 'Sprites by ' + r[0].join(', ') + (r[1].length ? '; shiny colours by ' + r[1].join(', ') + ',' : '') + ' via PMD Sprite Collab (CC BY-NC 4.0).' : 'Sprites via PMD Sprite Collab, CC BY-NC 4.0 (the list of artists needs a connection).'; });
  openSheet('detail'); if (!gdRaf) gdRaf = requestAnimationFrame(gdLoop); }
function gdLoop(now) { // the moving pictures on the open page; it stops when the page closes
  if (!$('detail').classList.contains('open') || game()) { gdRaf = 0; return; } gdRaf = requestAnimationFrame(gdLoop);
  gdLive.forEach(function (s) { const set = scGet(s.dex, true); if (!set) return; const C = scCell(set, 'Idle', now / 16.7, 0); if (s.a === C.a && s.c === C.col && s.r === C.r) return; s.a = C.a; s.c = C.col; s.r = C.r; const g = s.cv.getContext('2d'); g.clearRect(0, 0, 144, 144); g.imageSmoothingEnabled = false; scDraw(g, set, 'Idle', now / 16.7, 0, 72, s.y, Math.min(4, s.mh / set.h, 144 / C.a.fw), null); }); }

function howNav() { // the sections of How to play, one tap each
  const n = $('howto'); [].forEach.call($('how').querySelectorAll('section'), function (s) { const b = el('button', '', s.querySelector('h3').textContent); b.type = 'button'; b.onclick = function () { s.scrollIntoView({ block: 'start', behavior: RMQ.matches ? 'auto' : 'smooth' }); }; n.appendChild(b); }); }

PAGE.first = 'brgo'; PAGE.back = lobbyDraw; PAGE.shiny = gdMark;
pageStart(function () { $('skipb').onclick = function () { $('brgo').focus(); }; lobbyDraw(); diffDraw(); howNav(); gdBuild(); music('town'); });
