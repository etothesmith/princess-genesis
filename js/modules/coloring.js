/* MODULE 6 — COLORING CASTLE: "Color with Genesis!"
   full-page scenes that fill the whole screen, tap-to-fill paint bucket (forgiving: fills under the lines, never leaks across them),
   big crayon palette, rainbow-magic crayon, undo, saved per page (only the taps are stored, so it's tiny).
   Drop Gemini line art (black lines on white, portrait 900x1200 PNG) into assets/coloring/ to replace any page. */
(function () {
  const { $, $$, pick } = PG.ui;
  const A = PG.audio;
  const K = '#2B2B2B', SW = 6;
  const st = `fill="#FFFFFF" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`;
  const ln = `fill="none" stroke="${K}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round"`;
  const dot = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/>`;
  const star = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); } return `<path d="${d}Z" ${st}/>`; };
  const heart = (x, y, s) => `<path d="M${x} ${y + 30 * s} C${x - 40 * s} ${y + 4 * s} ${x - 40 * s} ${y - 26 * s} ${x - 18 * s} ${y - 30 * s} C${x - 6 * s} ${y - 32 * s} ${x} ${y - 22 * s} ${x} ${y - 16 * s} C${x} ${y - 22 * s} ${x + 6 * s} ${y - 32 * s} ${x + 18 * s} ${y - 30 * s} C${x + 40 * s} ${y - 26 * s} ${x + 40 * s} ${y + 4 * s} ${x} ${y + 30 * s}Z" ${st}/>`;
  const note = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="10" y="-52" width="7" height="54" rx="3" ${st}/><path d="M17 -52 Q40 -44 40 -24 Q32 -36 17 -36Z" ${st}/><ellipse cx="2" cy="2" rx="16" ry="12" transform="rotate(-20 2 2)" ${st}/></g>`;
  const flower = (x, y, r) => { let p = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p += `<circle cx="${x + Math.cos(a) * r}" cy="${y + Math.sin(a) * r}" r="${r * 0.75}" ${st}/>`; } return p + `<circle cx="${x}" cy="${y}" r="${r * 0.6}" ${st}/>`; };
  const cloud = (x, y, s) => `<path d="M${x - 60 * s} ${y + 20 * s} Q${x - 80 * s} ${y - 8 * s} ${x - 50 * s} ${y - 16 * s} Q${x - 44 * s} ${y - 48 * s} ${x - 10 * s} ${y - 38 * s} Q${x + 12 * s} ${y - 62 * s} ${x + 38 * s} ${y - 30 * s} Q${x + 74 * s} ${y - 30 * s} ${x + 66 * s} ${y + 2 * s} Q${x + 80 * s} ${y + 24 * s} ${x + 50 * s} ${y + 26 * s}Z" ${st}/>`;
  const svg = (inner, vb = '0 0 400 400') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><rect x="-50" y="-50" width="600" height="600" fill="#FFFFFF"/>${inner}</svg>`;

  // built-in line drawings, by page id; page names and the page list live in data/coloring.json
  const DRAW = {
    page01: () => PG.genesisLineArt('idle_wave').replace('<svg ', '<svg width="400" height="500" ').replace(/viewBox="[^"]+"/, 'viewBox="-30 -10 260 280"'),
    page02: () => svg(`
      <path d="M-10 340 Q200 300 410 340 L410 410 L-10 410Z" ${st}/>
      <rect x="58" y="150" width="72" height="190" ${st}/><path d="M48 152 L94 70 L140 152Z" ${st}/>
      <rect x="270" y="150" width="72" height="190" ${st}/><path d="M260 152 L306 70 L352 152Z" ${st}/>
      <rect x="130" y="200" width="140" height="140" ${st}/>
      <rect x="164" y="120" width="72" height="90" ${st}/><path d="M154 122 L200 36 L246 122Z" ${st}/>
      <path d="M178 340 V292 Q200 262 222 292 V340Z" ${st}/>
      <circle cx="200" cy="160" r="14" ${st}/><circle cx="94" cy="200" r="12" ${st}/><circle cx="306" cy="200" r="12" ${st}/>
      <rect x="82" y="250" width="24" height="34" rx="12" ${st}/><rect x="294" y="250" width="24" height="34" rx="12" ${st}/>
      <path d="M94 70 V40 L120 50 L94 60" ${st}/><path d="M200 36 V8 L226 18 L200 28" ${st}/><path d="M306 70 V40 L332 50 L306 60" ${st}/>
      ${cloud(56, 66, 0.55)}
      <circle cx="360" cy="40" r="22" ${st}/>`),
    page03: () => svg(`
      <path d="M-10 300 Q120 280 410 318 L410 336 Q140 300 -10 322Z" ${st}/>
      <ellipse cx="118" cy="300" rx="34" ry="14" transform="rotate(-25 118 300)" ${st}/><ellipse cx="300" cy="330" rx="34" ry="14" transform="rotate(20 300 330)" ${st}/>
      <path d="M232 238 L298 214 L286 254Z" ${st}/>
      <ellipse cx="190" cy="230" rx="66" ry="52" ${st}/>
      <circle cx="142" cy="168" r="42" ${st}/>
      <path d="M100 166 L74 176 L102 182Z" ${st}/>
      <path d="M176 222 Q210 196 248 226 Q226 258 186 252Z" ${st}/>
      ${dot(132, 160, 7)}
      <path d="M176 282 L170 300 M206 282 L212 300" ${ln}/>
      ${note(290, 120)}${note(340, 70, 0.8)}${note(70, 70, 0.7)}`),
    page04: () => svg(`
      <path d="M84 250 L58 116 L136 188 L200 84 L264 188 L342 116 L316 250Z" ${st}/>
      <rect x="80" y="250" width="240" height="56" rx="12" ${st}/>
      <circle cx="58" cy="108" r="14" ${st}/><circle cx="200" cy="74" r="16" ${st}/><circle cx="342" cy="108" r="14" ${st}/>
      <circle cx="140" cy="278" r="14" ${st}/><path d="M200 262 L218 278 L200 294 L182 278Z" ${st}/><circle cx="260" cy="278" r="14" ${st}/>
      ${heart(200, 196, 0.8)}
      <path d="M40 340 L58 322 L76 340 L58 370Z" ${st}/><path d="M330 340 L350 320 L370 340 L350 372Z" ${st}/>
      ${star(120, 360, 18)}${star(270, 362, 16)}${star(46, 40, 14)}${star(356, 40, 14)}`),
    page05: () => svg(`
      <path d="M196 150 Q120 40 64 86 Q30 140 110 176 Q150 186 196 170Z" ${st}/>
      <path d="M204 150 Q280 40 336 86 Q370 140 290 176 Q250 186 204 170Z" ${st}/>
      <path d="M196 180 Q120 190 92 240 Q100 276 150 262 Q186 240 196 200Z" ${st}/>
      <path d="M204 180 Q280 190 308 240 Q300 276 250 262 Q214 240 204 200Z" ${st}/>
      <circle cx="118" cy="120" r="20" ${st}/><circle cx="282" cy="120" r="20" ${st}/><circle cx="134" cy="232" r="13" ${st}/><circle cx="266" cy="232" r="13" ${st}/>
      <ellipse cx="200" cy="186" rx="13" ry="56" ${st}/>
      <path d="M194 134 Q178 92 160 80 M206 134 Q222 92 240 80" ${ln}/><circle cx="158" cy="78" r="8" ${st}/><circle cx="242" cy="78" r="8" ${st}/>
      <path d="M70 400 V330 M330 400 V330 M200 400 V350" ${ln}/>
      ${flower(70, 322, 18)}${flower(330, 322, 18)}${flower(200, 346, 15)}
      <ellipse cx="54" cy="372" rx="20" ry="9" transform="rotate(-30 54 372)" ${st}/><ellipse cx="346" cy="372" rx="20" ry="9" transform="rotate(30 346 372)" ${st}/>`),
    page06: () => svg(`
      <path d="M110 220 L136 360 L264 360 L290 220Z" ${st}/>
      <path d="M150 222 L166 360 M200 222 L200 360 M250 222 L234 360" ${ln}/>
      <path d="M96 224 Q70 196 108 180 Q96 146 140 140 Q150 104 200 110 Q250 104 260 140 Q304 146 292 180 Q330 196 304 224Z" ${st}/>
      <path d="M150 158 Q200 140 250 158" ${ln}/>
      <circle cx="200" cy="86" r="24" ${st}/><path d="M204 62 Q212 36 236 26" ${ln}/>
      <rect x="130" y="180" width="18" height="8" rx="4" transform="rotate(-30 139 184)" ${st}/><rect x="186" y="170" width="18" height="8" rx="4" transform="rotate(20 195 174)" ${st}/><rect x="240" y="186" width="18" height="8" rx="4" transform="rotate(-10 249 190)" ${st}/>
      ${heart(60, 80, 0.7)}${heart(340, 90, 0.6)}${star(56, 300, 18)}${star(346, 300, 18)}`),
    page07: () => { let a = ''; [170, 146, 122, 98, 74].forEach(r => { a += `<path d="M${200 - r} 300 A${r} ${r} 0 0 1 ${200 + r} 300" ${ln}/>`; }); return svg(`
      <path d="M26 300 L374 300" ${ln}/>${a}
      ${cloud(62, 300, 0.95)}${cloud(338, 300, 0.95)}
      <circle cx="350" cy="62" r="30" ${st}/>
      <path d="M350 18 V8 M350 106 V116 M306 62 H296 M394 62 H404 M318 30 L311 23 M382 94 L389 101 M382 30 L389 23 M318 94 L311 101" ${ln}/>
      ${star(60, 60, 18)}${star(120, 360, 14)}${star(280, 366, 14)}`); },
    page08: () => svg(`
      <circle cx="200" cy="130" r="72" ${st}/>
      <path d="M140 92 Q200 70 260 92 M130 130 H270 M140 168 Q200 190 260 168 M200 58 V202 M164 66 Q150 130 164 194 M236 66 Q250 130 236 194" ${ln}/>
      <rect x="160" y="198" width="80" height="30" rx="10" ${st}/>
      <path d="M170 228 L184 370 Q200 382 216 370 L230 228Z" ${st}/>
      <rect x="186" y="272" width="28" height="14" rx="7" ${st}/>
      ${star(70, 90, 28)}${star(330, 90, 28)}${star(80, 260, 20)}${star(320, 260, 20)}
      ${note(60, 370, 0.8)}${note(310, 380, 0.8)}`),
    page09: () => svg(`
      <ellipse cx="160" cy="92" rx="26" ry="70" transform="rotate(-10 160 92)" ${st}/><ellipse cx="240" cy="92" rx="26" ry="70" transform="rotate(10 240 92)" ${st}/>
      <ellipse cx="160" cy="98" rx="12" ry="46" transform="rotate(-10 160 98)" ${st}/><ellipse cx="240" cy="98" rx="12" ry="46" transform="rotate(10 240 98)" ${st}/>
      <ellipse cx="200" cy="300" rx="92" ry="82" ${st}/>
      <ellipse cx="160" cy="378" rx="36" ry="18" ${st}/><ellipse cx="240" cy="378" rx="36" ry="18" ${st}/>
      <ellipse cx="200" cy="312" rx="50" ry="46" ${st}/>
      <circle cx="200" cy="196" r="74" ${st}/>
      ${dot(172, 186, 8)}${dot(228, 186, 8)}
      <path d="M190 212 L210 212 L200 224Z" ${st}/><path d="M200 224 Q192 238 180 232 M200 224 Q208 238 220 232" ${ln}/>
      <path d="M150 214 L112 206 M150 224 L112 230 M250 214 L288 206 M250 224 L288 230" ${ln}/>
      <path d="M300 250 L356 360 L330 372Z" ${st}/><path d="M330 262 Q324 230 304 222 M336 260 Q356 236 374 240 M332 258 Q336 228 350 214" ${ln}/>
      ${flower(56, 340, 16)}${flower(40, 60, 12)}`),
    page10: () => svg(`
      <path d="M118 118 L96 50 L156 92Z" ${st}/><path d="M282 118 L304 50 L244 92Z" ${st}/>
      <path d="M118 150 Q106 104 130 96 Q140 66 172 72 Q192 50 222 66 Q250 58 262 84 Q296 92 290 128 Q312 156 290 182 Q306 214 282 232 Q290 262 262 268 L120 260 Q96 220 104 182Z" ${st}/>
      <ellipse cx="200" cy="200" rx="96" ry="88" ${st}/>
      <ellipse cx="200" cy="268" rx="76" ry="50" ${st}/>
      <path d="M182 110 L200 24 L218 110Z" ${st}/><path d="M186 92 L214 82 M190 72 L210 64 M194 52 L206 46" ${ln}/>
      <path d="M150 196 Q164 184 178 196 M222 196 Q236 184 250 196" ${ln}/>
      ${dot(176, 270, 7)}${dot(224, 270, 7)}
      <path d="M180 296 Q200 308 220 296" ${ln}/>
      <ellipse cx="146" cy="226" rx="16" ry="9" ${st}/><ellipse cx="254" cy="226" rx="16" ry="9" ${st}/>
      ${star(56, 70, 22)}${star(344, 300, 22)}${star(60, 330, 16)}${heart(340, 80, 0.6)}`)
  };
  const PAGES = PG.content.list('coloring.pages');
  PG.content.ready(() => PAGES.forEach(p => { p.art = DRAW[p.id] || null; }));
  PG.COLOR_PAGES = PAGES;
  // pages with no built-in drawing appear only once their Gemini line art is in assets/coloring/
  const shown = () => PAGES.filter(p => p.art || PG.assetOk['coloring.' + p.id]);

  const W = 900, H = 1200; // every page is a portrait sheet this big
  const PALETTE = ['#F26B6B', '#FFA552', '#FFE066', '#7ED67E', '#3FB89E', '#6CB8F0', '#A98BE6', '#F7A1C4', '#C9B6F2', '#FFC9A8', '#8A5532', '#4A3024', '#2E2E2E', '#FFFFFF'];
  const NAMES = { '#F26B6B': 'red', '#FFA552': 'orange', '#FFE066': 'yellow', '#7ED67E': 'green', '#3FB89E': 'teal', '#6CB8F0': 'blue', '#A98BE6': 'purple', '#F7A1C4': 'pink', '#C9B6F2': 'lavender', '#FFC9A8': 'peach', '#8A5532': 'brown', '#4A3024': 'dark brown', '#2E2E2E': 'black', '#FFFFFF': 'eraser' };
  const SAVE = 'princessGenesis.coloring.v2'; // v2: taps are stored for the full-page 900x1200 art
  const loadSaves = () => { try { return JSON.parse(localStorage.getItem(SAVE) || '{}'); } catch (e) { return {}; } };
  const saveOps = (id, ops) => { const all = loadSaves(); all[id] = ops; try { localStorage.setItem(SAVE, JSON.stringify(all)); } catch (e) {} };

  PG.modules.color = {
    render(root) { gallery(root); },
    leave() { closePage(); }
  };

  let onFit = null;
  function closePage() { document.body.classList.remove('coloring'); if (onFit) removeEventListener('resize', onFit); onFit = null; }

  function gallery(root) {
    closePage();
    const saves = loadSaves(), done = PG.store.get().completed;
    root.className = 'screen screen-color';
    root.innerHTML = `<div class="color-gallery">
      <div class="cg-hero">${PG.char('celebrate', { cls: 'genesis-md bob' })}</div>
      <div class="cg-grid">${shown().map((p, i) => `<button class="cg-page" data-i="${i}" aria-label="Color ${p.name}">
        <span class="cg-thumb">${thumb(p)}</span>${done['color_' + p.id] ? '<span class="book-star">⭐</span>' : (saves[p.id] && saves[p.id].length ? '<span class="book-star">🖍️</span>' : '')}</button>`).join('')}</div></div>`;
    $$('.cg-page', root).forEach(b => b.onclick = () => { A.sparkle(); PG.burst(b); page(root, shown()[+b.dataset.i]); });
    PG.app.instruct("Welcome to the Coloring Castle! Pick a picture, and let's color it together!", 'color_gallery');
  }
  function thumb(p) {
    const png = PG.assetOk['coloring.' + p.id];
    return png ? `<img src="${png}" alt="" draggable="false">` : p.art();
  }

  /* ---------------- coloring page ---------------- */
  function page(root, p) {
    let color = PALETTE[5], rainbow = false;
    let ops = (loadSaves()[p.id] || []).slice();
    closePage(); root.className = 'screen screen-color full'; document.body.classList.add('coloring');
    root.innerHTML = `<div class="color-page">
      <div class="cp-canvas-wrap"><canvas class="cp-canvas" width="${W}" height="${H}"></canvas><div class="cp-loading">🖍️</div></div>
      <div class="cp-tray">
        ${PALETTE.map(c => `<button class="crayon ${c === color ? 'on' : ''} ${c === '#FFFFFF' ? 'eraser' : ''}" data-c="${c}" style="--c:${c}" aria-label="${NAMES[c]}">${c === '#FFFFFF' ? '🧽' : ''}</button>`).join('')}
        <button class="cp-tool rainbow" data-t="rainbow" aria-label="Rainbow magic crayon">🌈</button>
        <button class="cp-tool" data-t="undo" aria-label="Undo">↩️</button>
        <button class="cp-tool" data-t="new" aria-label="Start over">✨</button>
        <button class="cp-tool done" data-t="done" aria-label="All done">✅</button>
      </div>
    </div>`;
    const cv = $('.cp-canvas', root), ctx = cv.getContext('2d', { willReadFrequently: true });
    /* The picture always fills the screen. Held upright, only the outer edges run off a little.
       Held sideways, the picture is as wide as the screen and slides up and down with a finger. */
    const wrap = $('.cp-canvas-wrap', root);
    let slide = 0, room = 0;
    const place = () => { slide = Math.max(0, Math.min(room, slide)); cv.style.transform = `translate(-50%, ${room > 0 ? -slide : (wrap.clientHeight - cv.offsetHeight) / 2}px)`; };
    onFit = () => {
      const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
      const sc = Math.min(Math.max(w / W, h / H), Math.min(w / W, h / H) * (h > w ? 1.4 : 2.6));
      cv.style.width = Math.round(W * sc) + 'px'; cv.style.height = Math.round(H * sc) + 'px';
      room = w > h ? Math.max(0, H * sc - h) : 0; place();
    };
    addEventListener('resize', onFit); onFit();
    let lines = null, wall = null, layer = null; // lines: luminance Uint8, layer: Uint32 colors
    let armedNew = false;

    const img = new Image();
    img.onload = () => {
      const t = document.createElement('canvas'); t.width = W; t.height = H; const tc = t.getContext('2d');
      tc.fillStyle = '#fff'; tc.fillRect(0, 0, W, H);
      const sc = Math.min(W / img.width, H / img.height), w = img.width * sc, h = img.height * sc;
      tc.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
      const d = tc.getImageData(0, 0, W, H).data;
      lines = new Uint8Array(W * H); wall = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) { const l = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) | 0; lines[i] = l; wall[i] = l < 150 ? 1 : 0; }
      replay(); $('.cp-loading', root).remove();
    };
    const png = PG.assetOk['coloring.' + p.id];
    img.src = png || ('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(p.art()));

    const WHITE = 0xFFFFFFFF;
    const hexToU32 = h => { const n = parseInt(h.slice(1), 16); return (0xFF << 24 | (n & 0xFF) << 16 | (n >> 8 & 0xFF) << 8 | n >> 16 & 0xFF) >>> 0; };
    function replay() { layer = new Uint32Array(W * H).fill(WHITE); ops.forEach(o => fill(o[0], o[1], o[2], true)); draw(); }
    function draw() {
      const out = ctx.createImageData(W, H), o = out.data;
      for (let i = 0; i < W * H; i++) {
        const c = layer[i], l = lines[i];
        o[i * 4] = ((c & 0xFF) * l / 255) | 0; o[i * 4 + 1] = ((c >> 8 & 0xFF) * l / 255) | 0; o[i * 4 + 2] = ((c >> 16 & 0xFF) * l / 255) | 0; o[i * 4 + 3] = 255;
      }
      ctx.putImageData(out, 0, 0);
    }
    function fill(nx, ny, hex, silent) {
      let x = Math.round(nx * (W - 1)), y = Math.round(ny * (H - 1));
      // tapped right on a line? hop to the nearest open spot
      if (wall[y * W + x]) {
        let best = -1, bd = 1e9;
        for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) {
          const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          if (!wall[yy * W + xx] && dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = yy * W + xx; }
        }
        if (best < 0) return false; x = best % W; y = (best / W) | 0;
      }
      const seed = y * W + x, target = layer[seed], col = hexToU32(hex);
      if (target === col) return false;
      const region = new Uint8Array(W * H), stack = [seed]; region[seed] = 1;
      let count = 0;
      while (stack.length) {
        const i = stack.pop(); count++;
        const xx = i % W;
        const nb = [xx > 0 ? i - 1 : -1, xx < W - 1 ? i + 1 : -1, i - W, i + W];
        for (const j of nb) if (j >= 0 && j < W * H && !region[j] && !wall[j] && layer[j] === target) { region[j] = 1; stack.push(j); }
      }
      // paint the region, then 3px under the surrounding line so no white halo is left
      for (let i = 0; i < W * H; i++) if (region[i]) layer[i] = col;
      for (let pass = 0; pass < 3; pass++) {
        const grow = [];
        for (let i = 0; i < W * H; i++) {
          if (layer[i] !== col || !(region[i] || pass)) continue;
          const xx = i % W;
          if (xx > 0 && wall[i - 1] && layer[i - 1] !== col) grow.push(i - 1);
          if (xx < W - 1 && wall[i + 1] && layer[i + 1] !== col) grow.push(i + 1);
          if (i >= W && wall[i - W] && layer[i - W] !== col) grow.push(i - W);
          if (i < W * H - W && wall[i + W] && layer[i + W] !== col) grow.push(i + W);
        }
        grow.forEach(j => layer[j] = col);
      }
      return count > 0;
    }
    function tap(e) {
      if (!lines) return;
      const b = cv.getBoundingClientRect();
      const nx = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), ny = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height));
      const hex = rainbow ? pick(PALETTE.slice(0, 10)) : color;
      if (fill(nx, ny, hex)) {
        ops.push([+nx.toFixed(4), +ny.toFixed(4), hex]); saveOps(p.id, ops); draw();
        A.xylo(pick(['C6', 'D6', 'E6', 'G6', 'A6']), 0, 0.22); PG.audio.buzz(8);
        const s = document.createElement('span'); s.className = 'burst'; s.textContent = rainbow ? '🌈' : '✦'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
        s.style.setProperty('--dx', '0px'); s.style.setProperty('--dy', '-40px'); s.style.color = hex; document.body.appendChild(s); setTimeout(() => s.remove(), 900);
      }
    }
    let held = null;
    cv.addEventListener('pointerdown', e => { if (room < 20) return tap(e); held = { x: e.clientX, y: e.clientY, at: slide, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', e => { if (!held) return; const d = e.clientY - held.y; if (Math.abs(d) > 18) held.moved = true; if (held.moved) { slide = held.at - d; place(); } });
    cv.addEventListener('pointerup', e => { const h = held; held = null; if (h && !h.moved) tap(e); });
    cv.addEventListener('pointercancel', () => { held = null; });

    $$('.crayon', root).forEach(b => b.onclick = () => {
      color = b.dataset.c; rainbow = false;
      $$('.crayon', root).forEach(x => x.classList.toggle('on', x === b)); $('.cp-tool.rainbow', root).classList.remove('on');
      A.pop(); A.say(NAMES[color] === 'eraser' ? 'The eraser!' : NAMES[color] + '!');
    });
    $$('.cp-tool', root).forEach(b => b.onclick = async () => {
      const t = b.dataset.t;
      if (t === 'undo') { if (!ops.length) return; ops.pop(); saveOps(p.id, ops); replay(); A.whoosh(); }
      if (t === 'rainbow') { rainbow = !rainbow; b.classList.toggle('on', rainbow); A.sparkle(); if (rainbow) A.say('Rainbow magic! Every tap is a surprise color!'); }
      if (t === 'new') {
        if (!armedNew) { armedNew = true; b.classList.add('armed'); A.say('Tap the sparkles again to start a fresh page!'); setTimeout(() => { armedNew = false; b.classList.remove('armed'); }, 4000); return; }
        armedNew = false; b.classList.remove('armed'); ops = []; saveOps(p.id, ops); replay(); A.whoosh();
      }
      if (t === 'done') {
        PG.burst(cv, 20);
        await PG.ui.celebrate('color_' + p.id, { line: `What a beautiful picture of ${p.name}!` });
        gallery(root);
      }
    });
    PG.app.instruct(`Let's color ${p.name}! Tap a crayon, then tap the picture to fill it with color!`, `color_${p.id}`);
  }
  PG.voiceData = PG.voiceData || {};
  PG.voiceData.coloring = { NAMES };
})();
