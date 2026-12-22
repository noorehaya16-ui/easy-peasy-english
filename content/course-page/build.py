"""Builds index.html (one self-contained file) from template.html and the outline PDFs.  python3 build.py"""
import base64,glob,io,json,os,subprocess,tempfile,urllib.parse
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));O=os.path.join(H,'..','course-outlines')
def uri(im,q=76):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=5);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
SRC={'pre':'PRE_A1_3-5','a1':'A1_6-9','a2':'A2_10-13'};t=open(H+'/template.html').read();imgs={};raw={}
d=tempfile.mkdtemp()
ps=[subprocess.Popen(['pdftoppm','-r','130','-png',f'{O}/COURSE_OUTLINE_{n}_YEARS_INTERNATIONAL.pdf',f'{d}/{k}']) for k,n in SRC.items()]
[p.wait() for p in ps]
for k in SRC:
    raw[k]=[Image.open(f).convert('RGB') for f in sorted(glob.glob(f'{d}/{k}-*.png'))]
    c=lambda im,k=k:im.crop(tuple(int(v*im.width/952) for v in (131,131,{'pre':842,'a1':842,'a2':867}[k],1137)))
    imgs[k]=[uri(c(i)) for i in raw[k]]
sub=lambda im,b:im.crop(tuple(int(v*im.width/952) for v in b))
v={'mum':uri(sub(raw['a2'][1],(486,962,852,1136)),84),'boy':uri(sub(raw['a2'][1],(530,462,790,716)),84),'logo':uri(Image.open(O+'/src/logo.png').convert('RGBA').resize((360,110)),90),
 'wa':'https://wa.me/923162138218?text='+urllib.parse.quote('Assalam o Alaikum! I want to book a trial class for my child.'),'imgs':json.dumps(imgs)}
for k in SRC: v[k+'-1']=imgs[k][0]
for a,b in v.items(): t=t.replace('{{'+a+'}}',b)
open(H+'/index.html','w').write(t);print(len(t)//1024,'KB')
