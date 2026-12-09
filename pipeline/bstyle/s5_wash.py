"""Style sample 5 v2 — Wet Paper (Gris-like watercolor art direction, original designs). Blender EEVEE + compositor painting.
A side-on 3D set (pastel houses of very different shapes, slender minimal boy with a long scarf, big low sun) shaded in soft 3-tone
pastel cel, then painted in the compositor: anisotropic Kuwahara (brush pooling), noise displacement (wandering wet edges),
Sobel edge darkening (pigment collecting at edges), paper granulation + bloom of light. python3 s5_wash.py OUT.png [W H]"""
import sys, math, random, bpy
sys.path.insert(0, __file__.rsplit('/', 1)[0]); from bkit import *
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s5.png'; W, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (540, 960)
S = reset('BLENDER_EEVEE', W, H); random.seed(12); R = random.random
def P_(name, col, sh): return toon(name, col, sh, edge=(0.3, 0.62), var=0.12, varscale=1.5)
M = dict(skin=P_('skin', '#f6d6bc', '#e0a898'), hair=P_('hair', '#f2cc6a', '#d89a58'), coat=P_('coat', '#4a8aa8', '#3a5a88'), pants=P_('pants', '#ece0cc', '#b8a8b8'), boot=P_('boot', '#8a5a40', '#5a3a48'),
         scarf=P_('scarf', '#e2604a', '#b04a5a'), eye=emit('eye', '#6a4a5a'), blush=emit('blush', '#f4a8a0'), road=P_('road', '#ead2ae', '#c8a8a8'), stone=P_('stone', '#d8b89a', '#b89a9a'),
         grass=P_('grass', '#b6cc84', '#8aa88a'), door=P_('door', '#8a5a40', '#6a4050'), win=P_('win', '#6a9ab0', '#4a6a90'), frame=P_('frame', '#fff4e4', '#d8c8d0'),
         leaf=P_('leaf', '#9cc870', '#6a9a7a'), trunk=P_('trunk', '#8a6a50', '#6a4a50'), mtn=P_('mtn', '#a8b8d8', '#9a9ac0'), mtn2=P_('mtn2', '#c8b8d0', '#a8a0c0'), far=P_('far', '#d8b0a8', '#b8a0b0'),
         fl=[P_('f1', '#e86a7a', '#c04a6a'), P_('f2', '#f4c84a', '#d89a4a'), P_('f3', '#ffffff', '#d8d0e0'), P_('f4', '#9a8ae0', '#7a6ac0')])
PAL = [('#f2c6a8', '#c8604a'), ('#f4e0b8', '#4a8a9a'), ('#e8b8b8', '#8a5a8a'), ('#f0d8a0', '#c8703a'), ('#d8e0c0', '#6a8a50'), ('#f4d0c0', '#5a7ab0')]
WM = [(P_(f'w{i}', a, '#b8a0b0'), P_(f'r{i}', b, '#5a4a6a')) for i, (a, b) in enumerate(PAL)]

