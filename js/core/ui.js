'use strict';
// Core: page elements, text size, sheets, the back button, toasts, showing and hiding the menu, and the version check.
function tagEl(t) { const g = el('span', 'tag', TY[t]); g.style.setProperty('--c', TCOL[t]); g.style.color = TINK[t]; g.dataset.a = TY[t].slice(0, 3); return g; } // a type's label (since 1.61.0 in the type's own readable text colour; white on Electric was 1.9:1)
const TS_N = ['TEXT SIZE: NORMAL', 'TEXT SIZE: LARGE', 'TEXT SIZE: LARGEST'];
function tsApply() { const h = document.documentElement; h.classList.toggle('ts1', st.ts === 1); h.classList.toggle('ts2', st.ts === 2); tsFit(); } // the menus, sheets and cards at 1.15 or 1.3 times
function tsFit() { // at a larger size the header (its title on two lines) and the team row are taller: the team row sticks right under the header, and focus scrolls clear of both and of the bottom bar
  const h = document.documentElement, t = $('top'), d = $('dock'), b = $('bar'); if (!t || !b) return; const ds = d ? d.style : {};
  if (!st.ts) { ds.top = h.style.scrollPaddingTop = h.style.scrollPaddingBottom = ''; return; } if (!t.offsetHeight) return; // (normal: as the style sheet has it; and not while the menu is hidden)
  const z = function (e) { return parseFloat(getComputedStyle(e).zoom) || 1; }, zm = z($('menu')); // (offsetHeight is in the zoomed box's own pixels; the page's scroll padding is in the screen's)
  ds.top = t.offsetHeight + 'px'; h.style.scrollPaddingTop = getComputedStyle(t).position === 'sticky' ? Math.round((t.offsetHeight + (d ? d.offsetHeight : 0)) * zm + 8) + 'px' : '';
  if (b.offsetHeight) h.style.scrollPaddingBottom = Math.round(b.offsetHeight * z(b) + 13) + 'px';
}
tsApply(); try { const ro = new ResizeObserver(tsFit); ['top', 'dock', 'bar'].forEach(function (k) { if ($(k)) ro.observe($(k)); }); } catch (e) { addEventListener('resize', tsFit); }
function tsPill() { const b = el('button', 'pill on'); b.type = 'button'; b.id = 'setts'; b.textContent = TS_N[st.ts];
  b.onclick = function () { st.ts = (st.ts + 1) % 3; save(); tsApply(); b.textContent = TS_N[st.ts]; }; return b; }
