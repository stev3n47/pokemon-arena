# Pokémon Rivals Royale — reverse-engineered architecture

Source: static analysis of the shipped client bundle (27 chunks, ~3.3 MB, no sourcemaps) + live passive probing. REA evidence: `ev_a7691496f1e0b2711167e95f4238de02ab2a4325a35883476dc88115f7a2c041` (summary `ev_9e070990e64f839024c53e051dabb231b5662fa4b67f786762bcdd9b3fa456e1`).

Purpose: reference architecture for building a similar browser battle-royale.

---

## 1. Shape of the system

```
            ┌────────────────── pokemonrivalsroyale.com (Cloudflare) ───────────────┐
  browser   │  static SPA (Vite)          REST JSON          4 WebSocket channels   │
  ──────────┼──────────────────────────────────────────────────────────────────────│
  main UI ──┼─ GET /lobbies /seasons      /cloud  (save)     /friends (social)      │
  PixiJS    │     /trainer-profile        /search (players)  /lobby   (room)        │
  + sim ────┼     /pokemon-stats /ghosts  /push   (VAPID)    /play    (match ops)   │
            │                                                    /watch   (spectate)│
            └──────────────────────────────────────────────────────────────────────│
```

Everything is same-origin. No third-party services except push (VAPID) and a Patreon link. No sourcemaps, no cookies, no CSRF tokens — identity is a client-minted UUID.

## 2. Client stack

- **Vite** multi-chunk SPA; `main-*.js` (1.19 MB) = UI/scenes/netcode; `links-*.js` (674 KB) = the shared game simulation; `areas-*.js` (154 KB) = Kanto map data as ASCII `regionGrid` strings; `i18n-*.js` (732 KB) = all game text.
- **PixiJS 8** with three renderer backends shipped: `WebGPURenderer`, `WebGLRenderer`, `CanvasRenderer` (fallback chain) + `BitmapFont`, `CanvasPool`, `GCManagedHash`, `Filter`, `RenderTargetSystem`, `webworkerAll`.
- **Audio**: custom WebAudio mixer (`sfxBus` → `master`), named SFX cues (`cursor`, `select`, `exclaim`, `hitSuper`, `gym`…), music switching per scene.
- **Text**: all rendered through canvas `V()` text helper — no DOM text, which is why there's almost no XSS surface.
- **Notifications**: `notifications-sw.js` push-only SW; origin-validates click URL, handles lobby expiry.

## 3. Netcode — the part worth copying

### 3.1 Connection wrapper (`aU`)

A single resilient-socket class drives all four WS endpoints via pluggable `wiring` (`{open,later,cancel,now}`):

- **Open** → `wiring.open(join)` returns a `WebSocket` whose URL is built by `fU(path, params)` = `wss://host/path?k=v…`. Join params = flattened object → query string.
- **First message = greeting**: `on.message(data, isFirst)`; first frame marks `greeted`.
- **Timeouts**: `arm(6)` on connect, `arm(2)` per message; silence → `lost()` → `resume()` hook → reconnect with resume payload or `finish({kind:"unreached"})`.
- **Backoff**: `iU(failures)=min(failures,3)` attempts-ish; `firstAgain()` caps cold-start retries (~3 tries in 16s).
- **Close-code contract**: `4401` = join refused (show reason), `4410/4500` = `seatLost` (kicked/replaced), `1000` + reason ∈ `rU` = intentional close → clean stop, anything else → retry.
- **Away tracking**: `on.back(seconds)` fires on resume for "Back after Ns" UI.

### 3.2 `/friends` — social socket (`OU`)

Pattern: `{reply}` request/response with client-assigned ids, `{snapshot:{me,friends,incoming,invites}}` full-state refresh, `{presence}` patches, `{invite}` pushes. `sendMe()` heartbeat every 3s. Simple and works.

### 3.3 `/lobby` — room socket (`eJ`)

Join params: `{code | create:1, player, name, look:JSON, starter, shiny?, map, ...settings}` → `wss://…/lobby?code=XXXX&player=<uuid>&…`.
Server pushes `{play:{match,token}}` (game starting → open /play), `{chat}` (ring of last 40), `{refused}`. View state: `{code, members(≤24), you, startsAt, match, settings{series}}`. Host sends `{start:true}` / `{cancel:true}`; everyone auto-follows `{play}` into `/play`.

### 3.4 `/play` — match socket — **the crown jewel**

```
connect → first frame = full snapshot `a` (includes a.seed, a.match, a.token)
then:   gi(msg) → {ops:[["time",t], ...], reset?}   ordered stream of world-ops
        nU jitter-buffer  →  x = Yo(Ra(map), a.seed)
        pe(x, v.ops, v.reset)  → deterministic sim applies ops
        Ji(x)                → fire UI events
        send {ack:o, age}    → client ACKs sequence + staleness (coalesced ~0.5s)
        {"ranked":…}         → out-of-band ranked/meta message (ih())
resume: {match, token, since:<last-seq>}  → server resumes mid-stream
```