# ---------------- set: street along X, houses behind it (y>0), camera looks +Y
fuse([cube((0, 1.2, -0.05), (60, 3.4, 0.1))], 'road', M['road'], voxel=0)
fuse([cube((0, -4, -0.06), (60, 6, 0.1))], 'grassF', M['grass'], voxel=0)
fuse([cube((0, 20, -0.06), (80, 30, 0.1))], 'grassB', M['grass'], voxel=0)
for k in range(120): fuse([sph((random.uniform(-10, 10), random.uniform(0.0, 2.6), 0.01), (random.uniform(0.15, 0.3), random.uniform(0.06, 0.12), 0.02))], 'st', M['stone'], voxel=0)
def house(x, kind, i):
    wall, roof = WM[i % 6]; y0 = 3.6
    w = {1: 1.6, 3: 3.4}.get(kind, 2.6 + R() * 0.5); h = {1: 6.0}.get(kind, 3.4 + R() * 1.8); d = 2.4
    G = []
    G.append(fuse([cube((x, y0 + d / 2, h / 2), (w, d, h))], 'wall', wall, voxel=0.05, lump=0.03, lscale=0.4, smooth=2))
    if kind == 0: G.append(fuse([poly([(x - w / 2 - 0.3, y0 - 0.2, h), (x + w / 2 + 0.3, y0 - 0.2, h), (x, y0 - 0.2, h + w * 0.62), (x - w / 2 - 0.3, y0 + d + 0.2, h), (x + w / 2 + 0.3, y0 + d + 0.2, h), (x, y0 + d + 0.2, h + w * 0.62)], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])], 'roof', roof, voxel=0.05, smooth=2))
    elif kind == 1: G.append(fuse([cone((x, y0 + d / 2, h + 1.0), w * 0.75, 0, 2.0, v=24)], 'roof', roof, voxel=0.05, smooth=2))
    elif kind == 2: G.append(fuse([sph((x, y0 + d / 2, h), (w * 0.62, d * 0.62, w * 0.45))], 'roof', roof, voxel=0.05, smooth=2))
    elif kind == 3: G.append(fuse([poly([(x - w / 2 - 0.2, y0 - 0.2, h), (x, y0 - 0.2, h), (x - w / 4, y0 - 0.2, h + 1.0), (x - w / 2 - 0.2, y0 + d, h), (x, y0 + d, h), (x - w / 4, y0 + d, h + 1.0)], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]),
                                   poly([(x, y0 - 0.2, h), (x + w / 2 + 0.2, y0 - 0.2, h), (x + w / 4, y0 - 0.2, h + 1.0), (x, y0 + d, h), (x + w / 2 + 0.2, y0 + d, h), (x + w / 4, y0 + d, h + 1.0)], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])], 'roof', roof, voxel=0.05, smooth=2))
    else: G.append(fuse([cube((x, y0 + d / 2, h + 0.15), (w + 0.4, d + 0.4, 0.3))], 'roof', roof, voxel=0.05, smooth=2))
    dx = x - w / 2 + 0.55
    fuse([cube((dx, y0 - 0.04, 0.6), (0.65, 0.1, 1.2)), obj_of(lambda: bpy.ops.mesh.primitive_cylinder_add(radius=0.325, depth=0.1, location=(dx, y0 - 0.04, 1.2), rotation=(math.pi / 2, 0, 0)))], 'door', M['door'], voxel=0.02, smooth=1)
    rows = max(1, int((h - 1.8) / 1.3) + 1); cols = 1 if kind == 1 else max(1, round(w / 1.05))
    for rr in range(rows):
        for cc in range(cols):
            if rr == 0 and cc == 0 and kind != 1: continue
            wx = x if kind == 1 else x - w / 2 + (cc + 0.5) * w / cols; wz = 1.5 + rr * 1.3 + (0.4 if kind == 1 else 0)
            if kind == 1: fuse([sph((wx, y0 - 0.03, wz), (0.3, 0.06, 0.4))], 'wn', M['win'], voxel=0.0); continue
            fuse([cube((wx, y0 - 0.03, wz), (0.6, 0.08, 0.75))], 'wf', M['frame'], voxel=0.0); fuse([cube((wx, y0 - 0.07, wz), (0.46, 0.06, 0.6))], 'wn', M['win'], voxel=0.0)
            fuse([cube((wx, y0 - 0.15, wz - 0.42), (0.7, 0.2, 0.12))], 'fb', roof, voxel=0.0)
            for k in range(4): fuse([sph((wx - 0.24 + k * 0.16, y0 - 0.18, wz - 0.32), (0.07, 0.07, 0.07))], 'f', M['fl'][(k + rr) % 4], voxel=0.0)
    if kind == 3:
        for k in range(6): fuse([cube((x - 1.0 + k * 0.4, y0 - 0.45, 2.1), (0.4, 0.9, 0.05), rot=(0.4, 0, 0))], 'aw', roof if k % 2 else M['frame'], voxel=0.0)
