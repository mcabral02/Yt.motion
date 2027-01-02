import librosa,numpy as np,sys
L=[l.strip() for l in open('/root/blox/str/script.txt') if l.strip()]
for i,l in enumerate(L):
    x,sr=librosa.load(f'/root/blox/str/v1/s{i:02d}.wav',sr=16000); p,_,_=librosa.pyin(x,fmin=80,fmax=420,sr=sr); m=np.nanmedian(p)/1.093
    print(f'{i:02d} {12*np.log2(m/185):+.2f} {len(x)/sr:.2f}s {len(l.split())/(len(x)/sr):.1f}w/s {l[:50]}')
