"""30 Dec 2026: remove other companies' names and 'free' talk from published posts (owner asked)."""
from blog_edit_engine import blocks
S = 'https://easypeasyeng.net'
def a(path, t): return f'<a href="{S}{path}">{t}</a>'
G, W = a('/games/', 'Easy Peasy English Games'), a('/wordpower/', 'WordPower')
GU, WU = a('/games/', 'ایزی پیزی انگلش گیمز'), a('/wordpower/', 'ورڈ پاور')
SP, BA, ONE, BUS = a('/spoken-english-course/', 'Spoken English Course'), a('/basic-english-course/', 'Basic English Course'), a('/one-on-one-session/', 'One-On-One Classes'), a('/business-english-course/', 'Business English Course')
SPU, BAU, ONEU, BUSU = a('/spoken-english-course/', 'اسپوکن انگلش کورس'), a('/basic-english-course/', 'بیسک انگلش کورس'), a('/one-on-one-session/', 'ون آن ون کلاسز'), a('/business-english-course/', 'بزنس انگلش کورس')
PRE, A1, A2 = a('/pre-a1-course/', 'Pre A1 Course'), a('/a1-course/', 'A1 Course'), a('/a2-course/', 'A2 Course')
PREU, A1U, A2U = a('/pre-a1-course/', 'Pre A1 کورس'), a('/a1-course/', 'A1 کورس'), a('/a2-course/', 'A2 کورس')
CO, COU = a('/courses/', 'all our courses'), a('/courses/', 'تمام کورسز')
WA = 'WhatsApp'

PRACT = f'For extra practice between classes, try {G} and {W}, where you can practise new words and grammar in a fun way.'
PRACTU = f'کلاس کے علاوہ مشق کے لیے {GU} اور {WU} آزمائیں، جہاں آپ مزے دار انداز میں نئے الفاظ اور گرامر کی مشق کر سکتے ہیں۔'
SPEAK = f'The best speaking practice is a real conversation. In our {SP}, every live class gives you time to speak and get feedback from a teacher, and group classes have up to 10 students.'
SPEAKU = f'بولنے کی سب سے اچھی مشق اصل گفتگو ہے۔ ہمارے {SPU} کی ہر لائیو کلاس میں آپ کو بولنے اور استاد سے فیڈبیک لینے کا وقت ملتا ہے، اور گروپ کلاس میں زیادہ سے زیادہ 10 طلبہ ہوتے ہیں۔'

def adult_courses(gut, ur):
    if ur:
        return blocks(gut, [
            ('h2', 'ایزی پیزی انگلش کے کورسز'),
            ('p', 'ایزی پیزی انگلش میں تمام کلاسز استاد کے ساتھ لائیو اور آن لائن ہوتی ہیں، اس لیے ہر سبق میں آپ بولتے ہیں اور فیڈبیک لیتے ہیں۔ گروپ کلاس میں زیادہ سے زیادہ 10 طلبہ ہوتے ہیں۔ اپنے لیول اور مقصد کے مطابق کورس چنیں:'),
            ('h3', BAU), ('p', 'A1 اور A2 لیول کے سیکھنے والوں کے لیے، جو روزمرہ انگریزی کی مضبوط بنیاد چاہتے ہیں۔'),
            ('h3', SPU), ('p', 'B1 اور B2 لیول کے لیے، جو انگریزی سمجھتے ہیں لیکن اعتماد سے بولنا چاہتے ہیں۔'),
            ('h3', BUSU), ('p', 'پروفیشنلز کے لیے ون آن ون کلاسز: میٹنگز، ای میلز اور پریزنٹیشنز کی انگریزی۔'),
            ('h3', ONEU), ('p', 'ہر عمر کے لیے، ہر طالب علم کا اپنا پلان، IELTS کی تیاری سمیت۔'),
            ('h3', 'کلاس کے علاوہ مشق'), ('p', PRACTU)])
    return blocks(gut, [
        ('h2', 'Easy Peasy English Courses'),
        ('p', 'At Easy Peasy English, all classes are live and online with a teacher, so you speak and get feedback in every lesson. Group classes have up to 10 students. Choose the course that matches your level and goal:'),
        ('h3', BA), ('p', 'For A1 and A2 level learners who want a strong start with everyday English.'),
        ('h3', SP), ('p', 'For B1 and B2 level learners who understand English but want to speak with confidence.'),
        ('h3', BUS), ('p', 'One-on-one classes for professionals: meetings, emails and presentations in English.'),
        ('h3', ONE), ('p', 'For every age group, with a plan made for each student, including IELTS preparation.'),
        ('h3', 'Practice Between Classes'), ('p', PRACT)])

