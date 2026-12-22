# WebRTC Multiplayer

**Status:** live for the main arena (1v1 online battle) and, since 1.123.0, for
the Royale (up to eight people): see [The online Royale](#the-online-royale-since-11230).
The sections before it are about the 1v1.

## How to play online

1. Menu → **Online battle** → **Create a room**. A 5-character code appears
   (letters and digits, no look-alikes such as O/0 or I/1).
2. Send the code, or tap **Copy link** / **Share** (the link is
   the page's own address with `?room=CODE`, e.g. `…/index.html?room=CODE`
   or `…/?room=CODE`, and joins by itself when opened).
3. The friend taps **Join** with the code. The match starts as soon as they
   connect. Each player brings their own saved team (empty slots are filled at
   random) and their own held items.
4. If a join fails before the match starts (the friend's link breaks, they
   press Back, or nothing comes through for 20 s), the room stays open and
   says "Your rival could not connect": the same code works again (since
   1.103.0; before, the room closed, and a join that hung kept it full).
5. REMATCH is the same fight, as offline: both teams, their random slots and a
   random arena stay as they were (since 1.103.0; the host's had been drawn
   again).

## Architecture

| Piece | What we use |
|---|---|
| Signaling | PeerJS 1.5.5 (MIT, vendored in `assets/vendor/`) against the free public broker `0.peerjs.com`. The host's peer ID is `pkarena-v1-<CODE>`; the guest connects to that ID. `?peer=host:port[/path]` (or `https://host/path`) points at your own PeerServer instead. |
| ICE | STUN `stun.cloudflare.com:3478` and `stun.l.google.com:19302`, plus PeerJS's free TURN relay (`eu-0`/`us-0.turn.peerjs.com`) for networks that block a direct line (carrier NAT on phones). |
| Transport | One reliable, ordered RTCDataChannel (`serialization: 'raw'`), JSON text messages. |
| Authority | **Host-authoritative.** The room maker's browser runs the real match (`step()`), with the guest's controls in place of the CPU (`aiInput`). The guest never runs the sim: it draws what it is sent. |
| Fairness | Online matches use the Normal settings with the CPU damage softening turned off (`PVP`, `out: 1`), so both sides take full damage. |

### Each frame on the host

1. `step(S, [playerInput(), NET.rin])` for each 1/60 s tick, then
   `netCollect()` copies that tick's effect events (`S.ev`). Since 1.79.0
   `NET.rin` comes from a queue of the guest's controls, one entry per guest
   tick (`netIn`, `netRin`): the host plays guest tick `NET.cur` on each of
   its own ticks, so the guest's walk keeps its rhythm however the packets
   arrive. The host stays one tick behind the third-slowest of the last 90
   messages, so almost none arrives after its tick has been played. When the
   network slows it holds a guest tick until it is far enough behind; when the
   network quickens it catches up only once it is two ticks further behind
   than it needs to be, one skipped tick at a time. A roll press is noted with
   its tick (`dPress`) and counts for 12 ticks from then, as a press on the
   host's own keys does, so a short tap is not lost between messages.
   If nothing at all has come from the guest for a second, the host plays it
   as letting go of the controls (since 1.81.0). If the host's own page stops
   for over a quarter of a second (`netStall`, since 1.81.0), the guest's ticks
   have run on meanwhile, so what the queue knew of how late messages come no
   longer holds: it forgets it, and learns it again from the messages that
   come after the first 150 ms (not from the bunch that waited for the page).
2. `netSendState()` sends one message: the **fields of the match state that
   changed** since the last send (`netDelta`), the new floating texts
   (`S.fx`, which the guest then ages itself) and the events.
   - Diffs are per field: top-level keys of `S`, each field of each side, each
     field of each team member. A field that disappears is sent as `null`.
   - Shared tables travel as tokens, not copies: Pokémon (`\u0001m<dex>`),
     moves (`\u0001v<i>`), their arena settings (`q`), ultimates, and `PVP`.
   - Numbers are rounded to 2 decimals. Projectile/blast `src` links are
     dropped (the guest does not need them).
   - Fields the renderer writes for itself (`an`, `at0`, `once`, `row`,
     `snSeen`, `alen`, `gb`) are never sent.

### On the guest

- `netApply` folds each update into the local `S`, **mirrored**: host side 0
  becomes local side 1, so the guest is always "YOU" on the left HUD, with its
  own team bar and move buttons. Projectile/blast owners, the winner and event
  side indexes (`pi`, `ti`) are flipped the same way.
- Events go into `S.ev`, so `drainEvents()` plays the same sounds, particles,
  craters and Pokéball swaps as offline.
- Fighter positions ease toward each new update over a couple of frames, so a
  late or bunched packet doesn't jerk; jumps over 48 px snap.
- 60 times a second it sends its controls (`{k:'i'}`, numbered with its tick
  `n`) when they change, and at least every 20 ticks. Tabbing away sends "no
  input".

### Guest prediction (since 1.79.0)

The guest moves its own fighter the moment it steers (`netStep`, each tick),
the way `stepSide` will play those controls on the host, and the host's word
puts it right. Each `s` message says which guest tick the host has played
(`a`). The guest:

1. Draws itself where the host has it at tick `a` (`hostX`, `hostY`).
2. Walks again from there every step the host has not had yet (`netReplay`).
   The steps are kept in `NET.ph`, five numbers each: tick, the step it meant
   (dx, dy), kind (0 walk, 1 roll, 2 dash) and pace. Each goes through `moveP`,
   as on the host, so a step into a rock slides round it the same way.
3. Turns the host's timers into its own ticks (`netAim`): a move's cooldown
   (`cdTo`), the roll's (`dgTo`), a stagger or swap (`busy`), a hit's freeze
   (`kHb`). Every timer is counted from the end of the current freeze
   (`a + S.hitstop`), because the host's timers stand still through it.

What it plays itself:

| | How |
|---|---|
| Walking | at `spdOf × walkMul`: the slower walk while a move is readied and just after it, haste, boost, slowing zones |
| Rolls | on the tick the host will start them (the press waits up to 12 ticks for the roll to be ready, as the host's queue keeps it) |
| Moves | readying starts on the press; the aim sets for the first 60% of it; the move goes off on the host's count |
| Dashes | each tick as `stepSide` moves them (`netDash`): homing, rocks stop them and bounce you back, a landed hit freezes the fight (`netHS` works out the freeze `hurt` will set), an ultimate's second and third pass. Once the host has the dash, the rest of it is worked out again from the host's dash state (`netDashSync`) |
| Beams | stand you still while they last (`NET.bm`) |
| Ultimate | its cut-in freeze |
| A hit's shove | slides on from the host's `kx`, `ky` at 0.78 a tick |
| Swaps | the one sent out stands still while it is thrown in |

A move the host did not take (it was not ready there, a roll dropped it)
costs nothing and its dash is called off (`netUnCast`). If word of a dash comes
after the tick it went off, the guest plays the ticks it missed at once.
Steps the host did not play (it froze you, staggered you, a roll or dash was
in their place) are dropped from `NET.ph` when its word says so.

**Mouse aim (since 1.80.0).** The guest draws its rival where the host's last
update put it, which is about half a round trip plus the smoothing behind where
the host has it. The mouse's aim assist (pointed within 12 degrees of the
rival, you aim straight at it) used to send that drawn direction, so a shot
the guest lined up went where the rival had been. Now the assist sends `af: 1`
and the host aims at the rival where it is, the way keys, touch and a
controller already worked; the guest's prediction does the same (`netAimAt`).
A mouse pointed off the rival still sends its own direction. Measured with the
test's guest pointing its mouse exactly at the rival it drew, how far the
shot's line passed from the rival on the host when it went off:

| Round trip | Before (1.79): median, mean, shots within 15 px | After (1.80) |
|---|---|---|
| 120 ms | 17.2 px, 26.2 px, 30 of 61 | 8.0 px, 11.3 px, 79 of 103 |
| 200 ms | 26.9 px, 34.4 px, 16 of 45 | 9.3 px, 9.3 px, 23 of 30 |

(Two 2-minute fights per row, both sides played by the computer's controls.)

What is left is the rival moving after the aim sets (the last 40% of the
readying), the same as offline. An older host ignores `af` and plays as
before; an older guest never sends it.

The host still decides everything: hits, damage, who wins. Being hit by the
rival is only seen when the host's word comes, a round trip later. `?pred=0`
turns prediction off (the 1.78 behaviour), for comparison.

Mixed versions still play together. A host older than 1.79.0 sends no `a`,
and the guest then does not predict: it is drawn where the host has it, as
in 1.78. A guest older than 1.79.0 sends no `n`, and the host plays its
controls as they come; a roll press from it counts for 12 ticks, as a numbered
one does.

### Messages

| `k` | From → to | Body |
|---|---|---|
| `hi` | guest → host | protocol version, team (3 dex numbers), held items; `rj` (since 1.82.0): this guest can come back after its link drops; `mg` (since 1.126.0): this guest knows Mega Evolution. Without it the host gives neither side a Mega Stone |
| `go` | host → guest | full state (`d`): a match is starting; `tk` (since 1.82.0, to a guest that sent `rj`): the match's pass; `re`: not a new match, the guest taken back after its link dropped |
| `rj` | guest → host | since 1.82.0, the first message on a new connection after the link dropped mid-match: `tk`, the pass from `go` |
| `s` | host → guest | delta `d`, new floating texts `f`, events `e`, and `a`: the last guest tick the host has played |
| `i` | guest → host | `n`: the guest's tick; `i`: controls `mx my move basic dodge swap ult aim af tx ty` (the host checks and clamps them in `netInp`; `af`, since 1.80.0: the mouse aim assist locked on, so the host drops `aim` and aims at the guest's foe where it really is) |
| `again` | either way | "I want a rematch"; the host starts one when both have sent it (one per result: since 1.103.0 a second press, or one that arrives during a match, counts for nothing) |
| `bye` | either way | leaving |
| `away` / `back` | either way | since 1.81.0: the page went to the background (an app switch, a locked phone) / came back |
| `no` | host → guest | refused: `full` (already two players, or a wrong pass), `version`, or `moved` (to an old line of a guest that came back on a new one) |
| `ping` / `pong` | either way | every 2 s; the smoothed round trip shows beside the clock |

No message for 12 s ends the match as "connection lost" (30 s once the
rival has said `away`). A closed connection mid-match shows **Your rival
left** to the one still there. Since 1.82.0, with both players on 1.82.0, a
closed or silent connection mid-match is not the end: see below. `bye` still is.

### Leaving the page mid-match (since 1.81.0)

A phone stops a page that goes to the background: no frames, no messages.

- **The guest leaves.** It sends a let-go (`i` with idle controls) numbered
  with its next tick, then `away`. Until 1.80.0 the let-go had no number, and
  the host's queue (1.79.0) went on playing the guest's last numbered
  controls over it, so its Pokémon kept walking, or attacking, until the
  12 s timeout. A 1.81.0 host also clears its queue for an un-numbered
  let-go, so a guest on 1.79.0 or 1.80.0 is let go of too.
- **The host leaves.** The match stops with its page. The guest's ticks now
  wait once the host has sent nothing for half a second, so its own Pokémon
  no longer walks about where the host will never play it. Until 1.80.0 the
  guest's ticks ran on, and once the host was back its queue played the
  guest's controls as late as the host had been away, and stayed that late:
  its catch-up waited for the last 90 messages to be newer, which can take
  half a minute when the controls change little. Now the host notices its own
  page stopped (`netStall`) and catches up within a second.
- The other player sees **rival away** beside the clock and a notice under it
  that lets touches through, and **Your rival is back!** after.

Measured with `mp/hide.js` (both players walking, 60 ms round trip, one page
stopped for 4 s; 1.80.0 and 1.81.0 side by side):

| | 1.80.0 | 1.81.0 |
|---|---|---|
| Guest away: its Pokémon on the host's screen | walked on 164 to 178 px, into the wall | stood still |
| Host away: the guest's own Pokémon on its screen | walked 662 to 665 px | 70 to 73 px (the first half second) |
| Host away: how late the host played the guest's controls, before / after | 6 ticks / 244 ticks, still 244 six seconds later | 5 ticks / 26 in the first second, then 4 |
| What the other player saw | "connection trouble…" after 2.5 s | "rival away" and a notice at once |

Nothing changes while both pages run: in `mp/lag.js` (walking and rolling at
0, 60, 120 and 200 ms) the guest's messages that came too late to be played on
time were 4, 7, 8 and 9 on 1.80.0 and 5, 7, 6 and 6 on 1.81.0, with every
roll coming out and no NO DASH!.

**The guest comes back** (since 1.89.0). The guest's ticks stand still while
its page is stopped, but the host's `NET.cur` ran on, one a tick. So on the
guest's return its new ticks were numbered far below what the host had
played, and the host's word (`a`) on which of the guest's ticks it had played
was ahead of the guest's own `NET.tick`. `netAim` then set the guest's
prediction timers (`NET.busy`, `NET.cdTo` and the rest) that far ahead, and
the guest's own fighter answered its controls only through the host until
the host's count came back in line: as long as the guest had been away.

- The host's `back` handler now calls `netRjReset()` (with no 150 ms wait on
  offsets: the messages come as they always do), so it counts again from the
  guest's next message. The guest's `netIsBack()` clears `NET.inS`, so that
  message is sent at once; before, controls that had not changed waited up
  to 20 ticks.
