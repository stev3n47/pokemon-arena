// Isle 151's service worker: once the game has been opened online, it starts and plays offline.
// Registered by js/core/assets.js over https only (or with ?sw=1 to try it on a local server; ?sw=0 leaves it out).
// How it works is in js/core/worker.js; this file holds the game's own names.
// To switch it off for everyone, publish a sw.js that only calls self.registration.unregister().
'use strict';
const CORE = 'pkr-core-1', OWN = 'pkr-'; // the cache it keeps, and how its own caches' names begin: older ones go, never the game's downloads (pokemon-royale-assets-...) or another game's on this host
const PRE = ['manifest.webmanifest', 'assets/icons/icon-32.png', 'assets/icons/icon-180.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png']; // saved at once, beside the page and its files
const GONE = null; // code that has left the game, as a regular expression over its path: saved copies of it go
importScripts('js/core/worker.js');
