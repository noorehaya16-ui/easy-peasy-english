"""Put an upgraded (international standard) lesson and its new games on the live site.
Input: a JSON file from content/lesson-upgrade/ (spoken-400.json, business-406.json, kids-156.json ...).
Stops unless the live LMS plugin is 1.11.0 or newer (games must follow their lesson to students).
Saves a backup of the live lesson in audits/backups/ before changing it. Never deletes anything.
Run: python3 -I tools/push-lesson-upgrade.py content/lesson-upgrade/<file>.json [--dry]"""
import json, sys, subprocess, os, time
SITE = 'https://easypeasyeng.net/wp-json/'
HERE = os.path.dirname(os.path.abspath(__file__))

def call(method, path, body=None):
    cmd = ['curl', '-s', '-m', '90', '-X', method, SITE + path, '-H', 'Content-Type: application/json']
    if body is not None: cmd += ['--data-binary', '@-']
    r = subprocess.run(cmd, input=json.dumps(body) if body is not None else None, capture_output=True, text=True)
    try: return json.loads(r.stdout or '{}')
    except ValueError: return {'message': r.stdout[:200]}

data = json.load(open(sys.argv[1]))
dry = '--dry' in sys.argv
ver = next((p.get('version', '0') for p in call('GET', 'wp/v2/plugins') if isinstance(p, dict) and p.get('plugin', '').startswith('easy-peasy-lms/')), '0')
print('live LMS:', ver)
if tuple(int(x) for x in ver.split('.')[:3]) < (1, 11, 0): sys.exit('Stop: upload easy-peasy-lms 1.11.0 first.')

lid = data['lesson_id']
old = call('GET', 'epe/v1/lessons/%d' % lid)
if old.get('title') is None: sys.exit('Lesson %d not found.' % lid)
if old['title'] != data['title']: sys.exit('Stop: lesson %d is now "%s", not "%s".' % (lid, old['title'], data['title']))
bdir = os.path.join(HERE, '..', 'audits', 'backups'); os.makedirs(bdir, exist_ok=True)
bfile = os.path.join(bdir, 'lesson-%d-%s.json' % (lid, time.strftime('%Y%m%d-%H%M%S')))
json.dump(old, open(bfile, 'w'), ensure_ascii=False, indent=1); print('backup:', bfile)

upd = {'content': data['content']}
if data.get('add_games'):
    have = old.get('games') or []
    types = {g.get('game_type') + '|' + g.get('title', '') for g in have}
    upd['games'] = have + [g for g in data['add_games'] if g['game_type'] + '|' + g['title'] not in types]
upd['dry_run'] = dry
r = call('POST', 'epe/v1/lessons/%d' % lid, upd)
print('lesson', lid, 'changed:', r.get('changed'), 'dry' if dry else '', r.get('message', ''))

if data.get('games'):
    live = call('GET', 'epe/v1/lessons?level=' + data['level']).get('lessons')
    if not isinstance(live, list) or not live: sys.exit('Stop: could not read the live lesson list, so no games were added.')
    titles = {l.get('title') for l in live}
    for i, g in enumerate(data['games']):
        if g['title'] in titles: print('skip (exists):', g['title']); continue
        if dry: print('would add game:', g['title']); continue
        r = call('POST', 'epe/v1/lessons', {'level': data['level'], 'topic': data.get('topic', old.get('topic', '')), 'title': g['title'],
                                           'kind': 'game', 'activity': g['activity'], 'sort_order': int(old.get('sort_order') or 0),
                                           'ext_id': 'upg%d-%d' % (lid, i)})
        print('game', r.get('id'), r.get('items'), r.get('title') or r.get('message'))
