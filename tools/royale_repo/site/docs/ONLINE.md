# Playing with friends

Up to eight people play one match together, and rivals fill the other seats. Everyone is on their own: one of them wins, or a rival does.

## How to play

1. Start screen → **Royale with friends**, type a name, **Create a room**. A 5-character code appears (no look-alikes such as O/0 or I/1).
2. Send the code, or tap **Copy link** / **Share** (`?royale=CODE`). Friends type the code and tap **Join**, or just open the link.
3. The host picks the rules (**Rules**, the same choices as Royale your way) and taps **Start**. Everyone lands in the same match and chooses a partner; it begins once all have chosen, or after 20 seconds.
4. After the match the host starts the next one from the result card or from the room. The room stays open until the host closes it.

## The connection

| Piece | What is used |
|---|---|
| Finding each other | [PeerJS](https://peerjs.com) 1.5.5 (MIT, in `assets/vendor/`) with the free public broker `0.peerjs.com`. The host's peer ID is `pkroyale-v2-<CODE>` (`SITE.room` in `index.html`). `?peer=host:port[/path]`, or `https://host/path`, points at your own PeerServer instead. |
| Getting through | STUN at `stun.cloudflare.com:3478` and `stun.l.google.com:19302`, plus PeerJS's free TURN relay for networks that block a direct line. |
| Transport | One reliable, ordered data channel to each guest, JSON text. |

The broker only introduces the browsers. The match runs between them.

## Who decides what

The match runs whole on one machine when you play alone: camera, sounds, tips, the bag and 24 trainers. Online, **every browser runs the full match for itself**, with its own player as `B.self`, and each thing has one machine that decides about it. On the others it is a puppet (`o.net`), moved by what that machine says.

| What | Who decides |
|---|---|
| Rivals, wild Pokémon, the raid, supply drops, items on the ground, rides, buildings, the storm, places, the winner | the host |
| Your trainer, Pokémon, bag and pen, and every hit on them | your own machine: what you dodged on your screen, you dodged |
| What your moves do to rivals and wild Pokémon | your machine works out the numbers and shows them at once, then tells the host (a *claim*); the host takes them off the real HP |
| A fight between two people | the one being hit |
| Whether a ball catches | the host. The ball closes on your screen at once and the host says how often it shakes. If someone else was first you get the ball back |

So you move, attack and dodge without any delay, however far away the host is. What you see of the others is late by the time the line takes.

In the code, `rnGate(src, tgt)` answers "does this hit count here?" for every hit, status move and grip. `t.hum` is a trainer a person plays, `t.ni` its number in the roster (people first, the host 0), and `w.wid` a wild Pokémon's number. Alone, `RN` is null and none of this runs.

## What travels

Guests talk only to the host, which passes on what the others should see. A message is a list, sent 30 times a second at most:

`[tick, last claim dealt with, events, trainers, wild Pokémon]`

- **Trainers and wild Pokémon** travel as rows of numbers, and only the fields that changed (`rnDiff`, `rnPatch`). Whoever is on a player's screen or just off it is sent 15 times a second (wild ones 10), within about 1,500 px 5 times (wild ones 4), and the other trainers once a second. Wild Pokémon further away than that are not sent at all.
- **Events** are what can't be a number in a row: a move starts, where a charging one is aimed and when it is called off, a roll, a hit, a grip, a faint, someone is out, items appear and go, a ball is thrown, a building falls, the storm moves on, experience. `RN_EV` lists them all, and `RN_UP` those a host accepts from a guest. A guest may only speak for its own trainer (`rnOwn`), numbers are held to sane limits (`rnN`), and one bad message is skipped, not fatal.
- **The start.** All build the island from the match number. The host then sends its list of items, rides, landing spots and the airship's path (about 13 KB, `rnSetup`), so a last digit that differs between two browsers' maths can't matter. The island's own sums use `islHyp`, `islSin` and `islCos`, which give the same digits everywhere.
- **The clock.** The host's tick comes with every message; a guest runs up to 10% faster or slower until it agrees, and jumps ahead when it is far behind. One that is far ahead (the host's machine is slow) is never set back, since things that began a moment ago would then lie in the future: it notes how far ahead it is (`RN.sk`, `rnClock`). Times are sent as what is left.

