"""Builds NEW lessons (not upgrades) from a text file. Same text rules as lesson-upgrade/build_adult.py, but there is no live old version.
  @title / @topic / @can, then "# Section", games (=roleplay =order =mistake =race =sort =gaps) and =quiz
  quiz line: question | right | wrong | wrong     or   I ___ here. = am
Headings are kept as they are written (normal English title rules); the builder stops if a small word in the middle has a capital.
Run: python3 -I build_new.py <text file> <level> <out folder>"""
import json, os, re, sys, hashlib
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 'lesson-upgrade'))
import build_md, build_adult as A
build_md.tcase = lambda t: t
body, answers, check_game = build_md.body, build_md.answers, build_md.check_game
CEFR = {'business-starter': 'A2 (Business English: Starter)', 'business': 'B1 (Business English: Intermediate)', 'business-advanced': 'B2 (Business English: Advanced)', 'basic': 'A1 to A2 (Basic English)', 'spoken': 'A2 to B1 (Spoken English)', 'b1': 'B1 (General English)', 'b2': 'B2 (General English)', 'c1': 'C1 (Advanced English)', 'ielts': 'B2 to C1 (IELTS Preparation)'}
NEED = {'b': ['Lead In', 'Vocabulary', 'Useful Phrases', 'Model', 'Listening', 'Reading', 'Grammar in Context', 'Practice', 'Case Study', 'Writing', 'Professional Tip', 'Homework'],
        'a': ['Warm Up', 'New Words', 'Pronunciation', 'Dialogue', 'Listening', 'Reading', 'Practice', 'Speaking Task', 'Writing', 'Real Life Tip', 'Homework']}
SMALL = 'a an the and but or to of in on at for with from by'.split()
def title_ok(t):
    for part in re.split(r'[:?!] ', t):
        W = re.findall(r"[A-Za-z’'-]+", part)
        for i, w in enumerate(W):
            if 0 < i < len(W) - 1 and w.lower() in SMALL: assert w.islower() or (w in ('On',) and W[i - 1] in ('Working', 'Hold')), ('small word', w, t)
            elif w.lower() not in ('ing',): assert w[0].isupper() or w.startswith('-'), ('capital', w, t)
pn = lambda s: re.sub(r'[ .!?,;:]+$', '', s.lower().strip())  # the plugin compares like this: no capitals, no end mark
def options_ok(h, where):
    for m in re.findall(r'\[\[(.+?)\]\]', h):
        if m.startswith('write:'): continue
        if ' / ' in m: o = [x.strip() for x in m.split(' / ')]; assert sum(x.startswith('*') for x in o) == 1 and len({pn(x.lstrip('*')) for x in o}) == len(o), (where, m)
        else: assert '*' not in m, (where, m)
def quiz(L, where):
    out, seen = [], set()
    for l in L:
        if ' | ' in l:
            q, *o = [x.strip() for x in l.split(' | ')]; assert len(o) >= 3 and len(set(o)) == len(o) and ' = ' not in l, (where, l)
            k = int(hashlib.md5(q.encode()).hexdigest(), 16) % len(o); w = ['- ' + x for x in o[1:]]; w.insert(k, '* ' + o[0]); out.append('\n'.join([q] + w))
        else: assert l.count('=') == 1 and '___' in l.split(' = ')[0], (where, l); q = l; out.append(l)
        assert q not in seen, (where, q); seen.add(q)
    assert len(out) >= 8, (where, 'quiz'); return '\n\n'.join(out) + '\n'
