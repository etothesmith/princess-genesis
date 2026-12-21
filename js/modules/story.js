/* MODULE 1 — ROYAL STORYTIME: "Genesis's Enchanted Tales"
   Data-driven read-to-me stories with karaoke word highlighting, tap-to-animate surprises,
   gentle 2-way choices that change the scene, and an end-of-story feelings prompt. */
(function () {
  const { $, $$, wait } = PG.ui;
  const A = PG.audio;

  PG.STORIES = PG.content.list('stories.stories');   // data/stories.json
  PG.HEROES = PG.content.list('heroes.stories');     // data/heroes.json — true stories (Amazing Women shelf)
  const HERO_SHELF = PG.content.map('heroes.shelf');

  // scene key -> { asset: manifest scene, cls: css class, decor: [emoji] }   (data/stories.json "scenes")
  const SCENES = PG.content.map('stories.scenes');

  let state = {}, story = null, pageIdx = 0, alive = true, tab = 'tales';

  function fx(name) {
    switch (name) {
      case 'tweet': return A.tweet();
      case 'chime': return A.chime();
      case 'sparkle': return A.sparkle();
      case 'giggle': return A.giggle();
      case 'notes': return ['C6', 'E6', 'G6'].forEach((n, i) => A.xylo(n, i * 0.15, 0.25));
      case 'hoot': return ['G4', 'E4'].forEach((n, i) => A.harp(n, i * 0.3, 0.3));
      case 'pop': return A.pop();
      case 'pour': return ['C6', 'B5', 'A5', 'G5', 'F5'].forEach((n, i) => A.xylo(n, i * 0.08, 0.15));
      case 'twinkle': return ['C5', 'C5', 'G5', 'G5', 'A5', 'A5', 'G5'].forEach((n, i) => A.xylo(n, i * 0.22, 0.22));
      case 'clap': return [0, .25, .5].forEach(w => A.clap(w));
      case 'whoosh': return A.whoosh();
      case 'breathe': return ['C4', 'E4', 'G4', 'C5'].forEach((n, i) => A.harp(n, i * 0.25, 0.18));
      case 'brush': return [0, .12, .24, .36].forEach(w => A.tamb(w, 0.12));
      case 'lullaby': return A.playMelody([['E5', 1], ['D5', 1], ['C5', 2], ['G4', 2]], { bpm: 70, inst: 'harp', drums: false });
      case 'loud': return A.playMelody([['C5', .5], ['E5', .5], ['G5', .5], ['C6', 1.5]], { bpm: 150 });
      case 'soft': return A.playMelody([['G4', 1], ['E4', 1], ['G4', 1], ['C4', 2]], { bpm: 80, inst: 'harp', drums: false });
    }
  }

  PG.modules.story = {
    render(root) { alive = true; shelf(root); },
    leave() { alive = false; }
  };

  function shelf(root) {
    const list = tab === 'heroes' ? PG.HEROES : PG.STORIES;
    root.setAttribute('style', PG.sceneBg('library'));
    root.classList.add('scene-library');
    root.innerHTML = `<div class="shelf">
      <div class="shelf-tabs">
        <button class="shelf-tab ${tab === 'tales' ? 'on' : ''}" data-t="tales" style="--c:var(--lav)" aria-label="Fairy tales">📚</button>
        <button class="shelf-tab ${tab === 'heroes' ? 'on' : ''}" data-t="heroes" style="--c:var(--butter)" aria-label="${HERO_SHELF.title || 'Amazing Women'}">${HERO_SHELF.icon || '🌟'}</button>
      </div>
      <div class="shelf-hero">${PG.char('reading', { cls: 'genesis-lg bob' })}</div>
      <div class="book-row">${list.map((s, i) => `<button class="book-btn ${s.true ? 'true-book' : ''}" data-i="${i}" style="--c:${s.color}" aria-label="${s.title}">
        <span class="book-cover">${s.cover}</span><span class="book-crown">${s.true ? '🌟' : '👑'}</span>${PG.store.get().completed[s.id] ? '<span class="book-star">⭐</span>' : ''}
        <span class="book-title">${s.title}</span></button>`).join('')}</div></div>`;
    $$('.shelf-tab', root).forEach(b => b.onclick = () => {
      if (b.dataset.t === tab) return;
      A.sparkle(); PG.burst(b); tab = b.dataset.t;
      A.say(tab === 'heroes' ? 'Amazing Women! True stories!' : 'Fairy tales!', { queue: false });
      shelf(root);
    });
    $$('.book-btn', root).forEach(b => b.onclick = () => {
      A.sparkle(); PG.burst(b);
      story = list[+b.dataset.i]; state = {}; pageIdx = 0;
      A.say(story.title + '!', { id: story.id + '_title' }).then(() => alive && renderPage(root));
    });
    if (tab === 'heroes') PG.app.instruct(HERO_SHELF.intro || 'These are true stories about amazing women in history! Pick a book, and I will read it to you!', 'story_shelf_heroes');
    else PG.app.instruct('Welcome to the royal library! Pick a storybook, and I will read it to you!', 'story_shelf');
  }

  function wordsHTML(text) {
    let html = '', i = 0;
    text.replace(/(\S+)(\s*)/g, (m, w, sp, idx) => { html += `<span class="w" data-i="${idx}" data-e="${idx + w.length}">${w}</span>${sp}`; });
    return html;
  }

  async function renderPage(root) {
    const p = story.pages[pageIdx];
    const text = p.choice ? p.choice.q : p.find ? p.find.q : PG.txt(p.text, state);
    const sc = SCENES[p.scene] || SCENES.castle || {};
    const lineId = `${story.id}_p${pageIdx + 1}`;
    root.className = 'screen screen-story ' + (sc.cls || '');
    // optional "tint" (a CSS color) washes over the scene art, e.g. turning the forest into night
    root.setAttribute('style', sc.tint ? PG.sceneBg(sc.asset).replace("url(", `linear-gradient(${sc.tint},${sc.tint}),url(`) : PG.sceneBg(sc.asset));
    const decor = (sc.decor || []).map((d, i) => `<span class="decor d${i}">${d}</span>`).join('');
    const taps = (p.taps || []).map((t, i) => {
      const e = PG.txt(t.e, state), prop = PG.txt(t.prop, state);
      return `<button class="tap-thing" data-t="${i}" style="left:${t.x}%;top:${t.y}%;--s:${t.s}" aria-label="surprise">${prop ? PG.prop(prop, e) : `<span class="emoji">${e}</span>`}</button>`;
    }).join('');
    root.innerHTML = `
      <div class="story-stage">
        ${decor}
        ${taps}
        <div class="story-hero">${PG.char(p.pose, { cls: 'genesis-lg bob tappable', dress: state.dress })}</div>
      </div>
      <div class="story-text"><p class="karaoke">${wordsHTML(text)}</p></div>
      <div class="story-choices"></div>
      <div class="page-dots">${story.pages.map((_, i) => `<span class="${i === pageIdx ? 'on' : i < pageIdx ? 'done' : ''}"></span>`).join('')}</div>
      <button class="nav-arrow next hidden" aria-label="Next page">➜</button>`;

    // surprises
    $$('.tap-thing', root).forEach(b => b.onclick = () => {
      const t = p.taps[+b.dataset.t]; fx(t.fx); PG.burst(b, 8);
      b.classList.remove(t.anim); void b.offsetWidth; b.classList.add(t.anim);
      A.say(PG.txt(t.line, state), { queue: false });
    });
    $('.story-hero', root).onclick = () => {
      const g = $('.genesis', root); g.classList.remove('wiggle'); void g.offsetWidth; g.classList.add('wiggle');
      A.giggle(); PG.burst(g, 10); A.say(PG.ui.pick(['Hee hee!', 'La la la!', 'I love stories!', 'Tee hee, that tickles!']));
    };

    PG.app.setInstruction(text, lineId);
    await narrate(root, text, lineId);
    if (!alive) return;

    if (p.choice) return showChoice(root, p);
    if (p.find) return showFind(root, p);
    if (p.feelings) return showFeelings(root);
    showNext(root);
  }

  function narrate(root, text, id) {
    const spans = $$('.karaoke .w', root);
    return A.say(text, {
      id, onWord(ci) {
        spans.forEach(s => { const a = +s.dataset.i, b = +s.dataset.e; s.classList.toggle('lit', ci >= a && ci <= b); if (b < ci) s.classList.add('read'); });
      }
    }).then(() => spans.forEach(s => { s.classList.remove('lit'); s.classList.add('read'); }));
  }

  function showNext(root) {
    const n = $('.nav-arrow.next', root); n.classList.remove('hidden');
    n.onclick = () => { A.whoosh(); pageIdx++; renderPage(root); };
    PG.app.setInstruction('Tap the big arrow to turn the page!', 'story_turn');
    setTimeout(() => alive && n.isConnected && A.say('Tap the arrow to turn the page!', { id: 'story_turn' }), 600);
  }

  async function showChoice(root, p) {
    const c = p.choice; const box = $('.story-choices', root);
    box.innerHTML = c.opts.map(o => `<button class="choice-btn pop-in" data-v="${o.v}" style="--c:${o.color}" aria-label="${o.v}">${o.icon}</button>`).join('');
    PG.app.setInstruction(c.q + ' Tap one!', `${story.id}_p${pageIdx + 1}`);
    $$('.choice-btn', box).forEach(b => b.onclick = async () => {
      const o = c.opts.find(x => x.v === b.dataset.v); state[c.key] = o.v;
      $$('.choice-btn', box).forEach(x => x.disabled = true); b.classList.add('chosen');
      A.sparkle(); PG.burst(b, 14); if (o.fx) fx(o.fx);
      PG.setPose($('.story-hero', root), c.key === 'dress' ? 'dancing' : 'celebrate', { dress: state.dress, cls: 'genesis-lg bob' });
      await A.say(o.say);
      if (!alive) return;
      pageIdx++; renderPage(root);
    });
  }

  function showFind(root, p) {
    const f = p.find, box = $('.story-choices', root);
    box.innerHTML = f.opts.map((o, i) => `<button class="choice-btn find pop-in" data-i="${i}" aria-label="${o.n}">${o.e}${o.badge ? `<span class="find-badge">${o.badge}</span>` : ''}</button>`).join('');
    const tries = PG.ui.tries(); const btns = $$('.choice-btn', box); const right = btns[f.opts.findIndex(o => o.ok)];
    PG.app.setInstruction(f.q, `${story.id}_p${pageIdx + 1}`);
    btns.forEach(b => b.onclick = async () => {
      const o = f.opts[+b.dataset.i];
      if (!o.ok) { tries.miss(b, f.hint, right); return; }
      btns.forEach(x => x.disabled = true); b.classList.add('chosen'); PG.burst(b, 16); A.chime();
      PG.setPose($('.story-hero', root), 'celebrate', { dress: state.dress, cls: 'genesis-lg bob' });
      await A.say(f.yes);
      if (!alive) return;
      pageIdx++; renderPage(root);
    });
  }

  async function showFeelings(root) {
    const box = $('.story-choices', root);
    const pg = story.pages[pageIdx];
    const F = Array.isArray(pg.feelings) ? pg.feelings : [{ v: 'happy', icon: '😊', say: 'Happy! Genesis felt so happy!' }, { v: 'kind', icon: '💜', say: 'Kind! Genesis has a kind heart!' }, { v: 'proud', icon: '🌟', say: 'Proud! Genesis felt proud of herself!' }];
    box.innerHTML = F.map(o => `<button class="choice-btn feel pop-in" data-v="${o.v}" aria-label="${o.v}">${o.icon}</button>`).join('');
    const ask = 'Was she ' + F.map(f => f.v).join('? ') + '? Tap a feeling!';
    PG.app.setInstruction(ask, `${story.id}_feelings`);
    await A.say(ask, { id: `${story.id}_feelings` });
    $$('.choice-btn', box).forEach(b => b.onclick = async () => {
      const o = F.find(x => x.v === b.dataset.v); $$('.choice-btn', box).forEach(x => x.disabled = true);
      b.classList.add('chosen'); PG.burst(b, 16); A.chime();
      await A.say(o.say + ' Every feeling is a good one to share. The end!');
      if (!alive) return;
      await PG.ui.celebrate(story.id, { line: 'What a wonderful story!' });
      if (alive) shelf(root);
    });
  }
})();
