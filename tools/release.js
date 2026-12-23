#!/usr/bin/env node
// A release: raises the version number, and with it the address of every file the page loads (?v=), so that no browser plays a mix of two versions.
//
//   node tools/release.js 1.129.0                      sets the number, dated today
//   node tools/release.js 1.129.0 "3 January 2027"     or with a date
//   node tools/release.js --check                      changes nothing: says what does not fit (and exits 1)
//
// The number and its date are in index.html (VERSION, VDATE). Add the release's notes at the top of docs/CHANGELOG.md yourself.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.dirname(__dirname), PAGE = path.join(ROOT, 'index.html');
const VER = /const VERSION = '([^']*)', VDATE = '([^']*)';/, FILE = /((?:src|href)="(?:js|css)\/[^"?]+)\?v=([^"]*)"/g;
let html = fs.readFileSync(PAGE, 'utf8'); const arg = process.argv.slice(2), was = html.match(VER);
if (!was) { console.error('no VERSION line in index.html'); process.exit(1); }
if (arg[0] && arg[0] !== '--check') {
  if (!/^\d+\.\d+\.\d+$/.test(arg[0])) { console.error('a version looks like 1.129.0'); process.exit(1); }
  const d = new Date(), date = arg[1] || d.getDate() + ' ' + d.toLocaleString('en-GB', { month: 'long' }) + ' ' + d.getFullYear();
  html = html.replace(VER, function () { return "const VERSION = '" + arg[0] + "', VDATE = '" + date + "';"; }).replace(FILE, function (m, f) { return f + '?v=' + arg[0] + '"'; });
  fs.writeFileSync(PAGE, html); console.log(was[1] + ' (' + was[2] + ') -> ' + arg[0] + ' (' + date + ')');
}
// what must fit together
const bad = [], v = html.match(VER)[1], seen = {}; let m;
while ((m = FILE.exec(html))) { const f = m[1].replace(/^\w+="/, ''); if (m[2] !== v) bad.push(f + ' is asked for as ' + m[2] + ', the game is ' + v); if (seen[f]) bad.push(f + ' is loaded twice'); seen[f] = true; if (!fs.existsSync(path.join(ROOT, f))) bad.push(f + ' does not exist'); }
(html.match(/(?:src|href)="(?:js|css)\/[^"?]+"/g) || []).forEach(function (s) { bad.push(s + ' has no ?v='); });
const all = function (d) { return fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(function (e) { return e.isDirectory() ? all(d + '/' + e.name) : [d + '/' + e.name]; }); };
all('js').concat(all('css')).forEach(function (f) { if (!seen[f] && f !== 'js/core/worker.js') bad.push(f + ' is not loaded by index.html'); }); // (worker.js is the service worker's: sw.js loads it)
Object.keys(seen).filter(function (f) { return /\.css$/.test(f) && fs.existsSync(path.join(ROOT, f)); }).forEach(function (f) { // the pictures the styles name: their addresses count from the style file, not from the page
  (fs.readFileSync(path.join(ROOT, f), 'utf8').match(/url\([^)]*\)/g) || []).map(function (u) { return u.slice(4, -1).replace(/^["']|["']$/g, ''); }).filter(function (u) { return !/^(data:|https?:|#)/.test(u); })
    .forEach(function (u) { if (!fs.existsSync(path.join(ROOT, path.dirname(f), u.split(/[?#]/)[0]))) bad.push(f + ' names ' + u + ', which is not there'); });
});
const log = path.join(ROOT, 'docs', 'CHANGELOG.md'), top = fs.existsSync(log) ? (fs.readFileSync(log, 'utf8').match(/^## ([\d.]+)/m) || [])[1] : v;
if (top !== v) bad.push('docs/CHANGELOG.md begins with ' + top + ', not ' + v);
bad.forEach(function (b) { console.log('  ' + b); }); console.log(bad.length ? bad.length + ' to put right' : v + ': ' + Object.keys(seen).length + ' files, all of this version'); process.exit(bad.length ? 1 : 0);
