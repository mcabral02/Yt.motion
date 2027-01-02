# check.py video : every frame for black blocks / dark, then the spoken text
import sys,subprocess,numpy as np
v=sys.argv[1]; p=subprocess.Popen(['ffmpeg','-v','error','-i',v,'-vf','scale=90:160','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE); n=0; bad=[]; prev=None; froz=0
while True:
    b=p.stdout.read(90*160*3)
    if len(b)<90*160*3: break
    a=np.frombuffer(b,np.uint8).reshape(160,90,3).astype(float).mean(2); g=a.reshape(16,10,9,10).mean((1,3))
    if (g<4).any() or a.mean()<42 or a.mean()>225: bad.append((n,int((g<4).sum()),int(a.mean())))
    if prev is not None and abs(a-prev).max()<0.5: froz+=1
    prev=a; n+=1
print('frames',n,'bad',bad[:30],len(bad),'identical',froz)
from faster_whisper import WhisperModel
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',v,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32); m=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=2); s,_=m.transcribe(a,beam_size=1); print(' '.join(q.text.strip() for q in s))
