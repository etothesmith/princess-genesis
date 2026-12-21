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
    { id: 'village', prop: 'f_fifi', subProp: 'f_pip', icon: '🦊', sub: '🐧', label: 'Friends Village', color: 'var(--mint)', say: "The Friends Village! Let's go play with our animal friends!", wide: true }
  ];

  app.go = function (name, params = {}) {
    PG.audio.stopSpeech();
    if (current && current.leave) try { current.leave(); } catch (e) {}
    const root = $('#screen'); root.innerHTML = ''; root.className = 'screen screen-' + name; root.removeAttribute('style');
    window.scrollTo(0, 0);
    $('#homeBtn').classList.toggle('hidden', name === 'hub');
    current = name === 'hub' ? hub : PG.modules[name];
    current.render(root, params);
  };

  /* ------------------------- HUB ------------------------- */
  const hub = {
    render(root) {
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
      $('.hub-hero', root).onclick = () => {
        const g = $('.genesis', root); g.classList.remove('wiggle'); void g.offsetWidth; g.classList.add('wiggle');
        PG.audio.giggle(); PG.burst(g, 10);
        PG.audio.say(PG.ui.pick(['Hee hee! That tickles!', 'Hello, friend! I love to sing!', 'La la laaa! Pick a magic place to play!']));
      };
      const hp = $('.hub-pet', root);
      if (hp) hp.onclick = () => { PG.audio.sparkle(); PG.burst(hp, 10); const p = PG.store.get().pet; PG.audio.say(p ? `${p.name}!` : 'A surprise!'); setTimeout(() => app.go('pet'), 700); };
      app.instruct("Hi! I'm Princess Genesis! Welcome to my magic castle! Tap a sparkly picture to play with me!", 'hub_welcome')
        .then(() => setTimeout(() => { if ($('.hub', root) && root.isConnected) PG.pet && PG.pet.nudge(root); }, 600));
    }
  };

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
        <label class="row"><span>Narrator voice</span><input type="checkbox" id="sVoice" ${s.voiceOn ? 'checked' : ''}></label>
        <button class="adult-btn voice-btn" id="sVoiceStudio">🎙️ Narrator voice and recording studio</button>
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
      $('#sVoiceStudio').onclick = () => app.go('voice');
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
      app.go('hub');
    };
    $('#homeBtn').onclick = () => { PG.audio.whoosh(); app.go('hub'); };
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
  PG.voiceData.app = { WORLDS };
})();
