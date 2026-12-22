'use strict';
// Core: settings and the save, kept in the browser; the save code. Each game adds what it keeps (svIn).

// ===== SETTINGS AND THE SAVE =====
const SAVE = SITE.save; let SV = {}; // SV: the save as the page found it. Each game takes its own part from it (svIn), and what no game here knows stays in it (since 1.128.0)
try { const s = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (s && typeof s === 'object' && !Array.isArray(s)) SV = s; } catch (e) { }
let st = { diff: 'normal', snd: true, mus: true, shake: true, shkSet: false, efk: true, pfx: true, mfx: true, left: false, ts: 0, sv: 0, mv: 0 };
function cnt(v) { v = Math.floor(+v); return v > 0 ? Math.min(v, 1e9) : 0; } // (a count: a whole number, 0 up; before 1.62.0 a broken one could read as negative, or wrap past two billion)
function svIn(o, f) { Object.assign(st, o); try { f(SV); } catch (e) { } } // a part of the save: how it starts (o), and what is read into it
function svOn(s, ks) { ks.forEach(function (k) { if (typeof s[k] === 'boolean') st[k] = s[k]; }); }
svIn({}, function (s) {
  if (s.diff === 'easy' || s.diff === 'normal' || s.diff === 'hard') st.diff = s.diff; svOn(s, ['snd', 'mus', 'shake', 'efk', 'pfx', 'mfx', 'left', 'shkSet']);
  if (s.ts === 1 || s.ts === 2) st.ts = s.ts; // (since 1.85.0) TEXT SIZE: 0 normal, 1 large, 2 largest
  if (s.sv === 1 || s.sv === 2) st.sv = s.sv; if (s.mv === 1 || s.mv === 2) st.mv = s.mv; }); // (since 1.86.0) SOUND and MUSIC levels: 0 100%, 1 60%, 2 30%
const shkSaved = st.shake; try { if (matchMedia('(prefers-reduced-motion: reduce)').matches && !st.shkSet) st.shake = false; } catch (e) { } // a device set to reduce motion starts with SHAKE off (Settings still turns it on): since 1.57.0. Since 1.95.0 only a SHAKE you chose in Settings is kept: every save holds "shake", so any save had counted as a choice
let scHold = false; // (since 1.87.0) set once a save code is loaded: nothing may save over it before the page reloads
function stOut() { const o = Object.assign({}, SV, st); if (!st.shkSet) o.shake = shkSaved; return o; } // what a save holds: a SHAKE that reduce motion turned off is not a choice, so the save keeps what it had (since 1.105.0; it had been saved, and stayed off on a device without reduce motion)
function save() { if (scHold) return; try { localStorage.setItem(SAVE, JSON.stringify(stOut())); } catch (e) { } }
// SAVE CODE (since 1.87.0): everything saved, as text to keep or to carry to another browser. PA1: and then the save's JSON, in UTF-8, as base64
const SC_P = 'PA1:';
function scMake() { const u = new TextEncoder().encode(JSON.stringify(stOut())); let b = ''; for (let i = 0; i < u.length; i += 4096) b += String.fromCharCode.apply(null, u.subarray(i, i + 4096)); return SC_P + btoa(b); }
function scRead(t) { // the save in a pasted code, or null (a code cut short, or anything else)
  t = String(t || ''); if (t.length > 200000) return null; const at = t.indexOf(SC_P); if (at < 0) return null;
  const parts = t.slice(at + SC_P.length).split(/\s+/), tok = []; for (let k = 0; k < parts.length && tok.length < 200; k++) { const m = parts[k].match(/^[A-Za-z0-9+/]*={0,2}/)[0]; if (m) tok.push(m); if (m !== parts[k] || /=$/.test(m)) break; } // (the code's pieces, if a mail or a note broke it over lines, up to the first word that is not all code)
  for (let n = tok.length; n > 0; n--) { const v = scDec(tok.slice(0, n).join('')); if (v) return v; } return null; // (then the longest run of them that is a save: words after a code, as a signature, are left out; since 1.88.0)
}
function scDec(b) { try { const a = atob(b), u = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) u[i] = a.charCodeAt(i);
  const v = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(u)); return v && typeof v === 'object' && !Array.isArray(v) && GAMES.some(function (g) { return g.saved(v); }) ? v : null; } catch (e) { return null; } }
