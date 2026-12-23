/* LEARN MORE — extra letter, word and number games. Content: data/learn.json.
   Letters: Big & Little, Letter Train, Letter Hunt, Rhyme Time, Word Cards, Read It, First Sound, Opposites.
   Numbers: Number Board (1 to 100), Count to 20, More or Less, Add & Take Away, Missing Number, Dot to Dot, Which Is Bigger?, Line Them Up.
   Each game has 5 levels. It gets a little harder every time it is finished. No timers, no "wrong" sounds.
   Spoken lines are built from short clips (a letter, a word, a number), so one recording works in many games. */
(function () {
  const { $, $$, wait, shuffle, pick } = PG.ui, A = PG.audio;
  const SETS = PG.content.list('learn.sets'), RHYMES = PG.content.list('learn.rhymes');
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const num = n => n < 20 ? ONES[n] : n === 100 ? 'one hundred' : TENS[n / 10 | 0] + (n % 10 ? '-' + ONES[n % 10] : '');
  const Num = n => { const w = num(n); return w[0].toUpperCase() + w.slice(1) + '!'; };
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const lv = id => Math.min(5, 1 + (PG.store.get().completed[id] || 0));
  const L = PG.learn = { alive: () => true };
  const alive = () => L.alive();
  L.badge = id => `<span class="lvl" aria-hidden="true">${'⭐'.repeat(lv(id))}</span>`;
  /* say several short clips in a row; stops if he or she has moved on */
  const says = async (root, ...t) => { const mark = root.firstElementChild; for (const x of t) { if (!alive() || root.firstElementChild !== mark) return false; await A.say(x); await wait(90); } return true; };
  const allWords = () => SETS.flatMap(s => s.items);

  /* one question with big buttons. opts: [{h: html, say: what it is}], ok: index */
  function ask(root, { r, total, prompt, opts, ok, say, yes, cls = '' }) {
    return new Promise(res => {
      root.innerHTML = `<div class="activity lm ${cls}">${PG.progressDots(r, total)}<div class="lm-prompt">${prompt}</div>
        <div class="lm-opts n${opts.length}">${opts.map((o, i) => `<button class="lm-opt" data-i="${i}" aria-label="${o.say || ''}">${o.h}</button>`).join('')}</div>
        <div class="act-hero small">${PG.char('thinking', { cls: 'genesis-sm bob' })}</div></div>`;
      const B = $$('.lm-opt', root), tries = PG.ui.tries(); let done = false;
      PG.app.setInstruction(say.join(' '), 'learn'); says(root, ...say); $('.lm-prompt', root).onclick = () => says(root, ...say);
      B.forEach((b, i) => b.onclick = async () => {
        if (done) return; if (i !== ok) { tries.miss(b, opts[i].say, B[ok]); return; }
        done = true; b.classList.add('correct'); PG.burst(b, 14); A.chime(); PG.setPose($('.act-hero', root), pick(['celebrate', 'clap', 'jump', 'twirl']), { cls: 'genesis-sm bob' });
        const q = $('.lm-q', root); if (q) { q.innerHTML = opts[ok].h; q.classList.add('correct'); }
        await says(root, ...yes); await wait(300); res();
      });
    });
  }
  async function play(root, id, n, line, back, make) {
    const lvl = lv(id); for (let r = 0; r < n && alive(); r++) await ask(root, { r, total: n, ...make(lvl, r) });
    if (!alive()) return; await PG.ui.celebrate(id, { line }); alive() && back();
  }
  const mix = (right, others, n) => { const s = shuffle([right, ...shuffle(others).slice(0, n - 1)]); return [s, s.indexOf(right)]; };
  const nOpt = l => l < 2 ? 2 : l < 4 ? 3 : 4;

  /* ---------- LETTERS ---------- */
  L.bigsmall = (root, back) => { const deck = shuffle(ABC); return play(root, 'learn_bigsmall', 6, 'You matched big and little letters!', back, (l, r) => {
    const a = deck[r], flip = l > 2 && r % 2, look = l < 4 ? ABC.filter(x => x !== a && !'BDPQ'.includes(x)) : 'BDPQMNUWIJLT'.split('').filter(x => x !== a), [o, ok] = mix(a, look, nOpt(l));
    const f = x => flip ? x : x.toLowerCase(); return { prompt: `<b class="lm-big">${flip ? a.toLowerCase() : a}</b>`, opts: o.map(x => ({ h: `<b class="lm-l">${f(x)}</b>`, say: x })), ok, say: [flip ? 'Find the big letter that matches!' : 'Find the little letter that matches!', a], yes: [a, "That's a match!"] }; }); };
  L.train = (root, back) => play(root, 'learn_train', 5, 'All aboard! You know your ABC order!', back, l => {
    const n = l < 3 ? 4 : 5, s = R(0, 26 - n), car = ABC.slice(s, s + n), h = l < 2 ? n - 1 : R(1, n - 1), a = car[h], [o, ok] = mix(a, l < 4 ? ABC.filter(x => !car.includes(x)) : ABC.slice(Math.max(0, s - 2), s + n + 3).filter(x => x !== a), nOpt(l));
    return { cls: 'train', prompt: `<div class="lm-row"><span class="emoji">🚂</span>${car.map((x, i) => i === h ? '<i class="lm-car lm-q">?</i>' : `<i class="lm-car">${x}</i>`).join('')}</div>`, opts: o.map(x => ({ h: `<b class="lm-l">${x}</b>`, say: x })), ok, say: ['Which letter is missing from the train?'], yes: [...car, 'Choo choo!'] }; });
  L.rhyme = (root, back) => { const deck = shuffle(RHYMES); return play(root, 'learn_rhyme', 5, 'You are a rhyming star!', back, (l, r) => {
    const g = shuffle(deck[r % deck.length]), [a, b] = g, others = RHYMES.filter(x => x !== deck[r % deck.length]).map(x => pick(x)), [o, ok] = mix(b, others, nOpt(l));
    return { prompt: `<span class="emoji lm-pic">${a[1]}</span><b>${a[0]}</b>`, opts: o.map(x => ({ h: `<span class="emoji">${x[1]}</span><small>${x[0]}</small>`, say: x[0] + '!' })), ok, say: ['What rhymes with this?', a[0] + '!', ...(l < 3 ? o.map(x => x[0] + '!') : [])], yes: [a[0] + '!', b[0] + '!', 'They rhyme!'] }; }); };
  L.read = (root, back) => play(root, 'learn_read', 6, 'You can read words! Amazing!', back, l => {
    const max = l + 2, pool = allWords().filter(x => /^[a-z]+$/.test(x[0]) && x[0].length <= max), a = pick(pool), other = l < 4 ? pool.filter(x => x[0][0] !== a[0][0]) : pool.filter(x => x[0] !== a[0] && x[0].length === a[0].length), [o, ok] = mix(a, other.length > 3 ? other : pool.filter(x => x[0] !== a[0]), nOpt(l));
    return { prompt: `<b class="lm-word">${a[0]}</b>`, opts: o.map(x => ({ h: `<span class="emoji">${x[1]}</span>`, say: x[0] + '!' })), ok, say: l < 2 ? ['Read the word. Find the picture!', a[0] + '!'] : ['Read the word. Find the picture!'], yes: [...a[0].toUpperCase().split(''), a[0] + '!'] }; });
  L.hunt = async (root, back) => {
    const l = lv('learn_hunt'), deck = shuffle(l < 3 ? 'ABCDEFGHKLMOPRSTXZ'.split('') : ABC);
    for (let r = 0; r < 3 && alive(); r++) await new Promise(res => {
      const a = deck[r], many = 3 + Math.min(3, l), cells = shuffle([...Array(many).fill(a), ...Array.from({ length: (l < 3 ? 12 : 16) - many }, () => pick(ABC.filter(x => x !== a)))]).map(x => l > 1 && Math.random() < .45 ? x.toLowerCase() : x);
      root.innerHTML = `<div class="activity lm">${PG.progressDots(r, 3)}<div class="lm-prompt"><b class="lm-big">${a}${l > 1 ? a.toLowerCase() : ''}</b><span class="lm-left">0 / ${many}</span></div><div class="lm-hunt">${cells.map((x, i) => `<button class="lm-leaf" style="--r:${R(-14, 14)}deg;--h:${i * 47 % 360}" data-l="${x}">${x}</button>`).join('')}</div></div>`;
      const say = ['Find all of these letters!', a]; PG.app.setInstruction(say.join(' '), 'learn'); says(root, ...say); let got = 0;
      $$('.lm-leaf', root).forEach(b => b.onclick = async () => { if (b.classList.contains('got') || got === many) return; if (b.dataset.l.toUpperCase() !== a) { A.boop(); b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); A.say(b.dataset.l.toUpperCase()); return; }
        got++; b.classList.add('got'); PG.burst(b, 8); A.xylo(['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6'][got - 1], 0, .3); $('.lm-left', root).textContent = `${got} / ${many}`; if (got < many) return A.say(a); await A.say(a); await A.say('You found them all!'); await wait(300); res(); });
    });
    if (!alive()) return; await PG.ui.celebrate('learn_hunt', { line: 'What sharp letter eyes!' }); alive() && back();
  };
  /* Word Cards: 14 sets. Tap the picture to hear the word, tap a letter to hear the letter. */
  L.cards = (root, back) => {
    root.innerHTML = `<div class="activity lm-sets"><div class="sub-grid six">${SETS.map((s, i) => `<button class="sub-btn lm-set" data-i="${i}" style="--c:var(--${['mint', 'lav', 'butter', 'peach', 'sky', 'pink'][i % 6]})" aria-label="${s.name}"><span>${s.e}</span><small>${s.name}</small>${PG.store.get().completed['cards_' + s.k] ? '<em>⭐</em>' : ''}</button>`).join('')}</div></div>`;
    PG.app.instruct('Pick a set of word cards!', 'learn'); $$('.lm-set', root).forEach(b => b.onclick = () => { A.sparkle(); open(SETS[+b.dataset.i]); });
    function open(s) {
      let i = 0; const seen = new Set();
      root.innerHTML = `<div class="activity lm-cards"><div class="lm-card"><button class="lm-face" aria-label="Hear the word"></button><div class="lm-spell"></div></div><div class="lm-nav"><button data-d="-1" aria-label="Back">◀</button><span></span><button data-d="1" aria-label="Next">▶</button></div></div>`;
      const show = async () => { const [w, e] = s.items[i]; seen.add(i); $('.lm-face', root).innerHTML = `<span class="emoji pop-in">${e}</span>`; $('.lm-spell', root).innerHTML = w.split('').map(c => c === ' ' ? '<i></i>' : `<button>${c}</button>`).join(''); $('.lm-nav span', root).textContent = `${i + 1} / ${s.items.length}`;
        $$('.lm-spell button', root).forEach(b => b.onclick = () => { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); A.xylo('E6', 0, .2); A.say(b.textContent.toUpperCase()); }); PG.app.setInstruction(w + '!', 'learn'); A.say(w + '!'); };
      $('.lm-face', root).onclick = () => { const f = $('.lm-face', root); f.classList.remove('wiggle'); void f.offsetWidth; f.classList.add('wiggle'); PG.burst(f, 8); A.pop(); A.say(s.items[i][0] + '!'); };
      $$('.lm-nav button', root).forEach(b => b.onclick = async () => { i += +b.dataset.d; A.whoosh(); if (i < 0) i = s.items.length - 1; if (i >= s.items.length) { i = 0; if (seen.size === s.items.length) { PG.store.complete('cards_' + s.k); await PG.ui.celebrate('learn_cards', { line: 'You learned so many words!' }); return alive() && L.cards(root, back); } } show(); }); show();
    }
  };

  /* ---------- NUMBERS ---------- */
  const THINGS = ['🍎', '⭐', '🐥', '🧁', '🎈', '🐟', '🌸', '🍓', '🚗', '🦋', '🍪', '🐞'];
  const frames = (n, e) => `<div class="lm-tens">${Array.from({ length: Math.ceil(n / 10) }, (_, f) => `<div>${Array.from({ length: 10 }, (_, i) => `<i>${f * 10 + i < n ? e : ''}</i>`).join('')}</div>`).join('')}</div>`;
  const near = (n, lo, hi, spread) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter(x => x !== n && Math.abs(x - n) <= spread);
  const nCard = x => ({ h: `<b class="lm-l">${x}</b>`, say: Num(x) });
  L.teens = (root, back) => play(root, 'learn_teens', 5, 'You can count all the way to twenty!', back, l => { const n = l < 2 ? R(6, 12) : R(10, 20), [o, ok] = mix(n, near(n, 5, 20, l < 3 ? 9 : 3), nOpt(l)); return { cls: 'wide', prompt: frames(n, pick(THINGS)), opts: o.map(nCard), ok, say: ['How many do you see? Count them!'], yes: [Num(n), 'You counted them all!'] }; });
  L.more = (root, back) => play(root, 'learn_more', 6, 'You know more and less!', back, (l, r) => { const hi = [5, 7, 10, 12, 15][l - 1], a = R(1, hi - 2), b = R(a + (l < 3 ? 2 : 1), hi), less = l > 1 && r % 2, e = pick(THINGS), o = shuffle([a, b]), want = less ? a : b; return { cls: 'two', prompt: `<b class="lm-ask">${less ? 'less' : 'more'}</b>`, opts: o.map(x => ({ h: `<span class="lm-pile">${`<i>${e}</i>`.repeat(x)}</span>${l > 2 ? '' : `<small>${x}</small>`}`, say: Num(x) })), ok: o.indexOf(want), say: [less ? 'Which one has less?' : 'Which one has more?'], yes: [Num(want), less ? 'That one has less!' : 'That one has more!'] }; });
  L.add = (root, back) => play(root, 'learn_add', 5, 'You are a math superstar!', back, (l, r) => { const minus = l > 2 && r % 2, max = [4, 6, 8, 10, 10][l - 1], e = pick(THINGS); let a, b, n; if (minus) { a = R(2, max); b = R(1, a - 1); n = a - b; } else { n = R(2, max); a = R(1, n - 1); b = n - a; } const [o, ok] = mix(n, near(n, 0, max + 2, 3), nOpt(l)); const g = (k, x) => `<span class="lm-pile ${x || ''}">${`<i>${e}</i>`.repeat(k)}</span>`;
    return { cls: 'wide', prompt: `<div class="lm-sum">${minus ? `<span class="lm-pile">${Array.from({ length: a }, (_, i) => `<i class="${i >= a - b ? 'gone' : ''}">${e}</i>`).join('')}</span>` : g(a) + '<b>+</b>' + g(b)}</div><b class="lm-eq">${a} ${minus ? '−' : '+'} ${b} = <u class="lm-q">?</u></b>`, opts: o.map(nCard), ok, say: [Num(a), minus ? 'Take away' : 'Plus', Num(b), 'How many is that?'], yes: [Num(a), minus ? 'Take away' : 'Plus', Num(b), 'Makes', Num(n)] }; });
  L.missing = (root, back) => play(root, 'learn_missing', 5, 'You know your number order!', back, l => { const st = l < 4 ? 1 : pick([2, 5, 10]), hi = [10, 20, 50, 20, 100][l - 1], n = 5, s = st === 1 ? R(1, hi - n + 1) : st * R(1, Math.max(1, Math.min(hi / st - n + 1, 10))), row = Array.from({ length: n }, (_, i) => s + i * st), h = l < 2 ? 4 : R(1, 4), a = row[h], [o, ok] = mix(a, st === 1 ? near(a, 1, 100, 4).filter(x => !row.includes(x)) : [a - 1, a + 1, a + st * 5, a + 3], nOpt(l)); return { cls: 'train', prompt: `<div class="lm-row">${row.map((x, i) => i === h ? '<i class="lm-car lm-q">?</i>' : `<i class="lm-car">${x}</i>`).join('')}</div>`, opts: o.map(nCard), ok, say: ['Which number is missing?'], yes: row.map(Num) }; });
  /* Number Board: tap any number to hear it, or press play to count by 1s, 2s, 5s or 10s */
  L.board = (root, back) => {
    let max = PG.store.get().boardMax || 20, by = 1, run = 0;
    const draw = () => {
      root.innerHTML = `<div class="activity lm-board"><div class="lm-by"><button class="go" aria-label="Count with me">▶</button>${[1, 2, 5, 10].map(k => `<button data-by="${k}" class="${k === by ? 'on' : ''}">${k}s</button>`).join('')}<span></span>${[20, 50, 100].map(k => `<button data-max="${k}" class="${k === max ? 'on' : ''}">${k}</button>`).join('')}</div><div class="lm-grid">${Array.from({ length: max }, (_, i) => `<button data-n="${i + 1}" style="--h:${(i / 10 | 0) * 36}" class="${(i + 1) % by ? 'dimn' : ''}">${i + 1}</button>`).join('')}</div></div>`;
      const cell = n => $(`[data-n="${n}"]`, root);
      $$('.lm-grid button', root).forEach(b => b.onclick = () => { run++; const n = +b.dataset.n; b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); A.xylo(['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6'][(n - 1) % 10], 0, .3); A.say(Num(n)); });
      $$('[data-by]', root).forEach(b => b.onclick = () => { run++; by = +b.dataset.by; A.pop(); draw(); }); $$('[data-max]', root).forEach(b => b.onclick = () => { run++; max = +b.dataset.max; PG.store.get().boardMax = max; PG.store.save(); A.pop(); draw(); });
      $('.go', root).onclick = async () => { const my = ++run; $$('.lit', root).forEach(x => x.classList.remove('lit')); for (let n = by; n <= max; n += by) { const c = cell(n); if (my !== run || !alive() || !c || !c.isConnected) return; c.classList.add('lit'); if (c.scrollIntoView) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); A.xylo(['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6'][(n - 1) % 10], 0, .22); await A.say(Num(n)); } if (my !== run || !alive()) return; await PG.ui.celebrate('learn_board', { line: 'You counted so high!' }); alive() && back(); };
    };
    draw(); PG.app.instruct('Tap a number to hear it. Or press play and count with me!', 'learn');
  };

  /* ---------- FIRST SOUND, OPPOSITES, DOT TO DOT, WHICH IS BIGGER, LINE THEM UP ---------- */
  const OPP = PG.content.list('learn.opposites'), PH = PG.content.list('games.phonics');
  L.first = (root, back) => { const deck = shuffle(PH.filter(p => p.L !== 'X')); return play(root, 'learn_first', 6, 'You can hear the first letter! Amazing!', back, (l, r) => {
    const p = deck[r % deck.length], own = q => [[q.w, q.e], [q.w2, q.e2], ...(q.more || [])].filter(x => x[0] && x[0][0].toUpperCase() === q.L), a = pick(own(p)), others = shuffle(deck.filter(q => q !== p && !(('CK'.includes(q.L) && 'CK'.includes(p.L)) || ('GJ'.includes(q.L) && 'GJ'.includes(p.L))))).map(q => pick(own(q))), flip = l > 2 && r % 2;
    if (flip) { const [o, ok] = mix(p.L, others.map(x => x[0][0].toUpperCase()).filter((x, i, y) => y.indexOf(x) === i), nOpt(l)); return { prompt: `<span class="emoji lm-pic">${a[1]}</span>`, opts: o.map(x => ({ h: `<b class="lm-l">${x}</b>`, say: x })), ok, say: ['What letter does it start with?', a[0] + '!'], yes: [p.L, a[0] + '!'] }; }
    const [o, ok] = mix(a, others, nOpt(l)); return { prompt: `<b class="lm-big">${p.L}${p.L.toLowerCase()}</b>`, opts: o.map(x => ({ h: `<span class="emoji">${x[1]}</span>${l < 3 ? `<small>${x[0]}</small>` : ''}`, say: x[0] + '!' })), ok, say: ['Which one starts with this letter?', p.L, ...(l < 3 ? o.map(x => x[0] + '!') : [])], yes: [p.L, a[0] + '!'] }; }); };
  L.opp = (root, back) => { const deck = shuffle(OPP); return play(root, 'learn_opp', 6, 'You know your opposites!', back, (l, r) => {
    const g = shuffle(deck[r % deck.length]), [a, b] = g, others = OPP.filter(x => x !== deck[r % deck.length]).map(x => pick(x)), [o, ok] = mix(b, others, nOpt(l)); const im = x => `<span class="emoji" style="font-size:${x[2] || 1}em">${x[1]}</span>`;
    return { prompt: `<span class="lm-pic">${im(a)}</span><b>${a[0]}</b>`, opts: o.map(x => ({ h: `${im(x)}<small>${x[0]}</small>`, say: x[0] + '!' })), ok, say: ['What is the opposite?', a[0] + '!'], yes: [a[0] + '!', b[0] + '!', 'They are opposites!'] }; }); };
  L.bigger = (root, back) => play(root, 'learn_bigger', 6, 'You know which numbers are big!', back, (l, r) => { const hi = [5, 10, 20, 50, 100][l - 1], k = l < 3 ? 2 : 3, set = shuffle(Array.from({ length: hi }, (_, i) => i + 1)), o = set.slice(0, k); if (l < 2 && Math.abs(o[0] - o[1]) < 2) o[1] = o[0] > 3 ? 1 : 5; const small = l > 1 && r % 2, a = small ? Math.min(...o) : Math.max(...o);
    return { prompt: `<b class="lm-ask">${small ? 'smallest' : 'biggest'}</b>`, opts: o.map(x => ({ h: `<b class="lm-l">${x}</b>${l < 3 ? `<span class="lm-mini">${'●'.repeat(x)}</span>` : ''}`, say: Num(x) })), ok: o.indexOf(a), say: [small ? 'Which number is the smallest?' : 'Which number is the biggest?'], yes: [Num(a), small ? 'That is the smallest!' : 'That is the biggest!'] }; });
  L.order = async (root, back) => {
    const l = lv('learn_order');
    for (let r = 0; r < 4 && alive(); r++) await new Promise(res => {
      const abc = r % 2 && l > 1, n = l < 2 ? 3 : l < 4 ? 4 : 5, hi = [6, 10, 20, 30, 100][l - 1], s = R(0, 25 - n), row = abc ? ABC.slice(s, s + n) : l < 3 ? (k => Array.from({ length: n }, (_, i) => k + i))(R(1, hi - n)) : shuffle(Array.from({ length: hi }, (_, i) => i + 1)).slice(0, n).sort((a, b) => a - b), tiles = shuffle(row), sp = x => abc ? x : Num(x); let k = 0;
      root.innerHTML = `<div class="activity lm lm-order">${PG.progressDots(r, 4)}<div class="lm-prompt"><div class="lm-row">${row.map(() => '<i class="lm-car"></i>').join('')}</div></div><div class="lm-opts n${n > 4 ? 6 : n}">${tiles.map(x => `<button class="lm-opt" data-v="${x}" aria-label="${sp(x)}"><b class="lm-l">${x}</b></button>`).join('')}</div><div class="act-hero small">${PG.char('thinking', { cls: 'genesis-sm bob' })}</div></div>`;
      const say = [abc ? 'Put the letters in order!' : 'Put the numbers in order!', sp(row[0])]; PG.app.setInstruction(say.join(' '), 'learn'); says(root, ...say); const B = $$('.lm-opt', root), tries = PG.ui.tries(); $('.lm-prompt', root).onclick = () => says(root, ...say);
      B.forEach(b => b.onclick = async () => { if (k >= n || b.classList.contains('used')) return; const right = B.find(x => x.dataset.v === String(row[k])); if (b !== right) return tries.miss(b, sp(abc ? b.dataset.v : +b.dataset.v), right);
        b.classList.add('used'); const c = $$('.lm-car', root)[k]; c.textContent = row[k]; c.classList.add('in'); A.xylo(['C5', 'D5', 'E5', 'G5', 'A5'][k], 0, .3); k++; if (k < n) return A.say(sp(row[k - 1])); A.chime(); PG.burst($('.lm-row', root), 14); PG.setPose($('.act-hero', root), pick(['celebrate', 'clap', 'jump', 'twirl']), { cls: 'genesis-sm bob' }); if (await says(root, sp(row[n - 1]), 'Perfect order!')) await wait(300); res(); });
    });
    if (!alive()) return; await PG.ui.celebrate('learn_order', { line: 'You put them all in order!' }); alive() && back();
  };
  /* dot-to-dot pictures: points in order on a 100 x 100 board, fill color, and details that show at the end */
  const DOTS = [
    ['kite', '#ff8a65', [[50, 8], [78, 40], [50, 78], [22, 40]], '<path d="M50 8V78M22 40H78" stroke="#fff" stroke-width="2.5"/><path d="M50 78q8 6 0 10t0 10" fill="none" stroke="#fff" stroke-width="2.5"/>'],
    ['house', '#7fb4ff', [[50, 8], [90, 42], [76, 46], [76, 88], [24, 88], [24, 46], [10, 42]], '<path d="M42 88V64H58V88Z" fill="#8a5a33"/><circle cx="50" cy="46" r="7" fill="#ffe08a"/>'],
    ['boat', '#5fd3c4', [[46, 8], [84, 52], [90, 68], [74, 88], [28, 88], [10, 68], [46, 60]], '<path d="M12 68H88" stroke="#fff" stroke-width="3"/><circle cx="36" cy="77" r="4" fill="#fff"/><circle cx="50" cy="77" r="4" fill="#fff"/><circle cx="64" cy="77" r="4" fill="#fff"/>'],
    ['heart', '#ff6f91', [[50, 30], [64, 15], [83, 18], [90, 38], [74, 64], [50, 88], [26, 64], [10, 38], [17, 18], [36, 15]], '<circle cx="28" cy="32" r="5" fill="#fff" opacity=".7"/>'],
    ['fish', '#f7a84a', [[10, 50], [26, 30], [48, 24], [66, 40], [88, 24], [82, 50], [88, 76], [66, 60], [48, 76], [26, 70]], '<circle cx="28" cy="46" r="4.5" fill="#1c1c22"/><path d="M46 38q8 12 0 24" fill="none" stroke="#fff" stroke-width="3"/>'],
    ['star', '#f7d14a', [[50, 8], [61, 36], [92, 38], [68, 57], [77, 88], [50, 70], [23, 88], [32, 57], [8, 38], [39, 36]], '<circle cx="42" cy="50" r="3" fill="#1c1c22"/><circle cx="58" cy="50" r="3" fill="#1c1c22"/><path d="M43 58q7 7 14 0" fill="none" stroke="#1c1c22" stroke-width="2.5"/>'],
    ['rocket', '#b58be0', [[50, 6], [66, 24], [66, 50], [88, 70], [84, 88], [62, 76], [38, 76], [16, 88], [12, 70], [34, 50], [34, 24]], '<circle cx="50" cy="38" r="8" fill="#cdeaff" stroke="#fff" stroke-width="3"/><path d="M42 78L50 97L58 78Z" fill="#ff8a3d"/>'],
    ['cat', '#f0a35a', [[18, 8], [34, 24], [50, 22], [66, 24], [82, 8], [88, 36], [84, 62], [68, 82], [50, 90], [32, 82], [16, 62], [12, 36]], '<circle cx="35" cy="48" r="5" fill="#1c1c22"/><circle cx="65" cy="48" r="5" fill="#1c1c22"/><path d="M46 60H54L50 65ZM50 65q-6 9-12 3M50 65q6 9 12 3" fill="none" stroke="#1c1c22" stroke-width="2.5"/>'],
    ['crown', '#f7c948', [[14, 88], [8, 28], [24, 50], [32, 16], [41, 46], [50, 8], [59, 46], [68, 16], [76, 50], [92, 28], [86, 88], [64, 92], [36, 92]], '<circle cx="50" cy="66" r="6" fill="#e0483e"/><circle cx="28" cy="66" r="5" fill="#3f74d6"/><circle cx="72" cy="66" r="5" fill="#3da35d"/>'],
    ['tree', '#4db072', [[50, 6], [70, 28], [60, 40], [80, 58], [66, 62], [92, 82], [60, 82], [58, 96], [42, 96], [40, 82], [8, 82], [34, 62], [20, 58], [40, 40], [30, 28]], '<path d="M41 82H59L58 96H42Z" fill="#8a5a33"/><circle cx="46" cy="40" r="3.5" fill="#ffe08a"/><circle cx="58" cy="60" r="3.5" fill="#ff8a65"/><circle cx="44" cy="68" r="3.5" fill="#7fb4ff"/>']
  ];
  L.dots = async (root, back) => {
    const l = lv('learn_dots'), pool = DOTS.slice(0, Math.min(DOTS.length, 3 + l * 2)), from = PG.store.get().dotsAt || 0;
    for (let r = 0; r < 3 && alive(); r++) await new Promise(res => {
      const [w, col, pts, ex] = pool[(from + r) % pool.length]; let n = 0, idle;
      root.innerHTML = `<div class="activity lm lm-dots">${PG.progressDots(r, 3)}<div class="lm-dbox"><svg viewBox="0 0 100 100"><g class="fill"><polygon points="${pts.join(' ')}" fill="${col}"/>${ex}</g><polyline points="" fill="none" stroke="#8A5CC2" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>${pts.map(([x, y], i) => `<button class="lm-dot" style="left:${x}%;top:${y}%" aria-label="${Num(i + 1)}">${i + 1}</button>`).join('')}</div></div>`;
      const box = $('.lm-dbox', root), B = $$('.lm-dot', root), say = ['Touch the numbers in order to make a picture!']; PG.app.setInstruction(say[0], 'learn'); says(root, ...say);
      const hint = () => { clearTimeout(idle); B.forEach((b, i) => b.classList.toggle('next', i === n && (l < 3 || n === 0))); idle = setTimeout(() => B[n] && B[n].classList.add('next'), 5000); }; hint();
      B.forEach((b, i) => b.onclick = async () => { if (i < n || n >= pts.length) return; if (i !== n) { A.boop(); B[n].classList.add('next'); A.say(Num(n + 1)); return; } n++; b.classList.remove('next'); b.classList.add('on'); A.xylo(['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6'][i % 10], 0, .3); $('polyline', box).setAttribute('points', [...pts.slice(0, n), ...(n === pts.length ? [pts[0]] : [])].join(' ')); if (n < pts.length) { hint(); A.say(Num(n)); return; }
        clearTimeout(idle); await A.say(Num(n)); if (!alive() || !box.isConnected) return res(); box.classList.add('done'); A.chime(); PG.burst(box, 20); await says(root, w + '!'); await wait(1500); res(); });
    });
    if (!alive()) return; PG.store.get().dotsAt = from + 3; PG.store.save(); await PG.ui.celebrate('learn_dots', { line: 'You made pictures out of numbers!' }); alive() && back();
  };

  L.ABC_GAMES = [['cards', '🃏', '🗣️', 'Word Cards', 'butter'], ['bigsmall', 'Aa', '💞', 'Big & Little', 'pink'], ['hunt', '🔎', '🍃', 'Letter Hunt', 'mint'], ['train', '🚂', 'B', 'Letter Train', 'sky'], ['rhyme', '🎩', '🐱', 'Rhyme Time', 'lav'], ['read', '👓', '📖', 'Read It', 'peach'], ['first', '👂🏾', '🍎', 'First Sound', 'mint'], ['opp', '↔️', '🐘', 'Opposites', 'sky']];
  L.NUM_GAMES = [['board', '💯', '▶', 'Number Board', 'butter'], ['teens', '🔟', '➕', 'Count to 20', 'mint'], ['more', '⚖️', '🍎', 'More or Less', 'pink'], ['add', '➕', '➖', 'Add & Take Away', 'sky'], ['missing', '❓', '7', 'Missing Number', 'lav'], ['dots', '✨', '🏠', 'Dot to Dot', 'peach'], ['bigger', '🐘', '9', 'Which Is Bigger?', 'mint'], ['order', '🔢', '🚃', 'Line Them Up', 'pink']];
  L.buttons = list => list.map(([k, a, b, name, c]) => `<button class="sub-btn" data-a="learn_${k}" style="--c:var(--${c})" aria-label="${name}"><span class="${a.length < 3 && /\w/.test(a) ? 'txt' : ''}">${a}</span><small>${b}</small>${k === 'cards' || k === 'board' ? '' : L.badge('learn_' + k)}</button>`).join('');
  L.routes = (list, isAlive, back) => { L.alive = isAlive; return Object.fromEntries(list.map(([k]) => ['learn_' + k, r => L[k](r, back)])); };

  PG.voiceData = PG.voiceData || {};
  PG.voiceData.learn = { lines: () => ['Find the big letter that matches!', 'Find the little letter that matches!', "That's a match!", 'Which letter is missing from the train?', 'Choo choo!', 'What rhymes with this?', 'They rhyme!', 'Read the word. Find the picture!', 'Find all of these letters!', 'You found them all!', 'Pick a set of word cards!', 'How many do you see? Count them!', 'You counted them all!', 'Which one has less?', 'Which one has more?', 'That one has less!', 'That one has more!', 'Plus', 'Take away', 'How many is that?', 'Makes', 'Which number is missing?', 'Tap a number to hear it. Or press play and count with me!',
    'You matched big and little letters!', 'All aboard! You know your ABC order!', 'You are a rhyming star!', 'You can read words! Amazing!', 'What sharp letter eyes!', 'You learned so many words!', 'You can count all the way to twenty!', 'You know more and less!', 'You are a math superstar!', 'You know your number order!', 'You counted so high!',
    'Which one starts with this letter?', 'What letter does it start with?', 'You can hear the first letter! Amazing!', 'What is the opposite?', 'They are opposites!', 'You know your opposites!', 'Which number is the smallest?', 'Which number is the biggest?', 'That is the smallest!', 'That is the biggest!', 'You know which numbers are big!', 'Put the letters in order!', 'Put the numbers in order!', 'Perfect order!', 'You put them all in order!', 'Touch the numbers in order to make a picture!', 'You made pictures out of numbers!', ...DOTS.map(x => x[0] + '!'), ...PH.flatMap(q => [q.w, q.w2, ...(q.more || []).map(x => x[0])]).filter(Boolean).map(x => x + '!'),
    ...Array.from({ length: 101 }, (_, i) => Num(i)), ...new Set([...allWords(), ...RHYMES.flat(), ...OPP.flat()].map(x => x[0] + '!'))] };
})();
