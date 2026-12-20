/* MODULE 1 — ROYAL STORYTIME: "Genesis's Enchanted Tales"
   Data-driven read-to-me stories with karaoke word highlighting, tap-to-animate surprises,
   gentle 2-way choices that change the scene, and an end-of-story feelings prompt. */
(function () {
  const { $, $$, wait } = PG.ui;
  const A = PG.audio;

  // Tappable surprise: {e: emoji, prop: manifest key, x,y (%), s: size, fx: sound, line, anim}
  const T = (e, prop, x, y, fx, line, s = 1, anim = 'wiggle') => ({ e, prop, x, y, fx, line, s, anim });

  PG.STORIES = [
    {
      id: 'story1', title: 'Princess Genesis and the Lost Songbird', cover: '🐦', color: 'var(--lav)',
      pages: [
        { scene: 'castle', pose: 'idle_wave', text: 'Once upon a time, Princess Genesis woke up in her sunny castle. She stretched up high and sang, la la la!',
          taps: [T('☀️', null, 82, 14, 'chime', 'Good morning, sunshine!', 1.3, 'spin'), T('🌷', 'flower', 14, 74, 'sparkle', 'A pretty flower!'), T('🐱', 'kitty', 80, 72, 'giggle', 'Meow! Good morning, Princess!')] },
        { scene: 'castle', pose: 'thinking', choice: { q: 'Today is a special day! Should Princess Genesis wear the sunny yellow gown, or the starry blue gown?', key: 'dress',
            opts: [{ v: 'yellow', icon: '🌞', color: '#FFE08A', say: 'The sunny yellow gown! So bright and happy!' }, { v: 'blue', icon: '✨', color: '#86BDE6', say: 'The starry blue gown! It twinkles like the night sky!' }] },
          text: 'Today is a special day! Which gown should Princess Genesis wear?', taps: [T('👑', 'crown', 16, 20, 'chime', 'A shiny crown!')] },
        { scene: 'garden', pose: 'thinking', text: 'In the garden, Genesis heard a tiny sound. Tweet... tweet... It was a little songbird. She lost her song!',
          taps: [T('🐦', 'songbird', 76, 40, 'tweet', 'Tweet... I lost my song...', 1.3, 'hop'), T('🦋', 'butterfly', 20, 24, 'sparkle', 'Flutter flutter!'), T('🌸', 'flower', 86, 76, 'chime', 'Sniff sniff! It smells sweet!')] },
        { scene: 'forest', pose: 'idle_wave', text: '"Do not worry, little bird," said Genesis. "I will help you find your song!" They followed the sparkly music notes.',
          taps: [T('🎵', 'note', 22, 22, 'notes', 'Ding! Ding! Ding!'), T('🎶', 'note', 78, 18, 'notes', 'Follow the music!'), T('🦉', 'owl', 84, 52, 'hoot', 'Hoo hoo! This way, Princess!'), T('🐰', 'bunny', 14, 74, 'giggle', 'Hop hop hop!')] },
        { scene: 'forest', pose: 'thinking', choice: { q: 'The songbird is shy. Should Genesis sing loud like a lion, or soft like a lullaby?', key: 'voice',
            opts: [{ v: 'loud', icon: '🦁', color: '#FFC9A8', say: 'Loud like a lion! Roar-la-la!', fx: 'loud' }, { v: 'soft', icon: '🌙', color: '#C9B6F2', say: 'Soft like a lullaby. Shhh, la la la.', fx: 'soft' }] },
          text: 'How should Genesis sing to the shy songbird?', taps: [T('🐦', 'songbird', 78, 44, 'tweet', 'Tweet?', 1.1, 'hop')] },
        { scene: 'stage', pose: 'singing', text: st => st.voice === 'loud' ? 'Genesis sang LOUD like a brave lion! The songbird flapped her wings... and she sang too! Tweet tweet tweee!' : 'Genesis sang soft like a lullaby. The songbird listened... and she sang too! Tweet tweet tweee!',
          taps: [T('🐦', 'songbird', 76, 30, 'tweet', 'Tweet tweet tweee! I found my song!', 1.3, 'hop'), T('🎤', 'microphone', 20, 30, 'notes', 'La la laaa!'), T('⭐', 'star', 86, 76, 'chime', 'Twinkle twinkle!')] },
        { scene: 'garden', pose: 'hug', text: 'All the forest friends came to dance! The songbird found her song, because Princess Genesis was kind and brave.',
          taps: [T('🐰', 'bunny', 14, 70, 'giggle', 'Dance, dance!'), T('🦉', 'owl', 84, 26, 'hoot', 'Hooray, hooray!'), T('🐦', 'songbird', 80, 64, 'tweet', 'Thank you, Princess Genesis!', 1.2, 'hop'), T('🦋', 'butterfly', 18, 22, 'sparkle', 'Twirl, twirl!')] },
        { scene: 'castle', pose: 'celebrate', feelings: true, text: 'How did Genesis feel when she helped her friend?' }
      ]
    },
    {
      id: 'story2', title: "Genesis's Starlight Tea Party", cover: '🫖', color: 'var(--sky)',
      pages: [
        { scene: 'tea', pose: 'idle_wave', text: 'When the stars came out, Princess Genesis made a starlight tea party for her friends!',
          taps: [T('🌙', null, 82, 14, 'chime', 'Hello, moon!', 1.3, 'spin'), T('⭐', 'star', 18, 16, 'sparkle', 'Twinkle!'), T('🫖', null, 82, 72, 'pour', 'Pour, pour, pour!')] },
        { scene: 'tea', pose: 'thinking', choice: { q: 'What should Genesis serve? Yummy cupcakes, or juicy strawberries?', key: 'snack',
            opts: [{ v: 'cupcake', icon: '🧁', color: '#F9C6D8', say: 'Cupcakes! With sprinkles on top!' }, { v: 'berry', icon: '🍓', color: '#FFC9A8', say: 'Strawberries! Red and sweet!' }] },
          text: 'What should Genesis serve at the party?', taps: [T('🐰', 'bunny', 14, 72, 'giggle', 'I am hungry!')] },
        { scene: 'tea', pose: 'reading', text: st => `Bunny came. Kitty came. Owl came too! Genesis shared the ${st.snack === 'berry' ? 'strawberries' : 'cupcakes'} with everyone. Sharing is caring!`,
          taps: [T('🐰', 'bunny', 14, 72, 'giggle', 'Thank you!'), T('🐱', 'kitty', 84, 72, 'giggle', 'Meow, yummy!'), T('🦉', 'owl', 82, 22, 'hoot', 'Hoo! Delicious!'), T(st => st.snack === 'berry' ? '🍓' : '🧁', null, 50, 82, 'pop', 'Num num num!')] },
        { scene: 'stage', pose: 'singing', text: 'Then they sang a starlight song together. Twinkle, twinkle, little star!',
          taps: [T('⭐', 'star', 20, 18, 'twinkle', 'Twinkle, twinkle!'), T('🌟', 'star', 80, 20, 'twinkle', 'Little star!')] },
        { scene: 'tea', pose: 'celebrate', feelings: true, text: 'How did Genesis feel when she shared with her friends?' }
      ]
    },
    {
      id: 'story3', title: 'Princess Genesis Finds Her Singing Voice', cover: '🎤', color: 'var(--peach)',
      pages: [
        { scene: 'stage', pose: 'thinking', text: 'The royal music show was today! But Princess Genesis felt a little bit nervous. Her tummy felt wiggly.',
          taps: [T('🎤', 'microphone', 80, 30, 'notes', 'Testing, one, two!'), T('🦋', 'butterfly', 18, 24, 'sparkle', 'Butterflies in my tummy!')] },
        { scene: 'garden', pose: 'idle_wave', text: 'Owl said, "Take a big breath, Princess. Smell the flower... and blow out the candle." Genesis took a big, slow breath.',
          taps: [T('🌸', 'flower', 18, 70, 'breathe', 'Smell the flower... mmmm.'), T('🕯️', null, 82, 70, 'whoosh', 'Blow out the candle... whoooo.'), T('🦉', 'owl', 82, 22, 'hoot', 'You can do it!')] },
        { scene: 'stage', pose: 'thinking', choice: { q: 'What should Genesis sing at the show? A happy bouncy song, or a sweet sleepy song?', key: 'song',
            opts: [{ v: 'bouncy', icon: '🎈', color: '#FFE08A', say: 'A happy bouncy song! Boing boing!' }, { v: 'sleepy', icon: '🌙', color: '#C9B6F2', say: 'A sweet sleepy song. So gentle!' }] },
          text: 'What kind of song should Genesis sing?', taps: [] },
        { scene: 'stage', pose: 'singing', text: st => `Genesis stood on the big stage and sang her ${st.song === 'sleepy' ? 'sweet sleepy' : 'happy bouncy'} song. Her voice was beautiful! Everyone clapped!`,
          taps: [T('👏', null, 18, 26, 'clap', 'Clap clap clap!'), T('🌟', 'star', 82, 20, 'twinkle', 'You are a star!'), T('🐰', 'bunny', 14, 74, 'giggle', 'Hooray!'), T('🐱', 'kitty', 86, 74, 'giggle', 'Encore!')] },
        { scene: 'stage', pose: 'celebrate', feelings: true, text: 'How did Genesis feel when she sang on the big stage?' }
      ]
    }

    ,{
      id: 'story4', title: 'Princess Genesis and the Rainbow Bridge', cover: '🌈', color: 'var(--mint)',
      pages: [
        { scene: 'rainbow', pose: 'idle_wave', text: 'After the rain, Princess Genesis looked up at the sky. The rainbow bridge was there, but all of its colors were gone!',
          taps: [T('☁️', 'cloud', 18, 18, 'sparkle', 'Drip, drop! The rain is all done!'), T('☀️', null, 82, 14, 'chime', 'Peekaboo, sunshine!', 1.3, 'spin')] },
        { scene: 'rainbow', pose: 'thinking', find: { q: 'Let us find the colors to fix the bridge! First, red. Tap the red strawberry!', opts: [{ e: '🍓', ok: true, n: 'strawberry' }, { e: '🫐', n: 'blueberry' }, { e: '🍌', n: 'banana' }], yes: 'Red! The bridge is getting its red stripe back!', hint: 'That one is not red. Look for the red strawberry!' },
          text: 'Find red!' },
        { scene: 'rainbow', pose: 'thinking', find: { q: 'Next, yellow! Tap the yellow sunflower!', opts: [{ e: '🌻', ok: true, n: 'sunflower' }, { e: '🍀', n: 'clover' }, { e: '🍇', n: 'grapes' }], yes: 'Yellow! Bright like the sun!', hint: 'Hmm, that is not yellow. Find the yellow sunflower!' },
          text: 'Find yellow!' },
        { scene: 'rainbow', pose: 'thinking', find: { q: 'Now blue! Tap the blue whale!', opts: [{ e: '🐳', ok: true, n: 'whale' }, { e: '🦊', n: 'fox' }, { e: '🐸', n: 'frog' }], yes: 'Blue! Splash splash!', hint: 'Ooh, that one is not blue. Find the big blue whale!' },
          text: 'Find blue!' },
        { scene: 'rainbow', pose: 'celebrate', text: 'Sparkle, sparkle! Red, orange, yellow, green, blue, and purple! The rainbow bridge was beautiful again!',
          taps: [T('🌈', 'rainbow', 50, 18, 'twinkle', 'Thank you, Princess Genesis!', 1.6, 'spin'), T('🦄', 'unicorn', 84, 66, 'giggle', 'Neigh! Hooray!')] },
        { scene: 'rainbow', pose: 'thinking', choice: { q: 'How should Genesis cross the rainbow bridge? Walk with tiny steps, or slide down? Wheee!', key: 'way',
            opts: [{ v: 'walk', icon: '👣', color: '#B6EBD3', say: 'Tiptoe, tiptoe, one step at a time!' }, { v: 'slide', icon: '🛝', color: '#FFE08A', say: 'Wheeeee! Slide all the way down!' }] },
          text: 'How should Genesis cross the bridge?' },
        { scene: 'garden', pose: 'dancing', text: st => st.way === 'slide' ? 'Wheee! Genesis slid down the rainbow and landed in a pile of soft flowers. Everyone laughed and clapped!' : 'Tiptoe, tiptoe! Genesis walked across the rainbow and waved to all her friends below!',
          taps: [T('🐰', 'bunny', 14, 70, 'giggle', 'Again! Again!'), T('🦋', 'butterfly', 82, 24, 'sparkle', 'So many colors!')] },
        { scene: 'rainbow', pose: 'celebrate', feelings: true, text: 'How did Genesis feel when the rainbow came back?' }
      ]
    },
    {
      id: 'story5', title: 'Genesis and the Missing Crown', cover: '👑', color: 'var(--butter)',
      pages: [
        { scene: 'castle', pose: 'detective', text: 'Oh no! Princess Genesis woke up, and her sparkly tiara was gone! Where could it be? Let us be detectives!',
          taps: [T('🔍', null, 82, 22, 'sparkle', 'Let us look for clues!', 1.2, 'spin'), T('🐱', 'kitty', 16, 72, 'giggle', 'Meow? Hee hee!')] },
        { scene: 'castle', pose: 'detective', find: { q: 'Genesis found sparkly footprints! They were shaped like stars. Tap the star!', opts: [{ e: '🔺', n: 'triangle' }, { e: '⭐', ok: true, n: 'star' }, { e: '🟦', n: 'square' }], yes: 'A star! Let us follow the star footprints!', hint: 'That is not a star. Find the pointy twinkly star!' },
          text: 'Find the star footprint!' },
        { scene: 'garden', pose: 'idle_wave', text: 'The star footprints went to the garden. "Bunny, have you seen my tiara?" asked Genesis. "Hop hop! Look by the flowers!"',
          taps: [T('🐰', 'bunny', 80, 66, 'giggle', 'Hop, hop! Look by the flowers!', 1.2, 'hop'), T('🌷', 'flower', 16, 72, 'chime', 'Not here!')] },
        { scene: 'garden', pose: 'thinking', find: { q: 'Which flower has the sparkle? Tap the flower with the twinkle!', opts: [{ e: '🌷', n: 'tulip' }, { e: '🌻', n: 'sunflower' }, { e: '🌸', ok: true, n: 'flower', badge: '✨' }], yes: 'Peek! Behind the pink flower was... Kitty! Wearing the tiara!', hint: 'Look for the flower with the little sparkle!' },
          text: 'Find the sparkly flower!' },
        { scene: 'garden', pose: 'thinking', choice: { q: 'Kitty was playing dress up! Should Genesis take turns with the tiara, or make Kitty a flower crown?', key: 'share',
            opts: [{ v: 'turns', icon: '🤝', color: '#C9B6F2', say: 'Taking turns! First Kitty, then Genesis!' }, { v: 'make', icon: '🌼', color: '#FFE08A', say: 'A flower crown for Kitty! What a kind idea!' }] },
          text: 'What should Genesis do?' },
        { scene: 'castle', pose: 'hug', text: st => st.share === 'make' ? 'Genesis made the prettiest flower crown for Kitty. Now they both looked like royal princesses!' : 'Genesis and Kitty took turns wearing the tiara. Taking turns makes playing even more fun!',
          taps: [T('🐱', 'kitty', 80, 68, 'giggle', 'Thank you, Princess! Purrrr!', 1.2, 'hop'), T('👑', 'crown', 18, 22, 'chime', 'Sparkle sparkle!')] },
        { scene: 'castle', pose: 'celebrate', feelings: true, text: 'How did Genesis feel when she shared with Kitty?' }
      ]
    },
    {
      id: 'story6', title: 'Princess Genesis and the Sleepy Moon', cover: '🌙', color: 'var(--lav)',
      pages: [
        { scene: 'bedroom', pose: 'idle_wave', text: 'The stars were twinkling over the castle. Yawn! It was almost bedtime for Princess Genesis.',
          taps: [T('🌙', 'moon', 80, 16, 'chime', 'Goodnight, little princess!', 1.3, 'spin'), T('🦉', 'owl', 18, 22, 'hoot', 'Hoo hoo, sleepy time!')] },
        { scene: 'bedroom', pose: 'thinking', choice: { q: 'First, bath time! Should Genesis play with the rubber duck, or the bubbly bubbles?', key: 'bath',
            opts: [{ v: 'duck', icon: '🦆', color: '#FFE08A', say: 'Quack quack! The rubber duck!' }, { v: 'bubbles', icon: '🫧', color: '#A9D6F5', say: 'Pop pop pop! Bubbly bubbles!' }] },
          text: 'Bath time!' },
        { scene: 'bedroom', pose: 'celebrate', text: st => (st.bath === 'duck' ? 'Splish splash, quack quack! ' : 'Pop, pop, pop went the bubbles! ') + 'Next, Genesis brushed her teeth. Top teeth, bottom teeth, brush brush brush!',
          taps: [T('🪥', null, 80, 30, 'brush', 'Brush, brush, brush! Sparkly clean!', 1.2, 'wiggle'), T(st => st.bath === 'duck' ? '🦆' : '🫧', 'duck', 18, 70, 'pop', 'Splish splash!')] },
        { scene: 'bedroom', pose: 'thinking', choice: { q: 'Which pajamas should Genesis wear? Twinkly stars, or little hearts?', key: 'pj',
            opts: [{ v: 'stars', icon: '🌟', color: '#C9B6F2', say: 'Twinkly star pajamas!' }, { v: 'hearts', icon: '💜', color: '#F9C6D8', say: 'Little heart pajamas!' }] },
          text: 'Pick the pajamas!' },
        { scene: 'bedroom', pose: 'reading', text: st => `In her cozy ${st.pj === 'hearts' ? 'heart' : 'star'} pajamas, Genesis picked a bedtime book and snuggled her teddy bear.`,
          taps: [T('🧸', 'teddy', 18, 70, 'giggle', 'Snuggle, snuggle!', 1.2, 'hop'), T('📖', null, 82, 30, 'pour', 'Once upon a time...')] },
        { scene: 'bedroom', pose: 'singing', text: 'Then she sang a soft lullaby. Goodnight moon. Goodnight stars. Goodnight castle. Goodnight, everyone.',
          taps: [T('🌙', 'moon', 80, 16, 'lullaby', 'Goodnight, Genesis.', 1.3), T('⭐', 'star', 20, 20, 'twinkle', 'Twinkle, twinkle.')] },
        { scene: 'bedroom', pose: 'sleepy', feelings: [{ v: 'cozy', icon: '🧸', say: 'Cozy! Warm and snuggly!' }, { v: 'sleepy', icon: '😴', say: 'Sleepy! Time to close our eyes!' }, { v: 'happy', icon: '😊', say: 'Happy! What a lovely day!' }],
          text: 'How does Genesis feel at bedtime?' }
      ]
    }
  ];

  const SCENE_CLASS = { castle: 'scene-castle', garden: 'scene-garden', forest: 'scene-forest', stage: 'scene-stage', tea: 'scene-tea', rainbow: 'scene-rainbow', bedroom: 'scene-tea' };
  const SCENE_ASSET = { castle: 'castle_hub', garden: 'garden', forest: 'forest', stage: 'stage', tea: 'tea_party', rainbow: 'rainbow', bedroom: 'bedroom' };
  const SCENE_DECOR = {
    castle: ['🏰', '☁️', '🌈'], garden: ['🌼', '🌿', '🍄', '🌷'], forest: ['🌳', '🌲', '🍄', '🌳'],
    stage: ['✨', '💫', '✨', '🎀'], tea: ['🌙', '✨', '⭐', '🕯️'], rainbow: ['🌈', '☁️', '🌼', '☁️'], bedroom: ['✨', '⭐', '🛏️', '💤']
  };

  let state = {}, story = null, pageIdx = 0, alive = true;

  function fx(name) {
    switch (name) {
      case 'tweet': return A.tweet();
      case 'chime': return A.chime();
      case 'sparkle': return A.sparkle();
      case 'giggle': return A.giggle();
      case 'notes': return ['C6', 'E6', 'G6'].forEach((n, i) => A.xylo(n, i * 0.15, 0.25));
      case 'hoot': return ['G4', 'E4'].forEach((n, i) => A.harp(n, i * 0.3, 0.3));
      case 'pop': return A.pop();
      case 'pour': return ['C6', 'B5', 'A5', 'G5', 'F5'].forEach((n, i) => A.xylo(n, i * 0.08, 0.15));
      case 'twinkle': return ['C5', 'C5', 'G5', 'G5', 'A5', 'A5', 'G5'].forEach((n, i) => A.xylo(n, i * 0.22, 0.22));
      case 'clap': return [0, .25, .5].forEach(w => A.clap(w));
      case 'whoosh': return A.whoosh();
      case 'breathe': return ['C4', 'E4', 'G4', 'C5'].forEach((n, i) => A.harp(n, i * 0.25, 0.18));
      case 'brush': return [0, .12, .24, .36].forEach(w => A.tamb(w, 0.12));
      case 'lullaby': return A.playMelody([['E5', 1], ['D5', 1], ['C5', 2], ['G4', 2]], { bpm: 70, inst: 'harp', drums: false });
      case 'loud': return A.playMelody([['C5', .5], ['E5', .5], ['G5', .5], ['C6', 1.5]], { bpm: 150 });
      case 'soft': return A.playMelody([['G4', 1], ['E4', 1], ['G4', 1], ['C4', 2]], { bpm: 80, inst: 'harp', drums: false });
    }
  }

  PG.modules.story = {
    render(root) { alive = true; shelf(root); },
    leave() { alive = false; }
  };

  function shelf(root) {
    root.setAttribute('style', PG.sceneBg('library'));
    root.classList.add('scene-library');
    root.innerHTML = `<div class="shelf">
      <div class="shelf-hero">${PG.char('reading', { cls: 'genesis-lg bob' })}</div>
      <div class="book-row">${PG.STORIES.map((s, i) => `<button class="book-btn" data-i="${i}" style="--c:${s.color}" aria-label="${s.title}">
        <span class="book-cover">${s.cover}</span><span class="book-crown">👑</span>${PG.store.get().completed[s.id] ? '<span class="book-star">⭐</span>' : ''}
        <span class="book-title">${s.title}</span></button>`).join('')}</div></div>`;
    $$('.book-btn', root).forEach(b => b.onclick = () => {
      A.sparkle(); PG.burst(b);
      story = PG.STORIES[+b.dataset.i]; state = {}; pageIdx = 0;
      A.say(story.title + '!', { id: story.id + '_title' }).then(() => alive && renderPage(root));
    });
    PG.app.instruct('Welcome to the royal library! Pick a storybook, and I will read it to you!', 'story_shelf');
  }

  function wordsHTML(text) {
    let html = '', i = 0;
    text.replace(/(\S+)(\s*)/g, (m, w, sp, idx) => { html += `<span class="w" data-i="${idx}" data-e="${idx + w.length}">${w}</span>${sp}`; });
    return html;
  }

  async function renderPage(root) {
    const p = story.pages[pageIdx];
    const text = p.choice ? p.choice.q : p.find ? p.find.q : (typeof p.text === 'function' ? p.text(state) : p.text);
    const lineId = `${story.id}_p${pageIdx + 1}`;
    root.className = 'screen screen-story ' + (SCENE_CLASS[p.scene] || '');
    root.setAttribute('style', PG.sceneBg(SCENE_ASSET[p.scene]));
    const decor = (SCENE_DECOR[p.scene] || []).map((d, i) => `<span class="decor d${i}">${d}</span>`).join('');
    const taps = (p.taps || []).map((t, i) => {
      const e = typeof t.e === 'function' ? t.e(state) : t.e;
      return `<button class="tap-thing" data-t="${i}" style="left:${t.x}%;top:${t.y}%;--s:${t.s}" aria-label="surprise">${t.prop ? PG.prop(t.prop, e) : `<span class="emoji">${e}</span>`}</button>`;
    }).join('');
    root.innerHTML = `
      <div class="story-stage">
        ${decor}
        ${taps}
        <div class="story-hero">${PG.char(p.pose, { cls: 'genesis-lg bob tappable', dress: state.dress })}</div>
      </div>
      <div class="story-text"><p class="karaoke">${wordsHTML(text)}</p></div>
      <div class="story-choices"></div>
      <div class="page-dots">${story.pages.map((_, i) => `<span class="${i === pageIdx ? 'on' : i < pageIdx ? 'done' : ''}"></span>`).join('')}</div>
      <button class="nav-arrow next hidden" aria-label="Next page">➜</button>`;

    // surprises
    $$('.tap-thing', root).forEach(b => b.onclick = () => {
      const t = p.taps[+b.dataset.t]; fx(t.fx); PG.burst(b, 8);
      b.classList.remove(t.anim); void b.offsetWidth; b.classList.add(t.anim);
      A.say(t.line, { queue: false });
    });
    $('.story-hero', root).onclick = () => {
      const g = $('.genesis', root); g.classList.remove('wiggle'); void g.offsetWidth; g.classList.add('wiggle');
      A.giggle(); PG.burst(g, 10); A.say(PG.ui.pick(['Hee hee!', 'La la la!', 'I love stories!', 'Tee hee, that tickles!']));
    };

    PG.app.setInstruction(text, lineId);
    await narrate(root, text, lineId);
    if (!alive) return;

    if (p.choice) return showChoice(root, p);
    if (p.find) return showFind(root, p);
    if (p.feelings) return showFeelings(root);
    showNext(root);
  }

  function narrate(root, text, id) {
    const spans = $$('.karaoke .w', root);
    return A.say(text, {
      id, onWord(ci) {
        spans.forEach(s => { const a = +s.dataset.i, b = +s.dataset.e; s.classList.toggle('lit', ci >= a && ci <= b); if (b < ci) s.classList.add('read'); });
      }
    }).then(() => spans.forEach(s => { s.classList.remove('lit'); s.classList.add('read'); }));
  }

  function showNext(root) {
    const n = $('.nav-arrow.next', root); n.classList.remove('hidden');
    n.onclick = () => { A.whoosh(); pageIdx++; renderPage(root); };
    PG.app.setInstruction('Tap the big arrow to turn the page!', 'story_turn');
    setTimeout(() => alive && n.isConnected && A.say('Tap the arrow to turn the page!', { id: 'story_turn' }), 600);
  }

  async function showChoice(root, p) {
    const c = p.choice; const box = $('.story-choices', root);
    box.innerHTML = c.opts.map(o => `<button class="choice-btn pop-in" data-v="${o.v}" style="--c:${o.color}" aria-label="${o.v}">${o.icon}</button>`).join('');
    PG.app.setInstruction(c.q + ' Tap one!', `${story.id}_p${pageIdx + 1}`);
    $$('.choice-btn', box).forEach(b => b.onclick = async () => {
      const o = c.opts.find(x => x.v === b.dataset.v); state[c.key] = o.v;
      $$('.choice-btn', box).forEach(x => x.disabled = true); b.classList.add('chosen');
      A.sparkle(); PG.burst(b, 14); if (o.fx) fx(o.fx);
      PG.setPose($('.story-hero', root), c.key === 'dress' ? 'dancing' : 'celebrate', { dress: state.dress, cls: 'genesis-lg bob' });
      await A.say(o.say);
      if (!alive) return;
      pageIdx++; renderPage(root);
    });
  }

  function showFind(root, p) {
    const f = p.find, box = $('.story-choices', root);
    box.innerHTML = f.opts.map((o, i) => `<button class="choice-btn find pop-in" data-i="${i}" aria-label="${o.n}">${o.e}${o.badge ? `<span class="find-badge">${o.badge}</span>` : ''}</button>`).join('');
    const tries = PG.ui.tries(); const btns = $$('.choice-btn', box); const right = btns[f.opts.findIndex(o => o.ok)];
    PG.app.setInstruction(f.q, `${story.id}_p${pageIdx + 1}`);
    btns.forEach(b => b.onclick = async () => {
      const o = f.opts[+b.dataset.i];
      if (!o.ok) { tries.miss(b, f.hint, right); return; }
      btns.forEach(x => x.disabled = true); b.classList.add('chosen'); PG.burst(b, 16); A.chime();
      PG.setPose($('.story-hero', root), 'celebrate', { dress: state.dress, cls: 'genesis-lg bob' });
      await A.say(f.yes);
      if (!alive) return;
      pageIdx++; renderPage(root);
    });
  }

  async function showFeelings(root) {
    const box = $('.story-choices', root);
    const pg = story.pages[pageIdx];
    const F = Array.isArray(pg.feelings) ? pg.feelings : [{ v: 'happy', icon: '😊', say: 'Happy! Genesis felt so happy!' }, { v: 'kind', icon: '💜', say: 'Kind! Genesis has a kind heart!' }, { v: 'proud', icon: '🌟', say: 'Proud! Genesis felt proud of herself!' }];
    box.innerHTML = F.map(o => `<button class="choice-btn feel pop-in" data-v="${o.v}" aria-label="${o.v}">${o.icon}</button>`).join('');
    const ask = 'Was she ' + F.map(f => f.v).join('? ') + '? Tap a feeling!';
    PG.app.setInstruction(ask, `${story.id}_feelings`);
    await A.say(ask, { id: `${story.id}_feelings` });
    $$('.choice-btn', box).forEach(b => b.onclick = async () => {
      const o = F.find(x => x.v === b.dataset.v); $$('.choice-btn', box).forEach(x => x.disabled = true);
      b.classList.add('chosen'); PG.burst(b, 16); A.chime();
      await A.say(o.say + ' Every feeling is a good one to share. The end!');
      if (!alive) return;
      await PG.ui.celebrate(story.id, { line: 'What a wonderful story!' });
      if (alive) shelf(root);
    });
  }
})();
