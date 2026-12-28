# episode 6 sound: lab opening from ep02/epsound02.py with this episode's time warp, then the beats of walls.js (e = seconds into the narration)
src=open('ep02/epsound02.py').read(); a=src.index('for e in (0,5.02,6.98'); head=src[:a]
def R(a,b):
    global head
    assert a in head,a; head=head.replace(a,b)
R('NF=2009; C0=6.95','NF=1961; C0=3.35'); R('S=lambda f:f/FPS','S=lambda f:(f/FPS-.2)/1.1778 if f/FPS<2.85 else 2.25+(f/FPS-2.85)/1.64'); R('p=pos(X)','p=pos(np.where(X<2.25,.2+X*1.1778,2.85+(X-2.25)*1.64))'); R('(2.08,2.24,2.40,2.54)','(1.60,1.74,1.87,1.99)'); R(',2.22,.10)',',1.72,.10)'); R('C0+57.14','C0+99'); R('rng.random()*6.9','rng.random()*3.3'); exec(head)
from numpy import sin,exp,cumsum,clip,minimum
def tone(e,d,fn,g,env2=None,p=0): t=x(d); s=sin(TAU*cumsum(fn(t)*np.ones(len(t)))/SR)*(env2(t) if env2 is not None else minimum(1,t/.02)*minimum(1,(d-t)/.05)); put(s,E(e),g,p)
def clang(e,g=.5,f=420,d=.5):
    t=x(1.2)
    for k,(m,q) in enumerate(((1,1),(2.31,.6),(3.86,.5),(5.42,.35))): put(sin(TAU*f*m*t)*env(t,.001,d/(1+k*.6)),E(e),g*q*.30,(-1)**k*.25)
def crash(e,g=.9): boom(E(e),g,42); t=x(.9); put(band(nz(len(t)),180,4200)*env(t,.002,.17),E(e),g*.55)
def creak(e,d,g=.18,f=150): t=x(d); put(band(np.sign(sin(TAU*cumsum(f*(1+.35*t/d+.05*sin(TAU*5*t)))/SR)),300,2600)*sin(np.pi*t/d)*(.6+.4*sin(TAU*23*t)),E(e),g)
def crunch(e,g=.5): t=x(.3); put(band(nz(len(t)),250,2400)*env(t,.002,.06)*(.6+.4*sin(TAU*70*t)),E(e),g)
def bells(e,n=(523,659,784,1047),g=.11,s=.05,d=.6): [bell(E(e)+i*s,f,g,d,(-1)**i*.4) for i,f in enumerate(n)]
def ghosty(a,b,g=.085):                                                                          # the see-through hum: two detuned notes that shimmer
    t=X-E(a); L=b-a; w=clip(t/.10,0,1)*clip((L-t)/.10,0,1); mix[:]+=((sin(TAU*392*X+1.5*sin(TAU*5*X))+.8*sin(TAU*395*X)+.5*sin(TAU*784*X+sin(TAU*7*X)))*.5*w*g*(.7+.3*sin(TAU*6*X)))[:,None]
