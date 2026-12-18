// What the Royale shares with the rest of index.html: the names it uses from the rest of the script, and the names of its own
// that the rest reaches into. A planning aid for moving the Royale to its own repo (docs/ROYALE_SPLIT.md); approximate.
// Usage: node tools/royale_deps.js [index.html] [--json]
// How it reads the file: the inline <script> is cut into top-level pieces (each starts with a line at column 0 that is not a
// comment or a closing bracket); a piece declares the function / const / let / var / class names at its start. A piece is the
// Royale's when one of its names starts like the Royale's (br, BR, isl, stk, hd...) or it sits under one of the Royale's
// '// =====' section headers (but not under the Battle's '// ----- drawing' header, which sits inside SMOOTH MOTION).
// A piece uses a name when the name appears in it as a word, not after a '.' and not as an object key; strings and comments are
// skipped. A local variable that happens to share a top-level name counts as a use, so short common names (act, alive, seed)
// can show up where they are not really shared.
const fs = require('fs');
const file = process.argv.find((a, i) => i > 1 && !a.startsWith('--')) || 'index.html', asJson = process.argv.includes('--json');
const src = fs.readFileSync(file, 'utf8').split('\n');
const s0 = src.findIndex(l => l.trim() === '<script>'), s1 = src.lastIndexOf('</script>');
const L = src.slice(s0 + 1, s1), base = s0 + 2; // file line numbers, from 1
function code(line) { // the line without strings and comments
  let o = '', i = 0, q = null;
  while (i < line.length) { const c = line[i];
    if (q) { if (c === '\\') { i += 2; continue; } if (c === q) q = null; i++; continue; }
    if (c === '/' && line[i + 1] === '/') break;
    if (c === '/' && line[i + 1] === '*') { const e = line.indexOf('*/', i + 2); if (e < 0) break; i = e + 2; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; o += ' '; i++; continue; }
    o += c; i++; }
  return o;
}
const chunks = []; let cur = null, sec = '(head)', battleDraw = false;
for (let i = 0; i < L.length; i++) { const l = L[i];
  if (/^\/\/ =====/.test(l)) { sec = l.replace(/^\/\/ =+\s*/, '').replace(/[:(=].*$/, '').trim(); battleDraw = false; }
  if (/^\/\/ ----- drawing/.test(l)) battleDraw = true;
  if (/^[A-Za-z_$(!;\[]/.test(l)) { cur = { line: base + i, sec, battleDraw, names: [], text: [], bytes: 0 }; chunks.push(cur);
    let m; if ((m = /^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/.exec(l))) cur.names.push(m[1]);
    else if ((m = /^class\s+([A-Za-z_$][\w$]*)/.exec(l))) cur.names.push(m[1]);
    else if (/^(const|let|var)\s/.test(l)) { // the names at bracket depth 0, before each '='
      const c = code(l.replace(/^(const|let|var)\s+/, '')); let d = 0, tok = '', want = true;
      for (let k = 0; k < c.length; k++) { const ch = c[k];
        if ('([{'.includes(ch)) d++; else if (')]}'.includes(ch)) d--;
        if (d === 0 && want && /[\w$]/.test(ch)) { tok += ch; continue; }
        if (d === 0 && want && tok) { cur.names.push(tok); tok = ''; want = false; }
        if (d === 0 && ch === ',') want = true; if (d === 0 && ch === ';') break; }
      if (want && tok) cur.names.push(tok); } }
  if (cur) { cur.text.push(code(l)); cur.bytes += Buffer.byteLength(l) + 1; }
}
const def = new Map(); chunks.forEach((c, i) => c.names.forEach(n => { if (!def.has(n)) def.set(n, i); }));
chunks.forEach(c => { const T = c.text.join('\n').replace(/\.\s*[A-Za-z_$][\w$]*/g, ' ').replace(/([{,]\s*)[A-Za-z_$][\w$]*\s*:(?!:)/g, '$1 ');
  c.refs = [...new Set(T.match(/[A-Za-z_$][\w$]*/g) || [])].filter(n => def.has(n) && !c.names.includes(n)); });
const BRSEC = /BATTLE ROYALE|BR ISLAND|OUR GROUND|REACTIVE WATER|BR COMBAT|BR WILDS|THE POKEMON SCREEN|3D VIEW|SPRITE STACKING|SMOOTH MOTION|HGSS WALKERS/;
const BRNAME = /^(br|BR|isl|ISL|stk|STK|hd[A-Z]|HD_)/;
chunks.forEach(c => { c.br = c.names.some(n => BRNAME.test(n)) || (BRSEC.test(c.sec) && !c.battleDraw); });
const out = { bytes: { royale: 0, rest: 0 }, sections: {}, uses: {}, reachIns: {} };
chunks.forEach(c => { out.bytes[c.br ? 'royale' : 'rest'] += c.bytes; const S = out.sections[c.sec] = out.sections[c.sec] || { royale: 0, rest: 0 }; S[c.br ? 'royale' : 'rest'] += c.bytes;
  c.refs.forEach(n => { const d = chunks[def.get(n)];
    if (c.br && !d.br) { const U = out.uses[d.sec] = out.uses[d.sec] || {}; U[n] = (U[n] || 0) + 1; }
    if (!c.br && d.br) (out.reachIns[n] = out.reachIns[n] || []).push((c.names[0] || 'top-level code') + ' (line ' + c.line + ')'); }); });
if (asJson) { console.log(JSON.stringify(out, null, 1)); process.exit(0); }
const kb = n => (n / 1024).toFixed(0) + ' KB', all = out.bytes.royale + out.bytes.rest;
console.log('Script: ' + kb(all) + ', of which the Royale ' + kb(out.bytes.royale) + ' (' + Math.round(100 * out.bytes.royale / all) + '%).\n');
console.log('By section (Royale / rest):'); for (const k in out.sections) console.log('  ' + (k + ' '.repeat(44)).slice(0, 44) + (kb(out.sections[k].royale) + '       ').slice(0, 8) + ' / ' + kb(out.sections[k].rest));
let n = 0; for (const k in out.uses) n += Object.keys(out.uses[k]).length;
console.log('\nNames the Royale uses from the rest (' + n + '), by the section they live in, most used first:');
for (const k in out.uses) console.log('  ' + k + ': ' + Object.entries(out.uses[k]).sort((a, b) => b[1] - a[1]).map(e => e[0]).join(', '));
console.log('\nThe Royale\'s names the rest reaches into (' + Object.keys(out.reachIns).length + '):');
for (const k of Object.keys(out.reachIns).sort()) console.log('  ' + k + ' <- ' + out.reachIns[k].join(', '));
