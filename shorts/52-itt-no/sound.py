# In This Town ep.36 (nobody can say no... except me) sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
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


def splat(): t = t_(0.35); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(40) / 40, "same"); return n * 6 * np.exp(-t * 14)
def thud(): t = t_(0.4); return np.sin(2 * np.pi * (120 - 60 * t) * t) * np.exp(-t * 12) * 0.9
def lock(): t = t_(0.25); return np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 60) * 0.5 + np.sin(2 * np.pi * 400 * t) * np.exp(-t * 30) * 0.4
def horn(): t = t_(0.8); return np.sign(np.sin(2 * np.pi * 440 * t)) * 0.12 * np.exp(-t * 2) + np.sign(np.sin(2 * np.pi * 554 * t)) * 0.08 * np.exp(-t * 2)
def poofs(): t = t_(0.45); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(25) / 25, "same"); return n * 5 * np.exp(-t * 9) + np.sin(2 * np.pi * (700 - 900 * t) * t) * np.exp(-t * 14) * 0.4
def achoo(): t = t_(0.5); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(5) / 5, "same"); return n * np.exp(-t * 7) * (t > 0.12) * 0.9 + np.sin(2 * np.pi * 300 * t) * np.exp(-t * 20) * 0.3
def gasp(): t = t_(0.6); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(12) / 12, "same"); return n * np.sin(np.pi * t / 0.6) * 1.2
WS = json.loads(re.search(r"WORDS = (\[.*?\]);", js, re.S).group(1))
def wordIn(i, pre, fb): h = [w["s"] for w in WS if w["w"].lower().startswith(pre) and S0(i) - 0.05 <= w["s"] < S1(i)]; return h or fb
def wordAll(i, pre, f): return wordIn(i, pre, [MID(i, f)])
def rew(d=0.55): t = t_(d); n = rnd.standard_normal(len(t)); n = n - np.convolve(n, np.ones(4) / 4, "same"); return (np.sin(2 * np.pi * (1800 - 2600 * t / d) * t) * 0.35 + n * 0.25) * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * t)) * np.sin(np.pi * t / d) ** 0.5
def clink(): t = t_(0.5); return (np.sin(2 * np.pi * 2600 * t) + np.sin(2 * np.pi * 3900 * t) * 0.5) * np.exp(-t * 12) * 0.4
def buzz(d=0.7): t = t_(d); return np.sign(np.sin(2 * np.pi * 160 * t)) * 0.18 * (np.sin(2 * np.pi * 9 * t) > 0)
def chime(): t = t_(0.6); return (np.sin(2 * np.pi * 1318 * t) * (t < 0.15) + np.sin(2 * np.pi * 1760 * t) * (t >= 0.15)) * np.exp(-t * 4) * 0.4
def crack(): t = t_(0.5); return rnd.standard_normal(len(t)) * np.exp(-t * 18) * 0.9 + np.sin(2 * np.pi * (90 - 40 * t) * t) * np.exp(-t * 6) * 0.5
def yip(): t = t_(0.15); return np.sin(2 * np.pi * (900 + 1800 * t) * t) * np.sin(np.pi * t / 0.15) * 0.4

def snore(d=1.6):
    t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(60) / 60, "same"); env = np.clip(np.sin(2 * np.pi * t / 1.6), 0, 1) ** 2
    return (n * 8 + np.sin(2 * np.pi * 70 * t) * 0.4) * env * 0.5
def bells(n=9): o = np.zeros(int(n * 0.45 * SR) + SR); [o.__setitem__(slice(int(k * 0.45 * SR), int(k * 0.45 * SR) + SR), o[int(k * 0.45 * SR): int(k * 0.45 * SR) + SR] + ding()[:SR] * 0.8) for k in range(n)]; return o
def fireloop(d):
    t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(80) / 80, "same") * 6; c = (rnd.random(len(t)) > 0.9993) * rnd.standard_normal(len(t)) * 3
    return (n + np.convolve(c, np.exp(-np.arange(200) / 30), "same")) * 0.35 * np.minimum(1, np.minimum(t / 0.4, (d - t) / 0.4))
def spray(d): t = t_(d); n = rnd.standard_normal(len(t)); n = n - np.convolve(n, np.ones(3) / 3, "same"); return n * 0.35 * np.minimum(1, np.minimum(t / 0.1, (d - t) / 0.2))
def screech(): t = t_(0.9); return np.sin(2 * np.pi * (900 + 200 * np.sin(2 * np.pi * 30 * t)) * t) * np.exp(-t * 3) * 0.25
def WT(i, pre, n=0, f=0.8):
    h = [w["s"] for w in WS if S0(i) - 0.05 <= w["s"] < S1(i) and re.sub(r"[^a-z']", "", w["w"].lower()).startswith(pre)]
    return h[n] if len(h) > n else MID(i, f)
