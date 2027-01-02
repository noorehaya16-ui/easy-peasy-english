# Kaam Ki List

## Naye Features (Owner Ki Haan, 31 Dec 2026: "jo features hmary pas nhi hain unko add krna start kro")
Top websites (British Council, Duolingo, Preply, ELSA, BBC, Cambridge) se compare karke ye tarteeb bani:
- [x] 1. **Level Test** plugin v0.1.0 bana (plugins/easy-peasy-level-test, page /level-test/): 74 sawal, Pre A1 se C1, umar ke hisaab se, ghaltiyon ki wazahat, sahi course, WhatsApp button. Local WordPress par saare plugins ke sath test hua
- [ ] Owner: Level Test ka preview dekhe, zip upload kare. Phir Claude live check, aur owner ki haan se main menu mein link
- [ ] 2. Printable worksheets (public section)
- [ ] 3. Podcast (transcript aur quiz ke sath; awaz ki script pehle owner ko)
- [ ] 4. "Which English Test Do I Need?" tool, PTE course page (owner batayegi: PTE teacher hai ya nahi, kitne hafte)
- [ ] 5. Computer par timed mock tests (IELTS, phir PTE; sawal apne)
- [ ] 6. Teacher Training course page (owner se outline aur naam). CELTA nahi: wo sirf Cambridge ke centres karwate hain
- [ ] 7. AI speaking aur writing feedback (har istemal par kharcha, pehle owner ko kharcha batana)
- [ ] **LMS 1.28.0 live hai lekin repo mein sirf 1.27.0 hai (31 Dec).** Jis chat ne 1.28.0 banaya us ka kaam push hona zaroori hai. Us se pehle yahan se LMS ki nayi zip NA banayen, warna 1.28.0 ki cheezein mit jayengi


