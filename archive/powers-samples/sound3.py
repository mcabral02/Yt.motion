# Soundtrack for the Powers v3 sample: synthesized SFX locked to the wheel timeline + the two Arthur voice takes.
import numpy as np, subprocess, math, wave
SR = 48000; FPS = 30; NF = 470
TAU = 2 * math.pi; SEG = TAU / 8
N4 = TAU * 5; PHI_B = N4 + SEG / 2; PHI1 = PHI_B - 0.05; PHI_C = N4 + SEG
LAND = 80; VB = 84
sec = lambda t: round(VB + t * 30)
FREEZE = sec(8.25); DARK0 = sec(10.6); CUT = 120
def clamp(x, a=0, b=1): return max(a, min(b, x))
def ease(t): t = clamp(t); return t * t * (3 - 2 * t)
def backOut(t, s=1.6): t = clamp(t) - 1; return 1 + (s + 1) * t ** 3 + s * t ** 2
def spinAt(f):
    if f <= 58: k = f / 58; return PHI1 * (1 - (1 - k) ** 2.4)
    if f <= 78: return PHI1 + 0.04 * ease((f - 58) / 20)
    return PHI1 + 0.04 + (PHI_C - PHI1 - 0.04) * backOut((f - 78) / 10)
peg = lambda phi: (phi - SEG / 2) / (TAU / 16)

L = int(SR * NF / FPS) + SR
mix = np.zeros(L); rng = np.random.default_rng(3)
def add(sig, t, g=1.0):
    i = int(t * SR); j = min(L, i + len(sig)); mix[i:j] += sig[:j - i] * g
def env(n, a, d):  # attack/decay envelope in samples
    e = np.ones(n); a = max(1, int(a)); e[:a] = np.linspace(0, 1, a); e *= np.exp(-np.arange(n) / max(1, d)); return e
def lp(x, k):  # cheap one-pole low-pass
    y = np.zeros_like(x); a = k; acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
def tick(pitch=1.0):
    n = int(0.05 * SR); t = np.arange(n) / SR
    click = rng.normal(0, 1, n) * np.exp(-t / 0.0025)
    tone = np.sin(TAU * 2300 * pitch * t) * np.exp(-t / 0.012) + 0.5 * np.sin(TAU * 1150 * pitch * t) * np.exp(-t / 0.02)
    return click * 0.5 + tone * 0.6

# ticks: one per peg the pointer passes (sub-frame accurate)
for f in range(0, 92):
    a, b = peg(spinAt(f)), peg(spinAt(f + 1))
    for k in range(math.floor(a) + 1, math.floor(b) + 1):
        frac = (k - a) / (b - a) if b != a else 0
        spd = b - a
        add(tick(rng.uniform(0.95, 1.05)), (f + frac) / FPS, 0.28 if spd > 0.6 else (0.45 if spd > 0.1 else 0.7))
# the final click over the FLIGHT|TIME CONTROL peg on landing is the loudest
add(tick(0.9), LAND / FPS, 0.9)
# whoosh at frame 0 (it's already spinning)
n = int(0.7 * SR); t = np.arange(n) / SR
w = rng.normal(0, 1, n) * np.sin(np.pi * np.clip(t / 0.7, 0, 1)) ** 2
add(lp(w, 0.08) * 1.6, 0.0, 0.5)
# riser during the crawl
t0, t1 = 52 / FPS, LAND / FPS; n = int((t1 - t0) * SR); t = np.arange(n) / SR
fr = 200 + 1800 * (t / (t1 - t0)) ** 2
riser = np.sin(TAU * np.cumsum(fr) / SR) * (t / (t1 - t0)) ** 2 * 0.25 + lp(rng.normal(0, 1, n), 0.2) * (t / (t1 - t0)) ** 3 * 0.5
add(riser, t0, 0.55)
# heartbeat (lub-dub) on the crawl beats
def thump(f0=58):
    n = int(0.25 * SR); t = np.arange(n) / SR
    return np.sin(TAU * f0 * t * (1 - 0.3 * t)) * env(n, 0.004 * SR, 0.07 * SR)
