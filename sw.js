/* Offline service worker.
   - Code and pages (html/js/css/json): network first, so updates show up as soon as you're online; saved copy when offline.
   - Art, fonts, audio: saved copy first (fast, works in the car), fetched and saved the first time they're needed.
   Bump VERSION when you change code. Only this app's own caches (pg-*) are ever cleared,
   because every etothesmith.github.io project shares the same origin. */
const VERSION = 'pg-v19';
const SHELL = [
  './', './index.html', './manifest.json', './css/styles.css',
  './fonts/fredoka-latin-500-normal.woff2', './fonts/fredoka-latin-600-normal.woff2', './fonts/fredoka-latin-700-normal.woff2',
  './js/assetManifest.js', './js/store.js', './js/audio.js', './js/genesis.js', './js/ui.js', './js/app.js',
  './js/modules/story.js', './js/modules/stage.js', './js/modules/songs.js', './js/content.js', './js/guide.js', './data/guide.json', './data/stories.json', './data/games.json', './data/pets.json', './data/friends.json', './data/heroes.json', './data/studio.json', './data/music.json', './data/coloring.json', './js/modules/village.js', './js/modules/workout.js', './js/modules/chill.js', './js/modules/maker.js', './data/maker.json', './data/workout.json', './js/modules/pet.js', './assets/songs/songs_data.json', './js/modules/abc.js', './js/modules/games2.js', './js/modules/count.js', './js/modules/studio.js', './js/modules/coloring.js', './js/modules/voice.js', './assets/audio/voice/lines.json',
  './assets/genesis/poses.js', './icons/icon-192.png', './icons/icon-512.png',
  // all Gemini art (auto-listed)
  './assets/coloring/coloring_01_princess.png',
  './assets/coloring/coloring_02_castle.png',
  './assets/coloring/coloring_03_songbird.png',
  './assets/coloring/coloring_04_crown.png',
  './assets/coloring/coloring_05_butterfly.png',
  './assets/coloring/coloring_06_cupcake.png',
  './assets/coloring/coloring_07_rainbow.png',
  './assets/coloring/coloring_08_microphone.png',
  './assets/coloring/coloring_09_bunny.png',
  './assets/coloring/coloring_10_unicorn.png',
  './assets/genesis/genesis_celebrate.png',
  './assets/genesis/genesis_celebrate_dress.png',
  './assets/genesis/genesis_dancing.png',
  './assets/genesis/genesis_dancing_dress.png',
  './assets/genesis/genesis_detective.png',
  './assets/genesis/genesis_detective_dress.png',
  './assets/genesis/genesis_hug.png',
  './assets/genesis/genesis_hug_dress.png',
  './assets/genesis/genesis_idle_wave.png',
  './assets/genesis/genesis_idle_wave_dress.png',
  './assets/genesis/genesis_reading.png',
  './assets/genesis/genesis_reading_dress.png',
  './assets/genesis/genesis_singing.png',
  './assets/genesis/genesis_singing_dress.png',
  './assets/genesis/genesis_sleepy.png',
  './assets/genesis/genesis_sleepy_dress.png',
  './assets/genesis/genesis_thinking.png',
  './assets/genesis/genesis_thinking_dress.png',
  './assets/props/alien_friend.png',
  './assets/props/bunny.png',
  './assets/props/butterfly.png',
  './assets/props/cake_slice.png',
  './assets/props/cloud.png',
  './assets/props/cookie.png',
  './assets/props/crab.png',
  './assets/props/crown.png',
  './assets/props/cupcake.png',
  './assets/props/dolphin.png',
  './assets/props/donut.png',
  './assets/props/drum.png',
  './assets/props/duck.png',
  './assets/props/fish.png',
  './assets/props/flower.png',
  './assets/props/fox.png',
  './assets/props/frog.png',
  './assets/props/gem.png',
  './assets/props/gingerbread_house.png',
  './assets/props/harp.png',
  './assets/props/heart.png',
  './assets/props/hot_cocoa.png',
  './assets/props/ice_cream.png',
  './assets/props/jellyfish.png',
  './assets/props/kitty.png',
  './assets/props/magic_wand.png',
  './assets/props/mittens.png',
  './assets/props/music_note.png',
  './assets/props/octopus.png',
  './assets/props/owl.png',
  './assets/props/penguin.png',
  './assets/props/planet.png',
  './assets/props/polar_bear.png',
  './assets/props/rainbow.png',
  './assets/props/rocket.png',
  './assets/props/royal_basket.png',
  './assets/props/sea_turtle.png',
  './assets/props/seahorse.png',
  './assets/props/seashell.png',
  './assets/props/shooting_star.png',
  './assets/props/sled.png',
  './assets/props/sleepy_moon.png',
  './assets/props/snowflake.png',
  './assets/props/snowman.png',
  './assets/props/songbird.png',
  './assets/props/sparkle_microphone.png',
  './assets/props/star.png',
  './assets/props/starfish.png',
  './assets/props/strawberry.png',
  './assets/props/tambourine.png',
  './assets/props/teddy_bear.png',
  './assets/props/treasure_chest.png',
  './assets/props/unicorn.png',
  './assets/props/winter_hat.png',
  './assets/props/xylophone.png',
  './assets/scenes/castle_hub.jpg',
  './assets/scenes/counting_castle.jpg',
  './assets/scenes/creation_castle.jpg',
  './assets/scenes/enchanted_garden.jpg',
  './assets/scenes/genesis_hero_illustration.jpg',
  './assets/scenes/outer_space.jpg',
  './assets/scenes/royal_library.jpg',
  './assets/scenes/starlight_stage.jpg',
  './assets/scenes/story_bedroom_night.jpg',
  './assets/scenes/story_forest.jpg',
  './assets/scenes/story_rainbow_bridge.jpg',
  './assets/scenes/story_tea_party.jpg',
  './assets/scenes/sunny_beach.jpg',
  './assets/scenes/under_the_sea.jpg',
  './assets/scenes/winter_castle.jpg'
];
self.addEventListener('install', e => {
  // cache: 'reload' skips the browser's HTTP cache so a new version never saves stale files
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('pg-') && k !== VERSION && k !== 'pg-songs').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const isCode = url => /\.(html|js|css|json)$/.test(url.pathname) || url.pathname.endsWith('/');
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET' || req.headers.has('range')) return;
  if (/\/assets\/songs\/audio\//.test(req.url)) return; // song tracks: the app keeps its own full copy (pg-songs)
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  const save = res => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; };
  if (isCode(url) || req.mode === 'navigate') {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(save).catch(() => caches.match(req, { ignoreSearch: true })));
  } else {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(save)));
  }
});
