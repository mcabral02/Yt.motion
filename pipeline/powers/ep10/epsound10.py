# episode 6 sound: lab opening from ep02/epsound02.py with this episode's time warp, then the beats of walls.js (e = seconds into the narration)
src=open('ep02/epsound02.py').read(); a=src.index('for e in (0,5.02,6.98'); head=src[:a]
def R(a,b):
    global head
    assert a in head,a; head=head.replace(a,b)
R('NF=2009; C0=6.95','NF=1759; C0=3.35'); R('S=lambda f:f/FPS','S=lambda f:(f/FPS-.2)/1.1778 if f/FPS<2.85 else 2.25+(f/FPS-2.85)/1.64'); R('p=pos(X)','p=pos(np.where(X<2.25,.2+X*1.1778,2.85+(X-2.25)*1.64))'); R('(2.08,2.24,2.40,2.54)','(1.60,1.74,1.87,1.99)'); R(',2.22,.10)',',1.72,.10)'); R('C0+57.14','C0+99'); R('rng.random()*6.9','rng.random()*3.3'); exec(head)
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
CUTS=(3.08,5.02,6.10,8.72,12.14,15.12,19.66,21.36,25.84,30.38,34.18,36.72,41.28,43.98,49.10,52.16)
whoosh(.25,.35)
for e in CUTS: whoosh(e,.20)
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

def tele(e,out=True,g=.5):                                                                        # teleport: a fast gliss and a glassy pop
    t=x(.20); f=(500+3200*(t/.20)**2) if out else (3700-3100*(t/.20)**.6); put(sin(TAU*cumsum(f)/SR)*sin(np.pi*t/.20)**.6,E(e),g*.30); t=x(.35); put(band(nz(len(t)),1200,9000)*env(t,.002,.06),E(e+(.11 if out else 0)),g*.55); boom(E(e+(.11 if out else 0)),g*.55,70); bells(e+.1,(1568,2093,2637) if not out else (2637,2093),.07*g*2,.035,.35)
def surf(a,b,g=.10): bed(a,b,180,2600,g,.23,.25,.15)
def gull(e,g=.07): 
    for o in (0,.28,.52): t=x(.24); put(sin(TAU*cumsum(1500-700*t/.24+120*sin(TAU*30*t))/SR)*sin(np.pi*t/.24),E(e+o),g,.5)
def ripS(e,g=.8): t=x(.6); put(band(nz(len(t)),500,7000)*(.5+.5*sin(TAU*48*t))*env(t,.004,.16),E(e),g); crash(e,.45)
def rotor(a,b,g=.2,f0=90,f1=180):
    t=X-E(a); L=b-a; w=clip(t/.25,0,1)*clip((L-t)/.12,0,1); f=f0+(f1-f0)*clip(t/max(L,.1),0,1); ph=cumsum(f)/SR; mix[:]+=((np.sign(sin(TAU*ph))*.25+sin(TAU*ph*2.01)*.4+band(nz(N),300,3000)*.9)*w*g)[:,None]
