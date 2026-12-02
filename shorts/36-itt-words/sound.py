# In This Town ep.20 (ten words a day) sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
# usage: python3 sound.py voice.wav timing.js out.wav   (BEATS = the same formulas as in itt_words.js)
import sys, json, re, subprocess, wave, numpy as np
sys.path.insert(0, "/home/claude/blox")
from itt_music import itt_music
from voicefirst import mix_voice_first, ITT_MIX
SR = 48000
wav, timing, out = sys.argv[1], sys.argv[2], sys.argv[3]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
voice = np.frombuffer(raw, np.float32).astype(np.float64)
js = open(timing).read(); SENT = json.loads(re.search(r"SENT = (\[.*?\]);", js, re.S).group(1)); VDUR = float(re.search(r"VDUR = ([\d.]+)", js).group(1))
DUR = np.ceil((VDUR + 1.6) * 10) / 10
N = int(DUR * SR); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
sfx = np.zeros(N); rnd = np.random.default_rng(11); t_ = lambda d: np.arange(int(d * SR)) / SR
def add(t0, x, g=1.0):
    i = int(max(0, t0) * SR); x = x[: max(0, N - i)]; sfx[i:i + len(x)] += g * x
def pop(): t = t_(0.12); return np.sin(2 * np.pi * (900 - 2500 * t) * t) * np.exp(-t * 40)
def whoosh(d=0.5): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(30) / 30, "same"); return n * np.sin(np.pi * t / d) ** 2 * 0.6
def shimmer(): t = t_(1.0); return sum(np.sin(2 * np.pi * f * t) for f in (880, 1320, 1760)) * np.exp(-t * 3) * 0.2
def sting(): t = t_(1.4); return (np.sin(2 * np.pi * 110 * t) + 0.6 * np.sin(2 * np.pi * 116.5 * t) + 0.4 * np.sin(2 * np.pi * 233 * t)) * np.exp(-t * 2) * 0.5
def crowd(d=2.2): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(8) / 8, "same"); return n * (0.6 + 0.4 * np.sin(t * 23)) * np.sin(np.pi * t / d) ** 0.5 * 0.7
def step(): t = t_(0.08); return rnd.standard_normal(len(t)) * np.exp(-t * 60) * 0.4
S0 = lambda i: SENT[i][0]; S1 = lambda i: SENT[i][1]; MID = lambda i, f=0.5: S0(i) + (S1(i) - S0(i)) * f
def boom(): t = t_(0.9); return (np.sin(2 * np.pi * 55 * t) + 0.5 * rnd.standard_normal(len(t)) * np.exp(-t * 8)) * np.exp(-t * 3) * 0.8
def bloop(): t = t_(0.35); return np.sin(2 * np.pi * (420 - 600 * t) * t) * np.exp(-t * 9) * 0.6
def rumble(d): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(200) / 200, "same"); return n * 8 * np.sin(np.pi * t / d) ** 0.5
def boing(): t = t_(0.8); return np.sin(2 * np.pi * (180 + 220 * np.sin(t * 14) * np.exp(-t * 3)) * t) * np.exp(-t * 3.5) * 0.7
def chime(): t = t_(0.5); return np.sin(2 * np.pi * 1320 * t) * np.exp(-t * 8) * 0.25
for i in range(1, 25):
    add(max(0, S0(i) - 0.15), whoosh(0.45), 0.3)
add(MID(0, 0.7), bloop(), 0.9); add(MID(14, 0.55), bloop(), 0.9)
for k in range(8): add(MID(0, 0.7) * k / 8, chime(), 0.35)
add(S0(4) + (S1(4) - S0(4)) * 0.35, crowd(2.0), 0.7)
add(S0(10) + 0.2, crowd(2.6), 0.7); add(S0(10) + 0.4, crowd(2.2), 0.4)
add(S0(12) + 0.3, rumble(S1(13) - S0(12)), 0.6)
add(S0(14) + 0.2, sting(), 0.4)
add(S0(19), boom(), 0.9)
add(S0(20) + 0.1, crowd(1.4), 0.6); add(S0(20), rumble(S1(20) - S0(20) + 0.5), 0.5)
add(MID(21, 0.42), boing(), 1.0); add(MID(21, 0.42) + 0.5, boing(), 0.5)
add(S0(23) + 0.5, crowd(2.0), 0.35); add(S0(24) + 0.2, pop(), 0.5)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)
