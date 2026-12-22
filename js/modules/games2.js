/* MORE GAMES — Shadow Match, Animal Homes and Odd One Out (in Count & Sort), plus Copy My Beat (in Move & Groove).
   Content: data/games.json (shadows, homes, odd). Each game: 5 rounds, more choices at higher levels,
   no timers, a soft "not quite" and a glowing hint after 2 tries. */
(function () {
  const { $, $$, wait, shuffle, pick } = PG.ui;
  const A = PG.audio;
  const SHADOWS = PG.content.list('games.shadows'), HOMES = PG.content.list('games.homes'), ODD = PG.content.list('games.odd');
  const G = PG.games2 = {};
  const nOpts = id => [3, 3, 4][Math.min(2, PG.level(id) - 1)] || 3;

  /* one round: a prompt picture + choice buttons; resolves when the right one is tapped */
  function round(root, { r, total, prompt, opts, ok, say, sayId, yes, miss }) {
    return new Promise(res => {
      root.innerHTML = `<div class="activity g2">
        ${PG.progressDots(r, total)}
        <div class="g2-prompt">${prompt}</div>
        <div class="g2-opts n${opts.length}">${opts.map((o, i) => `<button class="g2-opt" data-i="${i}" ${i === ok ? 'data-ok="1"' : ''} aria-label="${o.n}"><span>${o.e}</span></button>`).join('')}</div>
        <div class="act-hero small">${PG.char('thinking', { cls: 'genesis-sm bob' })}</div>
      </div>`;
      const btns = $$('.g2-opt', root), right = btns[ok], tries = PG.ui.tries();
      PG.app.setInstruction(say, sayId); A.say(say, { id: sayId });
      let done = false;
      btns.forEach((b, i) => b.onclick = async () => {
        if (done) return;
        if (i !== ok) { tries.miss(b, miss(opts[i]), right); return; }
        done = true; b.classList.add('correct'); PG.burst(b, 14); A.chime();
        PG.setPose($('.act-hero', root), 'celebrate', { cls: 'genesis-sm bob' });
        await A.say(yes); await wait(300); res();
      });
    });
  }
  async function play(root, id, rounds, line, back) {
    for (let r = 0; r < rounds.length && G.alive(); r++) await round(root, { r, total: rounds.length, ...rounds[r] });
    if (!G.alive()) return;
    await PG.ui.celebrate(id, { line });
    G.alive() && back();
  }

  /* ---------- SHADOW MATCH ---------- */
  G.shadow = (root, back) => {
    const n = nOpts('count_shadows');
    const rounds = shuffle(SHADOWS).slice(0, 5).map(([e, name]) => {
      const others = shuffle(SHADOWS.filter(s => s[0] !== e)).slice(0, n - 1);
      const opts = shuffle([[e, name], ...others]).map(([oe, on]) => ({ e: oe, n: on }));
      return { prompt: `<span class="g2-shadow">${e}</span>`, opts, ok: opts.findIndex(o => o.e === e),
        say: 'Whose shadow is this? Tap the one that matches!', sayId: 'shadow_q', yes: `Yes! It's the ${name}!`,
        miss: o => `Hmm, that's the ${o.n}. Look at the shape again!` };
    });
    play(root, 'count_shadows', rounds, 'You are a shadow detective!', back);
  };

  /* ---------- ANIMAL HOMES ---------- */
  G.homes = (root, back) => {
    const n = nOpts('count_homes');
    const rounds = shuffle(HOMES).slice(0, 5).map(h => {
      const others = shuffle(HOMES.filter(x => x.h !== h.h)).slice(0, n - 1);
      const opts = shuffle([h, ...others]).map(x => ({ e: x.h, n: x.hn }));
      return { prompt: `<span class="g2-big">${h.a}</span>`, opts, ok: opts.findIndex(o => o.e === h.h),
        say: `Where does the ${h.an} live? Help the ${h.an} find its home!`, sayId: 'home_' + h.an, yes: `Yes! The ${h.an} lives in the ${h.hn}!`,
        miss: o => `A ${o.n}? Hmm, not for a ${h.an}. Try again!` };
    });
    play(root, 'count_homes', rounds, 'Every animal is home safe and sound!', back);
  };

  /* ---------- ODD ONE OUT ---------- */
  G.odd = (root, back) => {
    const lvl = PG.level('count_odd');
    const rounds = shuffle(ODD).slice(0, 5).map(g => {
      const other = pick(ODD.filter(x => x.k !== g.k));
      const odd = pick(other.items);
      const items = shuffle(g.items).slice(0, lvl >= 3 ? 4 : 3).map(e => ({ e, n: 'one of the ' + g.k }));
      const opts = shuffle([...items, { e: odd, n: 'odd one' }]);
      return { prompt: `<span class="g2-q">❓</span>`, opts, ok: opts.findIndex(o => o.e === odd),
        say: 'Which one does not belong? Find the one that is different!', sayId: 'odd_q', yes: `Yes! The others are all ${g.k}!`,
        miss: () => `That one is one of the ${g.k}. Find the one that is different!` };
    });
    play(root, 'count_odd', rounds, 'You found every odd one out! So smart!', back);
  };

  /* ---------- COPY MY BEAT (Move & Groove) ---------- */
  const DRUMS = [{ c: '#FFB3D1', n: 'C5', e: '🌸' }, { c: '#A9D6F5', n: 'E5', e: '💧' }, { c: '#FFE08A', n: 'G5', e: '⭐' }, { c: '#9FE3C9', n: 'C6', e: '🍀' }];
  const hit = (b, i) => { A.drum(0, 0.35); A.xylo(DRUMS[i].n, 0, 0.3); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); };
  G.echo = async (root, back) => {
    const lens = [2, 2, 3, 3, 4].map(x => x + (PG.level('workout_echo') >= 3 ? 1 : 0));
    root.innerHTML = `<div class="activity g2 echo">
      <div class="g2-top"></div>
      <div class="act-hero">${PG.char('singing', { cls: 'genesis-lg bob' })}</div>
      <div class="echo-pads">${DRUMS.map((d, i) => `<button class="echo-pad" data-i="${i}" style="--c:${d.c}" aria-label="Drum ${i + 1}"><span>${d.e}</span></button>`).join('')}</div>
    </div>`;
    const pads = $$('.echo-pad', root);
    for (let r = 0; r < lens.length && G.alive(); r++) {
      $('.g2-top', root).innerHTML = PG.progressDots(r, lens.length);
      const seq = Array.from({ length: lens[r] }, () => Math.floor(Math.random() * 4));
      let ok = false, tries = 0; root.dataset.seq = seq.join(''); // (read by the automated tests)
      while (!ok && G.alive()) {
        pads.forEach(p => p.disabled = true);
        PG.app.setInstruction('Listen to my beat!', 'echo_listen');
        await A.say(tries ? 'Listen again!' : 'Listen to my beat!', { id: tries ? 'echo_again' : 'echo_listen' });
        for (const i of seq) { if (!G.alive()) return; hit(pads[i], i); await wait(650); }
        pads.forEach(p => p.disabled = false);
        A.say('Your turn!', { id: 'echo_turn' });
        ok = await new Promise(res => {
          let k = 0;
          pads.forEach((p, i) => p.onclick = () => {
            hit(p, i);
            if (i !== seq[k]) { pads.forEach(x => x.onclick = null); A.boop(); res(false); return; }
            if (++k === seq.length) { pads.forEach(x => x.onclick = null); res(true); }
          });
        });
        if (!ok) { tries++; if (tries >= 2) seq.forEach(i => pads[i].classList.add('glow-hint')); }
      }
      pads.forEach(p => p.classList.remove('glow-hint'));
      if (!G.alive()) return;
      PG.burst($('.echo-pads', root), 14); A.chime();
      await A.say(pick(['You got it!', 'Great drumming!', 'Perfect beat!']), {});
      await wait(400);
    }
    if (!G.alive()) return;
    await PG.ui.celebrate('workout_echo', { line: 'You are a super drummer!' });
    G.alive() && back();
  };

  G.alive = () => true; // the world that opens a game replaces this with its own "still on screen" check
  PG.voiceData = PG.voiceData || {};
  PG.voiceData.games2 = {
    lines: () => {
      const out = ['Whose shadow is this? Tap the one that matches!', 'Which one does not belong? Find the one that is different!',
        'You are a shadow detective!', 'Every animal is home safe and sound!', 'You found every odd one out! So smart!',
        'Listen to my beat!', 'Listen again!', 'Your turn!', 'You got it!', 'Great drumming!', 'Perfect beat!', 'You are a super drummer!'];
      SHADOWS.forEach(([, n]) => out.push(`Yes! It's the ${n}!`));
      HOMES.forEach(h => out.push(`Where does the ${h.an} live? Help the ${h.an} find its home!`, `Yes! The ${h.an} lives in the ${h.hn}!`));
      ODD.forEach(g => out.push(`Yes! The others are all ${g.k}!`));
      return out;
    }
  };
})();
