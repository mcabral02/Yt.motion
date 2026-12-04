# In This Town ep.24 (superpowers at 12, except me) sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
# usage: python3 sound.py voice.wav timing.js out.wav   (beats = the same formulas as BEATS in itt_powers.js)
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

def freeze(): t = t_(0.7); n = rnd.standard_normal(len(t)); n = n - np.convolve(n, np.ones(4) / 4, "same"); return (n * 0.5 + sum(np.sin(2 * np.pi * f * t) for f in (2400, 3100, 3900)) * 0.15) * np.exp(-t * 5)
def crack(): t = t_(0.5); return rnd.standard_normal(len(t)) * np.exp(-t * 18) * 0.8 + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 8) * 0.6
def melt(d=1.6): t = t_(d); return np.sin(2 * np.pi * (900 - 500 * t / d) * t) * np.sin(np.pi * t / d) * 0.25 + rain(d, 0.5)
def splat(): t = t_(0.35); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(40) / 40, "same"); return n * 6 * np.exp(-t * 14)
def thud(): t = t_(0.4); return np.sin(2 * np.pi * (120 - 60 * t) * t) * np.exp(-t * 12) * 0.9
def bricks(): t = t_(0.12); return np.sin(2 * np.pi * 300 * t) * np.exp(-t * 40) * 0.6 + rnd.standard_normal(len(t)) * np.exp(-t * 50) * 0.3
for i in range(1, 24): add(max(0, S0(i) - 0.15), whoosh(0.45), 0.3)
B = dict(lift=MID(1, 0.25), fly=MID(1, 0.75), zoom=MID(2, 0.35), stretch=MID(3, 0.4), nothing=MID(5, 0.7), hop=MID(6, 0.15), freezeCan=MID(7, 0.6), drop=MID(9, 0.6), sneeze=MID(12, 0.75), burst=S0(13) + 0.2, dadIce=MID(15, 0.25), momIce=MID(15, 0.8), touch=MID(18, 0.85), melt=S0(19) + 0.3, off=MID(20, 0.75), splat=MID(22, 0.85))
add(MID(0, 0.5), whoosh(1.0), 0.8)
add(B["lift"], thud(), 0.9); add(B["lift"] + 0.3, boing(), 0.6); add(B["fly"], whoosh(0.9), 0.9)
add(B["zoom"] - 0.3, whoosh(0.7), 1.0); add(B["stretch"], boing(), 0.9); add(B["stretch"] + 0.7, pop(), 0.8)
add(S0(5) + 0.2, crowd(1.0), 0.0); add(B["nothing"], tick(), 0.7); add(B["hop"], boing(), 0.7); add(B["hop"] + 0.7, thud(), 0.8)
add(B["freezeCan"], freeze(), 0.9); add(MID(7, 0.72) + 0.2, laugh(), 0.5); add(B["drop"] + 0.3, thud(), 0.9); add(B["drop"] + 0.35, rain(0.4, 2), 0.8)
add(MID(10, 0.5), squeak(), 0.6); add(B["sneeze"], pop(), 0.6); add(B["burst"], freeze(), 1.0); add(B["burst"], sting(), 0.6); add(B["burst"] + 0.1, crack(), 0.9)
for b in (MID(14, 0.45), MID(14, 0.75), MID(14, 0.9)): add(b, freeze(), 0.9); add(b, crack(), 0.7)
add(B["dadIce"], freeze(), 1.0); add(B["momIce"], freeze(), 1.0); add(S0(16) + 0.1, rumble(D(16)), 0.6); add(MID(16, 0.6), sting(), 0.5)
add(B["touch"], ding(), 0.8); add(B["melt"], melt(1.6), 1.0); add(B["off"], shimmer(), 0.8); add(B["off"], ding(), 0.6)
add(B["splat"], splat(), 1.0); add(B["splat"] + 0.2, crowd(1.4), 0.5); add(MID(23, 0.7), pop(), 0.8)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)

