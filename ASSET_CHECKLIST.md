# ASSET_CHECKLIST.md — Princess Genesis: Sing & Learn!

Drop each file into the folder shown, using the **exact filename**. No code changes needed. On load the app checks every slot, uses your file if it's there, and draws its built-in art if it isn't. The Grown-up Settings screen shows how many custom files it found.

**General rules for every image**
- PNG with a **transparent background** (or WebP). Animated slots can also take GIF / animated WebP.
- Style: thick dark charcoal outlines (#2B2B2B), flat pastel colors with one soft shade tone, and no text, letters or numbers inside the art.
- Palette: lavender #C9B6F2, sky blue #A9D6F5, butter yellow #FFE08A, mint #B6EBD3, peach #FFC9A8, soft pink #F9C6D8, gold #F7D774.
- Put the subject in the center with a little padding. For Genesis, keep the **same scale** in every pose: feet near the bottom edge, crown near the top.

---

## 1. Princess Genesis poses — `assets/genesis/`

Size: **720 × 900 px** (4:5 portrait, transparent), feet near the bottom edge, same scale in every pose. For each pose the app also uses a **dress layer** (`genesis_<pose>_dress.png`) and a tiara position (`poses.js`), so dress-up can recolor the gown and swap crowns. I generate both from your art, so you never have to make them.

| ✓ | Filename | Used on | Status |
|---|---|---|---|
| ✅ | `genesis_idle_wave.png` | Home hub, menus, story pages | From your Gemini pack |
| ✅ | `genesis_singing.png` | Sing-Along Stage, story singing pages | From your Gemini pack |
| ✅ | `genesis_celebrate.png` | Reward screens, correct answers | From your Gemini pack |
| ✅ | `genesis_thinking.png` | Activity corners, story choices | From your Gemini pack |
| ✅ | `genesis_reading.png` | Royal library bookshelf | From your Gemini pack |
| ✅ | `genesis_dancing.png` | Stage, dress-up, story endings | From your Gemini pack |
| ✅ | `genesis_sleepy.png` | Bedtime story (pajamas, yawning, teddy) | From your Gemini pack |
| ✅ | `genesis_detective.png` | Crown-hunt story (magnifying glass) | From your Gemini pack |
| ✅ | `genesis_hug.png` | Friendship pages (hugging the songbird) | From your Gemini pack |
| ☐ | `genesis_idle_loop.gif` *(optional)* | Reserved for the home hero | |

`assets/scenes/genesis_hero_illustration.jpg` ✅ is the title-screen art.

Every image slot is filled with Gemini art. The only open slots are the optional animated idle clip and optional music/voice MP3s.

---

## 2. Scenes — `assets/scenes/`

Size: square (your Gemini scenes are 1024 × 1024, saved as JPEG), no transparency. The app fills the screen with them (`cover`) on both phones (portrait) and tablets (landscape), so keep the important parts in the **middle 60%** and keep the bottom third calm, because Genesis and the buttons sit there.

| ✓ | Filename | Description |
|---|---|---|
| ✅ | `castle_hub.png` | Pastel castle on a hill, rainbow, soft clouds (Home Hub, Storytime castle pages) |
| ✅ | `royal_library.png` | Cozy royal library with tall bookshelves and a window seat (story picker) |
| ✅ | `enchanted_garden.png` | Flower garden, butterflies, little path (Letter Garden, story garden pages) |
| ✅ | `story_forest.png` | Friendly sunny forest with mushrooms and glowing music notes (Songbird story) |
| ✅ | `starlight_stage.png` | Royal stage with curtains, soft spotlights, gentle purple night (Sing-Along Stage) |
| ✅ | `story_tea_party.png` | Starry-night garden tea party with lanterns (Tea Party story, sticker "night" scene) |
| ✅ | `story_rainbow_bridge.png` | Pastel rainbow bridge over clouds (Rainbow Bridge story) |
| ✅ | `story_bedroom_night.png` | Princess bedroom at night, canopy bed, moon in the window (Sleepy Moon story) |
| ✅ | `counting_castle.png` | Bright castle courtyard with treasure and gems (Count & Sort) |
| ✅ | `creation_castle.png` | Art studio in a castle tower with paints and ribbons (Creation Castle) |

---

## 3. Props & stickers — `assets/props/`

Size: **256 × 256 px**, transparent, one object centered (cut from your magenta sheets). Each one replaces the emoji shown in parentheses, wherever it appears: story tap surprises, counting items, instruments, the sticker tray and rewards.

| ✓ | Filename | Replaces | Used in |
|---|---|---|---|
| ✅ | `songbird.png` | 🐦 | Story 1 hero bird, sticker |
| ✅ | `sparkle_microphone.png` | 🎤 | Stage instrument, story, sticker |
| ✅ | `xylophone.png` | 🎹 | Stage instrument |
| ✅ | `tambourine.png` | 🪘 | Stage instrument |
| ✅ | `harp.png` | 🪕 | Stage instrument, sticker |
| ✅ | `drum.png` | 🥁 | Stage instrument, sticker |
| ✅ | `crown.png` | 👑 | Story, sticker |
| ✅ | `gem.png` | 💎 | Counting, sticker |
| ✅ | `cupcake.png` | 🧁 | Counting, sticker |
| ✅ | `star.png` | ⭐ | Counting, story, sticker |
| ✅ | `heart.png` | 💜 | Sticker |
| ✅ | `music_note.png` | 🎵 | Story notes, sticker |
| ✅ | `bunny.png` | 🐰 | Stories, sticker |
| ✅ | `kitty.png` | 🐱 | Stories, sticker |
| ✅ | `owl.png` | 🦉 | Stories, sticker |
| ✅ | `unicorn.png` | 🦄 | Sticker |
| ✅ | `flower.png` | 🌸 | Stories, counting, sticker |
| ✅ | `butterfly.png` | 🦋 | Stories, sticker |
| ✅ | `cloud.png` | ☁️ | Sticker |
| ✅ | `magic_wand.png` | 🪄 | Sticker |
| ✅ | `royal_basket.png` | 🧺 | Counting basket (shown about 150 px) |
| ✅ | `treasure_chest.png` | 🧰 | Word Builder chest (shown about 130 px) |
| ✅ | `rainbow.png` | 🌈 | Rainbow story, sticker |
| ✅ | `sleepy_moon.png` | 🌙 | Bedtime story, sticker |
| ✅ | `teddy_bear.png` | 🧸 | Bedtime story, sticker |
| ✅ | `frog.png` | 🐸 | Sticker |
| ✅ | `duck.png` | 🦆 | Bedtime story, sticker |

Sticker extras (fox, whale, sun, ice cream) use their emoji. The four Princess Genesis stickers use your pose art.

---

## 4. Coloring pages — `assets/coloring/`

Size: **1024 × 1024 px**, **pure black line art on pure white**, thick even lines, closed shapes, no gray or shading. Each page already has built-in line art, so these are optional upgrades.

| ✓ | Filename | Subject |
|---|---|---|
| ✅ | `coloring_01_princess.png` | Princess Genesis waving |
| ✅ | `coloring_02_castle.png` | Castle with towers and flags |
| ✅ | `coloring_03_songbird.png` | Songbird on a branch with notes |
| ✅ | `coloring_04_crown.png` | Royal crown with gems |
| ✅ | `coloring_05_butterfly.png` | Butterfly and flowers |
| ✅ | `coloring_06_cupcake.png` | Cupcake with hearts |
| ✅ | `coloring_07_rainbow.png` | Rainbow, clouds and sun |
| ✅ | `coloring_08_microphone.png` | Sparkle microphone with stars |
| ✅ | `coloring_09_bunny.png` | Bunny with a carrot |
| ✅ | `coloring_10_unicorn.png` | Unicorn face with stars |

## 5. Audio — `assets/audio/`

| Folder | Format | Notes |
|---|---|---|
| `voice/` | MP3, mono, 44.1 kHz, −16 LUFS | One file per line ID in `AUDIO_SCRIPT.md` (example: `story1_p1.mp3`). Trim the silence at the start. |
| `music/` | MP3, stereo | Optional slots: `hub_theme.mp3`, `abc_song.mp3`, `count_march.mp3`, `rainbow_song.mp3`, `feelings_song.mp3`. These are registered in the manifest for future use. The app's built-in synth melodies play today. |

## 6. App icons — `icons/`

`icon-192.png` and `icon-512.png` are already generated from the built-in drawing. You can replace them with Gemini art: a square with Genesis's face and crown centered on lavender, important parts inside the middle 80% (Android crops icons into a circle).
