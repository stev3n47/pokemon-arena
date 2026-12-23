'use strict';
// Royale: what it keeps in the save, and its room: who plays online, and when.
// ===== THE ROOM: who plays, and when (since 1.123.0) =====
// One player makes a room and gets a code; up to seven others join with it, or with its link (the line itself is made as in the online
// 1v1: netLoad, netOpts, netCode). A room outlives its matches: from its sheet the host changes the rules and starts the next one. Two
// kinds of message share a line: the room's own are objects ({ k: … }), a match's are lists ([ … ], for rnIn). Every guest has a seat with a
// pass (tk) that only their tab knows. With it they come back into the room, and into the match, after their line dropped or their page
// was loaded again; until then a rival plays on for them (rnTakeOver).
const RM_PFX = SITE.room, RM_MAX = 8, RM_KEY = SITE.id + '.rr'; // how many can play; where a tab keeps its pass
const RM_ERR = { 'peer-unavailable': 'No answer from that room. Check the code, or ask for a new one.', 'no-full': 'That room is full: ' + RM_MAX + ' can play.', 'no-version': 'You and the host have different versions of the game. Both reload the page.', timeout: 'Could not connect. Some networks block direct connections: try again, or both join the same Wi-Fi.', lost: 'The connection to the host was lost.', left: 'The host closed the room.', moved: 'You are in this room in another tab.' };
let ROOM = null; // null: in no room. { host, code, in (open, or let in), peer, conn (a guest's line to the host), nx (a guest's next line, being tried), seats (the host's list), tk, names ([name, 0 here, 1 playing, 2 line gone]), me, rule, diff, sn (a match number to play, 0: a new one), play (a match is on), mid (its count), got (the one you are in), rec (the one already in your record: [its count, B.rec]), q (what comes in for it while the island is built) }
function rmName(v) { return Array.from(String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, 12).join('').trim(); } // a name as it is shown: up to 12 characters
// ----- the Royale's part of the save -----
svIn({ stk: true, cam: 'close', hudz: 'auto', br: { n: 0, w: 0, best: 0, k: 0, c: 0, sh: [] }, brr: '', nick: '', rmr: '' }, function (s) {
  svOn(s, ['stk']); if (s.hd === true) st.stk = true; delete s.hd; // (a save that had VIEW: 3D, taken out in 1.106.0: the Royale opens in the stacked view)
  if (s.hudz === 's' || s.hudz === 'm' || s.hudz === 'l') st.hudz = s.hudz; // (since 1.51.0) the size of its HUD; anything else is auto
  if (s.cam === 'close' || s.cam === 'mid' || s.cam === 'far') st.cam = s.cam; // (a save from before 1.38.0 has none: the camera starts close)
  if (typeof s.brr === 'string' && s.brr.length < 200) st.brr = s.brr; // (since 1.120.0) the rules last played on Royale your way, as they are in a link
  if (typeof s.nick === 'string') st.nick = rmName(s.nick); if (typeof s.rmr === 'string' && s.rmr.length < 200) st.rmr = s.rmr; // (since 1.123.0) your name in a room, and the rules the last one you made had
  if (s.br && typeof s.br === 'object') ['n', 'w', 'best', 'k', 'c'].forEach(function (k) { st.br[k] = cnt(s.br[k]); }); // your record
  if (s.br && Array.isArray(s.br.sh)) st.br.sh = s.br.sh.filter(function (d, i, L) { return Number.isInteger(d) && d > 0 && d < 152 && BYDEX[d] && L.indexOf(d) === i; }); }); // (since 1.124.0) your shiny collection: the kinds you have had, by number, the first first
