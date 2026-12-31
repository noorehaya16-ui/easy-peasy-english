# Kaam Ki List

Last updated: 15 December 2026. Claude updates this file after every piece of work.

## Aap Ke Zimme (Owner)
- [ ] LMS → Lessons → Course Updates: Kids aur Phonics ka "Update" dabana (15 Dec tak nahi dabaya)
- [ ] Peasy: test page par `[easy_peasy_mascot]`, phir homepage hero mein
- [ ] **Plugins upload karein** (Plugins → Add New → Upload Plugin). Upload ke baad Claude live site par check karega.
  - [x] easy-peasy-lms **v1.9.0** (15 Dec live) (live: 1.8.2). Is mein 1.8.3 aur 1.8.4 ki sab cheezein (live class room, recordings, library numbering fix) + audit ki theek ki hui cheezein hain. Upload ke baad: LMS > Lessons > Course Updates mein Kids aur Phonics dono ka "Update" dabana hai (kids 9 lessons, phonics 26 lessons badlenge, baqi nahi)
  - [x] easy-peasy-games **v1.2.0** (15 Dec live) (live: 1.1.0)
  - [x] easy-peasy-wordpower **v0.1.0** (15 Dec live) (new)
  - [ ] easy-peasy-wordpower **v0.3.0** (0.1.1 aur 0.2.0 ki jagah seedha ye): "My Words" box, Mastered ki wazahat. Real photos wala v0.3.1 aa raha hai
  - [x] easy-peasy-mascot **v0.1.0** (15 Dec live, abhi kisi page par shortcode nahi) (new). Pehle ek test page par `[easy_peasy_mascot]` lagayen, phir homepage par.
- [ ] **Planner plugin**: v1.8.1 live hai (private). easy-peasy-planner **v1.9.2** upload karein (Plugins > Add New > Upload > Replace Current), phir LiteSpeed Cache > Purge All.
- [ ] Ye draft posts trash karein: 3398, 3424, 3332, 3643.
- [ ] "View Course" wale course pages banayen: Pre A1, A1, A2, IELTS. Phir un ke links Settings → Easy Peasy Mascot mein daalein.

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
- [ ] True/False games 4078 aur 4172 mein reasons daalne hain

## WordPower
- [x] v0.1.0 live: /wordpower/ chal raha hai, REST theek hai
- [x] v0.1.1 banaya: phone par top bar (title alag line par, counters screen ke andar), sab headings aur buttons Title Case mein
- [x] v0.2.0 banaya: kids Word Map ab garden (plants stars se ugte hain) aur town (ghar bante hain); theme ki wajah se purple text button dabane par chhup jata tha, wo theek
- [x] v0.3.0 banaya: kids ke 49 words par 3D cartoon pictures (LMS jaisi, Fluent Emoji 3D), colours apne banaye hue rang; har game ke neeche "My Words" box (Learning, Known, Mastered, har jawab par number chamakta hai); "How Words Become Mastered" box (English + Urdu)
- [x] Mastered ka rule saaf: sahi jawab = Known; phir 1, 3 aur 7 din baad Review mein sahi = Mastered. Ek hi din bar bar khelne se Mastered nahi hota
- [ ] 15 Dec: owner ko 3D cartoon pictures bhi pasand nahi aayin. Ab bachon aur baron dono ke liye REAL photos (sirf CC0 / Public Domain; Shutterstock/Pinterest nahi, copyright). Koi aurat/larki nahi. Search background mein dheere chal rahi hai (Openverse rate limit). Photos chun kar v0.3.1 mein lagani hain
- [ ] Adults ke 249 words ki real photos (CC0 / Public Domain, koi insaan nahi). Pehle 10 ka sample owner ko dikhana hai. Openverse aur Wikimedia ne 15 Dec ko kuch ghanton ke liye rok laga di thi
- [ ] guava (kids) ki cartoon picture abhi nahi hai
- [ ] v0.3.0 upload ke baad phone par dobara check karna
- [ ] Upload ke baad check karna ke rozana ke word batches theek se add ho rahe hain

## Blogs
- Rozana ek storytelling draft khud banta hai. Owner parh kar khud Publish karti hain.

