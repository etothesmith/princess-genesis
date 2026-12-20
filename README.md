# Princess Genesis: Sing & Learn!

An ad-free, offline-ready learning castle (PWA) for a 3-year-old. It's plain HTML/CSS/JS with **no build step and no outside libraries**. Everything runs, including the font, from this folder.

## Run it
- **Quick preview:** any static server, e.g. `python3 -m http.server` in this folder, then open `http://localhost:8000`.
- **Install on a tablet/phone:** host the folder over HTTPS (GitHub Pages, Netlify or Cloudflare Pages all work). Open it in Safari or Chrome, then use **Share → Add to Home Screen** (iOS) or **Install app** (Android). After one visit it works with no Wi-Fi.
- After changing code, bump `VERSION` in `sw.js` so installed copies update.

## What's inside
```
index.html            app shell (splash/audio unlock, top bar, parent gear)
manifest.json, sw.js  PWA install + offline cache
css/styles.css        pastel theme, animations, layout (phone + tablet)
fonts/                Fredoka (OFL), bundled for offline use
js/assetManifest.js   ★ asset registry: drop files in, no code changes
js/audio.js           narrator (Web Speech + MP3 override), synth instruments, melodies, mic level
js/genesis.js         Animated Princess Genesis component (6 poses, outfits, crowns, SVG fallback)
js/ui.js              confetti, drag-or-tap, gentle hints, celebrations, parent gate
js/store.js           localStorage save: stickers, progress, outfit, settings
js/app.js             router, Castle Map hub, grown-up settings
js/modules/           story · stage · abc · count · studio
assets/               genesis/ scenes/ props/ audio/  (your Gemini art + voice go here)
AUDIO_SCRIPT.md       every spoken line + lyric with its line ID
ASSET_CHECKLIST.md    every image slot with filename, size, description
```

## Toddler rules built in
- Every screen speaks its own instructions. The big glowing 🔊 button repeats them.
- No timers, buzzers, red X's or "game over." A wrong pick gets a soft boop and a spoken hint. After 2 misses the right answer glows.
- Every draggable item can also just be **tapped**. Drop zones accept drops about 40 px outside their edges.
- Tap targets are at least 72 px. Each activity is 3–5 rounds and ends with confetti, a cheer and a new sticker.
- Settings sit behind the faint ⚙️: hold for 3 seconds, then answer a simple sum.
- Mic Mode is **off by default**. A grown-up turns it on in settings. It only reads loudness in real time and never records.
- Respects the device's "reduce motion" setting.
