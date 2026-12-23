// Runs a test's cases, each in a process of its own, a few at a time, and ends when all have: with 1 if any failed.
'use strict';
const cp = require('child_process'), os = require('os');
module.exports = function (file, cases, more, limit) {
  const list = cases.slice(), most = Math.max(1, Math.min(limit || 4, os.cpus().length)); let going = 0, failed = 0;
  const next = function () {
    if (!list.length) { if (!going) process.exit(failed ? 1 : 0); return; }
    const p = cp.spawn(process.execPath, [file, String(list.shift())].concat(more || [])); let out = ''; going++;
    p.stdout.on('data', function (d) { out += d; }); p.stderr.on('data', function (d) { out += d; });
    p.on('close', function (c) { going--; if (c) failed++; process.stdout.write(out); next(); });
  };
  for (let k = 0; k < most; k++) next();
};
