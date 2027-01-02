import subprocess,numpy as np,json,sys
from scipy.signal import butter,lfilter
def L(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
B=butter(2,[200/8000,5000/8000],'band')  # the range speech lives in
m=lfilter(*B,L(sys.argv[1])); v=lfilter(*B,L(sys.argv[2])); n=min(len(m),len(v)); m=m[:n];v=v[:n]; W=json.load(open(sys.argv[3])); o=[]
for a,b,w in W:
    i,j=int(a*16000),int(b*16000)
    if j-i<1600: continue
    x,y=v[i:j],m[i:j]; g=(x@y)/(x@x+1e-9); r=y-g*x; o.append((round(float(20*np.log10(np.std(g*x)/(np.std(r)+1e-9))),1),w,a))
o.sort(); print(o[:12],'median',np.median([q[0] for q in o]))
