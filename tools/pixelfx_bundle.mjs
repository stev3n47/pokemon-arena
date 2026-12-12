#!/usr/bin/env node
// Bundles the pixelfx effects the game uses into one classic script: assets/vendor/pixelfx/pixelfx.min.js.
//
//   git clone https://github.com/patch-gg/pixelfx
//   npm i --no-save esbuild            (anywhere: the folder you run this from, or inside the pixelfx clone)
//   node tools/pixelfx_bundle.mjs <pixelfx clone> [out file]
//
// The bundle sets window.PIXELFX = { createFx, createFrame, clearFrame, composite, fx: { '<id>': module } }.
// pixelfx is MIT (Patch, Hugo Duprez); its LICENSE and NOTICE.md are copied next to the bundle.

import { writeFileSync, copyFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// which effects ship, and what the game uses them for
export const EFFECTS = [
  "status/sleep",          // asleep: Zs drift off the head
  "status/burning",        // burned: flames lick off the top of the body
  "status/poisoned",       // poisoned: green waves roll up the body
  "status/frozen",         // frozen: the Pokémon turns into an ice statue of itself
  "lightning/electrified", // paralysed: arcs crawl over the outline
  "status/haste",          // Agility or the blue supply: after-images stream behind
  "pickups/collect-burst", // a supply is picked up
  "ui/level-up",           // Battle Royale level up
  "holy/heal",             // Pokémon Center heal; a crossover fighter's healing move
  "spawn/poof",            // Battle Royale faint
  "ui/confetti",           // the winner's celebration
  // A crossover fighter's moves (Goku, Naruto, Ryu...) are Pokémon moves; these give them their own look.
  "projectiles/plasma-shot",    // shots: a ki blast
  "projectiles/energy-disc",    // cutting shots (Psycho Cut, Air Slash, Water Shuriken): a spinning disc
  "projectiles/laser-bolt",     // electric shots: a bolt
  "fire/fireball",              // fire shots
  "arcane/arcane-beam",         // beams: Hyper Beam, Focus Blast, Steel Beam...
  "water/water-jet",            // water beams
  "fire/fire-breath",           // sprays (and, recoloured, every non-ice spray)
  "ice/frost-breath",           // ice sprays
  "melee/sword-slash",          // blade strikes
  "melee/claw-swipe",           // claw strikes
  "melee/double-slash",         // blade flurries
  "melee/hammer-smash",         // hammer strikes
  "melee/uppercut",             // uppercuts landing
  "impacts/hit-spark",          // a hit landing; a shot that misses
  "impacts/crit-hit",           // a heavy hit landing
  "lightning/zap-hit",          // an electric hit landing
  "explosions/cartoon-pow",     // a heavy hit from a comedy series
  "explosions/plasma-explosion",// blasts and exploding shots
  "impacts/ground-slam",        // landing from a leap, a flight or a tunnel
  "lightning/charge-up",        // power-up moves: powering up
  "scifi/force-field",          // guard moves
];

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const src = process.argv[2], out = resolve(process.argv[3] ?? join(ROOT, "assets/vendor/pixelfx/pixelfx.min.js"));
if (!src || !existsSync(join(src, "src/core/index.js"))) {
  console.error("usage: node tools/pixelfx_bundle.mjs <pixelfx clone> [out file]");
  process.exit(1);
}
const pfx = resolve(src);

async function loadEsbuild() {
  try { return await import("esbuild"); } catch {}
  for (const base of [join(pfx, "package.json"), join(process.cwd(), "package.json")]) {
    try { return createRequire(base)("esbuild"); } catch {}
  }
  console.error("esbuild not found: run `npm i --no-save esbuild` in this folder or in the pixelfx clone");
  process.exit(1);
}

const lines = [`import { createFx, createFrame, clearFrame, composite } from ${JSON.stringify(join(pfx, "src/core/index.js"))};`];
EFFECTS.forEach((id, i) => {
  const f = join(pfx, "src/fx", id + ".js");
  if (!existsSync(f)) { console.error("missing effect " + id); process.exit(1); }
  lines.push(`import * as e${i} from ${JSON.stringify(f)};`);
});
lines.push(`window.PIXELFX = { createFx, createFrame, clearFrame, composite, fx: { ${EFFECTS.map((id, i) => JSON.stringify(id) + ": e" + i).join(", ")} } };`);

const esbuild = await loadEsbuild();
mkdirSync(dirname(out), { recursive: true });
const banner = "/*! pixelfx (https://github.com/patch-gg/pixelfx), MIT License, Copyright (c) 2026 Patch, Copyright (c) 2026 Hugo Duprez. "
  + "Parts adapt Sprite Fusion's pixel art VFX (Hugo Duprez, MIT) and Hollow Crown (rehan-remade, MIT); see LICENSE and NOTICE.md beside this file. "
  + "Effects: " + EFFECTS.join(", ") + ". */";
await esbuild.build({
  stdin: { contents: lines.join("\n"), resolveDir: pfx, sourcefile: "pixelfx-entry.js" },
  bundle: true, format: "iife", minify: true, target: "es2019", outfile: out, banner: { js: banner }, legalComments: "none", logLevel: "warning",
});
copyFileSync(join(pfx, "LICENSE"), join(dirname(out), "LICENSE"));
copyFileSync(join(pfx, "NOTICE.md"), join(dirname(out), "NOTICE.md"));
console.log(out + "  " + statSync(out).size + " bytes, " + EFFECTS.length + " effects");
