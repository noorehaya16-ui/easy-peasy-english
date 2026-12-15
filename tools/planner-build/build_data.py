#!/usr/bin/env python3
"""Builds plugins/easy-peasy-planner/data/*.php from the owner's planner (adults) and the kids plan below.
Run: python3 tools/planner-build/build_data.py"""
import json, os
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'plugins', 'easy-peasy-planner', 'data')
os.makedirs(OUT, exist_ok=True)

def write(name, obj):
    body = json.dumps(obj, ensure_ascii=False, indent=1)
    with open(os.path.join(OUT, name + '.php'), 'w', encoding='utf-8') as f:
        f.write("<?php\nif ( ! defined( 'ABSPATH' ) ) exit;\nreturn json_decode( <<<'EPPJSON'\n" + body + "\nEPPJSON\n, true );\n")

# ---------------------------------------------------------------- ADULTS
TYPES = [('vocab','Vocabulary Day','الفاظ کا دن'),('listen','Listening Day','سننے کا دن'),('speak','Speaking Day','بولنے کا دن'),
         ('read','Reading Day','پڑھنے کا دن'),('write','Writing Day','لکھنے کا دن'),('grammar','Grammar Day','قواعد کا دن'),('free','Free Choice Day','اپنی پسند کا دن')]
A = [
 dict(name='Building Foundations', ur='بنیاد مضبوط کریں', mission='Record a 2-minute self-introduction and send it to one person.',
  tiers=['Record a 1-minute introduction and keep it for yourself.','Record a 2-minute self-introduction and send it to one person.','Record a 3-minute introduction and ask two people for feedback.'],
  steps=['Collect 20 words about yourself and your family.','Write your introduction in full sentences.','Read it aloud five times without stopping.','Record it, listen back, then send it.'],
  reward='A new notebook or a favourite meal',
  t=['Collect 8 words about yourself, your family and your home.','Listen to a 3-minute clip twice and write every word you caught.','Say your name, city, work and one goal aloud five times. Record it and listen again.','Read one short paragraph aloud and underline unknown words.','Write five sentences about your day using am / is / are.','Practise Lesson A: to be and present simple. Write six sentences.','Choose your own practice. Pick the skill that scared you most this week.'],
  la=dict(title='The Verb To Be & Present Simple', ur='فعل to be اور حالِ سادہ', intro='English needs a verb in every sentence. To be (am / is / are) links a person to what or how they are; the present simple describes habits and facts.',
   rules=[['I → am · He / She / It → is · You / We / They → are','I am a student. She is my sister. They are at home.'],['For habits, add -s only with he / she / it.','I work every day. He works every day. We study English.'],['Negatives and questions use do / does.','I do not work on Sunday. Does she speak English? Where do you live?']],
   mistake=['I am work in a bank.','I work in a bank.'], practice=['Write three true sentences about yourself with am / is / are.','Write three habits you repeat every week.','Turn two of your sentences into questions.']),
  lb=dict(title='The TH Sounds: /θ/ and /ð/', ur='TH کی آوازیں', intro='Urdu has no th sound, so it often becomes t, d or s. Put the tip of your tongue lightly between your teeth and push air out.',
   points=[['/θ/ voiceless: only air, no voice in the throat.','think, three, thank, month, birthday'],['/ð/ voiced: same position, but the throat buzzes.','this, that, the, mother, weather']],
   pairs=['think · sink','three · tree','they · day'], line='I think this is the third thing my mother thanked them for.')),
 dict(name='Growing Confidence', ur='اعتماد میں اضافہ', mission='Hold a 5-minute English conversation with a real person.',
  tiers=['Hold a 2-minute conversation with a family member.','Hold a 5-minute English conversation with a real person.','Hold a 10-minute conversation with someone outside your home.'],
  steps=['Learn 15 everyday question forms.','Practise short answers plus one extra sentence.','Rehearse a full conversation with a mirror or a friend.','Have the real conversation and note what surprised you.'],
  reward='An evening out or an hour of guilt-free rest',
  t=['Collect 8 words you would need in a friendly conversation.','Listen to two people talking and note how they answer questions.','Ask and answer five everyday questions out loud. Record and listen again.','Read a dialogue and mark the questions used in it.','Write a short paragraph about something that happened yesterday.','Practise Lesson A: past simple. Write six sentences about last week.','Choose your own practice. Repeat the week\'s hardest activity.'],
  la=dict(title='Past Simple: Regular & Irregular', ur='ماضیِ سادہ', intro='Conversation is mostly storytelling about yesterday. Regular verbs add -ed; a small group of common verbs change shape and must be memorised.',
   rules=[['Regular: work → worked, call → called, study → studied','I worked late yesterday. She called me twice.'],['Irregular: go → went, see → saw, have → had, take → took','We went to the market. He had a long day.'],['After did, always use the base verb.','Did you go? I did not see her. What did he say?']],
   mistake=['Yesterday I did not went outside.','Yesterday I did not go outside.'], practice=['Write five sentences about yesterday.','List ten irregular verbs you use most.','Ask three past-tense questions you could use today.']),
  lb=dict(title='Short vs Long Vowels: /ɪ/ and /iː/', ur='چھوٹی اور لمبی آوازیں', intro='In English, vowel length changes meaning. Ship and sheep are different words, not different accents.',
   points=[['/ɪ/ short: quick and relaxed, mouth almost closed.','ship, sit, fill, live, bit'],['/iː/ long: stretch it, lips pulled wide like a smile.','sheep, seat, feel, leave, beat']],
   pairs=['ship · sheep','it · eat','live · leave'], line='These cheap seats feel a little bit big for him.')),
 dict(name='Expanding Fluency', ur='روانی میں وسعت', mission='Read one short article each week and retell it aloud.',
  tiers=['Read one short news paragraph a week and say three sentences about it.','Read one short article each week and retell it aloud.','Read one article a week and record a two-minute summary each time.'],
  steps=['Choose four short articles you actually care about.','Underline ten new words in each and define them in English.','Retell one article from notes only.','Retell one article with no notes at all.'],
  reward='A book you have wanted to buy',
  t=['Collect 8 words from the article you read this week.','Listen to a news report and write its main idea in one sentence.','Retell in your own words something you read today. Record and listen again.','Read this week\'s article and write its three main points.','Write a summary of the article in six sentences.','Practise Lesson A: continuous and perfect. Write six sentences.','Choose your own practice. Do something you have never tried in English.'],
  la=dict(title='Present Continuous & Present Perfect', ur='جاری اور مکمل حال', intro='Use the continuous for what is happening around now, and the perfect for experience or results that still matter today.',
   rules=[['am / is / are + verb-ing → happening now','I am reading an article. They are learning fast.'],['have / has + past participle → experience or result','I have read three articles. She has lived here for a year.'],['for = a length of time · since = a starting point','for two months · since January']],
   mistake=['I am knowing this word since Monday.','I have known this word since Monday.'], practice=['Describe what three people around you are doing right now.','Write three things you have done this month.','Write two sentences with for and two with since.']),
  lb=dict(title='/v/ vs /w/ and /p/ vs /f/', ur='v/w اور p/f میں فرق', intro='Urdu speakers often swap v and w, and soften p into f. These four sounds separate very common words.',
   points=[['/v/: top teeth touch the bottom lip and buzz.','very, voice, never, value, live'],['/w/: round the lips, no teeth at all.','west, water, well, wait, away']],
   pairs=['vest · west','vine · wine','pull · full'], line='We were very worried when the west wind pulled the full vase over.')),
 dict(name='Sharpening Skills', ur='مہارتوں میں نکھار', mission='Write and send 5 real English messages to real recipients.',
  tiers=['Send 3 short English messages to people you know well.','Write and send 5 real English messages to real recipients.','Send 5 messages including one formal email to an organisation.'],
  steps=['Learn the shape of a message: greeting, reason, request, close.','Draft two messages and edit them the next day.','Send three real messages.','Send a formal one and file the reply you receive.'],
  reward='A day trip or something you have been saving for',
  t=['Collect 8 words used in messages, emails and requests.','Listen to a voice message or podcast and copy three useful phrases.','Say aloud the message you plan to send, then write it.','Read two real emails or messages and note their structure.','Draft one real message you will actually send.','Practise Lesson A: future forms. Write six sentences about next week.','Choose your own practice. Redo the task you rushed this week.'],
  la=dict(title='Future Forms: will, going to, present continuous', ur='مستقبل کی صورتیں', intro='English has three everyday futures. Choosing the right one is what makes a message sound natural.',
   rules=[['will → decided at this moment, offers, promises','I will send it tonight. I will help you.'],['going to → a plan you already made','I am going to apply next week.'],['present continuous → a fixed arrangement with a time','I am meeting the manager at four.']],
   mistake=['I will to send the file.','I will send the file.'], practice=['Write one promise, one plan and one arrangement.','Rewrite a message you sent in Urdu into English.','Write a polite closing line for a formal email.']),
  lb=dict(title='Word Stress & Syllables', ur='لفظ کا زور', intro='Every English word longer than one syllable has one strong beat. Stress the wrong beat and a correct word can still be misunderstood.',
   points=[['First-syllable stress: loudest at the start.','TA-ble, COM-fort, HOS-pi-tal, IN-ter-est'],['Second-syllable stress: loudest on beat two.','a-BOUT, be-GIN, im-POR-tant, de-CIDE']],
   pairs=['PRE-sent (gift) · pre-SENT (to show)','RE-cord (noun) · re-CORD (verb)','OB-ject (thing) · ob-JECT (to argue)'], line='I would like to record a record about an important object.')),
 dict(name='Advanced Practice', ur='اعلیٰ مشق', mission='Give a recorded 3-minute talk on a topic you care about.',
  tiers=['Give a 90-second talk from written notes.','Give a recorded 3-minute talk on a topic you care about.','Give a 5-minute talk and answer two questions afterwards.'],
  steps=['Choose a topic and write ten key sentences.','Build an opening, three points and a closing.','Rehearse without reading; time yourself.','Record the final talk and review it once.'],
  reward='Share the talk publicly and celebrate however you choose',
  t=['Collect 8 words connected to the topic of your talk.','Listen to a short talk and note how the speaker opens and closes.','Speak for 60 seconds on your talk topic without stopping.','Read something written by an expert on your talk topic.','Write the opening and closing of your talk.','Practise Lesson A: modals. Write six sentences of advice and requests.','Choose your own practice. Rehearse the part of your talk you dislike.'],
  la=dict(title='Modals: can, should, must, would, might', ur='معاون افعال', intro='Modals carry attitude: ability, advice, obligation and politeness. They are how you sound thoughtful instead of blunt.',
   rules=[['The verb after a modal never changes.','She can speak. He must go. They might come.'],['should = advice · must / have to = necessity','You should practise daily. I must finish this today.'],['could / would = politeness','Could you repeat that? I would like some water.']],
   mistake=['She can speaks English.','She can speak English.'], practice=['Give three pieces of advice using should.','Write two polite requests for a stranger.','Write two things you must do this week.']),
  lb=dict(title='Sentence Stress & Linking', ur='جملے کا زور اور جوڑ', intro='Fluent English is not fast English. Strong words carry the meaning; small words shrink and join to the word beside them.',
   points=[['Stress the content words: nouns, main verbs, adjectives get the beat.','I WANT to LEARN this WORD · She CALLED me last NIGHT'],['Link consonant to vowel: an apple becomes a-napple.','turn_it_off · pick_up_a_pen · not_at_all']],
   pairs=['want to · wanna (spoken)','going to · gonna (spoken)','what do you · whaddaya (spoken)'], line='I\'d like to talk about a topic that matters a lot to me.')),
 dict(name='Fluency & Voice', ur='روانی اور آواز', mission='Have a 10-minute unscripted conversation and record your final voice sample.',
  tiers=['Have a 5-minute unscripted conversation and record your voice sample.','Have a 10-minute unscripted conversation and record your final voice sample.','Have a 15-minute conversation with a stranger and record the sample.'],
  steps=['Practise keeping a topic alive with follow-up questions.','Practise repairing mistakes without stopping.','Hold two unscripted conversations.','Record the final voice sample and compare with month one.'],
  reward='Frame your certificate and mark the day properly',
  t=['Collect 8 words you still avoid using when you speak.','Listen without subtitles and write a five-line summary.','Speak for two minutes on any question, unprepared. Record and listen again.','Read one page aloud at natural speed without stopping.','Write a page about what changed in you over six months.','Practise Lesson A: conditionals and reported speech. Write six sentences.','Choose your own practice. Use English somewhere new today.'],
  la=dict(title='Conditionals & Reported Speech', ur='شرطیہ جملے اور نقلِ کلام', intro='These two structures let you discuss possibility and repeat what others said, the backbone of real conversation.',
   rules=[['If + present, will + verb → a real possibility','If I practise, I will improve.'],['If + past, would + verb → imagined situation','If I had more time, I would read more.'],['Reporting moves the tense one step back.','"I am tired." → He said he was tired.']],
   mistake=['If I will practise, I will improve.','If I practise, I will improve.'], practice=['Write two real conditions about your next month.','Write two imagined conditions about your life.','Report three things someone said to you today.']),
  lb=dict(title='Intonation & Natural Rhythm', ur='لہجہ اور روانی', intro='Pitch carries meaning. A falling tone finishes a thought; a rising tone asks, checks or invites the other person to continue.',
   points=[['Falling: statements and wh- questions.','I live in Lahore ↘ · Where do you work ↘'],['Rising: yes/no questions and polite checks.','Are you ready ↗ · Really ↗ · Is that okay ↗']],
   pairs=['You\'re leaving. ↘ · You\'re leaving? ↗','Right. ↘ · Right? ↗','Okay. ↘ · Okay? ↗'], line='So, tell me. What made you decide to start learning English?')),
]
CATCH = 'Nothing new today. Finish what you skipped, repeat what did not stick, and start the next month with a clean page.'
LOCK = 'Close every earlier page, then fill the recall boxes from your head alone.'
def adult_unit(i, m):
    days = []
    for d in range(1, 29):
        k = (d - 1) % 7
        days.append(dict(n=d, type=TYPES[k][0], task=m['t'][k]))
    days.append(dict(n=29, type='catch', task=CATCH))
    days.append(dict(n=30, type='lock', task=LOCK))
    return dict(n=i+1, name=m['name'], ur=m['ur'], mission=m['mission'], tiers=m['tiers'], steps=m['steps'], reward=m['reward'], days=days, lessonA=m['la'], lessonB=m['lb'])

