'use strict';
// Core: small helpers every file uses, the games on the page (GAMES: what the shared code asks of each), and the start of the page.
// ===== THE GAMES ON THE PAGE (since 1.128.0) =====
// What the games share (pictures, sound, effects, sheets, input) names none of them. Each game's own code adds an object here with
// what the shared code has to ask of it; what it leaves out is as in GAME. game() is the one whose match is on the screen, null on the menu.
const GAMES = [], GAME = {
  on: function () { return false; }, // a match of it is on the screen
  busy: function () { return false; }, // or about to be: its loading card is up
  stop: function () { }, // another game's match begins: this one's makes way
  clock: function () { return 0; }, // the match's steps so far, 60 a second
  goes: function () { return ''; }, // what the pause card says over a match that goes on under it (one played online); '' for one that stands still
  hush: function () { return true; }, // the music gets quieter while it is paused
  turn: function () { return 0; }, // the turn that keeps a flat ring level on the screen, when the camera is turned
  cries: 0, // the most cries at once (0: as many as come)
  sized: function () { }, // the canvas has a new size
  efx: null, // the names of the big effects it plays (see EFX in core/efk.js): only those are fetched. null: any of them
  tell: function () { return false; }, // (msg) it shows a line in its own way: true once it has
  bind: function () { }, // once, as the page starts: its own listeners, its settings and its rows on the pause card
  sets: function () { }, // Settings opens: its rows there as things stand
  mon: function () { }, // (m, box, live) what it adds to a Pokemon's page; live: the moving pictures there, [{ cv, dex, y, mh }]
  key: function () { return false; }, keyUp: function () { }, // (e, k) a key pressed, or let go; k as keyOf has it. key: true when it was one of the game's
  pad: function () { }, padKeys: {}, // (p) the controller, every frame (see padPoll); and the on-screen buttons that are another of its buttons here than in PAD_LB
  stick: function (u) { return u; }, move: function () { }, // (u) how fast, with the on-screen stick u of the way out; (i) an on-screen move button pressed
  down: function () { }, moved: function () { }, held: function () { }, up: function () { }, // (e) the mouse or a finger on the canvas; held (bits): the mouse buttons that are down
  letGo: function () { }, // the page is no longer in front: let go of everything
  pausing: function () { return true; }, // pause, or go on: false when it can't just now
  away: function () { return true; }, // does it pause by itself when the page goes out of sight?
  quit: function () { }, back: function () { }, // QUIT on the pause card; the phone's Back button
  saved: function () { return false; }, sum: function () { return ''; } // (v) is there anything of it in the save v? And what, in words
};
function addGame(o) { o = Object.assign({}, GAME, o); GAMES.push(o); return o; }
function game() { for (let i = 0; i < GAMES.length; i++) if (GAMES[i].on()) return GAMES[i]; return null; }
function still() { if (!paused) return false; const g = game(); return !(g && g.goes()); } // the match stands still: its effects wait too
const PAGE = { first: 'go', back: function () { }, shiny: function () { } }; // the page round the games: the button a controller starts on; the menu is back, so draw it again; a new shiny one has joined the collection
const RMQ = (function () { try { return matchMedia('(prefers-reduced-motion: reduce)'); } catch (e) { return { matches: false }; } })(); // the device asks for less motion
function throb(x) { return RMQ.matches ? 0 : Math.sin(x); } // a throb for a warning or a badge: held still when the device asks for less motion (since 1.60.0)
const $ = function (id) { return document.getElementById(id); };
const pad4 = function (n) { return ('000' + n).slice(-4); };
const clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
// ===== EXTRA ART =====
// Move effects come from Pokemon Mystery Dungeon through the PMD Origins archive (see Mystery Dungeon move effects); with MOVE
// ART: CLASSIC, move particles come from Pokemon Showdown and move animations from the Essentials Gen 9 pack. All three load live
// from GitHub like the sprites. Arena tiles (Serene Village by LimeZu, Pixel Art Top Down Basic by Cainos) and the fire and water bursts
// (Blazing and Tidal Arsenal by King Master) are cut into two small sheets kept in assets/. Anything missing falls back to the
// drawn effects, so a slow or blocked download never leaves a hole.
const QS = new URLSearchParams(location.search);
function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function mmss(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
// ===== SMOOTH MOTION (since 1.34.0): a match steps 60 times a second, whatever the screen does =====
// Two things made it stutter. A frame's timestamp wobbles a little around 16.7 ms, so now and then one frame ran no
// step and the next ran two: a held frame, then a jump. Each frame's time is now snapped to the screen's own beat when
// it is within a millisecond of it (60, 75, 90, 120 or 144 Hz). And a screen faster than 60 Hz drew each step twice
// or more: now whatever moves (trainers, Pokemon, shots, thrown balls, the airship, the camera) is drawn part of the
// way from where it stood at the step before to where it stands now, by how far the clock has got into the next step.
// That shows the world at most one step (17 ms) behind. The game itself still runs on whole steps.
const TICK = 1000 / 60, RATES = [1000 / 60, 1000 / 120, 1000 / 90, 1000 / 144, 1000 / 75, 1000 / 30, 1000 / 20];
let dT0 = 0, dT1 = 0, dK = 1, fDt = 1000 / 60, fxAcc = 0; // the step count at the last drawn frame and at this one, how many 60 Hz effect ticks this frame covers, the frame's length (ms): drawing that adds particles or fades things goes by these, so it runs at the same speed on a 30, 60, 90, 120 or 144 Hz screen (since 1.77.0: it went by drawn frames, twice as fast on a 120 Hz phone)
function tkN(n) { return Math.floor(dT1 / n) !== Math.floor(dT0 / n); } // a multiple of n steps came since the last drawn frame (at 60 Hz: the step count is a multiple of n, as the old t % n === 0 tests; at 120 Hz once, not on both frames that show the step; at 30 Hz not every frame or never)
function lerpBack() { for (let i = 0; i < lerpL.length; i += 3) { lerpL[i].x = lerpL[i + 1]; lerpL[i].y = lerpL[i + 2]; } lerpL.length = 0; } // and back where it stands
const lerpL = []; // (what lerp1 moved, and where it really is: object, x, y)
function lerp1(o, a) { if (!o || o._px === undefined) return; const dx = o.x - o._px, dy = o.y - o._py; if ((dx === 0 && dy === 0) || dx * dx + dy * dy > 4096) return; lerpL.push(o, o.x, o.y); o.x = o._px + dx * a; o.y = o._py + dy * a; } // (a jump of over 64 px, a door or a respawn, is drawn where it lands)
function pageStart(menu) { // the page is ready: its menu, the sheets, the input, then what each game adds
  try { menu(); bindSheets(); bindInput(); GAMES.forEach(function (g) { g.bind(); }); } finally { document.body.classList.remove('boot'); $('menu').removeAttribute('aria-busy'); } } // (since 1.74.0) till here the menu showed a loading line and took no taps: on a slow phone network the game's code comes in seconds after the menu is drawn
