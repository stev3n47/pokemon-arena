// Pokémon Arena's service worker (since 1.78.0): once the game has been opened online, it starts and plays offline.
// Registered by js/core/assets.js over https only (or with ?sw=1 to try it on a local server; ?sw=0 leaves it out).
// How it works is in js/core/worker.js (since 1.128.0); this file holds the game's own names.
// To switch it off for everyone, publish a sw.js that only calls self.registration.unregister().
'use strict';
const CORE = 'pa-core-1', OWN = 'pa-'; // the cache it keeps, and how its own caches' names begin: older ones go, never the game's (pokemon-arena-assets-...) or another game's on this host
const PRE = ['manifest.webmanifest', 'assets/icons/icon-32.png', 'assets/icons/icon-180.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/fonts/arena-dot.woff2']; // saved at once, beside the page and its files
const GONE = /\/js\/hd2d\.js$|\/assets\/vendor\/three\/|\/js\/royale\/|\/css\/royale\.css$|\/assets\/br_items\.png$|\/trainers\//; // code that left the game, whose saved copies go: the 3D view (since 1.106.0) and the Royale (since 1.132.0)
importScripts('js/core/worker.js');
