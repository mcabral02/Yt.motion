# episode 4 sound: lab opening + helpers from ep02/epsound02.py, this episode's beats (e = seconds into the narration), then a separate mix for the cold open
src=open('ep02/epsound02.py').read(); a=src.index('for e in (0,5.02,6.98'); head=src[:a].replace('NF=2009','NF=1943').replace('C0+57.14','C0+99'); exec(head)
from numpy import sin,exp,cumsum,clip,minimum
def tone(e,d,fn,g,env2=None,p=0): t=x(d); s=sin(TAU*cumsum(fn(t))/SR)*(env2(t) if env2 is not None else minimum(1,t/.02)*minimum(1,(d-t)/.05)); put(s,E(e),g,p)
def bite(e,g=.5):
    for k in range(3): t=x(.06); put(band(nz(len(t)),900,6500)*env(t,.0008,.012),E(e+k*.028),g*(1-.22*k))
def chew(e,g=.2):
    for k in range(3): t=x(.09); put(band(nz(len(t)),300,2200)*env(t,.004,.02),E(e+k*.17),g)
def blob(e,g=.2,f=260): t=x(.16); put(sin(TAU*cumsum(f*(1+1.6*t/.16))/SR)*sin(np.pi*t/.16)**1.4,E(e),g)
for e in (0,3.90,7.95,10.92,14.28,18.98,23.75,28.72,31.78,34.42,39.34,41.62,44.46,47.02,52.86,54.28): whoosh(e,.24)
bed(0,31.8,80,500,.08,.4); bed(31.8,33.8,80,500,.08,.4,.1,.8); bed(39.4,44.5,80,500,.08,.4); bed(44.5,57.8,250,1500,.10,.5,.8,.1)
for a_ in (.5,.8,2.0,2.4,15.1,15.4,19.6,29.9,40.1): f=rng.uniform(2600,3900); t=x(.11); put(sin(TAU*cumsum(f*(1+.25*sin(TAU*14*t)))/SR)*sin(np.pi*t/.11)**2,E(a_),.04,rng.uniform(-.8,.8))
for i,f in enumerate((523,659,784)): bell(E(.42+[0,.46,.84][i]),f,.12,.4,(i-1)*.4)
for i in range(6): tick(5.12+i*.05,1800+i*240,.10)
boom(E(5.42),.45,60); [bell(E(5.42)+i*.04,f,.10,.5,(-1)**i*.5) for i,f in enumerate((1976,1568,1319,988,784))]
for e_ in (6.0,6.4,7.0): tick(e_,900,.12)
tone(9.05,.5,lambda t:1500-1100*t/.5,.10); t=x(.5); put(band(nz(len(t)),1200,7000)*sin(np.pi*t/.5)**2,E(9.02),.30)
tone(9.75,.22,lambda t:300+700*t/.22,.12); bite(10.35,.7); chew(10.55)
for i in range(6): blob(10.62+i*.10,.13,300-22*i)
for i in range(9): blob(11.6+i*.30,.10,rng.uniform(150,260))
for i in range(12): tick(11.55+i*.17,[1200,900][i%2],.10)
tone(11.35,.5,lambda t:700-900*t/.5*.7,.08)
bell(E(14.32),2093,.10,.7); bell(E(14.40),2637,.07,.6); stamp(16.4,.4); bell(E(17.95),1568,.12,.5); bell(E(18.02),2093,.08,.5)
for i in range(8): stamp(19.15+i*.4,.22); 
for i in range(10): blob(19.3+i*.42,.05,420)
tone(21.0,.7,lambda t:500+900*t/.7,.07); [bell(E(21.1)+i*.06,f,.07,.5,(i-1.5)*.4) for i,f in enumerate((1047,1319,1568,2093))]; bell(E(22.6),1319,.12,.4)
tone(24.4,1.4,lambda t:260+900*(t/1.4)**2,.08,lambda t:(t/1.4)*minimum(1,(1.4-t)/.05)); bed(26.0,28.7,2400,7500,.12,4,.6,.1); bell(E(26.0),1760,.10,.5)
boom(E(27.45),.6,70); t=x(1.2); put(band(nz(len(t)),150,2600)*env(t,.02,.35),E(27.42),.6); bed(27.5,28.72,200,1500,.30,9,.05,.1)
for i in range(16): tick(26.3+i*.15,rng.uniform(2500,6000),.06*rng.random()+.015)
tone(29.3,1.4,lambda t:900+900*(t/1.4)**1.5,.06); [bell(E(30.65)+i*.05,f,.09,.6,(-1)**i*.5) for i,f in enumerate((1175,1568,1976,2349))]
for i in range(4): stamp(31.95+i*.5,.18)
tone(32.5,1.2,lambda t:360*exp(-t*1.6)+38,.32,lambda t:minimum(1,t/.1)*minimum(1,(1.2-t)/.1)); boom(E(33.6),1.0,38)
tone(35.0,1.35,lambda t:400+700*t/1.35,.07); bell(E(36.36),1319,.13,.6); bell(E(36.42),1760,.11,.6)
tone(37.45,1.0,lambda t:1200-900*t,.09); whoosh(37.7,.4,400,5000,.8); stamp(38.1,.4)
for i in (0,1): blob(40.42+i*.10,.26,380+90*i)
tick(40.95,1500,.14); tick(41.25,1800,.14); [bell(E(41.72)+i*.05,f,.10,.5,(-1)**i*.5) for i,f in enumerate((784,988,1175,1568))]
for e_ in (42.35,43.55): bite(e_,.65); chew(e_+.2,.16)
for i in range(18): bell(E(44.7+i*.70),rng.choice([1568,1976,2349,2637,3136]),.028,.5,rng.uniform(-.8,.8))
coo(47.5,.14,.5); coo(48.9,.12,.5); flap(50.44,.3,6,15); tone(50.4,.3,lambda t:500+1300*t/.3,.10); stamp(51.0,.45); bell(E(51.9),1319,.13,.5); blob(52.0,.18,230)
for e_,f in((53.05,392),(53.4,330)): bell(E(e_),f,.10,.35)
bell(E(55.68),784,.12,.5); bell(E(56.0),1175,.14,.6)
t=x(.45); put(band(nz(len(t)),300,3500)*(.5+.5*sin(TAU*17*t))*sin(np.pi*t/.45)**.5,E(56.12),.45); boom(E(56.45),.5,60); t=x(.7); put(band(nz(len(t)),800,6500)*env(t,.003,.16),E(56.45),.45); tone(56.57,.3,lambda t:300+700*t/.3,.12)
b=src.index("# soft music bed"); c=src.index("FG=1.45"); tail=src[b:c].replace('25.8<e<30.7','32.9<e<34.4'); exec(tail)
import re
c2=src.index("def load("); mixd=re.sub(r"for s,at in\(.*?\):\n","for s,at in((load('aud/ep04/a.mp3',0,2.2),VA),(load('aud/ep04/b.mp3',0,1.18)*1.1,VB+.08),(load('aud/ep04/b.mp3',1.40,2.23),4.25),(load('aud/ep04/c.mp3',0,57.4),C0)):\n",src[c2:],count=1,flags=re.S).replace("ep02_mix.wav","ep04_mix.wav"); exec(mixd)
# ---- cold open: 82 frames, voice from 0.0
M=int(SR*82/30); mix=np.zeros((N,2)); C0=0.0
bed(0,2.73,80,500,.08,.4); whoosh(.3,.5,300,4200,.5); bite(.65,.45); chew(.85,.12); bite(1.85,.45); [bell(.02+i*.05,f,.09,.5,(-1)**i*.5) for i,f in enumerate((784,1175,1568))]; tone(2.42,.30,lambda t:300+1500*t/.3,.10); bell(1.95,1319,.10,.5)
v=load('aud/ep04/d.mp3',0,2.73); vo=np.zeros(N); vo[:len(v)]=v; d=np.clip(np.convolve((np.abs(vo)>.03).astype(float),np.ones(w)/w,'same')*2,0,1); mix*=(1-.5*d)[:,None]; vo*=.85/np.abs(vo).max(); co=np.tanh((mix*.62+vo[:,None])*1.05)[:M]; co*=.89/np.abs(co).max(); co[-400:]*=np.linspace(1,.2,400)[:,None]
f=wave.open('ep04_full.wav','wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.concatenate([co,out])*32767).astype('<i2').tobytes()); f.close(); print('full',(M+N)/SR)
