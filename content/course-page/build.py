"""Builds the course page of each level from level.html + levels.js + script.js (Peasy's words) + guide.js.
python3 build.py            pre-a1.html, a1.html, a2.html: one self-contained file each
python3 build.py plugin     the same pages for the LMS plugin (data/course/*.php, assets/course/*)
LINKS='{"pre":"https://...",...}' python3 build.py <outdir>   self-contained, links to other addresses
Voice: put voice/<pre|a1|a2>/<line id>.mp3 here (line ids: script.js).
Peasy, the side guide, is on a page only when that level has a voice file for every line (owner, 25 Dec 2026);
PEASY=1 python3 build.py ... shows her anyway, with captions only."""
import base64,glob,io,json,os,re,subprocess,sys,tempfile,urllib.parse
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));O=H+'/../course-outlines';OUT=sys.argv[1] if len(sys.argv)>1 else H
FILE={'pre':'pre-a1.html','a1':'a1.html','a2':'a2.html'};LINK=json.loads(os.environ.get('LINKS','null')) or FILE
def uri(im,q=74):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=5);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
art=lambda n:'data:image/webp;base64,'+base64.b64encode(open(f'{H}/art/{n}.webp','rb').read()).decode()
im=lambda n,css,f='':f'<img class="{f}" src="{art(n)}" alt="" style="{css}">'
frame='width:78%;aspect-ratio:1;object-fit:cover;border-radius:50%;border:10px solid #ffcf24;'
P={
'pre':dict(pdf='PRE_A1_3-5',name='Pre A1',age='Ages 3 To 5',title='Pre A1 course outline',h1='First Words, First Sounds, Big Smiles',
 lead='A 12-week English and phonics course where little ones talk, sing, play and learn their letter sounds.',
 scene=lambda:im('pre-hero','width:60%;left:16%;bottom:0','k')+im('lion','width:23%;right:0;bottom:4%','wg')+im('kite','width:15%;right:7%;top:3%','f')+im('ball','width:16%;left:-2%;bottom:5%','bo')+'<div class="bub" style="left:2%;top:0">Hello! Let&rsquo;s play.</div>',
 gt='Try A Mini Game',gp='Let your child listen, look and tap the right picture.',gimg='jump',simg='girl',eimg='pre-hero',
 cols=[['#c9184a','#7f0c2c'],['#1f8a3b','#125a25'],['#6a35c9','#40198a'],['#1677d2','#0b4a8a'],['#d24a00','#8a3000'],['#8a2a9b','#561362']],
 game=[dict(q='Where is the cat?',l='where-cat',v='yes-cat',a='cat',pic=['dog','cat','ball','lion'],y='Yes! This is a cat.'),dict(q='Find the ball.',l='find-ball',v='yes-ball',a='ball',pic=['kite','lion','ball','dog'],y='Yes! It is a ball.'),dict(q='Which one is the lion?',l='which-lion',v='yes-lion',a='lion',pic=['cat','dog','kite','lion'],y='Great! That is the lion.')],
 faq=[['Is Phonics A Separate Course?','No. Phonics is taught inside Pre A1: letter sounds first, then blends and digraphs.'],['What Happens At The End?','Your child gives a 30-second Show And Tell: name, age and something they like.']]),
'a1':dict(pdf='A1_6-9',name='A1',age='Ages 6 To 9',title='A1 course outline',h1='From Words To Whole Sentences',
 lead='A 2-month course that builds speaking, reading, writing and grammar through stories, games and projects.',
 scene=lambda:im('a1-hero','width:92%;left:4%;bottom:0','k')+im('abc','width:21%;right:3%;top:2%','f')+'<div class="bub" style="left:6%;top:4%">This is my story!</div>',
 gt='Build A Sentence',gp='Listen, then tap the words in the right order. Remember the capital letter and the full stop.',gimg='write',simg='girl',eimg='party',
 cols=[['#1677d2','#0b4a8a'],['#6a35c9','#40198a'],['#1f8a3b','#125a25'],['#d81e63','#96103f']],
 game=[dict(q='Talk about your family.',s='This is my brother.',l='brother',v='brother',y='Perfect sentence!'),dict(q='Describe her clothes.',s='She has a red cap.',l='cap',v='cap',y='Well done! Red is an adjective.'),dict(q='Tell us about your day.',s='I wake up at seven.',l='seven',v='seven',y='Great! Now your child can start a journal.')],
 faq=[['How Long Is Each Class?','60 minutes, 4 days a week, Monday to Thursday, for 2 months.'],['How Is Progress Checked?','There is a mid-term assessment at the end of Week 4 and a final assessment at the end of Week 8.']]),
'a2':dict(pdf='A2_10-13',name='A2',age='Ages 10 To 13',title='A2 course outline',h1='Speak Up, Write Well, Shine',
 lead='An 8-week fluency course with tenses, idioms, debates, essays and a one-minute speech on camera.',
 scene=lambda:im('star','left:12%;bottom:12%;object-position:50% 12%;'+frame,'k')+im('rocket','width:31%;right:-2%;top:0','rk')+'<div class="bub" style="left:-2%;top:3%">I can do it!</div>',
 gt='Take The Tense Challenge',gp='Choose the verb that fits the time in each sentence.',gimg='rocket',simg='desk',eimg='cert',
 cols=[['#0f5a3a','#07341f'],['#6a35c9','#40198a'],['#1677d2','#0b4a8a'],['#d24a00','#8a3000']],
 game=[dict(q='Yesterday, we ____ to the park.',o=['go','went','will go'],a='went',v='went',y='Correct! Yesterday needs the past tense.',n='Look at the word yesterday, then try again.'),dict(q='Look! She ____ a story now.',o=['is writing','wrote','writes'],a='is writing',v='writing',y='Correct! Now needs the present continuous.',n='Look at the word now, then try again.'),dict(q='Tomorrow, they ____ a speech.',o=['gave','give','will give'],a='will give',v='give',y='Correct! Tomorrow talks about the future.',n='Look at the word tomorrow, then try again.')],
 faq=[['How Is Progress Checked?','Speaking and writing are reviewed in Week 4 and Week 8, with 1-to-1 written feedback.'],['What Is The Final Project?','A 1-minute video speech and a mini class newsletter with short articles.']])}
