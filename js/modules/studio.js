/* MODULE 5 — ROYAL STICKER & DRESS-UP STUDIO: "Genesis's Creation Castle"
   Open-ended sticker canvas (place, drag, resize, spin, tap to wiggle/chime) + outfit & crown switcher */
(function () {
  const { $, $$, pick } = PG.ui;
  const A = PG.audio;
  // sticker-castle backdrops (data/studio.json "backdrops"): k, e, cls, bg (scene art key), say
  const SCENES = PG.content.list('studio.backdrops');
  const CHIMES = ['C6', 'D6', 'E6', 'G6', 'A6'];
  let selected = null, trayTab = 'stickers';
  // castle decorations (data/games.json "decor"), always unlocked; art in assets/decor/<id>.png
  const DECOR = PG.content.list('games.decor');
  const decorArt = d => `<img class="decor-img" src="assets/decor/${d.id}.png" alt="" draggable="false" onerror="this.outerHTML='<span class=&quot;emoji&quot;>${d.e}</span>'">`;
  const itemInfo = id => id && id.startsWith('d:') ? (d => d && Object.assign({ decor: true }, d))(DECOR.find(x => x.id === id.slice(2))) : PG.STICKERS.find(x => x.id === id);

  PG.modules.studio = {
    render(root, params) { if (params && params.open === 'dress') dress(root); else home(root); },
    leave() { PG.store.save(); }
  };

  function home(root) {
    root.setAttribute('style', PG.sceneBg('studio'));
    root.innerHTML = `<div class="sub-menu">
      <div class="sub-hero">${PG.char('celebrate', { cls: 'genesis-lg bob' })}</div>
      <div class="sub-grid">
        <button class="sub-btn" data-a="stickers" style="--c:var(--butter)" aria-label="Sticker castle"><span>🖼️</span><small>${PG.prop('star', '⭐')}</small></button>
        <button class="sub-btn" data-a="dress" style="--c:var(--lav)" aria-label="Dress up"><span>👗</span><small>${PG.prop('crown', '👑')}</small></button>
        <button class="sub-btn" data-a="makeup" style="--c:var(--pink)" aria-label="Makeup mirror"><span>💄</span><small>🪞</small></button>
      </div></div>`;
    $$('.sub-btn', root).forEach(b => b.onclick = () => { A.sparkle(); PG.burst(b); if (b.dataset.a === 'makeup') return PG.app.go('glam'); (b.dataset.a === 'stickers' ? stickers : dress)(root); });
    PG.app.instruct("It's the Creation Castle! Tap the picture frame to play with your stickers, or the dress to dress up Princess Genesis!", 'studio_menu');
  }

  /* ---------------- STICKER CANVAS ---------------- */
  /* four rooms to build, each with its own place, things and weather. The first one keeps whatever was already made. */
  function room() { const st = PG.store.get(); if (!st.rooms) { st.rooms = [{ scene: st.studioScene, items: st.studioItems || [], wx: 'none' }, { scene: 'garden', items: [], wx: 'none' }, { scene: 'bedroom', items: [], wx: 'none' }, { scene: 'space', items: [], wx: 'none' }]; st.room = 0; } return st.rooms[st.room || 0]; }
  const NUMS = ['One!', 'Two!', 'Three!', 'Four!'];
  /* what a thing does when it is tapped */
  const TUNES = { piano: [['C5', .5], ['E5', .5], ['G5', .5], ['E5', .5], ['C5', 1]], harp: [['G5', .5], ['E5', .5], ['C5', .5], ['G5', 1]], carousel: [['G5', .5], ['C6', .5], ['E6', .5], ['D6', .5], ['C6', 1]], mic_stand: [['C5', .5], ['D5', .5], ['E5', 1]], disco_ball: [['E5', .25], ['E5', .25], ['G5', .5], ['A5', .5], ['G5', 1]] };
  const SOUND = { birdcage: 'tweet', chandelier: 'sparkle', crystal_cave: 'sparkle', neon_star: 'sparkle', trophy: 'fanfare', camera: 'pop', photo_booth: 'pop', slide: 'whoosh', swing: 'whoosh', balloon: 'whoosh', rocking_horse: 'giggle' };
  function stickers(root) {
    const st = PG.store.get(), rm = room();
    const sc = SCENES.find(s => s.k === rm.scene) || SCENES[0];
    root.innerHTML = `<div class="studio">
      <div class="scene-pick">${st.rooms.map((x, i) => `<button class="scene-btn room ${i === (st.room || 0) ? 'on' : ''}" data-room="${i}" aria-label="Room ${i + 1}">${i + 1}</button>`).join('')}<i class="gap"></i><button class="scene-btn wxb" aria-label="Change the sky">${(PG.WEATHER.find(w => w[0] === rm.wx) || PG.WEATHER[0])[1] === '🚫' ? '🌤️' : (PG.WEATHER.find(w => w[0] === rm.wx))[1]}</button><i class="gap"></i>${SCENES.map(s => `<button class="scene-btn place ${s.k === sc.k ? 'on' : ''}" data-k="${s.k}" aria-label="${s.say}">${s.e}</button>`).join('')}</div>
      <div class="canvas-area ${sc.cls}" style="${PG.sceneBg(sc.bg || sc.k)}">
        <div class="canvas-hero">${PG.char('idle_wave', { cls: 'genesis-md' })}</div>
        <div class="wx-box">${PG.weatherHTML(rm.wx)}</div>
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
    rm.items.forEach(it => addItem(area, it));
    const hero = $('.canvas-hero', root);
    $$('[data-room]', root).forEach(b => b.onclick = () => { st.room = +b.dataset.room; PG.store.save(); A.sparkle(); stickers(root); A.say(NUMS[st.room]); });
    $('.wxb', root).onclick = () => { const i = PG.WEATHER.findIndex(w => w[0] === rm.wx), w = PG.WEATHER[(i + 1) % PG.WEATHER.length]; rm.wx = w[0]; PG.store.save(); $('.wx-box', root).innerHTML = PG.weatherHTML(w[0]); $('.wxb', root).textContent = w[0] === 'none' ? '🌤️' : w[1]; A.sparkle(); A.say(w[2]); };
    /* tap the floor and she walks there */
    let heroX = 50, walkT;
    const walkTo = x => { x = Math.max(12, Math.min(88, x)); const ms = Math.abs(x - heroX) * 38 + 200; heroX = x; hero.style.setProperty('--go', ms + 'ms'); hero.style.left = x + '%'; PG.spr.walk(hero, true); clearTimeout(walkT); walkT = setTimeout(() => PG.spr.walk(hero, false), ms); };

    $$('.scene-btn.place', root).forEach(b => b.onclick = () => { rm.scene = b.dataset.k; PG.store.save(); A.whoosh(); stickers(root); A.say(SCENES.find(s => s.k === b.dataset.k).say); });
    $$('.tray-tab', root).forEach(b => b.onclick = () => { trayTab = b.dataset.tab; A.pop(); stickers(root); A.say(trayTab === 'decor' ? 'Castle things! Thrones, beds, slides and more!' : 'Your stickers!'); });
    $$('.tray-st', root).forEach(b => b.onclick = () => {
      const s = itemInfo(b.dataset.id);
      if (b.classList.contains('locked')) { A.boop(); A.say(`That sticker is still a surprise! Play a game to earn ${s.name}!`); return; }
      const it = { id: b.dataset.id, x: 30 + Math.random() * 40, y: 30 + Math.random() * 30, s: b.dataset.id.startsWith('d:') ? 1.5 : 1, r: 0 };
      rm.items.push(it); PG.store.save();
      const el = addItem(area, it); el.classList.add('pop-in'); A.pop(); A.say(s.name.replace(/^an? /, '') + '!');
      select(el, it);
    });
    hero.onclick = () => { PG.spr.trick(hero); A.giggle(); A.say(pick(['I love it!', 'So pretty!', 'You are an artist!'])); };
    area.addEventListener('pointerdown', e => { if (e.target === area) { deselect(); const q = area.getBoundingClientRect(); walkTo((e.clientX - q.left) / q.width * 100); } });
    $$('button', tools).forEach(b => b.onclick = () => {
      if (!selected) return; const { el, it } = selected;
      if (b.dataset.t === 'big') it.s = Math.min(2.6, it.s + 0.25);
      if (b.dataset.t === 'small') it.s = Math.max(0.5, it.s - 0.25);
      if (b.dataset.t === 'spin') it.r = (it.r + 45) % 360;
      if (b.dataset.t === 'del') { rm.items.splice(rm.items.indexOf(it), 1); el.remove(); A.whoosh(); deselect(); PG.store.save(); return; }
      A.xylo(pick(CHIMES), 0, 0.2); applyT(el, it); PG.store.save();
    });
    function select(el, it) { $$('.placed', area).forEach(x => x.classList.remove('sel')); el.classList.add('sel'); selected = { el, it }; tools.classList.remove('hidden'); }
    function deselect() { $$('.placed', area).forEach(x => x.classList.remove('sel')); selected = null; tools.classList.add('hidden'); }

    function addItem(area, it) {
      const s = itemInfo(it.id); if (!s) return;
      const el = document.createElement('div'); el.className = 'placed' + (s.decor ? ' castle-thing' : ''); el.innerHTML = `<div class="inner ${s.anim ? 'a-' + s.anim : ''}">${s.decor ? decorArt(s) : PG.prop(s.prop || s.id, s.e)}</div>`;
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
        if (!moved) { const inn = $('.inner', el); inn.classList.remove('wiggle'); void inn.offsetWidth; inn.classList.add('wiggle'); const id = it.id.slice(2); if (s.decor && TUNES[id]) { A.playMelody(TUNES[id], { bpm: 150, inst: 'harp' }); PG.spr.play(hero, 'dance'); } else if (s.decor && A[SOUND[id]]) { A[SOUND[id]](); PG.spr.play(hero, 'clap'); } else if (id === 'night_light' || id === 'lamp') { $('.wxb', root).textContent = '🌙'; rm.wx = rm.wx === 'night' ? 'none' : 'night'; if (rm.wx === 'none') $('.wxb', root).textContent = '🌤️'; $('.wx-box', root).innerHTML = PG.weatherHTML(rm.wx); PG.store.save(); A.chime(); } else A.xylo(pick(CHIMES), 0, 0.25); PG.burst(el, 5); }
        select(el, it); PG.store.save();
      };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
      return el;
    }
    function applyT(el, it) { el.style.left = it.x + '%'; el.style.top = it.y + '%'; el.style.transform = `translate(-50%,-50%) scale(${it.s}) rotate(${it.r}deg)`; }
    PG.app.instruct('Tap a sticker at the bottom to put it in your picture! Drag it anywhere. Tap it to see what it does! Tap the floor, and I will walk there!', 'studio_stickers');
  }

  /* ---------------- DRESS-UP ---------------- */
  const DRESS_SWATCH = { lavender: '#C9B6F2', ...Object.fromEntries(Object.entries(PG.DRESS_HEX).filter(([, v]) => v)) };
  const WING_SAY = { none: 'No wings today!', butterfly: 'Butterfly wings!', fairy: 'Fairy wings!', angel: 'Soft white wings!', rainbow: 'Rainbow wings!', dragon: 'Dragon wings! Roar!', star: 'Star wings!', heart: 'Heart wings! Full of love!', bee: 'Busy bee wings! Buzz, buzz!', ice: 'Sparkly ice wings!', leaf: 'Leafy forest wings!', cloud: 'Fluffy cloud wings!' };
  const TRAIL_SAY = { none: 'No sparkles today!', stars: 'Sparkly stars!', hearts: 'Floating hearts!', bubbles: 'Bubbles everywhere!', petals: 'Flower petals!', snow: 'Snow is falling!', notes: 'Music notes!', butterflies: 'So many butterflies!', rainbows: 'Rainbows everywhere!', gems: 'Shiny jewels!', moons: 'Moons and stars!', candy: 'Candy and treats!', sunflowers: 'Sunny sunflowers!', ladybugs: 'Lucky ladybugs!' };
  // crowns + patterns: data/studio.json
  const crownOf = k => PG.CROWN_DATA.find(c => c.k === k) || {};
  const CROWN_SAY = k => crownOf(k).say || 'A pretty crown!';
  const PATTERN_SAY = k => (PG.PATTERN_DATA.find(p => p.k === k) || {}).say || 'So pretty!';
  const crownIcon = k => PG.CROWN_ART[k] ? `<img src="assets/crowns/${k}.png" alt="" draggable="false" onerror="this.outerHTML='👑'">` : (crownOf(k).icon || '👑');
  function dress(root) {
    const o = PG.store.get().outfit;
    const TABS = { color: '🎨', pattern: '🏁', crown: '👑', wings: '🦋', trail: '✨' };
    const rows = {
      color: () => Object.entries(DRESS_SWATCH).map(([k, c]) => `<button class="swatch ${o.dress === k ? 'on' : ''}" data-d="${k}" style="--c:${c}" aria-label="${k}">👗</button>`),
      pattern: () => PG.PATTERNS.map(k => `<button class="pattern-btn ${(o.pattern || 'none') === k ? 'on' : ''}" data-p="${k}" aria-label="${k} pattern"><span class="pat-${k}"></span></button>`),
      crown: () => PG.CROWNS.map(k => `<button class="crown-btn ${o.crown === k ? 'on' : ''}" data-c="${k}" aria-label="${k}">${crownIcon(k)}</button>`),
      wings: () => ['none', ...PG.WINGS].map(k => `<button class="wing-btn ${(o.wings || 'none') === k ? 'on' : ''}" data-w="${k}" aria-label="${k} wings">${k === 'none' ? '🚫' : PG.wingSVG(k)}</button>`),
      trail: () => ['none', ...PG.TRAILS].map(k => `<button class="trail-btn ${(o.trail || 'none') === k ? 'on' : ''}" data-t="${k}" aria-label="${k} sparkles">${k === 'none' ? '🚫' : PG.trailIcon(k)}</button>`)
    };
    let tab = 'color';
    root.innerHTML = `<div class="dressup">
      <div class="dress-hero">${PG.char('dancing', { cls: 'genesis-xl' })}</div>
      <button class="mirror-btn" aria-label="Twirl">✨💃✨</button>
      <div class="look-tabs">${Object.entries(TABS).map(([k, e]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}" aria-label="${k}">${e}</button>`).join('')}</div>
      <div class="look-row"></div>
    </div>`;
    const TAB_SAY = { color: 'Colors!', pattern: 'Patterns!', crown: 'Crowns!', wings: 'Wings! Do you want to fly?', trail: 'Magic sparkles!' };
    const row = $('.look-row', root), hero = $('.dress-hero', root), pickIn = (b, sel) => $$(sel, row).forEach(x => x.classList.toggle('on', x === b));
    const refresh = trick => { hero._run = (hero._run || 0) + 1; hero.innerHTML = ''; PG.spr.play(hero, trick, { cls: 'genesis-xl' }); PG.burst(hero, 12); PG.store.save(); };
    const fill = () => {
      row.innerHTML = rows[tab]().join('');
      $$('.swatch', row).forEach(b => b.onclick = () => { o.dress = b.dataset.d; pickIn(b, '.swatch'); refresh('twirl'); A.sparkle(); A.say(`The ${b.dataset.d} dress! So beautiful!`); });
      $$('.crown-btn', row).forEach(b => b.onclick = () => { o.crown = b.dataset.c; pickIn(b, '.crown-btn'); refresh('clap'); A.chime(); A.say(CROWN_SAY(b.dataset.c)); });
      $$('.pattern-btn', row).forEach(b => b.onclick = () => { o.pattern = b.dataset.p; pickIn(b, '.pattern-btn'); refresh('twirl'); A.sparkle(); A.say(PATTERN_SAY(b.dataset.p)); });
      $$('.wing-btn', row).forEach(b => b.onclick = () => { o.wings = b.dataset.w; pickIn(b, '.wing-btn'); refresh('jump'); A.whoosh(); A.say(WING_SAY[b.dataset.w]); });
      $$('.trail-btn', row).forEach(b => b.onclick = () => { o.trail = b.dataset.t; pickIn(b, '.trail-btn'); refresh('dance'); A.sparkle(); A.say(TRAIL_SAY[b.dataset.t]); });
      const on = $('.on', row); if (on) row.scrollLeft = on.offsetLeft - row.clientWidth / 2 + 40;
    };
    $$('.look-tabs button', root).forEach(b => b.onclick = () => { tab = b.dataset.tab; $$('.look-tabs button', root).forEach(x => x.classList.toggle('on', x === b)); A.pop(); fill(); A.say(TAB_SAY[tab]); });
    fill(); hero.onclick = () => PG.spr.trick(hero, { cls: 'genesis-xl' });
    $('.mirror-btn', root).onclick = () => {
      refresh(['twirl', 'dance']); A.playMelody([['C5', .5], ['E5', .5], ['G5', .5], ['C6', .5], ['G5', .5], ['E5', .5], ['C5', 1]], { bpm: 150, inst: 'harp' });
      A.say('Twirl, twirl, twirl! You look like a real princess!');
    };
    PG.app.instruct('Dress up time! Tap a picture, then pick what you like. You can even wear wings!', 'studio_dress');
  }
  PG.voiceData = PG.voiceData || {};
  PG.voiceData.studio = { extra: () => [...Object.values(WING_SAY), ...Object.values(TRAIL_SAY), ...PG.WEATHER.map(w => w[2]), 'Colors!', 'Patterns!', 'Crowns!', 'Wings! Do you want to fly?', 'Magic sparkles!', ...NUMS], SCENES, DECOR, DRESS: Object.keys(DRESS_SWATCH) };
})();
