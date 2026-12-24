/* MODULE 2b — SING-ALONG SONGS: six call-and-repeat songs (Shapes, Numbers, Letters, Phonics, Self-Esteem, Sports).
   Data: assets/songs/songs_data.json (sections with startSec/endSec, lines with speaker + cue).
   Audio: assets/songs/audio/<file>.mp3 (or .m4a / .wav). If a track isn't there yet, the song runs in
   practice mode: the narrator sings the leader lines over a soft beat and leaves a pause for "your turn".
   Art: assets/songs/backgrounds/bg_*.png and 3x3 sprite sheets on #FF00FF magenta in assets/songs/sprites/,
   keyed and sliced at runtime. Everything has an emoji / SVG fallback, so the module works before the art arrives. */
(function () {
  const { $, $$, wait } = PG.ui;
  const A = PG.audio;
  const BASE = 'assets/songs/';

  /* ---------- art registry: sheet file + cell order (row by row) + fallbacks ---------- */
  const SHEETS = {
    shapes: { file: 'sprites_shapes_3x3.png', cells: ['circle', 'square', 'triangle', 'star', 'rectangle', 'heart', 'note', 'sparkle', 'buddy'] },
    numbers: { file: 'sprites_numbers_3x3.png', cells: ['drum', 'trumpet', 'flag', 'clap', 'hand_five', 'balloon', 'star', 'confetti', 'marcher'] },
    letters: { file: 'sprites_letters_3x3.png', cells: ['microphone', 'note', 'block_a', 'block_b', 'block_c', 'disco', 'headphones', 'sparkle_clap', 'record'] },
    phonics1: { file: 'sprites_phonics_A_I.png', cells: ['apple', 'bear', 'cat', 'dog', 'egg', 'fish', 'goat', 'hat', 'igloo'] },
    phonics2: { file: 'sprites_phonics_J_L.png', cells: ['jam', 'kite', 'lion', 'boot', 'barn', 'sun', 'sound_wave', 'sparkle', 'flower'] },
    self_esteem: { file: 'sprites_self_esteem_3x3.png', cells: ['heart', 'crown', 'sun', 'cape', 'star', 'rainbow', 'trophy', 'lightbulb', 'hug'] },
    sports: { file: 'sprites_sports_3x3.png', cells: ['soccer', 'basketball', 'baseball', 'sneaker', 'goggles', 'trophy', 'whistle', 'foam_finger', 'high_five'] },
    ui: { file: 'sprites_ui_3x3.png', cells: ['play', 'pause', 'replay', 'next', 'note', 'mic', 'confetti', 'home', 'heart'] }
  };
  const sheetsOf = id => SONG_SHEETS[id] || [];
  const SONG_SHEETS = { shapes: ['shapes'], numbers: ['numbers'], letters: ['letters'], phonics: ['phonics1', 'phonics2'], self_esteem: ['self_esteem'], sports: ['sports'] };
  const BG = { shapes: 'bg_shapes_playroom.jpg', numbers: 'bg_numbers_parade.jpg', letters: 'bg_letters_stage.jpg', phonics: 'bg_phonics_meadow.jpg', self_esteem: 'bg_self_esteem_rainbow.jpg', sports: 'bg_sports_field.jpg' };
  const COVER = { shapes: 'star', numbers: 'drum', letters: 'microphone', phonics: 'apple', self_esteem: 'heart', sports: 'soccer' };
  const EMOJI = {
    circle: '🔵', square: '🟦', triangle: '🔺', star: '⭐', rectangle: '▬', heart: '💜', note: '🎵', sparkle: '✨', buddy: '🙂',
    drum: '🥁', trumpet: '🎺', flag: '🚩', clap: '👏', hand_five: '🖐️', balloon: '🎈', confetti: '🎊', marcher: '🎖️',
    microphone: '🎤', block_a: '🅰️', block_b: '🅱️', block_c: '©️', disco: '🪩', headphones: '🎧', sparkle_clap: '👏', record: '💿',
    apple: '🍎', bear: '🐻', cat: '🐱', dog: '🐶', egg: '🥚', fish: '🐟', goat: '🐐', hat: '🎩', igloo: '🛖', jam: '🍓', kite: '🪁', lion: '🦁',
    boot: '🥾', barn: '🏡', sun: '☀️', sound_wave: '〰️', flower: '🌸', crown: '👑', cape: '🦸', rainbow: '🌈', trophy: '🏆', lightbulb: '💡', hug: '🤗',
    soccer: '⚽', basketball: '🏀', baseball: '⚾', sneaker: '👟', goggles: '🥽', whistle: '📯', foam_finger: '☝️', high_five: '🙌',
    play: '▶️', pause: '⏸️', replay: '🔁', next: '⏭️', mic: '🎤', home: '🎶'
  };
  // existing app props that make nicer fallbacks than emoji
  const PROPS = { star: 'star', heart: 'heart', crown: 'crown', rainbow: 'rainbow', microphone: 'microphone', mic: 'microphone', note: 'note', drum: 'drum', fish: 'fish', flower: 'flower' };
  // smiling SVG shapes for the Shapes song (used until Gemini art arrives)
  const SHAPE_SVG = {
    circle: '<circle cx="50" cy="52" r="40" fill="#A9D6F5"/>',
    square: '<rect x="12" y="14" width="76" height="76" rx="8" fill="#B6EBD3"/>',
    triangle: '<path d="M50 8 L92 88 L8 88Z" fill="#FFE08A" stroke-linejoin="round"/>',
    star: '<path d="M50 6 L62 38 L96 39 L69 60 L79 93 L50 73 L21 93 L31 60 L4 39 L38 38Z" fill="#F7D774"/>',
    rectangle: '<rect x="4" y="26" width="92" height="56" rx="8" fill="#C9B6F2"/>',
    heart: '<path d="M50 88 C10 60 6 34 24 22 C36 14 46 20 50 30 C54 20 64 14 76 22 C94 34 90 60 50 88Z" fill="#F9C6D8"/>'
  };
  function shapeSVG(n) {
    return `<svg viewBox="0 0 100 100" class="sg-svg"><g stroke="#2B2B2B" stroke-width="4">${SHAPE_SVG[n]}</g>
      <circle cx="40" cy="54" r="4" fill="#2B2B2B"/><circle cx="60" cy="54" r="4" fill="#2B2B2B"/>
      <path d="M40 64 Q50 73 60 64" fill="none" stroke="#2B2B2B" stroke-width="4" stroke-linecap="round"/></svg>`;
  }

  /* ---------- chroma-key sprite slicer ---------- */
  // Removes #FF00FF (soft edge + magenta despill near the edge), slices rows×cols, trims each cell to its art.
  PG.sliceMagentaSpriteSheet = function (img, rows = 3, cols = 3) {
    const scale = Math.min(1, 1536 / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
    const W = Math.round((img.naturalWidth || img.width) * scale), H = Math.round((img.naturalHeight || img.height) * scale);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, W, H);
    const im = cx.getImageData(0, 0, W, H), d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const m = Math.min(r, b) - g;               // how "magenta" the pixel is
      if (m > 150 && r > 180 && b > 180) { d[i + 3] = 0; continue; }
      if (m > 70 && r > 120 && b > 120) {          // anti-aliased edge: fade + pull the pink out
        const a = Math.max(0, Math.min(1, (150 - m) / 80));
        d[i + 3] = Math.round(d[i + 3] * a);
        const lim = Math.max(g, Math.min(r, b) - (m - 70));
        d[i] = Math.min(r, lim + 30); d[i + 2] = Math.min(b, lim + 30);
      }
    }
    cx.putImageData(im, 0, 0);
    const cw = Math.floor(W / cols), ch = Math.floor(H / rows), out = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x0 = c * cw, y0 = r * ch, cell = cx.getImageData(x0, y0, cw, ch).data;
      let minx = cw, miny = ch, maxx = -1, maxy = -1;
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (cell[(y * cw + x) * 4 + 3] > 24) {
        if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y;
      }
      if (maxx < 0) { out.push(null); continue; }
      const pad = 6; minx = Math.max(0, minx - pad); miny = Math.max(0, miny - pad); maxx = Math.min(cw - 1, maxx + pad); maxy = Math.min(ch - 1, maxy + pad);
      const w = maxx - minx + 1, h = maxy - miny + 1, s = Math.min(1, 360 / Math.max(w, h));
      const o = document.createElement('canvas'); o.width = Math.round(w * s); o.height = Math.round(h * s);
      o.getContext('2d').drawImage(cv, x0 + minx, y0 + miny, w, h, 0, 0, o.width, o.height);
      out.push(o.toDataURL('image/png'));
    }
    return out;
  };

  const sprite = {};          // name@sheet -> dataURL
  const sheetLoads = {};
  function loadSheet(key) {
    if (sheetLoads[key]) return sheetLoads[key];
    const sh = SHEETS[key];
    sheetLoads[key] = new Promise(res => {
      const img = new Image();
      img.onload = () => {
        try { PG.sliceMagentaSpriteSheet(img, 3, 3).forEach((u, i) => { if (u && sh.cells[i]) sprite[key + ':' + sh.cells[i]] = u; }); } catch (e) {}
        res(true);
      };
      const exts = ['.png', '.jpg', '.jpeg'], stem = BASE + 'sprites/' + sh.file.replace(/\.png$/, ''); let e = 0;
      img.onerror = () => { if (++e < exts.length) img.src = stem + exts[e]; else res(false); };
      img.src = stem + exts[0];
    });
    return sheetLoads[key];
  }
  function art(sheets, name) {
    for (const k of sheets) { const u = sprite[k + ':' + name]; if (u) return `<img src="${u}" alt="" draggable="false">`; }
    if (SHAPE_SVG[name] && sheets[0] === 'shapes') return shapeSVG(name);
    if (PROPS[name]) return PG.prop(PROPS[name], EMOJI[name] || '✨');
    return `<span class="sg-emoji">${EMOJI[name] || (/\p{Extended_Pictographic}/u.test(name || '') ? name : '✨')}</span>`;
  }
  const uiArt = (n) => sprite['ui:' + n] ? `<img src="${sprite['ui:' + n]}" alt="" draggable="false">` : `<span class="sg-emoji">${EMOJI[n]}</span>`;

  const bgOk = {};
  function probeBg(id) {
    if (id in bgOk) return Promise.resolve(bgOk[id]);
    if (!BG[id]) return Promise.resolve(bgOk[id] = false);
    const stem = BASE + 'backgrounds/' + BG[id].replace(/\.(png|jpe?g)$/, ''), exts = ['.jpg', '.png', '.jpeg']; let e = 0;
    return new Promise(res => { const i = new Image(); i.onload = () => res(bgOk[id] = i.src); i.onerror = () => { if (++e < exts.length) i.src = stem + exts[e]; else res(bgOk[id] = false); }; i.src = stem + exts[0]; });
  }
  function bgStyle(song) {
    return bgOk[song.id] ? `background-image:url('${bgOk[song.id]}');` : '';
  }

  /* ---------- data ---------- */
  let SONGS = null;
  function loadSongs() {
    if (SONGS) return Promise.resolve(SONGS);
    return fetch(BASE + 'songs_data.json').then(r => r.json()).then(j => (SONGS = j));
  }
  PG.loadSingAlong = loadSongs;
  PG._sgCue = (song, line) => cueFx(song, line);

  /* ---------- audio: find the track (cached copy first, so it plays offline) ---------- */
  const trackUrl = {};
  async function findTrack(song) {
    if (song.id in trackUrl) return trackUrl[song.id];
    const stem = song.audioFile.replace(/\.(mp3|m4a|wav)$/i, '');
    for (const ext of ['.mp3', '.m4a', '.wav']) {
      const url = stem + ext;
      try {
        if ('caches' in window) {
          const hit = await caches.match(url);
          if (hit) return (trackUrl[song.id] = URL.createObjectURL(await hit.blob()));
        }
      } catch (e) {}
      try {
        const r = await fetch(url, { method: 'HEAD', cache: 'no-cache' });
        if (r.ok && !/text\/html/.test(r.headers.get('content-type') || '')) {
          // save a full copy for offline use, in the background
          if ('caches' in window) fetch(url).then(full => full.ok && full.status === 200 && caches.open('pg-songs').then(c => c.put(url, full))).catch(() => {});
          return (trackUrl[song.id] = url);
        }
      } catch (e) {}
    }
    return (trackUrl[song.id] = null);
  }

  /* ---------- cue → what the stage shows ---------- */
  const ALIAS = {
    smart: ['lightbulb'], growing: ['lightbulb'], mind: ['lightbulb'], kind: ['heart'], brave: ['cape'], strong: ['trophy'], try: ['star'],
    glowing: ['heart'], golden: ['crown'], arc: ['rainbow'], hug: ['hug'], self: ['crown'], friend: ['heart'], tall: ['sun'], magic: ['star'],
    kick: ['soccer'], shoot: ['basketball'], swish: ['basketball'], pass: ['basketball'], swing: ['baseball'], bases: ['baseball'],
    sprint: ['sneaker'], track: ['sneaker'], swim: ['goggles'], swimming: ['goggles'], cool: ['goggles'], huddle: ['high_five'],
    stadium: ['foam_finger'], hype: ['foam_finger'], stretch: ['whistle'], run: ['sneaker'], celebration: ['trophy'],
    march: ['drum'], parade: ['trumpet'], hand: ['hand_five'], freeze: ['star'],
    groove: ['microphone'], wave: ['sound_wave'], stomp: ['boot'], boot: ['boot'],
    look: ['sparkle'], hop: ['buddy'], all: ['circle', 'square', 'triangle', 'star'],
    cheer: ['foam_finger', 'star', 'sparkle'], pump: ['sneaker'], dance: ['soccer', 'basketball', 'baseball'], confetti: ['confetti', 'sparkle', 'star'], intro: ['sound_wave']
  };
  const PHONICS = { apple: 'A', bear: 'B', cat: 'C', dog: 'D', egg: 'E', fish: 'F', goat: 'G', hat: 'H', igloo: 'I', jam: 'J', kite: 'K', lion: 'L' };
  function cueFx(song, line) {
    const cue = line.cue || '', t = cue.split('_'), sheets = sheetsOf(song.id);
    if (line.pics) return { items: line.pics, letters: null, numbers: null, anim: /spin|twirl/.test(cue) ? 'spin' : /pop|clap|jump/.test(cue) ? 'pop' : 'enter' };   // new songs: emoji pictures per line
    const names = new Set(sheets.flatMap(k => SHEETS[k].cells));
    let items = t.filter(x => names.has(x) && !/^(high|five)$/.test(x));
    if (/high_five/.test(cue)) items.push('high_five');
    if (!items.length) for (const x of [...t].reverse()) if (ALIAS[x]) { items = ALIAS[x].filter(n => names.has(n)); if (items.length) break; }
    let letters = null, numbers = null;
    const lm = cue.match(/^letters_([A-Z])_([A-Z])/);
    if (lm) { letters = []; for (let c = lm[1].charCodeAt(0); c <= lm[2].charCodeAt(0); c++) letters.push(String.fromCharCode(c)); items = []; }
    if (song.id === 'letters' && !letters && !items.length) items = ['microphone', 'note'];
    const digits = t.filter(x => /^\d+$/.test(x)).map(Number);
    if (digits.length) {
      numbers = digits.length === 2 && digits[1] - digits[0] > 1 ? Array.from({ length: digits[1] - digits[0] + 1 }, (_, i) => digits[0] + i) : digits;
      if (!items.length && /clap/.test(cue)) items = ['clap'];
    }
    if (song.id === 'numbers' && !numbers && /count all|1, 2, 3, 4, 5|one to ten/i.test(line.text)) numbers = [1, 2, 3, 4, 5];
    if (/6, 7, 8, 9/.test(line.text)) numbers = [6, 7, 8, 9, 10];
    const word = items.find(n => PHONICS[n]);
    if (word) letters = [PHONICS[word]];
    if (!items.length && !letters && !numbers) items = [sheets[0] === 'shapes' ? 'star' : SHEETS[sheets[0]].cells[0]];
    const verb = t[0];
    const anim = /spin/.test(verb) ? 'spin' : /pop|burst/.test(cue) ? 'pop' : /show|repeat|letters/.test(verb) ? 'enter'
      : /sparkle|magic|glow|shine/.test(cue) ? 'shine' : /freeze/.test(cue) ? 'freeze' : 'hop';
    const party = /confetti|cheer|finale|celebration|hype|star_burst|magic_sparkles|trophy/.test(cue);
    const dance = /dance|groove/.test(cue);
    return { items: items.slice(0, 4), letters, numbers, anim, party, dance };
  }

  /* ---------- speech text for practice mode ---------- */
  const PH = { a: 'ah', b: 'buh', c: 'kuh', d: 'duh', e: 'eh', f: 'fff', g: 'guh', h: 'huh', i: 'ih', j: 'juh', k: 'kuh', l: 'lll', m: 'mmm', n: 'nnn', o: 'aw', p: 'puh', s: 'sss', t: 'tuh' };
  function spoken(text) {
    return text.replace(/\([^)]*\)/g, ' ')
      .replace(/\/([a-z])\//gi, (_, c) => PH[c.toLowerCase()] || c)
      .replace(/\b([A-Z])\s*-\s*/g, '$1, ')
      .replace(/\b[A-Z]{3,}\b/g, w => w.toLowerCase())
      .replace(/—/g, ', ').replace(/\s+/g, ' ').trim();
  }

  /* ======================= MODULE ======================= */
  let alive = false, run = 0, player = null;
  PG.modules.songs = {
    render(root, params = {}) {
      alive = true; run++;
      root.innerHTML = '<div class="sg-loading">🎶</div>';
      Promise.all([loadSongs(), loadSheet('ui')]).then(() => {
        if (!alive) return;
        const s = params.song && SONGS.find(x => x.id === params.song);
        s ? play(root, s) : hub(root);
      }).catch(() => { if (alive) root.innerHTML = '<p class="sg-loading">🎶</p>'; });
    },
    leave() { alive = false; run++; stopPlayer(); }
  };

  /* ---------- song picker ---------- */
  function hub(root) {
    stopPlayer();
    root.setAttribute('style', PG.sceneBg('stage'));
    const done = PG.store.get().completed;
    root.innerHTML = `<div class="sg-hub">
      <div class="sg-hub-top">
        <button class="sg-round sg-back" aria-label="Back to the stage">${PG.prop('microphone', '🎤')}</button>
        <div class="sg-hub-hero">${PG.char('singing', { cls: 'genesis-md bob tappable' })}</div>
      </div>
      <div class="sg-grid">${SONGS.map((s, i) => `
        <button class="sg-card pop-in" data-i="${i}" style="--c:${s.themeColor};--a:${s.accentColor};animation-delay:${i * 60}ms" aria-label="${s.topic}: ${s.title}">
          ${s.cover ? `<img class="sg-cover" src="${s.cover}" alt="" draggable="false" onerror="this.outerHTML='<span class=&quot;sg-card-art&quot; data-cover=&quot;${s.id}&quot;></span>'">` : `<span class="sg-card-art" data-cover="${s.id}">${(s.icon ? `<span class="sg-emoji">${s.icon}</span>` : art(sheetsOf(s.id), COVER[s.id]))}</span>`}
          ${done['song_' + s.id] ? '<span class="book-star">⭐</span>' : ''}
          <span class="sg-card-topic">${s.topic}</span>
          <span class="sg-card-title">${s.title}</span>
          <span class="sg-card-time">♪ ${Math.floor((s.trackSec || s.durationSec) / 60)}:${String(Math.round((s.trackSec || s.durationSec) % 60)).padStart(2, '0')}</span>
        </button>`).join('')}</div></div>`;
    $('.sg-back', root).onclick = () => { A.pop(); PG.app.go('stage'); };
    $('.sg-hub-hero', root).onclick = () => { A.giggle(); PG.burst($('.genesis', root), 8); A.say(PG.ui.pick(['Pick a song! Let\'s sing!', 'La la laaa!', 'I love to sing with you!'])); };
    $$('.sg-card', root).forEach(b => b.onclick = () => { A.sparkle(); PG.burst(b, 10); b.classList.add('chosen'); const s = SONGS[+b.dataset.i]; A.say(`${s.title}!`); setTimeout(() => alive && play(root, s), 600); });
    PG.app.instruct("Sing-along songs! Pick a song, and let's sing it together!", 'songs_hub');
    // swap in Gemini art as it loads
    const my = run;
    Object.keys(SONG_SHEETS).forEach(id => Promise.all(SONG_SHEETS[id].map(loadSheet)).then(() => {
      if (my !== run) return; const el = $(`[data-cover="${id}"]`, root); if (el) el.innerHTML = art(SONG_SHEETS[id], COVER[id]);
    }));
  }

  /* ---------- player ---------- */
  function stopPlayer() {
    if (!player) return;
    const p = player; player = null;
    cancelAnimationFrame(p.raf); clearInterval(p.beatT);
    if (p.audio) { p.audio.pause(); p.audio.removeAttribute('src'); p.audio.load(); }
    A.stopSpeech();
  }

  async function play(root, song) {
    stopPlayer(); run++; const my = run;
    root.removeAttribute('style');
    await Promise.all([probeBg(song.id), ...sheetsOf(song.id).map(loadSheet)]);
    if (my !== run || !alive) return;
    const flat = [];
    song.sections.forEach((sec, si) => sec.lines.forEach((ln, li) => {
      const d = (sec.endSec - sec.startSec) / sec.lines.length;
      flat.push({ ...ln, si, li, t0: ln.t0 != null ? ln.t0 : sec.startSec + li * d, t1: ln.t1 != null ? ln.t1 : sec.startSec + (li + 1) * d, sec });
    }));
    root.innerHTML = `
      <div class="sg-player ${bgOk[song.id] ? 'has-bg' : ''}" style="--c:${song.themeColor};--a:${song.accentColor};--beat:${(60 / song.bpm).toFixed(3)}s;${bgStyle(song)}">
        <div class="sg-sky"><span class="sg-hill h1"></span><span class="sg-hill h2"></span></div>
        <div class="sg-head">
          <span class="sg-chip sg-section">${song.sections[0].label}</span>
          <span class="sg-title">${song.cover ? `<img class="sg-mini-cover" src="${song.cover}" alt="" onerror="this.remove()">` : ''}${song.title}</span>
          <div class="sg-progress"><i></i></div>
        </div>
        <div class="sg-floor"></div>
        <div class="sg-show" aria-live="polite"></div>
        <div class="sg-notes"></div>
        <div class="sg-mascot">${PG.char('singing', { cls: 'genesis-md tappable' })}</div>
        <div class="sg-lyric">
          <span class="sg-badge leader">Listen!</span>
          <p class="sg-line"></p>
          <p class="sg-next"></p>
        </div>
        <div class="sg-controls">
          <button class="sg-round sg-songs" aria-label="All songs">${uiArt('home')}</button>
          <button class="sg-round sg-restart" aria-label="Start again">${uiArt('replay')}</button>
          <button class="sg-play" aria-label="Play">${uiArt('play')}</button>
          <button class="sg-round sg-nextsong" aria-label="Next song">${uiArt('next')}</button>
        </div>
      </div>`;
    const P = player = { song, flat, idx: -1, playing: false, mode: null, audio: null, raf: 0, beatT: 0, lastBeat: -1, root, practiceRun: 0, finished: false };
    const el = { wrap: $('.sg-player', root), show: $('.sg-show', root), line: $('.sg-line', root), next: $('.sg-next', root), badge: $('.sg-badge', root), section: $('.sg-section', root), bar: $('.sg-progress i', root), playBtn: $('.sg-play', root), mascot: $('.sg-mascot', root), notes: $('.sg-notes', root) };
    P.el = el;

    $('.sg-songs', root).onclick = () => { A.pop(); hub(root); };
    $('.sg-restart', root).onclick = () => { A.pop(); restart(P); };
    $('.sg-nextsong', root).onclick = () => { A.pop(); const i = SONGS.indexOf(song); play(root, SONGS[(i + 1) % SONGS.length]); };
    el.playBtn.onclick = () => { P.playing ? pause(P) : start(P); };
    // grown-ups can tap the progress bar to jump around a song
    $('.sg-progress', root).onclick = e => { const r = e.currentTarget.getBoundingClientRect(); seek(P, (e.clientX - r.left) / r.width); };
    el.mascot.onclick = () => { const g = $('.genesis', el.mascot); g.classList.remove('wiggle'); void g.offsetWidth; g.classList.add('wiggle'); A.giggle(); PG.burst(g, 8); };
    el.show.addEventListener('click', e => {
      const b = e.target.closest('.sg-item'); if (!b) return;
      A.sparkle(); PG.burst(b, 10); b.classList.remove('tapped'); void b.offsetWidth; b.classList.add('tapped');
      if (b.dataset.say && !(P.playing && P.mode === 'track')) A.say(b.dataset.say);
    });

    showLine(P, 0, true);
    PG.app.setInstruction(`${song.title}! Tap play, and let's sing! When it says your turn, you sing it back!`, 'songs_' + song.id + '_intro');
    const url = await findTrack(song);
    if (P !== player) return;
    P.mode = url ? 'track' : 'practice';
    el.wrap.classList.add('mode-' + P.mode);
    if (url) {
      const au = P.audio = new Audio(); au.preload = 'auto'; au.src = url;
      au.addEventListener('ended', () => finish(P));
      au.addEventListener('error', () => { if (P !== player) return; P.mode = 'practice'; el.wrap.classList.replace('mode-track', 'mode-practice'); if (P.playing) { P.playing = false; start(P); } });
    }
    start(P);
  }

  function seek(P, frac) {
    frac = Math.max(0, Math.min(1, frac));
    if (P.mode === 'track' && P.audio) { P.audio.currentTime = frac * (P.audio.duration || P.song.durationSec); P.finished = false; }
    else { const i = Math.min(P.flat.length - 1, Math.floor(frac * P.flat.length)); const was = P.playing; pause(P); P.resumeAt = i; showLine(P, i); if (was) start(P); }
  }
  PG._sgState = () => player && { t: player.audio && player.audio.currentTime, dur: player.audio && player.audio.duration, playing: player.playing, idx: player.idx, mode: player.mode };
  PG._sgSeek = sec => player && seek(player, sec / (player.audio && player.audio.duration || player.song.durationSec));

  function setPlayIcon(P) { P.el.playBtn.innerHTML = uiArt(P.playing ? 'pause' : 'play'); P.el.playBtn.setAttribute('aria-label', P.playing ? 'Pause' : 'Play'); P.el.wrap.classList.toggle('is-playing', P.playing); }

  function start(P) {
    if (P.playing) return;
    if (P.finished) { P.finished = false; restart(P); return; }
    P.playing = true; setPlayIcon(P);
    if (P.mode === 'track' && P.audio) {
      P.audio.play().then(() => { if (P === player) loop(P); }).catch(() => { P.playing = false; setPlayIcon(P); });
      loop(P);
    } else practice(P);
  }
  function pause(P) {
    P.playing = false; setPlayIcon(P);
    if (P.audio) P.audio.pause();
    P.practiceRun++; clearInterval(P.beatT); A.stopSpeech();
  }
  function restart(P) {
    pause(P); P.idx = -1; P.resumeAt = 0; P.lastBeat = -1;
    if (P.audio) P.audio.currentTime = 0;
    showLine(P, 0, true); start(P);
  }

  /* track mode: follow the audio clock */
  function loop(P) {
    cancelAnimationFrame(P.raf);
    const tick = () => {
      if (P !== player || !P.playing) return;
      const at = P.audio.currentTime, dur = P.audio.duration || P.song.trackSec || P.song.durationSec;
      const t = at * P.song.durationSec / dur;   // planned timings, stretched to the real track length
      let i = P.flat.findIndex(l => t >= l.t0 && t < l.t1);
      if (i < 0) i = t >= P.flat[P.flat.length - 1].t0 ? P.flat.length - 1 : 0;
      if (i !== P.idx) showLine(P, i);
      P.el.bar.style.width = Math.min(100, at / dur * 100) + '%';
      const beat = Math.floor(at * P.song.bpm / 60);
      if (beat !== P.lastBeat) { P.lastBeat = beat; onBeat(P, beat); }
      P.raf = requestAnimationFrame(tick);
    };
    P.raf = requestAnimationFrame(tick);
  }

  /* practice mode: narrator sings leader / together lines, leaves a gap for "your turn" */
  async function practice(P) {
    const my = ++P.practiceRun, ms = 60000 / P.song.bpm;
    let beat = 0;
    clearInterval(P.beatT);
    P.beatT = setInterval(() => {
      if (P !== player || !P.playing) return clearInterval(P.beatT);
      A.drum(0, beat % 2 ? 0.12 : 0.22); if (beat % 2) A.tamb(0, 0.06);
      onBeat(P, beat++);
    }, ms);
    const live = () => P === player && P.playing && my === P.practiceRun && alive;
    for (let i = Math.max(0, P.resumeAt || 0); i < P.flat.length; i++) {
      if (!live()) return;
      P.resumeAt = i;
      showLine(P, i);
      P.el.bar.style.width = (i / P.flat.length * 100) + '%';
      const ln = P.flat[i], words = ln.text.split(/\s+/).length, minMs = Math.max(1600, words * 420);
      const t0 = performance.now();
      if (/clap,\s*clap/i.test(ln.text)) { A.clap(0.0); A.clap(0.35); }
      const say = spoken(ln.text);
      if (ln.speaker !== 'kids' && say) await A.say(say, { pitch: 1.4, rate: 1.0 });
      else if (!say) await wait(5000); // instrumental dance break
      else { A.chime(); await wait(Math.max(1800, words * 520)); }
      const left = minMs - (performance.now() - t0);
      if (left > 0) await wait(Math.min(left, 900));
      await wait(250);
    }
    if (live()) { P.el.bar.style.width = '100%'; finish(P); }
  }

  function onBeat(P, beat) {
    const m = P.el.mascot; m.classList.remove('beat'); void m.offsetWidth; m.classList.add('beat');
    if (beat % 2 === 0) floatNote(P);
  }
  function floatNote(P) {
    const s = document.createElement('span'); s.className = 'sg-note';
    s.textContent = PG.ui.pick(['♪', '♫', '♬', '✦', '♡']);
    s.style.left = (8 + Math.random() * 84) + '%';
    s.style.color = PG.ui.pick(['#F7D774', '#C9B6F2', '#A9D6F5', '#F9C6D8', '#B6EBD3', '#FFC9A8']);
    P.el.notes.appendChild(s); setTimeout(() => s.remove(), 2600);
  }

  const BADGE = { leader: ['👑 Listen!', 'singing'], kids: ['🎤 Your turn! Sing!', 'dancing'], all: ['🎶 Sing together!', 'celebrate'] };
  function showLine(P, i, silent) {
    if (i === P.idx && !silent) return;
    P.idx = i;
    const ln = P.flat[i], el = P.el, song = P.song;
    el.section.textContent = ln.sec.label;
    const [label, pose] = BADGE[ln.speaker] || BADGE.all;
    el.badge.textContent = label; el.badge.className = 'sg-badge ' + ln.speaker;
    el.line.innerHTML = ln.text.split(/\s+/).map((w, k) => `<span style="animation-delay:${k * 60}ms">${w}</span>`).join(' ');
    el.line.className = 'sg-line ' + ln.speaker; void el.line.offsetWidth; el.line.classList.add('in');
    const nx = P.flat[i + 1];
    el.next.textContent = nx && nx.speaker === 'kids' && ln.speaker === 'leader' ? '' : nx ? '♪ ' + nx.text : '';
    if (!silent) PG.setPose(el.mascot, pose, { cls: 'genesis-md tappable' });
    PG.app.setInstruction(ln.text, null);
    stage(P, ln, silent);
  }

  function stage(P, ln, silent) {
    const fx = cueFx(P.song, ln), sheets = sheetsOf(P.song.id), show = P.el.show;
    const key = JSON.stringify([fx.items, fx.letters, fx.numbers]);
    let html = '';
    if (fx.letters) html += fx.letters.map((L, k) => `<button class="sg-item sg-letter" data-say="${L}" style="--k:${k};--h:${(L.charCodeAt(0) * 47) % 360}">${L}</button>`).join('');
    if (fx.numbers) html += fx.numbers.map((n, k) => `<button class="sg-item sg-num" data-say="${n}" style="--k:${k}">${n}</button>`).join('');
    html += fx.items.map((n, k) => `<button class="sg-item sg-pic" data-n="${n}" data-say="${n.split(':')[0].replace(/_/g, ' ')}" style="--k:${k + (fx.letters ? fx.letters.length : 0)}">${art(sheets, n.includes(':') ? n.split(':')[1] : n)}</button>`).join('');
    if (show.dataset.key !== key) { show.innerHTML = html; show.dataset.key = key; show.classList.toggle('many', (fx.letters || []).length + (fx.numbers || []).length + fx.items.length > 4); }
    show.className = show.className.replace(/\banim-\w+/g, '').trim();
    void show.offsetWidth; show.classList.add('anim-' + fx.anim);
    if (silent) return;
    if (fx.party) { PG.ui.confetti(40); $$('.sg-item', show).forEach(b => PG.burst(b, 6)); }
    if (fx.dance) PG.setPose(P.el.mascot, 'dancing', { cls: 'genesis-md tappable' });
  }

  async function finish(P) {
    if (P !== player || P.finished) return;
    P.finished = true; P.playing = false; setPlayIcon(P); clearInterval(P.beatT); P.practiceRun++;
    P.el.bar.style.width = '100%';
    await PG.ui.celebrate('song_' + P.song.id, { line: PG.ui.pick(['What a beautiful singing voice!', 'You sang the whole song! Hooray!', 'Super singing, superstar!']) });
    if (P === player && alive) hub(P.root);
  }
})();
