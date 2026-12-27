# Curio's Catalogue 85-world-futurekid sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
# usage: python3 sound.py voice.wav timing.js out.wav   (beats = BEATS in the episode .js)
import sys, json, re, subprocess, wave, numpy as np
sys.path.insert(0, "/root/blox")
from itt_music import itt_music
from voicefirst import mix_voice_first, ITT_MIX
SR = 48000
wav, timing, out = sys.argv[1], sys.argv[2], sys.argv[3]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
voice = np.frombuffer(raw, np.float32).astype(np.float64)
js = open(timing).read(); SENT = json.loads(re.search(r"SENT = (\[.*?\]);", js, re.S).group(1)); VDUR = float(re.search(r"VDUR = ([\d.]+)", js).group(1))
DUR = np.ceil((VDUR + 1.2) * 10) / 10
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


def thud(): t = t_(0.4); return np.sin(2 * np.pi * (120 - 60 * t) * t) * np.exp(-t * 12) * 0.9
def gasp(): t = t_(0.6); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(12) / 12, "same"); return n * np.sin(np.pi * t / 0.6) * 1.2
def ding(): t = t_(1.2); return (np.sin(2 * np.pi * 1568 * t) + 0.5 * np.sin(2 * np.pi * 2093 * t)) * np.exp(-t * 3) * 0.4
def tick(): t = t_(0.06); return np.sin(2 * np.pi * 1200 * t) * np.exp(-t * 70) * 0.6
def down(): t = t_(0.35); return np.sin(2 * np.pi * (700 - 900 * t) * t) * np.exp(-t * 6) * 0.45
def up(): t = t_(0.35); return np.sin(2 * np.pi * (500 + 1100 * t) * t) * np.exp(-t * 6) * 0.45
def whisper(d): t = t_(d); n = rnd.standard_normal(len(t)); n = n - np.convolve(n, np.ones(3) / 3, "same"); return n * 0.3 * (0.5 + 0.5 * np.sin(2 * np.pi * 3 * t)) * np.minimum(1, np.minimum(t / 0.2, (d - t) / 0.2))
WS = json.loads(re.search(r"WORDS = (\[.*?\]);", js, re.S).group(1))
def WT(i, pre, n=0, f=0.8):
    h = [w["s"] for w in WS if S0(i) - 0.05 <= w["s"] < S1(i) and re.sub(r"[^a-z']", "", w["w"].lower()).startswith(pre)]
    return h[n] if len(h) > n else MID(i, f)
