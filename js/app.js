/* App shell: splash/audio unlock, router, top bar (home + Hear it again), Castle Map hub, parent settings */
(function () {
  const { $, $$ } = PG.ui;
  PG.modules = PG.modules || {};
  const app = PG.app = {};
  let current = null, instruction = { text: '', id: null };
  PG.ALL_LINE_IDS = PG.ALL_LINE_IDS || [];

  app.setInstruction = (text, id) => { instruction = { text, id }; if (id && !PG.ALL_LINE_IDS.includes(id)) PG.ALL_LINE_IDS.push(id); };
  app.speakInstruction = () => instruction.text && PG.audio.say(instruction.text, { id: instruction.id });
  app.instruction = () => instruction;
  app.instruct = (text, id) => { app.setInstruction(text, id); return PG.audio.say(text, { id }); };

  const WORLDS = [
    { id: 'story', prop: 'songbird', subProp: null, icon: '📖', sub: '🐦', label: 'Storytime', color: 'var(--lav)', say: "Royal Storytime! Let's read a magic story!" },
    { id: 'stage', prop: 'microphone', subProp: 'note', icon: '🎤', sub: '🎵', label: 'Sing-Along', color: 'var(--peach)', say: "The Sing-Along Stage! Let's sing together!" },
    { id: 'abc', prop: 'butterfly', subProp: null, icon: '🔤', sub: '🌸', label: 'Sparkle ABCs', color: 'var(--mint)', say: "The Letter Garden! Let's play with letters!" },
    { id: 'count', prop: 'gem', subProp: 'star', icon: '💎', sub: '🔺', label: 'Count & Sort', color: 'var(--sky)', say: "The Counting Castle! Let's count and sort!" },
    { id: 'studio', prop: 'crown', subProp: 'wand', icon: '👑', sub: '🎨', label: 'Creation Castle', color: 'var(--butter)', say: "The Creation Castle! Let's make something beautiful!" },
    { id: 'color', prop: 'rainbow', subProp: 'flower', icon: '🖍️', sub: '🌈', label: 'Coloring', color: 'var(--pink)', say: "The Coloring Castle! Let's color a picture!" },
    { id: 'village', prop: 'f_fifi', subProp: 'f_pip', icon: '🦊', sub: '🐧', label: 'Friends Village', color: 'var(--mint)', say: "The Friends Village! Let's go play with our animal friends!" },
    { id: 'workout', prop: null, subProp: null, icon: '🤸', sub: '🎵', label: 'Move & Groove', color: 'var(--peach)', say: "Move and Groove! Let's dance and move our bodies!" },
    { id: 'chill', prop: null, subProp: null, icon: '🫧', sub: '🌙', label: 'Chill Castle', color: 'var(--lav)', say: "The Chill Castle! A calm and cozy place." },
    { id: 'piano', prop: null, subProp: null, icon: '🎹', sub: '🌈', label: 'Piano Room', color: 'var(--sky)', say: "The Piano Room! Let's play the rainbow piano!" },
    { id: 'maker', prop: null, subProp: null, icon: '🎙️', sub: '🎶', label: 'My Song Studio', color: 'var(--pink)', wide: true, say: "My Song Studio! Let's make your very own song!" }
  ];

  app.go = function (name, params = {}) {
    PG.audio.stopSpeech();
    if (current && current.leave) try { current.leave(); } catch (e) {}
    const root = $('#screen'); root.innerHTML = ''; root.className = 'screen screen-' + name; root.removeAttribute('style');
    window.scrollTo(0, 0);
    $('#homeBtn').classList.toggle('hidden', name === 'hub');
    app.screen = name;
    $('#tourBtn').classList.toggle('hidden', name !== 'hub');
    if (name !== 'hub') endTour();
    current = name === 'hub' ? hub : PG.modules[name];
    current.render(root, params);
  };

  /* ------------------------- HUB ------------------------- */
  const hub = {
    render(root, params = {}) {
      const m = new Date().getMonth(), wintry = PG.store.get().settings.seasonal !== false && (m === 11 || m <= 1) && PG.assetOk['scenes.winter'];
      root.setAttribute('style', PG.sceneBg(wintry ? 'winter' : 'castle_hub'));
      root.innerHTML = `
        <div class="hub">
          <div class="hub-sky"><span class="cloud c1">☁️</span><span class="cloud c2">☁️</span><span class="rainbow-arc"></span></div>
          <div class="hub-castle" aria-hidden="true">${castleSVG()}</div>
          <div class="hub-life">
            <span class="drift-cloud" style="top:8%;animation-delay:-8s">${PG.prop('cloud', '☁️')}</span>
            <span class="drift-cloud" style="top:20%;width:80px;animation-duration:64s;animation-delay:-30s">${PG.prop('cloud', '☁️')}</span>
            <button class="critter butterfly" data-c="butterfly" aria-label="Butterfly">${PG.prop('butterfly', '🦋')}</button>
            <button class="critter bird" data-c="bird" aria-label="Songbird">${PG.prop('songbird', '🐦')}</button>
            <button class="critter bunny" data-c="bunny" aria-label="Bunny">${PG.prop('bunny', '🐰')}</button>
          </div>
          <div class="hub-hero">${PG.char('idle_wave', { cls: 'genesis-xl bob tappable' })}</div>
          ${PG.pet ? PG.pet.hubHTML() : ''}
          <div class="world-grid">
            ${WORLDS.map((w, i) => `<button class="world-btn float-${i}${w.wide ? ' wide' : ''}" data-w="${w.id}" style="--c:${w.color}" aria-label="${w.label}">
              <span class="world-icon">${PG.prop(w.prop, w.icon)}</span><span class="world-sub">${w.subProp ? PG.prop(w.subProp, w.sub) : w.sub}</span><span class="world-label">${w.label}</span></button>`).join('')}
          </div>
        </div>`;
      $$('.world-btn', root).forEach(b => b.onclick = async () => {
        const w = WORLDS.find(x => x.id === b.dataset.w);
        PG.audio.sparkle(); PG.burst(b, 12); b.classList.add('chosen');
        PG.audio.say(w.say, { id: 'hub_' + w.id });
        setTimeout(() => app.go(w.id), 900);
      });
      // sticker meter (Khan-Kids-style sparkle progress): fills as stickers are collected
      const st = PG.store.get(), got = st.stickers.length, all = PG.STICKERS.length;
      root.insertAdjacentHTML('beforeend', `<button class="sticker-meter" aria-label="My stickers"><span class="sm-ring" style="--p:${Math.round(got / all * 100)}"><span>${PG.prop('star', '⭐')}</span></span><span class="sm-count">${got}</span></button>`);
      $('.sticker-meter', root).onclick = () => { PG.audio.chime(); PG.audio.say(`You have ${got} stickers! Let's play with them!`); setTimeout(() => app.go('studio'), 1200); };
      const CRIT = { butterfly: ['sparkle', 'Flutter, flutter! Hello, butterfly!'], bird: ['tweet', 'Tweet tweet! I love to sing with you!'], bunny: ['giggle', 'Hop, hop, hop! Hee hee!'] };
      $$('.critter', root).forEach(c => c.onclick = () => { const [fx, line] = CRIT[c.dataset.c]; PG.audio[fx](); PG.burst(c, 8); c.classList.remove('happy'); void c.offsetWidth; c.classList.add('happy'); PG.audio.say(line); });
      seasonal(root);
      PG.spr.loop($('.hub-hero', root), 'genesis-xl tappable');
      $('.hub-hero', root).onclick = () => {
        const g = $('.hub-hero', root); PG.spr.trick(g);
        PG.audio.giggle(); PG.burst(g, 10);
        PG.audio.say(PG.ui.pick(['Hee hee! That tickles!', 'Hello, friend! I love to sing!', 'La la laaa! Pick a magic place to play!']));
      };
      const hp = $('.hub-pet', root);
      if (hp) hp.onclick = () => { PG.audio.sparkle(); PG.burst(hp, 10); const p = PG.store.get().pet; PG.audio.say(p ? `${p.name}!` : 'A surprise!'); setTimeout(() => app.go('pet'), 700); };
      const afterWelcome = () => setTimeout(() => { if ($('.hub', root) && root.isConnected) PG.pet && PG.pet.nudge(root); }, 600);
      if (params.tour) { app.setInstruction(WELCOME, 'hub_welcome'); tour(root).then(afterWelcome); }
      else app.instruct(WELCOME, 'hub_welcome').then(afterWelcome);
    }
  };

  app.tour = (root, steps) => tour(root, steps);
  app.endTour = () => endTour();
  const WELCOME = "Hi! I'm Princess Genesis! Welcome to my magic castle! Tap a sparkly picture to play with me!";

  /* ------------------------- BUTTON TOUR -------------------------
     After ▶ (and from the ❓ button on the castle), Genesis points at each button and says what it does.
     A tap anywhere moves to the next button; "Skip" ends the tour. Grown-ups can turn the start tour off in Settings. */
  const TOUR = [
    { sel: '.hub-hero', id: 'tour_hello', say: "Hi! I'm Princess Genesis! Let me show you what every button does!" },
    { sel: '.world-btn[data-w=story]', id: 'tour_story', say: "Storytime! Tap here, and I will read you fairy tales, and true stories about amazing women." },
    { sel: '.world-btn[data-w=stage]', id: 'tour_stage', say: "Sing-Along! Tap here to sing songs with me." },
    { sel: '.world-btn[data-w=abc]', id: 'tour_abc', say: "Sparkle ABCs! Tap here to play with letters and their sounds." },
    { sel: '.world-btn[data-w=count]', id: 'tour_count', say: "Count and Sort! Tap here to count, match colors, and sort shapes." },
    { sel: '.world-btn[data-w=studio]', id: 'tour_studio', say: "Creation Castle! Tap here to dress me up, build a castle, and play with your stickers." },
    { sel: '.world-btn[data-w=color]', id: 'tour_color', say: "Coloring! Tap here to color beautiful pictures." },
    { sel: '.world-btn[data-w=village]', id: 'tour_village', say: "Friends Village! Tap here to play games with our animal friends." },
    { sel: '.world-btn[data-w=workout]', id: 'tour_workout', say: "Move and Groove! Tap here to dance, jump, and do fun moves to music." },
    { sel: '.world-btn[data-w=chill]', id: 'tour_chill', say: "Chill Castle! Tap here when you want to feel calm, with soft lights and gentle sounds." },
    { sel: '.world-btn[data-w=piano]', id: 'tour_piano', say: "Piano Room! Tap here to play the rainbow piano, learn chords, and play songs with the lights." },
    { sel: '.world-btn[data-w=maker]', id: 'tour_maker', say: "My Song Studio! Tap here to make your very own songs, sing them, and put on a concert!" },
    { sel: '.hub-pet', id: 'tour_pet', say: "This is your pet! Tap here to feed, hug, and play with your pet every day.",
      noPet: { id: 'tour_pet_new', say: "There is a surprise in this basket! Tap here to meet your very own pet." } },
    { sel: '.sticker-meter', id: 'tour_stickers', say: "This star counts your stickers. Finish a game to earn a new sticker!" },
    { sel: '#replayBtn', id: 'tour_replay', say: "Tap the speaker any time, and I will say it again!" },
    { sel: '#homeBtn', id: 'tour_home', say: "When you are playing, tap the castle to come back home.", show: true },
    { sel: '#tourBtn', id: 'tour_again', say: "Tap the question mark, and I will show you the buttons again." },
    { sel: '#gearBtn', id: 'tour_gear', say: "The little gear is just for grown-ups." },
    { sel: '.world-grid', id: 'tour_bye', say: "Now you know all the buttons! Pick a sparkly picture to play!" }
  ];
  let tourEnd = null;
  function endTour() { if (tourEnd) tourEnd(); }
  function tour(root, steps) {
    endTour();
    const onHub = !steps; steps = steps || TOUR;
    return new Promise(finish => {
      const layer = document.createElement('div');
      layer.className = 'tour-layer';
      layer.innerHTML = `<div class="tour-ring"></div><div class="tour-hand">👆</div><div class="tour-cap"></div><button class="tour-skip" aria-label="Skip">Skip ⏭</button>`;
      document.body.appendChild(layer);
      const ring = $('.tour-ring', layer), hand = $('.tour-hand', layer), cap = $('.tour-cap', layer);
      let next = null, over = false, place = () => {};
      const keep = setInterval(() => place(), 250);   // follow images that load or move
      const close = () => {
        if (over) return; over = true; tourEnd = null; clearInterval(keep);
        PG.audio.stopSpeech(); if (onHub) $('#homeBtn').classList.add('hidden'); layer.remove(); finish();
      };
      tourEnd = close;
      $('.tour-skip', layer).onclick = e => { e.stopPropagation(); PG.audio.whoosh(); close(); };
      layer.onclick = () => { if (next) { PG.audio.pop && PG.audio.pop(); PG.audio.stopSpeech(); next(); } };
      const wait = ms => new Promise(r => setTimeout(r, ms));
      (async () => {
        await wait(500);   // let the castle and Genesis finish loading
        for (const step of steps) {
          if (over) return;
          const el = step.el || document.querySelector(step.sel);
          if (!el || !el.isConnected || (!step.show && el.classList.contains('hidden'))) continue;
          if (onHub) $('#homeBtn').classList.toggle('hidden', !step.show);
          const line = step.noPet && !PG.store.get().pet ? step.noPet : step;
          place = () => {
            const r = el.getBoundingClientRect(), pad = 10;
            Object.assign(ring.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px',
              borderRadius: el.matches('.top-btn, .gear-btn, .sticker-meter') ? '50%' : '28px' });
            const below = r.bottom + 80 < innerHeight;
            Object.assign(hand.style, { left: r.left + r.width / 2 - 28 + 'px', top: (below ? r.bottom + 6 : r.top - 66) + 'px' });
            hand.classList.toggle('up', below); hand.classList.toggle('down', !below);
            cap.classList.toggle('low', r.top + r.height / 2 > innerHeight * .5);
          };
          cap.textContent = line.say; place();
          ring.classList.remove('pop'); void ring.offsetWidth; ring.classList.add('pop');
          PG.audio.chime && PG.audio.chime();
          const voiceOn = PG.store.get().settings.voiceOn;
          await Promise.race([
            Promise.all([PG.audio.say(line.say, { id: line.id }), wait(voiceOn ? 700 : 1800 + line.say.length * 40)]).then(() => wait(450)),
            new Promise(res => { next = res; })
          ]);
          next = null;
        }
        close();
      })();
    });
  }

  // gentle seasonal touch (Sago-Mini-style): soft snow Dec–Feb, if the grown-up setting allows it
  function seasonal(root) {
    const m = new Date().getMonth();
    if (PG.store.get().settings.seasonal === false || !(m === 11 || m <= 1)) return;
    const f = document.createElement('div'); f.className = 'snowfall'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 37) % 100}%;font-size:${10 + (i * 7) % 14}px;animation-duration:${9 + (i * 5) % 9}s;animation-delay:-${(i * 3) % 12}s;opacity:${.5 + (i % 4) * .12}">❄</i>`).join('');
    root.appendChild(f);
  }

  function castleSVG() {
    return `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMax meet">
      <g stroke="#2B2B2B" stroke-width="4" stroke-linejoin="round">
        <rect x="60" y="90" width="60" height="130" fill="#F3E9FF"/><path d="M52 92 L90 30 L128 92Z" fill="#C9B6F2"/>
        <rect x="280" y="90" width="60" height="130" fill="#F3E9FF"/><path d="M272 92 L310 30 L348 92Z" fill="#A9D6F5"/>
        <rect x="120" y="120" width="160" height="100" fill="#FFF6F0"/>
        <rect x="160" y="60" width="80" height="160" fill="#F3E9FF"/><path d="M150 62 L200 0 L250 62Z" fill="#F9C6D8"/>
        <path d="M180 220 L180 170 Q200 145 220 170 L220 220Z" fill="#FFE08A"/>
        <circle cx="200" cy="100" r="14" fill="#BFE3F7"/><circle cx="90" cy="130" r="10" fill="#BFE3F7"/><circle cx="310" cy="130" r="10" fill="#BFE3F7"/>
      </g>
      <path d="M90 30 L90 10 L108 18 L90 24" fill="#F7D774" stroke="#2B2B2B" stroke-width="3"/>
      <path d="M200 0 L200 -18 L218 -10 L200 -4" fill="#F7D774" stroke="#2B2B2B" stroke-width="3"/>
    </svg>`;
  }

  /* ------------------------- SETTINGS (behind parent gate) ------------------------- */
  PG.modules.settings = {
    render(root) {
      const st = PG.store.get(), s = st.settings;
      const done = Object.entries(st.completed);
      root.innerHTML = `<div class="settings-panel">
        <h1>Grown-up Settings</h1>
        <button class="adult-btn" id="sGuide">📖 Parent guide: how the games work</button>
        <label class="row"><span>Narrator voice</span><input type="checkbox" id="sVoice" ${s.voiceOn ? 'checked' : ''}></label>
        <button class="adult-btn voice-btn" id="sVoiceStudio">🎙️ Narrator voice and recording studio</button>
        <label class="row"><span>Ask "is this what you want?" (green ✔ / red ✖) before each game</span><input type="checkbox" id="sAsk" ${s.askFirst !== false ? 'checked' : ''}></label>
        <label class="row"><span>Show the button tour each time the app starts</span><input type="checkbox" id="sTour" ${s.tour !== false ? 'checked' : ''}></label>
        <label class="row"><span>Gentle seasonal touches (snow in winter)</span><input type="checkbox" id="sSeason" ${s.seasonal !== false ? 'checked' : ''}></label>
        <label class="row"><span>Music & sound volume</span><input type="range" id="sVol" min="0" max="1" step="0.05" value="${s.musicVolume}"></label>
        <label class="row"><span>Allow Mic Mode on the Sing-Along Stage</span><input type="checkbox" id="sMic" ${s.micMode ? 'checked' : ''}></label>
        <p class="note">Mic Mode only reacts to loudness in real time. Nothing is recorded, saved, or sent anywhere.</p>
        <h2>Progress</h2>
        <p>Stickers collected: <b>${st.stickers.length}</b> of ${PG.STICKERS.length}</p>
        <div class="sticker-row">${st.stickers.map(id => { const x = PG.STICKERS.find(s => s.id === id); return x ? PG.prop(x.prop || x.id, x.e) : ''; }).join('')}</div>
        <ul class="progress-list">${done.length ? done.map(([k, v]) => `<li>${k.replace(/_/g, ' ')} — ${v}×</li>`).join('') : '<li>No activities finished yet.</li>'}</ul>
        <h2>Assets</h2>
        <p class="note">Custom art found: ${Object.keys(PG.assetOk).length} file(s). Missing files use the built-in drawings.</p>
        <button class="adult-btn" id="sTest">Test narrator voice</button>
        <button class="adult-btn" id="sPet">${st.pet ? `Choose a new pet (now: ${st.pet.name})` : 'My Pet: not chosen yet'}</button>
        <button class="adult-btn danger" id="sReset">Reset all progress</button>
        <button class="adult-btn" id="sBack">Back to the castle</button>
      </div>`;
      const save = () => { PG.store.save(); PG.audio.applyVolumes(); };
      $('#sVoice').onchange = e => { s.voiceOn = e.target.checked; save(); };
      $('#sGuide').onclick = () => { location.href = 'parents.html'; };
      $('#sVoiceStudio').onclick = () => app.go('voice');
      $('#sTour').onchange = e => { s.tour = e.target.checked; save(); };
      $('#sAsk').onchange = e => { s.askFirst = e.target.checked; save(); };
      $('#sSeason').onchange = e => { s.seasonal = e.target.checked; save(); };
      $('#sVol').oninput = e => { s.musicVolume = +e.target.value; save(); PG.audio.xylo('E5'); };
      $('#sMic').onchange = e => { s.micMode = e.target.checked; save(); };
      $('#sTest').onclick = () => PG.audio.say('Hello! I am the storybook narrator. Let us play and learn together!');
      let petArmed = false;
      $('#sPet').onclick = e => {
        if (!st.pet) return;
        if (!petArmed) { petArmed = true; e.target.textContent = 'Tap again to say goodbye and pick a new pet'; setTimeout(() => { petArmed = false; }, 4000); return; }
        st.pet = null; PG.store.save(); app.go('pet');
      };
      let armed = false;
      $('#sReset').onclick = e => {
        if (!armed) { armed = true; e.target.textContent = 'Tap again to erase all stickers & progress'; setTimeout(() => { armed = false; if (e.target.isConnected) e.target.textContent = 'Reset all progress'; }, 4000); return; }
        PG.store.reset(); app.go('settings');
      };
      $('#sBack').onclick = () => app.go('hub');
      app.setInstruction('', null);
    }
  };

  /* ------------------------- BOOT ------------------------- */
  async function boot() {
    await Promise.all([PG.content.load(), PG.probeAssets(), PG.audio.loadVoicePack(), PG.audio.loadRecordings()]);
    $('#splashHero').innerHTML = PG.char('idle_wave', { cls: 'genesis-xl bob' });
    if (PG.assetOk['scenes.hero']) { const sp = $('#splash'); sp.classList.add('has-hero'); sp.style.backgroundImage = `url('${PG.assetOk['scenes.hero']}')`; }
    $('#startBtn').onclick = () => {
      PG.audio.unlock(); PG.audio.chime();
      $('#splash').classList.add('fade-out'); setTimeout(() => $('#splash').remove(), 400);
      app.go('hub', { tour: PG.store.get().settings.tour !== false });
    };
    $('#homeBtn').onclick = () => { PG.audio.whoosh(); app.go('hub'); };
    $('#tourBtn').onclick = () => { PG.audio.sparkle(); const root = $('#screen'); if ($('.hub', root)) tour(root); else if (PG.guide) PG.guide.screenTour(root); };
    $('#replayBtn').onclick = () => { PG.audio.xylo('G5'); app.speakInstruction(); };
    // Parent gate on the small gear (also requires a 3s hold inside)
    $('#gearBtn').onclick = async () => { PG.audio.stopSpeech(); if (await PG.ui.parentGate()) app.go('settings'); };
    // keep a tiny pose sync: while narrator talks, Genesis's mouth pulses (CSS on body.speaking)
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }
  document.addEventListener('DOMContentLoaded', boot);
  PG.voiceData = PG.voiceData || {};
  PG.voiceData.app = { WORLDS, TOUR };
})();
