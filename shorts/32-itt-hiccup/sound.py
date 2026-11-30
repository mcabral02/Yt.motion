# In This Town ep.16 (hiccups) sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
# usage: python3 sound.py voice.wav timing.js out.wav   (hiccup times = the HIC formulas in itt_hiccup.js)
import sys, json, re, subprocess, wave, numpy as np
sys.path.insert(0, '/home/claude/blox')
from itt_music import itt_music
from voicefirst import mix_voice_first, ITT_MIX
SR = 48000
wav, timing, out = sys.argv[1], sys.argv[2], sys.argv[3]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
voice = np.frombuffer(raw, np.float32).astype(np.float64)
js = open(timing).read(); SENT = json.loads(re.search(r'SENT = (\[.*?\]);', js, re.S).group(1)); VDUR = float(re.search(r'VDUR = ([\d.]+)', js).group(1))
DUR = np.ceil((VDUR + 1.6) * 10) / 10
N = int(DUR * SR); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
sfx = np.zeros(N); rnd = np.random.default_rng(7); t_ = lambda d: np.arange(int(d * SR)) / SR
def add(t0, x, g=1.0):
    i = int(t0 * SR); x = x[: max(0, N - i)]; sfx[i:i + len(x)] += g * x
def pop(): t = t_(0.12); return np.sin(2 * np.pi * (900 - 2500 * t) * t) * np.exp(-t * 40)
def hic(): t = t_(0.16); f = 380 + 900 * t / 0.16; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22) * 0.9 + 0.3 * rnd.standard_normal(len(t)) * np.exp(-t * 60)
def boing(d=0.5): t = t_(d); f = 160 + 60 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5)
def whoosh(d=0.5): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(30) / 30, 'same'); return n * np.sin(np.pi * t / d) ** 2 * 0.6
def thud(): t = t_(0.35); return (np.sin(2 * np.pi * (90 - 60 * t) * t) + 0.25 * rnd.standard_normal(len(t)) * np.exp(-t * 30)) * np.exp(-t * 12)
def sting(): t = t_(1.4); return (np.sin(2 * np.pi * 110 * t) + 0.6 * np.sin(2 * np.pi * 116.5 * t) + 0.4 * np.sin(2 * np.pi * 233 * t)) * np.exp(-t * 2) * 0.5
def slide(f0, f1, d=0.6): t = t_(d); f = np.linspace(f0, f1, len(t)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.5
def crowd(d=2.2): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(8) / 8, 'same'); return n * (0.6 + 0.4 * np.sin(t * 23)) * np.sin(np.pi * t / d) ** 0.5 * 0.7
def fizz(): t = t_(0.5); n = rnd.standard_normal(len(t)); return np.diff(np.concatenate([[0], n])) * np.exp(-t * 7) * 0.5
def gulp(): t = t_(0.18); return np.sin(2 * np.pi * (220 + 260 * t / 0.18) * t) * np.sin(np.pi * t / 0.18) * 0.6
def wind(d=3): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(200) / 200, 'same') * 8; return n * (0.6 + 0.4 * np.sin(t * 1.7)) * np.sin(np.pi * t / d)
def crush(): t = t_(0.25); return rnd.standard_normal(len(t)) * np.exp(-t * 18) * 0.6
S0 = lambda i: SENT[i][0]; S1 = lambda i: SENT[i][1]; MID = lambda i, f=0.5: S0(i) + (S1(i) - S0(i)) * f
HIC = {'hook': [0.9, 2.0, 2.9], 'gran': [MID(3)], 'belt': [MID(4, 0.55)], 'me': [MID(5, 0.3), MID(5, 0.75)], 'gym': [S0(6) + 0.35],
       'chug': [MID(10, f) for f in (0.62, 0.72, 0.8, 0.88, 0.95)], 'count': [MID(17, f) for f in (0.05, 0.3, 0.55, 0.68, 0.78, 0.86, 0.93)], 'stuck': [MID(21, 0.5)]}
for k, v in HIC.items():
    for h in v: add(h, hic(), 0.8); add(h + 0.05, boing(0.35), 0.25 if k not in ('gran', 'belt') else 0.1)
for i in [2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 18, 19, 21, 22, 23, 24, 25, 26]: add(max(0, S0(i) - 0.15), whoosh(0.45), 0.3)
tb = MID(1, 0.45); add(tb, sting(), 0.7); add(tb + 0.45, thud(), 0.9)
ts = MID(7, 0.6); add(ts, sting(), 0.6); add(ts + 0.45, thud(), 0.9)
add(MID(10, 0.15), fizz(), 0.6); [add(MID(10, 0.2) + k * 0.25, gulp(), 0.5) for k in range(4)]
add(S0(11), wind(D := max(2.0, S1(12) - S0(11))), 0.7); add(S0(14), crowd(S1(14) - S0(14) + 0.5), 0.7)
add(S0(16), fizz(), 0.6); [add(S0(16) + 0.2 + k * 0.22, gulp(), 0.6) for k in range(5)]; add(S1(16) - 0.1, crush(), 0.6)
add(S0(18), slide(200, 600, max(1.0, S1(18) - S0(18))), 0.35)
a = [MID(22, f) for f in (0.3, 0.48, 0.66)]; [add(x, pop(), 0.6) for x in a]
add(S0(24) + 0.6, sting(), 0.9)
add(S0(25), slide(900, 150, 0.8), 0.6); add(S0(25) + 0.8, boing(0.8), 1.0); add(S0(25) + 1.2, boing(0.5), 0.5); add(S0(25) + 1.4, crowd(2.0), 0.5)
add(S0(26) + 0.4, pop(), 0.6)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('sound', out, DUR)
