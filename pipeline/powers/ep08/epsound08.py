# Survival 1 sound: no lab opening; helpers from ep02/epsound02.py and ep07/epsound07.py, then the beats of desert.js (e = seconds)
import re
L2=open('ep02/epsound02.py').read().split('\n'); src=open('ep02/epsound02.py').read()
def grab(p): m=[l for l in L2 if l.startswith(p)]; assert m,p; return m[0]
i=[k for k,l in enumerate(L2) if l.startswith('def put(')][0]
exec('import numpy as np, subprocess, wave\nfrom scipy.signal import butter, lfilter\nSR=48000; FPS=30; NF=2088; C0=0; VA=VB=0; N=int(SR*NF/FPS); X=np.arange(N)/SR; TAU=2*np.pi; rng=np.random.default_rng(8); mix=np.zeros((N,2)); cr=np.array([0])\n'+'\n'.join(L2[i:i+3])+'\n'+'\n'.join(grab(p) for p in ('x=lambda','def env(','def band(','nz=lambda','def boom(','def bell(')))
a0=src.index('for e in (0,5.02,6.98')
for p in ('E=','E = ','def whoosh(','def bed(','def tick(','def stamp('):
    k=[k for k,l in enumerate(L2) if l.startswith(p)]
    if k: exec('\n'.join(L2[k[0]:k[0]+(2 if p=='def bed(' else 1)]))
S7=open('ep07/epsound07.py').read().split('\n')
from numpy import sin,exp,cumsum,clip,minimum
k0=[k for k,l in enumerate(S7) if l.startswith('def tone(')][0]; k1=[k for k,l in enumerate(S7) if l.startswith('def ghosty(')][0]; exec('\n'.join(S7[k0:k1]))
for p in ('def plink(','def munch(','def gloop('): exec([l for l in S7 if l.startswith(p)][0])
CUTS=(2.74,6.18,8.12,9.96,12.40,15.02,17.80,19.52,23.84,26.02,28.60,31.66,33.50,36.60,39.84,43.52,45.18,47.20,50.32,51.60,55.20,57.30,62.44,65.38,68.36)
for e in CUTS: whoosh(e,.20)
def wind(a,b,g,lo=250,hi=2200):
    n=int((b-a)*SR); t=np.arange(n)/SR; s=band(nz(n),lo,hi)*(.6+.25*sin(TAU*.7*t)+.15*sin(TAU*1.9*t+1))*minimum(1,t/.4)*minimum(1,((b-a)-t)/.4); put(s,E(a),g)
