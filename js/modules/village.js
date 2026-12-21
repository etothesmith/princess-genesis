/* MODULE 8 — FRIENDS VILLAGE: nine animal friends, each with a game or lesson.
   Ollie Owl (opposites) · Pip Penguin (bubble pop) · Benny Bear (animal sounds) · Daisy Duck (body parts & moves)
   Fifi Fox (jigsaw puzzles) · Gigi Giraffe (small & big) · Leo Lion (feelings) · Ellie Elephant (what's missing?)
   Tico Turtle (dress for the weather).
   Content: data/friends.json. Art: assets/friends/<id>_wave.png and <id>_cheer.png, assets/scenes/village.jpg (emoji fallbacks).
   Every game is 5 short rounds, gentle hints that glow after 2 tries, no timers, levels 1-3 via PG.store.level. */
(function () {
  const { $, $$, wait, pick, shuffle } = PG.ui;
  const A = PG.audio;
  const D = PG.content.map('friends');
  const ROUNDS = 5;
  let alive = false, run = 0;

  const friend = id => (D.friends || []).find(f => f.id === id);
  const art = (f, pose = 'wave', cls = '') => `<img class="fr-img ${cls}" src="assets/friends/${f.id}_${pose}.png" alt="${f.short}" draggable="false" onerror="this.outerHTML='<span class=&quot;fr-emoji ${cls}&quot;>${f.e}</span>'">`;
  PG.friendArt = (id, pose) => { const f = friend(id); return f ? art(f, pose) : ''; };
  const live = my => alive && my === run;

  PG.modules.village = {
    render(root, params = {}) {
      alive = true; run++;
      const f = params.friend && friend(params.friend);
      f ? play(root, f) : village(root);
    },
    leave() { alive = false; run++; A.stopSpeech(); }
  };

  /* ---------------- the village ---------------- */
  function village(root) {
    root.setAttribute('style', PG.sceneBg('village'));
    const done = PG.store.get().completed;
    root.innerHTML = `<div class="village">
      <div class="fr-grid">${D.friends.map((f, i) => `
        <button class="fr-house pop-in" data-id="${f.id}" style="--c:${f.color};animation-delay:${i * 50}ms" aria-label="${f.name}: ${f.title}">
          <span class="fr-art">${art(f)}</span>${done['friend_' + f.id] ? '<span class="book-star">⭐</span>' : ''}
          <span class="fr-label">${f.short}</span><span class="fr-title">${f.title}</span>
        </button>`).join('')}</div></div>`;
    $$('.fr-house', root).forEach(b => b.onclick = () => {
      const f = friend(b.dataset.id); A.sparkle(); PG.burst(b, 10);
      b.classList.add('chosen'); setTimeout(() => alive && PG.app.go('village', { friend: f.id }), 450);
    });
    PG.app.instruct("Welcome to the Friends Village! Tap a friend to play with them!", 'village_hub');
  }

  /* ---------------- game frame ---------------- */
  async function play(root, f) {
    const my = run;
    root.setAttribute('style', PG.sceneBg('village'));
    root.innerHTML = `<div class="fr-game" style="--c:${f.color}">
      <div class="fr-host"><button class="fr-host-art" aria-label="${f.short}">${art(f)}</button><div class="fr-say"></div></div>
      <div class="fr-dots">${Array.from({ length: ROUNDS }, () => '<i></i>').join('')}</div>
      <div class="fr-area"></div></div>`;
    const host = $('.fr-host-art', root);
    host.onclick = () => { host.classList.remove('hop'); void host.offsetWidth; host.classList.add('hop'); A.giggle(); };
    const ctx = {
      root, f, area: $('.fr-area', root), level: PG.store.level('friend_' + f.id), my,
      say(t, id) { $('.fr-say', root).textContent = t; PG.app.setInstruction(t, id || null); return A.say(t); },
      pose(p) { host.innerHTML = art(f, p); },
      dot(i) { const d = $$('.fr-dots i', root)[i]; if (d) d.classList.add('on'); },
      async yes(el, line) { A.chime(); if (el) PG.burst(el, 12); ctx.pose('cheer'); await ctx.say(line); await wait(300); ctx.pose('wave'); },
      tries: PG.ui.tries()
    };
    await ctx.say(f.hello, 'friend_hello_' + f.id);
    if (!live(my)) return;
    const ok = await GAMES[f.game](ctx);
    if (!ok || !live(my)) return;
    ctx.pose('cheer');
    await PG.ui.celebrate('friend_' + f.id, { line: `${pick(['Hooray!', 'You did it!', 'Amazing!'])} ${f.short} is so happy you came to play!` });
    if (live(my)) PG.app.go('village');
  }

  // pick-the-right-picture round: options [{html, ok, label}] -> resolves when the right one is tapped
  function choose(ctx, opts, { cls = '', hint, right }) {
    return new Promise(res => {
      ctx.tries.reset();
      ctx.area.innerHTML = `<div class="fr-choices ${cls}">${opts.map((o, i) => `<button class="fr-choice pop-in" data-i="${i}"${o.ok ? ' data-ok="1"' : ''} style="animation-delay:${i * 70}ms" aria-label="${o.label || ''}">${o.html}</button>`).join('')}</div>`;
      const btns = $$('.fr-choice', ctx.area), good = btns[opts.findIndex(o => o.ok)];
      btns.forEach((b, i) => b.onclick = async () => {
        if (!live(ctx.my)) return;
        if (opts[i].ok) { btns.forEach(x => x.disabled = true); b.classList.add('right'); await ctx.yes(b, typeof right === 'function' ? right(opts[i]) : right); res(true); }
        else ctx.tries.miss(b, typeof hint === 'function' ? hint(opts[i]) : hint, good);
      });
    });
  }
  const big = e => `<span class="fr-big">${e}</span>`;

  /* ======================= the nine games ======================= */
  const GAMES = {
    // OLLIE — opposites
    async opposites(ctx) {
      const set = shuffle(D.opposites).slice(0, ROUNDS);
      for (let i = 0; i < set.length; i++) {
        const o = set[i], askA = Math.random() < .5, w = askA ? o.word[0] : o.word[1];
        ctx.say(`Which one is ${w}?`);
        const opts = shuffle([{ html: big(o.a), ok: askA, label: o.an }, { html: big(o.b), ok: !askA, label: o.bn }]);
        await choose(ctx, opts, { cls: 'two', hint: `Hmm, look again. Which one is ${w}?`, right: `Yes! ${cap(askA ? o.an : o.bn)} is ${w}! ${cap(o.word[0])} and ${o.word[1]} are opposites!` });
        if (!live(ctx.my)) return false; ctx.dot(i);
      }
      return true;
    },

    // PIP — bubble pop: float bubbles, pop the one Pip asks for
    async bubbles(ctx) {
      const B = D.bubbles, L = ctx.level;
      const mode = L === 1 ? 'colors' : L === 2 ? 'numbers' : 'letters';
      for (let i = 0; i < ROUNDS; i++) {
        let pool, target, label, show;
        if (mode === 'colors') { pool = shuffle(B.colors).slice(0, 4); target = pick(pool); label = c => `the ${c[0]} bubble`; show = c => ''; }
        else if (mode === 'numbers') { pool = shuffle(B.numbers.slice(0, 5 + i)).slice(0, 4); target = pick(pool); label = n => `number ${n}`; show = n => n; }
        else { pool = shuffle(B.letters).slice(0, 4); target = pick(pool); label = l => `the letter ${l}`; show = l => l; }
        ctx.say(`Pop ${label(target)}!`);
        await new Promise(res => {
          ctx.tries.reset();
          ctx.area.innerHTML = `<div class="bubble-tank">${pool.map((p, k) => {
            const col = mode === 'colors' ? p[1] : ['#A9D6F5', '#C9B6F2', '#B6EBD3', '#FFE08A'][k % 4];
            return `<button class="bubble" data-k="${k}"${p === target ? ' data-ok="1"' : ''} style="--bc:${col};--x:${8 + k * 22 + Math.random() * 6}%;--d:${(Math.random() * 2).toFixed(2)}s" aria-label="${label(p)}"><span>${show(p)}</span></button>`;
          }).join('')}</div>`;
          const bs = $$('.bubble', ctx.area), good = bs[pool.indexOf(target)];
          bs.forEach((b, k) => b.onclick = async () => {
            if (pool[k] === target) {
              bs.forEach(x => x.disabled = true); b.classList.add('popped'); A.pop(); PG.burst(b, 14, ['🫧', '✨', '💧']);
              await ctx.yes(null, `Pop! You found ${label(target)}!`); res();
            } else ctx.tries.miss(b, `That's ${label(pool[k])}. Find ${label(target)}!`, good);
          });
        });
        if (!live(ctx.my)) return false; ctx.dot(i);
      }
      return true;
    },

    // BENNY — who says that?
    async sounds(ctx) {
      const set = shuffle(D.sounds).slice(0, ROUNDS), n = ctx.level === 1 ? 2 : 3;
      for (let i = 0; i < set.length; i++) {
        const a = set[i];
        const opts = shuffle([a, ...shuffle(D.sounds.filter(x => x !== a)).slice(0, n - 1)]).map(x => ({ html: big(x.e), ok: x === a, label: x.n }));
        ctx.area.innerHTML = '';
        await ctx.say(`Listen! ${a.s} Who says ${a.s.split('!')[0].toLowerCase()}?`);
        if (!live(ctx.my)) return false;
        await choose(ctx, opts, { cls: n === 2 ? 'two' : '', hint: o => `That's the ${o.label}. Listen again: ${a.s}`, right: `Yes! The ${a.n} says ${a.s}` });
        if (!live(ctx.my)) return false; ctx.dot(i);
      }
      return true;
    },

    // DAISY — Daisy says: find body parts, and do the moves
    async body(ctx) {
      const finds = shuffle(D.body.find), moves = shuffle(D.body.moves);
      for (let i = 0; i < ROUNDS; i++) {
        if (i % 2 === 1) {                                     // a move round: she does it, then taps "I did it!"
          const m = moves[i];
          ctx.area.innerHTML = `<div class="fr-move pop-in">${big(m.e)}<button class="fr-did" aria-label="I did it!">👍</button></div>`;
          ctx.say(m.say); (A[m.fx] || A.chime)();
          await new Promise(res => $('.fr-did', ctx.area).onclick = async () => { await ctx.yes($('.fr-did', ctx.area), pick(['Great job!', 'Wow, you did it!', 'So fun!'])); res(); });
        } else {
          const p = finds[i], opts = shuffle([p, ...shuffle(D.body.find.filter(x => x !== p)).slice(0, 2)]).map(x => ({ html: big(x.e), ok: x === p, label: x.n }));
          ctx.say(`${p.do} Now tap the ${p.n}!`);
          await choose(ctx, opts, { hint: o => `That's the ${o.label}. Find the ${p.n}!`, right: `Yes! That's the ${p.n}!` });
        }
        if (!live(ctx.my)) return false; ctx.dot(i);
      }
      return true;
    },

    // FIFI — jigsaw puzzles from the app's own pictures
    async puzzle(ctx) {
      const avail = D.puzzles.filter(p => PG.assetOk['scenes.' + p.scene]);
      const set = shuffle(avail.length ? avail : [{ scene: null, n: 'the rainbow' }]);
      const cols = ctx.level === 1 ? 2 : 2, rows = ctx.level === 1 ? 1 : ctx.level === 2 ? 2 : 3;
      for (let i = 0; i < Math.min(ROUNDS, 3); i++) {
        const pz = set[i % set.length], src = pz.scene ? PG.assetOk['scenes.' + pz.scene] : '';
        const N = cols * rows, bgSize = `${cols * 100}% ${rows * 100}%`;
        const pieceStyle = k => `background-image:${src ? `url('${src}')` : 'linear-gradient(135deg,#F9C6D8,#FFE08A,#B6EBD3,#A9D6F5,#C9B6F2)'};background-size:${bgSize};background-position:${cols > 1 ? (k % cols) / (cols - 1) * 100 : 0}% ${rows > 1 ? Math.floor(k / cols) / (rows - 1) * 100 : 0}%`;
        ctx.area.innerHTML = `<div class="jig"><div class="jig-board" style="--cols:${cols};--rows:${rows}">${Array.from({ length: N }, (_, k) => `<div class="jig-slot" data-k="${k}"></div>`).join('')}</div>
          <div class="jig-tray">${shuffle([...Array(N).keys()]).map(k => `<button class="jig-piece" data-k="${k}" style="${pieceStyle(k)}" aria-label="puzzle piece"></button>`).join('')}</div></div>`;
        ctx.say(`Let's fix the picture of ${pz.n}! Drag each piece to its spot.`);
        await new Promise(res => {
          let placed = 0;
          $$('.jig-piece', ctx.area).forEach(pc => {
            const k = +pc.dataset.k, slot = $(`.jig-slot[data-k="${k}"]`, ctx.area);
            PG.ui.makeDraggable(pc, {
              targets: () => $$('.jig-slot:not(.full)', ctx.area),
              onDrop: t => {
                if (t !== slot) { A.boop(); slot.classList.add('glow-hint'); setTimeout(() => slot.classList.remove('glow-hint'), 1400); return false; }
                place(); return true;
              },
              onTap: () => place()
            });
            function place() {
              if (slot.classList.contains('full')) return;
              slot.classList.add('full'); slot.setAttribute('style', pieceStyle(k)); pc.remove(); A.xylo(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'][placed % 6]); PG.burst(slot, 6);
              if (++placed === N) { $('.jig-board', ctx.area).classList.add('done'); ctx.yes($('.jig-board', ctx.area), `Ta-da! You fixed the picture of ${pz.n}!`).then(res); }
            }
          });
        });
        if (!live(ctx.my)) return false; ctx.dot(i); if (i === 2) { ctx.dot(3); ctx.dot(4); }
      }
      return true;
    },

    // GIGI — small and big
    async sizes(ctx) {
      for (let i = 0; i < ROUNDS; i++) {
        const it = pick(D.sizes), L = ctx.level;
        const sizes = L === 1 ? [0.55, 1.25] : [0.45, 0.85, 1.3];
        const askBig = L === 1 ? true : Math.random() < .5;
        const target = askBig ? sizes[sizes.length - 1] : sizes[0];
        const w = L === 1 ? 'bigger' : askBig ? 'biggest' : 'smallest';
        ctx.say(`Which ${it.n} is the ${w}?`);
        const opts = shuffle(sizes).map(s => ({ html: `<span class="fr-big" style="font-size:calc(var(--bigf) * ${s})">${it.e}</span>`, ok: s === target, label: it.n }));
        await choose(ctx, opts, { cls: 'sizes', hint: `Look again! Find the ${w} ${it.n}.`, right: `Yes! That ${it.n} is the ${w}!` });
        if (!live(ctx.my)) return false; ctx.dot(i);
      }
      return true;
    },

    // LEO — feelings
    async feelings(ctx) {
      const F = D.feelings, set = shuffle(F.rounds).slice(0, ROUNDS), n = ctx.level === 1 ? 2 : 3;
      for (let i = 0; i < set.length; i++) {
        const r = set[i], others = shuffle(Object.keys(F.faces).filter(k => k !== r.ans)).slice(0, n - 1);
        ctx.area.innerHTML = `<div class="fr-scene pop-in">${big(r.e)}</div>`;
        await ctx.say(`${r.story} How does Leo feel?`);
        if (!live(ctx.my)) return false;
        const opts = shuffle([r.ans, ...others]).map(k => ({ html: `${big(F.faces[k])}<b>${k}</b>`, ok: k === r.ans, label: k }));
        await choose(ctx, opts, { cls: 'faces', hint: o => `Hmm. ${r.story} Would Leo feel ${o.label}?`, right: `Yes! Leo feels ${r.ans}. ${r.tip}` });
        if (!live(ctx.my)) return false; ctx.dot(i);
      }
      return true;
    },

    // ELLIE — what's missing?
    async missing(ctx) {
      const n = ctx.level + 2;
      for (let i = 0; i < ROUNDS; i++) {
        const set = shuffle(D.missing).slice(0, n), gone = pick(set);
        ctx.area.innerHTML = `<div class="miss-row">${set.map(x => `<span class="miss-it pop-in">${x.e}</span>`).join('')}</div><button class="fr-did" aria-label="Ready">👀</button>`;
        await ctx.say('Look carefully at all the things! Then tap the eyes.');
        await new Promise(res => $('.fr-did', ctx.area).onclick = res);
        if (!live(ctx.my)) return false;
        ctx.area.innerHTML = `<div class="miss-row covered">${set.map(() => `<span class="miss-it">🎁</span>`).join('')}</div>`;
        A.whoosh(); await wait(900);
        ctx.area.innerHTML = `<div class="miss-row">${set.map(x => `<span class="miss-it ${x === gone ? 'gone' : 'pop-in'}">${x === gone ? '❔' : x.e}</span>`).join('')}</div><div class="miss-q"></div>`;
        ctx.say("Toot toot! Something is missing! What's missing?");
        const opts = shuffle([gone, ...shuffle(set.filter(x => x !== gone)).slice(0, 2)]).map(x => ({ html: big(x.e), ok: x === gone, label: x.n }));
        const wrap = $('.miss-q', ctx.area); const keep = ctx.area; ctx.area = wrap;
        await choose(ctx, opts, { hint: o => `The ${o.label} is still here! What's missing?`, right: `Yes! The ${gone.n} was missing! What a good memory!` });
        ctx.area = keep;
        if (!live(ctx.my)) return false; ctx.dot(i);
      }
      return true;
    },

    // TICO — dress for the weather
    async weather(ctx) {
      const set = shuffle(D.weather);
      for (let i = 0; i < ROUNDS; i++) {
        const w = set[i % set.length], good = pick(w.ok), n = ctx.level === 1 ? 2 : 3;
        ctx.area.innerHTML = `<div class="fr-scene weather-${w.w} pop-in">${big(w.e)}</div>`;
        await ctx.say(`${w.say} What should Tico wear?`);
        if (!live(ctx.my)) return false;
        const opts = shuffle([good, ...shuffle(w.no).slice(0, n - 1)]).map(x => ({ html: big(x[0]), ok: x === good, label: x[1] }));
        const area = ctx.area; ctx.area = document.createElement('div'); area.appendChild(ctx.area);
        await choose(ctx, opts, { hint: o => `Hmm, ${o.label}? It's ${w.w}! Try something else.`, right: `Yes! ${cap(good[1])} is perfect when it's ${w.w}!` });
        ctx.area = area;
        if (!live(ctx.my)) return false; ctx.dot(i);
      }
      return true;
    }
  };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  PG.voiceData.village = { D };
})();
