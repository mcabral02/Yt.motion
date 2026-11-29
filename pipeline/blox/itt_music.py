"""In This Town music bed: "Numbers" by Temporex under EVERY In This Town episode (user rule 2026-11-23).
The user supplied the file; it lives ONLY in the PRIVATE repo mcabral02/Yt.motion at assets/music/numbers_temporex.mp3."""
import os, subprocess
import numpy as np

CANDIDATES = [os.environ.get('ITT_MUSIC', ''), '/home/claude/yt.motion/assets/music/numbers_temporex.mp3', os.path.expanduser('~/Yt.motion/assets/music/numbers_temporex.mp3'), 'numbers_temporex.mp3']
BED_DB = -11.0

def find():
    for p in CANDIDATES:
        if p and os.path.exists(p): return p
    raise SystemExit('[itt_music] "Numbers" by Temporex is missing: clone the private repo Yt.motion (assets/music/numbers_temporex.mp3).')

def itt_music(dur, sr=48000, start=0.0, fade_in=0.4, fade_out=1.2):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(start), '-i', find(), '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    song = np.frombuffer(raw, np.float32).astype(np.float64)
    n = int(dur * sr); reps = int(np.ceil(n / len(song)))
    if reps > 1:
        xf = int(0.5 * sr); out = song.copy()
        for _ in range(reps - 1):
            ramp = np.linspace(0, 1, xf); out[-xf:] = out[-xf:] * (1 - ramp) + song[:xf] * ramp; out = np.concatenate([out, song[xf:]])
        song = out
    song = song[:n] / (np.abs(song[:n]).max() + 1e-9) * 10 ** (BED_DB / 20)
    t = np.arange(n) / sr
    return song * np.clip(t / fade_in, 0, 1) * np.clip((dur - t) / fade_out, 0, 1)
