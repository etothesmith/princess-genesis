/* MODULE — CHILL CASTLE: calm, open-ended sensory play (brought over from Super Ace's Chill Cave).
   Spinner, Pop It, Light Paint, Glow Bubbles, Rain, Light Switches and Breathe.
   Nothing to win, nothing to lose, no timers: just soft lights and gentle sounds.
   Motion is kept smooth and slow (no flashing), so it is safe to stare at. */
(function () {
  const { $, $$, wait } = PG.ui;
  const A = PG.audio;
  const COL = ['#FFB3D1', '#C9B6F2', '#FFE08A', '#9FE3C9', '#A9D6F5', '#FFC4A3'];
  const NIGHT = '#241640';
  const PENTA = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84];
  let stopper = null;

  /* ---------- tiny gentle synth on the app's music channel ---------- */
  const S = (() => {
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const now = () => (A.ctx() ? A.ctx().currentTime : 0);
    function env(t, v, len, out) {
      const c = A.ctx(), g = c.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(out || A.musicOut()); return g;
    }
    function osc(type, f, t, len, dest) { const o = A.ctx().createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(dest); o.start(t); o.stop(t + len + 0.05); return o; }
    const ok = () => !!(A.ctx() && A.musicOut());
    return {
      now,
      bell(m = 72, v = 0.12) { if (!ok()) return; const t = now(); const g = env(t, v, 1.4); osc('sine', hz(m), t, 1.4, g); osc('sine', hz(m) * 2.01, t, 0.6, env(t, v * 0.3, 0.6)); },
      pluck(m = 64, v = 0.15) { if (!ok()) return; const t = now(); const g = env(t, v, 0.5), f = A.ctx().createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(400, t + 0.35); f.connect(g); osc('triangle', hz(m), t, 0.5, f); },
      pop(k = 0) { if (!ok()) return; const t = now(); const o = A.ctx().createOscillator(), g = env(t, 0.22, 0.12); o.type = 'sine'; o.frequency.setValueAtTime(520 + k * 60, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.1); o.connect(g); o.start(t); o.stop(t + 0.15); },
      drop(m = 72, v = 0.08) { if (!ok()) return; const t = now(); const o = A.ctx().createOscillator(), g = env(t, v, 0.25); o.type = 'sine'; o.frequency.setValueAtTime(hz(m) * 1.5, t); o.frequency.exponentialRampToValueAtTime(hz(m), t + 0.06); o.connect(g); o.start(t); o.stop(t + 0.3); },
      click(v = 0.3) { if (!ok()) return; const t = now(); const o = A.ctx().createOscillator(), g = env(t, v, 0.03); o.type = 'square'; o.frequency.setValueAtTime(1800, t); o.connect(g); o.start(t); o.stop(t + 0.04); },
      pad(m = 57, v = 0.08, len = 3) { if (!ok()) return; const t = now() + 0.05, c = A.ctx(), g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + len * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + len); g.connect(A.musicOut()); [0, 7, 12].forEach((d, i) => osc(i ? 'sine' : 'triangle', hz(m + d), t, len, g)); },
      hum() {
        if (!ok()) return { set() {}, stop() {} };
        const c = A.ctx(), o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = 110; g.gain.value = 0; o.connect(g); g.connect(A.musicOut()); o.start();
        return { set(f, v) { o.frequency.setTargetAtTime(f, c.currentTime, 0.1); g.gain.setTargetAtTime(v, c.currentTime, 0.15); }, stop() { g.gain.setTargetAtTime(0, c.currentTime, 0.1); setTimeout(() => { try { o.stop(); } catch (e) {} }, 400); } };
      }
    };
  })();

  /* ---------- canvas loop that follows the element's size ---------- */
  function canvasLoop(cv, draw) {
    const c = cv.getContext('2d'); let w = 0, h = 0, on = true, last = performance.now();
    const fit = () => { const d = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); };
    const ro = new ResizeObserver(fit); ro.observe(cv); fit();
    const loop = n => { if (!on) return; const dt = Math.min(0.05, (n - last) / 1000); last = n; if (w) draw(c, w, h, dt, n / 1000); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    return () => { on = false; ro.disconnect(); };
  }
  const rand = a => a[Math.floor(Math.random() * a.length)];

  const ACTS = [
    { k: 'spin', icon: '🌸', name: 'Spinner', c: 'var(--pink)', say: 'Spinner! Swipe the flower to spin it. Tap it to give it a push!' },
    { k: 'popit', icon: '🫧', name: 'Pop It', c: 'var(--lav)', say: 'Pop it! Press the bubbles. Pop, pop, pop!' },
    { k: 'paint', icon: '🪄', name: 'Light Paint', c: 'var(--sky)', say: 'Light paint! Draw with your finger and make magic light.' },
    { k: 'glow', icon: '🔮', name: 'Glow Bubbles', c: 'var(--mint)', say: 'Glow bubbles! Touch the screen, and the bubbles float to your finger.' },
    { k: 'rain', icon: '🌧️', name: 'Rain', c: 'var(--sky)', say: 'Rain! Touch the sky to make it rain. Listen to the drops.' },
    { k: 'switches', icon: '💡', name: 'Light Switches', c: 'var(--butter)', say: 'Light switches! Flip the switches, press the buttons, and slide the slider.' },
    { k: 'breathe', icon: '🌬️', name: 'Breathe', c: 'var(--peach)', say: "Let's breathe together. Breathe in, and breathe out." }
  ];

  PG.modules.chill = {
    render(root) { menu(root); },
    leave() { if (stopper) { stopper(); stopper = null; } }
  };

  function menu(root) {
    if (stopper) { stopper(); stopper = null; }
    root.setAttribute('style', PG.sceneBg('bedroom'));
    root.classList.add('scene-chill');
    root.innerHTML = `<div class="sub-menu">
      <div class="sub-hero">${PG.char('sleepy', { cls: 'genesis-lg bob' })}</div>
      <div class="sub-grid six chill-grid">${ACTS.map(a => `<button class="sub-btn" data-a="${a.k}" style="--c:${a.c}" aria-label="${a.name}"><span>${a.icon}</span><small>${a.name}</small></button>`).join('')}</div></div>`;
    $$('.sub-btn', root).forEach(b => b.onclick = () => { A.sparkle(); PG.burst(b); open(root, b.dataset.a); });
    PG.app.instruct('Welcome to the Chill Castle! This is a calm, cozy place. Pick something soft and sparkly.', 'chill_welcome');
  }

  function open(root, k) {
    const act = ACTS.find(a => a.k === k);
    root.innerHTML = `<div class="chill-screen"><div class="chill-stage"></div><button class="chill-back" aria-label="Back to the Chill Castle">↩</button></div>`;
    $('.chill-back', root).onclick = () => { A.whoosh(); menu(root); };
    const stage = $('.chill-stage', root);
    stopper = PLAY[k](stage) || null;
    PG.app.instruct(act.say, 'chill_' + k);
  }

  const PLAY = {
    spin(el) {
      el.innerHTML = '<canvas></canvas><div class="chill-chips"><button data-s="3" class="on">🌸 3</button><button data-s="5">⭐ 5</button><button data-s="8">☀️ 8</button></div>';
      let a = 0, v = 1.2, arms = 3, drag = null; const hum = S.hum(), cv = $('canvas', el);
      const ang = e => { const r = cv.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
      cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); drag = { a: ang(e), t: performance.now(), v: 0, m: 0 }; };
      cv.onpointermove = e => { if (!drag) return; const n = ang(e); let d = n - drag.a; if (d > Math.PI) d -= 6.283; if (d < -Math.PI) d += 6.283; const t = performance.now(), dt = Math.max(8, t - drag.t) / 1000; a += d; drag.v = drag.v * 0.6 + d / dt * 0.4; drag.m += Math.abs(d); drag.a = n; drag.t = t; v = 0; };
      cv.onpointerup = cv.onpointercancel = () => { if (!drag) return; v = drag.m < 0.06 ? (v || 0) + (v < 0 ? -9 : 9) : drag.v; v = Math.max(-26, Math.min(26, v)); drag = null; S.pluck(60 + Math.min(12, Math.abs(v) / 2 | 0), 0.12); };
      $$('[data-s]', el).forEach(b => b.onclick = () => { arms = +b.dataset.s; $$('[data-s]', el).forEach(x => x.classList.toggle('on', x === b)); S.bell(72 + arms, 0.08); });
      const stop = canvasLoop(cv, (c, w, h, dt) => {
        if (!drag) { a += v * dt; v *= Math.exp(-dt * 0.28); }
        const sp = Math.min(1, Math.abs(v) / 22); hum.set(70 + sp * 150, Math.abs(v) > 0.5 ? 0.02 + sp * 0.05 : 0);
        c.fillStyle = NIGHT; c.fillRect(0, 0, w, h); const R = Math.min(w, h) * 0.34; c.save(); c.translate(w / 2, h / 2);
        for (let i = 0; i < arms; i++) { const col = COL[i % 6], len = Math.min(6.2 / arms * 1.6, 0.06 + sp * 2.4), dir = v < 0 ? -1 : 1, b = a + i * 6.2832 / arms; for (let k = 6; k > 0; k--) { c.globalAlpha = 0.1 * sp + 0.015; c.strokeStyle = col; c.lineWidth = R * 0.34; c.lineCap = 'round'; c.beginPath(); const s = b - dir * len * k / 6; c.arc(0, 0, R, Math.min(s, b), Math.max(s, b)); c.stroke(); } }
        c.globalAlpha = 1; c.rotate(a); c.globalAlpha = 1 - sp * 0.55;
        for (let i = 0; i < arms; i++) { c.save(); c.rotate(i * 6.2832 / arms); c.strokeStyle = '#4B3473'; c.lineWidth = R * (arms > 5 ? 0.2 : 0.34); c.beginPath(); c.moveTo(0, 0); c.lineTo(R, 0); c.stroke(); const r = R * (arms > 5 ? 0.22 : 0.32); c.fillStyle = COL[i % 6]; c.beginPath(); c.arc(R, 0, r, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(R, 0, r * 0.38, 0, 7); c.fill(); c.restore(); }
        c.globalAlpha = 1; c.fillStyle = '#FFE08A'; c.beginPath(); c.arc(0, 0, R * 0.34, 0, 7); c.fill(); c.fillStyle = '#B07CE0'; c.beginPath(); for (let i = 0; i < 10; i++) { const q = i * 0.6283 - 1.571, r = R * (i % 2 ? 0.1 : 0.21); c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.fill(); c.restore();
      });
      return () => { stop(); hum.stop(); };
    },

    popit(el) {
      el.innerHTML = `<div class="popit">${Array.from({ length: 30 }, (_, i) => `<button aria-label="Pop" style="--c:${COL[Math.floor(i / 5)]}"></button>`).join('')}</div>`;
      const b = $$('.popit button', el); let last = null, down = false;
      const hit = x => { if (!x || x === last || !x.closest || !x.closest('.popit') || x.tagName !== 'BUTTON') return; last = x; const i = b.indexOf(x); x.classList.toggle('in'); S.pop(x.classList.contains('in') ? i % 5 : (i % 5) - 3); A.buzz(10); };
      const box = $('.popit', el);
      box.onpointerdown = e => { down = true; last = null; try { e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId) && e.target.releasePointerCapture(e.pointerId); } catch (x) {} hit(e.target); };
      box.onpointermove = e => { if (down) hit(document.elementFromPoint(e.clientX, e.clientY)); };
      const up = () => { down = false; }; addEventListener('pointerup', up);
      return () => removeEventListener('pointerup', up);
    },

    paint(el) {
      el.innerHTML = '<canvas></canvas><p class="chill-hint">Touch the dark ✨</p>';
      const cv = $('canvas', el), pts = [], cur = new Map(); let hue = 0;
      const add = (e, first) => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, p = cur.get(e.pointerId) || { x, y, c: COL[hue++ % 6], n: -1 }; pts.push({ x0: first ? x : p.x, y0: first ? y : p.y, x, y, c: p.c, l: 1 }); const n = Math.floor(Math.max(0, Math.min(0.999, x / r.width)) * 12); if (n !== p.n) { S.bell(PENTA[n], 0.05 + 0.08 * (1 - y / r.height)); p.n = n; } p.x = x; p.y = y; cur.set(e.pointerId, p); if (pts.length > 700) pts.shift(); };
      cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); $('.chill-hint', el).hidden = true; add(e, true); };
      cv.onpointermove = e => { if (cur.has(e.pointerId)) add(e); };
      cv.onpointerup = cv.onpointercancel = e => cur.delete(e.pointerId);
      return canvasLoop(cv, (c, w, h, dt) => { c.fillStyle = NIGHT; c.fillRect(0, 0, w, h); c.lineCap = 'round'; for (const p of pts) { p.l -= dt * 0.16; if (p.l <= 0) continue; c.strokeStyle = p.c; for (const [lw, al] of [[34, 0.1], [18, 0.22], [7, 0.9]]) { c.globalAlpha = al * p.l; c.lineWidth = lw; c.beginPath(); c.moveTo(p.x0, p.y0); c.lineTo(p.x + 0.01, p.y); c.stroke(); } } c.globalAlpha = 1; while (pts[0] && pts[0].l <= 0) pts.shift(); });
    },

    glow(el) {
      el.innerHTML = '<canvas></canvas>';
      const cv = $('canvas', el), B = Array.from({ length: 11 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 0.08 + Math.random() * 0.1, vx: 0, vy: 0, c: COL[i % 6], p: Math.random() * 6 })), hum = S.hum(); hum.set(98, 0.025); let f = null;
      const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
      cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); f = at(e); S.pad(rand([57, 60, 64, 67]), 0.06, 2); };
      cv.onpointermove = e => { if (f) f = at(e); };
      cv.onpointerup = cv.onpointercancel = () => { f = null; };
      const stop = canvasLoop(cv, (c, w, h, dt, t) => { c.globalCompositeOperation = 'source-over'; c.fillStyle = NIGHT; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'screen'; const u = Math.min(w, h) * 1.25; for (const b of B) { b.vy += Math.sin(t * 0.22 + b.p) * dt * 0.03; b.vx += Math.cos(t * 0.17 + b.p * 2) * dt * 0.02; if (f) { b.vx += (f.x - b.x) * dt * 0.5; b.vy += (f.y - b.y) * dt * 0.5; } b.vx *= 0.985; b.vy *= 0.985; b.x += b.vx * dt * 3; b.y += b.vy * dt * 3; if (b.x < 0 || b.x > 1) b.vx = (b.x < 0 ? 1 : -1) * 0.06; if (b.y < 0 || b.y > 1) b.vy = (b.y < 0 ? 1 : -1) * 0.06; const x = b.x * w, y = b.y * h, r = b.r * u * (1.2 + 0.15 * Math.sin(t * 0.6 + b.p)), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, b.c); g.addColorStop(0.45, b.c + 'aa'); g.addColorStop(1, b.c + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over'; });
      return () => { stop(); hum.stop(); };
    },

    rain(el) {
      el.innerHTML = '<canvas></canvas><div class="chill-chips"><button data-r=".12">💧</button><button data-r=".4" class="on">🌧️</button><button data-r="1">⛈️</button></div>';
      const cv = $('canvas', el), D = [], R = [], fs = new Map(); let rate = 0.4, acc = 0, lastN = 0;
      $$('[data-r]', el).forEach(b => b.onclick = () => { rate = +b.dataset.r; $$('[data-r]', el).forEach(x => x.classList.toggle('on', x === b)); S.drop(70, 0.1); });
      const at = e => { const r = cv.getBoundingClientRect(); fs.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top }); };
      cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); at(e); }; cv.onpointermove = e => { if (fs.has(e.pointerId)) at(e); }; cv.onpointerup = cv.onpointercancel = e => fs.delete(e.pointerId);
      return canvasLoop(cv, (c, w, h, dt, t) => {
        c.fillStyle = NIGHT; c.fillRect(0, 0, w, h); acc += dt * rate * 26;
        while (acc > 1) { acc--; D.push({ x: Math.random() * w, y: -20, v: 260 + Math.random() * 120, c: '#A9D6F5', f: h * (0.72 + Math.random() * 0.26) }); }
        fs.forEach(p => { if (Math.random() < dt * 30) D.push({ x: p.x + (Math.random() - 0.5) * 60, y: p.y, v: 300, c: rand(COL), f: h * (0.72 + Math.random() * 0.26), n: 1 }); });
        c.lineCap = 'round';
        for (let i = D.length; i--;) { const d = D[i]; d.y += d.v * dt; c.strokeStyle = d.c; c.globalAlpha = 0.8; c.lineWidth = d.n ? 5 : 3; c.beginPath(); c.moveTo(d.x, d.y - 16); c.lineTo(d.x, d.y); c.stroke(); if (d.y > d.f) { D.splice(i, 1); R.push({ x: d.x, y: d.f, l: 1, c: d.c }); if (t - lastN > 0.07) { lastN = t; S.drop(PENTA[Math.floor(d.x / w * 11.9)], d.n ? 0.1 : 0.035); } } }
        for (let i = R.length; i--;) { const r = R[i]; r.l -= dt * 1.1; if (r.l <= 0) { R.splice(i, 1); continue; } c.globalAlpha = r.l * 0.7; c.strokeStyle = r.c; c.lineWidth = 2.5; c.beginPath(); c.ellipse(r.x, r.y, (1 - r.l) * 38 + 3, (1 - r.l) * 12 + 1, 0, 0, 7); c.stroke(); }
        c.globalAlpha = 1;
      });
    },

    switches(el) {
      el.innerHTML = `<div class="swb"><div class="bulbs">${COL.map(c => `<i style="--c:${c}"></i>`).join('')}</div>
        <div class="sws">${COL.map((c, i) => `<button class="sw" role="switch" aria-checked="false" aria-label="Light ${i + 1}" style="--c:${c}"><i></i></button>`).join('')}</div>
        <div class="pbs">${COL.slice(0, 4).map((c, i) => `<button class="pb" aria-label="Button ${i + 1}" style="--c:${c}"></button>`).join('')}</div>
        <label class="sld"><input type="range" min="0" max="11" value="0" aria-label="Slider"></label></div>`;
      const bu = $$('.bulbs i', el);
      $$('.sw', el).forEach((b, i) => b.onclick = () => { const on = b.classList.toggle('on'); b.setAttribute('aria-checked', on); bu[i].classList.toggle('on', on); S.click(0.25); if (on) S.bell(PENTA[i + 3], 0.1); A.buzz(10); });
      $$('.pb', el).forEach((b, i) => b.onpointerdown = () => { S.click(0.2); [() => S.pop(3), () => S.pluck(48, 0.25), () => S.bell(79, 0.1), () => S.drop(70, 0.2)][i](); });
      $('input', el).oninput = e => S.pluck(PENTA[+e.target.value], 0.18);
    },

    breathe(el) {
      el.innerHTML = `<div class="breath"><i></i>${PG.char('sleepy', { cls: 'genesis-lg' })}</div><p class="chill-word"></p>`;
      let on = true; const ring = $('.breath i', el), word = $('.chill-word', el);
      (async () => {
        await wait(2600);
        while (on) {
          word.textContent = 'Breathe in… 🌸'; A.say('Breathe in', { id: 'chill_in' }); ring.style.transition = 'transform 4s ease-in-out'; ring.style.transform = 'scale(1)'; S.pad(57, 0.07, 4); await wait(4300); if (!on) break;
          word.textContent = 'And out… 🌬️'; A.say('And out', { id: 'chill_out' }); ring.style.transition = 'transform 6s ease-in-out'; ring.style.transform = 'scale(.55)'; S.pad(52, 0.07, 6); await wait(6600);
        }
      })();
      return () => { on = false; };
    }
  };
  PG.voiceData = PG.voiceData || {};
  PG.voiceData.chill = { ACTS, extra: ['Breathe in', 'And out', 'Welcome to the Chill Castle! This is a calm, cozy place. Pick something soft and sparkly.'] };
})();
