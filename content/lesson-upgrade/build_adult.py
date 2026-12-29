"""Compact builder for Spoken, Business and B1 (formats A and B). One text file can hold many lessons, each starting with @id.
Same text rules as build_md.py, plus short forms:
  # Name =            keeps the live section with the same name (emojis and case do not matter);  # New Name = Old Name  also works
  > Ali: Hello        a dialogue line (speaker table with Listen buttons)
  auto: Old Name [| skip]   the old exercise with its answers from the live Answers section, made interactive (list items or "(1) ____" gaps)
  | a | b | c   table lines, the first one is the header; in a Vocabulary section a line "vocab" in race takes word = meaning from it
  @drop4 Quick check   takes an h4 part out of a kept section (write it again as fields)
  =roleplay =order =mistake =race =sort =gaps   the games; a line "auto" in race takes the words and meanings of the live tables, in mistake the Wrong / Right table
Goal, Self Check, Homework, Answers and the small instructions are added by the builder.
Run: python3 -I build_adult.py <text file> <folder with live lessons as id.json> <out folder>"""
import json, os, re, sys, html, difflib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_md import body, tcase, dialogue, answers, check_game
EMO = re.compile('[\U0001F000-\U0001FAFF\u2300-\u27BF\u2B00-\u2BFF\ufe0f\u200d]')
txt = lambda h: re.sub(r'\s+', ' ', html.unescape(re.sub('<.*?>', ' ', h))).strip()
norm = lambda t: re.sub(r'[^a-z0-9]+', ' ', html.unescape(re.sub('<.*?>', '', t)).lower()).strip()
CEFR = {'spoken': 'A2 to B1 (Spoken English)', 'b1': 'B1 (General English)', 'business': 'B1 (Business English)'}
TITLE = {'roleplay': 'Role-Play', 'order': 'Put It In Order', 'mistake': 'Find The Mistake', 'race': 'Word Race', 'sort': 'Sort It', 'gaps': 'Fill The Gaps'}
def tables(h):
    for t in re.findall(r'<table.*?</table>', h, re.S): yield [[txt(EMO.sub('', c)) for c in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>', r, re.S)] for r in re.findall(r'<tr.*?</tr>', t, re.S)]
def auto_race(old):
    W = {}
    for T in tables(old):
        H = [c.lower() for c in T[0]]; m = next((i for i, c in enumerate(H) if 'meaning' in c and 'meanings' not in c), None)
        if m:
            for r in T[1:]:
                if len(r) > m: W.setdefault(r[m - 1], r[m])
        elif len(H) == 2 and 'meanings' in H[1]:
            for r in T[1:]:
                for a, b in re.findall(r'([\w -]+?) \((.+?)\)', r[1]): W.setdefault(a.strip(' ,'), b)
    for x in re.findall(r'<(?:p|li)>(.*?)</(?:p|li)>', old, re.S):
        x = txt(x); x = x[10:] if x.startswith('Meanings: ') else x
        for y in x.split('; '):
            m = re.match(r'^([A-Za-z’\' .-]{3,30}?)(?: \(.*?\))? = ([^.]{4,75})', y)
            if m and '+' not in y and '…' not in m.group(1): W.setdefault(m.group(1).strip(), m.group(2).strip(' .'))
    out = {}
    for a, b in W.items():
        a = a.strip(' .?!'); b = re.sub(r'\s*=\s*', ' is ', b).strip()
        if 2 <= len(a) <= 32 and 3 <= len(b) <= 80 and a.lower() not in {k.lower() for k in out} and b.lower() not in {v.lower() for v in out.values()} and '...' not in a: out[a] = b
    return ['%s = %s' % x for x in out.items()][:16]
def auto_mistake(old):
    out = []
    for T in tables(old):
        H = [norm(c) for c in T[0]]
        if 'wrong' not in H[0]: continue
        for r in T[1:]:
            if len(r) < 3: continue
            a = r[0].split(' / ')[0].split(' or ')[0]; b = re.split(r' / | or (?=[A-Z])|\. or ', r[1])[0].strip()
            if a[-1:] == b[-1:] and a[-1:] in '.?!': a, b, end = a[:-1], b[:-1], a[-1]
            else: end = ''
            x, y = a.split(), b.split(); s = 0
            while s < min(len(x), len(y)) and x[s] == y[s]: s += 1
            e = 0
            while e < min(len(x), len(y)) - s and x[-1 - e] == y[-1 - e]: e += 1
            if s >= len(x) - e or s >= len(y) - e:
                if s > 0: s -= 1
                elif e > 0: e -= 1
            p, q = ' '.join(x[s:len(x) - e]), ' '.join(y[s:len(y) - e])
            if p and q and p != q and len(p.split()) <= 6 and len(q.split()) <= 6 and '*' not in a: out.append('%s = %s | %s' % (' '.join(x[:s] + ['*' + p + '*'] + x[len(x) - e:]).strip() + end, q, r[2].replace(' | ', ' ')))
    return out
def alts(a):
    a = re.sub(r'^\(?[a-d]\) ', '', EMO.sub('', a).strip()); m = re.match(r'(?:answers? (?:will )?var(?:y|ies)|sample answers?|example|for example|sample)[^A-Z]*(.+)$', a, re.I)
    if m: return 'write: ' + m.group(1)
    main = re.sub(r'\s*\((?:or|also correct|also|you can also say)[:,]?\s*(.+?)\)', lambda k: '|' + k.group(1), a); main = re.sub(r'\s*\([^)]*\)', '', main)
    return '|'.join(x.strip() for x in re.sub(r'(?<=[.?!]) / (?=[A-Z])', '|', main).split('|') if x.strip() and '...' not in x)
def auto(old, ans, where, skip=0):
    if re.search(r'\(\d+\)\s*[_…]{2,}', txt(old)):
        flat = txt(ans); L = [txt(x) for x in re.findall(r'<li>(.*?)</li>', ans, re.S)][skip:]
        inline = dict(re.findall(r'(?:^|[ :,(])(\d+)[.)]? =? ?([a-zA-Z][a-zA-Z’\' /-]*?)(?=[,.;(]| \(| /|$)', flat)) if len(L) < 3 else {}
        def g(m): n = int(m.group(1)); a = inline.get(str(n)) or (L[n - 1] if n <= len(L) else None); assert a, (where, n, L, flat[:200]); return '[[' + alts(a).replace(' / ', '|') + ']]'
        return re.sub(r'\((\d+)\)\s*[_…]{2,}', g, EMO.sub('', old))
    items = re.findall(r'<li>(.*?)</li>', old, re.S); L = [txt(x) for x in re.findall(r'<li>(.*?)</li>', ans, re.S)][skip:]
    assert items and len(L) >= len(items), (where, len(items), len(L))
    intro = EMO.sub('', old.split('<ol')[0].split('<ul')[0])
    return intro + '<ol>' + ''.join('<li>%s<br>[[%s]]</li>' % (EMO.sub('', i).strip(), alts(a)) for i, a in zip(items, L)) + '</ol>'
def split_gaps(L, where):
    # the plugin needs two or more text blocks: cut the text where the gaps are shared best
    ex = [x for x in L if x.startswith('extra:')]; body_ = [x for x in L if not x.startswith('extra:')]; c = lambda X: len(re.findall(r'\[\[', ' '.join(X)))
    if len(body_) < 3: body_ = [s for x in body_ for s in re.split(r'(?<=[.!?]) (?=[A-Z\[])', x)]; sep = ' '
    else: sep = '\n'
    i = min(range(1, len(body_)), key=lambda i: abs(c(body_[:i]) - c(body_[i:]))); assert c(body_[:i]) and c(body_[i:]) and c(body_) >= 5, (where, 'gaps')
    return [sep.join(body_[:i]), '', sep.join(body_[i:]), ''] + ex
def mktable(T): return '<table><tr>' + ''.join('<th>%s</th>' % c for c in T[0]) + '</tr>' + ''.join('<tr>' + ''.join('<td>%s</td>' % c for c in r) + '</tr>' for r in T[1:]) + '</table>\n'
def build(raw, live, out):
    vocab = []; meta, can, secs, games, cur = {}, [], [], [], None
    for l in raw.split('\n'):
        if l.startswith('@can'): cur = can
        elif l.startswith('@'): k, v = l[1:].split(' ', 1); meta[k] = v.strip()
        elif re.match(r'^=(roleplay|order|mistake|race|sort|gaps)\b', l): t, _, n = l[1:].partition(' '); games.append([t, n.strip() or TITLE[t], []]); cur = games[-1][2]
        elif l.startswith('# '): n, s, o = l[2:].partition(' ='); secs.append([n.strip(), (o.strip() or n.strip()) if s else '', []]); cur = secs[-1][2]
        elif cur is not None: cur.append(l)
    ID = meta['id']; old = json.load(open('%s/%s.json' % (live, ID))); can = [c.strip() for c in can if c.strip()]; assert len(can) >= 3, ID
    lev = 'business' if 'business' in old['level'] else old['level']; P = {}
    for a, b in re.findall(r'<h3>(.*?)</h3>(.*?)(?=<h3>|$)', old['content'], re.S): P[norm(a)] = b.strip()
    for x in [y for y in meta.get('drop4', '').split(' ; ') if y]:  # an h4 part that is written again as interactive fields
        n0 = sum(len(v) for v in P.values())
        for k in P:
            if k != 'answers': P[k] = re.sub(r'<h4>[^<]*' + re.escape(x) + r'[^<]*</h4>.*?(?=<h4>|$)', '', P[k], flags=re.S | re.I)
        assert sum(len(v) for v in P.values()) < n0, (ID, 'drop4', x)
    ans = P.get('answers', ''); used = {'goal', 'answers'}; seen = {}
    if not any(s[0].startswith('Homework') for s in secs): secs.append(['Homework', 'homework idea' if 'homework idea' in P else 'homework', []])
    clist = '<ul>' + ''.join('<li>%s</li>' % c for c in can) + '</ul>'; html_, al = ['<h3>Goal</h3>\n<p><strong>CEFR level: %s.</strong> After this lesson you can say:</p>\n%s' % (meta.get('cefr', CEFR[lev]), clist)], ''
    for n, o, b in secs:
        h = ''
        if o:
            k = norm(o); assert k in P, (ID, 'no section', o, list(P)); used.add(k)
            h = re.sub(r'(<h4>)(.*?)(</h4>)', lambda m: m.group(1) + tcase(m.group(2).strip()) + m.group(3), dialogue(EMO.sub('', P[k]))) + '\n'
            h = re.sub(r'<(t[dh]|li|p|h4)>\s+', r'<\1>', h)
        L, dlg, buf, tbl = [], [], [], []
        def flush():
            nonlocal buf
            r = body(buf) if any(x.strip() for x in buf) else ''; buf = []; return r + '\n' if r else ''
        for l in b:
            if dlg and not l.startswith('> '): h += '<table><tr><th>Speaker</th><th>Line</th></tr>' + ''.join('<tr><td>%s</td><td>%s</td></tr>' % tuple(x) for x in dlg) + '</table>\n'; dlg = []
            if tbl and not l.startswith('| '): h += mktable(tbl); tbl = []
            if l.startswith('| '):
                if not tbl: h += flush()
                tbl.append([x.strip() for x in l[2:].split(' | ')]); assert len(tbl[-1]) == len(tbl[0]), (ID, l); vocab += [tbl[-1]] if len(tbl) > 1 and n.startswith(('Vocabulary', 'New Words')) else []
            elif l.startswith('> '):
                if not dlg: h += flush() + '<p>Listen to the conversation. Use Listen or Listen Slowly.</p>\n'
                dlg.append(l[2:].split(': ', 1)); assert len(dlg[-1]) == 2, (ID, l)
            elif l.startswith('auto: '):
                if len(buf) > 1 and '<p>' + buf[-1].strip() + '</p>' in P.get(norm(l[6:].split(' | ')[0]), ''): buf.pop()
                h += flush(); q, _, sk = l[6:].partition(' | '); k = norm(q); assert k in P, (ID, q, list(P)); used.add(k); h += auto(P[k], ans, (ID, q), int(sk or 0)) + '\n'
            else:
                if l.startswith('1. ') and '[[*' in l and '## ' not in ''.join(buf[-2:]) and n.split(':')[0] in ('Pronunciation', 'Listening', 'Reading', 'Sound Focus') or (l.startswith('1. ') and '[[*' in l and n.startswith(('Pronunciation', 'Listening', 'Reading')) and not (buf and buf[-1].startswith('## '))):
                    buf.append('Choose the right answer.')
                buf.append(l)
        assert not dlg and not tbl, (ID, 'blank line after dialogue or table')
        h += flush(); assert txt(h), (ID, n)
        if n.startswith('Homework'):
            html_.append('<h3>Self Check</h3>\n<p>Read each sentence. Can you do it? Ask your teacher to help with anything you are not sure about.</p>\n' + clist); h += '<p>Then play all the games for this lesson. Your best marks go to your report.</p>'
        html_.append('<h3>%s</h3>\n%s' % (tcase(n), h.strip())); al += answers(n, h)
    skip = {norm(x) for x in meta.get('replaced', '').split(' ; ')}
    left = [k for k in P if k not in used and k not in skip and txt(P[k])]; assert not left, (ID, 'old sections not kept:', left)
    keep = [x for x in meta.get('keepanswers', '').split(' ; ') if x]
    html_.append('<h3>Answers</h3>\n<ul>' + al + '</ul>' + ('\n<h4>More Answers</h4>\n' + EMO.sub('', ans) if meta.get('oldanswers') == 'keep' else '')); c = '\n\n'.join(html_)
    heads = re.findall(r'<h3>(.*?)</h3>', c)
    for x in re.findall(r'<h[34]>(.*?)</h[34]>', c.split('<h3>Answers</h3>')[0]): assert not re.search(r'answer|\bkey\b' if lev == 'business' else 'answer|key', x, re.I), (ID, 'hidden:', x)
    need = ['Pronunciation', 'Listening', 'Reading', 'Practice', 'Speaking Task', 'Writing', 'Real Life Tip'] if lev != 'business' else ['Lead In', 'Useful Phrases', 'Listening', 'Reading', 'Grammar In Context', 'Practice', 'Case Study', 'Writing', 'Professional Tip']
    for x in need: assert any(h.startswith(x) for h in heads), (ID, 'missing', x, heads)
    assert len(set(heads)) == len(heads), (ID, heads); assert not EMO.search(c.replace('→', '')), (ID, EMO.findall(c))
    for m in re.findall(r'\[\[(.+?)\]\]', c):
        if not m.startswith('write:') and ' / ' in m: o = [x.strip() for x in m.split(' / ')]; assert sum(x.startswith('*') for x in o) == 1 and len({x.lstrip('*').lower() for x in o}) == len(o), (ID, m)
        elif not m.startswith('write:'): assert '*' not in m, (ID, m)
    G = []
    for t, name, b in games:
        L = [x for x in b if x.strip()]
        if t == 'gaps': b = split_gaps(L, ID)
        if t == 'race' and 'vocab' in L: L.remove('vocab'); b = L = (L + ['%s = %s' % (r[0], r[1]) for r in vocab])[:14]
        if t in ('race', 'mistake') and 'auto' in L:
            A = auto_race(old['content']) if t == 'race' else auto_mistake(old['content']); L.remove('auto'); have = {x.split(' = ')[0].lower() for x in L}
            b = (L + [x for x in A if x.split(' = ')[0].lower() not in have])[:14 if t == 'race' else 10]
        a = '\n'.join(b).strip(); check_game(t, a, (ID, name)) if t != 'gaps' else None; G.append({'title': old['title'] + ' – ' + name, 'activity': 'type: %s\n\n%s\n' % (t, a)})
    assert len(G) >= (6 if lev == 'business' else 5), (ID, len(G)); assert len({g['title'] for g in G}) == len(G)
    os.makedirs(out, exist_ok=True)
    json.dump({'lesson_id': int(ID), 'level': old['level'], 'topic': old['topic'], 'title': old['title'], 'content': c, 'games': G}, open('%s/%s.json' % (out, ID), 'w'), ensure_ascii=False, indent=1)
    print(ID, len(c), 'chars', c.count('[['), 'practice', len(G), 'games')
if __name__ == '__main__':
    raw = open(sys.argv[1], encoding='utf8').read(); bad = 0
    for part in re.split(r'(?m)^(?=@id )', raw):
        if part.strip().startswith('@id'):
            try: build(part, sys.argv[2], sys.argv[3])
            except AssertionError as e: bad += 1; print('  ERROR', str(e)[:600])
    print('errors:', bad)