for b in (62, 70, 77):
    add(thump(60), b / FPS, 0.9); add(thump(52), b / FPS + 0.16, 0.6)
# impact on the landing: sub boom + noise crack + sparkle chimes + tiny fanfare
n = int(1.2 * SR); t = np.arange(n) / SR
boom = np.sin(TAU * np.cumsum(90 - 50 * np.clip(t / 0.5, 0, 1)) / SR) * np.exp(-t / 0.35)
crack = rng.normal(0, 1, n) * np.exp(-t / 0.06)
add(boom, LAND / FPS, 1.0); add(lp(crack, 0.35), LAND / FPS, 0.5)
for i in range(18):
    n = int(0.6 * SR); t = np.arange(n) / SR; fq = rng.uniform(1800, 4200)
    add(np.sin(TAU * fq * t) * np.exp(-t / 0.15), LAND / FPS + rng.uniform(0, 0.5), 0.08)
for k, fq in enumerate((523.25, 659.25, 783.99, 1046.5)):
    n = int(0.5 * SR); t = np.arange(n) / SR
    add((np.sin(TAU * fq * t) + 0.3 * np.sin(TAU * 2 * fq * t)) * env(n, 0.01 * SR, 0.18 * SR), LAND / FPS + 0.08 + k * 0.07, 0.18)
# shot 2: soft room tone that CUTS when time stops
t0, t1 = CUT / FPS, FREEZE / FPS; n = int((t1 - t0) * SR)
room = lp(rng.normal(0, 1, n), 0.02) * 0.6; room[:2000] *= np.linspace(0, 1, 2000); room[-400:] *= np.linspace(1, 0, 400)
add(room, t0, 0.35)
# whoosh on the cut
n = int(0.4 * SR); t = np.arange(n) / SR
add(lp(rng.normal(0, 1, n), 0.15) * np.sin(np.pi * t / 0.4) ** 2, CUT / FPS - 0.2, 0.5)
# the time-stop: pitch-drop sweep + sub hit, then a thin high ring in the silence
n = int(1.4 * SR); t = np.arange(n) / SR
sweep = np.sin(TAU * np.cumsum(900 * np.exp(-t * 3.2) + 40) / SR) * np.exp(-t / 0.6)
add(sweep, FREEZE / FPS - 0.12, 0.45); add(boom[:int(0.9 * SR)], FREEZE / FPS, 0.8)
n = int((DARK0 - FREEZE) / FPS * SR); t = np.arange(n) / SR
add(np.sin(TAU * 3100 * t) * 0.02 * np.minimum(1, t * 3), FREEZE / FPS + 0.3)
# darkness: low drone
n = int((NF - DARK0) / FPS * SR); t = np.arange(n) / SR
add((np.sin(TAU * 55 * t) + 0.5 * np.sin(TAU * 82.4 * t)) * np.minimum(1, t / 0.6) * 0.12, DARK0 / FPS)

# voices
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float64) / 32768
va, vb = load('aud/a.mp3'), load('aud/b.mp3')
voice = np.zeros(L)
i = int(0.07 * SR); voice[i:i + len(va)] += va
i = int(VB / FPS * SR); voice[i:i + len(vb)] += vb[:L - i]
# duck SFX under the voice (voice-first rule: narrator always clearly heard)
envv = np.abs(voice); k = int(0.05 * SR); envv = np.convolve(envv, np.ones(k) / k, mode='same')
duck = 1 - 0.55 * np.clip(envv / 0.05, 0, 1)
out = mix * duck * 0.8 + voice * 1.15
out = out[:int(SR * NF / FPS)]
out /= max(1e-9, np.max(np.abs(out))) / 0.95
pcm = (out * 32767).astype(np.int16)
with wave.open('powers3_mix.wav', 'wb') as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())
print('ok', len(pcm) / SR)
