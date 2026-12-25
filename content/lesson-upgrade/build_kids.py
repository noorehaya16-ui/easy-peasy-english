"""Builds the Kids lessons (LESSON-RULES.md section 8C) for a whole unit from one short spec plus what the live unit already has
(words with Urdu, sentence pattern, story, song or reading text, games, teacher plan). Nothing old is removed: words, plan and games stay.
Spec (kids/<level>.txt), one unit:
  @ 1                     id of the unit's "New Words" lesson (its 5 lessons are taken from the live unit)
  U: Urdu name of the topic
  W: warm up question = the same in Urdu
  S: one sentence for each unit word, in the order of the word list, the word between * *, separated by " / "
  D: dialogue, "Name: line / Name: line"
  Q: 3 story questions, "question = right | wrong | wrong" separated by " / "
  L: first sounds (Pre A1), "h: hello, hat / b: boy, ball"
  C: chant lines (A1, A2) separated by " / "     M: writing task = model text (A1, A2)
Run: python3 -I build_kids.py <level> <folder with live lessons as id.json> <out folder>"""
import json, os, re, sys, html, random
HERE = os.path.dirname(os.path.abspath(__file__)); PL = os.path.join(HERE, '../../plugins/easy-peasy-lms/assets/')
EMO = dict(re.findall(r"(?:^|[,{\s])'?([a-z0-9-]+)'?:'([^']+)'", open(PL + 'epe-games.js', encoding='utf8').read().split('var EMOJI = {')[1].split('};')[0]))
VAGUE = set('after-that age agree allowed already because behind better between bigger big conclusion ever first first-point finally going-to good-idea half-past have-to hood how-about i-agree i-disagree i-think in in-front-of in-my-opinion instead interested-in january-to-december language let-s may-i met must mustn-t name never next-to next-year on opposite or reason rule save secondly short size small solve support table swing sit slide tall bench then the-best tried topic went why-don-t-we will won up open mouth hair bathroom bye hi uncle aunt invented founded been-to born capital corner cousin peas roti guava'.split())
def pic(key, alt, n=84):
    e = EMO.get(key)
    if not e or key in VAGUE: return ''
    h = '-'.join('%x' % ord(c) for c in e if c != '\ufe0f')
    if not os.path.exists(PL + 'pics/' + h + '.webp'): return ''
    return '<img src="/wp-content/plugins/easy-peasy-lms/assets/pics/%s.webp" alt="%s" width="%d" height="%d" loading="lazy">' % (h, html.escape(alt), n, n)
P = lambda t: '<p>%s</p>\n' % t
UR = lambda t: '<p class="epe-urdu">%s</p>\n' % t
TC = lambda t: re.sub(r'(^|[\s("“-])([a-z])', lambda m: m.group(1) + m.group(2).upper(), t)
H = lambda t: '\n<h3>%s</h3>\n' % TC(t)
OL = lambda L: '<ol>\n%s</ol>\n' % ''.join('<li>%s</li>\n' % x for x in L)
UL = lambda L: '<ul>\n%s</ul>\n' % ''.join('<li>%s</li>\n' % x for x in L)
TB = lambda head, R: '<table><tr>%s</tr>\n%s</table>\n' % (''.join('<th>%s</th>' % x for x in head), ''.join('<tr>%s</tr>\n' % ''.join('<td>%s</td>' % c for c in r) for r in R))
CEFR = {'pre-a1': 'Pre A1 (Kids)', 'a1': 'A1 (Kids)', 'a2': 'A2 (Kids)'}
def choice(right, wrong): return '[[*%s / %s]]' % (right, ' / '.join(wrong))
def specs(path):
    out, cur = [], None
    for l in open(path, encoding='utf8'):
        l = l.strip()
        if l.startswith('@'): cur = {'id': int(l[1:])}; out.append(cur)
        elif l: k, v = l.split(':', 1); assert k in 'UWSDQLCM', l; cur[k] = v.strip()
    return out
