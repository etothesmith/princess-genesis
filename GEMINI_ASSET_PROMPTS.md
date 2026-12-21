# Gemini Asset Prompts — Sing-Along Songs

**Status: all 14 images and 6 tracks are generated and in the app (Dec 20, 2026).** Use these prompts only to redo an image.

Copy each block into Gemini one at a time. Save each image with the **exact filename** shown, into the folder shown.
`.png` or `.jpg` both work. The app finds the files by name, and nothing in the code needs to change.

- Backgrounds → `assets/songs/backgrounds/`
- Sprite sheets → `assets/songs/sprites/`
- Song tracks → `assets/songs/audio/` (see `assets/songs/audio/README.txt`)

**Order matters on the sprite sheets.** The app slices each 3×3 sheet row by row (top-left → top-right, then the middle row, then the bottom row). Each item is matched to the slot listed in its prompt. If Gemini puts an item in the wrong cell, ask it to regenerate in that order.

Until a file is there, the app shows built-in smiling shapes and emoji instead.

---

## Style lock (already included in every prompt below)

> Soft 2D children's storybook cartoon style, clean dark outlines, flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade, warm friendly smiling faces where appropriate.

Sprite-sheet rules:

> 3×3 grid on a completely flat pure #FF00FF magenta background, one item centered in each cell with generous empty space around it, items never touching or crossing into another cell, no shadows, no grid lines, no text, no letters unless asked, and never use magenta or hot pink inside the artwork.

Background rules:

> 16:9 landscape, NO characters, NO text, gentle light, a calm simple bottom third with no objects (buttons and characters will sit there).

---

## Part 1 — Backgrounds (6)

### 1. `bg_shapes_playroom.png`
```
Create a 16:9 landscape background illustration in a soft 2D children's storybook cartoon style with clean dark outlines and flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade. Scene: a bright, cozy playroom that opens onto a sunny meadow, with big soft shape decorations on the walls and windows (round window, square shelves, triangle bunting, star mobile hanging from the ceiling). NO characters, NO text, gentle warm light. Keep the bottom third calm and simple — a smooth pastel floor with no objects — so buttons and characters can sit on top.
```

### 2. `bg_numbers_parade.png`
```
Create a 16:9 landscape background illustration in a soft 2D children's storybook cartoon style with clean dark outlines and flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade. Scene: a sunny park with a winding parade path, pastel bunting flags strung between trees, soft balloons tied to a fence, fluffy clouds. NO characters, NO text, NO numbers, gentle light. Keep the bottom third calm and simple — a smooth grassy path with no objects — so buttons and characters can sit on top.
```

### 3. `bg_letters_stage.png`
```
Create a 16:9 landscape background illustration in a soft 2D children's storybook cartoon style with clean dark outlines and flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade. Scene: a friendly retro groove concert stage for preschoolers, soft lavender curtains, warm golden spotlights, little twinkling stars and a gentle disco-ball glow. NO characters, NO text, NO letters, gentle light. Keep the bottom third calm and simple — a smooth empty stage floor — so buttons and characters can sit on top.
```

### 4. `bg_phonics_meadow.png`
```
Create a 16:9 landscape background illustration in a soft 2D children's storybook cartoon style with clean dark outlines and flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade. Scene: a sunny outdoor circle-time meadow with a pastel barn, round friendly trees, rolling hills, a few flowers at the edges and a soft blue sky. NO characters, NO animals, NO text, gentle light. Keep the bottom third calm and simple — smooth soft grass with no objects — so buttons and characters can sit on top.
```

### 5. `bg_self_esteem_rainbow.png`
```
Create a 16:9 landscape background illustration in a soft 2D children's storybook cartoon style with clean dark outlines and flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade. Scene: a dreamy pastel sky with a big soft rainbow arching across, fluffy smiling-shaped clouds, and gentle golden sparkles floating in the air. NO characters, NO faces, NO text, gentle light. Keep the bottom third calm and simple — soft cloud ground with no objects — so buttons and characters can sit on top.
```

