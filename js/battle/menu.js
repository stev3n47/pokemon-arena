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
let fType = -1, fGen = -1, fSet = -1; const cards = {}; let dtCv = []; SHEET.detail = { open: function () { $('pick').inert = true; }, shut: function () { $('pick').inert = false; } }; // (dtCv: the live sprites on the open Pokémon page, since 1.124.0)
const FMG = 98; // fSet: those that Mega Evolve or power up (since 1.126.0)

function team() { return st.teams[st.cur]; }
function typeDots(m) { const w = el('i', 'dots'); m.ty.forEach(function (t) { const d = el('u'); d.style.background = TCOL[t]; d.title = TY[t]; w.appendChild(d); }); return w; }
function toggleMon(dex) { // one tap adds a Pokemon to the team or takes it out
  const T = team(), at = T.indexOf(dex);
  if (at >= 0) T.splice(at, 1); else if (T.length < 3) { T.push(dex); st.recent = [dex].concat(st.recent.filter(function (d) { return d !== dex; })).slice(0, 10); scGet(dex, true); } else return false;
  save(); drawTeam(); return true;
}
function drawTeam() { mdSoon();
  const tt = $('tseg'); tt.textContent = '';
  for (let i = 0; i < 3; i++) { const b = el('button', i === st.cur ? 'on' : '', String(i + 1)); b.type = 'button'; b.setAttribute('aria-label', 'Team ' + (i + 1)); b.title = 'Saved team ' + (i + 1); b.onclick = function () { st.cur = i; save(); drawTeam(); }; tt.appendChild(b); }
  const sl = $('slots'); sl.textContent = '';
  for (let i = 0; i < 3; i++) { const d = team()[i], w = el('div', 'sw'), b = el('div', 'slot' + (d ? ' full' : '')); let x = null; b.setAttribute('role', 'button'); b.tabIndex = 0; b.dataset.si = i; b.onkeydown = function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === b) { e.preventDefault(); b.click(); } }; // (the team slots take keyboard focus too)
    if (d) { const m = BYDEX[d], pl = el('span', 'pl'); b.style.setProperty('--c', TCOL[m.ty[0]]); b.setAttribute('aria-label', m.name + (i ? '' : ', your lead'));
      const nm = el('b', '', m.name); x = el('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Remove ' + m.name); x.onclick = function (e) { e.stopPropagation(); toggleMon(d); }; pl.appendChild(nm); pl.appendChild(typeDots(m)); b.appendChild(pl); b.onclick = function () { openPick(i); }; if (i === 0) pl.appendChild(el('em', '', 'LEAD')); { const hk = heldOf(d); if (hk) { const ic = itemEl(hk, d, ' hi'); ic.title = itemOf(hk, d).n; pl.appendChild(ic); } } } // (since 1.131.0 a slot is a name plate: the Pokémon itself stands on the stage behind it, stage.js)
    else { const pl = el('span', 'pl'); pl.appendChild(el('span', 'plus', '+')); pl.appendChild(el('span', '', 'Pick one')); b.appendChild(pl); b.setAttribute('aria-label', 'Place ' + (i + 1) + ' is empty: pick a Pokémon'); b.onclick = function () { openPick(i); }; } // (since 1.136.0 a place opens the picker, pick.js)
    w.appendChild(b); if (x) w.appendChild(x); sl.appendChild(w); } slotFit(); // (since 1.83.0 the remove button stands beside the slot, not inside it: a button inside a button is one control to a screen reader)
  for (const k in cards) { const on = team().indexOf(+k) >= 0; cards[k].classList.toggle('in', on); cards[k].lastChild.textContent = on ? '✓' : '+'; } // (pick.js)
  const n = team().length, rc = st.rec && st.rec[st.diff];
  $('gosub').textContent = (n === 0 ? 'Random team' : n < 3 ? 'Yours + ' + (3 - n) + ' random' : cap(st.diff) + (frHelp(st.diff) ? ' + help' : '')) + ' · ' + (st.arena < 0 ? 'Random arena' : ARENAS[st.arena].n);
  $('recs').textContent = rc && (rc.w || rc.l) ? rc.w + ' won · ' + rc.l + ' lost on ' + st.diff + (rc.streak > 1 ? ' · streak ' + rc.streak : '') : 'Real-time 3 v 3';
  drawModes(); if (PK.on) pkDraw();
}
function slotFit() { const w = ($('slots').clientWidth - 44) / 3 - 12; if (w > 0) document.querySelectorAll('.slot .pl>b').forEach(function (b) { bxType(b, b.textContent, w, 1); }); } // each name as big as its plate allows
function drawOpts() {
  const dr = $('diffrow'); dr.textContent = ''; ['easy', 'normal', 'hard'].forEach(function (k) { const b = el('button', st.diff === k ? 'on' : '', k.charAt(0).toUpperCase() + k.slice(1)); b.type = 'button'; b.onclick = function () { st.diff = k; save(); drawOpts(); drawTeam(); }; dr.appendChild(b); });
  const ar = $('arenarow'); ar.textContent = ''; [-1, 0, 1, 2, 3, 4, 5].forEach(function (k) { const b = el('button', 'ar' + (st.arena === k ? ' on' : '')); b.type = 'button'; const sw = el('i'); b.dataset.a = k; b.setAttribute('aria-pressed', st.arena === k ? 'true' : 'false'); b.appendChild(sw); b.appendChild(el('span', '', k < 0 ? 'Random' : ARENAS[k].n)); b.onclick = function () { st.arena = k; save(); drawOpts(); drawTeam(); }; ar.appendChild(b); }); sgThumbs(true);
}
let sgTn = {}; // the arenas whose picture is finished
function sgThumbs(all) { $('arenarow').querySelectorAll('.ar').forEach(function (b) { const k = +b.dataset.a; if (sgTn[k] && !all) return; let q = sgTn[k]; if (!q) { q = sgThumb(k); if (q[1]) sgTn[k] = q; } const i = b.firstChild; i.textContent = ''; i.appendChild(q[0]); }); } // a picture of each floor, as it is painted
function buildMenu() {
  pkBuild();
  $('skipb').onclick = function () { $('go').focus(); };
  $('rand').onclick = function () { const was = team().slice(), slot = st.cur, t = []; while (t.length < 3) { const m = rmon(); if (t.indexOf(m.dex) < 0 && m.mv.length >= 3) t.push(m.dex); } st.teams[st.cur] = t; t.forEach(function (d) { scGet(d, true); }); save(); drawTeam();
    if (was.length) toast('New random team', 'UNDO', function () { st.teams[slot] = was; st.cur = slot; save(); drawTeam(); }); }; // the team you had can come back for a few seconds (since 1.56.0)
  $('go').onclick = function () { mode = null; startBattle(); };
  $('ladb').onclick = openLadder; $('ladx').onclick = function () { closeSheet('ladder'); }; $('drb').onclick = function () { openDraft(false); }; $('evb').onclick = function () { mode = { k: 'evo' }; startBattle(); };
  $('drx').onclick = function () { closeSheet('draft'); };
  ['detail', 'ladder', 'draft'].forEach(bindSheet); bindOnline();
  team().forEach(function (d) { scGet(d, true); });
  sgStart(); drawTeam(); drawOpts(); requestAnimationFrame(menuLoop); music('town'); addEventListener('resize', slotFit); try { document.fonts.load('20px "Arena Dot"'); } catch (e) { }
}
let menuN = 0; // the chosen team stands on the stage; the sprites on an open Pokémon's page
function menuLoop(now) {
  requestAnimationFrame(menuLoop); if (S || $('menu').classList.contains('hid')) return;
  sgFrame(now); if (!sgTn[-1] && (menuN = menuN + 1 & 31) === 0) sgThumbs(); if (PK.on) pkTick(now); if (!$('detail').classList.contains('open')) return;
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
  const ml = el('div', 'mvl'), no = []; m.mv.forEach(function (id, i) { const mv = MOVES[id], d = el('div'); d.style.setProperty('--c', TCOL[mv.t]); d.appendChild(el('b', '', mvName(m, i))); d.appendChild(el('span', '', TY[mv.t] + ' · ' + KLABEL[mv.k] + (mv.p ? ' · ' + mv.p : '') + (mv.hm ? ' · homing' : '') + ' · ' + (Math.round(mv.q.cd / 6) / 10) + 's')); ml.appendChild(d); miHang(d, mv, no, 'row', m.dex); });
  { const u = m.ultMv, c2 = el('div', 'ultl'); c2.appendChild(el('b', '', '★ ' + mvName(m, 9))); c2.appendChild(el('span', '', 'Ultimate · ' + TY[u.t] + ' · ' + KLABEL[u.kl])); ml.appendChild(c2); miHang(c2, u, no, 'row', m.dex); } box.appendChild(ml);
  const sts = el('div', 'stats2'); ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'].forEach(function (n, i) { const r = el('div', 'stat'), bar = el('i'), u = el('u'); u.style.width = Math.min(100, m.st[i] / 1.8) + '%'; bar.appendChild(u); r.appendChild(el('span', '', n)); r.appendChild(bar); r.appendChild(el('b', '', String(m.st[i]))); sts.appendChild(r); }); box.appendChild(sts);
  { const wrap = el('div', 'itm'), row = el('div', 'itrow'), desc = el('p', 'itd'); wrap.appendChild(el('h3', '', 'Held item'));
    const show = function () { const k = heldOf(m.dex); row.querySelectorAll('button').forEach(function (b) { const on = (b.dataset.k || '') === (k || ''); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); const it = k && itemOf(k, m.dex); desc.textContent = it ? it.n + ': ' + it.d : 'No item. Pick one to bring into battle.'; };
    const add = function (k, lab) { const b = el('button', 'itb'); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-label', lab); b.title = lab; if (k) b.appendChild(itemEl(k, m.dex)); else b.textContent = 'None'; b.onclick = function () { if (k && k !== 'mega') st.held[m.dex] = k; else if (!k && MEGA[m.dex]) st.held[m.dex] = 'none'; else delete st.held[m.dex]; save(); show(); drawTeam(); }; row.appendChild(b); };
    add('', 'None'); if (MEGA[m.dex]) add('mega', itemOf('mega', m.dex).n); ITEMS.forEach(function (it) { add(it.id, it.n); }); wrap.appendChild(row); wrap.appendChild(desc); box.appendChild(wrap); show(); artImg(ITEM_URL); }
  const cr = el('p', '', 'Sprites: loading artist credits…'); box.appendChild(cr);
  if (CROSS[m.dex]) cr.textContent = CROSS[m.dex].from + ' crossover fighter. ' + CROSS[m.dex].credit + '.';
  else Promise.all([scCredit(m.dex), MEGA[m.dex] ? scCredit(MEGA[m.dex].dex) : []]).then(function (r) { const by = r[0], mg = r[1]; cr.textContent = by.length ? 'Sprites by ' + by.join(', ') + (mg.length ? '; ' + MEGA[m.dex].name + ' by ' + mg.join(', ') : '') + (mg.length ? ',' : '') + ' via PMD Sprite Collab.' : 'Sprites via PMD Sprite Collab (artist list needs a connection).'; });
  scGet(m.dex, true);
  const T = team(), at = T.indexOf(m.dex), out = T[PK.at], acts = el('div', 'acts'), a = el('button', 'btn ' + (at >= 0 ? 'danger' : 'primary'), at >= 0 ? 'Take off the team' : out ? 'Swap for ' + BYDEX[out].name : 'Pick ' + m.name); a.type = 'button'; a.onclick = function () { closeSheet('detail'); pkPut(m.dex); }; acts.appendChild(a); // (into the place that is lit in the picker, pick.js)
  box.appendChild(acts); openSheet('detail');
}
