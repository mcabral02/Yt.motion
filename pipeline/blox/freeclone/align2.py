# exact sentence spans from the concat list + per-sentence whisper word timings (falls back to length-proportional)
# usage: python3 align2.py voicedir script.txt out_timing.js
import sys, json, re, subprocess, numpy as np
from faster_whisper import WhisperModel
d, txt, out = sys.argv[1:4]
lines = [l.strip() for l in open(txt) if l.strip()]
files = [l.split("'")[1] for l in open(f'{d}/list.txt')]
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
m = WhisperModel('base.en', device='cpu', compute_type='int8')
t, si, sent, words = 0.0, 0, [], []
for f in files:
    L = dur(f)
    if f.split('/')[-1].startswith('s'):
        line = lines[si]; ws = line.split()
        aud = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
        segs, _ = m.transcribe(aud, word_timestamps=True, initial_prompt=line)
        ww = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
        res = []
        if len(ww) == len(ws): res = [(ws[i], ww[i][1], ww[i][2]) for i in range(len(ws))]
        else:
            tot = sum(len(w) + 2 for w in ws); c = 0.0
            for w in ws: a = c / tot * L; c += len(w) + 2; res.append((w, a, c / tot * L))
        for w, a, b in res: words.append({'w': w, 's': round(t + a, 3), 'e': round(t + min(b, L), 3)})
        sent.append([round(t, 3), round(t + L, 3)]); si += 1
    t += L
open(out, 'w').write(f'export const SENT = {json.dumps(sent)};\nexport const WORDS = {json.dumps(words)};\nexport const VDUR = {t:.3f};\n')
print('sentences', len(sent), 'words', len(words), 'dur', round(t, 2))
