# episode 5 sound: lab opening + helpers from ep02/epsound02.py, this episode's beats (e = seconds into the narration), then a separate mix for the cold open
src=open('ep02/epsound02.py').read(); a=src.index('for e in (0,5.02,6.98'); head=src[:a].replace('NF=2009','NF=2000').replace('C0+57.14','C0+99'); exec(head)
from numpy import sin,exp,cumsum,clip,minimum
def tone(e,d,fn,g,env2=None,p=0): t=x(d); s=sin(TAU*cumsum(fn(t))/SR)*(env2(t) if env2 is not None else minimum(1,t/.02)*minimum(1,(d-t)/.05)); put(s,E(e),g,p)
def clang(e,g=.5,f=420,d=.5):                                                                    # steel on steel
    t=x(1.2)
    for k,(m,q) in enumerate(((1,1),(2.31,.6),(3.86,.5),(5.42,.35),(7.1,.2))): put(sin(TAU*f*m*t)*env(t,.001,d/(1+k*.6)),E(e),g*q*.30,(-1)**k*.25)
    t=x(.10); put(band(nz(len(t)),900,8000)*env(t,.0005,.012),E(e),g*.7)
def crash(e,g=.9): boom(E(e),g,42); t=x(.9); put(band(nz(len(t)),180,4200)*env(t,.002,.17),E(e),g*.55); clang(e+.02,g*.7,260,.7)
def creak(e,d,g=.18,f=150): t=x(d); put(band(np.sign(sin(TAU*cumsum(f*(1+.35*t/d+.05*sin(TAU*5*t)))/SR)),300,2600)*sin(np.pi*t/d)*(.6+.4*sin(TAU*23*t)),E(e),g)
def crunch(e,g=.5): t=x(.3); put(band(nz(len(t)),250,2400)*env(t,.002,.06)*(.6+.4*sin(TAU*70*t)),E(e),g)
def ratchet(e,n=5,g=.14):
    for i in range(n): tick(e+i*.035,2400+i*120,g)
CUTS=(0,2.95,6.12,9.10,11.15,16.52,19.45,21.58,24.58,30.95,35.22,39.50,41.12,43.74,45.92,49.55,50.62,51.70,52.70,53.45,56.08)
for e in CUTS: whoosh(e,.22)
bed(0,59.6,80,500,.055,.4)
for a_ in (.5,.8,2.0,2.4,7.0,7.3,20.1,28.4,38.4,47.2,54.0,58.0): f=rng.uniform(2600,3900); t=x(.11); put(sin(TAU*cumsum(f*(1+.25*sin(TAU*14*t)))/SR)*sin(np.pi*t/.11)**2,E(a_),.035,rng.uniform(-.8,.8))
for i,f in enumerate((523,659,784)): bell(E(.42+[0,.42,.72][i]),f,.12,.4,(i-1)*.4)
creak(3.7,1.7,.20,110); t=x(.45); put(band(nz(len(t)),500,6500)*env(t,.002,.10),E(5.42),.8); boom(E(5.58),.55,58); clang(5.60,.25,330)                      # bumper off, car drops
for i in range(4): tick(7.9+i*.13,2100+i*150,.12)
tone(8.0,.35,lambda t:900-900*t,.06)
clang(9.64,.55,360); ratchet(9.45); clang(10.02,.6,390); ratchet(9.84); clang(10.52,.9,300,.8); boom(E(10.52),.45,60)
creak(11.2,.5,.15,140); [bell(E(11.55)+i*.05,f,.11,.6,(-1)**i*.4) for i,f in enumerate((523,659,784,1047))]
tone(13.10,1.05,lambda t:520-320*t,.12,lambda t:(t/1.05)**.5*minimum(1,(1.05-t)/.03)); crash(14.18,1.0)
for i in range(5): tone(14.7+i*.33,.12,lambda t:500+500*t,.035)
tone(17.15,.47,lambda t:1100-900*t,.10); crash(17.62,.85); [bell(E(18.75)+i*.06,f,.09,.5,(i-1)*.4) for i,f in enumerate((659,784,988))]
creak(20.3,1.2,.14,95); bell(E(20.5),392,.10,.5)
creak(21.65,.8,.16,80); crunch(22.0,.25)
for q in (23.06,23.52,23.98): boom(E(q),.7,62); crunch(q,.7); tone(q,.10,lambda t:900-4000*t,.10)
clang(25.24,.7,240,.9); clang(25.62,.75,255,.9); crunch(25.24,.3); crunch(25.62,.3)
[bell(E(28.72)+i*.06,f,.10,.5,(-1)**i*.4) for i,f in enumerate((523,659,784,1047))]
t=x(.22); put(band(nz(len(t)),700,7000)*env(t,.0008,.016),E(29.40),1.0); t=x(.16); put(sin(TAU*(180+260*exp(-t*60))*t)*env(t,.001,.03),E(29.40),.6); t=x(.12); put(band(nz(len(t)),900,6000)*env(t,.0008,.012),E(29.47),.55)
tone(31.2,.4,lambda t:300+500*t,.06); tone(32.3,2.6,lambda t:150-12*t+4*sin(TAU*7*t),.12,lambda t:minimum(1,t/.4)*minimum(1,(2.6-t)/.2)); bell(E(33.7),294,.13,.6); creak(33.2,1.5,.12,85)
for i,q in enumerate((35.75,35.92,36.10,36.28,36.62,36.74,36.86,36.98,37.14,37.28,37.52)): clang(q,.34,420+(i%5)*60,.25); ratchet(q+.03,3,.06)
[bell(E(38.15)+i*.05,f,.09,.6,(-1)**i*.4) for i,f in enumerate((392,494,587,784))]
creak(40.1,.9,.12,120); tone(40.0,.8,lambda t:500-250*t,.05)
tone(41.75,1.25,lambda t:420-230*t,.14,lambda t:(t/1.25)**.6*minimum(1,(1.25-t)/.03)); creak(41.8,1.2,.2,70); crash(43.0,1.25); clang(43.18,.4,500,.4); clang(43.36,.25,610,.3)
clang(44.62,.45,230,.6)
for i,q in enumerate((45.12,45.22,45.32,45.42)): tone(q,.12,lambda t:250+1500*t,.16); stamp(q,.35)
def motor(a,b,f=62,g=.10):
    t=X-E(a); L=b-a; w=clip(t/.25,0,1)*clip((L-t)/.25,0,1); m=np.sign(sin(TAU*f*X))*.5+sin(TAU*f*2*X)*.4+band(nz(N),80,900)*.5; mix[:]+=(lfilter(*butter(2,700/(SR/2)),m)*w*g)[:,None]