adult_meta = dict(type='adults', title='English Learning Planner For Adults', units=6, unit_days=30, unit_word='Month',
  day_types=[dict(k=k, en=e, ur=u) for k,e,u in TYPES] + [dict(k='catch',en='Catch-Up Day',ur='باقی کام کا دن'), dict(k='lock',en='Lock It In Day',ur='پکا کرنے کا دن')],
  unit_names=[m['name'] for m in A], unit_ur=[m['ur'] for m in A], sample_days=7)
write('adults-meta', adult_meta)
for i, m in enumerate(A): write('adults-u%d' % (i+1), adult_unit(i, m))

# ---------------------------------------------------------------- KIDS (two tracks: A1 6-9, A2 10-13)
K = [
 ('About Me','Hello, Friends',['name','age','family','mother','father','sister','brother','friend','happy','hello'],
  ('I am ___. I am ___ years old.','My name is ___. I am ___ years old. I live in ___.')),
 ('Colours And Shapes','Colour Garden',['red','blue','green','yellow','circle','square','triangle','big','small','round'],
  ('It is a ___ circle.','The ___ square is bigger than the ___ circle.')),
 ('Animals','Animal Friends',['cat','dog','bird','fish','horse','cow','lion','elephant','run','jump'],
  ('The ___ can ___.','The ___ is bigger than the ___. It can ___.')),
 ('Food And Drink','Yummy Table',['apple','banana','rice','bread','milk','water','egg','chicken','hungry','tasty'],
  ('I like ___. I do not like ___.','For breakfast I usually eat ___, but yesterday I ate ___.')),
 ('School And Home','My Little World',['book','pen','bag','teacher','desk','door','window','table','bed','lamp'],
  ('This is my ___. It is on the ___.','There is a ___ next to the ___. I use it every day.')),
 ('My Day','Sun To Moon',['wake','eat','play','study','sleep','morning','afternoon','night','brush','wash'],
  ('I ___ in the morning.','First I ___. Then I ___. After that I ___.')),
]
KT = [('word','Word Day','Learn Ten Words'),('listen','Listen Day','Listen And Show'),('speak','Say-It Day','Say It Out Loud'),
      ('read','Read Day','Read And Find'),('write','Write Day','Write And Draw'),('play','Play Day','Play And Win'),('free','Free Day','Your Choice')]
