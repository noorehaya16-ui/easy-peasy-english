# New Lessons: How to Make Them (Goal: 10,000 Lessons)

Owner's rules: English only (no Hinglish), no mistakes, no repeated topics, each group of 100 in a different format, every adult lesson with games. New lessons go to the library only; nothing is released to students.

## Steps for One Run
1. `git pull -q --rebase --autostash origin main`. Read CLAUDE.md, FACTS.md, LESSON-RULES.md section 8 and its Language Check, and this file.
2. Choose the level: the one in the list below with the fewest lessons that the live site knows (GET `/wp-json/epe/v1/lessons?level=<level>`; `levels` shows topics and counts). Read all live titles of that level first. Never repeat a topic, also not with other words.
   Order: business-starter, business-advanced, basic, then b2, c1, ielts (only when the live site lists them: they came with LMS 1.30.0), then spoken, b1, business. Spread the lessons evenly over the topics (weeks) of the level.
3. Write 10 lessons per file: `content/lesson-new/<level>/partNN.txt`. Syntax and quality example: `business-starter/part01.txt`.
4. Proofread the file line by line (see below), correct it, then build: `python3 -I content/lesson-new/build_new.py <file> <level> content/lesson-new/<level>/built-NN`. It must say `errors: 0`.
5. Proofread a second time, now only the questions: for each one, is exactly one option right? Is the reply really in the text? Do sums, times, days and counted things match in the whole lesson?
6. `python3 -I tools/push-new-lessons.py content/lesson-new/<level>/built-NN <file> --dry`, then without `--dry`. It must say `problems: 0`.
7. With push access: commit and push to main after each file and write the new total in TASKS.md (goal 10,000). Scheduled runs have no push access and skip this; the live site is the record.
Fewer good lessons are better than many with mistakes. Stop early when you cannot check properly.

## Formats (Change After Every 100 Lessons)
All sections stay (the builder checks them); the format decides what the lesson is about and which part is longest.
1. Classic (a situation at work or in life) 2. Story (one story runs through all parts) 3. Role-play (the situation cards lead) 4. Error clinic (ten common mistakes) 5. Real task (form, ticket, email, app) 6. Case study (a problem with a decision) 7. Vocabulary workshop (word families, collocations) 8. Listening first (announcement, voicemail, interview) 9. Debate (two sides, polite disagreement) 10. Pronunciation and fluency (stress, linking, short talks)
In use: Classic (lessons 1 to 100).

## Sections
- Business levels: Lead In, Vocabulary and Collocations (8 words), Useful Phrases (6), Model Dialogue / Model Email, Listening (4 questions), Reading (an own short story with a turn, 4 questions), Grammar in Context (4), Practice (3 exercises), Case Study, Writing, Professional Tip, Homework. Games: role-play, order, mistake, race, sort, gaps, and a quiz with 8 questions.
- Basic, Spoken, B1, B2, C1, IELTS: Warm Up, New Words and Phrases, Pronunciation, Grammar Box, Dialogue, Listening, Reading, Practice, Speaking Task, Writing, Real Life Tip, Homework. The same games and quiz. IELTS lessons train one real task type and never promise a band score.
- CEFR: A1/A2 short sentences and simple tenses; B1 about 150 words of reading; B2, C1 and IELTS 220 to 380 words and harder language.

## Language
- British spelling. Headings and titles: normal English title rules (small words stay small). No emojis. No "answer" or "key" in headings.
- Pakistani and international names and places; no real brands, no real people, no invented statistics, no pig, alcohol or dating. Never call a trial class free or paid.
- Made-up phone numbers only: 0300 1234567, 0300 5551234, 0321 7654321.
- Mistakes that were found on 2 January: a wrong count inside a story ("two words" that were three), "Good morning" at lunchtime, an email with four sentences and a question that said three, a model longer than the task allows, a day plan where a person had no break, choices that differ only by a capital letter (not clear before LMS 1.30.0).
- In the gaps game an extra word must not fit any gap. In the order game only one order may be possible.
