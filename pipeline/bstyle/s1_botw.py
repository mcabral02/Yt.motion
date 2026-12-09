"""Style sample 1 v2 — Wild Breath (Zelda BotW-like art direction, original designs). Blender EEVEE.
Sculpted (voxel-fused) anime teen with geometry eyes and chunky clump hair, soft 2-tone cel via Shader-to-RGB with cool shadows,
warm rim light, Hateno-like village (plaster + timber + stone + thatch/shingle), particle grass, bunting, puffy trees,
blue aerial perspective from the mist pass, bloom, subtle line art.  python3 s1_botw.py OUT.png [W H]"""
import sys, math, random, bpy
sys.path.insert(0, __file__.rsplit('/', 1)[0]); from bkit import *
from mathutils import Vector
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s1.png'; W, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (540, 960)
S = reset('BLENDER_EEVEE', W, H); random.seed(3)
SH = '#6a7fb0'  # cool shadow tint mixed into every shadow colour
def T(name, col, sh=None, **k):
    if sh is None: c = hexc(col); s = hexc(SH); sh = '#%02x%02x%02x' % tuple(int(((c[i] * 0.55 + s[i] * 0.18) ** (1 / 2.2)) * 255) for i in range(3))
    return toon(name, col, sh, **k)
M = dict(skin=T('skin', '#f6d2b0', '#d79a86', rim=0.25, var=0.02), tunic=T('tunic', '#2f8a90', rim=0.35), trim=T('trim', '#efe2b8'), shirt=T('shirt', '#f1e9d6', rim=0.3),
         pants=T('pants', '#5c4b3c', rim=0.2), boot=T('boot', '#7c5234', rim=0.25, streak=8), belt=T('belt', '#5a3a22'), gold=T('gold', '#e2b850', rim=0.6),
         scarf=T('scarf', '#cc4a36', rim=0.35), bag=T('bag', '#a87a48', rim=0.2), wrap=T('wrap', '#e6d6b0'),
         hair=T('hair', '#f6cf5e', '#c88a3a', rim=0.55, rimcol='#fff3c0', var=0.05, varscale=9, streak=5),
         white=emit('ewhite', '#fbf8f4'), iris=emit('eiris', '#2c74a8'), iris2=emit('eiris2', '#7fc8e0'), pupil=emit('epupil', '#0e1a2a'), lash=emit('elash', '#2a1a14'), brow=emit('ebrow', '#b8863a'), mouth=emit('emouth', '#9a4a3a'),
         plaster=T('plaster', '#f3ead8', rim=0.1, var=0.05, varscale=2), timber=T('timber', '#6e4a2e', streak=10, var=0.12), stone=T('stone', '#a7a296', var=0.16, varscale=7),
         thatch=T('thatch', '#dcb562', '#9a7a48', var=0.16, varscale=14, streak=0.15), shingle=T('shingle', '#b6553c', stripes=14), shingleB=T('shingleB', '#4a72a0', stripes=14), shingleG=T('shingleG', '#5e8a4a', stripes=14),
         win=T('win', '#2e3a48'), shutter=T('shutter', '#4a86a8', streak=10), shutter2=T('shutter2', '#7a9a4a', streak=10), wood=T('wood', '#8a5a36', streak=10, var=0.12),
         ground=T('ground', '#78a84a', var=0.12, varscale=0.8), road=T('road', '#d9c08e', '#a8957a', var=0.12, varscale=1.2), flag=T('flagr', '#c94a36'), flag2=T('flagy', '#f0c75e'), flag3=T('flagt', '#3f8a9a'), flag4=T('flagw', '#f4ecd6'),
         leaf=T('leaf', '#69a83e', '#3c6e48', rim=0.4, rimcol='#e8ffb0', var=0.1, varscale=3), leafp=T('leafp', '#f3b8c6', '#b87a98', rim=0.4, var=0.08), trunk=T('trunk', '#6e5236', streak=8),
         hill=T('hill', '#5f9a40', '#4a7058', var=0.1, varscale=0.2), mount=T('mount', '#8aa2c4', '#6a7aa8'), snow=T('snow', '#ffffff', '#b8c8e8'), cloud=T('cloud', '#ffffff', '#c4d2ea', edge=(0.3, 0.45)),
         flagst=T('flagst', '#cdb48a', '#a08c74'), grass=T('grass', '#86bc4c', '#4e7a40', var=0.15, varscale=3), lamp=emit('lamp', '#ffe6a0', 2.0), flower=[emit(f'fl{i}', c, 1.0) for i, c in enumerate(['#ffffff', '#f6d65a', '#7aa8e8', '#f08aa8'])])

