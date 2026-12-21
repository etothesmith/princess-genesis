# Genesis Learning App — Sing-Along Songs Module (Implementation Prompt for Claude)

## 1. Objective
Implement a joyful, preschool-friendly **Sing-Along Songs** section into the **Genesis Learning App** using the 6 educational call-and-repeat songs packaged in `data/songs_data.json` (and `data/singAlongModule.js`).

Every song is designed for a 3-year-old preschool learner, matching the app's **soft 2D pastel storybook cartoon** aesthetic (clean dark outlines, flat pastel colors: lavender, sky blue, butter yellow, mint, peach, soft gold).

---

## 2. IMPORTANT: Two-Stage Asset Workflow (Claude -> Gemini)
Before finalizing all artwork hooks, **Claude must generate ready-to-paste image generation prompts for Gemini** to create all custom graphics, sprite sheets, and background scenes for these 6 songs!

### Strict Art Direction & Style Lock (Pass to Gemini for EVERY prompt):
- **Style:** Soft 2D children's storybook cartoon style with clean dark outlines, flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade, warm friendly smiling faces where appropriate.
- **Background Scenes (1 per song, 6 total):**
  - 1:1 or 16:9 composition, NO characters, NO text, gentle light, and a **calm bottom third** so UI buttons and animated sprites sit cleanly on top.
- **Sprite Sheets / Sticker Sheets (1–2 per song):**
  - **3x3 grid** on a **completely flat pure `#FF00FF` magenta background** with generous empty space between items, **no shadows, no grid lines, no text**, and **never use magenta or hot pink inside the artwork**.
  - Our app will chroma-key out `#FF00FF` at runtime (or slice the 3x3 grid into individual transparent PNG sprites).

### Deliverable Required From Claude:
1. **Build the complete Sing-Along UI & Audio Engine** in the Genesis Learning App (see Section 3 below) with clean fallback SVG/emoji/placeholder rendering so the module works immediately even before the final Gemini PNGs are dropped in.
2. **Output a dedicated `GEMINI_ASSET_PROMPTS.md` checklist** (or print a copy-paste block at the end of your response) containing exact, copy-pasteable Gemini prompts for:
   - All **6 Song Background Scenes** (`bg_shapes_playroom.png`, `bg_numbers_parade.png`, `bg_letters_stage.png`, `bg_phonics_meadow.png`, `bg_self_esteem_rainbow.png`, `bg_sports_field.png`)
   - All **Song Sprite Sheets** on `#FF00FF` magenta (Shapes, Numbers, Letters, Phonics A–L across two 3x3 sheets, Self-Esteem badges, and Sports items)
   - Any **UI Icon Sheet** needed (Play, Pause, Replay, Next Song, Music Note, Kid-Repeat Microphone, Star Confetti)
   - Specify the exact filename and folder (`assets/songs/backgrounds/` and `assets/songs/sprites/`) where each Gemini-generated image should be saved so it plugs into the code with zero refactoring.

---

## 3. Technical Requirements for the Sing-Along Module

### A. Song Selector Hub ("Sing-Along Stage")
- Big, toddler-friendly pastel cards (2x3 or 3x2 grid) for the 6 songs:
  1. **Shapes** — *Spin and Pop* (115 BPM, 1:07)
  2. **Numbers** — *The Count Along Parade* (110 BPM, 1:00)
  3. **Letters** — *The Letter Parade* (120 BPM, 1:04)
  4. **Phonics** — *Stomp and Say* (110 BPM, 1:45)
  5. **Self-Esteem** — *One Of A Kind* (105 BPM, 1:04)
  6. **Sports** — *Good Game, High Five* (125 BPM, 2:00)
- Tapping a card launches the full-screen interactive Sing-Along Player.

### B. Interactive Sing-Along Player
- **Audio Engine:** Uses HTML5 `<audio>` mapped to `song.audioFile` (see `audio/README_DROP_AUDIO_HERE.txt`). Include Play/Pause, Restart, and Back-to-Hub oversized buttons.
- **Synchronized Call-and-Repeat Display:**
  - Read `sections` and `startSec` / `endSec` from `data/songs_data.json`.
  - Highlight the active section and cycle through lines smoothly.
  - Visually distinguish **Leader** lines (e.g., soft lavender/sky badge: *"Listen!"*) vs. **Kids** repeat lines (e.g., bright butter-yellow/mint pulsing badge: *"Your Turn! Sing!"*) vs. **All** lines (*"Sing Together!"*).
- **Chroma-Key Sprite Slicer & Animator:**
  - Include a lightweight HTML5 Canvas utility (`sliceMagentaSpriteSheet(img, rows=3, cols=3)`) that removes `#FF00FF` pixels (with green/magenta spill tolerance) and slices each 3x3 Gemini sheet into 9 crisp sprites.
  - Trigger bounce, spin, pop, sparkle, and confetti animations on the stage matched to each line's `cue` field in `songs_data.json` (and let toddlers tap sprites on screen for extra giggles/sparkles!).
- **Bouncing Beat Indicator:**
  - Sync a gentle visual bounce (e.g., floating music notes or mascot hop) to each song's `bpm`.

---

## 4. Included Files in This Package
- `CLAUDE_IMPLEMENTATION_PROMPT.md` — This specification.
- `data/songs_data.json` — Complete structured song catalog with lyrics, timestamps, speaker tags, BPM, and animation cues.
- `data/singAlongModule.js` — Ready-to-import ES module wrapper + chroma-key sprite helper starter.
- `lyrics/01_*.md` through `lyrics/06_*.md` — Human-readable lyric sheets for all 6 tracks.
- `audio/README_DROP_AUDIO_HERE.txt` — Exact audio filenames to pair with the downloaded tracks.
