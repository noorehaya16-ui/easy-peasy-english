# Planner: How Changes Are Made Without A Plugin Update

All of these work from WordPress admin (English Planner menu) and from the REST routes under `/wp-json/epp/v1/` (admin login needed for changes; the proxy adds it for Claude).

| What | Admin page section | REST route |
|---|---|---|
| Kids word pictures (file name = word, e.g. `mango.jpg`) | Kids Pictures | `POST /pics {word, url}` (url on this site; empty url removes) |
| Characters: who appears where, or own picture | Characters | `POST /chars {slot, value}` (value: peasy, minty, blu, honey, kiki, leo, none, or a picture url; empty = default) |
| Recorded voice mp3 (`say-home-en.mp3`, `say-home-ur.mp3`, `word-mango.mp3`) | Kids Voice | `POST /audio {key, url}` |
| Links to games, listening sources, word sources, reading, videos; a sound; a picture; a note; a different task text | Extras | `POST /extras {type, scope, op, ...}` |
| Access codes (make, switch off, reset devices) | Make Access Codes | admin only |
| Tour voice (Peasy, Urdu): `tour-adults-1-ur.mp3` ... `tour-kids-8-ur.mp3`, `tour-adults-offer-ur.mp3`, `tour-adults-done-ur.mp3` | Kids Voice (same upload box) | `POST /audio {key, url}` |
| Progress emails (list, counts) | Progress Emails | students use the Progress page; `POST /report/subscribe`, `/report/send`, `/report/stop` need the student's code |

## Extras
- `type`: `adults` or `kids`.
- `scope` (where it shows): `all` (every day) | `type:<daytype>` (e.g. `type:listen`) | `unit:<1-6>` (one month, shown on the month page) | `unit:<1-6>:type:<daytype>` | `day:<1-180>`.
- Day types: adults `vocab listen speak read write grammar free catch lock`; kids `word listen speak read write play free catch show`.
- `op`:
  - `add_link` `{kind, title, url}`; kind is `game`, `listen`, `words`, `read`, `video` or `other`.
  - `remove_link` `{index}`
  - `set` `{audio, image, note, task, task_ur}` (empty string removes one). `task` and `task_ur` replace that day's task text.
  - `clear` removes everything at that scope.
- Links on scope `all` also appear in the Resources list (More page, and Library for adults).
- Extras on a locked day (after the open first week) reach the student only with a valid code.
- `GET /extras` (admin) lists everything.

Example, a listening source on every Listening Day of Month 2:
`POST /extras {"type":"adults","scope":"unit:2:type:listen","op":"add_link","kind":"listen","title":"BBC Learning English","url":"https://www.bbc.co.uk/learningenglish"}`

## Content itself
The 180 days of text live in `plugins/easy-peasy-planner/data/` and are built by `tools/planner-build/build_data.py` (and `urdu_data.py`). Changes there need a new plugin version.

## Kids Stickers
- Default: har mukammal din par Peasy aur doston ka ek sticker (built in).
- Apne sticker: WordPress admin > English Planner > Kids Stickers > upload (PNG/SVG/WebP). Upload hone par wo built-in ki jagah din ba din lagte hain. Hatane ke liye Remove.
- Claude se: REST `epp/v1/stickers` (POST `{url}` add, `{remove:index}` delete).

- Urdu font: `assets/fonts/jameel-noori-nastaleeq-planner.woff2` is made by `tools/planner-build/build_font.py` from the full font (in git history: `git show ac86ff1:plugins/easy-peasy-planner/assets/fonts/jameel-noori-nastaleeq-subset.woff2`). Run it again after adding a lot of new Urdu text. New words still join correctly without it.
