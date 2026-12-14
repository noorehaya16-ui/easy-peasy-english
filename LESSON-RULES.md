# Lesson And Game Rules (From The Owner, 14 Dec 2026)

These rules apply to every LMS lesson, quiz and game, now and in future. Read them before touching any lesson.

## Open Questions (Waiting For The Owner)
1. **Emojis.** CLAUDE.md says no emojis in lessons and games (the owner complained about emojis on 12 Dec). These new rules ask for emojis for kids 3–9 and emoji placeholders for missing pictures. Which one wins?
2. **One self-contained HTML block per lesson.** The LMS saves lesson content through `wp_kses`, which removes `<script>` and `<style>`, and quizzes and games are drawn by the plugin from the `activity` text. Proposal: build the checking features (section 5) once in the plugin's shared quiz and game engine, so every lesson gets them, and fix each lesson's content and answers separately.
3. **"Recheck all lessons today."** There are about 649 lessons, 250 quizzes and 250 games (14 Dec). Proposal: an automatic audit of all of them first (one report table), then fixes in batches, phonics and Pre A1 first.

## 1. Update, Don't Rebuild
- Improve the existing lessons and games; do not create new ones.
- Never remove or change: headings, explanations, examples, instructions, questions, options, answers, image/audio/video URLs, links, shortcodes, LMS tracking scripts, element IDs and classes.
- Keep the original order of sections and activities.

## 2. Audit First (For Each Lesson)
- Report: total activities and questions; missing or unclear instructions; missing or wrong answers; broken games or buttons; design problems; spelling mistakes.
- Missing answer added: mark `<!-- ANSWER ADDED BY AI -->`.
- Wrong answer fixed: mark `<!-- ANSWER CORRECTED BY AI: old was "___" -->`.

## 3. Audience-Based Design (Brand Colours #682872 And #bc3265)
- Kids 3–9: playful, big icons, large text and buttons, stars and confetti, very short instructions with icons.
- Kids 10–13 and teens: modern, gamified (badges, points), fewer emojis.
- Adults: clean and professional, few or no emojis, grammar tables, respectful feedback with a short "why", scores in % (no stars).
- The owner names the audience for each lesson; if not, ask.

## 4. CEFR Levels
- Every lesson header: a CEFR badge and 2–4 can-do statements.
- Pre A1–A1: very simple English (Urdu only if the owner asks), audio for every new word, tap/match/listen games.
- A2–B1: simple English, fill blanks, sentence ordering, dialogue completion, short reading/listening.
- B2–C2: English only, error correction, paraphrasing, reading comprehension; open tasks get a model answer and a self-check list.
- Keep existing game types; change one only if it does not work or does not fit the level, and say why.

## 5. Every Game Must Have
- Check Answers (warn if any question is blank)
- Right/wrong mark for each question
- Show Correct Answers, Try Again (clears only wrong answers), Reset
- A score for each activity and a total score at the end
- Flexible text checking: ignore capitals and extra spaces; accept several correct answers
- Shuffled options; answers locked after checking
- Touch-friendly drag and drop
- Audio (speechSynthesis) with a slow-speed option
- A lesson progress bar

## 6. Technical
- Mobile first, no console errors, CSS scoped under one wrapper class so the theme is not affected.
- Questions and answers in an easy-to-edit JavaScript data object.

## 7. Output For Each Lesson
- Audit report, change log, count check (original vs updated activities and questions: must match), and the full updated code.

## Phonics Extra Rules
1. **Sounds.** speechSynthesis says letter names, not sounds: never use it for single sounds, digraphs (sh, ch, th) or blends. Keep existing sound file URLs. Missing sound: add a clear placeholder (`audio/sound-b.mp3`, `audio/sound-sh.mp3`) and list it in the audit so the owner can record it. speechSynthesis only for whole words and sentences, at slow speed. Every letter or sound card has a sound button; tapping the picture or word also plays it.
2. **Pictures.** Each picture shows exactly its word, and the word must start with the target sound (not just the letter). Avoid: owl (short o), knife (k), phone (p), giraffe (hard g), ice cream (short i). Good: ant /a/, octopus /o/, sun /s/, ship /sh/. Simple words a Pakistani child knows. Keep existing image URLs; if a picture is wrong, say so and suggest a better word. Missing picture: temporary placeholder and list it with a suggested file name (`images/ant.png`). Alt text on every image. Same size and style throughout.
3. **Game types.** Listen and tap the picture; beginning sound; odd one out; blending (c-a-t, then the word, then the picture); segmenting (drag letter tiles); rhyming pairs; sort by sound into baskets.
4. **Checking.** Correct: play the sound or word again with a happy effect. Wrong: gentle "try again" and replay the target sound. Full checking system, score in stars.
5. **Audit addition.** List missing audio files, missing pictures, and pictures that do not match their sound or word (with better words).
