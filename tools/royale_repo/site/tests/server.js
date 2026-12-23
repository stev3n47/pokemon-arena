// A server for trying the game on one machine. It needs nothing but node.
//
//   node tests/server.js [port, 8099] [folder, this one]
//
//   http://127.0.0.1:8099/                              the game
//   http://127.0.0.1:8099/?peer=127.0.0.1:8099/peer     with rooms that this server brings together (open it in two windows)
//   http://127.0.0.1:8099/?sc=stand-in/                 with drawn stand-ins for the Pokémon, for work without the internet
//
// listen(port, folder) starts one from another script and gives { port, close(), drop(on), missing }: drop(true) cuts every connection, as a network that
// is gone; missing is the list of files asked for that are not there.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', xml: 'text/xml', txt: 'text/plain', md: 'text/plain; charset=utf-8', ogg: 'audio/ogg', mp3: 'audio/mpeg', wasm: 'application/wasm' };

// ----- stand-ins for the Pokémon: a round body with eyes that look the way it faces, in a colour of its own -----
const ANIMS = { Walk: 4, Idle: 2, Attack: 4, Shoot: 4, Charge: 4, Hurt: 2, Sleep: 2, Hop: 4 }, CELL = 32; // (frames a direction; eight directions, Sleep has one)
const EYES = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]]; // down, down right, right, up right, up, up left, left, down left
function png(w, h, rgba) {
  const crc = function (b) { let c = ~0; for (let i = 0; i < b.length; i++) { c ^= b[i]; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xEDB88320 : c >>> 1; } return ~c >>> 0; };
  const part = function (name, d) { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(name, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
  const head = Buffer.alloc(13), raw = Buffer.alloc((w * 4 + 1) * h); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
  for (let y = 0; y < h; y++) rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', zlib.deflateSync(raw)), part('IEND', Buffer.alloc(0))]);
}
function standIn(dex, anim) {
  const n = ANIMS[anim], rows = anim === 'Sleep' ? 1 : 8, w = n * CELL, h = rows * CELL, d = Buffer.alloc(w * h * 4), hue = dex * 47 % 360, r = 7 + dex % 4;
  const tone = function (l) { const a = 0.6 * Math.min(l, 1 - l), f = function (k) { const q = (k + hue / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(q - 3, 9 - q, 1)))); }; return [f(0), f(8), f(4)]; };
  const body = tone(0.6), edge = tone(0.25), put = function (x, y, c) { const i = (Math.round(y) * w + Math.round(x)) * 4; if (i >= 0 && i < d.length) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } };
  for (let row = 0; row < rows; row++) for (let f = 0; f < n; f++) {
    const cx = f * CELL + 16, cy = row * CELL + 19 - (f % 2), e = EYES[row];
    for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const q = Math.hypot(x, y); if (q <= r + 1) put(cx + x, cy + y, q > r ? edge : body); }
    if (e[1] >= 0) [-3, 3].forEach(function (s) { const x = cx + e[0] * r * 0.6 + (e[0] ? s * 0.4 : s), y = cy - 2 + e[1]; put(x, y, [20, 20, 30]); put(x, y + 1, [20, 20, 30]); });
  }
  return png(w, h, d);
}
function standInFile(p) { // sprite/0025/AnimData.xml, sprite/0025/0000/0001/Walk-Anim.png, portrait/0025/Normal.png
  const m = /^(sprite|portrait)\/(\d{4,5})(?:\/\d{4})*\/(?:(AnimData\.xml)|(\w+)-Anim\.png|Normal\.png)$/.exec(p); if (!m) return null; const dex = +m[2];
  if (m[3]) return [Buffer.from('<?xml version="1.0"?><AnimData><ShadowSize>1</ShadowSize><Anims>' + Object.keys(ANIMS).map(function (a, i) { return '<Anim><Name>' + a + '</Name><Index>' + i + '</Index><FrameWidth>' + CELL + '</FrameWidth><FrameHeight>' + CELL + '</FrameHeight><Durations>' + '<Duration>8</Duration>'.repeat(ANIMS[a]) + '</Durations></Anim>'; }).join('') + '</Anims></AnimData>'), 'text/xml'];
  return m[1] === 'portrait' ? [standIn(dex, 'Sleep'), 'image/png'] : ANIMS[m[4]] ? [standIn(dex, m[4]), 'image/png'] : null;
}

