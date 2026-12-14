# Procedural realistic beaver for Curio.Create (Blender headless). Metaball union -> mesh -> voxel remesh -> smooth -> GLB parts.
# Units: metres. Blender axes: +X forward (nose), +Z up, ground at z=0. Parts are separate objects so three.js can animate them.
import bpy, bmesh, math, sys
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
OUT = sys.argv[-1]

def meta(name, elems, res=0.012, thresh=0.6):
    mb = bpy.data.metaballs.new(name); mb.resolution = res; mb.render_resolution = res; mb.threshold = thresh
    ob = bpy.data.objects.new(name, mb); bpy.context.scene.collection.objects.link(ob)
    for (x, y, z), (sx, sy, sz), r in elems:
        e = mb.elements.new(type='ELLIPSOID'); e.co = (x, y, z); e.radius = r; e.size_x, e.size_y, e.size_z = sx, sy, sz; e.stiffness = 2.0
    return ob

def to_mesh(ob, voxel=0.006, smooth=4):
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bpy.ops.object.convert(target='MESH'); m = bpy.context.view_layer.objects.active
    r = m.modifiers.new('remesh', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel
    s = m.modifiers.new('smooth', 'CORRECTIVE_SMOOTH') if False else m.modifiers.new('smooth', 'SMOOTH'); s.iterations = smooth; s.factor = 0.6
    bpy.ops.object.modifier_apply(modifier='remesh'); bpy.ops.object.modifier_apply(modifier='smooth')
    d = m.modifiers.new('dec', 'DECIMATE'); d.ratio = 0.35; bpy.ops.object.modifier_apply(modifier='dec')
    bpy.ops.object.shade_smooth(); return m

# BODY: pear shape, big low rump, thick neck. (centre, size, radius)
body = meta('body', [
    ((-0.12, 0, 0.155), (1.2, 1.0, 1.0), 0.2),       # rump: high and round (hunched)
    ((0.0, 0, 0.125), (1.1, 0.95, 0.85), 0.17),      # belly
    ((0.12, 0, 0.110), (1.0, 0.85, 0.85), 0.14),    # chest, lower
    ((0.21, 0, 0.125), (0.8, 0.78, 0.8), 0.105),     # neck
    ((-0.09, 0.115, 0.065), (1.1, 0.6, 0.8), 0.095),  # haunches
    ((-0.09, -0.115, 0.065), (1.1, 0.6, 0.8), 0.095),
    ((0.16, 0.065, 0.035), (0.6, 0.5, 0.9), 0.055),  # short front legs
    ((0.16, -0.065, 0.035), (0.6, 0.5, 0.9), 0.055),
])
body = to_mesh(body, 0.007); body.name = 'body'
# HEAD: blunt rounded skull, full cheeks, short flat muzzle. Pivot near the neck so three.js can nod it.
head = meta('head', [
    ((0.33, 0, 0.2), (1.1, 1.05, 0.95), 0.1),       # broad rounded skull
    ((0.375, 0.05, 0.17), (1.0, 0.9, 0.9), 0.07),   # full cheeks
    ((0.375, -0.05, 0.17), (1.0, 0.9, 0.9), 0.07),
    ((0.425, 0, 0.17), (1.0, 1.1, 0.88), 0.06),   # short blunt muzzle
    ((0.448, 0, 0.152), (0.8, 1.05, 0.75), 0.045),   # muzzle pad / lips
    ((0.28, 0, 0.19), (1.0, 1.0, 1.0), 0.085),      # back of head into neck
])
head = to_mesh(head, 0.005); head.name = 'head'
# HIND FEET: large, flat, webbed paddles (toes spread)
def foot(name, side):
    elems = [((-0.03, side * 0.13, 0.018), (1.6, 0.8, 0.28), 0.05)]
    for k, dy in enumerate([-0.03, -0.012, 0.006, 0.024, 0.042]):
        elems.append(((0.05 + 0.006 * (2 - abs(k - 2)), side * 0.13 + dy * 1.2, 0.012), (1.6, 0.45, 0.35), 0.018))
    return to_mesh(meta(name, elems), 0.004, 3)
fl = foot('footL', 1); fl.name = 'footL'; fr = foot('footR', -1); fr.name = 'footR'
# FRONT PAWS: small hands with 5 short fingers
def paw(name, side):
    elems = [((0.215, side * 0.065, 0.018), (1.0, 0.9, 0.6), 0.026)]
    for k in range(5):
        elems.append(((0.24, side * 0.065 + (k - 2) * 0.009, 0.01), (1.3, 0.5, 0.5), 0.008))
    return to_mesh(meta(name, elems), 0.003, 2)
pl = paw('pawL', 1); pl.name = 'pawL'; pr = paw('pawR', -1); pr.name = 'pawR'
# TAIL: flat oval paddle, ~30 cm x 12 cm x 2 cm, attached low at the rump
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1, location=(-0.47, 0, 0.045))
tail = bpy.context.active_object; tail.name = 'tail'; tail.scale = (0.17, 0.068, 0.013)
bpy.ops.object.transform_apply(scale=True)
for v in tail.data.vertices:   # flatter top, slight taper toward the body
    x = v.co.x; u = (x + 0.16) / 0.32
    v.co.y *= 0.75 + 0.35 * math.sin(math.pi * min(1, max(0, u)) ** 0.8)
