/* Offline service worker.
   - Code and pages (html/js/css/json): network first, so updates show up as soon as you're online; saved copy when offline.
   - Art, fonts, audio: saved copy first (fast, works in the car), fetched and saved the first time they're needed.
   Bump VERSION when you change code. Only this app's own caches (pg-*) are ever cleared,
   because every etothesmith.github.io project shares the same origin. */
const VERSION = 'pg-v4';
const SHELL = [
  './', './index.html', './manifest.json', './css/styles.css',
  './fonts/fredoka-latin-500-normal.woff2', './fonts/fredoka-latin-600-normal.woff2', './fonts/fredoka-latin-700-normal.woff2',
  './js/assetManifest.js', './js/store.js', './js/audio.js', './js/genesis.js', './js/ui.js', './js/app.js',
  './js/modules/story.js', './js/modules/stage.js', './js/modules/abc.js', './js/modules/count.js', './js/modules/studio.js', './js/modules/coloring.js',
  './assets/genesis/poses.js', './icons/icon-192.png', './icons/icon-512.png', './assets/scenes/genesis_hero_illustration.jpg',
  ...['idle_wave', 'singing', 'celebrate', 'thinking', 'reading', 'dancing'].flatMap(p => [`./assets/genesis/genesis_${p}.png`, `./assets/genesis/genesis_${p}_dress.png`])
];
self.addEventListener('install', e => {
  // cache: 'reload' skips the browser's HTTP cache so a new version never saves stale files
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('pg-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const isCode = url => /\.(html|js|css|json)$/.test(url.pathname) || url.pathname.endsWith('/');
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  const save = res => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; };
  if (isCode(url) || req.mode === 'navigate') {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(save).catch(() => caches.match(req, { ignoreSearch: true })));
  } else {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(save)));
  }
});