## Planner (Naya, 15 Dec)
- [x] easy-peasy-planner v0.1.0 banaya: Adults (6 mahine, 180 din) aur Kids (12 hafte, 84 din, A1 aur A2). App ki tarah phone par install hota hai (PWA), offline chalta hai, progress ring, streak, words, sticker book (kids), voice recording, certificate
- [x] Pehla hafta muft dekhne ke liye; baqi sab access code se. Payment system site par nahi, is liye: student WhatsApp par fee de, aap admin mein code banayen. Code se online backup bhi hota hai (naye phone par wapas)
- [x] Qeemat: owner ne kaha abhi nahi likhni (15 Dec)
- [ ] Kids ke teen sawal: 6 mahine ya 12 hafte theek hain? Pre A1 (3 se 5 saal) ka alag planner chahiye? Urdu translations kids mein chahiye?
- [ ] Live site par test jab upload ho jaye (install, offline, code)
- [x] v0.2.0: Kids ke teen planner (Pre A1 3 se 5 saal parent-guided, A1, A2), har ek 6 mahine (180 din). Pre A1 mein har din ka Parent Guide aur alag Parent Guide page
- [x] v0.2.0: Code sharing roka: har code par devices ki hadd (default 2, admin mein badal sakti hain), teesre device par code nahi chalta. Admin mein Devices column aur Reset Devices button
- [x] v0.3.0: Urdu har jagah: adults ke daily tasks, mission, tiers, steps, lesson intro, can-do; kids ke tasks, har word ka Urdu matlab, parent guide, menu. Kids planner rangeen (alag rang har card, button, din aur sticker). Adults ke lesson rules aur library ki Urdu abhi English hi hai
- [x] v0.4.0: Urdu font Jameel Noori Nastaleeq (site ki apni file + halka 6.8 MB woff2 plugin ke saath). Kids ke rang ice-cream pastel, har din ki type ka apna rang
- [x] v0.4.0: Kids ki tasveeron ke liye jagah: WordPress admin > English Planner > Kids Pictures mein bulk upload (file ka naam word ho, jaise mango.jpg). Claude bhi REST route epp/v1/pics se tasveer laga sakta hai. Tasveerain sirf CC0 / Public Domain, koi suar nahi, asli aurat/larki ki photo nahi
- [ ] Kids ke 197 words ki tasveerain: 79 lag gayi (v1.7.2, owner ki haan 29 Dec). Baqi 118 ki photos dhoondni hain (CC0 / Public Domain, Openverse/Wikimedia rate limit), in mein banana, door, onion, hospital, table, bed bhi hain (WordPower wali photos kamzor thin)
- [x] v0.4.1: Today's Words mein rang wale words (red, blue, green, yellow...) ab apne asli rang mein
- [x] v0.5.0: Kids planner mein characters: Peasy, Minty (khargosh), Blu (chidiya), Honey (chuza), Lulu (hijab wali cartoon larki), 15 jagahon par bolte hain (Urdu + English bubble). Admin > English Planner > Characters se har jagah ka character badal sakte hain, ya apni picture upload. Claude bhi REST route epp/v1/chars se laga sakta hai
- [ ] Characters ke naam (Minty, Blu, Honey) abhi mere rakhe hue hain, owner chahe to badal de. Characters ki awaz (ElevenLabs) abhi nahi, script pehle dikhani hogi
- [x] v0.5.1: Zain character hata diya (owner ke kehne par). Write Day par ab Minty
- [x] v0.5.2: Lulu bhi hata diya, sirf jaanwar cartoons: Peasy, Minty, Blu, Honey
- [x] v0.6.0: do naye jaanwar characters: Kiki (lavender billi) aur Leo (sheer ka bachcha). Ab 6 hain: Peasy, Minty, Blu, Honey, Kiki, Leo. Read Day par Kiki, Write Day aur Show-Off Day par Leo
- [x] v0.7.0: Kids planner mein awaz: har din ke task par "Listen To Today's Task" button, character par tap, word par tap, sticker par "Well done", aur More mein Voice Helper (khud parh kar sunana). Abhi phone ki apni awaz (English; Urdu sirf us phone par jis mein Urdu awaz ho)
- [x] v0.7.0: Recorded mp3 ki jagah (admin > Kids Voice, ya REST epp/v1/audio): file ka naam say-home-en.mp3, say-home-ur.mp3, word-mango.mp3. mp3 hone par wo bajti hai, warna phone ki awaz
- [ ] ElevenLabs awaz: owner ne 22 Dec 2026 ko SAB lines manzoor kar di hain (docs/PLANNER-VOICE-SCRIPTS.md aur docs/PLANNER-TOUR-SCRIPTS.md). 11 Jan 2027 ko credits aane ke baad banani hai (scheduled task laga hua hai)
- [x] Bug theek: kids ki tasveerain aur characters ka data page tak pahunchane wali line front.php mein reh gayi thi (v0.7.0 mein lag gayi). Pichle versions (0.4 se 0.6) mein characters/tasveerain page par nahi aate
- [x] Owner ne kaha: sab characters ki awaz Monika wali hi hogi. Script ki 'yes' abhi baqi
- [x] 15 Dec: adults planner poori jaanch (180 din, sab pages, koi error nahi). Do bug mile aur theek: Library dobara kholne par "Loading" par atakna, 5 lesson titles ka Title Case. Kids ke teeno levels (540 din) bhi jaanche, koi error nahi
- [x] v0.8.0: Extras system: kisi bhi din, din ki type, mahine ya sab dinon par game / listening / words / reading / video ka link, awaz, tasveer, note ya task ka text. Admin > English Planner > Extras ya REST epp/v1/extras. Guide: docs/PLANNER-CHANGE-GUIDE.md
- [x] v0.8.0: Adults mein PDF ki wo cheezein jo app mein nahi thin: Vocabulary Master Index (khud A se Z), Notes, Games And Puzzles (Word Search), Bilingual Glossary, Vocabulary By Theme, har din ki tareekh
- [ ] Listening aur words ke asli links (game / source) owner batayegi ya Claude dhoond kar dikhaye, phir Extras mein lagenge. Sirf wo source jo free aur public hon

