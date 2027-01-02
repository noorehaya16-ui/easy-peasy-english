import sys,time,json,torch,soundfile as sf
torch.set_num_threads(4)
import voxcpm.model.utils as U
from voxcpm import VoxCPM
t=time.time(); m=VoxCPM.from_pretrained('/tmp/w/vx/m',load_denoiser=False,optimize=False,device='cpu'); print('load',round(time.time()-t),m.tts_model.config.dtype,flush=True)
R=m.tts_model.sample_rate
for j in json.load(open(sys.argv[1])):
    t=time.time(); torch.manual_seed(j.get('seed',1)); k={a:j[a] for a in('reference_wav_path','prompt_wav_path','prompt_text') if a in j}
    w=m.generate(text=j['text'],cfg_value=2.0,inference_timesteps=j.get('steps',10),**k); sf.write(j['out'],w,R); print(j['out'],round(len(w)/R,1),'s in',round(time.time()-t),flush=True)
