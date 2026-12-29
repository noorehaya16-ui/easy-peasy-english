"""Builds the 49 Phonics lessons (LESSON-RULES.md section 8C + Phonics Extra Rules) from kids/phonics.txt and the live lessons.
Words, sound games, tracing and the teacher plan stay; the lesson gets content and three more games.
Run: python3 -I build_phonics.py <folder with live lessons as id.json> <out folder>"""
import json, os, re, sys, html, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_kids as K
from build_kids import P, UR, H, OL, UL, TB, choice
SRC = open(os.path.join(K.PL, '../includes/phonics.php'), encoding='utf8').read()
E = {w: e for w, e in re.findall(r"'([a-z-]+)' => (?:array\( )?'([^' a-z0-9]+|[0-9]\ufe0f\u20e3)'", SRC)}
def pic(w, n=84):
    e = E.get(w, ''); h = '-'.join('%x' % ord(c) for c in e if c != '\ufe0f')
    return '<img src="/wp-content/plugins/easy-peasy-lms/assets/pics/%s.webp" alt="%s" width="%d" height="%d" loading="lazy">' % (h, 'picture' if n == 64 else w, n, n) if e and os.path.exists(K.PL + 'pics/' + h + '.webp') else ''
def hl(w, g):
    a = sorted(g.split(), key=len, reverse=True)
    if g == 'c k': a = ['ck', 'c', 'k']
    m = re.search('|'.join(a), w); return w if not m else w[:m.start()] + '<strong>' + m.group(0) + '</strong>' + w[m.end():]
# words that hold the same sound with other letters: never the wrong option in "Which word has the sound"
SAME = {'c k': 'six fox box ox taxi queen axe', 's': 'juice six fox box ox taxi axe', 'z': 'nose cheese fries', 'j': 'orange', 'w': 'queen', 'u': 'mother', 'ng': 'ink', 'o': 'watch', 'or': 'ball door', 'ai': 'grapes',
        'oa': 'yellow yo-yo nose zero robot volcano envelope', 'ie': 'kite nine violin lion tiger', 'ee': 'seal leaf zebra pizza zero queen', 'oo': 'blue statue juice', 'ue': 'moon spoon food boot juice', 'e': '', 'i': '', 'ar': 'father', 'er': ''}
