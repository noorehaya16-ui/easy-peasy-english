"""Puts the speaking help (starters, useful words, Urdu meaning) into the 12 live speaking games.
Stops unless the live Easy Peasy Games plugin is 1.6.3 or newer (older versions would show the | parts as text).
Run: python3 -I tools/push-speaking-help.py [--dry]"""
import json, os, subprocess, sys
BASE = 'https://easypeasyeng.net/wp-json/epg/v1/'
HERE = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(HERE, '..', 'content', 'games-speaking', 'speaking-content.json')))
def call(method, path, body=None):
    cmd = ['curl', '-s', '-m', '60', '-X', method, BASE + path, '-H', 'Content-Type: application/json']
    if body is not None: cmd += ['--data-binary', '@-']
    r = subprocess.run(cmd, input=json.dumps(body, ensure_ascii=False) if body is not None else None, capture_output=True, text=True)
    return json.loads(r.stdout or '{}')
v = call('GET', 'types').get('version', '0')
print('live games plugin:', v)
if tuple(int(x) for x in v.split('.')) < (1, 6, 3): sys.exit('Stop: upload easy-peasy-games 1.6.3 first.')
if '--dry' in sys.argv: sys.exit('Dry run only.')
for gid, content in data.items():
    r = call('POST', 'games/' + gid, {'content': content})
    print(gid, r.get('items'), r.get('status'), r.get('title') or r.get('message'))