bed(0,5.0,80,500,.07,.4)
tone(.30,.5,lambda t:300+500*t,.06); bells(.85,(523,659,784),.08,.05,.5)
for q in (1.02,1.92): tele(q-.13,True,.55); tele(q,False,.55)
plink(3.25,900,.25); tick(4.42,1900,.3); tele(4.72,True,.9); tele(5.02,False,.9)
surf(5.0,6.12); surf(8.7,12.16); surf(36.72,41.3,.11); gull(5.5); gull(8.85,.05); gull(37.3); bells(5.25,(784,988,1175,1568),.10,.05,.7)
bed(6.10,8.72,60,400,.10,.3); tone(6.3,2.3,lambda t:110+14*t,.10,lambda t:minimum(1,t/.3)*minimum(1,(2.3-t)/.2)); plink(6.32,700,.35); plink(6.68,1000,.35); tone(7.6,.9,lambda t:400+900*t,.08,lambda t:sin(np.pi*t/.9))
# the sand
crash(9.32,1.1); bed(9.32,11.62,200,5200,.62,6.5,.03,.7); bed(9.32,11.3,50,260,.5,9,.03,.6); [stamp(q,.45) for q in (9.55,9.84,10.10,10.42,10.8)]; tone(9.34,1.9,lambda t:620-250*t+60*sin(TAU*7*t),.05,lambda t:(1-t/1.9)); crunch(11.66,.5); coo(11.85,.14)
# up high
tele(12.55,False,.8); bed(12.6,14.1,200,3000,.42,1.2,.1,.05); tone(12.7,1.3,lambda t:900-420*t,.07,lambda t:minimum(1,t/.2)); flap(13.9,.5,5,16); boom(E(14.06),.9,52); bells(14.35,(523,659,784,1047),.09,.05,.7)
bed(14.1,21.4,120,900,.13,.35,.3,.2); shiver(16.9,19.2); bells(17.1,(2093,2637,3136,3951),.06,.07,.7); tone(16.72,.8,lambda t:900-500*t,.10)
[tick(18.42+.03*k,2600-60*k,.13) for k in range(16)]; breath(18.9,.35,.3,1800); breath(19.35,.3,.25,1500)
bells(19.72,(784,1175),.16,.09,.6); stamp(19.72,.5); [(tone(q,.13,lambda t:80-60*t,.45),tone(q+.15,.12,lambda t:66-50*t,.32)) for q in np.arange(19.9,21.8,.52)]; tone(20.5,.9,lambda t:300-160*t,.10,lambda t:sin(np.pi*t/.9))
# cabin
tele(21.83,True,.5); tele(21.95,False,.9); clang(21.98,.55,260,.6); bed(22.1,29.2,60,260,.10,.5,.3,.1); tone(22.9,1.2,lambda t:392+120*t,.08,lambda t:sin(np.pi*t/1.2)); breath(24.72,.55,.8,4200); bells(25.25,(659,784,988,1319),.11,.05,.7)
creak(26.9,.9,.16,120); clang(27.48,.6,150,.8); stamp(27.48,.9); creak(28.0,1.1,.22,170); creak(28.9,.38,.3,260); ripS(29.30,1.0); bed(29.35,31.0,200,3800,.50,1.4,.06,.05); tone(29.4,1.0,lambda t:1000-560*t,.09); gull(29.5,.0)
# wings
clang(31.02,.6,420,.5); stamp(31.02,.9); tele(31.02,False,.5); bells(31.15,(523,659,784,1047),.11,.05,.7); bed(31.1,33.3,200,1800,.20,.6,.1,.5); creak(32.6,.8,.14,190); tone(32.9,.35,lambda t:300-200*t,.10); bed(33.3,34.75,200,3600,.45,1.5,.25,.05); tone(33.35,1.3,lambda t:950-520*t,.09)
# engines
clang(34.72,.7,330,.5); stamp(34.72,.9); tele(34.72,False,.5); rotor(34.8,36.72,.17,60,230); boom(E(35.05),.9,44); bells(35.95,(659,784,988,1319,1568),.11,.05,.7)
rotor(38.9,39.75,.20,150,420); rotor(39.55,40.9,.16,330,120); crash(39.64,1.3); bed(39.5,40.9,150,5200,.55,3,.05,.9); flap(39.75,.5,7,15); coo(40.35,.16)
# runway
rotor(41.28,43.9,.10,170,70); bed(41.28,43.9,150,2200,.18,1.2,.05,.4); [tone(q,.22,lambda t:1900-900*t,.11,lambda t:sin(np.pi*t/.22)) for q in (42.35,42.52)]; stamp(42.35,1.0); crunch(42.36,.6); stamp(42.62,.5); bells(43.1,(523,659,784),.09,.05,.6)
bed(44.0,52.2,80,500,.06,.4); [(clang(q,.45,f,.4),stamp(q,.7)) for q,f in ((45.86,300),(46.96,360),(47.60,420),(48.28,250))]
tone(49.15,.5,lambda t:420-200*t,.08); rotor(50.2,52.16,.19,120,330); bed(50.5,52.16,120,3200,.34,2,.5,.3); boom(E(51.28),1.0,42); tone(51.75,.45,lambda t:420-240*t,.11)
# the cabin
bed(52.16,55.3,60,420,.16,.3); bell(E(52.3),784,.16,.9); bell(E(52.55),622,.13,1.0); coo(52.75,.15,-.6); [munch_(q) for q in ()] if False else None; [tick(q,900,.12) for q in np.arange(52.9,55,.45)]; tone(54.05,.5,lambda t:330-170*t,.14,lambda t:sin(np.pi*t/.5)); breath(54.5,.5,.35,900); whoosh(55.25,.6,200,3200,.35)
b=src.index("# soft music bed"); c=src.index("FG=1.45"); tail=src[b:c].replace('25.8<e<30.7','19.5<e<21.9'); exec(tail)
import re
c2=src.index("def load("); mixd=re.sub(r"for s,at in\(.*?\):\n","for s,at in((load('aud/ep10/a.mp3',0,2.05),VA),(load('aud/ep10/b.mp3',0,1.25)*1.0,2.10),(load('aud/ep10/c.mp3',0,55.1),C0)):\n",src[c2:],count=1,flags=re.S).replace("ep02_mix.wav","ep10_mix.wav"); exec(mixd)
