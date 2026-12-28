'use strict';
// Battle: what it keeps in the save, the pick screen, your team, and a Pokemon's page.
const GENS = [151, 251, 386, 493, 649, 721, 809, 905, 1025];
const ESS_BASE = QS.get('ess') || 'https://raw.githubusercontent.com/HazyCrazy/Essen-V22-Gen9-Animation-Pack/main/';
// ----- Battle's part of the save -----
svIn({ teams: [[], [], []], cur: 0, arena: -1, seen: false, rec: {}, evr: {}, recent: [], held: {}, lad: { n: 0, t: [] } }, function (s) {
  if (Array.isArray(s.teams)) st.teams = [0, 1, 2].map(function (i) { return (Array.isArray(s.teams[i]) ? s.teams[i] : []).filter(function (d) { return typeof d === 'number' && BYDEX[d]; }).slice(0, 3); }); st.cur = clamp(s.cur | 0, 0, 2);
  if (s.arena >= -1 && s.arena < ARENAS.length) st.arena = s.arena | 0; svOn(s, ['seen']);
  ['rec', 'evr'].forEach(function (r) { if (s[r] && typeof s[r] === 'object') ['easy', 'normal', 'hard'].forEach(function (k) { const q = s[r][k]; if (q && typeof q === 'object') st[r][k] = { w: cnt(q.w), l: cnt(q.l), streak: cnt(q.streak), best: cnt(q.best) }; }); }); // (evr, since 1.114.0: Evolution battles)
  if (s.held && typeof s.held === 'object') for (const k in s.held) if (BYDEX[+k] && (s.held[k] === 'none' || (ICON[s.held[k]] !== undefined && ICON[s.held[k]] < 6))) st.held[+k] = s.held[k]; // ('none', since 1.126.0: not even its Mega Stone)
  if (s.lad && typeof s.lad === 'object') { st.lad.n = clamp(s.lad.n | 0, 0, LADDER.length); if (Array.isArray(s.lad.t)) st.lad.t = s.lad.t.slice(0, LADDER.length).map(cnt); }
  if (Array.isArray(s.recent)) st.recent = s.recent.filter(function (d) { return typeof d === 'number' && BYDEX[d]; }).slice(0, 10); });
// ===== MENU =====
let fType = -1, fGen = -1, fSet = -1; const cards = {}; let dtCv = []; // (dtCv: the live sprites on the open Pokémon page, since 1.124.0)
const FMG = 98, LISTS = {}; // fSet: those that Mega Evolve or power up (since 1.126.0); and more chips on that row: number: { id, n (its name), c (its colour), has(dex) }

