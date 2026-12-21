# runs inside the Kaggle kernel (filled in by gpu_render.py): NVIDIA user-space Vulkan libs matching the driver -> Chromium on the T4 -> frames -> ffmpeg
import subprocess, os, io, json, tarfile, base64, time, threading
def sh(c, to=900):
    r = subprocess.run(c, shell=True, capture_output=True, text=True, timeout=to)
    if r.returncode: print('FAIL?', c[:120], r.stdout[-400:], r.stderr[-600:], flush=True)
    return r.stdout
W, O, t0 = '/tmp/w', '/kaggle/working', time.time(); os.makedirs(W, exist_ok=True)
def gl():
    v = sh('nvidia-smi --query-gpu=driver_version --format=csv,noheader | head -1').strip(); L = '/usr/lib/x86_64-linux-gnu'
    sh(f'cd {W} && wget -q -O nv.run https://us.download.nvidia.com/tesla/{v}/NVIDIA-Linux-x86_64-{v}.run && sh nv.run --extract-only --target nv > /dev/null')
    sh(f'''cd {W}/nv && for f in libGLX_nvidia libEGL_nvidia libnvidia-glcore libnvidia-eglcore libnvidia-glsi libnvidia-glvkspirv libnvidia-gpucomp libnvidia-tls libnvidia-rtcore libGLESv2_nvidia libGLESv1_CM_nvidia; do [ -e {L}/$f.so.{v} ] || cp $f.so.{v} {L}/ ; done
cd {L}; ln -sf libGLX_nvidia.so.{v} libGLX_nvidia.so.0; ln -sf libEGL_nvidia.so.{v} libEGL_nvidia.so.0; ln -sf libGLESv2_nvidia.so.{v} libGLESv2_nvidia.so.2; ldconfig 2>/dev/null
mkdir -p /usr/share/vulkan/icd.d /usr/share/glvnd/egl_vendor.d; cp {W}/nv/nvidia_icd.json /usr/share/vulkan/icd.d/; cp {W}/nv/10_nvidia.json /usr/share/glvnd/egl_vendor.d/''')
    print('GPU vulkan:', sh('vulkaninfo --summary 2>&1 | grep deviceName').split('\n'), flush=True)
def web():
    tarfile.open(fileobj=io.BytesIO(base64.b64decode('@@PACK@@')), mode='r:xz').extractall(W)
    for n, v in (('three', '0.187.0'), ('@fontsource/nunito', '5.3.1'), ('@fontsource/inter', '')):
        v = v or json.loads(sh(f'curl -s https://registry.npmjs.org/{n}/latest'))['version']; b = n.split('/')[-1]
        sh(f'mkdir -p {W}/node_modules/{n} && curl -sL https://registry.npmjs.org/{n}/-/{b}-{v}.tgz | tar xz --strip-components=1 -C {W}/node_modules/{n}')
    sh('pip install -q playwright==1.63.0 && playwright install --with-deps chromium')
sh('apt-get update -qq; apt-get install -y -qq libvulkan1 vulkan-tools libegl1 libgl1 libgles2 libxkbcommon0 libsm6 libxi6 libxrender1 libxext6 libx11-6 >/dev/null'); th = [threading.Thread(target=f) for f in (gl, web)]; [x.start() for x in th]; [x.join() for x in th]
subprocess.Popen(['python3', '-m', 'http.server', '8767', '--bind', '127.0.0.1', '--directory', W], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1); print('GPU setup', round(time.time() - t0), 's', flush=True)
open(W + '/one.py', 'w').write('''
import sys, os, json, base64, time, subprocess
from playwright.sync_api import sync_playwright
j = json.loads(sys.argv[1]); O = "/kaggle/working"; warns = set()
with sync_playwright() as p:
    b = p.chromium.launch(channel="chromium", args=["--no-sandbox", "--ignore-gpu-blocklist", "--enable-gpu", "--use-angle=vulkan", "--enable-features=Vulkan", "--disable-vulkan-surface", "--disable-gpu-watchdog"])
    g = b.new_page(viewport={"width": 400, "height": 400}); g.set_default_timeout(600000)
    g.on("pageerror", lambda e: print("PAGEERR", e, flush=True)); g.on("console", lambda m: print("LOG", m.text[:300], flush=True) if (m.type == "error" and "404" not in m.text) or "ontext" in m.text else None)
    # the WebGL context is sometimes lost while the page builds (intermittent on Kaggle, any backend): test a frame, reload until it holds
    LOST = "document.getElementById('gl').getContext('webgl2').isContextLost()"
    def load():
        for k in range(12):
            g.goto("about:blank"); g.goto(f"http://127.0.0.1:8767/page.html?ep={j['ep']}&w={j['w']}&h={j['h']}{j.get('ex','')}"); g.wait_for_function("window.ready===true")
            g.evaluate("window.shot(0.5)"); time.sleep(1.5); g.evaluate("window.shot(1)")
            if not g.evaluate(LOST): print("GPU", j["name"], "context ok after", k, "reloads", flush=True); return
        print("FAIL no stable context", flush=True); sys.exit(4)
    load()
    print("GPU", j["name"], g.evaluate("(()=>{const c=document.createElement('canvas').getContext('webgl2'),e=c.getExtension('WEBGL_debug_renderer_info');return c.getParameter(e.UNMASKED_RENDERER_WEBGL)})()"), flush=True)
    dur, fps = g.evaluate("window.DURATION"), g.evaluate("window.FPS")
    def grab(t):
        d = g.evaluate(f"window.shot({t})")
        if g.evaluate(LOST): print("GPU", j["name"], "lost at", t, flush=True); load(); d = g.evaluate(f"window.shot({t})")
        for w in g.evaluate("window.lastCheck || []"):
            k = w.split(" ", 1)[1]
            if k not in warns: warns.add(k); print("OVERLAP", j["name"], w, flush=True)
        return base64.b64decode(d.split(",")[1])
    if j.get("times"):
        t0 = time.time(); [open(f"{O}/{j['name']}_{i:03d}.jpg", "wb").write(grab(t)) for i, t in enumerate(j["times"])]; print("GPU", j["name"], f"{(time.time()-t0)/len(j['times']):.2f}s/still", flush=True)
    else:
        n = int(round(dur * fps)); a, z = j.get("start", 0), min(n, j.get("end") or n); f = f"{O}/{j['name']}.mp4"; t0 = time.time()
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(fps), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart", f + ".part.mp4"], stdin=subprocess.PIPE)
        for i in range(a, z):
            ff.stdin.write(grab(i / fps))
            if (i + 1 - a) % 300 == 0: print(j["name"], i + 1, "/", z, f"{(time.time()-t0)/(i+1-a):.2f}s/frame", flush=True)
        ff.stdin.close()
        if ff.wait() == 0: os.replace(f + ".part.mp4", f)
    print("DONE", j["name"], flush=True); b.close()
''')
jobs = json.loads(base64.b64decode('@@JOBS@@')); lock = threading.Lock()
def work():
    while True:
        with lock:
            if not jobs: return
            j = jobs.pop(0)
        subprocess.run(['python3', W + '/one.py', json.dumps(j)])
th = [threading.Thread(target=work) for _ in range(2)]; [x.start() for x in th]; [x.join() for x in th]; print('DONE all', round(time.time() - t0), 's')
