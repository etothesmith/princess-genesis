/* SPRITES — frame animation for the character (walk, twirl, clap, dance, jump...).
   PG.spr.play(el, ['twirl', 'clap']) runs tricks once, then rests; PG.spr.loop(el) keeps the character alive on a menu;
   PG.spr.walk(el, on) starts or stops walking. Frames are stacked, so nothing flickers. Dress, pattern, crown and wings
   stay on because every frame is drawn by PG.char. With "reduce motion" on, the character simply changes pose. */
(function () {
  const G = 'genesis', CLS = 'genesis';                                  // art group and css class for this app
  const T = {                                                            // trick: [pose, milliseconds, mirrored]
    walk: [['walk1', 210], ['walk2', 210]],
    twirl: [['twirl', 170], ['twirl_back', 170], ['twirl', 170, 1], ['walk1', 120], ['twirl', 170], ['twirl_back', 170], ['twirl', 170, 1]],
    clap: Array.from({ length: 5 }, () => [['clap1', 150], ['clap2', 190]]).flat(),
    dance: Array.from({ length: 3 }, () => [['dance_l', 330], ['dance_r', 330]]).flat(),
    jump: [['blink', 160], ['jump', 420], ['blink', 130], ['jump', 420], ['celebrate', 500]],
    bow: [['idle_wave', 300], ['curtsy', 1300]], kiss: [['blink', 260], ['kiss', 1200]], magic: [['blink', 220], ['wand', 1400]],
    peek: [['peek', 900], ['celebrate', 800]], idea: [['thinking', 500], ['idea', 1200]], sit: [['sit', 2600]], sing: [['singing', 1600]]
  };
  const REST = 'idle_wave', still = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const has = p => !!PG.assetOk[G + '.' + p];
  const S = PG.spr = { TRICKS: T, names: () => Object.keys(T).filter(k => k !== 'walk' && T[k].every(f => has(f[0]))) };
  function stage(el, poses, cls) {
    const id = {}, need = [...new Map(poses.map(([p, , m]) => [p + (m ? '~' : ''), [p, m]])).entries()];
    let box = el.querySelector(':scope > .spr'); if (!box) { el.innerHTML = '<div class="spr"></div>'; box = el.firstElementChild; }
    need.forEach(([k, [p, m]]) => { let f = box.querySelector(`[data-p="${k}"]`); if (!f) { f = document.createElement('div'); f.className = 'spr-f'; f.dataset.p = k; if (m) f.style.transform = 'scaleX(-1)'; f.innerHTML = PG.char(p, { cls }); box.appendChild(f); } id[k] = f; });
    return k => { [...box.children].forEach(f => f.classList.toggle('on', f === id[k])); };
  }
  const clsOf = (el, cls) => cls || (el._cls = el._cls || ((el.querySelector('.' + CLS) || {}).className || CLS + '-lg').split(/\s+/).filter(c => c !== CLS && c !== 'bob' && c !== 'bounce' && c !== 'wiggle').join(' '));
  async function run(el, seq, cls, my) { const show = stage(el, seq, cls); for (const [p, ms, m] of seq) { if (el._run !== my || !el.isConnected) return false; show(p + (m ? '~' : '')); await PG.ui.wait(ms); } return el._run === my && el.isConnected; }
  S.play = async (el, names, { cls, rest = REST } = {}) => {
    if (!el) return; names = [].concat(names).filter(n => T[n] && T[n].every(f => has(f[0]))); cls = clsOf(el, cls); const my = el._run = (el._run || 0) + 1;
    if (!names.length || still()) { el.innerHTML = PG.char(names[0] ? T[names[0]].at(-1)[0] : 'celebrate', { cls }); return; }
    if (!await run(el, [...names.flatMap(n => T[n]), [rest, 60]], cls, my)) return; return true;
  };
  S.trick = (el, o) => { const n = S.names().filter(x => x !== el._last); return S.play(el, el._last = PG.ui.pick(n), o); };
  /* menu life: wave, look around, then a trick every few seconds */
  S.loop = async (el, cls, tricks = ['twirl', 'clap', 'dance', 'jump', 'kiss', 'magic', 'bow', 'peek']) => {
    if (!el || still()) return; cls = clsOf(el, cls); const list = tricks.filter(n => T[n] && T[n].every(f => has(f[0]))); if (!list.length) return; let my = el._run = (el._run || 0) + 1, i = 0;
    while (el.isConnected) { if (!await run(el, [[REST, 2600], ['blink', 170], [REST, 1500]], cls, my)) { if (!el.isConnected) return; await PG.ui.wait(3500); my = el._run; continue; } if (!await run(el, [...T[list[i++ % list.length]], [REST, 60]], cls, my)) continue; }
  };
  S.walk = (el, on, cls) => {
    cls = clsOf(el, cls); const my = el._run = (el._run || 0) + 1; if (!on || still() || !T.walk.every(f => has(f[0]))) { stage(el, [[REST, 1]], cls)(REST); return; }
    (async () => { while (await run(el, T.walk, cls, my)) { /* keep walking */ } })();
  };
  /* every "you got it" moment moves now, not just changes pose */
  const set = PG.setPose;
  PG.setPose = (el, pose, o = {}) => { const box = el && !el.classList.contains(CLS) ? el : null; if (box && ['celebrate', 'clap', 'jump', 'twirl', 'dance'].includes(pose) && PG.spr.names().length) return S.play(box, pose === 'celebrate' ? PG.ui.pick(['clap', 'jump', 'twirl', 'dance']) : pose, { cls: (o.cls || '').replace(/\bbob\b/, '').trim() || undefined }); return set(el, T[pose] ? 'celebrate' : pose, o); };
})();