- The guest's `netAim` ignores a word more than 30 ticks ahead of its own and
  sets `NET.lastA = -1`, so its moves wait for the host's next word rather
  than for timers set by words sent while its page was stopped.
- A page stopped for over a second with no app switch (`frame` sees a gap,
  `netGap`) stamps `NET.visAt`, so its own silence does not count as the
  rival's, and a guest sends `back` too.
- A rematch both players asked for waits while the guest is away, and starts
  on its `back`.

Measured with `mp/hidewalk.js` (`hide.js` with the guest walking after it
comes back, 60 ms round trip, 10 s away): how many ticks behind the guest the
host played it was -590 in the first second, -509 at 1 to 3 s and -361 at 3 to
6 s on 1.88.0 (`hide.js`), and 4, 3 and 3 on 1.89.0, as before the guest left
(4 to 6). The guest's own prediction was held for 70 to 110 ms after the
return (one round trip). With `FREEZE=1` (`mp/freeze.js`: frames stopped for
3 s with no `visibilitychange`) the host was 3 ticks behind straight after.

**A basic attack in a hit's freeze** (since 1.89.0). The host plays the
guest's ticks through a freeze (`S.hitstop`), and the guest held a touch tap
for 6 ticks, so a tap during a freeze of more than 6 ticks never reached
`stepSide`. `netRin` now keeps a basic press played in a freeze (`NET.bgT`)
for 6 ticks after it, as `NET.dgT` keeps a dodge. `mp/basictap.js` (a 3-tick
tap that lands in a 12-tick freeze, 5 times): 0 of 5 on 1.88.0, 5 of 5 on
1.89.0.

