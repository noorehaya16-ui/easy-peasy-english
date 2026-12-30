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
| `plugins/easy-peasy-mascot/` | Peasy, the talking 3D homepage guide (shortcode `[easy_peasy_mascot]`) |
| `plugins/easy-peasy-social/` | Social Studio (page /social-studio/, admins only): makes pictures, carousels, reels and long videos, calendar, Inbox, Results, publishes to Facebook, Instagram and YouTube; public /links/ page |
| `mascot-preview/` | Stand-alone preview page of Peasy (published as a claude.ai artifact) |
| `audio-tests/` | Short ElevenLabs test lines for pronunciation checks |
| `tools/figma-nav-plugin/` | Old Figma helper plugin |

When a plugin changes: raise its version number, build a zip named `<plugin>-v<version>.zip` (folder name inside the zip = plugin folder), send it to the owner, and update `TASKS.md`. The owner uploads plugins herself.

## Rules From The Owner (Always)
1. **Check `FACTS.md` and the website before writing any copy. Never guess.** No free demo and no free trial. A "trial class" can be booked, but never call it free or paid.
2. **Headings in Title Case:** every word of headings, titles, buttons, tags and card names starts with a capital letter. Long sentences stay normal.
3. **Show every voice script first** and generate ElevenLabs audio only after the owner says yes.
4. No emojis in lessons, games or the website UI. Original designs only: never copy a specific existing game or website.
5. No fake testimonials, statistics, prices, results or guarantees.
6. Pictures: no pig imagery, no real photos of girls or women (cartoon girls in hijab are fine). Stock photos only CC0 or Public Domain. Do not use Canva AI.
7. Only make live changes that cannot break the existing website. Never publish blog posts yourself (only the daily blog task publishes its own new post, by the owner's choice), and never edit or delete published posts, pages, users or plugins unless the owner asks. Do not edit Elementor pages through the REST API.
8. Never ask for passwords in chat. The network proxy adds the admin login for easypeasyeng.net; never print it.
9. Keep the owner's personal email private.

## ElevenLabs (Voice)
- Voice: "Monika Sogam - Lively E-Com Support", id `ohvvU75FpBEB8fdaLOMh`. Model `eleven_v4`, with tags like [excited], [happy], [curious], [warmly]. Flow id `of6lIhtJvCZnbcfH9hNL`.
- Write the script in Devanagari for natural Urdu/Hindi sound. English words that are said wrong go in IPA between slashes: IELTS `/ˈaɪɛlts/`, letter `/ˈlɛtər/`, essay `/ˈɛseɪ/`.
- Always `generations_count: 1`. Never retry a generation call (it charges again). Use `estimate_only` first for long scripts.
- Free plan: 10,000 credits a month. Credits reset around the 11th of each month.

## Scheduled Tasks (Run In The Cloud)
- Daily blog (09:47 PKT): one storytelling post with SEO (focus keyword, meta description, slug) and course/games/WordPower links, published automatically (owner asked on 29 Dec 2026). Links: `docs/BLOG-LINKS.md`.
- Easy Peasy Games: 10 new games daily with photos (12:47 PKT).
- WordPower: 3 new word batches daily (14:13 PKT).
- Social Auto Pilot (Fridays 16:41 PKT): one social post for every day of the next week (reels, carousels, pictures) and one long video, as drafts for the owner to approve in Social Studio. Never approves or publishes.
- LMS lessons: batches of lessons with quizzes and games, with a day summary (19:23 PKT).