# ---------------- the boy
def boy(base, yaw):
    B = bpy.data.objects.new('boy', None); COL().objects.link(B); B.location = base; B.rotation_euler = (0, 0, math.radians(yaw))
    # tunic: chest + waist + flared skirt + shoulders
    fuse([sph((0, 0, 1.13), (0.165, 0.11, 0.13)), sph((0, 0, 0.98), (0.14, 0.095, 0.12)), cone((0, 0.0, 0.82), 0.2, 0.14, 0.24), sph((0.18, 0, 1.2), (0.065, 0.06, 0.06)), sph((-0.18, 0, 1.2), (0.065, 0.06, 0.06))],
         'tunic', M['tunic'], voxel=0.007, smooth=4, parent=B).scale = (1, 1, 1)
    bpy.context.active_object.scale.y = 1.0
    fuse([obj_of(lambda: bpy.ops.mesh.primitive_torus_add(major_radius=0.198, minor_radius=0.016, location=(0, 0, 0.71)))], 'trim', M['trim'], voxel=0.005, smooth=2, parent=B)
    fuse([obj_of(lambda: bpy.ops.mesh.primitive_torus_add(major_radius=0.15, minor_radius=0.022, location=(0, 0, 0.93)))], 'belt', M['belt'], voxel=0.005, smooth=2, parent=B)
    fuse([cube((0, -0.15, 0.93), (0.06, 0.02, 0.045))], 'buckle', M['gold'], voxel=0.004, smooth=1, parent=B)
    fuse([cube((0.17, -0.02, 0.86), (0.13, 0.08, 0.13)), tube([(-0.13, -0.1, 1.2), (0.0, -0.13, 1.06), (0.16, -0.06, 0.92)], 0.012)], 'bag', M['bag'], voxel=0.006, smooth=2, parent=B)
    # arms: shoulder -> elbow (rolled cream sleeve), elbow -> wrist (skin + bracer), hand. Left arm forward, right arm back.
    def arm(s, fwd):
        sh = Vector((s * 0.19, 0, 1.19)); el = sh + Vector((s * 0.04, -0.09 * fwd, -0.25)); wr = el + Vector((s * 0.01, -0.12 * fwd - 0.02, -0.21))
        fuse(limb(sh, el, 0.046, 0.042) + [obj_of(lambda: bpy.ops.mesh.primitive_torus_add(major_radius=0.045, minor_radius=0.018, location=el))], f'sleeve{s}', M['shirt'], voxel=0.006, smooth=3, parent=B)
        fuse(limb(el, wr, 0.036, 0.032) + [sph(wr + Vector((0, -0.01 * fwd, -0.06)), (0.035, 0.028, 0.05)), sph(wr + Vector((-s * 0.025, -0.02, -0.045)), (0.012, 0.012, 0.022))], f'farm{s}', M['skin'], voxel=0.005, smooth=3, parent=B)
        fuse([cone(el + (wr - el) * 0.6, 0.042, 0.038, 0.1, rot=(wr - el).to_track_quat('Z', 'Y').to_euler())], f'bracer{s}', M['boot'], voxel=0.005, smooth=2, parent=B)
    arm(-1, 1); arm(1, -1)
    # legs: left forward (toward camera), right back
    def leg(s, fwd):
        hip = Vector((s * 0.085, 0, 0.86)); kn = hip + Vector((0, -0.13 * fwd, -0.4)); an = kn + Vector((0, 0.02 * fwd + (0.12 if fwd < 0 else 0), -0.38))
        fuse(limb(hip, kn, 0.064, 0.055) + limb(kn, kn + (an - kn) * 0.35, 0.055), f'pant{s}', M['pants'], voxel=0.006, smooth=3, parent=B)
        foot = an + Vector((0, -0.07, -0.03)) if fwd > 0 else an + Vector((0, -0.06, -0.01))
        fuse(limb(kn + (an - kn) * 0.3, an, 0.062, 0.057) + [sph(foot, (0.062, 0.11, 0.05), rot=(0.0 if fwd > 0 else 0.5, 0, 0))], f'boot{s}', M['boot'], voxel=0.006, smooth=3, parent=B)
        for k in range(3): fuse([obj_of(lambda: bpy.ops.mesh.primitive_torus_add(major_radius=0.06, minor_radius=0.009, location=kn + (an - kn) * (0.45 + k * 0.15)))], f'wrap{s}{k}', M['wrap'], voxel=0.004, smooth=1, parent=B)
    leg(-1, 1); leg(1, -1)
    # neck + scarf (ring + two tails blowing back-right)
    fuse(limb((0, 0, 1.22), (0, 0.0, 1.34), 0.045), 'neck', M['skin'], voxel=0.005, smooth=2, parent=B)
    sc = obj_of(lambda: bpy.ops.mesh.primitive_torus_add(major_radius=0.075, minor_radius=0.035, location=(0, 0, 1.27)))
    fuse([sc, tube([(0.03, 0.06, 1.26), (0.13, 0.17, 1.2), (0.27, 0.27, 1.17)], 0.033, taper=[1, 0.85, 0.55]), tube([(-0.02, 0.07, 1.25), (0.06, 0.2, 1.12), (0.18, 0.3, 1.05)], 0.03, taper=[1, 0.8, 0.5])],
         'scarf', M['scarf'], voxel=0.006, smooth=3, parent=B)
    # head (chin taper) + ears + tiny nose, one skin piece
    zc = 1.45; rx, ry, rz = 0.112, 0.118, 0.135
    hd = sph((0, 0, 0), (1, 1, 1), seg=64); me = hd.data
    for v in me.vertices:
        x, y, z = v.co
        if z < 0: k = (-z) ** 1.5; x *= 1 - 0.3 * k; y *= 1 - 0.1 * k
        if y < 0 and z < 0.2: y *= 1 - 0.06 * max(0, 0.6 - abs(z))
        v.co = (x * rx, y * ry, z * rz + zc)
    fuse([hd, sph((rx * 0.97, 0.005, zc - 0.005), (0.018, 0.026, 0.034)), sph((-rx * 0.97, 0.005, zc - 0.005), (0.018, 0.026, 0.034)), sph((0, -ry * 0.98, zc - 0.035), (0.012, 0.012, 0.014))], 'head', M['skin'], voxel=0.004, smooth=3, parent=B)
    hs = lambda az, el, k=1.0: Vector((math.sin(az) * math.cos(el) * rx * k, -math.cos(az) * math.cos(el) * ry * k, zc + math.sin(el) * rz * k))
    # painted anime eyes as flat decals on the face
    for s in (-1, 1):
        az = s * 0.42; c = hs(az, -0.02, 1.0); n = (c - Vector((0, 0, zc))).normalized(); rot = n.to_track_quat('-Y', 'Z').to_euler()
        for nm, sc_, off, mat in [('w', (0.03, 0.004, 0.028), 0.0, M['white']), ('i', (0.019, 0.004, 0.024), 0.002, M['iris']), ('i2', (0.014, 0.004, 0.011), 0.0025, M['iris2']), ('p', (0.008, 0.004, 0.012), 0.003, M['pupil']), ('h', (0.006, 0.004, 0.006), 0.0035, M['white'])]:
            p = c + n * off + (Vector((0, 0, -0.008)) if nm == 'i2' else Vector((0, 0, 0))) + (Vector((-s * 0.006, 0, 0.01)) if nm == 'h' else Vector((-s * 0.002, 0, 0)) if nm in 'ip' else Vector((0, 0, 0)))
            e = sph(p, sc_, rot=rot, seg=24); smooth_shade(e); setmat(e, mat); e.parent = B
        a0, a1 = hs(az - s * 0.2, 0.08, 1.03), hs(az + s * 0.2, 0.06, 1.03); top = hs(az, 0.2, 1.045)
        fuse([tube([a0, top, a1, a1 + Vector((s * 0.012, 0.004, 0.006))], 0.0045, taper=[0.5, 1.2, 1, 0.4])], f'lash{s}', M['lash'], voxel=0, parent=B)
        fuse([tube([hs(az - s * 0.17, 0.38, 1.03), hs(az, 0.44, 1.035), hs(az + s * 0.2, 0.4, 1.03)], 0.003, taper=[0.6, 1, 0.5])], f'brow{s}', M['brow'], voxel=0, parent=B)
    fuse([tube([hs(-0.13, -0.42, 1.01), hs(0.0, -0.45, 1.015), hs(0.14, -0.41, 1.01)], 0.0032, taper=[0.5, 1, 0.5])], 'mouth', M['mouth'], voxel=0, parent=B)
    # hair: cap + chunky tapered clumps flowing from the crown over the skull, bangs swept to one side
    parts = [sph((0, 0.01, zc + 0.03), (rx * 1.07, ry * 1.07, rz * 1.02))]
    cut = parts[0].data
    for v in cut.vertices:
        if v.co.z < -0.1 and v.co.y < 0.4: v.co.z = -0.1 + (v.co.z + 0.1) * 0.25
    crown = Vector((0.0, 0.02, zc + rz * 1.02))
    def clump(az, el_end, length=1.0, r=0.032, out=1.16, sweep=0.0):
        p1 = hs(az + sweep * 0.3, 0.75, 1.1); p2 = hs(az + sweep * 0.7, (0.75 + el_end) / 2, 1.13); p3 = hs(az + sweep, el_end, out); p4 = hs(az + sweep * 1.1, el_end - 0.25 * length, out + 0.06)
        parts.append(tube([crown, p1, p2, p3, p4], r, taper=[0.7, 1.0, 1.0, 0.75, 0.15]))
    for k, az in enumerate([-0.55, -0.3, -0.08, 0.15, 0.38]): clump(az, 0.3 - 0.06 * abs(k - 2), r=0.03, sweep=0.22)
    for s in (-1, 1):
        for az, el in [(0.85, 0.05), (1.15, -0.05), (1.45, -0.1)]: clump(s * az, el, r=0.033, sweep=s * 0.1)
    for k in range(7): clump(math.pi + (k - 3) * 0.33, -0.35 - 0.08 * (k % 2), r=0.036, sweep=(k - 3) * 0.04)
    for k in range(5): a = k / 5 * math.tau + 0.4; parts.append(tube([crown + Vector((0, 0, -0.01)), hs(a, 0.95, 1.18), hs(a + 0.3, 0.8, 1.2)], 0.03, taper=[0.6, 1, 0.3]))
    parts.append(tube([crown, crown + Vector((0.02, -0.03, 0.06)), crown + Vector((0.06, -0.02, 0.07))], 0.016, taper=[1, 0.7, 0.2]))
    fuse(parts, 'hair', M['hair'], voxel=0.0045, smooth=3, parent=B)
    return B

