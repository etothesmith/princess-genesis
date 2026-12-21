/* MODULE 5 — ROYAL STICKER & DRESS-UP STUDIO: "Genesis's Creation Castle"
   Open-ended sticker canvas (place, drag, resize, spin, tap to wiggle/chime) + outfit & crown switcher */
(function () {
  const { $, $$, pick } = PG.ui;
  const A = PG.audio;
  const SCENES = [
    { k: 'castle', e: '🏰', cls: 'scene-castle', say: 'The castle!' },
    { k: 'garden', e: '🌷', cls: 'scene-garden', say: 'The garden!' },
    { k: 'stage', e: '🎤', cls: 'scene-stage', say: 'The starlight stage!' },
    { k: 'night', e: '🌙', cls: 'scene-tea', say: 'A starry night!' },
    { k: 'winter', e: '❄️', cls: 'scene-winter', say: 'A snowy winter castle!' },
    { k: 'sea', e: '🐠', cls: 'scene-sea', say: 'Under the sea!' },
    { k: 'space', e: '🚀', cls: 'scene-space', say: 'Outer space!' },
    { k: 'beach', e: '🏖️', cls: 'scene-beach', say: 'The sunny beach!' }
  ];
  const CHIMES = ['C6', 'D6', 'E6', 'G6', 'A6'];
  let selected = null, trayTab = 'stickers';
  // castle decorations (data/games.json "decor"), always unlocked; art in assets/decor/<id>.png
  const DECOR = PG.content.list('games.decor');
  const decorArt = d => `<img class="decor-img" src="assets/decor/${d.id}.png" alt="" draggable="false" onerror="this.outerHTML='<span class=&quot;emoji&quot;>${d.e}</span>'">`;
  const itemInfo = id => id && id.startsWith('d:') ? (d => d && Object.assign({ decor: true }, d))(DECOR.find(x => x.id === id.slice(2))) : PG.STICKERS.find(x => x.id === id);

  PG.modules.studio = {
    render(root) { home(root); },
    leave() { PG.store.save(); }
  };

  function home(root) {
    root.setAttribute('style', PG.sceneBg('studio'));
    root.innerHTML = `<div class="sub-menu">
      <div class="sub-hero">${PG.char('celebrate', { cls: 'genesis-lg bob' })}</div>
      <div class="sub-grid">
        <button class="sub-btn" data-a="stickers" style="--c:var(--butter)" aria-label="Sticker castle"><span>🖼️</span><small>${PG.prop('star', '⭐')}</small></button>
        <button class="sub-btn" data-a="dress" style="--c:var(--lav)" aria-label="Dress up"><span>👗</span><small>${PG.prop('crown', '👑')}</small></button>
      </div></div>`;
    $$('.sub-btn', root).forEach(b => b.onclick = () => { A.sparkle(); PG.burst(b); (b.dataset.a === 'stickers' ? stickers : dress)(root); });
    PG.app.instruct("It's the Creation Castle! Tap the picture frame to play with your stickers, or the dress to dress up Princess Genesis!", 'studio_menu');
  }

  /* ---------------- STICKER CANVAS ---------------- */
  function stickers(root) {
    const st = PG.store.get();
    const sc = SCENES.find(s => s.k === st.studioScene) || SCENES[0];
    root.innerHTML = `<div class="studio">
      <div class="scene-pick">${SCENES.map(s => `<button class="scene-btn ${s.k === sc.k ? 'on' : ''}" data-k="${s.k}" aria-label="${s.say}">${s.e}</button>`).join('')}</div>
      <div class="canvas-area ${sc.cls}" style="${PG.sceneBg(sc.k === 'night' ? 'tea_party' : sc.k === 'castle' ? 'castle_hub' : sc.k)}">
        <div class="canvas-hero">${PG.char('idle_wave', { cls: 'genesis-md' })}</div>
      </div>
      <div class="sel-tools hidden">
        <button data-t="big" aria-label="Bigger">➕</button><button data-t="small" aria-label="Smaller">➖</button>
        <button data-t="spin" aria-label="Spin">🔄</button><button data-t="del" aria-label="Put away">🧺</button>
      </div>
      <div class="tray-tabs"><button class="tray-tab ${trayTab === 'stickers' ? 'on' : ''}" data-tab="stickers" aria-label="My stickers">⭐</button><button class="tray-tab ${trayTab === 'decor' ? 'on' : ''}" data-tab="decor" aria-label="Castle things">🏰</button></div>
      <div class="tray">${trayTab === 'decor' ? DECOR.map(d => `<button class="tray-st castle-thing" data-id="d:${d.id}" aria-label="${d.name}">${decorArt(d)}</button>`).join('') : PG.STICKERS.map(s => {
        const own = st.stickers.includes(s.id);
        return `<button class="tray-st ${own ? '' : 'locked'}" data-id="${s.id}" aria-label="${s.name}">${PG.prop(s.prop || s.id, s.e)}${own ? '' : '<span class="lock">🔒</span>'}</button>`;
      }).join('')}</div>
    </div>`;
    const area = $('.canvas-area', root), tools = $('.sel-tools', root);
    st.studioItems.forEach(it => addItem(area, it));

    $$('.scene-btn', root).forEach(b => b.onclick = () => { st.studioScene = b.dataset.k; PG.store.save(); A.whoosh(); stickers(root); A.say(SCENES.find(s => s.k === b.dataset.k).say); });
    $$('.tray-tab', root).forEach(b => b.onclick = () => { trayTab = b.dataset.tab; A.pop(); stickers(root); A.say(trayTab === 'decor' ? 'Castle things! Thrones, beds, slides and more!' : 'Your stickers!'); });
    $$('.tray-st', root).forEach(b => b.onclick = () => {
      const s = itemInfo(b.dataset.id);
      if (b.classList.contains('locked')) { A.boop(); A.say(`That sticker is still a surprise! Play a game to earn ${s.name}!`); return; }
      const it = { id: b.dataset.id, x: 30 + Math.random() * 40, y: 30 + Math.random() * 30, s: b.dataset.id.startsWith('d:') ? 1.5 : 1, r: 0 };
      st.studioItems.push(it); PG.store.save();
      const el = addItem(area, it); el.classList.add('pop-in'); A.pop(); A.say(s.name.replace(/^an? /, '') + '!');
      select(el, it);
    });
    $('.canvas-hero', root).onclick = () => { const g = $('.canvas-hero .genesis', root); g.classList.remove('wiggle'); void g.offsetWidth; g.classList.add('wiggle'); A.giggle(); A.say(pick(['I love it!', 'So pretty!', 'You are an artist!'])); };
    area.addEventListener('pointerdown', e => { if (e.target === area) deselect(); });
    $$('button', tools).forEach(b => b.onclick = () => {
      if (!selected) return; const { el, it } = selected;
      if (b.dataset.t === 'big') it.s = Math.min(2.6, it.s + 0.25);
      if (b.dataset.t === 'small') it.s = Math.max(0.5, it.s - 0.25);
      if (b.dataset.t === 'spin') it.r = (it.r + 45) % 360;
      if (b.dataset.t === 'del') { st.studioItems.splice(st.studioItems.indexOf(it), 1); el.remove(); A.whoosh(); deselect(); PG.store.save(); return; }
      A.xylo(pick(CHIMES), 0, 0.2); applyT(el, it); PG.store.save();
    });
    function select(el, it) { $$('.placed', area).forEach(x => x.classList.remove('sel')); el.classList.add('sel'); selected = { el, it }; tools.classList.remove('hidden'); }
    function deselect() { $$('.placed', area).forEach(x => x.classList.remove('sel')); selected = null; tools.classList.add('hidden'); }

    function addItem(area, it) {
      const s = itemInfo(it.id); if (!s) return;
      const el = document.createElement('div'); el.className = 'placed' + (s.decor ? ' castle-thing' : ''); el.innerHTML = `<div class="inner">${s.decor ? decorArt(s) : PG.prop(s.prop || s.id, s.e)}</div>`;
      area.appendChild(el); applyT(el, it);
      let sx, sy, ox, oy, moved = false, pid = null;
      el.addEventListener('pointerdown', e => {
        e.stopPropagation(); pid = e.pointerId; el.setPointerCapture(pid); moved = false;
        const r = area.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = it.x; oy = it.y; el._r = r;
      });
      el.addEventListener('pointermove', e => {
        if (e.pointerId !== pid) return;
        const dx = (e.clientX - sx) / el._r.width * 100, dy = (e.clientY - sy) / el._r.height * 100;
        if (Math.abs(dx) + Math.abs(dy) > 1.5) moved = true;
        it.x = Math.max(0, Math.min(100, ox + dx)); it.y = Math.max(0, Math.min(100, oy + dy)); applyT(el, it);
      });
      const end = e => {
        if (e.pointerId !== pid) return; pid = null;
        if (!moved) { const inn = $('.inner', el); inn.classList.remove('wiggle'); void inn.offsetWidth; inn.classList.add('wiggle'); A.xylo(pick(CHIMES), 0, 0.25); PG.burst(el, 5); }
        select(el, it); PG.store.save();
      };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
      return el;
    }
    function applyT(el, it) { el.style.left = it.x + '%'; el.style.top = it.y + '%'; el.style.transform = `translate(-50%,-50%) scale(${it.s}) rotate(${it.r}deg)`; }
    PG.app.instruct('Tap a sticker at the bottom to put it in your picture! Drag it anywhere. Tap it to make it wiggle!', 'studio_stickers');
  }

  /* ---------------- DRESS-UP ---------------- */
  const DRESS_SWATCH = { lavender: '#C9B6F2', yellow: '#FFE08A', blue: '#A9D6F5', mint: '#B6EBD3', peach: '#FFC9A8', pink: '#F9C6D8' };
  const CROWN_ICON = { tiara: '👸', crown: '👑', flowers: '🌸', star: '⭐' };
  const CROWN_SAY = { tiara: 'A sparkly tiara!', crown: 'A royal crown!', flowers: 'A flower crown!', star: 'A twinkle star crown!' };
  Object.entries(PG.CROWN_ART).forEach(([k, n]) => { CROWN_SAY[k] = n.charAt(0).toUpperCase() + n.slice(1) + '! So sparkly!'; });
  const PATTERN_SAY = { none: 'A plain dress! Simple and pretty!', dots: 'Polka dots! Dot, dot, dot!', hearts: 'Little hearts! So lovely!', stars: 'Twinkly stars!', rainbow: 'Rainbow stripes!', sparkle: 'Sparkles everywhere!' };
  const crownIcon = k => PG.CROWN_ART[k] ? `<img src="assets/crowns/${k}.png" alt="" draggable="false" onerror="this.outerHTML='👑'">` : CROWN_ICON[k];
  function dress(root) {
    const o = PG.store.get().outfit;
    root.innerHTML = `<div class="dressup">
      <div class="dress-hero">${PG.char('dancing', { cls: 'genesis-xl bob' })}</div>
      <div class="swatches">${Object.entries(DRESS_SWATCH).map(([k, c]) => `<button class="swatch ${o.dress === k ? 'on' : ''}" data-d="${k}" style="--c:${c}" aria-label="${k} dress">👗</button>`).join('')}</div>
      <div class="patterns">${PG.PATTERNS.map(k => `<button class="pattern-btn ${(o.pattern || 'none') === k ? 'on' : ''}" data-p="${k}" aria-label="${k} pattern"><span class="pat-${k}"></span></button>`).join('')}</div>
      <div class="crowns">${PG.CROWNS.map(k => `<button class="crown-btn ${o.crown === k ? 'on' : ''}" data-c="${k}" aria-label="${k}">${crownIcon(k)}</button>`).join('')}</div>
      <button class="mirror-btn" aria-label="Twirl">✨💃✨</button>
    </div>`;
    const refresh = (pose = 'celebrate') => { $('.dress-hero', root).innerHTML = PG.char(pose, { cls: 'genesis-xl bob' }); PG.burst($('.dress-hero', root), 12); };
    $$('.swatch', root).forEach(b => b.onclick = () => {
      o.dress = b.dataset.d; PG.store.save(); $$('.swatch', root).forEach(x => x.classList.toggle('on', x === b));
      refresh('celebrate'); A.sparkle(); A.say(`The ${b.dataset.d} dress! So beautiful!`);
    });
    $$('.crown-btn', root).forEach(b => b.onclick = () => {
      o.crown = b.dataset.c; PG.store.save(); $$('.crown-btn', root).forEach(x => x.classList.toggle('on', x === b));
      refresh('idle_wave'); A.chime(); A.say(CROWN_SAY[b.dataset.c]);
    });
    $$('.pattern-btn', root).forEach(b => b.onclick = () => {
      o.pattern = b.dataset.p; PG.store.save(); $$('.pattern-btn', root).forEach(x => x.classList.toggle('on', x === b));
      refresh('celebrate'); A.sparkle(); A.say(PATTERN_SAY[b.dataset.p]);
    });
    $('.mirror-btn', root).onclick = () => {
      refresh('dancing'); const h = $('.dress-hero', root); h.classList.remove('twirl'); void h.offsetWidth; h.classList.add('twirl');
      A.playMelody([['C5', .5], ['E5', .5], ['G5', .5], ['C6', .5], ['G5', .5], ['E5', .5], ['C5', 1]], { bpm: 150, inst: 'harp' });
      A.say('Twirl, twirl, twirl! You look like a real princess!');
    };
    PG.app.instruct('Dress up time! Tap a color to change the dress, and a pattern to decorate it. Tap a crown to change the crown. Tap the sparkles to twirl!', 'studio_dress');
  }
  PG.voiceData = PG.voiceData || {};
  PG.voiceData.studio = { SCENES, CROWN_SAY, PATTERN_SAY, DECOR, DRESS: Object.keys(DRESS_SWATCH) };
})();