## Planner v1.0.0 (18 Dec): premium design aur nayi features
- [x] Naya design: adults Plum And Ivory (Fraunces headings, Plus Jakarta Sans, DM Mono technical labels), kids Ice-Cream (Baloo 2, Nunito). Ubhre hue (raised) buttons, dhanse hue input boxes, neeche floating dock (Home, Today, Review, Progress, More), top bar mein streak. Fonts plugin ke saath bundle (offline bhi)
- [x] Peasy guide: har page par gulabi button, Urdu tour (adults 12 steps, kids 8 steps, spotlight ke saath), "Ask Peasy" mein 6 sawal-jawab Urdu mein. Pehli dafa khud tour ki peshkash. Urdu awaz: abhi mp3 nahi (script docs/PLANNER-TOUR-SCRIPTS.md aap ki "yes" ke liye), tab tak Urdu text aur jis phone mein Urdu awaz ho
- [x] Progress report Gmail par: student/parent email deta hai, confirm link dabata hai, phir "Send Now" aur har Sunday shaam khud report (sirf code wale students). Email WordPress mail se jata hai: agar Gmail mein na pahunche to site par SMTP ya Brevo mail plugin lagana hoga
- [x] Nayi features: Smart Review (flash cards, 1-3-7-14-30 din), My Progress (level/XP, skill radar chart, hafta-wari minutes, 9 medals), Focus Timer (minute khud jurte hain), Share Picture (WhatsApp ke liye progress card), Daily Reminder (calendar file), Peasy Coach (Home par Urdu mein hosla), Print Report, "What You Unlock" card
- [ ] Peasy tour ki Urdu awaz: script dekh kar "yes" kahein
- [ ] Live site par upload ke baad email test: ek test code se apna email dein, confirm karein, "Send Me A Report Now" dabayen

