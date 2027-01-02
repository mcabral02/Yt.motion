# Curio's Catalogue 97-world-string sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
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
DUR = np.ceil((VDUR + 0.55) * 10) / 10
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
def stomp(g=1.0): t = t_(0.5); return (np.sin(2 * np.pi * (62 - 40 * t) * t) * np.exp(-t * 11) * 1.1 + np.convolve(rnd.standard_normal(len(t)), np.ones(20) / 20, "same") * np.exp(-t * 16) * 1.2) * g
def snore(): t = t_(1.3); n = np.convolve(rnd.standard_normal(len(t)), np.ones(18) / 18, "same"); return n * (0.5 + 0.5 * np.sin(2 * np.pi * 26 * t)) * np.sin(np.pi * t / 1.3) ** 2 * 1.3
def crickets(d): t = t_(d); return np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 31 * t) > 0.2) * (np.sin(2 * np.pi * 1.6 * t) > 0.1) * 0.05 * np.minimum(1, np.minimum(t / 0.2, (d - t) / 0.2))
def birds(): t = t_(0.5); f = 2600 + 700 * np.sin(2 * np.pi * 9 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.5) ** 2 * 0.12
def ring(): t = t_(0.9); return (np.sin(2 * np.pi * 1318 * t) + np.sin(2 * np.pi * 1568 * t)) * (np.sin(2 * np.pi * 11 * t) > 0) * np.exp(-t * 1.5) * 0.22
def march(a, b, speed, g=0.8, off=0.0):
    st = 2 * 1.35 / speed; k = 0
    while a + off + k * st < b: add(a + off + k * st, stomp(), g); add(a + off + k * st + 0.05, creak()[: int(0.3 * SR)], 0.16 * g); k += 1
def flutter(d, g=1.0): t = t_(d); n = np.convolve(rnd.standard_normal(len(t)), np.ones(22) / 22, "same"); return n * (0.5 + 0.5 * np.sin(2 * np.pi * 15 * t)) ** 2 * np.minimum(1, np.minimum(t / 0.08, (d - t) / 0.12)) * 1.5 * g
def roll(d): t = t_(d); n = np.convolve(rnd.standard_normal(len(t)), np.ones(26) / 26, "same"); return n * (0.7 + 0.3 * np.sin(2 * np.pi * 19 * t)) * np.minimum(1, np.minimum(t / 0.1, (d - t) / 0.1)) * 1.6
def boink(): t = t_(0.7); return np.sin(2 * np.pi * np.cumsum(150 + 190 * np.abs(np.sin(2 * np.pi * 4.5 * t))) / SR) * np.exp(-t * 4) * 0.6
def mumble(d): t = t_(d); return np.convolve(np.sign(np.sin(2 * np.pi * np.cumsum(128 + 22 * np.sin(2 * np.pi * 3.1 * t)) / SR)) * (0.5 + 0.5 * np.sin(2 * np.pi * 5.2 * t)) ** 2, np.ones(60) / 60, "same") * np.sin(np.pi * t / d) ** 0.4 * 0.35

