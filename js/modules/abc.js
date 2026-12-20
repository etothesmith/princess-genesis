/* MODULE 3 — LETTER & PHONICS GARDEN: "Sparkle ABCs"
   (a) Sound Match: drag the letter to the picture that starts with its sound
   (b) Star Tracing: forgiving finger tracing along glowing star-trails
   (c) Word Builder: drag letters into the treasure chest to spell CAT, SUN, DOG, STAR, SING */
(function () {
  const { $, $$, wait, shuffle, pick } = PG.ui;
  const A = PG.audio;
  let alive = true;

  PG.PHONICS = [
    { L: 'A', s: 'ah', w: 'apple', e: '🍎', w2: 'ant', e2: '🐜' },
    { L: 'B', s: 'buh', w: 'butterfly', e: '🦋', w2: 'bear', e2: '🐻' },
    { L: 'C', s: 'kuh', w: 'cat', e: '🐱', w2: 'cupcake', e2: '🧁' },
    { L: 'D', s: 'duh', w: 'dog', e: '🐶', w2: 'drum', e2: '🥁' },
    { L: 'F', s: 'fff', w: 'flower', e: '🌸', w2: 'fish', e2: '🐟' },
    { L: 'G', s: 'guh', w: 'gem', e: '💎', w2: 'grapes', e2: '🍇' },
    { L: 'H', s: 'hhh', w: 'heart', e: '💜', w2: 'hat', e2: '🎩' },
    { L: 'M', s: 'mmm', w: 'moon', e: '🌙', w2: 'mouse', e2: '🐭' },
    { L: 'P', s: 'puh', w: 'pig', e: '🐷', w2: 'pizza', e2: '🍕' },
    { L: 'S', s: 'sss', w: 'star', e: '⭐', w2: 'sun', e2: '☀️' },
    { L: 'T', s: 'tuh', w: 'tiger', e: '🐯', w2: 'teapot', e2: '🫖' },
    { L: 'R', s: 'rrr', w: 'rainbow', e: '🌈', w2: 'rabbit', e2: '🐰' }
  ];

  PG.modules.abc = {
    render(root) { alive = true; menu(root); },
    leave() { alive = false; }
  };

  function menu(root) {
    root.setAttribute('style', PG.sceneBg('garden'));
    root.classList.add('scene-garden');
    root.innerHTML = `<div class="sub-menu">
      <div class="sub-hero">${PG.char('idle_wave', { cls: 'genesis-lg bob' })}</div>
      <div class="sub-grid">
        <button class="sub-btn" data-a="sounds" style="--c:var(--mint)" aria-label="Letter sounds"><span>🅱️</span><small>🦋</small></button>
        <button class="sub-btn" data-a="trace" style="--c:var(--lav)" aria-label="Star tracing"><span>✍️</span><small>⭐</small></button>
        <button class="sub-btn" data-a="words" style="--c:var(--butter)" aria-label="Word builder"><span>🧰</span><small>🐱</small></button>
      </div></div>`;
    const go = { sounds: soundMatch, trace: tracing, words: wordBuilder };
    $$('.sub-btn', root).forEach(b => b.onclick = () => { A.sparkle(); PG.burst(b); go[b.dataset.a](root); });
    PG.app.instruct("Welcome to the Letter Garden! Tap the butterfly to hear letter sounds, the star to trace letters, or the treasure chest to build words!", 'abc_menu');
  }

  /* ---------------- (a) SOUND MATCH ---------------- */
  async function soundMatch(root) {
    const rounds = shuffle(PG.PHONICS).slice(0, 4);
    for (let r = 0; r < rounds.length && alive; r++) {
      await soundRound(root, rounds[r], r, rounds.length);
    }
    if (!alive) return;
    await PG.ui.celebrate('abc_sounds', { line: 'You know your letter sounds!' });
    alive && menu(root);
  }
  function soundRound(root, p, r, total) {
    return new Promise(async res => {
      const other = pick(PG.PHONICS.filter(x => x.L !== p.L));
      const useAlt = Math.random() < 0.5;
      const right = { w: useAlt ? p.w2 : p.w, e: useAlt ? p.e2 : p.e };
      const wrong = { w: other.w, e: other.e, L: other.L };
      const cards = shuffle([{ ...right, ok: true }, { ...wrong, ok: false }]);
      root.innerHTML = `<div class="activity">
        ${progress(r, total)}
        <div class="act-hero">${PG.char('thinking', { cls: 'genesis-md bob' })}</div>
        <button class="letter-tile big drag" aria-label="Letter ${p.L}">${p.L}</button>
        <div class="pic-row">${cards.map((c, i) => `<button class="pic-card drop" data-i="${i}" aria-label="${c.w}"><span class="emoji">${c.e}</span></button>`).join('')}</div>
      </div>`;
      const tile = $('.letter-tile', root), targets = $$('.pic-card', root);
      const correctEl = targets[cards.findIndex(c => c.ok)];
      const tries = PG.ui.tries();
      const instr = `${p.L} says ${p.s}! ${p.L} is for ${p.w} and ${p.w2}! Which picture starts with ${p.s}? Drag the letter to it!`;
      PG.app.setInstruction(instr, `abc_sound_${p.L}`);
      A.say(instr, { id: `abc_sound_${p.L}` });
      let done = false;
      const choose = async (el) => {
        if (done) return false;
        const c = cards[+el.dataset.i];
        if (!c.ok) { tries.miss(el, `Ooh, that's a ${c.w}! ${c.w} starts with ${PG.PHONICS.find(x => x.L === wrong.L).s}. Let's find the one that says ${p.s}!`, correctEl); return false; }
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
  // strokes in a 0-100 box; arcs written as point lists
  const circlePts = (cx, cy, r, a0 = -90, a1 = 270) => { const p = []; for (let a = a0; a <= a1; a += 15) p.push([cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]); return p; };
  const SHAPES = {
    line: { name: 'a straight line', strokes: [[[50, 12], [50, 88]]] },
    circle: { name: 'a circle', strokes: [circlePts(50, 50, 36)] },
    L: { name: 'the letter L', strokes: [[[32, 12], [32, 88]], [[32, 88], [72, 88]]] },
    T: { name: 'the letter T', strokes: [[[20, 14], [80, 14]], [[50, 14], [50, 88]]] },
    I: { name: 'the letter I', strokes: [[[50, 12], [50, 88]], [[30, 12], [70, 12]], [[30, 88], [70, 88]]] },
    V: { name: 'the letter V', strokes: [[[20, 12], [50, 88]], [[50, 88], [80, 12]]] },
    A: { name: 'the letter A', strokes: [[[50, 10], [20, 88]], [[50, 10], [80, 88]], [[32, 60], [68, 60]]] },
    O: { name: 'the letter O', strokes: [circlePts(50, 50, 36)] },
    H: { name: 'the letter H', strokes: [[[28, 12], [28, 88]], [[72, 12], [72, 88]], [[28, 50], [72, 50]]] }
  };
  function densify(stroke) {
    const out = [];
    for (let i = 0; i < stroke.length - 1; i++) {
      const [x0, y0] = stroke[i], [x1, y1] = stroke[i + 1]; const d = Math.hypot(x1 - x0, y1 - y0); const n = Math.max(1, Math.round(d / 5));
      for (let k = 0; k < n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
    }
    out.push(stroke[stroke.length - 1]); return out;
  }

  async function tracing(root) {
    const keys = ['line', 'circle', ...shuffle(['L', 'T', 'I', 'V', 'A', 'H']).slice(0, 2)];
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
        await A.say(`Wow! You traced ${shape.name}! Magic sparkles everywhere!`);
        res();
      }
      // gentle nudge if idle
      setTimeout(() => { if (alive && !finished && box.isConnected && !all.some(q => q.hit)) A.say('Touch the glowing dot to start!', { id: 'abc_trace_nudge' }); }, 9000);
    });
  }

  /* ---------------- (c) WORD BUILDER ---------------- */
  const WORDS = [
    { w: 'CAT', e: '🐱' }, { w: 'SUN', e: '☀️' }, { w: 'DOG', e: '🐶' }, { w: 'STAR', e: '⭐' }, { w: 'SING', e: '🎤' }
  ];
  async function wordBuilder(root) {
    const list = [...shuffle(WORDS.filter(x => x.w.length === 3)).slice(0, 2), pick(WORDS.filter(x => x.w.length === 4))];
    for (let r = 0; r < list.length && alive; r++) await wordRound(root, list[r], r, list.length);
    if (!alive) return;
    await PG.ui.celebrate('abc_words', { line: 'You are a super word builder!' });
    alive && menu(root);
  }
  function wordRound(root, item, r, total) {
    return new Promise(res => {
      const letters = item.w.split('');
      const tiles = shuffle(letters.map((L, i) => ({ L, i })));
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
          setTimeout(() => A.say(`Now find ${letters[next]}!`, { queue: false }), 500);
        }
        return true;
      };
      tileEls.forEach(el => PG.ui.makeDraggable(el, {
        targets: () => [chest], onDrop: () => place(el),
        onTap: () => place(el) // tapping also works for little fingers
      }));
    });
  }

  function progress(r, total) {
    return `<div class="round-dots">${Array.from({ length: total }, (_, i) => `<span class="${i < r ? 'done' : i === r ? 'on' : ''}">⭐</span>`).join('')}</div>`;
  }
  PG.progressDots = progress;
})();
