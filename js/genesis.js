/* =====================================================================
   ANIMATED PRINCESS GENESIS COMPONENT
   PG.char(pose, opts) -> HTML string
   - Uses the Gemini PNG from the manifest when it exists
   - Otherwise draws the built-in SVG princess (6 poses, outfits, crowns)
   - Idle bob/breathing, waving arm, lip-sync pulse while narrator speaks
   ===================================================================== */
(function () {
  const OUT = '#2B2B2B';
  const SKIN = '#8A5532', SKIN_SH = '#734428';
  const HAIR = '#2A1A12', HAIR_HI = '#4A3024';
  const DRESS = {
    lavender: ['#C9B6F2', '#AE97E3'], yellow: ['#FFE08A', '#F5C95C'], blue: ['#A9D6F5', '#86BDE6'],
    mint: ['#B6EBD3', '#8FD6B6'], peach: ['#FFC9A8', '#F5AD86'], pink: ['#F9C6D8', '#EFA7C1']
  };
  PG.DRESS_COLORS = Object.keys(DRESS);
  // crowns and dress patterns come from data/studio.json; crowns with "art" use Gemini art in assets/crowns/<key>.png
  PG.CROWN_DATA = PG.content.list('studio.crowns'); PG.PATTERN_DATA = PG.content.list('studio.patterns');
  PG.CROWNS = []; PG.CROWN_ART = {}; PG.PATTERNS = [];
  PG.content.ready(() => {
    PG.CROWNS.splice(0, PG.CROWNS.length, ...PG.CROWN_DATA.map(c => c.k));
    Object.keys(PG.CROWN_ART).forEach(k => delete PG.CROWN_ART[k]);
    PG.CROWN_DATA.forEach(c => { if (c.art) PG.CROWN_ART[c.k] = c.art; });
    PG.PATTERNS.splice(0, PG.PATTERNS.length, ...PG.PATTERN_DATA.map(p => p.k));
  });

  PG.assetOk = {};
  const clean = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v !== undefined && v !== null));

  /* Line-art version of the drawn princess (for the coloring book) */
  PG.genesisLineArt = function (pose = 'idle_wave') {
    let svg = PG.genesisSVG(pose, { dress: 'lavender', crown: 'tiara' });
    svg = svg.replace(/<[^>]*opacity="\.55"[^>]*\/>/g, '');
    const toWhite = [SKIN, SKIN_SH, HAIR, '#C9B6F2', '#AE97E3', '#F7D774', '#FFE08A', '#F29BA8', '#7A2E2E', '#F2C75C', '#E9C46A', '#BFE3F7', '#F9C6D8', '#FFE08A', '#fff'];
    toWhite.forEach(c => { svg = svg.split(`fill="${c}"`).join('fill="#FFFFFF"'); svg = svg.split(`stroke="${c}"`).join('stroke="#FFFFFF"'); });
    svg = svg.split(`stroke="${HAIR_HI}"`).join(`stroke="${OUT}"`).split('stroke="#D9A93E"').join(`stroke="${OUT}"`);
    svg = svg.replace(/<g fill="#FFFFFF">/, `<g fill="#FFFFFF">`).replace(/class="[^"]*"/g, '');
    return svg;
  };
  // Probe every manifest image; mark the ones that exist
  PG.probeAssets = function () {
    const M = PG.assetManifest; const jobs = [];
    ['genesis', 'scenes', 'props', 'coloring'].forEach(group => {
      Object.entries(M[group]).forEach(([k, src]) => {
        jobs.push(new Promise(res => {
          const img = new Image();
          img.onload = () => { PG.assetOk[group + '.' + k] = src; res(); };
          img.onerror = () => res();
          img.src = src;
        }));
      });
    });
    return Promise.all(jobs);
  };
  PG.prop = function (key, emoji, cls = '') {
    const src = key && key.startsWith('genesis.') ? PG.assetOk[key] : PG.assetOk['props.' + key];
    return src ? `<img class="prop-img ${cls}" src="${src}" alt="" draggable="false">` : `<span class="emoji ${cls}">${emoji}</span>`;
  };
  PG.sceneBg = function (key) {
    const src = PG.assetOk['scenes.' + key];
    return src ? `background-image:url('${src}');background-size:cover;background-position:center;` : '';
  };

  function sparkle(x, y, s = 1, fill = '#FFD966') {
    return `<path d="M${x} ${y - 9 * s} Q${x + 1.5 * s} ${y - 1.5 * s} ${x + 9 * s} ${y} Q${x + 1.5 * s} ${y + 1.5 * s} ${x} ${y + 9 * s} Q${x - 1.5 * s} ${y + 1.5 * s} ${x - 9 * s} ${y} Q${x - 1.5 * s} ${y - 1.5 * s} ${x} ${y - 9 * s}Z" fill="${fill}" stroke="${OUT}" stroke-width="${2 * s}" stroke-linejoin="round"/>`;
  }
  function note(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M6 -22 L6 0" stroke="${OUT}" stroke-width="3"/><path d="M6 -22 Q14 -18 16 -10 Q12 -15 6 -15Z" fill="#F2C75C" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="0" cy="1" rx="7" ry="5.5" fill="#F2C75C" stroke="${OUT}" stroke-width="2.6" transform="rotate(-20)"/></g>`;
  }
  // a thick arm: outline stroke under skin stroke, hand at end
  function arm(d, hx, hy, cls = '') {
    return `<g class="${cls}"><path d="${d}" stroke="${OUT}" stroke-width="19" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${SKIN}" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="9.5" fill="${SKIN}" stroke="${OUT}" stroke-width="3.5"/></g>`;
  }
  function puff(cx, cy, r) {
    let bumps = '';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2; bumps += `<circle cx="${cx + Math.cos(a) * r * 0.78}" cy="${cy + Math.sin(a) * r * 0.78}" r="${r * 0.36}"/>`;
    }
    let curls = '';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3; const x = cx + Math.cos(a) * r * 0.45, y = cy + Math.sin(a) * r * 0.45;
      curls += `<path d="M${x - 4} ${y} q4 -6 8 0 q-4 5 -6 1" stroke="${HAIR_HI}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    }
    return `<g><g fill="${OUT}" transform="translate(0 0)">${bumps.replace(/r="([\d.]+)"/g, (m, v) => `r="${(+v + 3.2).toFixed(1)}"`)}<circle cx="${cx}" cy="${cy}" r="${r * 0.8 + 3}"/></g><g fill="${HAIR}">${bumps}<circle cx="${cx}" cy="${cy}" r="${r * 0.8}"/></g>${curls}</g>`;
  }
  function crown(type) {
    if (type === 'crown') return `<path d="M72 46 L78 22 L90 38 L100 16 L110 38 L122 22 L128 46 Z" fill="#F7D774" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="100" cy="36" r="4.5" fill="#BFE3F7" stroke="${OUT}" stroke-width="2"/><circle cx="84" cy="40" r="3" fill="#F9C6D8" stroke="${OUT}" stroke-width="1.8"/><circle cx="116" cy="40" r="3" fill="#F9C6D8" stroke="${OUT}" stroke-width="1.8"/>`;
    if (type === 'flowers') {
      const fl = (x, y, c) => `<g>${[0, 72, 144, 216, 288].map(a => `<circle cx="${x + Math.cos(a * Math.PI / 180) * 6}" cy="${y + Math.sin(a * Math.PI / 180) * 6}" r="5" fill="${c}" stroke="${OUT}" stroke-width="2"/>`).join('')}<circle cx="${x}" cy="${y}" r="4" fill="#FFE08A" stroke="${OUT}" stroke-width="2"/></g>`;
      return fl(74, 46, '#F9C6D8') + fl(100, 38, '#C9B6F2') + fl(126, 46, '#A9D6F5');
    }
    if (type === 'star') return `<path d="M80 48 Q100 36 120 48" stroke="${OUT}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M80 48 Q100 36 120 48" stroke="#F7D774" stroke-width="3.5" fill="none" stroke-linecap="round"/>` + sparkle(100, 28, 1.7, '#FFE08A');
    if (type === 'bow') return `<path d="M100 40 C88 22 68 26 72 40 C68 54 88 58 100 40Z M100 40 C112 22 132 26 128 40 C132 54 112 58 100 40Z" fill="#F58FB5" stroke="${OUT}" stroke-width="3.2" stroke-linejoin="round"/><path d="M86 34 Q82 40 86 46 M114 34 Q118 40 114 46" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/><ellipse cx="100" cy="40" rx="7" ry="8" fill="#E8679A" stroke="${OUT}" stroke-width="3"/>`;
    if (type === 'unicorn') return `<path d="M78 50 Q100 42 122 50" stroke="${OUT}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M78 50 Q100 42 122 50" stroke="#C9B6F2" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M93 44 L100 6 L107 44 Z" fill="#FFF3B0" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M95 36 L105 32 M96 27 L104 23 M98 18 L102 16" stroke="#F2CF63" stroke-width="2.5" stroke-linecap="round"/><path d="M76 48 L78 30 L88 44Z M124 48 L122 30 L112 44Z" fill="#fff" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><circle cx="84" cy="47" r="4" fill="#F9C6D8" stroke="${OUT}" stroke-width="2"/><circle cx="116" cy="47" r="4" fill="#A9D6F5" stroke="${OUT}" stroke-width="2"/>`;
    if (type === 'cat') return `<path d="M78 50 Q100 42 122 50" stroke="${OUT}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M78 50 Q100 42 122 50" stroke="#2B2B2B" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M76 49 L80 20 L96 44Z M124 49 L120 20 L104 44Z" fill="#3B3B46" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M81 42 L82 29 L90 41Z M119 42 L118 29 L110 41Z" fill="#F9A8C0"/>`;
    if (type === 'bunny') return `<path d="M78 50 Q100 42 122 50" stroke="${OUT}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M78 50 Q100 42 122 50" stroke="#F9C6D8" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M84 46 C74 30 76 6 86 8 C96 10 96 32 92 46Z M116 46 C126 30 124 6 114 8 C104 10 104 32 108 46Z" fill="#fff" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M86 42 C82 30 83 15 87 15 C91 16 91 30 89 42Z M114 42 C118 30 117 15 113 15 C109 16 109 30 111 42Z" fill="#F9A8C0"/>`;
    if (type === 'halo') return `<ellipse cx="100" cy="22" rx="24" ry="7" fill="none" stroke="${OUT}" stroke-width="7"/><ellipse cx="100" cy="22" rx="24" ry="7" fill="none" stroke="#FFE08A" stroke-width="4"/><path d="M84 14 l2 -5 2 5 5 2 -5 2 -2 5 -2 -5 -5 -2z M118 10 l1.5 -4 1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5z" fill="#fff" stroke="${OUT}" stroke-width="1.5"/>`;
    if (type === 'party') return `<path d="M88 48 L100 6 L112 48 Z" fill="#A9D6F5" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M93 30 L107 30 M90 40 L110 40 M96 19 L104 19" stroke="#F58FB5" stroke-width="4"/><circle cx="100" cy="7" r="5.5" fill="#FFE08A" stroke="${OUT}" stroke-width="2.5"/><path d="M86 48 Q100 54 114 48" stroke="${OUT}" stroke-width="3" fill="#FFE08A"/>`;
    if (type === 'sunflower') return `<path d="M78 50 Q100 42 122 50" stroke="${OUT}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M78 50 Q100 42 122 50" stroke="#8EE59B" stroke-width="3.5" fill="none" stroke-linecap="round"/><g transform="translate(80 44)"><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(0)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(40)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(80)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(120)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(160)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(200)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(240)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(280)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(320)"/><circle r="5.5" fill="#8A5A33" stroke="${OUT}" stroke-width="2"/></g><g transform="translate(100 36)"><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(0)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(40)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(80)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(120)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(160)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(200)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(240)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(280)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(320)"/><circle r="5.5" fill="#8A5A33" stroke="${OUT}" stroke-width="2"/></g><g transform="translate(120 44)"><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(0)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(40)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(80)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(120)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(160)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(200)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(240)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(280)"/><ellipse cx="0" cy="-8" rx="3.6" ry="7" fill="#FFD24D" stroke="${OUT}" stroke-width="1.6" transform="rotate(320)"/><circle r="5.5" fill="#8A5A33" stroke="${OUT}" stroke-width="2"/></g>`;
    if (type === 'hearts') return `<path d="M78 50 Q100 42 122 50" stroke="${OUT}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M78 50 Q100 42 122 50" stroke="#F58FB5" stroke-width="3.5" fill="none" stroke-linecap="round"/><path transform="translate(82 40) scale(1)" d="M0 6 C-12 -2 -10 -12 -4 -12 C-1 -12 0 -9 0 -8 C0 -9 1 -12 4 -12 C10 -12 12 -2 0 6Z" fill="#F9A8C0" stroke="${OUT}" stroke-width="2.4"/><path transform="translate(100 30) scale(1.35)" d="M0 6 C-12 -2 -10 -12 -4 -12 C-1 -12 0 -9 0 -8 C0 -9 1 -12 4 -12 C10 -12 12 -2 0 6Z" fill="#E8679A" stroke="${OUT}" stroke-width="2.4"/><path transform="translate(118 40) scale(1)" d="M0 6 C-12 -2 -10 -12 -4 -12 C-1 -12 0 -9 0 -8 C0 -9 1 -12 4 -12 C10 -12 12 -2 0 6Z" fill="#C9B6F2" stroke="${OUT}" stroke-width="2.4"/>`;
    // tiara
    return `<path d="M78 48 Q82 34 90 40 Q95 26 100 22 Q105 26 110 40 Q118 34 122 48 Q100 41 78 48Z" fill="#F7D774" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="100" cy="33" r="4" fill="#C9B6F2" stroke="${OUT}" stroke-width="2"/>`;
  }

  PG.genesisSVG = function (pose = 'idle_wave', o = {}) {
    const outfit = Object.assign({}, PG.store ? PG.store.get().outfit : {}, clean(o));
    const [D, DS] = DRESS[outfit.dress] || DRESS.lavender;
    const cape = outfit.cape; // 'yellow' | 'blue' | undefined
    const P = pose;
    let tilt = 0, jump = 0;
    if (P === 'dancing') tilt = -7;
    if (P === 'celebrate') jump = -10;

    // eyes
    let look = { dx: 0, dy: 0 };
    if (P === 'thinking') look = { dx: 3, dy: -4 };
    if (P === 'reading') look = { dx: 0, dy: 4 };
    const eye = (x) => `<ellipse cx="${x}" cy="96" rx="9.5" ry="11.5" fill="#3B2314" stroke="${OUT}" stroke-width="2.5"/><ellipse cx="${x + look.dx}" cy="${96 + look.dy}" rx="6" ry="7.5" fill="#6B3E22"/><circle cx="${x + 3 + look.dx}" cy="${91 + look.dy}" r="3.6" fill="#fff"/><circle cx="${x - 3 + look.dx}" cy="${100 + look.dy}" r="1.7" fill="#fff"/>`;
    const happyEye = (x) => `<path d="M${x - 9} 98 Q${x} 86 ${x + 9} 98" stroke="${OUT}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    const eyes = (P === 'celebrate' || P === 'dancing') ? happyEye(80) + happyEye(120) : eye(80) + eye(120);
    const lashes = (P === 'celebrate' || P === 'dancing') ? '' : `<path d="M71 88 l-4 -4 M129 88 l4 -4" stroke="${OUT}" stroke-width="2.5" stroke-linecap="round"/>`;
    const brows = P === 'thinking'
      ? `<path d="M70 79 Q80 72 89 78" stroke="${OUT}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M111 76 Q120 71 130 77" stroke="${OUT}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
      : `<path d="M71 80 Q80 75 89 79" stroke="${OUT}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M111 79 Q120 75 129 80" stroke="${OUT}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;

    // mouth
    let mouth;
    if (P === 'singing') mouth = `<g class="mouth"><ellipse cx="100" cy="122" rx="9" ry="10" fill="#7A2E2E" stroke="${OUT}" stroke-width="3.2"/><ellipse cx="100" cy="127" rx="5.5" ry="3.5" fill="#F29BA8"/></g>`;
    else if (P === 'thinking') mouth = `<g class="mouth"><path d="M92 122 Q101 127 109 119" stroke="${OUT}" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;
    else if (P === 'reading') mouth = `<g class="mouth"><path d="M88 118 Q100 130 112 118 Q100 124 88 118Z" fill="#7A2E2E" stroke="${OUT}" stroke-width="3.2" stroke-linejoin="round"/></g>`;
    else mouth = `<g class="mouth"><path d="M84 115 Q100 139 116 115 Q100 121 84 115Z" fill="#7A2E2E" stroke="${OUT}" stroke-width="3.2" stroke-linejoin="round"/><path d="M90 117.5 Q100 120 110 117.5 L109 120 Q100 122 91 120Z" fill="#fff"/><path d="M93 128 Q100 124 107 128 Q100 132 93 128Z" fill="#F29BA8"/></g>`;

    // arms per pose (shoulders L 76,160  R 124,160)
    let back = '', front = '', extras = '', props = '';
    switch (P) {
      case 'idle_wave':
        front = arm('M76 160 Q62 182 66 204', 66, 206) +
          `<g class="wave-arm" style="transform-origin:124px 160px">${arm('M124 160 Q150 146 156 114', 157, 109)}<path d="M146 98 q-6 -6 -4 -12 M168 100 q6 -5 6 -12" stroke="${OUT}" stroke-width="2.6" fill="none" stroke-linecap="round" class="wave-lines"/></g>`;
        break;
      case 'singing':
        front = arm('M76 160 Q58 168 52 150', 50, 146) +
          `<g><path d="M130 146 L120 128" stroke="${OUT}" stroke-width="9" stroke-linecap="round"/><path d="M130 146 L120 128" stroke="#E9C46A" stroke-width="4.5" stroke-linecap="round"/><circle cx="118" cy="124" r="10" fill="#F7D774" stroke="${OUT}" stroke-width="3.5"/><path d="M112 121 h12 M112 126 h12" stroke="#D9A93E" stroke-width="2"/>${sparkle(108, 112, 0.6, '#fff')}</g>` +
          arm('M124 160 Q140 160 132 148', 131, 147);
        extras = note(36, 110, 1) + note(170, 80, 0.9) + note(160, 130, 0.7) + sparkle(40, 70, 0.8);
        break;
      case 'celebrate':
        front = arm('M76 160 Q44 150 24 116', 22, 111) + arm('M124 160 Q156 150 176 116', 178, 111);
        extras = sparkle(32, 92, 1.1) + sparkle(170, 92, 1.1) + sparkle(100, 6, 0.9, '#C9B6F2') + sparkle(44, 40, 0.7, '#A9D6F5') + sparkle(158, 40, 0.7, '#F9C6D8');
        break;
      case 'thinking':
        front = arm('M76 160 Q80 186 102 182', 104, 181) + arm('M124 160 Q140 152 113 140', 111, 140);
        extras = `<circle cx="160" cy="58" r="5" fill="#fff" stroke="${OUT}" stroke-width="2.5"/><circle cx="172" cy="40" r="8" fill="#fff" stroke="${OUT}" stroke-width="2.5"/><circle cx="184" cy="16" r="12" fill="#fff" stroke="${OUT}" stroke-width="2.5"/>` + sparkle(184, 16, 0.6);
        break;
      case 'reading':
        props = `<g><path d="M62 178 Q81 170 100 180 Q119 170 138 178 L134 212 Q117 205 100 214 Q83 205 66 212Z" fill="#F9C6D8" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/><path d="M67 176 Q83 168 100 177 L100 208 Q84 200 70 206Z" fill="#FFF8EC" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M133 176 Q117 168 100 177 L100 208 Q116 200 130 206Z" fill="#FFF8EC" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M76 184 q10 -4 18 0 M76 192 q10 -4 18 0 M106 184 q10 -4 18 0 M106 192 q10 -4 18 0" stroke="#C9B6F2" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
        front = arm('M76 160 Q62 180 70 200', 71, 202) + arm('M124 160 Q138 180 130 200', 129, 202);
        extras = sparkle(84, 160, 0.6) + sparkle(118, 156, 0.8) + sparkle(100, 148, 0.5, '#fff');
        break;
      case 'dancing':
        front = arm('M76 160 Q52 150 36 128', 34, 124) + arm('M124 160 Q150 170 168 178', 171, 179);
        extras = sparkle(28, 200, 0.9) + sparkle(178, 214, 0.8, '#C9B6F2') + `<path d="M40 232 Q60 246 80 238 M120 240 Q146 248 166 232" stroke="#C9B6F2" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="2 8"/>`;
        break;
    }

    // skirt: flare more when dancing
    const flare = P === 'dancing' ? 18 : 0;
    const hemY = 232;
    let hem = '';
    const x0 = 48 - flare, x1 = 152 + flare, n = 6;
    for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n; hem += ` Q${(a + b) / 2} ${hemY + 10} ${b} ${hemY}`; }
    const skirt = `<path d="M80 180 Q60 205 ${x0} ${hemY}${hem} Q140 205 120 180Z" fill="${D}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M100 184 Q96 210 92 236 M84 186 Q74 210 68 236 M116 186 Q126 210 132 236" stroke="${DS}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const capeSvg = cape ? `<path d="M80 152 Q52 200 44 238 Q100 250 156 238 Q148 200 120 152Z" fill="${cape === 'blue' ? '#86BDE6' : '#FFE08A'}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>${cape === 'blue' ? sparkle(66, 214, 0.5, '#fff') + sparkle(138, 222, 0.5, '#fff') + sparkle(104, 236, 0.4, '#fff') : ''}` : '';

    const legL = P === 'dancing' ? 'M90 232 L82 254' : 'M90 232 L90 252';
    const legR = P === 'dancing' ? 'M110 232 L124 246' : 'M110 232 L110 252';
    const shoeL = P === 'dancing' ? [80, 256] : [87, 256]; const shoeR = P === 'dancing' ? [128, 248] : [113, 256];

    return `<svg class="genesis-svg pose-${P}" viewBox="-10 -10 220 280" xmlns="http://www.w3.org/2000/svg" aria-label="Princess Genesis">
      <g class="g-body" transform="translate(0 ${jump}) rotate(${tilt} 100 200)">
        ${capeSvg}
        ${back}
        <path d="${legL}" stroke="${OUT}" stroke-width="15" stroke-linecap="round"/><path d="${legL}" stroke="${SKIN}" stroke-width="8.5" stroke-linecap="round"/>
        <path d="${legR}" stroke="${OUT}" stroke-width="15" stroke-linecap="round"/><path d="${legR}" stroke="${SKIN}" stroke-width="8.5" stroke-linecap="round"/>
        <ellipse cx="${shoeL[0]}" cy="${shoeL[1]}" rx="11" ry="7" fill="#C9B6F2" stroke="${OUT}" stroke-width="3.2"/>
        <ellipse cx="${shoeR[0]}" cy="${shoeR[1]}" rx="11" ry="7" fill="#C9B6F2" stroke="${OUT}" stroke-width="3.2"/>
        ${skirt}
        <path d="M80 152 Q100 146 120 152 L122 184 Q100 190 78 184Z" fill="${D}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M80 180 Q100 186 120 180" stroke="#F7D774" stroke-width="5" fill="none"/><path d="M80 180 Q100 186 120 180" stroke="${OUT}" stroke-width="1.5" fill="none" opacity=".5"/>
        ${sparkle(100, 166, 0.55, '#F7D774')}
        <rect x="92" y="138" width="16" height="16" rx="4" fill="${SKIN_SH}" stroke="${OUT}" stroke-width="3"/>
        <circle cx="77" cy="157" r="12" fill="${DS}" stroke="${OUT}" stroke-width="3.5"/><circle cx="123" cy="157" r="12" fill="${DS}" stroke="${OUT}" stroke-width="3.5"/>
        ${props}
        ${puff(46, 58, 30)}${puff(154, 58, 30)}
        <circle cx="50" cy="101" r="10" fill="${SKIN}" stroke="${OUT}" stroke-width="3.5"/><circle cx="150" cy="101" r="10" fill="${SKIN}" stroke="${OUT}" stroke-width="3.5"/>
        <circle cx="47" cy="111" r="3" fill="#F7D774" stroke="${OUT}" stroke-width="1.5"/><circle cx="153" cy="111" r="3" fill="#F7D774" stroke="${OUT}" stroke-width="1.5"/>
        <ellipse cx="100" cy="96" rx="51" ry="48" fill="${SKIN}" stroke="${OUT}" stroke-width="4"/>
        <path d="M58 120 Q66 138 88 142 Q66 136 60 112Z" fill="${SKIN_SH}" opacity=".55"/>
        <path d="M50 92 Q48 52 100 46 Q152 52 150 92 Q140 66 118 64 Q112 74 100 70 Q86 74 80 64 Q60 66 50 92Z" fill="${HAIR}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M70 60 q6 -5 12 -1 M112 56 q7 -3 12 2 M92 54 q5 -3 10 0" stroke="${HAIR_HI}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        ${crown(outfit.crown)}
        ${brows}${eyes}${lashes}
        <ellipse cx="70" cy="113" rx="9" ry="5.5" fill="#F29BA8" opacity=".55"/><ellipse cx="130" cy="113" rx="9" ry="5.5" fill="#F29BA8" opacity=".55"/>
        <path d="M97 106 Q100 109 103 106" stroke="${OUT}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        ${mouth}
        ${front}
      </g>
      ${extras}
    </svg>`;
  };

  /* Main component: <div class="genesis ..."> with Gemini PNG (layered for dress color + crown) or SVG fallback */
  const DRESS_HEX = { lavender: null, yellow: '#FFE08A', blue: '#A9D6F5', mint: '#B6EBD3', peach: '#FFC9A8', pink: '#F9C6D8', red: '#F28B8B', gold: '#F2CF63', teal: '#7FD6CF', royal: '#8E9BEA', rose: '#EE8FB4', grape: '#A98BE0', silver: '#DDE1EC', white: '#FFFFFF', coral: '#FF9E8A', sky: '#8FD0F5', lime: '#C8EB8A', sunshine: '#FFD24D', berry: '#C95C8F', ocean: '#5C9BD6', lilac: '#E3CFF7', midnight: '#4A4E7A' };
  PG.DRESS_HEX = DRESS_HEX;
  const DRESS_LAYER = 'assets/genesis/genesis_POSE_dress.png';
  function crownOverlay(pose, type) {
    const m = PG.POSE_META && PG.POSE_META[pose]; if (!m || !m.tiara || type === 'tiara') return '';
    const [x, y, w, h] = m.tiara; const cw = Math.max(w, 16) * 1.45, cx = x + w / 2, cy = y + h / 2;
    if (PG.CROWN_ART[type]) return `<img class="g-crown g-crown-img" src="assets/crowns/${type}.png" alt="" draggable="false" style="left:${cx - cw * 0.55}%;top:${y + h * 0.92}%;width:${cw * 1.1}%" onerror="this.remove()">`;
    return `<svg class="g-crown" viewBox="66 8 68 46" style="left:${cx - cw / 2}%;top:${cy - cw * 0.42}%;width:${cw}%">${crown(type)}</svg>`;
  }
  // new poses fall back to the nearest existing one until their art is added
  const POSE_FALLBACK = { sleepy: 'reading', detective: 'thinking', hug: 'celebrate' };
  PG.char = function (pose = 'idle_wave', opts = {}) {
    if (!PG.assetOk['genesis.' + pose] && POSE_FALLBACK[pose]) pose = POSE_FALLBACK[pose];
    const src = PG.assetOk['genesis.' + pose];
    const outfit = Object.assign({}, PG.store ? PG.store.get().outfit : {}, clean(opts));
    let inner;
    if (src && !opts.forceSvg) {
      const hex = DRESS_HEX[outfit.dress];
      const layer = DRESS_LAYER.replace('POSE', pose).replace('.png', '.' + (((PG.POSE_META || {})[pose] || {}).ext || 'png'));
      inner = `<div class="g-img">${PG.wearBehind ? PG.wearBehind(pose, outfit) : ''}<img src="${src}" alt="Princess Genesis" draggable="false">` +
        (hex && PG.POSE_META && PG.POSE_META[pose] ? `<div class="g-dress" style="background:${hex};-webkit-mask-image:url(${layer});mask-image:url(${layer})"></div>` : '') +
        (outfit.pattern && outfit.pattern !== 'none' && PG.POSE_META && PG.POSE_META[pose] ? `<div class="g-dress g-pattern pat-${outfit.pattern}" style="-webkit-mask-image:url(${layer});mask-image:url(${layer})"></div>` : '') +
        (hex && PG.POSE_META && PG.POSE_META[pose] ? `<img class="g-shade" src="${layer}" alt="" draggable="false">` : '') +
        crownOverlay(pose, outfit.crown) + (PG.wearFront ? PG.wearFront(outfit) : '') + `</div>`;
    } else inner = PG.genesisSVG(pose, opts);
    return `<div class="genesis ${opts.cls || ''}" data-pose="${pose}">${inner}<div class="genesis-sparkles"></div></div>`;
  };

  // Swap pose on an existing component
  PG.setPose = function (el, pose, opts = {}) {
    if (!el) return;
    const wrap = el.classList.contains('genesis') ? el : el.querySelector('.genesis');
    if (!wrap) return;
    const fresh = document.createElement('div'); fresh.innerHTML = PG.char(pose, Object.assign({ cls: wrap.className.replace('genesis', '').trim() }, opts));
    wrap.replaceWith(fresh.firstElementChild);
  };

  // Sparkle burst around an element
  PG.burst = function (el, n = 10, chars = ['✦', '✧', '♪', '♫', '★']) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span'); s.className = 'burst';
      s.textContent = chars[i % chars.length];
      const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 70;
      s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      s.style.color = ['#F7D774', '#C9B6F2', '#A9D6F5', '#F9C6D8', '#B6EBD3'][i % 5];
      document.body.appendChild(s); setTimeout(() => s.remove(), 1000);
    }
  };
})();
