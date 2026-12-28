# like align2.py, but numbers are heard as words ("one dollar", not "$1") and a sentence whose word count differs is matched word by word instead of spread evenly
# usage: python3 align3.py voicedir script.txt out_timing.js
import sys, json, re, subprocess, difflib, numpy as np
from faster_whisper import WhisperModel
d, txt, out = sys.argv[1:4]; lines = [l.strip() for l in open(txt) if l.strip()]; files = [l.split("'")[1] for l in open(f'{d}/list.txt')]
load = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
m = WhisperModel('small.en', device='cpu', compute_type='int8'); tk = m.hf_tokenizer; sup = [-1] + [i for t, i in tk.get_vocab().items() if any(c in '0123456789$%£' for c in t)]
norm = lambda w: re.sub(r"[^a-z']", '', w.lower()); t = 0.0; si = 0; sent, words = [], []
for f in files:
    a = load(f); L = len(a) / 16000
    if f.split('/')[-1].startswith('s'):
        ws = lines[si].split(); segs, _ = m.transcribe(a, word_timestamps=True, initial_prompt=lines[si], suppress_tokens=sup); ww = [(norm(w.word), w.start, w.end) for s in segs for w in s.words]
        A = [norm(w) for w in ws]; B = [w[0] for w in ww]; T = [None] * len(ws)
        for i, j, n in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
            for k in range(n): T[i + k] = (ww[j + k][1], ww[j + k][2])
        miss = sum(x is None for x in T); i = 0
        while i < len(T):
            if T[i] is None:
                j = i
                while j < len(T) and T[j] is None: j += 1
                a0 = T[i - 1][1] if i else 0.0; b0 = T[j][0] if j < len(T) else L; c = sum(len(w) + 2 for w in ws[i:j]); q = a0
                for k in range(i, j): e = q + (len(ws[k]) + 2) / c * (b0 - a0); T[k] = (q, e); q = e
                i = j
            else: i += 1
        if miss: print(f'{si:02d} {miss} guessed | {" ".join(ws)} | {" ".join(B)}')
        for w, (s, e) in zip(ws, T): words.append({'w': w, 's': round(t + s, 3), 'e': round(t + min(e, L), 3)})
        sent.append([round(t, 3), round(t + L, 3)]); si += 1
    t += L
open(out, 'w').write(f'export const SENT = {json.dumps(sent)};\nexport const WORDS = {json.dumps(words)};\nexport const VDUR = {t:.3f};\n'); print('sentences', len(sent), 'words', len(words), 'dur', round(t, 2))