def kids_courses(gut, ur, title=None):
    if ur:
        return blocks(gut, [
            ('h2', title or 'ایزی پیزی انگلش میں بچوں کی لائیو انگریزی کلاسز'),
            ('p', 'ایزی پیزی انگلش پاکستان کا ایک آن لائن انگلش اسکول ہے جس کی بنیاد 2020 میں نورِ حیا (TESOL، TEFL) نے رکھی۔ تمام کلاسز استاد کے ساتھ لائیو اور آن لائن ہوتی ہیں، اور گروپ کلاس میں زیادہ سے زیادہ 10 بچے ہوتے ہیں تاکہ ہر بچے کو بولنے کا موقع ملے۔'),
            ('h3', PREU), ('p', '3 سے 5 سال کے بچوں کے لیے: حروف، فونکس، رنگ، شکلیں، جانور اور الفاظ کے کھیل۔'),
            ('h3', A1U), ('p', '6 سے 9 سال کے بچوں کے لیے: گرامر، ذخیرۂ الفاظ، پڑھنا، لکھنا، سننا اور بولنا۔'),
            ('h3', A2U), ('p', '10 سے 13 سال کے بچوں کے لیے: گرامر، ریڈنگ، تخلیقی تحریر، سننا اور بولنا۔'),
            ('h3', 'گھر پر مشق'), ('p', f'کلاس کے بعد بچے {GU} پر مزے دار گیمز سے الفاظ، گرامر اور فونکس کی مشق کر سکتے ہیں، اور {WU} سے روزانہ نئے الفاظ سیکھ سکتے ہیں۔')])
    return blocks(gut, [
        ('h2', title or 'Live English Classes For Kids At Easy Peasy English'),
        ('p', 'Easy Peasy English is an online English school in Pakistan, founded in 2020 by Noor e Haya (TESOL, TEFL). All classes are live and online with a teacher, and group classes have up to 10 children, so every child gets a chance to speak.'),
        ('h3', PRE), ('p', 'For ages 3 to 5: alphabets, phonics, colours, shapes, animals and vocabulary games.'),
        ('h3', A1), ('p', 'For ages 6 to 9: grammar, vocabulary, reading, writing, listening and speaking.'),
        ('h3', A2), ('p', 'For ages 10 to 13: grammar, reading comprehension, creative writing, listening and speaking.'),
        ('h3', 'Practice At Home'), ('p', f'After class, children can practise words, grammar and phonics with fun games on {G}, and learn new words every day with {W}.')])

