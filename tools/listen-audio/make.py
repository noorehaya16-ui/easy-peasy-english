# makes mp3s for parts.json; safe to restart. argv: shard n
import json,sys,os,subprocess,re
import soundfile as sf, numpy as np, onnxruntime as ort
from kokoro_onnx import Kokoro
S='/tmp/claude-0/s/986581841108/scratchpad/'
i,n=int(sys.argv[1]),int(sys.argv[2])
so=ort.SessionOptions();so.intra_op_num_threads=1
from say import ph
k=Kokoro.from_session(ort.InferenceSession(S+'kok/kokoro.onnx',so,providers=['CPUExecutionProvider']),S+'kok/voices.bin')
V={'us':dict(f1='af_heart',f2='af_bella',f3='af_sarah',m1='am_michael',m2='am_fenrir',m3='am_puck'),
   'uk':dict(f1='bf_emma',f2='bf_isabella',f3='bf_alice',m1='bm_george',m2='bm_fable',m3='bm_lewis')}
os.makedirs(S+'mp3',exist_ok=True)
P=json.load(open(S+'parts.json'))
order=sorted(P,key=lambda x:(P[x]['id']!=418,P[x]['level'] in('phonics',),x))
for j,key in enumerate(order):
    if j%n!=i: continue
    kid=P[key]['level'] in('pre-a1','phonics','a1','a2')
    for acc in('us','uk'):
        out=S+f'mp3/{key}-{acc}.mp3'
        if os.path.exists(out): continue
        o=[]
        try:
            for x in P[key]['lines']:
                a,sr=k.create(ph(x['t'],acc),voice=V[acc][x['v']],speed=.88 if kid else .92 if P[key]['level']=='basic' else 1,is_phonemes=True)
                o+=[a,np.zeros(int(sr*.45),dtype=np.float32)]
            w=f'/tmp/g{i}.wav';sf.write(w,np.concatenate(o),sr)
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af','loudnorm=I=-18:TP=-2','-ar','24000','-ac','1','-b:a','48k','-f','mp3',out+'.part'],check=True)
            os.replace(out+'.part',out);print(key,acc,P[key]['id'],flush=True)
        except Exception as e: print('ERR',key,P[key]['id'],repr(e)[:200],flush=True)
