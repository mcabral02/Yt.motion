# In This Town ep.26 (every HUSS makes electricity, except me) sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
# usage: [NOMUSIC=1] python3 sound.py voice.wav timing.js out.wav   (NOMUSIC=1 -> the _forsound mix for the trending sound; beats = BEATS in itt_huss.js)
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


import os
WORDS = json.loads(re.search(r"WORDS = (\[.*?\]);", js, re.S).group(1))
def hussIn(i):
    h = [w["s"] for w in WORDS if re.match(r"(?i)^huss", w["w"]) and S0(i) - 0.05 <= w["s"] < S1(i)]
    return h or [MID(i, 0.2), MID(i, 0.5), MID(i, 0.8)]
def splat(): t = t_(0.35); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(40) / 40, "same"); return n * 6 * np.exp(-t * 14)
def thud(): t = t_(0.4); return np.sin(2 * np.pi * (120 - 60 * t) * t) * np.exp(-t * 12) * 0.9
def bounce(): t = t_(0.18); return np.sin(2 * np.pi * (95 - 40 * t) * t) * np.exp(-t * 28) * 0.9 + rnd.standard_normal(len(t)) * np.exp(-t * 120) * 0.15
def breath(): t = t_(0.35); n = rnd.standard_normal(len(t)); n = n - np.convolve(n, np.ones(12) / 12, "same"); return n * np.sin(np.pi * t / 0.35) ** 2 * 0.35
def zap(): t = t_(0.25); return np.sin(2 * np.pi * (600 + 2400 * t) * t) * np.exp(-t * 10) * 0.35 + rnd.standard_normal(len(t)) * np.exp(-t * 30) * 0.2
def clunk(): t = t_(0.3); return np.sin(2 * np.pi * 220 * t) * np.exp(-t * 25) * 0.6 + np.sin(2 * np.pi * 1760 * t) * np.exp(-t * 6) * 0.15
def powerdown(): t = t_(1.2); return np.sin(2 * np.pi * (300 - 220 * t / 1.2) * t) * np.exp(-t * 1.5) * 0.5
def powerup(): t = t_(1.4); return np.sin(2 * np.pi * (120 + 600 * (t / 1.4) ** 2) * t) * np.minimum(1, t * 3) * np.exp(-np.maximum(0, t - 1.1) * 8) * 0.45
def sputter(d=1.2): t = t_(d); return np.sin(2 * np.pi * 55 * t) * (np.sin(2 * np.pi * (14 - 10 * t / d) * t) > 0) * (1 - t / d) * 0.7
def beat(d):  # muffled party thump (only while the party runs)
    t = t_(d); x = np.zeros(len(t))
    for k in np.arange(0, d, 0.5): i = int(k * SR); seg_ = np.sin(2 * np.pi * (70 - 30 * t[:int(0.2 * SR)]) * t[:int(0.2 * SR)]) * np.exp(-t[:int(0.2 * SR)] * 18); x[i:i + len(seg_)] += seg_[: len(x) - i]
    return x * 0.5
B = dict(huss1=hussIn(1), huss4=hussIn(4)[0], laugh=MID(7, 0.2), midnight=MID(10, 0.55), splat=MID(12, 0.7), glow=MID(13, 0.7), easy=MID(16, 0.55), huss18=hussIn(18), lamp1=MID(19, 0.1), lamp10=MID(19, 0.4), all=MID(19, 0.75), cheer=MID(20, 0.4))
for i in range(1, 24): add(max(0, S0(i) - 0.15), whoosh(0.45), 0.3)
def bounces(a, b, f=2.2):
    k = np.ceil(a * f - 0.5)
    while (k + 0.5) / f < b: add((k + 0.5) / f, bounce(), 0.55); k += 1
bounces(0, S0(1), 2.2); bounces(S0(1), S1(1) + 0.3, 2.6); bounces(MID(2, 0.5), S1(2) + 0.3); bounces(S0(3), MID(3, 0.22), 3.2); bounces(S0(5), S1(6) + 0.3, 2.4); bounces(S0(17), S1(17) + 0.3, 1.6); bounces(S0(18), S1(18) + 0.3, 2.6); bounces(S0(23), DUR, 2.2)
for h in B["huss1"]: add(h, breath(), 0.6); add(h + 0.05, zap(), 0.35)
add(S0(2), beat(MID(2, 0.5) - S0(2)), 0.5); add(S0(8), beat(B["midnight"] - S0(8)), 0.5)
add(B["huss4"], breath(), 0.6); add(B["huss4"] + 0.35, zap(), 0.7)
for n in range(6): add(S0(5) + (n + 1) / 6.99 * (D(5) - 0.2), clunk(), 0.7)
add(B["laugh"], laugh(), 0.6); add(B["laugh"] + 0.3, laugh(), 0.5)
add(S0(8) + 0.2, crowd(D(8)), 0.6); add(S0(9) + 0.1, crowd(D(9)), 0.5); add(MID(9, 0.8), shimmer(), 0.5)
add(B["midnight"] - 0.8, sputter(1.0), 0.8); add(B["midnight"], powerdown(), 0.9); add(B["midnight"] + 0.1, thud(), 0.6)
add(S0(11) + 0.2, crowd(D(11)), 0.7); add(S0(12), crowd(D(12)), 0.9); add(B["splat"], splat(), 1.0)
add(B["glow"], shimmer(), 0.7); add(S0(14), crowd(D(14)), 0.3)
add(S1(16) - 0.45, breath(), 0.7); add(S1(16) - 0.4, zap(), 0.5)
for h in B["huss18"]: add(h, breath(), 0.9); add(h + 0.05, zap(), 0.5)
add(B["lamp1"], clunk(), 0.8); add(B["lamp10"], clunk(), 0.8); add(B["lamp10"] + 0.12, clunk(), 0.6); add(B["all"] - 0.3, powerup(), 0.9); add(B["all"], ding(), 0.8)
add(S0(20), beat(D(20) + 0.3), 0.5); add(B["cheer"], crowd(D(20)), 0.9); add(B["cheer"], shimmer(), 0.5)
add(S0(21), crowd(D(21)), 0.25); add(MID(22, 0.5), pop(), 0.6); add(MID(23, 0.7), pop(), 0.8)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = None if os.environ.get("NOMUSIC") else itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR, "NOMUSIC" if mus is None else "")