x, i = -12, 0
while x < 12:
    kind = i % 5; w = {1: 1.6, 3: 3.4}.get(kind, 2.9); house(x + w / 2, kind, i); x += w + 0.7 + R() * 0.5; i += 1
for k in range(8):
    tx = -10 + k * 2.9 + R(); fuse(limb((tx, 3.1, 0), (tx, 3.1, 2.2), 0.08), 'tr', M['trunk'], voxel=0.02, smooth=1)
    fuse([sph((tx + random.uniform(-0.5, 0.5), 3.1, 2.6 + R() * 0.7), (0.65 + R() * 0.3, 0.5, 0.55 + R() * 0.2)) for _ in range(4)], 'crown', M['leaf'], voxel=0.06, lump=0.04, lscale=0.3, smooth=3)
# far village silhouettes, mountains
x = -20
while x < 20:
    w = 0.8 + R() * 1.2; h = 1.6 + R() * 2.6; fuse([cube((x, 14, h / 2), (w, 1, h)), cone((x, 14, h + 0.5), w * 0.7, 0, 1.0, v=4, rot=(0, 0, math.pi / 4))], 'far', M['far'], voxel=0.08, smooth=2); x += w + R() * 0.4
for x, h, r, m in [(-14, 9, 10, 'mtn'), (-2, 12, 13, 'mtn'), (12, 10, 11, 'mtn'), (-8, 7, 9, 'mtn2'), (7, 8, 10, 'mtn2')]: fuse([cone((x, 30 if m == 'mtn' else 24, h / 2), r, 0.6, h, v=48)], m, M[m], voxel=0.0)
# foreground flowers (soft, out of focus later by the paint)
for k in range(40): fuse([sph((random.uniform(-5, 5), random.uniform(-2.4, -1.2), random.uniform(0.05, 0.3)), (0.09, 0.09, 0.09))], 'ff', random.choice(M['fl']), voxel=0.0)

# ---------------- the boy: slender, long coat, long trailing scarf, walking right (side-on, face turned 3/4 to us)
B = bpy.data.objects.new('boy', None); COL().objects.link(B); B.location = (-0.6, 1.3, 0); B.rotation_euler = (0, 0, math.radians(-25))
def P(o): o.parent = B; return o
# legs mid-stride (+x forward)
P(fuse(limb((0.0, 0, 0.92), (0.2, 0, 0.5), 0.055, 0.05) + limb((0.2, 0, 0.5), (0.33, 0, 0.08), 0.05, 0.045), 'legF', M['pants'], voxel=0.008, smooth=2))
P(fuse(limb((0.0, 0.03, 0.92), (-0.12, 0.03, 0.5), 0.055, 0.05) + limb((-0.12, 0.03, 0.5), (-0.32, 0.03, 0.18), 0.05, 0.045), 'legB', M['pants'], voxel=0.008, smooth=2))
P(fuse([sph((0.38, 0, 0.05), (0.1, 0.055, 0.05)), sph((-0.36, 0.03, 0.12), (0.1, 0.055, 0.05), rot=(0, 0.6, 0))], 'boots', M['boot'], voxel=0.008, smooth=2))
# coat: long tapered cone flaring with the stride
P(fuse([cone((0.0, 0, 1.2), 0.24, 0.15, 0.75, rot=(0, -0.1, 0)), sph((0, 0, 1.55), (0.17, 0.13, 0.12))], 'coat', M['coat'], voxel=0.01, smooth=3))
P(fuse(limb((0.08, -0.02, 1.58), (0.3, -0.05, 1.3), 0.045) + limb((0.3, -0.05, 1.3), (0.42, -0.06, 1.05), 0.04), 'armF', M['coat'], voxel=0.008, smooth=2))
P(fuse(limb((-0.06, 0.04, 1.58), (-0.22, 0.05, 1.3), 0.045) + limb((-0.22, 0.05, 1.3), (-0.3, 0.05, 1.05), 0.04), 'armB', M['coat'], voxel=0.008, smooth=2))
P(fuse([sph((0.44, -0.06, 0.99), (0.045, 0.04, 0.06)), sph((-0.31, 0.05, 0.99), (0.045, 0.04, 0.06))], 'hands', M['skin'], voxel=0.006, smooth=2))
# scarf ring + very long tail streaming back in the wind
P(fuse([obj_of(lambda: bpy.ops.mesh.primitive_torus_add(major_radius=0.1, minor_radius=0.05, location=(0, 0, 1.66))),
        tube([(-0.05, 0.02, 1.66)] + [(-0.15 - u * 1.6, 0.05 + u * 0.3, 1.66 + 0.12 * math.sin(u * 7) + u * 0.25) for u in (0.15, 0.35, 0.55, 0.75, 1.0)], 0.05, taper=[1, 1, 0.95, 0.9, 0.8, 0.6])], 'scarf', M['scarf'], voxel=0.01, smooth=2))
