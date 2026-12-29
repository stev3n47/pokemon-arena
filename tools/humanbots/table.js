// Writes js/battle/power.js from the ratings of rate.js. Usage: node table.js <hand1.json,hand2.json,…> <foe1.json,foe2.json,…>
// One letter a fighter, in the order of the game's list: A is a score of -0.75, each letter after it 0.06 more.
// (PORT as in battle.js: the order comes from the running game.) Run it again when fighters or moves change.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => { const read = s => Object.assign({}, ...s.split(',').map(f => JSON.parse(fs.readFileSync(f, 'utf8')))), H = read(process.argv[2]), F = read(process.argv[3]);
  const b = await chromium.launch({ args: ['--no-sandbox'] }), p = await b.newPage(); await p.goto('http://127.0.0.1:' + (process.env.PORT || 8099) + '/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1500);
  const L = await p.evaluate(() => MONS.map(m => m.dex)); await b.close(); const miss = L.filter(d => !H[d] || !F[d]); if (miss.length) { console.error('not rated:', miss.length, miss.slice(0, 9)); process.exit(1); }
  const row = R => L.map(d => String.fromCharCode(65 + Math.max(0, Math.min(25, Math.round((R[d][0] + 0.75) / 0.06))))).join(''), mean = R => (L.reduce((s, d) => s + R[d][0], 0) / L.length).toFixed(3);
  fs.writeFileSync(path.join(__dirname, '../../js/battle/power.js'), `'use strict';
// Battle: how each fighter does, measured (since 1.136.0). Written by tools/humanbots/table.js from tens of thousands of battles between a stand-in for a new
// player and the CPU on Normal: do not edit by hand. A letter a fighter, in the order of MONS: A is a score of -0.75, each letter after it 0.06 more.
// PW_HAND: the health left when that player leads three of it, less the health the foes have left. PW_FOE: the same against three of it (high: an easy foe).
const PW_HAND = '${row(H)}', PW_FOE = '${row(F)}', PW_MEAN = [${mean(H)}, ${mean(F)}];
function pwOf(S1, dex, k) { const m = BYDEX[dex], c = m ? S1.charCodeAt(m.i) : NaN; return c >= 65 ? (c - 65) * 0.06 - 0.75 : PW_MEAN[k]; }
function pwHand(dex) { return pwOf(PW_HAND, dex, 0); }
function pwFoe(dex) { return pwOf(PW_FOE, dex, 1); }
`); console.log('js/battle/power.js:', L.length, 'fighters, means', mean(H), mean(F)); })();
