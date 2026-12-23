# Soundtrack for lab.js: capsule ticks timed from the same spin curve, near-miss, landing, magic swap, hero hit, time freeze
import numpy as np, subprocess, wave
from scipy.signal import butter, lfilter
SR=48000; FPS=30; NF=2009; C0=6.95; LAND,T0,T1,T2,HIT,FREEZE=86,98,112,142,148,157; VA,VB,VC=.10,LAND/FPS+.05,4.75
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
boom(S(LAND)-.05,.45)
for i,f in enumerate([784,988,1175,1568]): bell(S(LAND)+i*.055,f,.09,.4,(-1)**i*.4)
a,b=S(T0),S(HIT); t=x(b-a); u=t/(b-a)                                            # magic charge: rising shimmer chord
for f,pn in((220,-.4),(277.2,.4),(329.6,0),(440,.3)): put(np.sin(TAU*np.cumsum(f*(1+.5*u**2))/SR+.3*np.sin(TAU*6*t))*u**1.4*(1-u**24),a,.085,pn)
put(band(nz(len(t)),900,7000)*u**2*(.6+.4*np.sin(TAU*(3+9*u)*t))*(1-u**30),a,.12)
for i in range(46): q=rng.random()**.7; bell(a+q*(b-a),rng.choice([1319,1568,1760,2093,2637,3136])*(1+.0*q),.03+.035*q,.18,rng.uniform(-.8,.8))
for i in(0,1): t=x(.32); put(band(nz(len(t)),500,3500)*np.sin(np.pi*t/.32)**2,S(T1)+.12+i*.40,.42,(-1)**i*.5)   # two spins
boom(S(HIT),1.15,42)
for i,f in enumerate([392,494,587,784,988]): bell(S(HIT)+.01,f,.10,.9,(i-2)*.25)
t=x(.5); put(band(nz(len(t)),150,1500)*env(t,.03,.14),S(HIT)+.05,.35)                          # cape
humx=(np.sin(TAU*60*X)*.5+np.sin(TAU*120*X)*.3+lfilter(*butter(1,500/(SR/2)),nz(N))*.8); gate=np.where(X<C0,1,0)+np.where(X>C0+57.14,1,0); gate=np.convolve(gate,np.ones(2400)/2400,'same'); mix+=(humx*gate)[:,None]*.022
for i in range(26): at=rng.random()*6.9; t=x(.07); put(np.sin(TAU*np.cumsum(rng.uniform(350,700)*(1+6*t))/SR)*env(t,.004,.025),at,.045,rng.choice([-.8,.8]))   # tank bubbles

# ---------------- episode 2 beats (e = seconds into the narration)
E=lambda e:C0+e
def whoosh(e,g=.3,a=300,b=3500,d=.35): t=x(d); put(band(nz(len(t)),a,b)*np.sin(np.pi*t/d)**2,E(e)-d*.45,g)
def tick(e,f=1500,g=.22): t=x(.08); put(np.sin(TAU*f*t)*env(t,.001,.018),E(e),g)
def stamp(e,g=.6): t=x(.25); put(np.sin(TAU*(70+120*np.exp(-t*50))*t)*env(t,.001,.07)+band(nz(len(t)),300,4000)*env(t,.0005,.02)*.7,E(e),g)
def bed(a,b,lo,hi,g,fl=1.7,fa=.12,fb=.12):                                                    # continuous wind / air between two moments
    t=X-E(a); L=b-a; w=np.clip(t/fa,0,1)*np.clip((L-t)/fb,0,1); mix[:]+=(band(nz(N),lo,hi)*(.78+.22*np.sin(TAU*fl*X))*w*g)[:,None]
def flap(e,g=.25,n=6,r=11):                                                                     # wings
    for i in range(n): t=x(.07); put(band(nz(len(t)),300,2600)*np.sin(np.pi*t/.07)**2,E(e)+i/r,g*(1-.06*i))
def coo(e,g=.16,p=0):
    for o,f,d in((0,330,.16),(.2,410,.34),(.6,350,.2)): t=x(d); put(np.sin(TAU*np.cumsum(f*(1+.06*np.sin(TAU*22*t))+20*np.sin(np.pi*t/d))/SR)*np.sin(np.pi*t/d)**1.2,E(e+o),g,p)