### 6. `bg_sports_field.png`
```
Create a 16:9 landscape background illustration in a soft 2D children's storybook cartoon style with clean dark outlines and flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade. Scene: a sunny friendly sports field with soft pastel stadium bleachers in the distance, triangle pennant flags, a far-off goal net and a basketball hoop at the side. NO characters, NO text, NO logos, gentle light. Keep the bottom third calm and simple — smooth mint-green grass with no objects — so buttons and characters can sit on top.
```

---

## Part 2 — Sprite sheets (8)

### 7. `sprites_shapes_3x3.png`
```
Create a sticker sprite sheet: a 3x3 grid on a completely flat pure #FF00FF magenta background, one item centered in each cell with generous empty space around it, items never touching or crossing into another cell, no shadows, no grid lines, no text, and never use magenta or hot pink inside the artwork. Style: soft 2D children's storybook cartoon, clean dark outlines, flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade. Each shape has a cute friendly smiling face.
Order, left to right, row by row:
Row 1: sky-blue CIRCLE, mint SQUARE, butter-yellow TRIANGLE.
Row 2: soft-gold five-point STAR, lavender RECTANGLE, peach HEART.
Row 3: a pair of musical notes, a twinkly sparkle burst, a round bouncy little blob mascot with tiny arms waving hello.
```

### 8. `sprites_numbers_3x3.png`
```
Create a sticker sprite sheet: a 3x3 grid on a completely flat pure #FF00FF magenta background, one item centered in each cell with generous empty space around it, items never touching or crossing into another cell, no shadows, no grid lines, no text, no numbers, and never use magenta or hot pink inside the artwork. Style: soft 2D children's storybook cartoon, clean dark outlines, flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade.
Order, left to right, row by row:
Row 1: toy snare drum with drumsticks, shiny toy trumpet, little parade flag on a stick.
Row 2: two clapping hands, one open hand showing five fingers, a pastel balloon.
Row 3: a smiling gold star, a burst of confetti, a tall marching-band hat with a feather plume.
```

### 9. `sprites_letters_3x3.png`
```
Create a sticker sprite sheet: a 3x3 grid on a completely flat pure #FF00FF magenta background, one item centered in each cell with generous empty space around it, items never touching or crossing into another cell, no shadows, no grid lines, no words, and never use magenta or hot pink inside the artwork. Style: soft 2D children's storybook cartoon, clean dark outlines, flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade.
Order, left to right, row by row:
Row 1: retro golden microphone, a pair of musical notes, a wooden alphabet block with a big letter A.
Row 2: an alphabet block with a big letter B, an alphabet block with a big letter C, a sparkly pastel disco ball.
Row 3: soft pastel headphones, clapping hands with little sparkles, a pastel vinyl record.
```

### 10. `sprites_phonics_A_I.png`
```
Create a sticker sprite sheet: a 3x3 grid on a completely flat pure #FF00FF magenta background, one item centered in each cell with generous empty space around it, items never touching or crossing into another cell, no shadows, no grid lines, no text, no letters, and never use magenta or hot pink inside the artwork. Style: soft 2D children's storybook cartoon, clean dark outlines, flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade, friendly smiling faces on animals.
Order, left to right, row by row:
Row 1: shiny red apple, friendly brown bear, cute kitten.
Row 2: happy puppy dog, a white egg, a little orange fish.
Row 3: a friendly goat, a fancy top hat, a snowy igloo.
```

### 11. `sprites_phonics_J_L.png`
```
Create a sticker sprite sheet: a 3x3 grid on a completely flat pure #FF00FF magenta background, one item centered in each cell with generous empty space around it, items never touching or crossing into another cell, no shadows, no grid lines, no text, no letters, and never use magenta or hot pink inside the artwork. Style: soft 2D children's storybook cartoon, clean dark outlines, flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade, friendly smiling faces on animals.
Order, left to right, row by row:
Row 1: a jar of strawberry jam, a diamond-shaped kite with a bow tail, a friendly lion with a fluffy mane.
Row 2: a little rain boot, a pastel red barn, a smiling sun.
Row 3: a curvy pastel sound wave, a twinkly sparkle burst, a smiling daisy flower.
```