def bell(): t = t_(1.6); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((1318, 2.5), (1975, 3.5), (2637, 5))) * 0.25
def jingle(d=1.2): t = t_(d); return sum(np.sin(2 * np.pi * f * t) for f in (2400, 3100, 3900)) * (np.sin(2 * np.pi * 14 * t) > 0.3) * np.exp(-t * 2) * 0.12
def breathe(): t = t_(0.7); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(40) / 40, "same"); return n * np.sin(np.pi * t / 0.7) ** 2 * 1.6
def cash(): t = t_(0.5); return (np.sin(2 * np.pi * 2093 * t) + np.sin(2 * np.pi * 2637 * t)) * np.exp(-t * 8) * 0.3 + rnd.standard_normal(len(t)) * np.exp(-t * 40) * 0.3
def glowhum(d=0.8): t = t_(d); return np.sin(2 * np.pi * 220 * t + 2 * np.sin(2 * np.pi * 6 * t)) * np.sin(np.pi * t / d) * 0.35
def mood(): t = t_(2.4); return sum(np.sin(2 * np.pi * f * (t - k * 0.12)) * (t > k * 0.12) * np.exp(-np.maximum(0, t - k * 0.12) * 1.8) for k, f in enumerate((523, 659, 784, 1046))) * 0.2
def bang(): t = t_(0.5); n = rnd.standard_normal(len(t)); return n * np.exp(-t * 18) * 1.0 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 9) * 0.8
def stretch(d=0.8): t = t_(d); return np.sin(2 * np.pi * (220 + 260 * t / d) * t + 2 * np.sin(2 * np.pi * 11 * t)) * np.sin(np.pi * t / d) * 0.3
def crunch(): t = t_(0.6); n = rnd.standard_normal(len(t)); return n * (np.sin(2 * np.pi * 40 * t) > 0.3) * np.exp(-t * 6) * 0.7
def disco(d): t = t_(d); return (np.sin(2 * np.pi * 55 * t) * (np.sin(2 * np.pi * 2 * t) > 0.6)) * 0.4 + np.sin(2 * np.pi * 440 * t) * (np.sin(2 * np.pi * 4 * t) > 0.8) * 0.06
def harp(): t = t_(1.6); return sum(np.sin(2 * np.pi * f * (t - k * 0.07)) * (t > k * 0.07) * np.exp(-np.maximum(0, t - k * 0.07) * 3) for k, f in enumerate((784, 988, 1175, 1568, 1976))) * 0.18
def tap(): t = t_(0.08); return rnd.standard_normal(len(t)) * np.exp(-t * 90) * 0.8
def horn(d=0.8): t = t_(d); return (np.sign(np.sin(2 * np.pi * 220 * t)) * 0.3 + np.sign(np.sin(2 * np.pi * 277 * t)) * 0.2) * np.sin(np.pi * t / d) ** 0.3 * 0.5
def sigh(): t = t_(0.9); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(25) / 25, "same"); return n * np.sin(np.pi * t / 0.9) ** 2 * 1.4
def harp(): t = t_(1.6); return sum(np.sin(2 * np.pi * f * (t - k * 0.07)) * (t > k * 0.07) * np.exp(-np.maximum(0, t - k * 0.07) * 3) for k, f in enumerate((784, 988, 1175, 1568, 1976))) * 0.18
def tap(): t = t_(0.08); return rnd.standard_normal(len(t)) * np.exp(-t * 90) * 0.8
def horn(d=0.8): t = t_(d); return (np.sign(np.sin(2 * np.pi * 220 * t)) * 0.3 + np.sign(np.sin(2 * np.pi * 277 * t)) * 0.2) * np.sin(np.pi * t / d) ** 0.3 * 0.5
def sigh(): t = t_(0.9); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(25) / 25, "same"); return n * np.sin(np.pi * t / 0.9) ** 2 * 1.4
def chime(): t = t_(2.0); return sum(np.sin(2 * np.pi * f * (t - k * 0.09)) * (t > k * 0.09) * np.exp(-np.maximum(0, t - k * 0.09) * 2.2) for k, f in enumerate((659, 784, 988, 1318))) * 0.2
def crack(): t = t_(0.5); n = rnd.standard_normal(len(t)); return n * np.exp(-t * 20) * (np.sin(2 * np.pi * 30 * t) > 0) * 0.9 + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 8) * 0.5
def splash(): t = t_(0.9); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(5) / 5, "same"); return n * np.exp(-t * 4) * 0.8
def sob(): t = t_(1.0); return np.sin(2 * np.pi * 260 * t) * (np.sin(2 * np.pi * 4 * t) > 0.4) * np.exp(-t * 1.5) * 0.25
def spot(): t = t_(0.6); return (np.sin(2 * np.pi * 60 * t) * np.exp(-t * 10) + rnd.standard_normal(len(t)) * np.exp(-t * 30) * 0.4) * 0.9
def quack(): t = t_(0.22); return np.sign(np.sin(2 * np.pi * (520 - 700 * t) * t)) * np.exp(-t * 14) * 0.22 + np.sin(2 * np.pi * (780 - 900 * t) * t) * np.exp(-t * 12) * 0.3
def rec(): t = t_(0.5); return np.sin(2 * np.pi * 900 * t) * (np.sin(2 * np.pi * 4 * t) > 0) * np.exp(-t * 3) * 0.3
def tape(d): t = t_(d); n = rnd.standard_normal(len(t)); return n * 0.05 * np.minimum(1, np.minimum(t / 0.1, (d - t) / 0.1))
def knock(): t = t_(0.16); return np.sin(2 * np.pi * 130 * t) * np.exp(-t * 30) + rnd.standard_normal(len(t)) * np.exp(-t * 70) * 0.5
def wind(d): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(60) / 60, "same"); return n * 3 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * t)) * np.minimum(1, np.minimum(t / 0.5, (d - t) / 0.5))
def think(): t = t_(0.3); return np.sin(2 * np.pi * (600 + 900 * t) * t) * np.exp(-t * 12) * 0.4 + np.sin(2 * np.pi * (900 + 1300 * t) * np.maximum(0, t - 0.08)) * (t > 0.08) * np.exp(-t * 12) * 0.3
def dark(): t = t_(1.3); return (np.sin(2 * np.pi * 98 * t) + 0.7 * np.sin(2 * np.pi * 103.8 * t) + 0.25 * np.sin(2 * np.pi * 415 * t + 3 * np.sin(2 * np.pi * 5 * t))) * np.exp(-t * 1.8) * 0.5
def creak(): t = t_(0.8); return np.sin(2 * np.pi * (260 + 120 * np.sin(np.pi * t / 0.8)) * t) * (np.sin(2 * np.pi * 38 * t) > 0.2) * np.sin(np.pi * t / 0.8) * 0.28
def clink(): t = t_(0.5); return sum(np.sin(2 * np.pi * f * t) for f in (2900, 4300, 5200)) * np.exp(-t * 14) * 0.25
def bark(): t = t_(0.2); return (np.sign(np.sin(2 * np.pi * (430 - 900 * t) * t)) * 0.35 + rnd.standard_normal(len(t)) * 0.25) * np.sin(np.pi * t / 0.2) ** 0.6 * 0.8
def yesS(): t = t_(0.9); return sum(np.sin(2 * np.pi * f * (t - k * 0.06)) * (t > k * 0.06) * np.exp(-np.maximum(0, t - k * 0.06) * 5) for k, f in enumerate((523, 659, 784, 1046))) * 0.3
def noS(): t = t_(0.5); return (np.sign(np.sin(2 * np.pi * 196 * t)) * 0.25 + np.sign(np.sin(2 * np.pi * 147 * t)) * 0.25 * (t > 0.16)) * np.exp(-t * 5)
def step(): t = t_(0.09); return rnd.standard_normal(len(t)) * np.exp(-t * 60) * 0.45 + np.sin(2 * np.pi * 210 * t) * np.exp(-t * 45) * 0.5
def rip(): t = t_(0.45); return rnd.standard_normal(len(t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 55 * t)) * np.exp(-t * 5) * 0.7
def munch(): t = t_(0.14); return rnd.standard_normal(len(t)) * np.exp(-t * 28) * 0.6
def rap(): t = t_(0.2); return np.sin(2 * np.pi * (150 - 100 * t) * t) * np.exp(-t * 26) + rnd.standard_normal(len(t)) * np.exp(-t * 60) * 0.6
def siren(d): t = t_(d); return np.sin(2 * np.pi * np.cumsum(760 + 260 * np.sin(2 * np.pi * 0.9 * t)) / SR) * 0.22 * np.minimum(1, np.minimum(t / 0.1, (d - t) / 0.2))
def giggle(d, f0=230, sp=6.5): t = t_(d); k = (t * sp) % 1; return np.sin(2 * np.pi * np.cumsum(f0 * (1.25 - 0.4 * k)) / SR) * np.exp(-k * 5) * (0.5 + 0.5 * np.sin(np.pi * t / d)) * 0.4
def muffled(d): x = sum(np.pad(giggle(d, f, s), 0) for f, s in ((150, 6.1), (190, 6.9), (240, 7.4), (120, 5.6))); return np.convolve(x, np.ones(40) / 40, "same") * 1.3
def clack(): t = t_(0.12); return np.sin(2 * np.pi * 900 * t) * np.exp(-t * 60) * 0.5 + rnd.standard_normal(len(t)) * np.exp(-t * 90) * 0.5
def heart(): t = t_(0.5); return np.sin(2 * np.pi * (58 - 20 * t) * t) * np.exp(-t * 14) + 0.7 * np.sin(2 * np.pi * (52 - 20 * t) * t) * np.exp(-np.maximum(0, t - 0.18) * 14) * (t > 0.18)
def fade(): t = t_(0.9); return sum(np.sin(2 * np.pi * f * (1 - 0.35 * t) * t) for f in (1318, 1661, 1975)) * np.exp(-t * 3.2) * 0.22
def meow(): t = t_(0.5); f = 620 + 260 * np.sin(np.pi * t / 0.5); return (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / 0.5) ** 0.7 * 0.35
def pant(): t = t_(0.3); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(9) / 9, "same"); return n * np.sin(np.pi * t / 0.3) ** 2 * 0.6
def piano(fs, gap=0.32, g=0.22): d = gap * len(fs) + 1.6; t = t_(d); return sum(np.sin(2 * np.pi * f * (t - k * gap)) * (t > k * gap) * np.exp(-np.maximum(0, t - k * gap) * 2.0) + 0.3 * np.sin(4 * np.pi * f * (t - k * gap)) * (t > k * gap) * np.exp(-np.maximum(0, t - k * gap) * 4) for k, f in enumerate(fs)) * g
def ticking(d, r=2.0): x = np.zeros(int(d * SR)); [x.__setitem__(slice(int(k / r * SR), int(k / r * SR) + len(tick())), tick()[: max(0, len(x) - int(k / r * SR))]) for k in range(int(d * r) - 1)]; return x
for i in range(1, 25):
    if i not in (5, 14, 19): add(max(0, S0(i) - 0.15), whoosh(0.45), 0.22)