for e in (0,5.02,6.98,10.1,13.16,17.92,20.4,25.8,31.76,37.72,42.62,50.52,55.44): whoosh(e,.26)
bed(0,4.0,80,500,.09,.4); bed(37.8,57.1,80,500,.07,.4,.3,.05)                                  # quiet street
for a_ in (.4,.7,1.9,2.2,43.3,43.6,46.9,51.6,52.2,56.2): f=rng.uniform(2600,3900); t=x(.11); put(np.sin(TAU*np.cumsum(f*(1+.25*np.sin(TAU*14*t)))/SR)*np.sin(np.pi*t/.11)**2,E(a_),.04,rng.uniform(-.8,.8))
for i,f in enumerate((523,659,784)): bell(E(.62+[0,.24,.58][i]),f,.12,.4,(i-1)*.4)               # the question lands
t=x(.42); put(np.sin(TAU*np.cumsum(120+500*(t/.42)**2)/SR)*(t/.42)**2*np.minimum(1,(.42-t)/.01),E(3.68),.22); boom(E(4.10),1.0,44); t=x(1.2); put(band(nz(len(t)),200,5000)*env(t,.01,.32),E(4.10),.5)   # lift-off
bed(4.3,6.98,300,2400,.17); whoosh(5.95,.45,300,3000,.9)                                        # joy ride, barrel roll
for k,f in enumerate((392,494,587,784)): t=x(1.6); put((np.sin(TAU*f*t)+.4*np.sin(TAU*2*f*t))*env(t,.03,.6),E(5.05)+k*.07,.09,(k-1.5)*.4)
bed(6.98,13.16,250,3400,.33,5.5); t=x(.95); put(np.sin(TAU*np.cumsum(140+420*(t/.95)**1.5)/SR)*np.sin(np.pi*np.clip(t/.95,0,1))**.5,E(7.0),.10); stamp(8.9,.55); stamp(12.0,.5)
for i in range(16): tick(10.7+i*.15,rng.uniform(1500,2600),.05)                                  # drops
bed(13.16,16.84,120,900,.20,.6); flap(13.3,.22,9,5); flap(15.2,.2,8,5); coo(13.95,.15,-.5)
t=x(1.1); put(np.sin(TAU*np.cumsum(300+900*(t/1.1)**2)/SR)*(t/1.1)**2*np.minimum(1,(1.1-t)/.02),E(15.72),.10)
stamp(16.84,1.1); t=x(.7); put(np.sin(TAU*np.cumsum(620*np.exp(-t*3.5)+130+45*np.sin(TAU*17*t))/SR)*env(t,.002,.22),E(16.85),.42); flap(16.95,.3,8,16)      # BONK
for i in range(5): bell(E(17.05+i*.15),1800+(i%3)*330,.045,.16,(-1)**i*.6)                       # stars
bed(17.92,20.4,300,3000,.25,2.5); t=x(2.2); put(np.sin(TAU*np.cumsum(180+650*(t/2.2)**1.4)/SR)*np.minimum(1,t/.2)*np.minimum(1,(2.2-t)/.1),E(18.1),.07); boom(E(18.45),.5,50); flap(18.7,.12,5,14)
bed(20.4,29.8,200,1300,.10,.25,.3,.2); t=x(4.2); put((band(nz(len(t)),60,320)+.15*np.sin(TAU*170*t))*np.sin(np.pi*t/4.2)**2,E(20.6),.42,.1)                    # thin wind, airliner passes
for i in range(26): bell(E(21.5+2.0*(i/26)**.8+rng.random()*.1),rng.uniform(2600,5400),.030,.28,rng.uniform(-.8,.8))      # frost creeps in
for e in np.arange(22.6,25.7,.085): tick(e,1050+120*rng.random(),.055)                          # teeth
stamp(24.86,.6)
for i in range(30): tick(26.36+i*.02+rng.random()*.02,rng.uniform(700,1700),.10)                 # oxygen pops away
stamp(26.4,.55)
for e in np.arange(27.0,29.3,.55): q=(e-27)/2.3; t=x(.2); [put(np.sin(TAU*(50+26*np.exp(-t*40))*t)*env(t,.002,.055),E(e+o),(.55+.4*q)*g) for o,g in((0,1),(.17,.7))]
for e in np.arange(28.0,29.2,.12): tick(e,2100,.07)
t=x(1.0); put(np.sin(TAU*np.cumsum(420*np.exp(-t*2.6)+40)/SR)*env(t,.01,.4),E(29.1),.40)         # lights out
t=x(1.05); put(np.sin(TAU*np.cumsum(1500*np.exp(-t*1.5)+120)/SR)*np.minimum(1,t/.03)*np.minimum(1,(1.05-t)/.1),E(30.72),.13); tick(30.70,900,.25)      # cartoon drop whistle
bed(30.9,37.72,250,2600,.26,1.9,.6,.03)
for i in range(18): tick(32.75+i*.075,rng.uniform(900,2300),.06)                                  # oxygen comes back
for i,f in enumerate([523,659,784,1047]): bell(E(34.5)+i*.05,f,.10,.4,(i-1.5)*.4)
stamp(35.36,.7); t=x(1.5); put((np.sin(TAU*np.cumsum(500+260*(t/1.5))/SR)*.5+np.sin(TAU*np.cumsum(507+300*(t/1.5))/SR)*.4)*(.5+.5*np.sin(TAU*7*t))*np.minimum(1,t/.1)*np.minimum(1,(1.5-t)/.02),E(36.2),.10)      # alarm
t=x(1.0); put(np.sin(TAU*np.cumsum(1900-1250*(t/1.0)**1.3)/SR)*(t/1.0)**.7*np.minimum(1,(1.0-t)/.02),E(37.84),.14)                                      # incoming whistle
boom(E(38.86),1.5,38); boom(E(38.88),.9,55); t=x(1.4); put(band(nz(len(t)),90,2600)*env(t,.002,.30),E(38.86),.9)
for i in range(20): t=x(.06); put(band(nz(len(t)),500,3500)*env(t,.001,.014),E(39.1+1.3*rng.random()**1.2),.28*rng.random(),rng.uniform(-.7,.7))       # rubble
for i in range(12): tick(39.75+i*.12,500+60*i,.12)                                                # 12 floors stack up
stamp(41.22,.6); t=x(.6); put(np.sin(TAU*np.cumsum(1200-900*(t/.6))/SR)*np.sin(np.pi*t/.6)**.5,E(41.22),.08); stamp(41.84,.7)
for i in range(3): bell(E(44.3+i*.42),[660,587,523][i],.07,.35)
t=x(1.8); put(np.sin(TAU*np.cumsum(230+14*np.sin(TAU*3*t))/SR)*np.sin(np.pi*t/1.8),E(46.5),.09); stamp(47.95,.5)
t=x(.9); put(np.sin(TAU*np.cumsum(520*np.exp(-t*2.4)+90+60*np.exp(-t*3)*np.sin(TAU*9*t))/SR)*env(t,.01,.32),E(48.5),.36); t=x(.4); put(band(nz(len(t)),250,2400)*env(t,.004,.08),E(48.95),.6)      # sproing + wet slap
for i in range(6): tick(49.75+i*.11,1700-150*i,.08)
t=x(4.0); put(band(nz(len(t)),200,1300)*(.5+.5*np.sin(TAU*.6*t))*np.sin(np.pi*t/4)**.6,E(51.0),.10); coo(51.45,.12,.5); coo(54.85,.20,.5); stamp(54.67,.6)
flap(55.5,.14,4,13); coo(56.35,.14,.1)
for e,f in((55.66,392),(55.95,330)): bell(E(e),f,.10,.35)
L0=E(57.14); T9=NF/FPS-L0; D=11.89*T9/2                                                                                               # wheel spins back up into the loop
bell(L0,1568,.14,.6); bell(L0+.06,2093,.10,.6); t=x(.4); put(band(nz(len(t)),800,7000)*env(t,.002,.1),L0,.35)
u=np.clip((X-L0)/T9,0,1); pl=np.where(X>=L0,-D*(1-u*u),0); kk=np.floor(-pl+.5); 
for c in np.where((np.diff(kk)!=0)&(X[1:]>L0+.02))[0]: t=x(.16); f=scale[int(kk[c+1])%8]; put((np.sin(TAU*f*2*t)*.5+np.sin(TAU*f*3.01*t)*.25)*env(t,.001,.035)+band(nz(len(t)),1500,6000)*env(t,.0005,.006)*.8,c/SR,.36)
mix+=(band(nz(N),250,2600)*np.where(X>=L0,u,0)**1.3)[:,None]*.30
# soft music bed: a plucked minor pulse, original, very quiet; thins out while time is frozen
bpm=104; st=60/bpm/2; seq=[220,261.6,329.6,392,329.6,261.6,246.9,293.7]; bass=[55,55,43.65,49]
mbed=np.zeros(N)
def bp(s,t0,g):
    i=int(t0*SR); q=s[:max(0,N-i)]; mbed[i:i+len(q)]+=q*g
