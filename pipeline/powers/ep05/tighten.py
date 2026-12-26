# tighten the pauses of a one-take narration (dramatic ones keep more), then a light tempo lift. usage: tighten.py in.mp3 words.json out.mp3 tempo [index:pause ...]
import sys,json,subprocess,wave,numpy as np
SR=44100; src,wj,out,tempo=sys.argv[1:5]; keep={int(a.split(':')[0]):float(a.split(':')[1]) for a in sys.argv[5:]}
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
h=int(.01*SR); e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]); q=e<max(.006,e.max()*.018)
runs=[];i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]: j+=1
        if j-i>=14: runs.append((i,j))
        i=j
    else: i+=1
W=json.load(open(wj)); segs=[];p=0
for a,b in runs:
    ta,tb=a*.01,b*.01; k=max([n for n,w in enumerate(W) if w[0]<tb-.02] or [-1]); k=max([n for n,w in enumerate(W) if (w[0]+w[1])/2<(ta+tb)/2] or [-1])
    L=keep.get(k,.17); L=min(L,tb-ta)
    if ta<.02: segs.append(x[int(p*SR):0]); p=max(0,tb-.02); continue
    segs.append(x[int(p*SR):int((ta+L/2)*SR)]); p=tb-L/2
segs.append(x[int(p*SR):]); f=int(.004*SR)
y=[]
for s in segs:
    s=s.copy()
    if len(s)>2*f: s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f)
    y.append(s)
y=np.concatenate(y); w=wave.open('/tmp/tt.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/tt.wav','-af',f'atempo={tempo}','-b:a','192k',out]); print(len(x)/SR,len(y)/SR,len(y)/SR/float(tempo),len(runs))