function rmNick(n, i) { return n || 'Player ' + (i + 1); }
function rmTx(c, m) { if (c && c.open) try { c.send(typeof m === 'string' ? m : JSON.stringify(m)); } catch (e) { } }
function rmTxt(d) { return typeof d === 'string' ? d : new TextDecoder().decode(d); }
function rmShut(c, ms) { setTimeout(function () { try { c.close(); } catch (e) { } }, ms); } // (a moment for the last word to go out)
function rmCodeIn(v) { return roomIn('royale', v); }
function rmLink() { return roomUrl('royale', ROOM ? ROOM.code : ''); }
function rmQs(R) { return brRuleQs(Object.assign({}, R.rule, { diff: brRuleV(R.rule, 'diff') })); } // the rules, the difficulty always: every machine makes the same rivals
function rmNew(host, code) { rmGone(); const now = performance.now(); ROOM = { host: host, code: code, in: false, peer: null, conn: null, nx: null, seats: [], tk: '', names: [], me: 0, rule: {}, diff: st.diff, sn: 0, play: false, on: false, mid: 0, got: 0, mIn: 0, q: null, re: false, go: null, cut: false, un: 0, t0: now, again: 0, rx: now, rgT: now, n: 0, tkT: now, tI: setInterval(rmTick, 1000) }; return ROOM; }
function rmGone() { // no longer in a room
  const R = ROOM; ROOM = null; if (!R) return; clearInterval(R.tI); rmForget(); setTimeout(function () { [R.peer, R.nx && R.nx.peer].forEach(function (p) { if (p) try { p.destroy(); } catch (e) { } }); }, 300); }
function rmFail(t) { if (RN && !RN.host && !RN.end) RN.end = t === 'moved' || t === 'left' ? t : 'lost'; rmGone(); rmUi(); const w = RM_ERR[t] || NET_ERR[t] || 'Connection failed (' + t + ').'; rmStat(w, 'err'); if (!BR && !$('rmset').classList.contains('open')) toast(w); } // (a match you were in ends with it: rnFrame)
function rmLeave() { const R = ROOM; if (!R) return; if (R.host) R.seats.forEach(function (s) { rmTx(s.conn, { k: 'bye' }); }); else rmTx(R.conn, { k: 'bye' }); rmGone(); rmUi(); rmStat(''); } // out of the room for good (the host: it closes for everyone)
// -- the host --
function rmHost() {
  audio(); const R = rmNew(true, netCode()); R.rule = brRuleRead(new URLSearchParams(st.rmr)); rmUi(); rmStat('Opening a room…', 'wait'); // (the rules your last room had)
  netLoad().then(function () {
    if (ROOM !== R) return; const p = R.peer = new Peer(RM_PFX + R.code, netOpts());
    p.on('open', function () { if (ROOM !== R || R.in) return; R.in = true; rmTell(); });
    p.on('connection', function (c) { if (ROOM === R) rmDoor(c); });
    p.on('error', function (e) { if (ROOM !== R || R.in) return; if (e.type === 'unavailable-id') rmHost(); else rmFail(e.type); }); // (an open room outlives its line to the matchmaking server: rmTick makes it again)
  }).catch(function () { if (ROOM === R) rmFail('lib'); }); }
function rmDoor(c) { // someone at the door: they say who they are, with the pass of a seat if they have one
  let s = null; const t = setTimeout(function () { if (!s) rmShut(c, 0); }, 10000);
  c.on('data', function (d) { const R = ROOM, x = rmTxt(d); if (!R || !R.host) return; if (s) { if (s.conn === c) rmHeard(s, x); return; }
    let m = null; try { m = JSON.parse(x); } catch (e) { } if (!m || m.k !== 'hi') return; clearTimeout(t); if (m.v === VERSION) s = rmSeat(c, m); const no = m.v !== VERSION ? 'version' : s ? '' : 'full'; if (no) { rmTx(c, { k: 'no', why: no }); rmShut(c, 500); } });
  const off = function () { clearTimeout(t); if (ROOM && s && s.conn === c) rmDropped(s); }; c.on('close', off); c.on('error', off); }
