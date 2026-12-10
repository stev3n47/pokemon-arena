# WebRTC Multiplayer — Notes for Later

**Status:** Not implemented. Notes captured from reverse-engineering
`poke2darena.com` (Phaser 3 + WebRTC P2P). Revisit when we're ready to
turn single-player BR into shared-lobby multiplayer.

## Why WebRTC (not WebSocket)

- **$0/mo backend.** We only need a tiny signaling worker (SDP exchange
  + ICE candidates). Game state goes P2P. Cloudflare Workers + Durable
  Objects for signaling fits well inside the free tier.
- Latency ≤ RTT. No relay hop.
- Scales to ~8–24 peers in a mesh before CPU/bandwidth gets painful.
  Beyond that, promote one peer to authority or add an SFU.

## What Poke2D does (confirmed from their bundle)

- `RTCPeerConnection` with STUN = `stun.cloudflare.com:3478`.
- Signaling at `https://online.poke2darena.com/...`.
- Room code = 8-char lowercase hex. Room name = ≤24 chars `[a-z-]`.
- One-shot `probeUrl(id, name)` validates both regexes client-side
  before hitting the signaling endpoint.
- The only external HTTP endpoint is the signaling server — once SDP is
  swapped, gameplay runs P2P.

## Suggested stack for us

| Piece | Choice |
|---|---|
| Signaling | Cloudflare Worker + Durable Object (one DO per room) |
| STUN | `stun.cloudflare.com:3478` (free) or `stun.l.google.com:19302` |
| TURN | Skip at first. Add Cloudflare Calls TURN if we see NAT failures |
| Transport | `RTCDataChannel` ordered + reliable for lobby/handshake, unordered + unreliable for position ticks |
| Authority | Host-authoritative for match start/end + damage; peers send inputs |
| Tick rate | 15–20 Hz for inputs, interpolate on peers |
| Serialization | JSON for signaling, compact binary (DataView) for ticks |

## Open questions

1. Lobby size target — PRR runs 24, Poke2D runs 1v1. Our dream is 24 BR
   with public/private rooms.
2. Spectators — read-only peers or a separate stream?
3. Reconnect / mid-match drop handling — probably "host migrates or match
   ends."
4. Cheating — mesh topology makes authoritative state hard. Host-auth
   simplifies but means the host's connection becomes the floor.

## When to revisit

After the 2D renderer pivot is done and single-player BR feels locked-in.
Multiplayer is a weeks-long project; don't start it until the game loop is
settled.

## References

- Poke2D Arena (closed-source, analyzed via bundle): their protocol is
  a working reference point.
- Cloudflare Workers + Durable Objects docs for signaling pattern.
- `webrtc-perfect-negotiation` pattern for symmetric peer setup.
