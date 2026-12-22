import numpy as np, subprocess, wave
from scipy.signal import butter, lfilter
SR=48000; N=int(SR*221/30); X=np.arange(N)/SR; TAU=2*np.pi; rng=np.random.default_rng(3); mix=np.zeros((N,2)); TL=3.97; TC=5.17
def put(s,t,g=1.,p=0.):
    i=int(t*SR); s=s[:max(0,N-i)]; mix[i:i+len(s),0]+=s*g*np.sqrt((1-p)/2)*1.41; mix[i:i+len(s),1]+=s*g*np.sqrt((1+p)/2)*1.41
x=lambda d:np.arange(int(d*SR))/SR
env=lambda t,a,d:np.minimum(1,t/a)*np.exp(-t/d)
def band(s,a,b): return lfilter(*butter(2,[a/(SR/2),b/(SR/2)],'band'),s)
nz=lambda n:rng.normal(0,1,n)
st=np.clip((TC-X)/.2,0,1); mix+=(band(nz(N),80,500)*(.6+.4*np.sin(TAU*.4*X))*st*.10)[:,None]           # street bed
for a in (.05,.32,.95,1.2,2.2,2.36,3.0):                                                              # birds
    f=rng.uniform(2600,3900); t=x(.11); put(np.sin(TAU*np.cumsum(f*(1+.25*np.sin(TAU*14*t)))/SR)*np.sin(np.pi*t/.11)**2,a,.05,rng.uniform(-.8,.8))
for a in (1.7,1.86): t=x(.11); put((np.sin(TAU*440*t)+np.sin(TAU*554*t))*np.minimum(1,t/.01)*np.minimum(1,(.11-t)/.02),a,.035,.7)   # toy horn
t=x(.45); put(band(nz(len(t)),500,6000)*env(t,.005,.12),0,.35); 
for i,f in enumerate((784,988,1175)): t=x(1); put(np.sin(TAU*f*t)*env(t,.002,.25),.02+i*.05,.08)
t=x(.4); put(np.sin(TAU*np.cumsum(120+500*(t/.4)**2)/SR)*(t/.4)**2*np.minimum(1,(.4-t)/.01),TL-.4,.22)     # charge
t=x(1.4); put(np.sin(TAU*np.cumsum(44+100*np.exp(-t*20))/SR)*env(t,.002,.38),TL,1.0); t=x(1.2); put(band(nz(len(t)),200,5000)*env(t,.01,.32),TL,.55)
wd=np.clip((X-TL-.2)/.6,0,1); mix+=(band(nz(N),300,2400)*(.75+.25*np.sin(TAU*1.7*X))*wd*.20)[:,None]                          # wind
t=x(.5); put(band(nz(len(t)),300,4000)*np.sin(np.pi*t/.5)**2,TC-.25,.45)
for k,(f) in enumerate((392,494,587,784)): t=x(1.8); put((np.sin(TAU*f*t)+.4*np.sin(TAU*2*f*t))*env(t,.03,.7),TC+k*.07,.10,(k-1.5)*.4)
s60=60/104/2
for k in range(int(N/SR/s60)): t=x(.5); f=[261.6,329.6,392,523,392,329.6,293.7,349.2][k%8]; put(np.sin(TAU*f*t)*env(t,.004,.13),k*s60,.05)
v=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i','aud/fly_q.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float); vo=np.zeros(N); i=int(.15*SR); vo[i:i+len(v)]=v*.85/np.abs(v).max()
w=int(.12*SR); d=np.clip(np.convolve((np.abs(vo)>.03).astype(float),np.ones(w)/w,'same')*2,0,1); mix*=(1-.5*d)[:,None]
o=np.tanh(mix*.7+vo[:,None]); o*=.89/np.abs(o).max(); o[-4000:]*=np.linspace(1,0,4000)[:,None]
f=wave.open('st_mix.wav','wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((o*32767).astype('<i2').tobytes()); f.close()
