/* Local save data — stickers, crowns, story progress, settings (localStorage, no tracking) */
(function () {
  const KEY = 'princessGenesis.v1';
  const defaults = () => ({
    settings: { voiceOn: true, musicVolume: 0.6, voiceRate: 0.95, voicePitch: 1.45, micMode: false, seasonal: true },
    stickers: ['genesis_wave', 'star', 'heart', 'crown'],   // starter stickers
    completed: {},                                  // activityId -> times completed
    outfit: { dress: 'lavender', crown: 'tiara' },
    studioScene: 'castle', studioItems: [],
    pet: null                                       // My Pet (js/modules/pet.js)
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
    // difficulty grows each time an activity is finished: 1 → 2 → 3
    level(id) { return Math.min(3, 1 + (data.completed[id] || 0)); },
    award() {
      const next = PG.STICKERS.find(s => !data.stickers.includes(s.id));
      if (!next) return null;
      data.stickers.push(next.id); this.save(); return next.id;
    }
  };

  // Sticker catalog: id, emoji fallback, prop key, spoken name
  PG.STICKERS = [
    { id: 'genesis_wave', e: '👸', prop: 'genesis.idle_wave', name: 'a Princess Genesis' },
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
    { id: 'moon', e: '🌙', name: 'a sleepy moon' },
    { id: 'genesis_dance', e: '💃', prop: 'genesis.dancing', name: 'a dancing Princess Genesis' },
    { id: 'teddy', e: '🧸', name: 'a teddy bear' },
    { id: 'duck', e: '🦆', name: 'a rubber duck' },
    { id: 'frog', e: '🐸', name: 'a hoppy frog' },
    { id: 'genesis_sing', e: '🎤', prop: 'genesis.singing', name: 'a singing Princess Genesis' },
    { id: 'fox', e: '🦊', name: 'a little fox' },
    { id: 'whale', e: '🐳', name: 'a happy whale' },
    { id: 'genesis_cheer', e: '🎉', prop: 'genesis.celebrate', name: 'a cheering Princess Genesis' },
    { id: 'sun', e: '☀️', name: 'a sunny sun' },
    { id: 'icecream', e: '🍦', name: 'an ice cream' },
    { id: 'snowman', e: '⛄', name: 'a jolly snowman' }, { id: 'penguin', e: '🐧', name: 'a baby penguin' }, { id: 'fish', e: '🐠', name: 'a little fish' },
    { id: 'rocket', e: '🚀', name: 'a rocket ship' }, { id: 'strawberry', e: '🍓', name: 'a strawberry' }, { id: 'polarbear', e: '🐻‍❄️', name: 'a polar bear cub' },
    { id: 'octopus', e: '🐙', name: 'an octopus' }, { id: 'planet', e: '🪐', name: 'a ringed planet' }, { id: 'cocoa', e: '☕', name: 'a cup of hot cocoa' },
    { id: 'starfish', e: '⭐', name: 'a starfish' }, { id: 'alien', e: '👽', name: 'a friendly alien' }, { id: 'donut', e: '🍩', name: 'a sprinkle donut' },
    { id: 'snowflake', e: '❄️', name: 'a sparkly snowflake' }, { id: 'turtle', e: '🐢', name: 'a sea turtle' }, { id: 'shootingstar', e: '🌠', name: 'a shooting star' },
    { id: 'cookie', e: '🍪', name: 'a cookie' }, { id: 'mittens', e: '🧤', name: 'cozy mittens' }, { id: 'seahorse', e: '🐴', name: 'a seahorse' },
    { id: 'cake', e: '🍰', name: 'a slice of cake' }, { id: 'sled', e: '🛷', name: 'a little sled' }, { id: 'crab', e: '🦀', name: 'a smiling crab' },
    { id: 'jellyfish', e: '🪼', name: 'a jellyfish' }, { id: 'winterhat', e: '🧢', name: 'a winter hat' }, { id: 'dolphin', e: '🐬', name: 'a dolphin' },
    { id: 'seashell', e: '🐚', name: 'a seashell' }, { id: 'gingerbread', e: '🏠', name: 'a gingerbread house' }
  ];
  if (!data.stickers.includes('genesis_wave')) data.stickers.unshift('genesis_wave');
  PG.level = id => PG.store.level(id);
  PG.levelBadge = id => { const l = PG.store.level(id); return `<span class="lvl" aria-hidden="true">${'👑'.repeat(l)}</span>`; };
})();