function team() { return st.teams[st.cur]; }
function typeDots(m) { const w = el('i', 'dots'); m.ty.forEach(function (t) { const d = el('u'); d.style.background = TCOL[t]; d.title = TY[t]; w.appendChild(d); }); return w; }
function toggleMon(dex) { // one tap adds a Pokemon to the team or takes it out
  const T = team(), at = T.indexOf(dex);
  if (at >= 0) T.splice(at, 1); else if (T.length < 3) { T.push(dex); st.recent = [dex].concat(st.recent.filter(function (d) { return d !== dex; })).slice(0, 10); scGet(dex, true); } else { const d = $('dock'); d.classList.remove('nudge'); void d.offsetWidth; d.classList.add('nudge'); return false; }
  save(); drawTeam(); return true;
}
function drawTeam() {
  const tt = $('tseg'); tt.textContent = '';
  for (let i = 0; i < 3; i++) { const b = el('button', i === st.cur ? 'on' : '', String(i + 1)); b.type = 'button'; b.setAttribute('aria-label', 'Team ' + (i + 1)); b.title = 'Saved team ' + (i + 1); b.onclick = function () { st.cur = i; save(); drawTeam(); }; tt.appendChild(b); }
  const sl = $('slots'); sl.textContent = '';
  for (let i = 0; i < 3; i++) { const d = team()[i], w = el('div', 'sw'), b = el('div', 'slot' + (d ? ' full' : '')); let x = null; b.setAttribute('role', 'button'); b.tabIndex = 0; b.dataset.si = i; b.onkeydown = function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === b) { e.preventDefault(); b.click(); } }; // (the team slots take keyboard focus too)
    if (d) { const m = BYDEX[d], pl = el('span', 'pl'); b.style.setProperty('--c', TCOL[m.ty[0]]); b.setAttribute('aria-label', m.name + (i ? '' : ', your lead'));
      const nm = el('b', '', m.name); x = el('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Remove ' + m.name); x.onclick = function (e) { e.stopPropagation(); toggleMon(d); }; pl.appendChild(nm); pl.appendChild(typeDots(m)); b.appendChild(pl); b.onclick = function () { openDetail(m); }; if (i === 0) pl.appendChild(el('em', '', 'LEAD')); { const hk = heldOf(d); if (hk) { const ic = itemEl(hk, d, ' hi'); ic.title = itemOf(hk, d).n; pl.appendChild(ic); } } } // (since 1.131.0 a slot is a name plate: the Pokémon itself stands on the stage behind it, stage.js)
    else { const pl = el('span', 'pl'); pl.appendChild(el('span', 'plus', '+')); pl.appendChild(el('span', '', 'Pick one')); b.appendChild(pl); b.setAttribute('aria-label', 'Place ' + (i + 1) + ' is empty: pick a Pokémon'); b.onclick = function () { const f = $('find'); f.scrollIntoView({ block: 'start', behavior: 'smooth' }); if (matchMedia('(pointer:fine)').matches) $('q').focus({ preventScroll: true }); }; } // an empty slot takes you to the list (since 1.56.0)
    w.appendChild(b); if (x) w.appendChild(x); sl.appendChild(w); } slotFit(); // (since 1.83.0 the remove button stands beside the slot, not inside it: a button inside a button is one control to a screen reader)
  for (const k in cards) { const on = team().indexOf(+k) >= 0; cards[k].classList.toggle('in', on); cards[k].lastChild.textContent = on ? '✓' : '+'; }
  const n = team().length, rc = st.rec && st.rec[st.diff];
  $('gosub').textContent = (n === 0 ? 'Random team' : n < 3 ? 'Yours + ' + (3 - n) + ' random' : st.diff.charAt(0).toUpperCase() + st.diff.slice(1)) + ' · ' + (st.arena < 0 ? 'Random arena' : ARENAS[st.arena].n);
  $('recs').textContent = rc && (rc.w || rc.l) ? rc.w + ' won · ' + rc.l + ' lost on ' + st.diff + (rc.streak > 1 ? ' · streak ' + rc.streak : '') : 'Real-time 3 v 3';
  drawRecent(); drawModes();
}
function slotFit() { const w = ($('slots').clientWidth - 44) / 3 - 12; if (w > 0) document.querySelectorAll('.slot .pl>b').forEach(function (b) { bxType(b, b.textContent, w, 1); }); } // each name as big as its plate allows
function drawRecent() {
  const r = $('recent'); r.textContent = ''; const list = st.recent.filter(function (d) { return team().indexOf(d) < 0; }); r.classList.toggle('hid', !list.length);
  if (!list.length) return; r.appendChild(el('span', 'rl', 'Recent'));
  list.forEach(function (d) { const b = el('button', 'rc'); b.type = 'button'; b.appendChild(pimg(d)); b.appendChild(el('span', '', BYDEX[d].name)); b.onclick = function () { toggleMon(d); }; r.appendChild(b); });
}
function drawOpts() {
  const dr = $('diffrow'); dr.textContent = ''; ['easy', 'normal', 'hard'].forEach(function (k) { const b = el('button', st.diff === k ? 'on' : '', k.charAt(0).toUpperCase() + k.slice(1)); b.type = 'button'; b.onclick = function () { st.diff = k; save(); drawOpts(); drawTeam(); }; dr.appendChild(b); });
  const ar = $('arenarow'); ar.textContent = ''; [-1, 0, 1, 2, 3, 4, 5].forEach(function (k) { const b = el('button', 'ar' + (st.arena === k ? ' on' : '')); b.type = 'button'; const sw = el('i'); b.dataset.a = k; b.setAttribute('aria-pressed', st.arena === k ? 'true' : 'false'); b.appendChild(sw); b.appendChild(el('span', '', k < 0 ? 'Random' : ARENAS[k].n)); b.onclick = function () { st.arena = k; save(); drawOpts(); drawTeam(); }; ar.appendChild(b); }); sgThumbs(true);
}
let sgTn = {}; // the arenas whose picture is finished
function sgThumbs(all) { $('arenarow').querySelectorAll('.ar').forEach(function (b) { const k = +b.dataset.a; if (sgTn[k] && !all) return; let q = sgTn[k]; if (!q) { q = sgThumb(k); if (q[1]) sgTn[k] = q; } const i = b.firstChild; i.textContent = ''; i.appendChild(q[0]); }); } // a picture of each floor, as it is painted
let gridCur = null; // the grid is one Tab stop (since 1.60.0): the arrow keys move between Pokémon, so Tab gets past 1,100 cards to Battle and Royale
function gridStop(c) { if (!c || c.classList.contains('hid')) { c = null; const g = $('grid').children; for (let i = 0; i < g.length; i++) if (!g[i].classList.contains('hid')) { c = g[i]; break; } } if (gridCur && gridCur !== c) gridCur.tabIndex = -1; gridCur = c; if (c) c.tabIndex = 0; }
function gridArrow(c, e) { const k = e.key; if (!/^(Arrow(Left|Right|Up|Down)|Home|End|PageUp|PageDown)$/.test(k) || e.altKey || e.ctrlKey || e.metaKey) return false;
  const L = Array.prototype.filter.call($('grid').children, function (x) { return !x.classList.contains('hid'); }), i = L.indexOf(c); if (i < 0 || !L.length) return false;
  let cols = 1; while (cols < L.length && L[cols].offsetTop === L[0].offsetTop) cols++; // cards in a row
  const rows = Math.max(1, Math.floor(innerHeight / Math.max(1, c.offsetHeight)) - 1), j = k === 'ArrowLeft' ? i - 1 : k === 'ArrowRight' ? i + 1 : k === 'ArrowUp' ? i - cols : k === 'ArrowDown' ? i + cols : k === 'Home' ? 0 : k === 'End' ? L.length - 1 : k === 'PageUp' ? i - cols * rows : i + cols * rows;
  e.preventDefault(); const n = L[Math.max(0, Math.min(L.length - 1, j))]; if (n !== c) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); } return true; }
