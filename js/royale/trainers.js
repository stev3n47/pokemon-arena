'use strict';
// Royale: the trainers, their faces, and the walking sprites of their Pokemon.
const BR_OW = false; // the island's Pokemon use their Mystery Dungeon sprites, with real attack, hurt and sleep animations (since 1.25.0); true brings back the HGSS walkers
function brSet(dex, urgent) { if (!BR_OW) return scGet(dex, urgent); const o = owGet(dex); return o === undefined ? scGet(dex, urgent) : o; } // a Pokemon on the island: its HGSS walker when they're on, or else its Mystery Dungeon sprite
function brShi(dex, sh, urgent) { const o = sh ? scGet(dex + SHI, urgent) : null; return o || brSet(dex, urgent); } // (since 1.124.0) the same in its shiny colours, once those sheets are in: its ordinary ones until then
function brPk(P, urgent) { return (P.m.base && brShi(P.m.dex, P.shiny, urgent)) || brShi(P.dex, P.shiny, urgent); } // the sheets this one Pokemon is drawn with (since 1.127.0 in its Mega form that one's, once they are in)
function brOw(dex) { if (BR_OW) owGet(dex); } // fetch its walker ahead of time, when the walkers are on
Object.assign(TRAINER, {30001:{name:'Youngster',tone:'#7fd1b9'},30002:{name:'Lass',tone:'#ffb3d9'},30003:{name:'Bug Catcher',tone:'#9bd36b'},30004:{name:'Hiker',tone:'#c99a66'},30005:{name:'Fisherman',tone:'#6bb9ff'},30006:{name:'Camper',tone:'#f0a060'},30007:{name:'Picnicker',tone:'#ffd080'},30008:{name:'Black Belt',tone:'#d87878'},30009:{name:'Swimmer ♂',tone:'#6bb9ff'},30010:{name:'Swimmer ♀',tone:'#8fd0ff'},30011:{name:'Beauty',tone:'#ff9fbf'},30012:{name:'Gentleman',tone:'#d4b36b'},30013:{name:'Hex Maniac',tone:'#a080d8'},30014:{name:'Expert ♂',tone:'#7bc8f0'},30015:{name:'Expert ♀',tone:'#f09acc'},30016:{name:'Psychic',tone:'#d882f0'},30017:{name:'Sailor',tone:'#6bb9ff'},30018:{name:'Rich Boy',tone:'#ffd05c'},30019:{name:'Pokéfan ♂',tone:'#f09c9c'},30020:{name:'Pokéfan ♀',tone:'#f0a0c0'},30021:{name:'Ruin Maniac',tone:'#bfa070'},30022:{name:'School Kid',tone:'#80c8f0'},30023:{name:'Ninja Boy',tone:'#808080'},30024:{name:'Tuber',tone:'#90d8ff'},30025:{name:'Artist',tone:'#d8a0f0'},30026:{name:'Cameraman',tone:'#c0c0c0'}});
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
// A trainer's face, for the rings on the cards, the name plates and the news of who beat whom: cut from its own walking sprite as it stands facing you (since
// 1.129.0). The pictures had come from another site, which lets no other page use them, so everyone saw only the letter.
const trFaces = {};
function trFace(dex) { // a square canvas with every pixel of the sprite five wide, so that it stays sharp at any size; null until the sprite is in
  if (trFaces[dex]) return trFaces[dex]; const set = TRAINER[dex] ? scGet(dex) : null; if (!set) return null;
  const a = set.an.Idle || set.an.Walk, top = Math.round(set.foot + a.fh / 2 - set.h), N = 20, c = document.createElement('canvas'), g = c.getContext('2d'); let x0 = a.fw, x1 = -1;
  scTmp.width = a.fw; scTmp.height = 12; scTG.drawImage(a.img, 0, top, a.fw, 12, 0, 0, a.fw, 12); const d = scTG.getImageData(0, 0, a.fw, 12).data; // (the middle of the head itself: not every trainer stands in the middle of its frame)
  for (let i = 0; i < a.fw * 12; i++) if (d[i * 4 + 3] > 40) { x0 = Math.min(x0, i % a.fw); x1 = Math.max(x1, i % a.fw); }
  c.width = c.height = N * 5; g.imageSmoothingEnabled = false; g.drawImage(a.img, Math.round(((x1 < 0 ? a.fw : x0 + x1 + 1) - N) / 2), top - 2, N, N, 0, 0, N * 5, N * 5); return (trFaces[dex] = c);
}
// Round-cornered rect helper for premium HUD panels
function hudRound(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// The ring: the trainer's face, or its letter while the sprite is on its way
function drawPortraitCircle(g, dex, cx, cy, r) {
  const face = trFace(dex), tr = TRAINER[dex] || {};
  g.save();
  g.beginPath(); g.arc(cx, cy, r + 2, 0, 6.2832); g.fillStyle = tr.tone || '#ffd23f'; g.fill();
  g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.fillStyle = '#12182b'; g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, r - 1, 0, 6.2832); g.clip();
  if (face) {
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(face, cx - r, cy - r, r * 2, r * 2);
  } else {
    g.fillStyle = tr.tone || '#ffd23f'; g.font = '800 ' + (r * 1.1) + 'px "Trebuchet MS",system-ui,sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(((tr.name || '?')[0] || '?').toUpperCase(), cx, cy + 1);
    g.textBaseline = 'alphabetic';
  }
  g.restore();
  g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke();
  g.restore();
}
