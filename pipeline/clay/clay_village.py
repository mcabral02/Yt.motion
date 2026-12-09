"""Thumbprint Clay v2 — Blender (bpy) build of the sunny clay village street with the blond clay boy.
Process: parts are blocked out like real clay pieces, FUSED per colour with a voxel remesh (seams melt like pressed clay),
smoothed, then lumped with a displacement; every surface gets a procedural clay shader (subsurface, sheen, thumbprint rings,
tool marks, grain). Cycles render with soft studio lights, a real lens (shallow macro DOF) and AgX colour.
  python3 clay_village.py OUT.png [W H SAMPLES]
"""
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix, Euler

OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/clay.png'
W, H, SPP = (int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (540, 960, 24)
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
COL = bpy.context.collection

# ---------------------------------------------------------------- materials
def clay(name, hexcol, rough=0.55, sss=0.25, prints=1.0, lines=0.0, gloss=False, emis=0.0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; c = tuple(int(hexcol[i:i + 2], 16) / 255 for i in (1, 3, 5))
    c = tuple(v ** 2.2 for v in c) + (1,)
    b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = 0.12 if gloss else rough
    b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (0.05, 0.03, 0.02); b.inputs['Subsurface Scale'].default_value = 0.05
    b.inputs['Sheen Weight'].default_value = 0.0 if gloss else 0.25; b.inputs['Sheen Roughness'].default_value = 0.6
    if gloss: b.inputs['Coat Weight'].default_value = 0.8
    if emis: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = emis
    tc = N.new('ShaderNodeTexCoord')
    # colour variation (hand-mixed clay is never even)
    nv = N.new('ShaderNodeTexNoise'); nv.inputs['Scale'].default_value = 6; L.new(tc.outputs['Object'], nv.inputs['Vector'])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = 0.18
    mix.inputs['A'].default_value = c; L.new(nv.outputs['Color'], mix.inputs['B']); L.new(mix.outputs['Result'], b.inputs['Base Color'])
    # thumbprints: distorted ring waves, only inside random voronoi blobs
    wv = N.new('ShaderNodeTexWave'); wv.wave_type = 'RINGS'; wv.inputs['Scale'].default_value = 9; wv.inputs['Distortion'].default_value = 6; wv.inputs['Detail'].default_value = 2
    L.new(tc.outputs['Object'], wv.inputs['Vector'])
    vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 7; L.new(tc.outputs['Object'], vo.inputs['Vector'])
    ramp = N.new('ShaderNodeMapRange'); ramp.inputs['From Min'].default_value = 0.25; ramp.inputs['From Max'].default_value = 0.05; L.new(vo.outputs['Distance'], ramp.inputs['Value'])
    fp = N.new('ShaderNodeMath'); fp.operation = 'MULTIPLY'; L.new(wv.outputs['Fac'], fp.inputs[0]); L.new(ramp.outputs['Result'], fp.inputs[1])
    # fine grain + soft dents (+ tool lines on roofs/hair/wood)
    ng = N.new('ShaderNodeTexNoise'); ng.inputs['Scale'].default_value = 180; ng.inputs['Detail'].default_value = 4; L.new(tc.outputs['Object'], ng.inputs['Vector'])
    nd = N.new('ShaderNodeTexNoise'); nd.inputs['Scale'].default_value = 12; L.new(tc.outputs['Object'], nd.inputs['Vector'])
    b1 = N.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = 0.35 * prints; b1.inputs['Distance'].default_value = 0.004; L.new(fp.outputs[0], b1.inputs['Height'])
    b2 = N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = 0.12; b2.inputs['Distance'].default_value = 0.002; L.new(ng.outputs['Fac'], b2.inputs['Height']); L.new(b1.outputs['Normal'], b2.inputs['Normal'])
    b3 = N.new('ShaderNodeBump'); b3.inputs['Strength'].default_value = 0.25; b3.inputs['Distance'].default_value = 0.02; L.new(nd.outputs['Fac'], b3.inputs['Height']); L.new(b2.outputs['Normal'], b3.inputs['Normal'])
    last = b3
    if lines:
        lw = N.new('ShaderNodeTexWave'); lw.wave_type = 'BANDS'; lw.bands_direction = 'Z'; lw.inputs['Scale'].default_value = lines; lw.inputs['Distortion'].default_value = 2.5; lw.wave_profile = 'SAW'
        L.new(tc.outputs['Object'], lw.inputs['Vector']); b4 = N.new('ShaderNodeBump'); b4.inputs['Strength'].default_value = 0.55; b4.inputs['Distance'].default_value = 0.01
        L.new(lw.outputs['Fac'], b4.inputs['Height']); L.new(b3.outputs['Normal'], b4.inputs['Normal']); last = b4
    L.new(last.outputs['Normal'], b.inputs['Normal'])
    return m

# ---------------------------------------------------------------- modelling helpers
def obj_of(op):
    op(); return bpy.context.active_object
def sph(loc, scale, rot=(0, 0, 0), seg=40):
    o = obj_of(lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=loc)); o.scale = scale; o.rotation_euler = rot; return o
def cube(loc, scale, rot=(0, 0, 0)):
    o = obj_of(lambda: bpy.ops.mesh.primitive_cube_add(location=loc)); o.scale = (scale[0] / 2, scale[1] / 2, scale[2] / 2); o.rotation_euler = rot; return o
def limb(a, b, r, r2=None):
    """capsule between two points: cylinder + end spheres (fused later by the remesh)"""
    a, b = Vector(a), Vector(b); d = b - a; r2 = r2 or r
    c = obj_of(lambda: bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=r, radius2=r2, depth=d.length, location=(a + b) / 2))
    c.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return [c, sph(a, (r, r, r), seg=24), sph(b, (r2, r2, r2), seg=24)]
