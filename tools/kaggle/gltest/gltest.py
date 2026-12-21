# Kaggle GPU test 2 (2026-12-20 nightly): matching NVIDIA user-space GL/Vulkan libs -> EEVEE on the T4? tuned Cycles? three.js in Chrome on the GPU?
import subprocess, os, json
def sh(c, to=600):
    print('$', c[:300], flush=True)
    try: r = subprocess.run(c, shell=True, capture_output=True, text=True, timeout=to); print(r.stdout[-3500:], r.stderr[-1500:], flush=True); return r.stdout
    except subprocess.TimeoutExpired: print('TIMEOUT', to, flush=True); return ''
W = '/tmp/w'; os.makedirs(W, exist_ok=True)
v = sh('nvidia-smi --query-gpu=driver_version --format=csv,noheader | head -1').strip()
sh('apt-get update -qq; apt-get install -y -qq libvulkan1 vulkan-tools libegl1 libgl1 libgles2 libxkbcommon0 libsm6 libxi6 libxrender1 >/dev/null 2>&1')
got = ''
for u in (f'https://us.download.nvidia.com/tesla/{v}/NVIDIA-Linux-x86_64-{v}.run', f'https://us.download.nvidia.com/XFree86/Linux-x86_64/{v}/NVIDIA-Linux-x86_64-{v}.run'):
    got = sh(f'cd {W} && wget -q -O nv.run {u} && ls -la nv.run && echo GOT')
    if 'GOT' in got: break