- **`Ra(e)`** = world factory (map/params), **`Yo(world, seed)`** = seeded deterministic init, **`pe` = links-export `$`** = ops applier — same sim in live play, spectator, and offline modes.
- **`nU`** = adaptive jitter buffer (`floor`/`peak`/`target`/`due`) — smooths op application under network jitter.
- **Client→server = intents only**: `{kind:ball|use|learn|release|strike|team|kick|start|say|report|settings|practice…}`, never positions/HP — so cheats need server bugs, not packet edits.
- **Spectator** (`/watch`, params `{code}` → `{at,token}` issued): buffers `frames`, then `session()` replays `Yo(Ra(seed)) + pe(ops)` identically — **spectating = deterministic replay**, zero extra server sim cost.
- **Offline mode**: `?offline`/`?seed`/`?map` run the same `Yo+Ra+pe` locally with no socket — the sim is pure.

This is *server-authoritative simulation + ordered op-delta replication + deterministic client playback* — the right architecture for a 24-player royale in a browser: thin bandwidth, free replays/spectate, resume-by-sequence, offline/demo modes for free.

### 3.5 REST

- `GET /lobbies` → `[{code,name,host,members,size,series,round,startedAt}]` (public).
- `POST /cloud` `{player,…}` save blob; anonymous UUIDs get `{"guest":true}` — no save until named.
- `GET /trainer-profile?name=` → full public profile incl. `friendCode`, stats, look, marks, `rp`.
- `POST /search {player,name,period}` → player search (period enum validated: `{"error":"Bad period"}`).
- `GET /pokemon-stats?bracket=` → species usage stats; `GET /seasons`; `GET /ghosts` (recorded ghosts/replays?); `GET|POST /push` VAPID subscribe.

## 4. Game domain model

### Royale loop
- 24-seat lobbies, host `start` → `startsAt` countdown → match.
- `series`/`round` fields → matches are multi-round series; brackets (`?bracket`) and seasons.
- Storm: `match` state machine has `state==="drop"` → shrinking `circle` with `next` preview (classic BR), damage outside.
- Trainers roam a tiled Kanto world (cell=4px tiles, side=128, ASCII `regionGrid`), encounter `wild` mons, throw `ball` (catch), build a team (`team` intent), `learn`/`teach` moves, `use` items, `strike`/`fight` other trainers.
- Downed→faint→`eliminated`; `eliminatedAt`/`eliminatedBy`; last alive wins; podium/awards/marks/`rp` ranking points.

### Story mode (single-player, same engine)
- Kanto overworld; gym leaders → badges → Elite Four (`beaten` chain, "starts over from Lorelei") → Champion; TM rewards; Mewtwo legendary cave fight; practice + duel modes; "ghosts" likely replay/share of runs.
- Customization: `look{body,skin,eyes,hair,hat,face,top,bottoms,shoes,bag,dyes}` + `flair{outfit,glider,finisher,aura,ball}` — rendered from part ids + palette indices.

### Data tables (in bundle)
- Species dictionary `w` (mewtwo, dratini, abra, caterpie, bellsprout, geodude, ekans, drowzee…), trainer classes (camper, fisherman, engineer, cooltrainer…), moves (TM ids → move), areas (`regionGrid`), i18n strings — the data is all client-visible anyway, so content isn't secret.

## 5. Persistence & identity

- `localStorage["player"]` = `crypto.randomUUID()` → the entire account. `/cloud` for save sync; device-link flow for transfer.
- Friends: `friendCode` (6 chars) minted lazily on `/trainer-profile` — **publicly enumerable by name** (verified).
- Push: `/push` GET key → POST `{player,subscription,mask,lang}`; SW validates click targets.

## 6. Live-verified behaviors (this session)

- WS endpoints accept foreign `Origin` (no CSWSH protection) — safe today only because the token is localStorage-bound; still worth an Origin allowlist.
- `/lobby` with bad code → close 1006 quickly; ~8 sequential tries unthrottled.
- `/cloud` guest-gating confirmed; `/search` validates enums.
- Missing: CSP/XFO/nosniff/Referrer-Policy/Permissions-Policy/HSTS on all responses.

## 7. Build-a-similar-game takeaways

**Copy:**
- Intent-only client→server + server ops-delta stream + seeded deterministic sim + jitter buffer + seq-ack + resume tokens + spectator-as-replay. This is the whole reason spectate/replays/offline are cheap.
- One resilient-socket wrapper with a close-code contract for every realtime channel.
- Snapshot/presence/invite tri-message social socket; reply-id RPC over WS instead of extra REST.
- Guest-gated persistence (name before cloud write).
- Data-driven content (ASCII map grids, declarative look/dyes, i18n table).

**Fix vs theirs:**
- Add CSP/XFO/nosniff/HSTS; keep the token out of the URL query (subprotocol or first-frame auth instead of `?player=`).
- ≥6-char room codes or per-IP join rate-limiting (their 4-char space + no observed throttle is brute-forceable).
- Don't leak `friendCode` in unauthenticated profile reads.
- Origin allowlist on WS upgrade.

**Unknowns (server side, invisible to static analysis):** sim tick rate & lockstep vs event-driven, op granularity/schema, storm/encounter RNG details, matchmaking/rp formula, server tick CPU model, anti-cheat validation of intents (item ownership, cooldowns), `/ghosts` replay format.
