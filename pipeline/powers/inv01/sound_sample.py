# engine, chains hitting the ground (43 per turn, 2.37 turns a second), one blast at 1.02 s
import numpy as np, wave
from scipy.signal import butter, sosfilt
sr=48000; D=70/30; n=int(D*sr); t=np.arange(n)/sr; r=np.random.default_rng(4); o=np.zeros(n)
f=lambda x,lo,hi:sosfilt(butter(2,[lo,hi],'band',fs=sr,output='sos'),x)
o+=0.20*sum(np.sin(2*np.pi*38*k*t+k+0.4*np.sin(2*np.pi*5*t))/k for k in range(1,7))*(0.75+0.25*np.sin(2*np.pi*19*t))+0.10*f(r.standard_normal(n),60,300)
o+=0.05*f(r.standard_normal(n),1800,5200)*(0.6+0.4*np.sin(2*np.pi*9.5*t))
def add(s,x,g):
    i=int(s*sr)
    if i<n: x=x[:n-i]; o[i:i+len(x)]+=g*x
q=np.arange(int(.09*sr))/sr
for k in range(int(D*43*2.37)):
    s=k/(43*2.37)+r.uniform(-.004,.004)
    if s<0: continue
    add(s,np.sin(2*np.pi*r.uniform(75,120)*q)*np.exp(-q*55),r.uniform(.10,.24)); m=r.uniform(2200,5200); add(s,(np.sin(2*np.pi*m*q)+.6*np.sin(2*np.pi*m*1.51*q))*np.exp(-q*110),r.uniform(.015,.06))
q=np.arange(int(1.3*sr))/sr; w=r.standard_normal(len(q)); b=1.1*np.sin(2*np.pi*(62*q-14*q*q))*np.exp(-q*4.2)+1.6*f(w,40,700)*np.exp(-q*5)+0.5*w*np.exp(-q*45); add(1.02,b,.85)
for k in range(40): u=np.arange(int(.02*sr))/sr; add(1.35+r.random()*.9,f(r.standard_normal(len(u)),700,3500)*np.exp(-u*200),r.uniform(.1,.35))
o=np.tanh(o*1.1); o*=np.minimum(1,np.minimum(t/.02,(D-t)/.12)); w=wave.open('inv.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((o/np.abs(o).max()*.85*32767).astype(np.int16).tobytes())
