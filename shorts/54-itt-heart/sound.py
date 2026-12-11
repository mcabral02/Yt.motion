# In This Town ep.38 (your heart beats out loud... except mine) sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
# usage: python3 sound.py voice.wav timing.js out.wav   (beats = BEATS in the episode .js)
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
def laugh(): t = t_(1.2); return np.sin(2 * np.pi * 140 * t) * (np.sin(2 * np.pi * 7 * t) > 0.2) * np.exp(-t * 1.5) * 0.5
def rumble(d): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(200) / 200, "same"); return n * 8 * np.sin(np.pi * t / d) ** 0.5
def rain(d, lvl=1.0): t = t_(d); n = rnd.standard_normal(len(t)); n = n - np.convolve(n, np.ones(6) / 6, "same"); env = np.minimum(1, np.minimum(t / 0.3, (d - t) / 0.3)); return n * env * 0.25 * lvl
def thunder(): t = t_(2.0); c = rnd.standard_normal(len(t)) * np.exp(-t * 25) * 0.8; return c + rumble(2.0) * np.exp(-t * 1.2)
def boing(): t = t_(0.45); return np.sin(2 * np.pi * (180 + 500 * t) * t + 3 * np.sin(2 * np.pi * 9 * t)) * np.exp(-t * 6) * 0.7
def snip(): t = t_(0.08); return rnd.standard_normal(len(t)) * np.exp(-t * 80) * 0.7 + np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 60) * 0.3
def ding(): t = t_(1.2); return (np.sin(2 * np.pi * 1568 * t) + 0.5 * np.sin(2 * np.pi * 2093 * t)) * np.exp(-t * 3) * 0.4
def tick(): t = t_(0.06); return np.sin(2 * np.pi * 1200 * t) * np.exp(-t * 70) * 0.6
def squeak(): t = t_(0.18); return np.sin(2 * np.pi * (1400 + 900 * np.sin(np.pi * t / 0.18)) * t) * np.sin(np.pi * t / 0.18) * 0.35
S0 = lambda i: SENT[i][0]; S1 = lambda i: SENT[i][1]; D = lambda i: S1(i) - S0(i); MID = lambda i, f=0.5: S0(i) + (S1(i) - S0(i)) * f


def horn(): t = t_(0.8); return np.sign(np.sin(2 * np.pi * 440 * t)) * 0.12 * np.exp(-t * 2) + np.sign(np.sin(2 * np.pi * 554 * t)) * 0.08 * np.exp(-t * 2)
def thud(): t = t_(0.4); return np.sin(2 * np.pi * (120 - 60 * t) * t) * np.exp(-t * 12) * 0.9
def gasp(): t = t_(0.6); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(12) / 12, "same"); return n * np.sin(np.pi * t / 0.6) * 1.2
WS = json.loads(re.search(r"WORDS = (\[.*?\]);", js, re.S).group(1))
def WT(i, pre, n=0, f=0.8):
    h = [w["s"] for w in WS if S0(i) - 0.05 <= w["s"] < S1(i) and re.sub(r"[^a-z']", "", w["w"].lower()).startswith(pre)]
    return h[n] if len(h) > n else MID(i, f)
def lub(g=1.0): t = t_(0.22); return np.sin(2 * np.pi * (62 - 20 * t) * t) * np.exp(-t * 22) * g + np.sin(2 * np.pi * 124 * t) * np.exp(-t * 40) * 0.25 * g
def beat(): o = np.zeros(int(0.45 * SR)); a = lub(1.0); o[:len(a)] += a; b = lub(0.65); o[int(0.18 * SR):int(0.18 * SR) + len(b)] += b; return o
def alarm(d): t = t_(d); f = np.where((t * 4) % 1 < 0.5, 950, 700); return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.12 * np.minimum(1, np.minimum(t / 0.1, (d - t) / 0.3))
def flick(): t = t_(0.15); return rnd.standard_normal(len(t)) * np.exp(-t * 50) * 0.5 + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 30) * 0.6
# heartbeats: same table + start formulas as itt_heart.js (HW, HT0)
HW = {0: 2.0, 1: 2.2, 2: 2.0, 3: 2.6, 8: 2.4, 9: 2.0, 10: 2.0, 12: 2.04, 13: 2.04, 14: 2.4, 15: 1.4, 18: 3.0, 19: 3.0, 20: 2.0}
def HT0(i): return WT(12, "heartbeat", 0, 0.85) if i == 12 else WT(13, "thump", 0, 0.05) if i == 13 else WT(18, "beating", 0, 0.8) if i == 18 else S0(i)
END = {0: S1(0) + 0.2, 2: S1(2) + 0.2, 13: S1(13), 14: S1(14) + 0.2, 15: WT(15, "but", 0, 0.42), 18: S1(18) + 0.3, 19: S1(19) + 0.3, 20: S1(20) + 0.3}
GAIN = {12: 1.4, 13: 1.4, 18: 1.6, 19: 1.8}
for i, r in HW.items():
    t0 = HT0(i); t1 = END.get(i, S1(i) + 0.15); k = 0
    if i == 14: t0 = WT(14, "mia", 0, 0.45) - 0.2
    while t0 + k / r < t1: add(t0 + k / r, beat(), 0.55 * GAIN.get(i, 1.0)); k += 1
for i in range(1, 21): add(max(0, S0(i) - 0.15), whoosh(0.45), 0.3)
add(0.05, pop(), 0.6); ex1 = WT(1, "everybody", 1, 0.55); add(ex1, sting(), 0.35); add(WT(3, "eighty", 0, 0.75), ding(), 0.5)
add(WT(4, "so", 0, 0.55), laugh(), 0.6); add(WT(5, "they're", 0, 0.7), pop(), 0.6); add(WT(6, "mia", 0, 0.3), shimmer(), 0.5); add(WT(7, "hates", 0, 0.7), sting(), 0.4)
add(WT(8, "rolls", 0, 0.8), boing(), 0.5); add(WT(9, "plan", 0, 0.7), sting(), 0.4); add(S0(11), crowd(WT(11, "power", 0, 0.85) - S0(11)), 0.8)
pw = WT(11, "power", 0, 0.85); add(pw, flick(), 1.0); add(pw + 0.05, thud(), 0.9); add(pw + 0.2, gasp(), 0.8)
add(WT(13, "everyone", 0, 0.4), gasp(), 0.6); add(WT(13, "but", 0, 0.72), sting(), 0.4); add(S0(14), flick(), 0.8); add(WT(14, "mia", 0, 0.45), shimmer(), 0.6)
add(WT(15, "but", 0, 0.42), sting(), 0.3); add(S0(16), sting(), 0.3); ml = WT(17, "mia", 0, 0.45); add(ml, pop(), 0.6); add(ml + 1.0, gasp(), 0.7)
add(S0(18), shimmer(), 0.5); add(HT0(18), thunder(), 0.35); add(S0(19), alarm(WT(19, "turns", 0, 0.55) - S0(19) + 1.2), 1.0); add(S0(19) + 0.3, horn(), 0.5); add(WT(19, "turns", 0, 0.55), crowd(1.6), 0.6)
add(S0(20), pop(), 0.6)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)
