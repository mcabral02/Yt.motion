# fake timings from script.txt (3.3 words/s) so the stills sheets can be made on the GPU while the voice is still generating: fake_timing.py script.txt out.js
import sys, json
t, S, W = 0, [], []
for l in [x.strip() for x in open(sys.argv[1]) if x.strip()]:
    a = t
    for w in l.split(): d = 0.12 + 0.036 * len(w); W.append({'w': w, 's': round(t, 3), 'e': round(t + d, 3)}); t += d + (0.18 if w[-1] in '.?!' else 0)
    S.append([round(a, 3), round(t, 3)]); t += 0.3
open(sys.argv[2], 'w').write(f'export const SENT = {json.dumps(S)};\nexport const WORDS = {json.dumps(W)};\nexport const VDUR = {t:.3f};\n'); print(t)
