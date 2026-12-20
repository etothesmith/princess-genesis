/* GROWN-UP VOICE STUDIO (behind the parent gate)
   - Hear the Gemini voice samples and see how much of the voice pack is installed
   - Record any line in a family member's voice; recordings stay on this device (IndexedDB) and
     replace the narrator for that line everywhere in the app
   - Tune the built-in device voice (pitch / speed) used for anything without a clip */
(function () {
  const { $, $$ } = PG.ui;
  const A = PG.audio;
  let LINES = null, group = 'Home & rewards', query = '', shown = 40, recorder = null, recKey = null, chunks = [];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  PG.modules.voice = {
    async render(root) {
      root.className = 'screen screen-settings';
      root.innerHTML = '<div class="settings-panel"><p>Loading voice studio…</p></div>';
      if (!LINES) LINES = await fetch('assets/audio/voice/lines.json').then(r => r.json()).then(j => j.lines).catch(() => []);
      const samples = await fetch('assets/audio/voice/samples/index.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
      draw(root, samples);
      PG.app.setInstruction('', null);
    },
    leave() { stopRec(true); }
  };

  function draw(root, samples) {
    const s = PG.store.get().settings;
    const groups = [...new Set(LINES.map(l => l.g))];
    const byVoice = {};
    (samples ? samples.samples : []).forEach(x => (byVoice[x.voice] = byVoice[x.voice] || []).push(x));
    root.innerHTML = `<div class="settings-panel voice-studio">
      <h1>Narrator voice</h1>
      <div class="vs-stats">
        <div><b>${A.packSize()}</b><span>of ${LINES.length} lines in the Gemini voice pack</span></div>
        <div><b>${A.recordingCount()}</b><span>lines recorded on this device</span></div>
      </div>
      <p class="note">For each line the app uses, in order: a recording you made here, the Gemini voice pack, then this device's built-in voice.</p>

      <h2>Gemini voices to choose from</h2>
      ${samples ? `<div class="vs-voices">${Object.entries(byVoice).map(([v, xs]) => `<div class="vs-voice"><b>${esc(v)}</b>${xs.map((x, i) => `<button class="vs-play" data-src="assets/audio/voice/samples/${esc(x.file)}" aria-label="Play ${esc(v)} sample ${i + 1}">▶ ${i + 1}</button>`).join('')}</div>`).join('')}</div>
        <p class="note">Tell Claude which one you like, and it will make the whole app in that voice.</p>`
        : `<p class="note">No samples yet. They appear here after the "samples" run of the Gemini voice workflow.</p>`}

      <h2>Built-in voice (used for anything without a clip)</h2>
      <label class="row"><span>Pitch (higher sounds younger)</span><input type="range" id="vPitch" min="1" max="1.9" step="0.05" value="${s.voicePitch || 1.45}"></label>
      <label class="row"><span>Speed</span><input type="range" id="vRate" min="0.7" max="1.2" step="0.02" value="${s.voiceRate}"></label>
      <button class="adult-btn" id="vTest">Hear the built-in voice</button>

      <h2>Record your own voice</h2>
      <p class="note">Tap ⏺ to record a line, then tap ⏹ to stop. It replaces the narrator for that line straight away. Recordings never leave this device.</p>
      <div class="vs-tabs">${groups.map(g => `<button class="vs-tab ${g === group ? 'on' : ''}" data-g="${esc(g)}">${esc(g)}</button>`).join('')}</div>
      <input class="vs-search" id="vSearch" type="search" placeholder="Search lines…" value="${esc(query)}">
      <div class="vs-list"></div>
      <button class="adult-btn" id="vBack">Back to grown-up settings</button>
    </div>`;
    list(root);
    $$('.vs-play', root).forEach(b => b.onclick = () => { A.stopSpeech(); new Audio(b.dataset.src).play().catch(() => {}); });
    $('#vPitch').oninput = e => { s.voicePitch = +e.target.value; PG.store.save(); };
    $('#vRate').oninput = e => { s.voiceRate = +e.target.value; PG.store.save(); };
    $('#vTest').onclick = () => A.say("Hi! I'm Princess Genesis! Let's play and learn together!", { pitch: s.voicePitch });
    $$('.vs-tab', root).forEach(b => b.onclick = () => { group = b.dataset.g; shown = 40; $$('.vs-tab', root).forEach(x => x.classList.toggle('on', x === b)); list(root); });
    $('#vSearch').oninput = e => { query = e.target.value; shown = 40; list(root); };
    $('#vBack').onclick = () => PG.app.go('settings');
  }

  function list(root) {
    const q = query.trim().toLowerCase();
    const rows = LINES.filter(l => q ? l.t.toLowerCase().includes(q) : l.g === group);
    const box = $('.vs-list', root);
    box.innerHTML = rows.slice(0, shown).map(l => {
      const rec = A.hasRecording(l.k);
      return `<div class="vs-row ${rec ? 'rec' : ''}" data-k="${l.k}">
        <span class="vs-text">${esc(l.t)}</span>
        <span class="vs-btns"><button class="vs-b" data-a="play" aria-label="Play">▶</button><button class="vs-b rec-btn" data-a="rec" aria-label="Record">⏺</button>${rec ? '<button class="vs-b" data-a="del" aria-label="Delete recording">🗑</button>' : ''}</span></div>`;
    }).join('') + (rows.length > shown ? `<button class="adult-btn" id="vMore">Show more (${rows.length - shown} left)</button>` : '') + (rows.length ? '' : '<p class="note">No lines match.</p>');
    const more = $('#vMore', box); if (more) more.onclick = () => { shown += 60; list(root); };
    $$('.vs-row', box).forEach(r => {
      const k = r.dataset.k, line = LINES.find(l => l.k === k);
      $$('.vs-b', r).forEach(b => b.onclick = async () => {
        const a = b.dataset.a;
        if (a === 'play') { stopRec(); A.say(line.t); }
        if (a === 'del') { await A.deleteRecording(k); list(root); }
        if (a === 'rec') {
          if (recKey === k) { stopRec(); return; }
          stopRec(true); await startRec(k, b, root);
        }
      });
    });
  }

  async function startRec(k, btn, root) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
      recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined); chunks = []; recKey = k;
      recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        const discard = recorder._discard, key = recKey; recorder = null; recKey = null;
        if (!discard && chunks.length) { await A.saveRecording(key, new Blob(chunks, { type: chunks[0].type })); }
        list(root);
      };
      recorder.start(); btn.textContent = '⏹'; btn.closest('.vs-row').classList.add('recording');
    } catch (e) {
      alertBox(root, 'The microphone is not available here. Open the app from its home-screen icon or etothesmith.github.io/princess-genesis and allow the microphone.');
    }
  }
  function stopRec(discard) { if (recorder && recorder.state !== 'inactive') { recorder._discard = !!discard; recorder.stop(); } }
  function alertBox(root, msg) { const p = document.createElement('p'); p.className = 'note warn'; p.textContent = msg; $('.vs-list', root).prepend(p); }
})();
