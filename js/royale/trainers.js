'use strict';
// Royale: the trainers, their portraits, and the walking sprites of their Pokemon.
const BR_OW = false; // the island's Pokemon use their Mystery Dungeon sprites, with real attack, hurt and sleep animations (since 1.25.0); true brings back the HGSS walkers
function brSet(dex, urgent) { if (!BR_OW) return scGet(dex, urgent); const o = owGet(dex); return o === undefined ? scGet(dex, urgent) : o; } // a Pokemon on the island: its HGSS walker when they're on, or else its Mystery Dungeon sprite
function brShi(dex, sh, urgent) { const o = sh ? scGet(dex + SHI, urgent) : null; return o || brSet(dex, urgent); } // (since 1.124.0) the same in its shiny colours, once those sheets are in: its ordinary ones until then
function brPk(P, urgent) { return (P.m.base && brShi(P.m.dex, P.shiny, urgent)) || brShi(P.dex, P.shiny, urgent); } // the sheets this one Pokemon is drawn with (since 1.127.0 in its Mega form that one's, once they are in)
function brOw(dex) { if (BR_OW) owGet(dex); } // fetch its walker ahead of time, when the walkers are on
Object.assign(TRAINER, {30001:{name:'Youngster',slug:'youngster',tone:'#7fd1b9'},30002:{name:'Lass',slug:'lass',tone:'#ffb3d9'},30003:{name:'Bug Catcher',slug:'bugcatcher',tone:'#9bd36b'},30004:{name:'Hiker',slug:'hiker',tone:'#c99a66'},30005:{name:'Fisherman',slug:'fisherman',tone:'#6bb9ff'},30006:{name:'Camper',slug:'camper',tone:'#f0a060'},30007:{name:'Picnicker',slug:'picnicker',tone:'#ffd080'},30008:{name:'Black Belt',slug:'blackbelt',tone:'#d87878'},30009:{name:'Swimmer ♂',slug:'swimmerm',tone:'#6bb9ff'},30010:{name:'Swimmer ♀',slug:'swimmerf',tone:'#8fd0ff'},30011:{name:'Beauty',slug:'beauty',tone:'#ff9fbf'},30012:{name:'Gentleman',slug:'gentleman',tone:'#d4b36b'},30013:{name:'Hex Maniac',slug:'hexmaniac',tone:'#a080d8'},30014:{name:'Expert ♂',slug:'acetrainer',tone:'#7bc8f0'},30015:{name:'Expert ♀',slug:'acetrainerf',tone:'#f09acc'},30016:{name:'Psychic',slug:'psychic',tone:'#d882f0'},30017:{name:'Sailor',slug:'sailor',tone:'#6bb9ff'},30018:{name:'Rich Boy',slug:'richboy',tone:'#ffd05c'},30019:{name:'Pokéfan ♂',slug:'pokefanm',tone:'#f09c9c'},30020:{name:'Pokéfan ♀',slug:'pokefanf',tone:'#f0a0c0'},30021:{name:'Ruin Maniac',slug:'ruinmaniac',tone:'#bfa070'},30022:{name:'School Kid',slug:'schoolkid',tone:'#80c8f0'},30023:{name:'Ninja Boy',slug:'ninjaboy',tone:'#808080'},30024:{name:'Tuber',slug:'tuberm',tone:'#90d8ff'},30025:{name:'Artist',slug:'artist',tone:'#d8a0f0'},30026:{name:'Cameraman',slug:'cameraman',tone:'#c0c0c0'}});
const TRAINER_IDS = Object.keys(TRAINER).map(Number);
// Themed Pokemon per trainer class — each trainer uses one of their canonical Gen-1 species
const TRAINER_POKE = {
  30001: [19, 23, 32, 27],          // Youngster — small vermin
  30002: [35, 39, 43, 29],          // Lass — cute
  30003: [10, 13, 11, 46, 48],      // Bug Catcher — bug types
  30004: [74, 95, 41, 50, 66],      // Hiker — rock / ground
  30005: [129, 118, 60, 98, 116],   // Fisherman — water (lots of Magikarp)
  30006: [27, 56, 58, 19],          // Camper — scrappy outdoor types
  30007: [35, 43, 69, 39],          // Picnicker — cute / grass
  30008: [66, 56, 106, 107, 57],    // Black Belt — fighters
  30009: [60, 72, 116, 118, 90],    // Swimmer A — water
  30010: [86, 60, 72, 98, 120],     // Swimmer B — water
  30011: [37, 39, 113, 77],         // Beauty — elegant
  30012: [25, 58, 33, 53],          // Gentleman — refined
  30013: [92, 93, 96, 63],          // Hex Maniac — ghost / psychic
  30014: [57, 67, 111, 55],         // Expert A — brawlers
  30015: [85, 64, 55, 111],         // Expert B — birds / brains
  30016: [63, 96, 102, 64, 97],     // Psychic — psychic
  30017: [72, 98, 90, 120],         // Sailor — seafarers
  30018: [58, 33, 37, 25],          // Rich Boy — fancy pets
  30019: [35, 113, 25, 108],        // Pokefan A — cuddly
  30020: [113, 35, 25, 108],        // Pokefan B — cuddly
  30021: [74, 95, 111, 104, 27],    // Ruin Maniac — rock / ground
  30022: [25, 43, 63, 69],          // School Kid — starter-adjacent
  30023: [109, 41, 24, 48, 23],     // Ninja Boy — poison / stealth
  30024: [86, 90, 120, 98, 116],    // Tuber — beach water
  30025: [37, 39, 113, 102],        // Artist — soft colors
  30026: [25, 100, 81],             // Cameraman — flashy electrics
};
const BR_POKE_FALLBACK = [25, 19, 16, 23, 60, 74]; // in case a trainer id ever has no entry
function brPickPoke(trainerDex) {
  const pool = TRAINER_POKE[trainerDex] || BR_POKE_FALLBACK;
  return pool[Math.floor(Math.random() * pool.length)];
}
// Premium trainer portraits — lazy-loaded Showdown VS art, cached as HTMLImageElements keyed by dex.
// `null` is a sentinel so we don't retry a 404'd slug every frame.
const trainerPortraits = {};
function loadTrainerPortrait(dex) {
  if (trainerPortraits[dex] !== undefined) return trainerPortraits[dex];
  const tr = TRAINER[dex]; if (!tr || !tr.slug) { trainerPortraits[dex] = null; return null; }
  const img = new Image(); img.crossOrigin = 'anonymous';
  trainerPortraits[dex] = img;
  img.onerror = function () { trainerPortraits[dex] = null; };
  img.src = 'https://play.pokemonshowdown.com/sprites/trainers/' + tr.slug + '.png';
  return img;
}
function portraitReady(dex) { const p = trainerPortraits[dex]; return p && p.complete && p.naturalWidth > 0 ? p : null; }
// Round-cornered rect helper for premium HUD panels
function hudRound(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// Portrait circle: draws the Showdown art inside a tinted ring, or a monogram fallback
function drawPortraitCircle(g, dex, cx, cy, r) {
  const img = portraitReady(dex), tr = TRAINER[dex] || {};
  g.save();
  g.beginPath(); g.arc(cx, cy, r + 2, 0, 6.2832); g.fillStyle = tr.tone || '#ffd23f'; g.fill();
  g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.fillStyle = '#12182b'; g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, r - 1, 0, 6.2832); g.clip();
  if (img) {
    const s = img.naturalWidth, dr = r * 2;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, s, s, cx - r, cy - r - r * 0.12, dr, dr);
  } else {
    g.fillStyle = tr.tone || '#ffd23f'; g.font = '800 ' + (r * 1.1) + 'px "Trebuchet MS",system-ui,sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(((tr.name || '?')[0] || '?').toUpperCase(), cx, cy + 1);
    g.textBaseline = 'alphabetic';
  }
  g.restore();
  g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke();
  g.restore();
}
