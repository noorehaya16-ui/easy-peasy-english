"""Builds the 15 review and graduation lessons (last unit of Pre A1, A1 and A2) from all the units of the level.
Run: python3 -I build_kids_review.py <folder with live lessons as id.json> <out folder>  -> out/<level>/<id>.json"""
import json, os, re, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_kids as K
from build_kids import P, UR, H, OL, UL, TB, choice, pic
LEV = {
 'pre-a1': {'id': 146, 'name': 'Pre A1', 'next': 'A1', 'min': 1, 'speech': ['Hello! My name is Zara.', 'I am five years old.', 'I have one brother and one sister.', 'I like cats and mangoes.', 'My favourite colour is pink.', 'I can sing and jump. Thank you!'],
  'gaps': ['Hello! My name is ___.', 'I am ___ years old.', 'I have ___.', 'I like ___ and ___.', 'My favourite colour is ___.', 'I can ___. Thank you!'],
  'Q': [('What does Mr. Lemon eat?', ['An egg', 'A mango', 'Rice']), ('How does he go to school?', ['By rickshaw', 'By bus', 'By bike']), ('What does the teacher give him?', ['A certificate', 'A cap', 'A ball'])],
  'ask': [('What is your name?', 'My name is Zara.', ['I am five.', 'I like pink.']), ('How old are you?', 'I am five years old.', ['My name is Zara.', 'I have a cat.']), ('What do you like?', 'I like cats and mangoes.', ['I am five.', 'Thank you!']), ('What can you do?', 'I can sing and jump.', ['It is pink.', 'I am from Lahore.'])]},
 'a1': {'id': 246, 'name': 'A1', 'next': 'A2', 'min': 1, 'speech': ['Good morning, everyone! My name is Hamza and I am eight years old.', 'I live in Multan with my family.', 'I get up at seven and go to school at eight.', 'My favourite subject is maths because it is fun.', 'Now I can tell the time and write a diary in English.', 'Thank you for listening!'],
  'gaps': ['Good morning, everyone! My name is ___ and I am ___ years old.', 'I live in ___ with ___.', 'I get up at ___ and go to school at ___.', 'My favourite subject is ___ because ___.', 'Now I can ___ and ___ in English.', 'Thank you for listening!'],
  'Q': [('How do the friends feel?', ['Excited and a little nervous', 'Angry', 'Sleepy']), ('Who says "You can speak so much English now"?', ['Mr. Lemon', 'Sara', 'Ali']), ('What is the next stop?', ['A2', 'Hunza', 'The shop'])],
  'ask': [('Where do you live?', 'I live in Multan.', ['I am eight.', 'At seven.']), ('What time do you get up?', 'I get up at seven.', ['I like maths.', 'In Multan.']), ('What is your favourite subject?', 'It is maths.', ['It is seven o\'clock.', 'I live here.']), ('Why do you like it?', 'Because it is fun.', ['At eight.', 'Yes, I do live.'])]},
 'a2': {'id': 346, 'name': 'A2', 'next': 'the teen speaking course', 'min': 3, 'speech': ['Good evening, teachers, parents and friends. My name is Ayesha and I am twelve years old.', 'When I started this course, I was shy and I spoke only a few words.', 'Last year I learned to tell stories and to give my opinion.', 'I am good at drawing, and I am interested in science.', 'In the future, I am going to be an engineer because I want to build safe bridges.', 'My advice is: never be afraid of mistakes. Thank you for listening!'],
  'gaps': ['Good evening, teachers, parents and friends. My name is ___ and I am ___ years old.', 'When I started this course, I was ___.', 'Last year I learned to ___ and to ___.', 'I am good at ___, and I am interested in ___.', 'In the future, I am going to ___ because ___.', 'My advice is: ___. Thank you for listening!'],
  'Q': [('What did the children sing years ago?', ['Hello, hello!', 'A cricket song', 'Nothing']), ('What do they do now?', ['They give presentations and debate', 'They plant seeds', 'They only sing']), ('Why does Mr. Lemon cry?', ['He is happy', 'He is hurt', 'He is hungry'])],
  'ask': [('What was it like when you started?', 'I was shy at first.', ['I am going to travel.', 'I am twelve.']), ('What are you good at?', 'I am good at drawing.', ['I was shy.', 'Next year.']), ('What are you going to be?', 'I am going to be an engineer.', ['I am good at maths.', 'Last year.']), ('What is your advice?', 'Never be afraid of mistakes.', ['In the evening.', 'I am interested in science.'])]}}