def tube(pts, r, taper=None):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for p, q in zip(sp.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    if taper:
        for p, t in zip(sp.bezier_points, taper): p.radius = t
    o = bpy.data.objects.new('t', cu); COL.objects.link(o); bpy.context.view_layer.objects.active = o
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True); bpy.ops.object.convert(target='MESH'); return o
NTEX = {}
def fuse(parts, name, mat, voxel=0.01, lump=0.012, lscale=0.25, smooth=6, parent=None):
    """join parts, voxel-remesh them into one piece of clay, smooth, lump"""
    parts = [p for x in parts for p in (x if isinstance(x, list) else [x])]
    for x in bpy.context.selected_objects: x.select_set(False)
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if len(parts) > 1: bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name
    r = o.modifiers.new('remesh', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    if smooth: s = o.modifiers.new('smooth', 'SMOOTH'); s.factor = 0.6; s.iterations = smooth
    if lump:
        key = round(lscale, 3)
        if key not in NTEX: t = bpy.data.textures.new(f'n{key}', 'CLOUDS'); t.noise_scale = lscale; t.noise_depth = 2; NTEX[key] = t
        d = o.modifiers.new('lump', 'DISPLACE'); d.texture = NTEX[key]; d.strength = lump; d.mid_level = 0.5; d.texture_coords = 'GLOBAL'
    o.data.materials.clear(); o.data.materials.append(mat)
    if parent: o.parent = parent
    return o

# ---------------------------------------------------------------- palette
M = dict(
    skin=clay('skin', '#f0b48c', sss=0.45, rough=0.5), cheek=clay('cheek', '#ec8f80', sss=0.4),
    hair=clay('hair', '#f4c544', rough=0.5, lines=55), jumper=clay('jumper', '#3c8fb4'), stripe=clay('stripe', '#f3e7cf'),
    scarf=clay('scarf', '#d4483a'), pants=clay('pants', '#6b5444'), shoe=clay('shoe', '#8c3a28', rough=0.4),
    eye=clay('eye', '#fbf8f2', gloss=True, prints=0.2, sss=0.1), pupil=clay('pupil', '#141210', gloss=True, prints=0),
    mouth=clay('mouth', '#4a1612', rough=0.45), teeth=clay('teeth', '#fff8ec', rough=0.35, prints=0.3),
    street=clay('street', '#c9a878', rough=0.65), grass=clay('grass', '#78b04c', rough=0.6),
    wood=clay('wood', '#7a4a2c', lines=90), frame=clay('frame', '#f6efe2'), glass=clay('glass', '#5b8fc4', gloss=True, prints=0.3),
    sun=clay('sun', '#ffd23a', rough=0.45, emis=0.6), ray=clay('ray', '#ffab30', rough=0.45, emis=0.4), cloud=clay('cloud', '#fbf8f4', sss=0.5),
    trunk=clay('trunk', '#7a5838', lines=70), leaf=clay('leaf', '#5fa040'), leaf2=clay('leaf2', '#86c254'), stone=clay('stone', '#b8a48c'),
    lamp=clay('lamp', '#ffe08a', emis=3.0), dark=clay('dark', '#2a2420'),
)
FLOWERS = [clay('f1', '#e84a4a'), clay('f2', '#f6d03a'), clay('f3', '#ffffff'), clay('f4', '#e86aa8'), clay('f5', '#8a7ae0')]
WALLS = [clay('w1', '#f2e0c4'), clay('w2', '#ecc4a4'), clay('w3', '#d6e2c2'), clay('w4', '#f2d2b6'), clay('w5', '#e2d6ee'), clay('w6', '#f6e6a8')]
ROOFS = [clay('r1', '#c84e38', lines=40), clay('r2', '#4a7cb4', lines=40), clay('r3', '#dc9a38', lines=40), clay('r4', '#5e9a48', lines=40), clay('r5', '#a84a6c', lines=40)]

# ---------------------------------------------------------------- the clay boy (posed mid-stride, waving hello)
def boy(base):
    B = bpy.data.objects.new('boy', None); COL.objects.link(B); B.location = base; B.rotation_euler = (0, 0, math.radians(-12))
    X = lambda x, y, z: (x, y, z)
    # legs + shoes (left leg forward toward camera = -y)
    lf = limb(X(-0.085, 0, 0.36), X(-0.1, -0.1, 0.2), 0.062) + limb(X(-0.1, -0.1, 0.2), X(-0.1, -0.13, 0.07), 0.058)
    rb = limb(X(0.085, 0, 0.36), X(0.09, 0.1, 0.21), 0.062) + limb(X(0.09, 0.1, 0.21), X(0.1, 0.17, 0.1), 0.058)
    fuse(lf + rb + [sph(X(0, 0, 0.36), (0.13, 0.1, 0.07))], 'pants', M['pants'], voxel=0.008, lump=0.006, lscale=0.12, parent=B)
    fuse([sph(X(-0.1, -0.19, 0.045), (0.085, 0.135, 0.06), rot=(0.08, 0, 0)), sph(X(0.1, 0.22, 0.075), (0.085, 0.13, 0.06), rot=(0.5, 0, 0))], 'shoes', M['shoe'], voxel=0.008, lump=0.006, lscale=0.12, parent=B)
    # jumper: egg body + sleeves (right arm up waving, left arm swinging back)
    body = sph(X(0, 0, 0.55), (0.23, 0.19, 0.25))
    ra = limb(X(0.19, 0, 0.66), X(0.33, -0.05, 0.8), 0.052) + limb(X(0.33, -0.05, 0.8), X(0.36, -0.08, 0.98), 0.048)
    la = limb(X(-0.19, 0, 0.66), X(-0.27, 0.07, 0.5), 0.052) + limb(X(-0.27, 0.07, 0.5), X(-0.29, 0.03, 0.37), 0.048)
    fuse([body] + ra + la, 'jumper', M['jumper'], voxel=0.008, lump=0.008, lscale=0.15, parent=B)
    st = obj_of(lambda: bpy.ops.mesh.primitive_torus_add(major_radius=0.215, minor_radius=0.028, location=X(0, 0, 0.47))); st.scale = (1, 0.86, 1)
    fuse([st], 'stripe', M['stripe'], voxel=0.006, lump=0.004, lscale=0.1, parent=B)
    # hands: mitten + thumb (right hand open, waving)
    fuse([sph(X(0.37, -0.09, 1.04), (0.055, 0.035, 0.07), rot=(0, 0.2, 0)), limb(X(0.34, -0.09, 1.0), X(0.31, -0.1, 1.05), 0.018),
          sph(X(-0.29, 0.02, 0.31), (0.05, 0.045, 0.06)), limb(X(-0.27, -0.02, 0.33), X(-0.25, -0.04, 0.3), 0.017)], 'hands', M['skin'], voxel=0.006, lump=0.003, lscale=0.1, parent=B)
    # scarf: thick rolled ring + a tail flying back
    sc = obj_of(lambda: bpy.ops.mesh.primitive_torus_add(major_radius=0.12, minor_radius=0.045, location=X(0, 0, 0.79))); sc.scale = (1, 0.9, 0.8)
    fuse([sc, tube([X(0.08, 0.06, 0.78), X(0.18, 0.18, 0.74), X(0.3, 0.26, 0.76)], 0.04, taper=[1, 0.9, 0.7])], 'scarf', M['scarf'], voxel=0.007, lump=0.006, lscale=0.12, parent=B)
    # head: wide pear (skull + jaw), big nose, ears, all one piece of skin clay
    HZ = 1.0
    fuse([sph(X(0, 0, HZ + 0.03), (0.2, 0.19, 0.19)), sph(X(0, -0.01, HZ - 0.06), (0.215, 0.18, 0.15)), sph(X(0, -0.2, HZ - 0.02), (0.06, 0.055, 0.05)),
          sph(X(-0.215, 0.0, HZ), (0.035, 0.05, 0.06)), sph(X(0.215, 0.0, HZ), (0.035, 0.05, 0.06)), limb(X(0, 0, 0.8), X(0, 0, 0.9), 0.06)],
         'head', M['skin'], voxel=0.006, lump=0.007, lscale=0.12, parent=B)
    for s in (-1, 1): fuse([sph(X(s * 0.12, -0.155, HZ - 0.06), (0.04, 0.015, 0.028))], f'cheek{s}', M['cheek'], voxel=0.004, lump=0, smooth=2, parent=B)
    # eyes: glossy beads with pupils looking at camera; brows as rolled snakes
    for s in (-1, 1):
        e = sph(X(s * 0.075, -0.16, HZ + 0.065), (0.05, 0.035, 0.056)); e.parent = B; e.data.materials.append(M['eye']); bpy.ops.object.shade_smooth()
        p = sph(X(s * 0.07, -0.192, HZ + 0.06), (0.022, 0.01, 0.025)); p.parent = B; p.data.materials.append(M['pupil']); bpy.ops.object.shade_smooth()
        fuse([tube([X(s * 0.035, -0.17, HZ + 0.135), X(s * 0.08, -0.18, HZ + 0.15), X(s * 0.125, -0.165, HZ + 0.135)], 0.014)], f'brow{s}', M['hair'], voxel=0.004, lump=0, smooth=2, parent=B)
    # replacement mouth: big open grin (dark slab) + teeth strip + lower lip
    mo = sph(X(0, -0.19, HZ - 0.1), (0.1, 0.03, 0.06)); mo.parent = B; mo.data.materials.append(M['mouth']); bpy.ops.object.shade_smooth()
    bm = bmesh.new(); bm.from_mesh(mo.data)
    for v in bm.verts:
        if v.co.z > 0.2: v.co.z = 0.2 + (v.co.z - 0.2) * 0.25   # flat top edge = grin shape
    bm.to_mesh(mo.data); bm.free()
    fuse([sph(X(0, -0.212, HZ - 0.085), (0.075, 0.012, 0.015))], 'teeth', M['teeth'], voxel=0.003, lump=0, smooth=2, parent=B)
    fuse([sph(X(0.01, -0.21, HZ - 0.135), (0.045, 0.012, 0.02))], 'tongue', M['cheek'], voxel=0.003, lump=0, smooth=2, parent=B)
    # hair: a cap and thick hand-rolled swirls with tool lines, plus the quiff
    hp = [sph(X(0, 0.02, HZ + 0.12), (0.2, 0.19, 0.12))]
    for k in range(9):
        a = -1.25 + k * 0.31; x, y = math.sin(a) * 0.17, -math.cos(a) * 0.14 + 0.03
        hp.append(tube([X(x, y, HZ + 0.1), X(x * 1.08, y * 1.1 - 0.02, HZ + 0.19), X(x * 0.7, y * 0.6, HZ + 0.25)], 0.042, taper=[0.8, 1, 0.6]))
    for k in range(6):
        a = 1.4 + k * 0.6; x, y = math.sin(a) * 0.19, -math.cos(a) * 0.17 + 0.02
        hp.append(tube([X(x, y, HZ + 0.02), X(x * 1.05, y * 1.05, HZ + 0.12), X(x * 0.6, y * 0.6, HZ + 0.2)], 0.045))
    hp.append(tube([X(0.0, -0.04, HZ + 0.24), X(0.03, -0.08, HZ + 0.33), X(0.09, -0.05, HZ + 0.35), X(0.08, -0.01, HZ + 0.3)], 0.028, taper=[1, 0.9, 0.7, 0.5]))
    fuse(hp, 'hair', M['hair'], voxel=0.006, lump=0.006, lscale=0.1, smooth=3, parent=B)
    return B

# ---------------------------------------------------------------- tabletop village
def village():
    fuse([cube((0, 6, -0.15), (16, 26, 0.3))], 'table_grass', M['grass'], voxel=0.06, lump=0.03, lscale=0.6, smooth=2)
    fuse([cube((0, 6, -0.1), (2.0, 26, 0.24))], 'street', M['street'], voxel=0.04, lump=0.015, lscale=0.5, smooth=2)
    # pressed cobbles (one lumpy pebble mesh reused, random tints)
    peb = fuse([sph((0, 0, 0), (1, 1, 1), seg=24)], 'pebble', M['stone'], voxel=0.12, lump=0.08, lscale=0.6, smooth=2)
    for x in bpy.context.selected_objects: x.select_set(False)
    peb.select_set(True); bpy.context.view_layer.objects.active = peb; bpy.ops.object.convert(target='MESH'); peb.hide_render = True; peb.location = (0, -50, 0)
    stones = [clay(f's{i}', c) for i, c in enumerate(['#b09878', '#9c8466', '#bca688', '#8e7860'])]
    def pebble(loc, scale, mat):
        o = bpy.data.objects.new('cob', peb.data); COL.objects.link(o); o.location = loc; o.scale = scale; o.rotation_euler = (0, 0, random.uniform(0, 3.14))
        o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = mat
    for i in range(420): pebble((random.uniform(-0.9, 0.9), random.uniform(-2.5, 16), 0.02), (random.uniform(0.07, 0.12), random.uniform(0.06, 0.1), 0.03), random.choice(stones))
    for s in (-1, 1):
        for k in range(40): pebble((s * 1.04, -2.5 + k * 0.48, 0.04), (0.09, 0.22, 0.06), stones[k % 4])
    # houses: every one different (height, width, roof pitch, colour, lean)
    def house(x, y, side, i):
        w, d, h = random.uniform(1.4, 1.9), 1.4, random.uniform(1.2, 2.1); rh = random.uniform(0.6, 1.0)
        G = bpy.data.objects.new('house', None); COL.objects.link(G); G.location = (x, y, 0); G.rotation_euler = (random.uniform(-0.02, 0.02), random.uniform(-0.03, 0.03), (math.pi / 2 - 0.45 if side < 0 else -math.pi / 2 + 0.45) + random.uniform(-0.05, 0.05))
        # local: x along the street, -y faces the street (towards the boy)
        wall = [cube((0, 0, h / 2), (w, d, h))]
        tri = bpy.data.meshes.new('gab'); bm = bmesh.new(); vs = [bm.verts.new(v) for v in [(-w / 2, -d / 2 + 0.02, h), (w / 2, -d / 2 + 0.02, h), (0, -d / 2 + 0.02, h + rh), (-w / 2, d / 2 - 0.02, h), (w / 2, d / 2 - 0.02, h), (0, d / 2 - 0.02, h + rh)]]
        bm.faces.new(vs[:3]); bm.faces.new(vs[3:][::-1]); bm.faces.new([vs[0], vs[3], vs[4], vs[1]]); bm.faces.new([vs[1], vs[4], vs[5], vs[2]]); bm.faces.new([vs[2], vs[5], vs[3], vs[0]]); bm.to_mesh(tri); bm.free()
        g = bpy.data.objects.new('gab', tri); COL.objects.link(g); wall.append(g)
        wo = fuse(wall, 'wall', WALLS[i % 6], voxel=0.025, lump=0.025, lscale=0.35, smooth=3); wo.parent = G
        # roof: two thick slabs, overhanging, with rolled tool lines
        sl = math.hypot(w / 2 + 0.15, rh)
        for s in (-1, 1):
            r = cube((s * (w / 4 + 0.03), 0, h + rh / 2 + 0.06), (sl + 0.12, d + 0.3, 0.12), rot=(0, s * math.atan2(rh, w / 2 + 0.15) * -1 * -1, 0)); r.rotation_euler = (0, s * math.atan2(rh, w / 2 + 0.15), 0)
            ro = fuse([r], 'roof', ROOFS[i % 5], voxel=0.025, lump=0.015, lscale=0.3, smooth=2); ro.parent = G
        # door (planks), knob, windows with white frames, glossy panes, flower boxes
        dx = -w * 0.22
        fuse([cube((dx, -d / 2 - 0.03, 0.34), (0.36, 0.08, 0.68)), sph((dx, -d / 2 - 0.03, 0.68), (0.18, 0.04, 0.12))], 'door', M['wood'], voxel=0.015, lump=0.006, lscale=0.2, smooth=2, parent=G)
        fuse([sph((dx + 0.12, -d / 2 - 0.08, 0.36), (0.025, 0.025, 0.025))], 'knob', M['lamp'], voxel=0.005, lump=0, smooth=1, parent=G)
        wins = [(w * 0.22, 0.62)] + ([(-w * 0.2, h - 0.38), (w * 0.22, h - 0.38)] if h > 1.6 else [(w * 0.05, h - 0.3)])
        for wx, wy in wins:
            fuse([cube((wx, -d / 2 - 0.03, wy), (0.4, 0.07, 0.42))], 'wframe', M['frame'], voxel=0.012, lump=0.005, lscale=0.2, smooth=2, parent=G)
            fuse([cube((wx, -d / 2 - 0.07, wy), (0.28, 0.03, 0.3))], 'pane', M['glass'], voxel=0.01, lump=0.002, lscale=0.2, smooth=1, parent=G)
            fuse([cube((wx, -d / 2 - 0.1, wy + 0.0), (0.04, 0.03, 0.3)), cube((wx, -d / 2 - 0.1, wy), (0.28, 0.03, 0.04))], 'mull', M['frame'], voxel=0.008, lump=0.002, smooth=1, parent=G)
            fuse([cube((wx, -d / 2 - 0.1, wy - 0.25), (0.46, 0.14, 0.09))], 'box', M['wood'], voxel=0.012, lump=0.004, smooth=1, parent=G)
            for k in range(5):
                f = sph((wx - 0.18 + k * 0.09, -d / 2 - 0.12, wy - 0.18), (0.04, 0.04, 0.04), seg=16); f.parent = G; f.data.materials.append(random.choice(FLOWERS)); bpy.ops.object.shade_smooth()
        if random.random() < 0.7: fuse([cube((w * 0.25, 0.15, h + rh * 0.7), (0.22, 0.22, 0.55))], 'chim', M['stone'], voxel=0.015, lump=0.008, smooth=2, parent=G)
    yl, yr, i = -1.2, -0.4, 0
    while yl < 16: house(-1.95, yl + 0.9, -1, i); yl += 2.1 + random.uniform(0, 0.3); i += 1
    i = 3
    while yr < 16: house(1.95, yr + 0.9, 1, i); yr += 2.1 + random.uniform(0, 0.3); i += 1
    # lamp posts + lollipop trees + flower tufts on the verges
    for k in range(5):
        for s in (-1, 1):
            y = 1.2 + k * 3.2; x = s * 1.12
            fuse(limb((x, y, 0), (x, y, 1.25), 0.025) + limb((x, y, 1.25), (x - s * 0.18, y, 1.3), 0.02), 'post', M['dark'], voxel=0.01, lump=0.004, smooth=2)
            fuse([sph((x - s * 0.2, y, 1.2), (0.06, 0.06, 0.08))], 'lamp', M['lamp'], voxel=0.008, lump=0, smooth=1)
    for k in range(16):
        s = 1 if k % 2 else -1; x, y = s * random.uniform(3.4, 5.5), random.uniform(-1, 16)
        fuse(limb((x, y, 0), (x, y, 1.0), 0.05), 'trunk', M['trunk'], voxel=0.015, lump=0.008, smooth=2)
        fuse([sph((x + random.uniform(-0.25, 0.25), y + random.uniform(-0.2, 0.2), 1.25 + random.uniform(0, 0.35)), (r := random.uniform(0.32, 0.45), r, r)) for _ in range(4)],
             'crown', M['leaf'] if k % 3 else M['leaf2'], voxel=0.03, lump=0.03, lscale=0.3, smooth=2)
    for k in range(40):
        s = 1 if k % 2 else -1; x, y = s * random.uniform(1.1, 1.2), random.uniform(-2.2, 12)
        f = sph((x, y, 0.05), (0.045, 0.045, 0.045), seg=16); f.data.materials.append(random.choice(FLOWERS)); bpy.ops.object.shade_smooth()
    # backdrop: painted sky card, clay hills, clay sun with face + rays, clay clouds hung on visible wires
    sky = bpy.data.materials.new('skycard'); sky.use_nodes = True; nt = sky.node_tree; N = nt.nodes; b = N['Principled BSDF']; N.remove(b)
    em = N.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 1.0; tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (0.78, 0.86, 0.9, 1); cr.color_ramp.elements[1].color = (0.18, 0.42, 0.78, 1); cr.color_ramp.elements[0].position = 0.05
    nt.links.new(sep.outputs['Z'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], em.inputs['Color']); nt.links.new(em.outputs[0], N['Material Output'].inputs['Surface'])
    card = cube((0, 19, 4.5), (30, 0.1, 12)); card.data.materials.append(sky)
    for x, z, s in [(-4, -2.2, 4.5), (3.5, -2.6, 5), (0, -3.2, 5.5), (-8, -2.6, 5), (8, -2.4, 5)]: fuse([sph((x, 17.5, z), (s, 1.2, s))], 'hill', M['grass'] if x else M['leaf2'], voxel=0.1, lump=0.06, lscale=1.0, smooth=2)
    SZ = (1.6, 18.3, 5.6)
    fuse([sph(SZ, (0.75, 0.25, 0.75))], 'sun', M['sun'], voxel=0.02, lump=0.02, lscale=0.3, smooth=2)
    rays = []
    for k in range(12):
        a = k / 12 * math.tau; c = obj_of(lambda: bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.14, radius2=0.02, depth=0.5, location=(SZ[0] + math.cos(a) * 1.0, SZ[1], SZ[2] + math.sin(a) * 1.0)))
        c.rotation_euler = (0, -(a - math.pi / 2) + math.pi, 0); c.rotation_euler = Euler((0, math.pi / 2 - a, 0)); c.rotation_mode = 'XYZ'
        c.rotation_euler = (Vector((math.cos(a), 0, math.sin(a))).to_track_quat('Z', 'Y')).to_euler(); rays.append(c)
    fuse(rays, 'rays', M['ray'], voxel=0.02, lump=0.01, lscale=0.2, smooth=2)
    for s in (-1, 1):
        e = sph((SZ[0] + s * 0.24, SZ[1] - 0.24, SZ[2] + 0.14), (0.07, 0.05, 0.1)); e.data.materials.append(M['pupil']); bpy.ops.object.shade_smooth()
        fuse([sph((SZ[0] + s * 0.42, SZ[1] - 0.22, SZ[2] - 0.12), (0.1, 0.04, 0.06))], 'sunblush', M['cheek'], voxel=0.01, lump=0, smooth=1)
    fuse([tube([(SZ[0] - 0.3, SZ[1] - 0.26, SZ[2] - 0.12), (SZ[0], SZ[1] - 0.3, SZ[2] - 0.35), (SZ[0] + 0.3, SZ[1] - 0.26, SZ[2] - 0.12)], 0.04)], 'sunsmile', M['mouth'], voxel=0.01, lump=0, smooth=2)
    for x, y, z, s in [(-1.8, 14, 4.6, 0.55), (2.6, 12, 3.6, 0.42), (-0.4, 16, 4.0, 0.5)]:
        fuse([sph((x + dx * s, y, z + dz * s), (r * s, r * s * 0.7, r * s * 0.8)) for dx, dz, r in [(-0.9, 0, 0.6), (0, 0.25, 0.85), (0.9, 0, 0.6), (0.3, -0.2, 0.6)]], 'cloud', M['cloud'], voxel=0.03, lump=0.02, lscale=0.3, smooth=3)
        w = obj_of(lambda: bpy.ops.mesh.primitive_cylinder_add(radius=0.004, depth=8, location=(x, y, z + 4))); w.data.materials.append(M['dark'])

