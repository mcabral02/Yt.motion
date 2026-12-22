# Soundtrack for lab.js: capsule ticks timed from the same spin curve, near-miss, landing, magic swap, hero hit, time freeze
import numpy as np, subprocess, wave
from scipy.signal import butter, lfilter
SR=48000; FPS=30; NF=213; LAND,T0,T1,T2,HIT,FREEZE=86,98,112,142,148,157; VA,VB,VC=.10,LAND/FPS+.05,4.75
N=int(SR*NF/FPS); X=np.arange(N)/SR; TAU=2*np.pi; rng=np.random.default_rng(5); mix=np.zeros((N,2)); S=lambda f:f/FPS
def bo(t,s): t=np.clip(t,0,1)-1; return 1+(s+1)*t**3+s*t*t
def pos(t): return np.where(t<2.05,-.66-10.6*np.power(np.clip(1-t/2.05,0,1),2.3),np.where(t<2.6,-.66+.19*np.power(np.clip((t-2.05)/.55,0,1),.8),-.47+.47*bo((t-2.6)/.42,2.4)))
def put(s,t,g=1.,pan=0.):
    i=int(t*SR); s=s[:max(0,N-i)]; mix[i:i+len(s),0]+=s*g*np.sqrt((1-pan)/2)*1.41; mix[i:i+len(s),1]+=s*g*np.sqrt((1+pan)/2)*1.41
x=lambda d:np.arange(int(d*SR))/SR
def env(t,a,d): return np.minimum(1,t/a)*np.exp(-t/d)
def band(s,a,b,o=2): B=butter(o,[a/(SR/2),b/(SR/2)],'band'); return lfilter(*B,s)
nz=lambda n:rng.normal(0,1,n)
p=pos(X); k=np.floor(-p+.5); cr=np.where(np.diff(k)!=0)[0]; scale=[523,587,659,784,880,1047,1175,1319]
for c in cr:                                                   # glassy tick per capsule, its own note
    t=x(.16); f=scale[int(k[c+1])%8]; put((np.sin(TAU*f*2*t)*.5+np.sin(TAU*f*3.01*t)*.25)*env(t,.001,.035)+band(nz(len(t)),1500,6000)*env(t,.0005,.006)*.8,c/SR,.42)
v=np.abs(np.gradient(p))*SR; wh=band(nz(N),250,2600)*np.clip(v/11,0,1)**1.3; mix+=wh[:,None]*.34
t=x(.6); put(band(nz(len(t)),300,5000)*env(t,.005,.16),0,.35)                      # opening swoosh, frame 0
for h in(2.08,2.24,2.40,2.54): t=x(.16); put(np.sin(TAU*(48+30*np.exp(-t*40))*t)*env(t,.002,.05),h,.75)   # heartbeat on the near miss
t=x(.6); put(np.sin(TAU*np.cumsum(180+900*(t/.6)**2)/SR)*(t/.6)**2,2.22,.10)
def boom(at,g,f0=48): t=x(1.3); put(np.sin(TAU*np.cumsum(f0+90*np.exp(-t*22))/SR)*env(t,.002,.34),at,g); t=x(.3); put(band(nz(len(t)),200,7000)*env(t,.0008,.05),at,g*.55)
def bell(at,f,g,d=.55,pan=0): t=x(1.6); put((np.sin(TAU*f*t)+.4*np.sin(TAU*f*2.76*t)*np.exp(-t*5)+.2*np.sin(TAU*f*5.4*t)*np.exp(-t*12))*env(t,.002,d),at,g,pan)
boom(S(LAND)-.05,.8)
for i,f in enumerate([784,988,1175,1568]): bell(S(LAND)+i*.055,f,.15,.5,(-1)**i*.4)
a,b=S(T0),S(HIT); t=x(b-a); u=t/(b-a)                                            # magic charge: rising shimmer chord
for f,pn in((220,-.4),(277.2,.4),(329.6,0),(440,.3)): put(np.sin(TAU*np.cumsum(f*(1+.5*u**2))/SR+.3*np.sin(TAU*6*t))*u**1.4*(1-u**24),a,.085,pn)
put(band(nz(len(t)),900,7000)*u**2*(.6+.4*np.sin(TAU*(3+9*u)*t))*(1-u**30),a,.12)
for i in range(46): q=rng.random()**.7; bell(a+q*(b-a),rng.choice([1319,1568,1760,2093,2637,3136])*(1+.0*q),.03+.035*q,.18,rng.uniform(-.8,.8))
for i in(0,1): t=x(.32); put(band(nz(len(t)),500,3500)*np.sin(np.pi*t/.32)**2,S(T1)+.12+i*.40,.42,(-1)**i*.5)   # two spins
boom(S(HIT),1.15,42)
for i,f in enumerate([392,494,587,784,988]): bell(S(HIT)+.01,f,.10,.9,(i-2)*.25)
t=x(.5); put(band(nz(len(t)),150,1500)*env(t,.03,.14),S(HIT)+.05,.35)                          # cape
z=S(FREEZE); t=x(.9); put(np.sin(TAU*np.cumsum(1400*np.exp(-t*5)+40)/SR)*env(t,.003,.3),z,.34); boom(z,.55,36)
for i in range(18): bell(z+rng.random()*.35,rng.uniform(2800,5600),.03,.35,rng.uniform(-.8,.8))        # ice crystals
t=x(N/SR-z); put((np.sin(TAU*1245*t)+np.sin(TAU*1249*t))*np.minimum(1,t/.4)*.5,z,.022)
hum=(np.sin(TAU*60*X)*.5+np.sin(TAU*120*X)*.3+lfilter(*butter(1,500/(SR/2)),nz(N))*.8)*np.where(X<z,1,np.exp(-(X-z)*18)); mix+=hum[:,None]*.022   # lab hum dies with time
for i in range(26): at=rng.random()*z; t=x(.07); put(np.sin(TAU*np.cumsum(rng.uniform(350,700)*(1+6*t))/SR)*env(t,.004,.025),at,.045,rng.choice([-.8,.8]))   # tank bubbles
def load(f,ss,d): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss',str(ss),'-i',f,'-t',str(d),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
vo=np.zeros(N)
for s,at in((load('aud/a.mp3',0,2.2),VA),(load('aud/b.mp3',0,.98),VB),(load('aud/b.mp3',1.12,2.12),VC)):
    n=int(.03*SR); s=s.copy(); s[-n:]*=np.linspace(1,0,n); i=int(at*SR); s=s[:N-i]; vo[i:i+len(s)]+=s
w=int(.12*SR); d=np.clip(np.convolve((np.abs(vo)>.03).astype(float),np.ones(w)/w,'same')*2,0,1); mix*=(1-.5*d)[:,None]
vo*=.8/np.abs(vo).max(); out=np.tanh((mix*.62+vo[:,None])*1.05); out*=.89/np.abs(out).max(); out[-int(.08*SR):]*=np.linspace(1,0,int(.08*SR))[:,None]
f=wave.open('lab_mix.wav','wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((out*32767).astype('<i2').tobytes()); f.close(); print('ok',len(cr),'ticks at',np.round(cr/SR,2)[-6:],'vo/mix rms',vo.std().round(3),(mix*.62).std().round(3))
