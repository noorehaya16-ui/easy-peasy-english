"""Google titles and descriptions for games (Yoast), from content/seo/games-meta.json.
python3 -I tools/games-seo.py          shows games with no description, and what would be sent
python3 -I tools/games-seo.py --apply  sends only values that differ, after saving a backup"""
import json,subprocess,sys,time,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));B='https://easypeasyeng.net/wp-json/yoast/v1/bulk_editor/'
def call(u,data=None):
    c=['curl','-sS','-m','60',B+u]+(['-X','POST','-H','Content-Type: application/json','--data-binary','@-'] if data else [])
    return json.loads(subprocess.run(c,input=json.dumps(data) if data else None,capture_output=True,text=True).stdout)
def live():
    out,p={},1
    while True:
        d=call(f'posts?content_type=epg_game&status[]=publish&per_page=100&page={p}')
        for x in d['posts']: out[x['id']]=x
        if not d['posts'] or len(out)>=d['total']: return out
        p+=1
want={x['id']:x for x in json.load(open(R+'/content/seo/games-meta.json'))}
for x in want.values(): assert 0<len(x['meta_description'])<=155 and len(x['seo_title'])<=60,x['id']
now=live();print('live games',len(now),'| no text written yet:',[(i,now[i]['title']) for i in now if i not in want])
todo=[x for i,x in want.items() if i in now and (now[i]['meta_description']!=x['meta_description'] or (x['seo_title'] and now[i]['seo_title']!=x['seo_title']))]
print('to send',len(todo))
if '--apply' in sys.argv and todo:
    b=f"{R}/audits/backups/games-meta-{time.strftime('%Y%m%d-%H%M%S')}.json"
    json.dump([{k:now[x['id']][k] for k in('id','title','seo_title','meta_description')} for x in todo],open(b,'w'),ensure_ascii=False,indent=1);print('backup',b)
    n=1 if '--one' in sys.argv else len(todo);todo=todo[:n]
    for k in range(0,n,20):
        items=[{'id':x['id'],'seo_title':x['seo_title'] or now[x['id']]['seo_title'],'meta_description':x['meta_description']} for x in todo[k:k+20]]
        print(str(call('update_search',{'items':items}))[:160])
    now=live();bad=[x['id'] for x in todo if now[x['id']]['meta_description']!=x['meta_description'] or (x['seo_title'] and now[x['id']]['seo_title']!=x['seo_title'])];print('saved',n-len(bad),'bad',bad)
