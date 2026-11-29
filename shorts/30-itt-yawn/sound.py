# In This Town ep.14 (yawn) sound: narrator + "Numbers" + synthesized SFX, voice-first mix (ITT_MIX).
# usage: python3 sound.py voice.wav timing.js out.wav
import sys, json, re, subprocess, wave, numpy as np
sys.path.insert(0, '/home/claude/blox')
from itt_music import itt_music
from voicefirst import mix_voice_first, ITT_MIX
SR = 48000
wav, timing, out = sys.argv[1], sys.argv[2], sys.argv[3]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
voice = np.frombuffer(raw, np.float32).astype(np.float64)
js = open(timing).read(); SENT = json.loads(re.search(r'SENT = (\[.*?\]);', js, re.S).group(1)); VDUR = float(re.search(r'VDUR = ([\d.]+)', js).group(1))
DUR = np.ceil((VDUR + 1.6) * 10) / 10
N = int(DUR * SR); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
sfx = np.zeros(N); rnd = np.random.default_rng(5); t_ = lambda d: np.arange(int(d * SR)) / SR
def add(t0, x, g=1.0):
    i = int(t0 * SR); x = x[: max(0, N - i)]; sfx[i:i + len(x)] += g * x
def pop(): t = t_(0.12); return np.sin(2 * np.pi * (900 - 2500 * t) * t) * np.exp(-t * 40)
def whoosh(d=0.5): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(30) / 30, 'same'); return n * np.sin(np.pi * t / d) ** 2 * 0.6
def thud(): t = t_(0.35); return (np.sin(2 * np.pi * (90 - 60 * t) * t) + 0.25 * rnd.standard_normal(len(t)) * np.exp(-t * 30)) * np.exp(-t * 12)
def sting(): t = t_(1.4); return (np.sin(2 * np.pi * 110 * t) + 0.6 * np.sin(2 * np.pi * 116.5 * t) + 0.4 * np.sin(2 * np.pi * 233 * t)) * np.exp(-t * 2) * 0.5
def boom(d=1.2): t = t_(d); return (np.sin(2 * np.pi * (60 - 20 * t) * t) + 0.3 * rnd.standard_normal(len(t)) * np.exp(-t * 8)) * np.exp(-t * 3)
def slide(f0, f1, d=0.6): t = t_(d); f = np.linspace(f0, f1, len(t)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.5
def cheer(d=2.2): t = t_(d); n = rnd.standard_normal(len(t)); n = np.convolve(n, np.ones(8) / 8, 'same'); return n * (0.6 + 0.4 * np.sin(t * 23)) * np.sin(np.pi * t / d) ** 0.5 * 0.7
S0 = lambda i: SENT[i][0]; S1 = lambda i: SENT[i][1]; MID = lambda i, f=0.5: S0(i) + (S1(i) - S0(i)) * f
# cuts
for i in [2, 3, 4, 5, 6, 7, 9, 10, 12, 14, 15, 16, 17, 18, 20, 22, 23, 26]: add(max(0, S0(i) - 0.15), whoosh(0.45), 0.35)
# falls asleep: thuds + a sleepy slide down
for k in range(5): add(1.25 + k * 0.07, thud(), 0.5)
add(1.2, slide(500, 180, 0.7), 0.5)
add(MID(4, 0.35) + 0.3, slide(450, 160, 0.6), 0.5); [add(MID(4, 0.35) + 0.4 + k * 0.08, thud(), 0.5) for k in range(3)]
add(MID(6, 0.3) + 0.6, boom(0.8), 0.6); [add(MID(6, 0.3) + 0.62 + k * 0.05, thud(), 0.4) for k in range(6)]
add(MID(11, 0.25) + 1.0, slide(420, 200, 0.6), 0.4)
add(S0(8) + 0.1, pop(), 0.6); add(S0(12) + 0.2, sting(), 0.5); add(S0(14) + 0.1, sting(), 0.9); add(S0(16), boom(1.4), 0.8)
add(S0(19) + 0.4, slide(260, 140, 1.6), 0.45); add(MID(20, 0.6), boom(1.0), 0.9); add(MID(20, 0.6) + 0.1, thud(), 0.9)
add(S0(21) + 0.3, thud(), 0.6); add(S0(22), cheer(2.6), 0.6); add(S0(23) + 0.3, pop(), 0.6)
add(MID(25, 0.55), slide(300, 120, 1.2), 0.5); [add(MID(25, 0.55) + 0.95 + k * 0.06, thud(), 0.5) for k in range(8)]
add(S0(26) + 1.0, sting(), 0.6)
sfx /= (np.abs(sfx).max() + 1e-9) / 0.5
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('sound', out, DUR)
