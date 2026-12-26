#!/usr/bin/env node
/* Builds assets/audio/voice/lines.json: every line the app can speak, each with its voice key.
   Used by the in-app Voice Studio (record lines) and by tools/gemini_voice.py (generate a voice pack).
   Run:  node tools/build_voice_lines.js */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
global.window = global; global.PG = { modules: {} };
global.document = { addEventListener() {} };
global.localStorage = { getItem() { return null; }, setItem() {} };
['js/assetManifest.js', 'js/content.js', 'js/store.js', 'js/audio.js', 'js/looks.js', 'js/genesis.js', 'js/ui.js', 'js/sprites.js', 'js/app.js', 'js/guide.js',
  'js/modules/story.js', 'js/modules/stage.js', 'js/modules/abc.js', 'js/modules/games2.js', 'js/modules/learn.js', 'js/modules/count.js', 'js/modules/studio.js', 'js/modules/pet.js', 'js/modules/village.js', 'js/modules/workout.js', 'js/modules/chill.js', 'js/modules/maker.js', 'js/modules/piano.js', 'js/modules/glam.js', 'js/modules/coloring.js']
  .forEach(f => require(path.join(ROOT, f)));
// fill the modules from the content database (data/*.json), as the app does at boot
const DBF = {}; PG.content.FILES.forEach(k => { DBF[k] = JSON.parse(fs.readFileSync(path.join(ROOT, `data/${k}.json`))); });
PG.content.apply(DBF);

const lines = new Map();
const add = (g, t) => { t = String(t).trim(); if (!t || !/[A-Za-z0-9]/.test(t)) return;  /* skip emoji-only lines */ const k = PG.voiceKey(t); if (!lines.has(k)) lines.set(k, { k, t, g }); };

