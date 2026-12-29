"""Put many built lessons (JSON files from content/lesson-upgrade builders, with content and add_games) on the live site.
Checks the title of every lesson first, keeps one backup file of all old versions in audits/backups/, never deletes anything,
adds only games the lesson does not have yet, and reads the lesson back to compare.
Run: python3 -I tools/push-lessons-bulk.py <folder> <only ids, comma separated, or all> [seconds to work]"""
import json, sys, subprocess, os, time, glob
from concurrent.futures import ThreadPoolExecutor
SITE = 'https://easypeasyeng.net/wp-json/epe/v1/lessons/'; HERE = os.path.dirname(os.path.abspath(__file__))
def call(method, i, body=None):
    for t in range(4):
        cmd = ['curl', '-s', '-m', '40', '-X', method, SITE + str(i), '-H', 'Content-Type: application/json'] + (['--data-binary', '@-'] if body is not None else [])
        r = subprocess.run(cmd, input=json.dumps(body) if body is not None else None, capture_output=True, text=True).stdout
        try: return json.loads(r)
        except ValueError: time.sleep(4)
    return {'message': r[:120]}
folder, only = sys.argv[1], sys.argv[2]; end = time.time() + float(sys.argv[3] if len(sys.argv) > 3 else 60)
files = sorted(glob.glob(folder + '/*.json'), key=lambda f: int(os.path.basename(f)[:-5]))
if only != 'all': files = [f for f in files if os.path.basename(f)[:-5] in only.split(',')]
log = os.path.join(HERE, '..', 'audits', 'backups', 'bulk-%s.jsonl' % os.path.basename(folder.rstrip('/')))
done = {json.loads(l)['id'] for l in open(log, encoding='utf8')} if os.path.exists(log) else set()
def one(f):
    n = json.load(open(f)); i = n['lesson_id']
    if i in done and only == 'all': return 'before'
    if time.time() > end: return 'later'
    o = call('GET', i)
    if o.get('title') != n['title']: return 'STOP %s title: %s' % (i, o.get('title') or o.get('message'))
    if o.get('content', '').strip() and i not in done and not n.get('replace'): return 'STOP %s has content already' % i
    upd = {'content': n['content']}; have = o.get('games') or []; types = {g['game_type'] for g in have}
    new = [g for g in n.get('add_games', []) if g['game_type'] not in types]
    if new: upd['games'] = have + new
    line = json.dumps({k: o.get(k) for k in ('id', 'title', 'level', 'content', 'games')}, ensure_ascii=False)
    if i not in done:
        with open(log, 'a', encoding='utf8') as h: h.write(line + '\n')
    r = call('POST', i, upd); b = call('GET', i)
    ok = b.get('content') == n['content'] and len(b.get('games') or []) == len(have) + len(new)
    return 'ok' if ok else 'CHECK %s %s' % (i, r.get('message') or r.get('changed'))
with ThreadPoolExecutor(3) as e: R = list(e.map(one, files))
print({k: R.count(k) for k in ('ok', 'before', 'later')}, [x for x in R if x not in ('ok', 'before', 'later')][:10])
