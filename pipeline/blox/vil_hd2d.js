// Village lab 2 — "Pixel Diorama" (HD-2D / Octopath Traveler-like art direction, original designs).
// PROCESS: hand-placed pixel art inside a lit 3D diorama. Every texture is drawn pixel by pixel at 28 px per metre (nearest filter,
// no mipmaps) and mapped in world units; characters and trees are 2D pixel sprites (auto-outlined, 4-frame walk at 8 fps) standing
// as billboards that catch the real sun and cast real shadows. Post: depth-of-field "tilt-shift" blur, bloom, god-ray streaks,
// floating dust, warm grade + heavy vignette. Elevated telephoto camera. page.html?ep=vil_hd2d.js
import * as THREE from 'three';
import { rnd, smooth, tag } from './vil_common.js';
export const FPS = 30, DURATION = 4;
const PPM = 28; // texture pixels per metre
const C = (h) => new THREE.Color(h);

// ---------- pixel canvases ----------
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return [c, g]; }
function tex(c, repeat = true) { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const px = (g, x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
function outline(c, g, col = '#24182a') { const { width: W, height: H } = c, d = g.getImageData(0, 0, W, H), a = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d.data[(y * W + x) * 4 + 3] > 0; const o = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) o.push([x, y]); for (const [x, y] of o) px(g, x, y, col); }
function shadeTile(g, x, y, w, h, base, hi, lo) { px(g, x, y, base, w, h); px(g, x, y, hi, w, 1); px(g, x, y, hi, 1, h); px(g, x, y + h - 1, lo, w, 1); px(g, x + w - 1, y, lo, 1, h); }

const T = {}; // world textures
function makeTextures() {
  const r = rnd(5);
  { const [c, g] = cv(64, 64); px(g, 0, 0, '#6e6458', 64, 64); // cobblestones
    for (let row = 0; row < 8; row++) { let x = (row % 2) * -4; while (x < 64) { const w = 6 + Math.floor(r() * 5); const tone = ['#b8ab92', '#a89c84', '#c4b89c', '#9c9078'][Math.floor(r() * 4)]; shadeTile(g, x + 1, row * 8 + 1, w - 1, 7, tone, '#d8ccb0', '#857a66'); if (r() < 0.3) px(g, x + 2 + Math.floor(r() * (w - 3)), row * 8 + 3, '#8a7f6a'); x += w; } }
    T.cobble = tex(c); }
  { const [c, g] = cv(32, 32); px(g, 0, 0, '#5f9a3a', 32, 32); for (let k = 0; k < 140; k++) px(g, Math.floor(r() * 32), Math.floor(r() * 32), ['#7ab84a', '#4f8530', '#8ccc58', '#6aa840'][k % 4], 1, 1 + Math.floor(r() * 2)); T.grass = tex(c); }
  { const [c, g] = cv(32, 32); px(g, 0, 0, '#efe3c6', 32, 32); for (let k = 0; k < 60; k++) px(g, Math.floor(r() * 32), Math.floor(r() * 32), r() < 0.5 ? '#e2d4b2' : '#f7eed8'); T.plaster = tex(c); }
  { const [c, g] = cv(32, 32); px(g, 0, 0, '#5c5650', 32, 32); for (let row = 0; row < 4; row++) for (let k = 0; k < 3; k++) { const x = k * 12 + (row % 2) * 6 - 6; shadeTile(g, x + 1, row * 8 + 1, 11, 7, ['#a39a8c', '#968d80', '#b0a898'][(row + k) % 3], '#c4bcae', '#7a7268'); } T.stone = tex(c); }
  { const [c, g] = cv(32, 32); px(g, 0, 0, '#6a4a30', 32, 32); for (let k = 0; k < 6; k++) { px(g, k * 6, 0, '#4a3220', 1, 32); for (let j = 0; j < 4; j++) px(g, k * 6 + 2 + Math.floor(r() * 3), Math.floor(r() * 32), '#7d5a3c', 1, 3); } T.wood = tex(c); }
  const roof = (a, b, d) => { const [c, g] = cv(32, 32); px(g, 0, 0, a, 32, 32); for (let row = 0; row < 6; row++) { px(g, 0, row * 6 + 5, d, 32, 1); px(g, 0, row * 6, b, 32, 1); for (let k = 0; k < 5; k++) px(g, k * 7 + (row % 2) * 3, row * 6, d, 1, 5); } return tex(c); };
  T.roofR = roof('#b44a36', '#d86a4a', '#7a2e22'); T.roofB = roof('#3d6a9a', '#5a8ac0', '#24426a'); T.roofG = roof('#4f8a4a', '#6aaa5a', '#2f5a30'); T.roofT = roof('#c99a4a', '#e2bc68', '#8a6428');
  { const [c, g] = cv(18, 22); px(g, 0, 0, '#5a3a24', 18, 22); px(g, 2, 2, '#9ad0f0', 14, 18); px(g, 2, 2, '#c8ecff', 14, 6); px(g, 2, 2, '#ffffff', 3, 2); px(g, 8, 2, '#5a3a24', 2, 18); px(g, 2, 10, '#5a3a24', 14, 2); px(g, 0, 20, '#7a5234', 18, 2); T.win = tex(c, false); }
  { const [c, g] = cv(20, 36); g.fillStyle = '#4a3020'; g.beginPath(); g.arc(10, 10, 10, Math.PI, 0); g.fill(); px(g, 0, 10, '#4a3020', 20, 26); g.fillStyle = '#8a5a34'; g.beginPath(); g.arc(10, 11, 8, Math.PI, 0); g.fill(); px(g, 2, 11, '#8a5a34', 16, 25);
    for (let k = 0; k < 4; k++) px(g, 3 + k * 4, 4, '#6a4428', 1, 32); px(g, 2, 18, '#3a3a40', 16, 2); px(g, 2, 28, '#3a3a40', 16, 2); px(g, 14, 22, '#f0c850', 2, 2); T.door = tex(c, false); }
  { const [c, g] = cv(20, 14); px(g, 0, 0, '#7a5234', 20, 14); px(g, 1, 1, '#a87a4a', 18, 12); g.fillStyle = '#3a2418'; g.font = '10px monospace'; px(g, 4, 4, '#f4e4b8', 12, 6); px(g, 7, 5, '#c94a36', 6, 4); T.sign = tex(c, false); }
}
// world-unit UVs so every surface shows the same pixel density
function worldUV(geo, mode) { const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv, k = PPM / 32;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v;
    if (mode === 'roof') { u = p.getZ(i); v = p.getX(i); } else if (ay > ax && ay > az) { u = p.getX(i); v = p.getZ(i); } else if (ax > az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv.setXY(i, u * k, v * k); } uv.needsUpdate = true; return geo; }
const mats = new Map();
const LM = (t, o = {}) => { const k = t.uuid + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshLambertMaterial({ map: t, ...o })); return mats.get(k); };
function box(w, h, d, t, x, y, z, mode) { const m = new THREE.Mesh(worldUV(new THREE.BoxGeometry(w, h, d), mode), LM(t)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }
function decal(t, w, h, x, y, z, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), LM(t, { alphaTest: 0.5, transparent: false })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; return m; }

