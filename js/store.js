/* Local save data — stickers, crowns, story progress, settings (localStorage, no tracking) */
(function () {
  const KEY = 'princessGenesis.v1';
  const defaults = () => ({
    settings: { voiceOn: true, musicVolume: 0.6, voiceRate: 0.92, micMode: false },
    stickers: ['star', 'heart', 'crown'],          // starter stickers
    completed: {},                                  // activityId -> times completed
    outfit: { dress: 'lavender', crown: 'tiara' },
    studioScene: 'castle', studioItems: []
  });
  let data;
  try { data = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { data = defaults(); }
  data.settings = Object.assign(defaults().settings, data.settings);

  PG.store = {
    get: () => data,
    save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} },
    reset() { data = defaults(); this.save(); },
    complete(id) { data.completed[id] = (data.completed[id] || 0) + 1; this.save(); },
    // award the next locked sticker; returns sticker id or null
    award() {
      const next = PG.STICKERS.find(s => !data.stickers.includes(s.id));
      if (!next) return null;
      data.stickers.push(next.id); this.save(); return next.id;
    }
  };

  // Sticker catalog: id, emoji fallback, prop key, spoken name
  PG.STICKERS = [
    { id: 'star', e: '⭐', name: 'a twinkly star' },
    { id: 'heart', e: '💜', name: 'a purple heart' },
    { id: 'crown', e: '👑', name: 'a royal crown' },
    { id: 'note', e: '🎵', name: 'a music note' },
    { id: 'songbird', e: '🐦', name: 'a little songbird' },
    { id: 'bunny', e: '🐰', name: 'a bouncy bunny' },
    { id: 'butterfly', e: '🦋', name: 'a butterfly' },
    { id: 'microphone', e: '🎤', name: 'a sparkle microphone' },
    { id: 'cupcake', e: '🧁', name: 'a yummy cupcake' },
    { id: 'unicorn', e: '🦄', name: 'a unicorn' },
    { id: 'flower', e: '🌸', name: 'a pretty flower' },
    { id: 'gem', e: '💎', name: 'a shiny gem' },
    { id: 'kitty', e: '🐱', name: 'a kitty cat' },
    { id: 'owl', e: '🦉', name: 'a wise owl' },
    { id: 'cloud', e: '☁️', name: 'a fluffy cloud' },
    { id: 'wand', e: '🪄', name: 'a magic wand' },
    { id: 'rainbow', e: '🌈', name: 'a rainbow' },
    { id: 'harp', e: '🪕', name: 'a golden harp' },
    { id: 'drum', e: '🥁', name: 'a little drum' },
    { id: 'moon', e: '🌙', name: 'a sleepy moon' }
  ];
})();