// ----- the part of a PeerServer that PeerJS needs: names, and passing messages on -----
function peers(server, base) {
  const there = {}; // name -> { token, send, close }
  server.on('upgrade', function (req, sock) {
    const u = new URL(req.url, 'http://x'), q = u.searchParams, id = q.get('id'); if (u.pathname !== base + '/peerjs' || !id || !req.headers['sec-websocket-key']) { sock.destroy(); return; }
    sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n');
    const frame = function (op, d) { const n = d.length, h = n < 126 ? Buffer.from([128 | op, n]) : n < 65536 ? Buffer.from([128 | op, 126, n >> 8, n & 255]) : Buffer.concat([Buffer.from([128 | op, 127, 0, 0, 0, 0]), Buffer.from([n >>> 24, n >> 16 & 255, n >> 8 & 255, n & 255])]); if (sock.writable) sock.write(Buffer.concat([h, d])); };
    const me = { token: q.get('token'), send: function (o) { frame(1, Buffer.from(JSON.stringify(o))); }, close: function () { sock.end(); } };
    if (there[id] && there[id].token !== me.token) { me.send({ type: 'ID-TAKEN', payload: { msg: 'ID is taken' } }); me.close(); return; } there[id] = me; me.send({ type: 'OPEN' });
    const hear = function (o) { if (o.type === 'HEARTBEAT') return; o.src = id; const to = there[o.dst]; if (to) to.send(o); else if (o.type === 'OFFER') setTimeout(function () { me.send({ type: 'EXPIRE', src: o.dst, dst: id }); }, 300); };
    let got = Buffer.alloc(0), text = [];
    sock.on('data', function (d) {
      got = Buffer.concat([got, d]);
      for (;;) { // one frame after another; a browser always masks its own
        if (got.length < 2) return; const op = got[0] & 15; let n = got[1] & 127, at = 2; if (n === 126) { if (got.length < 4) return; n = got.readUInt16BE(2); at = 4; } else if (n === 127) { if (got.length < 10) return; n = got.readUInt32BE(6); at = 10; } if (got.length < at + 4 + n) return;
        const key = got.subarray(at, at + 4), b = Buffer.from(got.subarray(at + 4, at + 4 + n)); for (let i = 0; i < n; i++) b[i] ^= key[i & 3]; const last = got[0] & 128; got = got.subarray(at + 4 + n);
        if (op === 8) { sock.end(); return; } if (op === 9) { frame(10, b); continue; } if (op > 2) continue; text.push(b); if (!last) continue; const s = Buffer.concat(text).toString(); text = []; try { hear(JSON.parse(s)); } catch { /* not a message */ }
      }
    });
    const off = function () { if (there[id] === me) delete there[id]; }; sock.on('close', off); sock.on('error', off);
  });
  return function (p, res) { if (p !== base + '/peerjs/id') return false; res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' }); res.end(crypto.randomUUID()); return true; };
}

function listen(port, folder) {
  const root = path.resolve(folder || path.dirname(__dirname)), missing = [], socks = new Set(); let gone = false;
  const server = http.createServer(function (req, res) {
    const p = path.posix.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (name(p, res)) return;
    let body = null, type = ''; const fake = /^\/stand-in\/(.*)$/.exec(p); if (fake) { const f = standInFile(fake[1]); if (f) { body = f[0]; type = f[1]; } }
    else { const f = path.join(root, /\/$/.test(p) ? p + 'index.html' : p); if (f.indexOf(root + path.sep) === 0 && !/\/\.git(\/|$)/.test(p)) try { body = fs.readFileSync(f); type = TYPES[f.split('.').pop()] || 'application/octet-stream'; } catch { /* not there */ } }
    if (!body) { if (!fake && p.indexOf('/none/') !== 0) missing.push(p); res.writeHead(404); res.end(); return; } // (/none/: an address for downloads a test does without)
    const tag = '"' + crypto.createHash('sha1').update(body).digest('hex').slice(0, 16) + '"'; if (req.headers['if-none-match'] === tag) { res.writeHead(304, { ETag: tag }); res.end(); return; }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length, ETag: tag, 'Cache-Control': 'no-cache' }); res.end(body);
  }), name = peers(server, '/peer');
  server.on('connection', function (s) { if (gone) { s.destroy(); return; } socks.add(s); s.on('close', function () { socks.delete(s); }); });
  const drop = function (on) { gone = on; if (on) socks.forEach(function (s) { s.destroy(); }); };
  return new Promise(function (ok, no) { server.on('error', no); server.listen(port || 0, '127.0.0.1', function () { ok({ port: server.address().port, missing: missing, drop: drop, close: function () { drop(true); server.close(); } }); }); });
}
module.exports = { listen: listen };
if (require.main === module) listen(+process.argv[2] || 8099, process.argv[3]).then(function (s) { console.log('http://127.0.0.1:' + s.port + '/\nwith rooms of its own: http://127.0.0.1:' + s.port + '/?peer=127.0.0.1:' + s.port + '/peer'); }, function (e) { console.error(e.message); process.exit(1); });
