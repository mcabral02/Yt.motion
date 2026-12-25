# free ITT clone v2 (2026-11-30): ONE locked voice for the whole episode.
# usage: python gen_voice.py script.txt outdir [long-gap line indexes, comma separated]
#
# Why v2 (user 2026-11-30: "every scene it changes pitch and it's not the same voice anymore"). v1 did three things that each
# made every sentence sound like a different person:
#   1. exaggeration jumped 0.55 -> 0.85 on lines with "!" or CAPS (Chatterbox gets higher AND changes colour when it's raised);
#   2. each sentence was cloned from scratch with its own random seed at temperature 0.8;
#   3. each sentence got its OWN record-speed (asetrate) "correction" of up to +-2.5 semitones, from a noisy pitch guess on
#      one short sentence. Shifting the record speed moves the formants too, so one line sounded chipmunk, the next deep.
# v2: same settings for every line (exaggeration 0.5, temperature 0.6, voice conditioned ONCE from the reference narrator,
# so the same timbre embedding paints every line), takes more than MAX_ST off the locked pitch are
# regenerated instead of corrected (a separate ChatterboxVC pass was tried: same decoder, no gain, and the 2nd model OOMs 8 GB), ONE constant sped-up-record lift for the whole file, and every line levelled to the same loudness.
# Note: never 'fix' pitch per sentence from voicelock.fingerprint: that autocorrelation pitch is noisy on one short sentence
# (octave slips: 122 Hz vs 232 Hz inside ONE continuous take), and v1 turned that noise into per-line record-speed jumps.
# REF: a clean (music-free) ITT voice clip (assets/voice/itt_ref2.wav -> ~/vc/ref2.wav).
import sys, os, subprocess, numpy as np, torch, torchaudio
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from voicelock import fingerprint
from chatterbox.tts import ChatterboxTTS
torch.set_num_threads(int(os.environ.get('THREADS', 2)))
txt, out = sys.argv[1], sys.argv[2]
LONG = {int(x) for x in sys.argv[3].split(',')} if len(sys.argv) > 3 and sys.argv[3] else set()
REF = os.environ.get('ITT_REF', '/home/claude/vc/ref2.wav')
SPEED = 1.093            # the sped-up-record lift, identical for every line (never per line)
EXAG, CFG, TEMP = 0.5, 0.4, 0.6
MAX_ST, TAKES = 1.0, 4   # a take further than 1 semitone from the episode's voice is regenerated
m = ChatterboxTTS.from_pretrained(device='cpu')
m.prepare_conditionals(REF, exaggeration=EXAG)            # condition ONCE: every line starts from the same voice
lines = [l.strip() for l in open(txt) if l.strip()]
os.makedirs(out, exist_ok=True)
RAW = float(os.environ.get('ITT_RAW', 0)) or fingerprint(REF)['pitch']   # locked pitch = the reference narrator's own
print('locked raw pitch', RAW, flush=True)

GAIN = {}
# 2026-12-24: takes are judged with pyin (median pitch). The old autocorrelation guess called 209 Hz '-0.6 st' and 159 Hz '-1.3 st'.
def pyin(f):
    import librosa
    p, _, _ = librosa.pyin(load(f, 16000), fmin=80, fmax=400, sr=16000); return float(np.nanmedian(p))
def take(i, k, l):
    f = f'{out}/c{i:02d}_{k}.wav'
    if not os.path.exists(f):
        torch.manual_seed(1000 + 100 * i + k + int(os.environ.get('SEED_OFF', 0)))
        w = m.generate(l, exaggeration=EXAG, cfg_weight=CFG, temperature=TEMP)
        torchaudio.save(f, w, m.sr)
    x = load(f); rms = np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2) + 1e-9); GAIN[f] = 20 * np.log10(0.1 / rms)
    return f