function rmIn(s) { const p = s.ni && ROOM.on && !ROOM.q && RN && RN.host && BR ? RN.peers[s.ni] : null; return p && !p.off ? p : null; } // that guest's part in the match that is on
function rmSeat(c, m) { // a seat for them: their own, by its pass, or a new one
  const R = ROOM; let s = typeof m.tk === 'string' && m.tk ? R.seats.find(function (q) { return q.tk === m.tk; }) : null, p = null;
  if (s) { if (s.conn && s.conn !== c) { rmTx(s.conn, { k: 'no', why: 'moved' }); rmShut(s.conn, 500); } } // (an old line still open is another tab with the same pass, or one that hung: this one takes its place)
  else { if (R.seats.length >= RM_MAX - 1) return null; s = { tk: netCode() + netCode(), name: '', conn: null, ni: 0, ok: false, rx: 0 }; R.seats.push(s); if (!BR || BR.won) sfx('swap'); }
  s.conn = c; s.ok = false; s.rx = performance.now(); s.name = rmName(m.n); if (s.ni && (R.q || (p = rmIn(s)))) { rmTx(c, Object.assign({ me: s.ni, re: 1 }, R.go)); if (p) { p.c = c; p.cut = false; rnRejoin(BR, s.ni, p.send); } } else s.ni = 0; // back into the match that is on
  rmTell(); return s; }
function rmHeard(s, x) { // a guest says
  s.rx = performance.now(); if (x.charCodeAt(0) === 91) { const p = s.ok ? rmIn(s) : null; if (p) rnIn(p, x); return; } // (nothing of a match until they said they are in it: what was still under way is of the last one)
  let m = null; try { m = JSON.parse(x); } catch (e) { } if (!m) return; const p = rmIn(s);
  if (m.k === 'on') s.ok = m.mid === ROOM.mid; else if (m.k === 'name') { s.name = rmName(m.n); rmTell(); } else if (m.k === 'gone') { const c = s.conn; rmDropped(s); rmShut(c, 0); } // (their page is closing, or loading again)
  else if (m.k === 'out' ? m.mid === ROOM.mid : m.k === 'bye') { if (p) rnBye(BR, p); s.ok = false; s.ni = 0; if (m.k === 'bye') { const c = s.conn, i = ROOM.seats.indexOf(s); s.conn = null; if (i >= 0) ROOM.seats.splice(i, 1); rmShut(c, 500); } rmTell(); } } // back to the room, or away for good
function rmDropped(s) { // a guest's line has gone. In a match their seat waits for them
  const R = ROOM, p = rmIn(s); s.conn = null; s.ok = false; if (p) { p.c = null; p.cut = true; p.ev = []; if (BR.ph !== 'pick' && !p.away && !BR.won) rnTakeOver(BR, p, 1); } else if (!(s.ni && R.q)) { const i = R.seats.indexOf(s); if (i >= 0) R.seats.splice(i, 1); } rmTell(); }
function rmTell() { // the room as it is now, for every guest's sheet and the host's own
  const R = ROOM; if (!R || !R.host) return; const on = R.on && !(BR && BR.won), L = [[rmNick(st.nick, 0), on ? 1 : 0]].concat(R.seats.map(function (s, i) { return [rmNick(s.name, i + 1), !s.conn ? 2 : on && s.ni ? 1 : 0]; }));
  R.names = L; R.play = on; R.diff = brRuleV(R.rule, 'diff'); R.seats.forEach(function (s, i) { rmTx(s.conn, { k: 'room', tk: s.tk, n: L, me: i + 1, rq: rmQs(R), sn: R.sn, play: on ? 1 : 0, mid: R.on && s.ni ? R.mid : 0 }); }); rmUi(); rmWord(); }
function rmStart() { // START: everyone in the room plays
  const R = ROOM; if (!R || !R.host || !R.in || R.q) return; R.seats = R.seats.filter(function (s) { return s.conn && s.conn.open; }); if (!R.seats.length) { if (RN) { rmBack(); return; } rmTell(); return; }
  if (RN) rmHush(); const seed = R.sn || Math.floor(Math.random() * 2147483646) + 1; R.sn = 0; R.mid++; R.on = true;
  R.go = { k: 'go', mid: R.mid, seed: seed, rq: rmQs(R), n: [rmNick(st.nick, 0)].concat(R.seats.map(function (s, i) { return rmNick(s.name, i + 1); })) };
  R.seats.forEach(function (s, i) { s.ni = i + 1; s.ok = false; rmTx(s.conn, Object.assign({ me: i + 1 }, R.go)); }); rmPlay(0, R.go, false); rmTell(); }
