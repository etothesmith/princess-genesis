# ASSET_CHECKLIST.md — Princess Genesis: Sing & Learn!

Drop each file into the folder shown, using the **exact filename**. No code changes needed. On load the app checks every slot, uses your file if it's there, and draws its built-in art if it isn't. The Grown-up Settings screen shows how many custom files it found.

**General rules for every image**
- PNG with a **transparent background** (or WebP). Animated slots can also take GIF / animated WebP.
- Style: thick dark charcoal outlines (#2B2B2B), flat pastel colors with one soft shade tone, and no text, letters or numbers inside the art.
- Palette: lavender #C9B6F2, sky blue #A9D6F5, butter yellow #FFE08A, mint #B6EBD3, peach #FFC9A8, soft pink #F9C6D8, gold #F7D774.
- Put the subject in the center with a little padding. For Genesis, keep the **same scale** in every pose: feet near the bottom edge, crown near the top.

---

## 1. Princess Genesis poses — `assets/genesis/`

Size: **1100 × 1400 px** (4:5 portrait, transparent). The app shows her from about 120 px tall (activity corner) up to 300 px tall (home screen), so 1100 × 1400 stays sharp on retina tablets.

| ✓ | Filename | Used on | Description |
|---|---|---|---|
| ☐ | `genesis_idle_wave.png` | Home hub, splash, menus, story pages | Big warm smile, lavender princess dress, tiny gold tiara, one hand waving hello |
| ☐ | `genesis_singing.png` | Sing-Along Stage, story singing pages | Holding a sparkly pastel-gold microphone, mouth open singing, a few soft gold music notes |
| ☐ | `genesis_celebrate.png` | Every reward screen, correct answers | Jumping or clapping with both arms up, big proud smile, sparkles |
| ☐ | `genesis_thinking.png` | Activity corners, story choice pages | Curious face, one hand on her chin, eyes looking up |
| ☐ | `genesis_reading.png` | Royal library bookshelf | Holding an open pastel storybook with tiny golden sparkles |
| ☐ | `genesis_dancing.png` | Stage (when instruments are tapped), story ending | Mid-twirl, dress flaring, arms out |
| ☐ | `genesis_idle_loop.gif` *(optional)* | Reserved for the home hero | 2–4 s looping breathe/wave clip, same framing as the idle PNG |

> **Note on outfits:** the Dress-Up studio and the story's cape choice recolor the *built-in* drawing. Your PNG poses are used everywhere else. Dress-Up always shows the drawn version so the color switcher keeps working. If you'd like PNG outfit variants later (for example `genesis_idle_wave_yellow.png`), I can add those slots.

**Exporting from a magenta sprite sheet:** crop each pose to the same 4:5 box, remove #FF00FF with a color-key at about 10–15% tolerance, then defringe 1 px so no pink edge stays around her hair puffs.

---

## 2. Scenes — `assets/scenes/`

Size: **2048 × 2048 px**, no transparency. The app fills the screen with them (`cover`) on both phones (portrait) and tablets (landscape), so keep the important parts in the **middle 60%** and keep the bottom third calm, because Genesis and the buttons sit there.

| ✓ | Filename | Description |
|---|---|---|
| ☐ | `castle_hub.png` | Pastel castle on a hill, rainbow, soft clouds (Home Hub, Storytime castle pages) |
| ☐ | `royal_library.png` | Cozy royal library with tall bookshelves and a window seat (story picker) |
| ☐ | `enchanted_garden.png` | Flower garden, butterflies, little path (Letter Garden, story garden pages) |
| ☐ | `story_forest.png` | Friendly sunny forest with mushrooms and glowing music notes (Songbird story) |
| ☐ | `starlight_stage.png` | Royal stage with curtains, soft spotlights, gentle purple night (Sing-Along Stage) |
| ☐ | `story_tea_party.png` | Starry-night garden tea party with lanterns (Tea Party story, sticker "night" scene) |
| ☐ | `counting_castle.png` | Bright castle courtyard with treasure and gems (Count & Sort) |
| ☐ | `creation_castle.png` | Art studio in a castle tower with paints and ribbons (Creation Castle) |

---

## 3. Props & stickers — `assets/props/`

Size: **512 × 512 px**, transparent, one object centered. Each one replaces the emoji shown in parentheses, wherever it appears: story tap surprises, counting items, instruments, the sticker tray and rewards.

| ✓ | Filename | Replaces | Used in |
|---|---|---|---|
| ☐ | `songbird.png` | 🐦 | Story 1 hero bird, sticker |
| ☐ | `sparkle_microphone.png` | 🎤 | Stage instrument, story, sticker |
| ☐ | `xylophone.png` | 🎹 | Stage instrument |
| ☐ | `tambourine.png` | 🪘 | Stage instrument |
| ☐ | `harp.png` | 🪕 | Stage instrument, sticker |
| ☐ | `drum.png` | 🥁 | Stage instrument, sticker |
| ☐ | `crown.png` | 👑 | Story, sticker |
| ☐ | `gem.png` | 💎 | Counting, sticker |
| ☐ | `cupcake.png` | 🧁 | Counting, sticker |
| ☐ | `star.png` | ⭐ | Counting, story, sticker |
| ☐ | `heart.png` | 💜 | Sticker |
| ☐ | `music_note.png` | 🎵 | Story notes, sticker |
| ☐ | `bunny.png` | 🐰 | Stories, sticker |
| ☐ | `kitty.png` | 🐱 | Stories, sticker |
| ☐ | `owl.png` | 🦉 | Stories, sticker |
| ☐ | `unicorn.png` | 🦄 | Sticker |
| ☐ | `flower.png` | 🌸 | Stories, counting, sticker |
| ☐ | `butterfly.png` | 🦋 | Stories, sticker |
| ☐ | `cloud.png` | ☁️ | Sticker |
| ☐ | `magic_wand.png` | 🪄 | Sticker |
| ☐ | `royal_basket.png` | 🧺 | Counting basket (shown about 150 px) |
| ☐ | `treasure_chest.png` | 🧰 | Word Builder chest (shown about 130 px) |

The sticker IDs `rainbow` and `moon` have no prop slot yet and use their emoji. Add `rainbow` / `moon` keys to `props` in `js/assetManifest.js` if you make art for them.

---

## 4. Audio — `assets/audio/`

| Folder | Format | Notes |
|---|---|---|
| `voice/` | MP3, mono, 44.1 kHz, −16 LUFS | One file per line ID in `AUDIO_SCRIPT.md` (example: `story1_p1.mp3`). Trim the silence at the start. |
| `music/` | MP3, stereo | Optional slots: `hub_theme.mp3`, `abc_song.mp3`, `count_march.mp3`, `rainbow_song.mp3`, `feelings_song.mp3`. These are registered in the manifest for future use. The app's built-in synth melodies play today. |

## 5. App icons — `icons/`

`icon-192.png` and `icon-512.png` are already generated from the built-in drawing. You can replace them with Gemini art: a square with Genesis's face and crown centered on lavender, important parts inside the middle 80% (Android crops icons into a circle).
