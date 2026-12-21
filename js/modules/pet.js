/* MODULE 7 — MY PET: adopt a baby pet (kitten, puppy, bunny, baby unicorn), name it, and look after it.
   Daily tasks (reset each morning): breakfast, hug, play ball, brush, bubble bath, bedtime.
   Needs drift down slowly in real time but never hurt the pet — it only asks nicely (no punishment, no timers).
   Voice pop-ups: the home screen pet tells her what it needs (PG.pet.nudge), and the pet room keeps cueing the next task.
   Content: data/pets.json (species, names, foods, tasks, every spoken line). Art: assets/pets/<species>/<mood>.png,
   assets/pets/items/<item>.png, assets/scenes/pet_room.jpg — all with emoji fallbacks. */
(function () {
  const { $, $$, wait, pick } = PG.ui;
  const A = PG.audio;
  const DB = PG.content.map('pets');
  const NEEDS = ['food', 'clean', 'fun', 'rest', 'love'];
  const DECAY = { food: 12, clean: 6, fun: 10, rest: 5, love: 8 };          // points per hour, floor 10
  const ITEM_E = { bowl: '🥣', carrot: '🥕', fish: '🐟', sponge: '🧽', tub: '🛁', brush: '🪮', ball: '⚽', bed: '🛏️', nightlight: '🌙' };
  let alive = false, idleT = 0;

  const store = () => PG.store.get();
  const P = () => store().pet;
  const species = id => (DB.species || []).find(s => s.id === (id || (P() && P().species)));
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const hour = () => new Date().getHours();
  const line = (k, extra = {}) => {
    const p = P(), sp = species();
    let t = (DB.lines || {})[k] || '';
    const vars = Object.assign({ name: p ? p.name : '', pet: sp ? sp.name : 'pet' }, extra);
    return t.replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '');
  };
  const petImg = (sp, mood, cls = '') => `<img class="pet-img ${cls}" src="assets/pets/${sp.id}/${mood}.png" alt="${sp.name}" draggable="false" onerror="this.outerHTML='<span class=&quot;pet-emoji ${cls}&quot;>${sp.e}</span>'">`;
  const itemImg = (k, cls = '') => `<img class="pet-item-img ${cls}" src="assets/pets/items/${k}.png" alt="" draggable="false" onerror="this.outerHTML='<span class=&quot;emoji&quot;>${ITEM_E[k] || '✨'}</span>'">`;

  /* ---------------- state ---------------- */
  function tick() {
    const p = P(); if (!p) return;
    const now = Date.now(), hrs = Math.min(48, Math.max(0, (now - (p.t || now)) / 36e5));
    NEEDS.forEach(k => p.needs[k] = Math.max(10, (p.needs[k] ?? 70) - DECAY[k] * hrs));
    p.t = now;
    if (p.day !== dayKey()) { p.day = dayKey(); p.tasks = {}; p.celebrated = false; }
    if (p.asleepUntil && now >= p.asleepUntil) { p.asleepUntil = 0; p.woke = true; p.needs.rest = 100; }
    PG.store.save();
  }
  const asleep = () => { const p = P(); return !!(p && p.asleepUntil && Date.now() < p.asleepUntil); };
  const done = id => !!(P() && P().tasks[id]);
  // what does the pet need next?  -> { task, key }
  function next() {
    const p = P(); if (!p || asleep()) return null;
    const h = hour();
    if (!done('breakfast')) return { task: 'feed', key: h < 11 ? 'nudge_breakfast_morning' : 'nudge_breakfast', id: 'breakfast' };
    if (p.needs.food < 40) return { task: 'feed', key: 'nudge_snack', id: 'snack' };
    if (h >= 18 && !done('bedtime') && done('bath')) return { task: 'bed', key: 'nudge_bedtime', id: 'bedtime' };
    for (const [id, task] of [['hug', 'hug'], ['play', 'play'], ['brush', 'brush'], ['bath', 'bath']]) if (!done(id)) return { task, key: 'nudge_' + id, id };
    if (!done('bedtime') && h >= 17) return { task: 'bed', key: 'nudge_bedtime', id: 'bedtime' };
    return null;
  }
  function mood() {
    if (asleep()) return 'sleeping';
    const n = next(); if (!n) return 'happy';
    return { feed: 'hungry', bath: 'messy', bed: 'sleepy', play: 'wave', hug: 'wave', brush: 'happy' }[n.task] || 'happy';
  }
  function finish(id, needs) {
    const p = P(); Object.assign(p.needs, needs);
    if (id) p.tasks[id] = true;
    PG.store.save();
  }

  /* ---------------- home-screen voice pop-up ---------------- */
  let nudgedThisSession = false;
  PG.pet = {
    tick, next, mood, asleep, species, line,
    // markup for the little pet that lives on the home screen
    hubHTML() {
      tick(); const p = P();
      if (!p) return `<button class="hub-pet adopt" aria-label="A surprise pet"><span class="hp-art">${PG.prop('basket', '🧺')}</span><span class="hp-bow">🎀</span></button>`;
      const sp = species(); if (!sp) return '';
      return `<button class="hub-pet ${asleep() ? 'zzz' : ''}" aria-label="${p.name}"><span class="hp-art">${petImg(sp, mood())}</span>${next() ? '<span class="hp-alert">❗</span>' : ''}</button>`;
    },
    // shows a speech pop-up and says what the pet needs (rate-limited); returns the promise of the spoken line
    nudge(root, force) {
      const p = P(), now = Date.now();
      let text;
      if (!p) { if (nudgedThisSession && !force) return; text = line('nudge_adopt'); }
      else {
        const n = next(); if (!n) return;
        if (!force && nudgedThisSession && now - (p.lastNudge || 0) < 8 * 60e3) return;
        p.lastNudge = now; PG.store.save(); text = line(n.key);
      }
      nudgedThisSession = true;
      const pet = $('.hub-pet', root); if (!pet) return;
      $$('.pet-pop', root).forEach(x => x.remove());
      const pop = document.createElement('button'); pop.className = 'pet-pop pop-in'; pop.setAttribute('aria-label', 'Go to my pet');
      pop.innerHTML = `<span class="pp-text">${text}</span><span class="pp-go">${p ? '💕' : '🎁'}</span>`;
      root.appendChild(pop);
      pop.onclick = () => { A.sparkle(); PG.app.go('pet'); };
      setTimeout(() => pop.isConnected && pop.classList.add('fade'), 9000);
      setTimeout(() => pop.remove(), 10000);
      pet.classList.add('calling');
      return A.say(text);
    }
  };

  /* ======================= MODULE ======================= */
  PG.modules.pet = {
    render(root) { alive = true; busy = false; tick(); P() ? room(root) : adopt(root); },
    leave() { alive = false; clearTimeout(idleT); A.stopSpeech(); PG.store.save(); }
  };

  /* ---------------- adoption ---------------- */
  function adopt(root) {
    root.setAttribute('style', PG.sceneBg('petroom'));
    root.innerHTML = `<div class="pet-adopt">
      <div class="pa-basket">${PG.prop('basket', '🧺')}</div>
      <div class="pa-grid">${DB.species.map(sp => `<button class="pa-card pop-in" data-s="${sp.id}" aria-label="${sp.name}">${petImg(sp, 'happy')}<span>${sp.e}</span></button>`).join('')}</div>
      <button class="pa-ok hidden" aria-label="This one!">✔️</button></div>`;
    let chosen = null;
    $$('.pa-card', root).forEach(b => b.onclick = () => {
      const sp = species(b.dataset.s); chosen = sp;
      $$('.pa-card', root).forEach(x => x.classList.toggle('on', x === b));
      b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); PG.burst(b, 10); A.giggle();
      $('.pa-ok', root).classList.remove('hidden');
      A.say(sp.say + ' ' + line('adopt_confirm'));
    });
    $('.pa-ok', root).onclick = () => { if (!chosen) return; A.chime(); names(root, chosen); };
    PG.app.instruct(line('adopt_pick'), 'pet_adopt');
  }
  function names(root, sp) {
    root.innerHTML = `<div class="pet-adopt">
      <div class="pa-hero">${petImg(sp, 'wave', 'big')}</div>
      <div class="pa-names">${sp.names.map(n => `<button class="pa-name pop-in" data-n="${n}">${n}</button>`).join('')}</div>
      <button class="pa-ok hidden" aria-label="This name!">✔️</button></div>`;
    let nm = null;
    $$('.pa-name', root).forEach(b => b.onclick = () => {
      nm = b.dataset.n; $$('.pa-name', root).forEach(x => x.classList.toggle('on', x === b));
      PG.burst(b, 8); A.pop(); A.say(nm + '!'); $('.pa-ok', root).classList.remove('hidden');
    });
    $('.pa-ok', root).onclick = async () => {
      if (!nm) return;
      store().pet = { species: sp.id, name: nm, born: Date.now(), t: Date.now(), day: dayKey(), tasks: {}, needs: { food: 50, clean: 70, fun: 60, rest: 80, love: 60 } };
      PG.store.save(); A.sparkle(); PG.ui.confetti && PG.ui.confetti(40);
      await A.say(line('welcome_pet'));
      if (alive) room(root);
    };
    PG.app.instruct(line('name_pick', { pet: sp.name }), 'pet_name_' + sp.id);
  }

  /* ---------------- the pet room ---------------- */
  function room(root, say = true) {
    tick();
    const p = P(), sp = species(); if (!sp) { store().pet = null; return adopt(root); }
    root.setAttribute('style', PG.sceneBg('petroom'));
    const night = asleep() && hour() >= 18 || asleep() && hour() < 6;
    root.innerHTML = `<div class="pet-room ${night ? 'night' : ''}">
      <div class="pet-tasks">${DB.tasks.map(t => `<span class="pt ${done(t.id) ? 'done' : ''}" title="${t.label}">${t.item ? itemImg(t.item) : `<span class="emoji">${t.e}</span>`}<i>${done(t.id) ? '⭐' : ''}</i></span>`).join('')}</div>
      <div class="pet-name">${p.name}</div>
      <div class="pet-stage">
        <div class="pet-bubble hidden"></div>
        <button class="pet-sprite" aria-label="${p.name}">${petImg(sp, mood())}</button>
        <div class="pet-prop"></div>
      </div>
      <div class="pet-tray"></div>
      <div class="pet-actions">
        <button class="pa" data-a="feed" aria-label="Feed">${itemImg('bowl')}</button>
        <button class="pa" data-a="hug" aria-label="Hug"><span class="emoji">💕</span></button>
        <button class="pa" data-a="play" aria-label="Play">${itemImg('ball')}</button>
        <button class="pa" data-a="brush" aria-label="Brush">${itemImg('brush')}</button>
        <button class="pa" data-a="bath" aria-label="Bath">${itemImg('tub')}</button>
        <button class="pa" data-a="bed" aria-label="Bedtime">${itemImg('bed')}</button>
      </div></div>`;
    const n = next();
    $$('.pa', root).forEach(b => {
      b.classList.toggle('glow', !!n && n.task === b.dataset.a);
      b.onclick = () => { if (busy) return; A.pop(); PG.burst(b, 6); ACT[b.dataset.a](root); };
    });
    $('.pet-sprite', root).onclick = () => {
      if (busy) return;
      if (asleep()) { bubble(root, '💤'); return A.say(line('asleep')); }
      const s = $('.pet-sprite', root); s.classList.remove('hop'); void s.offsetWidth; s.classList.add('hop');
      hearts(root, 3); A.giggle(); A.say(sp.sound);
    };
    if (p.woke) { p.woke = false; PG.store.save(); }
    if (say) {
      const first = asleep() ? line('asleep') : n ? line('hello') + ' ' + line(n.key) : line(done('bedtime') ? 'all_done' : 'later_bedtime');
      PG.app.setInstruction(first, null); A.say(first);
      if (n) bubble(root, taskEmoji(n.task));
    }
    idle(root);
  }
  const taskEmoji = t => ({ feed: '🍽️', hug: '💕', play: '⚽', brush: '✨', bath: '🫧', bed: '💤' })[t];
  function bubble(root, t) { const b = $('.pet-bubble', root); if (!b) return; b.textContent = t; b.classList.remove('hidden', 'pop-in'); void b.offsetWidth; b.classList.add('pop-in'); }
  function hearts(root, k = 5, chars = ['💕', '💜', '💗']) {
    const s = $('.pet-sprite', root); if (s) PG.burst(s, k, chars);
  }
  // gentle reminder if she wanders off for a while
  function idle(root) {
    clearTimeout(idleT);
    idleT = setTimeout(() => {
      if (!alive || busy) return idle(root);
      const n = next(); if (n) { A.say(line(n.key)); bubble(root, taskEmoji(n.task)); }
      idle(root);
    }, 30000);
  }
  function setMood(root, m) { const s = $('.pet-sprite', root); if (s) s.innerHTML = petImg(species(), m); }
  function refreshTasks(root) { room(root, false); }
  let busy = false;
  async function complete(root, id, needs, key) {
    finish(id, needs);
    hearts(root, 8); A.chime();
    await A.say(line(key));
    busy = false;
    if (!alive) return;
    const p = P();
    if (DB.tasks.every(t => p.tasks[t.id]) && !p.celebrated) {
      p.celebrated = true; PG.store.save();
      await PG.ui.celebrate('pet_day', { line: line('all_done') });
      if (alive) room(root);
      return;
    }
    refreshTasks(root);
    const n = next(); if (n) { await wait(400); if (alive && !busy) { A.say(line(n.key)); bubble(root, taskEmoji(n.task)); } }
  }
  function sleepingGuard(root) {
    if (!asleep()) return false;
    bubble(root, '💤'); A.say(line('asleep')); return true;
  }

  /* ---------------- care activities ---------------- */
  const ACT = {
    feed(root) {
      if (sleepingGuard(root)) return;
      busy = true;
      const sp = species(), tray = $('.pet-tray', root);
      tray.innerHTML = DB.foods.map(f => `<button class="food drag pop-in" data-f="${f.id}" aria-label="${f.name}">${itemImg(f.id)}</button>`).join('');
      setMood(root, 'hungry'); A.say(line('feed_ask'));
      const target = $('.pet-sprite', root);
      const eat = async (fb) => {
        const f = DB.foods.find(x => x.id === fb.dataset.f); tray.innerHTML = '';
        setMood(root, 'eating'); [0, 350, 700, 1050].forEach(w => setTimeout(() => A.pop(), w));
        await wait(1600); if (!alive) return;
        setMood(root, 'happy');
        const fav = sp.favorite === f.id;
        const id = done('breakfast') ? null : 'breakfast';
        complete(root, id, { food: 100, love: Math.min(100, P().needs.love + (fav ? 20 : 8)) }, fav ? 'feed_fav' : 'feed_ok');
      };
      $$('.food', tray).forEach(fb => {
        PG.ui.makeDraggable(fb, { targets: () => [target], onDrop: () => { eat(fb); return true; }, onTap: () => eat(fb) });
      });
    },
    hug(root) {
      if (sleepingGuard(root)) return;
      busy = true; let n = 0;
      const s = $('.pet-sprite', root); setMood(root, 'wave'); A.say(line('hug_ask'));
      s.onclick = () => {
        n++; hearts(root, 6); A.xylo(['C6', 'E6', 'G6', 'C7'][Math.min(3, n - 1)], 0, 0.25);
        s.classList.remove('squish'); void s.offsetWidth; s.classList.add('squish');
        if (n >= 3) { s.onclick = null; complete(root, 'hug', { love: 100 }, 'hug_done'); }
      };
    },
    play(root) {
      if (sleepingGuard(root)) return;
      busy = true; let n = 0;
      const prop = $('.pet-prop', root), s = $('.pet-sprite', root);
      prop.innerHTML = `<button class="pet-ball pop-in" aria-label="Ball">${itemImg('ball')}</button>`;
      const ball = $('.pet-ball', prop); A.say(line('play_ask'));
      ball.onclick = async () => {
        if (ball.classList.contains('fly')) return;
        n++; ball.classList.add('fly'); A.whoosh();
        setMood(root, 'playing'); s.classList.remove('hop'); void s.offsetWidth; s.classList.add('hop');
        A.say(['One!', 'Two!', 'Three!', 'Four!', 'Five!'][n - 1]);
        await wait(900); if (!alive) return;
        ball.classList.remove('fly'); setMood(root, 'happy');
        if (n >= 5) { prop.innerHTML = ''; complete(root, 'play', { fun: 100, love: Math.min(100, P().needs.love + 10) }, 'play_done'); }
      };
    },
    brush(root) { scrub(root, 'brush', 'brush_ask', () => complete(root, 'brush', { love: 100, clean: Math.min(100, P().needs.clean + 20) }, 'brush_done'), ['✨', '✦', '💫'], 'happy'); },
    bath(root) {
      if (sleepingGuard(root)) return;
      const prop = $('.pet-prop', root);
      prop.innerHTML = `<div class="pet-tub">${itemImg('tub')}</div>`;
      setMood(root, 'messy');
      scrub(root, 'sponge', 'bath_ask', async () => {
        busy = true;
        setMood(root, 'bubbly'); A.say(line('bath_rinse'));
        prop.insertAdjacentHTML('beforeend', `<button class="pet-rinse pop-in" aria-label="Rinse">💧</button>`);
        $('.pet-rinse', prop).onclick = async () => {
          $('.pet-rinse', prop).remove(); A.whoosh();
          const s = $('.pet-sprite', root); PG.burst(s, 14, ['💧', '💦', '✨']);
          await wait(900); if (!alive) return;
          prop.innerHTML = ''; setMood(root, 'happy');
          complete(root, 'bath', { clean: 100 }, 'bath_done');
        };
      }, ['🫧', '🫧', '○'], 'messy');
    },
    bed(root) {
      if (sleepingGuard(root)) return;
      busy = true;
      const prop = $('.pet-prop', root);
      prop.innerHTML = `<div class="pet-bed">${itemImg('bed')}</div><button class="pet-light pop-in" aria-label="Night light">${itemImg('nightlight')}</button>`;
      setMood(root, 'sleepy'); A.say(line('bed_ask'));
      $('.pet-light', prop).onclick = async () => {
        $('.pet-light', prop).disabled = true;
        $('.pet-room', root).classList.add('night'); setMood(root, 'sleeping');
        A.playMelody([['E5', 1], ['D5', 1], ['C5', 2], ['G4', 2], ['C5', 3]], { bpm: 70, inst: 'harp', drums: false });
        const p = P(), h = hour();
        if (h >= 18 || h < 5) { const w = new Date(); if (h >= 18) w.setDate(w.getDate() + 1); w.setHours(6, 0, 0, 0); p.asleepUntil = w.getTime(); }
        else p.asleepUntil = Date.now() + 45000;            // a daytime nap
        finish('bedtime', { rest: 100 });
        hearts(root, 6, ['💤', '✨', '⭐']);
        await A.say(line(p.asleepUntil - Date.now() > 3600e3 ? 'bed_done' : 'nap_done'));
        busy = false;
        if (!alive) return;
        if (p.asleepUntil - Date.now() < 3600e3) setTimeout(() => { if (!alive) return; tick(); room(root, false); A.say(line('nap_wake')); }, Math.max(1000, p.asleepUntil - Date.now() + 500));
        else room(root, false);
        const pp = P(); if (DB.tasks.every(t => pp.tasks[t.id]) && !pp.celebrated) { pp.celebrated = true; PG.store.save(); await PG.ui.celebrate('pet_day', { line: line('all_done') }); alive && room(root, false); }
      };
    }
  };

  // drag a tool (sponge / brush) over the pet; enough scrubbing completes the step
  function scrub(root, tool, askKey, onDone, chars, startMood) {
    if (sleepingGuard(root)) return;
    busy = true;
    const stage = $('.pet-stage', root), s = $('.pet-sprite', root);
    if (startMood) setMood(root, startMood);
    stage.insertAdjacentHTML('beforeend', `<div class="pet-tool pop-in">${itemImg(tool)}</div>`);
    const toolEl = $('.pet-tool', stage);
    A.say(line(askKey));
    let dist = 0, last = null, spawned = 0, finished = false;
    const NEED = 2200;
    const move = e => {
      const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      toolEl.style.left = x + 'px'; toolEl.style.top = y + 'px'; toolEl.classList.add('held');
      const sr = s.getBoundingClientRect();
      const over = e.clientX > sr.left && e.clientX < sr.right && e.clientY > sr.top && e.clientY < sr.bottom;
      if (last && over) {
        dist += Math.hypot(x - last[0], y - last[1]);
        if (dist / 140 > spawned) { spawned++; const b = document.createElement('span'); b.className = 'scrub-fx'; b.textContent = chars[spawned % chars.length]; b.style.left = x + 'px'; b.style.top = y + 'px'; stage.appendChild(b); setTimeout(() => b.remove(), 1400); if (spawned % 3 === 0) A.xylo(pick(['C6', 'D6', 'E6', 'G6']), 0, 0.12); }
      }
      last = [x, y];
      if (!finished && dist > NEED) { finished = true; cleanup(); onDone(); }
    };
    const down = e => { if (finished) return; stage.setPointerCapture && stage.setPointerCapture(e.pointerId); last = null; move(e); stage.addEventListener('pointermove', move); };
    const up = () => { stage.removeEventListener('pointermove', move); last = null; toolEl.classList.remove('held'); };
    function cleanup() { stage.removeEventListener('pointerdown', down); stage.removeEventListener('pointerup', up); stage.removeEventListener('pointercancel', up); stage.removeEventListener('pointermove', move); toolEl.remove(); }
    stage.addEventListener('pointerdown', down); stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    PG._petScrub = () => { if (!finished) { finished = true; cleanup(); onDone(); } };   // test hook
  }
})();
