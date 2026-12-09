"""Shared Blender (bpy) helpers for the style samples: modelling (fused clay-like parts, curves, limbs),
toon materials (Shader-to-RGB ramps + rim + brush noise), lights, camera, compositor, line art, pixel textures."""
import bpy, bmesh, math, random
from mathutils import Vector, Euler

def reset(engine='BLENDER_EEVEE', W=540, H=960):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene; S.render.engine = engine; S.render.resolution_x, S.render.resolution_y = W, H
    S.view_settings.view_transform = 'Standard'; S.render.image_settings.file_format = 'PNG'
    return S
COL = lambda: bpy.context.collection
def hexc(h, a=1.0): return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)) + (a,)
def active(o):
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
def obj_of(op): op(); return bpy.context.active_object
def sph(loc, scale, rot=(0, 0, 0), seg=40):
    o = obj_of(lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=loc)); o.scale = scale; o.rotation_euler = rot; return o
def cube(loc, size, rot=(0, 0, 0)):
    o = obj_of(lambda: bpy.ops.mesh.primitive_cube_add(location=loc)); o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); o.rotation_euler = rot; return o
def cone(loc, r1, r2, depth, rot=(0, 0, 0), v=32):
    o = obj_of(lambda: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r1, radius2=r2, depth=depth, location=loc)); o.rotation_euler = rot; return o
def limb(a, b, r, r2=None):
    a, b = Vector(a), Vector(b); d = b - a; r2 = r2 if r2 is not None else r
    c = cone((a + b) / 2, r, r2, d.length); c.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return [c, sph(a, (r, r, r), seg=24), sph(b, (r2, r2, r2), seg=24)]
def tube(pts, r, taper=None, caps=True, res=6):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = caps
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for i, (p, q) in enumerate(zip(sp.bezier_points, pts)):
        p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
        if taper: p.radius = taper[i]
    o = bpy.data.objects.new('t', cu); COL().objects.link(o); active(o); bpy.ops.object.convert(target='MESH'); return bpy.context.active_object
def poly(verts, faces, name='poly'):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = bpy.data.objects.new(name, me); COL().objects.link(o); return o
NTEX = {}
def noise_tex(scale):
    k = round(scale, 3)
    if k not in NTEX: t = bpy.data.textures.new(f'n{k}', 'CLOUDS'); t.noise_scale = scale; t.noise_depth = 2; NTEX[k] = t
    return NTEX[k]
