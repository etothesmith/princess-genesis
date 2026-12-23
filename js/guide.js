/* GUIDE — navigation help for ages 3-5 (content: data/guide.json).
   1. "Are you sure?": tapping a world, game, story, song or picture first opens a card that says what it is
      and asks if that's what they want. A big GREEN ✔ plays it; a big RED ✖ goes back. The voice says which color to tap.
   2. Menu tours: the first time a menu opens (and from the ❓ button) Genesis points at each button and says what it does.
   3. Idle help: if nothing is tapped for a while on a menu, a gentle reminder plays.
   Grown-ups can turn the "are you sure?" card off in Settings. */
(function () {
  const { $, $$ } = PG.ui;
  const A = PG.audio;
  const G = PG.content.map('guide');
  const SEL = '.world-btn, .sub-btn, .book-btn, .song-btn, .stage-songs-btn, .fr-house, .cg-page';
  const screen = () => PG.app.screen || 'hub';

  /* what a button is: its kind (for the question), the spoken description, and the icon for the card */
  function describe(el) {
    const name = el.getAttribute('aria-label') || '';
    const icon = (el.querySelector('span') || el).innerHTML;
    const keyOf = el.dataset.w || el.dataset.a || el.dataset.id || '';
    if (el.matches('.world-btn')) return { kind: 'world', id: 'guide_w_' + keyOf, say: (G.worlds || {})[keyOf] || name + '!', icon, name };
    if (el.matches('.book-btn')) return { kind: 'story', id: null, say: name + '!', icon, name };
    if (el.matches('.song-btn')) return { kind: 'song', id: null, say: name + '!', icon, name };
    if (el.matches('.stage-songs-btn')) return { kind: 'song', id: 'guide_a_stage_songs', say: (G.acts || {})['stage:songs'] || name, icon, name };
    if (el.matches('.cg-page')) return { kind: 'color', id: null, say: name.replace(/^Color /, '') + '!', icon, name };
    if (el.matches('.fr-house')) {
      const [who, what] = name.split(': ');
      return { kind: 'friend', id: null, say: `${who}! Let's play ${what}!`, icon, name: who };
    }
    const k = screen() + ':' + keyOf, sc = screen();
    return { kind: sc === 'workout' ? 'move' : sc === 'chill' ? 'chill' : 'play', id: 'guide_a_' + k.replace(':', '_'), say: (G.acts || {})[k] || name + '!', icon, name };
  }

  /* ---------- the "is this what you want?" card ---------- */
  let open = null;
  function confirm(el) {
    const d = describe(el);
    const ask = (G.ask || {})[d.kind] || 'Do you want to play?';
    return new Promise(done => {
      const card = document.createElement('div');
      card.className = 'guide-layer';
      card.innerHTML = `<div class="guide-card pop-in" role="dialog" aria-label="${d.name}">
        <div class="guide-icon">${d.icon}</div>
        <div class="guide-name">${d.name}</div>
        <div class="guide-ask">${ask}</div>
        <div class="guide-btns">
          <button class="guide-no" aria-label="No, go back"><b>✖</b><small>Back</small></button>
          <button class="guide-yes" aria-label="Yes, let's go"><b>✔</b><small>Yes!</small></button>
        </div></div>`;
      document.body.appendChild(card);
      let nudge = null, closed = false;
      const end = yes => {
        if (closed) return; closed = true; open = null; clearTimeout(nudge);
        A.stopSpeech(); card.remove(); done(yes);
      };
      open = () => end(false);
      $('.guide-yes', card).onclick = e => { e.stopPropagation(); A.chime(); end(true); };
      $('.guide-no', card).onclick = e => { e.stopPropagation(); A.whoosh(); end(false); };
      card.onclick = e => { if (e.target === card) end(false); };
      const remind = () => { nudge = setTimeout(async () => {
        if (closed) return;
        $('.guide-yes', card).classList.add('nudge'); $('.guide-no', card).classList.add('nudge');
        await A.say(G.remind || 'Tap the green check to play, or the red X to go back.', { id: 'guide_remind' });
        remind();
      }, 12000); };
      (async () => {
        await A.say(d.say, d.id ? { id: d.id } : {});
        if (closed) return;
        await A.say(ask, { id: 'guide_ask_' + d.kind });
        if (closed) return;
        await A.say(G.pick || 'Tap the green check to say yes. Tap the red X to go back.', { id: 'guide_pick' });
        remind();
      })();
    });
  }

  const HUB_LINE = 'Pick a place to play! Tap a big picture.';
  const BROWSER = typeof MutationObserver !== 'undefined';
  if (BROWSER)   document.addEventListener('click', async e => {
    const el = e.target.closest && e.target.closest(SEL);
    if (!el || el._guideOk || open) return;
    if (document.querySelector('.tour-layer')) return;
    if (PG.store.get().settings.askFirst === false) return;
    e.stopImmediatePropagation(); e.preventDefault();
    A.pop && A.pop();
    const yes = await confirm(el);
    if (yes && el.isConnected) { el._guideOk = true; try { el.click(); } finally { el._guideOk = false; } }
  }, true);

  /* ---------- menu tours ---------- */
  function screenTour(root) {
    const items = $$(SEL, root).filter(el => el.offsetParent !== null);
    if (!items.length) return Promise.resolve();
    const steps = [{ el: items[0].closest('.sub-grid, .book-row, .song-menu, .fr-grid, .cg-grid, .shelf, .sub-menu') || items[0], id: 'guide_menu_tour', say: G.menuTour || 'Let me show you the buttons here!' }];
    items.forEach(el => { const d = describe(el); steps.push({ el, id: d.id, say: d.say }); });
    const home = $('#homeBtn');
    if (home && !home.classList.contains('hidden')) steps.push({ el: home, id: 'guide_back', say: G.back || 'Tap the castle to go back home.' });
    steps.push({ el: items[0].parentElement, id: 'guide_menu_tour_end', say: G.menuTourEnd || 'Now tap the one you want!' });
    return PG.app.tour(root, steps);
  }
  const isMenu = root => !!$(SEL, root) && !$('.hub', root);
  // first visit to each menu: a short tour of its buttons (once per menu, ever); ❓ shows on every menu
  const watch = BROWSER && new MutationObserver(() => {
    const root = $('#screen'); if (!root) return;
    const menu = isMenu(root);
    const tb = $('#tourBtn'); if (tb && screen() !== 'hub') tb.classList.toggle('hidden', !menu);
    if (!menu) return;
    const st = PG.store.get(); st.toured = st.toured || {};
    const key = screen() + ':' + ($('.shelf-tab.on', root) ? $('.shelf-tab.on', root).dataset.t : '');
    if (st.toured[key] || st.settings.tour === false || document.querySelector('.tour-layer, .guide-layer')) return;
    st.toured[key] = 1; PG.store.save();
    setTimeout(() => { if (isMenu(root) && root.isConnected) screenTour(root); }, 2600); // after the menu's own welcome line
  });

  /* ---------- idle help ---------- */
  let last = Date.now(), helped = 0;
  if (BROWSER) addEventListener('pointerdown', () => { last = Date.now(); helped = 0; }, true);
  if (BROWSER) setInterval(() => {
    const root = $('#screen');
    if (!root || document.querySelector('.tour-layer, .guide-layer, #splash, .overlay')) return;
    if (helped >= 2 || Date.now() - last < 30000 || document.body.classList.contains('speaking')) return;
    if (!(isMenu(root) || $('.hub', root))) return;
    helped++; last = Date.now();
    const first = $(SEL, root); if (first) { first.classList.add('glow-hint'); setTimeout(() => first.classList.remove('glow-hint'), 4000); }
    A.say(G.idle || 'Need help? Tap a big picture to choose. Tap the speaker to hear me again.', { id: 'guide_idle' });
  }, 5000);

  PG.guide = { screenTour, confirm, close: () => open && open() };
  if (BROWSER) {
    const start = () => { const s = $('#screen'); if (s) watch.observe(s, { childList: true }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }

  PG.voiceData = PG.voiceData || {};
  PG.voiceData.guide = {
    lines: () => {
      const out = [G.pick, G.remind, G.menuTour, G.menuTourEnd, G.back, G.idle, ...Object.values(G.ask || {}), ...Object.values(G.worlds || {}), ...Object.values(G.acts || {})];
      (PG.content.list('friends.friends') || []).forEach(f => out.push(`${f.name}! Let's play ${f.title}!`));
      out.push(HUB_LINE);
      return out.filter(Boolean);
    }
  };

  /* coming back to the home screen: say what to do there too (at most every 45 seconds) */
  if (BROWSER) {
    let spoke = 0, lastHub = 0;
    const sayWrap = A.say; A.say = function () { spoke++; return sayWrap.apply(this, arguments); };
    const goWrap = PG.app.go; PG.app.go = function (name) {
      const from = PG.app.screen, r = goWrap.apply(this, arguments), n0 = spoke;
      if (name === 'hub' && from && from !== 'hub' && Date.now() - lastHub > 45000) setTimeout(() => {
        if (spoke !== n0 || PG.app.screen !== 'hub' || document.querySelector('.guide-layer, .tour-layer, .overlay')) return;
        lastHub = Date.now(); PG.app.instruct(HUB_LINE, 'guide_hub_back');
      }, 1300);
      return r;
    };
  }
})();
