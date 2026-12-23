/* CONTENT DATABASE — stories and game content live in data/*.json, not in the code.
   data/stories.json  { scenes: {key: {asset, cls, decor}}, stories: [ ...story ] }
   data/pets.json     { species, foods, tasks, lines }   (My Pet)
   data/friends.json  { friends, opposites, bubbles, sounds, body, puzzles, sizes, feelings, missing, weather }  (Friends Village)
   data/games.json    { phonics, easyLetters, words3, words4, count: {things, colors, pairs, third, memory}, decor }
   data/heroes.json   { shelf, stories: [ ...true stories ] }   (Storytime "Amazing Women" shelf)
   data/studio.json   { stickers, backdrops, crowns, patterns }   (rewards + Creation Castle)
   data/music.json    { stage: [ ...song ] }   (Sing-Along Stage)
   data/coloring.json { pages: [ {id, name, icon, file?} ] }   (Coloring Castle)
   Modules ask for a list or map by path (PG.content.list('games.words3')) when they load; boot calls
   PG.content.load(), which fills those same arrays/objects in place before any screen renders.
   To add content, edit the JSON — no code changes needed.

   Story text and tap pictures can change with an earlier choice:
     "text": { "if": "snack", "berry": "...strawberries...", "cupcake": "...cupcakes..." }   ("*" = default)
   Story taps can be written as arrays: [emoji, propKey, x%, y%, sound, spokenLine, size?, anim?] */
(function () {
  const lists = {}, maps = {}, hooks = [];
  const at = (db, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), db);

  // resolve a value that may depend on choices made earlier in a story
  PG.txt = (v, st = {}) => {
    if (typeof v === 'function') return v(st);
    if (v && typeof v === 'object' && !Array.isArray(v) && 'if' in v) return v[st[v.if]] ?? v['*'] ?? null;
    return v;
  };

  const TAP = t => Array.isArray(t) ? { e: t[0], prop: t[1], x: t[2], y: t[3], fx: t[4], line: t[5], s: t[6] || 1, anim: t[7] || 'wiggle' } : t;
  const NORMALIZE = {
    'stories.stories': s => ({ ...s, pages: s.pages.map(p => p.taps ? { ...p, taps: p.taps.map(TAP) } : p) }),
    'heroes.stories': s => ({ ...s, pages: s.pages.map(p => p.taps ? { ...p, taps: p.taps.map(TAP) } : p) })
  };

  PG.content = {
    FILES: ['learn', 'stories', 'heroes', 'games', 'pets', 'friends', 'studio', 'music', 'coloring', 'workout', 'maker', 'glam', 'guide'],
    list(path) { return lists[path] || (lists[path] = []); },
    map(path) { return maps[path] || (maps[path] = {}); },
    apply(db) {
      for (const [p, arr] of Object.entries(lists)) {
        const v = at(db, p); if (!Array.isArray(v)) continue;
        arr.splice(0, arr.length, ...(NORMALIZE[p] ? v.map(NORMALIZE[p]) : v));
      }
      for (const [p, obj] of Object.entries(maps)) {
        const v = at(db, p); if (v && typeof v === 'object') { Object.keys(obj).forEach(k => delete obj[k]); Object.assign(obj, v); }
      }
      PG.DB = db;
      hooks.forEach(fn => { try { fn(db); } catch (e) { console.warn('content hook', e); } });
    },
    // run fn after every load (for values derived from the data, e.g. crown keys)
    ready(fn) { hooks.push(fn); if (PG.DB) fn(PG.DB); },
    async load() {
      const files = {}, db = {};
      PG.content.FILES.forEach(k => { files[k] = `data/${k}.json`; });
      await Promise.all(Object.entries(files).map(async ([k, f]) => {
        try { const r = await fetch(f); if (r.ok) db[k] = await r.json(); } catch (e) { console.warn('content: could not load', f, e); }
      }));
      this.apply(db);
      return db;
    }
  };
})();