def fuse(parts, name, mat, voxel=0.01, lump=0.0, lscale=0.25, smooth=4, parent=None, apply=False):
    parts = [p for x in parts for p in (x if isinstance(x, list) else [x])]
    for x in bpy.context.selected_objects: x.select_set(False)
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if len(parts) > 1: bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name
    if voxel:
        r = o.modifiers.new('remesh', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
        if smooth: s = o.modifiers.new('smooth', 'SMOOTH'); s.factor = 0.6; s.iterations = smooth
    else: bpy.ops.object.shade_smooth()
    if lump:
        d = o.modifiers.new('lump', 'DISPLACE'); d.texture = noise_tex(lscale); d.strength = lump; d.texture_coords = 'GLOBAL'
    o.data.materials.clear(); o.data.materials.append(mat)
    if parent: o.parent = parent
    if apply: active(o); bpy.ops.object.convert(target='MESH')
    return o
def setmat(o, m): o.data.materials.clear(); o.data.materials.append(m); return o
def flat(o): active(o); bpy.ops.object.shade_flat(); return o
def smooth_shade(o): active(o); bpy.ops.object.shade_smooth(); return o

# ---------------- toon material: lit -> ramp -> shadow/lit colours (+ rim, + noise variation)
def toon(name, col, shadow=None, edge=(0.42, 0.5), rim=0.0, rimcol='#fff6e0', var=0.08, varscale=4.0, streak=0.0, stripes=0.0, tex=None, alpha_clip=False, emis_only=True, light_mix=0.0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    for n in list(N):
        if n.type != 'OUTPUT_MATERIAL': N.remove(n)
    out = N['Material Output']
    dif = N.new('ShaderNodeBsdfDiffuse'); s2r = N.new('ShaderNodeShaderToRGB'); L.new(dif.outputs[0], s2r.inputs[0])
    bw = N.new('ShaderNodeRGBToBW'); L.new(s2r.outputs['Color'], bw.inputs[0])
    ramp = N.new('ShaderNodeMapRange'); ramp.interpolation_type = 'SMOOTHSTEP'; ramp.inputs['From Min'].default_value = edge[0]; ramp.inputs['From Max'].default_value = edge[1]; L.new(bw.outputs[0], ramp.inputs['Value'])
    lit = hexc(col); sh = hexc(shadow) if shadow else tuple(c * 0.45 for c in lit[:3]) + (1,)
    tc = N.new('ShaderNodeTexCoord')
    base_lit = N.new('ShaderNodeRGB'); base_lit.outputs[0].default_value = lit; base_sh = N.new('ShaderNodeRGB'); base_sh.outputs[0].default_value = sh
    lit_s, sh_s = base_lit.outputs[0], base_sh.outputs[0]
    if tex:
        img = N.new('ShaderNodeTexImage'); img.image = tex; img.interpolation = 'Closest'; L.new(tc.outputs['UV'], img.inputs[0])
        m1 = N.new('ShaderNodeMix'); m1.data_type = 'RGBA'; m1.blend_type = 'MULTIPLY'; m1.inputs['Factor'].default_value = 1; L.new(img.outputs['Color'], m1.inputs['A']); L.new(base_lit.outputs[0], m1.inputs['B']); lit_s = m1.outputs['Result']
        m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs['Factor'].default_value = 1; L.new(img.outputs['Color'], m2.inputs['A']); L.new(base_sh.outputs[0], m2.inputs['B']); sh_s = m2.outputs['Result']
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; L.new(ramp.outputs['Result'], mix.inputs['Factor']); L.new(sh_s, mix.inputs['A']); L.new(lit_s, mix.inputs['B'])
    cur = mix.outputs['Result']
    if var:
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = varscale; nz.inputs['Detail'].default_value = 3; L.new(tc.outputs['Object'], nz.inputs['Vector'])
        if streak: mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (streak, streak, 1.0); L.new(tc.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs[0], nz.inputs['Vector'])
        mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 1 - var; mr.inputs['To Max'].default_value = 1 + var; L.new(nz.outputs['Fac'], mr.inputs['Value'])
        mv = N.new('ShaderNodeVectorMath'); mv.operation = 'SCALE'; L.new(cur, mv.inputs[0]); L.new(mr.outputs['Result'], mv.inputs['Scale']); cur = mv.outputs[0]
    if stripes:
        wv = N.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'Z'; wv.wave_profile = 'SAW'; wv.inputs['Scale'].default_value = stripes; wv.inputs['Distortion'].default_value = 1.5; L.new(tc.outputs['Object'], wv.inputs['Vector'])
        mr2 = N.new('ShaderNodeMapRange'); mr2.inputs['To Min'].default_value = 0.8; mr2.inputs['To Max'].default_value = 1.05; L.new(wv.outputs['Fac'], mr2.inputs['Value'])
        mv2 = N.new('ShaderNodeVectorMath'); mv2.operation = 'SCALE'; L.new(cur, mv2.inputs[0]); L.new(mr2.outputs['Result'], mv2.inputs['Scale']); cur = mv2.outputs[0]
    if rim:
        lw = N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.35
        rr = N.new('ShaderNodeMapRange'); rr.inputs['From Min'].default_value = 0.55; rr.inputs['From Max'].default_value = 0.75; rr.inputs['To Max'].default_value = rim; L.new(lw.outputs['Facing'], rr.inputs['Value'])
        rl = N.new('ShaderNodeMath'); rl.operation = 'MULTIPLY'; L.new(rr.outputs['Result'], rl.inputs[0]); L.new(ramp.outputs['Result'], rl.inputs[1])
        ma = N.new('ShaderNodeMix'); ma.data_type = 'RGBA'; ma.blend_type = 'ADD'; L.new(rl.outputs[0], ma.inputs['Factor']); L.new(cur, ma.inputs['A']); ma.inputs['B'].default_value = hexc(rimcol); cur = ma.outputs['Result']
    em = N.new('ShaderNodeEmission'); L.new(cur, em.inputs[0])
    if alpha_clip and tex:
        tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); L.new(img.outputs['Alpha'], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs['Surface'])
        m.surface_render_method = 'DITHERED'
    else: L.new(em.outputs[0], out.inputs['Surface'])
    return m
def emit(name, col, strength=1.0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes
    for n in list(N):
        if n.type != 'OUTPUT_MATERIAL': N.remove(n)
    e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = hexc(col); e.inputs[1].default_value = strength; m.node_tree.links.new(e.outputs[0], N['Material Output'].inputs['Surface']); return m
def pil_image(name, pil):
    w, h = pil.size; img = bpy.data.images.new(name, w, h, alpha=True); px = []
    data = pil.convert('RGBA').transpose(1).tobytes()  # flip vertically for Blender
    img.pixels.foreach_set([b / 255 for b in data]); img.pack(); return img

# ---------------- lights, camera, world
def sun(rot_deg, energy=3.0, col='#fff2dc', angle=2.0):
    d = bpy.data.lights.new('sun', 'SUN'); d.energy = energy; d.color = hexc(col)[:3]; d.angle = math.radians(angle)
    o = bpy.data.objects.new('sun', d); COL().objects.link(o); o.rotation_euler = tuple(math.radians(a) for a in rot_deg); return o
def point(loc, energy, col='#ffd890', r=0.05):
    d = bpy.data.lights.new('pt', 'POINT'); d.energy = energy; d.color = hexc(col)[:3]; d.shadow_soft_size = r; o = bpy.data.objects.new('pt', d); COL().objects.link(o); o.location = loc; return o
def camera(loc, target, lens=35, fstop=None, focus=None, ortho=None):
    cd = bpy.data.cameras.new('cam'); cd.lens = lens; cd.clip_end = 1000
    if ortho: cd.type = 'ORTHO'; cd.ortho_scale = ortho
    c = bpy.data.objects.new('cam', cd); COL().objects.link(c); c.location = loc; c.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = c
    if fstop:
        cd.dof.use_dof = True; cd.dof.aperture_fstop = fstop; f = bpy.data.objects.new('focus', None); COL().objects.link(f); f.location = focus; cd.dof.focus_object = f
    return c
def world_color(col, strength=1.0):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = hexc(col); b.inputs[1].default_value = strength; return w
def sky_dome(name, top, bottom, sun_dir=None, sun_col='#fff4d0', horizon=0.0, glow=0.0):
    """big inverted sphere with emission gradient (+ optional sun disc) so the sky is art-directed"""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    for n in list(N):
        if n.type != 'OUTPUT_MATERIAL': N.remove(n)
    tc = N.new('ShaderNodeTexCoord'); nrm = N.new('ShaderNodeVectorMath'); nrm.operation = 'NORMALIZE'; L.new(tc.outputs['Object'], nrm.inputs[0])
    sep = N.new('ShaderNodeSeparateXYZ'); L.new(nrm.outputs[0], sep.inputs[0])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = horizon; mr.inputs['From Max'].default_value = 0.6; L.new(sep.outputs['Z'], mr.inputs['Value'])
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = hexc(bottom); cr.color_ramp.elements[1].color = hexc(top); L.new(mr.outputs['Result'], cr.inputs[0])
    cur = cr.outputs[0]
    if sun_dir:
        dp = N.new('ShaderNodeVectorMath'); dp.operation = 'DOT_PRODUCT'; dp.inputs[1].default_value = Vector(sun_dir).normalized(); L.new(nrm.outputs[0], dp.inputs[0])
        disc = N.new('ShaderNodeMapRange'); disc.inputs['From Min'].default_value = 0.9985; disc.inputs['From Max'].default_value = 0.9992; L.new(dp.outputs['Value'], disc.inputs['Value'])
        hal = N.new('ShaderNodeMapRange'); hal.inputs['From Min'].default_value = 0.9; hal.inputs['From Max'].default_value = 1.0; hal.inputs['To Max'].default_value = glow; L.new(dp.outputs['Value'], hal.inputs['Value'])
        add = N.new('ShaderNodeMath'); add.operation = 'ADD'; L.new(disc.outputs['Result'], add.inputs[0]); L.new(hal.outputs['Result'], add.inputs[1])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'ADD'; L.new(add.outputs[0], mx.inputs['Factor']); L.new(cur, mx.inputs['A']); mx.inputs['B'].default_value = hexc(sun_col); cur = mx.outputs['Result']
    e = N.new('ShaderNodeEmission'); L.new(cur, e.inputs[0]); L.new(e.outputs[0], N['Material Output'].inputs['Surface'])
    o = sph((0, 0, 0), (600, 600, 600), seg=48); smooth_shade(o); setmat(o, m); o.visible_shadow = False; return o

# ---------------- compositor
class Comp:
    def __init__(self):
        S = bpy.context.scene; self.ng = bpy.data.node_groups.new('comp', 'CompositorNodeTree'); S.compositing_node_group = self.ng
        self.ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
        self.rl = self.ng.nodes.new('CompositorNodeRLayers'); self.out = self.ng.nodes.new('NodeGroupOutput'); self.cur = self.rl.outputs['Image']
    def node(self, t, **inp):
        n = self.ng.nodes.new(t)
        for k, v in inp.items():
            if k in n.inputs: n.inputs[k].default_value = v
            else: setattr(n, k, v)
        return n
    def chain(self, n, inp=0, out=0): self.ng.links.new(self.cur, n.inputs[inp]); self.cur = n.outputs[out]; return n
    def link(self, a, b): self.ng.links.new(a, b)
    def mix(self, fac, b, blend='MIX', a=None):
        m = self.ng.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = blend
        if isinstance(fac, (int, float)): m.inputs['Factor'].default_value = fac
        else: self.ng.links.new(fac, m.inputs['Factor'])
        self.ng.links.new(a or self.cur, m.inputs[6])
        if isinstance(b, tuple): m.inputs[7].default_value = b
        else: self.ng.links.new(b, m.inputs[7])
        self.cur = m.outputs[2]; return m
    def maprange(self, src, a, b, c=0.0, d=1.0):
        m = self.ng.nodes.new('ShaderNodeMapRange'); self.ng.links.new(src, m.inputs[0]); m.inputs[1].default_value = a; m.inputs[2].default_value = b; m.inputs[3].default_value = c; m.inputs[4].default_value = d; return m.outputs[0]
    def glare(self, kind='Bloom', threshold=0.8, strength=1.0, size=None):
        g = self.ng.nodes.new('CompositorNodeGlare'); g.inputs['Type'].default_value = kind; g.inputs['Threshold'].default_value = threshold; g.inputs['Strength'].default_value = strength
        if size is not None: g.inputs['Size'].default_value = size
        return self.chain(g)
    def vignette(self, amount=0.3, size=(0.95, 0.85)):
        e = self.ng.nodes.new('CompositorNodeEllipseMask'); e.inputs['Size'].default_value = size
        b = self.ng.nodes.new('CompositorNodeBlur'); sc = bpy.context.scene.render.resolution_x / 540; b.inputs['Size'].default_value = (200 * sc, 200 * sc); self.ng.links.new(e.outputs[0], b.inputs[0])
        inv = self.maprange(b.outputs[0], 0, 1, amount, 0); return self.mix(inv, hexc('#1a1020'), 'MIX')
    def finish(self): self.ng.links.new(self.cur, self.out.inputs[0])
def lineart(radius=1.0, col='#1a1410', opacity=1.0, crease=140):
    bpy.ops.object.grease_pencil_add(type='LINEART_SCENE'); g = bpy.context.active_object; md = g.modifiers[0]
    md.radius = radius / 1000.0 * 1.0; md.crease_threshold = math.radians(crease)
    mat = g.data.materials[0] if g.data.materials else None
    if mat and mat.grease_pencil: mat.grease_pencil.color = hexc(col)[:3] + (opacity,)
    return g
def render(path):
    S = bpy.context.scene; S.render.filepath = path; bpy.ops.render.render(write_still=True); print('DONE', path)
