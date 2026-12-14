# concat k00..kNN (crew voice) with gaps -> voice.wav, SENT from durations, WORDS from faster-whisper word timestamps
import sys, glob, json, subprocess, numpy as np, soundfile as sf
d, out = sys.argv[1], sys.argv[2]; SR = 48000; GAP = 0.32
fs = sorted(glob.glob(f'{d}/k*.wav')); parts = []; SENT = []; t = 0.0
for f in fs:
    x, sr = sf.read(f, dtype='float32'); assert sr == SR
    SENT.append([round(t, 3), round(t + len(x) / SR, 3)]); parts += [x, np.zeros(int(GAP * SR), np.float32)]; t += len(x) / SR + GAP
v = np.concatenate(parts); sf.write(f'{d}/voice.wav', v, SR)
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8')
a, _ = sf.read(f'{d}/voice.wav', dtype='float32'); import scipy.signal as ss; a16 = ss.resample_poly(a, 1, 3).astype('float32')
segs, _ = m.transcribe(a16, word_timestamps=True, language='en')
W = [{'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)} for s in segs for w in s.words]
print(' '.join(w['w'] for w in W))
open(out, 'w').write(f'export const SENT = {json.dumps(SENT)};\nexport const WORDS = {json.dumps(W)};\nexport const VDUR = {round(t - GAP, 3)};\n')
print('VDUR', t - GAP, [round(b - a, 1) for a, b in SENT])
