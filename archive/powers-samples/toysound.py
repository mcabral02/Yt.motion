import numpy as np, subprocess, math
SR=48000; FPS=30; NF=120; T=NF/FPS; N=int(SR*T)
TAU=2*math.pi; NS=8; SA=TAU/NS; LAND=round(2.3*FPS); PTR=math.pi/2
END=SA*0.86+TAU*3; rotEnd=PTR-END
def rot(f):
    t=min(max(f/LAND,0),1); e=1-(1-t)**3.6; r=(PTR-SA*0.5-0.15)+(rotEnd-(PTR-SA*0.5-0.15))*e
    if f>LAND: u=(f-LAND)/FPS; r+=0.035*math.exp(-u*7)*math.sin(u*26)
    return r
mix=np.zeros(N); rng=np.random.default_rng(3)
def put(sig,t,g=1.0):
    i=int(t*SR); j=min(N,i+len(sig));
    if i<N: mix[i:j]+=sig[:j-i]*g
def env(n,a,d): x=np.arange(n)/SR; return np.minimum(1,x/max(a,1e-4))*np.exp(-x/d)
# wooden peg ticks: find each crossing at sub-frame precision
prev=math.floor((PTR-rot(0))/SA); fine=np.linspace(0,LAND+8,(LAND+8)*40)
for f in fine:
    k=math.floor((PTR-rot(f))/SA)
    if k!=prev:
        prev=k; n=int(0.05*SR); x=np.arange(n)/SR
        click=(np.sin(TAU*2300*x)*0.5+np.sin(TAU*1250*x)*0.6+rng.normal(0,0.4,n))*env(n,0.0005,0.008)
        put(click,f/FPS,0.55)
# spin whoosh: filtered noise following wheel speed
sp=np.array([abs(rot(f+0.5)-rot(f-0.5)) for f in np.arange(N)*FPS/SR]); noise=rng.normal(0,1,N)
from scipy.signal import butter,lfilter
b,a=butter(2,[300/(SR/2),2500/(SR/2)],'band'); wh=lfilter(b,a,noise)*np.clip(sp/1.0,0,1)**1.5
mix+=wh*0.25
# landing: woody thunk + sub boom + bell sparkle
lt=LAND/FPS; n=int(1.2*SR); x=np.arange(n)/SR
put((np.sin(TAU*(55+60*np.exp(-x*18))*x))*env(n,0.002,0.35),lt,0.9)
put(np.sin(TAU*180*x)*env(n,0.001,0.06)+rng.normal(0,1,n)*env(n,0.0005,0.02)*0.5,lt,0.6)
for i,fq in enumerate([1568,1976,2349,3136,2637]):
    put(np.sin(TAU*fq*x)*env(n,0.002,0.5)*0.22,lt+0.05+i*0.06)
# confetti rattle
for i in range(40):
    m=int(0.02*SR); put(rng.normal(0,1,m)*env(m,0.0003,0.004)*0.12,lt+0.1+rng.random()*1.1)
# warm room tone + little rising pad under the spin
x=np.arange(N)/SR; mix+=lfilter(*butter(1,400/(SR/2)),rng.normal(0,1,N))*0.04
pad=(np.sin(TAU*220*x*(1+0.25*np.clip(x/lt,0,1)))*0.5+np.sin(TAU*330*x*(1+0.25*np.clip(x/lt,0,1)))*0.3)*np.clip(x/lt,0,1)**2*(x<lt)
mix+=pad*0.08
# voice
def load(path,ss=None,t=None):
    cmd=['ffmpeg','-loglevel','error']+(['-ss',str(ss)] if ss is not None else [])+['-i',path]+(['-t',str(t)] if t else [])+['-ac','1','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(cmd,capture_output=True).stdout,np.float32).astype(float)
va=load('aud/a.mp3'); vb=load('aud/b.mp3',0,0.98); vb[-int(0.08*SR):]*=np.linspace(1,0,int(0.08*SR))
voice=np.zeros(N); 
def vput(s,t): i=int(t*SR); j=min(N,i+len(s)); voice[i:j]+=s[:j-i]
vput(va,0.10); vput(vb,2.45)
duck=np.convolve((np.abs(voice)>0.02).astype(float),np.ones(int(0.08*SR))/int(0.08*SR),'same')
mix=mix*(1-0.45*np.clip(duck,0,1))+voice*1.0
mix/=max(1e-6,np.abs(mix).max()/0.89)
import wave; w=wave.open('toy_mix.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
print('ok')