def yes(): t = t_(0.5); return (np.sin(2 * np.pi * 784 * t) * (t < 0.1) + np.sin(2 * np.pi * 1046 * t) * (t >= 0.1)) * np.exp(-t * 7) * 0.5
def no(): t = t_(0.6); return (np.sign(np.sin(2 * np.pi * 150 * t)) * 0.25 + np.sin(2 * np.pi * 75 * t) * 0.6) * np.exp(-t * 6)
def cash(): o = np.zeros(int(0.7 * SR)); a = clink(); o[:len(a)] += a; b = ding()[:int(0.55 * SR)]; o[int(0.12 * SR):int(0.12 * SR) + len(b)] += b; return o
def motor(d): t = t_(d); return np.sign(np.sin(2 * np.pi * (60 + 12 * np.sin(2 * np.pi * 1.5 * t)) * t)) * 0.18 * np.minimum(1, np.minimum(t / 0.2, (d - t) / 0.2))
def drum(d): t = t_(d); n = rnd.standard_normal(len(t)); return np.convolve(n, np.ones(20) / 20, "same") * (np.sin(2 * np.pi * 14 * t) > 0) * np.linspace(0.3, 1.2, len(t)) * 1.2
for i in range(1, 25): add(max(0, S0(i) - 0.15), whoosh(0.45), 0.3)
add(0.05, pop(), 0.8); add(MID(0, 0.5), yes(), 0.7); add(WT(0, "yes"), yes(), 0.7); add(WT(1, "except"), sting(), 0.3)
for i in (2, 3): add(WT(i, "yes"), yes(), 0.8)
add(WT(3, "yes") + 0.3, crowd(1.0), 0.4); tc = WT(4, "he", 0, 0.6); add(S0(4) + 0.2, pop(), 0.6); add(tc, motor(S1(4) - tc + 0.2), 0.8); add(tc + 0.1, horn(), 0.5)
add(MID(5, 0.45), thud(), 0.8); add(MID(6, 0.5), sting(), 0.25); add(S0(7), sting(), 0.5); [add(S0(7) + k, shimmer(), 0.4) for k in (0.4, 1.2)]; add(WT(7, "his", 0, 0.55) + 0.35, shimmer(), 0.5)
for k in range(3): add(S0(8) + 0.15 + k * 0.24, thud(), 0.9)
add(WT(8, "can", 0, 0.45), pop(), 0.6); add(S0(9), yes(), 0.6); add(MID(9, 0.45) + 0.35, cash(), 0.9); add(MID(9, 0.45) + 0.3, thud(), 0.9)
for n, f in ((0, 0.22), (1, 0.5), (2, 0.92)): y = WT(10, "yes", n, f); add(y, yes(), 0.7); add(y + 0.35, cash(), 0.9); add(y + 0.35, thud(), 0.8)
add(S0(11), thunder(), 0.4); add(WT(11, "except", 0, 0.6), sting(), 0.4)
for k in range(3): add(S0(12) + 0.1 + k * 0.24, thud(), 0.9)
add(WT(12, "but", 0, 0.55), whoosh(0.7), 0.7); add(S0(13), sting(), 0.4); add(S0(14), gasp(), 0.8); add(S0(14) + 0.3, drum(S1(14) - S0(14) + 0.2), 0.35); n1 = WT(15, "no", 0, 0.85); add(n1 + 0.22, no(), 0.9); add(n1 + 0.3, thunder(), 0.5)
add(MID(16, 0.35) + 0.3, crack(), 0.6); add(WT(17, "no", 0, 0.3) + 0.15, no(), 0.6); add(WT(17, "he", 1, 0.4) + 0.5, thud(), 0.9); add(WT(17, "no", 1, 0.93) - 0.3, no(), 1.0)
add(WT(18, "mister", 0, 0.45), ding(), 0.8); add(WT(19, "can", 0, 0.45), pop(), 0.8); add(S1(19) - 0.4, sting(), 0.5); yg = WT(20, "yes", 0, 0.93); add(S0(20), drum(yg - S0(20)), 0.3); add(yg + 0.25, yes(), 1.0); add(yg + 0.3, thunder(), 0.3)
add(S0(21), crowd(2.6), 1.0); add(S0(21), horn(), 0.3); add(WT(21, "our", 0, 0.5) + 0.1, clink(), 0.9); add(WT(21, "our", 0, 0.5) + 0.2, shimmer(), 0.5)
add(S0(22) + 0.2, cash(), 0.6); add(MID(22, 0.8), no(), 0.5); ns = WT(23, "no", 0, 0.6); add(ns + 0.15, no(), 0.5); add(ns + 0.6, sting(), 0.7); add(WT(23, "that", 0, 0.75), splat(), 0.6); add(WT(23, "that", 0, 0.75) + 0.3, clink(), 0.6)
add(S0(24), pop(), 0.8); add(S0(24) + (S1(24) + 0.35 - S0(24)), yes(), 0.7)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)
