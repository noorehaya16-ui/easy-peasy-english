#!/usr/bin/env python3
"""Builds plugins/easy-peasy-planner/data/*.php from the owner's planner (adults) and the kids plan below.
Run: python3 tools/planner-build/build_data.py"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import urdu_data as UR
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
  lb=dict(title='The TH Sounds: /θ/ And /ð/', ur='TH کی آوازیں', intro='Urdu has no th sound, so it often becomes t, d or s. Put the tip of your tongue lightly between your teeth and push air out.',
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
  lb=dict(title='Short Vs Long Vowels: /ɪ/ And /iː/', ur='چھوٹی اور لمبی آوازیں', intro='In English, vowel length changes meaning. Ship and sheep are different words, not different accents.',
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
  lb=dict(title='/v/ Vs /w/ And /p/ Vs /f/', ur='v/w اور p/f میں فرق', intro='Urdu speakers often swap v and w, and soften p into f. These four sounds separate very common words.',
   points=[['/v/: top teeth touch the bottom lip and buzz.','very, voice, never, value, live'],['/w/: round the lips, no teeth at all.','west, water, well, wait, away']],
   pairs=['vest · west','vine · wine','pull · full'], line='We were very worried when the west wind pulled the full vase over.')),
 dict(name='Sharpening Skills', ur='مہارتوں میں نکھار', mission='Write and send 5 real English messages to real recipients.',
  tiers=['Send 3 short English messages to people you know well.','Write and send 5 real English messages to real recipients.','Send 5 messages including one formal email to an organisation.'],
  steps=['Learn the shape of a message: greeting, reason, request, close.','Draft two messages and edit them the next day.','Send three real messages.','Send a formal one and file the reply you receive.'],
  reward='A day trip or something you have been saving for',
  t=['Collect 8 words used in messages, emails and requests.','Listen to a voice message or podcast and copy three useful phrases.','Say aloud the message you plan to send, then write it.','Read two real emails or messages and note their structure.','Draft one real message you will actually send.','Practise Lesson A: future forms. Write six sentences about next week.','Choose your own practice. Redo the task you rushed this week.'],
  la=dict(title='Future Forms: Will, Going To, Present Continuous', ur='مستقبل کی صورتیں', intro='English has three everyday futures. Choosing the right one is what makes a message sound natural.',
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
  la=dict(title='Modals: Can, Should, Must, Would, Might', ur='معاون افعال', intro='Modals carry attitude: ability, advice, obligation and politeness. They are how you sound thoughtful instead of blunt.',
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
        days.append(dict(n=d, type=TYPES[k][0], task=m['t'][k], task_ur=UR.A_TASKS[i][k]))
    days.append(dict(n=29, type='catch', task=CATCH, task_ur=UR.A_CATCH))
    days.append(dict(n=30, type='lock', task=LOCK, task_ur=UR.A_LOCK))
    tiers_ur = [UR.A_TIERS[i][0], UR.A_MISSION[i], UR.A_TIERS[i][2]]
    la = dict(m['la'], intro_ur=UR.A_LA[i]); lb = dict(m['lb'], intro_ur=UR.A_LB[i])
    return dict(n=i+1, name=m['name'], ur=m['ur'], mission=m['mission'], mission_ur=UR.A_MISSION[i], tiers=m['tiers'], tiers_ur=tiers_ur, steps=m['steps'], steps_ur=UR.A_STEPS[i], reward=m['reward'], reward_ur=UR.A_REWARD[i], days=days, lessonA=la, lessonB=lb)

adult_meta = dict(type='adults', title='English Learning Planner For Adults', units=6, unit_days=30, unit_word='Month',
  day_types=[dict(k=k, en=e, ur=u) for k,e,u in TYPES] + [dict(k='catch',en='Catch-Up Day',ur='باقی کام کا دن'), dict(k='lock',en='Lock It In Day',ur='پکا کرنے کا دن')],
  unit_names=[m['name'] for m in A], unit_ur=[m['ur'] for m in A], sample_days=7)
write('adults-meta', adult_meta)
for i, m in enumerate(A): write('adults-u%d' % (i+1), adult_unit(i, m))

# ---------------------------------------------------------------- KIDS (three levels, each 6 months / 180 days)
# Themes: (name, words, (short frame, longer frame), sounds for Pre A1)
T_AB = [
 ('About Me',['name','age','family','mother','father','sister','brother','friend','happy','hello'],('I am ___. I am ___ years old.','My name is ___. I am ___ years old. I live in ___.')),
 ('Colours And Shapes',['red','blue','green','yellow','circle','square','triangle','big','small','round'],('It is a ___ circle.','The ___ square is bigger than the ___ circle.')),
 ('Animals',['cat','dog','bird','fish','horse','cow','lion','elephant','run','jump'],('The ___ can ___.','The ___ is bigger than the ___. It can ___.')),
 ('Food And Drink',['apple','banana','rice','bread','milk','water','egg','chicken','hungry','tasty'],('I like ___. I do not like ___.','For breakfast I usually eat ___, but yesterday I ate ___.')),
 ('School And Home',['book','pen','bag','teacher','desk','door','window','table','bed','lamp'],('This is my ___. It is on the ___.','There is a ___ next to the ___. I use it every day.')),
 ('My Day',['wake','eat','play','study','sleep','morning','afternoon','night','brush','wash'],('I ___ in the morning.','First I ___. Then I ___. After that I ___.')),
 ('My Body',['head','eyes','nose','mouth','hand','foot','arm','leg','ear','hair'],('I have two ___.','I use my ___ to ___. I use my ___ every day.')),
 ('Clothes',['shirt','dress','shoes','socks','cap','coat','scarf','wear','clean','new'],('I wear a ___.','Today I am wearing a ___ and ___. They are ___.')),
 ('Weather And Seasons',['sunny','rainy','cloudy','windy','hot','cold','summer','winter','snow','sky'],('It is ___ today.','In ___ the weather is ___. I like it because ___.')),
 ('Places Around Town',['shop','park','school','hospital','mosque','market','road','bus','car','street'],('I go to the ___.','I go to the ___ by ___ with my ___.')),
 ('Hobbies And Sports',['cricket','football','read','draw','sing','swim','paint','dance','race','game'],('I like to ___.','I like to ___ because it is ___. I do it on ___.')),
 ('Feelings',['sad','angry','tired','scared','excited','proud','kind','shy','brave','calm'],('I feel ___.','I feel ___ when ___. Then I ___.')),
]
T_PRE = [
 ('Colours',['red','blue','green','yellow','orange','pink','black','white','brown','purple'],('I see ___.','I see ___.'),['s','a','t','p']),
 ('Shapes',['circle','square','triangle','rectangle','star','heart','oval','round','big','small'],('It is a ___.','It is a ___.'),['i','n','c k','e']),
 ('Fruits',['apple','banana','mango','orange','grapes','guava','melon','lemon','cherry','pear'],('I like ___.','I like ___.'),['h','r','m','d']),
 ('Vegetables',['potato','onion','tomato','carrot','peas','corn','cucumber','garlic','chilli','okra'],('I see a ___.','I see a ___.'),['g','o','u','l']),
 ('Pets',['cat','dog','rabbit','bird','fish','parrot','turtle','kitten','puppy','hamster'],('A ___.','A ___.'),['f','b','ai','j']),
 ('Farm Animals',['cow','horse','goat','sheep','hen','duck','donkey','buffalo','camel','rooster'],('The ___ is big.','The ___ is big.'),['oa','ie','ee','or']),
 ('My Body',['head','eyes','ears','nose','mouth','hands','feet','legs','arms','hair'],('This is my ___.','This is my ___.'),['z','w','ng']),
 ('My Family',['mother','father','sister','brother','baby','grandma','grandpa','uncle','aunt','family'],('This is my ___.','This is my ___.'),['v','oo (short)','oo (long)']),
 ('Toys',['ball','doll','car','kite','blocks','teddy','drum','robot','train','puzzle'],('I have a ___.','I have a ___.'),['y','x','ch']),
 ('Numbers One To Ten',['one','two','three','four','five','six','seven','eight','nine','ten'],('I see ___.','I see ___.'),['sh','th (thin)','th (this)']),
 ('Clothes',['shirt','dress','shoes','socks','cap','coat','scarf','trousers','hat','bag'],('I wear a ___.','I wear a ___.'),['qu','ou','oi']),
 ('Food And Drink',['bread','rice','egg','milk','water','juice','cake','biscuit','roti','soup'],('I like ___.','I like ___.'),['ue','er','ar']),
]
KT = [('word','Word Day','Learn Ten Words'),('listen','Listen Day','Listen And Show'),('speak','Say-It Day','Say It Out Loud'),
      ('read','Read Day','Read And Find'),('write','Write Day','Write And Draw'),('play','Play Day','Play And Win'),('free','Free Day','Your Choice')]
def rot(ws, d):
    return ws[5:] + ws[:5] if ((d - 1) // 7) % 2 == 1 else ws
def kids_task(track, k, theme, d):
    name, ws, frames = theme[0], rot(theme[1], d), theme[2]
    sounds = theme[3] if len(theme) > 3 else []
    f = frames[0] if track != 'a2' else frames[1]
    L = ', '.join
    if track == 'pre':
        snd = ' and '.join(sounds) if sounds else ''
        return {
         'word': 'Parent: point to each one and say the word slowly: %s. Child says it back. Do it three times, then swap: the child says the word and the parent points.' % L(ws[:5]),
         'listen': 'Press the sound button on each word: %s. Child points to the right picture, toy or thing at home.' % L(ws[:5]),
         'speak': 'Sound time. Parent says these sounds out loud, short and clear: %s. Child copies. Then say the words %s and %s.' % (snd, ws[0], ws[1]) if snd else 'Say the words %s and %s, loud then quiet.' % (ws[0], ws[1]),
         'read': 'Parent writes %s on a card in big letters. Child points to the first letter and says the word.' % L(ws[5:8]),
         'write': 'Draw %s and %s in the air with a finger, then on paper. Colour them in. Parent writes the first letter of each word.' % (ws[0], ws[1]),
         'play': 'Play Word Hunt. Parent says a word from the list, and the child finds it, points to it or acts it out. Then swap.',
         'free': 'Your choice. Sing a song, say your favourite word five times, or show a family member one word.',
        }[k]
    a1 = track == 'a1'
    return {
     'word': ('Say these words three times each: %s. Say each one slowly, then fast, then in a whisper.' % L(ws[:5])) if a1 else ('Learn these words and say what each one means in your own words: %s. Write one sentence for each.' % L(ws[:5])),
     'listen': ('Press the sound button on each word: %s. Point to the word you hear, with someone at home.' % L(ws[:5])) if a1 else ('Listen to each word: %s. Cover the screen, then write the words you remember hearing.' % L(ws[:5])),
     'speak': ('Say this sentence with different words from the list: "%s" Say it five times.' % f) if a1 else ('Make three sentences with this pattern and say them to someone at home: "%s"' % f),
     'read': ('Read the words aloud: %s. Clap once for every word.' % L(ws[5:])) if a1 else 'Read your sentences from Say-It Day aloud. Find two words you want to use again.',
     'write': ('Draw a picture of %s and %s. Write each word under its picture.' % (ws[0], ws[1])) if a1 else 'Write four sentences about this theme. Use at least five words from the list.',
     'play': 'Play Word Hunt with a family member. Say a word from the list; they find something for it, point to it, or act it out. Then swap.',
     'free': 'Choose your own practice. Teach one word to someone at home, sing a song in English, or draw your favourite word.',
    }[k]
PARENT = {'word':'Say the words with your child in a relaxed way. Do not correct every sound.',
 'listen':'Say a word and let your child point or show it. Praise the attempt, not only the right answer.',
 'speak':'Listen without hurrying. If they get stuck, say it slowly and let them copy it.',
 'read':'Let your child read to you, or point along. Wait before you help.',
 'write':'Look at the drawing and ask about it in English: "What is this?"',
 'play':'Play for five minutes and keep it light. Winning is not the point.',
 'free':'Ask what they chose and why. Any English they use today counts.',
 'catch':'Use today to finish what was missed. A short, happy practice is better than a long one.',
 'show':'Ask your child to teach you three words. Teaching is the best way to remember.'}
GUIDE = {
 'word':['Sit together, face to face, in a quiet spot. About 10 minutes is enough.','Say each word slowly and point to the real thing or a picture.','Let your child say it back. If it is not clear, say it again yourself. Do not make them repeat it again and again.','Finish with a clap and "Well done!". Then swap: your child says, you point.'],
 'listen':['Gather three or four real things or pictures from the list.','Say a word and let your child point to it. Wait a few seconds before you help.','If they point to the wrong one, say "Let us look again" and show the right one with a smile.','End on a success: finish with a word they know.'],
 'speak':['Say each sound or word clearly and short. Do not add extra sounds after it.','Show your mouth so your child can watch it.','Copy together, then let your child try alone. Any try is a good try.','Stop when your child is tired. Five happy minutes beat fifteen tired ones.'],
 'read':['Write the words big on cards, in clear lowercase letters.','Point to the first letter and say its sound, then say the word.','Let your child point and say it with you. Do not ask them to read alone.','Keep the cards in a box. Look at them again tomorrow.'],
 'write':['Sit side by side with crayons and paper. A big movement comes before a small one.','Draw the shape in the air together, then on paper. Holding the crayon well is not the goal yet.','Ask in English: "What is this?" and accept one word as the answer.','Write the first letter yourself and let your child colour or trace it.'],
 'play':['Make it a game: hide things, run to find them, act them out.','Use only words from this month. Say each one clearly when the child finds it.','Swap roles, so your child is the one who says the word.','Stop while it is still fun.'],
 'free':['Let your child lead. Ask what they would like to do in English today.','Join in and say the English words for what you both are doing.','Keep it light. Any English counts.'],
 'catch':['Look at the days that were missed. Pick the easiest one and do it together.','Do not try to catch up on everything. Short and happy is the goal.','Sing one song or say five favourite words before you finish.'],
 'show':['Ask your child to show their stickers to someone at home.','Let them teach that person three words. Teaching helps them remember.','Take a moment to say what they can do now that they could not do at the start of the month.'],
}
PRE_GUIDE = [
 ['Before You Start','This planner is made for you and your child to use together. Your child is learning to hear and say English, so you lead and they follow. Sit side by side, switch off the TV, and keep every session short, about ten minutes.'],
 ['How Each Day Works','Every day has one small task, a Parent Guide with the steps, and a few words your child can tap to hear. When you finish, tap the button and your child gets a sticker.'],
 ['What To Say And Not To Say','Say "Well done" for every try. If a word is wrong, say it correctly yourself without pointing out the mistake. Never ask a young child to repeat a word again and again.'],
 ['About The Sounds','Say letter sounds short and clear, not letter names: for example the first sound of sun, not the name of the letter. Your child will hear the sound button on whole words, so you say the single sounds yourself.'],
 ['If A Day Goes Badly','Skip it. Come back the next day. There is a Catch-Up Day each month for exactly this reason.'],
 ['Your Child Is Not Behind','Children learn at their own speed. Every child who practises a little most days is doing well. Do not compare with other children.'],
]
MONTH_NAMES = ['First Steps', 'Growing Words', 'Everyday Life', 'Me And My World', 'Out And About', 'Play And Express']
def day_ur(track, k, theme, d):
    ws = rot(theme[1], d); f = theme[2][0] if track != 'a2' else theme[2][1]
    snd = ' و '.join(theme[3]) if len(theme) > 3 and theme[3] else ''
    return UR.kids_task_ur(track, k, theme[0], ws, f, snd)
def kids_unit(track, i):
    themes = T_PRE if track == 'pre' else T_AB
    A, B = themes[2*i], themes[2*i+1]
    days = []
    for d in range(1, 29):
        th = A if d <= 14 else B
        k = KT[(d - 1) % 7][0]
        dd = (d - 1) % 14 + 1
        days.append(dict(n=d, type=k, task=kids_task(track, k, th, dd), task_ur=day_ur(track, k, th, dd), tip=PARENT[k], tip_ur=UR.PARENT_UR[k], words=th[1], **({'guide': GUIDE[k], 'guide_ur': UR.GUIDE_UR[k]} if track == 'pre' else {})))
    days.append(dict(n=29, type='catch', task='Catch-up day. Finish the days you missed, and say your favourite five words out loud.', task_ur=UR.K_CATCH_UR, tip=PARENT['catch'], tip_ur=UR.PARENT_UR['catch'], words=A[1][:5] + B[1][:5], **({'guide': GUIDE['catch'], 'guide_ur': UR.GUIDE_UR['catch']} if track == 'pre' else {})))
    days.append(dict(n=30, type='show', task='Show-off day. Show your stickers and say ten words from this month to a family member. Then colour your month badge.', task_ur=UR.K_SHOW_UR, tip=PARENT['show'], tip_ur=UR.PARENT_UR['show'], words=A[1][:5] + B[1][:5], **({'guide': GUIDE['show'], 'guide_ur': UR.GUIDE_UR['show']} if track == 'pre' else {})))
    steps = ['Learn the words of %s.' % A[0], 'Use the words of %s in sentences.' % A[0], 'Learn the words of %s.' % B[0], 'Use the words of %s in sentences.' % B[0]]
    allw = A[1] + B[1]; miss = [w for w in allw if w not in UR.WUR]; assert not miss, miss
    steps_ur = ['%s کے الفاظ سیکھیں۔' % UR.THEME_UR[A[0]], '%s کے الفاظ جملوں میں استعمال کریں۔' % UR.THEME_UR[A[0]], '%s کے الفاظ سیکھیں۔' % UR.THEME_UR[B[0]], '%s کے الفاظ جملوں میں استعمال کریں۔' % UR.THEME_UR[B[0]]]
    return dict(n=i+1, name=MONTH_NAMES[i], name_ur=UR.MONTH_UR[i], themes=[A[0], B[0]], themes_ur=[UR.THEME_UR[A[0]], UR.THEME_UR[B[0]]], wur={w: UR.WUR[w] for w in allw}, steps_ur=steps_ur, mission_ur=UR.K_MISSION_UR, words=A[1] + B[1], frames=[A[2][0] if track != 'a2' else A[2][1], B[2][0] if track != 'a2' else B[2][1]], steps=steps, days=days,
                mission='Say ten words and one full sentence from "%s" and "%s" to someone at home.' % (A[0], B[0]))
kmeta = dict(type='kids', title='English Adventure Planner For Kids', units=6, unit_days=30, unit_word='Month',
  day_types=[dict(k=k, en=e, ur=UR.KT_UR[k]) for k,e,_ in KT] + [dict(k='catch', en='Catch-Up Day', ur=UR.KT_UR['catch']), dict(k='show', en='Show-Off Day', ur=UR.KT_UR['show'])],
  unit_names=MONTH_NAMES, unit_ur=UR.MONTH_UR, unit_sub=['' for _ in MONTH_NAMES], sample_days=7, pre_guide=PRE_GUIDE, pre_guide_ur=UR.PRE_GUIDE_UR,
  tracks=[dict(k='pre', name='Pre A1', ages='3 To 5 Years'), dict(k='a1', name='Level A1', ages='6 To 9 Years'), dict(k='a2', name='Level A2', ages='10 To 13 Years')])
write('kids-meta', kmeta)
import glob
for f in glob.glob(os.path.join(OUT, 'kids-*-u*.php')): os.remove(f)
for tr in ('pre','a1','a2'):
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
LIB['glossary'] = [
 ['A To D', [['agree','اتفاق کرنا'],['advice','مشورہ'],['achieve','حاصل کرنا'],['busy','مصروف'],['brave','بہادر'],['borrow','ادھار لینا'],['clear','واضح'],['choose','چننا'],['careful','محتاط'],['describe','بیان کرنا'],['delay','تاخیر'],['decide','فیصلہ کرنا']]],
 ['E To H', [['explain','وضاحت کرنا'],['expect','توقع'],['enough','کافی'],['fluent','روان'],['forget','بھولنا'],['familiar','مانوس'],['guess','اندازہ'],['grateful','شکرگزار'],['gather','جمع کرنا'],['hurry','جلدی'],['honest','ایماندار'],['healthy','صحت مند']]],
 ['I To L', [['issue','مسئلہ'],['invite','دعوت دینا'],['improve','بہتر بنانا'],['journey','سفر'],['join','شامل ہونا'],['knowledge','علم'],['kindly','مہربانی سے'],['keen','شوقین'],['lucky','خوش قسمت'],['listen','سننا'],['language','زبان']]],
 ['M To Q', [['mention','ذکر کرنا'],['measure','ناپنا'],['manage','سنبھالنا'],['opinion','رائے'],['offer','پیشکش'],['notice','دھیان دینا'],['prepare','تیاری کرنا'],['polite','مہذب'],['patient','صابر'],['quiet','خاموش'],['question','سوال'],['quantity','مقدار']]],
 ['R To U', [['reply','جواب'],['remember','یاد رکھنا'],['receive','وصول کرنا'],['support','مدد'],['suggest','تجویز دینا'],['silence','خاموشی'],['try','کوشش'],['trust','بھروسا'],['travel','سفر کرنا'],['urgent','فوری'],['useful','مفید'],['understand','سمجھنا']]],
 ['V To Z', [['voice','آواز'],['visit','ملنے جانا'],['value','قدر'],['worry','فکر'],['welcome','خوش آمدید'],['weather','موسم'],['young','نوجوان'],['yearly','سالانہ'],['zone','علاقہ'],['zeal','جوش']]],
]
LIB['themes'] = [
 ['Home And Daily Life', [['Around The House','kettle, cupboard, drawer, shelf, tap; tidy, sweep, rinse, fold, mend; upstairs, hallway, corridor, balcony; leak, spare, spotless, cluttered'],['Food And Shopping','fresh, stale, ripe, bland, spicy; receipt, discount, refund, queue; boil, fry, roast, simmer, chop; grocery, portion, leftovers'],['Health And Body','ache, sore, dizzy, exhausted; prescription, dose, appointment; recover, rest, breathe, stretch; symptom, treatment, checkup']]],
 ['Work And Money', [['At Work','deadline, schedule, task, priority; colleague, manager, client, team; report, update, approve, delegate; shift, overtime, leave, notice'],['Money','income, expense, savings, budget; invoice, instalment, deposit, fee; afford, owe, refund, transfer; cheap, affordable, overpriced'],['Study','assignment, revision, deadline, draft; summarise, highlight, outline, cite; lecture, tutorial, seminar; confident, prepared, distracted']]],
 ['People And Feelings', [['Describing People','generous, patient, reliable, stubborn; outgoing, reserved, thoughtful; hard-working, careless, curious; honest, humble, ambitious'],['Feelings Beyond Happy And Sad','content, grateful, hopeful, proud; anxious, uneasy, disappointed; restless, exhausted, overwhelmed; curious, amused, surprised'],['Travel And Place','departure, arrival, delay, transit; crowded, quiet, spacious, remote; book, cancel, confirm, upgrade; landmark, neighbourhood, route']]],
]
LIB['cando_ur'] = UR.CANDO_UR; LIB['cando_sec_ur'] = UR.CANDO_SECTIONS_UR
write('adults-library', LIB)
print('done')