## Measured (two Chromium windows through a local PeerServer)

- Host upload about **16–22 KB/s** in a busy fight (roughly 1.3 MB a minute);
  guest upload about 4 KB/s.
- Guest state within 1 tick of the host at 2–7 ms round trip.
- A full match played out with mirrored results (host "You win!", guest
  "You lose"); rematch and leave both worked; no page errors.
- Delay added in the page (both directions, jitter 15% of the delay), 1.78.0
  vs 1.79.0. "Start" is how long after a key press your own fighter starts to
  move on your screen. "NO DASH" counts roll presses that were ready on your
  screen but not on the host's (of 6).

  | Round trip | Start 1.78 | Start 1.79 | NO DASH 1.78 | NO DASH 1.79 |
  |---|---|---|---|---|
  | 0 ms | 44 ms | 0 | 0 | 0 |
  | 60 ms | 118 ms | 0 | 0 | 0 |
  | 120 ms | 185 ms | 0 | 1 | 0 |
  | 200 ms | 278 ms | 0 | 3 | 0 |

- A 20-second fight with keyboard-style steering at 120 ms round trip: how far
  your fighter on your screen is from where the host has it, tick for tick.
  With prediction: mean 2.5 px, 95% of ticks within 10 px. Without
  (`?pred=0`): mean 31.6 px, 95% within 58.8 px. Most of what is left comes
  from being hit, which the guest sees a round trip late.