### 22 Dec (Night): LMS 1.12.0
- Assigned Work page, no-repeat protection, Mark Taught, Guides in the portal (`docs/portal-manual/build.py` then `node pdf.js` builds the PDFs and `assets/guide`). **Whenever a portal feature changes: update build.py, retake the picture, run both, raise the plugin version.** Owner removes guide parts herself (Admin → Guides).
- LMS **1.26.0** LIVE and checked 30 Dec (with Games 1.7.0, WordPower 0.7.0, Planner 1.8.1); was: zip sent 30 Dec (replaces every zip from 1.20 to 1.25; two different zips were called 1.25.0, this one has both), owner has to upload it (then Purge All). The next LMS version must be above 1.26.0. From 1.20.0: registration form has level and class time for every child (goes into the class by itself), groups can be hidden from the form (Edit Group), New Students card for teachers (name and level only, no family contacts), registrations card per child, every date box is day/month/year. After upload: owner hides the one-to-one groups from the form.
- **Lessons in the final format:** 29 Dec: 649 of 659 lessons LIVE: all Kids units, all Phonics (49), all Basic (32), all Spoken (73), all Business (72) and all B1 (73). Read back from the website: every Spoken, Business and B1 lesson is the same as the built file. LEFT: only the 10 loose lessons (1150-1158, 1170: 1150-1158 are empty; ask the owner what they are for). How: LESSON-RULES.md, Batches.
- LMS **1.19.4** is live (29 Dec). LMS 1.19.3 (teacher can turn students' reactions off in the live class; also everything from 1.19.0 to 1.19.2) sent 29 Dec, replaces all earlier zips.
- Live 22 Dec: 3 upgraded lessons (400, 406, 156) and 11 games (1159-1169). The 17 games from `tools/push-games-v13.py` are live too (checked 29 Dec).
- 24 Dec: LMS 1.15.1 is live and the relay (ExpressTURN) works. LMS **1.19.0** (waiting room before the teacher starts; join, leave and raised hand sounds for everybody; highlighter on the shared screen, screen and board together, all children on the side, raised hands in order with Lower Hand, React button; edit recording with automatic cutting of silence and internet breaks; More button: reactions, pick a student, picture on the board, locks, class report; phone fixes; everybody sees everybody in one class picture, holds on weak internet, admin can watch a live class, a running class cannot be taken over by accident): owner has to upload it.
- 24 Dec (done): LMS **1.15.1** (one permanent class link, reconnect, early-join bug, relay settings with Test Relay; do not use the 1.15.0 zip): owner wants it fully free without a card. She has to upload it, make a free ExpressTURN account and paste address, username, password in Groups > Live class settings, then test with a phone on mobile data.
- 23 Dec: live and checked: LMS 1.14.0, Games 1.5.0, Mascot 0.3.1, course pages, guides and PDFs. WordPower 0.4.0 is live (clay theme and email confirmation checked). WordPower 0.5.1 (never 0.5.0, it stops the website) and Games 1.6.0 (phone app) are live since 29 Dec. Owner still has to test one sign up with a real email.
- Live main menu changed 22 Dec: Blogs > English Blogs, Urdu Blogs; English Games > All English Games, Kids Games, Adults Games, Flashcards. Old copy: audits/backups/main-menu-22dec.json.

- **Before a new version number is chosen: `git fetch origin main` and take the next number after the one on main. Before a zip is sent: merge main first and push the work to main when the owner has agreed, so that two chats never make two different zips with the same number (happened 3 times on 30 Dec).**
- **Before any plugin zip is sent: load WordPress with ALL plugins active and open the pages. `php -l` alone does not find two functions with the same name.**

Last updated: 29 December 2026. Claude updates this file after every piece of work.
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

## SEO (29 Dec)
- [x] Poori website ka SEO audit (205 pages), sirf dekha, website par kuch nahi badla: docs/seo/SEO-PLAN.md. Check tool: `python3 -I tools/seo-audit.py`
- [x] Owner: Site Kit mein "Sign in with Google" karna (31 Dec: Site Kit ek purane admin user, id 3, ne joda tha jo ab website par nahi; is waqt koi admin Google se juda nahi)
- [x] 29 Dec, owner ki haan: 8 pages ke naye Google titles aur descriptions (Home, Courses, Spoken, Basic, Business, One-on-One, Games, WordPower) Yoast Bulk Editor route `yoast/v1/bulk_editor/update_search` se. Page content aur Elementor data waisa hi (check kiya). Purani copy: audits/backups/seo-meta-29dec-before.json
- [x] 8 naye titles live check kiye: sab nazar aa rahe hain
- [x] 31 Dec: Search Console ka data aa raha hai (Supermetrics, trial 12 Jan 2027 tak); pehli report docs/seo/SEARCH-CONSOLE-2026-12-31.md
- [x] 31 Dec: LMS **1.28.0** LIVE aur checked: Karachi page /online-english-classes-karachi/ (200, title aur picture theek), /student-portal/ ab login page kholta hai. Karachi page ka abhi kisi page ya menu se link nahi (owner se poochna)
- [ ] 31 Dec: naya plugin **Easy Peasy SEO 0.1.0** (`plugins/easy-peasy-seo/`), Social Studio mein SEO ka button, page /social-studio/seo/ (sirf admin). WordPress 7.0, Yoast 29.0 aur Site Kit 1.187.0 ke sath test kiya. Zip owner ko bheji; upload ke baad: live check, Search Console ke numbers `POST /wp-json/epseo/v1/search` se bhejna, pehla Website Check. Numbers repo mein na rakhen (repo public hai). Google Texts save hone ke baad page alag request mein parha jata hai, kyun ke Yoast apna kaam request ke aakhir mein karta hai
- [ ] SEO agla: best-online-english-course-in-pakistan blog ka naya text (pehle owner ko dikhana); Google Ads ka login
- [ ] Google Ads (29 Dec): owner ne chuna Kids course, Rs 500 rozana, Pakistan, WhatsApp. Poora ad draft: docs/ads/KIDS-GOOGLE-AD.md. Baqi: owner ka account aur billing, ad text par haan
- [x] 29 Dec: LMS v1.20.0 (ab 1.23.0 mein shamil): course pages par Site Kit ka Analytics code, WhatsApp aur Enroll ke taps ki ginti (`whatsapp_click`, `enroll_click`, poori public website par), schema, poora text HTML mein. Naya course page `epe_course_page_list()` mein dalne se ye sab khud lagta hai (includes/course-seo.php, content/course-page/prerender.js)
- [x] 30 Dec: LMS **v1.23.0** (sirf ye upload karna hai): naya IELTS page /ielts-preparation-course/ (data/course/ielts.php, preview docs/course-preview/ielts.html). Upload hote hi page khud ban kar publish hota hai
- [x] 30 Dec: Spoken, Kids Level 1 aur 2, Basic pages ka sahi text: docs/seo/PAGE-TEXT.md (owner Elementor mein lagayengi)
- [x] 30 Dec owner ki haan: 116 games ki Google description aur 13 idiom games ke Google titles LIVE (tools/games-seo.py, content/seo/games-meta.json; backup audits/backups/games-meta-20261230-*.json). Games ka naam, sawal aur text wahi. Rozana ki games task (STEP 4B) ab nayi games ki description aur grammar check khud karti hai
- [ ] Owner: LiteSpeed Purge All, taake games ki nayi descriptions Google ko nazar aayen (cache 7 din tak purani copy dikhata hai)
- [x] 30 Dec: **Games v1.7.0** (1.6.3 ke upar; includes/seo.php): 30 category pages ke title, description, heading, sharing picture (nayi category ke khud), "More Games Like This", "Find Games By Level", category par 60 games, phone par page numbers theek, schema
- [x] 30 Dec: **LMS v1.26.0** (Google + Games Room + Ready Homework, dono 1.25.0 shamil; includes/site-seo.php): Urdu blogs ki zaban Urdu, sharing picture jahan na ho, certificate/tour/blog categories ki description, students ke certificate links sitemap se bahar, Pre A1 ka chhota title. Agla LMS number 1.26.0 se upar, agla Games number 1.7.0 se upar
- [x] 30 Dec live check: Games 1.7.0 live; Google wala LMS hissa live (IELTS page, Urdu zaban, sharing pictures, sitemap). Audit: 154 bina description se 1, 22 aik jaise titles se 0
- [x] 31 Dec: LMS 1.26.0 live aur check ho gaya (pages, login, IELTS, SEO theek)
- [ ] Owner: live par WordPower 0.6.0 hai; **WordPower 0.7.0** (tasveerein) abhi upload karna hai, phir LiteSpeed Purge All
- [ ] Owner: IELTS ka 6-week plan dekh kar haan karein; v1.26.0 upload, phir LiteSpeed Purge All; phir Claude live check
- [x] 31 Dec owner ki haan: main menu > Courses mein "IELTS Preparation Course" (menu item 5003; pehle ki copy audits/backups/menu-items-31dec-before.json); docs/BLOG-LINKS.md mein IELTS ka link
- [ ] Google Ads mein `whatsapp_click` ko conversion banana (account banne ke baad)
- [ ] Owner ka jawab: purane Kids Level 1/2 pages, Spoken/Kids ka "60 minutes" text, IELTS page
- Rule: SEO ki koi bhi tabdeeli owner ki haan ke baghair nahi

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
- [x] (25-29 Dec ho gaya: 13 idiom games, owner ne sample dekh kar haan ki) Idiom cartoons: website par lagane se pehle owner ko sample dikhana (19 Dec: random lagane par owner naraz, sab hata diya)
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
- [x] Lessons abhi teacher instructions jaise hain (physical class ke hisaab se). Owner chahti hain student ke liye proper, achi formatting wale lessons (apna original design) aur un se related games. Sab levels + Business English.
- [x] 20 Dec: 2 sample lessons banaye (`lesson-samples/index.html`, artifact "Sample lessons"): Kids A1 "My Daily Routine" aur Basic "Ordering Tea And Snacks At A Dhaba". Owner ki approval ka intezar, phir LMS plugin mein ye format banana aur baqi lessons convert karna
- [x] 21 Dec: LMS 1.10.0 mein lesson aur games alag pages (Lesson | Games tabs, "Play The Games" box). Lessons ka content naye format mein batches mein badalna abhi baqi (Kids pehle, phir Basic, Spoken, Business)
- [x] 21 Dec: Monthly Report For Parents LMS 1.10.0 mein bana (skills + pichla mahina, vocabulary, writing rubric, class habits, attendance, homework, 3 mahine, teacher notes, share + email, print/PDF)
- [x] (purana; ab LMS 1.19.4 aur Games 1.6.0 live) Owner upload kare: easy-peasy-lms-v1.10.0.zip (1.9.1, 1.9.2, 1.9.3 sab is mein shamil) aur easy-peasy-games-v1.3.0.zip, phir LiteSpeed Purge All
- [x] 29 Dec: checked, all 17 live games already have the new content and it is the same as the file (no push needed). 21 Dec owner ne games sample approve kiya. 17 live Pre A1 games (phonics + vocabulary) ka naya content tayyar aur local test pass: content/games-v13/phonics-and-vocab-update.json. Owner games 1.3.0 upload kare, phir `python3 -I tools/push-games-v13.py` chalana (1.2.0 par khud ruk jata hai). Phir live check
- [ ] Live class room (1.9.0 se live): asli teacher, phones aur mobile data par test (checklist artifact "Live class test checklist", file `live-room-test/index.html`; owner results paste karegi)
- [x] Live class room: guest link (1.9.3)
- [x] Live class room: screen share ke saath awaz (1.9.3)
- [x] Public games (easy-peasy-games): phonics aur chhote bachon ke games mein sounds (sh waghera) aur pictures nahi. 21 Dec owner ne bataya. Audit aur fix karna — 29 Dec: 4 phonics games (4528 ee/oo, 4508 short i, 4518 ck, 4498 blends) mein asli awazein aur pictures; 4529 food aur 4519 bath time mein pictures (content/games-phonics-fix/). Rozana task ko rule diya: har Pre A1 game mein awaz/pictures. Numbers (4499) aur Action Words (4509) ke liye plugin mein pictures nahi, wo text hi hain
- [x] 29 Dec: Numbers (4499) aur Action Words (4509) ki pictures: 1-12 stars wale number cards (apna design) aur 11 action pictures (Fluent 3D, MIT). Media library se dono games mein lag gayi
- [ ] Owner upload kare: easy-peasy-games **v1.6.3** (1.6.1 aur 1.6.2 is mein shamil: 22 nayi pictures, har page par "Get The App" button, aur speaking games ki madad). Upload ke baad: (1) `python3 -I tools/push-speaking-help.py` (12 speaking games mein 144 sawal starters, words aur Urdu ke saath; content/games-speaking/), (2) live check, (3) rozana task ki picture list mein nayi pictures ke naam aur speaking games ka naya format "question | starter / starter | words | Urdu" sikhana
- [x] 31 Dec owner: "premium feature visible aur attractive nahi". 1.6.3 mein: band levels gold card + crown ("Premium · Level 2 · Unlock with a course", tap karne par premium box); premium box royal purple + gold frame, kitne sawal band hain, 4 faide (FACTS ke mutabiq), Enroll Now (gold) + Book a Trial Class (WhatsApp) + "Already a student? Log in"; free level ke baad "Great Job! Ready for the Next Level?"; guests ko sign up ke neeche bhi; list cards par "Level 1 Free" + "2 Premium Levels"
- [x] 1 Jan owner: "glass layer premium design". 1.6.3: premium box aur band levels ab frosted glass (backdrop blur) par, peeche narm purple, pink aur gold circles, gold tag aur line, Enroll Now purple + gold border. Solid rang, gradient nahi
- [x] 31 Dec: naya heading rule (a, the, and, to, in... beech mein chhote) games par: 99 live titles badle (5 titles mein chhota lafz khud term hai, capital rakha: "A, An or Some?", "In, On or At", "Learn For and Since", "Short A Words", "In, On or Under?"), 45 covers dobara, plugin ke buttons/headings, rozana task ka rule aur 1.6.3 ke baad speaking format + nayi pictures
- [x] 30 Dec owner: "speaking wale games behtar karo, bolne ki mushkilon ke features". 1.6.3: Help Me Start, Useful Words, Urdu Meaning, Answer Plan, Think Time (15s), Record My Voice / Listen To Myself (phone par hi), check ke baad 3 hisson ka check, "Say More" sawal, kitne second bole aur words a minute, Try Again Better. 30 Dec proofread: 14 buttons Title Case mein (Check My English, Speak Your Answer, Show Answers, Play Again, See My Score waghera), 6 game titles aur 1 description theek, speaking ke 4 sawal behtar, 4 covers dobara
- [x] 30 Dec: premium levels check (116 games). 9 games sirf 1 level ke the (koi band level nahi): 4518, 4498, 4519 (meri 29 Dec ki ghalti), 4090, 4079, 4077, 4074, 4080, 4082. Ab sab mein 2-3 levels (content/games-levels-fix/). "Put In Order" games hamesha 1 level ke hote hain (design)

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
- [x] (1.6.0 mein live) Owner upload kare: easy-peasy-games **v1.5.1** (lambi picture jaise poster ab 640px tak bari dikhti hai; 1.5.0 mein sirf 220px). Upload ke baad live check
- [x] 29 Dec: 40 rozana games (26-29 Dec) par owner ka approved "branded cover" laga (pink, level tag, title, 3D pictures; tools/game-cover.py). Ab koi live game bina cover ke nahi. Rozana task ab Openverse nahi, yehi cover khud banata hai (pictures live site se)
- [x] 29 Dec owner ka naya rule: "Every game should focus on solving a problem one is having while learning English." docs/GAME-PROBLEMS.md (problem bank) banaya; rozana games task ab problem se shuru karta hai: title problem/fix batata hai, description "Problem: ... This game helps you ...", har item usi problem par. Openverse 429 par 1 dafa ruk kar dobara, phir report
- [x] 29 Dec: saare 106 live games (93 + 13 idiom) ki description ab "Problem: ... This game helps you ..." (content/games-problems/old-games-problems.json). Titles aur sawal wahi; topic wale vocabulary games ko "English naam nahi aata" wali mushkil se joda. Agar owner chahe to titles bhi mushkil ke naam par badal sakte hain
- [x] 29 Dec owner: titles bhi problem ke hisaab se. Saare 106 games ke naye titles (content/games-problems/new-titles.json; purane: old-titles-backup.json), links (URL) wahi. 40 branded covers naye title ke saath dobara bane aur lage. Idiom games ab "Idioms Confusing? Learn Them In Pictures 1-13"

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
- [x] 29 Dec: owner ne upload kiya, Claude ne live check kiya (LMS 1.19.4, Games 1.6.0, WordPower 0.5.1; home, login, games, WordPower, course pages theek, Peasy chhupi hui). Baqi: asli phone par app install. Owner upload kare: easy-peasy-lms **v1.19.4**, easy-peasy-wordpower **v0.5.1** (**0.5.0 KABHI UPLOAD NA KAREIN: poori website band ho jati**, ek naam ke do functions; 0.4.1, 0.4.2 is mein shamil) aur easy-peasy-games **v1.6.0** (1.5.1 is mein shamil), phir LiteSpeed Purge All; phir asli Android aur iPhone par install check
- [x] 30 Dec (owner: "isko or interesting bnao"): WordPower **v0.6.0** banaya: 4 quick games (Match Up, Quick Fire, Word Builder, Picture Pick), Daily Missions, Levels, 9 badges, awaazein (band ho sakti hain), "In A Row", confetti, bachon ke stations mein tasveer wale sawal. Asli local WordPress par khel kar check kiya
- [x] 30 Dec (owner: "relevant pictures add kro, pack aur situation ke hisab se"): WordPower **v0.7.0**: 1235 adult words aur 197 kids words par picture (3D Fluent Emoji, MIT; bachon ki real photos wahi). Topic Packs 4 situations mein, har pack ki apni tasveer aur "Your Situation" line. Word se picture ki list: tools/wordpower-pics/*.map (cards.py, covers.py banate hain)
- [x] 30 Dec: owner ne 3D pictures ka style pasand kar liya ("Style Theek Hai"). Aage WordPower ki nayi pictures isi style mein
- [x] 30 Dec: WordPower **v0.7.0** live, Claude ne check kiya: 18 pack covers, 4 situations, 60 picture files ka sample theek, phone view theek, home aur /games/ bhi theek
- [x] 31 Dec owner: "mera rule nahi, English grammar ke rule follow karo". CLAUDE.md aur FACTS.md mein headings ka rule badla (and, the, to, a beech mein small). WordPower **v0.7.1**: sab headings aur buttons theek, 7 jumle behtar
- [ ] Owner upload kare: easy-peasy-wordpower **v0.7.1**. Games app card (includes/app.php) mein bhi theek kiya, Games ke agle version mein jayega
- [x] 1 Jan: naya heading rule games par poora lag chuka (136 live titles aur rozana task check kiye, aaj ki 10 games theek). Baqi: website pages aur LMS lessons ki purani headings (owner se poochna)
- [ ] Batch 1 mein sirf 6 / 100 words par picture hai (the, of, and jaise words); behtar karne ka tareeqa: example sentence ka scene
- [ ] Bina picture: packs mein cupboard, curtain, iron, stairs; kids mein fan, guava, jump; baqi adult words (zyada tar aise jin ki tasveer nahi banti). Rozana wale naye words ki pictures agle version mein
- **Har plugin zip bhejne se pehle:** `tools/wp-local-test.sh <folder> <zip...>` chalana hai (poora WordPress, saare plugins ek saath). Sirf "ALL OK" par zip bhejni hai (0.5.0 ki ghalti dobara na ho)
- [ ] Baad mein: Play Store app (Google developer account chahiye), owner se poochna
- [ ] Baqi 21 logon wale words (body 9, family 9, jump, clap, sleepy) 3D mein banane hain: ElevenLabs image taqreeban 190 credits har ek, credits 11 Jan ko reset. Pehle owner se poochna
- [ ] Baqi bachon ke words (body, mango, orange, lemon, guava, kite, teddy, shoes, sweater, cap, house ki cheezen aur 110 naye words) ki photos: Wikimedia rate limit ki wajah se dheere. v0.3.1 live hone ke baad ye Media Library mein upload karke import "img" se lag sakti hain (plugin dobara upload ki zaroorat nahi)
- [ ] Baron ke words ki photos baad mein (isi Media Library tareeqe se)
- [ ] v0.3.1 upload ke baad phone par dobara check karna
- [x] 21 Dec (owner ke kehne par): website par naye words dale: adult batches 3 se 10 (800 words), sab 18 topic packs bhar diye (15 har ek), bachon ke sab 20 stations bhar diye (10 har ek). Ab 1272 adult + 200 kids words. Copy: wordpower-data/
- [x] 21 Dec: rozana wala WordPower task dobara chala diya (14:13 PKT, 3 batches roz). Kids words ko dobara bhejne se wo station badal leta hai, ye hifazati rule task mein dal diya
- [x] 25 Dec (owner ke kehne par): adult batches 23 se 27 live (500 words), dobara parh kar check kiye. Ab 2972 adult + 200 kids words. Copy: wordpower-data/2026-12-25-batch23..27.json. Rozana task batch 28 se chalega
- [ ] **WordPower ka target: 40,000 words (owner, 2 Jan 2027).** 2 Jan ko 6,472 (6,272 adult + 200 kids). Batches 57 se 60 aaj dale. Rozana task (14:13 PKT) ab 300 ki jagah 1,000 words dalta hai aur list 12,000 se 60,000 tak barhayi, saath phrases, phrasal verbs, idioms: taqreeban 34 din
- [x] 2 Jan: naye rozana task ka pehla round check kiya: batches 61 se 70, 1,000 words (382 phrases), kul 7,472 (7,272 adult + 200 kids). Sab par automatic check, 70 random words parhe, koi ghalti nahi mili. Baqi 32,528: 1,000 rozana par taqreeban 33 din
- [ ] WordPower: 400 batches ke liye adults page ko chhota karna (levels band/khul sakein), naye words ki 3D pictures agle version mein
- [ ] Kids map ke baqi worlds (Story City, Explorer Hills, Thinker Island, Master Mountain) mein abhi koi station nahi; naye stations ke liye plugin mein naam dalne honge

## Blogs
- Rozana ek storytelling draft khud banta hai. Owner parh kar khud Publish karti hain.
- [x] 29 Dec owner: SEO ke liye blogs mein games aur courses ke links. 70 posts (39 published + 31 drafts, English aur Urdu) ke aakhir mein "Keep Learning With Easy Peasy English" section lagaya: post ke topic ke mutabiq course links (bachon wali posts: Pre A1, A1, A2; job: Business, Spoken, One-On-One; baqi: Basic, Spoken, One-On-One) + English Games + WordPower + All Courses / Enroll Now. Live par check kiya. Trash wale 4 drafts (3332, 3398, 3424, 3643) nahi chhede. Rules: docs/BLOG-LINKS.md, purana text: content/blog-backups/2026-12-29/
- [x] 29 Dec owner: "sary drafts (4 trash wali chhor kar) aaj raat 1 baje schedule karo". 31 drafts schedule kiye, 30 Dec 01:00 se 01:30 PKT (Urdu pehle, phir English; nayi storytelling posts sab se upar). Har post ka English slug, Yoast focus keyword aur alag meta description (content/blog-seo-2026-12-30.json, list: content/blog-schedule-2026-12-30.json). 3298 se "مفت ٹرائلز" hataya. 30 Dec 01:45 par check kiya: 31 ki 31 live (publish), sample links 200.
- [x] 30 Dec owner: purani posts se doosri companies ke naam aur "free" wali baatein hatayi. 46 published posts badli (English + Urdu): Duolingo, VIPKid, Preply, italki, Coursera, Udemy, Babbel, Rosetta Stone, ABCmouse, HelloTalk, Grammarly waghera ki jagah Easy Peasy English ke courses, English Games aur WordPower. "Top Courses / Popular Platforms" wale hisse (4 posts) ab hamare asli courses batate hain. "Free trials / free courses / $10-$100" hataya; trial class WhatsApp par. 1951 aur 2843 ki "Success Stories" (Sarah, Ayaan) owner ke kehne par wapas lagayi, ab "Example Stories" / "چند مثالیں" heading aur note ke saath ke ye farzi misalen hain, aur "10 saal tajurba" wala unverified claim bhi. Purana text: content/blog-backups/2026-12-30/. Tools: tools/blog_edit_engine.py, tools/blog_cleanup_ops.py
- [x] 30 Dec owner: "SEO kar do sab blogs mein". Sab 70 published posts: har post ka apna focus keyword (pehle 6 posts ka ek hi "Online English Courses" tha), 60 characters se chhota SEO title (keyword ke saath, Title Case), 5 posts ki nayi meta description, 3 Urdu posts ke English links (purane links 301 redirect se naye par jaate hain), 24 tasveeron ka alt text. Post ke title aur text nahi badle. Data: content/blog-seo-all-2026-12-30.json, pehle wali values: content/blog-backups/2026-12-29/seo-before-2026-12-30.json
- [x] 29 Dec owner: rozana post khud publish ho, links aur SEO ke saath. "Easy Peasy daily blog" task (09:47 PKT) dobara on kiya, ab woh focus keyword, meta description, slug, andar ke links aur aakhir ka links section ke saath post publish karta hai.
- [x] 29 Dec owner ne kaha band karo: purana "Daily SEO blog" task (09:45, sirf Claude Doc banata tha) band kar diya. Ab sirf "Easy Peasy daily blog" (09:47) chalta hai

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
- [x] 22 Dec owner: "lessons international level ke hisaab se, har cheez cover". Sample: Spoken lesson 400 upgrade (content/lesson-upgrade/, sirf local test site par): CEFR can-do, pronunciation, grammar box, listening, reading, interactive practice, writing + checklist, real life tip, self check, 5 games. Owner approval ka intezar, phir batches (har level, har lesson + 4-5 games), pehle kids ka sample
- [x] 22 Dec owner ne Spoken sample approve kiya; formats chune: Business alag format (case study, email, 6 games), Kids: Urdu instructions bhi, song/chant + picture story + trace/write + speak/record, 30 minute. LESSON-RULES.md section 8 mein likha. Samples: content/lesson-upgrade/ (spoken-400, business-406, kids-156). Push tool: tools/push-lesson-upgrade.py (LMS 1.11.0 live hone ke baad).
- [x] LMS 1.11.0 upload ke baad: 3 samples live (`python3 -I tools/push-lesson-upgrade.py <json> --dry`, phir asli), check, phir batches: har level ke saare lessons (~700) isi format mein, roz ki LMS lesson task ke zariye
- [x] 22 Dec owner: teacher khud group bana sake. LMS 1.11.0 mein: My Classes → Create A Group, Edit Group, Add/Remove Students, khali group delete. Admin sab groups dekh/badal sakti hai.
- [x] 22 Dec owner: student side recheck + highlight. Live theme CSS ke saath sab student pages (phone + laptop), hover/tap/check answers, har game khel kar check. Theek: Hello naam, table headings, Lessons done tile, Log out, active tab hover, phone par page chaurai, Lessons done sirf asal lessons gine. Eman ka 0/1: us ko 'My Body: Phonics And Song' release hua hai.
- [x] 30 Dec owner: "saray lessons dhundo or ghltian theek kro". Saare 2,481 live items check hue (program se sab, aur adults ke tamam parhanay walay jumlay aur saare dialogues khud parh kar). 82 lessons/quizzes/games live theek kiye, purani copies audits/backups/ mein. Rules LESSON-RULES.md mein.
- [x] 30 Dec owner: listening mein naam na bolay jayen, asli jaisi awaz, American/British option. LMS 1.23.0 (player + recordings ka endpoint). Recordings Kokoro se ban rahi hain; 1.23.0 live hone aur awaz pasand aane ke baad `POST epe/v1/listen` se site par dalni hain.
- [x] 30 Dec owner: Kokoro ki awaz rakhni hai, aur har lesson mein British/American ka farq wazeh ho. LMS 1.24.0: har lesson mein "American And British English" card (saray lessons, un ke apne lafz, dono recordings, "Which Accent Is It?"). Recordings behtar talaffuz (misaki) se dobara ban rahi hain. Upload ke baad: `tools/listen-audio/push.py`.
- [x] 30 Dec owner: games visually appealing aur lesson se alag; har classwork ka tayyar homework, teacher ko kuch likhna na paray. LMS 1.26.0 (pehle 1.25.0): Games Room (3D tasveeren, My Lessons mein sirf lessons), Ready Homework (saray 650 lessons, 8 se 15 qism), Voice Recording aur Games homework. Owner 1.26.0 upload kare; saari 1,068 listening recordings 30 Dec ko live ho gayin.
- [x] 30 Dec owner ("yes"): 10 khali lessons likhe aur live (1150-1158, 1170; source `content/lesson-upgrade/kids-extra/`, backup `audits/backups/kids-extra.jsonl`). A2 wale 8 ab topic "Grammar" mein, order 101-108. 1152 aur 1158 ke naam badle (My And Mine / Whose Is It?). 1170 ki BBC video aur activity rakhi. 2481 (What can you do?) bhi owner ke kehne par mukammal aur live.
- [x] 30 Dec owner: class start na hui ho to timer, taake parents wait karein. LMS **1.27.0** (timer link khulte hi, waiting room aur dashboard par, English + Urdu; slow internet par Try Again). Owner upload kare. Agla LMS number 1.27.0 se upar.
- [ ] 30 Dec owner: ek parent ke paas website load nahi hui. Yahan se site 0.4 second mein khuli, DNS theek; wajah maloom nahi, parent ka screenshot/network chahiye. Home page ki do purani PNG tasveerein 837 KB aur 550 KB hain: chhoti ki ja sakti hain.

- [ ] 31 Dec check: 660 lessons live, koi khali nahi, har lesson ki games hain. Tasveer nahi: 337 (kids 87, adults 250; owner ki ijazat baqi). LMS 1.28.0 live hai (timer shamil), us ka source branch `claude/admiring-maxwell-s00k1a` mein hai, main mein merge baqi: agla LMS number 1.28.0 se upar.
- [x] 1 Jan owner: naye account foran khulein; teacher/admin ke lessons alag hisse mein naam ke sath; class se remove hua bacha wapas aa sake (Ask to Join Again / Let In). LMS **1.29.0** zip bheji (1.28.0 shamil); 1 Jan live (check kiya).
- [x] 1 Jan: 28 unit covers live (140 kids lessons, Pre A1 units 21-30, A1, A2; tools/lesson-covers, links live.json). Baqi bina tasveer: sirf adults 250.
- [ ] 1 Jan: **Level Test 0.1.1**: kamzor skill (jaise reading 0) ab level neeche lata hai aur result batata hai kis mein practice chahiye. 0.1.0 live hai; 0.1.1 zip bheji, upload baqi. Phir main menu mein link (owner ki haan se).
- [x] 2 Jan owner ki farmaish: main menu 12 cheezon se 6 (Home, Courses, Practice, Blogs, About Us, Login), ek line mein, computer aur phone par check kiya. tools/menu/menu.py (`undo` se purana wapas), copy audits/backups/main-menu-2jan-before.json. Naye items: All Courses, About Easy Peasy English. Level Test ka link aur purane Kids Level 1/2: owner ke jawab ka intezar.
- Lessons ginti 2 Jan (live): 660 (Pre A1 151, A1 102, A2 108, Phonics 49, Basic 32, Spoken 73, B1 73, Business 72). **Owner ka target: 10,000 lessons** (2 Jan; 12 Dec ko roz 100 lessons, har 100 ka alag format, adults ke games, sirf English). Roz ka task 12-13 Dec chala, 14 Dec se band tha aur us ka ghante wala hissa app mein mit chuka hai; dobara shuru karna owner ki haan par.
- **Naye lessons (2 Jan): total ab 670 / 10,000.** Pehle 10 Business Starter Week 1 live library mein (ids 2482, 2490, 2498, 2506, 2514, 2522, 2530, 2538, 2546, 2554; har ek ka quiz + 6 games; release nahi hue). Tareeqa: content/lesson-new/GUIDE.md, build_new.py, tools/push-new-lessons.py. Roz ka kaam: 3 se 5 Jan 50+50, 6 Jan se 150+150 tak (5:19 aur 17:19 PKT). Format ab: Classic.
- [ ] **LMS 1.30.0** (zip bheji 2 Jan, upload baqi): naya website menu (site-header.php, WP admin > Easy Peasy LMS > Website Menu se purana wapas), levels B2, C1, IELTS, practice mein capital letters ka farq. Upload ke baad live check: menu, lesson 820.
- [ ] 2 Jan owner: menu mein sab kuch nazar aaye jaise baqi websites par. Namuna bheja (2 lines: upar choti patti, neeche bara menu, Courses ka khula panel, phone par sab khana ban kar; tools/menu/header-sample.js). Haan par: LMS plugin mein banana, zip.
