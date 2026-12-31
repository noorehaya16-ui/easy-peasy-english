=== Easy Peasy WordPower ===
Stable tag: 0.7.1
Requires PHP: 7.4
License: GPLv2 or later

Learn English words. Adults: batches of 100 words, most common first (A1 to C1), and topic packs.
Kids: a word map with stations, games and stars. "I know it" / "Teach me" on every word,
practice, tests with marks, review after 1, 3 and 7 days, and a report.

Page: /wordpower (made on activation) with the shortcode [easy_peasy_wordpower].
Free sign-up: batches 1-5, free packs, first 5 kids stations. Course students, teachers and admins: everything.
New words: POST /wp-json/epw/v1/import {"words":[{track,word,pos,meaning,urdu,example,batch,packs[],station}]} (admins).

Updates: upload "easy-peasy-wordpower-vX.Y.Z.zip" to Media as an admin; WordPress shows "Update now".

Word order uses wordfreq by Robyn Speer (https://github.com/rspeer/wordfreq), data under CC BY-SA 4.0.
Meanings, Urdu and examples are written by Easy Peasy English.

== Changelog ==
= 0.7.1 =
* Headings and buttons follow normal English title rules: small words such as "and", "to", "the" and "a" are not capitalised in the middle of a title.

= 0.7.0 =
* Pictures: 1234 adult words and 197 kids words now have a picture that fits the meaning.
* Topic packs are grouped by situation (At Home And With People, When You Go Out, At Work, For Better English). Every pack has its own picture and says when you need it.
* 3D pictures: Fluent Emoji by Microsoft, MIT licence (assets/pics/LICENSE-fluentui-emoji.txt).

= 0.6.0 =
* Four quick games with the words of any set: Match Up, Quick Fire (45 seconds), Word Builder and Picture Pick. "Play A Quick Game" on the home page starts one straight away.
* Daily Missions: learn new words, play 2 games and get 5 right in a row.
* Levels with names (Word Starter to Word Master) that grow with XP, and 9 badges in My Report.
* Answers in a row are counted, with soft sounds (can be turned off) and paper confetti for good results.
* Kids stations have picture questions, and the best score of each game is kept.

= 0.5.1 =
* Fixed: 0.5.0 stopped the whole website (two functions with the same name). Do not use the 0.5.0 zip.

= 0.5.0 =
* WordPower can be installed on a phone like an app, with its own icon and full screen, from a small "Install App" card on the page. iPhone and Android steps are shown in English and Urdu. New words arrive without an app update.

= 0.4.2 =
* 23 more kids words have a picture: feelings, actions, family, ear and teacher (cartoons from the school's idiom posters), and photos for door, window and bed. 138 of 200 kids words now have one.

= 0.4.1 =
* The page title and the app no longer touch the edge of a phone screen.

= 0.4.0 =
* New look: soft clay on baby pink with royal purple, the same as the LMS and the games. Every button keeps one colour on hover, tap and click.

= 0.3.4 =
* New accounts get an email with a "Confirm My Email" button. Log in opens after the email is confirmed; the link works for 2 days and can be sent again. Old accounts are not changed.
* A wrong password now shows a clear message in the form.

= 0.3.3 =
* Sign up and log in: the titles (Your Name, Email, Password) show again; the website theme was making them see-through. Example text in every box and a neat border.

= 0.3.2 =
* 115 kids words now have a picture: real photos for animals, fruit, food, drinks, vegetables, weather, transport, places, school, clothes, toys and house words; drawn cards for colours, numbers and shapes. Job words show the tool of the job (for example a stethoscope for doctor).

= 0.3.1 =
* Kids pictures are now real photos (Wikimedia Commons, CC0 or Public Domain, see assets/pics/CREDITS.txt) instead of 3D cartoon pictures. Numbers 1 to 10 have new counting cards. Words without a photo yet show no picture.

= 0.3.0 =
* Pictures: every word can have a picture (word cards, questions, word list). Kids words ship with cartoon pictures (Fluent Emoji 3D, MIT licence, see assets/pics/LICENSE-fluentui-emoji.txt; colour pictures are our own). Other words get a picture with "img" in /epw/v1/import (an https Media Library URL).
* "My Words" box under every game: Learning, Known and Mastered totals that change and light up after each answer.
* Clear rule and help box "How Words Become Mastered": Known after a right answer; Mastered after right answers on review days 1, 3 and 7. Playing many times on one day no longer makes a word Mastered.

= 0.2.0 =
* Kids Word Map is now a picture garden (Pre A1) and a town (A1): each station is a plant that grows with stars, or a house that gets built. Start Here marker on the next station.
* Buttons keep their own colours when tapped. The site theme was painting them dark purple and hiding the purple text.

= 0.1.1 =
* Phone top bar: the title gets its own line, counters stay on screen.
* Title Case for all headings, buttons, tags and card names.

= 0.1.0 =
* First version: adults batches 1-2 (200 words), 3 topic packs, kids Starter Garden stations 1-5 (50 words).