class Unit:
    def __init__(s, sp, ls):
        s.sp, s.ls = sp, ls; s.lev = ls[0]['level']; s.r = random.Random(sp['id'])
        fc = [c.get('image_key', '') for g in ls[0]['games'] or [] if g['game_type'] == 'flashcards' for c in g['cards']]; fc = fc if len(fc) == len(ls[0]['words']) else [''] * 99
        S = [x.strip() for x in sp['S'].split(' / ')]; W = ls[0]['words']
        assert len(S) == len(W), (sp['id'], len(S), [w['word'] for w in W]); s.w = []
        for i, (x, w) in enumerate(zip(S, W)):
            m = re.search(r'\*(.+?)\*', x); assert m and x.count('*') == 2, (sp['id'], x)
            s.w.append({'t': m.group(1), 'name': w['word'], 'ur': w.get('urdu', ''), 'key': fc[i], 'pk': fc[i] if s.lev == 'pre-a1' or fc[i] in STORYPIC | CLEAR else '', 's': x.replace('*', ''), 'gap': (x[:m.start()], x[m.end():])})
        s.topic = ls[0]['title'].rsplit(': ', 1)[0]; s.U = sp['U']; s.pat = ls[0]['pattern'].replace(' / ', ' ')
        s.story = next(((g['title'].split(': ', 1)[1], g['correct_order']) for l in (ls[2], *ls) for g in l['games'] or [] if g['game_type'] == 'story_order'), None)
        s.Q = []
        for q in sp['Q'].split(' / '):
            a, b = q.split(' = '); o = [x.strip() for x in b.split(' | ')]; assert len(o) == 3 and len(set(o)) == 3, q; s.Q.append((a.strip(), o))
        assert len(s.Q) >= 3
        s.D = [x.strip().split(': ', 1) for x in sp['D'].split(' / ')]; assert len(s.D) >= 4 and all(len(x) == 2 for x in s.D), sp['id']
        m = next((l['plan']['markdown'] for l in ls if '**Song: ' in l['plan']['markdown']), '')
        if m:
            i = m.index('**Song: '); s.song = re.search(r'\*\*Song: "(.+?)"', m).group(1)
            s.lines = [(re.sub(r'\s*\*\(.*?\)\*', '', x).strip(), (re.search(r'\*\((.*?)\)\*', x) or [None, ''])[1]) for x in re.findall(r'^- (.+)$', m[i:].split('**Steps')[0].split('\n\nIn class')[0].split('\n\nChildren')[0], re.M)]
        else: s.song = s.topic + ' Chant'; s.lines = [(x.strip(), '') for x in sp['C'].split(' / ')]
        assert len(s.lines) >= 4, sp['id']
        s.rd = next((g for l in (ls[3], *ls) for g in l['games'] or [] if g['game_type'] == 'reading_quiz'), None)
    # --- parts
    def hint(s, w): p = pic(w['pk'], 'picture', 64); return p + ' ' if p else ''
    def others(s, w, n): o = [x['t'] for x in s.w if x['t'].lower() != w['t'].lower()]; s.r.shuffle(o); return list(dict.fromkeys(o))[:n]
    def tap(s, W, n=2): return OL(s.hint(w) + w['gap'][0] + choice(w['t'], s.others(w, n)) + w['gap'][1] + ('' if s.hint(w) and s.lev == 'pre-a1' else ' (%s)' % w['ur']) for w in W)
    def gap(s, W): return OL(s.hint(w) + w['gap'][0] + '[[%s]]' % w['t'] + w['gap'][1] + ' (%s)' % w['ur'] for w in W)
    def order(s, W):
        R = []
        for w in W:
            t = w['s'].split(); o = t[:]
            for _ in range(20):
                s.r.shuffle(o)
                if o != t: break
            v = [w['s']]; b = w['s'].rstrip('.!?')
            if b != w['s']: v.append(b)
            R.append(' / '.join(o) + '<br>[[%s]]' % '|'.join(v))
        return OL(R)
    def good(s): return [w for w in s.w if 3 <= len(w['s'].split()) <= 9 and '[' not in w['s']]
    def words(s, col): return TB(['Picture', 'Word', col] if any(pic(w['pk'], 'x') for w in s.w) else ['Word', col], [([pic(w['pk'], w['name'])] if any(pic(x['pk'], 'x') for x in s.w) else []) + ['<strong>%s</strong>' % w['name'], w['s'] if col == 'Say It' else w['ur']] for w in s.w])
    def sing(s): return H('Listen And Sing: ' + s.song) + P('Tap Listen. Clap your hands and say it with your teacher.') + UR('Listen دبائیں۔ تالی بجائیں اور ٹیچر کے ساتھ بولیں۔') + P('<br>\n'.join(a for a, _ in s.lines))
    def goal(s, can, ur): return H('Goal').lstrip() + P('<strong>CEFR level: %s.</strong>' % CEFR[s.lev]) + UL(can) + UR(ur)
    def trace(s, w): return H('Trace And Write') + P('Open the Games tab and trace the words with your finger. Then copy this sentence in your notebook and here.') + UR('گیمز والے حصے میں انگلی سے الفاظ لکھیں۔ پھر یہ جملہ کاپی میں اور یہاں لکھیں۔') + P('<strong>%s</strong>' % w['s']) + P('[[write: %s]]' % w['s'])
    def speak(s, t=None): return H('Speak And Record') + P('Say it with your own words. Then open the Games tab, tap the microphone and record it for your teacher.') + UR('یہ جملہ اپنے الفاظ کے ساتھ بولیں۔ پھر گیمز میں مائیک دبا کر ریکارڈ کریں تاکہ ٹیچر سن سکیں۔') + P('<strong>%s</strong>' % (t or s.pat))
    def parent(s, ur): return H('Parent Corner') + UR('والدین کے لیے: ' + ur)
    def home(s, en, ur): return H('Homework') + P(en + ' Then play all the games for this lesson.') + UR(ur + ' پھر اس سبق کی تمام گیمز کھیلیں۔')
    def words_en(s): return ', '.join(w['name'] for w in s.w)
    # --- games
    def g_mem(s): return {'game_type': 'memory_match', 'title': 'Memory Match', 'instructions': 'Turn over two cards. Find the picture and the word that match.', 'pairs': [{'word': w['name'], 'image_key': w['key'], 'urdu': w['ur']} for w in s.w if w['key'] in EMO][:6]}
    def g_sent(s, W): return {'game_type': 'sentence_builder', 'title': 'Build The Sentence', 'instructions': 'Listen, then put the words in the right order.', 'sentences': [{'audio_text': w['s'], 'answer_words': w['s'].split()} for w in W]}
    def g_trace(s, L): return {'game_type': 'trace', 'title': 'Trace It', 'instructions': 'Trace with your finger.', 'letters': L}
    def g_speak(s, t=None): return {'game_type': 'speak_and_record', 'title': 'Say It', 'instructions': 'Tap the microphone and speak. Your teacher will listen.', 'prompts': [t or s.pat]}
    def g_story(s): return {'game_type': 'story_order', 'title': 'Story Order: ' + s.story[0], 'instructions': 'Listen to the story. Put it in the right order.', 'correct_order': s.story[1]}
    def g_read(s):
        q = []
        for a, o in s.Q: x = o[:]; s.r.shuffle(x); q.append({'question': a, 'answer': o[0], 'options': x})
        return {'game_type': 'reading_quiz', 'title': 'Read: ' + s.story[0], 'instructions': 'Read the story (or tap Listen). Then answer the questions.', 'text': ' '.join(s.story[1]), 'questions': q}
    def g_tap(s): return next(g for g in s.ls[0]['games'] if g['game_type'] == 'listen_and_tap')
    def tr(s): return [w for w in dict.fromkeys(re.sub('[^a-z]', '', w['t'].lower()) if ' ' not in w['t'] else '' for w in s.w) if 2 <= len(w) <= 7][:4] or [x for x in dict.fromkeys(re.findall('[a-z]+', ' '.join(w['s'] for w in s.w).lower())) if 3 <= len(x) <= 6][:4]
    # --- the five lessons
    def L1(s):
        q, u = s.sp['W'].split(' = '); W = s.w; n = len(W); g = s.good()
        c = s.goal(['I can say %d words: %s.' % (n, s.words_en()), 'I can say: %s' % W[0]['s'], 'I can write the new words.'], 'آج کا موضوع: %s۔ ہم %d نئے انگریزی الفاظ سیکھیں گے اور ان سے چھوٹے جملے بولیں گے۔' % (s.U, n))
        pp = ''.join(pic(w['pk'], w['name']) for w in W[:3])
        c += H('Warm Up') + (P(pp) if pp else '') + P(q) + UR(u)
        c += H('New Words') + P('Tap each word card below to hear it. Say the word two times. Then say the sentence.') + UR('نیچے ہر لفظ پر ٹیپ کریں اور سنیں۔ لفظ دو بار بولیں، پھر جملہ بولیں۔') + s.words('Say It')
        c += s.sing()
        X = [w for w in W if pic(w['pk'], 'x') and True][:4]
        if len(X) >= 3: c += H('Look And Read') + P('Look at the picture. Tap the right sentence.') + UR('تصویر دیکھیں اور صحیح جملے پر ٹیپ کریں۔') + OL(pic(w['pk'], 'picture') + '<br>' + choice(w['s'], [x['s'] for x in W if x is not w and x['s'] != w['s']][-(1 + (i % 2)):][:1]) for i, w in enumerate(X))
        c += H('Practice') + P('Tap the right word.') + UR('صحیح لفظ پر ٹیپ کریں۔') + s.tap(W[-5:] if n > 5 else W) + P('Write the missing word.') + UR('خالی جگہ میں صحیح لفظ لکھیں۔') + s.gap(W[:3])
        c += s.trace(W[0]) + s.speak()
        c += s.parent('آج کا موضوع: %s۔ بچے نے %d نئے انگریزی الفاظ سیکھے۔ گھر میں 5 منٹ: بچے کو الفاظ والے کارڈ سنائیں، بچہ لفظ دہرائے اور ایک چھوٹا جملہ بولے۔ غلطی ہو تو ڈانٹیں نہیں، صحیح لفظ دوبارہ بول کر سنا دیں۔' % (s.U, n))
        c += s.home('Draw 4 pictures for the new words. Write the English word under each picture.', 'نئے الفاظ کی 4 تصویریں بنائیں اور ہر تصویر کے نیچے انگریزی لفظ لکھیں۔')
        return c, [s.g_mem(), s.g_sent(g[:4]), s.g_trace(s.tr()), s.g_speak()]
    def L2(s):
        W = s.w; g = s.good(); who = list(dict.fromkeys(a for a, _ in s.D))
        c = s.goal(['I can say full sentences: %s' % W[0]['s'], 'I can talk with a friend about this topic.', 'I can put words in the right order.'], 'آج ہم بات چیت کی مشق کریں گے۔ موضوع: %s۔ ہم پورے جملے بولیں گے اور دوست سے سوال جواب کریں گے۔' % s.U)
        c += H('Warm Up') + P(' &nbsp; '.join((pic(w['pk'], w['name'], 64) + ' ' + w['name']).strip() for w in W)) + P('How fast can you say these words? Say them one time slowly and one time fast.') + UR('یہ الفاظ کتنی جلدی بول سکتے ہیں؟ ایک بار آہستہ اور ایک بار تیز بولیں۔')
        c += H('Dialogue') + P('Listen first. Then read it with your teacher. Change roles and read it again.') + UR('پہلے سنیں۔ پھر ٹیچر کے ساتھ پڑھیں۔ کردار بدل کر دوبارہ پڑھیں۔') + TB(['Speaker', 'Line'], s.D)
        A = [x for x in s.D if 2 <= len(x[1].split()) and sum(y[1] == x[1] for y in s.D) == 1 and ' / ' not in x[1]]; pick = [A[i] for i in sorted(s.r.sample(range(len(A)), min(3, len(A))))]
        c += H('Listening: Check Your Understanding') + P('Who says it? Tap the right name.') + UR('یہ جملہ کون بولتا ہے؟ صحیح نام پر ٹیپ کریں۔') + OL('"%s"<br>%s' % (l, choice(a, [x for x in who if x != a])) for a, l in pick)
        c += H('Practice') + P('Put the words in the right order. Write the sentence.') + UR('الفاظ کو صحیح ترتیب میں رکھ کر جملہ لکھیں۔') + s.order(g[1:4]) + P('Tap the right word.') + UR('صحیح لفظ پر ٹیپ کریں۔') + s.tap(W[:4])
        c += H('Speaking Task: Talk Together') + P('Work with your teacher or a friend. Say one sentence, then your partner says one. Use every word one time.') + UR('ٹیچر یا دوست کے ساتھ باری باری ایک ایک جملہ بولیں۔ ہر لفظ ایک بار ضرور استعمال کریں۔') + UL(w['s'] for w in W[:4])
        c += s.trace(g[-1]) + s.speak()
        c += s.parent('آج بچے نے پورے جملے بولنے کی مشق کی۔ موضوع: %s۔ گھر میں 5 منٹ: اوپر والی بات چیت (Dialogue) بچے کے ساتھ پڑھیں، ایک کردار آپ اور ایک بچہ۔ ضرورت ہو تو Listen دبا کر پہلے سن لیں۔' % s.U)
        c += s.home('Say the dialogue with someone at home. Then write 3 sentences from this lesson in your notebook.', 'گھر میں کسی کے ساتھ یہ بات چیت بولیں۔ پھر اس سبق کے 3 جملے کاپی میں لکھیں۔')
        return c, [s.g_mem(), s.g_tap(), s.g_trace(s.tr())]
    def L3(s):
        t, L = s.story; W = s.w; used = set(); g = s.good()
        c = s.goal(['I can listen to a story and understand it.', 'I can say what happens first and last.', 'I can tell the story with the pictures.'], 'آج ہم ایک کہانی سنیں گے اور پڑھیں گے، سوالوں کے جواب دیں گے اور کہانی خود سنائیں گے۔')
        c += H('Warm Up') + P('The name of the story is "%s". What do you think happens?' % t) + UR('کہانی کا نام پڑھیں۔ آپ کے خیال میں کہانی میں کیا ہوگا؟')
        c += H('Words For The Story') + P('Say these words before the story.') + UR('کہانی سے پہلے یہ الفاظ بولیں۔') + s.words('Urdu')
        def find(l):
            for w in s.w:
                k = w['name'].split(' (')[0].lower()
                if re.search(r'\b%s' % re.escape(w['t'].lower().rstrip('s')), l.lower()) and w['pk'] not in used and pic(w['pk'], 'x'): used.add(w['pk']); return pic(w['pk'], w['name']) + ' '
            for k in re.findall('[a-z]+', l.lower()):
                if k in STORYPIC and k not in used and pic(k, 'x'): used.add(k); return pic(k, k) + ' '
            return ''
        c += H('Listen To The Picture Story: ' + t) + P('Listen to the story. Then read it with your teacher.') + UR('کہانی سنیں، پھر ٹیچر کے ساتھ پڑھیں۔') + ''.join(P(find(l) + l) for l in L)
        c += H('Story Questions') + P('Tap the right one.') + UR('صحیح جواب پر ٹیپ کریں۔') + OL([a + ' ' + choice(o[0], o[1:]) for a, o in s.Q] + ([] if any(' / ' in x for x in L) else ['What happens first?<br>' + choice(L[0], [L[2]]), 'What happens at the end?<br>' + choice(L[-1], [L[1]])]))
        c += H('Practice') + P('Write the missing word.') + UR('خالی جگہ میں صحیح لفظ لکھیں۔') + s.gap(W[-4:])
        c += H('Speaking Task: Act The Story') + P('Choose a role. Say the lines with a funny voice and do the actions. Then tell the story without looking.') + UR('ایک کردار چنیں۔ مزے دار آواز میں جملے بولیں اور اداکاری کریں۔ پھر دیکھے بغیر کہانی سنائیں۔')
        c += s.trace(g[len(g) // 2]) + s.speak('The story is about ___. First, ___. At the end, ___.' if s.lev != 'pre-a1' else 'I like the story. I like ___.')
        c += s.parent('آج بچے نے ایک انگریزی کہانی سنی اور پڑھی: %s۔ گھر میں 5 منٹ: بچے سے کہیں کہ تصویریں دیکھ کر کہانی سنائے۔ اردو اور انگریزی ملا کر بھی سنائے تو شاباش دیں۔' % t)
        c += s.home('Draw your favourite part of the story. Write one sentence under it.', 'کہانی کا اپنا پسندیدہ حصہ بنائیں اور نیچے ایک جملہ لکھیں۔')
        return c, [s.g_read(), s.g_mem(), s.g_sent(g[:4]), s.g_trace(s.tr()), s.g_speak('I like the story. I like ___.')]
    def L4p(s):
        W = s.w; g = s.good(); so = [(a.strip(), [x.strip() for x in b.split(',')]) for a, b in (x.split(':') for x in s.sp['L'].split(' / '))]; assert len(so) >= 2 and all(len(b) >= 2 for _, b in so)
        for a, b in so: assert all(x.lower().startswith(a) for x in b), (s.sp['id'], a, b)
        c = s.goal(['I can hear and say these sounds: %s.' % ', '.join(a for a, _ in so), 'I can sing the song with actions.', 'I can write the letters.'], 'آج ہم حروف کی آوازیں سنیں گے اور بولیں گے: %s۔ پھر گانا گائیں گے۔' % ', '.join(a for a, _ in so))
        c += H('Warm Up') + P('Listen to your teacher. Say the sound, not the name of the letter.') + UR('ٹیچر کو سنیں۔ حرف کا نام نہیں، اس کی آواز بولیں۔')
        c += H('New Sounds') + TB(['Letter', 'Words With This Sound'], [['<strong>%s</strong>' % (a.upper() + ' ' + a if len(a) == 1 else a), ', '.join(b)] for a, b in so]) + P('Say the sound three times. Then say each word slowly and listen to the first sound.') + UR('آواز تین بار بولیں۔ پھر ہر لفظ آہستہ بولیں اور پہلی آواز سنیں۔')
        T, F = [], []
        for i, (a, b) in enumerate(so):
            for k, x in enumerate(b[:3]):
                o = [y for j, (z, d) in enumerate(so) if j != i for y in d if not y.lower().startswith(a[0]) and y[0].lower() != a[0]]; o = (o + [w['t'] for w in W if w['t'][0].lower() not in (a[0], x[0].lower())])
                T.append('Which word starts with <strong>%s</strong>? ' % a + choice(x, [o[(k + i) % len(o)]])); F.append('%s: [[%s]]%s' % (x, a, x[len(a):]))
        c += H('Practice') + P('Tap the right word.') + UR('صحیح لفظ پر ٹیپ کریں۔') + OL(T[:5]) + P('Look at the word. Write its first sound: %s.' % ' or '.join(a for a, _ in so)) + UR('لفظ دیکھیں اور اس کی پہلی آواز لکھیں۔') + OL(F[:6])
        c += s.sing()
        if any(b for _, b in s.lines): c += H('Song Actions') + P('Sing again and do the actions.') + UR('دوبارہ گائیں اور ساتھ اشارے کریں۔') + TB(['Line', 'Action'], [[a, b[:1].upper() + b[1:]] for a, b in s.lines if b])
        c += s.trace(W[1] if W[1] in g else g[0]) + s.speak()
        c += s.parent('آج بچے نے ان حروف کی آوازیں سیکھیں: %s۔ گھر میں 5 منٹ: گھر میں ایسی 3 چیزیں ڈھونڈیں جن کا انگریزی نام ان آوازوں سے شروع ہو۔ پھر بچے کے ساتھ گانا گائیں۔' % ', '.join(a for a, _ in so))
        c += s.home('Sing the song with actions for your family. Write each letter five times.', 'گھر والوں کو اشاروں کے ساتھ گانا سنائیں۔ ہر حرف پانچ بار لکھیں۔')
        L = [x for a, _ in so for x in ([a, a.upper()] if len(a) == 1 else [a])]
        return c, [s.g_trace(L), s.g_mem(), s.g_tap(), s.g_sent(g[:4]), s.g_speak()]
    def L4r(s):
        r = s.rd; t = r['title'].split(': ', 1)[-1]; W = s.w; g = s.good(); task, model = s.sp['M'].split(' = ')
        c = s.goal(['I can read a short text and understand it.', 'I can find information in a text.', 'I can write my own sentences about this topic.'], 'آج ہم ایک چھوٹا مضمون پڑھیں گے، سوالوں کے جواب دیں گے اور پھر اپنے جملے لکھیں گے۔ موضوع: %s۔' % s.U)
        c += H('Warm Up') + P('Read the title: "%s". What words can you find in this text? Say three words.' % t) + UR('عنوان پڑھیں۔ آپ کے خیال میں اس مضمون میں کون سے الفاظ ہوں گے؟ تین لفظ بولیں۔')
        c += H('Words To Know') + s.words('Urdu')
        c += H('Reading: ' + t) + P('Read the text two times. The first time, read fast. The second time, read slowly.') + UR('مضمون دو بار پڑھیں۔ پہلی بار جلدی اور دوسری بار آہستہ۔') + ''.join(P(x) for x in r['text'].split('\n') if x.strip())
        c += H('Reading Questions') + P('Tap the right one.') + UR('صحیح جواب پر ٹیپ کریں۔') + OL(q['question'] + ' ' + choice(q['answer'], [o for o in q['options'] if o != q['answer']]) for q in r['questions'])
        c += H('Practice') + P('Write the missing word.') + UR('خالی جگہ میں صحیح لفظ لکھیں۔') + s.gap(W[:4]) + P('Put the words in the right order.') + UR('الفاظ کو صحیح ترتیب میں لکھیں۔') + s.order(g[-2:])
        c += H('Writing') + P(task) + UR('پہلے کاپی میں لکھیں، پھر یہاں لکھیں۔ Check دبا کر نمونہ دیکھیں۔') + P('[[write: %s]]' % model) + P('<strong>Check your writing:</strong> a capital letter at the start, a full stop at the end, and one word from this lesson in every sentence.')
        c += H('Speak And Record') + P('Read your writing aloud. Then open the Games tab, tap the microphone and record it for your teacher.') + UR('اپنی تحریر اونچی آواز میں پڑھیں۔ پھر گیمز میں مائیک دبا کر ریکارڈ کریں۔')
        c += s.parent('آج بچے نے انگریزی میں ایک مضمون پڑھا اور خود جملے لکھے۔ گھر میں 5 منٹ: بچے سے کہیں کہ اپنا لکھا ہوا آپ کو پڑھ کر سنائے۔ آخر میں کہیں: Well done!')
        c += s.home('Read the text to someone at home. Write your sentences again in your best handwriting.', 'یہ مضمون گھر میں کسی کو پڑھ کر سنائیں۔ اپنے جملے خوش خط دوبارہ لکھیں۔')
        return c, [s.g_mem(), s.g_sent(g[:4]), s.g_trace(s.tr()), s.g_speak('Read your own sentences: %s' % s.pat)]
    def L5(s):
        W = s.w; g = s.good()
        c = s.goal(['I know all the words of this unit: %s.' % s.words_en(), 'I can use them in sentences.', 'I can speak alone in front of my class.'], 'آج ہم پورا یونٹ دہرائیں گے۔ موضوع: %s۔ پھر ہر بچہ کلاس کے سامنے اکیلا بولے گا۔' % s.U)
        c += H('Warm Up') + P('Say the chant or the song of this unit from memory. Can you say it without looking?') + UR('اس یونٹ کا گانا یا نظم دیکھے بغیر بولیں۔')
        c += H('All The Words') + P('Cover the last column with your hand. Do you remember every word?') + UR('آخری خانہ ہاتھ سے چھپائیں۔ کیا آپ کو ہر لفظ یاد ہے؟') + s.words('Urdu')
        c += H('Unit Quiz') + P('Tap the right word.') + UR('صحیح لفظ پر ٹیپ کریں۔') + s.tap(W[:5] if len(W) > 5 else W, 3 if len(W) > 4 else 2) + P('Write the missing word.') + UR('خالی جگہ میں صحیح لفظ لکھیں۔') + s.gap(W[-3:]) + P('Put the words in the right order.') + UR('الفاظ کو صحیح ترتیب میں لکھیں۔') + s.order(g[:2])
        q, u = s.sp['W'].split(' = ')
        c += H('Story Memory') + P('Do you remember the story "%s"?' % s.story[0]) + UR('کیا آپ کو کہانی یاد ہے؟') + OL(a + ' ' + choice(o[0], o[1:]) for a, o in s.Q[:3])
        show = ' '.join(w['s'] for w in g[:3])
        c += H('Show Time') + P('Stand up and speak to your class. Say at least three sentences.') + UR('کھڑے ہو کر کلاس کے سامنے کم از کم تین جملے بولیں۔') + P('<strong>Example:</strong> Hello! %s Thank you!' % re.sub(r'^Hello! ', '', show)) + P('Write what you want to say.') + P('[[write: Hello! %s Thank you!]]' % re.sub(r'^Hello! ', '', show))
        c += s.speak()
        c += H('Self Check') + P('Read and think. Is it easy for you now?') + UR('پڑھیں اور سوچیں۔ کیا اب یہ آپ کے لیے آسان ہے؟') + UL(['I can say all the words.', 'I can make sentences with them.', 'I can tell the story.'])
        c += s.parent('بچے نے یہ یونٹ مکمل کر لیا: %s۔ گھر میں 5 منٹ: بچے سے کہیں کہ گھر والوں کے سامنے کھڑے ہو کر تین انگریزی جملے بولے۔ سب مل کر تالی بجائیں۔' % s.U)
        c += s.home('Do your Show Time again at home for your family.', 'گھر میں گھر والوں کے سامنے اپنا Show Time دوبارہ کریں۔')
        return c, [s.g_sent(g[-4:]), s.g_story(), s.g_trace(s.tr()), s.g_speak()]
STORYPIC = set('kite house cake sun rain snow boat plane train bus car rickshaw school book moon tree flower apple mango banana egg milk ball elephant lion monkey fish turtle whale butterfly parrot ant doctor park market hospital mosque village jacket umbrella hat happy sad tired scared hungry angry sleeping morning evening night gift balloon dog cat cow goat hen horse mountains money phone pizza biryani cricket football medicine teacher grandma grandpa mother father baby'.split())
CLEAR = set('tablet video-game medicine plant-trees recycle headache fever cough flag rupees price umbrella live city friend biryani cricket spicy bakery birthday party morning afternoon beach sleeping cave won played watched visited boil fry cut stressed drawing swim cycle read draw running eating cooking reading playing nurse pilot artist scientist chef engineer sweater scarf boots raincoat jungle desert ocean farm nest shop bag money school drink-water exercise fruit junk-food wash-hands art maths science wake-up brush breakfast lunch homework sleep beach'.split())
def answers(c):
    out, n = [], 0
    for h, b in re.findall(r'<h3>(.*?)</h3>(.*?)(?=<h3>|$)', c, re.S):
        A = []
        for m in re.findall(r'\[\[(.+?)\]\]', b):
            if m.startswith('write:'): continue
            A.append(next((o.strip()[1:] for o in m.split(' / ') if o.strip().startswith('*')), m.split('|')[0]))
        if A: out.append('<strong>%s:</strong> %s' % (h.split(':')[0], '; '.join('%d. %s' % (i + 1, a.rstrip('.')) for i, a in enumerate(A))))
    return H('Answers') + UL(out)
def main(level, live, out):
    L = json.load(open(os.path.join(live, 'list-%s.json' % level))); os.makedirs(out, exist_ok=True); n = 0
    for sp in specs(os.path.join(HERE, 'kids', level + '.txt')):
        ids = next(v for v in L if v[0] == sp['id']); ls = [json.load(open(os.path.join(live, '%d.json' % i))) for i in ids]; u = Unit(sp, ls)
        for i, d in enumerate(ls):
            if d['content'].strip() and not os.environ.get('REBUILD'): print('has content, left alone:', d['id'], d['title']); continue
            c, G = [u.L1, u.L2, u.L3, u.L4r if u.rd and level != 'pre-a1' else u.L4p, u.L5][i](); c = c.strip() + '\n' + answers(c)
            have = {g['game_type'] for g in d['games'] or []}; G = [g for g in G if g['game_type'] not in have and len(g.get('pairs', [1, 1, 1])) >= 3]
            for x in re.findall(r'<h[34]>(.*?)</h[34]>', c)[:-1]:
                assert not re.search('answer|key', x, re.I), (d['id'], 'hidden from students:', x)
            for m in re.findall(r'\[\[(.+?)\]\]', c):
                o = m.split(' / ')
                if len(o) > 1 and not m.startswith('write:'): assert sum(x.startswith('*') for x in o) == 1 and len({x.lstrip('*') for x in o}) == len(o), (d['id'], m)
            assert not re.search('[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B50]', c), d['id']; assert c.count('[[') == c.count(']]')
            json.dump({'lesson_id': d['id'], 'level': d['level'], 'title': d['title'], 'content': c, 'add_games': G}, open(os.path.join(out, '%d.json' % d['id']), 'w'), ensure_ascii=False, indent=1); n += 1
    print(level, n, 'lessons built')
if __name__ == '__main__': main(*sys.argv[1:4])
