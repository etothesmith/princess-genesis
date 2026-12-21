/* MODULE 4 — ROYAL COUNTING & SHAPES CASTLE: "Count & Sort"
   Counting 1–10 into the royal basket, shape silhouettes, color baskets, AB pattern play */
(function () {
  const { $, $$, wait, shuffle, pick } = PG.ui;
  const A = PG.audio;
  let alive = true;
  const NUM = ['zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  const COUNT_NOTES = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6'];

  PG.modules.count = {
    render(root) { alive = true; menu(root); },
    leave() { alive = false; }
  };

  function menu(root) {
    root.setAttribute('style', PG.sceneBg('counting'));
    root.classList.add('scene-count');
    root.innerHTML = `<div class="sub-menu">
      <div class="sub-hero">${PG.char('idle_wave', { cls: 'genesis-lg bob' })}</div>
      <div class="sub-grid six">
        <button class="sub-btn" data-a="count" style="--c:var(--sky)" aria-label="Counting"><span>${PG.prop('basket', '🧺')}</span><small>${PG.prop('gem', '💎')}</small>${PG.levelBadge('count_counting')}</button>
        <button class="sub-btn" data-a="numbers" style="--c:var(--butter)" aria-label="Find the number"><span>🔢</span><small>${PG.prop('star', '✨')}</small>${PG.levelBadge('count_numbers')}</button>
        <button class="sub-btn" data-a="shapes" style="--c:var(--lav)" aria-label="Shapes"><span>🔺</span><small>⭕</small>${PG.levelBadge('count_shapes')}</button>
        <button class="sub-btn" data-a="colors" style="--c:var(--peach)" aria-label="Colors"><span>🎨</span><small>${PG.prop('flower', '🍎')}</small>${PG.levelBadge('count_colors')}</button>
        <button class="sub-btn" data-a="pattern" style="--c:var(--mint)" aria-label="Patterns"><span>${PG.prop('star', '⭐')}</span><small>${PG.prop('heart', '💜')}</small>${PG.levelBadge('count_patterns')}</button>
        <button class="sub-btn" data-a="memory" style="--c:var(--pink)" aria-label="Memory match"><span>🃏</span><small>${PG.prop('bunny', '🐰')}</small>${PG.levelBadge('count_memory')}</button>
      </div></div>`;
    const go = { count: counting, numbers, shapes, colors, pattern, memory };
    $$('.sub-btn', root).forEach(b => b.onclick = () => { A.sparkle(); PG.burst(b); go[b.dataset.a](root); });
    PG.app.instruct('Welcome to the Counting Castle! Tap the basket to count, the numbers to find a number, the triangle for shapes, the paint for colors, the star and heart for patterns, or the cards to play memory!', 'count_menu');
  }

  /* ---------------- COUNTING 1–10 ---------------- */
  const THINGS = [{ k: 'gem', e: '💎', n: 'gems' }, { k: 'cupcake', e: '🧁', n: 'cupcakes' }, { k: 'star', e: '⭐', n: 'stars' }, { k: 'flower', e: '🌸', n: 'flowers' }];
  async function counting(root) {
    const lvl = PG.level('count_counting');
    const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const targets = lvl === 1 ? [R(1, 3), R(3, 4), R(4, 5)] : lvl === 2 ? [R(3, 5), R(5, 7), R(6, 8)] : [R(5, 7), R(7, 9), 10];
    const things = shuffle(THINGS);
    for (let r = 0; r < targets.length && alive; r++) await countRound(root, targets[r], things[r], r, targets.length);
    if (!alive) return;
    await PG.ui.celebrate('count_counting', { line: 'You are a royal counting champion!' });
    alive && menu(root);
  }
  function countRound(root, n, thing, r, total) {
    return new Promise(res => {
      // scatter positions on a loose grid so nothing overlaps
      const spots = shuffle(Array.from({ length: 12 }, (_, i) => [8 + (i % 4) * 23 + Math.random() * 6, 6 + Math.floor(i / 4) * 30 + Math.random() * 8])).slice(0, n);
      root.innerHTML = `<div class="activity">
        ${PG.progressDots(r, total)}
        <div class="count-field">${spots.map((p, i) => `<button class="count-item drag" style="left:${p[0]}%;top:${p[1]}%" aria-label="${thing.n}">${PG.prop(thing.k, thing.e)}</button>`).join('')}</div>
        <div class="count-bottom">
          <div class="act-hero small">${PG.char('thinking', { cls: 'genesis-sm bob' })}</div>
          <div class="basket drop">${PG.prop('basket', '🧺', 'basket-img')}<span class="basket-count">0</span></div>
        </div>
      </div>`;
      const basket = $('.basket', root), num = $('.basket-count', root);
      let c = 0;
      const instr = `Let's count ${n} ${thing.n}! Put them in the royal basket, one at a time!`;
      PG.app.setInstruction(instr, `count_${thing.k}_${n}`); A.say(instr, { id: `count_${thing.k}_${n}` });
      const add = async (el) => {
        if (el.classList.contains('used')) return true;
        el.classList.add('used'); el.style.transform = '';
        c++; num.textContent = c; num.classList.remove('pulse'); void num.offsetWidth; num.classList.add('pulse');
        basket.classList.remove('boing'); void basket.offsetWidth; basket.classList.add('boing');
        A.xylo(COUNT_NOTES[c - 1], 0, 0.35); PG.burst(basket, 5);
        A.say(NUM[c] + '!');
        if (c === n) {
          PG.setPose($('.act-hero', root), 'celebrate', { cls: 'genesis-sm bob' });
          await wait(700);
          await A.say(`${n} ${thing.n}! You counted ${n}! Hooray!`);
          res();
        }
        return true;
      };
      $$('.count-item', root).forEach(el => PG.ui.makeDraggable(el, { targets: () => [basket], onDrop: () => add(el), onTap: () => add(el) }));
    });
  }

  /* ---------------- SHAPES ---------------- */
  const SHAPE_SVG = {
    circle: (f) => `<circle cx="50" cy="50" r="38" ${f}/>`,
    square: (f) => `<rect x="14" y="14" width="72" height="72" rx="10" ${f}/>`,
    triangle: (f) => `<path d="M50 10 L90 86 L10 86Z" stroke-linejoin="round" ${f}/>`,
    star: (f) => `<path d="M50 8 L61 37 L92 38 L67 57 L76 88 L50 70 L24 88 L33 57 L8 38 L39 37Z" stroke-linejoin="round" ${f}/>`,
    heart: (f) => `<path d="M50 86 C10 60 8 34 26 22 C38 14 48 20 50 30 C52 20 62 14 74 22 C92 34 90 60 50 86Z" ${f}/>`,
    oval: (f) => `<ellipse cx="50" cy="50" rx="40" ry="27" ${f}/>`,
    diamond: (f) => `<path d="M50 8 L88 50 L50 92 L12 50Z" stroke-linejoin="round" ${f}/>`,
    rectangle: (f) => `<rect x="8" y="26" width="84" height="48" rx="8" ${f}/>`
  };
  const SHAPE_COL = { circle: '#A9D6F5', square: '#B6EBD3', triangle: '#FFE08A', star: '#F7D774', heart: '#F9C6D8', oval: '#FFC9A8', diamond: '#C9B6F2', rectangle: '#B6EBD3' };
  const BASIC = ['circle', 'square', 'triangle', 'star', 'heart'];
  const shapeSvg = (k, filled) => `<svg viewBox="0 0 100 100">${SHAPE_SVG[k](filled ? `fill="${SHAPE_COL[k]}" stroke="#2B2B2B" stroke-width="6"` : `fill="rgba(255,255,255,.9)" stroke="#7E6BB8" stroke-width="7" stroke-dasharray="10 7"`)}${filled ? '<circle cx="38" cy="50" r="4" fill="#2B2B2B"/><circle cx="62" cy="50" r="4" fill="#2B2B2B"/><path d="M40 62 Q50 70 60 62" stroke="#2B2B2B" stroke-width="4" fill="none" stroke-linecap="round"/>' : ''}</svg>`;
  PG.shapeSvg = shapeSvg;

  async function shapes(root) {
    const lvl = PG.level('count_shapes');
    const pool = lvl === 1 ? BASIC : Object.keys(SHAPE_SVG);
    const order = shuffle(lvl === 1 ? pool : [...shuffle(['oval', 'diamond', 'rectangle']).slice(0, 2), ...shuffle(BASIC).slice(0, 2)]).slice(0, 4);
    for (let r = 0; r < order.length && alive; r++) await shapeRound(root, order[r], r, order.length, lvl, pool);
    if (!alive) return;
    await PG.ui.celebrate('count_shapes', { line: 'You know all your shapes!' });
    alive && menu(root);
  }
  function shapeRound(root, k, r, total, lvl = 1, pool = BASIC) {
    return new Promise(res => {
      const opts = shuffle([k, ...shuffle(pool.filter(x => x !== k)).slice(0, lvl === 3 ? 3 : 2)]);
      root.innerHTML = `<div class="activity">
        ${PG.progressDots(r, total)}
        <div class="silhouettes">${opts.map(o => `<div class="sil drop" data-k="${o}">${shapeSvg(o, false)}</div>`).join('')}</div>
        <button class="shape-item drag" aria-label="${k}">${shapeSvg(k, true)}</button>
        <div class="act-hero small">${PG.char('thinking', { cls: 'genesis-sm bob' })}</div>
      </div>`;
      const item = $('.shape-item', root), sils = $$('.sil', root), right = sils.find(s => s.dataset.k === k);
      const tries = PG.ui.tries();
      const instr = `This is a ${k}! Can you drag the ${k} into its sparkly matching shape?`;
      PG.app.setInstruction(instr, `shape_${k}`); A.say(instr, { id: `shape_${k}` });
      const drop = async (t) => {
        if (t.dataset.k !== k) { tries.miss(t, `Ooh, that's a ${t.dataset.k}! Let's find the ${k}!`, right); return false; }
        item.classList.add('hidden'); t.innerHTML = shapeSvg(k, true); t.classList.add('correct'); PG.burst(t, 14); A.chime();
        PG.setPose($('.act-hero', root), 'celebrate', { cls: 'genesis-sm bob' });
        await A.say(`Yes! A ${k}! Perfect fit!`); res(); return true;
      };
      PG.ui.makeDraggable(item, { targets: () => sils, onDrop: drop, onTap: () => { A.pop(); A.say(`A ${k}! Drag it to the matching shape!`); } });
      sils.forEach(s => s.onclick = () => drop(s)); // tapping the outline also works
    });
  }

  /* ---------------- COLORS ---------------- */
  const COLORS = [
    { c: 'red', hex: '#F4A3A3', items: ['🍎', '🍓', '❤️'] },
    { c: 'blue', hex: '#A9D6F5', items: ['🫐', '💙', '🐳'] },
    { c: 'yellow', hex: '#FFE08A', items: ['🍌', '⭐', '🌻'] },
    { c: 'green', hex: '#B6EBD3', items: ['🍀', '🐸', '🥒'] },
    { c: 'purple', hex: '#C9B6F2', items: ['🍇', '💜', '🔮'] },
    { c: 'pink', hex: '#F9C6D8', items: ['🌸', '🩷', '🦩'] },
    { c: 'orange', hex: '#FFC9A8', items: ['🍊', '🥕', '🦊'] }
  ];
  async function colors(root) {
    const lvl = PG.level('count_colors');
    const order = shuffle(COLORS).slice(0, lvl === 3 ? 5 : 4);
    for (let r = 0; r < order.length && alive; r++) await colorRound(root, order[r], r, order.length, lvl);
    if (!alive) return;
    await PG.ui.celebrate('count_colors', { line: 'You sorted all the colors of the rainbow!' });
    alive && menu(root);
  }
  function colorRound(root, col, r, total, lvl = 1) {
    return new Promise(res => {
      const opts = shuffle([col, ...shuffle(COLORS.filter(x => x !== col)).slice(0, lvl === 1 ? 2 : 3)]);
      const e = pick(col.items);
      root.innerHTML = `<div class="activity">
        ${PG.progressDots(r, total)}
        <button class="color-item drag" aria-label="${col.c} item"><span class="emoji">${e}</span></button>
        <div class="color-baskets">${opts.map(o => `<div class="cbasket drop" data-c="${o.c}" style="--bc:${o.hex}"><span class="emoji">🧺</span></div>`).join('')}</div>
        <div class="act-hero small">${PG.char('thinking', { cls: 'genesis-sm bob' })}</div>
      </div>`;
      const item = $('.color-item', root), bs = $$('.cbasket', root), right = bs.find(b => b.dataset.c === col.c);
      const tries = PG.ui.tries();
      const instr = `What color is this? It's ${col.c}! Put it in the ${col.c} basket!`;
      PG.app.setInstruction(instr, `color_${col.c}`); A.say(instr, { id: `color_${col.c}` });
      const drop = async (t) => {
        if (t.dataset.c !== col.c) { tries.miss(t, `Ooh, that basket is ${t.dataset.c}! Let's find ${col.c}!`, right); return false; }
        item.classList.add('hidden'); t.insertAdjacentHTML('beforeend', `<span class="in-basket">${e}</span>`); t.classList.add('correct');
        PG.burst(t, 14); A.chime(); PG.setPose($('.act-hero', root), 'celebrate', { cls: 'genesis-sm bob' });
        await A.say(`${col.c}! Beautiful!`); res(); return true;
      };
      PG.ui.makeDraggable(item, { targets: () => bs, onDrop: drop, onTap: () => { A.pop(); A.say(`It's ${col.c}!`); } });
      bs.forEach(b => b.onclick = () => drop(b));
    });
  }

  /* ---------------- AB PATTERNS ---------------- */
  const PAIRS = [
    [{ e: '⭐', n: 'star', k: 'star', note: 'G5' }, { e: '💜', n: 'heart', k: 'heart', note: 'C5' }],
    [{ e: '👑', n: 'crown', k: 'crown', note: 'E5' }, { e: '🎵', n: 'note', k: 'note', note: 'A5' }],
    [{ e: '🌸', n: 'flower', k: 'flower', note: 'D5' }, { e: '🦋', n: 'butterfly', k: 'butterfly', note: 'G5' }],
    [{ e: '🦆', n: 'duck', k: 'duck', note: 'F5' }, { e: '🐸', n: 'frog', k: 'frog', note: 'C6' }],
    [{ e: '🐰', n: 'bunny', k: 'bunny', note: 'C5' }, { e: '🥕', n: 'carrot', note: 'E5' }]
  ];
  async function pattern(root) {
    const lvl = PG.level('count_patterns');
    const order = shuffle(PAIRS).slice(0, 3);
    const kinds = lvl === 1 ? ['AB', 'AB', 'AB'] : lvl === 2 ? ['AB', 'AAB', 'ABB'] : ['AAB', 'ABC', 'ABC'];
    for (let r = 0; r < order.length && alive; r++) await patternRound(root, order[r], r, order.length, kinds[r]);
    if (!alive) return;
    await PG.ui.celebrate('count_patterns', { line: 'You are a pattern princess!' });
    alive && menu(root);
  }
  const THIRD = [{ e: '🌙', n: 'moon', k: 'moon', note: 'B5' }, { e: '🎀', n: 'bow', note: 'F5' }, { e: '💎', n: 'gem', k: 'gem', note: 'C6' }];
  function patternRound(root, [a, b], r, total, kind = 'AB') {
    return new Promise(async res => {
      const c = pick(THIRD);
      const unit = kind === 'AB' ? [a, b] : kind === 'AAB' ? [a, a, b] : kind === 'ABB' ? [a, b, b] : [a, b, c];
      const full = [...unit, ...unit, ...unit];
      const show = kind === 'AB' ? 5 : 5;
      const seq = full.slice(0, show), answer = full[show];
      const choices = kind === 'ABC' ? [a, b, c] : [a, b];
      root.innerHTML = `<div class="activity">
        ${PG.progressDots(r, total)}
        <div class="pattern-row">${seq.map((s, i) => `<span class="pat" data-i="${i}" data-n="${s.n}">${PG.prop(s.k, s.e)}</span>`).join('')}<span class="pat mystery drop">❔</span></div>
        <div class="pick-row">${shuffle(choices).map(o => `<button class="pick-btn" data-n="${o.n}" aria-label="${o.n}">${PG.prop(o.k, o.e)}</button>`).join('')}</div>
        <div class="act-hero small">${PG.char('thinking', { cls: 'genesis-sm bob' })}</div>
      </div>`;
      const instr = seq.map(x => x.n).join(', ') + '... what comes next?';
      PG.app.setInstruction(instr, `pattern_${kind}_${a.n}_${b.n}`);
      // sing the pattern
      const pats = $$('.pat[data-i]', root);
      A.say(instr, { id: `pattern_${kind}_${a.n}_${b.n}` });
      for (let i = 0; i < seq.length && alive; i++) { pats[i].classList.add('sing'); A.xylo(seq[i].note, 0, 0.3); await wait(560); pats[i].classList.remove('sing'); }
      const tries = PG.ui.tries(); const mys = $('.mystery', root);
      const rightBtn = $$('.pick-btn', root).find(x => x.dataset.n === answer.n);
      $$('.pick-btn', root).forEach(btn => btn.onclick = async () => {
        if (btn.dataset.n !== answer.n) { tries.miss(btn, `Hmm, listen again: ${seq.slice(-unit.length).map(x => x.n).join(', ')}... what comes next?`, rightBtn); return; }
        $$('.pick-btn', root).forEach(x => x.disabled = true);
        mys.innerHTML = PG.prop(answer.k, answer.e); mys.classList.add('correct'); PG.burst(mys, 14); A.xylo(answer.note, 0, 0.35); A.chime(0.3);
        PG.setPose($('.act-hero', root), 'celebrate', { cls: 'genesis-sm bob' });
        await A.say(`${answer.n}! ${[...seq, answer].map(x => x.n).join(', ')}! You got it!`);
        res();
      });
    });
  }

  /* ---------------- NUMBER FIND ---------------- */
  async function numbers(root) {
    const lvl = PG.level('count_numbers');
    const max = lvl === 1 ? 5 : 10;
    const picks = shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, 4);
    for (let r = 0; r < picks.length && alive; r++) await numberRound(root, picks[r], r, picks.length, lvl, max);
    if (!alive) return;
    await PG.ui.celebrate('count_numbers', { line: 'You know your numbers!' });
    alive && menu(root);
  }
  function numberRound(root, n, r, total, lvl, max) {
    return new Promise(res => {
      const others = shuffle(Array.from({ length: max }, (_, i) => i + 1).filter(x => x !== n)).slice(0, lvl === 3 ? 3 : 2);
      const opts = shuffle([n, ...others]);
      const dots = k => lvl === 1 ? `<span class="dots">${'●'.repeat(k)}</span>` : '';
      root.innerHTML = `<div class="activity">
        ${PG.progressDots(r, total)}
        <div class="num-ask"><span class="emoji">🔎</span></div>
        <div class="num-row">${opts.map(o => `<button class="num-card" data-n="${o}" aria-label="${o}">${o}${dots(o)}</button>`).join('')}</div>
        <div class="act-hero small">${PG.char('thinking', { cls: 'genesis-sm bob' })}</div>
      </div>`;
      const btns = $$('.num-card', root), right = btns.find(b => +b.dataset.n === n), tries = PG.ui.tries();
      const instr = `Can you find the number ${NUM[n].toLowerCase()}? Tap ${NUM[n].toLowerCase()}!`;
      PG.app.setInstruction(instr, `number_${n}`); A.say(instr, { id: `number_${n}` });
      btns.forEach(b => b.onclick = async () => {
        const v = +b.dataset.n;
        if (v !== n) { tries.miss(b, `That's ${NUM[v].toLowerCase()}! Let's find ${NUM[n].toLowerCase()}!`, right); return; }
        btns.forEach(x => x.disabled = true); b.classList.add('correct'); PG.burst(b, 14);
        for (let i = 0; i < n; i++) A.xylo(COUNT_NOTES[i], i * 0.12, 0.25);
        PG.setPose($('.act-hero', root), 'celebrate', { cls: 'genesis-sm bob' });
        await A.say(`${NUM[n]}! You found ${NUM[n].toLowerCase()}!`);
        res();
      });
    });
  }

  /* ---------------- MEMORY MATCH ---------------- */
  const MEM = [{ e: '🐰', n: 'bunny' }, { e: '🦋', n: 'butterfly' }, { e: '👑', n: 'crown' }, { e: '🐱', n: 'kitty' }, { e: '🌸', n: 'flower' }, { e: '⭐', n: 'star' }, { e: '🦄', n: 'unicorn' }, { e: '🧁', n: 'cupcake' }, { e: '🦊', n: 'fox', k: 'fox' }, { e: '🐸', n: 'frog', k: 'frog' }, { e: '🦉', n: 'owl', k: 'owl' }, { e: '🧸', n: 'teddy bear', k: 'teddy' }];
  async function memory(root) {
    const lvl = PG.level('count_memory');
    const pairs = lvl === 1 ? 2 : lvl === 2 ? 3 : 4;
    const rounds = lvl === 1 ? 3 : 2;
    for (let r = 0; r < rounds && alive; r++) await memoryRound(root, pairs, r, rounds);
    if (!alive) return;
    await PG.ui.celebrate('count_memory', { line: 'What a super memory!' });
    alive && menu(root);
  }
  function memoryRound(root, pairs, r, total) {
    return new Promise(res => {
      const set = shuffle(MEM).slice(0, pairs);
      const cards = shuffle([...set, ...set]);
      root.innerHTML = `<div class="activity">
        ${PG.progressDots(r, total)}
        <div class="mem-grid p${pairs}">${cards.map((c, i) => `<button class="mem-card" data-i="${i}" data-n="${c.n}" aria-label="card"><span class="back">👑</span><span class="front">${PG.prop(c.k || ({ bunny: 'bunny', butterfly: 'butterfly', crown: 'crown', kitty: 'kitty', flower: 'flower', star: 'star', unicorn: 'unicorn', cupcake: 'cupcake' })[c.n], c.e)}</span></button>`).join('')}</div>
        <div class="act-hero small">${PG.char('thinking', { cls: 'genesis-sm bob' })}</div>
      </div>`;
      const els = $$('.mem-card', root); let open = [], matched = 0, busy = false;
      const instr = 'Tap two cards to flip them over. Can you find two that match?';
      PG.app.setInstruction(instr, 'memory_intro'); A.say(instr, { id: 'memory_intro' });
      els.forEach(el => el.onclick = async () => {
        if (busy || el.classList.contains('up')) return;
        el.classList.add('up'); A.xylo(open.length ? 'G5' : 'E5', 0, 0.25); open.push(el);
        const c = cards[+el.dataset.i]; A.say(c.n);
        if (open.length < 2) return;
        busy = true;
        const [x, y] = open; open = [];
        if (cards[+x.dataset.i].n === cards[+y.dataset.i].n) {
          x.classList.add('matched'); y.classList.add('matched'); PG.burst(y, 10); A.chime(0.15);
          matched++;
          await wait(500); { const nm = cards[+x.dataset.i].n; await A.say(`Two ${nm === 'bunny' ? 'bunnies' : nm === 'fox' ? 'foxes' : nm + 's'}! A match!`); }
          busy = false;
          if (matched === pairs) { PG.setPose($('.act-hero', root), 'celebrate', { cls: 'genesis-sm bob' }); await A.say('You found them all!'); res(); }
        } else {
          await wait(1100); A.boop(); x.classList.remove('up'); y.classList.remove('up'); busy = false;
          A.say(PG.ui.pick(['Not a match. Try again!', 'Oops, those are different. Keep looking!', 'So close! Try two more!']));
        }
      });
    });
  }
  PG.voiceData = PG.voiceData || {};
  PG.voiceData.count = { NUM, THINGS, COLORS, PAIRS, THIRD, MEM, SHAPES: Object.keys(SHAPE_SVG) };
})();
