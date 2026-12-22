// The layer check, and the usual mistakes:
//
//   npx eslint@9 -c tools/eslint.config.mjs js sw.js
//
// The page's files are plain scripts: they share one set of top-level names, and each layer may use only some of them. js/core names neither game,
// js/battle and js/royale never name each other, and js/page.js may name everything. A name used where it may not be shows as "'x' is not defined";
// what a game has to say to the shared code goes through its GAMES entry (js/core/base.js).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const need = createRequire(fs.realpathSync(process.argv[1])), espree = need('espree'), globals = need('globals'); // (ESLint's own parser and its lists of browser names)
const MAY = { core: ['page', 'core'], battle: ['page', 'core', 'battle'], royale: ['page', 'core', 'royale'], all: ['page', 'core', 'battle', 'royale', 'top'] };

// every top-level name of a script, with whether it may be given a new value
const names = function (src, where) {
  const out = {}, add = function (p, w) { if (!p) return; if (p.type === 'Identifier') out[p.name] = w; else if (p.type === 'ObjectPattern') p.properties.forEach(function (q) { add(q.value || q.argument, w); }); else if (p.type === 'ArrayPattern') p.elements.forEach(function (q) { add(q, w); }); else if (p.type === 'AssignmentPattern') add(p.left, w); else if (p.type === 'RestElement') add(p.argument, w); };
  let t; try { t = espree.parse(src, { ecmaVersion: 2022 }); } catch (e) { throw new Error(where + ': ' + e.message); }
  t.body.forEach(function (n) { if (n.type === 'VariableDeclaration') n.declarations.forEach(function (d) { add(d.id, n.kind === 'const' ? 'readonly' : 'writable'); }); else if (n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') out[n.id.name] = 'readonly'; });
  return out; };
const NAMES = { page: {}, core: {}, battle: {}, royale: {}, top: {} }, HOME = {};
const take = function (layer, src, where) { const n = names(src, where); Object.keys(n).forEach(function (k) { if (HOME[k]) throw new Error('declared twice: ' + k + ', in ' + HOME[k] + ' and ' + where); HOME[k] = where; NAMES[layer][k] = n[k]; }); };
const walk = function (d) { return fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(function (e) { return e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]; }) : []; };
const html = fs.readFileSync('index.html', 'utf8'), inline = html.match(/<script>\n('use strict';[\s\S]*?)<\/script>/);
take('page', inline ? inline[1] : '', 'index.html'); // (VERSION, SITE: every layer may read them)
walk('js').filter(function (f) { return f.endsWith('.js') && !f.endsWith(path.join('core', 'worker.js')); }).forEach(function (f) { const l = f.split(path.sep)[1]; take(NAMES[l] && l !== 'page' ? l : 'top', fs.readFileSync(f, 'utf8'), f); });

const rules = {
  'no-undef': 'error', 'no-global-assign': 'error', 'no-const-assign': 'error', 'no-redeclare': ['error', { builtinGlobals: false }], 'no-func-assign': 'error', 'no-import-assign': 'error',
  'no-dupe-keys': 'error', 'no-dupe-args': 'error', 'no-duplicate-case': 'error', 'no-dupe-else-if': 'error', 'no-self-assign': 'error', 'no-self-compare': 'warn', 'use-isnan': 'error', 'valid-typeof': 'error',
  'no-compare-neg-zero': 'error', 'no-constant-binary-expression': 'error', 'no-unsafe-negation': 'error', 'no-unsafe-finally': 'error', 'no-loss-of-precision': 'error', 'no-sparse-arrays': 'warn', 'no-unreachable': 'warn',
  'no-unexpected-multiline': 'warn', 'no-fallthrough': 'warn', 'no-cond-assign': ['warn', 'except-parens'], 'getter-return': 'error' };
const LATER = { effekseer: 'readonly', Peer: 'readonly' }; // libraries fetched when first needed (assets/vendor/)
const layer = function (files, may, ignores) { return { files: files, ignores: ignores || [], languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: Object.assign({}, globals.browser, LATER, ...may.map(function (l) { return NAMES[l]; })) }, rules: rules }; };
export default [
  layer(['js/core/**/*.js'], MAY.core, ['js/core/worker.js']), layer(['js/battle/**/*.js'], MAY.battle), layer(['js/royale/**/*.js'], MAY.royale), layer(['js/*.js'], MAY.all),
  { files: ['sw.js', 'js/core/worker.js'], languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: Object.assign({}, globals.serviceworker, { CORE: 'readonly', OWN: 'readonly', PRE: 'readonly', GONE: 'readonly' }) }, rules: rules }];
