# AUDIO_SCRIPT.md — Princess Genesis: Sing & Learn!

Every line the narrator speaks, with its **line ID**. To swap in a recorded / Gemini / ElevenLabs voice:

1. Save the clip as `assets/audio/voice/<line-id>.mp3` (example: `assets/audio/voice/hub_welcome.mp3`).
2. Add the ID to `voiceClips` in `js/assetManifest.js`, **or** set `autoDetectVoiceClips: true` to let the app find them itself.
3. Any line without a clip falls back to the built-in Web Speech narrator automatically.

Voice direction: warm, smiley, storybook-narrator energy, about 10% slower than normal speech, clear consonants for phonics. Lines marked *(dynamic)* change with the child's choices or random rounds, so record every variant shown or keep them on the built-in voice.


## Home Hub & shared

| Line ID | Spoken line |
|---|---|
| `hub_welcome` | Hi! I'm Princess Genesis! Welcome to my magic castle! Tap a sparkly picture to play with me! |
| `hub_story` | Royal Storytime! Let's read a magic story! |
| `hub_stage` | The Sing-Along Stage! Let's sing together! |
| `hub_abc` | The Letter Garden! Let's play with letters! |
| `hub_count` | The Counting Castle! Let's count and sort! |
| `hub_studio` | The Creation Castle! Let's make something beautiful! |
| `(random tap on Genesis)` | Hee hee! That tickles! / Hello, friend! I love to sing! / La la laaa! Pick a magic place to play! |
| `celebrate_generic` | Hooray! You did it, Princess Genesis! You earned *[sticker name]* sticker! Tap the castle to keep playing! *(dynamic — sticker name changes)* |
| `(celebration openers)` | What a wonderful story! / What a beautiful singing voice! / You know your letter sounds! / Your tracing made the whole garden sparkle! / You are a super word builder! / You are a royal counting champion! / You know all your shapes! / You sorted all the colors of the rainbow! / You are a pattern princess! |
| `(sticker names)` | a twinkly star, a purple heart, a royal crown, a music note, a little songbird, a bouncy bunny, a butterfly, a sparkle microphone, a yummy cupcake, a unicorn, a pretty flower, a shiny gem, a kitty cat, a wise owl, a fluffy cloud, a magic wand, a rainbow, a golden harp, a little drum, a sleepy moon |

## Module 1 — Royal Storytime

