"""python voice.py VIDEO.json OUT_FOLDER [HOW_MANY_ITEMS]
Free voice (Kokoro 82M, Apache 2.0 licence). Makes voice.wav and times.json. English and Urdu are spoken by their own voices."""
import sys,json,os,re,numpy as np,soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
HOME=os.environ.get('KOKORO','/tmp/w/tts'); UR=os.environ.get('UR','hf_alpha'); EN=os.environ.get('EN','af_heart'); R=24000
k=Kokoro(HOME+'/k.onnx',HOME+'/voices.bin'); d=json.load(open(sys.argv[1])); out=sys.argv[2]; n=int(sys.argv[3]) if len(sys.argv)>3 else len(d['items']); os.makedirs(out,exist_ok=True)
A=[];T=0.;S=[]
def trim(x):
    i=np.where(abs(x)>.008)[0]; x=x[max(0,i[0]-600):i[-1]+1800]; return x/max(.05,np.sqrt((x**2).mean()))*.085
def say(t,en=False,speed=1.):
    global T
    x,_=k.create(t,voice=EN if en else UR,speed=speed,lang='en-us' if en else 'hi'); x=np.tanh(trim(x)*1.05); a=T; A.append(x.astype(np.float32)); T+=len(x)/R; return [round(a,3),round(T,3)]
def gap(s):
    global T
    A.append(np.zeros(int(s*R),np.float32)); T+=int(s*R)/R
def card(kind,o):
    a=T; gap(.5); t=say(o['say']); gap(.7); S.append(dict(kind=kind,a=a,b=T,talk=[t]))
ASK=["सोचिए, इसका मतलब क्या है?","बताइए, इसका मतलब?","आपके ख़याल में इसका मतलब क्या है?","इसका मतलब सोचिए।"]
card('intro',d['intro'])
for i,o in enumerate(d['items'][:n]):
    s=dict(kind='item',i=i,a=T); gap(.55); s['en']=say(o['en']+('' if o['en'][-1] in '.!?' else '.'),True,.88); gap(.35); s['ask']=say(ASK[i%4]); gap(.15); s['wait']=[T,T+3]; gap(3)
    s['ur']=say(o['hi']); gap(.45); s['ex']=say(o['ex'],True,.9); gap(.35); s['exur']=say(o['exhi']); gap(.35); s['rep']=say(o['en']+'.',True,.8); gap(1.1); s['b']=T; S.append(s)
    if i==9 and n>10: card('mid',d['mid'])
card('outro',d['outro']); gap(1.5); S[-1]['b']=T
sf.write(out+'/voice.wav',np.concatenate(A),R); json.dump(dict(len=T,scenes=S),open(out+'/times.json','w'),indent=0); print('seconds',round(T,1),'scenes',len(S))
