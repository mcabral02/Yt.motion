# Extra free voices for multi-voice In This Town episodes (2026-12-07, studio episode): Chatterbox's built-in default voice
# (NO audio prompt), one constant setting per character. usage: python gen_crew.py crew.txt outdir
# crew.txt lines: "<SPK>|<text>" in story order; SPK D = director (default voice, record speed x1.0),
# G = security (same default voice, ONE constant record-speed drop x0.88 = deeper, slower). Output: outdir/k00.wav ...
import sys, os, subprocess, numpy as np, torch, torchaudio
from chatterbox.tts import ChatterboxTTS
torch.set_num_threads(int(os.environ.get('THREADS', 2)))
txt, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
SPEED = {'D': 1.0, 'G': 0.88}; EXAG, CFG, TEMP = 0.6, 0.45, 0.6
m = ChatterboxTTS.from_pretrained(device='cpu')
for i, l in enumerate([l.strip() for l in open(txt) if l.strip()]):
    spk, text = l.split('|', 1); raw = f'{out}/r{i:02d}.wav'; o = f'{out}/k{i:02d}.wav'
    if not os.path.exists(raw):
        torch.manual_seed(500 + i); w = m.generate(text, exaggeration=EXAG, cfg_weight=CFG, temperature=TEMP); torchaudio.save(raw, w, m.sr)
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', raw, '-ac', '1', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    rms = np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2) + 1e-9); g = 20 * np.log10(0.1 / rms)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
                    f'volume={g:.2f}dB,aresample=44100,asetrate={44100*SPEED[spk]:.0f},aresample=48000', '-ac', '1', '-ar', '48000', o], check=True)
    print(i, spk, text, flush=True)
