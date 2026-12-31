"""Turn the orange 2027 balloons of newyear.py into gold. python goldnum.py scene.png mask.png out.png"""
import cv2,sys,numpy as np
im=cv2.imread(sys.argv[1]); sky=cv2.imread(sys.argv[2],0); h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(np.float32)
m=(((h[...,0]<22)|(h[...,0]>168))&(h[...,1]>40)&(h[...,2]>90)&(sky<128)).astype(np.uint8); m[:300]=0; m[625:]=0
n,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=4); m=np.isin(l,[i for i in range(1,n) if st[i,4]>8000]).astype(np.uint8)
c,_=cv2.findContours(1-m,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)
n,l,st,_=cv2.connectedComponentsWithStats(1-m,connectivity=4); m[np.isin(l,[i for i in range(1,n) if st[i,4]<260])]=1; m[sky>200]=0
a=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.)[...,None]; v=h[...,2]/255; k=np.clip((v-.45)/.55,0,1)[...,None]
g=np.array([10,120,215])*(1-k)+np.array([60,205,255])*k; w=np.clip((150-h[...,1])/110,0,1)[...,None]; g=g*(1-w)+np.array([215,248,255])*w
cv2.imwrite(sys.argv[3],(im*(1-a)+g*a).clip(0,255).astype(np.uint8))
