# episode 6 sound: lab opening from ep02/epsound02.py with this episode's time warp, then the beats of walls.js (e = seconds into the narration)
src=open('ep02/epsound02.py').read(); a=src.index('for e in (0,5.02,6.98'); head=src[:a]
def R(a,b):
    global head
    assert a in head,a; head=head.replace(a,b)
R('NF=2009; C0=6.95','NF=1948; C0=3.35'); R('S=lambda f:f/FPS','S=lambda f:(f/FPS-.2)/1.1778 if f/FPS<2.85 else 2.25+(f/FPS-2.85)/1.64'); R('p=pos(X)','p=pos(np.where(X<2.25,.2+X*1.1778,2.85+(X-2.25)*1.64))'); R('(2.08,2.24,2.40,2.54)','(1.60,1.74,1.87,1.99)'); R(',2.22,.10)',',1.72,.10)'); R('C0+57.14','C0+99'); R('rng.random()*6.9','rng.random()*3.3'); exec(head)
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
CUTS=(3.52,6.44,9.74,14.12,17.42,20.16,21.86,25.12,28.36,34.64,37.76,39.62,40.96,43.34,45.54,50.24,51.72,52.20,52.86,53.80,55.14,58.84)
whoosh(.25,.35)
for e in CUTS: whoosh(e,.18)
def plink(e,f=1500,g=.2): t=x(.25); put(sin(TAU*cumsum(f*(1+.9*np.minimum(1,t/.05)))/SR)*env(t,.002,.05),E(e),g)
def bub(e,f=520,g=.2): t=x(.12); put(sin(TAU*cumsum(f*(1+2.6*t/.12))/SR)*env(t,.004,.035),E(e),g,rng.uniform(-.6,.6))
def bubbles(a,b,r=7,g=.10):
    for q in np.arange(a,b,1/r): bub(q+rng.uniform(0,.12),rng.uniform(320,900),g*rng.uniform(.5,1.1))
