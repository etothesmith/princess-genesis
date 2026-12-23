/* MODULE — MOVE & GROOVE: little workouts. Genesis shows a move, says what to do, and counts it out
   to a song (assets/workout/<file>.mp3, made with Gemini). Freeze Dance stops the music at surprise moments.
   Content: data/workout.json. If a song file is missing, a soft built-in beat plays instead. */
(function () {
  const { $, $$, wait } = PG.ui;
  const A = PG.audio;
  const W = PG.content.map('workout');
  let alive = true, track = null, beat = null;

  PG.modules.workout = {
    render(root) { alive = true; menu(root); },
    leave() { alive = false; stopMusic(); }
  };

  /* ---------- music: the Gemini song (looped), or a soft fallback beat ---------- */
  function startMusic(w) {
    stopMusic();
    const vol = Math.min(1, Math.max(0.15, PG.store.get().settings.musicVolume));
    const a = new Audio('assets/workout/' + w.file);
    a.loop = true; a.volume = vol * 0.75;
    let fell = false;
    const fallback = () => { if (fell || !alive) return; fell = true; track = null; beat = beatLoop(w.bpm || 110); };
    a.onerror = fallback;
    a.play().then(() => { track = a; }).catch(fallback);
    track = a;
  }
  function beatLoop(bpm) {
    const step = 60 / bpm; let on = true, n = 0;
    const tick = () => { if (!on) return; A.drum(0, n % 2 ? 0.25 : 0.4); if (n % 2) A.tamb(0, 0.1); if (n % 4 === 0) A.xylo(['C5', 'E5', 'G5', 'A5'][(n / 4) % 4], 0, 0.12); n++; t = setTimeout(tick, step * 1000); };
    let t = setTimeout(tick, 50);
    return { stop() { on = false; clearTimeout(t); }, pause() { on = false; clearTimeout(t); }, play() { if (!on) { on = true; tick(); } } };
  }
  function pauseMusic() { if (track) track.pause(); if (beat) beat.pause(); }
  function playMusic() { if (track) track.play().catch(() => {}); if (beat) beat.play(); }
  function stopMusic() { if (track) { track.pause(); track.src = ''; track = null; } if (beat) { beat.stop(); beat = null; } }

  function menu(root) {
    stopMusic();
    root.setAttribute('style', PG.sceneBg('stage'));
    root.classList.add('scene-workout');
    const list = W.workouts || [];
    root.innerHTML = `<div class="sub-menu">
      <div class="sub-hero">${PG.char('dancing', { cls: 'genesis-lg bob' })}</div>
      <div class="sub-grid six wo-grid">${list.map(w => `<button class="sub-btn" data-id="${w.id}" style="--c:${w.color}" aria-label="${w.title}">
        <span>${w.icon}</span><small>${w.title}</small>${PG.store.get().completed['workout_' + w.id] ? '<em class="wo-done">⭐</em>' : ''}</button>`).join('')}</div></div>`;
    $$('.sub-btn', root).forEach(b => b.onclick = () => { A.sparkle(); PG.burst(b); run(root, list.find(w => w.id === b.dataset.id)); });
    PG.app.instruct("Move and Groove! Let's get our wiggles out! Pick a song, and do the moves with me!", 'workout_welcome');
  }

  function stage(root, w) {
    root.innerHTML = `<div class="activity wo">
      <div class="wo-top"></div>
      <div class="wo-card"><span class="wo-emoji">${w.icon}</span><b class="wo-name">${w.title}</b></div>
      <div class="wo-hero">${PG.char('dancing', { cls: 'genesis-lg' })}</div>
      <div class="wo-count"></div>
    </div>`;
    $('.wo-hero', root).onclick = () => { A.sparkle(); PG.burst($('.wo-hero', root)); };
  }
  const setMove = (root, m) => {
    $('.wo-emoji', root).textContent = m.e; $('.wo-name', root).textContent = m.name;
    const hero = $('.wo-hero', root); hero.className = 'wo-hero anim-' + m.anim;
    const card = $('.wo-card', root); card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
  };

  async function run(root, w) {
    if (w.mode === 'echo') { PG.games2.alive = () => alive; return PG.games2.echo(root, () => menu(root)); }
    stage(root, w); root.dataset.wo = w.id + ':' + Date.now();
    PG.app.setInstruction(w.intro, 'workout_' + w.id + '_intro');
    await A.say(w.intro, { id: 'workout_' + w.id + '_intro' });
    if (!alive) return;
    startMusic(w);
    if (w.mode === 'freeze') await freezeDance(root, w); else await moves(root, w);
    stopMusic();
    if (!alive) return;
    await PG.ui.celebrate('workout_' + w.id, { line: 'Great job! You are a super strong, super fun mover!' });
    alive && menu(root);
  }

  async function moves(root, w) {
    const list = w.moves.map(k => W.moves[k]).filter(Boolean);
    const run = root.dataset.wo;
    const beatMs = Math.max(650, 60000 / (w.bpm || 100) * 1.6); // toddler pace: slower than the song
    for (let i = 0; i < list.length && alive; i++) {
      const m = list[i];
      if (!$('.wo-top', root) || root.dataset.wo !== run) return;   // she left (or started another workout)
      $('.wo-top', root).innerHTML = PG.progressDots(i, list.length);
      setMove(root, m);
      PG.app.setInstruction(m.say, 'move_' + w.moves[i]);
      await A.say(m.say, { id: 'move_' + w.moves[i] });
      if (!alive) return;
      const cnt = $('.wo-count', root);
      for (let c = 1; c <= (w.counts || 8) && alive; c++) {
        cnt.textContent = c; cnt.classList.remove('tick'); void cnt.offsetWidth; cnt.classList.add('tick');
        A.xylo(['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'][(c - 1) % 8], 0, 0.14);
        await wait(beatMs);
      }
      cnt.textContent = '';
      if (alive && i < list.length - 1) { A.chime(); PG.burst($('.wo-card', root)); }
    }
  }

  async function freezeDance(root, w) {
    const DANCE = ['wiggle', 'twirl', 'shake', 'jump', 'arms', 'march'].map(k => W.moves[k]).filter(Boolean);
    const ice = { e: '🧊', name: 'Freeze!', anim: 'freeze' };
    for (let r = 0; r < (w.rounds || 6) && alive; r++) {
      $('.wo-top', root).innerHTML = PG.progressDots(r, w.rounds || 6);
      const m = DANCE[r % DANCE.length];
      setMove(root, { ...m, name: 'Dance!' });
      playMusic();
      A.say(r ? 'Dance!' : 'Dance, dance, dance!', { id: r ? 'freeze_dance' : 'freeze_dance_first' });
      await wait(4500 + Math.random() * 4500);
      if (!alive) return;
      pauseMusic();
      setMove(root, ice); root.querySelector('.wo').classList.add('frozen');
      A.say('Freeze!', { id: 'freeze_freeze' });
      await wait(3200);
      root.querySelector('.wo') && root.querySelector('.wo').classList.remove('frozen');
      if (!alive) return;
      A.chime(); A.say(['Great freezing!', 'You were so still!', 'What a statue!'][r % 3], { id: 'freeze_good_' + (r % 3) });
      await wait(1500);
    }
  }

  PG.voiceData = PG.voiceData || {};
  PG.voiceData.workout = {
    lines: () => {
      const out = ["Move and Groove! Let's get our wiggles out! Pick a song, and do the moves with me!", 'Dance!', 'Dance, dance, dance!', 'Freeze!', 'Great freezing!', 'You were so still!', 'What a statue!', 'Great job! You are a super strong, super fun mover!'];
      (W.workouts || []).forEach(w => out.push(w.intro));
      Object.values(W.moves || {}).forEach(m => out.push(m.say));
      return out;
    }
  };
})();