add(0.0, ding(), 0.6); add(0.05, boing(), 0.35); add(WT(0, "your", 0, 0.45), pop(), 0.5); add(WT(0, "for", 0, 0.8), think(), 0.35)
add(S0(1) + 0.3, clink(), 0.6); n = WT(1, "she", 0, 0.4); [add(n + 0.12 * k, squeak(), 0.3) for k in range(3)]; add(WT(1, "and", 0, 0.62), sob(), 0.8)
add(S0(2), ticking(D(2), 4.0), 0.6); add(MID(2, 0.62), sigh(), 0.6)
k0 = WT(3, "knocked", 0, 0.2); [add(k0 + 0.2 * k, rap(), 1.1) for k in range(3)]; i0 = WT(3, "it", 0, 0.36); add(i0 - 0.3, creak(), 0.8); add(i0 + 0.1, harp(), 0.6); add(WT(3, "hair", 0, 0.72), pop(), 0.4); add(WT(3, "face", 0, 0.9), pop(), 0.4)
add(S0(4) + 0.3, thud(), 0.6); add(S0(4) + 0.35, squeak(), 0.4); add(WT(4, "but", 0, 0.6), dark(), 0.7); add(WT(4, "hand", 0, 0.95), fade(), 0.8)
add(S0(5), glowhum(1.5), 0.8); add(WT(5, "through", 0, 0.7), gasp(), 0.6)
add(S0(6), heart(), 0.8); d = WT(6, "i'm", 0, 0.5); add(d, fade(), 1.0); add(d + 0.5, dark(), 0.5)
add(S0(7), sting(), 0.35); add(WT(7, "they", 0, 0.45), noS(), 0.4)
[add(S0(8) + 0.36 * k, step(), 0.5) for k in range(8)]; m = WT(8, "and", 0, 0.62); add(m, ticking(max(1.0, S1(8) - m), 5.0), 0.9); add(S1(8) - 0.25, bell(), 1.0); add(S1(8) - 0.2, dark(), 0.7)
[add(S0(9) + 0.15 + 0.3 * k, munch(), 0.6) for k in range(4)]; h = WT(9, "i", 1, 0.33); [add(h + 0.09 * k, tap(), 0.25) for k in range(10)]; c = WT(9, "i", 2, 0.6); add(S1(9) - 0.25, meow(), 0.9)
add(S0(10), down(), 0.5); add(WT(10, "legs", 0, 0.45), fade(), 1.0); add(WT(10, "arms", 0, 0.85), fade(), 1.0); add(WT(10, "arms", 0, 0.85) + 0.1, gasp(), 0.5)
add(S0(11), piano((659, 587, 523, 494)), 0.9); add(WT(11, "you", 0, 0.7), sob(), 0.6)
add(S0(12), bell(), 0.6); add(S0(12) + 0.5, sob(), 0.5); add(WT(12, "a", 1, 0.55), glowhum(1.6), 0.6); add(WT(12, "a", 1, 0.55), piano((523, 494, 440)), 0.7)
add(S0(13), shimmer(), 0.6); add(WT(13, "wait", 0, 0.4), think(), 0.6); add(WT(13, "wait", 0, 0.4), heart(), 0.8)
add(S0(14), rumble(D(14)), 0.35); add(S1(14) - 0.35, chime(), 0.8)
add(S0(15), up(), 0.4); n = WT(15, "never", 0, 0.66); add(n - 0.45, sting(), 0.6); add(n, bang(), 0.35); add(S1(15) - 0.4, crack(), 0.4)
[add(S0(16) + 0.21 * k, step(), 0.8) for k in range(int(D(16) / 0.21))]; [add(S0(16) + 0.5 + 0.55 * k, pant(), 0.7) for k in range(int(D(16) / 0.55))]; add(S0(16), wind(D(16) + 0.3), 0.35); [add(S0(16) + 0.5 * k, heart(), 0.45) for k in range(int(D(16) / 0.5))]
k1 = WT(17, "knocked", 0, 0.15); [add(k1 + 0.17 * k, rap(), 1.1) for k in range(4)]; add(k1 + 0.8, ticking(max(0.8, S1(17) - k1 - 0.8), 4.0), 0.9)
add(S0(18) - 0.1, creak(), 0.6); add(WT(18, "i'm", 0, 0.6), piano((440, 523, 587)), 0.8)
add(S0(19), heart(), 0.8); add(S0(19) + 0.6, heart(), 0.8); s1 = WT(19, "then", 0, 0.62); add(s1 + 0.3, mood(), 0.8)
l = WT(20, "laughed", 0, 0.35); add(l, giggle(1.2, 520, 7.0), 0.9); b = WT(20, "he", 0, 0.5); add(b, harp(), 1.0); add(b, ding(), 0.6); add(WT(20, "all", 0, 0.78), chime(), 0.8)
add(S0(21) + 0.4, think(), 0.35); add(WT(21, "who", 0, 0.6), sting(), 0.3)
add(S0(22), boing(), 0.6); add(S0(22), pop(), 0.6); [add(S0(22) + 0.24 * k, whoosh(0.2), 0.3) for k in range(1, 6)]
add(S0(23), up(), 0.4); k2 = WT(23, "knock", 0, 0.75); [add(k2 - 0.25 + 0.17 * k, rap(), 1.0) for k in range(3)]; add(k2 + 0.15, creak(), 0.7); add(k2 + 0.45, yesS(), 0.8)
add(S0(24), mood(), 0.5); add(WT(24, "you", 0, 0.45), pop(), 0.5); e = S1(24) + 0.1; add(e, ding(), 0.6); add(e + 0.35, boing(), 0.35)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
mix = np.tanh(mix * 1.75) * 0.9  # soft limiter: about -16 LUFS like the other episodes
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)
