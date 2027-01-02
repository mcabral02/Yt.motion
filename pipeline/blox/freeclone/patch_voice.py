# regenerate stubborn chunks in smaller pieces and pick the take closest to 185 Hz; writes sNN.wav like gen_voice.py
import sys,os,subprocess,numpy as np,torch,torchaudio,librosa
from chatterbox.tts import ChatterboxTTS
torch.set_num_threads(2); D='/root/blox/str/v1'; L=[l.strip() for l in open('/root/blox/str/pscript.txt') if l.strip()]
m=ChatterboxTTS.from_pretrained(device='cpu'); m.prepare_conditionals('/root/vc/ref2.wav',exaggeration=.5)
for j in map(int,sys.argv[1:]):
    best=None
    for k in range(4):
        torch.manual_seed(9500+100*j+k); w=m.generate(L[j],exaggeration=.5,cfg_weight=.4,temperature=.6); f=f'{D}/p{j:02d}_{k}.wav'; torchaudio.save(f,w,m.sr); x=w.numpy().ravel()
        p,_,_=librosa.pyin(librosa.resample(x,orig_sr=m.sr,target_sr=16000),fmin=80,fmax=400,sr=16000); st=12*np.log2(np.nanmedian(p)/185) if np.isfinite(np.nanmedian(p)) else 20.0; dur=len(x)/m.sr; n=len(L[j].split()); ok=.22*n<dur<1.0+.5*n
        print(j,k,round(float(st),2),round(dur,1),ok,flush=True); sc=abs(st)+(0 if ok else 10)
        if best is None or sc<best[0]: best=(sc,f,x)
        if sc<1.2: break
    _,f,x=best; g=20*np.log10(.1/np.sqrt(np.mean(x[np.abs(x)>.02]**2)+1e-9))
    subprocess.run(['ffmpeg','-y','-v','error','-i',f,'-af',f'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,volume={g:.2f}dB,aresample=44100,asetrate={44100*1.093:.0f},aresample=48000','-ac','1','-ar','48000',f'{D}/s{j:02d}.wav'],check=True); print('USED',j,f,round(best[0],2),flush=True)
subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',f'{D}/list.txt','-ac','1','-ar','48000',f'{D}/voice.wav'],check=True); print('PATCH_EXIT')
