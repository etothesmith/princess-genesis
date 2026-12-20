/* =====================================================================
   AUDIO ENGINE — Web Speech narrator + recorded clip override +
   Web Audio synth (xylophone, harp, chime, soft drum, tambourine)
   ===================================================================== */
(function () {
  const M = PG.assetManifest;
  const A = PG.audio = {};
  let ctx = null, master = null, musicGain = null, sfxGain = null;
  let voice = null;
  const clipSet = new Set(M.voiceClips || []);
  /* ---- Voice packs ----
     Every spoken line has a key made from its text (PG.voiceKey). A clip for that key can come from:
       1. the in-app Voice Studio (recorded on this device, stored in IndexedDB)  — highest priority
       2. a generated voice pack in assets/audio/voice/<key>.mp3, listed in assets/audio/voice/index.json
       3. the older per-id clips (voiceClips in assetManifest.js)
     Anything without a clip is spoken by the built-in device voice. */
  PG.voiceKey = function (text) {
    const t = String(text).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0;
    return t.split(' ').slice(0, 7).join('_').slice(0, 48) + '_' + h.toString(36);
  };
  const packKeys = new Set(); let packFolder = 'assets/audio/voice/';
  A.packSize = () => packKeys.size;
  A.loadVoicePack = function () {
    return fetch(packFolder + 'index.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null)
      .then(j => { if (j && Array.isArray(j.keys)) j.keys.forEach(k => packKeys.add(k)); }).catch(() => {});
  };
  // ---- Voice Studio storage (IndexedDB, on this device only) ----
  const DB = 'princessGenesisVoice', STORE = 'clips';
  let dbp = null; const recKeys = new Set(); const recUrls = {};
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
    return dbp;
  }
  A.loadRecordings = () => db().then(d => new Promise(res => { const tx = d.transaction(STORE).objectStore(STORE).getAllKeys(); tx.onsuccess = () => { tx.result.forEach(k => recKeys.add(k)); res(); }; tx.onerror = () => res(); })).catch(() => {});
  A.hasRecording = k => recKeys.has(k);
  A.recordingCount = () => recKeys.size;
  A.saveRecording = (k, blob) => db().then(d => new Promise(res => { const tx = d.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(blob, k); tx.oncomplete = () => { recKeys.add(k); if (recUrls[k]) { URL.revokeObjectURL(recUrls[k]); delete recUrls[k]; } res(); }; }));
  A.deleteRecording = k => db().then(d => new Promise(res => { const tx = d.transaction(STORE, 'readwrite'); tx.objectStore(STORE).delete(k); tx.oncomplete = () => { recKeys.delete(k); delete recUrls[k]; res(); }; }));
  A.exportRecordings = () => db().then(d => new Promise(res => { const out = {}; const st = d.transaction(STORE).objectStore(STORE); const c = st.openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { out[cur.key] = cur.value; cur.continue(); } else res(out); }; }));
  function recordingUrl(k) {
    if (recUrls[k]) return Promise.resolve(recUrls[k]);
    return db().then(d => new Promise(res => { const g = d.transaction(STORE).objectStore(STORE).get(k); g.onsuccess = () => { if (g.result) { recUrls[k] = URL.createObjectURL(g.result); res(recUrls[k]); } else res(null); }; g.onerror = () => res(null); }));
  }
  function clipSource(text, id) {
    const k = PG.voiceKey(text);
    if (recKeys.has(k)) return recordingUrl(k);
    if (packKeys.has(k)) return Promise.resolve(packFolder + k + '.mp3');
    if (id && clipSet.has(id)) return Promise.resolve(M.voiceFolder + id + '.mp3');
    return Promise.resolve(null);
  }
  A.clipSource = clipSource;
  let currentClip = null;
  let speakToken = 0;

  A.unlocked = false;

  A.settings = () => PG.store.get().settings;

  A.unlock = function () {
    if (A.unlocked) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.connect(master);
      sfxGain = ctx.createGain(); sfxGain.connect(master);
      A.applyVolumes();
      // play a silent buffer (iOS unlock)
      const b = ctx.createBuffer(1, 1, 22050); const s = ctx.createBufferSource();
      s.buffer = b; s.connect(ctx.destination); s.start(0);
    } catch (e) { console.warn('No WebAudio', e); }
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u);
    }
    A.unlocked = true;
    if (M.autoDetectVoiceClips) probeClips();
  };

  A.applyVolumes = function () {
    if (!ctx) return;
    const s = A.settings();
    musicGain.gain.value = s.musicVolume;
    sfxGain.gain.value = Math.max(0.2, s.musicVolume);
  };
  A.ctx = () => ctx;
  A.musicOut = () => musicGain;

  function probeClips() {
    PG.ALL_LINE_IDS && PG.ALL_LINE_IDS.forEach(id => {
      fetch(M.voiceFolder + id + '.mp3', { method: 'HEAD' })
        .then(r => { if (r.ok) clipSet.add(id); }).catch(() => {});
    });
  }

  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = speechSynthesis.getVoices();
    if (!voices.length) return null;
    for (const name of M.narrator.preferredVoices) {
      const v = voices.find(v => v.name.includes(name) && /^en/i.test(v.lang));
      if (v) return v;
    }
    return voices.find(v => /^en[-_]US/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang)) || voices[0];
  }
  if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); };

  A.stopSpeech = function () {
    speakToken++;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    if (currentClip) { currentClip.pause(); currentClip = null; }
    document.body.classList.remove('speaking');
  };

  /* say(text, opts) -> Promise resolves when done.
     opts.id     : line id (uses MP3 if present in manifest)
     opts.onWord : (charIndex) callback for karaoke highlighting
     opts.queue  : don't cancel current speech */
  A.say = function (text, opts = {}) {
    if (!opts.queue) A.stopSpeech();
    const token = speakToken;
    const s = A.settings();
    if (!s.voiceOn) return Promise.resolve();
    document.body.classList.add('speaking');
    const done = () => { if (token === speakToken) document.body.classList.remove('speaking'); };

    const k = PG.voiceKey(text);
    if (recKeys.has(k) || packKeys.has(k) || (opts.id && clipSet.has(opts.id))) {
      return clipSource(text, opts.id).then(src => new Promise(res => {
        if (!src || token !== speakToken) { if (!src) ttsSay(text, opts, token).then(() => { done(); res(); }); else res(); return; }
        const a = new Audio(src);
        currentClip = a;
        if (opts.onWord) fakeBoundaries(text, a, opts.onWord, token);
        a.onended = () => { done(); res(); };
        a.onerror = () => { packKeys.delete(k); ttsSay(text, opts, token).then(() => { done(); res(); }); };
        a.play().catch(() => { ttsSay(text, opts, token).then(() => { done(); res(); }); });
      }));
    }
    return ttsSay(text, opts, token).then(done);
  };

  function ttsSay(text, opts, token) {
    return new Promise(res => {
      if (!('speechSynthesis' in window)) { simulate(text, opts, token, res); return; }
      if (!voice) voice = pickVoice();
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.rate = (A.settings().voiceRate || M.narrator.rate);
      u.pitch = opts.pitch || A.settings().voicePitch || M.narrator.pitch;
      let gotBoundary = false, fallbackTimer = null;
      if (opts.onWord) {
        u.onboundary = e => { if (e.name === 'word' || e.charIndex != null) { gotBoundary = true; if (token === speakToken) opts.onWord(e.charIndex); } };
        // if engine never fires boundaries, simulate after a moment
        fallbackTimer = setTimeout(() => { if (!gotBoundary) simulateWords(text, u.rate, opts.onWord, token); }, 600);
      }
      const finish = () => { clearTimeout(fallbackTimer); clearTimeout(safety); res(); };
      u.onend = finish; u.onerror = finish;
      // safety in case onend never fires (some Android builds)
      const safety = setTimeout(finish, 1200 + text.length * 95);
      speechSynthesis.speak(u);
    });
  }

  function simulateWords(text, rate, cb, token) {
    let idx = 0; const words = []; text.replace(/\S+/g, (w, i) => words.push(i));
    const step = 330 / (rate || 1);
    const tick = () => { if (token !== speakToken || idx >= words.length) return; cb(words[idx++]); setTimeout(tick, step); };
    tick();
  }
  function simulate(text, opts, token, res) {
    if (opts.onWord) simulateWords(text, 1, opts.onWord, token);
    setTimeout(res, 400 + text.split(' ').length * 330);
  }
  function fakeBoundaries(text, audio, cb, token) {
    const idxs = []; text.replace(/\S+/g, (w, i) => idxs.push(i));
    audio.addEventListener('loadedmetadata', () => {
      const per = (audio.duration * 1000) / Math.max(1, idxs.length);
      idxs.forEach((ci, k) => setTimeout(() => { if (token === speakToken) cb(ci); }, k * per));
    });
  }

  /* ------------------------- SYNTH ------------------------- */
  const NOTE = {};
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  for (let o = 2; o <= 7; o++) names.forEach((n, i) => { NOTE[n + o] = 440 * Math.pow(2, ((o - 4) * 12 + i - 9) / 12); });
  A.NOTE = NOTE;
  const f = n => typeof n === 'number' ? n : NOTE[n];

  function env(g, t, a, peak, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }

  A.xylo = function (note, when = 0, vol = 0.35, out) {
    if (!ctx) return; const t = ctx.currentTime + when; const fr = f(note);
    [[1, 1], [3.9, 0.25], [9.2, 0.06]].forEach(([m, v]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = fr * m; o.connect(g); g.connect(out || sfxGain);
      env(g, t, 0.005, vol * v, m === 1 ? 0.9 : 0.25); o.start(t); o.stop(t + 1.1);
    });
  };
  A.harp = function (note, when = 0, vol = 0.25, out) {
    if (!ctx) return; const t = ctx.currentTime + when; const fr = f(note);
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = fr; o2.frequency.value = fr * 2.002;
    lp.type = 'lowpass'; lp.frequency.value = 2600;
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(out || sfxGain);
    env(g, t, 0.01, vol, 1.6); o.start(t); o2.start(t); o.stop(t + 1.8); o2.stop(t + 1.8);
  };
  A.chime = function (when = 0) {
    ['E6', 'G6', 'B6', 'E7'].forEach((n, i) => A.xylo(n, when + i * 0.07, 0.18));
  };
  A.sparkle = function () {
    if (!ctx) return; const base = ['C6', 'E6', 'G6', 'A6', 'C7'];
    for (let i = 0; i < 5; i++) A.xylo(base[Math.floor(Math.random() * base.length)], i * 0.05, 0.12);
  };
  A.pop = function () {
    if (!ctx) return; const t = ctx.currentTime; const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1100, t + 0.08);
    o.connect(g); g.connect(sfxGain); env(g, t, 0.005, 0.3, 0.12); o.start(t); o.stop(t + 0.2);
  };
  A.boop = function () { // gentle "not quite" sound — soft, never a buzzer
    if (!ctx) return; const t = ctx.currentTime; const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(390, t + 0.25);
    o.connect(g); g.connect(sfxGain); env(g, t, 0.01, 0.18, 0.3); o.start(t); o.stop(t + 0.4);
  };
  A.drum = function (when = 0, vol = 0.5, out) {
    if (!ctx) return; const t = ctx.currentTime + when; const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.2);
    o.connect(g); g.connect(out || sfxGain); env(g, t, 0.003, vol, 0.28); o.start(t); o.stop(t + 0.35);
  };
  let noiseBuf = null;
  function noise() {
    if (noiseBuf) return noiseBuf;
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }
  A.tamb = function (when = 0, vol = 0.18, out) {
    if (!ctx) return; const t = ctx.currentTime + when;
    const s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise(); hp.type = 'highpass'; hp.frequency.value = 6000;
    s.connect(hp); hp.connect(g); g.connect(out || sfxGain); env(g, t, 0.002, vol, 0.18); s.start(t); s.stop(t + 0.25);
    A.xylo('A6', when, 0.05, out);
  };
  A.clap = function (when = 0) {
    if (!ctx) return; const t = ctx.currentTime + when;
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.8;
    s.connect(bp); bp.connect(g); g.connect(sfxGain); env(g, t, 0.002, 0.35, 0.12); s.start(t); s.stop(t + 0.2);
  };
  A.giggle = function () {
    ['G5', 'A5', 'G5', 'B5', 'C6'].forEach((n, i) => A.xylo(n, i * 0.08, 0.14));
  };
  A.tweet = function () {
    if (!ctx) return; const t = ctx.currentTime;
    for (let k = 0; k < 3; k++) {
      const o = ctx.createOscillator(), g = ctx.createGain(); const st = t + k * 0.14;
      o.type = 'sine'; o.frequency.setValueAtTime(2200, st); o.frequency.exponentialRampToValueAtTime(3400, st + 0.07);
      o.frequency.exponentialRampToValueAtTime(2600, st + 0.11);
      o.connect(g); g.connect(sfxGain); env(g, st, 0.005, 0.12, 0.1); o.start(st); o.stop(st + 0.14);
    }
  };
  A.whoosh = function () {
    if (!ctx) return; const t = ctx.currentTime;
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise(); bp.type = 'bandpass'; bp.Q.value = 2;
    bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(3000, t + 0.4);
    s.connect(bp); bp.connect(g); g.connect(sfxGain); env(g, t, 0.15, 0.12, 0.3); s.start(t); s.stop(t + 0.5);
  };

  // Celebration fanfare
  A.fanfare = function () {
    const seq = [['C5', 0], ['E5', 0.12], ['G5', 0.24], ['C6', 0.36], ['G5', 0.6], ['C6', 0.72]];
    seq.forEach(([n, w]) => A.xylo(n, w, 0.3));
    ['C4', 'E4', 'G4'].forEach(n => A.harp(n, 0.36, 0.15));
    [0.36, 0.6, 0.84].forEach(w => A.clap(w));
  };

  /* Play a melody: notes = [[note|null, beats], ...] ; returns {stop, promise}
     onNote(i) called at each note start for lyric/animation sync */
  A.playMelody = function (notes, { bpm = 100, inst = 'xylo', onNote, chords, drums = true } = {}) {
    if (!ctx) return { stop() {}, promise: Promise.resolve() };
    const beat = 60 / bpm; let t = 0.15; const timers = []; let stopped = false;
    const out = musicGain;
    notes.forEach(([n, b], i) => {
      const when = t;
      if (n) (inst === 'harp' ? A.harp : A.xylo)(n, when, 0.3, out);
      timers.push(setTimeout(() => { if (!stopped && onNote) onNote(i); }, when * 1000));
      t += b * beat;
    });
    if (chords) {
      let ct = 0.15; chords.forEach(([c, b]) => { if (c) c.forEach(n => A.harp(n, ct, 0.08, out)); ct += b * beat; });
    }
    if (drums) for (let bt = 0.15; bt < t; bt += beat) { A.drum(bt, (Math.round((bt - 0.15) / beat) % 2 === 0) ? 0.22 : 0.1, out); }
    const total = t * 1000 + 300;
    const promise = new Promise(res => timers.push(setTimeout(res, total)));
    return { stop() { stopped = true; timers.forEach(clearTimeout); }, promise, duration: total };
  };

  /* ------------------------- MIC ------------------------- */
  let micStream = null, analyser = null;
  A.startMic = async function () {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no mic');
    micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true } });
    const src = ctx.createMediaStreamSource(micStream);
    analyser = ctx.createAnalyser(); analyser.fftSize = 512; src.connect(analyser);
  };
  A.micLevel = function () {
    if (!analyser) return 0;
    const d = new Uint8Array(analyser.fftSize); analyser.getByteTimeDomainData(d);
    let sum = 0; for (let i = 0; i < d.length; i++) { const v = (d[i] - 128) / 128; sum += v * v; }
    return Math.min(1, Math.sqrt(sum / d.length) * 4);
  };
  A.stopMic = function () {
    if (micStream) micStream.getTracks().forEach(t => t.stop());
    micStream = null; analyser = null;
  };

  // Haptic tap (Android)
  A.buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms || 15); } catch (e) {} };
})();