Between messages a puppet walks on the way it was going, and glides to where it was last said to be; it jumps only when that is over 120 px off.

## Dropping out and coming back

- **Nothing heard from a guest for 3 seconds**, or its line drops: a rival plays on for them, with their own team and bag. When they are back they get the trainer back as it stands then (`rnTakeOver`, `rnReturn`, `rnBack`).
- **So that nothing is lost** the host always has a copy of each guest's party, pen, bag and moves on offer (`rnPack`). A change in any of them goes out in the same message as what caused it (`rnKey`); HP and experience follow every 2 seconds. A catch the guest has not heard of yet is in the copy too (`rnKeep`).
- **What the rival leaves alone:** it does not make your Pokémon forget a move (what they could learn is offered when you are back, `rnLater`), and what it catches with a full party waits in your pen.
- **Knocked out just as the line went:** nobody else has heard, so your machine says it again when it is back, and your place and the other's KO count.
- **A dropped line or a reloaded page** comes back by itself. Each seat has a secret pass, kept in the tab (`sessionStorage`, good for 90 seconds). The same pass opened in a second tab moves the match there.
- **The host's page stops** (a locked phone, another app): everyone waits, with a countdown after 8 seconds, for up to a minute. A host who only switches to another tab keeps the match going; their own trainer stands still.
- **The host leaves or closes the page:** the match is over for everyone. The game asks before it lets them.
- **A guest leaves:** their trainer is out, in the place they had reached.
- A match never waits for one person's pause card, bag or map.

## The room

A room is separate from its matches (`ROOM`, functions `rm…` in `js/royale/room.js`). Its messages are objects, a match's are lists, on the same line.

| From | Message | Meaning |
|---|---|---|
| guest | `hi` | version, name, and the pass of a seat if it has one |
| guest | `on` / `out` | in the match that began / back in the room |
| guest | `name`, `gone`, `bye`, `ping` | a new name; the page is closing or reloading; leaving for good; still here |
| host | `no` | `full`, `version` (both must run the same), or `moved` (another tab has the seat) |
| host | `room` | who is there, the rules, whether a match is on |
| host | `go` | a match begins (or you are let back in): its number, rules, names |
| host | `bye`, `ping` | the room is closed; still here |

A guest who hears nothing for 5 seconds in a match (12 in the room) tries a new line and keeps the old one until the new one answers. It gives up after a minute. The host drops a guest who has been silent for 15 seconds.

## Trying it on one machine

```
node tests/server.js          # the game, and a small PeerServer beside it
# open two windows at http://127.0.0.1:8099/?peer=127.0.0.1:8099/peer
```

`node tests/net.js` plays online matches between several copies of the game in node, over a pretend line, with cuts, reloads, frozen pages and someone leaving. Once a second it compares what every copy says about all trainers, Pokémon, items, rides, the storm and the clock.

## Measured

In node, with 60 to 90 ms each way, and a simple stand-in player each:

| Match | Result |
|---|---|
| 8 people, one 15 s cut, one reload, one page frozen for 12 s, one leaves; played to the end (7 and a half minutes) | the same winner on all seven pages left, no errors |
| Traffic with 8 people | 4.1 to 6.9 KB/s to each guest, 0.2 to 1.2 KB/s from each |
| Biggest message | 16 KB (the start, or coming back) |
| Work for one tick (1/60 s) | host 1.3 ms, guest 0.4 ms |
| A host whose machine manages 60% speed | all agree; the guests play on at 90% speed |

## Limits

1. **The match lives on the host's page.** If that page crashes or is closed, the match is over for everyone. Handing it to another player would need every page to hold the rivals' plans too.
2. **A guest is trusted about itself.** It decides what hits it, and tells the host what its moves did (within limits). That is right for friends, not for strangers: a changed page could cheat.
3. **Someone who joins during a match waits for the next one.** They can't watch it yet.
4. **No teams.** Everyone is on their own.
5. **Two players who step on the same item ball in the same instant both get it.** Taking it back from the slower one would feel worse than the odd extra item.
6. **The public broker is best-effort.** If `0.peerjs.com` is down, rooms can't be made (a match already running is unaffected). The fix is a PeerServer of your own and a default `?peer=` built in.