def click(e,on=True): tick(e,2600 if on else 1500,.34); t=x(.05); put(band(nz(len(t)),1500,9000)*env(t,.0004,.006),E(e),.5); tone(e+.01,.22,(lambda t:700+2600*t) if on else (lambda t:1300-3600*t),.07)
def step6(e,g=.3): stamp(e,g)
CUTS=(5.22,7.0,10.46,12.45,15.28,18.88,21.12,23.48,26.58,28.58,31.25,32.70,35.46,37.02,39.12,41.18,42.44,45.80,48.30,49.66,50.92,51.78,52.96,55.55,59.12)
whoosh(.25,.35)
for e in CUTS: whoosh(e,.20)
bed(.3,35.3,80,480,.045,.4); bed(37.1,59.0,80,480,.045,.4)
for a_ in (.9,1.3,6.0,12.9,23.0,27.0,39.4,46.4,49.0): f=rng.uniform(2600,3900); t=x(.11); put(sin(TAU*cumsum(f*(1+.25*sin(TAU*14*t)))/SR)*sin(np.pi*t/.11)**2,E(a_),.03,rng.uniform(-.8,.8))
def plink(e,f=1500,g=.2): t=x(.25); put(sin(TAU*cumsum(f*(1+.9*np.minimum(1,t/.05)))/SR)*env(t,.002,.05),E(e),g)
def munch(e,g=.35): t=x(.12); put(band(nz(len(t)),900,6000)*env(t,.002,.025),E(e),g); put(band(nz(len(t)),200,900)*env(t,.002,.03),E(e+.05),g*.7)
def gloop(e,g=.4,f0=180): t=x(.5); put(sin(TAU*cumsum(f0+240*np.sin(np.pi*t/.5)**2+40*sin(TAU*14*t))/SR)*sin(np.pi*t/.5)**.7,E(e),g)
def clack7(e,g=.6): t=x(.12); put(band(nz(len(t)),700,4200)*env(t,.0006,.016),E(e),g); clang(e,.22,760,.18); stamp(e,.35)
for i,f in enumerate((523,659,784)): bell(E(.60+[0,.26,.6][i]),f,.12,.4,(i-1)*.4)
# shrinking in three steps
for k,(e,a,b_) in enumerate(((3.55,900,520),(4.05,760,400),(4.48,640,240))): tone(e,.36,lambda t,a=a,b_=b_:a+(b_-a)*t/.36,.16,lambda t:sin(np.pi*t/.36)**.6); bells(e,(1568,1976,2349),.05,.03,.4)
whoosh(4.4,.5,300,3200,.7); plink(4.9,1900,.18); tone(5.25,1.2,lambda t:110+20*sin(TAU*3*t),.06)
creak(6.3,.7,.14,110); crash(7.80,1.05); crunch(7.84,.8); tone(7.6,.25,lambda t:900-2200*t,.12); creak(8.3,1.0,.14,95); crash(9.64,1.2); clang(9.64,.4,300,.4); crunch(9.70,.6)
tone(10.80,.7,lambda t:240+900*t,.13,lambda t:sin(np.pi*t/.7)); t=x(.2); put(sin(TAU*(500-900*t)*t)*env(t,.002,.05),E(10.84),.5); bells(10.95); crunch(10.95,.4); tone(11.4,1.0,lambda t:520+30*sin(TAU*3*t),.05)
for e in (13.74,14.10,14.34): stamp(e,.5); tick(e,900,.3); creak(e+.05,.35,.08,180)
bells(14.62,(784,988,1175),.10,.05,.6)
bed(16.0,18.9,300,3000,.16,3.0); tone(16.4,2.4,lambda t:300+130*t,.06,lambda t:minimum(1,t/.4)*minimum(1,(2.4-t)/.1))
[tick(18.95+.115*k,1900,.16) for k in range(13)]; bed(18.9,21.1,900,6000,.13,1.6); bells(19.3,(2093,2637,3136,3951),.06,.07,.7)
[tick(19.9+.045*k,2600+300*(k%2),.10) for k in range(24)]
[munch(21.55+.74*k,.5) for k in range(3)]; tone(22.0,1.2,lambda t:260+190*t,.07,lambda t:sin(np.pi*t/1.2)); bells(22.4,(523,659,784),.07,.06,.6)
for i,e in enumerate((23.80,24.10,24.40,24.70)): stamp(e,.6); crunch(e,.3); bell(E(e),(523,587,659,784)[i],.12,.35)
[munch(25.05+.35*k,.42) for k in range(4)]
for k in range(3): t=x(.28); put(band(nz(len(t)),700,3200)*sin(np.pi*t/.28)**2,E(26.75+.57*k),.22)
bells(27.75,(1568,2093,2637),.07,.05,.7); plink(28.0,1500,.15)
plink(29.3,1100,.2); gloop(29.5,.12,320); plink(30.0,1300,.14)
gloop(31.42,.55,150); boom(E(31.48),.8,48); tone(31.45,.35,lambda t:300+900*t,.12); creak(31.9,.8,.12,130)
creak(32.8,2.3,.16,110); tone(32.75,2.6,lambda t:210+110*t,.08,lambda t:(t/2.6)*minimum(1,(2.6-t)/.03)); [gloop(33.2+.6*k,.16,200) for k in range(3)]
gloop(35.40,.8,120); boom(E(35.5),.9,42); [plink(35.8+.16*k,500+120*(k%4),.18) for k in range(8)]; tone(35.6,1.35,lambda t:130+16*sin(TAU*2*t),.12)
tone(37.45,1.0,lambda t:300+700*t,.12,lambda t:sin(np.pi*t/1.0)); bells(37.9,(988,1319,1568,1976),.09,.05,.8); clack7(38.12,.55); clack7(38.20,.35)
tone(39.35,.48,lambda t:1500-1700*t,.07); gloop(39.82,.5,260); plink(39.86,1200,.3); [plink(40.02+.085*k,1200+170*(k%5),.13) for k in range(11)]
bed(41.15,42.5,900,7000,.20,2); tone(41.2,1.2,lambda t:500+330*t,.09,lambda t:sin(np.pi*t/1.2)); creak(41.3,1.0,.10,420); creak(42.6,.8,.08,300)
whoosh(42.92,.35,300,2600,.4); [clack7(e) for e in (43.50,43.92,44.30,44.68)]; bells(45.0,(523,659,784,1047))
for k in range(9): clack7(45.92+.25*k,.26)
for i,f in enumerate((392,523,659,784)): bell(E(46.6+.12*i),f,.13,.7)
tone(48.62,.5,lambda t:620-420*t,.10); bells(50.05,(2093,2637,3136),.08,.05,.7)
[tick(50.98+.07*k,1100+160*(k%6),.2) for k in range(11)]; [munch(51.85+.26*k,.4) for k in range(4)]
tone(53.95,.55,lambda t:440-260*t,.09); stamp(54.62,.8); boom(E(54.64),.8,50); [clack7(54.62+.03*k,.2) for k in range(4)]
for e in (54.80,54.88): tone(e,.3,lambda t:300+700*t+90*sin(TAU*22*t),.13,lambda t:exp(-t*7))
[tick(55.05+.06*k,3000,.07) for k in range(6)]
t=x(3.9); put(band(nz(len(t)),35,190)*(t/3.9)**1.3,E(55.7),1.1); tone(56.3,2.9,lambda t:95-10*t,.16,lambda t:(t/2.9)*minimum(1,(2.9-t)/.2)); boom(E(56.72),.6,40)
[tick(56.98+.045*k,2400,.10) for k in range(15)]
for q in np.arange(57.3,61.2,.58): t=x(.2); [put(sin(TAU*(50+26*exp(-t*40))*t)*env(t,.002,.055),E(q+o),.40*g) for o,g in((0,1),(.17,.7))]
whoosh(61.42,.9,200,2600,.35); boom(E(61.50),1.3,38); crash(61.50,1.3)
b=src.index("# soft music bed"); c=src.index("FG=1.45"); tail=src[b:c].replace('25.8<e<30.7','35.4<e<37.0'); exec(tail)
import re
c2=src.index("def load("); mixd=re.sub(r"for s,at in\(.*?\):\n","for s,at in((load('aud/ep07/a.mp3',0,2.05),VA),(load('aud/ep07/b.mp3',0,1.24)*1.05,2.20),(load('aud/ep07/c.mp3',0,61.5),C0)):\n",src[c2:],count=1,flags=re.S).replace("ep02_mix.wav","ep07_mix.wav"); exec(mixd)
