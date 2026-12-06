# Crossover roster assets

Non-Pokémon fighter sprites and UI assets for the arena's crossover roster,
pulled per the multiverse asset list. This folder is work-in-progress — some
sub-rosters are not yet populated because their upstream hosts are not
reachable from the cloud environment this repo is built in; see **Status**
below.

## What's here

### `lol/` — League of Legends (CommunityDragon)

Pulled live from `raw.communitydragon.org`. Non-commercial use only, per
Riot's Legal Jibber Jabber policy.

- `icons/` — 173 champion square portraits, 128×128 PNG, named by champion alias
  (e.g. `Ahri.png`, `Yasuo.png`).
- `spells/` — 9 Summoner's Rift summoner-spell icons (Flash, Heal, Ignite,
  Teleport, Smite, Exhaust, Cleanse, Ghost, Barrier), 64×64 PNG.
- `items/` — 691 in-store item icons, 64×64 PNG, named by item ID.
- `roster.json` — champion manifest (id, name, alias, title, roles).
- `items/items.json`, `spells/summoner-spells.json` — raw CommunityDragon
  metadata, kept for name/stat lookups.
- `champions.json` — full CommunityDragon champion-summary (includes skin
  variants we didn't pull icons for).

## Status

| Roster | Upstream | State |
| --- | --- | --- |
| LoL icons / spells / items | `raw.communitydragon.org` | ✅ pulled |
| Shonen anime (JUS base cast, hit/dash/clash SFX) | `spriters-resource.com` | ⛔ blocked |
| Luffy Gear 5 modern form | DeviantArt (`images-wixmp-*.wixmp.com`) | ⛔ blocked |
| Sonic (Battle / Advance 3 / Mania + SFX) | `spriters-resource.com` | ⛔ blocked |
| Capcom (MMBN6 / MMZ3 / SFA3 + MM SFX) | `spriters-resource.com`, `sprites-inc.com` | ⛔ blocked |
| Undertale | `spriters-resource.com` | ⛔ blocked |

### Why the rest is blocked

- **Spriters Resource** (the asset list's main source for JUS, Sonic, Mega
  Man BN6/Zero 3, Street Fighter Alpha 3, Undertale) sits behind a Cloudflare
  "Just a moment…" interactive challenge. Neither `curl` nor headless
  Chromium passes it from this container.
- **DeviantArt** serves sprite images from `images-wixmp-*.wixmp.com` with
  signed, short-lived tokens that require a real browser session.
- **sprites-inc.com** renders its game pages dynamically; the HTML served to
  non-browser clients contains only nav chrome, not the sprite-sheet image
  URLs.
- **archive.org** (which would otherwise cache Spriters Resource pages) is
  not in this environment's network allowlist.

### Licensing caveat (important)

The rosters still pending above are **ripped commercial-game sprites** —
Mega Man (Capcom), Sonic (SEGA), JUS cast (Shueisha / various anime rights
holders), Street Fighter (Capcom), Undertale (Toby Fox). They have no
redistribution license and are shared on hobbyist archives on a tolerated
basis only. Bringing them into this repo is a shift from the project's
current CC0 / CC-BY posture (see `../docs/HOSTING.md`). If and when the
blockers above are resolved, update `HOSTING.md` and the top-level README
to reflect the new licensing situation before shipping a release that uses
them.

### How to unblock

- **Upload from your machine**: download the sheets in a real browser and
  upload them into the session; Claude wires them into `index.html`.
- **Allowlist wixmp / add archive.org**: get the DeviantArt image CDN
  (`images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com`) added to the
  environment's allowed hosts, or `web.archive.org` for SR-via-Wayback.
- **Attach your computer** (via `request_computer_folder`) so a Claude
  session there can drive a real browser to collect them.