// -- a guest --
function rmJoin(v) {
  const o = roomOther('royale', v); if (o) { closeSheet('rmset'); ROOMS[o].open(v); return; } // (an invitation to another kind of room)
  audio(); const code = rmCodeIn(v); if (code.length !== 5) { rmStat('A room code is 5 letters and numbers.', 'err'); return; } if (/[01ILO]/.test(code)) { rmStat('Room codes never use 0, 1, I, L or O: check the code.', 'err'); return; }
  rmNew(false, code); rmUi(); rmStat('Joining room ' + code + '…', 'wait'); rmLine(); }
function rmNxOff(R) { const N = R.nx; R.nx = null; if (N && N.peer) try { N.peer.destroy(); } catch (e) { } }
function rmLine() { // a line to the host's room: the first, or a new one after the last dropped. An old one stays until the host has answered on this one
  const R = ROOM, N = { peer: null, conn: null }, soon = function (ms) { if (ROOM === R && R.nx === N) R.again = Math.min(R.again, performance.now() + ms); }; rmNxOff(R); R.nx = N; R.again = performance.now() + 15000;
  netLoad().then(function () {
    if (ROOM !== R || R.nx !== N) return; const p = N.peer = new Peer(netOpts());
    p.on('open', function () { if (ROOM !== R || R.nx !== N || N.conn) return; const c = N.conn = p.connect(RM_PFX + R.code, { reliable: true, serialization: 'raw' });
      c.on('open', function () { if (ROOM === R && R.nx === N) { N.hi = true; rmTx(c, { k: 'hi', v: VERSION, n: st.nick, tk: R.tk }); } }); c.on('data', function (d) { if (ROOM === R) rmSaid(c, p, rmTxt(d)); });
      const off = function () { if (ROOM !== R) return; if (R.conn === c) R.cut = true; else soon(3000); }; c.on('close', off); c.on('error', off); });
    p.on('error', function (e) { const t = (e && e.type) || ''; if (ROOM !== R || R.nx !== N) return; if (t === 'browser-incompatible') rmFail(t); else if (t === 'peer-unavailable') { R.un++; soon(4000); if (!R.in) rmStat('No answer from room ' + R.code + ' yet. Check the code: still trying…', 'wait'); } else soon(3000); }); // (the host's phone may be in another app just now, sending you the code: it answers once the game is back on its screen)
  }).catch(function () { if (ROOM !== R || R.nx !== N) return; if (R.in) soon(3000); else rmFail('lib'); }); }
function rmSaid(c, p, x) { // the host says
  const R = ROOM; let m = null; if (x.charCodeAt(0) !== 91) { try { m = JSON.parse(x); } catch (e) { } if (!m || typeof m !== 'object') return; }
  if (m && m.k === 'no') { if (m.why !== 'moved') rmFail('no-' + m.why); else if (R.conn === c && !R.nx) rmFail('moved'); return; }
  if (R.conn !== c) { if (!R.nx || R.nx.conn !== c) return; const o = R.peer; R.peer = p; R.conn = c; R.nx = null; R.cut = false; if (o && o !== p) setTimeout(function () { try { o.destroy(); } catch (e) { } }, 0); } // the first word on a new line: from now on it is the line
  R.rx = performance.now(); R.t0 = 0; if (R.nx && R.nx.conn !== c && !R.nx.hi && !R.cut) { rmNxOff(R); if (!R.got) rmWord(); } if (!m) { // (the host's page had only stopped for a while: no new line is needed)
     if (R.q) R.q.push(x); else if (RN && !RN.host && R.got) rnIn(RN.peers[0], x); return; }
  if (m.k === 'room') rmRoomIn(m); else if (m.k === 'go') rmGoIn(m); else if (m.k === 'bye') rmFail('left'); }
