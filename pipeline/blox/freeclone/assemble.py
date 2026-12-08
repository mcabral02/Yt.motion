# Merge narrator lines (gen_voice.py dir, s00..) and crew lines (gen_crew.py dir, k00..) into ONE episode voice in story order.
# usage: python assemble.py lines.txt narrdir crewdir outdir  -> outdir/s00.wav.., list.txt, voice.wav (align2.py reads it as usual)
import sys, os, shutil, subprocess
lf, nd, cd, out = sys.argv[1:5]; os.makedirs(out, exist_ok=True)
ls = [l.strip() for l in open(lf) if l.strip()]; ni = ci = 0; lst = open(f'{out}/list.txt', 'w'); sil = {}
for i, l in enumerate(ls):
    spk, text = l.split('|', 1)
    src = f'{nd}/s{ni:02d}.wav' if spk == 'N' else f'{cd}/k{ci:02d}.wav'
    if spk == 'N': ni += 1
    else: ci += 1
    shutil.copy(src, f'{out}/s{i:02d}.wav'); lst.write(f"file '{os.path.abspath(out)}/s{i:02d}.wav'\n")
    nxt = ls[i + 1].split('|')[0] if i + 1 < len(ls) else 'N'
    gap = 0.55 if text.endswith('...') or text.endswith('?') else 0.3
    if nxt != spk: gap = max(gap, 0.4)          # small breath when the speaker changes
    g = f'{out}/gap{int(gap*100)}.wav'
    if g not in sil: subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', str(gap), g], check=True); sil[g] = 1
    lst.write(f"file '{os.path.abspath(g)}'\n")
lst.close()
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{out}/list.txt', '-ac', '1', '-ar', '48000', f'{out}/voice.wav'], check=True)
print('VOICE done', out)
