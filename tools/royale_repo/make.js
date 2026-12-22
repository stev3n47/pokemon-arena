#!/usr/bin/env node
// Puts the Royale's own repository together from this one (docs/ROYALE_SPLIT.md, step 4). Nothing here is changed.
//
//   node tools/royale_repo/make.js <folder> [--name "Isle 151"] [--repo isle-151] [--owner stev3n47]
//
// The folder must be new or empty (a fresh clone, with nothing but .git, is fine). It takes, as they stand here:
//   the shared code (js/core, css/core.css) and the Royale's (js/royale, css/royale.css), its pictures, sounds, trainers and tools;
//   and from tools/royale_repo/site what is the new game's own: its page, start screen, README, docs and tests.
// Then it writes the list of scripts into the page (in the order this page loads them), docs/HISTORY.md (this game's change log up to here)
// and core.json (the commit the shared code came from, see tools/sync_core.js there), puts the name in, and runs the release check and the layer check.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), HERE = path.dirname(path.dirname(__dirname)), SITE = path.join(__dirname, 'site');
const arg = process.argv.slice(2), opt = function (k, d) { const i = arg.indexOf('--' + k); return i < 0 ? d : arg.splice(i, 2)[1]; };
const NAME = opt('name', 'Isle 151'), REPO = opt('repo', 'isle-151'), OWNER = opt('owner', 'stev3n47'), OUT = arg[0] && path.resolve(arg[0]);
const die = function (s) { console.error(s); process.exit(1); };
if (!OUT) die('node tools/royale_repo/make.js <folder> [--name "Isle 151"] [--repo isle-151] [--owner stev3n47]');
if (/["\\<>`$]/.test(NAME)) die('the name goes into the page and its script as it is: without quotes, < > and the like');
if (!/^[A-Za-z0-9._-]+$/.test(REPO) || !/^[A-Za-z0-9-]+$/.test(OWNER)) die('--repo and --owner as GitHub writes them');
if (fs.existsSync(OUT) && fs.readdirSync(OUT).some(function (f) { return f !== '.git'; })) die(OUT + ' is not empty');
const git = function () { return cp.execFileSync('git', ['-C', HERE].concat([].slice.call(arguments)), { encoding: 'utf8' }).trim(); };

// ----- what comes along from here -----
const TAKE = ['js/core', 'js/royale', 'css/core.css', 'css/royale.css', 'trainers',
  'assets/arena.png', 'assets/br_items.png', 'assets/efk', 'assets/music', 'assets/sfx', 'assets/vendor',
  'tools/airship', 'tools/ground', 'tools/hgss', 'tools/humanbots', 'tools/pmdfx', 'tools/sea', 'tools/sfx', 'tools/spritestack', 'tools/surf', 'tools/town',
  'tools/build_br_items.py', 'tools/build_br_moves.py', 'tools/efk_export.py', 'tools/eslint.config.mjs', 'tools/release.js', 'tools/pixelfx_bundle.mjs',
  'tools/import_gen4_trainers.py', 'tools/gen4_manifest.json', 'tools/import_gen5_trainers.py', 'tools/gen5_manifest.json', 'tools/import_trainers.py', 'tools/polish_trainers.py'];
const LEAVE = ['tools/humanbots/battle.js']; // (Battle's)
const dirty = git('status', '--porcelain', '--', ...TAKE); if (dirty) console.log('not committed here yet, taken as it stands:\n' + dirty.split('\n').slice(0, 12).join('\n'));
const skip = function (f) { const r = path.relative(HERE, f).split(path.sep).join('/'); return LEAVE.indexOf(r) >= 0 || /(^|\/)(__pycache__|node_modules|\.cache)(\/|$)/.test(r); };
TAKE.forEach(function (t) { fs.cpSync(path.join(HERE, t), path.join(OUT, t), { recursive: true, filter: function (f) { return !skip(f); } }); });
fs.cpSync(SITE, OUT, { recursive: true, filter: function (f) { return !/(^|\/)(__pycache__|node_modules)(\/|$)/.test(f); } });

// ----- the page: its scripts in this page's order -----
const here = fs.readFileSync(path.join(HERE, 'index.html'), 'utf8'), page = path.join(OUT, 'index.html'), ver = fs.readFileSync(page, 'utf8').match(/const VERSION = '([^']*)'/)[1];
const tags = function (layer) { const L = here.match(new RegExp('<script src="js/' + layer + '/[^"?]+', 'g')) || []; if (!L.length) die('no ' + layer + ' scripts in index.html'); return L.map(function (s) { return s + '?v=' + ver + '"></script>'; }).join('\n'); };
let html = fs.readFileSync(page, 'utf8'); [['<!-- CORE -->', 'core'], ['<!-- ROYALE -->', 'royale']].forEach(function (m) { if (html.split(m[0]).length !== 2) die('no place for the ' + m[1] + ' scripts in the page'); html = html.replace(m[0], function () { return tags(m[1]); }); }); fs.writeFileSync(page, html);

// ----- where it comes from -----
const at = git('rev-parse', 'HEAD'), was = here.match(/const VERSION = '([^']*)', VDATE = '([^']*)'/);
require(path.join(OUT, 'tools', 'sync_core.js')).note(OUT, HERE); // (core.json)
const log = fs.readFileSync(path.join(HERE, 'docs', 'CHANGELOG.md'), 'utf8'), first = log.search(/^## /m); if (first < 0) die('no entries in docs/CHANGELOG.md');
const old = log.match(/^## [0-9.]+/gm).pop().slice(3), SRC = 'https://github.com/' + OWNER + '/pokemon-arena/', links = log.slice(first).replace(/\]\((?!https?:|#)([^)#]+)/g, function (m, u) { return '](' + SRC + 'blob/' + at + '/' + path.posix.normalize('docs/' + u); }); // (what an entry points to is there, as it was then)
fs.writeFileSync(path.join(OUT, 'docs', 'HISTORY.md'), '# History: up to 2.0.0\n\n' + NAME + ' began as a mode of [Pokémon Arena](' + SRC + '), called the Royale. It came in with version 1.10.0, on 9 December 2026, and grew there up to ' + was[1] + ', on ' + was[2] +
  '. Below are that game\'s releases from ' + old + ' on, as they were written, those of its other mode, Battle, included, since the shared code changed with both. Earlier ones are in that repository\'s commits, as is the full history of every file: the first commit here was made from [`' + at.slice(0, 7) + '`](' + SRC + 'commit/' + at +
  ') there. This game\'s own releases start at 2.0.0: [CHANGELOG.md](CHANGELOG.md).\n\nA comment in the code that says "since 1.x.0" means a version of Pokémon Arena.\n\n' + links);

// ----- the name -----
const TEXT = /\.(html|md|js|mjs|css|json|webmanifest|py|txt|sh)$/, own = function (d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap(function (e) { const f = path.join(d, e.name); return e.isDirectory() ? own(f) : [f]; }); };
own(SITE).map(function (f) { return path.join(OUT, path.relative(SITE, f)); }).filter(function (f) { return TEXT.test(f) && fs.existsSync(f); }).forEach(function (f) {
  const a = fs.readFileSync(f, 'utf8'), b = a.split('stev3n47').join(OWNER).split('isle-151').join(REPO).split('Isle 151').join(NAME); if (a !== b) fs.writeFileSync(f, b); });

// ----- does it hang together? -----
const run = function (what, cmd, args) { const r = cp.spawnSync(cmd, args, { cwd: OUT, encoding: 'utf8' }), out = ((r.stdout || '') + (r.stderr || '')).trim(); console.log((r.status === 0 ? 'ok    ' : 'NOT OK ') + what + (out ? ': ' + out.split('\n').slice(-6).join('\n       ') : '')); return r.status === 0; };
let ok = run('release check', process.execPath, ['tools/release.js', '--check']);
if (process.env.ESLINT) ok = run('layer check', process.env.ESLINT, ['-c', 'tools/eslint.config.mjs', 'js', 'sw.js']) && ok; else console.log('       (layer check: npx eslint@9 -c tools/eslint.config.mjs js sw.js, in the new folder; ESLINT=<path to eslint> runs it here)');
const all = own(OUT).filter(function (f) { return f.indexOf(path.join(OUT, '.git') + path.sep) !== 0; }), size = all.reduce(function (n, f) { return n + fs.statSync(f).size; }, 0);
console.log(all.length + ' files, ' + (size / 1048576).toFixed(1) + ' MB in ' + OUT + ', from ' + at.slice(0, 7)); process.exit(ok ? 0 : 1);