function rmRoomIn(m) { // the room as it is now
  const R = ROOM, first = !R.in; R.in = true; if (typeof m.tk === 'string') R.tk = m.tk.slice(0, 40); R.names = (Array.isArray(m.n) ? m.n : []).slice(0, RM_MAX).map(function (q, i) { return Array.isArray(q) ? [rmNick(rmName(q[0]), i), q[1] | 0] : [rmNick('', i), 0]; }); R.me = m.me | 0; R.sn = rnN(m.sn, 0, 2147483647); R.play = !!m.play;
  const q = new URLSearchParams(String(m.rq || '')); R.diff = ['easy', 'normal', 'hard'].indexOf(q.get('diff')) >= 0 ? q.get('diff') : 'normal'; q.delete('diff'); R.rule = brRuleRead(q); R.mIn = m.mid | 0; if (RN && !RN.host && !R.q) RN.end = R.got && R.mIn !== R.got ? 'end' : ''; // (the host has ended the match: rnFrame)
  rmKeep(); rmUi(); if (first || !R.nx) rmWord(); if (first && !R.play) sfx('swap'); }
function rmGoIn(m) { // a match begins, or you are let back into the one that is on
  const R = ROOM; if (!Array.isArray(m.n) || m.n.length < 2 || m.n.length > RM_MAX || !(m.me > 0 && m.me < m.n.length) || !(m.seed > 0)) return; if (m.re && m.mid === R.left) { rmTx(R.conn, { k: 'out', mid: m.mid }); return; } /* (you left it while your line was down: now it hears so) */ rmTx(R.conn, { k: 'on', mid: m.mid }); R.mIn = m.mid; R.in = true;
  if (R.got === m.mid && R.q) { R.q = []; R.re = true; return; } if (R.got === m.mid && RN && BR && !RN.host) { RN.end = RN.over = ''; RN.peers[0].c = R.conn; rnRelink(BR, RN.peers[0].send); return; } if (RN) rmHush();
  if (document.hidden && document.title !== 'The match begins!') { const t = document.title, f = function () { document.title = t; document.removeEventListener('visibilitychange', f); }; document.title = 'The match begins!'; document.addEventListener('visibilitychange', f); } // (you are looking at another tab)
  rmPlay(m.me, m, !!m.re); }
// -- both --
function rmHush() { RN.peers.forEach(function (p) { if (p) p.send = function () { }; }); } // the last match says no more: from now on the line is the next one's
function rmPeer(ni, c) { const p = rnPeer(ni, function (x) { rmTx(p.c, x); }); p.c = c; p.cut = !c; p.full = function () { const d = p.c && p.c.dataChannel; return !d || d.readyState !== 'open' || d.bufferedAmount > 65536; }; p.last = performance.now(); return p; } // (full: its line is gone or backed up)
function rmPlay(me, m, re) { // into the match: the same number and rules on every machine, each with its own seat
  const R = ROOM, rule = brRuleRead(new URLSearchParams(String(m.rq || ''))), names = m.n.map(function (n, i) { return rmNick(rmName(n), i); }); R.q = []; R.got = m.mid; R.re = re; R.play = true; if (brLoadEl) { brLoadEl.remove(); brLoadEl = null; }
  ['brset', 'rmset'].forEach(function (id) { if (!$(id).classList.contains('hid')) hideSheet(id); }); $('toast').classList.add('hid');
  brLaunch(function () {
    if (ROOM !== R || R.got !== m.mid) return; if (BR) brClear(); if (RN) clearInterval(RN.bgI); RN = rnNew(me, names.length, names); if (R.host) R.seats.forEach(function (s) { if (s.ni) RN.peers[s.ni] = rmPeer(s.ni, s.conn); }); else RN.peers[0] = rmPeer(0, R.conn);
    brSeedQ = m.seed; brRuleQ = rule; brStart(); RN.bgI = setInterval(rnBg, 250); const now = performance.now(), Q = R.q; R.q = null; RN.peers.forEach(function (p) { if (p) p.last = now; }); if (R.host) for (let i = 1; i < RN.H; i++) if (!RN.peers[i]) { RN.peers[i] = rmPeer(i, null); rnBye(BR, RN.peers[i]); } // (gone again before it began)
    if (!R.host) { Q.forEach(function (x) { rnIn(RN.peers[0], x); }); if (R.mIn !== R.got) RN.end = 'end'; if (R.re) rnRelink(BR, RN.peers[0].send); } rmKeep(); }); }
