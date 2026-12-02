# In This Town ep.21 (one wish at thirteen) sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
# usage: python3 sound.py voice.wav timing.js out.wav   (BEATS = the same formulas as in itt_wish.js)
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
def blow(): t = t_(0.6); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(15) / 15, "same"); return n * np.sin(np.pi * t / 0.6) * 0.8
def bonk(): t = t_(0.3); return np.sin(2 * np.pi * (300 - 500 * t) * t) * np.exp(-t * 18) * 0.9
def jingle(d=1.4): t = t_(d); return sum(np.sin(2 * np.pi * f * t) * (np.sin(t * (13 + k * 3)) > 0.6) for k, f in enumerate((2100, 2700, 3300))) * np.exp(-t * 1.5) * 0.25
def rumble(d): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(200) / 200, "same"); return n * 8 * np.sin(np.pi * t / d) ** 0.5
def laugh(): t = t_(1.2); return np.sin(2 * np.pi * 140 * t) * (np.sin(2 * np.pi * 7 * t) > 0.2) * np.exp(-t * 1.5) * 0.5
def chop(): t = t_(0.15); return rnd.standard_normal(len(t)) * np.exp(-t * 40) * 0.6 + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 30) * 0.3
for i in range(1, 24):
    add(max(0, S0(i) - 0.15), whoosh(0.45), 0.3)
add(MID(0, 0.45) - 0.3, blow(), 0.8); add(MID(0, 0.45) + 0.1, shimmer(), 0.5)
add(MID(1, 0.7), bonk(), 1.0); add(S0(2) + 0.2, jingle(1.6), 0.8)
add(MID(6, 0.55) - 0.3, blow(), 0.8); add(MID(6, 0.55) + 0.2, sting(), 0.35)
add(MID(7, 0.85), pop(), 0.9); add(MID(7, 0.85), shimmer(), 0.6)
add(S0(8) + 0.3, crowd(2.2), 0.7); add(S0(8) + 0.5, laugh(), 0.6)
add(MID(9, 0.55) + 0.5, shimmer(), 0.4); add(S0(10) + 0.4, laugh(), 0.5)
add(MID(11, 0.45) - 0.3, rumble(2.2), 1.0); add(S0(15), sting(), 0.4)
for c in (MID(16, 0.6), MID(17, 0.2), MID(17, 0.55), MID(17, 0.8)): add(c, chop(), 0.9); add(c + 0.25, pop(), 0.5)
add(S0(18) + 0.3, crowd(2.4), 0.5); add(S0(20) + 0.3, crowd(2.4), 0.7); add(MID(21, 0.5), crowd(1.8), 0.5)
add(S0(23) + 0.2, pop(), 0.5)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)
