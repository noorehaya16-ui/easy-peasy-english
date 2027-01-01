from PIL import Image;import numpy as np,glob
from scipy.ndimage import label
from rembg import new_session,remove
W,H=1672,941
im=Image.open(glob.glob('src/epe-pre-a1-08-*')[0]).convert('RGB').crop((0,0,int(.40*W),int(.72*H)))
o=np.array(remove(im,session=new_session('isnet-general-use'),post_process_mask=True));o[int(.43*H):,int(.333*W):,3]=0
def big(a):
    l,n=label(a[...,3]>40);c=np.bincount(l.ravel());c[0]=0;a[...,3]=np.where(l==c.argmax(),a[...,3],0);i=Image.fromarray(a);return i.crop(i.getbbox())
big(o).save('t-b8.png')
for k in('g1','b10','g5','b5','g10'):
    i=big(np.array(Image.open(f't-{k}.png')));i.save(f't-{k}.png');print(k,i.size)
