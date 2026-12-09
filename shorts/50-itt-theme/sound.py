# In This Town ep.34 (everyone has a theme song... except me) sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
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

def drums(d=2.0):
    o = np.zeros(int(d * SR))
    for k in range(int(d / 0.125)):
        i = int(k * 0.125 * SR); t = t_(0.12)
        x = np.sin(2 * np.pi * (110 - 60 * t) * t) * np.exp(-t * 30) if k % 4 == 0 else rnd.standard_normal(len(t)) * np.exp(-t * (25 if k % 4 == 2 else 60)) * (0.8 if k % 4 == 2 else 0.35)
        o[i:i + len(x)] += x[: len(o) - i]
    return o * 0.8
def tuba(d=1.6, g=1.0):
    o = np.zeros(int(d * SR))
    for k, f in enumerate([58, 87, 58, 87, 65, 98, 58, 87]):
        i = int(k * 0.2 * SR); t = t_(0.18)
        if i >= len(o): break
        x = (np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * t)) * np.minimum(1, t / 0.02) * np.exp(-t * 6)
        o[i:i + len(x)] += x[: len(o) - i]
    return o * 0.45 * g
def metal(d=1.6):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 3 * t)) for f in (82, 123, 164)); x = np.tanh(x * 6) * 0.35
    return x * (0.6 + 0.4 * (np.sin(2 * np.pi * 8 * t) > 0)) * np.minimum(1, (d - t) / 0.2)
def popsong(d=1.6, base=1.0):
    o = np.zeros(int(d * SR))
    for k, f in enumerate([523, 659, 784, 1047, 784, 659, 523, 659]):
        i = int(k * 0.18 * SR); t = t_(0.3)
        if i >= len(o): break
        x = (np.sin(2 * np.pi * f * base * t) + 0.3 * np.sin(4 * np.pi * f * base * t)) * np.exp(-t * 9)
        o[i:i + len(x)] += x[: len(o) - i]
    return o * 0.35
def powerdown(): t = t_(0.9); return np.sin(2 * np.pi * (220 - 200 * t) * t) * np.exp(-t * 3) * 0.6
def powerup(): t = t_(0.6); return np.sin(2 * np.pi * (60 + 300 * t) * t) * 0.4 * np.minimum(1, t / 0.05)
B = dict(out=MID(9, 0.55), grab1=MID(11, 0.55), grab=MID(16, 0.6), on=MID(17, 0.15), music=MID(18, 0.6), duet=MID(20, 0.35), tuba=S0(22) + 0.2)
for i in range(1, 24): add(max(0, S0(i) - 0.15), whoosh(0.45), 0.3)
add(0.25, popsong(min(3.0, S1(0))), 0.7); add(S0(1), popsong(1.0), 0.4); add(MID(1, 0.5), sting(), 0.3)
add(S0(2), drums(D(2) + 0.2), 0.8); add(S0(3), tuba(D(3) + 0.2), 0.9); add(S0(4), metal(D(4) + 0.2), 0.8); add(S0(5), popsong(MID(5, 0.62) - S0(5)), 0.7)
add(MID(6, 0.4), tick(), 0.4); add(MID(7, 0.5), sting(), 0.3); add(MID(8, 0.6), boing(), 0.4)
add(S0(9), popsong(B["out"] - S0(9), 1.0) + 0, 0.5); add(B["out"], powerdown(), 1.0); add(B["out"], thud(), 0.6)
add(S0(10), metal(D(10)) * 0.5, 0.6); add(S0(11), metal(D(11)) * 0.4, 0.5); add(B["grab1"], clink(), 0.6)
add(S0(12), metal(D(12)) * 0.4, 0.5); add(S0(12) + 0.2, drums(1.0) * 0.4, 0.4); add(S0(12) + 0.4, tuba(1.0, 0.5), 0.3); add(S0(13), metal(D(13)) * 0.4, 0.5)
add(MID(14, 0.5), sting(), 0.4); add(MID(16, 0.1), metal(B["grab"] - MID(16, 0.1)) * 0.3, 0.4); add(B["grab"], whoosh(0.4), 0.8); add(B["grab"], ding(), 0.6)
add(B["on"], powerup(), 0.9); add(B["on"] + 0.3, gasp(), 0.6); add(B["music"], popsong(S1(18) - B["music"] + 0.3), 0.6)
add(S0(19), popsong(D(19) + 0.3), 0.6); add(S0(20), popsong(B["duet"] - S0(20) + 0.1), 0.6); add(B["duet"], popsong(S1(20) - B["duet"] + 0.3) + popsong(S1(20) - B["duet"] + 0.3, 0.75), 0.6); add(B["duet"], shimmer(), 0.5)
add(S0(21), popsong(D(21)) + popsong(D(21), 0.75), 0.4); add(B["tuba"], tuba(D(22) + 0.3, 1.6), 1.0); add(S0(23) + 0.2, popsong(1.6), 0.5); add(MID(23, 0.7), pop(), 0.8)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)
