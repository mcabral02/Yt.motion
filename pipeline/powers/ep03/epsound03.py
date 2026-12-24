# episode 3 sound: the lab opening + helpers come from ep02/epsound02.py, then this episode's beats (e = seconds into the narration)
src=open('ep02/epsound02.py').read(); a=src.index('for e in (0,5.02,6.98'); head=src[:a].replace('NF=2009','NF=2064').replace('C0+57.14','C0+58.95'); exec(head)
from numpy import sin,exp,cumsum,clip,minimum
def tone(e,d,fn,g,env2=None,p=0): t=x(d); s=sin(TAU*cumsum(fn(t))/SR)*(env2(t) if env2 is not None else minimum(1,t/.02)*minimum(1,(d-t)/.05)); put(s,E(e),g,p)
for e in (0,4.15,6.45,9.3,11.68,13.6,20.72,29.95,36.1,39.4,43.25,47.8,51.72,57.25): whoosh(e,.26)
bed(0,15.3,80,500,.08,.4); bed(39.4,43.25,80,500,.09,.4); bed(51.72,58.9,80,500,.08,.4,.2,.05)
for a_ in (.5,.8,2.0,2.4,11.9,12.1,39.7,40.0,40.3,52.0,52.3,54.2,54.6,57.6): f=rng.uniform(2600,3900); t=x(.11); put(sin(TAU*cumsum(f*(1+.25*sin(TAU*14*t)))/SR)*sin(np.pi*t/.11)**2,E(a_),.04,rng.uniform(-.8,.8))
for i,f in enumerate((523,659,784)): bell(E(.52+[0,.26,.6][i]),f,.12,.4,(i-1)*.4)
# cartoon feet: quick patter that speeds up, rubber squeal, little motor
e=4.55; k=0
while e<11.6:
    r=lerp_=7+8*min(1,(e-4.55)/.5); t=x(.05); put(band(nz(len(t)),300,2600)*env(t,.001,.012)+.5*sin(TAU*170*t)*env(t,.001,.014),E(e),.30 if e<9.4 else .20,(-1)**k*.35); e+=1/r; k+=1
tone(4.5,.55,lambda t:300+900*(t/.55)**2,.10)
def squeal(e,d,g,f0=1500,f1=1150):
    t=x(d); s=(sin(TAU*cumsum(np.linspace(f0,f1,len(t))+60*sin(TAU*31*t))/SR)+.5*sin(TAU*cumsum(np.linspace(f0*1.51,f1*1.49,len(t))+90*sin(TAU*27*t))/SR))*.5+band(nz(len(t)),900,3800)*.5; put(s*minimum(1,t/.03)*minimum(1,(d-t)/.12),E(e),g)