sh(f'cd {W} && rm -rf nv && sh nv.run --extract-only --target nv | tail -1; ls nv | grep -E "json|libGLX_nv|libEGL_nv|glcore|eglcore|glvkspirv|gpucomp|rtcore|glsi" ')
L = '/usr/lib/x86_64-linux-gnu'
sh(f'''cd {W}/nv && for f in libGLX_nvidia libEGL_nvidia libnvidia-glcore libnvidia-eglcore libnvidia-glsi libnvidia-glvkspirv libnvidia-gpucomp libnvidia-tls libnvidia-rtcore libGLESv2_nvidia libGLESv1_CM_nvidia; do cp -n $f.so.{v} {L}/ ; done
cd {L}; ln -sf libGLX_nvidia.so.{v} libGLX_nvidia.so.0; ln -sf libEGL_nvidia.so.{v} libEGL_nvidia.so.0; ln -sf libGLESv2_nvidia.so.{v} libGLESv2_nvidia.so.2; ldconfig
mkdir -p /usr/share/vulkan/icd.d /usr/share/glvnd/egl_vendor.d; cp {W}/nv/nvidia_icd.json /usr/share/vulkan/icd.d/; cp {W}/nv/10_nvidia.json /usr/share/glvnd/egl_vendor.d/; ls -la /dev/nvidia* /dev/dri 2>&1''')
sh('vulkaninfo --summary 2>&1 | tail -40')
sh(f'cd {W} && wget -q https://download.blender.org/release/Blender5.3/blender-5.3.1-linux-x64.tar.xz && tar xf blender-5.3.1-linux-x64.tar.xz && echo BLENDER')
open(W + '/t.py', 'w').write('''
import bpy,sys,time
eng,spp=sys.argv[-2],int(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
bpy.ops.mesh.primitive_monkey_add(location=(0,0,0)); bpy.ops.object.shade_smooth()
m=bpy.data.materials.new("m"); m.use_nodes=True; o=bpy.context.object; o.data.materials.append(m)
bpy.ops.mesh.primitive_plane_add(size=20,location=(0,0,-1))
bpy.ops.object.light_add(type='SUN',location=(3,-3,5)); bpy.context.object.data.energy=4
bpy.ops.object.camera_add(location=(0,-6,1.5),rotation=(1.35,0,0)); s.camera=bpy.context.object
s.world=bpy.data.worlds.new("w"); s.world.color=(0.3,0.4,0.5)
s.render.resolution_x,s.render.resolution_y=720,1280
s.render.use_persistent_data=True
if eng=="eevee":
    s.render.engine='BLENDER_EEVEE'; s.eevee.taa_render_samples=spp
else:
    s.render.engine='CYCLES'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.cycles.denoiser='OPTIX'
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='OPTIX'; p.get_devices()
    for d in p.devices: d.use = d.type!='CPU'
    s.cycles.device='GPU'
for i in range(4):
    s.render.filepath='/kaggle/working/%s_%d.png'%(eng,i); t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',eng,spp,i,round(time.time()-t,2),'s',flush=True)
''')
B = W + '/blender-5.3.1-linux-x64/blender'
flt = " 2>&1 | grep -E 'RENDER|rror|Vulkan|EGL|GPU|OPTIX' | head -20"
sh(f'timeout 420 {B} -b --gpu-backend vulkan --python {W}/t.py -- eevee 32' + flt, 460)
sh(f'timeout 420 {B} -b --gpu-backend opengl --python {W}/t.py -- eevee 32' + flt, 460)
sh(f'timeout 400 {B} -b --python {W}/t.py -- cycles 16' + flt, 460)
# three.js benchmark in headless Chromium
sh('pip install -q playwright 2>&1 | tail -1; playwright install --with-deps chromium 2>&1 | tail -2', 500)
open(W + '/b.html', 'w').write('''<canvas id=c></canvas><script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script><script type="module">
import * as T from 'three'; const r=new T.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true}); r.setSize(1080,1920); r.shadowMap.enabled=true; const s=new T.Scene(), k=new T.PerspectiveCamera(45,9/16,.1,200); k.position.set(0,6,26); k.lookAt(0,2,0);
const l=new T.DirectionalLight('#fff',3); l.position.set(5,12,8); l.castShadow=true; l.shadow.mapSize.set(4096,4096); s.add(l,new T.AmbientLight('#fff',.6)); const g=new T.SphereGeometry(.5,48,32), M=[]; for(let i=0;i<600;i++){const m=new T.Mesh(g,new T.MeshPhysicalMaterial({color:new T.Color().setHSL(i/600,.6,.5),clearcoat:.4})); m.castShadow=m.receiveShadow=true; m.position.set((i%20)-10,((i/20|0)%15),(i/300|0)*2); s.add(m); M.push(m);}
const e=r.getContext().getExtension('WEBGL_debug_renderer_info'); window.info=r.getContext().getParameter(e?e.UNMASKED_RENDERER_WEBGL:7937); window.run=n=>{const t=performance.now(); let u=''; for(let i=0;i<n;i++){M.forEach((m,j)=>m.rotation.y=i+j); r.render(s,k); u=c.toDataURL('image/jpeg',.92);} return [(performance.now()-t)/n,u];}; window.ready=1;</script>''')
open(W + '/b.py', 'w').write('''
import sys,base64
from playwright.sync_api import sync_playwright
for name,args in (('vulkan',['--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface']),('gl-egl',['--use-angle=gl-egl']),('swiftshader',['--use-angle=swiftshader','--enable-unsafe-swiftshader'])):
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(args=args+['--no-sandbox','--ignore-gpu-blocklist','--enable-gpu'],channel='chromium'); g=b.new_page(); g.goto('http://localhost:8899/b.html'); g.wait_for_function('window.ready',timeout=60000)
            ms,u=g.evaluate('run(8)'); print('THREE',name,g.evaluate('info'),round(ms,1),'ms/frame',flush=True); open('/kaggle/working/three_%s.jpg'%name,'wb').write(base64.b64decode(u.split(',')[1])); b.close()
    except Exception as e: print('THREE',name,'FAILED',str(e)[:300],flush=True)
''')
subprocess.Popen(['python3', '-m', 'http.server', '8899', '--directory', W], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
sh(f'sleep 2; python3 {W}/b.py', 500)
sh('ls -la /kaggle/working')