function filter() {
  const q = $('q').value.trim().toLowerCase(), num = /^\d+$/.test(q) ? +q : -1; let n = 0; $('qx').classList.toggle('hid', !q);
  MONS.forEach(function (m) {
    let ok = fType < 0 || m.ty.indexOf(fType) >= 0;
    if (ok && fSet >= 0) ok = LISTS[fSet] ? LISTS[fSet].has(m.dex) : fSet === FMG ? !!MEGA[m.dex] : fSet ? !!CROSS[m.dex] && CROSS[m.dex].set === XSETS[fSet - 1] : !CROSS[m.dex]; // series: 0 Pokémon, then XSETS
    if (ok && fGen >= 0) ok = m.dex <= GENS[fGen] && (fGen === 0 || m.dex > GENS[fGen - 1]);
    if (ok && q) { if (!m.sx) m.sx = (m.name + ' ' + m.ty.map(function (t) { return TY[t]; }).join(' ') + ' ' + [0, 1, 2, 3, 9].map(function (i) { return m.mv[i] === undefined && i < 9 ? '' : mvName(m, i); }).join(' ') + (CROSS[m.dex] ? ' crossover ' + CROSS[m.dex].from + ' ' + CROSS[m.dex].set + ' ' + CROSS[m.dex].game : '') + (MEGA[m.dex] ? ' mega ' + MEGA[m.dex].name + ' ' + MEGA[m.dex].stone : '')).toLowerCase(); ok = num >= 0 ? m.dex === num : m.sx.indexOf(q) >= 0; }
    cards[m.dex].classList.toggle('hid', !ok); if (ok) n++;
  }); gridStop(gridCur);
  const fl = [fSet >= 0 ? (LISTS[fSet] ? LISTS[fSet].n : fSet === FMG ? 'Mega' : fSet ? XSETS[fSet - 1] : 'Pokémon') : '', fType >= 0 ? TY[fType] : '', fGen >= 0 ? 'Gen ' + (fGen + 1) : ''].filter(Boolean); // the filters that are on, for the no-match line (since 1.67.0 it names them, and the series names are searchable)
  $('count').textContent = n ? (n === MONS.length ? 'All ' + n + ' fighters' : n + ' of ' + MONS.length + ' fighters') : fl.length ? 'No matches with ' + fl.join(', ') + ' on. Turn ' + (fl.length > 1 ? 'them' : 'it') + ' off, or try another name.' : 'No matches. Try a name, a type like fire, or a move like surf.';
}
function buildMenu() {
  const ch = $('chips'), all = el('button', 'chip on', 'All types'); all.type = 'button'; ch.appendChild(all);
  const setT = function (t, b) { fType = t; ch.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); }); b.classList.add('on'); filter(); };
  all.onclick = function () { setT(-1, all); };
  TY.forEach(function (t, i) { const b = el('button', 'chip', t); b.type = 'button'; b.style.setProperty('--c', TCOL[i]); b.style.setProperty('--ti', TINK[i]); b.onclick = function () { setT(fType === i ? -1 : i, fType === i ? all : b); }; ch.appendChild(b); });
  const gs = $('gens'), ga = el('button', 'chip on', 'All gens'); ga.type = 'button'; gs.appendChild(ga);
  const setG = function (g, b) { fGen = g; gs.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); }); b.classList.add('on'); filter(); };
  ga.onclick = function () { setG(-1, ga); };
  GENS.forEach(function (_, i) { const b = el('button', 'chip', 'Gen ' + (i + 1)); b.type = 'button'; b.onclick = function () { setG(fGen === i ? -1 : i, fGen === i ? ga : b); }; gs.appendChild(b); });
  // series row: a crossover franchise hides the gen chips, which only sort Pokémon
  const ss = $('sets'), sa = el('button', 'chip on', 'All series'); sa.type = 'button'; ss.appendChild(sa);
  const setS = function (k, b) { fSet = k; ss.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); }); b.classList.add('on'); if (k > 0 && fGen >= 0) setG(-1, ga); gs.classList.toggle('hid', k > 0); filter(); };
  sa.onclick = function () { setS(-1, sa); };
  ['Pokémon'].concat(XSETS).forEach(function (n, i) { const b = el('button', 'chip', n); b.type = 'button'; b.onclick = function () { setS(fSet === i ? -1 : i, fSet === i ? sa : b); }; ss.appendChild(b); });
  { const b = el('button', 'chip', 'Mega'); b.type = 'button'; b.id = 'mgchip'; b.title = 'Fighters that Mega Evolve or power up'; b.style.setProperty('--c', '#b98aff'); b.style.setProperty('--ti', '#16203a'); b.onclick = function () { setS(fSet === FMG ? -1 : FMG, fSet === FMG ? sa : b); }; ss.insertBefore(b, ss.children[2]); } // (since 1.126.0)
  Object.keys(LISTS).forEach(function (k) { const q = LISTS[k], b = el('button', 'chip hid'); k = +k; b.type = 'button'; b.id = q.id; b.style.setProperty('--c', q.c); b.style.setProperty('--ti', '#16203a'); b.onclick = function () { setS(fSet === k ? -1 : k, fSet === k ? sa : b); }; ss.insertBefore(b, ss.children[2]); });
  const grid = $('grid'), frag = document.createDocumentFragment();
  MONS.forEach(function (m) { const b = el('div', 'card'); b.setAttribute('role', 'button'); b.tabIndex = -1; b.dataset.dex = m.dex; b.style.setProperty('--c', TCOL[m.ty[0]]); b.appendChild(el('em', '', CROSS[m.dex] ? CROSS[m.dex].tag : '#' + m.dex)); b.appendChild(pimg(m.dex)); b.appendChild(el('span', '', m.name)); b.appendChild(typeDots(m)); const a = el('b', 'add', '+'); a.setAttribute('role', 'button'); a.setAttribute('aria-label', 'Add or remove ' + m.name); b.appendChild(a); cards[m.dex] = b; frag.appendChild(b); });
  grid.appendChild(frag); gridStop();
  grid.addEventListener('focusin', function (e) { const c = e.target.closest('.card'); if (c) gridStop(c); });
  grid.addEventListener('click', function (e) { const c = e.target.closest('.card'); if (!c) return; const dex = +c.dataset.dex; if (e.target.classList.contains('add')) { if (toggleMon(dex)) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } } else openDetail(BYDEX[dex]); });
  grid.addEventListener('keydown', function (e) { const c = e.target.closest('.card'); if (!c) return; if (gridArrow(c, e)) return; if (e.key === '+' || e.key === '=' || e.key === 'a' || e.key === 'A') { e.preventDefault(); if (toggleMon(+c.dataset.dex)) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } return; } if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); openDetail(BYDEX[+c.dataset.dex]); }); // (a card with keyboard focus: Enter opens it, + or A adds it to the team or takes it off, since 1.59.0)
  $('skipb').onclick = function () { $('go').focus(); };
  $('q').addEventListener('input', filter); $('qx').onclick = function () { $('q').value = ''; filter(); $('q').focus(); };
  $('rand').onclick = function () { const was = team().slice(), slot = st.cur, t = []; while (t.length < 3) { const m = rmon(); if (t.indexOf(m.dex) < 0 && m.mv.length >= 3) t.push(m.dex); } st.teams[st.cur] = t; t.forEach(function (d) { scGet(d, true); }); save(); drawTeam();
    if (was.length) toast('New random team', 'UNDO', function () { st.teams[slot] = was; st.cur = slot; save(); drawTeam(); }); }; // the team you had can come back for a few seconds (since 1.56.0)
  $('go').onclick = function () { mode = null; startBattle(); };
  $('ladb').onclick = openLadder; $('ladx').onclick = function () { closeSheet('ladder'); }; $('drb').onclick = function () { openDraft(false); }; $('evb').onclick = function () { mode = { k: 'evo' }; startBattle(); };
  $('drx').onclick = function () { closeSheet('draft'); };
  ['detail', 'ladder', 'draft'].forEach(bindSheet); bindOnline();
  team().forEach(function (d) { scGet(d, true); });
  sgStart(); drawTeam(); drawOpts(); filter(); requestAnimationFrame(menuLoop); music('town'); addEventListener('resize', slotFit); try { document.fonts.load('20px "Arena Dot"'); } catch (e) { }
}
let menuN = 0; // the chosen team stands on the stage; the sprites on an open Pokémon's page
function menuLoop(now) {
  requestAnimationFrame(menuLoop); if (S || $('menu').classList.contains('hid')) return;
  sgFrame(now); if (!sgTn[-1] && (menuN = menuN + 1 & 31) === 0) sgThumbs(); if (!$('detail').classList.contains('open')) return;
  const LV = dtCv; for (let i = 0; i < LV.length; i++) { const s = LV[i], set = scGet(s.dex, true); if (!set) continue; if (!set.ow) { const C = scCell(set, 'Idle', now / 16.7, 0); if (s.on && s.ka === C.a && s.kc === C.col && s.kr === C.r) continue; s.ka = C.a; s.kc = C.col; s.kr = C.r; } /* (since 1.83.0 a slot is drawn only when its picture changes, not 60 times a second: the menu's idle work about halves) */ const g = s.cv.getContext('2d'); g.clearRect(0, 0, 144, 144); g.imageSmoothingEnabled = false; if (!s.on) { s.on = true; s.cv.classList.add('on'); if (s.img) s.img.classList.add('off'); }
    scDraw(g, set, 'Idle', now / 16.7, 0, 72, s.y || 118, Math.min(4, (s.mh || 92) / set.h, s.mh ? 144 / scCell(set, 'Idle', 0, 0).a.fw : 9), null); }
}
function openDetail(m) {
  $('detail').setAttribute('aria-label', m.name); const box = $('dbox'); box.textContent = ''; dtCv = []; box.appendChild(el('div', 'grab')); box.scrollTop = 0;
  { const xb = el('button', 'shx', '×'); xb.type = 'button'; xb.setAttribute('aria-label', 'Close'); xb.onclick = function () { closeSheet('detail'); }; box.appendChild(xb); }
  const top = el('div', 'dtop'), im = pimg(m.dex, true), meta = el('div'); im.width = im.height = 80;
  meta.appendChild(el('h2', '', m.name)); meta.appendChild(el('span', 'num', CROSS[m.dex] ? 'Crossover · ' + CROSS[m.dex].from : '#' + ('000' + m.dex).slice(-4))); const tg = el('div'); m.ty.forEach(function (t) { tg.appendChild(tagEl(t)); }); meta.appendChild(tg);
  top.appendChild(im); top.appendChild(meta); box.appendChild(top);
  { const wk = [], rs = [], im0 = []; for (let t = 0; t < TY.length; t++) { const e = typeMul(t, m); if (e === 0) im0.push(cap(TY[t])); else if (e > 1) wk.push(cap(TY[t]) + (e >= 4 ? ' ×4' : '')); else if (e < 1) rs.push(cap(TY[t]) + (e <= 0.25 ? ' ×¼' : '')); } // its weaknesses, for choosing a team and a foe (since 1.68.0)
    const p = el('p', 'dwk'), add = function (h, L) { if (!L.length) return; if (p.childNodes.length) p.appendChild(document.createTextNode(' · ')); p.appendChild(el('b', '', h + ' ')); p.appendChild(document.createTextNode(L.join(', '))); };
    add('Weak to', wk); add('Resists', rs); add('Immune to', im0); if (p.childNodes.length) box.appendChild(p); }
  { const p = el('p', 'dwk'); p.appendChild(el('b', '', 'Evolution battle ')); p.appendChild(document.createTextNode(evoAbout(m))); box.appendChild(p); } // (since 1.114.0) how it grows there
  GAMES.forEach(function (g) { g.mon(m, box, dtCv); }); // (what the others say about it)
  { const G = MEGA[m.dex]; if (G) { const w = el('div', 'shr'), p = el('p', 'dwk'), f = el('figure'), c = el('canvas'), x = CROSS[m.dex], up = ['', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'].map(function (n, i) { const d = i ? G.st[i] - m.st[i] : 0; return d ? n + (d > 0 ? ' +' : ' −') + Math.abs(d) : ''; }).filter(Boolean); // (since 1.126.0)
    c.width = c.height = 144; c.setAttribute('role', 'img'); c.setAttribute('aria-label', G.name); f.appendChild(c); f.appendChild(el('figcaption', '', x ? 'Power-up' : G.how.split(' ')[0])); w.appendChild(f); dtCv.push({ cv: c, dex: G.dex, y: 116, mh: 84 });
    p.appendChild(el('b', '', G.name + ' ')); G.ty.forEach(function (t) { p.appendChild(tagEl(t)); }); p.appendChild(el('br')); p.appendChild(document.createTextNode(up.join(', ') + '. ' + (x ? 'Its first Ultimate in a battle powers it up (' + G.stone + ').' : 'Holding ' + G.stone + ', its first Ultimate in a battle ' + (G.how === 'Mega Evolution' ? 'Mega Evolves it.' : 'turns it into this form.'))));
    w.appendChild(p); box.appendChild(w); } }
  const ml = el('div', 'mvl'); m.mv.forEach(function (id, i) { const mv = MOVES[id], d = el('div'); d.style.setProperty('--c', TCOL[mv.t]); d.appendChild(el('b', '', mvName(m, i))); d.appendChild(el('span', '', TY[mv.t] + ' · ' + KLABEL[mv.k] + (mv.p ? ' · ' + mv.p : '') + (mv.hm ? ' · homing' : '') + ' · ' + (Math.round(mv.q.cd / 6) / 10) + 's')); ml.appendChild(d); });
  { const u = m.ultMv, c2 = el('div', 'ultl'); c2.appendChild(el('b', '', '★ ' + mvName(m, 9))); c2.appendChild(el('span', '', 'Ultimate · ' + TY[u.t] + ' · ' + KLABEL[u.kl])); ml.appendChild(c2); } box.appendChild(ml);
  const sts = el('div', 'stats2'); ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'].forEach(function (n, i) { const r = el('div', 'stat'), bar = el('i'), u = el('u'); u.style.width = Math.min(100, m.st[i] / 1.8) + '%'; bar.appendChild(u); r.appendChild(el('span', '', n)); r.appendChild(bar); r.appendChild(el('b', '', String(m.st[i]))); sts.appendChild(r); }); box.appendChild(sts);
  { const wrap = el('div', 'itm'), row = el('div', 'itrow'), desc = el('p', 'itd'); wrap.appendChild(el('h3', '', 'Held item'));
    const show = function () { const k = heldOf(m.dex); row.querySelectorAll('button').forEach(function (b) { const on = (b.dataset.k || '') === (k || ''); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); const it = k && itemOf(k, m.dex); desc.textContent = it ? it.n + ': ' + it.d : 'No item. Pick one to bring into battle.'; };
    const add = function (k, lab) { const b = el('button', 'itb'); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-label', lab); b.title = lab; if (k) b.appendChild(itemEl(k, m.dex)); else b.textContent = 'None'; b.onclick = function () { if (k && k !== 'mega') st.held[m.dex] = k; else if (!k && MEGA[m.dex]) st.held[m.dex] = 'none'; else delete st.held[m.dex]; save(); show(); drawTeam(); }; row.appendChild(b); };
    add('', 'None'); if (MEGA[m.dex]) add('mega', itemOf('mega', m.dex).n); ITEMS.forEach(function (it) { add(it.id, it.n); }); wrap.appendChild(row); wrap.appendChild(desc); box.appendChild(wrap); show(); artImg(ITEM_URL); }
  const cr = el('p', '', 'Sprites: loading artist credits…'); box.appendChild(cr);
  if (CROSS[m.dex]) cr.textContent = CROSS[m.dex].from + ' crossover fighter. ' + CROSS[m.dex].credit + '.';
  else Promise.all([scCredit(m.dex), m.dex < 152 ? scCredit(m.dex, true) : [], MEGA[m.dex] ? scCredit(MEGA[m.dex].dex) : []]).then(function (r) { const by = r[0], sh = r[1], mg = r[2]; /* (the Royale draws the shiny ones too, and it has the first 151) */ cr.textContent = by.length ? 'Sprites by ' + by.join(', ') + (sh.length ? '; shiny colours by ' + sh.join(', ') : '') + (mg.length ? '; ' + MEGA[m.dex].name + ' by ' + mg.join(', ') : '') + (sh.length || mg.length ? ',' : '') + ' via PMD Sprite Collab.' : 'Sprites via PMD Sprite Collab (artist list needs a connection).'; });
  scGet(m.dex, true);
  const T = team(), at = T.indexOf(m.dex), acts = el('div', 'acts');
  if (at >= 0) { const a = el('button', 'btn danger', 'Remove from team'); a.type = 'button'; a.onclick = function () { toggleMon(m.dex); closeSheet('detail'); }; acts.appendChild(a); }
  else if (T.length < 3) { const a = el('button', 'btn primary', 'Add to team'); a.type = 'button'; a.onclick = function () { toggleMon(m.dex); closeSheet('detail'); }; acts.appendChild(a); }
  else { acts.appendChild(el('p', '', 'Your team is full. Replace:')); const row = el('div', 'reprow'); T.forEach(function (d, i) { const a = el('button', 'btn'); a.type = 'button'; a.appendChild(pimg(d)); a.appendChild(el('span', '', BYDEX[d].name)); a.onclick = function () { T[i] = m.dex; st.recent = [m.dex].concat(st.recent.filter(function (q) { return q !== m.dex; })).slice(0, 10); save(); drawTeam(); closeSheet('detail'); }; row.appendChild(a); }); acts.appendChild(row); }
  box.appendChild(acts); openSheet('detail');
}
function pickFoes(mine, stones) { // stones (since 1.126.0): one of them should often be one that can Mega Evolve, as you bring a stone yourself or play on Hard (left to chance it was 1 team in 8)
  let avg = 0; mine.forEach(function (d) { avg += BYDEX[d].bst; }); avg = avg / mine.length + (st.diff === 'hard' ? 30 : st.diff === 'easy' ? -40 : 0);
  let pool = [], span = 50; while (pool.length < 24 && span < 400) { pool = MONS.filter(function (m) { return Math.abs(m.bst - avg) <= span && m.mv.length >= 3 && mine.indexOf(m.dex) < 0; }); span += 40; }
  const out = []; while (out.length < 3 && pool.length) out.push(xsplice(pool).dex);
  if (stones && !out.some(function (d) { return MEGA[d]; }) && Math.random() < 0.6) { const g = MONS.filter(function (m) { return MEGA[m.dex] && !CROSS[m.dex] && Math.abs(m.bst - avg) <= 90 && mine.indexOf(m.dex) < 0; }); if (g.length) out[out.length - 1] = xsplice(g).dex; } return out;
}