function rmBack() { // out of the match and back to the room
  const R = ROOM, B = BR, h = RN.host, e = RN.over, en = RN.end; if (B.ph === 'play' && B.self.alive && !B.won && !e) { B.place = 1; B.others.forEach(function (o) { if (o.alive) B.place++; }); brRecord(B); } clearInterval(RN.bgI); RN = null; if (R && !h && R.got) { rmTx(R.conn, { k: 'out', mid: R.got }); R.left = R.got; R.got = 0; } brQuit(); if (!R) { if (e || en) toast(RM_ERR[e || en] || RM_ERR.lost); return; }
  if (h) { R.on = false; R.seats = R.seats.filter(function (s) { return s.conn; }); R.seats.forEach(function (s) { s.ni = 0; s.ok = false; }); rmTell(); } rmOpen(); }
function rmLeft(B) { return B.won || RN.over ? 0 : RN.host && B.hum.some(function (t) { return !t.self && t.alive; }) ? 2 : B.self.alive ? 1 : 0; } // what leaving now does: 2 it ends the match for others who are still in it, 1 it puts you out, 0 neither
function rmStay() { const n = rmLeft(BR), now = performance.now(); if (!n || RN.askT > now) return false; RN.askT = now + 3000; toastTop(n === 2 ? 'Leaving ends the match for everyone. Press again to leave.' : 'Press again to leave the match.'); clearTimeout(toastT); toastT = setTimeout(function () { $('toast').classList.add('hid'); }, 3000); return true; } // it asks first. True: not yet
function rmBtns(B) { // what the result card offers in a room: [words, lit, what it does]
  const h = RN.host, room = ROOM ? 'ROOM' : 'MENU'; if (RN.over) return [[room, true, brQuit]];
  if (!B.self.alive && !B.won && B.others.some(function (o) { return o.alive; })) return [['SPECTATE', true, function () { if (!BR) return; BR.specOn = true; if (!BR.spec || !BR.spec.alive) brSpecNext(BR, 1); }], [h ? 'END MATCH' : room, false, brQuit]];
  return h && ROOM ? [['NEXT MATCH', true, rmStart], [room, false, brQuit]] : [[room, true, brQuit]]; }
function rmNext() { const L = rmBtns(BR); (L.find(function (b) { return b[1]; }) || L[0])[2](); } // Enter, or A on a controller: the lit one
function rmTick() { // once a second in a room: who is still there
  const R = ROOM, now = performance.now(), ping = ++R.n % 2 === 0; if (now - R.tkT > 4000) { R.rx = now; if (R.t0) R.t0 = now; R.seats.forEach(function (s) { s.rx = now; }); } R.tkT = now; // (this page itself had been stopped: what the others said meanwhile is still coming in)
  if (R.host) { const p = R.peer; if (!R.in) { if (now - R.t0 > 20000) rmFail('network'); return; } if (p && !p.destroyed) try { if (p.disconnected) { if (R.n % 3 === 0) p.reconnect(); } else if (now - R.rgT > 15000 && R.seats.some(function (s) { return !s.conn && now - s.rx > 10000 && now - s.rx < 100000; })) { R.rgT = now; p.disconnect(); p.reconnect(); } } catch (e) { } // its line to the matchmaking server, which newcomers and returners come through (someone has been gone for a while: it is made again, in case it went with the network without a word)
    R.seats.slice().forEach(function (s) { const c = s.conn; if (!c) return; if (now - s.rx > 15000) { rmDropped(s); rmShut(c, 0); } else if (ping) rmTx(c, { k: 'ping' }); }); return; }
  rmKeep(); if (!R.in) { if (now - R.t0 > (R.un ? 60000 : 25000)) rmFail(R.un ? 'peer-unavailable' : 'timeout'); else if (now > R.again) rmLine(); return; }
  if (R.nx) { if (!R.t0) R.t0 = now; if (now - R.t0 > 60000) rmFail('lost'); else if (now > R.again) rmLine(); } else if (R.cut || now - R.rx > (R.got ? 5000 : 12000)) { R.t0 = now; rmLine(); if (!R.got) rmStat('Lost the host. Getting you back in…', 'wait'); } else if (ping) rmTx(R.conn, { k: 'ping' }); }
