# In This Town ep.32 (everybody follows the script... except me) sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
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
def buzz(): t = t_(0.5); return np.sign(np.sin(2 * np.pi * 150 * t)) * 0.15 * (np.sin(2 * np.pi * 8 * t) > 0)
def static(d): t = t_(d); return rnd.standard_normal(len(t)) * 0.35
def alarm(d): t = t_(d); return np.sin(2 * np.pi * (700 + 250 * np.sign(np.sin(2 * np.pi * 2.5 * t))) * t) * 0.25
def clapper(): t = t_(0.2); return rnd.standard_normal(len(t)) * np.exp(-t * 60) * 1.0 + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 40) * 0.4
def squeakm(d): t = t_(d); return np.sin(2 * np.pi * (2400 + 300 * np.sin(t * 40)) * t) * 0.15 * (np.sin(t * 25) > 0)
B = dict(fall=MID(1, 0.6), seam=MID(2, 0.62), push=MID(3, 0.3), tip=MID(3, 0.42), cut6=MID(6, 0.55), bang=MID(10, 0.75), write=S0(17) + D(17) * 0.5, action=wordAll(20, "action", 0.85)[0])
for i in range(1, 24): add(max(0, S0(i) - 0.15), whoosh(0.45), 0.3)
add(B["fall"] - 0.8, whoosh(0.8), 0.8); add(B["fall"], thud(), 1.0); add(B["fall"], splat(), 0.6); add(B["fall"] + 0.05, clink(), 0.6)
add(B["seam"], sting(), 0.4); add(B["push"], thud(), 0.4); add(B["tip"] + 0.2, rumble(1.3), 0.7); add(B["tip"] + 1.5, thud(), 1.0); add(B["tip"] + 1.5, splat(), 0.7)
add(MID(4, 0.2), sting(), 0.5); add(MID(4, 0.55), gasp(), 0.6)
add(S0(6), alarm(D(6) + 0.6), 0.5); add(B["cut6"], static(0.6), 0.4)
for q in range(4): add(S0(8) + q * D(8) / 4, pop(), 0.5)
add(MID(9, 0.6), alarm(D(9) * 0.4 + 0.4), 0.4); add(B["bang"], thud(), 0.6)
for q in range(3): add(S0(12) + q * D(12) / 3, ding(), 0.35)
add(B["write"], squeakm(1.2), 0.6); add(S0(18), horn(), 0.4); add(S0(18) + 0.05, thud(), 0.5)
add(B["action"], clapper(), 1.0); add(MID(21, 0.6), shimmer(), 0.6); add(MID(22, 0.5), pop(), 0.5); add(MID(23, 0.7), pop(), 0.8)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)
