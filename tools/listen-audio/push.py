# Puts the recordings on the site (LMS 1.21.0 or newer must be live). Only sends what the site needs and does not have.
# usage: python3 push.py <folder with <key>-us.mp3 / <key>-uk.mp3> [level ...]
import json,os,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
U='https://easypeasyeng.net/wp-json/epe/v1/listen'
def curl(*a): return json.loads(subprocess.run(['curl','-s','-m','90',*a],capture_output=True).stdout)
jobs=[]
for lv in sys.argv[2:] or ['pre-a1','phonics','a1','a2','basic','spoken','b1','business']:
    r=curl(f'{U}?level={lv}')
    if 'code' in r: sys.exit(f"{lv}: {r}")
    for k,v in (r or {}).items():
        for a in('us','uk'):
            f=os.path.join(sys.argv[1],f'{k}-{a}.mp3')
            if a in v['have']: continue
            if os.path.exists(f): jobs.append((k,a,f))
            else: print('no file',v['lesson'],k,a)
def send(j): 
    r=curl('-H','Content-Type: audio/mpeg','--data-binary','@'+j[2],f'{U}?key={j[0]}&accent={j[1]}'); return j[0],j[1],r.get('ok') or r
with ThreadPoolExecutor(3) as p:
    n=0
    for k,a,r in p.map(send,jobs):
        if r is True: n+=1
        else: print('ERR',k,a,r)
print('sent',n,'of',len(jobs))
