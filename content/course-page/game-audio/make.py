import os,subprocess,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('m.onnx','voices.bin');O='/home/user/easy-peasy-english/content/course-page/game-audio';os.makedirs(O,exist_ok=True)
L={'where-cat':'Where is the cat?','find-ball':'Find the ball.','which-lion':'Which one is the lion?','yes-cat':'Yes! This is a cat.','yes-ball':'Yes! It is a ball.','yes-lion':'Great! That is the lion.',
'cat':'Cat.','dog':'Dog.','ball':'Ball.','lion':'Lion.','kite':'Kite.','brother':'This is my brother.','cap':'She has a red cap.','seven':'I wake up at seven.',
'went':'Yesterday, we went to the park.','writing':'Look! She is writing a story now.','give':'Tomorrow, they will give a speech.'}
for n,t in L.items():
    a,sr=k.create(t,voice='af_heart',speed=.85,lang='en-us');sf.write('t.wav',a,sr)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','t.wav','-af','silenceremove=start_periods=1:start_threshold=-50dB,adelay=60,apad=pad_dur=0.15,loudnorm=I=-16:TP=-1.5','-ar','44100','-ac','1','-b:a','64k',f'{O}/{n}.mp3'],check=True)
    print(n,round(len(a)/sr,2),os.path.getsize(f'{O}/{n}.mp3'))