let verRes = null, verAt = -1e9, verTok = 0; // the last answer ('' the newest, else the newer version), kept 10 minutes (since 1.104.0: each opening of Settings had fetched the whole page again)
function verShow(s, r) {
  s.textContent = ''; if (r === null) { s.textContent = 'Could not check for a newer version (offline?).'; return; } if (!r) { s.textContent = 'This is the newest version.'; return; } // (an older copy still cached somewhere is no update)
  const b = el('button', 'btn primary', 'Update to version ' + r); b.type = 'button'; b.onclick = function () { location.reload(); }; s.appendChild(b);
}
function verCheck() {
  $('verl').textContent = 'Version ' + VERSION + ' · ' + VDATE; const s = $('vers'); s.textContent = '';
  if (!/^https?:$/.test(location.protocol)) return; if (verRes !== null && performance.now() - verAt < 600000) { verShow(s, verRes); return; }
  s.textContent = 'Checking for a newer version…'; const tok = ++verTok; // (a late answer to an older check is dropped: a failed one had overwritten a newer one's answer)
  fetch(location.pathname, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw r.status; return r.text(); }).then(function (h) {
    const m = h.match(/const VERSION = '([^']+)'/); if (!m) throw 0;
    const vn = function (v) { return v.split('.').map(function (x) { return +x || 0; }); }, a = vn(m[1]), b0 = vn(VERSION); let d = 0; for (let i = 0; i < 3 && !d; i++) d = (a[i] || 0) - (b0[i] || 0);
    verRes = d > 0 ? m[1] : ''; verAt = performance.now(); if (tok === verTok) verShow(s, verRes);
  }).catch(function () { if (tok === verTok) verShow(s, null); });
}
// Portraits come through getAsset as blob URLs, one per Pokemon per visit; the list still loads them only as they scroll into view.
const pURL = {}, pP = {};
function purl(dex) { if (!pP[dex]) { pP[dex] = getAsset(portrait(dex)).then(function (r) { return r.blob(); }).then(function (b) { return (pURL[dex] = URL.createObjectURL(b)); }); pP[dex].catch(function () { delete pP[dex]; }); } return pP[dex]; }
function pset(im, dex) { if (pURL[dex]) { im.src = pURL[dex]; return; } purl(dex).then(function (u) { im.src = u; }, function () { im.style.visibility = 'hidden'; }); }
const pObs = window.IntersectionObserver ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { pObs.unobserve(e.target); pset(e.target, +e.target.dataset.p); } }); }, { rootMargin: '300px' }) : null;
function pimg(dex, eager) { const im = el('img'); im.decoding = 'async'; im.alt = ''; im.width = im.height = 40; im.onerror = function () { im.style.visibility = 'hidden'; }; if (eager || !pObs || pURL[dex]) pset(im, dex); else { im.dataset.p = dex; pObs.observe(im); } return im; }
// ===== SHEETS =====
const SHEET = {}; // what a sheet does besides (since 1.128.0): id: { open() before it opens, hold() true to stay open, shut() as it closes }
SHEET.settings = { open: function () { $('setleft').classList.toggle('hid', matchMedia('(pointer:fine)').matches); GAMES.forEach(function (g) { g.sets(); }); } }; // (the hand the touch controls suit only on a touch screen: since 1.63.0)
// sheets slide up from the bottom, close on a tap outside, a swipe down, or their Close button
function openSheet(id) { const s = $(id); const h = SHEET[id]; if (h && h.open) h.open(); const a = document.activeElement; if (!sheetFrom[id] && a && a !== document.body && !s.contains(a)) sheetFrom[id] = a; s.classList.remove('hid'); void s.offsetWidth; s.classList.add('open'); histOpen(); sheetInert();
  const box = s.firstElementChild; if (!box.contains(document.activeElement)) { box.tabIndex = -1; try { box.focus({ preventScroll: true }); } catch (x) { } } } // (since 1.60.0 the keyboard goes into the sheet: Tab starts at its first button, and the menu behind can't be reached until it closes)
const sheetFrom = {}; // the button that opened each sheet, for the keyboard to go back to
function sheetInert() { const any = !!document.querySelector('.sheet.open'); $('menu').inert = any; $('bar').inert = any; $('battle').inert = any; } // (since 1.120.0 a match too: its share sheet opens over it)
function sheetBack(id, ret) { let f = sheetFrom[id]; delete sheetFrom[id]; if (f && !f.isConnected && f.dataset && f.dataset.si) f = document.querySelector('#slots .slot[data-si="' + f.dataset.si + '"]'); /* a team slot is rebuilt when the team changes: the new one in its place (since 1.95.0) */ sheetInert(); if (ret) { if (f && !sheetFrom[ret]) sheetFrom[ret] = f; return; } const a = document.activeElement, s = $(id);
  if (f && f.isConnected && (!a || a === document.body || s.contains(a)) && !f.closest('[inert], .hid') && !(f.tagName === 'INPUT' && !matchMedia('(pointer:fine)').matches)) try { f.focus({ preventScroll: true }); } catch (x) { } } // (never back into the search box on a phone: that would pop up its keyboard)
