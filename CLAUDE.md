# Easy Peasy English: Instructions For Claude

Read this file, `FACTS.md`, `TASKS.md` and (for any lesson, quiz or game work) `LESSON-RULES.md` at the start of every session, before doing any work.

## Who
- Easy Peasy English: an online English school in Pakistan. Website: https://easypeasyeng.net (WordPress, Elementor, Hello Elementor theme, Hostinger, LiteSpeed Cache).
- The owner writes in Roman Urdu. **Always reply in Roman Urdu.**

## Folders
| Folder | What |
|---|---|
| `plugins/easy-peasy-lms/` | The LMS: student, parent, teacher and admin portals, groups, homework, attendance, live class room, registration, lesson library |
| `plugins/easy-peasy-games/` | Public games plugin (free level, paid levels locked), CEFR categories, scorecard |
| `plugins/easy-peasy-wordpower/` | WordPower: word learning game (page /wordpower/, shortcode `[easy_peasy_wordpower]`) |
| `plugins/easy-peasy-level-test/` | English level test (page /level-test/, shortcode `[easy_peasy_level_test]`) |
| `plugins/easy-peasy-mascot/` | Peasy, the talking 3D homepage guide (shortcode `[easy_peasy_mascot]`) |
| `plugins/easy-peasy-seo/` | SEO page of the Social Studio (/social-studio/seo/, admin only): website check, Google titles, searches, target words, old addresses, plan |
| `mascot-preview/` | Stand-alone preview page of Peasy (published as a claude.ai artifact) |
| `audio-tests/` | Short ElevenLabs test lines for pronunciation checks |
| `tools/figma-nav-plugin/` | Old Figma helper plugin |

When a plugin changes: raise its version number, build a zip named `<plugin>-v<version>.zip` (folder name inside the zip = plugin folder), send it to the owner, and update `TASKS.md`. The owner uploads plugins herself.

## Rules From The Owner (Always)
1. **Check `FACTS.md` and the website before writing any copy. Never guess.** No free demo and no free trial. A "trial class" can be booked, but never call it free or paid.
2. **Headings, titles, buttons, tags and card names** follow the normal English rules for titles (owner, 31 Dec 2026; this replaces the old "every word" rule). The first word, the last word and all important words start with a capital letter. Small words in the middle stay small: a, an, the, and, but, or, to, of, in, on, at, for, with, from, by. Examples: "Greetings and Polite Words", "Play a Quick Game", "Back to the Map", "Log In", "3 to 5 Years". Long sentences stay normal.
3. **Show every voice script first** and generate ElevenLabs audio only after the owner says yes.
4. No emojis in lessons, games or the website UI. Original designs only: never copy a specific existing game or website.
5. No fake testimonials, statistics, prices, results or guarantees.
6. Pictures: no pig imagery, no real photos of girls or women (cartoon girls in hijab are fine). Stock photos only CC0 or Public Domain. Do not use Canva AI.
7. Only make live changes that cannot break the existing website. Never publish blog posts yourself (only the daily blog task publishes its own new post, by the owner's choice), and never edit or delete published posts, pages, users or plugins unless the owner asks. Do not edit Elementor pages through the REST API.
8. Never ask for passwords in chat. The network proxy adds the admin login for easypeasyeng.net; never print it.
9. Keep the owner's personal email private.
10. **No grammar mistakes in any work** (owner, 30 Dec 2026): pages, lessons, quizzes, games, blogs, ads, SEO titles, buttons, emails, guides, scripts. Before anything is sent, saved on the website or published, print the finished text as plain text and proofread it line by line, as a separate step after writing. Check every heading, button, answer option and feedback message for:
   - grammar: subject and verb, tense, articles (a, an, the), prepositions, plurals, punctuation, full sentences;
   - natural English: no word for word translation from Urdu, no strange short phrases, one idea per sentence;
   - one spelling style in the whole piece (British, e.g. practise as a verb, organise, centre; keep "Enroll" as on the website);
   - Urdu and Roman Urdu text: correct spelling, gender and sentence endings.
   Read it once more after every edit. If a sentence is in doubt, write it in a simpler way.

## ElevenLabs (Voice)
- Voice: "Monika Sogam - Lively E-Com Support", id `ohvvU75FpBEB8fdaLOMh`. Model `eleven_v4`, with tags like [excited], [happy], [curious], [warmly]. Flow id `of6lIhtJvCZnbcfH9hNL`.
- Write the script in Devanagari for natural Urdu/Hindi sound. English words that are said wrong go in IPA between slashes: IELTS `/ˈaɪɛlts/`, letter `/ˈlɛtər/`, essay `/ˈɛseɪ/`.
- Always `generations_count: 1`. Never retry a generation call (it charges again). Use `estimate_only` first for long scripts.
- Free plan: 10,000 credits a month. Credits reset around the 11th of each month.

## Scheduled Tasks (Run In The Cloud)
- Daily blog (09:47 PKT): one storytelling post with SEO (focus keyword, meta description, slug) and course/games/WordPower links, published automatically (owner asked on 29 Dec 2026). Links: `docs/BLOG-LINKS.md`.
- Easy Peasy Games: 10 new games daily with photos (12:47 PKT).
- WordPower: 10 new word batches (1,000 words) daily until 40,000 words (14:13 PKT).
- LMS lessons: batches of lessons with quizzes and games, with a day summary (19:23 PKT).