# v2b: lines are spoken in CHUNKS of up to 3 sentences (~220 characters) in one generate call, so the voice flows
# continuously like one take; a chunk is then cut back into sentences at the pauses (whisper word times, silence fallback).
from faster_whisper import WhisperModel
wm = WhisperModel('base.en', device='cpu', compute_type='int8')
MAXC = int(os.environ.get('CHUNK_CHARS', 220))
chunks, cur = [], []
for i, l in enumerate(lines):
    if cur and (len(' '.join(lines[j] for j in cur + [i])) > MAXC or len(cur) == 3 or i in LONG): chunks.append(cur); cur = []
    cur.append(i)
chunks.append(cur)

def load(f, sr=24000):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)

def cuts(f, idx):
    """sample times (s) where the chunk passes from one sentence to the next"""
    if len(idx) == 1: return []
    x = load(f, 16000); words = [len(lines[j].split()) for j in idx]
    segs, _ = wm.transcribe(x, word_timestamps=True, initial_prompt=' '.join(lines[j] for j in idx))
    ww = [(w.start, w.end) for s_ in segs for w in s_.words]
    env = np.convolve(np.abs(x), np.ones(320) / 320, 'same')
    def quiet(a, b):                       # quietest 10 ms point between a and b
        ia = min(max(int(a * 16000), 0), len(env) - 2); ib = min(max(int(b * 16000), ia + 1), len(env)); return (ia + int(np.argmin(env[ia:ib]))) / 16000
    out, c = [], 0
    for k in range(len(idx) - 1):
        c += words[k]
        if len(ww) == sum(words): out.append(quiet(ww[c - 1][1], ww[c][0]))
        else:                              # fallback: quietest point near the length-proportional guess
            g = len(x) / 16000 * sum(len(lines[j]) for j in idx[:k + 1]) / sum(len(lines[j]) for j in idx)
            out.append(quiet(max(0.3, g - 0.6), max(0.5, g + 0.6)))
    return out

parts = [None] * len(lines)
for ci, idx in enumerate(chunks):
    text = ' '.join(lines[j] for j in idx); best = None
    for k in range(TAKES):
        f = take(ci, k, text)
        fp = {'pitch': pyin(f), 'dur': len(load(f)) / 24000}; st = 12 * np.log2(max(fp['pitch'], 1) / RAW)
        dur_ok = 0.25 * len(text.split()) < fp['dur'] < 1.0 + len(text) * 0.11      # catch runaway / swallowed takes
        score = abs(st) + (0 if dur_ok else 10)
        if best is None or score < best[0]: best = (score, f, st)
        if abs(st) <= MAX_ST and dur_ok: break
    score, f, st = best
    bounds = [0.0] + cuts(f, idx) + [None]
    for n, j in enumerate(idx):
        o = f'{out}/s{j:02d}.wav'; seg = ['-ss', f'{bounds[n]:.3f}'] + (['-to', f'{bounds[n + 1]:.3f}'] if bounds[n + 1] else [])
        # trim silence, level the chunk to one loudness, then the SAME record lift for every line
        subprocess.run(['ffmpeg', '-y', '-v', 'error'] + seg + ['-i', f, '-af',
                        'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
                        f'volume={GAIN.get(f, 0):.2f}dB,aresample=44100,asetrate={44100*SPEED:.0f},aresample=48000', '-ac', '1', '-ar', '48000', o], check=True)
        parts[j] = o
    print(ci, idx, f'take {f[-5]} st {st:+.2f} score {score:.2f}', text[:60], flush=True)
lst = open(f'{out}/list.txt', 'w'); sil = {}
for i, (p, l) in enumerate(zip(parts, lines)):
    lst.write(f"file '{os.path.abspath(p)}'\n")
    gap = 0.55 if l.endswith('...') or l.endswith('?') else 0.3
    if i in LONG: gap = float(os.environ.get('LONG_GAP', 0.7))
    g = f'{out}/gap{int(gap*100)}.wav'
    if g not in sil: subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', str(gap), g], check=True); sil[g] = 1
    lst.write(f"file '{os.path.abspath(g)}'\n")
lst.close()
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{out}/list.txt', '-ac', '1', '-ar', '48000', f'{out}/voice.wav'], check=True)
print('VOICE', fingerprint(f'{out}/voice.wav'), '| chunks', chunks)
