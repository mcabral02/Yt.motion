# In This Town ep.17 (say my name) sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
# usage: python3 sound.py voice.wav timing.js out.wav   (call times = the CALLS formulas in itt_name.js)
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
sfx = np.zeros(N); rnd = np.random.default_rng(11); t_ = lambda d: np.arange(int(d * SR)) / SR
def add(t0, x, g=1.0):
    i = int(t0 * SR); x = x[: max(0, N - i)]; sfx[i:i + len(x)] += g * x
def pop(): t = t_(0.12); return np.sin(2 * np.pi * (900 - 2500 * t) * t) * np.exp(-t * 40)
def ping(): t = t_(0.6); return (np.sin(2 * np.pi * 1760 * t) + 0.5 * np.sin(2 * np.pi * 2640 * t)) * np.exp(-t * 7) * 0.5   # the "someone said your name" ear ring
def whoosh(d=0.5): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(30) / 30, 'same'); return n * np.sin(np.pi * t / d) ** 2 * 0.6
def sting(): t = t_(1.4); return (np.sin(2 * np.pi * 110 * t) + 0.6 * np.sin(2 * np.pi * 116.5 * t) + 0.4 * np.sin(2 * np.pi * 233 * t)) * np.exp(-t * 2) * 0.5
def crowd(d=2.2): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(8) / 8, 'same'); return n * (0.6 + 0.4 * np.sin(t * 23)) * np.sin(np.pi * t / d) ** 0.5 * 0.7
def bark(): t = t_(0.18); return np.sign(np.sin(2 * np.pi * (520 - 900 * t) * t)) * np.exp(-t * 18) * 0.35
def crickets(d): t = t_(d); return np.sin(2 * np.pi * 4200 * t) * (np.sin(2 * np.pi * 30 * t) > 0.6) * (np.sin(2 * np.pi * 0.9 * t) > 0) * 0.08
def water(d): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(6) / 6, 'same'); return n * (0.5 + 0.5 * np.sin(t * 13) * np.sin(t * 7.3)) * 0.25
def step(): t = t_(0.08); return rnd.standard_normal(len(t)) * np.exp(-t * 60) * 0.4
def shimmer(): t = t_(1.0); return sum(np.sin(2 * np.pi * f * t) for f in (880, 1320, 1760)) * np.exp(-t * 3) * 0.2
S0 = lambda i: SENT[i][0]; S1 = lambda i: SENT[i][1]; MID = lambda i, f=0.5: S0(i) + (S1(i) - S0(i)) * f
CALLS = [1.0, 2.2, MID(3, 0.45)] + [MID(6, f) for f in (0.15, 0.3, 0.45, 0.6, 0.72, 0.84, 0.93)] + [MID(7, 0.05), MID(7, 0.4), MID(7, 0.85), MID(9, 0.1), MID(9, 0.22), MID(11, 0.15)]
for c in CALLS: add(c, ping(), 0.45)
for c in [MID(26, 0.62), MID(26, 0.75), MID(26, 0.88)]: add(c, ping(), 0.45)
add(S0(17) + 0.1, shimmer(), 0.6); add(S0(19) + 0.5, shimmer(), 0.4)
for i in [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 21, 22, 23, 24, 25, 26]: add(max(0, S0(i) - 0.15), whoosh(0.45), 0.3)
add(MID(1, 0.35) - 0.3, pop(), 0.7); add(MID(1, 0.35) - 0.2, pop(), 0.6)
add(MID(7, 0.87), bark(), 0.8); add(MID(7, 0.95), bark(), 0.7); add(S0(8) + 0.3, bark(), 0.6)
add(S0(12), crickets(S1(23) - S0(12)), 0.6); add(S0(14), crowd(S1(14) - S0(14) + 0.4), 0.6); add(S0(16), crowd(S1(16) - S0(16)), 0.35)
add(S0(15), sting(), 0.5); add(S0(20), water(1.5), 0.6)
for k in range(int((S1(19) - S0(19)) / 0.4)): add(S0(19) + k * 0.4, step(), 0.6)
add(S0(24) + 0.6, crowd(2.0), 0.5); add(S0(26) + 0.2, pop(), 0.5)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('sound', out, DUR)
