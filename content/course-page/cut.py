"""Cuts figures out of the owner's own posters (art itself unchanged) -> art/*.webp"""
import cv2,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__));B=H+'/../course-outlines/edit/bg/'
def cut(name,src,x0,y0,x1,y1,tol=16,keep=.02,holes=(),blank=()):
    im=cv2.imread(B+src);im=im[int(y0*2):int(y1*2),int(x0*2):int(x1*2)]
    h,w=im.shape[:2];p=cv2.copyMakeBorder(im,3,3,3,3,cv2.BORDER_REPLICATE)
    m=np.zeros((h+8,w+8),np.uint8);fl=4|cv2.FLOODFILL_MASK_ONLY|(255<<8)
    b=np.concatenate([p[0],p[-1],p[:,0],p[:,-1]]);med=np.median(b,0)
    for s in [(x,y) for x in range(0,w+6,9) for y in (0,h+5)]+[(x,y) for y in range(0,h+6,9) for x in (0,w+5)]:
        if np.abs(p[s[1],s[0]].astype(int)-med).max()<tol+12 and not m[s[1]+1,s[0]+1]: cv2.floodFill(p,m,s,0,(tol,)*3,(tol,)*3,fl|cv2.FLOODFILL_FIXED_RANGE)
    for hx,hy in holes: cv2.floodFill(p,m,(int((hx-x0)*2),int((hy-y0)*2)),0,(tol+8,)*3,(tol+8,)*3,fl|cv2.FLOODFILL_FIXED_RANGE)
    a=255-m[4:-4,4:-4]
    for q in blank: a[max(0,int((q[1]-y0)*2)):int((q[3]-y0)*2),max(0,int((q[0]-x0)*2)):int((q[2]-x0)*2)]=0
    n,l,st,_=cv2.connectedComponentsWithStats((a>0).astype(np.uint8));big=st[1:,4].max() if n>1 else 0
    for i in range(1,n):
        if st[i,4]<big*keep: a[l==i]=0
    a=cv2.erode(a,np.ones((3,3),np.uint8));a=cv2.GaussianBlur(a,(3,3),0)
    ys,xs=np.where(a>20);o=np.dstack([im,a])[ys.min():ys.max()+1,xs.min():xs.max()+1]
    cv2.imwrite(f'{H}/art/{name}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,86])
def rect(name,src,x0,y0,x1,y1): cv2.imwrite(f'{H}/art/{name}.webp',cv2.imread(B+src)[int(y0*2):int(y1*2),int(x0*2):int(x1*2)],[cv2.IMWRITE_WEBP_QUALITY,84])
for a in [('pre-hero','pre-05.png',381,560,611,816,16,.02,((505,760),(498,640)),((381,560,384,656),(381,687,384,816))),('ball','pre-03.png',152,686,224,770),('cat','pre-03.png',228,684,303,772),('dog','pre-03.png',311,682,371,770),
 ('lion','pre-04.png',152,594,228,712),('kite','pre-04.png',302,494,363,618,16,.02,(),((361,494,364,620),)),('jump','pre-06.png',150,449,406,592),
 ('a1-hero','a1-1.png',549,553,812,735,16,.02,((690,600),(686,625),(692,650),(688,680)),((549,553,692,564),(549,553,584,590),(674,553,737,563.5),(549,553,622,566.5))),('listen','a1-3.png',205,846,290,955),('cheer','a1-3.png',350,858,464,955),('read','a1-3.png',522,856,602,955),
 ('party','a1-5.png',624,802,797,935,16,.02,((743,870),)),('write','a1-4.png',650,731,775,866),('teddy','a1-2.png',373,968,470,1037),('abc','a1-2.png',676,868,750,920),('clock','a1-4.png',660,454,714,518),
 ('rocket','a2-4.png',142,140,280,293,34,.05,(),((214,279,282,300),)),('cert','a2-2.png',638,746,842,942,26)]:
    cut(*a)
rect('mum','a2-2.png',486,962,852,1136);rect('girl','a2-2.png',530,462,790,716);rect('star','a2-6.png',612,404,872,742);rect('desk','a2-2.png',650,212,866,452)
