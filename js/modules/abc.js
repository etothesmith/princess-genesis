/* MODULE 3 — LETTER & PHONICS GARDEN: "Sparkle ABCs"
   (a) Sound Match: drag the letter to the picture that starts with its sound (2–3 cards by level)
   (b) Star Tracing: shapes, A–Z and 1–5 on forgiving star-trails; play a session or pick any letter
   (c) Word Builder: drag letters into the treasure chest (3-letter words, then 4-letter words)
   Levels rise 1 → 3 each time an activity is finished (PG.store.level). */
(function () {
  const { $, $$, wait, shuffle, pick } = PG.ui;
  const A = PG.audio;
  let alive = true;

  PG.PHONICS = PG.content.list('games.phonics');   // data/games.json
  // Level 1 sticks to the friendliest letters
  const EASY = PG.content.list('games.easyLetters');

  PG.modules.abc = {
    render(root) { alive = true; menu(root); },
    leave() { alive = false; }
  };

  function menu(root) {
    root.setAttribute('style', PG.sceneBg('garden'));
    root.classList.add('scene-garden');
    root.innerHTML = `<div class="sub-menu">
      <div class="sub-hero">${PG.char('idle_wave', { cls: 'genesis-lg bob' })}</div>
      <div class="sub-grid six">
        <button class="sub-btn" data-a="sounds" style="--c:var(--mint)" aria-label="Letter sounds"><span>🅱️</span><small>${PG.prop('butterfly', '🦋')}</small>${PG.levelBadge('abc_sounds')}</button>
        <button class="sub-btn" data-a="trace" style="--c:var(--lav)" aria-label="Star tracing"><span>✍️</span><small>${PG.prop('star', '⭐')}</small>${PG.levelBadge('abc_trace')}</button>
        <button class="sub-btn" data-a="words" style="--c:var(--butter)" aria-label="Word builder"><span>${PG.prop('chest', '🧰')}</span><small>${PG.prop('kitty', '🐱')}</small>${PG.levelBadge('abc_words')}</button>
        ${PG.learn.buttons(PG.learn.ABC_GAMES)}
      </div></div>`;
    const go = { sounds: soundMatch, trace: tracePicker, words: wordBuilder, ...PG.learn.routes(PG.learn.ABC_GAMES, () => alive, () => menu(root)) };
    $$('.sub-btn', root).forEach(b => b.onclick = () => { A.sparkle(); PG.burst(b); go[b.dataset.a](root); });
    PG.app.instruct("Welcome to the Letter Garden! Tap the butterfly to hear letter sounds, the star to trace letters, or the treasure chest to build words! There are more letter games below!", 'abc_menu');
  }

  /* ---------------- (a) SOUND MATCH ---------------- */
  async function soundMatch(root) {
    const lvl = PG.level('abc_sounds');
    const pool = lvl === 1 ? PG.PHONICS.filter(p => EASY.includes(p.L)) : PG.PHONICS;
    const rounds = shuffle(pool).slice(0, lvl === 3 ? 5 : 4);
    for (let r = 0; r < rounds.length && alive; r++) await soundRound(root, rounds[r], r, rounds.length, lvl);
    if (!alive) return;
    await PG.ui.celebrate('abc_sounds', { line: 'You know your letter sounds!' });
    alive && menu(root);
  }
  function soundRound(root, p, r, total, lvl) {
    return new Promise(async res => {
      const others = shuffle(PG.PHONICS.filter(x => x.L !== p.L && x.s !== p.s)).slice(0, lvl === 1 ? 1 : 2);
      const all = [[p.w, p.e], [p.w2, p.e2], ...(p.more || [])], one = pick(all), right = { w: one[0], e: one[1] };
      const cards = shuffle([{ ...right, ok: true }, ...others.map(o => ({ w: o.w, e: o.e, s: o.s, ok: false }))]);
      root.innerHTML = `<div class="activity">
        ${progress(r, total)}
        <div class="act-hero">${PG.char('thinking', { cls: 'genesis-md bob' })}</div>
        <button class="letter-tile big drag" aria-label="Letter ${p.L}">${p.L}</button>
        <div class="pic-row ${cards.length > 2 ? 'three' : ''}">${cards.map((c, i) => `<button class="pic-card drop" data-i="${i}" aria-label="${c.w}"><span class="emoji">${c.e}</span></button>`).join('')}</div>
      </div>`;
      const tile = $('.letter-tile', root), targets = $$('.pic-card', root);
      const correctEl = targets[cards.findIndex(c => c.ok)];
      const tries = PG.ui.tries();
      const instr = `${p.L} says ${p.s}! ${p.L} is for ${p.w}${p.w2 !== p.w ? ' and ' + p.w2 : ''}! Which picture starts with ${p.s}? Drag the letter to it!`;
      PG.app.setInstruction(instr, `abc_sound_${p.L}`);
      A.say(instr, { id: `abc_sound_${p.L}` });
      let done = false;
      const choose = async (el) => {
        if (done) return false;
        const c = cards[+el.dataset.i];
        if (!c.ok) { tries.miss(el, `Ooh, that's a ${c.w}! ${c.w} starts with ${c.s}. Let's find the one that says ${p.s}!`, correctEl); return false; }
        done = true; el.classList.add('correct'); PG.burst(el, 14); A.chime();
        tile.classList.add('hidden'); el.insertAdjacentHTML('beforeend', `<span class="letter-badge">${p.L}</span>`);
        PG.setPose($('.act-hero', root), 'celebrate', { cls: 'genesis-md bob' });
        await A.say(`Yes! ${p.L}, ${p.s}, ${c.w}! Great job!`);
        res(); return true;
      };
      PG.ui.makeDraggable(tile, { targets: () => targets, onDrop: choose, onTap: () => { A.xylo('C6'); A.say(`${p.L} says ${p.s}!`); } });
      targets.forEach(t => t.onclick = () => choose(t));
    });
  }

  /* ---------------- (b) STAR TRACING ---------------- */
  const arc = (cx, cy, r, a0, a1) => { const p = [], st = a1 > a0 ? 15 : -15; for (let a = a0; st > 0 ? a <= a1 : a >= a1; a += st) p.push([cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]); return p; };
  const circle = arc(50, 50, 36, -90, 270);
  const S = (name, strokes) => ({ name, strokes });
  const SHAPES = {
    line: S('a straight line', [[[50, 12], [50, 88]]]),
    circle: S('a circle', [circle]),
    zigzag: S('a zig zag', [[[14, 30], [32, 70], [50, 30], [68, 70], [86, 30]]]),
    A: S('the letter A', [[[50, 10], [20, 88]], [[50, 10], [80, 88]], [[32, 60], [68, 60]]]),
    B: S('the letter B', [[[30, 12], [30, 88]], [[30, 12], [52, 12], ...arc(52, 31, 19, -90, 90), [30, 50]], [[30, 50], [55, 50], ...arc(55, 69, 19, -90, 90), [30, 88]]]),
    C: S('the letter C', [arc(54, 50, 36, -45, -315)]),
    D: S('the letter D', [[[30, 12], [30, 88]], arc(30, 50, 38, -90, 90)]),
    E: S('the letter E', [[[70, 12], [30, 12], [30, 88], [70, 88]], [[30, 50], [62, 50]]]),
    F: S('the letter F', [[[70, 12], [30, 12], [30, 88]], [[30, 50], [62, 50]]]),
    G: S('the letter G', [[...arc(54, 50, 36, -40, -360), [62, 50]]]),
    H: S('the letter H', [[[28, 12], [28, 88]], [[72, 12], [72, 88]], [[28, 50], [72, 50]]]),
    I: S('the letter I', [[[50, 12], [50, 88]], [[30, 12], [70, 12]], [[30, 88], [70, 88]]]),
    J: S('the letter J', [[[40, 12], [80, 12]], [[66, 12], [66, 66], ...arc(48, 66, 18, 0, 180)]]),
    K: S('the letter K', [[[30, 12], [30, 88]], [[72, 12], [30, 56]], [[44, 44], [74, 88]]]),
    L: S('the letter L', [[[32, 12], [32, 88]], [[32, 88], [72, 88]]]),
    M: S('the letter M', [[[22, 88], [22, 12], [50, 60], [78, 12], [78, 88]]]),
    N: S('the letter N', [[[28, 88], [28, 12], [72, 88], [72, 12]]]),
    O: S('the letter O', [circle]),
    P: S('the letter P', [[[30, 88], [30, 12]], [[30, 12], [52, 12], ...arc(52, 32, 20, -90, 90), [30, 52]]]),
    Q: S('the letter Q', [circle, [[58, 66], [82, 90]]]),
    R: S('the letter R', [[[30, 88], [30, 12]], [[30, 12], [52, 12], ...arc(52, 32, 20, -90, 90), [30, 52]], [[48, 52], [74, 88]]]),
    S: S('the letter S', [[...arc(50, 31, 19, -20, -270), ...arc(50, 69, 19, -90, 160)]]),
    T: S('the letter T', [[[20, 14], [80, 14]], [[50, 14], [50, 88]]]),
    U: S('the letter U', [[[28, 12], [28, 60], ...arc(50, 60, 22, 180, 0), [72, 12]]]),
    V: S('the letter V', [[[20, 12], [50, 88]], [[50, 88], [80, 12]]]),
    W: S('the letter W', [[[16, 12], [32, 88], [50, 40], [68, 88], [84, 12]]]),
    X: S('the letter X', [[[24, 12], [76, 88]], [[76, 12], [24, 88]]]),
    Y: S('the letter Y', [[[24, 12], [50, 48]], [[76, 12], [50, 48]], [[50, 48], [50, 88]]]),
    Z: S('the letter Z', [[[24, 12], [76, 12], [24, 88], [76, 88]]]),
    '1': S('the number one', [[[38, 26], [52, 12], [52, 88]]]),
    '2': S('the number two', [[...arc(50, 32, 20, -170, 30), [26, 88], [76, 88]]]),
    '3': S('the number three', [[...arc(48, 31, 19, -150, 90), ...arc(48, 69, 19, -90, 150)]]),
    '4': S('the number four', [[[60, 88], [60, 12], [24, 64], [80, 64]]]),
    '5': S('the number five', [[[72, 12], [34, 12], [31, 47], ...arc(48, 64, 24, -135, 150)]])
  };
  /* little letters and the rest of the numbers */
  const HIN = { a: [[...arc(48, 64, 22, -30, -330)], [[70, 42], [70, 88]]], b: [[[30, 10], [30, 88]], arc(30, 65, 23, -90, 90).map(([x, y]) => [x + (x - 30) * .7, y])], c: [arc(54, 64, 24, -45, -315)], d: [[...arc(46, 65, 22, -30, -330)], [[68, 10], [68, 88]]], e: [[[28, 64], [74, 64], ...arc(51, 64, 23, 0, -310)]], f: [[...arc(60, 28, 16, -30, -180), [44, 88]], [[28, 44], [64, 44]]], g: [[...arc(48, 48, 21, -30, -330)], [[69, 28], [69, 74], ...arc(50, 74, 19, 0, 160)]], h: [[[30, 10], [30, 88]], [[30, 58], ...arc(50, 58, 20, 180, 360), [70, 88]]], i: [[[50, 42], [50, 88]], [[50, 20], [50, 25]]], j: [[[58, 36], [58, 78], ...arc(42, 78, 16, 0, 150)], [[58, 14], [58, 19]]], k: [[[32, 10], [32, 88]], [[68, 42], [32, 66]], [[44, 60], [70, 88]]], l: [[[50, 10], [50, 88]]], m: [[[18, 42], [18, 88]], [[18, 56], ...arc(34, 56, 16, 180, 360), [50, 88]], [[50, 56], ...arc(66, 56, 16, 180, 360), [82, 88]]], n: [[[30, 42], [30, 88]], [[30, 60], ...arc(50, 60, 20, 180, 360), [70, 88]]], o: [arc(50, 64, 24, -90, 270)], p: [[[32, 28], [32, 94]], arc(32, 50, 21, -90, 90).map(([x, y]) => [x + (x - 32) * .8, y])], q: [[...arc(46, 50, 21, -30, -330)], [[67, 28], [67, 94]]], r: [[[36, 42], [36, 88]], [[36, 62], ...arc(54, 60, 18, 180, 310)]], s: [[...arc(50, 53, 13, -20, -270), ...arc(50, 77, 12, -90, 160)]], t: [[[48, 18], [48, 76], ...arc(60, 76, 12, 180, 60)], [[30, 42], [68, 42]]], u: [[[30, 42], [30, 68], ...arc(49, 68, 19, 180, 0)], [[68, 42], [68, 88]]], v: [[[28, 42], [50, 88]], [[50, 88], [72, 42]]], w: [[[18, 42], [34, 88], [50, 52], [66, 88], [82, 42]]], x: [[[30, 42], [70, 88]], [[70, 42], [30, 88]]], y: [[[30, 34], [50, 66]], [[72, 34], [38, 94]]], z: [[[30, 42], [70, 42], [30, 88], [70, 88]]] };
  Object.entries(HIN).forEach(([k, s]) => { SHAPES[k] = S('little ' + k, s); });
  Object.assign(SHAPES, { '0': S('the number zero', [arc(0, 0, 1, -90, 270).map(([x, y]) => [50 + x * 26, 50 + y * 38])]), '6': S('the number six', [[[64, 14], [44, 34], [31, 60], ...arc(51, 66, 21, 200, -160)]]), '7': S('the number seven', [[[26, 14], [74, 14], [42, 88]]]), '8': S('the number eight', [[...arc(50, 31, 18, 90, -270), ...arc(50, 69, 20, -90, 270)]]), '9': S('the number nine', [[...arc(48, 34, 20, -10, -350)], [[69, 30], [66, 60], [54, 88]]]), '10': S('the number ten', [[[14, 28], [26, 14], [26, 86]], arc(0, 0, 1, -90, 270).map(([x, y]) => [64 + x * 22, 50 + y * 36])]) });
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  function densify(stroke) {
    const out = [];
    for (let i = 0; i < stroke.length - 1; i++) {
      const [x0, y0] = stroke[i], [x1, y1] = stroke[i + 1]; const d = Math.hypot(x1 - x0, y1 - y0); const n = Math.max(1, Math.round(d / 5));
      for (let k = 0; k < n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
    }
    out.push(stroke[stroke.length - 1]); return out;
  }

  function tracePicker(root) {
    root.innerHTML = `<div class="activity trace-pick">
      <button class="play-session" aria-label="Play tracing">▶<small>✍️</small></button>
      <div class="letter-grid">${[...LETTERS, ...LETTERS.map(x => x.toLowerCase()), ...'0123456789'.split(''), '10'].map(k => `<button class="lg-btn ${PG.store.get().completed['trace_' + k] ? 'done' : ''}" data-k="${k}" aria-label="Trace ${k}">${k}</button>`).join('')}
        <button class="lg-btn shape" data-k="circle" aria-label="Trace a circle">◯</button><button class="lg-btn shape" data-k="zigzag" aria-label="Trace a zigzag">〰️</button></div>
    </div>`;
    $('.play-session', root).onclick = () => { A.sparkle(); tracing(root); };
    $$('.lg-btn', root).forEach(b => b.onclick = async () => {
      A.xylo('E6'); const k = b.dataset.k;
      await traceRound(root, k, 0, 1);
      if (!alive) return;
      PG.store.complete('trace_' + k);
      A.fanfare(); PG.ui.confetti(50);
      tracePicker(root);
    });
    PG.app.instruct('Tap the big play button to trace with me, or pick any letter or number to trace!', 'abc_trace_pick');
  }

  async function tracing(root) {
    const lvl = PG.level('abc_trace');
    const keys = lvl === 1 ? ['line', 'circle', ...shuffle(['L', 'T', 'I', 'V', 'O']).slice(0, 2)]
      : lvl === 2 ? shuffle(['A', 'E', 'F', 'H', 'K', 'M', 'N', 'W', 'X', 'Y', 'Z', '1', '4', '7', 'i', 'l', 't', 'v', 'x', 'z']).slice(0, 4)
        : shuffle(['B', 'C', 'D', 'G', 'J', 'P', 'Q', 'R', 'S', 'U', '2', '3', '5', '6', '8', '9', '0', 'a', 'b', 'c', 'd', 'e', 'g', 'h', 'm', 'n', 'o', 'p', 's', 'u']).slice(0, 4);
    for (let r = 0; r < keys.length && alive; r++) await traceRound(root, keys[r], r, keys.length);
    if (!alive) return;
    await PG.ui.celebrate('abc_trace', { line: 'Your tracing made the whole garden sparkle!' });
    alive && menu(root);
  }
  function traceRound(root, key, r, total) {
    return new Promise(res => {
      const shape = SHAPES[key];
      root.innerHTML = `<div class="activity trace-act">
        ${progress(r, total)}
        <div class="act-hero small">${PG.char('idle_wave', { cls: 'genesis-sm bob' })}</div>
        <div class="trace-box"><svg class="trace-guide" viewBox="0 0 100 100"></svg><canvas class="trace-canvas"></canvas><span class="start-dot"></span></div>
      </div>`;
      const box = $('.trace-box', root), svg = $('.trace-guide', root), cv = $('.trace-canvas', root), dot = $('.start-dot', root);
      svg.innerHTML = shape.strokes.map(s => `<polyline points="${s.map(p => p.join(',')).join(' ')}" class="guide-line"/>`).join('') +
        shape.strokes.map(s => densify(s).filter((_, i) => i % 3 === 0).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.6" class="guide-star"/>`).join('')).join('');
      const pts = shape.strokes.map(s => densify(s).map(p => ({ x: p[0], y: p[1], hit: false })));
      const all = pts.flat();
      const size = box.clientWidth; const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = size * dpr; cv.height = size * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr);
      const toPx = v => v / 100 * size;
      const placeDot = () => {
        const s = pts.find(st => st.some(p => !p.hit));
        if (!s) { dot.classList.add('hidden'); return; }
        const p0 = s.find(p => !p.hit) || s[0];
        dot.style.left = toPx(p0.x) + 'px'; dot.style.top = toPx(p0.y) + 'px';
      };
      placeDot();
      const ph = PG.PHONICS.find(x => x.L === key.toUpperCase());
      const instr = `Let's trace ${shape.name}! Put your finger on the glowing dot and follow the stars!`;
      PG.app.setInstruction(instr, `abc_trace_${key}`); A.say(instr, { id: `abc_trace_${key}` });

      let down = false, last = null, finished = false, noteI = 0;
      const notes = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'];
      const pos = e => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width * 100, y: (e.clientY - b.top) / b.height * 100 }; };
      cv.style.touchAction = 'none';
      cv.addEventListener('pointerdown', e => { down = true; cv.setPointerCapture(e.pointerId); last = pos(e); mark(last); });
      cv.addEventListener('pointermove', e => { if (!down) return; const p = pos(e); draw(last, p); last = p; mark(p); });
      const up = () => { down = false; last = null; };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      function draw(a, b) {
        c.lineCap = 'round'; c.strokeStyle = 'rgba(247,215,116,.9)'; c.lineWidth = size * 0.07;
        c.shadowColor = '#FFF3B0'; c.shadowBlur = 16;
        c.beginPath(); c.moveTo(toPx(a.x), toPx(a.y)); c.lineTo(toPx(b.x), toPx(b.y)); c.stroke();
      }
      function mark(p) {
        let newHits = 0;
        all.forEach(q => { if (!q.hit && Math.hypot(q.x - p.x, q.y - p.y) < 11) { q.hit = true; newHits++; bloom(q); } });
        if (newHits) { if (Math.random() < 0.5) A.xylo(notes[noteI++ % notes.length], 0, 0.18); placeDot(); }
        const ratio = all.filter(q => q.hit).length / all.length;
        if (!finished && ratio > 0.85) { finished = true; complete(); }
      }
      function bloom(q) {
        if (Math.random() > 0.35) return;
        const s = document.createElement('span'); s.className = 'bloom'; s.textContent = pick(['🌸', '✨', '🌼', '⭐']);
        s.style.left = toPx(q.x) + 'px'; s.style.top = toPx(q.y) + 'px'; box.appendChild(s); setTimeout(() => s.remove(), 1400);
      }
      async function complete() {
        dot.classList.add('hidden'); svg.classList.add('done'); A.fanfare(); PG.burst(box, 18);
        PG.setPose($('.act-hero', root), 'celebrate', { cls: 'genesis-sm bob' });
        await A.say(`Wow! You traced ${shape.name}!` + (ph ? ` ${ph.L} says ${ph.s}, like ${ph.w}!` : ' Magic sparkles everywhere!'));
        res();
      }
      setTimeout(() => { if (alive && !finished && box.isConnected && !all.some(q => q.hit)) A.say('Touch the glowing dot to start!', { id: 'abc_trace_nudge' }); }, 9000);
    });
  }
  PG.TRACE_SHAPES = SHAPES;

  /* ---------------- (c) WORD BUILDER ---------------- */
  const WORDS3 = PG.content.list('games.words3');
  const WORDS4 = PG.content.list('games.words4'), WORDS5 = PG.content.list('games.words5');
  Object.defineProperty(PG, 'WORDS', { get: () => [...WORDS3, ...WORDS4, ...WORDS5], configurable: true });
  async function wordBuilder(root) {
    const lvl = PG.level('abc_words'), big = PG.store.get().completed.abc_words >= 4;
    const list = big ? [pick(WORDS4), ...shuffle(WORDS5).slice(0, 2)] : lvl === 1 ? shuffle(WORDS3).slice(0, 3) : lvl === 2 ? [...shuffle(WORDS3).slice(0, 2), pick(WORDS4)] : [pick(WORDS3), ...shuffle(WORDS4).slice(0, 2)];
    for (let r = 0; r < list.length && alive; r++) await wordRound(root, list[r], r, list.length, lvl);
    if (!alive) return;
    await PG.ui.celebrate('abc_words', { line: 'You are a super word builder!' });
    alive && menu(root);
  }
  function wordRound(root, item, r, total, lvl) {
    return new Promise(res => {
      const letters = item.w.split('');
      // level 3 adds one gentle extra letter to choose from
      const extra = lvl === 3 ? [pick('AEIOU'.split('').filter(x => !letters.includes(x)))] : [];
      const tiles = shuffle([...letters, ...extra].map((L, i) => ({ L, i })));
      root.innerHTML = `<div class="activity">
        ${progress(r, total)}
        <div class="word-pic"><span class="emoji">${item.e}</span></div>
        <div class="chest-wrap">
          <div class="chest drop">${PG.prop('chest', '🧰', 'chest-img')}</div>
          <div class="slots">${letters.map((L, i) => `<span class="slot" data-i="${i}">${L}</span>`).join('')}</div>
        </div>
        <div class="tile-row">${tiles.map((t, k) => `<button class="letter-tile drag" data-k="${k}" aria-label="Letter ${t.L}">${t.L}</button>`).join('')}</div>
        <div class="act-hero small">${PG.char('thinking', { cls: 'genesis-sm bob' })}</div>
      </div>`;
      const chest = $('.chest', root), slots = $$('.slot', root), tileEls = $$('.letter-tile', root);
      let next = 0; const tries = PG.ui.tries();
      const word = item.w.toLowerCase();
      const spell = letters.join(', ');
      const instr = `Let's spell ${word}! ${spell}. Drag the letters into the treasure chest! First, find ${letters[0]}!`;
      PG.app.setInstruction(instr, `abc_word_${item.w}`); A.say(instr, { id: `abc_word_${item.w}` });
      const correctTile = () => tileEls.find(el => !el.classList.contains('used') && tiles[+el.dataset.k].L === letters[next]);
      const place = async (el) => {
        const t = tiles[+el.dataset.k];
        if (t.L !== letters[next]) {
          tries.miss(el, `That's ${t.L}! We need ${letters[next]} next. ${letters[next]}, like in ${word}!`, correctTile());
          return false;
        }
        tries.reset(); $$('.glow-hint', root).forEach(x => x.classList.remove('glow-hint'));
        el.classList.add('used'); el.style.transform = '';
        slots[next].classList.add('filled'); PG.burst(slots[next], 6); A.xylo(['C5', 'E5', 'G5', 'C6'][next % 4], 0, 0.3);
        A.say(t.L); next++;
        if (next === letters.length) {
          chest.classList.add('open'); A.fanfare(); PG.burst(chest, 20);
          PG.setPose($('.act-hero', root), 'celebrate', { cls: 'genesis-sm bob' });
          await wait(500);
          await A.say(`${spell}. ${word}! You spelled ${word}!`);
          res();
        } else {
          const want = next;
          setTimeout(() => { if (next === want && next < letters.length && alive) A.say(`Now find ${letters[want]}!`, { queue: false }); }, 500);
        }
        return true;
      };
      tileEls.forEach(el => PG.ui.makeDraggable(el, { targets: () => [chest], onDrop: () => place(el), onTap: () => place(el) }));
    });
  }

  function progress(r, total) {
    return `<div class="round-dots">${Array.from({ length: total }, (_, i) => `<span class="${i < r ? 'done' : i === r ? 'on' : ''}">⭐</span>`).join('')}</div>`;
  }
  PG.progressDots = progress;
})();
