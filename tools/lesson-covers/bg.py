from PIL import Image,ImageFilter,ImageChops
import numpy as np,glob
from scipy.ndimage import gaussian_filter as G
from rembg import new_session,remove
s=new_session('isnet-general-use')
for n,o in(('10','in'),('16','out')):
    im=Image.open(glob.glob(f'src/epe-pre-a1-{n}-*')[0]).convert('RGB').resize((1280,720))
    m=remove(im,session=s,only_mask=True).point(lambda v:255 if v>20 else 0).filter(ImageFilter.MaxFilter(41))
    a=np.asarray(im).astype('float32');k=1-np.asarray(m).astype('float32')/255
    k[470 if o=='in' else 640:]=0
    num=np.zeros_like(a);den=np.zeros_like(k)
    for r,w in((25,1),(70,.02),(200,.0004)):
        f=lambda x:G(x,r,mode='nearest')
        kk=f(k);den+=w*kk
        for c in range(3):num[...,c]+=w*f(a[...,c]*k)
    fill=num/np.maximum(den,1e-9)[...,None]
    km=G(k,14)[...,None]; km=np.minimum(km,k[...,None]*1.0) if 0 else km
    res=a*0; base=np.asarray(im.filter(ImageFilter.GaussianBlur(11))).astype('float32')
    w=np.clip((km-.6)/.4,0,1); res=base*w+fill*(1-w); res=np.stack([G(res[...,c],7) for c in range(3)],-1)
    Image.fromarray(np.clip(res,0,255).astype('uint8')).save(f'bg-{o}.png')
# trims
for k,(l,t,r,b) in {'b10':(0,0,.93,.9),'g1':(0,0,.84,1),'g5':(0,0,1,.9),'b5':(0,0,1,.95),'g10':(0,0,1,.87),'b8':(0,0,1,1)}.items():
    i=Image.open(f'c-{k}.png');W,H=i.size;i=i.crop((int(l*W),int(t*H),int(r*W),int(b*H)));i.crop(i.getbbox()).save(f't-{k}.png');print(k,i.getbbox())
