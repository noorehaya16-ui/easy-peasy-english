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

## 8. International Standard Formats (Owner Decided 22 Dec 2026)
The owner approved the Spoken sample (lesson 400, `content/lesson-upgrade/`) and chose these formats. Keep all existing content (rule 1); add the missing parts around it. No emojis, Title Case headings, Pakistani names and places, CEFR badge in the Goal.

### A. Adults (Basic, Spoken, B1) — about 30 to 40 minutes
1. Goal: CEFR level + 3 or 4 "I can" statements
2. Warm Up Questions
3. New Words And Phrases (word, simple meaning, example)
4. Pronunciation (one point: stress, intonation, linking or a sound) + 2 or 3 choice questions
5. Learn It / Grammar Box (table, examples, one tip)
6. Dialogue (Listen buttons come with this heading)
7. Listening: Check Your Understanding (5 or 6 choice questions about the dialogue)
8. Reading: a short original text (120 to 200 words) + 5 True/False or choice questions
9. Practice: the old exercises made interactive (`[[gap]]`, `[[*right / wrong]]`, `[[write: model]]`)
10. Speaking Task (situation cards, useful reactions, what the teacher listens for)
11. Writing (40 to 80 words, model answer with `[[write: ...]]`, a checklist)
12. Real Life Tip
13. Self Check ("I can" list)
14. Homework (+ "play all the games")
15. Answers (teachers only)
Games (separate game lessons titled `<lesson title> – <Game Name>`): Role-Play, Put It In Order, Find The Mistake, Word Race, Sort It (5 games; Fill The Gaps as a 6th when useful). The old quiz and word game stay.

### B. Business English (all three levels) — 40 to 45 minutes
1. Goal: CEFR + business skill ("I can open a meeting")
2. Lead-In: one office situation and 2 or 3 questions
3. Key Vocabulary And Collocations
4. Useful Phrases (meeting / email / phone, by function)
5. Model: an email or a meeting transcript (heading with "Dialogue" or "Model Email")
6. Listening: questions about the model
7. Reading: a short case or article + questions
8. Grammar In Context
9. Practice (interactive)
10. Case Study: role cards A and B, a goal for each
11. Writing: email or short report + model + checklist
12. Professional Tip (etiquette, culture, international business)
13. Self Check + Homework + Answers
Games: Role-Play, Put It In Order (email builder), Find The Mistake, Word Race, Sort It (Formal / Informal), Fill The Gaps (6 games).

### C. Kids (Pre A1, Phonics, A1, A2) — 30 minutes
Owner choices: instructions in English **and Urdu** (Urdu line under each instruction, class `epe-urdu`), song or chant, picture story, trace and write, speak and record.
1. Goal: CEFR badge + 2 or 3 short "I can" lines (English + Urdu)
2. Warm Up (a question with a picture)
3. New Words (the pack words: picture, audio, Urdu)
4. Song Or Chant (short, repeating, uses the new words; Listen button)
5. Picture Story (5 to 8 short lines with 3D pictures) + 3 choice questions
6. Practice (tap the answer, fill one word; very short)
7. Trace And Write (letters/words to trace, then copy one sentence)
8. Speak And Record (the sentence pattern; the child records)
9. Parent Corner (Urdu: what we learned, 5 minutes at home)
10. Homework
Games tab (pack games, 6 or 7): flashcards, listen_and_tap, memory_match, sentence_builder, story_order, trace, speak_and_record (reading_quiz from A1 up; phonics adds sound_pick, picture_sound, blend_it).

### Pushing Live
`tools/push-lesson-upgrade.py <file.json>`: needs LMS 1.11.0 or newer live (games follow their lesson to students). It saves a backup of each lesson first (`audits/backups/`), updates the lesson, then adds the new game lessons (skips any that exist). `--dry` shows what would change.

### Batches (from 25 Dec 2026)
Write each lesson as a text file `content/lesson-upgrade/<level>/<id>.txt` and build with `python3 -I content/lesson-upgrade/build_md.py content/lesson-upgrade/<level> <folder with the live lessons as id.json>`. The builder stops if an old section is not kept (or not listed under `@replaced`, for old exercises that were made interactive), if a needed section is missing, or if a heading has "answer" or "key" in it (live LMS below 1.19.1 hides such sections from students). Read live lessons one at a time, not many at once.

Kids and Phonics are built from short specs plus what the live lesson already has (words, story, song, plan):
- `build_kids.py <level> <live folder> <out>`: spec `kids/<level>.txt`, 5 lessons per unit. `build_kids_review.py <live folder> <out>`: the 15 review and graduation lessons. `build_phonics.py <live folder> <out>`: spec `kids/phonics.txt`.
- Pictures only where the picture is clear (lists STORYPIC and CLEAR); for sound questions the wrong word must not hold the same sound (list SAME).
- `tools/push-lessons-bulk.py <folder> all` puts them live, 3 at a time. It stops for a lesson with another title or with content already, and keeps the old versions in `audits/backups/bulk-*.jsonl`.

Adults and Business (Spoken, Business, B1) are built from compact text files:
- `cd content/lesson-upgrade; python3 -I build_adult.py business/part08.txt <folder with the live lessons as id.json> business` (or `spoken/part01.txt ... spoken`). Many lessons per file, each starts with `@id`. The parts in `spoken/` and `business/` are the examples for the syntax. The builder stops if an old section is not used, a required section or game is missing, or a heading would be hidden from students (a heading must not contain "answer" or the word "key").
- `bash tools/push-adult-lessons.sh <spoken|business> <log file>` from the repo root puts all built lessons live that are not in the log yet; old versions go to `audits/backups/`.

### Language Check Before A Lesson Goes Live (30 Dec 2026, owner found a mistake in lesson 418)
Read every sentence once on its own and ask: is it right, and does it make sense?
- Time words fit the tense: "so we finished **the next day**", never a past verb with "tomorrow". "since Monday" needs "has had / hasn't been able to".
- A pronoun goes inside a phrasal verb: "pick **it** up", never "pick up it". In a gap exercise use a noun: "pick up the wallet".
- The logic of the example is right: "However" needs a contrast ("She studied hard. However, she failed.").
- "It would be better if everyone **paid**", "**on** the bus", "**on** the lawn", "**in** cash", "**hand luggage**", "**cannot**" (one word).
- A sentence shown as wrong must really be wrong, and the answer must be the natural correction.
- Quiz lines have exactly one "= answer". A second "=" shows the answer inside the question.
- A stress lesson: check every word in capitals in a dictionary (laHORE, converSAtion, COMpany, afterNOON).
- A dialogue table holds only spoken words. No instructions; stage directions only as (laughs), (quietly), (whispers): the audio skips them.
- After changing a dialogue its recording must be made again (the audio belongs to the exact text).
