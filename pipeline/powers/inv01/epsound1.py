# Inventions 1 sound: helpers from ep02, ep07 and ep08, then the beats of mine.js (e = seconds; word times from the narration)
import re,json
L2=open('ep02/epsound02.py').read().split('\n'); src=open('ep02/epsound02.py').read(); NFV=int(open('inv01/NF').read())
def grab(p): m=[l for l in L2 if l.startswith(p)]; assert m,p; return m[0]
i=[k for k,l in enumerate(L2) if l.startswith('def put(')][0]
exec(f'import numpy as np, subprocess, wave\nfrom scipy.signal import butter, lfilter\nSR=48000; FPS=30; NF={NFV}; C0=0; VA=VB=0; N=int(SR*NF/FPS); X=np.arange(N)/SR; TAU=2*np.pi; rng=np.random.default_rng(8); mix=np.zeros((N,2)); cr=np.array([0])\n'+'\n'.join(L2[i:i+3])+'\n'+'\n'.join(grab(p) for p in ('x=lambda','def env(','def band(','nz=lambda','def boom(','def bell(')))
for p in ('E=','E = ','def whoosh(','def bed(','def tick(','def stamp('):
    k=[k for k,l in enumerate(L2) if l.startswith(p)]
    if k: exec('\n'.join(L2[k[0]:k[0]+(2 if p=='def bed(' else 1)]))
S7=open('ep07/epsound07.py').read().split('\n')
from numpy import sin,exp,cumsum,clip,minimum
k0=[k for k,l in enumerate(S7) if l.startswith('def tone(')][0]; k1=[k for k,l in enumerate(S7) if l.startswith('def ghosty(')][0]; exec('\n'.join(S7[k0:k1]))
W=json.load(open('aud/inv1/c_words.json')); LJ=json.load(open('aud/inv1/lines.json'))
def T(i,p,n=0): return [w[0] for w in W[LJ[i]:(LJ+[len(W)])[i+1]] if re.sub(r'[^a-z0-9]','',w[2].lower()).startswith(p)][n]
for e in json.load(open('inv01/cuts.json'))[1:]: whoosh(e,.16)
def blast(e,g=1.0):
    boom(E(e),1.25*g,40); t=x(1.6); put(band(nz(len(t)),40,700)*env(t,.002,.32),E(e),1.7*g); t=x(.25); put(band(nz(len(t)),900,9000)*env(t,.0006,.03),E(e),.9*g)
    for k in range(26): t=x(.05); put(band(nz(len(t)),700,3800)*env(t,.0005,.006),E(e+.28+rng.random()*.9),rng.uniform(.08,.3)*g,rng.uniform(-.7,.7))
def engine(a,b,f=38,g=.20,up=None):
    n=int((b-a)*SR); t=np.arange(n)/SR; fr=f*(np.ones(n) if up is None else .45+.55*clip(t/up,0,1)); ph=TAU*cumsum(fr)/SR; s=sum(sin(k*ph+k+.4*sin(TAU*5*t))/k for k in range(1,8))*(.75+.25*sin(ph/2)); s=s+.5*band(nz(n),60,320); put(s*minimum(1,t/.12)*minimum(1,((b-a)-t)/.10),E(a),g)
def chains(a,b,rps=2.37,g=1.0,up=None,n=43):          # each chain hits the ground once a turn
    e=a
    while e<b:
        r=rps if up is None else rps*max(.06,min(1,(e-a)/up)); e+=1/(n*r); q=x(.09); put(sin(TAU*rng.uniform(75,120)*q)*exp(-q*55),E(e),rng.uniform(.06,.15)*g,rng.uniform(-.5,.5)); m=rng.uniform(2200,5200); put((sin(TAU*m*q)+.6*sin(TAU*m*1.51*q))*exp(-q*110),E(e),rng.uniform(.012,.045)*g,rng.uniform(-.6,.6))
def rattle(e,g=.5,n=9,d=.35): [clang(e+k*d/n+rng.uniform(0,.02),g*rng.uniform(.25,.6),rng.uniform(900,1900),.10) for k in range(n)]
def wind(a,b,g,lo=250,hi=1600):
    n=int((b-a)*SR); t=np.arange(n)/SR; put(band(nz(n),lo,hi)*(.6+.25*sin(TAU*.5*t)+.15*sin(TAU*1.3*t+1))*minimum(1,t/.4)*minimum(1,((b-a)-t)/.4),E(a),g)
