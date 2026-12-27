# episode 6 sound: lab opening from ep02/epsound02.py with this episode's time warp, then the beats of walls.js (e = seconds into the narration)
src=open('ep02/epsound02.py').read(); a=src.index('for e in (0,5.02,6.98'); head=src[:a]
def R(a,b):
    global head
    assert a in head,a; head=head.replace(a,b)
R('NF=2009; C0=6.95','NF=1863; C0=3.35'); R('S=lambda f:f/FPS','S=lambda f:(f/FPS-.2)/1.1778 if f/FPS<2.85 else 2.25+(f/FPS-2.85)/1.64'); R('p=pos(X)','p=pos(np.where(X<2.25,.2+X*1.1778,2.85+(X-2.25)*1.64))'); R('(2.08,2.24,2.40,2.54)','(1.60,1.74,1.87,1.99)'); R(',2.22,.10)',',1.72,.10)'); R('C0+57.14','C0+99'); R('rng.random()*6.9','rng.random()*3.3'); exec(head)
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
CUTS=(3.62,6.36,8.14,11.20,14.70,17.72,21.42,24.92,28.52,31.95,34.72,36.95,42.28,45.78,47.18,48.36,50.50,53.12,55.62)
whoosh(.25,.35)
for e in CUTS: whoosh(e,.22)
bed(.3,11.2,80,500,.055,.4); bed(17.7,39.8,80,500,.05,.4); bed(42.3,58.7,80,500,.05,.4)
for a_ in (.9,1.3,6.6,8.6,18.0,21.6,25.2,34.9,46.4,48.9,53.4,57.6): f=rng.uniform(2600,3900); t=x(.11); put(sin(TAU*cumsum(f*(1+.25*sin(TAU*14*t)))/SR)*sin(np.pi*t/.11)**2,E(a_),.035,rng.uniform(-.8,.8))
for i,f in enumerate((523,659,784)): bell(E(.60+[0,.26,.6][i]),f,.12,.4,(i-1)*.4)
ghosty(1.8,3.6,.07); tone(1.95,.3,lambda t:300+900*t,.07)
ghosty(3.65,8.1); tone(4.0,1.3,lambda t:180+260*t,.09,lambda t:sin(np.pi*t/1.3)); bells(5.74); [step6(e,.28) for e in (5.0,5.3,6.6,6.95)]
tone(7.2,.85,lambda t:640-560*t,.13,lambda t:(t/.85)**.5*minimum(1,(.85-t)/.05))
ghosty(8.14,11.1,.05); creak(9.55,.75,.20,95); crash(10.33,.8); crunch(10.36,.4); tone(10.98,.3,lambda t:900-1900*t,.13)
bed(11.2,14.7,250,3000,.30,3.0); tone(11.2,3.4,lambda t:720-170*t,.09,lambda t:minimum(1,t/.1)*minimum(1,(3.4-t)/.1))
for i in range(14): q=11.4+i*.235; t=x(.08); put(band(nz(len(t)),300,2600)*env(t,.001,.02),E(q),.22,(-1)**i*.6)
t=x(3.4); put(band(nz(len(t)),40,220)*(t/3.4)**1.5,E(11.3),.9)
bed(14.7,17.7,60,400,.12,.5); tone(14.95,1.9,lambda t:1200-480*t,.07,lambda t:sin(np.pi*minimum(1,t/1.9))**.5); boom(E(16.85),.9,40); bells(16.86,(262,330,392),.12,.03,1.2)
for i in range(4): tick(15.1+i*.3,1800,.10)
click(18.74); ghosty(18.74,19.2,.09); click(19.2,False); click(20.30); ghosty(20.30,20.63,.09); click(20.63,False); [tick(20.72+.09*k,2200,.07) for k in range(4)]
click(21.72); ghosty(21.75,26.40); tone(22.4,1.35,lambda t:420-190*t,.10,lambda t:sin(np.pi*t/1.35)); [tick(23.62+.05*k,1300+80*k,.12) for k in range(7)]
click(26.40,False); crash(26.43,1.0); crunch(26.46,.7); creak(27.3,.9,.12,120)
for i in range(8): stamp(28.62+i*.21,.36)
bed(28.55,30.3,300,2600,.16,4); click(29.25); ghosty(29.25,31.30); click(31.30,False); crunch(31.33,.55); stamp(31.33,.6)
creak(32.45,1.2,.16,150); tone(33.55,.18,lambda t:200+900*t,.12); t=x(.2); put(sin(TAU*(500-900*t)*t)*env(t,.002,.05),E(33.72),.45); stamp(34.06,.5); tone(34.2,.35,lambda t:420-300*t,.06)
creak(35.75,.45,.07,240); tone(36.20,.6,lambda t:260+900*t,.14,lambda t:sin(np.pi*t/.6)); whoosh(36.4,.5,300,3500,.6)
click(37.0); ghosty(37.0,39.8,.07); bells(37.5,(1568,1976,2349,2637,3136),.06,.09,.5); tone(37.45,.8,lambda t:900+900*t,.05)
boom(E(39.95),.55,46); tone(39.85,.5,lambda t:500-800*t,.08,lambda t:exp(-t*6))
for q in np.arange(40.35,42.2,.62): t=x(.2); [put(sin(TAU*(50+26*exp(-t*40))*t)*env(t,.002,.055),E(q+o),.55*g) for o,g in((0,1),(.17,.7))]
ghosty(42.3,45.1); [tick(42.9+.3*k,1900,.12) for k in range(8)]; tone(43.0,2.05,lambda t:200+190*t,.06,lambda t:(t/2.05)**1.2*minimum(1,(2.05-t)/.02))
click(45.10,False); crash(45.12,1.15); crunch(45.15,.8); [crunch(45.3+.1*k,.18) for k in range(4)]
tone(47.3,.8,lambda t:300+60*sin(TAU*5*t),.06); [stamp(47.35+k*.17,.12) for k in range(4)]; creak(48.6,.8,.08,110)
tone(50.9,.7,lambda t:440-220*t,.07); t=x(.3); put(band(nz(len(t)),200,1800)*env(t,.006,.07),E(52.42),.75); stamp(52.44,.4); stamp(52.70,.35); clang(52.44,.25,660,.4); bells(52.46)
tone(53.35,.75,lambda t:260+160*t,.05); tick(54.38,1200,.3); creak(54.42,.6,.16,210); bells(54.6,(784,988,1175,1568),.12,.06,.9)
[stamp(55.95+.35*k,.07) for k in range(6)]; coo(56.45,.18,.4); coo(57.95,.14,.5)
b=src.index("# soft music bed"); c=src.index("FG=1.45"); tail=src[b:c].replace('25.8<e<30.7','39.9<e<42.3'); exec(tail)
import re
c2=src.index("def load("); mixd=re.sub(r"for s,at in\(.*?\):\n","for s,at in((load('aud/ep06/a.mp3',0,2.05),VA),(load('aud/ep06/b.mp3',0,1.24)*1.05,2.17),(load('aud/ep06/c.mp3',0,58.6),C0)):\n",src[c2:],count=1,flags=re.S).replace("ep02_mix.wav","ep06_mix.wav"); exec(mixd)