# ---------------------------------------------------------------- build, light, camera, render
boy((-0.1, 0.2, 0.0)); village()
world = bpy.data.worlds.new('w'); S.world = world; world.use_nodes = True; world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.55, 0.68, 0.85, 1); world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.6
def light(kind, loc, rot, energy, col, size=1.0):
    d = bpy.data.lights.new(kind, kind); d.energy = energy; d.color = col
    if kind == 'AREA': d.size = size
    if kind == 'SUN': d.angle = math.radians(size)
    o = bpy.data.objects.new(kind, d); COL.objects.link(o); o.location = loc; o.rotation_euler = rot; return o
light('SUN', (0, 0, 10), (math.radians(40), math.radians(-28), math.radians(-30)), 3.0, (1.0, 0.9, 0.75), size=6)   # warm sun, soft shadows
light('AREA', (3, -4, 3), (math.radians(60), 0, math.radians(35)), 220, (0.75, 0.85, 1.0), size=4)                  # cool fill
light('AREA', (-1.5, 3, 2.5), (math.radians(-60), 0, math.radians(200)), 160, (1.0, 0.92, 0.8), size=2)              # rim / kicker
cd = bpy.data.cameras.new('cam'); cd.lens = 42; cd.dof.use_dof = True; cd.dof.aperture_fstop = 1.6
cam = bpy.data.objects.new('cam', cd); COL.objects.link(cam); S.camera = cam
cam.location = (0.45, -2.6, 0.75)
tgt = Vector((-0.12, 1.6, 0.95)); cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
foc = bpy.data.objects.new('focus', None); COL.objects.link(foc); foc.location = (-0.1, 0.05, 1.0); cd.dof.focus_object = foc
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.use_adaptive_sampling = True
S.cycles.max_bounces = 6; S.cycles.diffuse_bounces = 3; S.cycles.glossy_bounces = 2; S.cycles.transmission_bounces = 2
S.render.resolution_x, S.render.resolution_y = W, H; S.render.film_transparent = False
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
S.render.filepath = OUT; S.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True); print('DONE', OUT)
