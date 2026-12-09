"""Style sample 2 v2 — Pixel Diorama (HD-2D / Octopath Traveler-like art direction, original designs). Blender EEVEE.
Hand-pixelled 32x45 sprite (ASCII art -> PNG, nearest filter) standing as a lit, shadow-casting billboard in a real 3D street whose
every surface is pixel art at ~30 px/m (box-projected, no smoothing). Volumetric sun shafts, warm lamps, strong tilt-shift DOF, bloom,
vignette. python3 s2_hd2d.py OUT.png [W H]"""
import sys, math, random, bpy
sys.path.insert(0, __file__.rsplit('/', 1)[0]); from bkit import *
from PIL import Image, ImageDraw
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s2.png'; W, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (540, 960)
S = reset('BLENDER_EEVEE', W, H); random.seed(5); R = random.random
PPM = 30.0

SPRITE = [
"...........OOOOOOO..............", ".........OOHHHHHHHOO............", "........OHHHHHHHHHHHO...........", ".......OHHHHhHHHHHHHHO..........",
"......OHHHHhHHHHHHhHHHO.........", "......OHHHhHHHHHHhHHHHO.........", ".....OHHHhHHHHHHhHHHHHHO........", ".....OHHhHHHHhhHHHHhHHHO........",
".....OhHhHHHhHHHHHhHHhHO........", "....OhhHHhHhHHhHHhHHHhhHO.......", "....OdhhHhhSHHhSHhhHhhhdO.......", "....OdhhhSSSShSSSShSShhdO.......",
"....OddhSSSSSSSSSSSSSSddO.......", "....OdhSOOOOSSSSOOOOShddO.......", "....OdSSWWEESSSSWWEESSddO.......", "....OdSSWEPESSSSWEPESSddO.......",
"....OdSSeEEeSSSSeEEeSSddO.......", "....OSYYSSSSSSSSSSSSYYSdO.......", ".....OSSSSSSSsSSSSSSSSO.........", ".....OsSSSSSMMMSSSSSSsO.........",
"......OsSSSSSSSSSSSsO...........", ".......OOsSSSSSSSsOO............", ".........ORRRRRRRRO.............", "........ORRrRRRRRrRROrO.........",
".......OCTTRRRRRRRRTTCOrrO......", "......OCCtTTTTTTTTTTTUCCOrO.....", "......OCctTTTTTTTTTTTUcCO.O.....", "......OCctTTTTTTTTTTTUcCO.......",
"......OSstTTTTTTTTTTTUSSO.......", "......OSOtBBBBBGGBBBBBOSO.......", "......OSOtTTTTTTTTTTKKOSO.......", ".......OOtTTTTTTTTTTKKOO........",
"........OtTTTTTTTTTTTUO.........", ".......OCCCCCCCCCCCCCCCO........", "........OOLLLLOOLLLLLOO.........", ".........OlLLLO.OLLLlO..........",
".........OlLLLO.OLLLlO..........", ".........OlLLLO.OLLLlO..........", ".........OCCCCO.OCCCCO..........", ".........OKKKKO.OKKKKO..........",
".........OCCCCO.OCCCCO..........", "........OKKKKKO.OKKKKKO.........", ".......OkKKKKKO.OKKKKKkO........", ".......OkkkkkkO.OkkkkkkO........",
"........OOOOOO...OOOOOO........."]
PAL = dict(O='#2a1a24', H='#ffe27a', h='#f2b840', d='#c07a28', S='#ffd8b8', s='#e8a88a', W='#ffffff', E='#3a6ab8', e='#7ac0f0', P='#1a1e3a', R='#e04a3a', r='#a02a2a',
           T='#3aa6a8', t='#267478', U='#6ad0c8', C='#f4ead0', c='#c8b898', B='#6a3e22', G='#f0c850', L='#5a4636', l='#3e2e24', K='#8a5232', k='#5a321e', M='#b84a4a', Y='#ff9a8a')