// ---------- sprites ----------
function billboard(canvas, hMetres, emis = 0.35) { const t = tex(canvas, false), w = hMetres * canvas.width / canvas.height;
  const g = new THREE.PlaneGeometry(w, hMetres); g.translate(0, hMetres / 2, 0);
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, emissive: C('#ffffff'), emissiveMap: t, emissiveIntensity: emis, side: THREE.DoubleSide }));
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 }); m.castShadow = true; m.receiveShadow = false; return m; }
// the boy: 24 x 42 px, front view, mirrored head art + code-drawn body, auto outline
const HEAD = [
  '.........HHH', '......HHHHHH', '.....HHHHhHH', '....HHHhHHHH', '....HHhHHHHH', '...HHhHHHhHH', '...HhHHHhHHh', '...HHhHHHhHH',
  '...dHHdSHHdS', '...dhSSSdSSS', '...dSSSSSSSS', '...dSbbbSSSS', '...dSLLLLSSS', '...dSWEEESSS', '...SSEeeESSS', '...SppSSSSSS',
  '....SSSSSSSS', '....sSSSSSSM', '.....ssSSSSS', '.......sssSS'];
const PAL = { H: '#ffd860', h: '#e8a83a', d: '#b8782c', S: '#ffd2b0', s: '#e8a888', b: '#b88438', L: '#1e1a2e', W: '#ffffff', E: '#2a5a9a', e: '#7ac8f0', p: '#ff9a8a', M: '#a8443a' };
function boyFrame(f) { // f: 0..3 walk frames
  const [c, g] = cv(26, 44), ox = 1, bob = f % 2 ? -1 : 0;
  HEAD.forEach((row, y) => { const full = row + [...row].reverse().join(''); [...full].forEach((ch, x) => { if (ch !== '.') px(g, ox + x, 1 + y + bob, PAL[ch]); }); });
  const Y = 21 + bob, O = ox;
  // legs (behind the tunic): forward leg reaches 1 px lower, back leg lifted
  const leg = (x, lift, fwd) => { px(g, O + x, Y + 11, '#5a4a3c', 3, 6 - lift); px(g, O + x, Y + 11, '#6e5c4a', 1, 6 - lift); px(g, O + x - (fwd ? 1 : 0), Y + 16 - lift, '#7a5134', 4 + (fwd ? 1 : 0), 3); px(g, O + x - (fwd ? 1 : 0), Y + 18 - lift, '#4a3020', 4 + (fwd ? 1 : 0), 1); px(g, O + x, Y + 15 - lift, '#e8d8b0', 3, 1); };
  const lL = f === 0 ? 2 : 0, rL = f === 2 ? 2 : 0; leg(8, lL, f === 2); leg(13, rL, f === 0);
  // arms: swing = one hand lower/forward, the other higher/back
  const arm = (x, s, sw) => { px(g, O + x, Y + 1, '#f0e6d0', 2, 4); px(g, O + x + (s < 0 ? 0 : 1), Y + 1, '#c8b898', 1, 4); px(g, O + x, Y + 5 + sw, '#ffd2b0', 2, 3); px(g, O + x, Y + 5 + sw, '#7a5134', 2, 1); px(g, O + x + (s < 0 ? 0 : 1), Y + 7 + sw, '#e8a888', 1, 1); };
  arm(5, -1, f === 2 ? 1 : f === 0 ? -1 : 0); arm(17, 1, f === 0 ? 1 : f === 2 ? -1 : 0);
  // tunic + belt + hem
  px(g, O + 7, Y, '#3aa0a8', 10, 10); px(g, O + 7, Y, '#2a7880', 2, 10); px(g, O + 15, Y, '#52b8c0', 1, 8); px(g, O + 6, Y + 9, '#3aa0a8', 12, 2); px(g, O + 6, Y + 11, '#f0e6d0', 12, 1); px(g, O + 6, Y + 9, '#2a7880', 2, 2);
  px(g, O + 7, Y + 7, '#6a4028', 10, 1); px(g, O + 11, Y + 7, '#f0c850', 2, 1); px(g, O + 15, Y + 4, '#a87a4a', 3, 4); px(g, O + 15, Y + 4, '#7a5234', 3, 1);
  // scarf (tail flicks)
  px(g, O + 8, Y - 1, '#d84a3a', 8, 2); px(g, O + 8, Y, '#a03028', 8, 1); px(g, O + 15 + (f % 2), Y + 1, '#d84a3a', 2, 3); px(g, O + 15 + (f % 2), Y + 3, '#a03028', 2, 1);
  outline(c, g); return c;
}
function treeSprite(seed, blossom) { const r = rnd(seed), [c, g] = cv(56, 72);
  px(g, 25, 40, '#6a4a30', 6, 32); px(g, 25, 40, '#8a6444', 2, 32); px(g, 21, 68, '#6a4a30', 14, 4);
  const cols = blossom ? ['#c86a8a', '#f09ab4', '#ffd0dc'] : ['#3e7a34', '#5fa040', '#8ccc58'];
  for (let k = 0; k < 14; k++) { const x = 8 + r() * 40, y = 6 + r() * 34, rad = 7 + r() * 6; for (let j = 0; j < 3; j++) { g.fillStyle = cols[j]; g.beginPath(); g.arc(Math.round(x - j * 1.5), Math.round(y - j * 2), Math.round(rad - j * 2.5), 0, 7); g.fill(); } }
  const d = g.getImageData(0, 0, 56, 72); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 100 ? 255 : 0; g.putImageData(d, 0, 0); outline(c, g, '#1e2a1a'); return c; }