def under(a,b): bed(a,b,40,260,.17,.5,.08,.08); bubbles(a+.2,b-.1,4.2,.085)
def splashS(e,g=.9): t=x(1.1); put(band(nz(len(t)),350,6500)*env(t,.004,.22),E(e),g*.8); t=x(.8); put(band(nz(len(t)),60,420)*env(t,.003,.16),E(e),g); bubbles(e+.12,e+1.0,16,.16)
def gulp(e,g=.4,f0=180): t=x(.4); put(sin(TAU*cumsum(f0+240*np.sin(np.pi*t/.4)**2)/SR)*sin(np.pi*t/.4)**.7,E(e),g)
def breath(e,d=.5,g=.5,hi=3000): t=x(d); put(band(nz(len(t)),350,hi)*sin(np.pi*t/d)**1.4,E(e),g)
def tub(e,g=.8): stamp(e,g); clang(e,.30*g,300,.35); gulp(e+.02,.18*g,140)
def bub1(e): gulp(e,.4)
def shiver(a,b): [tick(q,2600+300*(k%2),.10) for k,q in enumerate(np.arange(a,b,.045))]
# the hall: echoing pool air
bed(.3,3.6,200,1600,.05,.5); tone(1.0,.5,lambda t:300+500*t,.06); bells(1.0,(523,659,784),.08,.05,.5)
tone(3.62,.6,lambda t:420+900*t-1300*t*t,.13,lambda t:sin(np.pi*t/.6)); whoosh(4.15,.5,400,3000,.5); splashS(4.22,1.2); boom(E(4.24),.7,46)
for a_,b_ in ((4.50,30.18),(33.12,46.86),(50.24,55.14),(55.94,58.84)): under(a_,b_)
breath(4.95,.45,.5,1400); gulp(5.30,.35); bells(5.72,(784,988,1175,1568),.12,.05,.8); bubbles(5.7,6.4,14,.16)
for e in (6.62,7.97): stamp(e,.6); clang(e,.35,620,.3)
[tick(6.75+.035*k,1300+40*k,.10) for k in range(20)]; bell(E(8.15),523,.16,.5); tone(8.45,.5,lambda t:420-260*t,.08)
tub(11.36,1.0); tone(11.86,.75,lambda t:300+700*t,.14,lambda t:sin(np.pi*t/.75)**.6); bed(11.86,12.62,500,4200,.20,1.6); gulp(12.64,.6,150); [tub(e,.8) for e in (12.84,13.12,13.40)]
[breath(14.2+.48*k,.26,.38,1800) for k in range(4)]; creak(14.6,.9,.07,170)
[plink(16.62+.05*k,900+170*k,.2) for k in range(6)]; boom(E(16.62),.4,60); bells(16.8,(659,784,988,1319),.10,.05,.7)
[(tone(e,.14,lambda t:75-60*t,.45),tone(e+.17,.14,lambda t:62-50*t,.32)) for e in np.arange(17.5,20.1,.62)]
bed(20.5,21.9,300,3000,.15,2.6); tone(20.5,1.4,lambda t:900-420*t,.07,lambda t:minimum(1,t/.3)*minimum(1,(1.4-t)/.1))
[tick(22.0+.125*k,1900,.15) for k in range(19)]; shiver(23.2,25.1); bells(23.4,(2093,2637,3136,3951),.06,.07,.7)
tone(26.05,.6,lambda t:130+170*t,.20,lambda t:sin(np.pi*t/.6)); [gulp(26.35+.21*k,.30/(1+k*.6),120) for k in range(4)]; stamp(27.35,.3); stamp(27.92,.3)
tone(28.85,1.35,lambda t:240+620*t*t,.13,lambda t:minimum(1,t/.2)*minimum(1,(1.35-t)/.03)); bubbles(28.8,30.2,18,.16); plink(30.28,700,.6); t=x(.18); put(sin(TAU*(380-900*t)*t)*env(t,.001,.05),E(30.28),.9); splashS(30.30,1.0); splashS(30.98,.6)
for a_,b_ in ((30.3,33.1),(46.95,50.2),(55.2,55.9),(58.9,61.4)): bed(a_,b_,250,1500,.045,.6); [gulp(q,.08,220) for q in np.arange(a_+.4,b_,.55)]
boom(E(32.18),.8,44); splashS(32.18,.8); tone(32.18,.4,lambda t:200+700*t,.12,lambda t:sin(np.pi*t/.4)); bells(32.45,(523,659,784,1047),.10,.05,.7); splashS(33.12,.9)
for q in np.arange(33.3,34.5,.29): bed(q,q+.24,90,700,.30,1.2)
for q in np.arange(34.7,37.7,.37): bed(q,q+.30,90,800,.32,1.2)
tone(35.95,.8,lambda t:260+620*t,.10,lambda t:sin(np.pi*t/.8)**.5); [tick(35.95+.085*k,900+150*k,.18) for k in range(10)]
[tub(38.0+.125*k,.62) for k in range(10)]; bells(39.7,(2093,2637,3136,3951),.06,.06,.7); shiver(39.75,40.9)
[(tone(q,.10,lambda t:500-700*t,.12),stamp(q,.22)) for q in (41.65,41.80,41.95)]; clang(42.60,.45,520,.4); stamp(42.60,.7); plink(42.66,1500,.14)
tone(43.45,.8,lambda t:392+90*t,.10,lambda t:sin(np.pi*t/.8)); bells(43.5,(523,659,784),.10,.10,.9)
tone(44.35,.12,lambda t:900-3000*t,.12); [(tone(q,.13,lambda t:80-60*t,.55),tone(q+.13,.12,lambda t:66-50*t,.4)) for q in np.arange(44.5,46.8,.38)]; tone(44.6,2.2,lambda t:180+120*t,.07,lambda t:(t/2.2)*minimum(1,(2.2-t)/.05))
bubbles(45.6,46.9,20,.16); splashS(46.96,1.2); breath(47.42,.85,.95,4200); splashS(47.72,.5)
plink(48.86,1300,.35); bells(48.86,(988,1319),.10,.05,.5)
def spoutS(e,d=1.0,g=.55): t=x(d); put(band(nz(len(t)),700,7500)*minimum(1,t/.03)*exp(-t*2.2)*minimum(1,(d-t)/.1),E(e),g); t=x(.4); put(sin(TAU*cumsum(170+300*t)/SR)*exp(-t*9),E(e),g*.6)
spoutS(48.95,1.2,.7); tone(50.5,.5,lambda t:620-420*t,.10)
[gulp(51.80+.13*k,.35/(1+k),120) for k in range(3)]; bed(52.24,52.8,90,800,.4,1.2); plink(53.12,1100,.4); bubbles(53.1,53.8,16,.16)
tone(54.65,.55,lambda t:440-260*t,.09); splashS(55.18,.35); spoutS(55.52,.5,.55)
tone(55.6,.5,lambda t:260+90*sin(TAU*2.2*t),.14,lambda t:sin(np.pi*t/.5))
tone(56.9,1.0,lambda t:150-30*t,.12); bubbles(57.95,58.8,26,.22); breath(57.95,.4,.35,900)
[tick(60.05+.19*k,1600,.10) for k in range(3)]; spoutS(60.85,.75,.6); whoosh(61.40,.7,200,3200,.35); splashS(61.32,.7)
b=src.index("# soft music bed"); c=src.index("FG=1.45"); tail=src[b:c].replace('25.8<e<30.7','44.4<e<47.0'); exec(tail)
import re
c2=src.index("def load("); mixd=re.sub(r"for s,at in\(.*?\):\n","for s,at in((load('aud/ep09/a.mp3',0,2.05),VA),(load('aud/ep09/b.mp3',0,1.30)*1.05,2.10),(load('aud/ep09/c.mp3',0,61.5),C0)):\n",src[c2:],count=1,flags=re.S).replace("ep02_mix.wav","ep09_mix.wav"); exec(mixd)