def build(raw, level, out):
    meta, can, secs, games, qz, cur = {}, [], [], [], [], None
    for l in raw.rstrip().split('\n'):
        if l.startswith('@can'): cur = can
        elif l.startswith('@'): k, v = l[1:].split(' ', 1); meta[k] = v.strip()
        elif l.startswith('=quiz'): cur = qz
        elif re.match(r'^=(roleplay|order|mistake|race|sort|gaps)\b', l): t, _, n = l[1:].partition(' '); games.append([t, n.strip() or A.TITLE[t].replace(' The ', ' the ').replace(' In ', ' in '), []]); cur = games[-1][2]
        elif l.startswith('# '): secs.append([l[2:].strip(), []]); cur = secs[-1][1]
        elif cur is not None: cur.append(l)
    T = meta['title']; can = [c for c in can if c.strip()]; assert 3 <= len(can) <= 4, T; title_ok(T)
    clist = '<ul>' + ''.join('<li>%s</li>' % c for c in can) + '</ul>'; vocab, H_, al = [], ['<h3>Goal</h3>\n<p><strong>CEFR level: %s.</strong> After this lesson you can say:</p>\n%s' % (CEFR[level], clist)], ''
    for n, b in secs:
        title_ok(n); h, dlg, buf, tbl = '', [], [], []
        def flush():
            nonlocal buf
            r = body(buf) if any(x.strip() for x in buf) else ''; buf = []; return r + '\n' if r else ''
        for l in b + ['']:
            if dlg and not l.startswith('> '): h += '<table><tr><th>Speaker</th><th>Line</th></tr>' + ''.join('<tr><td>%s</td><td>%s</td></tr>' % tuple(x) for x in dlg) + '</table>\n'; dlg = []
            if tbl and not l.startswith('| '): h += A.mktable(tbl); tbl = []
            if l.startswith('| '):
                if not tbl: h += flush()
                tbl.append([x.strip() for x in l[2:].split(' | ')]); assert len(tbl[-1]) == len(tbl[0]), (T, l)
                if len(tbl) > 1 and n.startswith(('Vocabulary', 'New Words')): vocab.append(tbl[-1])
            elif l.startswith('> '):
                if not dlg: h += flush() + '<p>Listen to the conversation. Use Listen or Listen Slowly.</p>\n'
                dlg.append(l[2:].split(': ', 1)); assert len(dlg[-1]) == 2, (T, l)
            else:
                if l.startswith('## '): title_ok(re.sub(r'"', '', l[3:]))
                if l.startswith('1. ') and '[[*' in l and n.startswith(('Pronunciation', 'Listening', 'Reading')): buf.append('Choose the right answer.')
                buf.append(l)
        h = (h + flush()).strip(); assert A.txt(h), (T, n)
        if n == 'Homework':
            H_.append('<h3>Self Check</h3>\n<p>Read each sentence. Can you do it? Ask your teacher to help with anything you are not sure about.</p>\n' + clist); h += '\n<p>Then play all the games for this lesson. Your best marks go to your report.</p>'
        options_ok(h, (T, n)); H_.append('<h3>%s</h3>\n%s' % (n, h)); al += answers(n, h)
    for w, a, b in re.findall(r'\((\d+) to (\d+) words\)[^\[]*\[\[write: (.+?)\]\]', raw): assert int(w) <= len(b.split()) <= int(a), (T, 'model has', len(b.split()), 'words, the task says', w, a)
    c = '\n\n'.join(H_); heads = re.findall(r'<h3>(.*?)</h3>', c); assert len(set(heads)) == len(heads), (T, heads)
    for x in NEED['b' if level.startswith('business') else 'a']: assert any(y.startswith(x) for y in heads), (T, 'missing', x)
    for x in re.findall(r'<h[34]>(.*?)</h[34]>', c): assert not re.search(r'answer|\bkey\b', x, re.I), (T, 'hidden heading', x)
    c += '\n\n<h3>Answers</h3>\n<ul>' + al + '</ul>'
    w = {x.strip().lower() for x in re.findall(r'\[\[write: (.+?)\]\]', c)}; rd = re.search(r'<h3>Reading.*?(?=<h3>)', c, re.S).group(0); assert 90 <= len(A.txt(re.sub(r'<ol>.*', '', rd, flags=re.S)).split()) <= (420 if level in ('b2', 'c1', 'ielts', 'business-advanced') else 230), (T, 'reading length')
    G = [{'kind': 'quiz', 'title': T + ' – Quiz', 'activity': quiz([x.strip() for x in qz if x.strip()], T)}]
    for t, name, b in games:
        L = [x for x in b if x.strip()]; title_ok(name)
        if t == 'gaps': b = A.split_gaps(L, T)
        if t == 'race' and 'vocab' in L: b = L = [x for x in L if x != 'vocab'] + ['%s = %s' % (r[0], r[1]) for r in vocab]
        a = '\n'.join(b).strip(); check_game(t, a, (T, name)) if t != 'gaps' else None
        if t == 'gaps':
            ex = [x.strip() for l in L if l.startswith('extra:') for x in l[6:].split(',')]; g = re.findall(r'\[\[(.+?)\]\]', a); assert not {x.lower() for x in g} & {x.lower() for x in ex}, (T, 'extra is an answer')
        G.append({'kind': 'game', 'title': T + ' – ' + name, 'activity': 'type: %s\n\n%s\n' % (t, a)})
    assert len(G) >= 6 and len({g['title'] for g in G}) == len(G), T
    everything = c + json.dumps(G, ensure_ascii=False); assert not A.EMO.search(everything), (T, A.EMO.findall(everything))
    slug = re.sub(r'[^a-z0-9]+', '-', T.lower()).strip('-'); os.makedirs(out, exist_ok=True)
    json.dump({'level': level, 'topic': meta['topic'], 'title': T, 'description': 'After this lesson you can say: ' + ' '.join(can), 'content': c, 'games': G}, open('%s/%s.json' % (out, slug), 'w'), ensure_ascii=False, indent=1)
    print('ok', len(c), 'chars', c.count('[['), 'questions', len(G), 'activities |', T); return T
if __name__ == '__main__':
    bad = 0
    for part in re.split(r'(?m)^(?=@title )', open(sys.argv[1], encoding='utf8').read()):
        if part.startswith('@title'):
            try: build(part, sys.argv[2], sys.argv[3])
            except AssertionError as e: bad += 1; print('  ERROR', str(e)[:400])
    print('errors:', bad)