- Not tested here: the public `0.peerjs.com` broker and the TURN relay (this
  build environment's network blocks them). The client code is identical;
  only the broker address differs.

## Testing locally

```bash
npm i peer express           # in any scratch folder
node -e "const h=require('http'),e=require('express'),{ExpressPeerServer}=require('peer');const a=e(),s=h.createServer(a);a.use('/',ExpressPeerServer(s,{path:'/'}));s.listen(9000,'127.0.0.1')"
python3 -m http.server 8099  # in the repo
# open two windows at http://127.0.0.1:8099/index.html?peer=127.0.0.1:9000
```

Headless Chromium needs `--disable-features=WebRtcHideLocalIpsWithMdns` to
connect two windows on one machine.

### Coming back after the link drops (since 1.82.0)

A phone that moves from Wi-Fi to mobile data loses its WebRTC connection: the
old network path is dead, and nothing in the connection notices for a while.
Until 1.81.0 the match then ran on the host for 12 s against a guest that
could not move, and ended; a connection that closed ended the match at once
as **Your rival left** on both sides.

- **The host's match waits** (`netHeld`) while the guest's link is down: the
  connection closed, or nothing from the guest for 1 s (30 s once it said
  `away`). That is the second after which `netRin` already let go of the
  guest's controls. The host's queue starts again from the guest's next
  message, and a wait longer than 2.5 s ends with a READY, GO!
- **The guest comes back** (`netRejoin`): after 3 s with nothing from the host
  (30 s once the host said `away`), or as soon as its connection closes, it
  makes a new line to the matchmaking server (the old one may have gone with
  the network), connects to the same room, and sends `rj` with the pass from
  `go`. It tries again every 6 s.
- **The host takes it** (`netRjIn`, `netRjTake`): a connection that arrives
  while the match runs is the guest only if its first message is `rj` with the
  right pass; anyone else gets `no` `full`. The new connection replaces the
  old, and the host sends `go` with `re`, the whole match as it stands, with a
  READY, GO!. The guest rebuilds its view from it without a new start screen.
- While the match waits, the host makes its own line to the matchmaking server
  again if it dropped, and every 15 s after the first 10, in case it went with
  the network without a word.
- Both screens say so: **Reconnecting…** / **Rival reconnecting…**, then
  **The match waits** with a countdown, and "reconnecting…" beside the clock,
  which stops. After 40 s of trying (the guest) or 45 s with nothing (the
  host; 75 s once the guest has said it is switching away), the match ends as
  "connection lost".
- Time away from your own page (`visAt`) is not counted as the rival's
  silence: its messages come in as the page starts again.

Measured with `mp/drop.js` (both players the CPU's controls, 60 ms round
trip; 1.81.0 and 1.82.0 on the same machine). "Play goes on" counts the one
second of READY, GO!:

| The link… | 1.81.0 | 1.82.0 |
|---|---|---|
| goes silent for good (`cut`) | host played on 13.1 s alone, guest's team took 72; then over | host waits after 1.2 s; play goes on 4.1 to 4.2 s after the drop (the guest's own ticks run again at 3.3 to 3.5 s, in 5 runs) |
| closes on the guest's side (`close`) | over at once, **Your rival left** on both | play goes on 1.1 s after the drop |
| closes on the host's side (`closeh`) | over at once, **Your rival left** on both | play goes on 1.2 s after the drop |
| drops for 2 s and comes back (`blip`) | host played on 2.1 s alone | host waits after 1.1 s; play on after 2.2 s, no reconnect |
| never comes back (`stuck`) | over after 12 to 13 s | both count down; over as "connection lost" at 43 s (guest) and 46 s (host) |

