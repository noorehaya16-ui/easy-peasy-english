import json,subprocess,sys,re,os,glob
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
B='https://easypeasyeng.net/wp-json/'
def cur(*a):
    r=subprocess.run(['curl','-s','-m','60',*a],capture_output=True).stdout
    return json.loads(r)
units={}
for l in('pre-a1','a1','a2'):
    for x in json.load(open(f'../list-{l}.json')):
        if x['kind']!='lesson' or x['image']:continue
        m=re.match(r'Unit (\d+) · (.*)',x['topic'])
        if not m: continue
        s=re.sub(r'[^a-z0-9]+','-',m[2].lower().replace("'",'')).strip('-')
        if os.path.exists(f's-{s}.png'): units.setdefault((l,int(m[1]),s),[]).append(int(x['id']))
only=sys.argv[1:]
F='live.json';done=json.load(open(F)) if os.path.exists(F) else {}
def one(u):
    (l,n,s),ids=u;name=f'epe-{l}-{n:02d}-{s}.webp'
    if s not in done:
        Image.open(f's-{s}.png').convert('RGB').save(name,quality=86)
        j=cur('-X','POST','-H',f'Content-Disposition: attachment; filename={name}','-H','Content-Type: image/webp','--data-binary','@'+name,B+'wp/v2/media')
        if 'source_url' not in j:return s,'UPLOAD FAIL',str(j)[:200]
        done[s]={'id':j['id'],'url':j['source_url']}
        cur('-X','POST','-H','Content-Type: application/json','-d',json.dumps({'alt_text':'Cartoon boy and girl learning English: '+s.replace('-',' ')}),B+f"wp/v2/media/{j['id']}")
    bad=[]
    for i in ids:
        a=cur(B+f'epe/v1/lessons/{i}')
        if a['image']: 
            if a['image']!=done[s]['url']:bad.append((i,'has image'))
            continue
        cur('-X','POST','-H','Content-Type: application/json','-d',json.dumps({'image':done[s]['url'],'image_credit':''}),B+f'epe/v1/lessons/{i}')
        b=cur(B+f'epe/v1/lessons/{i}')
        if b['image']!=done[s]['url'] or any(a[k]!=b[k] for k in a if k not in('image','image_credit')):bad.append((i,b['image']))
    return s,len(ids),bad
U=[u for u in sorted(units.items()) if not only or u[0][2] in only]
print('units',len(units),'lessons',sum(map(len,units.values())))
with ThreadPoolExecutor(4) as e:
    for r in e.map(one,U):print(*r)
json.dump(done,open(F,'w'),indent=1)
