# Hosting and bandwidth

Notes from December 2026 on where the game is served from and what would change if it moved.

## How it works today

- This repo holds one file, `index.html` (about 320 KB, roughly 100 KB compressed in transit). GitHub Pages serves it at `https://stev3n47.github.io/pokemon-arena/`.
- Sprites, portraits and credits load live from `raw.githubusercontent.com/PMDCollab/SpriteCollab`.
- Pokémon cries load live from `raw.githubusercontent.com/PokeAPI/cries`.
- Move sounds load live from `raw.githubusercontent.com/audinowho/DumpAsset` (`Content/Sound/Battle/`). Which sound each move plays comes from PMD Origins' own move data and is built into `index.html` as the `MSND` table: 310 of the game's 380 moves have one. A battle's sounds download two at a time after its sprites; until one arrives, the synthesized sound plays.
- No artwork or audio is stored in this repo.

## Caching and rate limits

- Every download goes through `getAsset()` in `index.html`. GitHub tells browsers to keep a file for only 5 minutes (`cache-control: max-age=300`), so the game also stores each file in the browser's Cache Storage for 30 days. A visitor downloads each portrait, sprite sheet, cry and move sound once; repeat visits make no requests for them.
- If GitHub answers 429 (rate limited) or the connection drops, all downloads pause and retry after 15 s, doubling up to 4 minutes, five tries per file. A Pokémon whose sprites still fail is asked for again 20 s later instead of staying blank. A 404 fails at once.
- Cache Storage needs a secure page (HTTPS or `localhost`). Opened as a local file, the game still works but skips the cache.
- Safari may clear a site's stored data after 7 days without a visit; the files are then downloaded again.

## Limits that matter

- **GitHub Pages bandwidth** is a soft cap of about 100 GB a month. At ~92 KB per load that is on the order of a million visits a month, so it is not a concern.
- **`raw.githubusercontent.com` is rate-limited per visitor**, not per site. GitHub tightened these limits in May 2025 but does not publish the numbers. Someone who scrolls the whole 963-Pokémon list quickly on a first visit can still be throttled; portraits then arrive late instead of staying blank, and the browser cache means it happens at most once per 30 days. Portraits load lazily as the list scrolls, which helps.
- Moving `index.html` to another host does not change the second limit, because the sprites would still come from the same place.

## Self-hosting the assets

Copying the sprites, cries and move sounds into the project removes the per-visitor limit and makes loading faster. The game already accepts a custom location for each:

```
index.html?sc=<sprite base URL>&cry=<cry base URL>&mv=<move sound base URL>
```

Each base URL must end with `/`.

### Files the game requests

Under the sprite base (`NNNN` is the Pokédex number padded to four digits):

```
credit_names.txt
sprite/NNNN/AnimData.xml
sprite/NNNN/credits.txt
sprite/NNNN/Walk-Anim.png
sprite/NNNN/Idle-Anim.png
sprite/NNNN/Attack-Anim.png
sprite/NNNN/Shoot-Anim.png
sprite/NNNN/Charge-Anim.png
sprite/NNNN/Hurt-Anim.png
sprite/NNNN/Sleep-Anim.png
sprite/NNNN/Hop-Anim.png
portrait/NNNN/Normal.png
```

Under the cry base (`N` is the Pokédex number, no padding):

```
N.ogg
```

Under the move sound base, one `<name>.ogg` for each of the 249 names in `MSND_F` in `index.html` (for example `DUN_Shock_Wave.ogg`; one name, `DUN_Drill Peck`, contains a space).

Sprites and cries come to roughly 10 to 11 files for each of the 963 Pokémon, so about 10,000 to 11,000 files. This is an estimate, not a measured count. Do not clone the whole SpriteCollab repo into the project: it contains every animation and form and is far larger than what the game uses.

### Where to put it

- **Cloudflare Pages (free plan):** up to 20,000 files per site, 25 MiB per file, static files served without a bandwidth cap. The subset above fits.
- **Vercel (free plan):** works, but has a monthly bandwidth cap and is for non-commercial use only.
- **GitHub Pages:** a site is limited to about 1 GB, and the 100 GB monthly soft cap would then apply to the sprites too.

Check each provider's current limits before moving; they change.

### The trade-off

- Today the site is one HTML file that points at other people's archives. With the files in this repo, this project becomes the one hosting them.
- The fan-drawn SpriteCollab sprites are shared under CC BY-NC 4.0: copying is allowed with credit and no commercial use. Keep the credits screen.
- Sprites credited to CHUNSOFT, all the cries and the PMD move sounds are official game assets that no licence covers. Hosting them directly is a larger exposure than linking to them, and is the usual cause of takedown notices for fan projects.
- The project must stay non-commercial either way.

## Recommendation

For personal play and sharing with friends, stay on GitHub Pages as it is. If the game ever gets real traffic, move to Cloudflare Pages with the sprite subset self-hosted.
