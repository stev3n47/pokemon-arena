// Every check there is. It ends with 1 if anything is wrong.
//
//   node tests/run.js                all of them (about five minutes on four cores)
//   node tests/run.js files code     only these: files, code, match, net, browser
//
//   files     the version number is the same everywhere, every file and every link in the documents is there, the shared code is as it came
//   code      every script can be read, and the layer check (docs/CODE.md); it needs ESLint 9:  npm install --no-save eslint@9
//   match     whole matches in node                      match.js
//   net       online matches in node                     net.js
//   browser   the page as people use it                  browser.js, needs Playwright
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), ROOT = path.dirname(__dirname);
const want = process.argv.slice(2), bad = [], skipped = [];
const say = function (ok, what, more) { console.log((ok ? 'PASS ' : 'FAIL ') + what + (more ? '\n     ' + more.trim().split('\n').join('\n     ') : '')); if (!ok) bad.push(what); };
const skip = function (what, why) { console.log('SKIP ' + what + ': ' + why); skipped.push(what); };
const walk = function (d) { return fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(function (e) { return e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]; }); };
const node = function (what, args) { const r = cp.spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8' }); say(r.status === 0, what, r.status === 0 ? '' : r.stdout + r.stderr); };
const long = function (what, file) { const r = cp.spawnSync(process.execPath, [file], { cwd: ROOT, stdio: 'inherit' }); if (r.status !== 0) bad.push(what); }; // (these say PASS or FAIL themselves, as they go)

const PARTS = {
  files: function () {
    node('one version', ['tools/release.js', '--check']);
    if (fs.existsSync(path.join(ROOT, 'core.json'))) node('the shared code is as it came', ['tools/sync_core.js', '--check']);
    const gone = [], docs = ['README.md', 'trainers/README.md'].concat(walk('docs'), walk('assets')).filter(function (f) { return /\.md$/.test(f); });
    docs.forEach(function (f) { // links and pictures that point into this repository
      for (const m of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)/g)) if (!fs.existsSync(path.join(ROOT, path.dirname(f), m[1]))) gone.push(f + ' points to ' + m[1]);
    });
    ['index.html', 'manifest.webmanifest'].forEach(function (f) { // the pictures the page and the app's description name
      for (const m of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/assets\/[\w./-]+\.\w+/g)) if (!fs.existsSync(path.join(ROOT, m[0]))) gone.push(f + ' names ' + m[0]);
    });
    say(!gone.length, 'links and pictures', Array.from(new Set(gone)).join('\n'));
  },
  code: function () {
    const wrong = []; ['sw.js'].concat(walk('js'), walk('tests'), walk('tools')).filter(function (f) { return /\.js$/.test(f); }).forEach(function (f) {
      try { new vm.Script('(function () {' + fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^#!.*/, '') + '\n})', { filename: f }); } catch (e) { wrong.push(f + ': ' + e.message); } });
    say(!wrong.length, 'every script can be read', wrong.join('\n'));
    const es = [process.env.ESLINT, path.join(ROOT, 'node_modules', '.bin', 'eslint')].find(function (f) { return f && fs.existsSync(f); });
    if (!es) return skip('layer check', 'it needs ESLint 9 (npm install --no-save eslint@9)');
    const r = cp.spawnSync(es, ['-c', 'tools/eslint.config.mjs', 'js', 'sw.js'], { cwd: ROOT, encoding: 'utf8' }); say(r.status === 0 && !r.stdout.trim(), 'layer check', r.stdout + r.stderr);
  },
  match: function () { long('match', 'tests/match.js'); },
  net: function () { long('net', 'tests/net.js'); },
  browser: function () { long('browser', 'tests/browser.js'); }
};
const odd = want.filter(function (w) { return !PARTS[w]; }); if (odd.length) { console.error('there is no ' + odd.join(', ') + ': ' + Object.keys(PARTS).join(', ')); process.exit(1); }
const T0 = Date.now(); Object.keys(PARTS).forEach(function (k) { if (!want.length || want.indexOf(k) >= 0) PARTS[k](); });
console.log('\n' + (bad.length ? 'Not right: ' + bad.join(', ') : 'All fine') + (skipped.length ? ' (skipped: ' + skipped.join(', ') + ')' : '') + ', ' + Math.round((Date.now() - T0) / 1000) + ' s'); process.exit(bad.length ? 1 : 0);