| Line ID | Spoken line |
|---|---|
| `story_shelf` | Welcome to the royal library! Pick a storybook, and I will read it to you! |
| `story_turn` | Tap the arrow to turn the page! |
| `story1_title` | Princess Genesis and the Lost Songbird! |
| `story1_p1` | Once upon a time, Princess Genesis woke up in her sunny castle. She stretched up high and sang, la la la! |
| `(tap on page 1)` | Good morning, sunshine! |
| `(tap on page 1)` | A pretty flower! |
| `(tap on page 1)` | Meow! Good morning, Princess! |
| `story1_p2` | Today is a special day! Should Princess Genesis wear the sunny yellow cape, or the starry blue cape? |
| `(story1_p2 choice: yellow)` | The sunny yellow cape! So bright and happy! |
| `(story1_p2 choice: blue)` | The starry blue cape! It twinkles like the night sky! |
| `(tap on page 2)` | A shiny crown! |
| `story1_p3` | In the garden, Genesis heard a tiny sound. Tweet... tweet... It was a little songbird. She lost her song! |
| `(tap on page 3)` | Tweet... I lost my song... |
| `(tap on page 3)` | Flutter flutter! |
| `(tap on page 3)` | Sniff sniff! It smells sweet! |
| `story1_p4` | "Do not worry, little bird," said Genesis. "I will help you find your song!" They followed the sparkly music notes. |
| `(tap on page 4)` | Ding! Ding! Ding! |
| `(tap on page 4)` | Follow the music! |
| `(tap on page 4)` | Hoo hoo! This way, Princess! |
| `(tap on page 4)` | Hop hop hop! |
| `story1_p5` | The songbird is shy. Should Genesis sing loud like a lion, or soft like a lullaby? |
| `(story1_p5 choice: loud)` | Loud like a lion! Roar-la-la! |
| `(story1_p5 choice: soft)` | Soft like a lullaby. Shhh, la la la. |
| `(tap on page 5)` | Tweet? |
| `story1_p6 *(if voice=loud)*` | Genesis sang LOUD like a brave lion! The songbird flapped her wings... and she sang too! Tweet tweet tweee! |
| `story1_p6 *(if voice=soft)*` | Genesis sang soft like a lullaby. The songbird listened... and she sang too! Tweet tweet tweee! |
| `(tap on page 6)` | Tweet tweet tweee! I found my song! |
| `(tap on page 6)` | La la laaa! |
| `(tap on page 6)` | Twinkle twinkle! |
| `story1_p7` | All the forest friends came to dance! The songbird found her song, because Princess Genesis was kind and brave. |
| `(tap on page 7)` | Dance, dance! |
| `(tap on page 7)` | Hooray, hooray! |
| `(tap on page 7)` | Thank you, Princess Genesis! |
| `(tap on page 7)` | Twirl, twirl! |
| `story1_p8` | How did Genesis feel when she helped her friend? |
| `story1_feelings` | Was she happy? Kind? Or proud? Tap a feeling! |
| `story2_title` | Genesis's Starlight Tea Party! |
| `story2_p1` | When the stars came out, Princess Genesis made a starlight tea party for her friends! |
| `(tap on page 1)` | Hello, moon! |
| `(tap on page 1)` | Twinkle! |
| `(tap on page 1)` | Pour, pour, pour! |
| `story2_p2` | What should Genesis serve? Yummy cupcakes, or juicy strawberries? |
| `(story2_p2 choice: cupcake)` | Cupcakes! With sprinkles on top! |
| `(story2_p2 choice: berry)` | Strawberries! Red and sweet! |
| `(tap on page 2)` | I am hungry! |
| `story2_p3 *(if snack=cupcake)*` | Bunny came. Kitty came. Owl came too! Genesis shared the cupcakes with everyone. Sharing is caring! |
| `story2_p3 *(if snack=berry)*` | Bunny came. Kitty came. Owl came too! Genesis shared the strawberries with everyone. Sharing is caring! |
| `(tap on page 3)` | Thank you! |
| `(tap on page 3)` | Meow, yummy! |
| `(tap on page 3)` | Hoo! Delicious! |
| `(tap on page 3)` | Num num num! |
| `story2_p4` | Then they sang a starlight song together. Twinkle, twinkle, little star! |
| `(tap on page 4)` | Twinkle, twinkle! |
| `(tap on page 4)` | Little star! |
| `story2_p5` | How did Genesis feel when she shared with her friends? |
| `story2_feelings` | Was she happy? Kind? Or proud? Tap a feeling! |
| `story3_title` | Princess Genesis Finds Her Singing Voice! |
| `story3_p1` | The royal music show was today! But Princess Genesis felt a little bit nervous. Her tummy felt wiggly. |
| `(tap on page 1)` | Testing, one, two! |
| `(tap on page 1)` | Butterflies in my tummy! |
| `story3_p2` | Owl said, "Take a big breath, Princess. Smell the flower... and blow out the candle." Genesis took a big, slow breath. |
| `(tap on page 2)` | Smell the flower... mmmm. |
| `(tap on page 2)` | Blow out the candle... whoooo. |
| `(tap on page 2)` | You can do it! |
| `story3_p3` | What should Genesis sing at the show? A happy bouncy song, or a sweet sleepy song? |
| `(story3_p3 choice: bouncy)` | A happy bouncy song! Boing boing! |
| `(story3_p3 choice: sleepy)` | A sweet sleepy song. So gentle! |
| `story3_p4 *(if song=bouncy)*` | Genesis stood on the big stage and sang her happy bouncy song. Her voice was beautiful! Everyone clapped! |
| `story3_p4 *(if song=sleepy)*` | Genesis stood on the big stage and sang her sweet sleepy song. Her voice was beautiful! Everyone clapped! |
| `(tap on page 4)` | Clap clap clap! |
| `(tap on page 4)` | You are a star! |
| `(tap on page 4)` | Hooray! |
| `(tap on page 4)` | Encore! |
| `story3_p5` | How did Genesis feel when she sang on the big stage? |
| `story3_feelings` | Was she happy? Kind? Or proud? Tap a feeling! |
| `(feelings answers)` | Happy! Genesis felt so happy! / Kind! Genesis has a kind heart! / Proud! Genesis felt proud of herself! … + "Every feeling is a good one to share. The end!" |
| `(random tap on Genesis)` | Hee hee! / La la la! / I love stories! / Tee hee, that tickles! |

## Module 2 — Sing-Along Stage (lyrics)

