"""Puts NEW lessons (content/lesson-new/.../built/*.json) in the live library: lesson, quiz and games. Nothing is released to students.
Skips every title that is live already, so it can be run again. Reads each lesson back and compares it.
Run: python3 -I tools/push-new-lessons.py <built folder> <source text file for the order> [--dry]"""
import json, sys, subprocess, re, os, glob, time, html, hashlib
SITE = 'https://easypeasyeng.net/wp-json/epe/v1/lessons'
def call(method, path, body=None):
    for n in range(4):
        r = subprocess.run(['curl', '-s', '-m', '90', '-X', method, SITE + path, '-H', 'Content-Type: application/json'] + (['--data-binary', '@-'] if body is not None else []), input=json.dumps(body) if body is not None else None, capture_output=True, text=True)
        try: return json.loads(r.stdout)
        except ValueError: time.sleep(4)   # an error page; the server refuses double titles, so trying again is safe
    sys.exit('Stop: no good reply from the site for ' + method + ' ' + path)
folder, src = sys.argv[1:3]; dry = '--dry' in sys.argv
order = [l[7:].strip() for l in open(src, encoding='utf8') if l.startswith('@title ')]
D = {d['title']: d for d in (json.load(open(f)) for f in glob.glob(folder + '/*.json'))}
level = next(iter(D.values()))['level']; L = call('GET', '?level=' + level); assert L['levels'].get(level), 'unknown level'
live = {html.unescape(x['title']): x for x in L['lessons'] if x.get('level', level) == level}
so = max([int(x['sort_order'] or 0) for x in live.values()] or [0]); norm = lambda h: re.sub(r'\s+', ' ', html.unescape(re.sub('<.*?>', ' ', h))).strip(); bad = 0
for t in order:
    d = D[t]; assert d['topic'] in L['levels'][level]['topics'], ('unknown topic', d['topic'])
    if t in live: so_ = int(live[t]['sort_order'])
    else: so += 3; so_ = so
    for i, x in enumerate([{'kind': 'lesson', 'title': t, 'content': d['content'], 'description': d['description']}] + d['games']):
        if x['title'] in live: print('skip (live already):', x['title']); continue
        if dry: print('would add', x['kind'], x['title']); continue
        r = call('POST', '', dict(x, level=level, topic=d['topic'], sort_order=so_ + min(i, 2), ext_id='n-' + hashlib.md5((level + x['title']).encode()).hexdigest()[:20]))
        if 'id' not in r and 'already exists' not in r.get('message', ''): bad += 1; print('  ERROR', x['title'], r); continue
        if x['kind'] == 'lesson' and 'id' in r:
            b = call('GET', '/%d' % r['id']); same = norm(b['content']) == norm(d['content']); bad += not same; print('lesson', r['id'], 'same as written:', same, t)
        else: print('  ', x['kind'], r.get('id'), r.get('items'), x['title'][len(t) + 3:])
print('problems:', bad)