function plur(n, a, b) { return n + ' ' + (n === 1 ? a : b || a + 's'); }
function scSum(v) { return GAMES.map(function (g) { return g.sum(v); }).filter(Boolean).join(', '); } // what a save holds, in words: Battle's teams, badges and wins, the Royale's matches
let scArm = 0;
function scSay(t, c) { const e = $('scstat'); e.textContent = t; e.className = 'onstat' + (c ? ' ' + c : ''); }
function scOpen() { scArm = 0; $('scload').textContent = 'Load this code'; $('scin').value = ''; scSay(''); $('scshare').classList.toggle('hid', !navigator.share); openSheet('savecode'); }
function bindSave() {
  $('saveb').onclick = function () { closeSheet('settings'); scOpen(); sheetRet.savecode = 'settings'; }; $('scx').onclick = function () { closeSheet('savecode'); };
  $('sccopy').onclick = function () { const c = scMake(), b = this; (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(c) : Promise.reject()).then(function () {
    b.textContent = 'Copied!'; setTimeout(function () { b.textContent = 'Copy my code'; }, 1600); scSay('Copied your code: ' + scSum(st) + '. Paste it into a note, or a message to yourself.', 'ok');
  }, function () { const t = $('scin'); t.value = c; t.focus(); t.select(); scSay('Your code is in the box. Copy it from there.', ''); }); }; // (no clipboard here: the code goes in the box, chosen, to copy by hand)
  $('scshare').onclick = function () { if (navigator.share) navigator.share({ title: SITE.name + ' save code', text: scMake() }).then(function () { scSay('Shared your code: ' + scSum(st) + '.', 'ok'); }, function () { }); };
  $('scin').addEventListener('input', function () { if (scArm) { scArm = 0; $('scload').textContent = 'Load this code'; scSay(''); } });
  $('scload').onclick = function () { const t = $('scin').value, v = scRead(t), b = this;
    if (!v) { scArm = 0; b.textContent = 'Load this code'; scSay(t.trim() ? 'That is not a whole save code. Copy all of it, from PA1: to the end, and paste it again.' : 'Paste a save code in the box first.', 'err'); return; }
    if (!(scArm > performance.now())) { scArm = performance.now() + 10000; b.textContent = 'Yes, load it'; scSay('This code has ' + scSum(v) + '. It replaces what this browser has now: ' + scSum(st) + '. Press again to load it.', ''); return; } // (a second press within 10 seconds loads it)
    scArm = 0; try { sessionStorage.setItem(SITE.id + '.sc', '1'); } catch (e) { } try { localStorage.setItem(SAVE, JSON.stringify(v)); } catch (e) { try { sessionStorage.removeItem(SITE.id + '.sc'); } catch (x) { } scSay('This browser is blocking storage, so a code can not be loaded here.', 'err'); return; } // (the note for after the reload first: since 1.88.0 a refusal there no longer leaves the save replaced but unheld)
    scHold = true; b.textContent = 'Loading…'; scSay('Loaded. Starting again with it…', 'ok'); setTimeout(function () { location.reload(); }, 350); }; // (the page starts again with the code's save, read and checked like any save)
}
try { if (sessionStorage.getItem(SITE.id + '.sc')) { sessionStorage.removeItem(SITE.id + '.sc'); setTimeout(function () { toast('Save code loaded: ' + scSum(st), 'OK'); }, 900); } } catch (e) { } // (since 1.87.0) back after loading a save code
try { localStorage.setItem(SAVE + '-t', '1'); localStorage.removeItem(SAVE + '-t'); } catch (e) { setTimeout(function () { toast('This browser is blocking storage, so your records and settings last only until the page closes', 'OK'); }, 900); } // say so once, on the menu (since 1.63.0: before, nothing said so)
