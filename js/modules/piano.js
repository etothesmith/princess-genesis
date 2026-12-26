/* MODULE — PIANO ROOM: a light-up rainbow piano that teaches the first steps of music.
   ♪ Play      — free play; every key has its own color and letter, and Genesis hears its name
   ♪ Chords    — C, F, G and A minor: the three keys light up, she hears it, then plays it herself
   ♪ Music Magic — tiny lessons: the 7 music letters, high and low, black-key groups,
                   what a chord is, happy or sad chords, and a chord detective game
   ♪ Songs     — 5 songs she plays by pressing the key that lights up next (it waits for her);
                   "Listen" plays the whole song first with the keys lighting up.
                   The chord under each part of the song is shown and played softly with her.
   Keys: C4 to E5 (10 white keys and their black keys). Sound is a small piano-like synth. */
(function () {
  const { $, $$, wait } = PG.ui;
  const A = PG.audio;
  const rand = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- notes ---------- */
  const WHITE = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5'];
  const BLACK = [['C#4', 0], ['D#4', 1], ['F#4', 3], ['G#4', 4], ['A#4', 5], ['C#5', 7], ['D#5', 8]];   // [note, white key it sits after]
  const COLOR = { C: '#FF6B6B', D: '#FFA94D', E: '#FFD43B', F: '#69DB7C', G: '#38D9A9', A: '#4DABF7', B: '#B197FC' };
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] ? 1 : 0); };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const letter = n => n[0];
  const spoken = n => n[1] === '#' ? (n[0] === 'A' ? 'B flat' : n[0] + ' sharp') : n[0];

  const CHORDS = {
    C: { name: 'C', notes: ['C4', 'E4', 'G4'], color: COLOR.C, feel: 'happy', say: 'This is the C chord! C, E, G. It sounds happy and bright!' },
    F: { name: 'F', notes: ['F4', 'A4', 'C5'], color: COLOR.F, feel: 'happy', say: 'This is the F chord! F, A, C. It sounds warm and cozy!' },
    G: { name: 'G', notes: ['G4', 'B4', 'D5'], color: COLOR.G, feel: 'happy', say: 'This is the G chord! G, B, D. It sounds strong, like it wants to go home!' },
    Am: { name: 'A minor', notes: ['A4', 'C5', 'E5'], color: COLOR.A, feel: 'sad', say: 'This is the A minor chord! A, C, E. It sounds a little bit sad.' }
  };
  // chords used only to play along softly in the songs (lower, so her melody stays on top)
  const BACK = { C: [48, 52, 55], F: [53, 57, 60], G: [55, 59, 62], Bb: [46, 50, 53], Am: [45, 48, 52], Dm: [50, 53, 57] };
  const BACKNAME = { C: 'C', F: 'F', G: 'G', Bb: 'B flat', Am: 'A minor', Dm: 'D minor' };
  const BACKCOL = { C: COLOR.C, F: COLOR.F, G: COLOR.G, Bb: COLOR.B, Am: COLOR.A, Dm: COLOR.D };

  /* ---------- 5 songs: [note, beats, word, chord when it changes] ---------- */
  const SONGS = [
    { id: 'buns', title: 'Hot Cross Buns', icon: '🥯', color: 'var(--peach)', bpm: 96,
      notes: [['E4', 1, 'Hot', 'C'], ['D4', 1, 'cross'], ['C4', 2, 'buns!'], ['E4', 1, 'Hot', 'C'], ['D4', 1, 'cross'], ['C4', 2, 'buns!'],
        ['C4', .5, 'One', 'C'], ['C4', .5, 'a'], ['C4', .5, 'pen-'], ['C4', .5, 'ny,'], ['D4', .5, 'two', 'G'], ['D4', .5, 'a'], ['D4', .5, 'pen-'], ['D4', .5, 'ny,'],
        ['E4', 1, 'Hot', 'C'], ['D4', 1, 'cross', 'G'], ['C4', 2, 'buns!', 'C']] },
    { id: 'mary', title: 'Mary Had a Little Lamb', icon: '🐑', color: 'var(--mint)', bpm: 108,
      notes: [['E4', 1, 'Ma-', 'C'], ['D4', 1, 'ry'], ['C4', 1, 'had'], ['D4', 1, 'a'], ['E4', 1, 'lit-'], ['E4', 1, 'tle'], ['E4', 2, 'lamb,'],
        ['D4', 1, 'lit-', 'G'], ['D4', 1, 'tle'], ['D4', 2, 'lamb,'], ['E4', 1, 'lit-', 'C'], ['G4', 1, 'tle'], ['G4', 2, 'lamb.'],
        ['E4', 1, 'Ma-', 'C'], ['D4', 1, 'ry'], ['C4', 1, 'had'], ['D4', 1, 'a'], ['E4', 1, 'lit-'], ['E4', 1, 'tle'], ['E4', 1, 'lamb,'], ['E4', 1, 'its'],
        ['D4', 1, 'fleece', 'G'], ['D4', 1, 'was'], ['E4', 1, 'white', 'C'], ['D4', 1, 'as', 'G'], ['C4', 4, 'snow.', 'C']] },
    { id: 'twinkle', title: 'Twinkle, Twinkle, Little Star', icon: '⭐', color: 'var(--butter)', bpm: 100,
      notes: [['C4', 1, 'Twin-', 'C'], ['C4', 1, 'kle,'], ['G4', 1, 'twin-'], ['G4', 1, 'kle,'], ['A4', 1, 'lit-', 'F'], ['A4', 1, 'tle'], ['G4', 2, 'star,', 'C'],
        ['F4', 1, 'how', 'F'], ['F4', 1, 'I'], ['E4', 1, 'won-', 'C'], ['E4', 1, 'der'], ['D4', 1, 'what', 'G'], ['D4', 1, 'you'], ['C4', 2, 'are!', 'C'],
        ['G4', 1, 'Up', 'C'], ['G4', 1, 'a-'], ['F4', 1, 'bove', 'F'], ['F4', 1, 'the'], ['E4', 1, 'world', 'C'], ['E4', 1, 'so'], ['D4', 2, 'high,', 'G'],
        ['G4', 1, 'like', 'C'], ['G4', 1, 'a'], ['F4', 1, 'dia-', 'F'], ['F4', 1, 'mond'], ['E4', 1, 'in', 'C'], ['E4', 1, 'the'], ['D4', 2, 'sky.', 'G'],
        ['C4', 1, 'Twin-', 'C'], ['C4', 1, 'kle,'], ['G4', 1, 'twin-'], ['G4', 1, 'kle,'], ['A4', 1, 'lit-', 'F'], ['A4', 1, 'tle'], ['G4', 2, 'star,', 'C'],
        ['F4', 1, 'how', 'F'], ['F4', 1, 'I'], ['E4', 1, 'won-', 'C'], ['E4', 1, 'der'], ['D4', 1, 'what', 'G'], ['D4', 1, 'you'], ['C4', 2, 'are!', 'C']] },
    { id: 'row', title: 'Row, Row, Row Your Boat', icon: '🚣🏾‍♀️', color: 'var(--sky)', bpm: 104,
      notes: [['C4', 1.5, 'Row,', 'C'], ['C4', 1.5, 'row,'], ['C4', 1, 'row'], ['D4', .5, 'your'], ['E4', 1.5, 'boat'],
        ['E4', 1, 'gent-'], ['D4', .5, 'ly'], ['E4', 1, 'down'], ['F4', .5, 'the'], ['G4', 3, 'stream.'],
        ['C5', .5, 'Mer-'], ['C5', .5, 'ri-'], ['C5', .5, 'ly,'], ['G4', .5, 'mer-'], ['G4', .5, 'ri-'], ['G4', .5, 'ly,'],
        ['E4', .5, 'mer-'], ['E4', .5, 'ri-'], ['E4', .5, 'ly,'], ['C4', .5, 'mer-'], ['C4', .5, 'ri-'], ['C4', .5, 'ly,'],
        ['G4', 1, 'life', 'G'], ['F4', .5, 'is'], ['E4', 1, 'but'], ['D4', .5, 'a'], ['C4', 3, 'dream!', 'C']] },
    { id: 'birthday', title: 'Happy Birthday', icon: '🎂', color: 'var(--pink)', bpm: 96,
      notes: [['C4', .75, 'Hap-', 'F'], ['C4', .25, 'py'], ['D4', 1, 'birth-'], ['C4', 1, 'day'], ['F4', 1, 'to'], ['E4', 2, 'you,', 'C'],
        ['C4', .75, 'hap-', 'C'], ['C4', .25, 'py'], ['D4', 1, 'birth-'], ['C4', 1, 'day'], ['G4', 1, 'to'], ['F4', 2, 'you,', 'F'],
        ['C4', .75, 'hap-', 'F'], ['C4', .25, 'py'], ['C5', 1, 'birth-'], ['A4', 1, 'day,'], ['F4', 1, 'dear', 'Bb'], ['E4', 1, 'Gen-'], ['D4', 2, 'esis,'],
        ['A#4', .75, 'hap-', 'Bb'], ['A#4', .25, 'py'], ['A4', 1, 'birth-', 'F'], ['F4', 1, 'day', 'C'], ['G4', 1, 'to'], ['F4', 3, 'you!', 'F']] }
  ];

  /* ---------- piano-like sound ---------- */
  const ok = () => !!(A.ctx() && A.musicOut());
  function tone(m, { v = 0.22, len = 1.6, at = 0, out } = {}) {
    if (!ok()) return;
    const c = A.ctx(), t = c.currentTime + at, f = hz(m), g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 9), t); lp.frequency.exponentialRampToValueAtTime(Math.max(500, f * 2.2), t + len * 0.7);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(v * 0.35, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    lp.connect(g); g.connect(out || A.musicOut());
    [['triangle', 1, 1], ['sine', 2, 0.35], ['sine', 3, 0.12]].forEach(([type, k, amp]) => {
      const o = c.createOscillator(), og = c.createGain(); o.type = type; o.frequency.setValueAtTime(f * k, t); o.detune.value = (Math.random() - 0.5) * 4;
      og.gain.value = amp; o.connect(og); og.connect(lp); o.start(t); o.stop(t + len + 0.05);
    });
  }
  const playNote = (n, o) => tone(midi(n), o);
  const playChord = (notes, { spread = 0, v = 0.15, len = 2.2 } = {}) => notes.forEach((n, i) => tone(typeof n === 'number' ? n : midi(n), { v, len, at: i * spread }));

  /* ---------- the keyboard ---------- */
  function keyboard(host, onPress) {
    host.innerHTML = `<div class="pkeys" role="group" aria-label="Piano">
      ${WHITE.map((n, i) => `<button class="pk white" data-n="${n}" style="--kc:${COLOR[letter(n)]};--i:${i}" aria-label="${letter(n)}"><span class="pl">${letter(n)}</span></button>`).join('')}
      ${BLACK.map(([n, after]) => `<button class="pk black" data-n="${n}" style="left:calc(${(after + 1) * 10}% - 3.2%)" aria-label="${spoken(n)}"></button>`).join('')}</div>`;
    const keys = {}; $$('.pk', host).forEach(k => keys[k.dataset.n] = k);
    let down = false;
    const press = (k, e) => { if (!k) return; k.classList.remove('hit'); void k.offsetWidth; k.classList.add('hit'); onPress(k.dataset.n, k, e); };
    $$('.pk', host).forEach(k => {
      k.addEventListener('pointerdown', e => { e.preventDefault(); down = true; try { k.releasePointerCapture(e.pointerId); } catch (x) {} press(k, e); });
      k.addEventListener('pointerenter', e => { if (down && e.pointerType !== 'mouse' ? true : down && e.buttons) press(k, e); });
    });
    const up = () => down = false; window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return {
      keys,
      glow(n, cls = 'glow') { keys[n] && keys[n].classList.add(cls); },
      unglow(n, cls = 'glow') { keys[n] && keys[n].classList.remove(cls); },
      clear(cls = 'glow') { Object.values(keys).forEach(k => k.classList.remove(cls)); },
      flash(n, ms = 380, cls = 'lit') { const k = keys[n]; if (!k) return; k.classList.add(cls); setTimeout(() => k.classList.remove(cls), ms); },
      off() { window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); }
    };
  }
  // a colored letter that floats up from the key
  function bubble(stage, k, txt, col) {
    const r = k.getBoundingClientRect(), s = stage.getBoundingClientRect(), b = document.createElement('span');
    b.className = 'note-bubble'; b.textContent = txt; b.style.cssText = `left:${r.left - s.left + r.width / 2}px;top:${r.top - s.top}px;--kc:${col}`;
    stage.appendChild(b); setTimeout(() => b.remove(), 1300);
  }

  let cleanup = null;
  const done = () => { if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } };

  const ACTS = [
    { k: 'play', icon: '🎹', name: 'Play', c: 'var(--pink)' },
    { k: 'chords', icon: '🌈', name: 'Chords', c: 'var(--lav)' },
    { k: 'learn', icon: '✨', name: 'Music Magic', c: 'var(--mint)' },
    { k: 'songs', icon: '🎵', name: 'Songs', c: 'var(--butter)' }
  ];

  PG.modules.piano = {
    render(root) { menu(root); },
    leave() { done(); }
  };

  function menu(root) {
    done();
    root.setAttribute('style', PG.sceneBg('stage'));
    root.classList.add('scene-piano');
    root.innerHTML = `<div class="sub-menu">
      <div class="sub-hero">${PG.char('celebrate', { cls: 'genesis-lg bob' })}</div>
      <div class="sub-grid four piano-grid">${ACTS.map(a => `<button class="sub-btn" data-a="${a.k}" style="--c:${a.c}" aria-label="${a.name}"><span>${a.icon}</span><b class="sub-name">${a.name}</b></button>`).join('')}</div></div>`;
    $$('.sub-btn', root).forEach(b => b.onclick = () => { A.sparkle(); PG.burst(b); OPEN[b.dataset.a](root); });
    PG.app.instruct('Welcome to the Piano Room! Every key is a different color. Pick a game!', 'piano_welcome');
  }

  // the common screen: a top area and the keyboard at the bottom
  function shell(root, top, onPress) {
    done();
    root.innerHTML = `<div class="piano-screen"><div class="piano-top">${top}</div><div class="piano-kb"></div><button class="piano-back" aria-label="Back to the Piano Room">↩</button></div>`;
    $('.piano-back', root).onclick = () => { A.whoosh(); menu(root); };
    const kb = keyboard($('.piano-kb', root), onPress);
    cleanup = () => kb.off();
    return kb;
  }

  const OPEN = {
    /* ---------- free play ---------- */
    play(root) {
      let names = true, last = 0;
      const kb = shell(root, `<div class="piano-hello">${PG.char('idle_wave', { cls: 'genesis-md bob' })}<div class="piano-big" aria-live="polite">🎹</div></div>
        <div class="piano-chips"><button class="on" data-names>🗣️ Say the names</button></div>`, (n, k) => {
        playNote(n); const L = letter(n); const t = performance.now();
        $('.piano-big', root).textContent = n[1] === '#' ? '♯' : L; $('.piano-big', root).style.setProperty('--kc', n[1] === '#' ? '#5b4a7a' : COLOR[L]);
        bubble($('.piano-screen', root), k, n[1] === '#' ? '♯' : L, n[1] === '#' ? '#5b4a7a' : COLOR[L]);
        if (names && t - last > 450) { last = t; A.say(spoken(n), { queue: false }); }
      });
      $('[data-names]', root).onclick = e => { names = !names; e.currentTarget.classList.toggle('on', names); };
      PG.app.instruct('Play the piano! Every key has its own color and its own letter.', 'piano_play');
    },

    /* ---------- chords ---------- */
    chords(root) {
      let cur = null, need = new Set(), learned = new Set();
      const kb = shell(root, `<div class="chord-row">${Object.entries(CHORDS).map(([k, c]) => `<button class="chord-btn" data-c="${k}" style="--kc:${c.color}"><b>${c.name}</b><small>${c.feel === 'sad' ? '😢' : '😊'}</small></button>`).join('')}</div>
        <p class="chord-tip" aria-live="polite">Tap a chord!</p>`, async n => {
        playNote(n, { v: 0.18 });
        if (!cur || !need.size) return;
        if (need.has(n)) { need.delete(n); kb.unglow(n); kb.glow(n, 'got'); }
        if (!need.size) {
          const c = CHORDS[cur]; await wait(250); playChord(c.notes, { v: 0.16 }); c.notes.forEach(x => kb.flash(x, 900));
          learned.add(cur); $(`.chord-btn[data-c="${cur}"]`, root).classList.add('learned'); kb.clear('got');
          $('.chord-tip', root).textContent = `You played ${c.name}!`;
          await A.say(rand([`Yay! You played the ${c.name} chord!`, `Wow! That is the ${c.name} chord!`, `You did it! ${c.name} chord!`]), { queue: false });
          cur = null;
          if (learned.size === 4) { await wait(600); await PG.ui.celebrate('piano_chords', { line: 'You know four chords! C, F, G, and A minor! You are a real piano player!' }); }
        }
      });
      $$('.chord-btn', root).forEach(b => b.onclick = async () => {
        const k = b.dataset.c, c = CHORDS[k]; cur = k; need = new Set(c.notes); kb.clear(); kb.clear('got');
        $$('.chord-btn', root).forEach(x => x.classList.toggle('on', x === b));
        $('.chord-tip', root).textContent = c.notes.map(letter).join(' + ');
        for (const x of c.notes) { kb.flash(x, 500, 'lit'); playNote(x, { v: 0.16 }); await wait(330); }
        playChord(c.notes, { v: 0.14 }); c.notes.forEach(x => kb.glow(x));
        await A.say(c.say, { queue: false });
        if (cur === k) A.say('Your turn! Press the glowing keys.', { queue: true });
      });
      PG.app.instruct('Chords! A chord is three notes played together. Tap a chord to hear it, then play it!', 'piano_chords');
    },

    /* ---------- music magic: tiny lessons ---------- */
    learn(root) {
      let step = 0, answer = null, round = 0, score = 0;
      const kb = shell(root, `<div class="lesson"><div class="lesson-dots">${'<i></i>'.repeat(6)}</div><div class="lesson-art" aria-hidden="true"></div><div class="lesson-pick"></div>
        <div class="lesson-nav"><button class="lesson-again" aria-label="Again">🔁</button><button class="lesson-next" aria-label="Next">➜</button></div></div>`, n => {
        playNote(n, { v: 0.18 });
        if (LESSONS[step].key) LESSONS[step].key(n);
      });
      const L = { root, kb, say: t => A.say(t, { queue: false }), art: h => { $('.lesson-art', root).innerHTML = h; },
        pick: (opts, f) => { const p = $('.lesson-pick', root); p.innerHTML = opts.map((o, i) => `<button data-i="${i}" style="--kc:${o.c || '#fff'}">${o.t}</button>`).join(''); $$('button', p).forEach(b => b.onclick = () => f(+b.dataset.i, b)); },
        clearPick: () => { $('.lesson-pick', root).innerHTML = ''; } };
      const LESSONS = lessons(L);
      async function show(i) {
        step = i; kb.clear(); kb.clear('got'); L.clearPick(); L.art('');
        $$('.lesson-dots i', root).forEach((d, j) => d.className = j < i ? 'done' : j === i ? 'on' : '');
        await LESSONS[i].run();
      }
      $('.lesson-next', root).onclick = () => { A.whoosh(); if (step < LESSONS.length - 1) show(step + 1); else PG.ui.celebrate('piano_learn', { line: 'You learned so much music magic! Letters, high and low, black keys, and chords!' }).then(() => menu(root)); };
      $('.lesson-again', root).onclick = () => show(step);
      show(0);
    },

    /* ---------- songs ---------- */
    songs(root) {
      done();
      const stars = PG.store.get().completed || {};
      root.innerHTML = `<div class="sub-menu"><div class="song-shelf">${SONGS.map((s, i) => `<button class="song-card" data-i="${i}" style="--c:${s.color}"><span class="song-ic">${s.icon}</span><b>${s.title}</b><span class="song-stars">${stars['piano_song_' + s.id] ? '⭐' : ''}</span><small>${'🎹'.repeat(i < 2 ? 1 : i < 4 ? 2 : 3)}</small></button>`).join('')}</div>
        <button class="piano-back" aria-label="Back to the Piano Room">↩</button></div>`;
      $('.piano-back', root).onclick = () => { A.whoosh(); menu(root); };
      $$('.song-card', root).forEach(b => b.onclick = () => { A.sparkle(); song(root, SONGS[+b.dataset.i]); });
      PG.app.instruct('Pick a song! The keys light up to show you what to play.', 'piano_songs');
    }
  };

  /* ---------- the lessons (each one short, with something to tap) ---------- */
  function lessons(L) {
    const { kb, say, art, pick } = L;
    const seq = async (notes, gap = 380) => { for (const n of notes) { kb.flash(n, gap + 120); playNote(n, { v: 0.17 }); await wait(gap); } };
    return [
      { run: async () => { art('<div class="abc-row">' + 'CDEFGAB'.split('').map(c => `<b style="--kc:${COLOR[c]}">${c}</b>`).join('') + '</div>');
          await say('Music has its own letters. There are seven: C, D, E, F, G, A, B. Then they start again!'); await seq(WHITE, 420); } },
      { run: async () => { art('<div class="hi-lo"><span>🐻</span><span>🐦</span></div>');
          await say('This side of the piano is low, like a big bear. Grr!'); await seq(['C4', 'D4', 'E4'], 450);
          await say('This side is high, like a little bird. Tweet tweet!'); await seq(['C5', 'D5', 'E5'], 450); hiLo(); } },
      { run: async () => { art('<div class="bk-groups"><span>⚫⚫</span><span>⚫⚫⚫</span></div>');
          ['C#4', 'D#4', 'C#5', 'D#5'].forEach(n => kb.glow(n)); await say('Look at the black keys! Some are in groups of two.');
          kb.clear(); ['F#4', 'G#4', 'A#4'].forEach(n => kb.glow(n)); await say('And some are in groups of three. Two, then three!');
          kb.clear(); kb.glow('C4'); kb.glow('C5'); await say('The C key is always just before the two black keys. Find a C and press it!'); },
        key: n => { if (n[0] === 'C' && n[1] !== '#') { kb.clear(); kb.flash(n, 700, 'got'); say(rand(['Yes! That is C!', 'You found C!'])); } } },
      { run: async () => { art(`<div class="abc-row small">${['C', 'E', 'G'].map(c => `<b style="--kc:${COLOR[c]}">${c}</b>`).join('<i>+</i>')}</div>`);
          await say('A chord is three notes played together. Play one, skip one, play one, skip one, play one!');
          await seq(['C4', 'E4', 'G4'], 520); ['C4', 'E4', 'G4'].forEach(n => kb.glow(n)); playChord(CHORDS.C.notes, { v: 0.16 }); await say('Together, they make the C chord!'); } },
      { run: async () => { art('<div class="hi-lo"><span>😊</span><span>😢</span></div>'); await say('Some chords sound happy, and some sound a little sad. Listen!');
          playChord(CHORDS.C.notes, { spread: 0.08 }); await wait(1400); playChord(CHORDS.Am.notes, { spread: 0.08 }); await wait(1300); happySad(); } },
      { run: async () => { art('<div class="hi-lo"><span>🕵🏾‍♀️</span></div>'); await say('Chord detective! I play a chord. You tap its name!'); detective(); } }
    ];
    // little games, three rounds each
    async function hiLo(r = 0) {
      if (r === 3) { say('Great listening!'); return; }
      const high = Math.random() < 0.5, n = high ? rand(['C5', 'D5', 'E5']) : rand(['C4', 'D4', 'E4']);
      await wait(500); say('Is it high or low?'); await wait(1300); playNote(n);
      pick([{ t: '🐻 Low', c: '#c9a27e' }, { t: '🐦 High', c: '#8fd3ff' }], async (i, b) => {
        if ((i === 1) === high) { A.sparkle(); PG.burst(b); await say(high ? 'Yes! High like a bird!' : 'Yes! Low like a bear!'); L.clearPick(); hiLo(r + 1); }
        else { playNote(n); say('Listen again!'); }
      });
    }
    async function happySad(r = 0) {
      if (r === 3) { say('You can hear the feelings in music!'); return; }
      const happy = Math.random() < 0.5, c = happy ? rand([CHORDS.C, CHORDS.F, CHORDS.G]) : CHORDS.Am;
      await wait(400); say('Happy or sad?'); await wait(1100); playChord(c.notes, { spread: 0.06 });
      pick([{ t: '😊', c: '#ffe08a' }, { t: '😢', c: '#a9d6f5' }], async (i, b) => {
        if ((i === 0) === happy) { A.sparkle(); PG.burst(b); await say(happy ? 'Yes! A happy chord!' : 'Yes! A sad chord!'); L.clearPick(); happySad(r + 1); }
        else { playChord(c.notes, { spread: 0.06 }); say('Listen again!'); }
      });
    }
    async function detective(r = 0) {
      if (r === 3) { say('You are a super chord detective!'); return; }
      const pair = rand([['C', 'G'], ['C', 'F'], ['F', 'G'], ['C', 'Am']]), k = rand(pair), c = CHORDS[k];
      await wait(500); playChord(c.notes, { spread: 0.05 }); c.notes.forEach(n => kb.flash(n, 900));
      pick(pair.map(x => ({ t: CHORDS[x].name, c: CHORDS[x].color })), async (i, b) => {
        if (pair[i] === k) { A.sparkle(); PG.burst(b); await say(`Yes! The ${c.name} chord!`); L.clearPick(); kb.clear(); detective(r + 1); }
        else { playChord(c.notes, { spread: 0.05 }); c.notes.forEach(n => kb.glow(n)); say('Look at the keys, and listen again!'); }
      });
    }
  }

  /* ---------- playing a song: the next key glows and waits for her ---------- */
  function song(root, s) {
    let i = 0, chord = null, listening = false, token = 0;
    const N = s.notes;
    const kb = shell(root, `<div class="song-head"><b>${s.icon} ${s.title}</b><span class="song-chord" aria-live="polite"></span></div>
      <div class="song-words">${N.map((x, j) => `<span data-j="${j}">${x[2].replace(/-$/, '')}</span>${/-$/.test(x[2]) ? '' : ' '}`).join('')}</div>
      <div class="piano-chips"><button data-listen>👂 Listen</button><button data-restart>🔁 Start over</button></div>`, async (n, k) => {
      if (listening) return;
      const want = N[i] && N[i][0];
      if (n === want) {
        playNote(n, { v: 0.24, len: 1.2 + N[i][1] * 0.4 });
        bubble($('.piano-screen', root), k, letter(n), COLOR[letter(n)] || '#b197fc');
        backing(N[i]); i++; mark();
        if (i >= N.length) { kb.clear(); await wait(800); await PG.ui.celebrate('piano_song_' + s.id, { line: `You played ${s.title}! Beautiful music, Princess Genesis!` }); song(root, s); }
      } else {
        playNote(n, { v: 0.09, len: 0.6 });
        const t = kb.keys[want]; if (t) { t.classList.remove('nudge'); void t.offsetWidth; t.classList.add('nudge'); }
      }
    });
    const words = $$('.song-words span', root);
    function showChord(c) {
      const el = $('.song-chord', root); if (!c) return;
      el.textContent = `${BACKNAME[c]} chord`; el.style.setProperty('--kc', BACKCOL[c]); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    }
    function backing(x) { if (x[3] && x[3] !== chord) { chord = x[3]; showChord(chord); playChord(BACK[chord], { v: 0.07, len: 2.6 }); } }
    function mark() {
      kb.clear(); words.forEach((w, j) => w.className = j < i ? 'sung' : j === i ? 'now' : '');
      const now = words[i]; if (now && now.scrollIntoView) now.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      if (N[i]) kb.glow(N[i][0]);
    }
    async function listen() {
      const my = ++token; listening = true; kb.clear(); chord = null;
      $('[data-listen]', root).classList.add('on');
      const beat = 60 / s.bpm * 1000;
      for (let j = 0; j < N.length; j++) {
        if (my !== token || !root.isConnected) return;
        const x = N[j]; words.forEach((w, q) => w.className = q < j ? 'sung' : q === j ? 'now' : '');
        backing(x); playNote(x[0], { v: 0.22, len: 0.9 + x[1] * 0.5 }); kb.flash(x[0], Math.max(220, x[1] * beat - 60), 'lit');
        await wait(x[1] * beat);
      }
      if (my !== token) return;
      listening = false; $('[data-listen]', root).classList.remove('on'); i = 0; chord = null; mark();
      A.say('Now you try! Press the glowing key.', { queue: false });
    }
    $('[data-listen]', root).onclick = () => { if (listening) { token++; listening = false; $('[data-listen]', root).classList.remove('on'); i = 0; chord = null; mark(); } else listen(); };
    $('[data-restart]', root).onclick = () => { token++; listening = false; $('[data-listen]', root).classList.remove('on'); i = 0; chord = null; mark(); };
    const prev = cleanup; cleanup = () => { token++; prev && prev(); };
    $('.piano-back', root).onclick = () => { A.whoosh(); OPEN.songs(root); };
    mark();
    PG.app.instruct(`Let's play ${s.title}! Press the key that lights up. Tap Listen to hear it first.`, 'piano_song_' + s.id);
  }

  /* lines for the narrator voice pack (tools/build_voice_lines.js) */
  PG.voiceData = PG.voiceData || {};
  PG.voiceData.piano = {
    lines() {
      const out = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C sharp', 'D sharp', 'F sharp', 'G sharp', 'B flat', 'Your turn! Press the glowing keys.', 'Now you try! Press the glowing key.'];
      Object.values(CHORDS).forEach(c => { out.push(c.say); [`Yay! You played the ${c.name} chord!`, `Wow! That is the ${c.name} chord!`, `You did it! ${c.name} chord!`, `Yes! The ${c.name} chord!`].forEach(t => out.push(t)); });
      SONGS.forEach(s => { out.push(`Let's play ${s.title}! Press the key that lights up. Tap Listen to hear it first.`, `You played ${s.title}! Beautiful music, Princess Genesis!`); });
      return out;
    }
  };
})();
