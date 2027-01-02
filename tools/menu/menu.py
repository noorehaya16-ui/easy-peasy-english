"""Main menu (id 6) in one line: six groups. `python3 menu.py` applies, `python3 menu.py undo` puts the saved menu back.
Sign-in is added outside this script (proxy); nothing secret is stored here."""
import json,subprocess,sys,os
B='https://easypeasyeng.net/wp-json/wp/v2/menu-items';BK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../audits/backups/main-menu-2jan-before.json')
def call(m,u,d=None):
    a=['curl','-s','-m','60','-X',m,'-H','Content-Type: application/json']+(['-d',json.dumps(d)] if d else [])+[u]
    return json.loads(subprocess.run(a,capture_output=True).stdout)
now=call('GET',B+'?per_page=100&context=edit&menus=6')
assert isinstance(now,list) and len(now)>20
if sys.argv[1:]==['undo']:
    old=json.load(open(BK));keep={x['id'] for x in old}
    for x in old:call('POST',f"{B}/{x['id']}",{'title':x['title']['raw'],'parent':x['parent'],'menu_order':x['menu_order']})
    for x in now:
        if x['id'] not in keep:call('DELETE',f"{B}/{x['id']}?force=true")
    sys.exit('old menu is back')
if not os.path.exists(BK):json.dump(now,open(BK,'w'),indent=1,ensure_ascii=False)
def page(slug_id,title):  # a second link to a page that is already in the menu
    for x in now:
        if x['title']['raw']==title:return x['id']
    src=next(x for x in now if x['id']==slug_id)
    return call('POST',B,{'title':title,'type':'post_type','object':'page','object_id':src['object_id'],'menus':6,'status':'publish','parent':slug_id,'menu_order':99})['id']
T=[(108,'Home',[]),
(111,'Courses',[(page(111,'All Courses'),'All Courses'),(4309,'Pre A1 Course (3 to 5 Years)'),(4310,'A1 Course (6 to 9 Years)'),(4311,'A2 Course (10 to 13 Years)'),(734,'Basic English Course'),(706,'Spoken English Course'),(1518,'Business English Course'),(5003,'IELTS Preparation Course'),(1517,'One-on-One Classes'),(704,'Kids English Course Level 1'),(705,'Kids English Course Level 2')]),
(4109,'Practice',[(4295,'All English Games'),(4296,'Kids Games'),(4297,'Adults Games'),(4237,'WordPower'),(3993,'Flashcards'),(4866,'Story Book Maker'),(1139,'Videos')]),
(1138,'Blogs',[(4294,'English Blogs'),(3264,'Urdu Blogs')]),
(109,'About Us',[(page(109,'About Easy Peasy English'),'About Easy Peasy English'),(4240,'Take a Tour'),(746,'Testimonials'),(110,'Contact Us'),(5178,'Become a Teacher'),(4018,'Apply for a Certificate')]),
(4026,'Login',[])]
n=0;want={}
for i,t,ch in T:
    n+=1;want[i]=(t,0,n)
    for c,ct in ch:n+=1;want[c]=(ct,i,n)
miss={x['id'] for x in now}-set(want);assert not miss,miss
for i,(t,p,o) in want.items():
    r=call('POST',f'{B}/{i}',{'title':t,'parent':p,'menu_order':o})
    if r.get('id')!=i:print('FAIL',i,str(r)[:200])
new={x['id']:x for x in call('GET',B+'?per_page=100&context=edit&menus=6')};old={x['id']:x for x in json.load(open(BK))}
for i,(t,p,o) in want.items():
    x=new[i];assert (x['title']['raw'],x['parent'],x['menu_order'])==(t,p,o),(i,x['title'],x['parent'],x['menu_order'])
    if i in old:assert x['url']==old[i]['url'] and x['object_id']==old[i]['object_id'],i
print('ok',len(new),'items; before',len(old))
