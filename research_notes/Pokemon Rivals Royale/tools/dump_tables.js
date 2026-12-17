// dump.js — extract self-contained object-literal tables from the minified sim bundle
const fs = require('fs');
const src = fs.readFileSync('links-DUD4OQb8.js', 'utf8');

// brace-match from index of '{', respecting strings/template literals
function matchObj(i) {
  let depth = 0, j = i, quote = null, esc = false;
  while (j < src.length) {
    const c = src[j];
    if (quote) {
      if (esc) { esc = false; }
      else if (c === '\\') esc = true;
      else if (c === quote) quote = null;
    } else {
      if (c === '"' || c === "'" || c === '`') quote = c;
      else if (c === '{') depth++;
      else if (c === '}') { depth--; if (depth === 0) return src.slice(i, j + 1); }
      else if (c === '[' || c === '(') { /* not tracked: literals are object-rooted */ }
    }
    j++;
  }
  throw new Error('unmatched at ' + i);
}

// find assignment: anchor regex -> object start index
function findAssign(anchorRe) {
  const m = src.match(anchorRe);
  if (!m) return null;
  // walk back to the '=' then forward to '{'
  let i = m.index;
  // find the '{' that opens this object: scan backward for '=' before anchor, then first '{' after it
  let eq = src.lastIndexOf('=', i);
  let brace = src.indexOf('{', eq);
  return brace;
}

const out = {};
const targets = [
  ['species_stats', /dex:1,name:`Bulbasaur`/],
  ['moves_meta', /tackle:\{name:`Tackle`/],
  ['localized', /\{en:\{species:\{/],
  ['mount_fly', /\bli=new Set\(\[/],
  ['mount_land', /\bui=new Set\(\[/],
  ['mount_surf', /\bdi=new Set\(\[/],
  ['storm_phases', /\bPo=\[\{/],
  ['locomotion', /\bYt=\{magikarp/],
  ['packs', /\bZt=\{pidgey/],
  ['status_durations', /\bwu=\{/],
];

for (const [name, re] of targets) {
  try {
    let i = findAssign(re);
    if (i === null) { console.log(name + ': NOT FOUND'); continue; }
    // for Set literals, matchObj gives the set's array contents object — handle differently
    let lit;
    if (src[i] === '{') lit = matchObj(i);
    else {
      // Set([...]) — match the array
      const a = src.indexOf('[', i);
      // simple bracket match
      let d = 0, j = a;
      while (j < src.length) { const c = src[j]; if (c === '[') d++; else if (c === ']') { d--; if (!d) break; } j++; }
      lit = src.slice(a, j + 1);
    }
    const val = eval('(' + lit + ')');
    const keys = typeof val === 'object' && val !== null ? Object.keys(val).length : (val.length ?? 0);
    fs.writeFileSync(name + '.json', JSON.stringify(val, null, 1));
    console.log(`${name}: OK ${keys} entries -> ${name}.json`);
  } catch (e) { console.log(`${name}: FAIL ${e.message}`); }
}
