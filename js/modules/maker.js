/* MODULE — MY SONG STUDIO: Genesis makes her own songs (content: data/maker.json).
   5 big steps, each with a picture and a spoken instruction (no reading needed):
     1 🥁 Beat   — pick a music style (hear it), optionally tap a drum grid and go faster / slower
     2 📝 Words  — pick what the song is about, then one picture per line (each line is read aloud)
     3 🎹 Tune   — tap 8 rainbow bells while the music loops; notes snap to the beat. Magic tune / clean / undo
     4 🎤 Sing   — practice (the words are read in time) and record her voice over the music, then
                   listen back with fun voice effects (echo, castle hall, robot, radio, sparkle choir)
     5 ⭐ Save   — pick a cover picture and color; the song goes on the My Songs shelf and into a concert
   My Songs shelf: every saved song (on this device, IndexedDB) plays on the concert stage.
   Grown-ups (parent gate) can download a song as a .wav file or rename it.
   All music is made live by a small synth, so a saved song is tiny: its settings + her voice recording.
   Nothing is uploaded anywhere. */
(function () {
  const BROWSER = typeof window !== 'undefined' && typeof document !== 'undefined' && !!document.createElement;
  const UI = PG.ui || {}, $ = UI.$, $$ = UI.$$;
  const A = PG.audio;
  const D = PG.content.map('maker');
  const L = k => (D.lines || {})[k] || '';
  const say = (k, txt) => PG.app.instruct(txt || L(k), 'maker_' + k);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clone = o => JSON.parse(JSON.stringify(o));

  /* =================================================================
     SOUND ENGINE — works on the live AudioContext and on an OfflineAudioContext (for .wav export)
     ================================================================= */
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + NAMES[m[1]] + (m[2] ? 1 : 0); };
  const CHORD = { C: [60, 64, 67], Dm: [62, 65, 69], Em: [64, 67, 71], F: [60, 65, 69], G: [59, 62, 67], Am: [57, 60, 64] };
  const ROOT = { C: 36, Dm: 38, Em: 40, F: 41, G: 43, Am: 45 };
  const noiseOf = new WeakMap();
  function noise(ctx) {
    if (noiseOf.has(ctx)) return noiseOf.get(ctx);
    const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseOf.set(ctx, b); return b;
  }
  function env(ctx, out, t, a, v, len, curve) {
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    if (curve === 'hold') { g.gain.setValueAtTime(v, t + Math.max(a, len - 0.08)); g.gain.linearRampToValueAtTime(0.0001, t + len); }
    else g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g.connect(out); return g;
  }
  function osc(ctx, type, f, t, len, dest, detune) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (detune) o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(t + len + 0.05); return o;
  }
  function lp(ctx, dest, f, q) { const x = ctx.createBiquadFilter(); x.type = 'lowpass'; x.frequency.value = f; if (q) x.Q.value = q; x.connect(dest); return x; }
  /* instruments: (ctx, out, t, midiNote, seconds, volume) */
  const INST = {
    piano(c, o, t, m, d, v) { const g = env(c, o, t, 0.004, v, Math.min(1.6, d + 0.9)); osc(c, 'triangle', hz(m), t, 1.8, g); osc(c, 'sine', hz(m) * 2, t, 0.5, env(c, o, t, 0.004, v * 0.25, 0.5)); },
    bells(c, o, t, m, d, v) { const g = env(c, o, t, 0.003, v * 0.8, 1.8); osc(c, 'sine', hz(m), t, 1.8, g); osc(c, 'sine', hz(m) * 2.76, t, 0.7, env(c, o, t, 0.003, v * 0.25, 0.7)); osc(c, 'sine', hz(m) * 5.4, t, 0.25, env(c, o, t, 0.002, v * 0.1, 0.25)); },
    guitar(c, o, t, m, d, v) { const g = env(c, o, t, 0.003, v * 0.7, Math.min(1.2, d + 0.6)); const f = lp(c, g, 3200, 2); f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.5); osc(c, 'sawtooth', hz(m), t, 1.2, f); osc(c, 'sawtooth', hz(m), t, 1.2, f, 7); },
    violin(c, o, t, m, d, v) { const g = env(c, o, t, 0.06, v * 0.45, d + 0.12, 'hold'); const f = lp(c, g, 2600); const os = osc(c, 'sawtooth', hz(m), t, d + 0.2, f); const lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = 5.5; lg.gain.value = hz(m) * 0.012; lf.connect(lg); lg.connect(os.frequency); lf.start(t + 0.12); lf.stop(t + d + 0.25); },
    trumpet(c, o, t, m, d, v) { const g = env(c, o, t, 0.03, v * 0.45, d + 0.08, 'hold'); const f = lp(c, g, 900, 3); f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(2600, t + 0.06); f.frequency.linearRampToValueAtTime(1500, t + d); osc(c, 'sawtooth', hz(m), t, d + 0.15, f); },
    robot(c, o, t, m, d, v) { const g = env(c, o, t, 0.005, v * 0.3, Math.min(d, 0.5) + 0.05, 'hold'); osc(c, 'square', hz(m), t, d, lp(c, g, 1800)); },
    flute(c, o, t, m, d, v) { const g = env(c, o, t, 0.05, v * 0.6, d + 0.15, 'hold'); const os = osc(c, 'sine', hz(m + 12), t, d + 0.2, g); const lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = 6; lg.gain.value = hz(m + 12) * 0.008; lf.connect(lg); lg.connect(os.frequency); lf.start(t); lf.stop(t + d + 0.25); const n = c.createBufferSource(); n.buffer = noise(c); const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = hz(m + 12) * 2; bp.Q.value = 4; n.connect(bp); bp.connect(env(c, o, t, 0.02, v * 0.05, 0.2)); n.start(t); n.stop(t + 0.25); },
    steel(c, o, t, m, d, v) { const g = env(c, o, t, 0.002, v * 0.6, 0.9); osc(c, 'sine', hz(m), t, 0.9, g); osc(c, 'sine', hz(m) * 2, t, 0.5, env(c, o, t, 0.002, v * 0.3, 0.5)); osc(c, 'sine', hz(m) * 3.01, t, 0.25, env(c, o, t, 0.002, v * 0.15, 0.25)); },
    harp(c, o, t, m, d, v) { const g = env(c, o, t, 0.003, v * 0.6, 1.4); osc(c, 'triangle', hz(m), t, 1.4, lp(c, g, 2400)); },
    keys(c, o, t, m, d, v) { const g = env(c, o, t, 0.004, v * 0.5, d + 0.2); osc(c, 'sine', hz(m), t, d + 0.3, g); osc(c, 'sine', hz(m) * 2, t, d + 0.3, env(c, o, t, 0.004, v * 0.12, d + 0.2)); },
    organ(c, o, t, m, d, v) { const g = env(c, o, t, 0.004, v * 0.35, Math.min(d, 0.18) + 0.02, 'hold'); osc(c, 'square', hz(m), t, 0.25, lp(c, g, 1400)); },
    strings(c, o, t, m, d, v) { const g = env(c, o, t, 0.08, v * 0.28, d + 0.15, 'hold'); const f = lp(c, g, 1800); osc(c, 'sawtooth', hz(m), t, d + 0.2, f, -6); osc(c, 'sawtooth', hz(m), t, d + 0.2, f, 6); },
    banjo(c, o, t, m, d, v) { const g = env(c, o, t, 0.002, v * 0.55, 0.45); const f = lp(c, g, 4000); f.frequency.setValueAtTime(4000, t); f.frequency.exponentialRampToValueAtTime(900, t + 0.2); osc(c, 'sawtooth', hz(m), t, 0.5, f); },
    bass(c, o, t, m, d, v, rock) { const g = env(c, o, t, 0.005, v, Math.min(d, 0.5) + 0.08, 'hold'); const f = lp(c, g, rock ? 700 : 420); osc(c, rock ? 'sawtooth' : 'triangle', hz(m), t, d + 0.1, f); osc(c, 'sine', hz(m), t, d + 0.1, f); }
  };
  const DRUM = {
    boom(c, o, t, v) { const g = env(c, o, t, 0.002, v, 0.32); const x = c.createOscillator(); x.frequency.setValueAtTime(150, t); x.frequency.exponentialRampToValueAtTime(45, t + 0.14); x.connect(g); x.start(t); x.stop(t + 0.35); },
    clap(c, o, t, v) { [0, 0.012, 0.024].forEach((dt, i) => { const n = c.createBufferSource(); n.buffer = noise(c); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1600; f.Q.value = 1.2; n.connect(f); f.connect(env(c, o, t + dt, 0.001, v * (i === 2 ? 0.8 : 0.5), i === 2 ? 0.16 : 0.03)); n.start(t + dt, Math.random() * 0.5); n.stop(t + dt + 0.2); }); },
    tick(c, o, t, v) { const n = c.createBufferSource(); n.buffer = noise(c); const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7500; n.connect(f); f.connect(env(c, o, t, 0.001, v * 0.35, 0.05)); n.start(t, Math.random() * 0.5); n.stop(t + 0.07); },
    shake(c, o, t, v) { const n = c.createBufferSource(); n.buffer = noise(c); const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 5000; n.connect(f); f.connect(env(c, o, t, 0.025, v * 0.22, 0.09)); n.start(t, Math.random() * 0.5); n.stop(t + 0.12); }
  };
  const DRUM_VOL = { boom: 0.9, clap: 0.5, tick: 0.5, shake: 0.6 };

  /* ---------- the song: style + drum grid + words + tune + instrument ---------- */
  const styleOf = id => (D.styles || []).find(s => s.id === id) || D.styles[0];
  const topicOf = id => (D.topics || []).find(t => t.id === id) || D.topics[0];
  function newSong(styleId) {
    const st = styleOf(styleId || 'pop');
    return { v: 1, style: st.id, bpm: st.bpm, drums: clone(st.drums), inst: st.id === 'island' ? 'steel' : st.id === 'rock' ? 'guitar' : st.id === 'lullaby' ? 'bells' : 'piano',
      topic: 'pets', words: [0, 0, 0, 0], tune: clone(st.tune), verses: 1 };
  }
  const stepsPerBar = s => styleOf(s.style).beats * 2;
  const loopSteps = s => stepsPerBar(s) * 4;
  const stepSec = s => 60 / s.bpm / 2;
  /* full song form, in bars: count-in, verse (4 lines x 2 bars), [tune break 4 bars, verse again], ending */
  function form(s) {
    const bars = [{ part: 'count' }];
    const verse = () => { for (let l = 0; l < 4; l++) { bars.push({ part: 'verse', line: l }); bars.push({ part: 'verse', line: l, second: true }); } };
    verse();
    if (s.verses > 1) { for (let i = 0; i < 4; i++) bars.push({ part: 'break' }); verse(); }
    bars.push({ part: 'end' });
    bars.forEach((b, i) => { b.chord = styleOf(s.style).chords[(i - 1 + 400) % 4]; });
    bars[0].chord = styleOf(s.style).chords[0]; bars[bars.length - 1].chord = 'C';
    return bars;
  }
  const songSeconds = s => form(s).length * stepsPerBar(s) * stepSec(s) + 1.6;

  /* schedule one 8th-note step. g = { bar index, step in bar, loopStep (for tune) }; opts.melody / opts.backing / opts.count */
  function playStep(ctx, out, s, t, bar, sb, ls, opts) {
    const st = styleOf(s.style), spb = stepsPerBar(s), dur = stepSec(s);
    const part = bar.part, chord = bar.chord, notes = CHORD[chord] || CHORD.C;
    if (part === 'count') {           // count-in: 4 (or 3) soft clicks on the beat
      if (sb % 2 === 0) DRUM.tick(ctx, out, t, sb === 0 ? 1.4 : 0.9), INST.bells(ctx, out, t, sb === 0 ? 84 : 79, 0.1, 0.12);
      return;
    }
    if (part === 'end') {             // a big happy last chord
      if (sb === 0) { DRUM.boom(ctx, out, t, 0.9); notes.forEach(n => INST.strings(ctx, out, t, n, 1.6, 0.5)); INST.bass(ctx, out, t, ROOT.C, 1.4, 0.5); INST.bells(ctx, out, t, 84, 1, 0.4); }
      return;
    }
    if (opts.backing !== false) {
      // drums (the 1-bar grid), lighter during the tune break
      for (const r in s.drums) if ((s.drums[r] || '')[sb] === 'x') DRUM[r] && DRUM[r](ctx, out, t, DRUM_VOL[r] * (part === 'break' ? 0.8 : 1));
      // bass
      if ((st.bass || '')[sb] === 'x') INST.bass(ctx, out, t, ROOT[chord] + (st.id === 'rock' || st.id === 'disco' ? 12 : 0) + (st.id === 'disco' && sb % 2 ? 12 : 0), dur * (st.id === 'rock' ? 0.9 : 1.8), 0.55, st.id === 'rock');
      // chords, in the style's own way
      const ci = INST[st.compInst] || INST.piano, beat = sb % 2 === 0;
      if (st.comp === 'stab' && (sb === 0 || sb === 3 || sb === 6)) notes.forEach(n => ci(ctx, out, t, n, dur * 1.4, 0.22));
      if (st.comp === 'arp') ci(ctx, out, t, [notes[0], notes[1], notes[2], notes[1] + 12][sb % 4], dur * 2, 0.3);
      if (st.comp === 'power' && beat) [ROOT[chord] + 24, ROOT[chord] + 31].forEach(n => ci(ctx, out, t, n, dur * 1.6, 0.3));
      if (st.comp === 'waltz') { if (sb === 0) INST.bass(ctx, out, t, ROOT[chord] + 12, dur * 2, 0.5); else if (beat) notes.forEach(n => ci(ctx, out, t, n, dur * 1.5, 0.18)); }
      if (st.comp === 'skank' && sb % 4 === 2) notes.forEach(n => ci(ctx, out, t, n + 12, dur, 0.3));
      if (st.comp === 'strum' && beat) notes.forEach((n, i) => ci(ctx, out, t + i * 0.012, n, dur * 1.8, 0.24));
      if (st.steel && sb === 0) INST.steel(ctx, out, t, notes[2] + 12, 0.3, 0.12);
    }
    if (opts.melody !== false) {
      // Genesis's tune (loops every 4 bars); louder in the break, softer under her singing
      const hit = s.tune.filter(n => n[0] === ls);
      const pads = D.pads || [];
      const vol = part === 'break' ? 0.55 : opts.sing ? 0.22 : 0.4;
      hit.forEach(n => { const p = pads[n[1]]; if (p) (INST[s.inst] || INST.piano)(ctx, out, t, midi(p.n), dur * 1.7, vol); });
    }
  }

  /* master chain: comp -> out */
  function chain(ctx, dest) {
    const bus = ctx.createGain(); bus.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.2;
    bus.connect(comp); comp.connect(dest); return bus;
  }

  /* live player with lookahead. mode 'loop' (bars repeat 4-bar loop, chords cycle) or 'song' (the full form) */
  function Player(s, { mode = 'song', onBar, onStep, onEnd, melody, backing, sing } = {}) {
    const ctx = A.ctx(); if (!ctx || !A.musicOut()) return null;
    const out = chain(ctx, A.musicOut());
    const bars = mode === 'song' ? form(s) : null;
    let step = 0, next = ctx.currentTime + 0.12, stopped = false; const t0 = next;
    const timers = [];
    const tick = () => {
      if (stopped) return;
      while (next < ctx.currentTime + 0.25) {
        const spb = stepsPerBar(s), bi = Math.floor(step / spb), sb = step % spb;
        let bar;
        if (bars) { if (bi >= bars.length) { stopped = true; timers.push(setTimeout(() => onEnd && onEnd(), (next - ctx.currentTime) * 1000 + 1400)); break; } bar = bars[bi]; }
        else bar = { part: 'loop', chord: styleOf(s.style).chords[bi % 4] };
        const ls = bars ? ((bi - 1) * spb + sb) % loopSteps(s) : step % loopSteps(s);
        playStep(ctx, out, s, next, bar, sb, ls, { melody, backing, sing });
        const when = (next - ctx.currentTime) * 1000, info = { bar, bi, sb, ls, t: next };
        if (sb === 0 && onBar) timers.push(setTimeout(() => !stopped && onBar(info), when));
        if (onStep) timers.push(setTimeout(() => !stopped && onStep(info), when));
        next += stepSec(s); step++;
      }
    };
    const iv = setInterval(tick, 40); tick();
    return {
      ctx, t0, out,
      stop() { stopped = true; clearInterval(iv); timers.forEach(clearTimeout); try { out.gain.setTargetAtTime(0, ctx.currentTime, 0.03); setTimeout(() => out.disconnect(), 300); } catch (e) {} },
      // the loop step being heard right now (for snapping taps)
      nowStep() { const sp = stepSec(s); return Math.round((ctx.currentTime - t0 + (ctx.outputLatency || 0)) / sp); }
    };
  }

  /* ---------- voice effects (live or offline) ---------- */
  function fxChain(ctx, dest, id) {
    const inp = ctx.createGain();
    const dry = ctx.createGain(); inp.connect(dry); dry.connect(dest);
    if (id === 'echo') { const d = ctx.createDelay(1); d.delayTime.value = 0.32; const fb = ctx.createGain(); fb.gain.value = 0.4; const w = ctx.createGain(); w.gain.value = 0.5; inp.connect(d); d.connect(fb); fb.connect(d); d.connect(w); w.connect(dest); }
    if (id === 'hall' || id === 'sparkle') {
      const len = ctx.sampleRate * (id === 'hall' ? 2.6 : 1.2), ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4); }
      const cv = ctx.createConvolver(); cv.buffer = ir; const w = ctx.createGain(); w.gain.value = id === 'hall' ? 0.55 : 0.3; inp.connect(cv); cv.connect(w); w.connect(dest);
    }
    if (id === 'sparkle') { // chorus: two slightly moving copies
      [0.021, 0.033].forEach((dt, i) => { const d = ctx.createDelay(0.1); d.delayTime.value = dt; const lf = ctx.createOscillator(), lg = ctx.createGain(); lf.frequency.value = 0.6 + i * 0.4; lg.gain.value = 0.004; lf.connect(lg); lg.connect(d.delayTime); lf.start(); const w = ctx.createGain(); w.gain.value = 0.6; inp.connect(d); d.connect(w); w.connect(dest); });
      const hs = ctx.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 5000; hs.gain.value = 6; dry.disconnect(); dry.connect(hs); hs.connect(dest);
    }
    if (id === 'robot') { dry.disconnect(); const rm = ctx.createGain(); rm.gain.value = 0; const lf = ctx.createOscillator(); lf.type = 'square'; lf.frequency.value = 55; lf.connect(rm.gain); lf.start(); inp.connect(rm); rm.connect(dest); const d = ctx.createGain(); d.gain.value = 0.25; inp.connect(d); d.connect(dest); }
    if (id === 'radio') { dry.disconnect(); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 600; const lo = ctx.createBiquadFilter(); lo.type = 'lowpass'; lo.frequency.value = 3200; const ws = ctx.createWaveShaper(); const cu = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cu[i] = Math.tanh(x * 3); } ws.curve = cu; const g = ctx.createGain(); g.gain.value = 0.7; inp.connect(hp); hp.connect(lo); lo.connect(ws); ws.connect(g); g.connect(dest); }
    return inp;
  }

  /* ---------- offline render to .wav (grown-up download) ---------- */
  async function renderWav(song, rec) {
    const secs = songSeconds(song), sr = 44100;
    const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new OC(2, Math.ceil(secs * sr), sr);
    const out = chain(ctx, ctx.destination);
    const bars = form(song), spb = stepsPerBar(song), sp = stepSec(song); let t = 0.1;
    bars.forEach((bar, bi) => { for (let sb = 0; sb < spb; sb++) { playStep(ctx, out, song, t, bar, sb, ((bi - 1) * spb + sb) % loopSteps(song), { sing: !!rec }); t += sp; } });
    if (rec && rec.blob) {
      const buf = await ctx.decodeAudioData(await rec.blob.arrayBuffer());
      const src = ctx.createBufferSource(); src.buffer = buf; const vg = ctx.createGain(); vg.gain.value = 1.3;
      src.connect(vg); vg.connect(fxChain(ctx, ctx.destination, rec.fx || 'none'));
      const at = 0.1 + (rec.offset || 0); src.start(Math.max(0, at), Math.max(0, -at));
    }
    const res = await ctx.startRendering();
    return wav(res);
  }
  function wav(buf) {
    const ch = buf.numberOfChannels, n = buf.length, b = new ArrayBuffer(44 + n * ch * 2), v = new DataView(b);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
    v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * ch * 2, true);
    const data = []; for (let c = 0; c < ch; c++) data.push(buf.getChannelData(c));
    let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const x = Math.max(-1, Math.min(1, data[c][i])); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7FFF, true); o += 2; }
    return new Blob([b], { type: 'audio/wav' });
  }

  /* =================================================================
     SAVED SONGS — IndexedDB, this device only
     ================================================================= */
  const DB = 'princessGenesisSongs', ST = 'songs', MAX = 30;
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
    return dbp;
  }
  const tx = (mode, fn) => db().then(d => new Promise((res, rej) => { const t = d.transaction(ST, mode), s = t.objectStore(ST); const r = fn(s); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }));
  const Songs = {
    all: () => tx('readonly', s => s.getAll()).then(a => (a || []).sort((x, y) => y.created - x.created)).catch(() => []),
    put: rec => tx('readwrite', s => s.put(rec)),
    del: id => tx('readwrite', s => s.delete(id))
  };

  /* =================================================================
     SCREENS
     ================================================================= */
  let live = null;            // the playing Player
  let mic = null;             // { stream, rec, analyser }
  let take = null;            // the latest recording: { blob, url, offset, fx }
  let timers = [];
  let root = null, song = null, step = 1, alive = 0;
  const later = (fn, ms) => { const a = alive; timers.push(setTimeout(() => a === alive && fn(), ms)); };
  function stopAll() {
    if (live) { live.stop(); live = null; }
    timers.forEach(clearTimeout); timers = [];
    stopVoice();
    if (mic) { try { mic.rec && mic.rec.state !== 'inactive' && mic.rec.stop(); } catch (e) {} mic.stream.getTracks().forEach(t => t.stop()); mic = null; }
    $$('.mk-playing', root || document).forEach(b => b.classList.remove('mk-playing'));
  }
  let voiceSrc = null;
  function stopVoice() { if (voiceSrc) { try { voiceSrc.stop(); } catch (e) {} voiceSrc = null; } }
  const draft = () => { const s = PG.store.get(); return s.makerDraft; };
  const keep = () => { const s = PG.store.get(); s.makerDraft = song; PG.store.save(); };

  PG.modules.maker = {
    render(r) { root = r; alive++; menu(); },
    leave() { alive++; stopAll(); A.stopSpeech(); take = null; root = null; }
  };

  function scene(cls) {
    root.setAttribute('style', PG.sceneBg('stage'));
    root.className = root.className.split(' ').filter(c => !/^scene-|^mk-/.test(c)).join(' ');
    root.classList.add('scene-maker'); if (cls) root.classList.add(cls);
  }

  /* ---------- studio menu ---------- */
  function menu() {
    stopAll(); alive++; scene();
    root.innerHTML = `<div class="sub-menu mk-menu">
      <div class="sub-hero">${PG.char('singing', { cls: 'genesis-lg bob' })}</div>
      <div class="sub-grid mk-grid">
        <button class="sub-btn" data-a="new" style="--c:var(--pink)" aria-label="Make a new song"><span>🎼</span><small>New Song</small></button>
        <button class="sub-btn" data-a="songs" style="--c:var(--sky)" aria-label="My songs"><span>📀</span><small>My Songs</small></button>
        <button class="sub-btn" data-a="surprise" style="--c:var(--butter)" aria-label="Surprise song"><span>🎲</span><small>Surprise!</small></button>
      </div></div>`;
    $$('.sub-btn', root).forEach(b => b.onclick = () => {
      A.sparkle(); PG.burst && PG.burst(b);
      if (b.dataset.a === 'new') { song = draft() && draft().v === 1 ? draft() : newSong(); take = null; wizard(1); }
      if (b.dataset.a === 'songs') shelf();
      if (b.dataset.a === 'surprise') surprise();
    });
    say('welcome');
  }

  function surprise() {
    const st = pick(D.styles); song = newSong(st.id);
    song.inst = pick(D.instruments).id;
    const tp = pick(D.topics.filter(t => t.id !== 'free')); song.topic = tp.id; song.words = [0, 1, 2, 3].map(() => Math.floor(Math.random() * 3));
    song.tune = magicTune(song); take = null; keep();
    wizard(4, true);
  }

  /* ---------- the 5-step wizard frame ---------- */
  const STEPS = [
    { n: 1, e: '🥁', name: 'Beat', c: 'var(--pink)' }, { n: 2, e: '📝', name: 'Words', c: 'var(--butter)' },
    { n: 3, e: '🎹', name: 'Tune', c: 'var(--mint)' }, { n: 4, e: '🎤', name: 'Sing', c: 'var(--peach)' }, { n: 5, e: '⭐', name: 'Save', c: 'var(--lav)' }
  ];
  function wizard(n, surprised) {
    stopAll(); alive++; step = n; scene('mk-wiz');
    root.innerHTML = `<div class="mk-wrap">
      <div class="mk-steps">${STEPS.map(s => `<button class="mk-step${s.n === n ? ' on' : ''}${s.n < n ? ' done' : ''}" data-n="${s.n}" style="--c:${s.c}" aria-label="Step ${s.n}: ${s.name}"><span>${s.e}</span><small>${s.n}</small></button>`).join('')}</div>
      <div class="mk-body"></div>
      <div class="mk-nav">
        <button class="mk-prev" aria-label="Back a step">◀</button>
        <button class="mk-next" aria-label="${n === 5 ? 'Save my song' : 'Next step'}">${n === 5 ? '⭐' : '▶'}</button>
      </div></div>`;
    $$('.mk-step', root).forEach(b => b.onclick = () => { A.pop(); wizard(+b.dataset.n); });
    $('.mk-prev', root).onclick = () => { A.whoosh(); n > 1 ? wizard(n - 1) : menu(); };
    $('.mk-next', root).onclick = () => { A.chime(); keep(); n < 5 ? wizard(n + 1) : save(); };
    const body = $('.mk-body', root);
    ({ 1: beatStep, 2: wordsStep, 3: tuneStep, 4: singStep, 5: saveStep })[n](body, surprised);
  }
  const nudgeNext = () => { const b = root && $('.mk-next', root); if (b) { b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); } };

  /* ---------- 1. BEAT ---------- */
  function beatStep(body) {
    body.innerHTML = `<div class="mk-cards">${D.styles.map(s => `<button class="mk-card${song.style === s.id ? ' on' : ''}" data-s="${s.id}" style="--c:${s.c}" aria-label="${s.name}"><span>${s.e}</span><small>${s.name}</small></button>`).join('')}</div>
      <div class="mk-tools">
        <button class="mk-tool" data-t="drums" aria-label="Make my own drums">🥁<small>My Drums</small></button>
        <button class="mk-tool" data-t="slow" aria-label="Slower">🐢<small>Slower</small></button>
        <button class="mk-tool" data-t="fast" aria-label="Faster">🐇<small>Faster</small></button>
        <button class="mk-tool mk-play" data-t="play" aria-label="Play or stop">⏯<small>Play</small></button>
      </div>
      <div class="mk-grid-wrap" hidden></div>`;
    const loop = () => { if (live) live.stop(); live = Player(song, { mode: 'loop', melody: false, onStep: i => lightCol(body, i.sb) }); $('.mk-play', body).classList.add('mk-playing'); };
    $$('.mk-card', body).forEach(b => b.onclick = () => {
      const st = styleOf(b.dataset.s); const keepTune = song.style === st.id;
      song.style = st.id; song.bpm = st.bpm; song.drums = clone(st.drums);
      if (!keepTune) { song.tune = clone(st.tune); if (st.id === 'island') song.inst = 'steel'; }
      $$('.mk-card', body).forEach(x => x.classList.toggle('on', x === b)); A.buzz(10);
      PG.app.instruct(st.say, 'maker_style_' + st.id); keep(); loop(); if (!$('.mk-grid-wrap', body).hidden) drumGrid(body); later(nudgeNext, 5000);
    });
    $$('.mk-tool', body).forEach(b => b.onclick = () => {
      const t = b.dataset.t;
      if (t === 'play') { if (live) { live.stop(); live = null; b.classList.remove('mk-playing'); } else loop(); return; }
      if (t === 'slow' || t === 'fast') { const st = styleOf(song.style); song.bpm = Math.max(st.bpm - 30, Math.min(st.bpm + 30, song.bpm + (t === 'fast' ? 10 : -10))); say(t === 'fast' ? 'faster' : 'slower'); keep(); loop(); return; }
      if (t === 'drums') { const w = $('.mk-grid-wrap', body); w.hidden = !w.hidden; $('.mk-cards', body).classList.toggle('small', !w.hidden); if (!w.hidden) { drumGrid(body); say('step_drums'); if (!live) loop(); } }
    });
    say('step_beat');
  }
  function drumGrid(body) {
    const w = $('.mk-grid-wrap', body), spb = stepsPerBar(song);
    w.innerHTML = `<div class="mk-drums" style="--n:${spb}">${D.rows.map(r => `<div class="mk-drow"><span class="mk-dlab" aria-hidden="true">${r.e}</span>${Array.from({ length: spb }, (_, i) =>
      `<button class="mk-cell${(song.drums[r.id] || '')[i] === 'x' ? ' on' : ''}" data-r="${r.id}" data-i="${i}" aria-label="${r.name} ${i + 1}"></button>`).join('')}</div>`).join('')}</div>`;
    $$('.mk-cell', w).forEach(c => c.onclick = () => {
      const r = c.dataset.r, i = +c.dataset.i; let row = (song.drums[r] || '.'.repeat(spb)).padEnd(spb, '.').split('');
      row[i] = row[i] === 'x' ? '.' : 'x'; song.drums[r] = row.join(''); c.classList.toggle('on', row[i] === 'x');
      if (row[i] === 'x' && A.ctx()) DRUM[r](A.ctx(), A.musicOut(), A.ctx().currentTime + 0.01, DRUM_VOL[r]);
      keep();
    });
  }
  function lightCol(body, sb) { $$('.mk-cell.now', body).forEach(c => c.classList.remove('now')); $$(`.mk-cell[data-i="${sb}"]`, body).forEach(c => c.classList.add('now')); }

  /* ---------- 2. WORDS ---------- */
  function wordsStep(body) {
    const tp = topicOf(song.topic);
    body.innerHTML = `<div class="mk-topics">${D.topics.map(t => `<button class="mk-topic${t.id === tp.id ? ' on' : ''}" data-t="${t.id}" aria-label="${t.name}"><span>${t.e}</span><small>${t.name}</small></button>`).join('')}</div>
      <div class="mk-lines">${tp.lines.map((opts, li) => `<div class="mk-line"><b class="mk-ln">${li + 1}</b>${opts.map((o, oi) =>
        `<button class="mk-word${song.words[li] === oi ? ' on' : ''}" data-l="${li}" data-o="${oi}" aria-label="${o.t}"><span>${o.e}</span></button>`).join('')}</div>`).join('')}</div>
      <div class="mk-tools"><button class="mk-tool" data-t="mix" aria-label="Mix up my words">🎲<small>Mix</small></button><button class="mk-tool" data-t="read" aria-label="Read my words">🔊<small>Read</small></button></div>`;
    $$('.mk-topic', body).forEach(b => b.onclick = () => { song.topic = b.dataset.t; song.words = [0, 0, 0, 0]; keep(); A.pop(); wordsStep(body); PG.app.instruct(topicOf(song.topic).name + '! ' + L('step_lines'), 'maker_topic_' + song.topic); });
    $$('.mk-word', body).forEach(b => b.onclick = () => {
      const li = +b.dataset.l, oi = +b.dataset.o; song.words[li] = oi; keep();
      $$(`.mk-word[data-l="${li}"]`, body).forEach(x => x.classList.toggle('on', x === b)); A.buzz(10);
      A.say(tp.lines[li][oi].t); if (song.words.every((_, i) => true) && li === 3) later(nudgeNext, 2500);
    });
    $('[data-t=mix]', body).onclick = () => { song.words = song.words.map(() => Math.floor(Math.random() * 3)); keep(); A.sparkle(); wordsStep(body); readWords(); };
    $('[data-t=read]', body).onclick = readWords;
    say('step_words');
  }
  const myLines = s => topicOf(s.topic).lines.map((opts, i) => opts[s.words[i] || 0]);
  async function readWords() {
    const a = alive;
    for (const [i, l] of myLines(song).entries()) {
      if (a !== alive) return;
      $$('.mk-line', root).forEach((x, j) => x.classList.toggle('now', j === i));
      await A.say(l.t, { queue: i > 0 });
    }
    $$('.mk-line', root).forEach(x => x.classList.remove('now'));
  }

  /* ---------- 3. TUNE ---------- */
  function magicTune(s) {
    // a simple, singable tune: steps on beats, mostly stepwise moves on the 8 bells, ends home
    const n = loopSteps(s), spb = stepsPerBar(s), out = []; let p = 2 + Math.floor(Math.random() * 3);
    for (let st = 0; st < n; st += 2) {
      const inBar = st % spb;
      if (inBar !== 0 && Math.random() < 0.3) continue;
      p = Math.max(0, Math.min(7, p + pick([-1, -1, 0, 1, 1, 2, -2])));
      out.push([st, p]);
      if (Math.random() < 0.18 && st + 1 < n) out.push([st + 1, Math.max(0, Math.min(7, p + pick([-1, 1])))]);
    }
    out.push([n - spb, 0]);
    return out.filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i).sort((x, y) => x[0] - y[0]);
  }
  function tuneStep(body) {
    const n = loopSteps(song);
    body.innerHTML = `<div class="mk-insts">${D.instruments.map(i => `<button class="mk-inst${song.inst === i.id ? ' on' : ''}" data-i="${i.id}" aria-label="${i.name}"><span>${i.e}</span></button>`).join('')}</div>
      <div class="mk-roll" style="--n:${n}"><div class="mk-head"></div>${song.tune.map(t => `<i style="--s:${t[0]};--p:${t[1]};--c:${D.pads[t[1]].c}"></i>`).join('')}</div>
      <div class="mk-pads">${D.pads.map((p, i) => `<button class="mk-pad" data-p="${i}" style="--c:${p.c}" aria-label="Bell ${i + 1}"><span></span></button>`).join('')}</div>
      <div class="mk-tools">
        <button class="mk-tool" data-t="magic" aria-label="Magic tune">🪄<small>Magic</small></button>
        <button class="mk-tool" data-t="undo" aria-label="Undo">↩️<small>Undo</small></button>
        <button class="mk-tool" data-t="clear" aria-label="Clean">🧽<small>Clean</small></button>
        <button class="mk-tool mk-play" data-t="play" aria-label="Play or stop">⏯<small>Play</small></button>
      </div>`;
    const roll = $('.mk-roll', body), head = $('.mk-head', body), hist = [];
    const draw = () => { $$('i', roll).forEach(x => x.remove()); roll.insertAdjacentHTML('beforeend', song.tune.map(t => `<i style="--s:${t[0]};--p:${t[1]};--c:${D.pads[t[1]].c}"></i>`).join('')); };
    const loop = () => {
      if (live) live.stop();
      live = Player(song, { mode: 'loop', onStep: i => { head.style.setProperty('--s', i.ls); $$('i', roll).forEach(x => x.classList.toggle('now', +x.style.getPropertyValue('--s') === i.ls)); } });
      $('.mk-play', body).classList.add('mk-playing');
    };
    $$('.mk-inst', body).forEach(b => b.onclick = () => {
      song.inst = b.dataset.i; keep(); $$('.mk-inst', body).forEach(x => x.classList.toggle('on', x === b));
      const it = D.instruments.find(x => x.id === song.inst); PG.app.instruct(it.say, 'maker_inst_' + it.id);
      if (A.ctx()) INST[song.inst](A.ctx(), A.musicOut(), A.ctx().currentTime + 0.02, 72, 0.4, 0.5);
    });
    $$('.mk-pad', body).forEach(b => b.addEventListener('pointerdown', e => {
      e.preventDefault(); const p = +b.dataset.p;
      if (A.ctx()) INST[song.inst](A.ctx(), A.musicOut(), A.ctx().currentTime + 0.005, midi(D.pads[p].n), 0.35, 0.55);
      b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); A.buzz(8);
      if (!live) loop();
      const s = ((live.nowStep() % n) + n) % n;
      hist.push(clone(song.tune));
      song.tune = song.tune.filter(t => t[0] !== s).concat([[s, p]]).sort((x, y) => x[0] - y[0]);
      keep(); draw();
    }));
    $$('.mk-tool', body).forEach(b => b.onclick = () => {
      const t = b.dataset.t;
      if (t === 'play') { if (live) { live.stop(); live = null; b.classList.remove('mk-playing'); } else loop(); }
      if (t === 'magic') { hist.push(clone(song.tune)); song.tune = magicTune(song); keep(); draw(); say('tune_magic'); loop(); }
      if (t === 'clear') { hist.push(clone(song.tune)); song.tune = []; keep(); draw(); say('tune_clear'); }
      if (t === 'undo' && hist.length) { song.tune = hist.pop(); keep(); draw(); A.whoosh(); }
    });
    say('step_tune');
  }

  /* ---------- 4. SING ---------- */
  function lyricHtml(s) {
    return myLines(s).map((l, i) => `<div class="mk-lyr" data-l="${i}"><span>${l.e}</span><p>${l.t}</p></div>`).join('');
  }
  function singStep(body, surprised) {
    body.innerHTML = `<div class="mk-sing">
      <div class="mk-stage-mini">${PG.char('singing', { cls: 'genesis-md' })}<div class="mk-meter"><i></i></div><div class="mk-count" hidden></div></div>
      <div class="mk-lyrics">${lyricHtml(song)}</div>
      <div class="mk-recrow">
        <button class="mk-big mk-practice" aria-label="Practice"><span>🎧</span><small>Practice</small></button>
        <button class="mk-big mk-rec" aria-label="Record my singing"><span>⏺</span><small>Record</small></button>
        <button class="mk-big mk-listen" aria-label="Listen to my song" ${take ? '' : 'disabled'}><span>▶</span><small>Listen</small></button>
      </div>
      <div class="mk-fx" ${take ? '' : 'hidden'}>${D.effects.map(f => `<button class="mk-fxb${(take && take.fx || 'none') === f.id ? ' on' : ''}" data-f="${f.id}" aria-label="${f.name}"><span>${f.e}</span></button>`).join('')}</div>
      <div class="mk-verses"><button class="mk-vb${song.verses === 1 ? ' on' : ''}" data-v="1" aria-label="Short song">🐣<small>Short</small></button><button class="mk-vb${song.verses === 2 ? ' on' : ''}" data-v="2" aria-label="Long song">🦒<small>Long</small></button></div>
    </div>`;
    const rec = $('.mk-rec', body), lis = $('.mk-listen', body), pr = $('.mk-practice', body);
    $('.mk-practice', body).onclick = () => { if (pr.classList.contains('mk-playing')) { stopAll(); return; } stopAll(); practice(body); };
    rec.onclick = () => { if (rec.classList.contains('mk-playing')) { finishRec(body, true); return; } stopAll(); record(body); };
    lis.onclick = () => { if (lis.classList.contains('mk-playing')) { stopAll(); return; } stopAll(); listen(body); };
    $$('.mk-fxb', body).forEach(b => b.onclick = () => {
      if (!take) return; take.fx = b.dataset.f; $$('.mk-fxb', body).forEach(x => x.classList.toggle('on', x === b));
      const f = D.effects.find(x => x.id === take.fx); PG.app.instruct(f.say, 'maker_fx_' + f.id); stopAll(); later(() => listen(body), 1300);
    });
    $$('.mk-vb', body).forEach(b => b.onclick = () => { song.verses = +b.dataset.v; keep(); A.pop(); $$('.mk-vb', body).forEach(x => x.classList.toggle('on', x === b)); if (take) { take = null; singStep(body); } });
    say(surprised ? 'surprise' : 'step_sing');
  }
  function follow(body, i, s) {
    const bar = i.bar;
    $$('.mk-lyr', body).forEach(x => x.classList.toggle('now', bar.part === 'verse' && +x.dataset.l === bar.line));
    const cnt = $('.mk-count', body);
    if (cnt) { if (bar.part === 'count' && i.sb % 2 === 0) { cnt.hidden = false; cnt.textContent = (i.sb / 2) + 1; cnt.classList.remove('pop'); void cnt.offsetWidth; cnt.classList.add('pop'); } else if (bar.part !== 'count') cnt.hidden = true; }
    const ly = $('.mk-lyr.now', body); if (ly && i.sb === 0 && !bar.second) ly.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function practice(body) {
    const b = $('.mk-practice', body); b.classList.add('mk-playing');
    PG.app.instruct(L('practice'), 'maker_practice').then(() => {
      if (!b.isConnected || !b.classList.contains('mk-playing')) return;
      const lines = myLines(song);
      live = Player(song, { sing: true, onStep: i => { follow(body, i); if (i.sb === 0 && i.bar.part === 'verse' && !i.bar.second) A.say(lines[i.bar.line].t); }, onEnd: () => { b.classList.remove('mk-playing'); follow(body, { bar: { part: 'x' }, sb: 1 }); } });
    });
  }
  async function record(body) {
    const b = $('.mk-rec', body);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) throw new Error('no mic');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (!b.isConnected) { stream.getTracks().forEach(t => t.stop()); return; }
      const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported(t)) || '';
      const r = new MediaRecorder(stream, type ? { mimeType: type } : undefined), chunks = [];
      const an = A.ctx().createAnalyser(); an.fftSize = 512; A.ctx().createMediaStreamSource(stream).connect(an);
      mic = { stream, rec: r, analyser: an, chunks, startAt: 0 };
      r.ondataavailable = e => e.data && e.data.size && chunks.push(e.data);
      r.onstart = () => { mic && (mic.startAt = A.ctx().currentTime); };
      b.classList.add('mk-playing'); $('small', b).textContent = 'Stop';
      await PG.app.instruct(L('count'), 'maker_count');
      if (!mic || !b.isConnected) return;
      r.start();
      live = Player(song, { sing: true, onStep: i => follow(body, i), onEnd: () => finishRec(body, false) });
      mic.songAt = live.t0;
      meter(body);
    } catch (e) {
      b.classList.remove('mk-playing');
      say('no_mic'); b.disabled = true; b.classList.add('off');
      take = { blob: null, fx: 'none', offset: 0 };
    }
  }
  function meter(body) {
    const m = $('.mk-meter i', body), g = $('.mk-stage-mini .genesis', body) || $('.mk-stage-mini > *', body), a = alive;
    const d = new Uint8Array(512);
    (function f() {
      if (!mic || a !== alive || !m.isConnected) return;
      mic.analyser.getByteTimeDomainData(d); let s = 0; for (let i = 0; i < d.length; i++) { const v = (d[i] - 128) / 128; s += v * v; }
      const lv = Math.min(1, Math.sqrt(s / d.length) * 5); m.style.transform = `scaleY(${0.08 + lv})`;
      if (g) g.style.transform = `scale(${1 + lv * 0.06})`;
      requestAnimationFrame(f);
    })();
  }
  function finishRec(body, early) {
    if (!mic) return;
    const m = mic; mic = null;
    if (live) { live.stop(); live = null; }
    const done = () => {
      m.stream.getTracks().forEach(t => t.stop());
      const blob = new Blob(m.chunks, { type: m.rec.mimeType || 'audio/webm' });
      const lat = (A.ctx().outputLatency || 0) + (A.ctx().baseLatency || 0) + 0.03;
      take = { blob, fx: 'none', offset: (m.startAt || m.songAt) - m.songAt - lat, early };
      if (!root || !body.isConnected) return;
      const b = $('.mk-rec', body); b.classList.remove('mk-playing'); $('small', b).textContent = 'Again';
      $('.mk-listen', body).disabled = false; $('.mk-fx', body).hidden = false;
      $$('.mk-lyr', body).forEach(x => x.classList.remove('now'));
      say('rec_done'); later(nudgeNext, 6000);
    };
    if (m.rec.state === 'inactive') done(); else { m.rec.onstop = done; try { m.rec.stop(); } catch (e) { done(); } }
  }
  async function listen(body, onEnd) {
    const b = body && $('.mk-listen', body); if (b) b.classList.add('mk-playing');
    await playSong(song, take, { onStep: i => body && follow(body, i), onEnd: () => { if (b) b.classList.remove('mk-playing'); onEnd && onEnd(); } });
  }
  /* music + her voice in sync */
  async function playSong(s, t, opts) {
    const a = alive; let buf = null;
    if (t && t.blob) { try { buf = await A.ctx().decodeAudioData(await t.blob.arrayBuffer()); } catch (e) { buf = null; } }
    if (a !== alive) return;
    live = Player(s, Object.assign({ sing: !!buf }, opts));
    if (!live) return;
    if (buf) {
      const ctx = A.ctx(), src = ctx.createBufferSource(); src.buffer = buf; const vg = ctx.createGain(); vg.gain.value = 1.3;
      src.connect(vg); vg.connect(fxChain(ctx, A.musicOut(), t.fx || 'none'));
      const at = live.t0 + (t.offset || 0); src.start(Math.max(ctx.currentTime, at), Math.max(0, ctx.currentTime - at)); voiceSrc = src;
    }
  }

  /* ---------- 5. SAVE ---------- */
  function saveStep(body) {
    song.cover = song.cover || topicOf(song.topic).e; song.color = song.color || D.colors[0];
    body.innerHTML = `<div class="mk-save">
      <div class="mk-disc" style="--c:${song.color}"><span>${song.cover}</span></div>
      <div class="mk-covers">${D.covers.map(c => `<button class="mk-cov${song.cover === c ? ' on' : ''}" data-c="${c}" aria-label="Picture ${c}"><span>${c}</span></button>`).join('')}</div>
      <div class="mk-colors">${D.colors.map(c => `<button class="mk-col${song.color === c ? ' on' : ''}" data-c="${c}" style="--c:${c}" aria-label="Color"></button>`).join('')}</div>
      ${take && take.blob ? '' : '<p class="mk-note">🎤 ✖</p>'}
    </div>`;
    const disc = $('.mk-disc', body);
    $$('.mk-cov', body).forEach(b => b.onclick = () => { song.cover = b.dataset.c; keep(); A.pop(); $$('.mk-cov', body).forEach(x => x.classList.toggle('on', x === b)); $('span', disc).textContent = song.cover; disc.classList.remove('spin'); void disc.offsetWidth; disc.classList.add('spin'); later(nudgeNext, 3000); });
    $$('.mk-col', body).forEach(b => b.onclick = () => { song.color = b.dataset.c; keep(); A.pop(); $$('.mk-col', body).forEach(x => x.classList.toggle('on', x === b)); disc.style.setProperty('--c', song.color); });
    say('step_save');
  }
  async function save() {
    const list = await Songs.all();
    if (list.length >= MAX) { say('full'); return; }
    const tp = topicOf(song.topic);
    const rec = { id: 's' + Date.now().toString(36), created: Date.now(), name: tp.id === 'free' ? 'My Own Song' : 'The ' + tp.name + ' Song', song: clone(song),
      blob: take && take.blob || null, offset: take ? take.offset || 0 : 0, fx: take ? take.fx || 'none' : 'none' };
    try { await Songs.put(rec); } catch (e) { console.warn('song save', e); }
    const s = PG.store.get(); s.makerDraft = null; s.songsMade = (s.songsMade || 0) + 1; PG.store.save();
    A.fanfare && A.fanfare(); UI.confetti && UI.confetti(60);
    await say('saved');
    concert(rec, true);
  }

  /* ---------- MY SONGS shelf ---------- */
  async function shelf() {
    stopAll(); alive++; scene('mk-shelfs');
    const list = await Songs.all();
    if (!root) return;
    root.innerHTML = `<div class="mk-wrap"><div class="mk-shelf">${list.length ? list.map(r => `
      <div class="mk-rec-card" style="--c:${r.song.color || '#F9C6D8'}">
        <button class="song-btn mk-songb" data-id="${r.id}" aria-label="${r.name}"><span class="mk-disc sm" style="--c:${r.song.color || '#F9C6D8'}"><span>${r.song.cover || '🎤'}</span></span><small>${r.name}</small><em>${styleOf(r.song.style).e}${r.blob ? ' 🎤' : ''}</em></button>
        <button class="mk-del" data-id="${r.id}" aria-label="Throw away this song">🗑️</button>
      </div>`).join('') : `<div class="mk-empty"><span>📀</span><button class="mk-big mk-mk" aria-label="Make a new song"><span>🎼</span><small>New Song</small></button></div>`}</div></div>`;
    $$('.mk-songb', root).forEach(b => b.onclick = () => { const r = list.find(x => x.id === b.dataset.id); if (r) concert(r); });
    $$('.mk-del', root).forEach(b => b.onclick = async () => {
      const ok = await askYes(b.closest('.mk-rec-card').querySelector('.mk-disc').outerHTML);
      if (ok) { await Songs.del(b.dataset.id); say('deleted'); shelf(); }
    });
    const mk = $('.mk-mk', root); if (mk) mk.onclick = () => { song = newSong(); take = null; wizard(1); };
    say(list.length ? 'my_songs' : 'no_songs');
  }
  function askYes(iconHtml) {
    return new Promise(done => {
      const card = document.createElement('div'); card.className = 'guide-layer';
      card.innerHTML = `<div class="guide-card pop-in" role="dialog" aria-label="Throw away?"><div class="guide-icon">${iconHtml} 🗑️</div>
        <div class="guide-btns"><button class="guide-no" aria-label="No, keep it"><b>✖</b><small>Keep</small></button><button class="guide-yes" aria-label="Yes, throw it away"><b>✔</b><small>Yes</small></button></div></div>`;
      document.body.appendChild(card);
      const end = v => { A.stopSpeech(); card.remove(); done(v); };
      $('.guide-yes', card).onclick = () => { A.pop(); end(true); };
      $('.guide-no', card).onclick = () => { A.whoosh(); end(false); };
      say('delete_ask');
    });
  }

  /* ---------- CONCERT ---------- */
  const FANS = ['f_fifi', 'f_pip', 'f_benny', 'f_daisy', 'f_ollie', 'f_leo', 'f_ellie', 'f_gigi', 'f_tico'];
  function fanImg(k, cheer) { const src = PG.assetOk['props.' + k + (cheer ? '_cheer' : '')] || PG.assetOk['props.' + k]; return src ? `<img src="${src}" alt="" draggable="false">` : '<span>🐾</span>'; }
  function concert(rec, fresh) {
    stopAll(); alive++; scene('mk-concert');
    const s = rec.song, fans = FANS.filter(k => PG.assetOk['props.' + k]).slice(0, 5);
    root.innerHTML = `<div class="mk-show">
      <div class="mk-lights"><i></i><i></i><i></i></div>
      <div class="mk-banner" style="--c:${s.color || '#F9C6D8'}"><span>${s.cover || '🎤'}</span><b>${rec.name}</b></div>
      <div class="mk-star">${PG.char('singing', { cls: 'genesis-lg' })}</div>
      <div class="mk-bubble" hidden><span></span><p></p></div>
      <div class="mk-notes"></div>
      <div class="mk-crowd">${fans.map((k, i) => `<div class="mk-fan" data-k="${k}" style="--i:${i}">${fanImg(k)}</div>`).join('')}</div>
      <div class="mk-cbar">
        <button class="mk-cbtn mk-back" aria-label="Back to my songs">↩</button>
        <button class="mk-cbtn mk-again" aria-label="Play again">🔁</button>
        <button class="mk-cbtn mk-grown" aria-label="Grown-ups: download or rename">⚙️</button>
      </div></div>`;
    const star = $('.mk-star', root), bub = $('.mk-bubble', root), notes = $('.mk-notes', root), lines = myLines(s);
    $('.mk-back', root).onclick = () => { A.whoosh(); shelf(); };
    $('.mk-again', root).onclick = () => { A.pop(); concert(rec); };
    $('.mk-grown', root).onclick = () => grownUps(rec);
    const go = async () => {
      await say('concert');
      if (!root) return;
      let n = 0;
      await playSong(s, rec.blob ? { blob: rec.blob, offset: rec.offset, fx: rec.fx } : null, {
        onStep: i => {
          if (i.sb % 2 === 0) { star.classList.remove('hop'); void star.offsetWidth; star.classList.add('hop'); }
          if (i.sb === 0 || (i.sb === 4 && Math.random() < 0.5)) { const x = document.createElement('i'); x.textContent = pick(['🎵', '🎶', '✨', '💜', '⭐']); x.style.left = 15 + Math.random() * 70 + '%'; notes.appendChild(x); setTimeout(() => x.remove(), 2600); }
          if (i.sb === 0 && i.bar.part === 'verse' && !i.bar.second) { const l = lines[i.bar.line]; bub.hidden = false; $('span', bub).textContent = l.e; $('p', bub).textContent = l.t; bub.classList.remove('pop-in'); void bub.offsetWidth; bub.classList.add('pop-in'); }
          if (i.bar.part === 'break' && i.sb === 0) { bub.hidden = false; $('span', bub).textContent = '🎹'; $('p', bub).textContent = '♪ ♪ ♪'; }
          if (i.sb === 0 && n++ % 2 === 0) $$('.mk-fan', root).forEach((f, j) => { f.classList.toggle('sway', (n + j) % 2 === 0); });
        },
        onEnd: async () => {
          if (!root) return;
          bub.hidden = true; applause();
          $$('.mk-fan', root).forEach(f => { f.innerHTML = fanImg(f.dataset.k, true); f.classList.add('cheer'); });
          root.classList.add('mk-bow');
          await say('concert_end');
          if (!root) return;
          if (fresh) await UI.celebrate('maker_song', { line: 'You made your very own song! You are a real singer and songwriter!' });
        }
      });
    };
    go();
  }
  function applause() {
    const ctx = A.ctx(); if (!ctx) return; const out = A.musicOut();
    for (let i = 0; i < 70; i++) { const t = ctx.currentTime + Math.random() * 2.4; DRUM.clap(ctx, out, t, 0.12 + Math.random() * 0.12); }
    A.sparkle && setTimeout(A.sparkle, 300);
  }
  async function grownUps(rec) {
    stopAll();
    if (!(await UI.parentGate())) return;
    const ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = `<div class="gate-card pop-in mk-gu"><h2>${rec.name}</h2>
      <button class="mk-gub" data-a="dl">⬇️ Download as a .wav file</button>
      <button class="mk-gub" data-a="rn">✏️ Rename</button>
      <p class="mk-gup" hidden>Making the file…</p>
      <button class="gate-close" aria-label="Close">✕</button></div>`;
    document.body.appendChild(ov);
    $('.gate-close', ov).onclick = () => ov.remove();
    $('[data-a=rn]', ov).onclick = async () => { const n = prompt('Song name', rec.name); if (n && n.trim()) { rec.name = n.trim().slice(0, 40); await Songs.put(rec); ov.remove(); concert(rec); } };
    $('[data-a=dl]', ov).onclick = async () => {
      $('.mk-gup', ov).hidden = false;
      try {
        const blob = await renderWav(rec.song, rec.blob ? rec : null);
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = rec.name.replace(/[^A-Za-z0-9 _-]/g, '').trim() + '.wav';
        document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
        $('.mk-gup', ov).textContent = 'Done!';
      } catch (e) { $('.mk-gup', ov).textContent = 'Sorry, this device could not make the file.'; }
    };
  }

  /* ---------- for tests and the voice-line builder ---------- */
  PG.maker = { form, songSeconds, newSong, magicTune, renderWav, Songs, get song() { return song; }, get take() { return take; } };
  PG.voiceData = PG.voiceData || {};
  PG.voiceData.maker = {
    lines() {
      const out = Object.values(D.lines || {});
      (D.styles || []).forEach(s => out.push(s.say));
      (D.instruments || []).forEach(i => out.push(i.say));
      (D.effects || []).forEach(f => out.push(f.say));
      (D.topics || []).forEach(t => { out.push(t.name + '! ' + L('step_lines')); t.lines.forEach(l => l.forEach(o => out.push(o.t))); });
      out.push('You made your very own song! You are a real singer and songwriter!');
      return out;
    }
  };
})();