def kids_task(track, k, unit, ws, frames):
    a1 = track == 'a1'
    w1, w2, w3, w4, w5 = ws[0:2], ws[2:4], ws[4:6], ws[6:8], ws[8:10]
    f = frames[0] if a1 else frames[1]
    return {
     'word': ('Say these words three times each: %s. Say each one slowly, then fast, then in a whisper.' % ', '.join(ws[:5])) if a1 else ('Learn these words and say what each one means in your own words: %s. Write one sentence for each.' % ', '.join(ws[:5])),
     'listen': ('Press the sound button on each word: %s. Point to the word you hear, with someone at home.' % ', '.join(ws[:5])) if a1 else ('Listen to each word: %s. Cover the screen, then write the words you remember hearing.' % ', '.join(ws[:5])),
     'speak': ('Say this sentence with different words from the list: "%s" Say it five times.' % f) if a1 else ('Make three sentences with this pattern and say them to someone at home: "%s"' % f),
     'read': ('Read the words aloud: %s. Clap once for every word.' % ', '.join(ws[5:])) if a1 else ('Read your sentences from Say-It Day aloud. Find two words you want to use again.'),
     'write': ('Draw a picture of %s and %s. Write each word under its picture.' % (ws[0], ws[1])) if a1 else ('Write four sentences about this theme. Use at least five words from the list.'),
     'play': ('Play Word Hunt with a family member. Say a word from the list; they find something for it, or point to it, or act it out. Then swap.'),
     'free': 'Choose your own practice. Teach one word to someone at home, sing a song in English, or draw your favourite word.',
    }[k]