for k in range(int(N/SR/st)):
    t0=k*st; bar=(k//16)%4; mul=[1,1,.794,.891][bar]; t=x(.5); f=seq[k%8]*mul; e=t0-C0; q=.45 if 25.8<e<30.7 else 1
    bp((np.sin(TAU*f*t)+.35*np.sin(TAU*2*f*t)*np.exp(-t*9))*env(t,.004,.13),t0,.5*q)
    if k%4==0: t=x(.9); bp((np.sin(TAU*bass[bar]*t)+.4*np.sin(TAU*2*bass[bar]*t))*env(t,.01,.32),t0,.9)
mix+=mbed[:,None]*.085
FG=1.45
def load(f,ss,d): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss',str(ss),'-i',f,'-t',str(d),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
vo=np.zeros(N)
for s,at in((load('aud/ep02/a.mp3',0,2.2),VA),(load('aud/ep02/b.mp3',0,.74)*FG,VB+.08),(load('aud/ep02/b.mp3',.80,2.24),4.62),(load('aud/ep02/c.mp3',0,59.44),C0)):
    n=int(.03*SR); s=s.copy(); s[-n:]*=np.linspace(1,0,n); i=int(at*SR); s=s[:N-i]; vo[i:i+len(s)]+=s
w=int(.12*SR); d=np.clip(np.convolve((np.abs(vo)>.03).astype(float),np.ones(w)/w,'same')*2,0,1); mix*=(1-.55*d)[:,None]
vo*=.85/np.abs(vo).max(); out=np.tanh((mix*.62+vo[:,None])*1.05); out*=.89/np.abs(out).max(); out[-int(.08*SR):]*=np.linspace(1,0,int(.08*SR))[:,None]
f=wave.open('ep02_mix.wav','wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((out*32767).astype('<i2').tobytes()); f.close(); print('ok',len(cr),'ticks at',np.round(cr/SR,2)[-6:],'vo/mix rms',vo.std().round(3),(mix*.62).std().round(3))
