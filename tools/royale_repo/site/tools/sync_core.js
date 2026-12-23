#!/usr/bin/env node
// Brings the shared code over from Pokémon Arena, where it is kept up.
//
//   node tools/sync_core.js <folder>            from a checkout of pokemon-arena, as it stands
//   node tools/sync_core.js <folder> --check    changes nothing: says what is different there
//   node tools/sync_core.js --check             says whether the shared files here are still as they came (exits 1 if not)
//
// Shared are the files under WHAT: the code, its styles, and the pictures and sounds that code names. core.json says which commit they came from, with a
// checksum of each. A shared file that was changed here stops the sync: make that change in pokemon-arena, or it is lost the next time. (--force takes
// theirs all the same.) The page's list of core scripts is brought up to date too. Afterwards: node tests/run.js, then a release (tools/release.js).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), crypto = require('crypto');
const WHAT = ['js/core', 'css/core.css', 'assets/arena.png', 'assets/efk', 'assets/music', 'assets/sfx', 'assets/vendor'];

const walk = function (root, f) {
  const p = path.join(root, f); if (!fs.existsSync(p)) return [];
  return fs.statSync(p).isDirectory() ? fs.readdirSync(p).sort().flatMap(function (n) { return walk(root, f + '/' + n); }) : [f];
};
const sums = function (root) { const o = {}; WHAT.forEach(function (w) { walk(root, w).forEach(function (f) { o[f] = crypto.createHash('sha1').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 12); }); }); return o; };
const diff = function (a, b) { // what it takes to get from a to b
  const out = []; Object.keys(b).forEach(function (f) { if (!a[f]) out.push('new      ' + f); else if (a[f] !== b[f]) out.push('changed  ' + f); }); Object.keys(a).forEach(function (f) { if (!b[f]) out.push('gone     ' + f); });
  return out;
};
const git = function (root, args) { return cp.execFileSync('git', ['-C', root].concat(args), { encoding: 'utf8' }).trim(); };
const tags = function (html) { return html.match(/<script src="js\/core\/[^"]+"><\/script>/g) || []; }, bare = function (t) { return t.replace(/\?v=[^"]*/, ''); };

// core.json: where the shared files of the folder `to` came from, and how they looked
function note(to, from) {
  const page = fs.readFileSync(path.join(from, 'index.html'), 'utf8').match(/const VERSION = '([^']*)'/), owner = (function () { try { return git(from, ['remote', 'get-url', 'origin']).replace(/^.*[:/]([^/]+\/[^/]+?)(\.git)?$/, '$1'); } catch { return 'stev3n47/pokemon-arena'; } })();
  fs.writeFileSync(path.join(to, 'core.json'), JSON.stringify({ from: 'https://github.com/' + owner, commit: git(from, ['rev-parse', 'HEAD']), version: page && page[1], files: sums(to) }, null, 1) + '\n');
}

function main() {
  const arg = process.argv.slice(2), check = arg.indexOf('--check') >= 0, force = arg.indexOf('--force') >= 0, from = arg.filter(function (a) { return a.slice(0, 2) !== '--'; })[0], here = path.dirname(__dirname);
  const core = JSON.parse(fs.readFileSync(path.join(here, 'core.json'), 'utf8')), now = sums(here), mine = diff(core.files, now);
  if (mine.length) console.log('changed here since they came from ' + core.commit.slice(0, 7) + ' (' + core.version + '):\n  ' + mine.join('\n  '));
  if (!from) { if (!check) { console.error('node tools/sync_core.js <a checkout of pokemon-arena>'); process.exit(1); } if (!mine.length) console.log('the shared files are as they came from ' + core.commit.slice(0, 7) + ' (' + core.version + ')'); process.exit(mine.length ? 1 : 0); }
  if (!fs.existsSync(path.join(from, 'js/core/base.js'))) { console.error(from + ' is not a checkout of pokemon-arena (1.128.0 or later)'); process.exit(1); }
  const theirs = sums(from), todo = diff(now, theirs), at = git(from, ['rev-parse', 'HEAD']).slice(0, 7), P = path.join(here, 'index.html'), html = fs.readFileSync(P, 'utf8'), old = tags(html), v = (html.match(/const VERSION = '([^']*)'/) || [])[1];
  const list = tags(fs.readFileSync(path.join(from, 'index.html'), 'utf8')).map(function (t) { return bare(t).replace('.js"', '.js?v=' + v + '"'); });
  const page = old.map(bare).join() !== list.map(bare).join(); // (another list of scripts, or another order)
  if (!todo.length && !page) { console.log('nothing new in ' + at); if (!check && !mine.length) note(here, from); return; }
  console.log('from ' + at + ':\n  ' + todo.concat(page ? ['the page loads them in another order, or others'] : []).join('\n  ')); if (check) return;
  if (mine.length && !force) { console.error('stopped: bring the changes made here into pokemon-arena first, or use --force to drop them'); process.exit(1); }
  if (git(from, ['status', '--porcelain', '--'].concat(WHAT))) { console.error('stopped: that checkout has changes that are not committed, so no commit names what it holds'); process.exit(1); }
  todo.forEach(function (t) { const f = t.slice(9), to = path.join(here, f); if (t[0] === 'g') fs.unlinkSync(to); else { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(from, f), to); } });
  if (page) { const a = html.indexOf(old[0]), z = html.indexOf(old[old.length - 1]) + old[old.length - 1].length; fs.writeFileSync(P, html.slice(0, a) + list.join('\n') + html.slice(z)); }
  note(here, from); console.log('done. Now: node tests/run.js, then node tools/release.js <version>');
}
module.exports = { note: note };
if (require.main === module) main();