PARENT = {'word':'Say the words with your child and let them hear you say them in a relaxed way. Do not correct every sound.',
 'listen':'Say a word and let your child point or show it. Praise the attempt, not only the right answer.',
 'speak':'Listen without hurrying. If they get stuck, say the sentence slowly and let them copy it.',
 'read':'Let your child read to you. Wait before you help.',
 'write':'Look at the drawing and ask about it in English: "What is this?"',
 'play':'Play for five minutes and keep it light. Winning is not the point.',
 'free':'Ask what they chose and why. Any English they use today counts.'}
def kids_unit(track, i):
    name, sub, ws, frames = K[i]
    days = []
    for d in range(1, 15):
        if d == 14:
            days.append(dict(n=14, type='show', task='Show your stickers and say five words from this adventure to a family member. Then colour your adventure badge.', tip='Ask your child to teach you three words. Teaching is the best way to remember.'))
            continue
        k = KT[(d - 1) % 7][0]
        days.append(dict(n=d, type=k, task=kids_task(track, k, i, ws, frames), tip=PARENT[k]))
    return dict(n=i+1, name=name, sub=sub, words=ws, frame=frames[0] if track=='a1' else frames[1], days=days,
                mission='Say five words and one full sentence about "%s" to someone at home.' % name)
kmeta = dict(type='kids', title='English Adventure Planner For Kids', units=6, unit_days=14, unit_word='Adventure',
  day_types=[dict(k=k, en=e, ur='') for k,e,_ in KT] + [dict(k='show', en='Show-Off Day', ur='')],
  unit_names=[k[0] for k in K], unit_sub=[k[1] for k in K], sample_days=7, tracks=[dict(k='a1', name='Level A1', ages='6 To 9 Years'), dict(k='a2', name='Level A2', ages='10 To 13 Years')])