### 12. `sprites_self_esteem_3x3.png`
```
Create a sticker sprite sheet: a 3x3 grid on a completely flat pure #FF00FF magenta background, one item centered in each cell with generous empty space around it, items never touching or crossing into another cell, no shadows, no grid lines, no text, and never use magenta or hot pink inside the artwork. Style: soft 2D children's storybook cartoon, clean dark outlines, flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade, warm friendly smiling faces.
Order, left to right, row by row:
Row 1: a glowing lavender heart, a golden crown with soft gems, a smiling sun.
Row 2: a superhero cape badge (a little flowing cape with a star), a shining smiling star, a pastel rainbow.
Row 3: a gold trophy cup, a bright smiling lightbulb, a "happy hug" icon (two round friendly blobs hugging).
```

### 13. `sprites_sports_3x3.png`
```
Create a sticker sprite sheet: a 3x3 grid on a completely flat pure #FF00FF magenta background, one item centered in each cell with generous empty space around it, items never touching or crossing into another cell, no shadows, no grid lines, no text, no logos, and never use magenta or hot pink inside the artwork. Style: soft 2D children's storybook cartoon, clean dark outlines, flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade, friendly smiling faces on the balls.
Order, left to right, row by row:
Row 1: a smiling soccer ball, a smiling basketball, a baseball with a little wooden bat.
Row 2: a running sneaker, swim goggles, a gold trophy.
Row 3: a coach's whistle on a cord, a big foam "number one" finger (no text), two hands doing a high five.
```

### 14. `sprites_ui_3x3.png`  (the player buttons)
```
Create a sticker sprite sheet of app button icons: a 3x3 grid on a completely flat pure #FF00FF magenta background, one icon centered in each cell with generous empty space around it, icons never touching or crossing into another cell, no shadows, no grid lines, no text, and never use magenta or hot pink inside the artwork. Style: soft 2D children's storybook cartoon, chunky clean dark outlines, flat pastel colors (lavender, sky blue, butter yellow, mint, peach, soft gold) with one gentle shade. Big simple shapes a 3-year-old can recognize.
Order, left to right, row by row:
Row 1: PLAY (a rounded triangle pointing right), PAUSE (two rounded bars), REPLAY (a curved circular arrow).
Row 2: NEXT SONG (two rounded triangles pointing right), a pair of musical notes, a "your turn" kid microphone with a sparkle.
Row 3: a star-and-confetti burst, a songbook (an open book with a music note on it), a soft heart.
```

---

## Part 3 — Song tracks (6)

These come from the Gemini music player. Save them into `assets/songs/audio/` with these names:

| Song | File |
|---|---|
| Shapes — Spin and Pop | `01_shapes_spin_and_pop.mp3` |
| Numbers — The Count Along Parade | `02_numbers_count_along_parade.mp3` |
| Letters — The Letter Parade | `03_letters_letter_parade.mp3` |
| Phonics — Stomp and Say | `04_phonics_stomp_and_say.mp3` |
| Self-Esteem — One Of A Kind | `05_self_esteem_one_of_a_kind.mp3` |
| Sports — Good Game, High Five | `06_sports_good_game_high_five.mp3` |

`.m4a` and `.wav` also work, with the same names. Lyrics follow the timings in `assets/songs/songs_data.json`. If a real track drifts from them, adjust that section's `startSec`/`endSec` there.

---

## Checklist

- [x] bg_shapes_playroom
- [x] bg_numbers_parade
- [x] bg_letters_stage
- [x] bg_phonics_meadow
- [x] bg_self_esteem_rainbow
- [x] bg_sports_field
- [x] sprites_shapes_3x3
- [x] sprites_numbers_3x3
- [x] sprites_letters_3x3
- [x] sprites_phonics_A_I
- [x] sprites_phonics_J_L
- [x] sprites_self_esteem_3x3
- [x] sprites_sports_3x3
- [x] sprites_ui_3x3
- [x] 6 song tracks
