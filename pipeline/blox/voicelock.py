"""Curio.Create VOICE LOCK (repo copy of project doc pipeline/voicelock.py): fingerprint() used by freeclone/gen_voice.py.
See the project doc for the full ElevenLabs take-picking tool."""
import subprocess
import numpy as np
from scipy.signal import find_peaks

def load(f, sr=16000):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64), sr

def f0(x, sr, fr=0.04):
    n = int(sr * fr); out = []
    for i in range(0, len(x) - n, n // 2):
        w = x[i:i + n] * np.hanning(n)
        if np.sqrt(np.mean(w ** 2)) < 0.02: continue
        ac = np.correlate(w, w, 'full')[n - 1:]; lo, hi = int(sr / 400), int(sr / 70)
        k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] > 0.35 * ac[0]: out.append(sr / k)
    return np.array(out)

def fingerprint(f):
    x, sr = load(f); p = f0(x, sr)
    S = np.abs(np.fft.rfft(x[: len(x) // 2048 * 2048].reshape(-1, 2048) * np.hanning(2048), axis=1)); fr = np.fft.rfftfreq(2048, 1 / sr)
    e = S.sum(1); keep = e > np.percentile(e, 40); cen = float((S[keep] * fr).sum() / S[keep].sum())
    env = np.convolve(np.abs(x), np.ones(400) / 400, 'same')[::160]; pk, _ = find_peaks(env, distance=12, prominence=env.max() * 0.08)
    return {'pitch': round(float(np.median(p)) if len(p) else 0.0, 1), 'centroid': round(cen), 'rate': round(len(pk) / (len(x) / sr), 2), 'dur': round(len(x) / sr, 2)}

if __name__ == '__main__':
    import sys
    for f in sys.argv[1:]: print(f, fingerprint(f))