function rmKeep() { const R = ROOM; if (R && !R.host && R.in && R.tk) try { sessionStorage.setItem(RM_KEY, JSON.stringify({ c: R.code, tk: R.tk, t: Date.now(), r: R.rec })); } catch (e) { } } // your pass, for a page that is loaded again (a phone drops a page from memory while you are in another app)
function rmForget() { try { sessionStorage.removeItem(RM_KEY); } catch (e) { } }
function rmDue() { try { const p = JSON.parse(sessionStorage.getItem(RM_KEY) || 'null'); return p && typeof p.c === 'string' && /^[A-Z0-9]{5}$/.test(p.c) && typeof p.tk === 'string' && Date.now() - p.t < 90000 ? p : null; } catch (e) { return null; } }
function rmResume() { const p = rmDue(); if (!p || ROOM || game()) return; rmNew(false, p.c); ROOM.tk = p.tk; ROOM.rec = Array.isArray(p.r) && p.r[1] && typeof p.r[1] === 'object' ? p.r : null; rmOpen(); rmStat('Getting you back into the room…', 'wait'); rmLine(); } // a page starting: the room this tab was in a moment ago
// -- the sheet --
function rmStat(t, k) { const e = $('rmstat'); e.textContent = t; e.className = 'onstat' + (k ? ' ' + k : ''); }
function rmWord() { const R = ROOM, n = R.names.length; if (!R.in) return; if (R.host) rmStat(n < 2 ? 'Send the code or the link to your friends' : n < RM_MAX ? 'Room for ' + (RM_MAX - n) + ' more. Start when everyone is here.' : 'The room is full.', n < 2 ? 'wait' : 'ok'); else rmStat(R.play ? 'A match is on. You play in the next one' : 'Waiting for the host to start', 'wait'); } // the line under the list
function rmUi() { // the sheet, as things stand
  const R = ROOM, on = !!R && R.in, n = on ? R.names.length : 0, go = $('rmgo'); $('rmmain').classList.toggle('hid', !!R); $('rmroom').classList.toggle('hid', !on); $('rmp').classList.toggle('hid', on); $('rmx').textContent = !R ? 'Close' : !on ? 'Cancel' : R.host ? 'Close the room' : 'Leave the room';
  go.classList.toggle('hid', !(on && R.host)); go.disabled = n < 2; go.textContent = n < 2 ? 'Start' : 'Start with ' + n + ' players'; if (!on) return; $('rmshow').textContent = R.code; $('rmshare').classList.toggle('hid', !navigator.share); const L = $('rmlist'); L.textContent = '';
  R.names.forEach(function (q, i) { const li = el('li', q[1] === 2 ? 'off' : ''), w = [i === R.me ? 'you' : '', i ? '' : 'host', q[1] === 2 ? 'line dropped' : q[1] ? 'in the match' : ''].filter(Boolean).join(' · '); li.appendChild(el('b', '', q[0])); if (w) li.appendChild(el('span', '', w)); L.appendChild(li); });
  $('rmrule').textContent = (brRuleTxt(Object.assign({}, R.rule, { diff: '' })) || 'The usual match') + ' · ' + R.diff + ' difficulty' + (R.sn ? ' · match ' + R.sn : ''); $('rmrules').classList.toggle('hid', !R.host); }
