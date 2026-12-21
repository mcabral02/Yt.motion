# Curio's Catalogue 75-world-santa sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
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
def achoo(): t = t_(0.55); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(4) / 4, "same"); return n * np.exp(-((t - 0.12) / 0.09) ** 2) * 1.3 + np.sin(2 * np.pi * (300 - 250 * t) * t) * np.exp(-t * 9) * 0.3
def neigh(): t = t_(0.9); return np.sign(np.sin(2 * np.pi * (900 - 420 * t + 60 * np.sin(2 * np.pi * 13 * t)) * t)) * np.sin(np.pi * t / 0.9) * 0.16
def steps(d, r=7): t = t_(d); return np.sin(2 * np.pi * 90 * t) * (np.sin(2 * np.pi * r * t) > 0.85) * 0.8
for i in range(1, 13): add(max(0, S0(i) - 0.15), whoosh(0.45), 0.3)
add(0.0, achoo(), 0.7); add(0.1, mood(), 0.35); add(0.2, glowhum(1.4), 0.5); add(WT(0, "sneezed", 0, 0.75), achoo(), 0.8); add(WT(0, "mall", 0, 0.85), shimmer(), 0.6); add(WT(0, "santa", 0, 0.9), jingle(1.2), 0.45)
add(WT(1, "freedom", 0, 0.6), boing(), 0.45); add(WT(1, "and", 0, 0.8), steps(1.3), 0.6); add(WT(1, "ran", 0, 0.9), whoosh(0.9), 0.5)
add(WT(2, "with", 0, 0.5), crowd(2.4), 0.45); add(WT(3, "horse", 0, 0.3), neigh(), 0.6); add(WT(3, "yes", 0, 0.5), ding(), 0.4); add(WT(3, "didn't", 0, 0.6), sting(), 0.4)
for k in range(10): add(S0(4) + (WT(4, "eleven", 0, 0.35) + 0.25 - S0(4)) * (k + 1) / 10.01, tick(), 0.8)
add(WT(4, "horses", 0, 0.45), cash(), 0.5); add(WT(4, "who", 0, 0.75), sting(), 0.45)
add(WT(5, "dex", 0, 0.3), pop(), 0.5); add(WT(5, "hates", 0, 0.8), down(), 0.4); add(WT(6, "whispered", 0, 0.4), whisper(1.2), 0.3); add(WT(6, "bike", 0, 0.65), thud(), 0.6); add(WT(6, "stolen", 0, 0.9), sting(), 0.4)
add(S0(7), bang(), 0.35); add(WT(7, "scream", 0, 0.35), rumble(1.0), 0.35); add(WT(7, "ho", 0, 0.65), jingle(0.8), 0.45); add(WT(7, "ho", 1, 0.7), jingle(0.8), 0.45)
add(WT(8, "just", 0, 0.55), harp(), 0.45); add(WT(9, "right", 0, 0.2), steps(1.8, 4), 0.35); add(WT(9, "pretzel", 0, 0.6), pop(), 0.5); add(WT(9, "stomach", 0, 0.75), boing(), 0.3); add(WT(9, "sneezed", 0, 0.95), achoo(), 0.8); add(WT(9, "sneezed", 0, 0.95) + 0.15, shimmer(), 0.6)
add(WT(10, "and", 0, 0.3), gasp(), 0.45); add(WT(11, "we", 0, 0.4), chime(), 0.5); add(S0(12), sting(), 0.35); add(S0(12) + 0.6, neigh(), 0.7); add(S0(12) + 1.5, neigh(), 0.5)
add(S0(13), achoo(), 0.5); add(S1(13) - 0.1, pop(), 0.6)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)
