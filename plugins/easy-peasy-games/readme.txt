=== Easy Peasy Games ===
Contributors: easypeasyenglish
Tags: games, quiz, education, english, esl
Requires at least: 6.0
Requires PHP: 7.4
Stable tag: 1.6.3
License: GPLv2 or later

22 kinds of learning games for any WordPress site: Quiz, Quiz Show, True or False, Match Up, Memory Cards, Find the Match, Flash Cards, Balloon Pop, Pop-Up Moles, Anagram, Save the Balloons, Type the Answer, Word Search, Crossword, Make the Sentence, Missing Word, Group Sort, Speed Sort, Put in Order, Spin the Wheel, Open the Box and Speaking Cards.

== How to use ==
1. Games > Add Game. Choose a type, write the content (press "Put an example" to see the format) and Publish.
2. Every game gets its own page. Put a game on any page with [epg_game id="123"].
3. A page with all games, search and filters: [epg_games]. Options: category, type, per_page, filters="no".
4. "Logged-in members only" games ask visitors to log in (use this for paid games).
5. Games > Settings: colours, login page, members message and a small credit line.

== REST API (admins only) ==
GET  /wp-json/epg/v1/types
GET  /wp-json/epg/v1/games
POST /wp-json/epg/v1/games       {title, type, content, description, categories[], access, timer, status, ext_id}
POST /wp-json/epg/v1/games/<id>  (change a game)
New games are only data, so adding games never needs a plugin update.

== Changelog ==

= 1.6.0 =
* All games can be installed on a phone as one app, "English Games", with its own icon and full screen. New games appear in it without an app update.

= 1.2.0 =
* Updates from the Media Library: upload easy-peasy-games-vX.Y.Z.zip as an admin and WordPress offers the update.
* Free sign-up to play: visitors give their name and email (WhatsApp optional). See them under Games → Players, with a CSV download.
* Levels: every game is split into up to 3 levels. Level 1 is free; the other levels are shown blurred with a lock and open for course students, teachers and admins. Locked levels are never sent to the browser.
* How to play is shown in English and Urdu.
* True or False can show a reason in English and Urdu after each answer.
* Speaking games (wheel, boxes, cards): the player speaks into the microphone (or types), sees the words and gets the English checked, with mistakes fixed.

= 1.1.1 =
* Crossword fits on small phones.
* Game categories are shown in level order (Kids Pre A1, A1, A2, then Adults A1 to B2) and empty ones are hidden.

= 1.1.0 =
* Drawn icons instead of emoji everywhere.
* Cover picture for each game (Featured image, or cover_id in the API), with a slow moving animation.
* Groups and sub-groups: categories like "Kids > Vocabulary", with quick group buttons above the games.