wind(0,69.9,.045)
# 1 frozen among the mines
boom(E(0),.45,55); [tick(.10+.42*k,1900,.17) for k in range(9)]; [(tone(q,.12,lambda t:70-50*t,.5),tone(q+.15,.12,lambda t:60-45*t,.35)) for q in np.arange(.05,4.1,.72)]; creak(.9,.6,.07,150); creak(2.1,.6,.07,170); bell(E(T(0,'alive')),392,.14,.7); bell(E(T(0,'alive')+.12),370,.12,.8)
# 2 army: trucks idling, a whistle for the order
engine(4.3,10.2,27,.10); stamp(T(1,'war'),.7); boom(E(T(1,'war')),.8,44); clang(6.4,.10,500); t=x(.55); put((sin(TAU*2350*t+4*sin(TAU*28*t)))*minimum(1,t/.02)*minimum(1,(.55-t)/.06),E(T(1,'clear')-.05),.10)
# 3 rock
rk=T(2,'boom'); tone(rk-.42,.42,lambda t:900-900*t,.09,lambda t:sin(np.pi*t/.42)); whoosh(rk-.35,.5,400,4200,.35); blast(rk); bells(rk+.75,(659,784,988),.09,.05,.5); tone(T(2,'thousand'),1.0,lambda t:330-110*t,.09); [tick(T(2,'thousand')+.05*k,1200+30*k,.10) for k in range(16)]; tone(T(2,'rocks'),.5,lambda t:300-190*t,.10)
# 4 roller
b1=T(3,'it')-.28; b2=T(3,'once')+.02; t=x(b2-16.7); put(band(nz(len(t)),70,420)*(.7+.3*sin(TAU*3.1*t)),E(16.7),.55); [clang(16.9+.42*k,.07,340,.2) for k in range(7)]; blast(b1,.8); clang(b1,.6,240,.5); bells(b1+.35,(784,988,1175),.09,.05,.5); blast(b2,1.15); clang(b2+.02,1.0,170,.8); [clang(b2+.25+.13*k,.45/(1+.4*k),rng.uniform(300,800),.25) for k in range(6)]; [t_ for t_ in ()]; clang(T(3,'scrap')+.05,.35,210,.5); tone(T(3,'scrap'),.5,lambda t:260-170*t,.10)
# 5 chains by hand
rattle(T(4,'chains'),.6); bl=T(4,'blast')+.05; blast(bl,.95); rattle(bl+.1,.55,10,.5); rattle(bl+1.25,.7,8,.25); bells(bl+1.35,(659,880),.08,.06,.5); c=T(4,'but')-.08; q=c; k=0
while q<T(5,'so')-.15: u=(q-c)/(T(5,'so')-c); stamp(q,.35); rattle(q,.38,5,.12); q+=np.pi/(9.5-3.8*u); k+=1
tone(T(4,'forever'),.9,lambda t:240-90*t,.08); [tick(c+.16*k,1700,.07) for k in range(14)]
# 6 the drum
hg=T(5,'hang')-.1; dr=T(5,'drum')+.15; [clang(hg+(dr-hg)*k/43,.10+.10*(k%3==0),900+18*k,.07) for k in range(43)]; sp=T(5,'spin'); n5=T(6,'so')-.12; [tone(sp-.35+.12*k,.10,lambda t:90-30*t,.25) for k in range(3)]; engine(sp,n5,46,.17,1.2); chains(sp+.1,n5,1.7,1.0,1.1); blast(T(5,'hit')+.05,.9); s5=T(5,'and',1)-.08
for q in (T(5,'hits')+.12,T(5,'hits')+.45,T(5,'hits')+.8): clang(q,.75,980,.22); stamp(q,.3)
[tone(s5+.13*k,.12,lambda t:1600-5000*t,.045) for k in range(14)]
# 7 the tank
d=T(6,'tank')-.10; tone(d-.55,.5,lambda t:700-900*t,.10,lambda t:t/.5); blast(d,.75); clang(d,1.0,130,.9); clang(d+.02,.6,310,.6); stamp(d,1.0); creak(d+.12,.4,.10,120); jm=T(6,'jams'); e0=T(6,'its')-.08; engine(e0,jm+.25,38,.26,.5); chains(e0,jm+.05,2.37,1.0,.5); bells(T(6,'unstop'),(523,659,784,1047,1319),.10,.05,.7); blast(T(6,'unstop')-.10+.32,.9); rattle(T(6,'barbed')+.1,.5,10,.5); creak(jm-.05,.55,.30,210); clang(jm+.12,.9,190,.5); tone(jm+.15,.7,lambda t:300-220*t,.13); engine(jm+.25,T(7,'so')-.1,22,.12)
# 8 cutters, the dip
cu=T(7,'cutters')-.05; stamp(cu+.05,.8); clang(cu+.05,.8,700,.4); clang(cu+.17,.6,940,.35); ch=T(7,'chew'); n=int(.85*SR); t=np.arange(n)/SR; put(band(nz(n),1200,7000)*(np.sin(TAU*46*t)>.2)*minimum(1,t/.05)*minimum(1,(.85-t)/.15),E(ch),.30); [clang(ch+.07*k,.28,rng.uniform(1500,3200),.07) for k in range(12)]; e1=T(7,'but')-.08; engine(ch-.1,51.6,38,.22,.5); chains(ch-.1,e1,1.4,.8,.5); bells(T(7,'through'),(784,988,1319),.08,.05,.5); chains(e1,T(7,'miss')-.3,2.37,.9); ms=T(7,'miss'); [whoosh(ms-.35+.14*k,.30,500,3800,.16) for k in range(7)]; tone(ms,.6,lambda t:392-220*t,.12); [(tone(q,.12,lambda t:75-55*t,.6),tone(q+.15,.12,lambda t:62-45*t,.42)) for q in np.arange(T(7,'and')-.05,50.6,.40)]; [tick(T(7,'and')+.2*k,2300,.13) for k in range(8)]; tone(T(7,'enough'),.6,lambda t:200-80*t,.12)
# 9 counterweight, bumps, dust
cw=T(8,'counter')+.14; stamp(cw,1.0); boom(E(cw),1.0,46); clang(cw,.8,150,.7); creak(cw+.1,.45,.14,110); fl=T(8,'follows'); engine(51.0,57.0,38,.20); chains(T(8,'the')+.0,cw-.1,2.37,.5); chains(fl-.35,T(8,'the',1)+.0,2.37,1.0); blast(fl+.33,.95); [tone(q,.28,lambda t:260+500*t,.06,lambda t:sin(np.pi*t/.28)) for q in (fl+.62,fl+1.0)]; cl=T(8,'clear'); bells(cl,(523,659,784,1047),.12,.06,.8); wind(cl+.4,58.7,.17,200,2600); [bed(q,q+.13,300,1800,.45,1.2) for q in (T(8,'nobody')+.25,T(8,'nobody')+.48,T(8,'nobody')+1.15)]; tone(T(8,'where'),.6,lambda t:260+60*sin(TAU*2*t),.07)
# 10 chalk and the walk out
d9=T(9,'drops'); engine(58.7,69.9,38,.17); chains(58.7,69.9,2.37,.75); bed(d9,63.4,3000,9000,.10,1.2); plink(d9,900,.2) if 'plink' in globals() else tick(d9,900,.3); bells(d9+.5,(988,1319),.08,.06,.6); [stamp(q,.17) for q in np.arange(T(9,'and'),63.4,.2243)]; bells(T(9,'walks'),(523,659,784,1047),.09,.09,.8)
# 11 reveal
blast(T(10,'real')+.05,.85); blast(T(10,'minefields')-.1,.85); boom(E(T(10,'crab')),1.1,46)
for i_,q_ in enumerate((392,494,587,784,988)): bell(E(T(10,'crab')+.06*i_),q_,.15,.9)
# 12 the fire, and a very deep breath
f0=T(11,'next')-.12; n=int((NFV/FPS-f0)*SR); t=np.arange(n)/SR; put(band(nz(n),45,420)*(.75+.25*sin(TAU*6.3*t)*sin(TAU*1.7*t))*minimum(1,t/.05),E(f0),.95); put(band(nz(n),900,5200)*(nz(n)>1.6)*minimum(1,t/.05),E(f0),.5); br=T(11,'breathe')-.1; t=x(1.0); put(band(nz(len(t)),700,5200)*(t/1.0)**1.2*minimum(1,(1.0-t)/.04),E(br),.42)
b=src.index("# soft music bed"); c=src.index("FG=1.45"); exec(src[b:c].replace('25.8<e<30.7','48.6<e<50.8'))
c2=src.index("def load("); exec(re.sub(r"for s,at in\(.*?\):\n","for s,at in((load('aud/inv1/c.mp3',0,73.7),0),):\n",src[c2:],count=1,flags=re.S).replace("ep02_mix.wav","inv1_mix.wav"))