CL='<svg class="cl" style="--y:%s;--w:%dpx;--t:%ds;--d:-%ds" viewBox="0 0 100 50" aria-hidden="true"><path fill="currentColor" d="M22 48a17 17 0 0 1 0-33 24 24 0 0 1 45-3 18 18 0 0 1 12 36z"/></svg>'
TW='<svg class="tw" style="left:%d%%;top:%d%%;width:%dpx;--d:-%.1fs" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.6 7.400L22 12l-7.400 2.600L12 22l-2.600-7.400L2 12l7.400-2.600z"/></svg>'
SKY=lambda k:''.join(CL%x for x in [('12%',150,60,8),('30%',100,80,50),('52%',120,70,30)]) if k!='a2' else ''.join(TW%x for x in [(46,16,30,0),(94,58,34,.8),(3,20,20,1.4),(40,66,24,.4),(60,10,18,1.9)])
PL=len(sys.argv)>1 and sys.argv[1]=='plugin';LMS=H+'/../../plugins/easy-peasy-lms';AS=LMS+'/assets/course'
mz=open(H+'/../../plugins/easy-peasy-mascot/assets/peasy.js').read()
MODEL=mz[mz.index('const peasy=new THREE.Group()'):mz.index('// letter blocks around the stage')]
GUIDE=open(H+'/guide.js').read().replace('/*MODEL*/',MODEL);SCRIPT=open(H+'/script.js').read()
T=open(H+'/level.html').read();LV=open(H+'/levels.js').read();d=tempfile.mkdtemp()
ps=[subprocess.Popen(['pdftoppm','-r','130','-png',f'{O}/COURSE_OUTLINE_{p["pdf"]}_YEARS_INTERNATIONAL.pdf',f'{d}/{k}']) for k,p in P.items()];[p.wait() for p in ps]
def save(name,b):
    os.makedirs(os.path.dirname(f'{AS}/{name}'),exist_ok=True);open(f'{AS}/{name}','wb').write(b);return '%%A%%'+name
def emit(name,b,mime): return save(name,b) if PL else f'data:{mime};base64,'+base64.b64encode(b).decode()
def webp(im,q):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=5);return b.getvalue()
rd=lambda f:open(f,'rb').read()
art=lambda n:emit(f'art/{n}.webp',rd(f'{H}/art/{n}.webp'),'image/webp')
logo=emit('logo.webp',webp(Image.open(O+'/src/logo.png').convert('RGBA').resize((360,110)),90),'image/webp')
FT=H+'/fonts/baloo-2-latin-%d.woff2'
if PL:
    for w in (500,600,700,800): save(f'baloo-{w}.woff2',rd(FT%w))
    save('three.min.js',rd(H+'/../../plugins/easy-peasy-mascot/assets/three.min.js'));save('three-LICENSE.txt',rd(H+'/../../plugins/easy-peasy-mascot/assets/three-LICENSE.txt'))
    HEAD='%%META%%<style>'+''.join(f'@font-face{{font-family:"Baloo 2";font-weight:{w};font-display:swap;src:url(%%A%%baloo-{w}.woff2)}}' for w in (500,600,700,800))+'</style>'
    LINK={'pre':'%%PRE%%','a1':'%%A1%%','a2':'%%A2%%'}
