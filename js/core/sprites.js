'use strict';
// Core: sprites by number: the SpriteCollab sheets, the HeartGold/SoulSilver walkers, people, and who drew them.

// ===== SPRITECOLLAB: all art is pulled straight from the repository by Pokedex number, nothing is stored in this file =====
const SC_BASE = new URLSearchParams(location.search).get('sc') || 'https://raw.githubusercontent.com/PMDCollab/SpriteCollab/master/';
const SC_ANIMS = ['Walk', 'Idle', 'Attack', 'Shoot', 'Charge', 'Hurt', 'Sleep', 'Hop'];
const SC_FALL = { Walk: ['Walk', 'Idle'], Idle: ['Idle', 'Walk'], Attack: ['Attack', 'Shoot', 'Walk'], Shoot: ['Shoot', 'Attack', 'Walk'], Charge: ['Charge', 'Idle', 'Walk'], Hurt: ['Hurt', 'Idle', 'Walk'], Sleep: ['Sleep', 'Idle', 'Walk'], Hop: ['Hop', 'Idle', 'Walk'], FlapAround: ['FlapAround', 'Walk', 'Idle'], Special0: ['Special0', 'Walk', 'Idle'], Hover: ['Hover', 'Walk', 'Idle'], Strike: ['Strike', 'Walk', 'Idle'] }; // (the last four: wings beating, see BR_FLYA)
const SC = {}, scQ = []; let scBusy = 0, scBusyL = 0;
const MEGA_S = 1.08, SHI = 50000; // (since 1.124.0) a shiny Pokemon's own sheets go by its number + this (20001 up are crossover fighters, 30001 up trainers)
const scX = [[], [], []], scXn = [0, 0, 0]; // (since 1.74.0) files that can wait, [from the sprite host, served with the game, the sound effects], in turn: the rest of a set's sheets once it can walk and stand, the cries, a Battle's effect pictures. One at a time while sets are loading from there (from anywhere, for the sound effects), six when none is, so on a slow phone network the Pokémon on screen come first
function scLater(loc, fs, d, pr) { const Q = scX[loc === 2 ? 2 : loc ? 1 : 0], p = scBo[d] ? -1 : pr | 0; fs.forEach(function (f) { f.d = d; f.pr = p; }); let i = Q.length; while (i > 0 && Q[i - 1].pr > p) i--; Q.splice.apply(Q, [i, 0].concat(fs)); scPump(); } // (loc 2: the sound effects' line) pr: 0 a set's sheets or a cry, 2 a picture, 3 a sound effect (in that order, each in turn)
const scBo = {}; function scBoost(dex) { scBo[dex] = 1; for (let k = 0; k < 3; k++) { const Q = scX[k], a = Q.filter(function (f) { return f.d === dex; }); a.forEach(function (f) { f.pr = -1; }); if (a.length) scX[k] = a.concat(Q.filter(function (f) { return f.d !== dex; })); } scPump(); } // (your own Pokémon's files go first: scGet(dex, 2))
const scTmp = document.createElement('canvas'), scTG = scTmp.getContext('2d', { willReadFrequently: true });
// Crossover fighters' sheets and portraits sit beside the page in cross/ (tools/cross/build.py), in the same layout. Their
// addresses carry a hash of the files (XV), so rebuilt ones are fetched again instead of the copy kept for 30 days.
const TR_V = '?v=2'; // the trainers' sheets (trainers/sprite/): bump when they're cut again, so the 30-day cache lets go
function portrait(dex) { const G = dex > MGA && dex < SHI ? MEGA[dex - MGA] : null; return CROSS[dex] ? 'cross/portrait/' + dex + '/Normal.png' + XV : SC_BASE + 'portrait/' + (G && !G.face ? scDir(dex - MGA) : scDir(dex)) + 'Normal.png'; } // (a Mega form with no portrait of its own shows its Pokemon's)
function scQFront(dex) { let i = 0; while (i < scQ.length && scBo[scQ[i]]) i++; scQ.splice(i, 0, dex); } // an urgent one waits behind your own team (since 1.105.0: each had gone to the very front, so with the slots busy the last one asked for came first)
function scGet(dex, urgent) {
  let set = SC[dex]; if (urgent === 2 && !scBo[dex]) scBoost(dex);
  if (!set) { set = SC[dex] = { st: 0, an: {}, h: 24, foot: 8, s: 1.7 }; if (urgent) scQFront(dex); else scQ.push(dex); scPump(); }
  else if (set.st === 0 && urgent) { const i = scQ.indexOf(dex); if (i > 0) { scQ.splice(i, 1); scQFront(dex); } }
  return set.st === 1 ? set : null;
}
function scMore(set, name) { const G = set.got || (set.got = {}); if (G[name] || !set.load) return; G[name] = 1; scPump1(set, name); } // (since 1.121.0) one more of a set's sheets, only when something needs it: a taxi's beating wings
function scPump1(set, name) { const q = set.load(name); if (q) q.then(function () { if (!set.an[name]) setTimeout(function () { set.got[name] = 0; }, 20000); }); } // (it didn't come: asked for again later)
function scLoc(dex) { return !!(TRAINER[dex] || CROSS[dex]) || netLocal(SC_BASE); } // sprites served with the game
function scPump() { // the game's own sprites get their own 4 slots, so a slow or offline sprite host never holds them up
  for (let i = 0; i < scQ.length && scBusyL < 4;) { if (scLoc(scQ[i])) { scBusyL++; scFetch(scQ.splice(i, 1)[0], 1); } else i++; }
  for (let i = 0; i < scQ.length && scBusy < 4;) { if (!scLoc(scQ[i])) { scBusy++; scFetch(scQ.splice(i, 1)[0], 0); } else i++; }
  for (let k = 0; k < 3; k++) { const idle = k === 2 ? !scBusy && !scBusyL && !scQ.length : !(k ? scBusyL : scBusy) && !scQ.some(function (d) { return !scLoc(d) === !k; }); while (scX[k].length && scXn[k] < (idle || scBo[scX[k][0].d] ? 6 : 1)) { scXn[k]++; Promise.resolve(scX[k].shift()()).then(function () { scXn[k]--; scPump(); }); } } // (then what can wait)
}
function scFetch(dex, loc) {
  const set = SC[dex], dir = TRAINER[dex] ? 'trainers/sprite/' + dex + '/' : CROSS[dex] ? 'cross/sprite/' + dex + '/' : SC_BASE + 'sprite/' + scDir(dex), v = CROSS[dex] ? XV : TRAINER[dex] ? TR_V : '';
  const done = function (ok, e) { set.st = ok ? 1 : -1; if (loc) scBusyL--; else scBusy--; scPump(); if (!ok && !(e && e.missing)) setTimeout(function () { if (SC[dex] === set) delete SC[dex]; }, 20000); }; // only a real 404 is final; anything else is asked for again
  getAsset(dir + 'AnimData.xml' + v).then(function (r) { return r.text(); }).then(function (xml) {
    const doc = new DOMParser().parseFromString(xml, 'text/xml'), meta = {}, list = doc.getElementsByTagName('Anim');
    for (let i = 0; i < list.length; i++) {
      const a = list[i], g = function (tag) { const e = a.getElementsByTagName(tag)[0]; return e ? e.textContent.trim() : ''; }, ds = a.getElementsByTagName('Duration'), dur = [];
      for (let j = 0; j < ds.length; j++) dur.push(Math.max(1, +ds[j].textContent || 1));
      meta[g('Name')] = { copy: g('CopyOf'), fw: +g('FrameWidth') || 0, fh: +g('FrameHeight') || 0, dur: dur, hit: +g('HitFrame') || 0 };
    }
    const load = function (name) {
      let file = name, m = meta[name];
      for (let hop = 0; m && m.copy && hop < 4; hop++) { file = m.copy; m = meta[file]; }
      if (!m || !m.fw || !m.fh || !m.dur.length) return null;
      return getAsset(dir + file + '-Anim.png' + v).then(function (r) { return r.blob(); }).then(function (b) {
        return new Promise(function (res) {
          const im = new Image(), u = URL.createObjectURL(b);
          im.onload = function () { URL.revokeObjectURL(u); let tot = 0; for (let j = 0; j < m.dur.length; j++) tot += m.dur[j]; set.an[name] = { img: im, fw: m.fw, fh: m.fh, dur: m.dur, tot: tot }; res(); };
          im.onerror = function () { URL.revokeObjectURL(u); res(); };
          im.src = u;
        });
      }, function () { });
    };
    set.load = load; return Promise.all(['Walk', 'Idle'].map(load)).then(function () {
      if (!set.an.Walk && !set.an.Idle) throw new Error('no sheets'); scMeasure(set, dex);
      scLater(loc, SC_ANIMS.filter(function (n) { return n !== 'Walk' && n !== 'Idle'; }).map(function (n) { return function () { return load(n); }; }), dex); // (since 1.74.0 the set is ready once it can walk and stand, and its other sheets follow as files that can wait: an attack drawn meanwhile falls back as SC_FALL says)
      done(true);
    });
  }).catch(function (e) { done(false, e); });
}
// Sheets have wide empty margins: measure the visible body once so every Pokemon stands on its feet at a sensible size.
function scMeasure(set, dex) {
  const a = set.an.Idle || set.an.Walk; let top = a.fh * 0.25, bot = a.fh * 0.7;
  try {
    scTmp.width = a.fw; scTmp.height = a.fh; scTG.clearRect(0, 0, a.fw, a.fh); scTG.drawImage(a.img, 0, 0, a.fw, a.fh, 0, 0, a.fw, a.fh);
    const d = scTG.getImageData(0, 0, a.fw, a.fh).data; let t0 = -1, b0 = -1;
    for (let y = 0; y < a.fh; y++) for (let x = 0; x < a.fw; x++) if (d[(y * a.fw + x) * 4 + 3] > 40) { if (t0 < 0) t0 = y; b0 = y; break; }
    if (t0 >= 0) { top = t0; bot = b0 + 1; }
  } catch (e) { }
  set.h = Math.max(8, bot - top); set.foot = bot - a.fh / 2; const m = monOf(dex), hs = clamp(0.8 + 0.35 * Math.log2(((m ? m.h : 10) / 10) / 0.7), 0.72, 1.85), b = m && m.base && dex > MGA && (SC[dex - MGA] || SC[m.base.dex]); set.s = b && b.st === 1 ? b.s * MEGA_S : clamp(42 * hs, 28, 86) / set.h; // real height drives on-screen size; a Mega form is drawn at the scale of the Pokemon it was, a little up, so it is as much bigger as its artist drew it
}
function scAnim(set, name) { const f = SC_FALL[name] || SC_FALL.Idle; for (let i = 0; i < f.length; i++) if (set.an[f[i]]) return set.an[f[i]]; return set.an.Walk || set.an.Idle; }
// One frame, feet at (x, y). Rows run: down, down-right, right, up-right, up, up-left, left, down-left.
function scCell(set, name, time, row) { // which frame (column) and facing (row) of which animation shows at this time
  const a = scAnim(set, name), still = name === 'Idle' && a !== set.an.Idle; let col = 0;
  if (!still) { let tm = time < 0 ? 0 : time; if (name === 'Attack' || name === 'Shoot' || name === 'Hurt' || name === 'Hop') tm = Math.min(tm, a.tot - 0.01); else tm %= a.tot; while (col < a.dur.length - 1 && tm >= a.dur[col]) { tm -= a.dur[col]; col++; } }
  scC.a = a; scC.col = col; scC.r = Math.max(1, Math.round(a.img.height / a.fh)) >= 8 ? row : 0; return scC;
}
const scC = { a: null, col: 0, r: 0 };
function scDraw(g, set, name, time, row, x, y, sc, wash, wv) {
  let kx = 1, ky = 1; if (set.ow) { owPose(name, time, row); x += OWP.x * sc; y += OWP.y * sc; kx = OWP.sx; ky = OWP.sy; } // (an HGSS walker: the pose made up)
  const C = scCell(set, name, time, row), a = C.a, r = C.r, sx = C.col * a.fw, sy = r * a.fh, w = a.fw * sc * kx, h = a.fh * sc * ky, dx = x - w / 2, dy = y - set.foot * sc * ky - h / 2;
  if (!wash && !wv) { g.drawImage(a.img, sx, sy, a.fw, a.fh, dx, dy, w, h); return; }
  if (scTmp.width !== a.fw || scTmp.height !== a.fh) { scTmp.width = a.fw; scTmp.height = a.fh; }
  scTG.globalCompositeOperation = 'source-over'; scTG.clearRect(0, 0, a.fw, a.fh); scTG.drawImage(a.img, sx, sy, a.fw, a.fh, 0, 0, a.fw, a.fh);
  if (wash) { scTG.globalCompositeOperation = 'source-atop'; scTG.fillStyle = wash; scTG.fillRect(0, 0, a.fw, a.fh); scTG.globalCompositeOperation = 'source-over'; }
  if (!wv) { g.drawImage(scTmp, 0, 0, a.fw, a.fh, dx, dy, w, h); return; }
  // the body is drawn in thin strips, each pushed sideways along a travelling wave
  const side = r === 2 || r === 6, n = side ? a.fw : a.fh;
  for (let i = 0; i < n; i += 2) { const o = Math.sin(wv.ph + i * wv.f) * wv.amp * sc; if (side) g.drawImage(scTmp, i, 0, 2, a.fh, dx + i * sc, dy + o, 2 * sc + 0.5, h); else g.drawImage(scTmp, 0, i, a.fw, 2, dx + o, dy + i * sc, w, 2 * sc + 0.5); }
}
// ===== HGSS WALKERS: the Royale's Pokemon walk the island as HeartGold/SoulSilver drew them following you (off since 1.25.0: BR_OW) =====
// One sheet each in assets/ow/pokemon (tools/ow/import_hgss_overworld.py, from veekun's overworld pack): the two steps of
// a walk, in the same eight facings as the sheets above. The poses the games never drew are made up (owPose): a lunge
// for an attack, a knock-back and a shake when hurt, a step in place when it stands, a squat when it sleeps. 1v1 battles
// and every menu keep the Mystery Dungeon sprites, and so does any Pokemon with no sheet.
const OW_V = '?v=1', OW = { st: 0, has: null, sets: {}, want: [] };
function owIndex() {
  if (OW.st) return; OW.st = 1;
  getAsset(ART_BASE + 'ow/pokemon/index.json' + OW_V).then(function (r) { return r.json(); }).then(function (j) { const h = {}; (j.dex || []).forEach(function (d) { h[d] = 1; }); OW.has = h; OW.st = 2; const w = OW.want; OW.want = []; w.forEach(owGet); },
    function (e) { OW.st = 3; OW.want = []; if (!(e && e.missing)) setTimeout(function () { OW.st = 0; }, 20000); }); // (until it is there, Mystery Dungeon sprites)
}
function owGet(dex) { // its sheet once it has loaded; null while it is on its way; undefined when there is none to wait for
  if (OW.st !== 2) { if (OW.st === 3) return undefined; if (OW.want.indexOf(dex) < 0) OW.want.push(dex); owIndex(); return null; }
  if (!OW.has[dex]) return undefined;
  let set = OW.sets[dex];
  if (!set) {
    set = OW.sets[dex] = { st: 0, an: {}, h: 24, foot: 8, s: 1.3, ow: 1 };
    getAsset(ART_BASE + 'ow/pokemon/' + dex + '.png' + OW_V).then(function (r) { return r.blob(); }).then(function (b) {
      return new Promise(function (res, rej) { const im = new Image(), u = URL.createObjectURL(b); im.onload = function () { URL.revokeObjectURL(u); res(im); }; im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('bad sheet')); }; im.src = u; });
    }).then(function (im) {
      const fw = im.width / 2, fh = im.height / 8, A = function (d) { let t = 0; for (let i = 0; i < d.length; i++) t += d[i]; return { img: im, fw: fw, fh: fh, dur: d, tot: t }; };
      set.an = { Walk: A([7, 7]), Idle: A([24, 24]), Attack: A([3, 60]), Shoot: A([3, 60]), Charge: A([4, 4]), Hurt: A([60]), Sleep: A([60]), Hop: A([5, 5]) }; // (an attack or a shot holds the second step)
      scMeasure(set, dex); set.st = 1;
    }).catch(function (e) { set.st = -1; if (!(e && e.missing)) setTimeout(function () { if (OW.sets[dex] === set) delete OW.sets[dex]; }, 20000); });
  }
  return set.st === 1 ? set : set.st === -1 ? undefined : null;
}
const OWP = { x: 0, y: 0, sx: 1, sy: 1 }, OW_DIR = [[0, 1], [0.7, 0.7], [1, 0], [0.7, -0.7], [0, -1], [-0.7, -0.7], [-1, 0], [-0.7, 0.7]]; // each facing as a step on the ground
function owPose(name, time, row) { // how far a walker moves (in its own pixels) and squashes to stand in for a pose
  const f = OW_DIR[row] || OW_DIR[0], t = time < 0 ? 0 : time; let l = 0, x = 0, y = 0, sx = 1, sy = 1;
  if (name === 'Attack') l = Math.sin(Math.min(1, t / 20) * Math.PI) * 7; // a lunge at the target and back
  else if (name === 'Shoot') l = -Math.sin(Math.min(1, t / 14) * Math.PI) * 2.5; // the kick of a shot
  else if (name === 'Charge') { x = (t >> 1) % 2 ? 0.5 : -0.5; sy = 1 + Math.sin(t * 0.4) * 0.04; sx = 2 - sy; } // a shiver as it gathers itself
  else if (name === 'Hurt') { const k = Math.max(0, 1 - t / 18); x = Math.sin(t * 2.1) * 2.2 * k; l = -1.5 * k; } // knocked back, shaking
  else if (name === 'Hop') { const k = Math.sin(Math.min(1, t / 16) * Math.PI); y = -k * 3; sy = 1 + k * 0.06; sx = 1 - k * 0.04; }
  else if (name === 'Sleep') { sy = 0.93 + Math.sin(t * 0.045) * 0.025; sx = 1.05; } // curled down, breathing
  OWP.x = x + f[0] * l; OWP.y = y + f[1] * l * 0.75; OWP.sx = sx; OWP.sy = sy;
}
let credNames = null;
function scCredit(dex, sh) { // (sh: of its shiny sheets, since 1.124.0)
  if (CROSS[dex] || TRAINER[dex]) return Promise.resolve([]);
  const get = function (u) { return getAsset(u).then(function (r) { return r.text(); }).catch(function () { return ''; }); };
  if (!credNames) credNames = get(SC_BASE + 'credit_names.txt').then(function (txt) { const n = {}; txt.split('\n').forEach(function (ln) { const c = ln.split('\t'); if (c.length >= 2) n[c[1].trim()] = c[0].trim(); }); return n; });
  return Promise.all([credNames, get(SC_BASE + 'sprite/' + scDir(sh ? dex + SHI : dex) + 'credits.txt')]).then(function (r) {
    const seen = {}, out = [];
    r[1].split('\n').forEach(function (ln) { const k = (ln.split('\t')[1] || '').trim(); if (!k || seen[k]) return; seen[k] = 1; out.push(r[0][k] || (k.charAt(0) === '<' ? 'SpriteCollab contributor' : k)); });
    return out;
  });
}
// ===== TRAINERS (trainers/): people, drawn by the same sprite loader as Pokemon, under numbers from 30001 on =====
// TRAINER[number]: a name, the name of its Pokemon Showdown portrait (slug) and the colour of its name plate (tone).
const TRAINER = {}; // (a page that has them fills this in: since 1.128.0)
