import numpy as np
from PIL import Image
D='/home/user/epe-repo/content/idioms'
X0,X1=78,642
O={57:(258,680,[]),58:(258,680,[]),88:(322,698,[]),92:(270,700,[]),110:(298,690,[]),129:(302,698,[]),
133:(250,690,[(320,250,642,312)]),151:(312,705,[(78,655,260,712)]),152:(250,660,[(78,250,642,314)]),
153:(318,700,[(78,660,260,712)]),155:(330,700,[(78,660,250,712)]),158:(355,700,[]),159:(315,705,[(78,672,240,712)]),
160:(283,715,[]),162:(330,742,[]),170:(367,733,[]),171:(353,731,[]),172:(323,733,[]),178:(327,728,[]),
180:(380,736,[]),186:(330,721,[]),187:(347,718,[]),179:(379,735,[])}
for n,(top,bot,rects) in O.items():
    A=np.asarray(Image.open(f'{D}/images/{n:03d}.jpg').convert('RGB')).astype(int).copy()
    for (x0,y0,x1,y1) in rects:
        s=A[y0:y1,x0:x1]; sat=s.max(2)-s.min(2)
        pink=(abs(s[...,0]-231)<35)&(abs(s[...,1]-72)<60)&(abs(s[...,2]-143)<50)
        pk=(s[...,0]>s[...,1]+35)&(s[...,0]>=s[...,2]-10)
        s[(sat<45)|pink|pk]=255
    a=A[:,X0:X1]; nonw=(np.abs(a-255).sum(2)>90); cnt=nonw.sum(1)
    occ=cnt>2; bands=[]; y=top
    while y<bot:
        if occ[y]:
            s0=y; g=0
            while y<bot and g<3:
                g=g+1 if not occ[y] else 0; y+=1
            bands.append([s0,y-g])
        else: y+=1
    while len(bands)>1 and bands[0][1]-bands[0][0]<16: bands.pop(0)
    while len(bands)>1 and bands[-1][1]-bands[-1][0]<16: bands.pop()
    t,bm=bands[0][0],bands[-1][1]-1
    cols=np.where(nonw[t:bm+1].sum(0)>2)[0]; l,rr=cols[0]+X0,cols[-1]+X0
    p=8; Image.fromarray(A.astype('uint8')).crop((max(X0,l-p),max(0,t-p),min(X1,rr+p),min(900,bm+p))).save(f'{D}/cartoons/{n:03d}.jpg',quality=90)