A rematch after a match that came back works, and a second drop in the
rematch came back in 4.7 s. With one player on 1.81.0 (either side) a drop
plays out as before (host alone for 12.9 to 13.2 s, then over). Pages
switched away from (`mp/hide.js`) behave as in 1.81.0.

### A guest's page that loads again (since 1.84.0)

A phone may throw away a page in the background and load it afresh when its
tab is opened again, and a page can crash. Until 1.83.0 the pass went with the
page: the guest came back to the menu, and the host's match waited for it
(above) until it ended as "connection lost".

- **The guest keeps the pass** in `sessionStorage` under `pa.rj`:
  `{c: room code, tk: pass, t: Date.now()}`. `netRjSave` writes it when `go`
  arrives and from `netPing` every 2 s while the match runs (not while the
  guest is already reconnecting). It is per tab and never sent anywhere but
  in `rj` to the same room.
- **`netResume`** runs 300 ms after the page loads (unless the page was opened
  from an invite link). A pass with a well-formed code under 90 s old opens the
  Online battle sheet with "Getting you back into your match…" and takes the
  `netRejoin` path: `rjT0` set, `netRjTry` at once, again every 6 s for 40 s.
  `NET.rs` marks the attempt as a resume.
- When `go` with `re` arrives, the guest builds the match from it with no
  start card, shows **Back in the match!**, and saves the pass again.
