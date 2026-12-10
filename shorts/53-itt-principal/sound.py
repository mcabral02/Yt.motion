# In This Town ep.37 (sneeze swap with my principal) sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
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
def swapfx(t0): add(t0 - 0.5, gasp(), 0.6); add(t0, achoo(), 1.3); add(t0 + 0.1, rew(0.6), 0.7); add(t0 + 0.65, shimmer(), 0.8)
swapfx(max(0.75, WT(0, "sneeze", 0, 0.35))); swapfx(WT(1, "sneeze", 0, 0.45)); add(S0(2), sting(), 0.4); add(WT(2, "mus", 0, 0.85), boing(), 0.6)
add(S0(3) + 0.2, sting(), 0.3); add(S0(4), yip(), 0.6); add(S0(4) + 0.3, thud(), 0.5); f = WT(5, "we", 1, 0.33); [add(S0(5) + 0.2 + k * 0.2, snip(), 0.6) for k in range(5)]; add(f, whoosh(0.6), 0.6); add(WT(5, "nothing", 0, 0.7), buzz(), 0.8)
add(S0(6) + 0.3, laugh(), 0.4); add(WT(6, "and", 0, 0.5), boing(), 0.5); add(S0(7), chime(), 0.8); add(WT(7, "recess", 0, 0.45) + 0.3, ding(), 0.6); add(S1(7) - 0.4, crowd(2.0), 0.7)
add(S0(8) + 0.5, crowd(1.6), 0.7); c = WT(8, "the", 0, 0.4); add(c, crowd(2.4), 1.0); [add(c + k * 0.4, thud(), 0.7) for k in range(5)]; add(WT(8, "well", 0, 0.8), squeak(), 0.6)
add(S0(9), sting(), 0.4); add(S0(9) + 0.3, laugh(), 0.6); add(S0(10) + 0.5, whoosh(0.4), 0.9); add(S0(10) + 0.9, laugh(), 0.8); add(WT(10, "and", 0, 0.45), sting(), 0.3); add(S0(11) + 0.2, snip(), 0.8); add(S0(11) + 0.3, thud(), 0.8); add(MID(11, 0.5), buzz(0.5), 0.6)
add(S0(12), bells(3), 0.35); add(S0(16), shimmer(), 0.4); add(WT(16, "landed", 0, 0.55), pop(), 0.6); [add(S0(17) + k, gasp(), 0.7) for k in (0.05, 0.6)]; ac = WT(17, "choo", 0, 0.75); add(ac, achoo(), 1.5); add(ac + 0.1, rew(0.6), 0.8); add(ac + 0.65, shimmer(), 0.9)
add(S0(18) + 0.7, ding(), 0.6); add(S0(19) + 0.4, chime(), 0.9); add(MID(20, 0.65), shimmer(), 0.4); add(WT(21, "gave", 0, 0.5), pop(), 0.8); add(WT(21, "gave", 0, 0.5) + 0.5, shimmer(), 0.5); add(S0(22), crowd(2.0), 0.6); [add(S0(22) + k * 0.77, boing(), 0.25) for k in range(4)]
add(S0(23), sting(), 0.4); swapfx(WT(23, "sneeze", 0, 0.45)); [add(WT(23, "sneeze", 0, 0.45) + 0.95 + k * 0.17, squeak(), 0.8) for k in range(6)]
swapfx(WT(24, "sneeze", 0, 0.7))
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)