const sheetRet = {}; // a sheet opened from Settings goes back to Settings when it closes (since 1.56.0)
function closeSheet(id) { const s = $(id), h = SHEET[id] || {}; if (s.classList.contains('hid') || (h.hold && h.hold())) return; if (h.shut) h.shut(); const ret = sheetRet[id]; delete sheetRet[id]; if (ret) { sheetBack(id, ret); openSheet(ret); } else histDone(); s.classList.remove('open'); if (!ret) sheetBack(id); const box = s.firstElementChild; box.style.transform = ''; setTimeout(function () { if (!s.classList.contains('open')) s.classList.add('hid'); }, 220); }
function bindSheet(id) {
  const s = $(id), box = s.firstElementChild; let y0 = null, dy = 0, t0 = 0, pid = null;
  s.addEventListener('click', function (e) { if (e.target === s) closeSheet(id); });
  box.addEventListener('pointerdown', function (e) { if (box.scrollTop > 0 || e.target.closest('button,a,input,textarea')) return; y0 = e.clientY; dy = 0; t0 = performance.now(); pid = e.pointerId; });
  box.addEventListener('pointermove', function (e) { if (y0 === null || e.pointerId !== pid) return; dy = Math.max(0, e.clientY - y0); if (dy > 6) { box.style.transition = 'none'; box.style.transform = 'translateY(' + dy + 'px)'; } });
  const end = function (e) { if (y0 === null || e.pointerId !== pid) return; const v = dy / Math.max(1, performance.now() - t0); y0 = null; box.style.transition = ''; if (dy > 110 || (dy > 30 && v > 0.5)) closeSheet(id); else box.style.transform = ''; };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
}
function bindSheets() { // the sheets every page has: Settings, and from it How to play, the save code and Credits
  $('gear').onclick = function () { openSheet('settings'); verCheck(); }; $('setx').onclick = function () { closeSheet('settings'); };
  $('credb').onclick = function () { closeSheet('settings'); openSheet('credits'); sheetRet.credits = 'settings'; }; $('credx').onclick = function () { closeSheet('credits'); };
  $('howb').onclick = function () { closeSheet('settings'); openSheet('how'); sheetRet.how = 'settings'; }; $('helpq').onclick = function () { openSheet('how'); }; // (the ? in the corner: How to play straight from the menu, since 1.58.0)
  $('howx').onclick = function () { closeSheet('how'); }; ['settings', 'credits', 'how', 'savecode'].forEach(bindSheet); bindSave();
}
let toastT = 0;
function toast(msg, btn, f) { const t = $('toast'); $('toastt').textContent = msg; t.classList.remove('top'); t.classList.toggle('wrap', msg.length > 44); const b = $('toastb'); b.textContent = btn || ''; b.classList.toggle('hid', !btn); b.onclick = function () { t.classList.add('hid'); clearTimeout(toastT); if (f) f(); }; t.classList.remove('hid'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.add('hid'); }, msg.length > 60 ? 9000 : 5000); }
function toastTop(msg) { toast(msg); $('toast').classList.add('top'); } // in a match: under the clock, where it covers no button and lets touches through (since 1.81.0)
function hideSheet(id) { const s = $(id); s.classList.remove('open'); s.classList.add('hid'); s.firstElementChild.style.transform = ''; delete sheetRet[id]; delete sheetFrom[id]; sheetInert(); histDone(); }
// The phone's Back button (and the browser's): while a sheet or a match is up, one history entry of our own is on top, so Back closes the sheet or pauses instead of leaving the page (since 1.56.0)
let histG = false, histSkip = 0; // histG: our entry is on top; histSkip: our own step back is still under way
function histBusy() { return !!document.querySelector('.sheet.open') || GAMES.some(function (g) { return g.on() || g.busy(); }); }
function histOpen() { if (histG || histSkip) return; try { history.pushState({ pa: 1 }, ''); histG = true; } catch (e) { } } // a panel opened while a step back is under way waits for it (since 1.116.0): its entry had been the one taken off, and closing it then left the page
function histDone() { setTimeout(function () { if (histG && !histBusy()) { histG = false; histSkip++; history.back(); } }, 0); } // nothing left open: take our entry back off
window.addEventListener('popstate', function () {
  if (histSkip > 0) { histSkip--; if (histBusy()) histOpen(); return; } histG = false;
  const open = document.querySelectorAll('.sheet.open'), sh = open.length ? open[open.length - 1] : null;
  if (sh) closeSheet(sh.id);
  else { const g = game(); if (g) g.back(); } // (in a match it is the game's: most pause, and again resume)
  setTimeout(function () { if (histBusy()) histOpen(); }, 0);
});
let menuY = 0; // where the menu was scrolled to before a match (since 1.56.0 you come back to it)
function hid(id, on) { const e = $(id); if (e) e.classList.toggle('hid', on); } // (a page has only what its games need)
function matchOn(me) { GAMES.forEach(function (g) { if (g !== me) g.stop(); }); } // a match of me begins: another game's makes way
function matchShow() { // the match's screen takes the menu's place, and any sheet still open closes
  document.querySelectorAll('.sheet:not(.hid)').forEach(function (s) { hideSheet(s.id); }); if (!$('menu').classList.contains('hid')) menuY = window.scrollY; histOpen(); // (Back pauses the match: since 1.56.0)
  ['toast', 'menu', 'bar', 'over', 'coach', 'paused'].forEach(function (id) { hid(id, true); }); hid('battle', false); $('battle').classList.toggle('lefty', !!st.left); }
function matchHide() { // and gives it back
  ['battle', 'over', 'coach', 'paused'].forEach(function (id) { hid(id, true); }); hid('menu', false); hid('bar', false); PAGE.back(); window.scrollTo(0, menuY); music('town'); histDone(); }
