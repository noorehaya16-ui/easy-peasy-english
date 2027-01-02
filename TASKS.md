# Kaam Ki List


### 22 Dec (Night): LMS 1.12.0
- Assigned Work page, no-repeat protection, Mark Taught, Guides in the portal (`docs/portal-manual/build.py` then `node pdf.js` builds the PDFs and `assets/guide`). **Whenever a portal feature changes: update build.py, retake the picture, run both, raise the plugin version.** Owner removes guide parts herself (Admin → Guides).
- **Lessons in the final format:** 29 Dec: 649 of 659 lessons LIVE: all Kids units, all Phonics (49), all Basic (32), all Spoken (73), all Business (72) and all B1 (73). Read back from the website: every Spoken, Business and B1 lesson is the same as the built file. LEFT: only the 10 loose lessons (1150-1158, 1170: 1150-1158 are empty; ask the owner what they are for). How: LESSON-RULES.md, Batches.
- LMS **1.19.3** zip (teacher can turn students' reactions off in the live class; also everything from 1.19.0 to 1.19.2) sent 29 Dec, replaces all earlier zips. Live is 1.18.1 (seen 29 Dec). Owner uploads it, then LiteSpeed Purge All.
- Live 22 Dec: 3 upgraded lessons (400, 406, 156) and 11 games (1159-1169). The 17 games from `tools/push-games-v13.py` are live too (checked 29 Dec).
- 24 Dec: LMS 1.15.1 is live and the relay (ExpressTURN) works. LMS **1.19.0** (waiting room before the teacher starts; join, leave and raised hand sounds for everybody; highlighter on the shared screen, screen and board together, all children on the side, raised hands in order with Lower Hand, React button; edit recording with automatic cutting of silence and internet breaks; More button: reactions, pick a student, picture on the board, locks, class report; phone fixes; everybody sees everybody in one class picture, holds on weak internet, admin can watch a live class, a running class cannot be taken over by accident): owner has to upload it.
- 24 Dec (done): LMS **1.15.1** (one permanent class link, reconnect, early-join bug, relay settings with Test Relay; do not use the 1.15.0 zip): owner wants it fully free without a card. She has to upload it, make a free ExpressTURN account and paste address, username, password in Groups > Live class settings, then test with a phone on mobile data.
- 23 Dec: live and checked: LMS 1.14.0, Games 1.5.0, Mascot 0.3.1, course pages, guides and PDFs. WordPower 0.4.0 is live (clay theme and email confirmation checked). WordPower 0.5.0 and Games 1.6.0 (phone app) are still to upload. Owner still has to test one sign up with a real email.
- Live main menu changed 22 Dec: Blogs > English Blogs, Urdu Blogs; English Games > All English Games, Kids Games, Adults Games, Flashcards. Old copy: audits/backups/main-menu-22dec.json.

Last updated: 25 December 2026. Claude updates this file after every piece of work.
Last updated: 29 December 2026. Claude updates this file after every piece of work.



## 22 Dec (Evening)
- Live now: LMS 1.11.0, Games 1.4.0, WordPower 0.3.2, Mascot 0.3.0.
- LMS 1.11.1 zip sent (phone layout fixes in lesson games and word cards). Not uploaded yet.
- `docs/portal-manual/Portal-Benefits-Guide.pdf`: 23 benefits for students and parents, 26 pages (class recording, every part of the monthly report).
- Can be done now that 1.11 is live: push the 3 sample lessons (`--dry` first), `tools/push-games-v13.py`, then lesson batches.
- One teacher saw ERR_SSL_PROTOCOL_ERROR on a Windows PC; the site answered normally from here. Waiting to hear if mobile data works for that teacher.

## 22 Dec: Clay Design, Fonts And Guides
- LMS 1.11.0 (not uploaded yet, live is 1.10.0): baby pink clay design, portal font switch (6 fonts, default Nunito; owner still has to choose), phone scorecard fix. New zip sent.
- Roman Urdu guides for WhatsApp: `docs/portal-manual/Student-Portal-Guide.pdf` and `Parent-Portal-Guide.pdf` (builder `build.py`, sample accounts only). Send to families only after 1.11.0 is live. If the owner picks another font, retake the screenshots.
- `docs/portal-manual/Portal-Join-Guide.pdf`: parents and students together, registration form to first class (the main one to send, with the registration link).
- Zips to upload (live versions in brackets, checked 22 Dec): LMS 1.11.0 (1.10.0), Games 1.4.0 (1.3.0), WordPower 0.3.2 (0.3.1, rebuilt with 115 kids pictures). Mascot 0.3.0 is already live.
- Lessons: 3 samples ready (Spoken, Business, Kids), about 700 left; push needs live LMS 1.11.0.

## Aap Ke Zimme (Owner)
- [ ] LMS → Lessons → Course Updates: Kids aur Phonics ka "Update" dabana (15 Dec tak nahi dabaya)
- [ ] Peasy: test page par `[easy_peasy_mascot]`, phir homepage hero mein
- [ ] **Plugins upload karein** (Plugins → Add New → Upload Plugin). Upload ke baad Claude live site par check karega.
  - [x] easy-peasy-lms **v1.9.0** (15 Dec live) (live: 1.8.2). Is mein 1.8.3 aur 1.8.4 ki sab cheezein (live class room, recordings, library numbering fix) + audit ki theek ki hui cheezein hain. Upload ke baad: LMS > Lessons > Course Updates mein Kids aur Phonics dono ka "Update" dabana hai (kids 9 lessons, phonics 26 lessons badlenge, baqi nahi)
  - [ ] easy-peasy-lms **v1.9.3** (21 Dec, 1.9.1 aur 1.9.2 ki jagah seedha ye). 1.9.3 mein naya: live class mein Guest Link (trial class), screen share ke saath awaz, Board (white board + screen par drawing, pen, highlighter, text), Timer, Quick Question, Star, Remove, Full Screen. Pehle ki cheezein: (1) lesson Edit mein "Unit" dropdown + "New unit name" (quiz aur game bhi saath move), library mein har unit ke neeche "Rename Unit". (2) Trash: teacher jo bhi delete kare (homework, lesson file, feedback file, class recording, phonics sound, lesson) wo Trash mein jata hai. Trash tab sirf admin ko dikhta hai: Restore, Delete Forever, Empty Trash
  - [x] easy-peasy-games **v1.2.0** (15 Dec live) (live: 1.1.0)
  - [x] easy-peasy-wordpower **v0.1.0** (15 Dec live) (new)
  - [ ] easy-peasy-wordpower **v0.3.2** (0.1.1, 0.2.0, 0.3.0 aur 0.3.1 ki jagah seedha ye): bachon ke words par real photos, "My Words" box, Mastered ki wazahat
  - [x] easy-peasy-mascot **v0.1.0** (15 Dec live, abhi kisi page par shortcode nahi) (new). Pehle ek test page par `[easy_peasy_mascot]` lagayen, phir homepage par.
- [ ] Ye draft posts trash karein: 3398, 3424, 3332, 3643.
- [x] Purane "Idioms In Pictures" drafts trash ki jagah naye content aur sahi pictures ke saath dobara banaye (25 Dec)
- [x] 19 Dec: Enroll form emails theek (WP Mail SMTP Gmail token dobara allow kiya). 7-10 din baad dobara check karna
- [ ] Idiom cartoons: website par lagane se pehle owner ko sample dikhana (19 Dec: random lagane par owner naraz, sab hata diya)
- [ ] "View Course" wale course pages banayen: Pre A1, A1, A2, IELTS. Phir un ke links Settings → Easy Peasy Mascot mein daalein.

## Course Outlines (Kids)
- [x] 22 Dec: Pre A1, A1, A2 ki PDFs (content/course-outlines/*_INTERNATIONAL.pdf): content alag alag, har ek mein International Level Guide page, artwork owner ka apna
- [x] 22 Dec: Har level ka alag parents page (content/course-page/pre-a1.html, a1.html, a2.html; claude.ai artifacts bhi): glass buttons, animations, mini game, LMS ke faide. Banane ka tareeqa: python3 content/course-page/build.py
- [x] 22 Dec: LMS **v1.14.0** ( game ki awaz asli MP3, Kokoro): /pre-a1-course/, /a1-course/, /a2-course/ pages plugin ke andar. Peasy side par khari ho kar har cheez samjhati hai (Roman Urdu captions), kisi cheez par tap karo to usi ke baare mein. Script: content/course-page/script.js
- [x] 22 Dec: Mascot **v0.3.1**: Take a Tour par Pre A1, A1, A2 ke "View Course" naye pages kholte hain
- [x] 22 Dec: "online or in-person" teeno PDFs mein "live and online" kiya (classes sirf online hain)
- [x] 23 Dec: LMS 1.14.0 aur Mascot 0.3.1 live, Claude ne live check kiya (teeno pages, Peasy tour, tap, game ki awaz, Take a Tour links): sab theek
- [x] 24 Dec: main menu > Courses mein Pre A1, A1, A2 course pages lagaye (items 4309, 4310, 4311; purani copy: audits/backups/main-menu-24dec.json)
- [ ] Owner: menu ke purane "Kids English Course Level 1" aur "Level 2" hatane hain ya nahi
- [ ] 11 January ke baad: owner script manzoor karein, phir Monika ki awaz mein lines banani hain (content/course-page/voice/<pre|a1|a2>/<line id>.mp3, phir build.py aur build.py plugin). Jo lines teeno pages mein same hain wo ek hi dafa banayen, phir copy; is tarah free 10,000 credits mein aa sakta hai (pehle estimate_only)

## LMS Lessons (Owner Ki Nayi Request, 20 Dec)
- [ ] Lessons abhi teacher instructions jaise hain (physical class ke hisaab se). Owner chahti hain student ke liye proper, achi formatting wale lessons (apna original design) aur un se related games. Sab levels + Business English.
- [ ] 20 Dec: 2 sample lessons banaye (`lesson-samples/index.html`, artifact "Sample lessons"): Kids A1 "My Daily Routine" aur Basic "Ordering Tea And Snacks At A Dhaba". Owner ki approval ka intezar, phir LMS plugin mein ye format banana aur baqi lessons convert karna
- [x] 21 Dec: LMS 1.10.0 mein lesson aur games alag pages (Lesson | Games tabs, "Play The Games" box). Lessons ka content naye format mein batches mein badalna abhi baqi (Kids pehle, phir Basic, Spoken, Business)
- [x] 21 Dec: Monthly Report For Parents LMS 1.10.0 mein bana (skills + pichla mahina, vocabulary, writing rubric, class habits, attendance, homework, 3 mahine, teacher notes, share + email, print/PDF)
- [ ] Owner upload kare: easy-peasy-lms-v1.10.0.zip (1.9.1, 1.9.2, 1.9.3 sab is mein shamil) aur easy-peasy-games-v1.3.0.zip, phir LiteSpeed Purge All
- [x] 29 Dec: checked, all 17 live games already have the new content and it is the same as the file (no push needed). 21 Dec owner ne games sample approve kiya. 17 live Pre A1 games (phonics + vocabulary) ka naya content tayyar aur local test pass: content/games-v13/phonics-and-vocab-update.json. Owner games 1.3.0 upload kare, phir `python3 -I tools/push-games-v13.py` chalana (1.2.0 par khud ruk jata hai). Phir live check
- [ ] Live class room (1.9.0 se live): asli teacher, phones aur mobile data par test (checklist artifact "Live class test checklist", file `live-room-test/index.html`; owner results paste karegi)
- [x] Live class room: guest link (1.9.3)
- [x] Live class room: screen share ke saath awaz (1.9.3)
- [ ] Public games (easy-peasy-games): phonics aur chhote bachon ke games mein sounds (sh waghera) aur pictures nahi. 21 Dec owner ne bataya. Audit aur fix karna

- [x] 25 Dec: LMS **v1.19.4** (1.19.3 par bana; dono 1.19.2 zips chhor dein): course pages se Peasy ka side guide awaz aane tak chhupaya (owner ka kehna). Take a Tour par Peasy (awaz ke saath) waisi hi hai
- [ ] Awaz banne ke baad: mp3 `content/course-page/voice/<pre|a1|a2>/` mein, phir `python3 build.py` aur `build.py plugin`: jis level ki saari lines ki awaz ho us par Peasy khud wapas aa jati hai

## Mascot (Peasy)
- [x] 3D Peasy, welcome awaz (Urdu aur English), guided tour, tap karne par bolna, link dabane par chup hona
- [x] Course cards par hooks (speaking par zor, creative writing), Title Case, Book A Trial Class button
- [x] Chhoti tour awaz (64 second), plugin v0.1.0
- [x] v0.2.0: English tour (Kokoro awaz 'Heart', muft), Shuru Se / Start Again button, tour ke dauran neeche Start Again / Stop bar, laptop par screen hilna theek
- [ ] ElevenLabs credits (11 Jan) ke baad English tour Peasy ki asal awaz mein dobara banani hai (owner ne kaha tab tak Kokoro theek hai)
- [ ] Live site par test, jab owner plugin upload kar de
- [ ] Har course page par Peasy us course ki outline samjhaye. Har page ki script pehle owner ko dikhani hai.
- [ ] Welcome awaz (Suniye) nayi baaton ke mutabiq dobara banani hai (trial class, speaking). ElevenLabs credits January mein bharenge.

## LMS
- [x] Audit (14 Dec): audits/2026-12-14-lessons-audit.md. Sirf report, website par kuch nahi badla.
- [x] Audit faisla 1, 2 aur 5: LMS 1.8.4 mein theek (10 first-sound sawal hataye, teacher note theek, 14 phonics words/pictures, REST se lesson parhna aur quiz/game badalna, sirf badli hui cheez likhi jati hai)
- [ ] Audit faisla 3 (6 game features) aur 4 (B1 vs Spoken): owner ka jawab baqi
- [ ] 549 lessons ki pictures: owner ki ijazat baqi
- [x] 14 Dec: 977 lesson titles Title Case mein kiye, aur Business/B1/Spoken/Basic mein do dafa lage numbers theek kiye (backup: audits/backups/2026-12-14-lesson-titles-before.json). Roz ke LMS task mein Title Case aur sahi numbering ka rule daala
- [x] LMS 1.9.0: Business ke 3 levels (Starter A2, Intermediate B1, Advanced B2), lesson ke andar Check wali practice (answers sirf teacher ko), 6 naye game types (docs/LESSON-FORMATS.md)
- [ ] 1.9.0 upload ke baad: 72 Business lessons parh kar 3 levels mein baantna, practice gaps daalna, aur har lesson ke games naye types mein badalna (owner ko pehle 1 sample lesson dikhana)
- [ ] Roz ke LMS task ko naye Business levels aur formats sikhana (task abhi band hai)
- [ ] Adult ke 750 items (lessons, quizzes, games) ka content audit: LMS mein "read lesson" feature chahiye
- [x] 15 Dec: Claude ne live site check ki: LMS 1.9.0 active, Learning Portal khul raha hai, koi error nahi, 1149 lessons API mein.
- [ ] Live class room ko asli teacher, asli phones aur Pakistani mobile data par test karna
- [ ] TURN server (agar students connect na ho sakein)
- [ ] Baqi levels ke lessons ki tasveerein
- [ ] Pre A1 units 21–30 ki illustrations

## Games
- [x] 25 Dec: True/False games 4078 aur 4172 mein 12 naye sawal, har ek ke saath English + Urdu reason (content/games-tf-reasons/tf-reasons.json)
- [x] 25 Dec: "10 new games daily" wala scheduled task dobara chalu (14 Dec se band tha); prompt mein Title Case aur har True/False line mein reason zaroori
- [x] 25 Dec: 17 Pre A1 games ka naya content live (tools/push-games-v13.py), pages bina error ke khulte hain
- [x] 25 Dec: "Idioms In Pictures 1, 2, 3" (4281, 4283, 4285) owner ki haan ke baad PUBLISH (pages aur /games/ par check kiye): har sawal par owner ke apne poster ka cartoon usi idiom ka, idiom + example + 4 matlab. 36 idioms, covers lage. Build: content/idioms/games/build_idiom_games.py. Note: bohat se posters ke cartoons idiom nahi dikhate (sirf character), aur kuch posters par ek hi cartoon (114=146, 122=127), is liye "picture dekh kar idiom pehchano" wala game theek nahi
- [x] 25 Dec: baqi cartoons se "Idioms In Pictures 4-13" (4477-4486) PUBLISH: 124 idioms, 4-9 Adults B1 > Idioms, 10-13 Adults B2 > Idioms, covers lage, har page check kiya. Ek game mein milte julte cartoons ya milte julte matlab nahi. Nahi liye: slang (Big Yikes, Touch Grass, Hit Different waghera), nuqsan wale (Stab Someone In The Back, Throw Under The Bus, Rope To Hang), ghalat idioms (Throw In A Word, Not Riff Raff, Like Father Like Child), aur 114/127 (cartoon doosre idiom jaisa). Files: content/idioms/games/ (more_meanings.py, build_more_idiom_games.py, more-idiom-games.json, idiom-media.json)
- [x] 29 Dec owner: "idioms ki full picture q nahi". Saare 13 idiom games mein ab POORA poster (idiom, Urdu, cartoon, example) lagta hai; covers bhi 3 poore posters se. Sawal ab sirf 'What does "X" mean?'. Files: content/idioms/games/poster-media.json
- [ ] Owner upload kare: easy-peasy-games **v1.5.1** (lambi picture jaise poster ab 640px tak bari dikhti hai; 1.5.0 mein sirf 220px). Upload ke baad live check
- [ ] 29 Dec: rozana games (26-29 Dec, 40 games) bina cover ke: Openverse aur Wikimedia cloud se 429 (too many requests) de rahe hain. Sample "branded cover" (tools/game-cover.py: title + level tag + plugin ki 3D pictures) owner ko dikhaya; haan ho to 40 games par lagana aur rozana task ka Step 4 badalna
- [x] 29 Dec owner ka naya rule: "Every game should focus on solving a problem one is having while learning English." docs/GAME-PROBLEMS.md (problem bank) banaya; rozana games task ab problem se shuru karta hai: title problem/fix batata hai, description "Problem: ... This game helps you ...", har item usi problem par. Openverse 429 par 1 dafa ruk kar dobara, phir report
- [ ] Purane ~106 games: har game ki description "Problem: ... This game helps you ..." mein likhna, aur jo sirf topic wale hain unhein kisi problem se jorna (owner ki haan ka intezar)

## WordPower
- [x] v0.1.0 live: /wordpower/ chal raha hai, REST theek hai
- [x] v0.1.1 banaya: phone par top bar (title alag line par, counters screen ke andar), sab headings aur buttons Title Case mein
- [x] v0.2.0 banaya: kids Word Map ab garden (plants stars se ugte hain) aur town (ghar bante hain); theme ki wajah se purple text button dabane par chhup jata tha, wo theek
- [x] v0.3.0 banaya: kids ke 49 words par 3D cartoon pictures (LMS jaisi, Fluent Emoji 3D), colours apne banaye hue rang; har game ke neeche "My Words" box (Learning, Known, Mastered, har jawab par number chamakta hai); "How Words Become Mastered" box (English + Urdu)
- [x] Mastered ka rule saaf: sahi jawab = Known; phir 1, 3 aur 7 din baad Review mein sahi = Mastered. Ek hi din bar bar khelne se Mastered nahi hota
- [ ] 15 Dec: owner ko 3D cartoon pictures bhi pasand nahi aayin. Ab bachon aur baron dono ke liye REAL photos (sirf CC0 / Public Domain; Shutterstock/Pinterest nahi, copyright). Koi aurat/larki nahi. Search background mein dheere chal rahi hai (Openverse rate limit). Photos chun kar v0.3.1 mein lagani hain
- [ ] Adults ke 249 words ki real photos (CC0 / Public Domain, koi insaan nahi). Pehle 10 ka sample owner ko dikhana hai. Openverse aur Wikimedia ne 15 Dec ko kuch ghanton ke liye rok laga di thi
- [ ] guava (kids) ki cartoon picture abhi nahi hai
- [x] 21 Dec: v0.3.1 banaya: 3D pictures hata di; bachon ke 30 words par real photos (Wikimedia Commons, CC0/Public Domain, list assets/pics/CREDITS.txt), 1 se 10 numbers ke counting cards, colours ke rang wahi. Jin words ki photo abhi nahi, un par koi picture nahi dikhti
- [x] 22 Dec: ghar ki 5 photos (table, lamp, clock, cup, spoon) aur 10 shapes ke cards add kiye (v0.3.2 mein jayenge, abhi release nahi)
- [x] 22 Dec: v0.3.2 banaya: bachon ke 115 words par pictures (85 real photos + colours/numbers/shapes ke cards). Abhi bina picture: family, feelings, actions, body, aur kuch words (milk, yogurt, sandwich, chicken, cloud, wind, rainbow, park, shop, market, zoo, pilot, baker, motorbike, kite, cap, blocks, robot, mango, lemon, guava, fan, mirror waghera)
- [x] 25 Dec: owner ne flat drawings ki jagah apne idiom cartoons kahe, 20 words ka sample manzoor. **v0.4.2** banaya: ye 20 + door, window, bed = 138 kids words par picture. Pngtree watermark wale cartoons (115, 118, 154) istemal nahi karne
- [x] 29 Dec: phone app (PWA): WordPower **v0.5.0** aur Games **v1.6.0**. "Install App" card, apna icon, app ke andar website ka menu chhupa hua. Dono ki includes/app.php tools/make-app-files.py se banti hai
- [ ] Owner upload kare: easy-peasy-wordpower **v0.5.0** (0.4.1, 0.4.2 is mein shamil) aur easy-peasy-games **v1.6.0** (1.5.1 is mein shamil), phir LiteSpeed Purge All; phir asli Android aur iPhone par install check
- [ ] Baad mein: Play Store app (Google developer account chahiye), owner se poochna
- [ ] Baqi 21 logon wale words (body 9, family 9, jump, clap, sleepy) 3D mein banane hain: ElevenLabs image taqreeban 190 credits har ek, credits 11 Jan ko reset. Pehle owner se poochna
- [ ] Baqi bachon ke words (body, mango, orange, lemon, guava, kite, teddy, shoes, sweater, cap, house ki cheezen aur 110 naye words) ki photos: Wikimedia rate limit ki wajah se dheere. v0.3.1 live hone ke baad ye Media Library mein upload karke import "img" se lag sakti hain (plugin dobara upload ki zaroorat nahi)
- [ ] Baron ke words ki photos baad mein (isi Media Library tareeqe se)
- [ ] v0.3.1 upload ke baad phone par dobara check karna
- [x] 21 Dec (owner ke kehne par): website par naye words dale: adult batches 3 se 10 (800 words), sab 18 topic packs bhar diye (15 har ek), bachon ke sab 20 stations bhar diye (10 har ek). Ab 1272 adult + 200 kids words. Copy: wordpower-data/
- [x] 21 Dec: rozana wala WordPower task dobara chala diya (14:13 PKT, 3 batches roz). Kids words ko dobara bhejne se wo station badal leta hai, ye hifazati rule task mein dal diya
- [x] 25 Dec (owner ke kehne par): adult batches 23 se 27 live (500 words), dobara parh kar check kiye. Ab 2972 adult + 200 kids words. Copy: wordpower-data/2026-12-25-batch23..27.json. Rozana task batch 28 se chalega
- [ ] Kids map ke baqi worlds (Story City, Explorer Hills, Thinker Island, Master Mountain) mein abhi koi station nahi; naye stations ke liye plugin mein naam dalne honge

## Blogs
- Rozana ek storytelling draft khud banta hai. Owner parh kar khud Publish karti hain.

- [x] 21 Dec owner: pink/purple gradient kahin nahi. Games, LMS (portal, report, live room, blogs list) aur WordPower ke saare pink/purple gradients hata diye; games aur LMS ab Midnight navy (#16213e) + gold (#c9a24a), solid rang. WordPower solid plum (0.3.1). Upload: games 1.3.0, lms 1.10.0, wordpower 0.3.1
- [x] 21 Dec owner ne kaha "emojis ki jagah icons jahan ho sakein". Website ke apne UI mein emoji nahi (sirf students ke asli reviews mein, wo nahi chhedne). Games ki 3D pictures vs line icons ka muqabla owner ko bheja (pictures-vs-icons.png); owner ka faisla: 3D pictures hi rakhni hain (line icons nahi). Tabler Icons (MIT) mein 223 mein se sirf 80 words milte hain
- [x] 21 Dec owner: page baby pink, glass effect, royal purple aur white. Games 1.4.0 banaya (solid rang, koi gradient nahi); preview games-pink-purple.png bheja. Upload pending (1.3.0 ki jagah 1.4.0)
- [x] 21 Dec owner ki 5 baatein (LMS 1.11.0, Games 1.4.0, WordPower 0.3.2):
  - Library mein bhi Lesson | Games tabs (live par 1.10.0 sirf student view mein tha)
  - Lesson games mein hover/tap par word gayab: Elementor theme button ko purple kar deta tha; theme guard lagaya, live theme CSS ke saath check kiya
  - Photos crop: lesson photo poori (contain), games cards, blogs, WordPower pics contain
  - Live room: poori window, square tiles, share/board badi jagah, join se pehle camera/mic buttons, recording mein teacher camera chhupane ka option (default on)
  - Owner: "premium" theme: baby pink + white glass + royal purple poore LMS mein
  - Pending: owner upload karein; live room real devices par test; 17 games push (games 1.3.0 live hai, 1.4.0 ke baad push)
- [x] 22 Dec owner: "saray lessons or games alag?" Live count: 1158 items. Kids (Pre A1, Phonics, A1, A2): games lesson ke andar, sirf 9 lessons bina game (8 A2 grammar 1150-1155/1157/1158 + Pre A1 "A" 1156). Adults (Basic, Spoken, B1, Business): har lesson ka 1 quiz + 1 game.
- [ ] 22 Dec owner: "lessons international level ke hisaab se, har cheez cover". Sample: Spoken lesson 400 upgrade (content/lesson-upgrade/, sirf local test site par): CEFR can-do, pronunciation, grammar box, listening, reading, interactive practice, writing + checklist, real life tip, self check, 5 games. Owner approval ka intezar, phir batches (har level, har lesson + 4-5 games), pehle kids ka sample
- [x] 22 Dec owner ne Spoken sample approve kiya; formats chune: Business alag format (case study, email, 6 games), Kids: Urdu instructions bhi, song/chant + picture story + trace/write + speak/record, 30 minute. LESSON-RULES.md section 8 mein likha. Samples: content/lesson-upgrade/ (spoken-400, business-406, kids-156). Push tool: tools/push-lesson-upgrade.py (LMS 1.11.0 live hone ke baad).
- [ ] LMS 1.11.0 upload ke baad: 3 samples live (`python3 -I tools/push-lesson-upgrade.py <json> --dry`, phir asli), check, phir batches: har level ke saare lessons (~700) isi format mein, roz ki LMS lesson task ke zariye
- [x] 22 Dec owner: teacher khud group bana sake. LMS 1.11.0 mein: My Classes → Create A Group, Edit Group, Add/Remove Students, khali group delete. Admin sab groups dekh/badal sakti hai.
- [x] 22 Dec owner: student side recheck + highlight. Live theme CSS ke saath sab student pages (phone + laptop), hover/tap/check answers, har game khel kar check. Theek: Hello naam, table headings, Lessons done tile, Log out, active tab hover, phone par page chaurai, Lessons done sirf asal lessons gine. Eman ka 0/1: us ko 'My Body: Phonics And Song' release hua hai.

## Social Media (Instagram, TikTok, Facebook)
- **1 Jan: YouTube connected** (channel Easy Peasy English; Google Cloud project easy-peasy-studio). Pehli reel par dekhna hai ke Google video ko Private to nahi kar deta; agar kare to YouTube API audit ki darkhwast deni hogi.
- **2 Jan: muft awaz**: Kokoro awaz owner ko pasand nahi aayi. Ab VoxCPM2 (Apache 2.0, `tools/longvideo/say.py`) ke 3 namune bheje. Owner awaz chune ya 30 second ki recording de. Monika ki copy nahi banani.
- **1 Jan: Social Studio 0.9.0**: 250 competitors (117 YouTube, 59 Instagram, 51 Facebook, 23 TikTok), What Works Now + Auto Pilot ka plan, Websites ka corner (45, Tranco rank). Owner sirf 0.9.0 upload kare. Upload ke baad: live check, Look Now, Instagram ke numbers dekhna, aur rozana ka Series/wish wala Claude task banana.
- **1 Jan: Social Studio 0.8.0**: naya safha Competitors (har account ke numbers, sab se zyada dekhi gayi posts, studio ke andar player). Is mein 0.7.0 bhi shamil hai, is liye owner sirf 0.8.0 upload kare. Instagram competitors ke numbers upload ke baad live check karne hain.
- **1 Jan: Lambi YouTube video**: tools/longvideo (20 idioms, muft Kokoro awaz). Namuna owner ko dikhana hai, poori video us ki haan ke baad.
- **1 Jan: Social Studio 0.7.0**: Series safha (Ammi Ki Daant ke 7 parts tayyar), Results mein Make 3 More, Inbox mein Make A Post From This. Owner ko upload karni hai (0.6.4 ki jagah). Upload ke BAAD Claude ka rozana ka kaam banana hai: GET /epso/v1/grow/work parhe, likhe, POST /epso/v1/grow/done par {asks, posts} bheje.
- **1 Jan: Social Studio 0.6.4**: studio ka apna login safha (app ki tarah install, pehli dafa password, team 90 din logged in). Owner ko upload karni hai. Sana (user 25) team mein hain, role: banaye, owner approve kare. New Year 3D post (5107) draft mein hai.
- **31 Dec: pehli post LIVE** studio se: Happy New Year 2027 (post 5105, Facebook aur Instagram). Owner ne behtar design manga: 3D wali studio mein draft hai. Purani delete karke nayi lagani hai, owner ki haan par. 3D scene: `tools/reels3d/newyear.py`, `goldnum.py`, `tools/carousels/new-year.js`.
- **31 Dec: Privacy Policy LIVE** (/privacy-policy/, page 3, matn `content/privacy-policy.html`), owner ki ijazat se. Agla: owner Meta app mein link daal kar Publish karein. Poochna baqi: recordings 30 din, info@ email kaun dekhta hai. Footer mein link abhi nahi.
- **31 Dec: 3 carousels studio mein draft** (5018 Ammi Ki Daant, 5026 Bacha Zid Kare, 5033 Dua Dein). Owner ko dekhni hain; waqt aur publish sirf un ki ijazat se.
- **31 Dec: Facebook aur Instagram CONNECT ho gaye** (Page Easy Peasy English, Instagram easypeasyenglish_1; followers 30,123 aur 20,832). Kuch publish nahi hua. Baqi: Privacy Policy page (abhi draft, id 3, sirf WordPress ka namoona) likh kar owner ki ijazat se publish, phir Meta app ko Publish karna, warna posts sirf owner ko nazar aati hain.
- **31 Dec: Social Studio 0.6.3** (0.6.2 bhi shamil): Chrome ab App ID aur Secret mein website ka login khud nahi bharta. Owner ko upload karni hai, jaldi nahi.
- **31 Dec: Social Studio 0.6.2** (zaroori nahi, sirf behtari): button patti ke shuru mein gulabi rang ka, phone par bhi. Owner ko 0.6.1 mein button mil gaya. Agla: manager add karna, phir Facebook aur Instagram connect karna.
- **31 Dec: Social Studio 0.6.1** (aasan rasta) LIVE: admin bar mein button, chhota address `/studio/`, phone aur laptop ke liye app icon.
- **31 Dec: Social Studio 0.6.0 LIVE** aur check ho gaya: Research ne 10 YouTube channels parh liye, timer chal raha hai, Team khali hai. Baqi (owner): Facebook/Instagram aur YouTube connect karna, manager add karna. My Plan calendar mein abhi nahi dala.
- **31 Dec: 3 carousels tayyar** (`tools/carousels/` 01, 02, 03), owner ne "yes" kaha (style aur scripts samjha gaya); publish nahi hue. Agla: scripts 1, 2, 3 ki 3D videos, awaz 11 January ke baad. Live check: Social Studio abhi upload nahi hua.
- **31 Dec: Social Studio 0.6.0, Team** (owner: manager ko add karna hai): Accounts > Team. Do darje: `epso_make` (posts banaye, owner approve kare) aur `epso_manage` (approve aur publish bhi). WordPress admin nahi milta; Accounts, keys aur Team sirf owner ke paas. Code: `includes/team.php`. 0.4.0 aur 0.5.0 ki jagah yehi zip upload karni hai.
- **31 Dec: Social Studio 0.5.0, "Research" page** (owner ne kaha: khud roz har platform par research): website roz khud YouTube (10 channels) aur, Instagram connect hone ke baad, Instagram ke professional accounts dekhti hai. TikTok aur Facebook: cloud task "Social Research" roz 10:34 PKT (`trig_01GTscHSYCHFxpSsTLD2kRHo`), 2 naye original ideas ke saath, `POST /epso/v1/research`. Owner ko zip upload karni hai; phir live check. Asli Instagram ke saath test nahi hua.
- **31 Dec: Competitor research** (https://claude.ai/artifact/UyHyRPa8bYE9RXuPD7yhXy): bachon ke jumle, gussa aur dua wale jumle viral, akeli grammar kam. 10 naye scripts wahan hain, owner ki haan baqi. Pehla carousel "Ammi Ki Daant" bana (`tools/carousels/`, `node render.js 01-ammi-ki-daant.json OUT`). Channels dobara dekhne ho: `python3 tools/research/youtube.py c @channel`. Instagram aur Facebook ke numbers login ke baghair nahi mile; schools ki fees ki tasdeeq baqi.
- **30 Dec: Social Studio aur ye plan jur gaye (Easy Peasy Social 0.4.0, is branch mein; 0.3.0 ki zip ab na lagayein).** Naya tab "My Plan": 12 manzoor scripts, har ek apne din par draft. Video tayyar ho to usi draft mein lagti hai (tareeqa `plugins/easy-peasy-social/readme.txt` mein). Auto Pilot baqi din bharta hai. Naya script sirf owner ki haan ke baad `POST /epso/v1/plan`.
- Owner, 30 Dec: "Abhi kch publish mt krna." Jab tak wo na kahein, kuch approve, schedule ya publish nahi.
- Facebook, Instagram aur YouTube par post sirf Social Studio se ho, Supermetrics se nahi, warna ek post do dafa ja sakti hai. TikTok par haath se.
- [ ] Owner: 0.4.0 zip upload, phir My Plan > Put In The Calendar; Accounts mein Facebook aur YouTube setup
- [ ] Script 2 mein "SPEAK" likhne par link ka wada hai: owner batayein kaun sa link, phir Inbox ke tayyar jawab mein dalein
- [x] 29 Dec: "Viral Content Aur Sales Plan" doc banaya (plan, 28 din ka calendar 4 se 31 January, 12 scripts): https://claude.ai/artifact/DDUp9T8RPMzUuRqQdAG1k7
- [x] 29 Dec: owner ne scripts manzoor kin (owner ki apni awaz ke liye; ElevenLabs ke liye Devanagari script alag se dikhani hogi)
- [x] 29 Dec owner: camera par nahi, sab videos Peasy animation mein aur awaz ElevenLabs se. Script 1 ka bina awaz sample banaya (tools/reels)
- [x] 29 Dec owner: "acha hai lekin mazeed scenic": 5 chalte manzar banaye (tools/reels/scenery.js), naya sample bheja
- [ ] Owner: naye sample ka style aur Script 1 ki Devanagari awaz script manzoor kare. Credits 8 bachay, 11 Jan 11:46 PKT ko reset; Script 1 = 297 credits
- [x] 30 Dec: Supermetrics connector ka sign in ho gaya
- [ ] Owner se poochna: calendar 4 Jan ki jagah 18 Jan se (awaz 11 Jan ke baad)
- [ ] Owner: website ka Instagram link abhi invite link hai (profile link chahiye), TikTok link homepage par nahi, purana YouTube link @easypeasyenglish3106 404 deta hai (sahi: @easypeasyenglish1)
- [x] 29 Dec: YouTube ki 48 taza Shorts ka hisaab: filmon wali (11) median 949 views, baqi (37) median 207. Copyright ki wajah se film ki clip nahi, apni acting ya Peasy
- [ ] Pehla digital product: Idioms PDF (pehle 17 Jan ke carousel se demand check; idiom Shorts par sirf 53 aur 57 views) (content/idioms, 186 alag idioms; watermark wale aur dohraye hue posters nahi). Owner se qeemat aur payment ka tareeqa poochna hai
- [ ] Accounts ke andar ke numbers: owner Instagram, Facebook, TikTok login kare (Supermetrics)
- Social links (owner, 29 Dec): instagram.com/easypeasyenglish_1, facebook.com/EasyPeasyEnglish2, youtube.com/@easypeasyenglish1. Instagram aur Facebook bina login ke nahi khulte: numbers ke liye owner ke screenshots chahiyen
- [ ] Owner: 2 reviews website par do alag naamon se hain. "ASSALAM O ALAIKUM This spoken English course...": About par Sumaira Saood, Testimonials par Ayesha Shah. "Easy peasy English is a best platform...": About par Qurratulain Saba, Testimonials par Ayesha Shah. Sahi naam batayen
- [ ] Owner: 5 video reviews (Testimonials page) social media par lagane ki students se ijazat
- TikTok: tiktok.com/@easypeasyenglish_1. 29 Dec: 395 followers, 975 likes, 71 videos
- [ ] Owner: TikTok bio mein "FREE DEMO" likha hai, hatana hai (FACTS.md: koi free demo nahi). Nayi bio plan doc mein hai
- 30 Dec owner: videos mein asli jaise 3D scenes aur alag alag kirdar (Peasy zaroori nahi). Blender ka namoona tools/reels3d (office.py, kit.py) bana kar bheja; owner ka message "3d characters, ye wale nahi" tasveer bhejne se pehle aaya, is liye wazeh nahi ke kis namoone ke baare mein hai. Style abhi manzoor NAHI: owner se reference video lena hai. ElevenLabs ki video banane ki sahulat paid plan mangti hai
- 30 Dec owner: MUFT tareeqa, aur kirdar idioms posters jaise (bari ankhein, gol chehra). Poster ki tasveerein khud istemal NAHI karni: kuch par stock watermark hai (134 par dreamstime). Is andaz ke apne 3D kirdar banaye: Bilal, Sana (hijab), Kamran. tools/reels3d (people.py, cast.py, office.py). Owner ne pehle "Yes" kaha, phir "office ke characters wo nahi jo mujhe chahiyen": ye kirdar RADD. Idioms pack ke kirdar number ke saath bheje (Group A aur B); owner ke chune hue number ka intezar
- 30 Dec owner: idioms pack ke SARE kirdar istemal kar sakte hain. "I Am Agree" ki poori 22 second video in kirdaron se 5 3D jaghon mein banayi (tools/reels3d, README dekhein), bina awaz. Owner ki raye ka intezar
- 30 Dec: Supermetrics jur gaya (trial 12 January 2027 tak). Instagram, TikTok, Facebook ka login owner ne abhi karna hai
