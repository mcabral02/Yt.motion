# Zack D. 3D Short: why beavers build dams. Narrator (free Chatterbox default voice) + our own synthesized music + SFX, voice-first mix.
# usage: python3 sound.py voice.wav timing.js out.wav
import sys, json, re, subprocess, wave, numpy as np
sys.path.insert(0, "/home/claude/blox"); sys.path.insert(0, "/home/claude/yt.motion/pipeline")
import sound as S
from voicefirst import mix_voice_first
SR = 48000; S.SR = SR
wav, timing, out = sys.argv[1], sys.argv[2], sys.argv[3]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
voice = np.frombuffer(raw, np.float32).astype(np.float64)
js = open(timing).read(); SENT = json.loads(re.search(r"SENT = (\[.*?\]);", js, re.S).group(1)); VDUR = float(re.search(r"VDUR = ([\d.]+)", js).group(1))
DUR = np.ceil((VDUR + 1.2) * 10) / 10; N = int(DUR * SR); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
sfx = np.zeros(N); rnd = np.random.default_rng(5); t_ = lambda d: np.arange(int(d * SR)) / SR
def add(t0, x, g=1.0):
    i = int(max(0, t0) * SR); x = x[: max(0, N - i)]; sfx[i:i + len(x)] += g * x
def whoosh(d=0.45): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(30) / 30, "same"); return n * np.sin(np.pi * t / d) ** 2 * 0.6
def splash(): t = t_(0.9); n = rnd.standard_normal(len(t)); n = n - np.convolve(n, np.ones(4) / 4, "same"); return n * np.exp(-t * 5) * 0.8 + np.sin(2 * np.pi * (300 - 200 * t) * t) * np.exp(-t * 9) * 0.5
def water(d): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(5) / 5, "same") - np.convolve(n, np.ones(60) / 60, "same"); return n * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * t)) * np.minimum(1, np.minimum(t / 0.3, (d - t) / 0.3)) * 0.6
def crack(): t = t_(0.5); return rnd.standard_normal(len(t)) * np.exp(-t * 18) * 0.7 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 30) * 0.2
def gnaw(d): t = t_(d); n = rnd.standard_normal(len(t)); return n * (np.sin(2 * np.pi * 9 * t) > 0.4) * 0.35
def thud(): t = t_(0.4); return np.sin(2 * np.pi * (120 - 60 * t) * t) * np.exp(-t * 12) * 0.9
def ding(): t = t_(1.2); return (np.sin(2 * np.pi * 1568 * t) + 0.5 * np.sin(2 * np.pi * 2093 * t)) * np.exp(-t * 3) * 0.4
def pop(): t = t_(0.12); return np.sin(2 * np.pi * (900 - 2500 * t) * t) * np.exp(-t * 40)
S0 = lambda i: SENT[i][0]; S1 = lambda i: SENT[i][1]; MID = lambda i, f=0.5: S0(i) + (S1(i) - S0(i)) * f
for i in range(1, len(SENT)): add(max(0, S0(i) - 0.15), whoosh(), 0.35)
add(0.0, gnaw(1.4), 0.4); add(MID(0, 0.7), splash(), 0.7); add(MID(1, 0.2), water(2.5), 0.35)
add(MID(2, 0.3), splash(), 0.3); add(MID(3, 0.15), crack(), 0.6); add(MID(4, 0.85), gnaw(0.8), 0.4)
add(MID(5, 0.85), ding(), 0.5); add(S0(6) + 0.2, water(2.4), 0.5); [add(MID(7, f), thud(), 0.5) for f in (0.1, 0.4, 0.7)]
add(MID(8, 0.2), ding(), 0.45); add(MID(9, 0.6), pop(), 0.5); add(MID(9, 0.85), ding(), 0.5)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = S.music(DUR, bpm=100)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, music_level=0.5, sfx_level=0.8)
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sound", out, DUR)