| Line ID | Spoken line |
|---|---|
| `stage_menu` | It's the Sing-Along Stage! Pick a song, and let's sing together! You can tap the instruments too! |
| `stage_your_turn` | Your turn! |
| `stage_mic_on` | Sing into the microphone, and watch the stage light up! |
| `stage_mic_fallback` | The microphone is sleeping right now. That's okay! Let's tap the instruments instead! |
| `song_abc_intro` | The ABC Princess Song! I sing first, then it's your turn! |
| `song_abc_l1` | A B C D E F G  *(melody: C5 C5 G5 G5 A5 A5 G5)* |
| `song_abc_l2` | H I J K L M N O P  *(melody: F5 F5 E5 E5 D5 D5 D5 D5 C5)* |
| `song_abc_l3` | Q R S, T U V  *(melody: G5 G5 F5 E5 E5 D5)* |
| `song_abc_l4` | W X, Y and Z  *(melody: G5 G5 F5 E5 D5)* |
| `song_abc_l5` | Now I know my A B Cs  *(melody: C5 C5 G5 G5 A5 A5 G5)* |
| `song_abc_l6` | Sing along with Genesis!  *(melody: F5 F5 E5 E5 D5 D5 C5)* |
| `song_count_intro` | The Count to 10 Royal March! I sing first, then it's your turn! |
| `song_count_l1` | One, two, three, four, five!  *(melody: C5 D5 E5 F5 G5)* |
| `song_count_l2` | March, march, royal march!  *(melody: G5 G5 E5 C5 G4)* |
| `song_count_l3` | Six, seven, eight, nine, ten!  *(melody: A4 B4 C5 D5 E5)* |
| `song_count_l4` | Count with Genesis again!  *(melody: G5 E5 D5 E5 C5)* |
| `song_rainbow_intro` | The Colors of the Rainbow! I sing first, then it's your turn! |
| `song_rainbow_l1` | Red, orange, yellow too!  *(melody: C5 E5 G5 E5 C5)* |
| `song_rainbow_l2` | Green and blue and purple, ooh!  *(melody: D5 F5 A5 G5 E5 C5)* |
| `song_rainbow_l3` | Pink like a pretty flower!  *(melody: E5 G5 A5 G5 E5)* |
| `song_rainbow_l4` | Rainbow colors, sparkle power!  *(melody: C5 D5 E5 G5 C6)* |
| `song_feelings_intro` | The When I'm Happy, I Can Sing! I sing first, then it's your turn! |
| `song_feelings_l1` | When I'm happy, I can sing! La la la!  *(melody: C5 C5 E5 G5 G5 A5 G5 E5)* |
| `song_feelings_l2` | When I'm sad, I hug a friend.  *(melody: A4 A4 C5 D5 C5 A4)* |
| `song_feelings_l3` | When I'm mad, I take a breath.  *(melody: D5 D5 F5 E5 D5 C5)* |
| `song_feelings_l4` | When I'm kind, my heart shines bright!  *(melody: C5 E5 G5 A5 G5 C6)* |

All song lyrics are original to this app (the ABC melody is the traditional public-domain tune). Optional full-song music beds go in `assets/audio/music/` using the names in `assetManifest.js`.

## Module 3 — Sparkle ABCs

