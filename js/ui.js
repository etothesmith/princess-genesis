/* Shared UI helpers: confetti, drag & tap-to-place, celebrations, gentle hints, parent gate */
(function () {
  const UI = PG.ui = {};
  const $ = (s, r = document) => r.querySelector(s);
  UI.$ = $; UI.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  UI.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  UI.wait = ms => new Promise(r => setTimeout(r, ms));
  UI.pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---------------- Soft pastel confetti (canvas, no library needed offline) ---------------- */
  const COLORS = ['#C9B6F2', '#A9D6F5', '#FFE08A', '#B6EBD3', '#FFC9A8', '#F7D774', '#F9C6D8'];
  UI.confetti = function (count = 90) {
    const cv = document.createElement('canvas'); cv.className = 'confetti';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; document.body.appendChild(cv);
    const c = cv.getContext('2d'); c.scale(dpr, dpr);
    const parts = Array.from({ length: count }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 200, y: innerHeight * 0.55,
      vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 12 - 6,
      r: 5 + Math.random() * 7, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.2,
      col: UI.pick(COLORS), star: Math.random() < 0.35
    }));
    let frame = 0;
    (function tick() {
      c.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach(p => {
        p.vy += 0.22; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col;
        c.globalAlpha = Math.max(0, 1 - frame / 170);
        if (p.star) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, rr = i % 2 ? p.r * 0.45 : p.r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.fill(); }
        else { c.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); }
        c.restore();
      });
      if (++frame < 180) requestAnimationFrame(tick); else cv.remove();
    })();
  };

  /* ---------------- Gentle hints ----------------
     tracker: counts wrong tries; after 2 shows a soft glow on the right answer */
  UI.tries = function () {
    let n = 0;
    return {
      miss(el, hintText, correctEl) {
        n++; PG.audio.boop();
        if (el) { el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); }
        if (hintText) PG.audio.say(hintText);
        if (n >= 2 && correctEl) correctEl.classList.add('glow-hint');
      },
      reset() { n = 0; }
    };
  };

  /* ---------------- Drag OR tap-to-place ----------------
     makeDraggable(el, {targets: () => [els], onDrop(targetEl) -> bool (accepted), onTap()})
     - Drag with a generous hitbox (target rect inflated by 40px)
     - Rejected drops float gently back home */
  UI.makeDraggable = function (el, opts) {
    let sx, sy, dragging = false, moved = false, pid = null;
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', e => {
      if (pid !== null) return;
      pid = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false; dragging = true;
      el.setPointerCapture(pid); el.classList.add('dragging'); PG.audio.pop(); PG.audio.buzz(10);
    });
    el.addEventListener('pointermove', e => {
      if (!dragging || e.pointerId !== pid) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 12) moved = true;
      el.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)`;
      const t = hitTarget(e.clientX, e.clientY);
      (opts.targets() || []).forEach(x => x.classList.toggle('drop-over', x === t));
    });
    const end = e => {
      if (!dragging || e.pointerId !== pid) return;
      dragging = false; pid = null; el.classList.remove('dragging');
      (opts.targets() || []).forEach(x => x.classList.remove('drop-over'));
      if (!moved) { el.style.transform = ''; opts.onTap && opts.onTap(); return; }
      const t = hitTarget(e.clientX, e.clientY);
      const goHome = () => { el.classList.add('return-home'); el.style.transform = ''; setTimeout(() => el.classList.remove('return-home'), 400); };
      if (!t) return goHome();
      const r = opts.onDrop(t);
      if (r && typeof r.then === 'function') {
        r.then(ok => { if (!ok) goHome(); });
      } else if (!r) goHome();
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    function hitTarget(x, y) {
      let best = null, bd = 1e9;
      (opts.targets() || []).forEach(t => {
        const r = t.getBoundingClientRect(), pad = 40;
        if (x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad) {
          const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)); if (d < bd) { bd = d; best = t; }
        }
      });
      return best;
    }
  };

  // Fly a clone of el into target (used by tap-to-place)
  UI.flyTo = function (el, target) {
    return new Promise(res => {
      const a = el.getBoundingClientRect(), b = target.getBoundingClientRect();
      el.style.transition = 'transform .45s cubic-bezier(.3,1.4,.5,1)';
      el.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.8)`;
      setTimeout(() => { el.style.transition = ''; res(); }, 470);
    });
  };

  /* ---------------- Activity finish: confetti + cheer + sticker reward ---------------- */
  UI.celebrate = async function (activityId, { line } = {}) {
    PG.store.complete(activityId);
    const sticker = PG.store.award();
    const s = sticker ? PG.STICKERS.find(x => x.id === sticker) : null;
    const ov = document.createElement('div'); ov.className = 'overlay celebrate-overlay';
    ov.innerHTML = `
      <div class="celebrate-card pop-in">
        <div class="cele-hero">${PG.char('celebrate', { cls: 'genesis-lg' })}</div>
        ${s ? `<div class="reward-sticker spin-in">${PG.prop(s.prop || s.id, s.e)}</div>` : '<div class="reward-sticker spin-in">🌟</div>'}
        <button class="big-btn btn-go" aria-label="Yay! Keep playing">🏰</button>
      </div>`;
    document.body.appendChild(ov);
    UI.confetti(); PG.audio.fanfare(); if (PG.spr) (async () => { const h = $('.cele-hero', ov); while (h && h.isConnected && await PG.spr.play(h, PG.ui.shuffle(['jump', 'clap', 'twirl', 'dance']))) await UI.wait(500); })();
    const opener = line || 'Hooray! You did it, Princess Genesis!';
    const prize = s ? `You earned ${s.name} sticker!` : 'You are a superstar!';
    PG.app.setInstruction(prize + ' Tap the castle to keep playing!', 'celebrate_generic');
    await PG.audio.say(opener);
    await PG.audio.say(prize, { queue: true });
    // little sing-along cheer
    PG.audio.playMelody([['C5', .5], ['E5', .5], ['G5', 1], ['E5', .5], ['G5', 1.5]], { bpm: 140, drums: false });
    return new Promise(res => {
      $('.btn-go', ov).onclick = () => { PG.audio.pop(); ov.classList.add('fade-out'); setTimeout(() => { ov.remove(); res(); }, 250); };
    });
  };

  /* ---------------- Parent gate: hold 3 seconds, then a simple sum ---------------- */
  UI.parentGate = function () {
    return new Promise(res => {
      const a = 2 + Math.floor(Math.random() * 5), b = 1 + Math.floor(Math.random() * 4);
      const opts = UI.shuffle([a + b, a + b + 1, a + b - 1, a + b + 2].filter(x => x > 0)).slice(0, 4);
      if (!opts.includes(a + b)) opts[0] = a + b;
      const ov = document.createElement('div'); ov.className = 'overlay';
      ov.innerHTML = `<div class="gate-card pop-in">
        <h2>Grown-ups only</h2>
        <p>Hold the gold button for 3 seconds.</p>
        <button class="hold-btn" aria-label="Hold for 3 seconds"><span class="hold-fill"></span><span class="hold-label">Hold</span></button>
        <div class="gate-math hidden"><p>What is ${a} + ${b}?</p><div class="gate-opts">${UI.shuffle(opts).map(o => `<button class="gate-opt" data-v="${o}">${o}</button>`).join('')}</div></div>
        <button class="gate-close" aria-label="Close">✕</button></div>`;
      document.body.appendChild(ov);
      const hold = $('.hold-btn', ov), fill = $('.hold-fill', ov); let t0 = 0, raf = 0;
      const step = () => { const p = Math.min(1, (performance.now() - t0) / 3000); fill.style.width = p * 100 + '%';
        if (p >= 1) { hold.classList.add('hidden'); $('.gate-math', ov).classList.remove('hidden'); $('p', ov).classList.add('hidden'); return; } raf = requestAnimationFrame(step); };
      hold.addEventListener('pointerdown', e => { e.preventDefault(); t0 = performance.now(); raf = requestAnimationFrame(step); });
      const cancel = () => { cancelAnimationFrame(raf); if (!hold.classList.contains('hidden')) fill.style.width = '0%'; };
      hold.addEventListener('pointerup', cancel); hold.addEventListener('pointerleave', cancel); hold.addEventListener('pointercancel', cancel);
      UI.$$('.gate-opt', ov).forEach(btn => btn.onclick = () => { ov.remove(); res(+btn.dataset.v === a + b); });
      $('.gate-close', ov).onclick = () => { ov.remove(); res(false); };
    });
  };
})();