def main(live, out):
    os.makedirs(out, exist_ok=True); allw = {}; S = []
    for l in open(os.path.join(K.HERE, 'kids/phonics.txt'), encoding='utf8'):
        if l.strip() and l[0] != '#': S.append([x.strip() for x in l.split('|')])
    for s in S: assert len(s) == 5, s; d = json.load(open('%s/%s.json' % (live, s[0]))); s.append(d); allw[s[0]] = [w['word'] for w in d['words']]
    for i, say, ur, rhyme, sent, d in S:
        r = random.Random(int(i)); W = allw[i]; rv = say == 'review'; G = {g['game_type']: g for g in d['games']}
        lines = rhyme.split(' / '); assert len(lines) == 4, i
        if not rv:
            g = re.search('“(.+?)”', d['title']).group(1); L = g.split(); T = ' or '.join(L); nxt = [w for k, v in allw.items() for w in v if k != i and not any(x in w for x in L) and w not in W and pic(w)]
            c = H('Goal').lstrip() + P('<strong>CEFR level: Pre A1 (Phonics).</strong>') + UL(['I can hear and say the sound "%s".' % g, 'I can find the sound in words: %s.' % ', '.join(W), 'I can write the letters.']) + UR('آج ہم ایک نئی آواز سیکھیں گے، اس کے الفاظ بولیں گے اور حروف لکھیں گے۔')
            c += H('Warm Up') + P(''.join(pic(w) for w in W)) + P('What can you see? Say the words you know. Your teacher helps you.') + UR('آپ کو کیا نظر آ رہا ہے؟ جو الفاظ آتے ہیں وہ بولیں۔ ٹیچر آپ کی مدد کریں گے۔')
            c += H('The New Sound') + P('<strong>%s</strong>' % g) + P(say) + UR(ur) + P('Open the Games tab and play the Sound Show. Say the sound three times.') + UR('گیمز میں Sound Show چلائیں اور آواز تین بار بولیں۔')
        else:
            g = d['title'].split(': ')[1].split(' +')[0]; T = g
            c = H('Goal').lstrip() + P('<strong>CEFR level: Pre A1 (Phonics).</strong>') + UL(['I know these sounds: %s.' % ', '.join(g.split()), 'I can join sounds and read a word.', 'I can write the words.']) + UR('آج ہم پچھلی تمام آوازیں دہرائیں گے، آوازیں ملا کر لفظ پڑھیں گے اور لکھیں گے۔')
            c += H('Warm Up') + P('Sound race! Say these sounds fast: <strong>%s</strong>' % ' &nbsp; '.join(g.split())) + UR('آوازوں کی دوڑ! یہ آوازیں جلدی جلدی بولیں۔')
        rows = [[pic(w), hl(w, g) if not rv else '<strong>%s</strong>' % w] + ([' + '.join(p['g'] for p in next(q for q in G['blend_it']['questions'] if q['word'] == w)['parts'])] if rv else []) for w in W]
        c += H('New Words' if not rv else 'Join The Sounds') + P('Say each word slowly. Then say it fast.' if not rv else 'Say each sound. Then join the sounds and say the word.') + UR('ہر لفظ پہلے آہستہ، پھر تیز بولیں۔' if not rv else 'ہر آواز الگ بولیں۔ پھر آوازیں ملا کر پورا لفظ بولیں۔') + TB(['Picture', 'Word'] + (['Sounds'] if rv else []), rows)
        c += H('Listen And Sing: ' + ('Sound Rhyme' if not rv else 'All The Sounds Rhyme')) + P('Tap Listen. Clap your hands and say it with your teacher.') + UR('Listen دبائیں۔ تالی بجائیں اور ٹیچر کے ساتھ بولیں۔') + P('<br>\n'.join(lines))
        c += H('Practice')
        if not rv:
            q = []
            for k, w in enumerate([w for w in W if pic(w)] * (2 if len(W) < 3 else 1)):
                o = r.sample(nxt, 2); q.append(pic(w, 64) + ' What is this? ' + choice(w, o))
            c += P('Look at the picture. Tap the word.') + UR('تصویر دیکھیں اور لفظ پر ٹیپ کریں۔') + OL(q)
            qs = []
            for w in W: o = r.choice([x for x in nxt if x not in SAME.get(g, '').split()]); qs.append('Which word has the sound "%s"? ' % g + choice(w, [o]))
            c += P('Listen to your teacher say the two words. Tap the word with the new sound.') + UR('ٹیچر سے دونوں لفظ سنیں۔ جس میں نئی آواز ہو اس پر ٹیپ کریں۔') + OL(qs)
            c += P('Look at the word. Write the missing letters.') + UR('لفظ دیکھیں اور چھوٹے ہوئے حروف لکھیں۔')
            miss = []
            for w in W:
                m = re.search('|'.join(sorted((['ck', 'c', 'k'] if g == 'c k' else L), key=len, reverse=True)), w); miss.append('%s: %s[[%s]]%s' % (w, w[:m.start()], m.group(0), w[m.end():]))
            c += OL(miss)
        else:
            c += P('Read the word. Tap the right sounds.') + UR('لفظ پڑھیں اور صحیح آوازوں پر ٹیپ کریں۔')
            sp = {w: ' + '.join(p['g'] for p in q['parts']) for w in W for q in G['blend_it']['questions'] if q['word'] == w}
            c += OL((pic(w, 64) + ' <strong>%s</strong> ' % w + choice(sp[w], [sp[W[(k + 1) % len(W)]], sp[W[(k + 2) % len(W)]]])).strip() for k, w in enumerate(W))
            c += P('Look at the picture and the sounds. Write the word.') + UR('تصویر اور آوازیں دیکھیں۔ لفظ لکھیں۔') + OL((pic(w, 64) + ' %s = [[%s]]' % (sp[w], w)).strip() for w in W)
        c += H('Read The Sentence') + P('Read it slowly with your finger. Then read it fast.') + UR('انگلی رکھ کر آہستہ پڑھیں۔ پھر تیز پڑھیں۔') + P('<strong>%s</strong>' % sent)
        t = sent.split(); o = t[:]
        while o == t: r.shuffle(o)
        c += P('Put the words in the right order.') + UR('الفاظ کو صحیح ترتیب میں لکھیں۔') + P(' / '.join(o) + '<br>[[%s|%s]]' % (sent, sent.rstrip('.')))
        c += H('Trace And Write') + P('Open the Games tab and trace the letters with your finger. Then write the words in your notebook and here.') + UR('گیمز میں انگلی سے حروف لکھیں۔ پھر الفاظ کاپی میں اور یہاں لکھیں۔') + P('<strong>%s</strong>' % ', '.join(W)) + P('[[write: %s]]' % ', '.join(W))
        c += H('Speak And Record') + P('Say the sentence. Then open the Games tab, tap the microphone and record it for your teacher.') + UR('جملہ بولیں۔ پھر گیمز میں مائیک دبا کر ریکارڈ کریں تاکہ ٹیچر سن سکیں۔') + P('<strong>%s</strong>' % sent)
        c += H('Parent Corner') + UR('والدین کے لیے: ' + ('آج بچے نے ایک نئی آواز سیکھی۔ گھر میں 5 منٹ: بچے سے الفاظ بلوائیں: %s۔ حرف کا نام نہیں، آواز بلوائیں۔' % ', '.join(W) if not rv else 'آج بچے نے آوازیں ملا کر لفظ پڑھنا سیکھا۔ گھر میں 5 منٹ: ایک لفظ کی آوازیں آہستہ آہستہ بولیں اور بچہ پورا لفظ بتائے۔'))
        c += H('Homework') + P('%s Then play all the games for this lesson.' % ('Find 2 things with this sound at home. Draw them.' if not rv else 'Write the 6 words and draw a small picture for each.')) + UR('%s پھر اس سبق کی تمام گیمز کھیلیں۔' % ('گھر میں اس آواز والی 2 چیزیں ڈھونڈیں اور ان کی تصویر بنائیں۔' if not rv else '6 الفاظ لکھیں اور ہر ایک کی چھوٹی سی تصویر بنائیں۔'))
        c = c.strip() + '\n' + K.answers(c)
        for x in re.findall(r'<h3>(.*?)</h3>', c)[:-1]: assert not re.search('answer|key', x, re.I)
        for m in re.findall(r'\[\[(.+?)\]\]', c):
            z = m.split(' / ')
            if len(z) > 1 and not m.startswith('write:'): assert len({x.lstrip('*') for x in z}) == len(z), (i, m)
        mem = [w for w in W if E.get(w)]
        add = [{'game_type': 'sentence_builder', 'title': 'Build The Sentence', 'instructions': 'Listen, then put the words in the right order.', 'sentences': [{'audio_text': sent, 'answer_words': t}]},
               {'game_type': 'speak_and_record', 'title': 'Say It', 'instructions': 'Tap the microphone and say the sentence. Your teacher will listen.', 'prompts': [sent]}]
        mm = G.get('memory_match'); 
        if not mm and len(mem) >= 3: add.insert(0, {'game_type': 'memory_match', 'title': 'Memory Match', 'instructions': 'Turn over two cards. Find the picture and the word that match.', 'pairs': [{'emoji': E[w], 'word': w, 'say': w} for w in mem]})
        json.dump({'lesson_id': int(i), 'level': 'phonics', 'title': d['title'], 'content': c, 'add_games': add}, open('%s/%s.json' % (out, i), 'w'), ensure_ascii=False, indent=1)
    print(len(S), 'phonics lessons built', [w for v in allw.values() for w in v if not pic(w)])
if __name__ == '__main__': main(*sys.argv[1:3])
