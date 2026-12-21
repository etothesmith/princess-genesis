/* MODULE 2 — SING-ALONG STAGE: "Sing with Princess Genesis!"
   Call-and-response songs (Genesis sings a line, then "Your turn!"), Web Audio melodies,
   tappable instruments, and optional Mic Mode that reacts to loudness only (nothing recorded). */
(function () {
  const { $, $$, wait } = PG.ui;
  const A = PG.audio;

  // Each line: text + melody [[note, beats]]; words highlight across notes
  PG.SONGS = [
    { id: 'song_abc', title: 'ABC Princess Song', icon: '🔤', color: 'var(--mint)', bpm: 108, inst: 'xylo', big: l => l.text.replace(/[^A-Z]/g, '').slice(0, 4),
      lines: [
        { text: 'A B C D E F G', m: [['C5', 1], ['C5', 1], ['G5', 1], ['G5', 1], ['A5', 1], ['A5', 1], ['G5', 2]] },
        { text: 'H I J K L M N O P', m: [['F5', 1], ['F5', 1], ['E5', 1], ['E5', 1], ['D5', .5], ['D5', .5], ['D5', .5], ['D5', .5], ['C5', 2]] },
        { text: 'Q R S, T U V', m: [['G5', 1], ['G5', 1], ['F5', 2], ['E5', 1], ['E5', 1], ['D5', 2]] },
        { text: 'W X, Y and Z', m: [['G5', 1], ['G5', 1], ['F5', 1], ['E5', 1], ['D5', 2]] },
        { text: 'Now I know my A B Cs', m: [['C5', 1], ['C5', 1], ['G5', 1], ['G5', 1], ['A5', 1], ['A5', 1], ['G5', 2]] },
        { text: 'Sing along with Genesis!', m: [['F5', 1], ['F5', 1], ['E5', 1], ['E5', 1], ['D5', 1], ['D5', 1], ['C5', 2]] }
      ] },
    { id: 'song_count', title: 'Count to 10 Royal March', icon: '🥁', color: 'var(--sky)', bpm: 116, inst: 'xylo', count: true,
      lines: [
        { text: 'One, two, three, four, five!', m: [['C5', 1], ['D5', 1], ['E5', 1], ['F5', 1], ['G5', 2]], nums: [1, 2, 3, 4, 5] },
        { text: 'March, march, royal march!', m: [['G5', 1], ['G5', 1], ['E5', 1], ['C5', 1], ['G4', 2]] },
        { text: 'Six, seven, eight, nine, ten!', m: [['A4', 1], ['B4', 1], ['C5', 1], ['D5', 1], ['E5', 2]], nums: [6, 7, 8, 9, 10] },
        { text: 'Count with Genesis again!', m: [['G5', 1], ['E5', 1], ['D5', 1], ['E5', 1], ['C5', 2]] }
      ] },
    { id: 'song_rainbow', title: 'Colors of the Rainbow', icon: '🌈', color: 'var(--butter)', bpm: 96, inst: 'harp',
      lines: [
        { text: 'Red, orange, yellow too!', m: [['C5', 1], ['E5', 1], ['G5', 1], ['E5', 1], ['C5', 2]], colors: ['#F4A3A3', '#FFC9A8', '#FFE08A'] },
        { text: 'Green and blue and purple, ooh!', m: [['D5', 1], ['F5', 1], ['A5', 1], ['G5', 1], ['E5', 1], ['C5', 2]], colors: ['#B6EBD3', '#A9D6F5', '#C9B6F2'] },
        { text: 'Pink like a pretty flower!', m: [['E5', 1], ['G5', 1], ['A5', 1], ['G5', 1], ['E5', 2]], colors: ['#F9C6D8'] },
        { text: 'Rainbow colors, sparkle power!', m: [['C5', 1], ['D5', 1], ['E5', 1], ['G5', 1], ['C6', 2]], colors: ['#F4A3A3', '#FFE08A', '#B6EBD3', '#A9D6F5', '#C9B6F2'] }
      ] },
    { id: 'song_feelings', title: "When I'm Happy, I Can Sing", icon: '😊', color: 'var(--peach)', bpm: 100, inst: 'xylo',
      lines: [
        { text: "When I'm happy, I can sing! La la la!", m: [['C5', 1], ['C5', 1], ['E5', 1], ['G5', 1], ['G5', 1], ['A5', .5], ['G5', .5], ['E5', 2]], face: '😊' },
        { text: "When I'm sad, I hug a friend.", m: [['A4', 1], ['A4', 1], ['C5', 1], ['D5', 1], ['C5', 1], ['A4', 2]], face: '🤗' },
        { text: "When I'm mad, I take a breath.", m: [['D5', 1], ['D5', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['C5', 2]], face: '😮‍💨' },
        { text: 'When I\'m kind, my heart shines bright!', m: [['C5', 1], ['E5', 1], ['G5', 1], ['A5', 1], ['G5', 1], ['C6', 2]], face: '💜' }
      ] }
  ];

  let alive = true, melody = null, micOn = false, micRaf = 0, playing = false;

  PG.modules.stage = {
    render(root) { alive = true; menu(root); },
    leave() { alive = false; melody && melody.stop(); stopMic(); }
  };

  function stageHTML(inner) {
    return `<div class="stage-wrap">
      <div class="spotlights"><span class="spot s1"></span><span class="spot s2"></span><span class="spot s3"></span></div>
      <div class="stage-floor"></div>${inner}<div class="note-layer"></div></div>`;
  }

  function menu(root) {
    root.setAttribute('style', PG.sceneBg('stage'));
    root.innerHTML = stageHTML(`
      <div class="stage-hero">${PG.char('singing', { cls: 'genesis-lg bob tappable' })}</div>
      <button class="stage-songs-btn pop-in" aria-label="Sing-along songs"><span class="ssb-art">${PG.prop('note', '🎶')}</span><span>Sing-Along Songs<small>Shapes · Numbers · ABCs · Phonics · Me · Sports</small></span></button>
      <div class="song-menu">${PG.SONGS.map((s, i) => `<button class="song-btn pop-in" data-i="${i}" style="--c:${s.color}" aria-label="${s.title}">
        <span class="song-icon">${s.icon}</span>${PG.store.get().completed[s.id] ? '<span class="book-star">⭐</span>' : ''}<span class="song-title">${s.title}</span></button>`).join('')}</div>
      ${instrumentsHTML()}`);
    wireInstruments(root);
    $$('.song-btn', root).forEach(b => b.onclick = () => { A.sparkle(); PG.burst(b); playSong(root, PG.SONGS[+b.dataset.i]); });
    $('.stage-hero', root).onclick = () => heroTap(root);
    $('.stage-songs-btn', root).onclick = () => { A.sparkle(); PG.burst($('.stage-songs-btn', root), 12); PG.app.go('songs'); };
    PG.app.instruct("It's the Sing-Along Stage! Pick a song, and let's sing together! You can tap the instruments too!", 'stage_menu');
  }

  function heroTap(root) {
    const g = $('.genesis', root); g.classList.remove('wiggle'); void g.offsetWidth; g.classList.add('wiggle');
    A.playMelody([['G5', .5], ['A5', .5], ['G5', .5], ['E5', 1]], { bpm: 140, drums: false }); flyNotes(root, 4);
    A.say(PG.ui.pick(['La la laaa!', 'I love to sing!', 'Sing with me!']));
  }

  function instrumentsHTML() {
    const mic = PG.store.get().settings.micMode;
    return `<div class="instruments">
      <button class="inst" data-i="mic" aria-label="Sparkle microphone">${PG.prop('microphone', '🎤')}</button>
      <button class="inst" data-i="xylo" aria-label="Xylophone">${PG.prop('xylophone', '🎹')}</button>
      <button class="inst" data-i="tamb" aria-label="Tambourine">${PG.prop('tambourine', '🪘')}</button>
      <button class="inst" data-i="harp" aria-label="Harp">${PG.prop('harp', '🪕')}</button>
      <button class="inst" data-i="drum" aria-label="Drum">${PG.prop('drum', '🥁')}</button>
      ${mic ? `<button class="inst mic-mode" data-i="micmode" aria-label="Mic mode">🎙️</button>` : ''}
    </div>`;
  }
  const PENTA = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6']; let xi = 0;
  function wireInstruments(root) {
    $$('.inst', root).forEach(b => b.onclick = () => {
      const k = b.dataset.i; b.classList.remove('boing'); void b.offsetWidth; b.classList.add('boing');
      if (k === 'micmode') return toggleMic(root, b);
      if (k === 'mic') { A.sparkle(); if (!playing) A.say(PG.ui.pick(['La la la!', 'Tra la la!', 'Ooh la la!'])); }
      if (k === 'xylo') { A.xylo(PENTA[xi++ % PENTA.length], 0, 0.35); }
      if (k === 'tamb') { A.tamb(0, 0.25); A.tamb(0.12, 0.15); }
      if (k === 'harp') { ['C5', 'E5', 'G5', 'C6', 'E6'].forEach((n, i) => A.harp(n, i * 0.06, 0.2)); }
      if (k === 'drum') { A.drum(0, 0.6); }
      flyNotes(root, 3, b); dance(root);
    });
  }
  let danceT = 0;
  function dance(root) {
    const h = $('.stage-hero', root); if (!h) return;
    if (!h.dataset.dancing) { h.dataset.dancing = '1'; PG.setPose(h, 'dancing', { cls: 'genesis-lg bob tappable' }); }
    clearTimeout(danceT); danceT = setTimeout(() => { if (h.isConnected) { delete h.dataset.dancing; PG.setPose(h, playing ? 'singing' : 'singing', { cls: 'genesis-lg bob tappable' }); } }, 1400);
  }
  function flyNotes(root, n = 3, from) {
    const layer = $('.note-layer', root); if (!layer) return;
    const src = (from || $('.stage-hero', root) || layer).getBoundingClientRect(), base = layer.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span'); s.className = 'fly-note'; s.textContent = PG.ui.pick(['♪', '♫', '♬', '✦', '♡']);
      s.style.left = (src.left - base.left + src.width / 2 + (Math.random() - .5) * 60) + 'px';
      s.style.top = (src.top - base.top + src.height / 3) + 'px';
      s.style.color = PG.ui.pick(['#F7D774', '#C9B6F2', '#A9D6F5', '#F9C6D8', '#B6EBD3']);
      s.style.setProperty('--dx', (Math.random() - .5) * 120 + 'px');
      layer.appendChild(s); setTimeout(() => s.remove(), 1800);
    }
  }

  async function playSong(root, song) {
    playing = true;
    root.innerHTML = stageHTML(`
      <div class="stage-hero">${PG.char('singing', { cls: 'genesis-lg bob tappable' })}</div>
      <div class="song-visual"></div>
      <div class="lyric-box"><div class="turn-badge"></div><p class="karaoke lyric"></p></div>
      ${instrumentsHTML()}`);
    wireInstruments(root);
    $('.stage-hero', root).onclick = () => heroTap(root);
    PG.app.setInstruction(`Let's sing the ${song.title}! I sing first, then it's your turn!`, song.id + '_intro');
    await A.say(`The ${song.title}! I sing first, then it's your turn!`, { id: song.id + '_intro' });

    for (let li = 0; li < song.lines.length && alive; li++) {
      const line = song.lines[li];
      // 1) Genesis sings
      await singLine(root, song, line, 'genesis', li);
      if (!alive) break;
      // 2) Your turn
      await singLine(root, song, line, 'you', li);
      await wait(250);
    }
    playing = false;
    if (!alive) return;
    await PG.ui.celebrate(song.id, { line: 'What a beautiful singing voice!' });
    if (alive) menu(root);
  }

  async function singLine(root, song, line, who, li) {
    const lyric = $('.lyric', root), badge = $('.turn-badge', root), vis = $('.song-visual', root), hero = $('.stage-hero', root);
    const words = line.text.split(/\s+/);
    lyric.innerHTML = words.map(w => `<span class="w">${w}</span>`).join(' ');
    badge.innerHTML = who === 'genesis' ? '👑 Genesis sings' : '🎤 Your turn!';
    badge.className = 'turn-badge ' + who;
    PG.setPose(hero, who === 'genesis' ? 'singing' : 'thinking', { cls: 'genesis-lg bob tappable' });
    $('.stage-hero', root).onclick = () => heroTap(root);
    PG.app.setInstruction(line.text, `${song.id}_l${li + 1}`);
    if (who === 'you') { A.say('Your turn!', { id: 'stage_your_turn' }); await wait(900); PG.setPose($('.stage-hero', root), 'dancing', { cls: 'genesis-lg bob tappable' }); }
    visual(vis, song, line, -1);
    const spans = $$('.w', lyric);
    const n = line.m.length;
    if (who === 'genesis') A.say(line.text, { id: `${song.id}_l${li + 1}`, pitch: 1.35 });
    melody = A.playMelody(line.m, {
      bpm: song.bpm, inst: song.inst,
      onNote(i) {
        const wi = Math.min(words.length - 1, Math.floor(i * words.length / n));
        spans.forEach((s, k) => { s.classList.toggle('lit', k === wi); if (k < wi) s.classList.add('read'); });
        visual(vis, song, line, i); flyNotes(root, 1);
      }
    });
    await melody.promise;
    spans.forEach(s => { s.classList.remove('lit'); s.classList.add('read'); });
  }

  function visual(vis, song, line, i) {
    if (!vis) return;
    if (line.nums) {
      const k = i < 0 ? 0 : Math.min(line.nums.length, i + 1);
      vis.innerHTML = line.nums.slice(0, k).map(nm => `<span class="num-pop">${nm}<small>${'💎'}</small></span>`).join('');
    } else if (line.colors) {
      vis.innerHTML = line.colors.map((c, k) => `<span class="color-blob ${i >= k ? 'on' : ''}" style="background:${c}"></span>`).join('');
    } else if (line.face) {
      vis.innerHTML = `<span class="face-pop ${i >= 0 ? 'on' : ''}">${line.face}</span>`;
    } else if (song.big) {
      const letters = line.text.replace(/[^A-Za-z ]/g, '').split(' ').filter(x => x.length === 1);
      const k = i < 0 ? 0 : Math.min(letters.length, i + 1);
      vis.innerHTML = letters.slice(Math.max(0, k - 3), k).map(L => `<span class="letter-pop">${L}</span>`).join('');
    }
  }

  /* ---------------- MIC MODE (parent-enabled) ---------------- */
  async function toggleMic(root, btn) {
    if (micOn) { stopMic(); btn.classList.remove('on'); return; }
    try {
      await A.startMic(); micOn = true; btn.classList.add('on');
      A.say('Sing into the microphone, and watch the stage light up!', { id: 'stage_mic_on' });
      let last = 0;
      const loop = () => {
        if (!micOn || !root.isConnected) return;
        const lvl = A.micLevel();
        root.style.setProperty('--mic', lvl.toFixed(2));
        const g = $('.stage-hero .genesis', root); if (g) g.style.transform = `scale(${1 + lvl * 0.12})`;
        if (lvl > 0.28 && performance.now() - last > 180) { last = performance.now(); flyNotes(root, 2); }
        micRaf = requestAnimationFrame(loop);
      };
      loop();
    } catch (e) {
      A.say("The microphone is sleeping right now. That's okay! Let's tap the instruments instead!", { id: 'stage_mic_fallback' });
    }
  }
  function stopMic() { micOn = false; cancelAnimationFrame(micRaf); A.stopMic(); }
})();