else: HEAD='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&display=swap">'
for k,p in P.items():
    R={'pre':842,'a1':842,'a2':867}[k];imgs=[]
    for n,f in enumerate(sorted(glob.glob(f'{d}/{k}-*.png')),1):
        i=Image.open(f).convert('RGB');imgs.append(emit(f'posters/{k}-{n:02d}.webp',webp(i.crop(tuple(int(v*i.width/952) for v in (131,131,R,1137))),74),'image/webp'))
    voice={os.path.basename(f)[:-4]:emit(f'voice/{k}/{os.path.basename(f)}',rd(f),'audio/mpeg') for f in glob.glob(f'{H}/voice/{k}/*.mp3')}
    keys={q.get(x) for q in p['game'] for x in ('l','v')}|{x for q in p['game'] for x in q.get('pic',[])}
    sounds={x:emit(f'game/{x}.mp3',rd(f'{H}/game-audio/{x}.mp3'),'audio/mpeg') for x in sorted(filter(None,keys))}
    v={x:p[x] for x in ('name','age','title','h1','lead','gt','gp')}
    v.update(lv=k,sounds=json.dumps(sounds),tb='p' if k=='a1' else 'y',sky=SKY(k),logo=logo,head=HEAD,script=SCRIPT,guide=f'window.EPE_VOICE={json.dumps(voice)};\n'+GUIDE,peasy=art('peasy'),
     three='%%A%%three.min.js' if PL else 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
     home='%%HOME%%' if PL else 'https://easypeasyeng.net/',enroll='%%ENROLL%%' if PL else 'https://easypeasyeng.net/enroll/',login='%%LOGIN%%' if PL else 'https://easypeasyeng.net/lms-login/',
     levels=LV,scene=p['scene'](),mum=art('mum'),simg=art(p['simg']),eimg=art(p['eimg']),gimg=art(p['gimg']),imgs=json.dumps(imgs),cols=json.dumps(p['cols']),game=json.dumps(p['game']),faq=json.dumps(p['faq']),
     pics=json.dumps({n:art(n) for n in ('cat','dog','ball','lion','kite')} if k=='pre' else {}),wa='https://wa.me/923162138218?text='+urllib.parse.quote(f'Assalam o Alaikum! I want to book a trial class for the {p["name"]} course ({p["age"]}).'),
     nav=''.join(f'<a href="{LINK[x]}"{" aria-current=page" if x==k else ""}>{P[x]["name"]}</a>' for x in P),
     desc=f'{p["title"]} page for parents of an online English school. Tap a week to see words, skills and the illustrated poster, play a three-question mini game, and see what the learning portal gives parents and students. A pink 3D guide called Peasy stands at the side and explains each part with Roman Urdu captions. Bright glass buttons, cartoon style. Also called syllabus or curriculum page.')
    t=T
    ids=json.loads(subprocess.run(['node','-e','const K=process.argv[1];'+SCRIPT+';console.log(JSON.stringify(PEASY.lines.map(l=>l[0])))',k],capture_output=True,text=True,check=True).stdout)
    if not (os.environ.get('PEASY')=='1' or all(i in voice for i in ids)):
        for pat in (r'<button class="btn g listen">.*?</button>',r'<aside id="pz".*?</aside>\n',r'\{\{script\}\}\n\{\{guide\}\}\n'):
            t,n=re.subn(pat,'',t,flags=re.S);assert n==1,pat
        v['desc']=re.sub(r' A pink 3D guide.*?captions\.','',v['desc'])
    for a,b in v.items(): t=t.replace('{{'+a+'}}',b)
    assert not re.search(r'\{\{\w+\}\}',t)
    if PL:
        t=re.sub(r'<title>.*?</title>\n<meta name="claude:search"[^>]*>\n','',t).replace('<script>{','<script data-no-optimize="1" data-no-defer="1" data-cfasync="false">{')
        assert '<?' not in t and '<title>' not in t
        os.makedirs(LMS+'/data/course',exist_ok=True);open(f'{LMS}/data/course/{FILE[k][:-5]}.php','w').write("<?php if ( ! defined( 'ABSPATH' ) ) exit; // Made by content/course-page/build.py ?>\n"+t)
    else: open(f'{OUT}/{FILE[k]}','w').write(t)
    print(k,len(t)//1024,'KB')
if PL: subprocess.run(['node',H+'/prerender.js']+[f'{LMS}/data/course/{f[:-5]}.php' for f in FILE.values()],check=True)
