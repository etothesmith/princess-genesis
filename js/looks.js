/* LOOKS — wings and sparkle trails worn by the character, plus weather and magic for the sticker scenes. Data: data/looks.json */
(function () {
  const W = {   // wings are drawn, 200 x 200, centered on her back
    butterfly: ['#F9C6D8', '#C9B6F2', '<path d="M98 100C70 20 6 14 8 62c2 34 50 42 90 38zM102 100c28-80 92-86 90-38-2 34-50 42-90 38z"/><path class="b" d="M98 102c-40-4-74 22-62 54 10 28 50 6 62-54zM102 102c40-4 74 22 62 54-10 28-50 6-62-54z"/><g class="d"><circle cx="46" cy="58" r="11"/><circle cx="154" cy="58" r="11"/><circle cx="60" cy="136" r="8"/><circle cx="140" cy="136" r="8"/></g>'],
    fairy: ['#D9F3FF', '#B6EBD3', '<path d="M98 98C84 30 40 4 22 24 8 42 44 92 98 98zM102 98c14-68 58-94 76-74 14 18-22 68-76 74z"/><path class="b" d="M98 102c-40 0-70 24-62 46 10 22 46-2 62-46zM102 102c40 0 70 24 62 46-10 22-46-2-62-46z"/>'],
    angel: ['#FFFFFF', '#F1ECFF', '<path d="M98 112C96 60 60 24 12 30c-6 14 6 26 16 28-12 4-10 18 4 22-10 6-4 20 12 20-4 12 18 22 54 12zM102 112c2-52 38-88 86-82 6 14-6 26-16 28 12 4 10 18-4 22 10 6 4 20-12 20 4 12-18 22-54 12z"/>'],
    rainbow: ['#FFE08A', '#F9A8C0', '<path fill="#F9A8C0" d="M98 104C80 14 2 10 8 70c4 30 50 40 90 34zM102 104c18-90 96-94 90-34-4 30-50 40-90 34z"/><path fill="#FFE08A" d="M98 104C84 34 22 28 24 72c4 24 44 34 74 32zM102 104c14-70 76-76 74-32-4 24-44 34-74 32z"/><path fill="#A9D6F5" d="M98 104C88 54 42 46 42 76c4 18 32 28 56 28zM102 104c10-50 56-58 56-28-4 18-32 28-56 28z"/>'],
    dragon: ['#B6EBD3', '#7CC9A4', '<path d="M98 104C80 60 50 24 6 26c14 14 12 26 8 38 14-4 24 0 28 14 10-6 22 0 24 14 10-4 22 2 32 12zM102 104c18-44 48-80 92-78-14 14-12 26-8 38-14-4-24 0-28 14-10-6-22 0-24 14-10-4-22 2-32 12z"/>'],
    star: ['#F7D774', '#FFF3B0', '<path d="M60 14l12 30 32 2-25 20 9 32-28-18-28 18 9-32L16 46l32-2zM140 14l12 30 32 2-25 20 9 32-28-18-28 18 9-32-25-20 32-2z"/>']
  };
  const WY = 4;
  const svg = k => { const w = W[k]; return w ? `<svg viewBox="0 0 200 200" style="--a:${w[0]};--b:${w[1]}">${w[2]}</svg>` : ''; };
  PG.WINGS = Object.keys(W); PG.wingSVG = svg;
  const TR = { stars: ['⭐', '✨', '🌟'], hearts: ['💜', '💖', '💛'], bubbles: ['🫧', '🫧', '🫧'], petals: ['🌸', '🌷', '🌼'], snow: ['❄️', '✨', '❄️'], notes: ['🎵', '🎶', '✨'], butterflies: ['🦋', '✨', '🦋'] };
  PG.TRAILS = Object.keys(TR); PG.trailIcon = k => TR[k][0];
  PG.wearBehind = (pose, o) => { if (!o.wings || !W[o.wings] || ['sleepy'].includes(pose)) return ''; const m = (PG.POSE_META || {})[pose], y = m && m.tiara ? m.tiara[1] + WY : 10; return `<div class="g-wings${pose === 'twirl_back' ? ' front' : ''}" style="top:${y}%">${svg(o.wings)}</div>`; };
  PG.wearFront = o => o.trail && TR[o.trail] ? `<div class="g-trail">${Array.from({ length: 7 }, (_, i) => `<i style="--i:${i};left:${[4, 84, 22, 70, 10, 90, 48][i]}%">${TR[o.trail][i % 3]}</i>`).join('')}</div>` : '';
  /* moving weather and magic over a scene */
  PG.WEATHER = [['none', '🚫', 'A clear sky!'], ['stars', '🌟', 'Twinkle, twinkle! Stars!'], ['snow', '❄️', 'Snow is falling!'], ['rain', '🌧️', 'Rain! Drip, drop!'], ['bubbles', '🫧', 'Bubbles everywhere!'], ['petals', '🌸', 'Flower petals!'], ['confetti', '🎉', 'Party time!'], ['night', '🌙', 'Good night, sky!']];
  PG.weatherHTML = k => { const e = { stars: '✨', snow: '❄️', rain: '💧', bubbles: '🫧', petals: '🌸', confetti: '🎊' }[k]; return k === 'night' ? '<div class="wx night"></div>' : !e ? '' : `<div class="wx ${k}">${Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 37 + 7) % 100}%;--d:${(i * 53 % 60) / 10}s;--t:${4 + i % 5}s;--z:${.6 + i % 4 * .22}">${e}</i>`).join('')}</div>`; };
})();
