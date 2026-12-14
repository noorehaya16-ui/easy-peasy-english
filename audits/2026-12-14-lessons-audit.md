# Lessons Audit: 14 December 2026

Audit only. Nothing on the website was changed.

## What Was Checked
| Part | Count | How |
|---|---|---|
| Kids lessons (Pre A1, A1, A2) | 350 lessons, 575 games | Full check of the lesson data inside the LMS plugin (`data/kids-course.json.php`) |
| Phonics | 49 lessons, 42 sounds | Full check of `includes/phonics.php` and the sound files |
| Adult lessons made by the daily task (Basic, Spoken, B1, Business) | 250 lessons, 250 quizzes, 250 games | Titles and lesson/quiz/game sets only. **Their content cannot be read from outside yet** (see "Not Checked") |
| Games system (shared by all lessons) | 1 | Checked against the owner's game rules (LESSON-RULES.md, section 5) |

## Result In Short
- **Kids lessons are mostly correct.** All 575 game answers exist in their options, no repeated options, no missing instructions, every picture has a 3D image, no real spelling mistakes (only Urdu food names, British spellings and deliberate mistakes such as "goed" and "eated" for correction).
- **11 first-sound mistakes** in kids "Phonics and Song" games (below). These are wrong for phonics.
- **1 teacher note is shown to the child** (K-PA1-002).
- **Phonics:** all 42 sound files exist. **14 pictures do not match their word or sound** (below).
- **Games system:** 6 of the owner's required features are missing (below).
- **Levels:** "B1" and "Spoken English Course" are two separate levels with similar adult lessons (219 items each). The owner asked about this before. There is no IELTS level.
- **Pictures:** 549 lessons have no cover picture (A1 100, A2 100, B1 73, Spoken 73, Business 72, Pre A1 50, Phonics 49, Basic 32).

## 1. Kids: First Sound Games (Wrong For Phonics)
In "First sound" games the child hears a word and taps its first letter. These words do not start with that letter's own sound:

| Lesson | Word | Answer Now | Problem | Suggestion |
|---|---|---|---|---|
| K-PA1-019 Shapes | circle | C | C here says /s/ | use "cake" or "cup" for C, or remove |
| K-PA1-024 Numbers 1 to 10 | one | O | starts with /w/ | remove (use "octopus" for O) |
| K-PA1-024 Numbers 1 to 10 | three | T | "th" is a different sound | use "ten" or "two" |
| K-PA1-029 Farm Animals | sheep | S | "sh" is a different sound | use "sun" or "sock"; or answer "sh" |
| K-PA1-069 Clothes | shirt | S | "sh" | use "socks" |
| K-PA1-069 Clothes | shoes | S | "sh" | use "skirt" or "scarf" |
| K-PA1-084 At School | chair | C | "ch" is a different sound | use "crayon" |
| K-PA1-099 Days of the Week | Thursday | T | "th" | use "Tuesday" |
| K-PA1-109 Sea Animals | shark | S | "sh" | use "seal" or "starfish" |
| K-PA1-109 Sea Animals | whale | W | "wh" spelling | use "water" or "wave" |
| K-PA1-129 Numbers 11 to 20 | thirteen | T | "th" | use "ten" or "twelve" |

## 2. Kids: Text Problem
| Lesson | Problem |
|---|---|
| K-PA1-002 Hello and Me: Speak and Play | The "Say it!" card shows a teacher note to the child: "in the app, the child taps the microphone and says "Hello! I am ___." The teacher listens later and gives a star." It should show only: "Hello! I am ___." |

## 3. Phonics: Pictures That Do Not Match (Owner's Picture Rules)
| Sound | Word | Picture Now | Problem | Better Word |
|---|---|---|---|---|
| j | jam | honey pot | shows honey, not jam | jeep, jug |
| z | zip | face with zipped mouth | not a zip | zigzag, zero (already there) |
| z / oo | zoo | giraffe | a giraffe is not a zoo | boot, spoon (already there) |
| y | yak | water buffalo | wrong animal | yogurt (dahi), yo-yo (already there) |
| y | yes | tick mark | not a picture of "yes" | yellow (already there) |
| qu | quack | duck | shows a duck | quilt |
| qu | quiet, quiz | finger on lips, question mark | hard to picture | queen (already there) |
| ie | cried, flies | crying face, fly | past tense and plural: hard for 3–5 year olds | fries, magpie |
| ue | rescue, value, barbecue | ring buoy, dollar sign, meat | hard words, not clear | glue, blue |
| th | this, that | pointing hands | hard to picture | feather (already there), mother |
| i | in | inbox tray | not clear | ink, insect (already there) |
| oi | soil | small plant | shows a plant, not soil | coin, oil (already there) |
| blending | sit | chair | a chair is not "sit" | pin, tin (already there) |
| blending | jam, zip | honey pot, zipped mouth | same as above | jug, zigzag |

Also worth knowing: in "e" (bed), "o" (dog), "u" (bus, sun) the sound is in the middle of the word, not at the start. That is fine for listening, but not for "starts with" games.

**Sound files:** all 42 sounds have an mp3 file (`assets/phonics/`). None missing. Teachers can also record their own voice for any sound.

## 4. Games System: Missing Features (Owner's Rules, Section 5)
How it works now: **kids games** mark each tap right or wrong at once (with Mr. Lemon and a "Try again!" voice). **Quizzes** have a Submit button, a score in %, and a "Try again" link that starts the whole quiz again.

| Feature | Now |
|---|---|
| Right/wrong mark per question | yes |
| Score per game or quiz | yes |
| Shuffled options and tiles | yes |
| Audio (computer voice) | yes |
| Touch drag and drop | yes |
| Check Answers button | quizzes yes; kids games check each tap at once |
| Try Again | quizzes: starts the whole quiz again |
| **Show Correct Answers** | **missing** |
| **Warning when a question is left empty** | **missing** |
| **Try Again that clears only wrong answers** | **missing** |
| **Total score for the whole lesson** | **missing** |
| **Lesson progress bar** | **missing** |
| **Slow audio button** | **missing** (one fixed speed) |

## 5. Levels And Lesson Counts
| Level | Items | Note |
|---|---|---|
| Pre A1 | 150 lessons | 50 without picture (units 21–30, already on the task list) |
| Phonics | 49 lessons | separate level; the owner said phonics is part of Pre A1 |
| A1 | 100 lessons | no pictures |
| A2 | 100 lessons | no pictures |
| Basic English | 32 lessons + 32 quizzes + 32 games | |
| Spoken English | 73 + 73 + 73 | |
| **B1** | 73 + 73 + 73 | **same kind of lessons as Spoken English. The daily task still adds lessons here** |
| Business English | 72 + 72 + 72 | |
| IELTS | none | there is no IELTS level |

Every adult lesson has its quiz and its game (no set is incomplete), no titles are repeated and no title has an emoji.

## Not Checked (Needs The Owner's Go-Ahead)
The content of the 750 adult items (lessons, quiz questions and answers, game words) cannot be read from outside the website: the LMS only gives their titles. To audit their answers and spelling, the LMS plugin needs a small "read lesson" addition (admin only). The owner would upload that new version.

## Decisions For The Owner
1. Fix the 11 first-sound questions and the teacher note (kids)?
2. Change the 14 phonics pictures/words?
3. Add the 6 missing game features to the shared games system?
4. B1 and Spoken English: merge them, or keep both? Stop the daily task from adding to B1?
5. Add the "read lesson" feature so the 750 adult items can be audited?
