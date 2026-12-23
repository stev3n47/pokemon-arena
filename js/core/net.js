'use strict';
// Core: online play that every game shares: room codes, invitations, PeerJS, and what its errors mean.
function netMsg() { return navigator.onLine === false ? 'You\'re offline: Pokémon pictures show as stand-ins until you\'re back' : 'Pokémon pictures can\'t be reached (a slow or blocked network). Stand-ins show until they load'; }
function netWarn() { if (netWarned) return; netWarned = true; const g = game(); if (!g || !g.tell(netMsg())) toast(netMsg()); } // once a session: as a toast, unless the match has its own way to say it
// ----- rooms (since 1.128.0): each game played online puts its kind of room here, under the word its links carry (?word=CODE) -----
const ROOMS = {}; // word: { open(v): its sheet, and into the room whose code or link v is; due(): this tab was in one a moment ago; forget(): it is not going back }
function roomIn(w, v) { v = String(v || ''); const m = new RegExp('[?&#]' + w + '=([A-Za-z0-9]{5})').exec(v); return (m ? m[1] : v).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, m ? 5 : 99); } // what was typed or pasted where a code goes: a code, or an invite link with one in it (since 1.62.0: a pasted link became HTTPS)
function roomUrl(w, code) { return location.origin + location.pathname + '?' + w + '=' + code; }
function roomOther(w, v) { for (const k in ROOMS) if (k !== w && new RegExp('[?&#]' + k + '=').test(v)) return k; return ''; } // is it a link to another kind of room than w?
function roomsDue() { for (const k in ROOMS) if (QS.get(k) || ROOMS[k].due()) return true; return false; } // is this page on its way into a room: from a link, or back into one?
function roomsForget() { for (const k in ROOMS) ROOMS[k].forget(); }

// ===== ONLINE: what every game played online uses =====
const NET_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', NET_LIB = 'assets/vendor/peerjs.min.js?v=1.5.5'; let netLibP = null; // (no 0, 1, I, L or O in a code)
function netLoad() {
  if (!netLibP) netLibP = new Promise(function (ok, no) { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = NET_LIB; s.onload = function () { if (window.Peer) ok(); else no(new Error('peerjs')); }; s.onerror = function () { netLibP = null; no(new Error('peerjs')); }; document.head.appendChild(s); });
  return netLibP;
}
function netOpts() { // STUN finds a direct route; the TURN relay (PeerJS's free one) carries the match when there is none
  const o = { debug: 0, config: { iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }] } };
  const ph = QS.get('peer'), m = ph && /^(https?:\/\/)?([^/:]+)(?::(\d+))?(\/.*)?$/.exec(ph);
  if (m) { o.host = m[2]; o.secure = m[1] === 'https://'; o.port = +(m[3] || (o.secure ? 443 : 9000)); o.path = m[4] || '/'; }
  return o;
}
function netCode() { let s = ''; const r = new Uint32Array(5); crypto.getRandomValues(r); for (let i = 0; i < 5; i++) s += NET_ABC.charAt(r[i] % NET_ABC.length); return s; }
const NET_ERR = {
  'peer-unavailable': 'No room with that code. Check it, or ask your friend to make a new room.',
  'no-full': 'That room already has two players.', 'no-version': 'You and your friend have different versions of the game. Both reload the page.',
  timeout: 'Could not connect. Some networks block direct connections: try again, or both join the same Wi-Fi.',
  lib: 'Could not load the online module. Check your connection.', 'browser-incompatible': 'This browser cannot play online (no WebRTC).',
  network: 'Cannot reach the matchmaking server. Check your connection.', 'server-error': 'Cannot reach the matchmaking server. Try again in a moment.',
  'socket-error': 'Cannot reach the matchmaking server. Check your connection.', 'socket-closed': 'Lost the matchmaking server. Try again.', webrtc: 'The direct connection failed. Try again.'
};
