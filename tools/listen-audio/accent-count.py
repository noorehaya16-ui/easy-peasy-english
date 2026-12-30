import json,glob,re,sys,collections
E=[]
for l in open('d.txt'):
    p=l.rstrip('\n').split(';'); assert len(p) in(8,9),l
    if len(p)==8: # pronunciation: us empty
        p=p[:3]+[p[4],p[4],p[5],p[6],p[7],p[7]]
    E.append(p)
ids=[e[0] for e in E]; assert len(ids)==len(set(ids))
D=[json.load(open(f)) for f in glob.glob('../live/[0-9]*.json')];D=[d for d in D if (d.get('kind') or 'lesson')=='lesson']
def txt(h):
    h=re.sub(r'<h[234].*?</h[234]>',' ',h,flags=re.S);h=re.sub(r'\[\[\*?([^/|\]]*)[^\]]*\]\]',r'\1',h);h=re.sub('<[^>]+>|&nbsp;',' ',h)
    return re.sub(r'\s+',' ',h).replace('’',"'")
T={d['id']:(d['level'],txt(d['content'] or '')) for d in D if d['content']}
C={e[0]:[] for e in E}
for i,(lv,t) in T.items():
    for e in E:
        m=re.search(e[2],t)
        if m: C[e[0]].append((i,t[max(0,m.start()-25):m.end()+20]))
json.dump({'E':E,'n':{k:len(v) for k,v in C.items()}},open('d.json','w'))
if __name__=='__main__':
    print(len(E),len(T)); print({k:len(v) for k,v in C.items()})
    for k in sys.argv[1:]: print('##',k,C[k][:40])
    n=collections.Counter(sum(any(x[0]==i for x in C[e[0]]) for e in E) for i in T); print(sorted(n.items())[:8])
    s=set().union(*[{x[0] for x in v} for v in C.values()]); 
    print([ (i,T[i][0],T[i][1][:60]) for i in T if sum(any(x[0]==i for x in C[e[0]]) for e in E)<3])
