"""Bring one cut-out picture to life: blink, talk, head tilt, moving arm, breathing. Numbers are pixels of the 4x picture."""
import cv2,numpy as np
from math import pi
# head: pivot x,y, chin y, shoulder y, half width | eyes: cx,cy,rx,ry,lash | mouth: open=(L,R,upper,lower) closed=(line points) | limbs: pivot, side test, degrees, speed
C={
'169':dict(head=(1000,1040,960,1180,430),eyes=[(842,650,84,66,24),(1097,610,60,66,24)],open=((952,898),(1063,880),-42,24)),
'180':dict(xr=1190,head=(890,860,790,900,300),eyes=[(745,573,68,52,18),(948,508,56,52,18)],line=[(800,696),(845,703),(880,697),(915,690),(945,670),(965,647)],limbs=[((1200,1130),lambda x,y:np.clip((x-1120)/60,0,1)*np.clip((1180-y)/140,0,1),3.5,5.)]),
'165':dict(head=(940,780,740,850,330),eyes=[(795,468,68,58,18),(1000,386,52,53,18)],open=((872,620),(1032,550),4,60),pend=(902,961)),
'168':dict(xr=1290,head=(880,890,850,960,330),eyes=[(775,560,72,52,18),(1000,520,53,52,18)],open=((808,716),(1008,688),18,70),pend=(849,1080),limbs=[((450,1190),lambda x,y:np.clip((600-x)/60,0,1)*np.clip((1230-y)/120,0,1),4.,6.),((1430,1180),lambda x,y:np.clip((x-1270)/60,0,1)*np.clip((1230-y)/160,0,1),2.2,3.)]),
'193':dict(head=(1120,820,770,850,330),eyes=[(1025,571,72,52,18),(1225,498,53,49,18)],line=[(1108,697),(1150,695),(1188,676),(1222,654),(1245,628)],limbs=[((470,1090),lambda x,y:np.clip((520-x)/120,0,1),5.,4.),((1640,1080),lambda x,y:np.clip((x-1590)/120,0,1),-5.,4.)]),
'163':dict(head=(930,880,840,950,340),eyes=[(813,532,76,60,18),(1052,468,57,59,18)],open=((882,695),(1058,650),6,72)),
'109':dict(head=(715,820,790,880,420),eyes=[(577,440,59,50,7),(832,438,68,51,7)],open=((578,612),(855,612),0,146),limbs=[((420,890),lambda x,y:np.clip((470-x)/90,0,1),6.,6.5)])}
def matte(n,src):
    im=cv2.imread(src); h,w=im.shape[:2]; c=C[n]
    if 'pend' in c: m=np.zeros((h,w),np.uint8); cv2.circle(m,(c['pend'][0],c['pend'][1]+6),30,255,-1); im=cv2.inpaint(im,m,9,cv2.INPAINT_TELEA)
    f=im.astype(np.float32); mn=f.min(2); sat=f.max(2)-mn; bg=((mn>232)&(sat<18)).astype(np.uint8); face=np.zeros((h,w),np.uint8)
    for (x,y,a,b,_) in c['eyes']: cv2.ellipse(face,(x,y),(a+6,b+6),0,0,360,1,-1)
    px,py,chin,sh,hw=c['head']
    if 'open' in c: (a,b)=c['open'][:2]; cv2.ellipse(face,((a[0]+b[0])//2,(a[1]+b[1])//2+30),(abs(b[0]-a[0])//2+14,110),0,0,360,1,-1)
    bg[face>0]=0
    N,L=cv2.connectedComponents(bg,connectivity=4); rim=set(np.unique(np.r_[L[0],L[:,0],L[:,-1]]))-{0}; out=np.isin(L,list(rim))
    yy,xx=np.mgrid[:h,:w]; hair=(abs(xx-px)<hw*2.3)&(yy<sh+40); bgm=out|((bg>0)&(hair|(n in('109','180'))))
    if n in('180','109'): bgm|=(bg>0)
    if n=='193': bgm|=(bg>0)&(yy<1000)
    M=(~bgm).astype(np.uint8); k=lambda r:cv2.getStructuringElement(2,(2*r+1,2*r+1)); solid=cv2.morphologyEx(M,2,k(6)); N,L,S,_=cv2.connectedComponentsWithStats(solid); main=(L==1+np.argmax(S[1:,4])).astype(np.uint8)
    N,L=cv2.connectedComponents(M); keep=np.isin(L,np.unique(L[main>0]))&(L>0); core=cv2.erode(main,k(4)).astype(bool)
    soft=np.clip((cv2.GaussianBlur(main.astype(np.float32),(0,0),2)-.55)*2.6,0,1); ink=np.clip((236-mn)/150,0,1); a=np.where(core,1.,np.where(keep,np.maximum(ink*(hair|(main==0)),soft*np.where(hair,np.clip((246-mn)/60,0,1),1)),0)).astype(np.float32)
    # clean cut at the bottom of the picture
    ys=np.where((a>.6).sum(1)>w*.2)[0]; b0=ys.max()-14; a[b0:]=0
    col=np.where(a[...,None]>.03,(f-(1-a[...,None])*250)/np.maximum(a[...,None],.03),f).clip(0,255); return col,a,b0
class Puppet:
    def __init__(s,n,src,scale):
        s.n=n; s.c=C[n]; col,a,b=matte(n,src); s.k=k=scale; im=np.dstack([col*a[...,None]/255,a])[:b]; s.im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); s.h,s.w=s.im.shape[:2]; s.P=60; s.base=b*k
        ys,xs=np.mgrid[-s.P:s.h,-s.P:s.w+s.P].astype(np.float32); s.X=xs/k; s.Y=ys/k; s.H=b
    def frame(s,t,talk=0,blink=0,tilt=0,energy=1.):
        X,Y,c=s.X.copy(),s.Y.copy(),s.c
        br=1+.007*np.sin(t*2.4); Y=s.H-(s.H-Y)/br; X=X+3.5*np.sin(t*1.5)*((s.H-Y)/s.H)**1.5
        for (px,py),wf,deg,sp in c.get('limbs',[]):
            a=np.radians(deg*np.sin(t*sp)*energy)*wf(X,Y).astype(np.float32); dx,dy=X-px,Y-py; ca,sa=np.cos(a),np.sin(a); X,Y=px+dx*ca+dy*sa,py-dx*sa+dy*ca
        px,py,chin,sh,hw=c['head']; w=np.clip((sh-Y)/(sh-chin+60),0,1); w=w*w*(3-2*w)*np.clip((c.get('xr',9e3)-X)/90,0,1); a=np.radians(tilt)*w; dx,dy=X-px,Y-py; ca,sa=np.cos(a),np.sin(a); X,Y=px+dx*ca+dy*sa,py-dx*sa+dy*ca-2.5*np.sin(t*3.1)*w
        ink=None
        if 'open' in c:
            L,R,vu,vl=c['open']; L,R=np.array(L,float),np.array(R,float); W=np.hypot(*(R-L)); ux,uy=(R-L)/W; mx,my=(L+R)/2; u=(X-mx)*ux+(Y-my)*uy; v=-(X-mx)*uy+(Y-my)*ux; q=u/(W/2); e=np.sqrt(np.clip(1-q*q,0,1)); lo=vu*e; G=(vl-vu)*e; o=.16+.94*talk; Gs=(vl-vu)*np.exp(-(q/1.15)**2*.9); D=(vl-vu)*1.7
            ins=(v>lo)&(v<lo+o*G)&(e>0); below=(v>=lo+o*G)&(v>lo); v2=np.where(ins,lo+(v-lo)/o,v); d=v-(lo+o*G); near=np.exp(-np.clip(d,0,None)/(D*.28)); amt=(1-o)*(G*near+Gs*(1-near)); v2=np.where(below,v+amt*np.exp(-np.clip(d,0,None)/D)*np.where(e>0,1,np.exp(-((abs(q)-1).clip(0)/.18)**2)),v2)
            X=mx+u*ux-v2*uy; Y=my+u*uy+v2*ux
        elif talk>.02:
            P=np.array(c['line'],float); L,R=P[0],P[-1]; W=np.hypot(*(R-L)); ux,uy=(R-L)/W; f=lambda x,y:((x-L[0])*ux+(y-L[1])*uy,-(x-L[0])*uy+(y-L[1])*ux); pu,pv=f(P[:,0],P[:,1]); u,v=f(X,Y); ln=np.interp(u,pu,pv).astype(np.float32); q=(u/W-.52)/.40; e=np.sqrt(np.clip(1-q*q,0,1)); H=W*.42*talk; up,dn=.24*H*e,.76*H*e; d=v-ln
            ins=(d>-up)&(d<dn)&(e>0); r=np.exp(-((abs(q)-1).clip(0)/.2)**2); v2=np.where(d>=0,v-dn*np.exp(-(d-dn).clip(0)/(W*.55)),v+up*np.exp(-(-d-up).clip(0)/(W*.25))); v2=np.where(ins,ln,v2); X=L[0]+u*ux-v2*uy; Y=L[1]+u*uy+v2*ux; ink=(ins,((d+up)/np.maximum(up+dn,1e-3)),e,H,(d+up))
        for (cx,cy,rx,ry,ls) in c['eyes']:
            if blink<=.01: break
            q=(X-cx)/(rx*1.08); e=np.sqrt(np.clip(1-q*q,0,1)); T=cy-ry*e; B=cy+ry*e*.92; sl=blink*np.maximum(B-T-ls*.7,0); nT=T+sl; M=ry*1.05; on=(e>0)
            lash=on&(Y>=nT)&(Y<nT+ls); lid=on&(Y<nT)&(Y>T-M); Y=np.where(lash,Y-sl,np.where(lid,(T-M)+(Y-(T-M))*(M-2)/(nT-T+M),Y))
        o=cv2.remap(s.im,(X*s.k).astype(np.float32),(Y*s.k).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
        if ink is not None:
            ins,g,e,H,dd=ink; m=cv2.GaussianBlur(ins.astype(np.float32),(0,0),.8)[...,None]; col=np.zeros(o.shape,np.float32); col[:]=(.07,.05,.20,1); tg=np.clip((g-.60)/.12,0,1)[...,None]; col=col*(1-tg)+np.array((.36,.36,.80,1),np.float32)*tg; te=(np.clip((H*.27-dd)/3,0,1)*np.clip((e-.3)/.15,0,1)*np.clip(H/30-.4,0,1))[...,None]; col=col*(1-te)+np.array((.93,.96,.98,1),np.float32)*te; o=o*(1-m)+col*m*o[...,3:].max()
        return o
