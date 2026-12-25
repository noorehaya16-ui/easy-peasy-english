"""Builds upgraded lessons (LESSON-RULES.md section 8, format A) from short text files.
A file holds one lesson:  @id 760 / @level basic / @cefr A1, then sections.
  # Heading               a new section (lines: "- " list, "1. " numbered, "| a | b" table, "## " small heading, plain = paragraph, **bold**)
  # Heading = Old Name    the section "Old Name" of the live lesson is kept here (new lines may follow it)
  === Role-Play | roleplay   a game (title ending | type) with its lines
Goal and Self Check come from the "I can" lines under @can. Answers are made from the [[...]] in the practice, so they always match.
Run: python3 -I build_md.py <folder> <folder with the live lessons as id.json>   -> writes <folder>/<id>.json. Nothing is sent to the site."""
import json, os, re, sys, glob, html

def inline(t): return re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
def tcase(t): return re.sub(r"(^|[\s(\"“-])([a-z])", lambda m: m.group(1) + m.group(2).upper(), t)
def variants(m):
    b = m.group(1)
    if b.startswith('write:') or '*' in b[:1] or ' / *' in b: return m.group(0)
    out = []
    for a in b.split('|'):
        for v in (a.strip(), a.strip().rstrip('.?!')):
            if v and v not in out: out.append(v)
    return '[[' + '|'.join(out) + ']]'
def body(lines):
    h, mode, rows = [], '', []
    def close():
        nonlocal mode, rows
        if mode == 'table': h.append('<table>' + ''.join('<tr>' + ''.join('<%s>%s</%s>' % (('th' if i == 0 else 'td'), inline(c), ('th' if i == 0 else 'td')) for c in r) + '</tr>' for i, r in enumerate(rows)) + '</table>')
        elif mode: h.append('<%s>%s</%s>' % (mode, ''.join('<li>%s</li>' % inline(r) for r in rows), mode))
        mode, rows = '', []
    for l in lines:
        l = l.strip()
        if not l: close(); continue
        k = 'ul' if l.startswith('- ') else 'ol' if re.match(r'\d+\. ', l) else 'table' if l.startswith('| ') else ''
        if k != mode or not k: close()
        if k == 'ul': mode = k; rows.append(l[2:])
        elif k == 'ol': mode = k; rows.append(l.split('. ', 1)[1])
        elif k == 'table': mode = k; rows.append([c.strip() for c in l[2:].split(' | ')])
        elif l.startswith('## '): h.append('<h4>%s</h4>' % inline(tcase(l[3:])))
        else: h.append('<p>%s</p>' % inline(l))
    close(); return re.sub(r'\[\[(.+?)\]\]', variants, '\n'.join(h))
def dialogue(c):
    """<p><strong>Ali:</strong> Hello</p> lines become the speaker table that the Listen buttons read"""
    p = re.compile(r'(?:<p><strong>([^<:]+):</strong>\s*(.+?)</p>\s*){3,}', re.S)
    def t(m): return '<table><tr><th>Speaker</th><th>Line</th></tr>' + ''.join('<tr><td>%s</td><td>%s</td></tr>' % x for x in re.findall(r'<p><strong>([^<:]+):</strong>\s*(.+?)</p>', m.group(0), re.S)) + '</table>'
    return p.sub(t, c)
def answers(name, h):
    out, title, n = [], '', 0
    for m in re.finditer(r'<h4>(.*?)</h4>|\[\[(.+?)\]\]', h, re.S):
        if m.group(1) is not None: title = re.sub('<.*?>', '', m.group(1)).split(':')[0]; n = 0; continue
        b = m.group(2); n += 1
        a = ('(example) ' + b[6:].strip()) if b.startswith('write:') else next((o.strip()[1:] for o in b.split(' / ') if o.strip().startswith('*')), b.split('|')[0])
        key = name.split(':')[0] + (', ' + title if title else '')
        if not out or out[-1][0] != key: out.append((key, []))
        out[-1][1].append('%d. %s' % (n, a))
    return ''.join('<li><strong>%s:</strong> %s</li>\n' % (k, ' '.join(x if x[-1] in '.?!' else x + ';' for x in v).rstrip(';') ) for k, v in out)
def check_game(t, a, where):
    B = [b for b in a.strip().split('\n\n')]
    L = [l for l in a.strip().split('\n') if l.strip()]
    if t == 'roleplay':
        assert len(B) >= 4, where
        for b in B: x = b.split('\n')[1:]; assert sum(l.startswith('* ') for l in x) == 1 and len(x) >= 3 and all(' = ' in l for l in x), (where, b)
    elif t == 'order':
        assert len(B) >= 3, where
        for b in B: assert 4 <= len(b.split('\n')) <= 10, (where, b)
    elif t == 'mistake':
        assert len(L) >= 6, where
        for l in L: assert l.count('*') == 2 and ' = ' in l and ' | ' in l, (where, l)
    elif t == 'race':
        assert len(L) >= 8 and all(' = ' in l for l in L), where; assert len({l.split(' = ')[0].lower() for l in L}) == len(L), where
    elif t == 'sort':
        g = [x.strip() for x in L[0].split(':', 1)[1].split('|')]; assert L[0].startswith('groups:') and len(L) >= 9, where
        for l in L[1:]: assert l.split(':', 1)[0] in g, (where, l)
