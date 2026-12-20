import subprocess, time, os
def sh(c):
    print('$',c,flush=True); r=subprocess.run(c,shell=True,capture_output=True,text=True); print(r.stdout[-3000:],r.stderr[-1500:],flush=True)
sh('nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv')
sh('cd /kaggle/working && wget -q https://download.blender.org/release/Blender5.3/blender-5.3.1-linux-x64.tar.xz && tar xf blender-5.3.1-linux-x64.tar.xz && ls')
open('/kaggle/working/t.py','w').write('''
import bpy,sys,time
eng=sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
bpy.ops.mesh.primitive_monkey_add(location=(0,0,0)); bpy.ops.object.shade_smooth()
m=bpy.data.materials.new("m"); m.use_nodes=True; o=bpy.context.object; o.data.materials.append(m)
bpy.ops.mesh.primitive_plane_add(size=20,location=(0,0,-1))
bpy.ops.object.light_add(type='SUN',location=(3,-3,5)); bpy.context.object.data.energy=4
bpy.ops.object.camera_add(location=(0,-6,1.5),rotation=(1.35,0,0)); s.camera=bpy.context.object
s.world=bpy.data.worlds.new("w"); s.world.color=(0.3,0.4,0.5)
s.render.resolution_x,s.render.resolution_y=1080,1920
if eng=="eevee":
    s.render.engine='BLENDER_EEVEE'
else:
    s.render.engine='CYCLES'; s.cycles.samples=32; s.cycles.use_denoising=True
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='OPTIX'; p.get_devices()
    for d in p.devices: d.use = d.type!='CPU'
    print('DEVICES',[(d.name,d.type,d.use) for d in p.devices])
    s.cycles.device='GPU'
for i in range(3):
    s.render.filepath='/kaggle/working/%s_%d.png'%(eng,i); t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',eng,i,round(time.time()-t,2),'s')
''')
B='/kaggle/working/blender-5.3.1-linux-x64/blender'
sh('apt-get install -y -qq libvulkan1 >/dev/null 2>&1; ls /usr/share/vulkan/icd.d /etc/vulkan/icd.d 2>&1')
sh(B+' -b --gpu-backend vulkan --python /kaggle/working/t.py -- eevee 2>&1 | grep -E "RENDER|rror|Vulkan|GPU" | head -20')
sh(B+' -b --python /kaggle/working/t.py -- eevee 2>&1 | grep -E "RENDER|rror|EGL|GPU|backend" | head -20')
sh(B+' -b --python /kaggle/working/t.py -- cycles 2>&1 | grep -E "RENDER|rror|OPTIX|DEVICES" | head -20')
sh('rm -rf /kaggle/working/blender-5.3.1-linux-x64 /kaggle/working/*.tar.xz; ls -la /kaggle/working')