// 1) every literal string the code passes to say / instruct / pick([...]) / celebrate line:
const literal = /(?:say|instruct|setInstruction|instr =)\(?\s*(['"])((?:\\.|(?!\1).)*?)\1/g, picks = /pick\(\[([^\]]+)\]\)/g, celeb = /line:\s*(['"])((?:\\.|(?!\1).)*?)\1/g;
const groupOf = f => /story/.test(f) ? 'Stories' : /stage/.test(f) ? 'Songs' : /abc/.test(f) ? 'Letters' : /count/.test(f) ? 'Counting & sorting' : /studio|coloring/.test(f) ? 'Studio & coloring' : 'Home & rewards';
for (const f of ['js/app.js', 'js/ui.js', ...fs.readdirSync(path.join(ROOT, 'js/modules')).map(x => 'js/modules/' + x)]) {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8'), g = groupOf(f);
  for (const m of src.matchAll(literal)) if (!m[2].includes('${')) add(g, m[2].replace(/\\'/g, "'"));
  for (const m of src.matchAll(picks)) for (const s of m[1].matchAll(/(['"])((?:\\.|(?!\1).)*?)\1/g)) add(g, s[2].replace(/\\'/g, "'"));
  for (const m of src.matchAll(celeb)) add('Home & rewards', m[2].replace(/\\'/g, "'"));
}

// 2) home + rewards
PG.voiceData.app.WORLDS.forEach(w => add('Home & rewards', w.say));
add('Home & rewards', "Hi! I'm Princess Genesis! Welcome to my magic castle! Tap a sparkly picture to play with me!");
PG.voiceData.guide.lines().forEach(t => add('Home & rewards', t));
PG.voiceData.games2.lines().forEach(t => add('Counting & sorting', t));
PG.voiceData.workout.lines().forEach(t => add('Home & rewards', t));
PG.voiceData.chill.ACTS.forEach(a => add('Home & rewards', a.say)); PG.voiceData.chill.extra.forEach(t => add('Home & rewards', t));
PG.voiceData.maker.lines().forEach(t => add('Songs', t));
PG.voiceData.piano.lines().forEach(t => add('Songs', t));
PG.voiceData.glam.lines().forEach(t => add('Studio & coloring', t));
PG.voiceData.app.TOUR.forEach(t => { add('Home & rewards', t.say); if (t.noPet) add('Home & rewards', t.noPet.say); });
add('Home & rewards', 'Hooray! You did it, Princess Genesis!');
add('Home & rewards', 'You are a superstar!');
['Flutter, flutter! Hello, butterfly!', 'Tweet tweet! I love to sing with you!', 'Hop, hop, hop! Hee hee!'].forEach(t => add('Home & rewards', t));
for (let n = 1; n <= PG.STICKERS.length; n++) add('Home & rewards', `You have ${n} stickers! Let's play with them!`);
PG.STICKERS.forEach(s => { add('Home & rewards', `You earned ${s.name} sticker!`); add('Home & rewards', `You earned ${s.name} sticker! Tap the castle to keep playing!`); });
add('Home & rewards', 'You are a superstar! Tap the castle to keep playing!');
add('Stories', 'Tap the big arrow to turn the page!');

// 3) stories
add('Stories', 'Amazing Women! True stories!'); add('Stories', 'Fairy tales!');
add('Stories', (PG.DB.heroes.shelf || {}).intro || '');
[...PG.STORIES, ...PG.HEROES].forEach(s => {
  add('Stories', s.title + '!');
  const keys = {}; s.pages.forEach(p => { if (p.choice) keys[p.choice.key] = p.choice.opts.map(o => o.v); });
  let combos = [{}]; Object.entries(keys).forEach(([k, vs]) => { combos = combos.flatMap(c => vs.map(v => ({ ...c, [k]: v }))); });
  s.pages.forEach(p => {
    if (p.choice) { add('Stories', p.choice.q); add('Stories', p.choice.q + ' Tap one!'); p.choice.opts.forEach(o => add('Stories', o.say)); }
    else if (p.find) { add('Stories', p.find.q); add('Stories', p.find.yes); add('Stories', p.find.hint); }
    else if (typeof p.text !== 'string') combos.forEach(c => add('Stories', PG.txt(p.text, c)));
    else add('Stories', p.text);
    (p.taps || []).forEach(t => add('Stories', t.line));
    if (p.feelings) {
      const F = Array.isArray(p.feelings) ? p.feelings : [{ v: 'happy', say: 'Happy! Genesis felt so happy!' }, { v: 'kind', say: 'Kind! Genesis has a kind heart!' }, { v: 'proud', say: 'Proud! Genesis felt proud of herself!' }];
      add('Stories', 'Was she ' + F.map(f => f.v).join('? ') + '? Tap a feeling!');
      F.forEach(f => add('Stories', f.say + ' Every feeling is a good one to share. The end!'));
    }
  });
});

// 3b) my pet — every line for every species and name choice
{
  const D = PG.DB.pets, fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
  D.species.forEach(sp => {
    add('My Pet', sp.say + ' ' + fill(D.lines.adopt_confirm, {})); add('My Pet', sp.sound);
    add('My Pet', fill(D.lines.name_pick, { pet: sp.name }));
    sp.names.forEach(name => {
      add('My Pet', name + '!');
      const v = { name, pet: sp.name };
      Object.entries(D.lines).forEach(([k, t]) => {
        if (/^(adopt_|name_pick|nudge_adopt)/.test(k)) return;
        if (/\{food\}/.test(t)) D.foods.forEach(f => add('My Pet', fill(t, { ...v, food: f.name })));
        else add('My Pet', fill(t, v));
      });
      const n = D.lines;
      ['nudge_breakfast_morning','nudge_breakfast','nudge_hug','nudge_play','nudge_brush','nudge_bath','nudge_bedtime','nudge_snack'].forEach(k => add('My Pet', fill(n.hello, v) + ' ' + fill(n[k], v)));
    });
  });
  ['nudge_adopt', 'adopt_pick'].forEach(k => add('My Pet', D.lines[k]));
  ['One!', 'Two!', 'Three!', 'Four!', 'Five!', 'A surprise!'].forEach(t => add('My Pet', t));
  PG.DB.games.decor.forEach(d => add('Studio & coloring', d.name.replace(/^an? /, '') + '!'));
}

// 3c) friends village — hellos and the fixed question / answer lines of each game
{
  const F = PG.DB.friends, cap = s => s.charAt(0).toUpperCase() + s.slice(1), G = 'Friends Village';
  add(G, "Welcome to the Friends Village! Tap a friend to play with them!");
  F.friends.forEach(f => { add(G, f.hello); add(G, f.short + ' is so happy you came to play!'); });
  F.opposites.forEach(o => [0, 1].forEach(k => { const w = o.word[k]; add(G, `Which one is ${w}?`); add(G, `Hmm, look again. Which one is ${w}?`); add(G, `Yes! ${cap(k ? o.bn : o.an)} is ${w}! ${cap(o.word[0])} and ${o.word[1]} are opposites!`); }));
  F.sounds.forEach(a => { add(G, `Listen! ${a.s} Who says ${a.s.split('!')[0].toLowerCase()}?`); add(G, `Yes! The ${a.n} says ${a.s}`); });
  F.body.find.forEach(p => { add(G, `${p.do} Now tap the ${p.n}!`); add(G, `Yes! That's the ${p.n}!`); });
  F.body.moves.forEach(m => add(G, m.say));
  F.feelings.rounds.forEach(r => { add(G, `${r.story} How does Leo feel?`); add(G, `Yes! Leo feels ${r.ans}. ${r.tip}`); });
  F.weather.forEach(w => { add(G, `${w.say} What should Tico wear?`); w.ok.forEach(o => add(G, `Yes! ${cap(o[1])} is perfect when it's ${w.w}!`)); });
  F.bubbles.colors.forEach(c => add(G, `Pop the ${c[0]} bubble!`)); F.bubbles.numbers.forEach(n => add(G, `Pop number ${n}!`)); F.bubbles.letters.forEach(l => add(G, `Pop the letter ${l}!`));
  F.sizes.forEach(it => ['bigger', 'biggest', 'smallest'].forEach(w => add(G, `Which ${it.n} is the ${w}?`)));
  F.missing.forEach(x => add(G, `Yes! The ${x.n} was missing! What a good memory!`));
  ['Look carefully at all the things! Then tap the eyes.', "Toot toot! Something is missing! What's missing?", 'Great job!', 'Wow, you did it!', 'So fun!'].forEach(t => add(G, t));
}

// 4) songs
PG.SONGS.forEach(s => { add('Songs', `The ${s.title}! I sing first, then it's your turn!`); add('Songs', `Let's sing the ${s.title}! I sing first, then it's your turn!`); s.lines.forEach(l => add('Songs', l.text)); });

// 5) letters
const P = PG.PHONICS;
P.forEach(p => {
  add('Letters', `${p.L} says ${p.s}! ${p.L} is for ${p.w}${p.w2 !== p.w ? ' and ' + p.w2 : ''}! Which picture starts with ${p.s}? Drag the letter to it!`);
  add('Letters', `${p.L} says ${p.s}!`);
  [p.w, p.w2, ...(p.more || []).map(x => x[0])].forEach(w => add('Letters', `Yes! ${p.L}, ${p.s}, ${w}! Great job!`));
});
'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(L => { add('Letters', L); add('Letters', `Now find ${L}!`); });
Object.entries(PG.TRACE_SHAPES).forEach(([key, sh]) => {
  add('Letters', `Let's trace ${sh.name}! Put your finger on the glowing dot and follow the stars!`);
  const ph = P.find(x => x.L === key);
  add('Letters', `Wow! You traced ${sh.name}!` + (ph ? ` ${ph.L} says ${ph.s}, like ${ph.w}!` : ' Magic sparkles everywhere!'));
});
PG.WORDS.forEach(({ w }) => {
  const word = w.toLowerCase(), L = w.split(''), spell = L.join(', ');
  add('Letters', `Let's spell ${word}! ${spell}. Drag the letters into the treasure chest! First, find ${L[0]}!`);
  add('Letters', `${spell}. ${word}! You spelled ${word}!`);
});

// 6) counting & sorting
const C = PG.voiceData.count, NUM = C.NUM;
for (let n = 1; n <= 10; n++) {
  add('Counting & sorting', NUM[n] + '!');
  C.THINGS.forEach(t => { add('Counting & sorting', `Let's count ${n} ${t.n}! Put them in the royal basket, one at a time!`); add('Counting & sorting', `${n} ${t.n}! You counted ${n}! Hooray!`); });
  const w = NUM[n].toLowerCase();
  add('Counting & sorting', `Can you find the number ${w}? Tap ${w}!`);
  add('Counting & sorting', `${NUM[n]}! You found ${w}!`);
  for (let v = 1; v <= 10; v++) if (v !== n) add('Counting & sorting', `That's ${NUM[v].toLowerCase()}! Let's find ${w}!`);
}
C.SHAPES.forEach(k => {
  add('Counting & sorting', `This is a ${k}! Can you drag the ${k} into its sparkly matching shape?`);
  add('Counting & sorting', `Yes! A ${k}! Perfect fit!`); add('Counting & sorting', `A ${k}! Drag it to the matching shape!`);
  C.SHAPES.forEach(o => { if (o !== k) add('Counting & sorting', `Ooh, that's a ${o}! Let's find the ${k}!`); });
});
C.COLORS.forEach(({ c }) => {
  add('Counting & sorting', `What color is this? It's ${c}! Put it in the ${c} basket!`);
  add('Counting & sorting', `${c}! Beautiful!`); add('Counting & sorting', `It's ${c}!`);
  C.COLORS.forEach(o => { if (o.c !== c) add('Counting & sorting', `Ooh, that basket is ${o.c}! Let's find ${c}!`); });
});
C.PAIRS.forEach(([a, b]) => ['AB', 'AAB', 'ABB', 'ABC'].forEach(kind => (kind === 'ABC' ? C.THIRD : [null]).forEach(c => {
  const unit = kind === 'AB' ? [a, b] : kind === 'AAB' ? [a, a, b] : kind === 'ABB' ? [a, b, b] : [a, b, c];
  const full = [...unit, ...unit, ...unit], seq = full.slice(0, 5), ans = full[5];
  add('Counting & sorting', seq.map(x => x.n).join(', ') + '... what comes next?');
  add('Counting & sorting', `${ans.n}! ${[...seq, ans].map(x => x.n).join(', ')}! You got it!`);
  add('Counting & sorting', `Hmm, listen again: ${seq.slice(-unit.length).map(x => x.n).join(', ')}... what comes next?`);
})));
C.MEM.forEach(m => { add('Counting & sorting', m.n); add('Counting & sorting', `Two ${m.n === 'bunny' ? 'bunnies' : m.n === 'fox' ? 'foxes' : m.n + 's'}! A match!`); });

PG.voiceData.learn.lines().forEach(t => add('Learn more', t));
PG.voiceData.studio.extra().forEach(t => add('Studio & coloring', t));

// 7) studio & coloring
const S = PG.voiceData.studio;
S.SCENES.forEach(x => add('Studio & coloring', x.say));
PG.DB.studio.crowns.forEach(c => add('Studio & coloring', c.say));
PG.DB.studio.patterns.forEach(x => add('Studio & coloring', x.say));
S.DRESS.forEach(d => add('Studio & coloring', `The ${d} dress! So beautiful!`));
PG.STICKERS.forEach(s => { add('Studio & coloring', `That sticker is still a surprise! Play a game to earn ${s.name}!`); add('Studio & coloring', s.name.replace(/^an? /, '') + '!'); });
Object.values(PG.voiceData.coloring.NAMES).forEach(n => add('Studio & coloring', n === 'eraser' ? 'The eraser!' : n + '!'));
PG.COLOR_PAGES.forEach(p => { add('Studio & coloring', `Let's color ${p.name}! Tap a crayon, then tap the picture to fill it with color!`); add('Studio & coloring', `What a beautiful picture of ${p.name}!`); });

const out = [...lines.values()];
const dir = path.join(ROOT, 'assets/audio/voice'); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'lines.json'), JSON.stringify({ generated: new Date().toISOString().slice(0, 10), count: out.length, lines: out }));
const idx = path.join(dir, 'index.json');
if (!fs.existsSync(idx)) fs.writeFileSync(idx, JSON.stringify({ voice: null, keys: [] }));
console.log(`lines.json: ${out.length} lines`, Object.entries(out.reduce((a, l) => (a[l.g] = (a[l.g] || 0) + 1, a), {})));
