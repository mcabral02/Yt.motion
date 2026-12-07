# ep.26b sound: narrator + "Numbers" (voice-first ITT_MIX) + synthesized SFX + the REAL huss sound (user-supplied, 2026-12-05) in the HT gaps
import sys, re, json, subprocess, numpy as np
sys.path.insert(0, '/root/blox')
from itt_music import itt_music
from voicefirst import mix_voice_first, ITT_MIX
SR = 48000
def load(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).copy()
voice = load('/root/ep/v2/voice.wav'); js = open('/root/blox/flip_timing.js').read()
SENT = json.loads(re.search(r'SENT = (\[.*?\]);', js, re.S).group(1)); HT = json.loads(re.search(r'HT = (\[.*?\]);', js).group(1))
VDUR = float(re.search(r'VDUR = ([\d.]+)', js).group(1)); DUR = np.ceil((VDUR + 1.6) * 10) / 10
N = int(DUR * SR); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]; sfx = np.zeros(N, np.float32); rnd = np.random.default_rng(7)
def t_(d): return np.arange(int(d * SR)) / SR
def add(buf, t0, x, g=1.0):
    i = int(t0 * SR); j = min(N, i + len(x));
    if j > i: buf[i:j] += (x[:j - i] * g).astype(np.float32)
S0 = lambda i: SENT[i][0]; S1 = lambda i: SENT[i][1]; MID = lambda i, f=0.5: S0(i) + (S1(i) - S0(i)) * f
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def breath(): t = t_(0.35); n = rnd.standard_normal(len(t)); n = n - lp(n, 12); return n * np.sin(np.pi * t / 0.35) ** 2 * 0.35
def bounce(): t = t_(0.18); return np.sin(2 * np.pi * (95 - 40 * t) * t) * np.exp(-t * 28) * 0.9
def kick(): t = t_(0.3); return np.sin(2 * np.pi * (110 * np.exp(-t * 18) + 45) * t) * np.exp(-t * 9) * 1.1
def snare(): t = t_(0.2); return rnd.standard_normal(len(t)) * np.exp(-t * 22) * 0.5
def scratch(): t = t_(0.45); return np.sin(2 * np.pi * (300 + 900 * np.sin(np.pi * t / 0.45 * 3)) * t) * np.exp(-t * 2) * 0.4 + rnd.standard_normal(len(t)) * 0.08
def cheer(d=2.5): t = t_(d); n = rnd.standard_normal(len(t)); n = lp(n, 6); return n * np.sin(np.pi * t / d) ** 0.6 * 0.6
def cricket(d): t = t_(d); return np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 28 * t) > 0.6) * (np.sin(2 * np.pi * 0.9 * t) > 0) * 0.12
def beep(): t = t_(0.15); return np.sin(2 * np.pi * 1760 * t) * 0.35
def pop(): t = t_(0.12); return np.sin(2 * np.pi * (900 - 2500 * t) * t) * np.exp(-t * 40)
def whoosh(d=0.5): t = t_(d); n = lp(rnd.standard_normal(len(t)), 30); return n * np.sin(np.pi * t / d) ** 2 * 0.6
# training ambience: bounces + breaths in the court scenes
for a, b in [(0, S1(0)), (S0(1), MID(1, 0.5)), (S0(2), S1(2)), (S0(10), S1(10)), (S0(16), S1(16))]:
    x = a
    while x < b: add(sfx, x, bounce(), 0.5); x += 0.45
add(sfx, MID(0, 0.7), whoosh(), 0.5); add(sfx, MID(1, 0.5), whoosh(), 0.5)
add(sfx, S0(3), pop(), 0.5); add(sfx, S0(4), whoosh(0.7), 0.6); add(sfx, MID(5, 0.8), pop(), 0.6)
add(sfx, MID(7, 0.55), cricket(S1(8) - MID(7, 0.55)), 1.0)       # nobody came: crickets
add(sfx, MID(10, 0.5), beep(), 0.6)                               # REC
add(sfx, S0(12), whoosh(0.6), 0.6)
x = S0(13); k = 0
while x < S1(14) + 0.3: add(sfx, x, kick(), 0.35 + 0.35 * (x > MID(13, 0.5))); x += 0.5          # the town's new beat keeps going
add(sfx, MID(13, 0.7), cheer(2.8), 0.6); add(sfx, S0(15), cheer(2.0), 0.4)
# the REAL huss sound
meme = load('/root/ep/meme.mp3'); meme = meme / (np.abs(meme).max() + 1e-9) * 0.9
hs = np.zeros(N, np.float32)
add(hs, HT[0][0] + 0.05, meme, 0.85)
add(hs, HT[1][0] + 0.05, lp(meme, 9), 0.5)                         # far away: softer, muffled
add(sfx, HT[2][0] - 0.45, scratch(), 0.6)
for r in (0, 1.2, 2.4):                                           # the drop: huss = the beat
    add(hs, HT[2][0] + r, meme, 0.85)
    for q in (0, 0.6): add(sfx, HT[2][0] + r + q, kick(), 0.9)
    add(sfx, HT[2][0] + r + 0.3, snare(), 0.6)
add(sfx, HT[2][1] - 0.1, cheer(1.5), 0.5)
add(hs, HT[3][0] + 0.05, meme, 0.85)
mus = itt_music(DUR, SR)
mix = mix_voice_first(voice, music=mus, sfx=sfx, sr=SR, sfx_level=0.9, **ITT_MIX)
mix = np.asarray(mix, np.float32)[:N] if len(np.shape(mix)) == 1 else np.asarray(mix, np.float32)
hs = hs * 0.4
if mix.ndim == 2: mix = mix + hs[:mix.shape[0], None] if mix.shape[0] == N else mix + hs[None, :mix.shape[1]]
else: mix = mix + hs[:len(mix)]
mix = mix / max(1.0, np.abs(mix).max() / 0.97)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(1 if mix.ndim == 1 else (mix.shape[1] if mix.shape[0] == N else mix.shape[0])), '-i', '-', '/root/ep/flip_mix.wav'], input=(mix if mix.ndim == 1 or mix.shape[0] == N else mix.T).astype(np.float32).tobytes(), check=True)
print('mix ok', DUR)