# small head, minimal face, swept blond hair
P(fuse([sph((0.03, 0, 1.86), (0.13, 0.12, 0.15)), limb((0, 0, 1.66), (0.02, 0, 1.76), 0.045)], 'head', M['skin'], voxel=0.006, smooth=3))
for s in (-1, 1):
    pass
P(fuse([tube([(0.06, -0.115, 1.88), (0.09, -0.125, 1.865), (0.12, -0.11, 1.88)], 0.007)], 'eye', M['eye'], voxel=0))
P(fuse([sph((0.1, -0.1, 1.82), (0.03, 0.01, 0.018))], 'blush', M['blush'], voxel=0))
P(fuse([sph((0.0, 0.01, 1.94), (0.145, 0.13, 0.1), rot=(0, -0.3, 0)), tube([(0.1, -0.06, 1.98), (-0.12, 0.0, 2.02), (-0.34, 0.04, 1.96), (-0.48, 0.06, 1.9)], 0.06, taper=[1, 1, 0.6, 0.15]),
        tube([(0.12, -0.08, 1.95), (0.16, -0.09, 1.88), (0.13, -0.1, 1.82)], 0.035, taper=[1, 0.7, 0.2])], 'hair', M['hair'], voxel=0.007, smooth=3))

# ---------------- sky card with big soft sun, light, camera
sw, sh = 1200, 1400; im = Image.new('RGB', (sw, sh)); d = ImageDraw.Draw(im)
for yy in range(sh): t = yy / sh; d.line([0, yy, sw, yy], fill=tuple(int(a + (b - a) * min(1, t * 1.3)) for a, b in zip((150, 196, 226), (248, 230, 204))))
glow = Image.new('L', (sw, sh), 0); dg = ImageDraw.Draw(glow); dg.ellipse([760 - 330, 560 - 330, 760 + 330, 560 + 330], fill=150); glow = glow.filter(ImageFilter.GaussianBlur(90))
im = Image.composite(Image.new('RGB', (sw, sh), (255, 236, 176)), im, glow); d = ImageDraw.Draw(im); d.ellipse([760 - 150, 560 - 150, 760 + 150, 560 + 150], fill=(255, 214, 106))
for x, yy, s in [(250, 300, 1), (520, 520, 0.7), (980, 700, 0.8), (150, 760, 0.6)]:
    for k in range(5): d.ellipse([x + (k - 2) * 70 * s - 90 * s, yy - 26 * s + (k % 2) * 8, x + (k - 2) * 70 * s + 90 * s, yy + 26 * s + (k % 2) * 8], fill=(255, 250, 244))