def ops(pid, gut):
    O = {
    # ---------- big review sections ----------
    1955: [('range', 'Top Online English Courses', 'Pros include personalized lessons, a variety of tutors', adult_courses(gut, False)),
           ('rep', 'Platforms like Udemy, Coursera, and Preply often feature', 'Before enrolling in a course, ask questions: who is the teacher, how big are the groups, and how much speaking practice will you get? The answers tell you more than any advert.'),
           ('rep', '- Trial Lessons', '- <strong>Trial Class</strong>'),
           ('rep', 'Many platforms offer trial lessons or free course previews', f'Before you commit, see if you can attend a trial class to meet the teacher and feel the teaching style. At Easy Peasy English you can book a trial class on {WA}.'),
           ('rep', 'using platforms like Italki or VIPKid', f'Practise in real conversations as often as you can: speak with friends and colleagues, join an English-speaking club, and take live classes with a teacher, such as our {SP}.')],
    2842: [('range', 'بہترین آن لائن انگریزی کورسز', 'لینگویج اسکولز کے فوائد اور نقصانات', adult_courses(gut, True))],
    2973: [('range', 'Popular Online English Learning Platforms for Kids', 'The Benefits of Investing in Paid Courses', kids_courses(gut, False)),
           ('rep', 'Some platforms offer free trials', f'<strong>3. Can we try a class first?</strong><br>Yes. At Easy Peasy English you can book a trial class on {WA} to meet the teacher before you join.'),
           ('rep', 'Many platforms, such as VIPKid, offer one-on-one', f'<strong>2. Do online courses offer one-on-one interaction with teachers?</strong><br>Many do. At Easy Peasy English, group classes have up to 10 children so every child speaks, and {ONE} are also available.'),
           ('rep', 'Are free courses as good as paid ones?', f'<strong>3. Are learning apps enough on their own?</strong><br>Apps and games are great for practice, but children also need a real person to speak with. Use {G} for practice and a live course for speaking.')],
    3367: [('range', 'بچوں کے لیے مقبول آن لائن انگریزی سیکھنے والے پلیٹ فارم', 'ادا شدہ کورسز میں سرمایہ کاری کرنے کے فوائد', kids_courses(gut, True)),
           ('rep', 'کچھ پلیٹ فارم مفت آزمائش', f'٣. کیا ہم پہلے ایک کلاس آزما سکتے ہیں؟ جی ہاں، ایزی پیزی انگلش میں آپ {WA} پر ٹرائل کلاس بک کر سکتے ہیں تاکہ داخلے سے پہلے استاد سے مل سکیں۔'),
           ('rep', 'جیسے VIPKid', f'٢. کیا آن لائن کورسز میں استاد سے براہ راست بات ہوتی ہے؟ جی ہاں۔ ایزی پیزی انگلش میں گروپ کلاس میں زیادہ سے زیادہ 10 بچے ہوتے ہیں تاکہ ہر بچہ بولے، اور {ONEU} بھی دستیاب ہیں۔'),
           ('rep', 'کیا مفت کورسز ادا شدہ کورسز جتنی', f'٣. کیا صرف ایپس کافی ہیں؟ ایپس اور گیمز مشق کے لیے اچھے ہیں، لیکن بچوں کو بولنے کے لیے کسی اصل انسان کی بھی ضرورت ہوتی ہے۔ مشق کے لیے {GU} اور بولنے کے لیے لائیو کورس استعمال کریں۔')],
    1951: [('range', 'Overview of Popular Platforms', 'Choose a platform that aligns with your child', kids_courses(gut, False, 'Interactive English Classes At Easy Peasy English')),
           ('range', 'Success Stories', 'Ayaan, Age 10', blocks(gut, [('h2', 'What Progress Can Look Like'), ('p', 'Progress usually starts small: a child who answers in a short English sentence, reads a simple story alone, or sings an English song at home. Notice these small steps and celebrate them.')]))],
    2843: [('range', 'مشہور پلیٹ فارمز کا جائزہ', 'ڈیوولنگو کڈز', kids_courses(gut, True, 'ایزی پیزی انگلش کی انٹرایکٹو کلاسز')),
           ('rep', 'کامیابی کی کہانیاں', 'ترقی کیسی دکھتی ہے') if False else ('range', 'یہاں چند کامیابی کی کہانیاں ہیں', 'سارہ، 8 سال', blocks(gut, [('p', 'ترقی اکثر چھوٹی چیزوں سے شروع ہوتی ہے: بچہ انگریزی کے چھوٹے جملے میں جواب دیتا ہے، اکیلے ایک آسان کہانی پڑھتا ہے، یا گھر میں انگریزی گانا گاتا ہے۔ ان چھوٹے قدموں پر نظر رکھیں اور ان کی خوشی منائیں۔')])), ('sub', '<h2><b>کامیابی کی کہانیاں</b></h2>', '<h2><b>ترقی کیسی دکھتی ہے</b></h2>')],
    # ---------- English posts ----------
    2988: [('rep', 'Popular apps like ELSA Speak, Forvo, and YouGlish', 'Listen to how a word is said before you practise it. Online dictionaries let you play the sound of a word, and English videos show how it sounds in real sentences. Listen, repeat, and record yourself to compare.'),
           ('sub', ' Platforms like Tandem or HelloTalk can connect you with native English speakers.', f' A live class, such as our {SP}, also gives you a teacher who corrects your pronunciation as you speak.')],
    2835: [('rep', 'زبان سیکھنے کی ایپلی کیشنز', PRACTU)],
    2945: [('sub', ', and free trials. The key', ', and the chance to book a trial class. The key')],
    2948: [('rep', 'Utilizing Free Resources for Extra Practice', 'Using Extra Practice Tools'),
           ('rep', 'There are plenty of free resources available, from language exchange', f'There are plenty of ways to practise outside class, from English podcasts to practice games. Use them to reinforce what you have learned in your course; {G} and {W} are a good place to start.'),
           ('rep', 'While paid resources can offer a structured', 'Your course gives you structure and a teacher; short daily practice between classes helps you remember what you learned.')],
    2957: [('sub', 'Many platforms offer free or low-cost courses that deliver high-quality education. ', ''),
           ('sub', 'Yes, online courses are typically more cost-effective, with many offering free or affordable options.', 'Often, yes. There is no travel time or cost, and a child can join a live class from home.')],
    2951: [('rep', 'Several online platforms like Easy Peasy English, Udemy, and Coursera', f'Online schools like Easy Peasy English offer live English courses made for Pakistani learners, for kids and adults, from beginner levels upwards. Along with live classes, learners can practise with {G} and {W}.')],
    2953: [('rep', 'Websites like Coursera, Udemy, and Pakistan', 'Before enrolling, take time to research the online English courses available in Pakistan. Check who the teachers are, whether classes are live, how big the groups are and how much speaking practice you will get.'),
           ('rep', 'Apps like Duolingo and Memrise can help', f'Make it a habit to learn a few new words each day. {W} gives you new words every day, and {G} helps you practise them.'),
           ('rep', 'A recognized certification from platforms like Coursera or British Council', 'A certificate that shows your English level can add value to your resume, especially in a competitive job market. Easy Peasy English students can get a course certificate that employers can check online.'),
           ('rep', 'What are the best platforms for online English courses in Pakistan?', f'<strong>1. What should I look for in an online English course in Pakistan?</strong><br>Live classes with a teacher, a course that matches your level, and plenty of speaking practice. You can see {CO} here.'),
           ('rep', 'Can I learn English online for free?', f'<strong>3. Can I practise English online between classes?</strong><br>Yes. English videos, podcasts and practice tools like {G} and {W} help you keep learning every day.')],
    2950: [('sub', ' Additionally, podcasts like “The English We Speak” by BBC can be an easy and effective way to improve.', ' English podcasts are another easy way to practise listening.'),
           ('rep', 'Apps like Duolingo, Babbel, and Memrise offer interactive lessons', PRACT)],
    2952: [('rep', 'Apps like Duolingo, Babbel, and Rosetta Stone offer flexible', f'Practice tools like {G} and {W} fit into any schedule. You can practise new words and grammar for a few minutes a day, wherever you are.'),
           ('rep', 'Communities like Meetup, Tandem, or HelloTalk', SPEAK),
           ('sub', 'Popular resources include Duolingo, Babbel, Rosetta Stone, and YouTube channels focused on language learning.', f'Live classes with a teacher, English videos and podcasts, and practice tools like {G} and {W}.')],
    2954: [('rep', 'Apps like Duolingo, ELSA Speak, or HelloTalk', f'Practise every day: listen to a word, repeat it out loud, then record yourself and compare. If you want a teacher to correct your pronunciation, join a live class in our {SP}.')],
    2971: [('rep', 'Hemingway Editor\xa0for readability', 'A readability checker for simpler, clearer writing.'), ('sub', 'or using apps like Grammarly,', 'or using a grammar checker,'),
           ('rep', 'Apps like Duolingo or Quizlet can help with this.', f'<strong>Vocabulary:</strong> Practise using new words in context. {W} and {G} can help with this.'),
           ('rep', 'Grammarly\xa0for grammar', 'A grammar checker for grammar and spelling.'),
           ('sub', 'Yes, tools like Grammarly and Hemingway Editor are great for spotting grammar mistakes and improving readability.', 'Yes, grammar checkers can help you spot mistakes. Still, read your writing again yourself, and ask a teacher to check it when you can.')],
    2974: [('rep', 'Many websites provide free or paid practice tests.', 'Practice tests are one of the best ways to prepare. Use official sample papers for your exam, and time yourself as if it were the real test.'),
           ('rep', 'Apps like Duolingo, Babbel, and Memrise are handy', f'Short practice sessions help too. {G} and {W} let you practise vocabulary and grammar on your phone, wherever you are. For IELTS preparation with a teacher, see our {ONE}.')],
    2975: [('sub', 'From free YouTube videos to paid courses by expert instructors', 'From YouTube videos to live courses with expert teachers'),
           ('sub', ', and many platforms offer free or low-cost options', ''),
           ('rep', 'there are language exchange platforms like HelloTalk or Tandem', SPEAK),
           ('rep', 'What is the best platform to learn English online?', f'<strong>3. What is the best way to learn English online?</strong><br>Look for live classes with a real teacher, a course that matches your level, and lots of speaking practice. You can see {CO} here.'),
           ('rep', 'How much does it cost to learn English online?', f'<strong>4. How much does it cost to learn English online?</strong><br>It depends on the course, the level and whether classes are in a group or one-on-one. For Easy Peasy English courses, <a href="{S}/contact-us/">contact us</a> or <a href="{S}/enroll/">enroll here</a>.')],
    2972: [('rep', 'Some great resources include Duolingo, BBC Learning English', f'Some useful resources are English podcasts, English videos for learners, and practice tools like {G} and {W}.')],
    2987: [('sub', 'Joining language communities like Reddit, Facebook groups, or Meetup can help', 'Joining communities like Reddit or Facebook groups can help'), ('rep', 'There are various online platforms like HelloTalk, Tandem, and Speaky', f'You can also find a speaking partner in a class. In our {SP}, group classes have up to 10 students, so you practise speaking with other learners and a teacher.'),
           ('rep', 'Apps like Duolingo, Babbel, and Rosetta Stone can supplement', f'When you are not speaking with your partner, keep building your vocabulary and grammar with {G} and {W}.')],
    2984: [('sub', 'Apps like Duolingo or Memrise offer short, focused lessons designed for microlearning, which is perfect for busy schedules.', f'Short games on {G} and the daily words on {W} are made for this, and they fit easily into a busy day.'),
           ('sub', 'or language exchange apps like HelloTalk', 'or in your English class'),
           ('rep', 'Apps like Babbel, Rosetta Stone, and Lingoda offer', f'Learning is easier to keep up when it is fun. {G} has games for every level, from kids’ phonics to adult grammar and vocabulary, and {W} gives you new words every day.'),
           ('sub', 'Some of the most popular tools include Duolingo, Babbel, and Rosetta Stone. These apps offer interactive lessons and progress tracking to keep you engaged.', f'Short practice games and daily word lists, like {G} and {W}, keep you engaged. For speaking practice with a teacher, try a live course such as our {SP}.')],
    2985: [('rep', 'Many language learning platforms like Duolingo, Memrise, or Anki', f'Keep a list of the new words you learn each week and test yourself on them. {W} helps you learn and review new words every day, so you can see how many you know.'),
           ('sub', ' Apps like TED Talks or Audible let you track your listening progress and even offer transcripts for reference.', ' Many talks and podcasts also have transcripts you can check afterwards.'),
           ('sub', ' Alternatively, use language exchange apps like HelloTalk to practice with native speakers and get feedback.', f' You can also get feedback from a teacher in a live class, such as our {SP}.'),
           ('sub', 'Websites like Grammarly or LanguageTool can highlight', 'A grammar checker can highlight'),
           ('sub', 'Tools like Grammarly or Hemingway Editor not only help', 'Grammar and writing checkers not only help'),
           ('sub', 'Online versions of these tests or free quizzes from sites like TestYourVocab.com can be valuable for tracking your progress.', 'Official sample tests can be valuable for tracking your progress.'),
           ('rep', 'Many online learning platforms like Babbel, Duolingo, and Coursera', f'Games with scores help you see progress too. On {G} you can play the same level again later and compare your score.'),
           ('sub', 'Use spaced repetition apps like Anki or Duolingo, which track your progress over time.', f'Review new words again after a few days. {W} gives you new words every day to review.')],
    2986: [('sub', 'YouTube channels and language apps like Duolingo or Babbel can help.', 'English videos and podcasts can help.'),
           ('sub', 'using flashcards or apps like Anki', f'using flashcards or {W}'),
           ('sub', 'You can use platforms like HelloTalk to find conversation partners.', f'A live class, such as our {SP}, gives you a teacher and other learners to talk with.'),
           ('sub', 'Websites like Grammarly or Khan Academy offer excellent exercises', f'Practice games on {G} offer grammar exercises'),
           ('rep', 'Apps like Duolingo, Babbel, and Memrise are excellent for learning English quickly.', PRACT),
           ('rep', 'Platforms like italki or Preply allow you', f'For real-time conversation practice with a teacher, join a live class in our {SP} or {ONE}.'),
           ('rep', 'English Addict with Mr. Duncan', 'Find English learning videos on YouTube and English podcasts on topics you enjoy, and listen a little every day.')],
    2603: [('sub', 'use digital tools like Anki or Quizlet', f'use a digital tool like {W}'),
           ('rep', 'Apps like Duolingo, Memrise, and Vocabulary.com', f'Apps and games make learning new words fun. {W} gives you new words every day, and {G} lets you practise them. Reviewing words again over time is one of the best ways to remember them.')],
    1953: [('rep', 'Apps like Duolingo and ABCmouse:', f'<strong>Games and apps:</strong> {G} makes practising English fun, with games for phonics, vocabulary and grammar at your child’s level.'),
           ('rep', 'Platforms like Khan Academy provide free resources', f'<strong>Online resources:</strong> Websites with exercises, quizzes and videos can support your child’s learning. {W} helps children learn new words every day.')],
    1918: [('rep', '- Access to Free Resources', '- <strong>Lots Of Practice Tools</strong>'),
           ('rep', 'The internet is full of free resources.', f'The internet is full of learning material, from grammar guides to videos. You can also practise with {G} and {W} between classes.')],
    1917: [('rep', 'Local Language Exchange Meetups', '<strong>Local English Speaking Groups</strong>'), ('rep', 'Look for local language exchange meetups.', 'Look for a local English speaking group or club. Meeting in person can provide a more immersive learning experience.'), ('rep', 'Some popular language learning apps include Duolingo', PRACT),
           ('sub', 'Apps like Anki can be particularly useful for this.', f'{W} can be particularly useful for this.')],
    # ---------- Urdu posts ----------
    3385: [('rep', 'Duolingo، ELSA Speak، یا HelloTalk', f'روزانہ مشق کریں: کوئی لفظ سنیں، اونچی آواز میں دہرائیں، پھر اپنی آواز ریکارڈ کر کے سنیں اور موازنہ کریں۔ اگر آپ چاہتے ہیں کہ استاد آپ کا تلفظ درست کرے تو ہمارے {SPU} کی لائیو کلاس میں شامل ہوں۔')],
    3425: [('rep', 'Duolingo یا Memrise جیسی ایپس مختصر', f'اپنی روٹین میں مائیکرو لرننگ شامل کرنے کی کوشش کریں۔ اس میں ایک وقت میں ایک چھوٹی چیز پر توجہ دی جاتی ہے، جیسے ایک گرامر قاعدہ یا چند نئے الفاظ۔ {GU} کے چھوٹے گیمز اور {WU} کے روزانہ الفاظ اس کے لیے بہترین ہیں اور مصروف دن میں بھی آسانی سے ہو جاتے ہیں۔'),
           ('rep', 'Reddit، Facebook، یا HelloTalk', 'Reddit یا Facebook پر، یا اپنی انگریزی کلاس میں، انگریزی سیکھنے والوں کا گروپ تلاش کریں۔ دوسرے سیکھنے والوں کے ساتھ رہنے سے آپ کو ایک دوستانہ ماحول ملتا ہے، اور آپ نکات، وسائل اور حوصلہ افزائی شیئر کر سکتے ہیں۔'),
           ('rep', 'Babbel، Rosetta Stone، اور Lingoda', f'جب سیکھنا مزے دار ہو تو جاری رکھنا آسان ہوتا ہے۔ {GU} میں ہر لیول کے گیمز ہیں، بچوں کے فونکس سے لے کر بڑوں کی گرامر اور الفاظ تک، اور {WU} آپ کو روزانہ نئے الفاظ دیتا ہے۔'),
           ('rep', 'سب سے مقبول ٹولز میں Duolingo', f'انگریزی آن لائن سیکھنے کے لیے بہترین ٹولز کون سے ہیں؟ چھوٹے مشقی گیمز اور روزانہ الفاظ کی فہرستیں، جیسے {GU} اور {WU}، آپ کو مصروف رکھتی ہیں۔ استاد کے ساتھ بولنے کی مشق کے لیے ہمارا {SPU} آزمائیں۔')],
    3335: [('rep', 'اضافی مشق کے لیے مفت وسائل کا استعمال', 'اضافی مشق کے طریقے'),
           ('rep', 'آزادانہ طور پر دستیاب بہت سے مفت وسائل', f'کلاس کے علاوہ مشق کے بہت سے طریقے ہیں، انگریزی پوڈکاسٹس سے لے کر مشقی گیمز تک۔ ان سے وہ سب پکا کریں جو آپ نے کورس میں سیکھا ہے؛ {GU} اور {WU} اچھی شروعات ہیں۔'),
           ('rep', 'جبکہ معاوضے والے وسائل', 'آپ کا کورس آپ کو ترتیب اور استاد دیتا ہے؛ کلاسوں کے درمیان روزانہ تھوڑی سی مشق سیکھی ہوئی چیزیں یاد رکھنے میں مدد دیتی ہے۔')],
    3414: [('rep', 'کچھ بہترین وسائل میں Duolingo', f'انگریزی سیکھنے کے لیے کچھ مفید آن لائن وسائل کیا ہیں؟ انگریزی پوڈکاسٹس، سیکھنے والوں کے لیے انگریزی ویڈیوز، اور {GU} اور {WU} جیسے مشقی ٹولز۔')],
    3419: [('rep', 'یا Meetup میں شامل', 'Reddit یا Facebook گروپس جیسی کمیونٹیز میں شامل ہونا آپ کو ایسے لوگوں سے ملنے میں مدد دے سکتا ہے جو انگریزی کی مشق میں دلچسپی رکھتے ہیں اور اسی سفر پر ہیں۔'), ('rep', 'HelloTalk، Tandem، اور Speaky', f'آپ کلاس میں بھی بولنے کا ساتھی ڈھونڈ سکتے ہیں۔ ہمارے {SPU} کی گروپ کلاس میں زیادہ سے زیادہ 10 طلبہ ہوتے ہیں، اس لیے آپ دوسرے سیکھنے والوں اور استاد کے ساتھ بولنے کی مشق کرتے ہیں۔'),
           ('rep', 'Duolingo، Babbel، اور Rosetta Stone جیسی ایپس آپ کی بولنے', f'جب آپ اپنے ساتھی سے بات نہیں کر رہے ہوں تو {GU} اور {WU} سے اپنے الفاظ اور گرامر بہتر بناتے رہیں۔')],
    3409: [('sub', 'مفت یوٹیوب ویڈیوز سے لیکر ماہر اساتذہ کی طرف سے فراہم کردہ ادا شدہ کورسز تک', 'یوٹیوب ویڈیوز سے لے کر ماہر اساتذہ کی لائیو کلاسز تک'),
           ('sub', '، اور کئی پلیٹ فارم مفت یا کم لاگت کے اختیارات پیش کرتے ہیں', ''),
           ('rep', 'HelloTalk یا Tandem جیسے', SPEAKU),
           ('rep', 'بہت سے اچھے پلیٹ فارم موجود ہیں، جیسے Duolingo', f'آن لائن انگریزی سیکھنے کا بہترین طریقہ کیا ہے؟ اصل استاد کے ساتھ لائیو کلاسز، آپ کے لیول کے مطابق کورس، اور بولنے کی بہت سی مشق۔ ہمارے {COU} یہاں دیکھیں۔'),
           ('rep', 'ماہانہ 10 ڈالر سے 100 ڈالر', f'آن لائن انگریزی سیکھنے کا کتنا خرچ آتا ہے؟ یہ کورس، لیول اور گروپ یا ون آن ون کلاس پر منحصر ہے۔ ایزی پیزی انگلش کے کورسز کے لیے <a href="{S}/contact-us/">ہم سے رابطہ کریں</a> یا <a href="{S}/enroll/">داخلہ لیں</a>۔')],
    3404: [('rep', 'بہت سی ویب سائٹس مفت یا ادا شدہ عملی ٹیسٹ', 'تیاری کا سب سے اچھا طریقہ مشقی ٹیسٹ ہیں۔ اپنے امتحان کے سرکاری نمونہ پرچے حل کریں، اور ایسے وقت رکھیں جیسے اصل امتحان ہو۔'),
           ('rep', 'Duolingo، Babbel، اور Memrise جیسی ایپس چلتے پھرتے', f'چھوٹی مشق بھی مدد دیتی ہے۔ {GU} اور {WU} سے آپ کہیں بھی اپنے فون پر الفاظ اور گرامر کی مشق کر سکتے ہیں۔ استاد کے ساتھ IELTS کی تیاری کے لیے ہماری {ONEU} دیکھیں۔')],
    2845: [('rep', 'مفت وسائل تک رسائی', 'مشق کے بہت سے ذرائع'),
           ('rep', 'انٹرنیٹ مفت وسائل سے بھرا ہوا ہے', f'انٹرنیٹ پر سیکھنے کا بہت سا مواد موجود ہے، گرامر گائیڈز سے لے کر ویڈیوز تک۔ کلاسوں کے درمیان آپ {GU} اور {WU} سے بھی مشق کر سکتے ہیں۔')],
    3399: [('rep', 'Hemingway Editor\xa0پڑھنے کی تجاویز', 'تحریر کو آسان بنانے کی تجاویز کے لیے ریڈ ایبلٹی چیکر۔'), ('sub', 'یا Grammarly جیسی ایپس کا استعمال کرتے ہوئے', 'یا گرامر چیکر کا استعمال کرتے ہوئے'),
           ('sub', 'Duolingo یا Quizlet جیسی ایپس اس میں مدد کر سکتی ہیں۔', f'{WU} اور {GU} اس میں مدد کر سکتے ہیں۔'),
           ('rep', 'Grammarly\xa0گرامر اور ہجے', 'گرامر اور ہجے کی جانچ کے لیے گرامر چیکر۔'),
           ('sub', 'جی ہاں، Grammarly اور Hemingway Editor جیسے ٹولز گرامر کی غلطیاں تلاش کرنے اور پڑھنے کی آسانی بہتر بنانے کے لئے بہترین ہیں۔', 'جی ہاں، گرامر چیکر غلطیاں تلاش کرنے میں مدد دیتے ہیں۔ پھر بھی اپنی تحریر خود دوبارہ پڑھیں، اور موقع ملے تو استاد سے چیک کروائیں۔')],
    2844: [('rep', 'ایپس جیسے Duolingo اور ABCmouse', f'گیمز اور ایپس: {GU} انگریزی کی مشق کو مزے دار بناتا ہے، جس میں آپ کے بچے کے لیول کے مطابق فونکس، الفاظ اور گرامر کے گیمز ہیں۔'),
           ('rep', 'خان اکیڈمی جیسی پلیٹ فارم مفت وسائل', f'آن لائن وسائل: مشقوں، کوئز اور ویڈیوز والی ویب سائٹس آپ کے بچے کی تعلیم میں مدد کر سکتی ہیں۔ {WU} سے بچے روزانہ نئے الفاظ سیکھ سکتے ہیں۔')],
    3380: [('rep', 'Duolingo، Babbel، اور Rosetta Stone جیسی ایپس لچکدار', f'{GU} اور {WU} جیسے مشقی ٹولز کسی بھی شیڈول میں فٹ ہو جاتے ہیں۔ آپ روزانہ چند منٹ کہیں بھی نئے الفاظ اور گرامر کی مشق کر سکتے ہیں۔'),
           ('rep', 'Meetup، Tandem، یا HelloTalk', SPEAKU),
           ('sub', 'مشہور وسائل میں Duolingo، Babbel، Rosetta Stone، اور زبان سیکھنے پر مرکوز یوٹیوب چینلز شامل ہیں۔', f'استاد کے ساتھ لائیو کلاسز، انگریزی ویڈیوز اور پوڈکاسٹس، اور {GU} اور {WU} جیسے مشقی ٹولز۔')],
    3375: [('rep', 'Duolingo، Babbel، اور Memrise جیسی ایپس تفاعلی', PRACTU)],
    3362: [('sub', 'بہت سے پلیٹ فارم مفت یا کم قیمت والے کورسز پیش کرتے ہیں جو اعلیٰ معیار کی تعلیم فراہم کرتے ہیں۔ ', ''),
           ('sub', 'جی ہاں، آن لائن کورسز عام طور پر زیادہ اقتصادی ہوتے ہیں، جن میں سے بہت سے مفت یا معقول قیمتیں پیش کرتے ہیں۔', 'اکثر ہاں۔ آنے جانے کا وقت اور خرچ نہیں ہوتا، اور بچہ گھر بیٹھے لائیو کلاس میں شامل ہو سکتا ہے۔')],
    3435: [('rep', 'English Addict with Mr. Duncan', 'یوٹیوب پر انگریزی سیکھنے کی ویڈیوز اور اپنی پسند کے موضوعات پر انگریزی پوڈکاسٹس تلاش کریں، اور روزانہ تھوڑا سا سنیں۔'), ('sub', 'یوٹیوب چینلز اور زبان سیکھنے والی ایپس جیسے Duolingo یا Babbel مدد کر سکتی ہیں۔', 'انگریزی ویڈیوز اور پوڈکاسٹس مدد کر سکتے ہیں۔'),
           ('sub', 'فلیش کارڈز یا ایپس جیسے Anki کے ذریعے', f'فلیش کارڈز یا {WU} کے ذریعے'),
           ('sub', 'آپ HelloTalk جیسے پلیٹ فارم استعمال کر سکتے ہیں تاکہ گفتگو کے ساتھی تلاش کر سکیں۔', f'لائیو کلاس، جیسے ہمارا {SPU}، آپ کو بات کرنے کے لیے استاد اور دوسرے سیکھنے والے دیتی ہے۔'),
           ('sub', 'Grammarly یا خان اکیڈمی جیسی ویب سائٹس بہترین مشقیں', f'{GU} کے گیمز گرامر کی اچھی مشقیں'),
           ('rep', 'ایپس جیسے Duolingo, Babbel', PRACTU),
           ('rep', 'italki یا Preply جیسے پلیٹ فارم', f'استاد کے ساتھ گفتگو کی مشق کے لیے ہمارے {SPU} یا {ONEU} کی لائیو کلاس میں شامل ہوں۔')],
    3430: [('rep', 'بہت سی زبان سیکھنے والی پلیٹ فارم جیسے Duolingo', f'ہر ہفتے سیکھے گئے نئے الفاظ کی فہرست بنائیں اور خود کو ان پر آزمائیں۔ {WU} آپ کو روزانہ نئے الفاظ سیکھنے اور دہرانے میں مدد دیتا ہے، تاکہ آپ دیکھ سکیں کہ آپ کتنے الفاظ جانتے ہیں۔'),
           ('sub', ' TED Talks یا Audible جیسی ایپس آپ کو سننے کی ترقی ٹریک کرنے دیتی ہیں اور یہاں تک کہ حوالہ کے لیے تحریری متن بھی فراہم کرتی ہیں۔', ' بہت سی ٹاکس اور پوڈکاسٹس کا تحریری متن بھی ہوتا ہے جو آپ بعد میں دیکھ سکتے ہیں۔'),
           ('sub', ' متبادل طور پر، HelloTalk جیسی زبان کے تبادلے کرنے والی ایپس کا استعمال کریں تاکہ مادری بولنے والوں کے ساتھ مشق کریں اور فیڈبیک حاصل کریں۔', f' آپ لائیو کلاس میں استاد سے بھی فیڈبیک لے سکتے ہیں، جیسے ہمارا {SPU}۔'),
           ('sub', 'Grammarly یا LanguageTool جیسی ویب سائٹس', 'گرامر چیکر'),
           ('sub', 'Grammarly یا Hemingway Editor جیسے ٹولز', 'گرامر اور تحریر چیک کرنے والے ٹولز'),
           ('sub', 'ان امتحانات کے آن لائن ورژن یا TestYourVocab.com جیسی سائٹس سے مفت کوئز ترقی کو ٹریک کرنے کے لیے قیمتی ثابت ہو سکتے ہیں۔', 'سرکاری نمونہ ٹیسٹ ترقی کو جانچنے کے لیے قیمتی ثابت ہو سکتے ہیں۔'),
           ('rep', 'بہت سی آن لائن سیکھنے والی پلیٹ فارم جیسے Babbel', f'اسکور والے گیمز سے بھی ترقی نظر آتی ہے۔ {GU} پر آپ کچھ دن بعد وہی لیول دوبارہ کھیل کر اپنا اسکور موازنہ کر سکتے ہیں۔'),
           ('sub', 'ایسی ایپس استعمال کریں جو اسپیسڈ ریپیٹیشن جیسی خصوصیات پیش کرتی ہوں جیسے Anki یا Duolingo جو وقت گزرنے پر آپ کی ترقی ٹریک کرتی ہیں۔', f'نئے الفاظ کو چند دن بعد دوبارہ دہرائیں۔ {WU} آپ کو روزانہ دہرانے کے لیے نئے الفاظ دیتا ہے۔')],
    3351: [('rep', 'Coursera، Udemy، اور پاکستان کا اپنا DigiSkills', 'داخلہ لینے سے پہلے پاکستان میں دستیاب آن لائن انگریزی کورسز کی تحقیق کریں۔ دیکھیں کہ استاد کون ہیں، کلاسز لائیو ہیں یا نہیں، گروپ کتنا بڑا ہے اور آپ کو بولنے کی کتنی مشق ملے گی۔'),
           ('rep', 'Duolingo اور Memrise جیسی ایپس آپ کی لغت', f'ہر دن چند نئے الفاظ سیکھنے کی عادت ڈالیں۔ {WU} آپ کو روزانہ نئے الفاظ دیتا ہے، اور {GU} ان کی مشق میں مدد دیتا ہے۔'),
           ('rep', 'Coursera یا British Council جیسے پلیٹ فارمز', 'آپ کی انگریزی کا لیول دکھانے والا سرٹیفکیٹ آپ کے ریزیومے کی قدر بڑھا سکتا ہے، خاص طور پر مقابلے والی ملازمتوں میں۔ ایزی پیزی انگلش کے طلبہ کورس سرٹیفکیٹ لے سکتے ہیں جسے آجر آن لائن چیک کر سکتے ہیں۔'),
           ('rep', 'Coursera، Udemy، اور DigiSkills جیسی پلیٹ فارم بہترین', f'۱. پاکستان میں آن لائن انگریزی کورس میں کیا دیکھنا چاہیے؟ استاد کے ساتھ لائیو کلاسز، آپ کے لیول کے مطابق کورس، اور بولنے کی بہت سی مشق۔ ہمارے {COU} یہاں دیکھیں۔'),
           ('rep', 'کیا میں آن لائن مفت انگریزی سیکھ سکتا ہوں', f'۳. کیا میں کلاسوں کے درمیان آن لائن مشق کر سکتا ہوں؟ جی ہاں۔ انگریزی ویڈیوز، پوڈکاسٹس اور {GU} اور {WU} جیسے مشقی ٹولز آپ کو روز سیکھتے رہنے میں مدد دیتے ہیں۔')],
    3346: [('rep', 'کئی آن لائن پلیٹ فارم جیسے ایزی پیزی انگلش، یوڈیمی', f'ایزی پیزی انگلش جیسے آن لائن اسکول پاکستانی سیکھنے والوں کے لیے بنائے گئے لائیو انگریزی کورسز پیش کرتے ہیں، بچوں اور بڑوں دونوں کے لیے، ابتدائی لیول سے آگے تک۔ لائیو کلاسز کے ساتھ سیکھنے والے {GU} اور {WU} سے مشق بھی کر سکتے ہیں۔')],
    }
    return O.get(pid, [])
