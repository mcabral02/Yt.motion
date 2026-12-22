# Soundtrack for lab.js: capsule ticks timed from the same spin curve, near-miss, landing, magic swap, hero hit, time freeze
import numpy as np, subprocess, wave
from scipy.signal import butter, lfilter
SR=48000; FPS=30; NF=1821; C0=6.95; LAND,T0,T1,T2,HIT,FREEZE=86,98,112,142,148,157; VA,VB,VC=.10,LAND/FPS+.05,4.75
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
t=x(C0+42.1-z); put((np.sin(TAU*1245*t)+np.sin(TAU*1249*t))*np.minimum(1,t/.4)*.5*np.where(t<3,1,.35),z,.018)
humx=(np.sin(TAU*60*X)*.5+np.sin(TAU*120*X)*.3+lfilter(*butter(1,500/(SR/2)),nz(N))*.8); gate=np.where(X<z,1,np.exp(-(X-z)*18)); gate=np.maximum(gate,np.clip((X-(C0+42.1))/.25,0,1)); mix+=(humx*gate)[:,None]*.022   # lab hum dies with time
for i in range(26): at=rng.random()*z; t=x(.07); put(np.sin(TAU*np.cumsum(rng.uniform(350,700)*(1+6*t))/SR)*env(t,.004,.025),at,.045,rng.choice([-.8,.8]))   # tank bubbles

# ---------------- episode beats (e = seconds into the narration)
E=lambda e:C0+e
def whoosh(e,g=.3,a=300,b=3500,d=.35): t=x(d); put(band(nz(len(t)),a,b)*np.sin(np.pi*t/d)**2,E(e)-d*.45,g)
def tick(e,f=1500,g=.22): t=x(.08); put(np.sin(TAU*f*t)*env(t,.001,.018),E(e),g)
def stamp(e,g=.6): t=x(.25); put(np.sin(TAU*(70+120*np.exp(-t*50))*t)*env(t,.001,.07)+band(nz(len(t)),300,4000)*env(t,.0005,.02)*.7,E(e),g)
def freeze(e,g=.3): t=x(.7); put(np.sin(TAU*np.cumsum(1500*np.exp(-t*6)+50)/SR)*env(t,.002,.2),E(e),g); [bell(E(e)+rng.random()*.25,rng.uniform(2800,5600),.03,.3,rng.uniform(-.8,.8)) for _ in range(12)]
for e in (3.38,7.82,10.36,13.68,22.92,29.0,33.58,38.5,42.12,49.24): whoosh(e)
t=x(1.2); put(np.sin(TAU*np.cumsum(160*np.exp(-t*3)+32)/SR)*env(t,.003,.4),E(2.42),.9)                        # lights out
t=x(3.1); put((np.sin(TAU*660*t)*.4+np.sin(TAU*990*t)*.3)*(.6+.4*np.sin(TAU*7*t))*np.minimum(1,t/.3)*np.minimum(1,(3.1-t)/.05),E(3.5),.045)   # light humming
freeze(6.62); 
for i in range(7): tick(8.0+i*.2,900-60*i,.10)
stamp(9.54,.45)
t=x(2.1); put(np.sin(TAU*92*t)*(.5+.5*np.sin(TAU*2.39*t))*np.minimum(1,t/.1)*np.minimum(1,(2.1-t)/.02),E(10.5),.34); freeze(12.6)     # speaker throb, then nothing
for e in (14.15,14.62,15.1): t=x(.12); put(band(nz(len(t)),100,900)*env(t,.001,.03)+np.sin(TAU*95*t)*env(t,.001,.03),E(e),.6)       # steps
stamp(15.42,.8)
for k in range(40): tick(17.5+k*.03,rng.uniform(1800,4200),.05)
stamp(19.2,.9); t=x(1.0); put(band(nz(len(t)),60,500)*np.minimum(1,t/.7)*np.minimum(1,(1.0-t)/.1),E(20.45),.9); stamp(21.4,1.0)      # locks, concrete grinds shut
for k in range(9): t=x(.1); put(band(nz(len(t)),400,1500)*env(t,.01,.03),E(16.4+k*.12),.12)                                              # straining creak
t=x(1.0); put(band(nz(len(t)),700,3800)*(t/1.0)**1.5*np.minimum(1,(1.0-t)/.02),E(23.45),.38)                                              # inhale that stops dead
stamp(24.5,.6)
for e in np.arange(25.0,33.5,.62): q=(e-25)/8.5; t=x(.2); [put(np.sin(TAU*(50+26*np.exp(-t*40))*t)*env(t,.002,.055),E(e+o),(.55+.35*q)*g) for o,g in((0,1),(.17,.7))]   # heartbeat
for e in (29.08,29.8,30.26,30.94): stamp(e,.95)
stamp(32.0,.8)
for e in np.arange(32.85,33.5,.07): tick(e,2100,.13)
t=x(1.0); put(np.sin(TAU*np.cumsum(900*np.exp(-t*1.6))/SR)*np.sin(np.pi*t/1.0)*.8,E(35.9),.16)                                          # time slows
for i,f in enumerate([523,659,784,1047]): bell(E(37.75)+i*.05,f,.10,.4,(i-1.5)*.4)
t=x(1.6); put(np.sin(TAU*np.cumsum(880*np.exp(-t*2.1)+45)/SR)*np.minimum(1,t/.1)*np.minimum(1,(1.6-t)/.2),E(38.95),.20)                # light wave stretching down
t=x(.5); put((np.sin(TAU*147*t)+np.sin(TAU*139*t))*env(t,.005,.18),E(41.3),.28); bell(E(42.15),1568,.10,.5); bell(E(44.86),1047,.12,.6)
whoosh(47.1,.5,200,2000,.6); boom(E(47.35),1.0,44); t=x(.4); put(band(nz(len(t)),150,1800)*env(t,.002,.09),E(47.36),.6)                 # faceplant
for k in range(4): t=x(.17); put(band(nz(len(t)),900,4200)*np.sin(np.pi*t/.17)**2,E(47.68+k*.37),.20)                                    # gasps
for e,f in((49.35,392),(49.5,330)): bell(E(e),f,.10,.35)
L0=E(50.72); T9=NF/FPS-L0; D=11.89*T9/2                                                                                               # wheel spins back up into the loop
bell(L0,1568,.14,.6); bell(L0+.06,2093,.10,.6); t=x(.4); put(band(nz(len(t)),800,7000)*env(t,.002,.1),L0,.35)
u=np.clip((X-L0)/T9,0,1); pl=np.where(X>=L0,-D*(1-u*u),0); kk=np.floor(-pl+.5); 
for c in np.where((np.diff(kk)!=0)&(X[1:]>L0+.02))[0]: t=x(.16); f=scale[int(kk[c+1])%8]; put((np.sin(TAU*f*2*t)*.5+np.sin(TAU*f*3.01*t)*.25)*env(t,.001,.035)+band(nz(len(t)),1500,6000)*env(t,.0005,.006)*.8,c/SR,.36)
mix+=(band(nz(N),250,2600)*np.where(X>=L0,u,0)**1.3)[:,None]*.30
# soft music bed: a plucked minor pulse, original, very quiet; thins out while time is frozen
bpm=104; st=60/bpm/2; seq=[220,261.6,329.6,392,329.6,261.6,246.9,293.7]; bass=[55,55,43.65,49]
bed=np.zeros(N)
def bp(s,t0,g):
    i=int(t0*SR); q=s[:max(0,N-i)]; bed[i:i+len(q)]+=q*g