# ---------------- village
def house(x, y, side, K):
    G = bpy.data.objects.new('house', None); COL().objects.link(G); G.location = (x, y, 0); G.rotation_euler = (0, 0, (math.pi / 2 - 0.22) if side < 0 else (-math.pi / 2 + 0.22))
    w, d, h, rh = K['w'], K['d'], K['h'], K['rh']; P = lambda o: (setattr(o, 'parent', G), o)[1]
    P(fuse([cube((0, 0, 0.28), (w + 0.16, d + 0.16, 0.56))], 'base', M['stone'], voxel=0.05, lump=0.04, lscale=0.3, smooth=2))
    P(fuse([cube((0, 0, 0.55 + (h - 0.55) / 2), (w, d, h - 0.55)), poly([(-w / 2, -d / 2 + 0.03, h), (w / 2, -d / 2 + 0.03, h), (0, -d / 2 + 0.03, h + rh * 0.9), (-w / 2, d / 2 - 0.03, h), (w / 2, d / 2 - 0.03, h), (0, d / 2 - 0.03, h + rh * 0.9)], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])],
           'wall', M['plaster'], voxel=0.04, lump=0.012, lscale=0.4, smooth=2))
    tb = []
    for sx in (-1, 1):
        for sy in (-1, 1): tb.append(cube((sx * w / 2, sy * d / 2, 0.55 + (h - 0.55) / 2), (0.15, 0.15, h - 0.5)))
    tb.append(cube((0, -d / 2 - 0.02, K['band']), (w + 0.1, 0.12, 0.13)))
    for sx in (-1, 1): tb.append(cube((sx * w * 0.3, -d / 2 - 0.02, K['band'] + 0.6), (0.1, 0.08, 1.3), rot=(0, sx * 0.62, 0)))
    tb.append(cube((0, -d / 2 - 0.02, h - 0.04), (w + 0.1, 0.12, 0.12)))
    P(fuse(tb, 'timber', M['timber'], voxel=0.025, lump=0.01, lscale=0.3, smooth=1))
    if K['roof'] == 'thatch':
        parts = [cube((s * (w / 4 + 0.06), 0, h + rh / 2), (math.hypot(w / 2 + 0.4, rh) + 0.2, d + 0.9, 0.42), rot=(0, s * math.atan2(rh, w / 2 + 0.4), 0)) for s in (-1, 1)]
        P(fuse(parts, 'thatch', M['thatch'], voxel=0.06, lump=0.07, lscale=0.35, smooth=5))
    else:
        for s in (-1, 1): P(fuse([cube((s * (w / 4 + 0.05), 0, h + rh / 2 + 0.06), (math.hypot(w / 2 + 0.35, rh) + 0.1, d + 0.7, 0.14), rot=(0, s * math.atan2(rh, w / 2 + 0.35), 0))], 'roof', M[K['roof']], voxel=0.035, lump=0.015, lscale=0.3, smooth=1))
    if K.get('chim'): P(fuse([cube((w * 0.25, 0.2, h + rh * 0.75), (0.42, 0.42, 1.2))], 'chim', M['stone'], voxel=0.04, lump=0.03, lscale=0.2, smooth=1))
    dx = -w * 0.24
    P(fuse([cube((dx, -d / 2 - 0.03, 0.55 + 0.7), (0.85, 0.1, 1.4)), obj_of(lambda: bpy.ops.mesh.primitive_cylinder_add(radius=0.425, depth=0.1, location=(dx, -d / 2 - 0.03, 1.95), rotation=(math.pi / 2, 0, 0)))], 'door', M['wood'], voxel=0.02, smooth=1))
    P(fuse([cube((dx, -d / 2 - 0.25, 0.5), (1.05, 0.5, 0.12))], 'step', M['stone'], voxel=0.03, lump=0.02, smooth=1))
    def window(wx, wz, box=True, sh=M['shutter']):
        P(fuse([cube((wx, -d / 2 - 0.02, wz), (0.62, 0.08, 0.74))], 'wf', M['timber'], voxel=0.02, smooth=1)); P(fuse([cube((wx, -d / 2 - 0.05, wz), (0.48, 0.06, 0.6))], 'wg', M['win'], voxel=0.0, smooth=0))
        for s in (-1, 1): P(fuse([cube((wx + s * 0.47, -d / 2 - 0.16, wz), (0.28, 0.04, 0.68), rot=(0, 0, s * 0.5))], 'sh', sh, voxel=0.015, smooth=1))
        if box:
            P(fuse([cube((wx, -d / 2 - 0.12, wz - 0.42), (0.72, 0.2, 0.16))], 'fbox', M['wood'], voxel=0.02, smooth=1))
            P(fuse([sph((wx + (k - 3.5) * 0.085, -d / 2 - 0.14, wz - 0.3 + random.uniform(0, 0.05)), (0.05, 0.05, 0.05)) for k in range(8)], 'leaves', M['leaf'], voxel=0.012, smooth=1))
            for k in range(7): f = sph((wx + (k - 3) * 0.09, -d / 2 - 0.2, wz - 0.26 + random.uniform(0, 0.05)), (0.035, 0.035, 0.035), seg=12); smooth_shade(f); setmat(f, random.choice(M['flower'])); P(f)
    window(dx + 1.2, 1.55, True, M['shutter'] if K['w'] > 3.4 else M['shutter2'])
    if h > 3.6: window(-0.65, h - 0.85, random.random() < 0.6); window(0.75, h - 0.85, True, M['shutter2'])
    if K.get('sign'):
        P(fuse(limb((dx - 0.55, -d / 2, 2.4), (dx - 0.55, -d / 2 - 0.65, 2.4), 0.025), 'arm', M['timber'], voxel=0.01, smooth=1)); P(fuse([cube((dx - 0.55, -d / 2 - 0.55, 2.05), (0.05, 0.5, 0.36))], 'sign', M['wood'], voxel=0.015, smooth=1))
    if random.random() < 0.7:
        bx = dx + 1.0
        P(fuse([obj_of(lambda: bpy.ops.mesh.primitive_cylinder_add(radius=0.24, depth=0.6, location=(bx, -d / 2 - 0.5, 0.3)))], 'barrel', M['wood'], voxel=0.02, smooth=2))
        for z in (0.12, 0.48): P(fuse([obj_of(lambda: bpy.ops.mesh.primitive_torus_add(major_radius=0.245, minor_radius=0.018, location=(bx, -d / 2 - 0.5, z)))], 'hoop', M['timber'], voxel=0.008, smooth=1))
    if random.random() < 0.6: P(fuse([cube((dx - 1.05, -d / 2 - 0.45, 0.22), (0.45, 0.45, 0.44)), cube((dx - 1.0, -d / 2 - 0.45, 0.6), (0.34, 0.34, 0.32))], 'crate', M['wood'], voxel=0.02, smooth=1))
    P(fuse([sph((-w / 2 + 0.3 + k * 0.42, -d / 2 - 0.3, 0.28), (0.28, 0.24, 0.3)) for k in range(int(w / 0.5))], 'bush', M['leaf'], voxel=0.03, lump=0.04, lscale=0.2, smooth=2))
