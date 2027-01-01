# Curio's Catalogue 95-world-word sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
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
DUR = np.ceil((VDUR + 0.35) * 10) / 10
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
for k in (2, 4, 6, 9, 14, 15, 16, 18, 21): add(max(0, S0(k) - 0.2), whoosh(0.45), 0.22)
# midnight
add(0.10, stomp(), 0.9); add(0.10, squeak(), 0.9); add(0.16, yesS()[: int(0.2 * SR)], 0.2); add(0.28, boing(), 0.6); word(0.26, 2, 1.0); [add(0.55 + 0.37 * k, thud(), 0.45 * 0.8 ** k) for k in range(5)]; add(1.2, sob(), 0.35)
add(0, ticking(S1(1), 2.0), 0.25); add(WT(1, "toy", 0, 0.5), squeak(), 0.6); [add(WT(1, "midnight", 0, 0.62) + 0.5 * k, bell(), 0.45) for k in range(2)]; o = WT(1, "ow", 0, 0.94); rattle(o, 0.7); add(o, boing(), 0.35)
# no
n = WT(2, "no", 0, 0.55); an = WT(2, "and", 0, 0.68); ev = WT(2, "everything", 0, 0.9); add(S0(2), birds(), 0.7); word(n - 0.02, 2, 0.9); [(add(q, noS(), 0.55), add(q, stomp(), 0.35)) for q in (n, an + 0.05, ev)]; [rattle(q, 0.5) for q in (an + 0.05, ev)]
p = WT(3, "pizza", 0, 0.92); add(S0(3) + 0.1, think(), 0.6); add(p - 0.85, whoosh(0.35), 0.4); add(p - 0.05, yesS(), 0.55); add(p, harp(), 0.4)
# Rose
r = WT(4, "rose", 0, 0.66); add(S0(4), tape(D(4) + D(5)), 1.6); add(S0(4) + 0.2, piano((392, 494, 587, 494), 0.55), 0.8); word(r - 0.05, 4, 0.5); add(WT(4, "grandma", 0, 0.9), chime(), 0.6); add(S0(5), piano((440, 523, 659, 587, 523), 0.55), 0.8); add(WT(5, "whispers", 0, 0.55), whisper(0.9), 0.8)
# the street
w = WT(6, "why", 0, 0.55); [add(S0(6) + 0.1 + 0.52 * k, scrape(), 0.55) for k in range(max(1, int((w - S0(6)) / 0.52)))]; add(S0(6), wind(S1(8) - S0(6)), 0.45); add(w, dark(), 0.6); add(WT(6, "shouting", 0, 0.8), gasp(), 0.5); add(w + 0.25, clack(), 0.6)
s7 = S0(7); feet(s7 - 0.35, s7 + 0.35); add(s7, yesS(), 0.45); rattle(s7 + 0.02, 0.9); add(s7 + 0.02, ding(), 0.5); feet(S1(7), S0(8) + 0.55); add(S0(8) + 0.5, sigh(), 0.4); [add(S0(8) + 0.2 + 0.5 * k, scrape(), 0.25) for k in range(2)]; feet(S1(8) - 0.6, S0(9) + 1.2)
# behind the house
a = WT(9, "and", 0, 0.3); add(a + 0.3, sting(), 0.7); add(S0(9), wind(S1(13) - S0(9)), 0.5); add(WT(9, "icy", 0, 0.66), shimmer(), 0.5); add(WT(9, "he", 1, 0.78), sob(), 0.4)
pu = WT(10, "pulled", 0, 0.12); ps = WT(10, "pushed", 0, 0.38); add(pu, stretch(0.8), 1.0); add(ps, stretch(0.9), 1.0); [add(q, scrape(), 0.5) for q in (pu + 0.1, pu + 0.5, ps + 0.1, ps + 0.5)]; add(WT(10, "lot", 0, 0.8), down(), 0.6)
add(S0(11), heart(), 0.8); add(S0(11) + 0.9, heart(), 0.8); add(WT(11, "still", 0, 0.6), ding(), 0.35); add(S0(12), harp(), 0.35); one = WT(12, "one", 0, 0.75); add(one + 0.3, whoosh(0.8), 0.6); add(one + 0.35, flutter(0.9), 0.6); [add(S0(12) + 0.8 * k, heart(), 0.7) for k in range(3)]
h = WT(13, "help", 0, 0.85); add(h - 0.45, breathe(), 0.6); add(h, boomL(), 1.0); add(h, yesS(), 0.25); word(h - 0.02, 4, 1.2); add(h + 0.1, wind(1.0), 0.5)
# everybody
feet(S0(14), S1(14), 11, 0.7); add(S0(14), roll(D(14)), 0.25); [add(WT(14, x, 0, f) + 0.25, thud(), 0.5) for x, f in (("mom", 0.45), ("dex", 0.58), ("bathrobe", 0.95))]; [rattle(WT(14, x, 0, f) + 0.2, 0.45) for x, f in (("mom", 0.45), ("dex", 0.58), ("bathrobe", 0.95))]; add(WT(14, "principal", 0, 0.75), boing(), 0.45)
add(S0(15) + 0.1, harp(), 0.4); ws = WT(15, "worst", 0, 0.5); add(ws, lose(), 0.7); rattle(WT(15, "but", 0, 0.22) + 0.4, 0.5); add(WT(15, "year", 0, 0.97), noS(), 0.4)
for k, f in ((0, 0.35), (1, 0.9)): q = WT(16, "help", k, f); rattle(q, 0.7); add(q, down(), 0.45)
add(WT(16, "help", 0, 0.35) + 0.25, giggle(0.8), 0.5); add(WT(16, "at", 1, 0.5), doorbell(), 0.3)
# somebody comes
add(S0(17), piano((392, 440, 494, 587, 659, 784), 0.46), 1.0); q = WT(17, "said", 0, 0.65); rattle(q - 0.1, 0.5); [add(x, pop(), 0.6) for x in (WT(17, "every", 0, 0.35) + 0.5, q + 0.2, WT(17, "somebody", 0, 0.82))]; cm = WT(17, "came", 0, 0.95); add(cm - 0.05, clack(), 0.6); add(cm, yesS(), 0.5)
# a year later
add(S0(18), tape(D(18)), 1.4); add(S0(18) + 0.3, piano((392, 494, 587, 494, 440, 392), 0.75), 0.8); add(WT(18, "then", 0, 0.52), heart(), 0.5); add(WT(18, "new", 1, 0.9), chime(), 0.6); add(S0(19), ticking(1.6), 0.5); q = WT(19, "help", 0, 0.94); word(q - 0.02, 4, 0.8)
c = WT(20, "coming", 0, 0.93); add(WT(20, "smiled", 0, 0.35), chime(), 0.6); word(c - 0.03, 6, 1.1); add(c, piano((523, 659, 784, 1046, 1318), 0.16), 1.1); add(c + 0.45, yesS(), 0.6); add(c + 0.5, crowd(1.2), 0.25)
e = DUR; [add(S0(21) + 0.1 + 0.36 * k, step(), 0.8) for k in range(int((e - S0(21)) / 0.36))]; add(WT(21, "toy", 0, 0.95), think(), 0.6)

sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.60, **ITT_MIX)
mix = np.tanh(mix * 1.75) * 0.9  # soft limiter: about -16 LUFS like the other episodes
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)
