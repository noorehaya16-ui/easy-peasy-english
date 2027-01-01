import sys
from PIL import Image
from rembg import new_session,remove
s=new_session('isnet-general-use')
W,H=1672,941
J={'b8':('08',0,0,.335,.72),'g10':('10',.68,0,1,.80),'b10':('10',0,0,.40,.70),'g20':('20',0,0,.43,.80),'b1':('01',.15,0,.53,.86),'g1':('01',.58,.1,1,.86)}
import glob
for k,(n,a,b,c,d) in J.items():
    im=Image.open(glob.glob(f'src/epe-pre-a1-{n}-*')[0]).convert('RGB').crop((int(a*W),int(b*H),int(c*W),int(d*H)))
    o=remove(im,session=s,post_process_mask=True);o.save(f'c-{k}.png');print(k,o.size,o.getbbox())
S=Image.new('RGB',(2100,1000),(90,200,120));x=y=0
for k in J:
    o=Image.open(f'c-{k}.png');o.thumbnail((500,480))
    if x+500>2100:x=0;y=490
    S.paste(o,(x,y),o);x+=520
S.save('cuts.png')
