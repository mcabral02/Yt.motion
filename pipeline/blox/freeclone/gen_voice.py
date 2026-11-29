# free ITT clone (Chatterbox zero-shot from the ITT voice of the laughing episode) + voice lock per sentence
# usage: python gen_voice.py script.txt outdir [long-gap line indexes, comma separated]
# REF: a clean (music-free) ITT voice clip; make it with ref.sh from the laughing episode (21_itt_silent_laugh_v3.mp4) if missing.
import sys, os, subprocess, numpy as np, torch, torchaudio
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from voicelock import fingerprint
from chatterbox.tts import ChatterboxTTS
torch.set_num_threads(2)
txt, out = sys.argv[1], sys.argv[2]
LONG = {int(x) for x in sys.argv[3].split(',')} if len(sys.argv) > 3 and sys.argv[3] else set()
REF, RAW, SPEED = os.environ.get('ITT_REF', '/home/claude/vc/ref2.wav'), float(os.environ.get('ITT_RAW', 190.5)), 1.093
m = ChatterboxTTS.from_pretrained(device='cpu')
lines = [l.strip() for l in open(txt) if l.strip()]
os.makedirs(out, exist_ok=True); parts = []
for i, l in enumerate(lines):
    best = None
    for k in range(2):
        f = f'{out}/l{i:02d}_{k}.wav'
        if not os.path.exists(f):
            torch.manual_seed(100 * i + k + int(os.environ.get("SEED_OFF", 0)))
            ex = 0.85 if l.isupper() or '!' in l else 0.55
            w = m.generate(l, audio_prompt_path=REF, exaggeration=ex, cfg_weight=0.4)
            torchaudio.save(f, w, m.sr)
        fp = fingerprint(f); st = 12 * np.log2(max(fp['pitch'], 1) / RAW)
        dur_ok = fp['dur'] < 1.0 + len(l) * 0.11
        score = abs(st) + (0 if dur_ok else 10)
        if best is None or score < best[0]: best = (score, f, st)
        if abs(st) < 2.5 and dur_ok: break
    score, f, st = best
    st = max(-2.5, min(2.5, st))
    sp = SPEED * 2 ** (-st / 12)
    o = f'{out}/s{i:02d}.wav'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f, '-af', f'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=44100,asetrate={44100*sp:.0f},aresample=48000', '-ac', '1', o], check=True)
    parts.append(o); print(i, f'pick st {st:+.2f} score {score:.2f}', l[:50], flush=True)
lst = open(f'{out}/list.txt', 'w'); sil = {}
for i, (p, l) in enumerate(zip(parts, lines)):
    lst.write(f"file '{os.path.abspath(p)}'\n")
    gap = 0.55 if l.endswith('...') or l.endswith('?') else 0.3
    if i in LONG: gap = 0.7
    g = f'{out}/gap{int(gap*100)}.wav'
    if g not in sil: subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', str(gap), g], check=True); sil[g] = 1
    lst.write(f"file '{os.path.abspath(g)}'\n")
lst.close()
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{out}/list.txt', '-ac', '1', '-ar', '48000', f'{out}/voice.wav'], check=True)
print('VOICE', fingerprint(f'{out}/voice.wav'))