function rmOpen() { rmUi(); if (ROOM) rmWord(); else rmStat(''); const n = $('rmn'); if (document.activeElement !== n) n.value = st.nick; openSheet('rmset'); }
function rmHold() { const R = ROOM; if (!R || BR) return false; if (!R.in && !R.tk) { rmLeave(); return false; } $('rmset').firstElementChild.style.transform = ''; if (!R.in) return true; rmStat('You are in a room: the button below ' + (R.host ? 'closes it.' : 'leaves it.'), 'err'); setTimeout(function () { if (ROOM === R && !R.nx) rmWord(); }, 4000); return true; } // the sheet stays open while you are in a room: a stray tap beside it, or Back, had sent everyone home
function rmRename() { const n = rmName($('rmn').value); if (n === st.nick) return; st.nick = n; save(); if (!ROOM || !ROOM.in) return; if (ROOM.host) rmTell(); else rmTx(ROOM.conn, { k: 'name', n: n }); }
function rmRules() { const R = ROOM; if (!R || !R.host) return; brSh.keep = [brSh.r, brSh.n, brSh.link]; brSh.r = R.rule; brSh.n = R.sn; brSh.link = false; brSh.room = true; const f = sheetFrom.rmset; hideSheet('rmset'); if (f) sheetFrom.rmset = f; brShOpen(false); sheetRet.brset = 'rmset'; } // Royale your way, for the room's matches
function rmRulesOff() { if (!brSh.room) return; const R = ROOM, K = brSh.keep; if (R && R.host) { R.sn = brSh.n; st.rmr = brRuleQs(R.rule); save(); } brSh.room = false; brSh.r = K[0]; brSh.n = K[1]; brSh.link = K[2]; if (R && R.host) rmTell(); }
function bindRoom() {
  bindSheet('rmset'); $('rmb').onclick = rmOpen; $('rmhostb').onclick = function () { if (ROOM) return; rmRename(); rmHost(); }; $('rmjoinb').onclick = function () { if (ROOM) return; rmRename(); rmJoin($('rmcode').value); }; $('rmgo').onclick = rmStart; $('rmrules').onclick = rmRules; $('rmx').onclick = function () { if (ROOM) rmLeave(); else closeSheet('rmset'); };
  $('rmcode').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('rmjoinb').click(); } }); $('rmcode').addEventListener('input', function () { if (roomOther('royale', this.value)) return; const v = rmCodeIn(this.value).slice(0, 5); if (v !== this.value) this.value = v; });
  let nT = 0; $('rmn').addEventListener('input', function () { clearTimeout(nT); nT = setTimeout(rmRename, 500); }); $('rmn').addEventListener('change', function () { clearTimeout(nT); rmRename(); this.value = st.nick; }); $('rmn').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); this.blur(); } });
  $('rmcopy').onclick = function () { const u = rmLink(), b = this; (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Copied!'; setTimeout(function () { b.textContent = 'Copy link'; }, 1500); }, function () { prompt('Send this link to your friends:', u); }); };
  $('rmshare').onclick = function () { if (navigator.share && ROOM) navigator.share({ title: SITE.name, text: 'Join my Royale! Room ' + ROOM.code, url: rmLink() }).catch(function () { }); };
  window.addEventListener('pagehide', function () { const R = ROOM; if (!R) return; if (R.host) R.seats.forEach(function (s) { rmTx(s.conn, { k: 'bye' }); }); else rmTx(R.conn, { k: 'gone' }); }); // closing the tab: the others know at once
  window.addEventListener('beforeunload', function (e) { if (RN && RN.host && BR && !BR.won && BR.hum.some(function (t) { return !t.self && t.alive; })) { e.preventDefault(); e.returnValue = ''; } }); // (the match runs in the host's page: closing it by mistake would end it for everyone)
  const c = QS.get('royale') ? rmCodeIn(QS.get('royale')) : ''; if (c.length === 5) { history.replaceState(null, '', location.pathname); roomsForget(); setTimeout(function () { rmOpen(); $('rmcode').value = c; rmJoin(c); }, 300); } else if (rmDue()) setTimeout(rmResume, 300); } // opened from a friend's invite link, or loaded again
