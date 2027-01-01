
## 1.7.0
- **Google:** every category page has its own title, description, heading and sharing picture (before: "Grammar Archives" on 6 pages). A new category gets them by itself. Text written in Yoast always wins (`includes/seo.php`, `includes/seo-categories.php`).
- Long game titles are no longer cut by the school name. A new game without a Google description uses its own "This game helps..." sentence.
- **More Games Like This** under every game, and **Find Games By Level** under the list of all games.
- Category pages show up to 60 games (before: 15, without a second page).
- Kids Games and Adults Games: "All Levels" now stays inside kids or adults.
- Phone: the page numbers under the games list no longer make the page wider than the screen.
- Google learns that a game is a learning exercise, with its level (schema).

## 1.6.3
- Speaking games (Spin The Wheel, Open The Box, Speaking Cards) help with the problems people have when they speak:
  Help Me Start (sentence starters, tap to use), Useful Words (tap to hear), Urdu Meaning of the question, Answer Plan (answer, reason, example),
  Think Time (15 seconds to plan in English), Record My Voice and Listen To Myself (stays on the device), and after Check My English:
  a check of the 3 parts, a "Say More" question, seconds spoken and words a minute, Try Again Better, and "say the better sentence 2 times".
- Premium levels stand out: locked levels are gold cards with a crown ("Premium · Level 2 · Unlock with a course"); a tap takes you to the premium card. The premium card (frosted glass over soft purple, pink and gold circles, gold tag and line; glass locked cards with a gold crown) shows how many more questions wait in the premium levels, four benefits, Enroll Now (gold) and Book a Trial Class (WhatsApp), and "Already a student? Log in". After the free level it says "Great Job! Ready for the Next Level?". Guests see it too, under the sign-up box. Game cards in the list show "Level 1 Free" and "2 Premium Levels".
- Buttons and headings follow normal English title rules (owner, 31 Dec 2026).
- New speaking card format: `question | starter / starter | word, word | Urdu meaning`. Without help parts, starters are made from the question.

## 1.6.2
- "Get The App" button on every page of the website (bottom left, phones and computers). On games pages it installs the English Games app or shows the steps (iPhone, Android, computer, with Urdu). On other pages it opens /games/ and shows the steps there. Hidden inside the app, on LMS and WordPower app pages, and after the small x (until the browser is closed).

## 1.6.1
- 22 new built-in pictures: numbers one to twelve except ten (counting stars, our own design; ten keeps its old picture) and actions run, walk, swim, clap, sleep, dance, wave, write, ride, climb, play (Fluent Emoji 3D, MIT licence). Use them as pic:three or pico:run.

## 1.5.1
- Tall quiz pictures (like the idiom posters) are shown big enough to read (up to 640px high), instead of 220px.

## 1.5.0
- New players get an email with a "Confirm My Email" button; log in opens after the email is confirmed (link works for 2 days, can be sent again). Shared with WordPower: one confirmed email works for both. Old players are not changed.
- A wrong password shows a clear message. Sign-up titles show again.
- Games page: tabs All Games, Kids Games (`?epg_for=kids`), Adults Games (`?epg_for=adults`) and Flashcards, with a card for the /flashcards/ page.

## 1.4.0
- Colours: baby pink page, royal purple (#5b2a86) buttons and head, white glass cards (backdrop blur), gold and rose accents. Solid colours only, no gradients.

## 1.3.0: Premium Look, Real Phonics Sounds And 3D Pictures
- New calm, premium design for every game (brand plum and rose, soft cards, A/B/C/D answer badges, big picture answer cards).
- The old default violet/pink colours now show as the brand colours.
- `pic:ship` anywhere a word can go shows a built-in 3D picture (Fluent Emoji 3D, MIT licence) with the word under it. 190 kids words in `assets/pics/` (file name = word).
- `snd:sh` plays a real phonics recording from `assets/phonics/` (42 sounds, the same as the LMS). In a quiz, a line `snd:sh` gives a big Listen button that plays by itself. A group name can be a sound: `snd:sh: pic:ship, pic:fish`.
- Example phonics quiz question:
  ```
  Listen. Which picture starts with this sound?
  snd:sh
  * pic:ship
  - pic:chair
  - pic:thumb
  ```
- `pico:ship` = the picture without the word (spelling and listening games). `sndo:sh` = the sound button without the letters (the player must listen).
- A sound in the clue (Balloon Pop, Pop-Up Moles, Find The Match) plays by itself when it appears.
- New calm look for Match Up rows and Pop-Up Moles.
- `content/games-v13/phonics-and-vocab-update.json` holds the new content for the 17 live Pre A1 phonics and vocabulary games; `tools/push-games-v13.py` puts it live (it stops if the live plugin is older than 1.3.0).