## Planner v1.1.0 (18 Dec): liquid-glass theme (owner ki video ke mutabiq, sirf theme aur tareeqa, content nahi)
- [x] Adults planner ab liquid-glass bento dashboard: side menu, "Practice Today" dial (sui haath se ghumti hai), "Words Today" glass jo bharta hai, minutes ka plus/minus (plus dabaye rakhein to tez), "Medals This Week", haftay ka calendar (My Week), Skill Wheel, Goals. Dot-matrix numbers (Doto), Outfit font
- [x] Colour theme badalne wali: My Brand (aap ke plum + gulabi, default), Magenta, Sunset, Ocean, Forest, Midnight. Setup mein aur More > Colour Theme mein. More mein "Home Page Style": Dashboard ya Classic
- [x] Doosri video se jo fit hua: My Bookshelf (lakdi ki shelf, kitabon ki spine, Page X of Y, finished books, XP), Growth Tree (progress ke saath darakht bara hota hai), subah/dopahar/shaam/raat ka scene, Sunday Reset (haftay ka jaiza)
- [x] Planner ka content (180 din ke tasks, lessons, assessments, Urdu) bilkul nahi badla: data/ ki files git mein waisi hi hain
- [ ] Kids planner: abhi ice-cream pastel purane andaaz mein; agar chahiye to usi glass bento andaaz mein pastel theme ke saath banega
- [ ] Peasy tour ki naye 13 steps ki script (docs/PLANNER-TOUR-SCRIPTS.md) owner ki "yes" ke liye
- [x] v1.2.0: Bookshelf ab poori Library: teen shelves (Reading Now, Want To Read, Finished) lakdi ki, alag alag design ki kitaben (bands, labels, tirchi), plant/candle/kitabon ka dher, 3D cover, rating, CEFR level, kitab ki type (Book, Graded Reader, Story, Article), "pages a day" (finish-by date se), Reading Session timer (minute din mein jurte hain), kitab ke naye words (seedha Smart Review mein), quotes, notes, saal ka reading goal ring, pages this week chart
- [x] v1.2.0: Colour theme badalne ka option har page par (upar "Theme" button) aur bookshelf page par; shelf ki lakdi bhi (Walnut, Oak, Ivory, Plum)
- [x] v1.3.0: Bookshelf 3D: Reading Now mein bari 3D kitaben (cover par design, page ki kinaar, lal feeta, saath mein title/author/Page X of Y), Finished aur Want To Read par serif spine wali kitaben jin ka 3D top/side, plant/candle/kitabon ka dher, "11 of 24 in 2026" ring card, "Pick My Next Read" button, lakdi ki almari (Walnut/Oak/Ivory/Plum)
- [x] v1.3.0: Kids planner bhi glass dashboard (candy rang, Baloo/Nunito fonts): scene, Peasy ka bubble, Today list, dial, Sticker Jar, Minutes counter, Medals, Skill Wheel, My Promise, side menu. Theme badalne ke 6 rang: Candy, Mint, Peach, Berry, Sky, Sunny
- [x] v1.4.0: Pani wala glass hata diya (video ka content tha): adults mein "Words Today" ke 5 khaane (aaj ke asli alfaaz), kids mein "Stickers This Week" ki row. Stickers ab Peasy aur doston (Peasy, Minty, Blu, Honey, Kiki, Leo) ke hain, har mukammal din par ek. Admin > English Planner > Kids Stickers se apne sticker upload ho sakte hain (REST: epp/v1/stickers)
- [x] v1.5.0: My Dashboard page (adults aur kids): poore safar ka ring, streak, minutes, 14 din / 8 haftay ka graph goal line ke saath, mahina-wari bars, practice calendar, skill radar, word strength, mood, medals, books (adults), tree, 180 din ka map. Side menu aur mobile neeche wali patti mein
- [x] v1.6.0: Soft Pastel Glass themes (Baby Pink, Lavender, Baby Blue, Soft Mint, Peach Cream) adults aur kids dono mein, Card Style (Glass, Crystal, Soft), Animation (Full, Calm, Off). Theme button, More page aur Dashboard ke neeche se badalta hai. planner-glass.css badle to tools/planner-build/build_light.py dobara chalayen
- [x] v1.6.1: Shuru ka theme ab Baby Pink (adults aur kids). Jis ne khud theme chuna hai us ka wahi rehta hai
- [x] v1.7.0: Private mode (shuru mein on): pages, menu item aur data sirf admin ko. Header/footer menu mein Planner (Adults, Kids). Owner ka apna code khud lagta hai. Planner ka data LiteSpeed cache se bahar. Tour ki offer/done awaz aur adults tour ki awaz ka rasta theek
- [x] v1.7.1: "free to try" / "مفت" hata kar "The first week is open" (no free trial rule); Urdu font 6.8 MB se 0.6 MB (715 lines ki shakal bilkul wahi); kids ki tasveerain poori 4:3 mein
- [x] v1.7.2: Kids ke 79 words par pictures (WordPower ka manzoor set, assets/pics, CREDITS.txt)
- [x] v1.8.0: poora planner user ki nazar se recheck. Backup theek (blank page, naye phone par progress ka mitna, do phones ka milaap), aaj ka page khatam hone par "Today Is Done", timer screen band par bhi sahi, kids "My Words" tasveeron ke sath, neeche ka menu aur Peasy button screen par qaim, planner app ki tarah poori screen par (website header, footer aur WhatsApp button ke baghair), Previous/Next day, week plan student ke sath chalta hai.
- [x] v1.8.1: Kids planner ke baqi 118 words ki tasveerein khud draw ki (original SVG, tools/planner-build/draw_pics.py). Ab har word par tasveer hai.
- [x] v1.9.0: school ka logo har jagah; planner ke pages website theme ke styling se alag (buttons, fonts, Urdu sahi); layered animated glass dashboard; Home par aaj ka ek kaam, tick wale daire, My Top 3; "How It Works" page aur "?" buttons; har likhne wale khaanay ke neeche tayyar options (assets/planner-options.js) aur 144 tayyar alfaaz Urdu ma'ni ke sath; grammar theek
- [x] v1.9.1 aur v1.9.2 (baqi grammar): Scrapbook page style (v1.9.2: checks wala kapra, polaroid, rangeen notes, highlighter, ribbon aur stickers) (washi tape, sticky note, spiral, index tabs, haath ki likhai wali headings, phool; Theme > Page Style se band ho sakta hai); 12 free classic English books (Project Gutenberg); har khaanay mein tap karke chunna; day page par Step 1, 2, 3; chhota menu; poore planner ki grammar aur spacing theek (tools/planner-build/fix_grammar.py, build_data.py ke baad chalayein)
- [ ] Kids ki glass planner ka Pre A1 level mobile par jaanch live site par
