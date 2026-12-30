import subprocess,re,json,statistics as st,sys,urllib.parse as U
from concurrent.futures import ThreadPoolExecutor as T
def get(u):
    h=subprocess.run(['curl','-sL','-m','25','-A','Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130 Safari/537.36','-H','Accept-Language: en-US','-b','CONSENT=YES+1; SOCS=CAI',u],capture_output=True,text=True).stdout
    m=re.search(r'var ytInitialData = (\{.*?\});</script>',h,re.S)
    try:return json.loads(m.group(1))
    except Exception:return None
def walk(o,k):
    if isinstance(o,dict):
        if k in o: yield o[k]
        for v in o.values(): yield from walk(v,k)
    elif isinstance(o,list):
        for v in o: yield from walk(v,k)
def num(s):
    m=re.search(r'([\d.,]+)\s*(thousand|million|billion|[KMB])?',s or '')
    return float(m.group(1).replace(',',''))*{'':1,'K':1e3,'M':1e6,'B':1e9,'t':1e3,'m':1e6,'b':1e9}[(m.group(2) or '')[:1]] if m else None
def ch(h):
    b='https://www.youtube.com/'+h; d=get(b+'/shorts'); 
    if not d: return h,None
    s=json.dumps(d['header'] if 'header' in d else {}); sub=re.search(r'([\d.,]+(?: thousand| million|[KMB])?) subscribers',s); vid=re.search(r'([\d.,]+[KMB]?) videos',s)
    sh=[]
    for x in walk(d,'shortsLockupViewModel'):
        m=re.match(r'(.*), ([\d.,]+(?: thousand| million)?|No) views?',x.get('accessibilityText',''),re.S)
        if m: sh.append((num(m.group(2)) or 0,m.group(1).replace('\n',' ')))
    sh=[x for x in sh if x[0] is not None][:30]
    v=get(b+'/videos'); vs=[]
    for x in list(walk(v,'lockupViewModel'))+list(walk(v,'videoRenderer')) if v else []:
        j=json.dumps(x); m=re.search(r'"([\d.,]+(?: thousand| million|[KMB])?) views"',j); t=re.search(r'"title": \{"(?:content|runs)": (?:\[\{"text": )?"((?:[^"\\]|\\.)*)"',j)
        a=re.search(r'"([^"]* ago)"',j)
        if m: vs.append((num(m.group(1)),json.loads('"'+t.group(1)+'"') if t else '',a.group(1) if a else ''))
    return h,dict(sub=sub and sub.group(1),vid=vid and vid.group(1),shorts=sh,vids=vs[:30])
if sys.argv[1]=='s':
    seen={}
    for q in sys.argv[2:]:
        d=get('https://www.youtube.com/results?sp=EgIQAg%253D%253D&hl=en&search_query='+U.quote(q))
        for c in walk(d,'channelRenderer') if d else []:
            j=json.dumps(c); s=re.search(r'([\d.,]+[KMB]?) subscribers',j); u=re.search(r'"canonicalBaseUrl": "/(@[^"]+)"',j)
            if u: seen[u.group(1)]=(c['title']['simpleText'],s and s.group(1),json.dumps(c.get('descriptionSnippet',''),ensure_ascii=False)[:150])
    for k,v in sorted(seen.items(),key=lambda x:-(num(x[1][1]) or 0)): print(k,v)
else:
    with T(6) as p:
        for h,r in p.map(ch,sys.argv[2:]):
            if not r: print(h,'FAIL');continue
            S=[x[0] for x in r['shorts']];V=[x[0] for x in r['vids']]
            print('\n##',h,'subs',r['sub'],'videos',r['vid'],'| shorts n',len(S),'median',st.median(S) if S else None,'| long n',len(V),'median',st.median(V) if V else None, r['vids'][0][2] if V else '')
            for x in sorted(r['shorts'],reverse=True)[:6]: print('  S',int(x[0]),x[1][:110])
            for x in sorted(r['vids'],reverse=True)[:4]: print('  V',int(x[0]),x[1][:110],x[2])
