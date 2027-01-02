# Inventions 2 sound: helpers from ep02 and ep07 (as in inv01/epsound1.py), then the beats of big.js
import re,json
L2=open('ep02/epsound02.py').read().split('\n'); src=open('ep02/epsound02.py').read(); NFV=int(open('inv02/NF').read())
s1=open('inv01/epsound1.py').read(); a=s1.index("def grab(p)"); b=s1.index("# 1 frozen among the mines"); exec(s1[a:b].replace('aud/inv1','aud/inv2').replace('inv01/cuts.json','inv02/cuts.json').replace('wind(0,69.9,.045)',''))
EN=NFV/FPS; CU=json.load(open('inv02/cuts.json')); c=lambda i:CU[i]
def roar(a,b,g=1.0,up=.05,dn=.08,rise=None):       # the burning well: a deep jet roar with crackle
    n=int((b-a)*SR); t=np.arange(n)/SR; e=minimum(1,t/up)*minimum(1,((b-a)-t)/dn); 
    if rise: e=e*rise(t/(b-a))
    put(band(nz(n),38,330)*(.78+.22*sin(TAU*5.3*t)*sin(TAU*1.9*t))*e,E(a),.52*g); put(band(nz(n),330,1900)*(.7+.3*sin(TAU*7.9*t+1))*e,E(a),.10*g); k=nz(n); put(band(k*(np.abs(k)>2.6),900,6000)*e,E(a),.42*g)
def jet(a,b,g=1.0,up=.5,dn=.15,f=420):             # turbine whine plus blast
    n=int((b-a)*SR); t=np.arange(n)/SR; r=clip(t/up,0,1); e=minimum(1,t/.05)*minimum(1,((b-a)-t)/dn); fr=f*(.35+.65*r)*(1+.006*sin(TAU*9*t)); ph=TAU*cumsum(fr)/SR; put((sin(ph)+.5*sin(2.01*ph)+.3*sin(3.02*ph))*e*r,E(a),.040*g); put(band(nz(n),160,2600)*e*(.25+.75*r),E(a),.34*g); put(band(nz(n),45,160)*e*(.25+.75*r),E(a),.50*g)
def slam(e,g=1.0): blast(e,.5*g); clang(e,.9*g,150,.7); clang(e+.03,.5*g,330,.5); stamp(e,.9*g)
def fans(a,b,g=.3,up=.8,dn=.1):
    n=int((b-a)*SR); t=np.arange(n)/SR; r=clip(t/up,.08,1); put(band(nz(n),120,1400)*(.45+.55*sin(TAU*cumsum(11*r)/SR)**2)*r*minimum(1,t/.05)*minimum(1,((b-a)-t)/dn),E(a),g)