def tree(x, y, s, mat):
    fuse(limb((x, y, 0), (x + random.uniform(-0.2, 0.2), y, 2.2 * s), 0.22 * s, 0.12 * s), 'trunk', M['trunk'], voxel=0.04, smooth=2)
    fuse([sph((x + random.uniform(-0.8, 0.8) * s, y + random.uniform(-0.6, 0.6) * s, (2.6 + random.uniform(0, 1.2)) * s), (r := random.uniform(0.7, 1.0) * s, r, r * 0.9)) for _ in range(7)], 'crown', mat, voxel=0.08, lump=0.08, lscale=0.5, smooth=4)
def village():
    g = cube((0, 20, -0.05), (160, 160, 0.1)); setmat(g, M['ground'])
    fuse([cube((0, 15, 0.0), (4.6, 60, 0.04))], 'road', M['road'], voxel=0.0, smooth=0)
    for k in range(90): x, y = random.uniform(-2.0, 2.0), random.uniform(-3, 30); f = fuse([sph((x, y, 0.02), (random.uniform(0.15, 0.3), random.uniform(0.12, 0.22), 0.03))], 'flag', M['flagst'], voxel=0, smooth=0)
    for s in (-1, 1): fuse([sph((s * 2.4, -3 + k * 0.62, 0.05), (0.32, 0.38, 0.12)) for k in range(55)], 'curb', M['stone'], voxel=0.06, lump=0.03, smooth=1)
    kinds = [dict(w=3.6, d=3.4, h=3.2, rh=1.9, roof='shingle', band=1.9, chim=True, sign=True), dict(w=3.2, d=3.6, h=4.3, rh=2.1, roof='thatch', band=2.2),
             dict(w=3.8, d=3.2, h=3.0, rh=1.6, roof='shingleB', band=1.8, chim=True), dict(w=3.0, d=3.4, h=4.6, rh=2.3, roof='shingle', band=2.4, sign=True),
             dict(w=3.4, d=3.3, h=3.4, rh=2.0, roof='thatch', band=2.0), dict(w=3.6, d=3.5, h=3.9, rh=1.8, roof='shingleG', band=2.0, chim=True)]
    y, i = -1.2, 0
    while y < 34: k = kinds[i % 6]; house(-(3.0 + k['d'] / 2), y + k['w'] / 2, -1, k); y += k['w'] + 1.5 + random.uniform(0, 1); i += 1
    y, i = 0.4, 3
    while y < 34: k = kinds[i % 6]; house(3.0 + k['d'] / 2, y + k['w'] / 2, 1, k); y += k['w'] + 1.4 + random.uniform(0, 1); i += 1
    for k in range(14): s = 1 if k % 2 else -1; tree(s * random.uniform(9, 16), random.uniform(0, 45), random.uniform(1.0, 1.5), M['leafp'] if k in (3, 8) else M['leaf'])
    tree(4.6, 14.0, 0.8, M['leafp'])
    # lantern posts + bunting across the street
    for k in range(5):
        for s in (-1, 1):
            x, y = s * 2.75, 1.5 + k * 7; fuse(limb((x, y, 0), (x, y, 3.3), 0.05) + limb((x, y, 3.2), (x - s * 0.3, y, 3.2), 0.03), 'post', M['timber'], voxel=0.015, smooth=1)
            l = sph((x - s * 0.3, y, 3.0), (0.1, 0.1, 0.14)); smooth_shade(l); setmat(l, M['lamp'])
        flags = [M['flag'], M['flag2'], M['flag3'], M['flag4']]
        for j in range(14):
            u = j / 13; px, pz = -2.75 + 5.5 * u, 3.25 - 0.6 * math.sin(u * math.pi)
            f = poly([(px - 0.12, y, pz), (px + 0.12, y, pz), (px, y + 0.02, pz - 0.3)], [(0, 1, 2)], 'fl'); setmat(f, flags[j % 4]); f.rotation_euler = (random.uniform(-0.3, 0.3), 0, 0)
        fuse([tube([(-2.75, y, 3.25), (0, y, 2.62), (2.75, y, 3.25)], 0.006, res=2)], 'rope', M['timber'], voxel=0, smooth=0)
    # grass verges with particle blades
    blade = poly([(-0.02, 0, 0), (0.02, 0, 0), (0.005, 0.0, 0.35), (-0.004, 0, 0.36)], [(0, 1, 2, 3)], 'blade'); setmat(blade, M['grass']); blade.location = (0, -60, 0)
    for s in (-1, 1):
        v = cube((s * 3.25, 14, 0.01), (1.2, 36, 0.02)); setmat(v, M['ground'])
        ps = v.modifiers.new('grass', 'PARTICLE_SYSTEM').particle_system.settings
        ps.type = 'HAIR'; ps.count = 9000; ps.use_advanced_hair = True; ps.render_type = 'OBJECT'; ps.instance_object = blade; ps.particle_size = 1.0; ps.size_random = 0.6
        ps.use_rotations = True; ps.rotation_mode = 'NOR'; ps.phase_factor_random = 2.0; ps.rotation_factor_random = 0.2; ps.hair_length = 1.0; ps.emit_from = 'FACE'
    for k in range(120): s = 1 if k % 2 else -1; f = sph((s * random.uniform(2.75, 3.8), random.uniform(-2, 30), 0.3 + random.uniform(0, 0.08)), (0.045, 0.045, 0.045), seg=12); smooth_shade(f); setmat(f, random.choice(M['flower']))
    # hills, windmill, mountains, clouds
    for x, y, s in [(-35, 75, 24), (28, 85, 28), (0, 100, 32), (-70, 95, 30), (70, 100, 32)]: fuse([sph((x, y, -s * 0.7), (s, s * 0.8, s))], 'hill', M['hill'], voxel=0.0, smooth=0); smooth_shade(bpy.context.active_object)
    for x, y, h, r in [(-80, 210, 60, 70), (10, 240, 85, 90), (90, 215, 55, 65), (-150, 230, 50, 70), (160, 240, 62, 80)]:
        m = cone((x, y, h / 2), r, 0, h, v=48); setmat(m, M['mount']); smooth_shade(m); c = cone((x, y, h * 0.84), r * 0.2, 0, h * 0.32, v=48); setmat(c, M['snow']); smooth_shade(c)
    for x, y, z, s in [(-40, 160, 50, 11), (35, 170, 60, 13), (75, 140, 40, 8), (-95, 190, 64, 14), (5, 200, 75, 12)]:
        fuse([sph((x + (k - 3) * s * 0.6, y, z + math.sin(k * 2.3) * s * 0.25), (s * (0.5 + 0.3 * math.sin(k * 1.9 + 1)), s * 0.45, s * (0.4 + 0.2 * math.sin(k * 1.3)))) for k in range(7)], 'cloud', M['cloud'], voxel=0.6, smooth=4)

boy((-0.25, 0, 0), -14); village()
sky_dome('sky', '#3d86e0', '#cfe6f2', sun_dir=(-0.6, 0.9, 0.55), glow=0.25, horizon=0.0)
sun((44, 0, -32), energy=4.0, col='#fff2d8', angle=1.5)
world_color('#a8c4e8', 0.6)
S.view_layers[0].use_pass_mist = True; S.world.mist_settings.start = 12; S.world.mist_settings.depth = 140; S.world.mist_settings.falloff = 'LINEAR'
camera((0.55, -2.35, 1.12), (-0.3, 1.6, 1.36), lens=30)
lineart(radius=2.2, col='#3a2e2a', opacity=0.55)
S.eevee.taa_render_samples = 32
C = Comp()
C.mix(C.maprange(C.rl.outputs['Mist'], 0, 1, 0, 0.8), (0.62, 0.74, 0.88, 1))
C.glare('Bloom', threshold=0.85, strength=0.6); C.vignette(0.25); C.finish()
render(OUT)
