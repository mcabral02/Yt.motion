import sys, glob, re, difflib
from faster_whisper import WhisperModel
d, txt = sys.argv[1], sys.argv[2]
lines = [l.strip() for l in open(txt) if l.strip()]
m = WhisperModel('base.en', device='cpu', compute_type='int8')
norm = lambda s: re.sub(r'[^a-z ]', '', s.lower()).split()
bad = 0
for i, l in enumerate(lines):
    import subprocess, numpy as np; aud = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{d}/s{i:02d}.wav', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); segs, _ = m.transcribe(aud); h = ' '.join(s.text for s in segs)
    r = difflib.SequenceMatcher(None, norm(l), norm(h)).ratio()
    if r < 0.8: bad += 1; print(f'{i:02d} {r:.2f} | {l} | {h}')
print('checked', len(lines), 'low', bad)
