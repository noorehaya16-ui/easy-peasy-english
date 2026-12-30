import json,sys,os,re,subprocess
sys.path.insert(0,'../kok')
import soundfile as sf,numpy as np
from kokoro_onnx import Kokoro
from say import ph
import onnxruntime as ort
so=ort.SessionOptions();so.intra_op_num_threads=1
k=Kokoro.from_session(ort.InferenceSession('../kok/kokoro.onnx',so,providers=['CPUExecutionProvider']),'../kok/voices.bin');O='/home/user/epe-repo/plugins/easy-peasy-lms/assets/accent/';os.makedirs(O,exist_ok=True)
i,n=int(sys.argv[1]),int(sys.argv[2])
for e in json.load(open('d.json'))['E'][i::n]:
    for a,w,s,v in(('us',e[3],e[7],'af_heart'),('uk',e[4],e[8],'bf_emma')):
        f=O+f'{e[0]}-{a}.mp3'
        if os.path.exists(f): continue
        o=[]
        for t in(w[0].upper()+w[1:]+'.',s):
            p=ph(t,a)
            if e[0]=='address' and a=='us': p=p.replace('ədɹˈɛs','ˈædɹˌɛs')
            x,sr=k.create(p,voice=v,speed=.88,is_phonemes=True);o+=[x,np.zeros(int(sr*.35),dtype=np.float32)]
        W=f'/tmp/ac{i}.wav';sf.write(W,np.concatenate(o),sr)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',W,'-af','loudnorm=I=-18:TP=-2','-ar','24000','-ac','1','-b:a','40k','-f','mp3',f+'.part'],check=True);os.replace(f+'.part',f)
