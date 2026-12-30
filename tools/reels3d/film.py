"""python film.py shots01 places_dir pictures_dir words_dir out.mp4 [voice.mp3] [--still 1,5]"""
import sys,os,importlib,subprocess,multiprocessing as mp; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from puppet import *
cv2.setNumThreads(1); A=[a for a in sys.argv[1:]]; still=None
if '--still' in A: i=A.index('--still'); still=[float(x) for x in A[i+1].split(',')]; del A[i:i+2]
S=importlib.import_module(A[0]); PL,PIC,WD,OUT=A[1:5]; VOICE=A[5] if len(A)>5 else None; W,H,F=1080,1920,30; ENV=None
if VOICE:
    r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',VOICE,'-f','s16le','-ac','1','-ar','24000','-'],capture_output=True).stdout,np.int16)/32768.; r=r[:len(r)//800*800].reshape(-1,800); ENV=np.minimum(1,np.sqrt((r**2).mean(1))*5)
_P,_B={},{}
def pup(a):
    k=(a['n'],a['s']); 
    if k not in _P: _P[k]=Puppet(a['n'],f"{PIC}/{a['n']}.png",a['s'])
    return _P[k]
def mouth(t,a):
    b=a.get('talk'); 
    if not b or not b[0]<=t<b[1]: return .22 if a['n']=='109' else .0
    if ENV is not None: return float(ENV[min(len(ENV)-1,int(t*F))])
    x=.42+.38*np.sin(t*19)+.30*np.sin(t*31+1)+.2*np.sin(t*7.3); return float(np.clip(x,0,1)*min(1,(t-b[0])/.08,(b[1]-t)/.1))
back=lambda x:0 if x<=0 else 1 if x>=1 else 1+2.2*(x-1)**3+1.2*(x-1)**2
def frame(i):
    t=i/F; sh=[s for s in S.SHOTS if s[0]<=t][-1]; pl=sh[2]; age=t-sh[0]; ln=sh[1]-sh[0]
    if pl not in _B: _B[pl]=cv2.imread(f'{PL}/{pl}.png').astype(np.float32)/255
    z=1.0+.035*age/ln+.05*np.exp(-age*9); bh,bw=_B[pl].shape[:2]; k=W/bw*z; cx,cy=W/2,620; M=np.float32([[k,0,cx-cx*z],[0,k,cy-cy*z]]); im=cv2.warpAffine(_B[pl],M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    w=cv2.imread(f'{WD}/{i:05d}.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/255; al=w[...,3:]; w=w[...,:3]*al; board=np.dstack([w,al]); capt=board.copy(); board[840:]=0; board[:170]=0; capt[170:840]=0
    b=cv2.warpAffine(board,np.float32([[z,0,cx-cx*z],[0,z,cy-cy*z]]),(W,H)); im=im*(1-b[...,3:])+b[...,:3]*np.float32((.97,.98,.99))
    for a in sh[3]:
        t0=a.get('t0',sh[0]); 
        if not t0<=t<a.get('t1',99): continue
        P=pup(a); m=mouth(t,a); u=t-t0; bt=(t+hash(a['n'])%7*.37)%2.7 if False else (t+int(a['n'])*.37)%2.7; bl=max(0,1-abs(bt-.1)/.1); spk=1. if m>0 or (a.get('talk') and a['talk'][0]<=t<a['talk'][1]) else .35
        tilt=(2.6*np.sin(t*2.7+int(a['n']))+1.3*np.sin(t*5.1))*spk; o=P.frame(t,m,bl,tilt,.5+.5*spk); e=back(u/.38); zz=(1+.05*age/ln)*(.72+.28*e); x=a['x']
        if 'slide' in a and t>a['slide'][0]: q=min(1,(t-a['slide'][0])/.35); q=q*q*(3-2*q); x+=(a['slide'][1]-x)*q
        y=a['y']+(1-e)*260+(-14*abs(np.sin(u*8.5))*np.exp(-u*2.2)); cw=o.shape[1]; Mx=np.float32([[zz,0,x-cw/2*zz],[0,zz,y+(P.h)*(1-zz)*1.0-P.P*zz]])
        # reach the bottom of the picture whatever the pose height is
        bot=y+P.h; Mx[1,2]=max(bot,H+14)-(P.h+P.P)*zz
        o=cv2.warpAffine(o,Mx,(W,H),flags=cv2.INTER_LINEAR); al=o[...,3:]; g=cv2.warpAffine(cv2.GaussianBlur(cv2.resize(o[...,3],(W//4,H//4)),(0,0),9),np.float32([[4,0,16],[0,4,26]]),(W,H))[...,None]; im=im*(1-.34*g*(1-al)); im=im*(1-al)+o[...,:3]*np.float32(S.TINT[pl])
    c=np.zeros((H,W,4),np.float32); c[:capt.shape[0]]=capt; im=im*(1-c[...,3:])+c[...,:3]
    return (im.clip(0,1)*255).astype(np.uint8)
if __name__=='__main__':
    if still:
        for t in still: cv2.imwrite(f'{OUT}-{t}.jpg',frame(int(t*F)))
        sys.exit()
    n=int(S.DUR*F); ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(F),'-i','-']+(['-i',VOICE] if VOICE else [])+['-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart']+(['-c:a','aac','-b:a','160k','-af','apad','-t',str(S.DUR)] if VOICE else [])+[OUT],stdin=subprocess.PIPE)
    with mp.Pool(4) as p:
        for f in p.imap(frame,range(n),4): ff.stdin.write(f.tobytes())
    ff.stdin.close(); ff.wait(); print(OUT,n)