bpy.ops.object.shade_smooth()
# EARS, EYES, NOSE, INCISORS
def sph(name, loc, scale, seg=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1, location=loc); o = bpy.context.active_object
    o.name = name; o.scale = scale; bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth(); return o
from mathutils.bvhtree import BVHTree
dg = bpy.context.evaluated_depsgraph_get(); HB = BVHTree.FromObject(head, dg); BB = BVHTree.FromObject(body, dg)
def hit(bvh, o, d):
    o = Vector(o)
    for k in range(40):
        loc, n, i, dist = bvh.ray_cast(o + Vector((0, 0, 0.004 * k)), Vector(d).normalized())
        if loc is not None: return loc, n
    raise RuntimeError(f'miss {tuple(o)}')
for s_, nm in ((1, 'L'), (-1, 'R')):
    p, n = hit(HB, (0.39, s_ * 0.5, 0.235), (0, -s_, -0.15)); sph('eye' + nm, tuple(p - n * 0.004), (0.012, 0.012, 0.012))
    p, n = hit(HB, (0.3, s_ * 0.3, 0.55), (0, -s_ * 0.25, -0.33)); sph('ear' + nm, tuple(p - n * 0.006), (0.019, 0.01, 0.021))
p, n = hit(HB, (0.9, 0, 0.18), (-1, 0, 0)); sph('nose', tuple(p - n * 0.006), (0.011, 0.02, 0.01))
for nm, y in (('toothL', 0.0078), ('toothR', -0.0078)):
    p, n = hit(HB, (0.9, y, 0.128), (-1, 0, 0))
    bpy.ops.mesh.primitive_cube_add(size=1, location=(p.x - 0.003, y, p.z - 0.012)); o = bpy.context.active_object; o.name = nm
    o.scale = (0.008, 0.0135, 0.03); bpy.ops.object.transform_apply(scale=True)
    b_ = o.modifiers.new('bev', 'BEVEL'); b_.width = 0.003; b_.segments = 3; bpy.ops.object.modifier_apply(modifier='bev'); bpy.ops.object.shade_smooth()
p, n = hit(BB, (-0.9, 0, 0.06), (1, 0, 0)); dx = p.x + 0.03 - (-0.47 + 0.17)
for v in tail.data.vertices: v.co.x += dx
print('tail shift', dx)
for o in bpy.context.scene.objects: print(o.name, len(o.data.vertices))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_materials='NONE')
print('EXPORTED', OUT)