def sizz(a,b,g=.10): n=int((b-a)*SR); t=np.arange(n)/SR; put(band(nz(n),3500,11000)*(.55+.45*(nz(n)>1.2))*minimum(1,t/.1)*minimum(1,((b-a)-t)/.15),E(a),g)
wind(0,19.6,.06); wind(28.6,69.6,.055); tone(0,2.7,lambda t:3100+40*sin(TAU*9*t),.012)
boom(E(0),.5,55); [stamp(.02+.2417*k,.34) for k in range(24)]; sizz(0,8.9,.13)
[tick(3.45+.075*k,900+60*k,.13) for k in range(20)]; bell(E(4.92),1175,.16,.6); clang(4.92,.35,520)
[tone(6.5+.45*k,.30,lambda t:900+300*sin(TAU*7*t),.05) for k in range(3)]
creak(8.55,.35,.16,140); tone(8.90,.5,lambda t:180+1500*t,.20,lambda t:sin(np.pi*t/.5)**.6); boom(E(8.95),.7,60); bells(9.15,(784,988,1175,1568),.10,.05,.6); [tone(9.05+.16*k,.14,lambda t:260+900*t,.07) for k in range(4)]
bells(10.3,(523,659,784),.07,.08,.8); sizz(10,12.4,.06)
crunch(13.0,.5); creak(13.1,.7,.10,120); tone(13.86,.75,lambda t:620-560*t,.16,lambda t:sin(np.pi*t/.75)**.5); crunch(13.9,.9); crunch(14.4,.6); boom(E(14.0),.5,44)
whoosh(15.6,.4,300,3000,.5); boom(E(16.03),.9,60); gloop(16.0,.45,240); bells(16.12,(659,880,1047,1319),.10,.05,.6); stamp(16.75,.5); stamp(17.4,.5)
[ (stamp(18.0+.476*k,.42),crunch(18.0+.476*k,.18)) for k in range(4)]
t=x(2.2); put(band(nz(len(t)),30,260)*(t/2.2)**1.6,E(19.5),1.5); wind(19.6,28.9,.34,180,3800); wind(20.6,28.7,.18,900,7000); boom(E(20.74),1.2,38); tone(19.95,.9,lambda t:300-140*t,.12,lambda t:sin(np.pi*t/.9))
[tone(22.6+.32*k,.22,lambda t:240-160*t,.08) for k in range(3)]
[tick(25.02+.035*k,1500+180*k,.16) for k in range(10)]; bells(25.1,(1319,1661,1976,2637),.10,.05,.7); [tick(e,2400,.2) for e in (25.44,25.66)]
plink(26.56,700,.25); plink(26.64,900,.2); clang(27.44,.55,300,.25); stamp(27.45,.9); clang(27.50,.4,360,.2)
bells(28.8,(523,659,784,1047),.09,.07,.8); whoosh(30.3,.6,400,4000,.6); tone(30.40,1.0,lambda t:900-700*t,.13,lambda t:sin(np.pi*t))
t=x(.9); put(sin(TAU*cumsum(70+26*sin(TAU*5*t))/SR)*(.6+.4*sin(TAU*19*t))*sin(np.pi*t/.9),E(32.2),.5); tone(32.9,.6,lambda t:440-200*t,.06)
munch(34.1,.5); munch(34.35,.4)
for q,e in enumerate((35.04,35.34,35.94)): gloop(e,.5,150+30*q); boom(E(e+.02),.6,55-5*q); tone(e,.3,lambda t,q=q:200+90*q+500*t,.12)
bed(37.3,39.8,900,7000,.10,1.5); tone(37.4,2.4,lambda t:260+190*t,.07,lambda t:minimum(1,t/.4)*minimum(1,(2.4-t)/.1)); [plink(38.0+.28*k,700+90*(k%3),.10) for k in range(6)]; t=x(1.1); put(sin(TAU*cumsum(1900+500*t)/SR)*minimum(1,t/.3)*minimum(1,(1.1-t)/.1),E(38.7),.05)
creak(40.5,1.2,.16,100); [gloop(40.6+.3*k,.22,170+40*k) for k in range(4)]; tone(40.55,1.25,lambda t:180+420*t,.13); boom(E(41.85),.6,55); bells(41.9,(659,784,988),.09,.05,.6)
tone(42.5,.42,lambda t:700-900*t,.12); boom(E(42.92),1.1,45); stamp(42.9,.9); stamp(42.96,.8); crunch(42.95,.7)
[ (stamp(43.55+.44*k,.3),crunch(43.55+.44*k,.12)) for k in range(4)]; [tone(43.7+.4*k,.25,lambda t:210+60*sin(TAU*20*t),.05) for k in range(3)]
plink(45.4,1300,.2); tone(46.16,.55,lambda t:500+1500*t,.10,lambda t:sin(np.pi*t/.55)); gloop(46.6,.35,420); bells(46.75,(1047,1319),.08,.06,.5)
[tick(48.0+.27*k,700+130*k,.22) for k in range(8)]; tone(47.9,2.3,lambda t:150+80*t,.10,lambda t:minimum(1,t/.4)*minimum(1,(2.3-t)/.1)); sizz(48.2,50.3,.07)
bells(50.75,(784,988,1175,1568,1976),.12,.06,.9)
creak(51.95,.5,.12,170); gloop(52.4,.5,200); [gloop(52.62+.235*k,.36,190+22*(k%3)) for k in range(11)]; [tick(52.5+.13*k,1300+35*k,.09) for k in range(15)]; bells(54.5,(1047,1319,1568),.09,.05,.7)
for i,q in enumerate((523,659,784,1047,1319)): bell(E(55.28+.11*i),q,.15,.8)
[stamp(55.4+.48*k,.3) for k in range(4)]
tone(57.75,1.2,lambda t:196-60*t,.14,lambda t:sin(np.pi*t/1.2)); tone(57.75,1.2,lambda t:207-62*t,.10,lambda t:sin(np.pi*t/1.2)); boom(E(58.5),.6,40)
for e,q in ((59.0,392),(60.42,370),(61.4,349)): bell(E(e),q,.20,.7); stamp(e,.6)
tone(62.7,1.5,lambda t:110+6*t,.08); boom(E(64.62),1.0,50); clang(64.62,.3,390)
for i,q in enumerate((392,494,587,784)): bell(E(64.62+.07*i),q,.13,.7)
t=x(.9); put(np.sign(sin(TAU*cumsum(118+30*sin(TAU*5*t)-20*t)/SR))*(.6+.4*sin(TAU*27*t))*sin(np.pi*t/.9)**.6,E(64.95),.10)   # a grumpy camel
[tone(63.75+.06*k,.05,lambda t:1200+800*t,.05) for k in range(8)]; [munch(65.6+.45*k,.22) for k in range(6)]; bell(E(66.85),784,.12,.5); bell(E(67.1),1047,.12,.6)
boom(E(68.36),.4,55); [stamp(68.4+.2417*k,.34) for k in range(5)]; sizz(68.36,69.6,.13)
b=src.index("# soft music bed"); c=src.index("FG=1.45"); exec(src[b:c].replace('25.8<e<30.7','20.6<e<28.6'))
c2=src.index("def load("); exec(re.sub(r"for s,at in\(.*?\):\n","for s,at in((load('aud/ep08/c.mp3',0,69.4),0),):\n",src[c2:],count=1,flags=re.S).replace("ep02_mix.wav","ep08_mix.wav"))