def build(f, live):
    raw = open(f, encoding='utf8').read(); meta, can, secs, games, cur = {}, [], [], [], None
    for l in raw.split('\n'):
        if l.startswith('@can'): cur = can
        elif l.startswith('@'): k, v = l[1:].split(' ', 1); meta[k] = v.strip()
        elif l.startswith('=== '): t, k = [x.strip() for x in l[4:].split('|')]; games.append([t, k, []]); cur = games[-1][2]
        elif l.startswith('# '): n, _, o = l[2:].partition(' = '); secs.append([n.strip(), o.strip(), []]); cur = secs[-1][2]
        elif cur is not None: cur.append(l)
    old = json.load(open(os.path.join(live, meta['id'] + '.json'))); can = [c.strip() for c in can if c.strip()]
    parts = {html.unescape(re.sub('<.*?>', '', a)).strip(): b.strip() for a, b in re.findall(r'<h3>(.*?)</h3>(.*?)(?=<h3>|$)', old['content'], re.S)}
    used, out, ans = set(), [], ''
    clist = '<ul>' + ''.join('<li>%s</li>' % c for c in can) + '</ul>'
    out.append('<h3>Goal</h3>\n<p><strong>CEFR level: %s.</strong> After this lesson you can say:</p>\n%s' % (meta['cefr'], clist)); used.add('Goal')
    for n, o, b in secs:
        h = ''
        if o:
            assert o in parts, (f, o, list(parts)); used.add(o); h = re.sub(r'(<h4>)(.*?)(</h4>)', lambda m: m.group(1) + tcase(m.group(2)) + m.group(3), dialogue(parts[o])) + '\n'
        h += body(b); assert re.sub('<.*?>', '', h).strip(), (f, n)
        if n == 'Homework':
            out.append('<h3>Self Check</h3>\n<p>Read each sentence. Can you do it? Ask your teacher to help with anything you are not sure about.</p>\n' + clist); h += '\n<p>Then play all the games for this lesson. Your best marks go to your report.</p>'
        out.append('<h3>%s</h3>\n%s' % (n, h)); ans += answers(n, h)
    if 'Answers' in parts and meta.get('oldanswers') == 'keep': ans += ''; used.add('Answers'); extra = '\n<h4>More Answers</h4>\n' + parts['Answers']
    else: used.add('Answers'); extra = ''
    left = [p for p in parts if p not in used and p not in meta.get('replaced', '').split(' ; ')]
    assert not left, (f, 'old sections not kept:', left)
    out.append('<h3>Answers</h3>\n<ul>' + ans + '</ul>' + extra); c = '\n\n'.join(out)
    for m in re.findall(r'\[\[(.+?)\]\]', c):
        if not m.startswith('write:') and ' / ' in m: assert sum(x.strip().startswith('*') for x in m.split(' / ')) == 1, (f, m)
    # the plugin hides every section or small heading with 'answer' or 'key' in it from students
    for x in re.findall(r'<h[34]>(.*?)</h[34]>', c.split('<h3>Answers</h3>')[0]): assert not re.search('answer|key', x, re.I), (f, 'hidden from students:', x)
    need = ['Pronunciation', 'Listening', 'Reading', 'Practice', 'Speaking Task', 'Writing', 'Real Life Tip', 'Homework']
    heads = re.findall(r'<h3>(.*?)</h3>', c)
    for x in need: assert any(h.startswith(x) for h in heads), (f, 'missing', x)
    assert not re.search('[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B50]', raw), f
    for h in heads: assert all(not w[0].islower() for w in re.findall(r"[A-Za-z][\w'’-]*", h)), (f, h)
    G = []
    for t, k, b in games:
        a = '\n'.join(b).strip(); check_game(k, a, (f, t)); G.append({'title': old['title'] + ' – ' + t, 'activity': 'type: %s\n\n%s\n' % (k, a)})
    assert len(G) >= 5, f
    json.dump({'lesson_id': int(meta['id']), 'level': old['level'], 'topic': old['topic'], 'title': old['title'], 'content': c, 'games': G}, open(f[:-4] + '.json', 'w'), ensure_ascii=False, indent=1)
    rd = next(re.sub('<.*?>', ' ', x) for x in c.split('<h3>') if x.startswith('Reading'))
    print(meta['id'], len(c), 'chars', c.count('[['), 'practice', len(G), 'games', 'reading words', len(rd.split()))
if __name__ == '__main__':
    for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.txt'))): build(f, sys.argv[2])