write('kids-meta', kmeta)
for tr in ('a1','a2'):
    for i in range(6): write('kids-%s-u%d' % (tr, i+1), kids_unit(tr, i))

# ---------------------------------------------------------------- Shared adults library (locked)
LIB = dict(
 cando=[
  ['Listening',['I understand slow, clear English about everyday topics.','I follow a short conversation between two people.','I catch the main idea of a news clip or podcast.','I understand a film scene without subtitles.','I understand instructions given on a phone call.']],
  ['Speaking',['I introduce myself for two minutes without stopping.','I ask and answer simple questions with a stranger.','I describe something that happened last week.','I explain my opinion and give one reason.','I keep a five-minute conversation alive.']],
  ['Reading',['I read a short notice or message and act on it.','I finish a one-page article and retell it.','I guess a new word from the sentence around it.','I read a form or bill without help.','I read for pleasure for fifteen minutes.']],
  ['Writing And Confidence',['I write five clear sentences about my day.','I write a polite message or short email.','I use past, present and future correctly.','I speak English without apologising for mistakes.','I choose English first when I have the option.']]],
 baseline='arrive borrow careful decide enough explain familiar gather healthy improve journey kindly language manage notice offer polite quantity receive silence suggest travel useful value weather advice behave confident delay expensive forget grateful honest invite listen measure prepare remember sentence understand'.split(),
 voice_passage='My name is ____ and I live in ____. I am learning English because I want to speak clearly at work, at university and with people I meet every day. Today my English is not perfect, and that is completely fine. I will practise a little every morning, I will make mistakes without fear, and in six months I will read this same paragraph again and hear the difference in my own voice.',
 how_to=[['Start with the assessment.','Be honest. It is your baseline, not your grade.'],['Write your six-month goals.','Keep them visible every single day.'],['Open the month page on day one.','Fill the focus, vocabulary and habit boxes.'],['Spend 20 to 30 minutes on the daily page.','Word, phrase, listening, speaking, review.'],['Every seventh day, finish the weekly review.','Tick what you did and name one change.'],['Use the library when you are stuck.','Grammar, sounds, phrases and common mistakes.']],
 systems=[['Day-Type Rotation','Day 1 Vocabulary, Day 2 Listening, Day 3 Speaking, Day 4 Reading, Day 5 Writing, Day 6 Grammar, Day 7 Free Choice. The cycle repeats four times a month, so no skill is neglected.'],['Nested Challenges','Every month opens with a single mission, not a list. Tier B is the honest, doable version. Choose Tier A if the week is heavy, Tier C if you want to stretch.'],['Review Chain: 1, 3, 7, 14, 30','Anything you learn today is revisited after 1, 3, 7, 14 and 30 days. The planner shows you the words that are due, so you only have to tick.']],
 challenge=['Watch a movie without subtitles','Listen to a podcast episode','Read one English newspaper article','Cook a dish by following an English recipe','Speak English with a family member for 5 minutes','Write in a journal in English','Change your phone language to English','Follow English social media accounts','Listen to music in English and learn the lyrics','Describe your surroundings aloud','Play a game with English instructions','Read product labels in English','Watch instructional videos in English','Write a professional email or WhatsApp message in English','Leave a review in English','Read shop signs and billboards in English','Practise thinking in English','Explain a Pakistani festival or dish in English','Practise tongue twisters','Tell a joke in English','Give directions to a place in your city in English','Describe a photograph in detail','Summarise your day in English','Create a to-do list in English','Write a thank-you note','Answer a job-interview question in English','Practise numbers by calculating in English','Ask questions in English','Teach someone else something','Interpret body language in conversations'],
 ref=[
  ['Grammar Essentials',[['Word Order','Subject + Verb + Object. I read the news. Never drop the subject: say "It is raining", not "Is raining". Place time at the end: "I called him yesterday." Manner comes before time: "She sang beautifully last night."'],['Articles','a before a consonant sound (a book, a university). an before a vowel sound (an hour, an apple). the for something already known. No article for general plurals: Children learn fast.'],['Questions And Negatives','Do / Does / Did + base verb: Did you go? (not Did you went?). Be verbs invert: She is ready → Is she ready? One negative only: I didn\'t see anything. Question word first: Where do you live?'],['Countable And Uncountable','Countable: one chair, two chairs, many chairs. Uncountable: water, advice, information, furniture. Say much water, many bottles. Never say informations or advices.'],['Pronouns And Possession','Subject: I, you, he, she, it, we, they. Object: me, you, him, her, it, us, them. Singular possession: my brother\'s car. Plural ending in s: my parents\' house. Its = belonging to it. It\'s = it is.'],['Modal Verbs','can / could: ability and polite requests. should: advice. must / have to: obligation. would: imagined or polite (I would like tea).'],['Prepositions','in a city, on a street, at a house number. in July, on Monday, at 6 o\'clock. listen TO, depend ON, arrive AT. married TO someone, not married with.'],['Joining Ideas','and, but, so, because: the everyday four. however, therefore, although: for writing. first, then, after that, finally: for stories. Never use will inside the if-part: If it rains, I will stay home.']]],
  ['The Twelve Tenses',[['Present','Simple: I work every day. Continuous: I am working right now. Perfect: I have worked here for a year. Perfect continuous: I have been working since morning.'],['Past','Simple: I worked yesterday. Continuous: I was working when you called. Perfect: I had worked before he arrived. Perfect continuous: I had been working for two hours.'],['Future','Simple: I will work tomorrow. Continuous: I will be working at nine. Perfect: I will have finished by Friday. Going to: planned, already decided.'],['Choosing Correctly','Finished time (yesterday, last week) → simple past. Unfinished time (today, this year) → present perfect. Since takes a point in time, for takes a length. State verbs stay simple: never say I am knowing.']]],
  ['Sounds Of English',[['Short And Long Vowels','ship / sheep. full / fool. cat / cart. not / naught. The schwa is the most common sound: about, teacher, comfortable. Unstressed syllables shrink to schwa.'],['Sounds Urdu Speakers Swap','v and w: very / wary. th: think and this are two different sounds. p and f: pan / fan. s and sh: sea / she.'],['Endings','-ed has three sounds: walked /t/, played /d/, wanted /ɪd/. -s has three sounds: cats /s/, dogs /z/, boxes /ɪz/. Dropping endings loses the tense entirely.'],['Stress And Rhythm','Content words are loud: nouns, verbs, adjectives. Grammar words are quiet: a, the, of, to. Falling tone for statements and wh- questions, rising tone for yes/no questions.']]],
  ['Common Mistakes',[['Word Order And Tense','I am agree → I agree. He is having two cars → He has two cars. I am living here since 2019 → I have lived here since 2019. Yesterday I have gone → Yesterday I went.'],['Extra Or Missing Words','Discuss about it → Discuss it. Return back → Return. Cope up with → Cope with. I did not went → I did not go.'],['Direct Translations','Give me one minute of yours → Do you have a minute? I am having headache → I have a headache. Kindly do the needful → Please take care of this. Today morning → This morning.'],['Words Often Confused','much / many. lend / borrow. say / tell. since / for. their / there / they\'re. your / you\'re. its / it\'s.'],['Politeness','Send me the file → Could you send me the file? I want → I would like. No → I\'m afraid I can\'t. What? → Sorry, could you repeat that?']]],
  ['Phrasebook',[['Meeting People','Nice to meet you. How have you been? This is my colleague, Ayesha. Take care.'],['Shops And Travel','Could I get a receipt, please? Does this come in another size? Which platform does it leave from? I\'d like to book an appointment.'],['When You Do Not Understand','Sorry, I didn\'t catch that. Could you say that more slowly? What does this word mean? Let me check I\'ve understood you correctly.'],['Meetings And Calls','Can I add something here? I see your point, but I\'d suggest… Just to confirm the next step… Is now a good time to talk? Let me put you through.'],['Interviews','My strongest skill is ___, for example… I\'m working on improving ___. Could you tell me more about the team?'],['Small Talk','Have you been busy this week? How was the weekend? Any plans for Eid? Really? What happened next? How do you find that? Same here, actually.']]],
  ['Emails And Idioms',[['A Short Email','Subject: four to six words. Greeting: Dear Sir or Madam, Hi Ahmed, Hello team. One idea per paragraph, three lines at most. Close with the action you want and a date.'],['Useful Lines','I\'m writing to ask about… Please find attached… Could you confirm by Thursday? Thanks in advance for your help.'],['Sign-Offs','Kind regards: safe for most work email. Best wishes: warmer, for people you know. Yours sincerely: named formal letters.'],['Idioms','Practice makes perfect. Rome wasn\'t built in a day. Keep your chin up. Bite the bullet. It\'s on the tip of my tongue. Break the ice. Get straight to the point. We\'re on the same page. Better late than never. Once in a blue moon. Call it a day. Miss the boat.']]],
 ])
write('adults-library', LIB)
print('done')