img = pil_image('sky', im.filter(ImageFilter.GaussianBlur(2)))
card = poly([(-30, 0, -4), (30, 0, -4), (30, 0, 66), (-30, 0, 66)], [(0, 1, 2, 3)], 'sky'); card.location = (0, 45, 0); card.data.uv_layers.new(); uv = card.data.uv_layers[0].data
for k, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv[k].uv = c
m = bpy.data.materials.new('skym'); m.use_nodes = True; N = m.node_tree.nodes
for n in list(N):
    if n.type != 'OUTPUT_MATERIAL': N.remove(n)
t = N.new('ShaderNodeTexImage'); t.image = img; e = N.new('ShaderNodeEmission'); m.node_tree.links.new(t.outputs[0], e.inputs[0]); m.node_tree.links.new(e.outputs[0], N['Material Output'].inputs['Surface']); setmat(card, m)
sun((55, 0, 210), energy=3.5, col='#fff0d8', angle=8)
world_color('#e8dce8', 0.8)
camera((0.3, -6.0, 2.3), (0.3, 4, 3.6), lens=28)
S.eevee.taa_render_samples = 24
# ---------------- paint it: Kuwahara -> wet edges -> pigment pooling -> paper
def noise_img(name, scale, blur):
    nz = Image.effect_noise((W // scale + 1, H // scale + 1), 60).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(blur)); return pil_image(name, Image.merge('RGB', [nz, nz, nz]))
C = Comp()
k = C.node('CompositorNodeKuwahara'); k.inputs['Type'].default_value = 'Anisotropic'; k.inputs['Size'].default_value = round(7 * W / 540); k.inputs['Sharpness'].default_value = 0.4; k.inputs['Eccentricity'].default_value = 1.0; C.chain(k)
dn = C.node('CompositorNodeImage', image=noise_img('wob', 24, 6)); dm = C.node('CompositorNodeDisplace'); dm.inputs['Extension X'].default_value = 'Extend'; dm.inputs['Extension Y'].default_value = 'Extend'; C.link(C.cur, dm.inputs['Image'])
xy = C.node('ShaderNodeVectorMath'); xy.operation = 'SCALE'; C.link(dn.outputs[0], xy.inputs[0]); xy.inputs['Scale'].default_value = 9.0 * W / 540
off = C.node('ShaderNodeVectorMath'); off.operation = 'ADD'; C.link(xy.outputs[0], off.inputs[0]); off.inputs[1].default_value = (-4.5 * W / 540, -4.5 * W / 540, 0); C.link(off.outputs[0], dm.inputs['Displacement']); C.cur = dm.outputs[0]
fl = C.node('CompositorNodeFilter'); fl.inputs['Type'].default_value = 'Sobel'; C.link(C.cur, fl.inputs['Image']); fb = C.node('CompositorNodeBlur'); fb.inputs['Size'].default_value = (3 * W // 540, 3 * W // 540); C.link(fl.outputs[0], fb.inputs[0]); C.mix(0.1, fb.outputs[0], 'SUBTRACT')
gr = Image.new('L', (W, H), 255); dg = ImageDraw.Draw(gr)
for _ in range(int(W * H * 0.15)): dg.point((int(R() * W), int(R() * H)), fill=int(175 + R() * 80))
blot = Image.effect_noise((W // 40 + 1, H // 40 + 1), 50).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(20)); gr = Image.blend(gr, Image.eval(blot, lambda v: 200 + v * 55 // 255), 0.5)
bl = Image.merge('RGB', [Image.effect_noise((W // 60 + 1, H // 60 + 1), 70).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(25)) for _ in range(3)])
bi = C.node('CompositorNodeImage', image=pil_image('blot', bl)); C.mix(0.2, bi.outputs[0], 'SOFT_LIGHT')
pi = C.node('CompositorNodeImage', image=pil_image('paper', Image.merge('RGB', [gr, gr, gr]))); C.mix(1.0, pi.outputs[0], 'MULTIPLY')
hs = C.node('CompositorNodeHueSat'); hs.inputs['Saturation'].default_value = 1.25; C.chain(hs)
C.glare('Bloom', threshold=0.85, strength=0.5); C.finish()
render(OUT)
