# insert silent gaps for the REAL huss sound after given lines, concat, align, then add HT + HUSS caption words
import subprocess, os, json, re, sys
GAPS = {0: 1.3, 9: 1.3, 11: 3.75, 16: 1.35}
src, dst = '/root/ep/v1', '/root/ep/v2'; os.makedirs(dst, exist_ok=True)
files = [l.split("'")[1] for l in open(f'{src}/list.txt') if "'" in l]
files = [f if f.startswith('/') else os.path.join(os.path.dirname(src) if not os.path.exists(os.path.join(src, os.path.basename(f))) else src, os.path.basename(f)) for f in files]
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
sr = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=sample_rate', '-of', 'csv=p=0', files[0]], capture_output=True, text=True).stdout.strip()
out, t, si, HT = [], 0.0, 0, []
for f in files:
    out.append(f); L = dur(f); t += L
    if os.path.basename(f).startswith('s'):
        if si in GAPS:
            g = f'{dst}/h{si:02d}.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'anullsrc=r={sr}:cl=mono', '-t', str(GAPS[si]), g])
            out.append(g); HT.append([round(t, 3), round(t + GAPS[si], 3)]); t += GAPS[si]
        si += 1
open(f'{dst}/list.txt', 'w').write(''.join(f"file '{f}'\n" for f in out))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{dst}/list.txt', '-c:a', 'pcm_s16le', f'{dst}/voice.wav'], check=True)
subprocess.run([sys.executable, '/root/blox/freeclone/align2.py', dst, '/root/ep/flip.txt', '/root/blox/flip_timing.js'], check=True)
js = open('/root/blox/flip_timing.js').read()
words = json.loads(re.search(r'WORDS = (\[.*?\]);', js, re.S).group(1))
for k, (a, b) in enumerate(HT):
    reps = [0, 1.2, 2.4] if k == 2 else [0]
    for r in reps:
        for j in range(3): words.append({'w': 'HUSS', 's': round(a + r + 0.04 + 0.34 * j, 3), 'e': round(a + r + 0.34 * (j + 1), 3)})
words.sort(key=lambda w: w['s'])
js = re.sub(r'WORDS = (\[.*?\]);', 'WORDS = ' + json.dumps(words) + ';', js, flags=re.S) + f'export const HT = {json.dumps(HT)};\n'
open('/root/blox/flip_timing.js', 'w').write(js); print('HT', HT)