- **When the host has ended the match**, its room is gone from the
  matchmaking server: a resume (`rs`) that gets `peer-unavailable` twice in a
  row stops at once ("Could not get back into that match: it has ended.").
  Plain reconnects after a dropped link keep trying for the full 40 s, as the
  host's own line to the server may be down for a while.
- **The pass is dropped** (`netRjForget`) by the goodbye on `pagehide` (closing
  the tab, or a reload the player starts), `netLeave`, `netClose` (Cancel), the end of
  the match, an invite link, a stale or malformed pass, or a failed resume.
- **A try that fails is tried again** (since 1.88.0). Until then `netDrop`
  only reconnected while `netRjOk()` held, which needs a live match, so on a
  reloaded page (no match yet) a connection that opened and then closed or
  failed ended the resume at once with "it has ended", though the host was
  still waiting. A guest with `rjT0` set now goes back to `netRejoin`, like
  one that got no answer. The words after the 40 s are now "Could not get back
  into that match." (or "…: this device is offline."), and "…: it has ended."
  only when the host said `no` or the room is gone (`netDrop('ended')`).
- **A duplicated tab** (since 1.88.0). Duplicating a tab copies its
  `sessionStorage`, pass and all, so the copy resumes. The host takes it and
  closes the old line, but the old tab had always reconnected with the same
  pass and taken the match back, every 4 to 6 s. Now `netRjTake` first tells
  a line that is still open `{"k":"no","why":"moved"}`; that tab ends its side
  ("Playing in another tab") and drops its pass. The newest tab plays on. A
  guest's own old line is never current on its page once it reconnects, so
  the message can't reach the wrong tab.

Measured with `mp/reload.js` (the guest's page reloads or goes for `AWAY`
seconds without a goodbye, as when the phone drops it; 60 ms round trip):

| Guest's page… | 1.84.0 |
|---|---|
| reloads at once | back 0.5 to 0.65 s after its page loads (0.8 s after it went); the host held the match for one 250 ms sample; the guest's Pokémon moves on the host straight away |
| gone for 6 s | back 0.53 s after load, 6.7 s after it went |
| gone for 20 s | back 0.65 s after load, 20.8 s after it went |
| gone for 50 or 60 s (the host ended at 45 s) | "Could not get back into that match: it has ended." 12 s after load (40 s before the `peer-unavailable` rule); pass dropped |
| gone for 100 s | pass too old: dropped, the menu as usual |
| says goodbye first (`bye`) | over as **Your rival left**, as before; pass dropped |

The online smoke tests (`duo3`, `duo4`, `duo5`, `mfx_net`, `castcmp`, `lag`,
`hide`, `drop` cut and close) give the same results as on 1.83.0.

