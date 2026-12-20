/* Offline service worker: precaches the app shell, then caches any asset (PNGs, MP3s) the first time it loads.
   Bump VERSION whenever you change code so tablets pick up the update. */
const VERSION = 'pg-v2';
const SHELL = [
  './', './index.html', './manifest.json', './css/styles.css',
  './fonts/fredoka-latin-500-normal.woff2', './fonts/fredoka-latin-600-normal.woff2', './fonts/fredoka-latin-700-normal.woff2',
  './js/assetManifest.js', './js/store.js', './js/audio.js', './js/genesis.js', './js/ui.js', './js/app.js',
  './js/modules/story.js', './js/modules/stage.js', './js/modules/abc.js', './js/modules/count.js', './js/modules/studio.js',
  './icons/icon-192.png', './icons/icon-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('pg-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => hit))
  );
});
