"""Puts the built lessons live. Saves the old version first and stops for a lesson that changed since it was read. Run: python3 -I push.py <built folder> <folder with e<id>.json> [live]"""
import json,sys,os,glob,subprocess
U='https://easypeasyeng.net/wp-json/epe/v1/lessons/'
def call(i,b=None):
    c=['curl','-s','-m','40',U+str(i)]+(['-H','Content-Type: application/json','--data-binary','@-'] if b else [])
    return json.loads(subprocess.run(c,input=json.dumps(b) if b else None,capture_output=True,text=True).stdout)
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../audits/backups/kids-extra.jsonl')
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
    i=int(os.path.basename(f)[:-5]);n=json.load(open(f));o=call(i);e=json.load(open(f'{sys.argv[2]}/e{i}.json'))
    if any(o.get(k)!=e[k] for k in ('title','content','words','games','activity')): print(i,'STOP: changed since it was read');continue
    if 'live' in sys.argv: open(B,'a').write(json.dumps(o,ensure_ascii=False)+'\n')
    r=call(i,n if 'live' in sys.argv else dict(n,dry_run=True))
    if 'live' in sys.argv:
        b=call(i);print(i,all(b[k]==n[k] for k in n),b['activity']==o['activity'],b['title'])
    else: print(i,r.get('changed') or r)
