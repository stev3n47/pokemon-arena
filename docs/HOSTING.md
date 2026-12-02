# Hosting and bandwidth

Notes from December 2026 on where the game is served from and what would change if it moved.

## How it works today

- This repo holds one file, `index.html` (about 290 KB, roughly 92 KB compressed in transit). GitHub Pages serves it at `https://stev3n47.github.io/pokemon-arena/`.
- Sprites, portraits and credits load live from `raw.githubusercontent.com/PMDCollab/SpriteCollab`.
- Pokémon cries load live from `raw.githubusercontent.com/PokeAPI/cries`.
- No artwork or audio is stored in this repo.

## Limits that matter

- **GitHub Pages bandwidth** is a soft cap of about 100 GB a month. At ~92 KB per load that is on the order of a million visits a month, so it is not a concern.
- **`raw.githubusercontent.com` is rate-limited per visitor**, not per site. Someone who scrolls the whole 963-Pokémon list quickly can be throttled for a while and see blank portraits. It affects only that visitor. Portraits load lazily as the list scrolls, which helps.
- Moving `index.html` to another host does not change the second limit, because the sprites would still come from the same place.

## Self-hosting the assets

Copying the sprites and cries into the project removes the per-visitor limit and makes loading faster. The game already accepts a custom location for both:

```
index.html?sc=<sprite base URL>&cry=<cry base URL>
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

That is roughly 10 to 11 files for each of the 963 Pokémon, so about 10,000 to 11,000 files. This is an estimate, not a measured count. Do not clone the whole SpriteCollab repo into the project: it contains every animation and form and is far larger than what the game uses.

### Where to put it

- **Cloudflare Pages (free plan):** up to 20,000 files per site, 25 MiB per file, static files served without a bandwidth cap. The subset above fits.
- **Vercel (free plan):** works, but has a monthly bandwidth cap and is for non-commercial use only.
- **GitHub Pages:** a site is limited to about 1 GB, and the 100 GB monthly soft cap would then apply to the sprites too.

Check each provider's current limits before moving; they change.

### The trade-off

- Today the site is one HTML file that points at other people's archives. With the files in this repo, this project becomes the one hosting them.
- The fan-drawn SpriteCollab sprites are shared under CC BY-NC 4.0: copying is allowed with credit and no commercial use. Keep the credits screen.
- Sprites credited to CHUNSOFT and all the cries are official game assets that no licence covers. Hosting them directly is a larger exposure than linking to them, and is the usual cause of takedown notices for fan projects.
- The project must stay non-commercial either way.

## Recommendation

For personal play and sharing with friends, stay on GitHub Pages as it is. If the game ever gets real traffic, move to Cloudflare Pages with the sprite subset self-hosted.