squeal(8.86,.9,.17); bed(4.6,11.6,500,2600,.07,9)
for e_ in (7.0,7.6,8.2): tick(e_,900+500*(e_-7),.12)
stamp(8.9,.5); tick(9.8,1500,.18); tick(10.1,1800,.18); tone(10.88,.5,lambda t:520-300*t/.5,.10)
for i,f in enumerate([784,988,1175,1568,1976]): bell(E(12.58)+i*.05,f,.11,.6,(-1)**i*.5)
boom(E(12.6),.7,52); tone(12.58,1.0,lambda t:220+500*t,.05)
tone(13.7,1.5,lambda t:90+230*(t/1.5)**2,.20,lambda t:(t/1.5)**1.2*minimum(1,(1.5-t)/.02)); [tick(q,1000,.2) for q in (13.9,14.35,14.8)]
boom(E(15.42),1.6,36); boom(E(15.45),.9,58); t=x(1.6); put(band(nz(len(t)),120,5200)*env(t,.004,.45),E(15.42),.75)
bed(15.45,20.72,90,1400,.36,7); tone(15.6,5.0,lambda t:52+3*sin(TAU*5*t),.30)
stamp(17.0,.6); stamp(18.9,.5)
for e_ in np.arange(16.2,19.6,.42): t=x(.2); put(sin(TAU*(44+22*exp(-t*40))*t)*env(t,.002,.06),E(e_),.6)
tone(19.6,.9,lambda t:420*exp(-t*2.6)+40,.28,lambda t:env(t,.01,.35))
bed(20.72,29.95,250,3600,.24,6); bed(23.6,29.95,80,700,.26,11,1.2,.1); tone(23.6,2.3,lambda t:110+260*(t/2.3)**2,.10); stamp(25.9,1.0); boom(E(25.92),.8,44)
bed(27.5,29.95,2200,7000,.16,3,.8,.1)                                                   # sizzle
for i in range(34): tick(27.6+i*.068,rng.uniform(2500,6000),.05*rng.random()+.01)
bell(E(29.05),1175,.10,.5); bell(E(29.15),1568,.10,.5)
bed(29.95,39.4,250,2600,.13,5)
for i in range(18): tick(31.1+i*.27,[880,1100][i%2],.07)                                # loading blips
for i,f in enumerate((392,349,330)): t=x(.35); put((sin(TAU*f*t)+.4*sin(TAU*2*f*t))*env(t,.01,.12),E(32.3)+i*.17,.10)
for i in range(28): tick(36.35+2.25*i/28,700+25*i,.09)
whoosh(36.5,.4,300,4200,1.0); whoosh(37.8,.4,300,4200,1.0); bell(E(38.62),1047,.13,.6); bell(E(38.72),1319,.12,.6)
t=x(2.6); L=2.6; put((sin(TAU*523*t)+.45*sin(TAU*1307*t)+.3*sin(TAU*2210*t)*exp(-t*4))*env(t,.001,.7)*(1+.25*sin(TAU*9*t)),E(40.86),.42); stamp(40.86,1.3); boom(E(40.86),1.0,46)   # BONG
for i in range(6): bell(E(41.15+i*.14),1800+(i%3)*330,.04,.16,(-1)**i*.6)
tone(42.0,.25,lambda t:500+1400*t/.25,.12); bell(E(42.06),1568,.12,.4)
bed(43.25,48.6,250,2600,.15,3)
e=43.3; k=0
while e<48.6: t=x(.09); put(band(nz(len(t)),120,1500)*env(t,.001,.022)+sin(TAU*95*t)*env(t,.001,.03),E(e),.30,(-1)**k*.2); e+=1/5.8; k+=1
for k,f in enumerate((392,494,587,784)): t=x(1.4); put((sin(TAU*f*t)+.4*sin(TAU*2*f*t))*env(t,.03,.5),E(46.8)+k*.06,.09,(k-1.5)*.4)
squeal(48.66,2.7,.22,1700,900); bed(48.66,51.4,300,3200,.22,14,.03,.6)
for i in range(22): q=i/22; tick(48.7+2.7*q**1.0,1500-700*q,.06)
stamp(51.4,.5); coo(52.0,.14,.5)
whoosh(GO:=53.32,.8,200,5200,.5); tone(53.30,.35,lambda t:300+2600*(t/.35)**2,.14); coo(54.35,.12,.5)
boom(E(55.38),1.9,34); boom(E(55.40),1.1,60); t=x(1.8); put(band(nz(len(t)),60,3000)*env(t,.002,.42),E(55.38),1.1); flap(55.42,.3,7,16)
for i in range(3): tick(56.1+i*.09,2400,.08)
t=x(.12); put(sin(TAU*110*t)*env(t,.001,.04)+band(nz(len(t)),200,1500)*env(t,.001,.02),E(56.62),.6); bell(E(56.75),1319,.09,.4)
for e_,f in((57.5,392),(57.8,330)): bell(E(e_),f,.10,.35)
for i in range(5): tick(58.05+i*.1,700+90*(i%2),.09)
b=src.index("L0=E(57.14)"); c=src.index("FG=1.45"); tail=src[b:c].replace('E(57.14)','E(58.95)').replace('25.8<e<30.7','15.4<e<20.7'); exec(tail)
c2=src.index("def load("); mixd=src[c2:].replace('aud/ep02/','aud/ep03/')
import re
mixd=re.sub(r"for s,at in\(.*?\):\n","for s,at in((load('aud/ep03/a.mp3',0,2.2),VA),(load('aud/ep03/b.mp3',0,1.20)*1.15,VB+.08),(load('aud/ep03/b.mp3',1.22,2.46),4.22),(load('aud/ep03/c.mp3',0,61.2),C0)):\n",mixd,count=1,flags=re.S).replace("ep02_mix.wav","ep03_mix.wav"); exec(mixd)
