#!/usr/bin/env python3
"""Render a Powers episode (clean frames, no text) on Kaggle's T4. usage: powers_gpu.py <out dir> <page.html> <ep.js> <"all" | "f,f,f">
Packs page + episode + fonts + sculpt.py (the head is sculpted there: kidhead.json is too big to send). 'all' returns clean.mp4 (crf 10), a list returns jpgs.
Needs KAGGLE_API_TOKEN. KERNEL and MAX_MIN as in gpu_render.py."""
import sys,os,io,re,json,tarfile,base64,subprocess,time,shutil
out,page,ep,frames=sys.argv[1:5]; H=os.path.dirname(os.path.abspath(__file__)); B=os.getcwd()
buf=io.BytesIO(); t=tarfile.open(fileobj=buf,mode='w:xz'); [t.add(f'{B}/{f}',f) for f in (page,ep,'sculpt.py','font')]; t.close()
W=open(os.environ.get('WORKER',H+'/worker.py')).read(); K='/tmp/kaggle_powers'; shutil.rmtree(K,ignore_errors=True); os.makedirs(K)
a=W.index('def web():'); b=W.index("sh('apt-get update",a)
web='''def web():
    tarfile.open(fileobj=io.BytesIO(base64.b64decode('@@PACK@@')), mode='r:xz').extractall(W)
    sh(f'mkdir -p {W}/node_modules/three && curl -sL https://registry.npmjs.org/three/-/three-0.175.0.tgz | tar xz --strip-components=1 -C {W}/node_modules/three')
    sh(f'pip install -q scikit-image; cd {W} && python3 sculpt.py'); sh('pip install -q playwright==1.63.0 && playwright install --with-deps chromium')
'''
c=W.index("open(W + '/one.py'",b)
run='''
from playwright.sync_api import sync_playwright
import sys
FR='@@FRAMES@@'; LOST="(()=>{const c=[...document.querySelectorAll('canvas')].map(c=>c.getContext('webgl2')).find(x=>x);return !c||c.isContextLost()})()"
open(W+'/two.py','w').write("""
import sys,base64,time,subprocess
from playwright.sync_api import sync_playwright
W,O,FR,LOST,part,parts=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4],int(sys.argv[5]),int(sys.argv[6])
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--no-sandbox','--ignore-gpu-blocklist','--enable-gpu','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--disable-gpu-watchdog'])
    g=b.new_page(viewport={'width':400,'height':400}); g.set_default_timeout(600000); g.on('pageerror',lambda e:print('PAGEERR',e,flush=True))
    def load():
        for k in range(12):
            g.goto('about:blank'); g.goto('http://127.0.0.1:8767/@@PAGE@@?w=1080&h=1920'); g.wait_for_function('window.READY===true'); g.evaluate('window.renderFrame(400).length'); time.sleep(1); g.evaluate('window.renderFrame(401).length')
            if not g.evaluate(LOST): print('GPU context ok after',k,flush=True); return
        print('FAIL context',flush=True); sys.exit(4)
    load(); print('GPU',g.evaluate("(()=>{const c=document.createElement('canvas').getContext('webgl2'),e=c.getExtension('WEBGL_debug_renderer_info');return c.getParameter(e.UNMASKED_RENDERER_WEBGL)})()"),flush=True)
    N=g.evaluate('window.NF'); L=list(range(N))[N*part//parts:N*(part+1)//parts] if FR=='all' else [int(x) for x in FR.split(',')][part::parts]; t0=time.time()
    for i,f in enumerate(L):
        d=g.evaluate(f'window.renderFrame({f})')
        if g.evaluate(LOST): print('GPU lost at',f,flush=True); load(); d=g.evaluate(f'window.renderFrame({f})')
        open((W if FR=='all' else O)+f'/f_{f:04d}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        if i%200==5: print('part',part,f,f'{(time.time()-t0)/(i+1):.2f}s/frame',flush=True)
    print('DONE part',part,f'{(time.time()-t0)/len(L):.2f}s/frame',flush=True); b.close()
""")
P=[subprocess.Popen(['python3',W+'/two.py',W,O,FR,LOST,str(i),'2']) for i in range(2)]; print('exit',[p.wait() for p in P],flush=True)
if FR=='all': sh(f'ffmpeg -y -loglevel error -framerate 30 -i {W}/f_%04d.jpg -c:v libx264 -crf 10 -preset medium -pix_fmt yuv420p {O}/clean.mp4',3000)
print('DONE all',round(time.time()-t0),'s')
'''
src=(W[:a]+web+W[b:c]+run).replace('@@PACK@@',base64.b64encode(buf.getvalue()).decode()).replace('@@FRAMES@@',frames).replace('@@PAGE@@',page)
open(K+'/job.py','w').write(src); print('job',len(src)//1024,'KB'); ID=os.environ.get('KERNEL','mateocabral/curio-powers')
json.dump({"id":ID,"title":ID.split('/')[1],"code_file":"job.py","language":"python","kernel_type":"script","is_private":True,"enable_gpu":True,"enable_internet":True,"dataset_sources":[],"competition_sources":[],"kernel_sources":[]},open(K+'/kernel-metadata.json','w'))
sh=lambda c:subprocess.run(c,shell=True,capture_output=True,text=True).stdout.strip()
print(sh(f'kaggle kernels push -p {K} 2>&1 | tail -1'),flush=True); t0=time.time(); time.sleep(30)
while True:
    s=sh(f'kaggle kernels status {ID} 2>&1 | tail -1')
    if re.search('COMPLETE|ERROR|CANCEL',s): break
    if time.time()-t0>60*float(os.environ.get('MAX_MIN',60)): print('TIMEOUT',s); sys.exit(3)
    time.sleep(12)
shutil.rmtree(out,ignore_errors=True); os.makedirs(out); sh(f'kaggle kernels output {ID} -p {out}')
for f in os.listdir(out):
    if f.endswith('.log'):
        for l in ''.join(x.get('data','') for x in json.load(open(f'{out}/{f}'))).splitlines():
            if re.search('GPU|PAGEERR|DONE|FAIL|s/frame|exit|rror',l): print(l[:240])
print(s,f'{(time.time()-t0)/60:.1f} min',flush=True)
