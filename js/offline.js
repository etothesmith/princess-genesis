/* Tablet app: save every voice, song and sound on the tablet in the background, so the whole app works
   with no internet. Runs only inside the Android app (its browser says "GenesisTablet") and each time the app opens it
   fetches only what is still missing; each file is fetched through the service worker, which keeps a copy. */
(function () {
  if (!/GenesisTablet/.test(navigator.userAgent) || !('serviceWorker' in navigator) || !('caches' in window)) return;
  const OTHER = ["assets/songs/audio/01_shapes_spin_and_pop.mp3", "assets/songs/audio/02_numbers_count_along_parade.mp3", "assets/songs/audio/03_letters_letter_parade.mp3", "assets/songs/audio/04_phonics_stomp_and_say.mp3", "assets/songs/audio/05_self_esteem_one_of_a_kind.mp3", "assets/songs/audio/06_sports_good_game_high_five.mp3", "assets/songs/audio/07_animals.mp3", "assets/songs/audio/08_weather.mp3", "assets/songs/audio/09_cleanup.mp3", "assets/workout/cloud_cool_down.mp3", "assets/workout/freeze_dance_party.mp3", "assets/workout/jump_jump_jamboree.mp3", "assets/workout/royal_parade_march.mp3", "assets/workout/wake_up_wiggle.mp3"];
  async function run() {
    try {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) return setTimeout(run, 4000);
      const idx = await fetch('assets/audio/voice/index.json', { cache: 'no-cache' }).then(r => r.json());
      const urls = OTHER.concat((idx.keys || []).map(k => 'assets/audio/voice/' + k + '.mp3'));
      const have = new Set();
      for (const name of await caches.keys()) { if (!/^pg-/.test(name)) continue; const c = await caches.open(name); (await c.keys()).forEach(r => have.add(new URL(r.url).pathname)); }
      const base = new URL('.', location.href).pathname, todo = urls.filter(u => !have.has(base + u));
      let i = 0, fails = 0;
      const songs = await caches.open('pg-songs');
      const worker = async () => { while (i < todo.length) { const u = todo[i++]; try {
        const r = await fetch(u); if (!r.ok) { fails++; continue; }
        if (/assets\/songs\/audio\//.test(u)) await songs.put(new URL(u, location.href).href, r); else await r.arrayBuffer();   // song tracks are kept by the app itself (pg-songs)
      } catch (e) { fails++; await new Promise(z => setTimeout(z, 3000)); } } };
      await Promise.all([worker(), worker(), worker(), worker()]);
    } catch (e) { /* try again next time the app opens */ }
  }
  window.addEventListener('load', () => setTimeout(run, 6000));
})();