In 1.88.0, `reload.js` with `HICCUP=1` (the host drops the guest's first
try) gave "it has ended" 26 s after the reload on 1.87.0; on 1.88.0 the guest
was back 6.7 s after its page loaded, on its second try, and its Pokémon moved
on the host. `dup.js` (a third page starts with a copy of the guest's pass):
on 1.87.0 the host took the match from one tab to the other 10 times in 16 s;
on 1.88.0 once, the old tab showed "Playing in another tab", and the new one
played on. The other `reload.js` cases and `drop` cut, close and closeh give
the same results as before.

## The online Royale (since 1.123.0)

Up to eight people play one Royale together, and rivals fill the other seats.
Everyone is on their own: one of them wins, or a rival does.

### How to play

1. Menu → **Royale with friends**, type a name, **Create a room**. A
   5-character code appears.
2. Send the code, or tap **Copy link** / **Share** (`?royale=CODE`). Friends
   type the code and tap **Join**, or just open the link.
3. The host picks the rules (**Rules**, the same choices as Royale your way)
   and taps **Start**. Everyone lands in the same match and chooses a partner;
   it begins once all have chosen, or after 20 seconds.
4. After the match the host starts the next one from the result card or from
   the room. The room stays open until the host closes it.

### Who decides what

The 1v1's design (the host runs the match, the guest draws it) was not used
here. The Royale already runs whole on one machine: camera, sounds, tips, the
bag and 24 trainers. So **every browser runs the full Royale for itself**, with
its own player as `B.self`, and each thing has one machine that decides about
it. On the others it is a puppet (`o.net`), moved by what that machine says.

| What | Who decides |
|---|---|
| Rivals, wild Pokémon, the raid, supply drops, items on the ground, rides, buildings, the storm, places, the winner | the host |
| Your trainer, Pokémon, bag and pen, and every hit on them | your own machine: what you dodged on your screen, you dodged |
| What your moves do to rivals and wild Pokémon | your machine works out the numbers and shows them at once, then tells the host (a *claim*); the host takes them off the real HP |
| A fight between two people | the one being hit |
| Whether a ball catches | the host. The ball closes on your screen at once and the host says how often it shakes. If someone else was first you get the ball back |

So you move, attack and dodge without any delay, however far away the host is.
What you see of the others is late by the time the line takes.

In the code, `rnGate(src, tgt)` answers "does this hit count here?" for every
hit, status move and grip. `t.hum` is a trainer a person plays, `t.ni` its
number in the roster (people first, the host 0), and `w.wid` a wild Pokémon's
number. Offline `RN` is null and none of this runs: the same match number and
the same inputs give the same match as before (the tests compare the whole state
every 5 seconds).

### What travels

Guests talk only to the host, which passes on what the others should see. It is
one reliable, ordered data channel each, as in the 1v1. A message is a list, sent 30
times a second at most:

`[tick, last claim dealt with, events, trainers, wild Pokémon]`

- **Trainers and wild Pokémon** travel as rows of numbers, and only the fields
  that changed (`rnDiff`, `rnPatch`). Whoever is on a player's screen or just off
  it is sent 15 times a second (wild ones 10), within about 1,500 px 5 times
  (wild ones 4), and the other trainers once a second. Wild Pokémon further
  away than that are not sent at all.
- **Events** are what can't be a number in a row: a move starts, where a charging
  one is aimed and when it is called off (`cq` and `cx`, since 1.125.0), a roll, a hit,
  a grip, a faint, someone is out, items appear and go, a ball is thrown, a
  building falls, the storm moves on, experience. `RN_EV` lists them all, and
  `RN_UP` those a host accepts from a guest. A guest may only speak for its own
  trainer (`rnOwn`), numbers are held to sane limits (`rnN`), and one bad
  message is skipped, not fatal.
- **The start.** All build the island from the match number. The host then sends
  its list of items, rides, landing spots and the airship's path (about 13 KB,
  `rnSetup`), so a last digit that differs between two browsers' maths can't
  matter. The island's own sums use `islHyp`, `islSin` and `islCos`, which give the
  same digits everywhere.
