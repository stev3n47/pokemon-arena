#!/usr/bin/env node
// Bundles the parts of Three.js the 3D view uses into one ES module: assets/vendor/three/three.hd2d.min.js.
//
//   npm i --no-save three@0.187.0 esbuild      (in this folder, or anywhere you then run this from)
//   node tools/three_bundle.mjs [out file]
//
// The names to bundle are read from the import at the top of js/hd2d.js, so adding a name there and running this again
// is all it takes. Names from Three.js's addons (post-processing passes, the glTF loader, BufferGeometryUtils) are
// mapped to their files below. Three.js is MIT (three.js authors); its LICENSE is copied next to the bundle.

import { readFileSync, writeFileSync, copyFileSync, mkdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(process.argv[2] || join(ROOT, "assets/vendor/three/three.hd2d.min.js"));
const ADDON = {
  EffectComposer: "postprocessing/EffectComposer.js",
  RenderPass: "postprocessing/RenderPass.js",
  UnrealBloomPass: "postprocessing/UnrealBloomPass.js",
  ShaderPass: "postprocessing/ShaderPass.js",
  OutputPass: "postprocessing/OutputPass.js",
  GLTFLoader: "loaders/GLTFLoader.js",
  mergeGeometries: "utils/BufferGeometryUtils.js",
};

// the names js/hd2d.js imports from the bundle
const src = readFileSync(join(ROOT, "js/hd2d.js"), "utf8");
const m = /import\s*\{([^}]*)\}\s*from\s*['"][^'"]*three\.hd2d\.min\.js['"]/.exec(src);
if (!m) throw new Error("js/hd2d.js has no import from three.hd2d.min.js");
const names = m[1].split(",").map((s) => s.trim()).filter(Boolean);

// esbuild and three, from the folder this is run in or from the repository
const req = (() => { for (const base of [process.cwd(), ROOT]) { try { const r = createRequire(join(base, "x.js")); r.resolve("three"); r.resolve("esbuild"); return r; } catch (e) { } } throw new Error("install them first: npm i --no-save three@0.187.0 esbuild"); })();
const esbuild = req("esbuild");
const threeDir = dirname(dirname(req.resolve("three")));
const version = JSON.parse(readFileSync(join(threeDir, "package.json"), "utf8")).version;

const core = names.filter((n) => !ADDON[n]);
let entry = `export { ${core.join(", ")} } from "three";\n`;
const byFile = {};
for (const n of names) if (ADDON[n]) (byFile[ADDON[n]] = byFile[ADDON[n]] || []).push(n);
for (const f in byFile) entry += `export { ${byFile[f].join(", ")} } from ${JSON.stringify(join(threeDir, "examples/jsm", f))};\n`;

const r = await esbuild.build({
  stdin: { contents: entry, resolveDir: threeDir, loader: "js" },
  bundle: true, format: "esm", minify: true, target: "es2020", write: false, legalComments: "none",
  nodePaths: [dirname(threeDir)],
  banner: { js: `// Three.js ${version} (MIT, https://threejs.org), the parts js/hd2d.js uses. Built by tools/three_bundle.mjs.` },
});
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, r.outputFiles[0].text);
copyFileSync(join(threeDir, "LICENSE"), join(dirname(OUT), "LICENSE"));
console.log(`three ${version}: ${names.length} names -> ${OUT} (${statSync(OUT).size} bytes)`);