motor(45.95,48.1); [bell(E(46.05)+i*.06,f,.11,.7,(-1)**i*.4) for i,f in enumerate((523,659,784,1047))]
tone(48.35,.5,lambda t:600-500*t,.05)
for q,f in((49.74,360),(50.7,250),(51.8,430),(52.88,300)): clang(q,.42,f,.4)
tone(54.0,.6,lambda t:440-220*t,.07)
boom(E(55.28),.8,50); clang(55.28,.5,392,.7); [bell(E(55.30)+i*.05,f,.12,.7,(-1)**i*.5) for i,f in enumerate((523,659,784,1047,1319))]
motor(55.4,59.5,58,.07)
for q in (57.0,57.62,58.24,58.86): tone(q,.30,lambda t:1000+0*t,.055)                             # reversing beep
creak(58.5,.8,.14,90)
b=src.index("# soft music bed"); c=src.index("FG=1.45"); tail=src[b:c].replace('25.8<e<30.7','29.35<e<30.9'); exec(tail)
import re
c2=src.index("def load("); mixd=re.sub(r"for s,at in\(.*?\):\n","for s,at in((load('aud/ep05/a.mp3',0,2.2),VA),(load('aud/ep05/b.mp3',0,1.22)*1.05,VB+.02),(load('aud/ep05/b.mp3',1.26,3.0),4.25),(load('aud/ep05/c.mp3',0,58.8),C0)):\n",src[c2:],count=1,flags=re.S).replace("ep02_mix.wav","ep05_mix.wav"); exec(mixd)
# ---- cold open: 104 frames (te 13.02 on), voice from 0.0
M=int(SR*104/30); mix=np.zeros((N,2)); C0=-13.02
bed(13.02,16.5,80,500,.08,.4); whoosh(13.4,.4,300,4200,.5); tone(13.10,1.05,lambda t:520-320*t,.12,lambda t:(t/1.05)**.5*minimum(1,(1.05-t)/.03)); crash(14.18,.9); bell(.02,523,.08,.5); bell(.06,784,.08,.5)
for i in range(4): tone(14.7+i*.33,.12,lambda t:500+500*t,.035)
tone(16.15,.30,lambda t:300+1500*t/.3,.10)
v=load('aud/ep05/d.mp3',0,3.45); vo=np.zeros(N); vo[:len(v)]=v; d=np.clip(np.convolve((np.abs(vo)>.03).astype(float),np.ones(w)/w,'same')*2,0,1); mix*=(1-.5*d)[:,None]; vo*=.85/np.abs(vo).max(); co=np.tanh((mix*.62+vo[:,None])*1.05)[:M]; co*=.89/np.abs(co).max(); co[-400:]*=np.linspace(1,.2,400)[:,None]
f=wave.open('ep05_full.wav','wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.concatenate([co,out])*32767).astype('<i2').tobytes()); f.close(); print('full',(M+N)/SR)