function flowerSprite(seed) { const r = rnd(seed), [c, g] = cv(16, 12); for (let k = 0; k < 6; k++) { const x = 1 + Math.floor(r() * 13), y = 2 + Math.floor(r() * 5); px(g, x, y + 2, '#4f8530', 1, 10 - y); px(g, x - 1, y, ['#ffffff', '#ffd23f', '#ff7a9a', '#8ab8ff'][k % 4], 2, 2); } outline(c, g, '#24301e'); return c; }

// ---------- village diorama ----------
function house(scene, x, z, side, K, r) {
  const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; scene.add(G); // local +z faces the street
  const { w, d, h1, h2, rh, roof } = K;
  G.add(box(w, h1, d, T.stone, 0, h1 / 2, 0)); G.add(box(w + 0.3, h2, d + 0.3, K.upper || T.plaster, 0, h1 + h2 / 2, 0));
  for (const sx of [-1, 1]) G.add(box(0.2, h2, 0.2, T.wood, sx * (w + 0.3) / 2, h1 + h2 / 2, (d + 0.3) / 2)); G.add(box(w + 0.5, 0.2, 0.25, T.wood, 0, h1, (d + 0.3) / 2));
  if (h2 > 1.6) { const br = box(0.16, h2 * 0.9, 0.12, T.wood, -w * 0.25, h1 + h2 / 2, (d + 0.3) / 2 + 0.03); br.rotation.z = 0.5; G.add(br); }
  // gable roof: two slabs + filled gable end
  const half = (w + 0.3) / 2 + 0.35, slope = Math.hypot(half, rh), ang = Math.atan2(rh, half);
  for (const s of [-1, 1]) { const sl = box(slope + 0.1, 0.18, d + 1.0, roof, s * half / 2, h1 + h2 + rh / 2, 0, 'roof'); sl.rotation.z = -s * ang; G.add(sl); }
  const sh = new THREE.Shape(); sh.moveTo(-(w + 0.3) / 2, 0); sh.lineTo((w + 0.3) / 2, 0); sh.lineTo(0, rh); const tg = worldUV(new THREE.ExtrudeGeometry(sh, { depth: d + 0.2, bevelEnabled: false }));
  const tw = new THREE.Mesh(tg, LM(K.upper || T.plaster)); tw.position.set(0, h1 + h2, -(d + 0.2) / 2); tw.castShadow = tw.receiveShadow = true; G.add(tw);
  if (K.chim) G.add(box(0.5, 1.4, 0.5, T.stone, w * 0.25, h1 + h2 + rh * 0.7, -d * 0.2));
  const fz = (d + 0.3) / 2 + 0.01;
  G.add(decal(T.door, 0.75, 1.35, K.door, 0.675, d / 2 + 0.01));
  G.add(decal(T.win, 0.62, 0.76, K.door + 1.15, 1.35, d / 2 + 0.01));
  for (const wx of [-w * 0.27, w * 0.27]) { G.add(decal(T.win, 0.62, 0.76, wx, h1 + h2 / 2 + 0.05, fz)); G.add(box(0.75, 0.16, 0.22, T.wood, wx, h1 + h2 / 2 - 0.37, fz + 0.1)); const fl = billboard(flowerSprite(Math.floor(r() * 99)), 0.3, 0.3); fl.position.set(wx, h1 + h2 / 2 - 0.3, fz + 0.12); fl.castShadow = false; G.add(fl); }
  if (K.sign) { const s = decal(T.sign, 0.6, 0.42, K.door - 0.65, 2.1, d / 2 + 0.45, Math.PI / 2); G.add(s); G.add(box(0.06, 0.06, 0.55, T.wood, K.door - 0.65, 2.36, d / 2 + 0.25)); }
  if (r() < 0.8) G.add(box(0.5, 0.6, 0.5, T.wood, K.door + (r() < 0.5 ? 1.0 : -0.85), 0.3, d / 2 + 0.45));
  if (r() < 0.5) G.add(box(0.4, 0.4, 0.4, T.wood, K.door + 1.6, 0.2, d / 2 + 0.6));
}
function diorama(scene, R) {
  const r = rnd(21);
  const gr = new THREE.Mesh(worldUV(new THREE.BoxGeometry(80, 0.1, 120)), LM(T.grass)); gr.position.set(0, -0.05, -40); gr.receiveShadow = true; scene.add(gr);
  const st = new THREE.Mesh(worldUV(new THREE.BoxGeometry(5, 0.1, 120)), LM(T.cobble)); st.position.set(0, -0.03, -40); st.receiveShadow = true; scene.add(st);
  for (const s of [-1, 1]) scene.add(box(0.3, 0.16, 120, T.stone, s * 2.6, 0.04, -40));
  const kinds = [
    { w: 3.4, d: 3.2, h1: 1.9, h2: 1.8, rh: 1.8, roof: T.roofR, door: -0.8, chim: true, sign: true },
    { w: 3.0, d: 3.0, h1: 1.8, h2: 2.4, rh: 1.6, roof: T.roofB, door: -0.6 },
    { w: 3.8, d: 3.4, h1: 2.0, h2: 1.6, rh: 2.1, roof: T.roofT, door: -1.0, upper: T.wood },
    { w: 3.2, d: 3.2, h1: 1.9, h2: 2.0, rh: 1.7, roof: T.roofG, door: -0.7, sign: true, chim: true },
    { w: 3.6, d: 3.0, h1: 1.8, h2: 1.7, rh: 1.9, roof: T.roofR, door: -0.9, upper: T.wood },
  ];
  let zl = 6, zr = 4.5, i = 0; while (zl > -40) { const k = kinds[i++ % 5]; house(scene, -(3.1 + k.d / 2), zl - k.w / 2, -1, k, r); zl -= k.w + 0.9 + r() * 0.8; }
  i = 2; while (zr > -40) { const k = kinds[i++ % 5]; house(scene, 3.1 + k.d / 2, zr - k.w / 2, 1, k, r); zr -= k.w + 0.9 + r() * 0.8; }
  R.sprites = [];
  for (let k = 0; k < 30; k++) { const s = r() < 0.5 ? -1 : 1; const t = billboard(treeSprite(k * 7 + 1, r() < 0.25), 3.2 + r() * 1.4, 0.25); t.position.set(s * (7.5 + r() * 6), 0, 8 - r() * 48); scene.add(t); R.sprites.push(t); }
  for (let k = 0; k < 40; k++) { const s = r() < 0.5 ? -1 : 1; const f = billboard(flowerSprite(k + 3), 0.32, 0.3); f.position.set(s * (2.85 + r() * 0.2), 0.1, 6 - r() * 40); f.castShadow = false; scene.add(f); R.sprites.push(f); }
  for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const z = 3 - k * 6.5, x = s * 2.85; scene.add(box(0.12, 2.6, 0.12, T.wood, x, 1.3, z)); const l = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.22), new THREE.MeshBasicMaterial({ color: C('#ffe08a') })); l.position.set(x, 2.7, z); scene.add(l); }
  // distant hills + far tower as flat painted cards (HD-2D backdrops)
  const [c, g] = cv(240, 80); const sky = g.createLinearGradient(0, 0, 0, 80); px(g, 0, 0, 'rgba(0,0,0,0)', 240, 80);
  for (let k = 0; k < 3; k++) { g.fillStyle = ['#9ab8d8', '#7fa6c8', '#6a9a7a'][k]; g.beginPath(); g.moveTo(0, 80); for (let x = 0; x <= 240; x += 4) g.lineTo(x, 30 + k * 14 + 10 * Math.sin(x * 0.03 + k * 2) + 6 * Math.sin(x * 0.09 + k)); g.lineTo(240, 80); g.fill(); }
  px(g, 150, 8, '#8aa0c0', 8, 40); px(g, 147, 4, '#6a80a8', 14, 6);
  const bt = tex(c, false); const bd = new THREE.Mesh(new THREE.PlaneGeometry(160, 53), new THREE.MeshBasicMaterial({ map: bt, transparent: true })); bd.position.set(0, 9, -62); scene.add(bd);
}

