#!/usr/bin/env python3
"""Render the three.js kit on Kaggle's free GPU (T4) instead of the cloud CPUs. ~30x faster, so 1080x1920 with AO is affordable.
usage: gpu_render.py <out dir> <job> [<job> ...]      job = JSON: {"ep":"world_x.js","w":270,"h":480,"times":[..],"name":"x"}  (stills)
                                                         or {"ep":"world_x.js","w":1080,"h":1920,"ex":"&msaa=4","name":"x"}    (whole video, no sound)
Reads the kit + episodes from /root/blox (only the .js files the job imports), packs them in a PRIVATE kernel (mateocabral/curio-render), waits, downloads.
Needs KAGGLE_API_TOKEN (see the nightly task prompt; never write it to a file in the repo)."""
import sys, os, io, re, json, tarfile, base64, subprocess, time, shutil
out, jobs = sys.argv[1], [json.loads(j) for j in sys.argv[2:]]
B, seen = '/root/blox', set()
def need(f):
    if f in seen or not os.path.exists(f'{B}/{f}'): return
    seen.add(f); [need(m) for m in re.findall(r"from '\./([\w.]+)'", open(f'{B}/{f}').read())]
for j in jobs: need(j['ep'])
buf = io.BytesIO(); t = tarfile.open(fileobj=buf, mode='w:xz'); [t.add(f'{B}/{f}', f) for f in sorted(seen) + ['page.html']]; t.close()
here = os.path.dirname(os.path.abspath(__file__)); K = '/tmp/kaggle_render'; shutil.rmtree(K, ignore_errors=True); os.makedirs(K)
open(K + '/job.py', 'w').write(open(here + '/worker.py').read().replace('@@PACK@@', base64.b64encode(buf.getvalue()).decode()).replace('@@JOBS@@', base64.b64encode(json.dumps(jobs).encode()).decode()))
ID = os.environ.get('KERNEL', 'mateocabral/curio-render')
json.dump({"id": ID, "title": ID.split('/')[1], "code_file": "job.py", "language": "python", "kernel_type": "script", "is_private": True, "enable_gpu": True, "enable_internet": True, "dataset_sources": [], "competition_sources": [], "kernel_sources": []}, open(K + '/kernel-metadata.json', 'w'))
sh = lambda c: subprocess.run(c, shell=True, capture_output=True, text=True).stdout.strip()
print(sorted(seen), sh(f'kaggle kernels push -p {K} 2>&1 | tail -1'), flush=True); t0 = time.time(); time.sleep(30)
while True:
    s = sh(f'kaggle kernels status {ID} 2>&1 | tail -1')
    if re.search('COMPLETE|ERROR|CANCEL', s): break
    if time.time() - t0 > 60 * float(os.environ.get('MAX_MIN', 75)): print('TIMEOUT', s); sys.exit(3)
    time.sleep(15)
shutil.rmtree(out, ignore_errors=True); os.makedirs(out); sh(f'kaggle kernels output {ID} -p {out}')
for f in os.listdir(out):
    if f.endswith('.log'):
        for l in ''.join(x.get('data', '') for x in json.load(open(f'{out}/{f}'))).splitlines():
            if len(l) < 400 and re.search('GPU|OVERLAP|PAGEERR|LOG |DONE|FAIL|s/frame', l): print(l[:260])
print(s, f'{(time.time() - t0) / 60:.1f} min', flush=True)