| Line ID | Spoken line |
|---|---|
| `abc_menu` | Welcome to the Letter Garden! Tap the butterfly to hear letter sounds, the star to trace letters, or the treasure chest to build words! |
| `abc_sound_A` | A says ah! A is for apple and ant! Which picture starts with ah? Drag the letter to it! |
| `abc_sound_B` | B says buh! B is for butterfly and bear! Which picture starts with buh? Drag the letter to it! |
| `abc_sound_C` | C says kuh! C is for cat and cupcake! Which picture starts with kuh? Drag the letter to it! |
| `abc_sound_D` | D says duh! D is for dog and drum! Which picture starts with duh? Drag the letter to it! |
| `abc_sound_F` | F says fff! F is for flower and fish! Which picture starts with fff? Drag the letter to it! |
| `abc_sound_G` | G says guh! G is for gem and grapes! Which picture starts with guh? Drag the letter to it! |
| `abc_sound_H` | H says hhh! H is for heart and hat! Which picture starts with hhh? Drag the letter to it! |
| `abc_sound_M` | M says mmm! M is for moon and mouse! Which picture starts with mmm? Drag the letter to it! |
| `abc_sound_P` | P says puh! P is for pig and pizza! Which picture starts with puh? Drag the letter to it! |
| `abc_sound_S` | S says sss! S is for star and sun! Which picture starts with sss? Drag the letter to it! |
| `abc_sound_T` | T says tuh! T is for tiger and teapot! Which picture starts with tuh? Drag the letter to it! |
| `abc_sound_R` | R says rrr! R is for rainbow and rabbit! Which picture starts with rrr? Drag the letter to it! |
| `(sound match: right)` | Yes! *[Letter]*, *[sound]*, *[word]*! Great job! *(dynamic)* |
| `(sound match: hint)` | Ooh, that's a *[word]*! *[word]* starts with *[sound]*. Let's find the one that says *[sound]*! *(dynamic)* |
| `abc_trace_line` | Let's trace a straight line! Put your finger on the glowing dot and follow the stars! |
| `abc_trace_circle` | Let's trace a circle! Put your finger on the glowing dot and follow the stars! |
| `abc_trace_L` | Let's trace the letter L! Put your finger on the glowing dot and follow the stars! |
| `abc_trace_T` | Let's trace the letter T! Put your finger on the glowing dot and follow the stars! |
| `abc_trace_I` | Let's trace the letter I! Put your finger on the glowing dot and follow the stars! |
| `abc_trace_V` | Let's trace the letter V! Put your finger on the glowing dot and follow the stars! |
| `abc_trace_A` | Let's trace the letter A! Put your finger on the glowing dot and follow the stars! |
| `abc_trace_H` | Let's trace the letter H! Put your finger on the glowing dot and follow the stars! |
| `abc_trace_nudge` | Touch the glowing dot to start! |
| `(trace done)` | Wow! You traced *[shape]*! Magic sparkles everywhere! *(dynamic)* |
| `abc_word_CAT` | Let's spell cat! C, A, T. Drag the letters into the treasure chest! First, find C! |
| `abc_word_SUN` | Let's spell sun! S, U, N. Drag the letters into the treasure chest! First, find S! |
| `abc_word_DOG` | Let's spell dog! D, O, G. Drag the letters into the treasure chest! First, find D! |
| `abc_word_STAR` | Let's spell star! S, T, A, R. Drag the letters into the treasure chest! First, find S! |
| `abc_word_SING` | Let's spell sing! S, I, N, G. Drag the letters into the treasure chest! First, find S! |
| `(word builder)` | Now find *[letter]*! / That's *[letter]*! We need *[letter]* next… / *[C, A, T]*. *[cat]*! You spelled *[cat]*! |

## Module 4 — Count & Sort

| Line ID | Spoken line |
|---|---|
| `count_menu` | Welcome to the Counting Castle! Tap the basket to count, the triangle for shapes, the paint for colors, or the star and heart for patterns! |
| `count_<thing>_<n>` | Let's count *[n]* *[gems / cupcakes / stars / flowers]*! Put them in the royal basket, one at a time! *(dynamic: n = 2–10)* |
| `(counting)` | One! Two! Three! Four! Five! Six! Seven! Eight! Nine! Ten! … then "*[n] [things]*! You counted *[n]*! Hooray!" |
| `shape_circle` | This is a circle! Can you drag the circle into its sparkly matching shape? |
| `shape_square` | This is a square! Can you drag the square into its sparkly matching shape? |
| `shape_triangle` | This is a triangle! Can you drag the triangle into its sparkly matching shape? |
| `shape_star` | This is a star! Can you drag the star into its sparkly matching shape? |
| `shape_heart` | This is a heart! Can you drag the heart into its sparkly matching shape? |
| `color_red` | What color is this? It's red! Put it in the red basket! |
| `color_blue` | What color is this? It's blue! Put it in the blue basket! |
| `color_yellow` | What color is this? It's yellow! Put it in the yellow basket! |
| `color_green` | What color is this? It's green! Put it in the green basket! |
| `color_purple` | What color is this? It's purple! Put it in the purple basket! |
| `color_pink` | What color is this? It's pink! Put it in the pink basket! |
| `color_orange` | What color is this? It's orange! Put it in the orange basket! |
| `pattern_star_heart` | star, heart, star, heart, star... what comes next? |
| `pattern_crown_note` | crown, note, crown, note, crown... what comes next? |
| `pattern_flower_butterfly` | flower, butterfly, flower, butterfly, flower... what comes next? |
| `pattern_bunny_carrot` | bunny, carrot, bunny, carrot, bunny... what comes next? |

## Module 5 — Creation Castle

| Line ID | Spoken line |
|---|---|
| `studio_menu` | It's the Creation Castle! Tap the picture frame to play with your stickers, or the dress to dress up Princess Genesis! |
| `studio_stickers` | Tap a sticker at the bottom to put it in your picture! Drag it anywhere. Tap it to make it wiggle! |
| `studio_dress` | Dress up time! Tap a color to change the dress. Tap a crown to change the crown. Tap the sparkles to twirl! |
| `(dress-up)` | The *[color]* dress! So beautiful! / A sparkly tiara! / A royal crown! / A flower crown! / A twinkle star crown! / Twirl, twirl, twirl! You look like a real princess! |
| `(locked sticker)` | That sticker is still a surprise! Play a game to earn *[sticker name]*! |