def main(live, out):
    L = lambda i: json.load(open('%s/%d.json' % (live, i)))
    for lv, c0 in LEV.items():
        units = [K.Unit(sp, [L(sp['id'] + k) for k in range(5)]) for sp in K.specs(os.path.join(K.HERE, 'kids/%s.txt' % lv))]
        half = (len(units) + 1) // 2; U0 = L(c0['id']); r = random.Random(c0['id']); nm = c0['name']
        story = next((g['title'].split(': ', 1)[1], g['correct_order']) for g in L(c0['id'] + 2)['games'] if g['game_type'] == 'story_order')
        for k in range(5):
            i = c0['id'] + k; d = L(i); assert not (d['content'] or '').strip(), i
            z = units[:half] if k == 0 else units[half:]
            pickw = []
            for u in units: 
                w = [x for x in u.good() if pic(x['pk'], 'x') or lv != 'pre-a1'] or u.good(); pickw.append((u, r.choice(w)))
            goal = lambda can, ur: H('Goal').lstrip() + P('<strong>CEFR level: %s.</strong>' % K.CEFR[lv]) + UL(can) + UR(ur)
            speech = '<br>\n'.join(c0['speech']); add = []
            say = c0['speech'][0] + ' ' + c0['speech'][1]
            sent = lambda W: {'game_type': 'sentence_builder', 'title': 'Build The Sentence', 'instructions': 'Listen, then put the words in the right order.', 'sentences': [{'audio_text': w['s'], 'answer_words': w['s'].split()} for w in W]}
            speak = lambda t: {'game_type': 'speak_and_record', 'title': 'Say It', 'instructions': 'Tap the microphone and speak. Your teacher will listen.', 'prompts': [t]}
            trace = lambda t: {'game_type': 'trace', 'title': 'Trace It', 'instructions': 'Trace with your finger.', 'letters': t}
            pk = [w for u, w in pickw]; ps = [w for u, w in pickw if u in z]; tw = [w for w in dict.fromkeys(re.sub('[^a-z]', '', w['t'].lower()) if ' ' not in w['t'] else '' for w in pk) if 3 <= len(w) <= 7][k:k + 4]
            if k == 0:
                c = goal(['I know the words of %d units.' % len(z), 'I can put words into groups.', 'I can say a sentence with every word.'], 'آج ہم پچھلے اسباق کے الفاظ دہرائیں گے اور ہر لفظ سے ایک جملہ بولیں گے۔')
                c += H('Warm Up') + P('Think of three English words you like. Say them to your class. Who has a new word?') + UR('اپنی پسند کے تین انگریزی الفاظ سوچیں اور کلاس کو بتائیں۔ کس کے پاس نیا لفظ ہے؟')
                c += H('Words From Many Units') + P('Read each row. Can you say one more word for each topic?') + UR('ہر لائن پڑھیں۔ کیا آپ ہر موضوع کا ایک اور لفظ بتا سکتے ہیں؟') + TB(['Topic', 'Words'], [[u.topic, ', '.join(w['name'] for w in u.w[:4])] for u in z])
                q = []
                for u in z[:8]:
                    w = r.choice(u.w); o = [r.choice(v.w)['name'] for v in r.sample([v for v in z if v is not u], 2)]
                    if len({w['name'], *o}) == 3 and not any(x.lower() in [y['name'].lower() for y in u.w] for x in o): q.append('Topic: <strong>%s</strong><br>%s' % (u.topic, choice(w['name'], o)))
                c += H('Practice') + P('Which word belongs to the topic?') + UR('کون سا لفظ اس موضوع کا ہے؟ اس پر ٹیپ کریں۔') + OL(q[:6]) + P('Write the missing word.') + UR('خالی جگہ میں صحیح لفظ لکھیں۔') + OL(u.hint(w) + w['gap'][0] + '[[%s]]' % w['t'] + w['gap'][1] + ' (%s)' % w['ur'] for u, w in [x for x in pickw if x[0] in z][:5])
                c += H('Speaking Task: Mystery Bag') + P('Your teacher says a topic. Say one word and one sentence. Then you choose a topic for a friend.') + UR('ٹیچر ایک موضوع بتائیں گے۔ آپ ایک لفظ اور ایک جملہ بولیں۔ پھر آپ دوست کے لیے موضوع چنیں۔') + UL(w['s'] for w in ps[:4])
                add = [sent(ps[:4]), trace(tw), speak(ps[0]['s'] + ' ' + ps[1]['s'])]; hw = ('Choose one topic. Write five words and draw them.', 'ایک موضوع چنیں۔ پانچ الفاظ لکھیں اور تصویریں بنائیں۔'); par = 'آج بچے نے پچھلے الفاظ دہرائے۔ گھر میں 5 منٹ: آپ ایک موضوع بتائیں، بچہ اس کے تین انگریزی الفاظ بولے۔'
            elif k == 1:
                c = goal(['I can make sentences from many units.', 'I can ask and answer questions.', 'I can start my speech.'], 'آج ہم پورے جملے دہرائیں گے، سوال جواب کریں گے اور اپنی تقریر شروع کریں گے۔')
                c += H('Warm Up') + P('Question chain: ask the person next to you a question. They answer and ask the next person.') + UR('سوالوں کی زنجیر: ساتھ والے سے سوال پوچھیں۔ وہ جواب دے کر اگلے سے پوچھے۔')
                c += H('Sentences To Remember') + P('Read them one by one. Say them slowly, then fast.') + UR('جملے ایک ایک کر کے پڑھیں۔ پہلے آہستہ، پھر تیز بولیں۔') + UL(w['s'] for w in ps[:8])
                c += H('Practice') + P('Put the words in the right order. Write the sentence.') + UR('الفاظ کو صحیح ترتیب میں رکھ کر جملہ لکھیں۔') + units[0].order(ps[:4]) + P('Read the question. Tap the right one.') + UR('سوال پڑھیں اور صحیح جواب پر ٹیپ کریں۔') + OL(a + ' ' + choice(b, o) for a, b, o in c0['ask'])
                c += H('Speaking Task: Question And Reply') + P('Work with a friend. Ask these questions. Your friend answers about himself or herself. Then change roles.') + UR('دوست کے ساتھ یہ سوال پوچھیں۔ دوست اپنے بارے میں جواب دے۔ پھر باری بدلیں۔') + UL(a for a, _, _ in c0['ask'])
                c += H('My Speech: First Draft') + P('Copy these lines in your notebook and finish them about you.') + UR('یہ لائنیں کاپی میں لکھیں اور اپنے بارے میں مکمل کریں۔') + P('<br>\n'.join(c0['gaps'])) + P('[[write: %s]]' % ' '.join(c0['speech']))
                add = [trace(tw)]; hw = ('Finish your speech in your notebook. Read it to someone at home.', 'اپنی تقریر کاپی میں مکمل کریں اور گھر میں کسی کو پڑھ کر سنائیں۔'); par = 'آج بچے نے اپنے بارے میں تقریر لکھنا شروع کی۔ گھر میں 5 منٹ: تقریر غور سے سنیں اور آخر میں تالی بجائیں۔'
            elif k == 2:
                t, S = story
                c = goal(['I can understand the last story of %s.' % nm, 'I can put the story in the right order.', 'I can tell my favourite story again.'], 'آج ہم اس کورس کی آخری کہانی پڑھیں گے اور اپنی پسندیدہ کہانی دوبارہ سنائیں گے۔')
                c += H('Warm Up') + P('Which stories do you remember? Say one name.') + UR('آپ کو کون سی کہانیاں یاد ہیں؟ ایک کا نام بتائیں۔') + UL(u.story[0] for u in r.sample([u for u in units if u.story], 5))
                c += H('Listen To The Story: ' + t) + P('Listen to the story. Then read it with your teacher.') + UR('کہانی سنیں، پھر ٹیچر کے ساتھ پڑھیں۔') + ''.join(P(x) for x in S)
                c += H('Story Questions') + P('Tap the right one.') + UR('صحیح جواب پر ٹیپ کریں۔') + OL([a + '<br>' + choice(o[0], o[1:]) for a, o in c0['Q']] + ['What happens first?<br>' + choice(S[0], [S[2]]), 'What happens at the end?<br>' + choice(S[-1], [S[1]])])
                c += H('Practice') + P('What happens next? Tap it.') + UR('اس کے بعد کیا ہوتا ہے؟ ٹیپ کریں۔') + OL('%s<br>%s' % (S[a], choice(S[a + 1], [S[b]])) for a, b in ((0, 3), (1, 4), (2, 0)))
                c += H('Speaking Task: Tell Your Favourite Story') + P('Choose one story from this level. Tell it to your group in three or four sentences.') + UR('اس کورس کی ایک کہانی چنیں اور اپنے گروپ کو تین چار جملوں میں سنائیں۔') + P('First, ___. Then ___. At the end, ___.')
                q = []
                for a, o in c0['Q']: x = o[:]; r.shuffle(x); q.append({'question': a, 'answer': o[0], 'options': x})
                add = [{'game_type': 'reading_quiz', 'title': 'Read: ' + t, 'instructions': 'Read the story (or tap Listen). Then answer the questions.', 'text': ' '.join(S), 'questions': q}, sent(pk[2:6]), {'game_type': 'memory_match', 'title': 'Memory Match', 'instructions': 'Turn over two cards. Find the picture and the word that match.', 'pairs': [{'word': w['name'], 'image_key': w['key'], 'urdu': w['ur']} for w in pk if w['key'] in K.EMO][:6]}, trace(tw), speak('My favourite story is about ___. First, ___. At the end, ___.')]
                hw = ('Practise your speech two times. Record it for your teacher.', 'اپنی تقریر کی دو بار مشق کریں اور ٹیچر کے لیے ریکارڈ کریں۔'); par = 'آج بچے نے اس کورس کی آخری کہانی پڑھی۔ گھر میں 5 منٹ: بچے سے اس کی پسندیدہ کہانی انگریزی میں سنیں۔'
            else:
                show = k == 4
                c = goal(['I can stand up straight and speak clearly.', 'I can give my speech.', 'I can answer a question about my speech.'], 'آج شو کا دن ہے! ہم اپنی تقریر سب کے سامنے بولیں گے۔' if show else 'آج ہم شو کی تیاری کریں گے۔ ہم اپنی تقریر صاف آواز میں بولنے کی مشق کریں گے۔')
                c += H('Warm Up') + P('Take three slow breaths. Smile. Say "I can do it!" three times: quietly, normally and loudly.') + UR('تین گہرے سانس لیں، مسکرائیں اور تین بار بولیں: "I can do it!"')
                c += H('Listen To A Model Speech') + P('Tap Listen. Then read it aloud with your teacher.') + UR('Listen دبائیں، پھر ٹیچر کے ساتھ اونچی آواز میں پڑھیں۔') + P(speech)
                c += H('Three Tips For The Show') + UL(['Look at the people, not at the paper.', 'Speak slowly. Stop after every sentence.', 'If you forget, smile and start the sentence again.']) + UR('لوگوں کی طرف دیکھیں، آہستہ بولیں، اور بھول جائیں تو مسکرا کر جملہ دوبارہ شروع کریں۔')
                W = pk[:6] if not show else pk[-8:]
                c += H('Final Quiz' if show else 'Practice') + P('Tap the right word.') + UR('صحیح لفظ پر ٹیپ کریں۔') + OL(u.hint(w) + w['gap'][0] + choice(w['t'], u.others(w, 2)) + w['gap'][1] + ' (%s)' % w['ur'] for u, w in pickw if w in W) + P('Someone asks you a question after your speech. Tap the right reply.') + UR('تقریر کے بعد کوئی سوال پوچھتا ہے۔ صحیح جواب پر ٹیپ کریں۔') + OL(a + ' ' + choice(b, o) for a, b, o in c0['ask'])
                c += H('Speaking Task: ' + ('The Graduation Show' if show else 'Rehearsal')) + P('Give your speech to %s. One person asks you one question. Everyone claps!' % ('your class and your family' if show else 'a friend or your teacher')) + UR('اپنی تقریر سنائیں۔ ایک شخص ایک سوال پوچھے۔ سب تالی بجائیں!') + P('<br>\n'.join(c0['gaps']))
                c += H('Write Your %s' % ('Thank You Note' if show else 'Final Speech')) + (P('Write a short thank you note to your teacher.') + UR('اپنے ٹیچر کے لیے ایک چھوٹا سا شکریہ کا نوٹ لکھیں۔') + P('[[write: Dear Teacher, thank you for your help. I like English now. I will always remember our stories and songs.]]') if show else P('Write your speech here. Your teacher will help you.') + UR('اپنی تقریر یہاں لکھیں۔ ٹیچر آپ کی مدد کریں گے۔') + P('[[write: %s]]' % ' '.join(c0['speech'])))
                add = [sent(pk[-5:-1] if show else pk[5:9]), trace(tw), speak(say)]
                if show: hw = ('Show your certificate to your family. Tell them three things you can do in English.', 'اپنا سرٹیفکیٹ گھر والوں کو دکھائیں اور بتائیں کہ آپ انگریزی میں کون سے تین کام کر سکتے ہیں۔'); par = 'مبارک ہو! آپ کے بچے نے %s کورس مکمل کر لیا۔ گھر میں 5 منٹ: بچے کی تقریر سنیں اور اسے بتائیں کہ آپ کو اس پر فخر ہے۔' % nm
                else: hw = ('Give your speech in front of a mirror. Invite your family to the show.', 'آئینے کے سامنے تقریر کریں۔ گھر والوں کو شو میں آنے کی دعوت دیں۔'); par = 'شو قریب ہے! گھر میں 5 منٹ: بچے کی تقریر سنیں، ایک اچھی بات بتائیں اور ایک چھوٹا سا مشورہ دیں۔'
            c += H('Speak And Record') + P('Open the Games tab, tap the microphone and record for your teacher.') + UR('گیمز میں مائیک دبا کر ریکارڈ کریں تاکہ ٹیچر سن سکیں۔')
            c += H('Parent Corner') + UR('والدین کے لیے: ' + par) + H('Homework') + P(hw[0] + ' Then play all the games for this lesson.') + UR(hw[1] + ' پھر اس سبق کی تمام گیمز کھیلیں۔')
            c = c.strip() + '\n' + K.answers(c)
            for x in re.findall(r'<h3>(.*?)</h3>', c)[:-1]: assert not re.search('answer|key', x, re.I), x
            for m in re.findall(r'\[\[(.+?)\]\]', c):
                o = m.split(' / ')
                if len(o) > 1 and not m.startswith('write:'): assert len({x.lstrip('*').lower() for x in o}) == len(o), (i, m)
            os.makedirs('%s/%s' % (out, lv), exist_ok=True)
            json.dump({'lesson_id': i, 'level': lv, 'title': d['title'], 'content': c, 'add_games': add}, open('%s/%s/%d.json' % (out, lv, i), 'w'), ensure_ascii=False, indent=1)
    print('15 review lessons built')
if __name__ == '__main__': main(*sys.argv[1:3])