for k in range(int(N/SR/st)):
    t0=k*st; bar=(k//16)%4; mul=[1,1,.794,.891][bar]; t=x(.5); f=seq[k%8]*mul; e=t0-C0; q=.55 if 2.4<e<33.5 else 1
    bp((np.sin(TAU*f*t)+.35*np.sin(TAU*2*f*t)*np.exp(-t*9))*env(t,.004,.13),t0,.5*q)
    if k%4==0: t=x(.9); bp((np.sin(TAU*bass[bar]*t)+.4*np.sin(TAU*2*bass[bar]*t))*env(t,.01,.32),t0,.9)
mix+=bed[:,None]*.085
def load(f,ss,d): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss',str(ss),'-i',f,'-t',str(d),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
vo=np.zeros(N)
for s,at in((load('aud/a.mp3',0,2.2),VA),(load('aud/b.mp3',0,.98),VB),(load('aud/b.mp3',1.12,2.12),VC),(load('aud/c.mp3',0,53.16),C0)):
    n=int(.03*SR); s=s.copy(); s[-n:]*=np.linspace(1,0,n); i=int(at*SR); s=s[:N-i]; vo[i:i+len(s)]+=s
w=int(.12*SR); d=np.clip(np.convolve((np.abs(vo)>.03).astype(float),np.ones(w)/w,'same')*2,0,1); mix*=(1-.55*d)[:,None]
vo*=.85/np.abs(vo).max(); out=np.tanh((mix*.62+vo[:,None])*1.05); out*=.89/np.abs(out).max(); out[-int(.08*SR):]*=np.linspace(1,0,int(.08*SR))[:,None]
f=wave.open('ep_mix.wav','wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((out*32767).astype('<i2').tobytes()); f.close(); print('ok',len(cr),'ticks at',np.round(cr/SR,2)[-6:],'vo/mix rms',vo.std().round(3),(mix*.62).std().round(3))