def hiss(a,b,g=.3,lo=2200,hi=10000,up=.15,dn=.4): n=int((b-a)*SR); t=np.arange(n)/SR; put(band(nz(n),lo,hi)*minimum(1,t/up)*minimum(1,((b-a)-t)/dn),E(a),g)
def sizzle(e,d=.9,g=.3): hiss(e,e+d,g,3000,12000,.02,d*.8)
# 0-1 candle, well, black sky, the crew
roar(0,c(2),.80); bells(T(0,'candle'),(1319,),.1,.05,.7); roar(c(1),T(1,'the')+.1,.55,.1,.4); boom(E(T(1,'black')),1.0,40); tone(T(1,'sky'),1.4,lambda t:130-35*t,.10); roar(c(2),c(3),.30); tone(T(1,'every'),.5,lambda t:220-40*t,.06); [tick(T(1,'looking')+.13*k,1400,.14) for k in range(4)]
# 2 blow
bw=T(2,'blow'); roar(c(3),c(4),.62); t=x(1.0); put(band(nz(len(t)),700,5200)*(t/1.0)**1.2*minimum(1,(1.0-t)/.05),E(bw-1.02),.40); t=x(.75); put(band(nz(len(t)),500,4200)*minimum(1,t/.04)*(1-t/.75),E(bw-.03),.50); roar(c(4),c(5),.45); tone(T(2,'nothing'),.5,lambda t:300-190*t,.10); sizzle(T(2,'hair')-.2,1.2,.16); [tick(T(2,'smoking')+.1*k,2600,.10) for k in range(3)]
# 3 fan
f=T(3,'fan')-.12; roar(c(5),c(8),.60); tone(f-.5,.45,lambda t:700-900*t,.09,lambda t:t/.45); slam(f,.9); fans(f+.2,c(7),.34); whoosh(T(3,'pushes')-.1,.5,120,1800,.55); roar(T(3,'pushes')-.15,c(7),.55,.2); fans(c(7),c(8)-.2,.16,.05,.9); m=T(3,'melts'); tone(m-.2,1.1,lambda t:420-330*t,.13); sizzle(m-.4,1.5,.24); creak(m,.6,.16,190)
# 4 subscribe
roar(c(8),c(9),.34); stamp(c(8)+.05,.8); bells(T(4,'subscribe'),(784,988,1319),.11,.05,.6); q=T(4,'lost')-.1+.65; clang(q,.7,620,.4); [clang(q+.14+.11*k,.35/(1+k),700+90*k,.15) for k in range(4)]; tone(T(4,'only'),.6,lambda t:300-170*t,.08)
# 5 the jet engine
e1=T(5,'engine')-.1; roar(c(9),c(10),.50); tone(e1-.5,.45,lambda t:600-800*t,.09,lambda t:t/.45); slam(e1,1.0); bells(T(5,'jet'),(523,659,784),.10,.05,.5); roar(c(10),c(11),.45); jet(c(10),c(11),1.0,.7); boom(E(T(5,'wind')-.2),1.1,48); bells(T(5,'wind'),(659,784,1047),.09,.05,.5); s5=T(5,'shoots'); jet(c(11),c(12),1.15,.08,.25,560); [whoosh(s5-.2+.33*k,.45,300,3600,.32) for k in range(6)]; tone(s5,1.9,lambda t:330+140*sin(TAU*2.6*t),.07); [clang(s5+.21*k,.13,400+60*(k%3),.08) for k in range(9)]
# 6 truck
b6=T(6,'bolt')-.05; t6=T(6,'truck')-.10; roar(c(12),c(13),.45); slam(b6,.95); slam(t6,.8); [clang(t6+.16+.09*k,.35,1250,.08) for k in range(4)]; w=T(6,'works')-.15; roar(c(13),w+.05,.22); jet(c(13),c(14),.95,.15,.2); t=x(.5); put(band(nz(len(t)),200,2600)*exp(-t*9),E(w),.55); bells(w+.15,(523,659,784,1047),.10,.05,.6); roar(c(14),c(15),.72); jet(c(14),c(15),.50,.05); tone(T(6,'blink')-.05,.5,lambda t:262-120*t,.11); tick(T(6,'blink')+.16,1500,.25); tick(T(6,'blink')+.26,1100,.2)
# 7 two engines
t7=T(7,'two')-.05; roar(c(15),c(17),.45); slam(t7,1.0); wi=T(7,'wind')-.2; jet(wi-.1,c(17),1.25,.35,.2,470); jet(wi,c(17),.9,.35,.2,530); boom(E(wi),1.2,44); bells(wi+.2,(659,784,988),.09,.05,.5); s7=T(7,'whole')-.1; n=int((c(17)-s7)*SR); t=np.arange(n)/SR; put(band(nz(n),90,800)*(.6+.4*sin(TAU*13*t))*minimum(1,t/.2)*minimum(1,((c(17)-s7)-t)/.1),E(s7),.55); creak(s7+.2,.7,.22,140); creak(s7+1.0,.7,.20,120); [stamp(s7+.2*k,.3) for k in range(8)]
# 8 the tank
roar(c(17),c(18),.35); tone(T(8,'push')-.25,.28,lambda t:500+900*t,.10,lambda t:sin(np.pi*t/.28)); bells(T(8,'push'),(988,1319),.10,.06,.5); roar(c(18),c(20),.40); engine(c(18),c(19)+.2,31,.34,.15); [clang(c(18)+.085*k,.10,260+40*(k%4),.07) for k in range(int((c(19)-c(18))/.085))]; boom(E(T(8,'tank')),1.2,40); g8=T(8,'comes')-.12; creak(g8-.1,.35,.25,180); tone(g8,.7,lambda t:260+620*t,.11); whoosh(g8,.6,250,3000,.4); slam(T(8,'jets')-.02-.27,.6); slam(T(8,'jets')-.02,1.0); slam(T(8,'on')-.06,1.0)
o8=T(8,'out')-.05; jet(c(20),o8+.55,1.5,.10,.4,500); jet(c(20),o8+.55,1.0,.10,.4,560); roar(c(20),o8+.2,.55,.05,.25,lambda u:1-.7*u); boom(E(o8),1.3,42); t=x(.9); put(band(nz(len(t)),150,3000)*exp(-t*6),E(o8),.60); bells(o8+.1,(523,659,784,1047,1319),.11,.05,.8)
# 9 one second, glowing, relight
wind(c(21)-.1,c(23),.05); [tick(c(21)+.25*k,2100,.20) for k in range(3)]; bell(E(T(9,'second')),392,.14,.8); gl=T(9,'metal'); hiss(c(22),c(23)+.3,.07,2500,9000); tone(gl,1.6,lambda t:180+70*t,.09); [stamp(q,.35) for q in np.arange(gl,c(23),.42)]; li=T(9,'lights')-.02; boom(E(li),1.5,40); t=x(.8); put(band(nz(len(t)),80,2600)*exp(-t*5),E(li),.95); roar(li,c(24),.85,.03); tone(T(9,'back'),.7,lambda t:240-130*t,.11)
# 10 water
roar(c(24),c(26),.45); jet(c(24),c(28)+.5,1.15,.25,.6,480); [clang(c(24)+.32+.07*k,.3,1500+120*k,.08) for k in range(4)]; wa=T(10,'water')-.1; hiss(wa,c(28)+.6,.16,1800,9500,.25,.7); wind(c(25),c(28)+.5,.26,180,2400); boom(E(T(10,'storm')-.05),1.3,42); fl=T(10,'flame'); roar(c(26),fl+.15,.55,.05,.2,lambda u:1-.75*u); boom(E(fl),1.1,46); co=T(10,'cools')-.1; sizzle(co,2.0,.38); tone(co,1.0,lambda t:260-120*t,.05)
st=T(10,'stays'); wind(c(28),c(29),.06); bells(st,(523,659,784,1047,1319),.12,.06,.9); [tick(c(28)+.3*k,2100,.14) for k in range(4)]
# 11 the real thing
wind(c(29),EN,.05); engine(c(29),c(32),30,.15); jet(c(29),c(32),.16,.6,.5,300); boom(E(T(11,'real')),.9,46); b0=T(11,'blew')+.05; k9=T(11,'kuwait'); [ (bell(E(b0+i*(k9-b0)/9),[523,587,659,698,784,880,988,1047,1175][i],.11,.45), whoosh(b0+i*(k9-b0)/9-.05,.25,300,2600,.18)) for i in range(9)]; boom(E(T(11,'big')),1.4,44)
for i_,q_ in enumerate((392,494,587,784,988)): bell(E(T(11,'big')+.06*i_),q_,.15,.9)
# 12 candle
ca=T(12,'candle'); t=x(.30); put(band(nz(len(t)),800,5000)*sin(np.pi*t/.30)**.7,E(ca-.28),.45); bells(ca+.05,(784,988,1319,1568),.10,.08,.8); sizzle(ca-.05,.5,.07)
b=src.index("# soft music bed"); cc=src.index("FG=1.45"); exec(src[b:cc].replace('25.8<e<30.7',f'{c(21):.2f}<e<{c(23):.2f}'))
mix=np.tanh(mix*.50/.55)*.55*.86   # effects stay under the narrator: loud hits are rounded off, and words duck them harder (-11 dB)
c2=src.index("def load("); exec(re.sub(r"for s,at in\(.*?\):\n","for s,at in((load('aud/inv2/c.mp3',0,%f),0),):\n"%(EN+.5),src[c2:],count=1,flags=re.S).replace("1-.55*d","1-.72*d").replace("ep02_mix.wav","inv2_mix.wav"))