// ---------- stage + post ----------
export function build(gl, W, H) {
  makeTextures(); const R = {};
  const RR = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true }); RR.setPixelRatio(1); RR.setSize(W, H, false);
  RR.shadowMap.enabled = true; RR.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.background = C('#7fb6e8'); const cam = new THREE.PerspectiveCamera(30, W / H, 0.5, 300);
  const sunDir = new THREE.Vector3(-0.45, 0.8, 0.4).normalize();
  scene.add(new THREE.HemisphereLight(C('#bcd8ff'), C('#6a7a4a'), 1.3));
  const sun = new THREE.DirectionalLight(C('#fff0d0'), 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 120 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
  diorama(scene, R);
  const frames = [0, 1, 2, 1].map((f) => boyFrame(f === 1 ? 1 : f)); const boy = billboard(frames[0], 1.5, 0.3); scene.add(boy);
  const ftex = frames.map((c) => tex(c, false));
  // dust motes
  const dn = 260, dp = new Float32Array(dn * 3), dr = rnd(4); for (let i = 0; i < dn; i++) dp.set([(dr() - 0.5) * 9, dr() * 5, 6 - dr() * 18], i * 3);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const [mc, mg] = cv(8, 8); px(mg, 2, 2, '#fff6d8', 4, 4); px(mg, 3, 1, '#fff6d8', 2, 6); px(mg, 1, 3, '#fff6d8', 6, 2);
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.07, map: tex(mc, false), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(dust);
  const rtC = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(W, H) });
  const post = new THREE.ShaderMaterial({
    uniforms: { tC: { value: rtC.texture }, tD: { value: rtC.depthTexture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 8 }, t: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `#include <packing>
      uniform sampler2D tC, tD; uniform vec2 res; uniform float focus, t; varying vec2 vUv;
      vec3 tone(vec3 c){ c = c / (1. + c * 0.1) * 1.08; return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
      float dep(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tD, uv).x, 0.5, 300.); }
      float coc(float d){ return clamp(abs(d - focus) / focus * 0.85 - 0.12, 0., 1.); }
      void main(){
        vec2 uv = vUv; float d0 = dep(uv), k = coc(d0), rad = k * 9.;
        vec3 acc = tone(texture2D(tC, uv).rgb); float wsum = 1.;
        for (int i = 1; i < 40; i++) { float fi = float(i); float a = fi * 2.39996, rr = sqrt(fi / 40.) * rad; vec2 o = vec2(cos(a), sin(a)) * rr / res; vec2 u = uv + o;
          float ds = dep(u); float w = smoothstep(0., 1., coc(ds) * 9. - rr * 0.5 + 0.5); if (ds > d0) w = 1.; acc += tone(texture2D(tC, u).rgb) * w; wsum += w; }
        vec3 c = acc / wsum;
        vec3 b = vec3(0.); for (int i = 0; i < 12; i++) { float a = float(i) * .5236; for (int j = 1; j <= 3; j++) { vec3 s = tone(texture2D(tC, uv + vec2(cos(a), sin(a)) * float(j) * 8. / res).rgb); b += max(s - .72, 0.); } }
        c += b / 36. * 2.0 * vec3(1., .9, .7);
        // god-ray streaks from the upper left
        vec2 q = uv - vec2(-0.1, 1.15); float ang = atan(q.y, q.x); float ray = pow(max(0., sin(ang * 26. + 1.3) * .5 + .5), 6.) * .6 + pow(max(0., sin(ang * 11. + 0.4) * .5 + .5), 8.) * .4;
        c += vec3(1., .9, .65) * ray * .16 * smoothstep(1.3, .2, length(q)) * smoothstep(.0, .5, uv.y);
        c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.12); c *= vec3(1.04, 1.0, .92);
        c *= 1. - .45 * pow(length((uv - .5) * vec2(1.05, .8)) * 1.25, 2.6);
        gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }` });
  const pq = new THREE.Scene(), pc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); pq.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
  function frame(t) {
    const bz = -2.4 + t * 1.0, fr = Math.floor(t * 8) % 4; boy.position.set(-0.3, 0, bz); boy.material.map = boy.material.emissiveMap = ftex[fr]; boy.customDepthMaterial.map = ftex[fr];
    const k = smooth(0, 4, t);
    cam.position.set(0.5 - 0.2 * k, 3.4 - 1.2 * k, bz + 11 - 4.5 * k); cam.lookAt(-0.25, 1.5 - 0.4 * k, bz - 6 + 3.5 * k); cam.fov = 34 - 4 * k; cam.updateProjectionMatrix();
    const yaw = Math.atan2(cam.position.x - boy.position.x, cam.position.z - boy.position.z); boy.rotation.y = yaw; R.sprites.forEach((s) => (s.rotation.y = Math.atan2(cam.position.x - s.position.x, cam.position.z - s.position.z)));
    const p = dust.geometry.attributes.position; for (let i = 0; i < dn; i++) { p.setY(i, (dp[i * 3 + 1] + t * 0.15 + 0.1 * Math.sin(t + i)) % 5); } p.needsUpdate = true;
    post.uniforms.focus.value = cam.position.distanceTo(boy.position.clone().setY(0.75));
    sun.target.position.set(0, 0, bz - 4); sun.position.copy(sun.target.position).addScaledVector(sunDir, 50); sun.target.updateMatrixWorld();
    RR.setRenderTarget(rtC); RR.render(scene, cam); RR.setRenderTarget(null); RR.render(pq, pc);
  }
  return { frame, captions: tag(2, 'Pixel Diorama (HD-2D-like)', 'pixel-art sprites + pixel textures in a lit 3D set · tilt-shift DOF') };
}
