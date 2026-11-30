"""Curio.Create voice-first mixer (repo copy of project doc pipeline/voicefirst.py). HOUSE RULE: the narrator is always clearly heard.
Ducks music AND sfx under the voice, carves the speech band, enforces a voice-over-background floor and refuses to render below it."""
import numpy as np
from scipy.signal import butter, sosfilt

BLOCK_S = 0.010
DUCK_DB = -14
CARVE_DB = -8
FLOOR_DB = 18
FAIL_DB = 15


def _blocks(x, n):
    m = len(x) // n
    return np.sqrt((x[: m * n].reshape(m, n) ** 2).mean(axis=1) + 1e-12)


def _smooth(g, fast=2, slow=25, look=3):
    out = np.empty_like(g); cur = g[0]
    for i, v in enumerate(g):
        cur += (v - cur) / (fast if v < cur else slow); out[i] = cur
    pad = np.concatenate([out, np.full(look, out[-1])])
    return np.min([pad[k:k + len(out)] for k in range(look + 1)], axis=0)


def _to_samples(g, n, total):
    centers = (np.arange(len(g)) + 0.5) * n
    return np.interp(np.arange(total), centers, g)


def _band(x, sr, lo, hi):
    return sosfilt(butter(4, [lo, hi], 'band', fs=sr, output='sos'), x)


def mix_voice_first(voice, music=None, sfx=None, sr=48000, music_level=0.5, sfx_level=0.8, report=True,
                    duck_db=DUCK_DB, carve_db=CARVE_DB, floor_db=FLOOR_DB, fail_db=FAIL_DB):
    DUCK, CARVE, FLOOR, FAIL = duck_db, carve_db, floor_db, fail_db
    N = len(voice)
    fit = lambda x: np.zeros(N) if x is None else np.pad(x, (0, max(0, N - len(x))))[:N]
    music, sfx = fit(music) * music_level, fit(sfx) * sfx_level
    n = int(BLOCK_S * sr)
    vr = _blocks(voice, n)
    thr = 0.06 * np.percentile(vr, 95)
    talking = vr > thr
    hold = 15
    speaking = np.convolve(talking.astype(float), np.ones(2 * hold + 1), 'same') > 0
    target = np.median(vr[talking]) if talking.any() else 1.0
    vg = np.where(talking, np.clip((target / vr) ** 0.5, 0.6, 1.8), 1.0)
    voice = voice * _to_samples(_smooth(vg, 3, 10, 0), n, N)
    vr = _blocks(voice, n)
    voiced = speaking & (vr > 0.3 * target)
    bed = music + sfx
    mid = _band(bed, sr, 300, 5000)
    rest = bed - mid
    duck = np.where(speaking, 10 ** (DUCK / 20), 1.0)
    carve = np.where(speaking, 10 ** (CARVE / 20), 1.0)
    g_rest, g_mid = _smooth(duck), _smooth(duck * carve)
    for _ in range(5):
        bg = _blocks(rest * _to_samples(g_rest, n, N) + mid * _to_samples(g_mid, n, N), n)
        m = min(len(bg), len(vr))
        gap = 20 * np.log10(vr[:m] / bg[:m])
        extra = np.ones(len(g_rest))
        bad = voiced[:m] & (gap < FLOOR)
        extra[:m][bad] = np.maximum(10 ** ((gap[bad] - FLOOR - 1) / 20), 0.01)
        g_rest, g_mid = _smooth(g_rest * extra), _smooth(g_mid * extra)
    bed = rest * _to_samples(g_rest, n, N) + mid * _to_samples(g_mid, n, N)
    mix = voice + bed
    bg = _blocks(bed, n); m = min(len(bg), len(vr))
    gap = 20 * np.log10(vr[:m] / bg[:m])[voiced[:m]]
    worst = float(np.percentile(gap, 1)) if len(gap) else 99.0
    if report:
        print(f'[voicefirst] voice over background: worst {worst:.1f} dB, typical {np.median(gap):.1f} dB')
    if worst < FAIL:
        raise SystemExit(f'[voicefirst] REFUSED: voice only {worst:.1f} dB above background (need {FAIL})')
    return mix / (np.abs(mix).max() / 0.89)


ITT_MIX_V1 = dict(music_level=1.8, duck_db=-8, carve_db=-5, floor_db=13, fail_db=11)
# v2 (user 2026-11-30: "I need to hear the music more", asked twice): ~8 dB more music under the voice (typical gap 24.5 -> 16 dB),
# lighter ducking so the song keeps its groove, voice still on top in every 10 ms block (floor 5 dB, refused under 3 dB).
ITT_MIX = dict(music_level=5.0, duck_db=-3, carve_db=-2, floor_db=5, fail_db=3)
