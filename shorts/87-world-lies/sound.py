# Curio's Catalogue 87-world-lies sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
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
DUR = np.ceil((VDUR + 0.2) * 10) / 10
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
def coin(): t = t_(0.7); return (np.sin(2 * np.pi * 1976 * t) * np.exp(-t * 9) + np.sin(2 * np.pi * 2637 * t) * (t > 0.07) * np.exp(-np.maximum(0, t - 0.07) * 7)) * 0.32
def lose(): t = t_(0.55); return coin()[:len(t)] * 0.8 + np.sin(2 * np.pi * (620 - 520 * t) * t) * np.exp(-t * 7) * 0.38
def doorbell(): t = t_(1.8); return (np.sin(2 * np.pi * 659 * t) * np.exp(-t * 3) + np.sin(2 * np.pi * 523 * (t - 0.42)) * (t > 0.42) * np.exp(-np.maximum(0, t - 0.42) * 2.6) + 0.3 * np.sin(2 * np.pi * 1318 * t) * np.exp(-t * 5)) * 0.5
def slide(): t = t_(0.8); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(14) / 14, "same"); return n * np.sin(np.pi * t / 0.8) * 0.9
def growl(): t = t_(0.8); return np.sin(2 * np.pi * np.cumsum(75 + 30 * np.sin(2 * np.pi * 5 * t)) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) * np.sin(np.pi * t / 0.8) * 0.6
def drop(t0, g=1.0): add(t0, lose(), g); add(t0 + 0.02, tick(), 0.5 * g)
for i in range(1, 22):
    if i not in (4, 11, 15): add(max(0, S0(i) - 0.15), whoosh(0.45), 0.20)
add(0.0, coin(), 0.6); add(0.05, pop(), 0.4); drop(WT(0, "costs", 0, 0.6), 1.2); add(WT(0, "costs", 0, 0.6) + 0.1, gasp(), 0.4)
[add(S0(1) + 0.10 * k, pop(), 0.4) for k in range(3)]; drop(WT(1, "your", 0, 0.55) + 0.75, 0.8); add(WT(1, "your", 0, 0.55) + 0.95, giggle(1.0, 420, 7), 0.35)
add(S0(2) + 0.2, boing(), 0.3); add(WT(2, "shark", 0, 0.62) - 0.15, sting(), 0.4); drop(WT(2, "eight", 0, 0.95), 1.2)
add(S0(3), piano((523, 659, 784)), 0.7); add(WT(3, "so", 0, 0.5), ding(), 0.35)
[add(S0(4) + 0.4 * k, clink(), 0.35) for k in range(5)]; drop(WT(4, "dropped", 0, 0.93), 1.3); add(WT(4, "dropped", 0, 0.93) + 0.35, dark(), 0.8)
add(S0(5), clink(), 0.4); drop(WT(5, "dropped", 0, 0.12), 1.0); drop(WT(5, "wednesday", 0, 0.24) + 0.25, 1.0); add(WT(5, "mom", 0, 0.35), sting(), 0.5); add(WT(5, "but", 0, 0.85), think(), 0.5)
add(S0(6) + 0.35, pop(), 0.4); add(WT(6, "of", 0, 0.45), pop(), 0.4); drop(WT(6, "dropped", 0, 0.94), 1.2); add(WT(6, "dropped", 0, 0.94) + 0.2, heart(), 0.8)
add(S0(7), ticking(max(1.0, D(7)), 3.0), 0.5); add(WT(7, "and", 0, 0.6), rumble(1.4), 0.4)
add(S0(8), dark(), 0.9); add(S0(8), piano((440, 392, 349, 330), 0.42), 0.8); w = WT(8, "it", 1, 0.4); [add(w + k * (S1(8) - w) / 4, snip(), 0.45) for k in range(4)]
add(WT(9, "i", 0, 0.55) - 0.1, pop(), 0.4); drop(WT(9, "honey", 0, 0.92) + 0.25, 1.1)
add(S0(10), heart(), 0.7); add(WT(10, "there", 0, 0.18), piano((523, 494, 440, 392, 440), 0.5), 0.9); add(WT(10, "so", 0, 0.5) + 0.2, chime(), 0.4); drop(WT(10, "paid", 0, 0.75) + 0.35, 1.0)
add(S0(11) + 0.2, heart(), 0.6); add(WT(11, "he", 0, 0.5), sob(), 0.6); add(S1(11) - 0.2, think(), 0.35)
add(WT(12, "pushed", 0, 0.18), slide(), 0.8); add(WT(12, "i'm", 0, 0.62) - 0.1, pop(), 0.5); drop(WT(12, "dropped", 0, 0.95), 1.2); add(WT(12, "said", 0, 0.8), growl(), 0.6)
add(S0(13), slide(), 0.7); add(WT(13, "i", 0, 0.3) - 0.1, pop(), 0.5); drop(WT(13, "dropped", 0, 0.8), 1.2); add(WT(13, "pasta", 0, 0.5) + 0.35, growl(), 0.6)
add(S0(14), piano((440, 523, 587, 659, 784), 0.55), 0.9); add(WT(14, "and", 0, 0.65) + 0.1, sob(), 0.8)
add(WT(15, "doorbell", 0, 0.5) - 0.05, doorbell(), 1.1)
def visit(i, line, d): add(S0(i) + 0.05, creak(), 0.5); add(line, pop(), 0.5); drop(d, 1.2); add(d + 0.35, yesS(), 0.35)
visit(16, WT(16, "made", 0, 0.64) - 0.2, WT(16, "dropped", 0, 0.95))
add(S0(17), wind(D(17)), 0.35); add(S0(17), shimmer(), 0.6); drop(WT(17, "window", 0, 0.35), 0.9); drop(WT(17, "and", 0, 0.42) + 0.8, 0.7); add(WT(17, "and", 0, 0.42), piano((392, 440, 523, 587), 0.5), 0.8)
visit(18, WT(18, "wrong", 0, 0.5) - 0.1, WT(18, "minus", 0, 0.8)); visit(19, WT(19, "i", 0, 0.55) - 0.1, WT(19, "minus", 0, 0.85))
q = S0(20) + 0.45; add(S0(20), crowd(2.4), 0.25); add(S0(20), giggle(1.6, 260, 6.4), 0.5); [drop(q + 0.42 * k, 0.8) for k in range(3)]; add(WT(20, "and", 0, 0.45), harp(), 0.9); add(WT(20, "and", 0, 0.45) + 0.2, mood(), 0.8); add(S1(20) - 0.6, chime(), 0.6)
add(S0(21), clink(), 0.4); add(WT(21, "you", 0, 0.55), pop(), 0.5); e = S1(21) + 0.12; add(e, coin(), 0.6); add(e + 0.05, pop(), 0.35)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.72, **ITT_MIX)
mix = np.tanh(mix * 1.75) * 0.9  # soft limiter: about -16 LUFS like the other episodes
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)
