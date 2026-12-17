const fs = require('fs');
const src = fs.readFileSync('links-DUD4OQb8.js', 'utf8');

function match(i, open, close) {
  let depth = 0, j = i, quote = null, esc = false;
  while (j < src.length) {
    const c = src[j];
    if (quote) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === quote) quote = null;
    } else {
      if (c === '"' || c === "'" || c === '`') quote = c;
      else if (c === open) depth++;
      else if (c === close) { depth--; if (depth === 0) return src.slice(i, j + 1); }
    }
    j++;
  }
  throw new Error('unmatched');
}

function grab(name, anchorRe, kind) {
  const m = src.match(anchorRe);
  if (!m) return console.log(name + ': NOT FOUND');
  const eq = src.lastIndexOf('=', m.index);
  const open = kind === 'obj' ? '{' : '[';
  const close = kind === 'obj' ? '}' : ']';
  const i = src.indexOf(open, eq);
  const lit = match(i, open, close);
  const val = eval('(' + lit + ')');
  fs.writeFileSync(name + '.json', JSON.stringify(val, null, 1));
  console.log(`${name}: ${val.length ?? Object.keys(val).length} entries`);
}

grab('storm_phases', /\bPo=\[\{wait/, 'arr');
grab('mount_fly', /\bli=new Set\(\[`/, 'arr');
grab('mount_land', /\bui=new Set\(\[`/, 'arr');
grab('mount_surf', /\bdi=new Set\(\[`/, 'arr');
grab('encounters', /"kanto-power-plant":\[/, 'obj');
grab('items', /items:\{"poke-ball"/, 'obj');
grab('challenge_presets', /\bS_=\[\{id:`final-circle`/, 'arr');
grab('ball_flair', /\b_r=\[W\(`premier`/, 'arr');
