import numpy as np
from PIL import Image
from scipy import ndimage as nd
D='/home/user/epe-repo/content/idioms'
X0,X1=78,642
for n in range(1,201):
    im=Image.open(f'{D}/images/{n:03d}.jpg').convert('RGB'); A=np.asarray(im).astype(int); a=A[:,X0:X1]
    r,g,b=a[...,0],a[...,1],a[...,2]
    nonw=(np.abs(a-255).sum(2)>90); cnt=nonw.sum(1)
    purple=(abs(r-118)<40)&(abs(g-52)<40)&(abs(b-140)<40)
    tb=[y for y in range(110,400) if purple[y].sum()>=25]
    tbot=max(tb) if tb else 250
    dark=nonw&(np.maximum(np.maximum(r,g),b)<150)&((np.maximum(np.maximum(r,g),b)-np.minimum(np.minimum(r,g),b))<30)
    y=tbot+1
    while y<tbot+15 and cnt[y]<=2: y+=1          # gap after title
    # urdu block: rows that are mostly dark-grey text, until a white gap or colour appears
    ustart=y; gap=0; y0=y
    while y<ustart+90:
        if cnt[y]<=2:
            gap+=1
            if gap>=6 and y-ustart>18: y=y-gap+1; break
        else: gap=0
        y+=1
    # skip white gap down to cartoon
    while y<850 and cnt[y]<=2: y+=1
    top=y
    # bottom: pink "Example:" label, centred
    sub=A[:, 80:640]; R,G,B=sub[...,0],sub[...,1],sub[...,2]
    pink=(abs(R-231)<22)&(abs(G-72)<35)&(abs(B-143)<30)
    pinkF=(abs(r-231)<22)&(abs(g-72)<35)&(abs(b-143)<30)
    ex=[yy for yy in range(top+60,860) if pink[yy].sum()>=5 and nonw[yy].sum()-pinkF[yy].sum()<12]
    bot=(min(ex)-5) if ex else 780
    # split into bands; drop short leading/trailing text bands
    occ=cnt>2; bands=[]; y=top
    while y<bot:
        if occ[y]:
            s0=y
            g=0
            while y<bot and g<4:
                g = g+1 if not occ[y] else 0; y+=1
            bands.append([s0,y-g])
        else: y+=1
    big=max(b[1]-b[0] for b in bands)
    while len(bands)>1 and bands[0][1]-bands[0][0]<55 and big>bands[0][1]-bands[0][0]: bands.pop(0)
    while len(bands)>1 and bands[-1][1]-bands[-1][0]<30: bands.pop()
    top,bot=bands[0][0],bands[-1][1]+1
    rows=np.where(cnt[top:bot]>2)[0]
    t,bm=top+rows[0],top+rows[-1]
    cols=np.where(nonw[t:bm+1].sum(0)>2)[0]; l,rr=cols[0]+X0,cols[-1]+X0
    p=8; im.crop((max(X0,l-p),max(0,t-p),min(X1,rr+p),min(900,bm+p))).save(f'{D}/cartoons/{n:03d}.jpg',quality=90)