def clinkW(g=1.0): t = t_(0.35); return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((1760, 16), (2637, 20), (4180, 26))) * 0.28 + rnd.standard_normal(len(t)) * np.exp(-t * 120) * 0.25) * g   # one gold tile clicks into place
def word(t0, n, g=0.8): add(t0 - 0.02, whoosh(0.45), 0.35 * g); [add(t0 + 0.50 + 0.05 * i, clinkW(), g * (0.75 + 0.06 * i)) for i in range(n)]
def rattle(t0, g=0.5): [add(t0 + 0.045 * i, clinkW(0.6), g) for i in range(4)]
def boomL(): t = t_(1.4); return np.sin(2 * np.pi * np.cumsum(46 + 80 * np.exp(-t * 18)) / SR) * np.exp(-t * 3.2) * 1.1
def scrape(): t = t_(0.35); n = np.convolve(rnd.standard_normal(len(t)), np.ones(7) / 7, "same"); return n * np.sin(np.pi * t / 0.35) ** 0.7 * 0.9
def feet(a, b, r=5.5, g=0.5): [add(a + k / r, crunch()[: int(0.16 * SR)], g * 0.55) for k in range(max(1, int((b - a) * r)))]
def twang(g=1.0, f=190): t = t_(0.9); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4.02 * np.pi * f * t) + 0.3 * np.sin(6.05 * np.pi * f * t)) * np.exp(-t * 5.5) * 0.45 * g   # the string goes tight
def strum(): t = t_(0.5); return sum(np.sin(2 * np.pi * f * (t - k * 0.03)) * (t > k * 0.03) * np.exp(-np.maximum(0, t - k * 0.03) * 7) for k, f in enumerate((392, 494, 587))) * 0.16
def drag(d): t = t_(d); n = np.convolve(rnd.standard_normal(len(t)), np.ones(5) / 5, "same"); return n * (0.55 + 0.45 * np.sin(2 * np.pi * 1.9 * t)) * np.minimum(1, np.minimum(t / 0.1, (d - t) / 0.1)) * 0.32
def buzzB(d): t = t_(d); return np.sign(np.sin(2 * np.pi * np.cumsum(205 + 22 * np.sin(2 * np.pi * 5 * t)) / SR)) * np.sin(np.pi * t / d) ** 1.5 * 0.14
def boomL(): t = t_(1.4); return np.sin(2 * np.pi * np.cumsum(46 + 80 * np.exp(-t * 18)) / SR) * np.exp(-t * 3.2) * 1.1
def feet(a, b, r=5.5, g=0.5): [add(a + k / r, crunch()[: int(0.16 * SR)], g * 0.55) for k in range(max(1, int((b - a) * r)))]
def steps(a, b, r=3.2, g=0.5): [add(a + k / r, step(), g) for k in range(max(1, int((b - a) * r)))]
for k in (1, 2, 4, 6, 9, 11, 12, 13, 16, 19, 20): add(max(0, S0(k) - 0.2), whoosh(0.45), 0.22)
# the string
add(0.0, twang(1.0, 220), 0.9); add(0.05, shimmer(), 0.5); add(WT(0, "ties", 0, 0.3), strum(), 0.8); add(WT(0, "one", 0, 0.45), harp(), 0.5); add(WT(0, "life", 0, 0.95), heart(), 0.9); add(0, crowd(S1(0))[:], 0.06)
add(S0(1), wind(D(1)), 0.35); add(WT(1, "firefighter", 0, 0.35), yesS(), 0.45); add(WT(1, "firefighter", 0, 0.35) + 0.1, strum(), 0.6); add(WT(1, "mom", 0, 0.8), strum(), 0.6); add(WT(1, "obviously", 0, 0.92), down(), 0.45)
# Gus
add(WT(2, "gus", 0, 0.4), pop(), 0.7); add(WT(2, "ever", 0, 0.75), sigh(), 0.5); add(S0(3), dark(), 0.45); steps(S0(3), S1(3) + 0.2, 2.4, 0.55); add(WT(3, "end", 0, 0.62) - 0.1, drag(1.5), 1.0); add(WT(3, "floor", 0, 0.96), down(), 0.4)
# the plan
add(WT(4, "plan", 0, 0.2) - 0.05, think(), 0.8); add(WT(4, "never", 0, 0.75) - 0.25, whoosh(0.5), 0.6); add(WT(4, "never", 0, 0.75) + 0.28, thud(), 0.6); add(WT(4, "never", 0, 0.75) + 0.3, squeak(), 0.4)
q = WT(5, "to", 1, 0.33); add(q, whoosh(0.3), 0.4); steps(q, WT(5, "to", 2, 0.55), 3.6, 0.7); q = WT(5, "to", 2, 0.55); add(q, whoosh(0.3), 0.4); add(WT(5, "he", 0, 0.8) - 0.35, creak(), 0.9); add(WT(5, "questions", 0, 0.95), noS(), 0.3)
# the sign
h = WT(6, "happened", 0, 0.9); steps(S0(6) - 0.1, h - 0.25, 2.8, 0.6); add(h - 0.3, creak(), 1.3); add(h + 0.15, crack(), 0.7); s7 = S0(7); m = S0(8) + 0.08; add(s7, sting(), 0.5); n = t_(m - s7); add(s7, np.sin(2 * np.pi * np.cumsum(1250 - 850 * n / (m - s7)) / SR) * (n / (m - s7)) ** 0.7 * 0.16, 1.0); add(s7 + 0.1, gasp(), 0.5); [add(s7 + 0.5 * k, heart(), 0.8) for k in range(int((m - s7) / 0.5))]
add(m, boomL(), 1.2); add(m, bang(), 0.9); add(m + 0.25, thud(), 0.5); add(m + 0.1, wind(1.2), 0.4); add(WT(8, "gus", 0, 0.35), birds(), 0.9); add(WT(8, "shoe", 0, 0.97), squeak(), 0.5); add(WT(8, "shoe", 0, 0.97) + 0.2, pop(), 0.5)
# not the bee
add(WT(9, "sign", 0, 0.2), noS(), 0.3); be = WT(9, "bee", 0, 0.42); add(be - 0.9, buzzB(1.7), 1.0); add(be + 0.2, noS(), 0.3); me = WT(9, "meatball", 0, 0.68); add(me - 0.35, up(), 0.5); add(me + 0.35, noS(), 0.3); add(WT(9, "what", 0, 0.78), think(), 0.6)
w = WT(10, "weeks", 0, 0.2); add(w - 0.1, rip(), 0.8); add(w + 0.1, ticking(1.2, 6), 0.35); add(WT(10, "forgot", 0, 0.45), chime(), 0.55); b = WT(10, "because", 0, 0.65); add(b, boing(), 0.6); f = WT(10, "funny", 0, 0.95); add(f - 0.4, giggle(1.3, 300, 7), 0.9); add(f - 0.3, giggle(1.3, 230, 6.2), 0.8)
# the empty seat
add(S0(11), wind(D(11)), 0.4); add(WT(11, "empty", 0, 0.55), dark(), 0.7); q = WT(11, "string", 0, 0.75); add(q - 0.05, twang(1.0, 170), 1.2); add(WT(11, "pulling", 0, 0.95), twang(1.0, 230), 1.0); [add(S0(11) + 0.7 * k, heart(), 0.6) for k in range(4)]
sd = WT(12, "shed", 0, 0.75); add(S0(12), wind(S1(13) - S0(12)), 0.5); feet(S0(12) - 0.1, sd, 6.5, 0.9); add(S0(12), twang(1.0, 210), 0.9); add(WT(12, "snow", 0, 0.85), sting(), 0.8); add(WT(12, "crushed", 0, 0.96), crack(), 0.5)
# knocking, digging, pulling
k0 = WT(13, "knocking", 0, 0.9); [add(x, rap(), 1.3) for x in (k0 - 0.55, k0 - 0.28, k0, k0 + 0.27)]; add(k0 + 0.1, gasp(), 0.5); d = WT(14, "dug", 0, 0.1); [add(d + 0.13 * k, crunch()[: int(0.2 * SR)], 0.8) for k in range(6)]; p = WT(14, "pulled", 0, 0.28); add(p, stretch(0.8), 1.0); o = WT(14, "out", 0, 0.5); add(o, pop(), 0.8); add(o + 0.05, yesS(), 0.5); w = WT(14, "wait", 0, 0.62); add(w, boink()[: int(0.4 * SR)], 0.5); add(WT(14, "saved", 0, 0.85), think(), 0.6)
add(WT(15, "wrong", 0, 0.2), noS(), 0.35); c = WT(15, "cracked", 0, 0.62); add(c, crack(), 1.3); add(c + 0.05, creak(), 1.1); add(c + 0.1, sting(), 0.6); add(WT(15, "above", 0, 0.85), creak(), 1.1); add(c + 0.3, heart(), 0.9)
# one big pull
ti = WT(16, "tight", 0, 0.15); add(ti, twang(1.2, 260), 1.3); pl = WT(16, "pull", 0, 0.38); add(pl - 0.05, whoosh(0.8), 1.0); add(pl, twang(1.0, 330), 1.1); fy = WT(16, "flying", 0, 0.52) + 0.3; add(fy, thud(), 0.9); add(fy, crunch(), 0.7); wl = WT(16, "wall", 0, 0.66); add(wl - 0.15, creak(), 1.2); add(wl + 0.45, boomL(), 1.3); add(wl + 0.45, bang(), 1.0); add(wl + 0.47, crack(), 0.8); add(wl + 0.8, wind(1.6), 0.5)
# tied to me
add(S0(17), piano((392, 494, 587, 659), 0.5), 0.8); add(WT(17, "life", 0, 0.48), chime(), 0.5); add(WT(17, "looked", 0, 0.75), heart(), 0.6); add(S0(18), piano((523, 587, 659, 784, 1046), 0.42), 1.0); add(WT(18, "tied", 0, 0.8), twang(0.7, 392), 0.8); add(WT(18, "me", 0, 0.97), yesS(), 0.5); add(WT(18, "me", 0, 0.97) + 0.05, harp(), 0.5)
add(S0(19), tape(D(19)), 1.4); add(S0(19) + 0.2, piano((440, 523, 587, 523, 659, 784), 0.7), 0.8); add(WT(19, "yet", 0, 0.97), chime(), 0.6)
# the new girl
steps(S0(20) - 0.2, S1(20) + 0.2, 2.4, 0.5); add(WT(20, "new", 0, 0.3), up(), 0.4); add(WT(20, "dragging", 0, 0.8) - 0.1, drag(1.4), 1.0); add(WT(20, "floor", 0, 0.97), dark(), 0.35); add(S0(21), squeak(), 0.4); add(S0(21) + 0.1, slide(), 0.7); ov = WT(21, "over", 0, 0.95); add(ov, thud(), 0.5); add(ov + 0.05, [0.8 * x for x in []] or tap(), 0.8); add(ov + 0.25, tap(), 0.8); add(ov, harp(), 0.6); add(ov + 0.1, yesS(), 0.5)

sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.60, **ITT_MIX)
mix = np.tanh(mix * 1.75) * 0.9  # soft limiter: about -16 LUFS like the other episodes
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)