def sprite_img(rows, pal):
    w = max(len(r) for r in rows); im = Image.new('RGBA', (w, len(rows)), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch in pal: im.putpixel((x, y), tuple(int(pal[ch][i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    return im
def tile(w, h, draw):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 255)); d = ImageDraw.Draw(im); draw(im, d); return im
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def shade_rect(d, x, y, w, h, base, hi, lo):
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=rgb(base)); d.line([x, y, x + w - 1, y], fill=rgb(hi)); d.line([x, y, x, y + h - 1], fill=rgb(hi)); d.line([x, y + h - 1, x + w - 1, y + h - 1], fill=rgb(lo)); d.line([x + w - 1, y, x + w - 1, y + h - 1], fill=rgb(lo))
def cobble(im, d):
    d.rectangle([0, 0, 63, 63], fill=rgb('#6e6458'))
    for row in range(8):
        x = -(row % 2) * 4
        while x < 64: w = 6 + int(R() * 5); shade_rect(d, x + 1, row * 8 + 1, w - 1, 7, random.choice(['#b8ab92', '#a89c84', '#c4b89c', '#9c9078']), '#d8ccb0', '#857a66'); x += w
def grass(im, d):
    d.rectangle([0, 0, 31, 31], fill=rgb('#5f9a3a'))
    for k in range(140): x, y = int(R() * 32), int(R() * 32); d.line([x, y, x, y + int(R() * 2)], fill=rgb(random.choice(['#7ab84a', '#4f8530', '#8ccc58', '#6aa840'])))
def plaster(im, d):
    d.rectangle([0, 0, 31, 31], fill=rgb('#efe3c6'))
    for k in range(70): im.putpixel((int(R() * 32), int(R() * 32)), rgb('#e2d4b2') + (255,) if R() < 0.6 else rgb('#f8efda') + (255,))
def stone(im, d):
    d.rectangle([0, 0, 31, 31], fill=rgb('#5c5650'))
    for row in range(4):
        for k in range(4): shade_rect(d, k * 12 + (row % 2) * 6 - 6 + 1, row * 8 + 1, 11, 7, random.choice(['#a39a8c', '#968d80', '#b0a898']), '#c4bcae', '#7a7268')
def wood(im, d):
    d.rectangle([0, 0, 31, 31], fill=rgb('#6a4a30'))
    for k in range(6):
        d.line([k * 6, 0, k * 6, 31], fill=rgb('#4a3220'))
        for j in range(4): x = k * 6 + 2 + int(R() * 3); y = int(R() * 30); d.line([x, y, x, y + 2], fill=rgb('#7d5a3c'))
def roof(a, b, c):
    def f(im, d):
        d.rectangle([0, 0, 31, 31], fill=rgb(a))
        for row in range(6):
            d.line([0, row * 6 + 5, 31, row * 6 + 5], fill=rgb(c)); d.line([0, row * 6, 31, row * 6], fill=rgb(b))
            for k in range(5): d.line([k * 7 + (row % 2) * 3, row * 6, k * 7 + (row % 2) * 3, row * 6 + 4], fill=rgb(c))
    return f
def window(im, d):
    d.rectangle([0, 0, 17, 21], fill=rgb('#5a3a24')); d.rectangle([2, 2, 15, 19], fill=rgb('#7ab0d8')); d.rectangle([2, 2, 15, 7], fill=rgb('#c8ecff')); d.rectangle([2, 2, 4, 3], fill=rgb('#ffffff'))
    d.rectangle([8, 2, 9, 19], fill=rgb('#5a3a24')); d.rectangle([2, 10, 15, 11], fill=rgb('#5a3a24')); d.rectangle([0, 20, 17, 21], fill=rgb('#7a5234'))
def door(im, d):
    im.paste((0, 0, 0, 0), [0, 0, 20, 36]); d.pieslice([0, 0, 19, 20], 180, 360, fill=rgb('#4a3020')); d.rectangle([0, 10, 19, 35], fill=rgb('#4a3020'))
    d.pieslice([2, 2, 17, 20], 180, 360, fill=rgb('#8a5a34')); d.rectangle([2, 11, 17, 35], fill=rgb('#8a5a34'))
    for k in range(4): d.line([3 + k * 4, 4, 3 + k * 4, 35], fill=rgb('#6a4428'))
    d.rectangle([2, 18, 17, 19], fill=rgb('#3a3a40')); d.rectangle([2, 28, 17, 29], fill=rgb('#3a3a40')); d.rectangle([14, 22, 15, 23], fill=rgb('#f0c850'))
def tree_sprite(seed, blossom):
    random.seed(seed); im = Image.new('RGBA', (56, 72), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([25, 40, 30, 71], fill=rgb('#6a4a30')); d.rectangle([25, 40, 26, 71], fill=rgb('#8a6444')); d.rectangle([21, 68, 34, 71], fill=rgb('#6a4a30'))
    cols = ['#c86a8a', '#f09ab4', '#ffd0dc'] if blossom else ['#3e7a34', '#5fa040', '#8ccc58']
    for k in range(14):
        x, y, r = 8 + R() * 40, 6 + R() * 34, 7 + R() * 6
        for j in range(3): rr = r - j * 2.5; d.ellipse([x - j * 1.5 - rr, y - j * 2 - rr, x - j * 1.5 + rr, y - j * 2 + rr], fill=rgb(cols[j]))
    return outline(im, '#1e2a1a')
def flower_sprite(seed):
    random.seed(seed); im = Image.new('RGBA', (16, 12), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for k in range(6): x, y = 1 + int(R() * 13), 2 + int(R() * 5); d.line([x, y + 2, x, 11], fill=rgb('#4f8530')); d.rectangle([x - 1, y, x, y + 1], fill=rgb(['#ffffff', '#ffd23f', '#ff7a9a', '#8ab8ff'][k % 4]))
    return outline(im, '#24301e')
def outline(im, col):
    w, h = im.size; px = im.load(); a = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] > 0; pts = []
    for y in range(h):
        for x in range(w):
            if not a(x, y) and (a(x - 1, y) or a(x + 1, y) or a(x, y - 1) or a(x, y + 1)): pts.append((x, y))
    for p in pts: px[p] = rgb(col) + (255,)
    return im

IM = {n: pil_image(n, tile(*sz, f)) for n, sz, f in [('cobble', (64, 64), cobble), ('grass', (32, 32), grass), ('plaster', (32, 32), plaster), ('stone', (32, 32), stone), ('wood', (32, 32), wood),
      ('roofR', (32, 32), roof('#b44a36', '#d86a4a', '#7a2e22')), ('roofB', (32, 32), roof('#3d6a9a', '#5a8ac0', '#24426a')), ('roofG', (32, 32), roof('#4f8a4a', '#6aaa5a', '#2f5a30')), ('roofT', (32, 32), roof('#c99a4a', '#e2bc68', '#8a6428'))]}
for n, sz, f in [('win', (18, 22), window), ('door', (20, 36), door)]: IM[n] = pil_image(n, tile(*sz, f))
# pixel materials: lit diffuse (real shadows) + a little emission so pixels stay saturated
def pixmat(name, img, box=True, k=None, alpha=False, emis=0.25):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.9; b.inputs['Specular IOR Level'].default_value = 0.1
    t = N.new('ShaderNodeTexImage'); t.image = img; t.interpolation = 'Closest'; tc = N.new('ShaderNodeTexCoord')
    if box:
        mp = N.new('ShaderNodeMapping'); s = PPM / img.size[0] if k is None else k; mp.inputs['Scale'].default_value = (s, s, s); L.new(tc.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs[0], t.inputs['Vector']); t.projection = 'BOX'; t.projection_blend = 0.0
    else: L.new(tc.outputs['UV'], t.inputs['Vector'])
    L.new(t.outputs['Color'], b.inputs['Base Color']); L.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emis
    if alpha: L.new(t.outputs['Alpha'], b.inputs['Alpha']); m.surface_render_method = 'DITHERED'
    return m
PM = {n: pixmat(n, IM[n]) for n in ['cobble', 'grass', 'plaster', 'stone', 'wood', 'roofR', 'roofB', 'roofG', 'roofT']}
DECAL = {n: pixmat(n + 'd', IM[n], box=False, alpha=True, emis=0.2) for n in ['win', 'door']}
def boxm(loc, size, mat, rot=(0, 0, 0)): o = cube(loc, size, rot); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); setmat(o, mat); return o
def card(img_pil, name, height, loc, emis=0.35, face=None):
    img = pil_image(name, img_pil); w = height * img_pil.size[0] / img_pil.size[1]
    o = poly([(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, height), (-w / 2, 0, height)], [(0, 1, 2, 3)], name); o.data.uv_layers.new(); uv = o.data.uv_layers[0].data
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv[i].uv = c
    setmat(o, pixmat(name, img, box=False, alpha=True, emis=emis)); o.location = loc; return o
def decal(name, w, h, loc, rotz):
    o = poly([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [(0, 1, 2, 3)], name); o.data.uv_layers.new(); uv = o.data.uv_layers[0].data
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv[i].uv = c
    setmat(o, DECAL[name]); o.location = loc; o.rotation_euler = (0, 0, rotz); return o

# ---------------- diorama
def house(x, y, side, K):
    G = bpy.data.objects.new('house', None); COL().objects.link(G); G.location = (x, y, 0); G.rotation_euler = (0, 0, math.pi / 2 if side < 0 else -math.pi / 2)
    w, d, h1, h2, rh = K['w'], K['d'], K['h1'], K['h2'], K['rh']; P = lambda o: (setattr(o, 'parent', G), o)[1]
    P(boxm((0, 0, h1 / 2), (w, d, h1), PM['stone'])); P(boxm((0, -0.1, h1 + h2 / 2), (w + 0.3, d + 0.2, h2), PM[K.get('upper', 'plaster')]))
    for sx in (-1, 1): P(boxm((sx * (w + 0.3) / 2, -d / 2 - 0.21, h1 + h2 / 2), (0.2, 0.2, h2), PM['wood']))
    P(boxm((0, -d / 2 - 0.22, h1), (w + 0.5, 0.25, 0.2), PM['wood']))
    if h2 > 1.6: P(boxm((-w * 0.25, -d / 2 - 0.21, h1 + h2 / 2), (0.15, 0.12, h2 * 0.95), PM['wood'], rot=(0, 0.5, 0)))
    half = (w + 0.3) / 2 + 0.4; sl = math.hypot(half, rh); a = math.atan2(rh, half)
    for s in (-1, 1): P(boxm((s * half / 2, -0.1, h1 + h2 + rh / 2), (sl + 0.1, d + 1.0, 0.18), PM[K['roof']], rot=(0, s * a, 0)))
    gab = poly([(-(w + 0.3) / 2, -d / 2 - 0.2, 0), ((w + 0.3) / 2, -d / 2 - 0.2, 0), (0, -d / 2 - 0.2, rh), (-(w + 0.3) / 2, d / 2, 0), ((w + 0.3) / 2, d / 2, 0), (0, d / 2, rh)], [(0, 1, 2), (5, 4, 3)], 'gab'); gab.location = (0, 0, h1 + h2); setmat(gab, PM[K.get('upper', 'plaster')]); P(gab)
    if K.get('chim'): P(boxm((w * 0.25, 0.2, h1 + h2 + rh * 0.7), (0.5, 0.5, 1.4), PM['stone']))
    if K.get('balcony'):
        P(boxm((0.3, -d / 2 - 0.6, h1 + 0.1), (1.6, 0.8, 0.12), PM['wood']))
        for k in range(8): P(boxm((-0.45 + k * 0.215, -d / 2 - 0.98, h1 + 0.45), (0.06, 0.06, 0.6), PM['wood']))
        P(boxm((0.3, -d / 2 - 0.98, h1 + 0.76), (1.6, 0.08, 0.08), PM['wood']))
    P(decal('door', 0.78, 1.4, (K['door'], -d / 2 - 0.01, 0.7), 0))
    P(decal('win', 0.62, 0.76, (K['door'] + 1.15, -d / 2 - 0.01, 1.3), 0))
    for wx in (-w * 0.27, w * 0.27):
        P(decal('win', 0.62, 0.76, (wx, -d / 2 - 0.21, h1 + h2 / 2 + 0.05), 0)); P(boxm((wx, -d / 2 - 0.32, h1 + h2 / 2 - 0.37), (0.75, 0.22, 0.16), PM['wood']))
        f = card(flower_sprite(int(R() * 99)), 'fl', 0.3, (wx, -d / 2 - 0.36, h1 + h2 / 2 - 0.3)); P(f)
    if K.get('awning'):
        for k in range(6): P(boxm((K['door'] + 0.6 + k * 0.2, -d / 2 - 0.45, 2.05), (0.2, 0.9, 0.04), PM['roofR'] if k % 2 else PM['plaster'], rot=(0.35, 0, 0)))
    if R() < 0.8: P(boxm((K['door'] + (1.0 if R() < 0.5 else -0.85), -d / 2 - 0.45, 0.3), (0.5, 0.5, 0.6), PM['wood']))
    if R() < 0.5: P(boxm((K['door'] + 1.6, -d / 2 - 0.6, 0.2), (0.4, 0.4, 0.4), PM['wood']))
g = boxm((0, 20, -0.05), (90, 90, 0.1), PM['grass']); st = boxm((0, 20, -0.03), (5, 90, 0.1), PM['cobble'])
for s in (-1, 1): boxm((s * 2.6, 20, 0.05), (0.3, 90, 0.16), PM['stone'])
kinds = [dict(w=3.4, d=3.2, h1=1.9, h2=1.8, rh=1.8, roof='roofR', door=-0.8, chim=True, awning=True), dict(w=3.0, d=3.0, h1=1.8, h2=2.4, rh=1.6, roof='roofB', door=-0.6, balcony=True),
         dict(w=3.8, d=3.4, h1=2.0, h2=1.6, rh=2.1, roof='roofT', door=-1.0, upper='wood'), dict(w=3.2, d=3.2, h1=1.9, h2=2.0, rh=1.7, roof='roofG', door=-0.7, chim=True),
         dict(w=3.6, d=3.0, h1=1.8, h2=1.7, rh=1.9, roof='roofR', door=-0.9, upper='wood', balcony=True)]
y, i = -3, 0
while y < 40: k = kinds[i % 5]; house(-(3.1 + k['d'] / 2), y + k['w'] / 2, -1, k); y += k['w'] + 0.9 + R() * 0.8; i += 1
y, i = -4.5, 2
while y < 40: k = kinds[i % 5]; house(3.1 + k['d'] / 2, y + k['w'] / 2, 1, k); y += k['w'] + 0.9 + R() * 0.8; i += 1
cam_pos = (0.5, -7.8, 3.3); BOY = (-0.25, 0.0, 0.0)
cards = []
for k in range(26): s = 1 if k % 2 else -1; cards.append(card(tree_sprite(k * 7 + 1, R() < 0.25), f'tree{k}', 3.2 + R() * 1.4, (s * (7.5 + R() * 6), -6 + R() * 46, 0), emis=0.25))
for k in range(40): s = 1 if k % 2 else -1; cards.append(card(flower_sprite(k + 3), f'fl{k}', 0.32, (s * (2.85 + R() * 0.2), -4 + R() * 40, 0.1), emis=0.3))
for k in range(6):
    for s in (-1, 1):
        yy = 2 - 4 + k * 6.5; x = s * 2.85; boxm((x, yy, 1.3), (0.12, 0.12, 2.6), PM['wood']); l = cube((x, yy, 2.7), (0.22, 0.22, 0.28)); setmat(l, emit('lampm', '#ffe08a', 4.0)); point((x, yy, 2.6), 30, '#ffc870', 0.1)
boy = card(sprite_img(SPRITE, PAL), 'boy', 1.5, BOY, emis=0.3); cards.append(boy)
for c in cards: v = c.location; c.rotation_euler = (0, 0, math.atan2(cam_pos[0] - v.x, -(cam_pos[1] - v.y)) * -1 if False else -math.atan2(cam_pos[0] - v.x, cam_pos[1] - v.y) + math.pi)
# backdrop hills card (painted pixel strip)
bd = Image.new('RGBA', (240, 80), (0, 0, 0, 0)); dd = ImageDraw.Draw(bd)
for k, c in enumerate(['#9ab8d8', '#7fa6c8', '#6a9a7a']): dd.polygon([(0, 80)] + [(x, 30 + k * 14 + 10 * math.sin(x * 0.03 + k * 2) + 6 * math.sin(x * 0.09 + k)) for x in range(0, 244, 4)] + [(240, 80)], fill=rgb(c))
dd.rectangle([150, 8, 157, 48], fill=rgb('#8aa0c0')); dd.rectangle([147, 4, 160, 9], fill=rgb('#6a80a8'))
c = card(bd, 'backdrop', 55, (0, 70, -4), emis=1.0); c.rotation_euler = (0, 0, 0)
sky_dome('sky', '#5e9ee6', '#d8ecf6', sun_dir=(-0.5, 0.6, 0.62), glow=0.4)
sun((50, 0, -38), energy=4.5, col='#fff0d0', angle=1.0)
world_color('#9cc0e8', 0.7)
camera(cam_pos, (-0.25, 5.0, 1.3), lens=45, fstop=0.6, focus=(BOY[0], BOY[1], 0.8))
S.eevee.taa_render_samples = 48
C = Comp(); C.glare('Bloom', threshold=0.8, strength=0.7)
gb = C.glare('Sun Beams', threshold=0.75, strength=0.5); gb.inputs['Sun Position'].default_value = (0.15, 0.98)
hs = C.node('CompositorNodeHueSat'); hs.inputs['Saturation'].default_value = 1.15; C.chain(hs)
C.vignette(0.5, (0.9, 0.75)); C.finish()
render(OUT)
