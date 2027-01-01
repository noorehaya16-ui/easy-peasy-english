"""python long.py VIDEO.json VOICE_FOLDER WORDS_FOLDER PLACES PICTURES OUT.mp4 [--still 3,20.5]
Joins the 3D place, the idiom picture, the words, the voice and our own soft music into a 1920x1080 video."""
import sys,json,os,subprocess,multiprocessing as mp,wave; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../reels3d'))
import numpy as np,cv2
from puppet import Puppet,C
cv2.setNumThreads(1); A=sys.argv[1:]; still=None
if '--still' in A: i=A.index('--still'); still=[float(x) for x in A[i+1].split(',')]; del A[i:i+2]
V=json.load(open(A[0])); TM=json.load(open(A[1]+'/times.json')); WD,PL,PIC,OUT=A[2:6]; W,H,F=1920,1080,25; SC=TM['scenes']; R=24000
w=wave.open(A[1]+'/voice.wav'); VO=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.
e=VO[:len(VO)//960*960].reshape(-1,960); ENV=np.minimum(1,np.sqrt((e**2).mean(1))*7)
ease=lambda x:1-(1-min(1,max(0,x)))**3
back=lambda x:0 if x<=0 else 1 if x>=1 else 1+2.2*(x-1)**3+1.2*(x-1)**2
_c={}
def once(k,f):
    if k not in _c:
        if len(_c)>14: _c.pop(next(iter(_c)))
        _c[k]=f()
    return _c[k]
def place(n): return once('p'+n,lambda:cv2.GaussianBlur(cv2.imread(f'{PL}/{n}.png'),(0,0),2.2).astype(np.float32)/255)
def word(n):
    def f(): x=cv2.imread(f'{WD}/{n}.png',-1).astype(np.float32)/255; x[...,:3]*=x[...,3:]; return x
    return once('w'+n,f)
def cut(n):
    "picture without its white paper; white inside the picture stays"
    im=cv2.imread(f'{PIC}/{n}.png'); h,w=im.shape[:2]; f=im.astype(np.float32); mn=f.min(2); sat=f.max(2)-mn
    bg=((mn>236)&(sat<16)).astype(np.uint8); _,L=cv2.connectedComponents(bg,connectivity=4); rim=set(np.unique(np.r_[L[0],L[:,0],L[:,-1],L[-1]]))-{0}; out=np.isin(L,list(rim))
    for (x,y) in V.get('holes',{}).get(n,[]):
        if L[y,x]: out|=L==L[y,x]
    # white paper between the hairs: closed in, as white as paper and near the edge (eyes are deeper inside and have shade)
    far=cv2.distanceTransform((~out).astype(np.uint8),2,5); N,_,st,_=cv2.connectedComponentsWithStats(bg,connectivity=4); sm=np.bincount(L.ravel(),mn.ravel(),N)/np.maximum(1,np.bincount(L.ravel(),minlength=N)); mf=np.full(N,1e9); np.minimum.at(mf,L.ravel(),far.ravel())
    out|=np.isin(L,[i for i in range(1,N) if i not in rim and st[i,4]>5 and sm[i]>244 and mf[i]<70])
    M=(~out).astype(np.uint8); k=lambda r:cv2.getStructuringElement(2,(2*r+1,2*r+1)); solid=cv2.morphologyEx(M,2,k(3)); N,S,st,_=cv2.connectedComponentsWithStats(solid); big=[i for i in range(1,N) if st[i,4]>.02*st[1:,4].max()] if n in V.get('parts',[]) else [1+int(np.argmax(st[1:,4]))]
    main=np.isin(S,big).astype(np.uint8); core=cv2.erode(main,k(3)).astype(bool); _,L2=cv2.connectedComponents(M); keep=np.isin(L2,np.unique(L2[main>0]))&(L2>0)
    soft=np.clip((cv2.GaussianBlur(main.astype(np.float32),(0,0),1.8)-.5)*2.4,0,1); ink=np.clip((244-mn)/120,0,1); a=np.where(core,1.,np.where(keep,np.maximum(ink,soft),0)).astype(np.float32); a[-10:]=0
    col=(f-(1-a[...,None])*250)/np.maximum(a[...,None],.05); o=np.dstack([col.clip(0,255)*a[...,None]/255,a]).astype(np.float32); y,x=np.where(a>.5); return o[y.min():y.max()+1,x.min():x.max()+1]
def over(im,l,op=1.,dx=0,dy=0,s=1.,c=(960,540)):
    if op<=0: return im
    if dx or dy or s!=1: l=cv2.warpAffine(l,np.float32([[s,0,c[0]*(1-s)+dx],[0,s,c[1]*(1-s)+dy]]),(W,H))
    return im*(1-l[...,3:]*op)+l[...,:3]*op
def person(im,o,t,age,wob):
    h,w=o.shape[:2]; k=min(790/w,900/h); b=back(age/.45); k2=k*(.8+.2*b)*(1+.006*np.sin(t*2.4)); a=np.radians((1.3*np.sin(t*1.9+wob)+.5*np.sin(t*4.3))*1.); fl=V.get('floor',H+6); ca,sa=np.cos(a)*k2,np.sin(a)*k2; px,py=w/2,h
    x=430; y=fl+(1-b)*300-10*abs(np.sin(age*7))*np.exp(-age*2); M=np.float32([[ca,sa,x-ca*px-sa*py],[-sa,ca,y+sa*px-ca*py]]); q=cv2.warpAffine(o,M,(W,H),flags=cv2.INTER_AREA if k<.6 else cv2.INTER_LINEAR)
    g=cv2.warpAffine(cv2.GaussianBlur(cv2.resize(q[...,3],(W//4,H//4)),(0,0),8),np.float32([[4,0,14],[0,4,20]]),(W,H))[...,None]; im=im*(1-.32*g*(1-q[...,3:])); return im*(1-q[...,3:])+q[...,:3]
def frame(n):
    t=n/F; j=max(i for i,s in enumerate(SC) if s['a']<=t or i==0); s=SC[j]; age=t-s['a']; ln=s['b']-s['a']
    p=place(V['places'][j%len(V['places'])]); z=1.04+.05*age/ln; im=cv2.warpAffine(p,np.float32([[z,0,960*(1-z)],[0,z,540*(1-z)]]),(W,H))
    if s['kind']!='item':
        P=once('T',lambda:Puppet(V['teacher'],f"{PIC}/{V['teacher']}.png",.62)); a,b=s['talk'][0]; m=float(ENV[min(len(ENV)-1,n)]) if a<=t<b else 0; bt=(t+.4)%2.7; o=P.frame(t,m,max(0,1-abs(bt-.1)/.1),2.2*np.sin(t*2.7)+1.1*np.sin(t*5.1)); im=person(im,o,0,age,0); im=over(im,word(s['kind']),ease(age/.35),0,(1-ease(age/.45))*60)
    else:
        i=s['i']; it=V['items'][i]; im=person(im,once('c'+it['pic'],lambda:cut(it['pic'])),t,age,i); e=ease(age/.4); im=over(im,word(f'{i}-a'),e,(1-e)*160)
        u=s['ur'][0]-.1; a=s['ask'][0]
        im=over(im,word(f'{i}-b'),ease((t-a)/.3)*(1-ease((t-u+.25)/.25)))
        q=(t-s['wait'][0])/3
        if 0<=q<1:
            l=np.zeros((H,W,4),np.uint8); c=(1342,746); cv2.circle(l,c,92,(236,227,250,255),-1,16); cv2.ellipse(l,c,(92,92),-90,0,360*(1-q),(101,50,188,255),16,16); x=str(3-int(q*3)); (tw,th),_=cv2.getTextSize(x,2,3,7); cv2.putText(l,x,(c[0]-tw//2,c[1]+th//2),2,3,(114,40,104,255),7,16); l=l.astype(np.float32)/255; im=over(im,l,min(1,q*12,(1-q)*12))
        im=over(im,word(f'{i}-c'),ease((t-u)/.3),0,0,.9+.1*back((t-u)/.35),(1342,540))
        im=over(im,word(f'{i}-d'),ease((t-s['ex'][0]+.15)/.35),0,(1-ease((t-s['ex'][0]+.15)/.35))*30)
        im=over(im,word(f'{i}-e'),ease((t-s['exur'][0]+.15)/.35))
    im=over(im,word('logo'))
    f=min(1,age/.18+.0 if j else 1,(TM['len']-t)/.8); return (im.clip(0,1)*255*max(0,min(1,f if j==len(SC)-1 and t>TM['len']-.8 else 1))).astype(np.uint8)
def music():
    "our own tune: soft plucks over four chords, quiet under the voice"
    n=int(TM['len']*R)+R; x=np.zeros(n,np.float32); f=lambda m:440*2**((m-69)/12); ch=[(60,64,67,71),(57,60,64,67),(53,57,60,64),(55,59,62,65)]; st=.34; rg=np.random.default_rng(3); pat=[0,2,1,3,2,1,3,2]
    def put(t,y):
        a=int(t*R); y=y[:max(0,n-a)]; x[a:a+len(y)]+=y
    T=np.arange(int(1.4*R))/R; P=np.arange(int(8*st*R+R))/R
    for b in range(int(TM['len']/(8*st))+1):
        c=ch[b%4]; t0=b*8*st; en=np.minimum(1,P/.5)*np.clip((8*st+1-P)/1,0,1)
        for m in c[:3]: put(t0,(.03*np.sin(2*np.pi*f(m-12)*P)*en).astype(np.float32))
        for q in range(8):
            if rg.random()<.86: fr=f(c[pat[q]]+12); put(t0+q*st,(.055*np.sin(2*np.pi*fr*T+.9*np.exp(-T*9)*np.sin(4*np.pi*fr*T))*np.exp(-T*4.2)).astype(np.float32))
    g=np.repeat(np.convolve(np.minimum(1,ENV*3),np.ones(13)/13,'same'),960); g=np.r_[g,np.zeros(max(0,n-len(g)))][:n]; x*=1-.62*g
    K=np.arange(int(.09*R))/R; D=np.arange(int(.9*R))/R
    for s in SC:
        if s['kind']=='item':
            for q in range(3): put(s['wait'][0]+q,(.12*np.sin(2*np.pi*(1050)*K)*np.exp(-K*60)).astype(np.float32))
            for q,m in enumerate((76,83)): put(s['wait'][1]-.02+q*.09,(.09*np.sin(2*np.pi*f(m)*D)*np.exp(-D*5)).astype(np.float32))
    x[:len(VO)]+=VO[:n]; x[-int(1.2*R):]*=np.linspace(1,0,int(1.2*R)); return (np.tanh(x*1.5)/1.1).clip(-1,1)
if __name__=='__main__':
    if still:
        for t in still: cv2.imwrite(f'{OUT}-{t}.jpg',frame(int(t*F)))
        sys.exit()
    m=music(); wv=OUT+'.wav'; q=wave.open(wv,'wb'); q.setnchannels(1); q.setsampwidth(2); q.setframerate(R); q.writeframes((m*32000).astype(np.int16).tobytes()); q.close()
    n=int(TM['len']*F); ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(F),'-i','-','-i',wv,'-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart','-c:a','aac','-b:a','160k','-ar','48000','-af','loudnorm=I=-16:TP=-1.5','-t',str(n/F),OUT],stdin=subprocess.PIPE)
    with mp.Pool(4) as p:
        for f in p.imap(frame,range(n),8): ff.stdin.write(f.tobytes())
    ff.stdin.close(); ff.wait(); os.remove(wv); print(OUT,n)