- **The clock.** The host's tick comes with every message; a guest runs up to
  10% faster or slower until it agrees, and jumps ahead when it is far behind. One
  that is far ahead (the host's machine is slow) is never set back, since things
  that began a moment ago would then lie in the future: it notes how far ahead it is
  (`RN.sk`, `rnClock`). Times are sent as what is left.

Between messages a puppet walks on the way it was going, and glides to where it
was last said to be; it jumps only when that is over 120 px off.

### Dropping out and coming back

- **Nothing heard from a guest for 3 seconds**, or its line drops: a rival plays
  on for them, with their own team and bag. When they are back they get the
  trainer back as it stands then (`rnTakeOver`, `rnReturn`, `rnBack`).
- **So that nothing is lost** the host always has a copy of each guest's party,
  pen, bag and moves on offer (`rnPack`). A change in any of them goes out in the
  same message as what caused it (`rnKey`); HP and experience follow every 2
  seconds. A catch the guest has not heard of yet is in the copy too (`rnKeep`).
- **What the rival leaves alone:** it does not make your Pokémon forget a move
  (what they could learn is offered when you are back, `rnLater`), and what it
  catches with a full party waits in your pen.
- **Knocked out just as the line went:** nobody else has heard, so your machine
  says it again when it is back, and your place and the other's KO count.
- **A dropped line or a reloaded page** comes back by itself. Each seat has a
  secret pass, kept in the tab (`sessionStorage`, good for 90 seconds). The same
  pass opened in a second tab moves the match there.
- **The host's page stops** (a locked phone, another app): everyone waits, with
  a countdown after 8 seconds, for up to a minute. A host who only switches to
  another tab keeps the match going; their own trainer stands still.
- **The host leaves or closes the page:** the match is over for everyone. The
  game asks before it lets them.
- **A guest leaves:** their trainer is out, in the place they had reached.
- A match never waits for one person's pause card, bag or map.

### The room

A room is separate from its matches (`ROOM`, functions `rm…`). Its messages are
objects, a match's are lists, on the same line. The host's peer ID is
`pkroyale-v1-<CODE>`.

| From | Message | Meaning |
|---|---|---|
| guest | `hi` | version, name, and the pass of a seat if it has one |
| guest | `on` / `out` | in the match that began / back in the room |
| guest | `name`, `gone`, `bye`, `ping` | a new name; the page is closing or reloading; leaving for good; still here |
| host | `no` | `full`, `version` (both must run the same), or `moved` (another tab has the seat) |
| host | `room` | who is there, the rules, whether a match is on |
| host | `go` | a match begins (or you are let back in): its number, rules, names |
| host | `bye`, `ping` | the room is closed; still here |

A guest who hears nothing for 5 seconds in a match (12 in the room) tries a new
line and keeps the old one until the new one answers. It gives up after a
minute. The host drops a guest who has been silent for 15 seconds.

### Measured

Several copies of the page in node, joined by a pretend line with 60 to 90 ms
each way, played by a simple stand-in player each (`net.js`, a test script that is
not in the repository). Once a second it compares what every page says about all
trainers, Pokémon, items, rides, the storm and the clock.

| Match | Result |
|---|---|
| 8 people, one 15 s cut, one reload, one page frozen for 12 s, one leaves; played to the end (7 and a half minutes) | the same winner on all seven pages left, no errors |
| Traffic with 8 people | 4.1 to 6.9 KB/s to each guest, 0.2 to 1.2 KB/s from each |
| Biggest message | 16 KB (the start, or coming back) |
| Work for one tick (1/60 s) | host 1.3 ms, guest 0.4 ms |
| A host whose machine manages 60% speed | all agree; the guests play on at 90% speed |

The same in Chromium, four pages on one 4-core machine over a local PeerServer,
with a reload, a cut and a leave: all agree, and no page errors. A guest that
closed its page and opened it again was playing again within a few seconds.

### Limits

1. **The match lives on the host's page.** If that page crashes or is closed, the
   match is over for everyone. Handing it to another player would need every page
   to hold the bots' plans too.
2. **A guest is trusted about itself.** It decides what hits it, and tells the host
   what its moves did (within limits). That is right for friends, not for strangers:
   a changed page could cheat.
3. **Someone who joins during a match waits for the next one.** They can't watch it yet.
4. **No teams.** Everyone is on their own.
5. **Two players who step on the same item ball in the same instant both get it.**
   Taking it back from the slower one would feel worse than the odd extra item.
6. **Not tested here:** the public PeerJS broker and mobile data, both blocked on
   the build machine. Rooms use the same connection code as the 1v1.

## Known limits and next steps (1v1)

1. **Hits still take a round trip.** Since 1.79.0 the guest's own movement
   is predicted (above), but whether a hit lands is still decided on the host.
   The guest sees its hits, and being hit, one round trip later (tens of ms on
   the same Wi-Fi, about 60–150 ms across the internet). Leaps, flurries and
   burrows wait for the host before the guest moves. Rewinding the host to
   where the guest saw things ("lag compensation") would be the next step.
2. **The public broker is best-effort.** If `0.peerjs.com` is down, rooms
   can't be made (a match already running is unaffected). The fix is our own
   PeerServer (or a Cloudflare Worker) and a default `?peer=` baked in.
3. **Reliable channel.** One lost packet holds the next ones back briefly.
   Fine on good links; an unreliable channel for `s` would need acked baselines.
4. **The host's page can't come back.** Since 1.84.0 a guest's page that
   loads again rejoins (above), but the match lives on the host's page: if
   that page is thrown away or crashes, the match is gone. A reload a player
   starts on purpose says goodbye and ends the match, on either side, since
   the page can't tell a reload from closing the tab.

## Background

Poke2D Arena (closed-source, analyzed via its bundle earlier) also runs P2P
WebRTC with STUN at `stun.cloudflare.com:3478`, 8-character hex room codes and
a single signaling endpoint; that is where the room-code + STUN design came
from.
