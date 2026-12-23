"""Put the new phonics and Pre A1 games content (sounds and pictures) on the live site.
Stops unless the live Easy Peasy Games plugin is 1.3.0 or newer (older versions would show "pic:ship" as text).
Run: python3 -I tools/push-games-v13.py [--dry]"""
import json, sys, subprocess, os
BASE = 'https://easypeasyeng.net/wp-json/epg/v1/'
HERE = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(HERE, '..', 'content', 'games-v13', 'phonics-and-vocab-update.json')))
def call(method, path, body=None):
    cmd = ['curl', '-s', '-m', '60', '-X', method, BASE + path, '-H', 'Content-Type: application/json']
    if body is not None: cmd += ['--data-binary', '@-']
    r = subprocess.run(cmd, input=json.dumps(body) if body is not None else None, capture_output=True, text=True)
    return json.loads(r.stdout or '{}')
v = call('GET', 'types').get('version', '0')
print('live games plugin:', v)
if tuple(int(x) for x in v.split('.')) < (1, 3, 0):
    sys.exit('Stop: upload easy-peasy-games 1.3.0 first.')
if '--dry' in sys.argv: sys.exit('Dry run only.')
for gid, g in data.items():
    r = call('POST', 'games/' + gid, {'title': g['title'], 'type': g['type'], 'content': g['content']})
    print(gid, r.get('id'), r.get('items'), r.get('status'), r.get('title') or r.get('message'))
