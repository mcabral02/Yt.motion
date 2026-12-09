// Village lab 4 — "Thumbprint Clay" (stop-motion claymation look: The Neverhood / Harold Halibut / Aardman-like, original designs).
// PROCESS: physically-based 3D of a tabletop miniature. Every piece is a subdivided, hand-lumped mesh (CPU noise along the normal)
// with a procedural thumbprint + tool-mark normal map and soft clay sheen. Animated like real stop-motion: poses step at 12 fps and
// every exposure re-jitters the clay surface ("boil"), soft studio lights with soft shadows, painted card backdrop with a clay sun,
// macro depth-of-field of a miniature set, film grain. page.html?ep=vil_clay.js
import * as THREE from 'three';
import { rnd, smooth, tag } from './vil_common.js';
export const FPS = 30, DURATION = 4;
const C = (h) => new THREE.Color(h), U = { boil: { value: 0 } };

// ---------- noise ----------
const h3 = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
function vn(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, s = (t) => t * t * (3 - 2 * t), u = s(xf), v = s(yf), w = s(zf);
  const L = (a, b, t) => a + (b - a) * t; return L(L(L(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), L(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v), L(L(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), L(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v), w); }
// ---------- clay surface: thumbprints + tool marks as a normal map ----------
function clayNormal(seed, lines) {
  const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true }); const r = rnd(seed);
  g.fillStyle = '#808080'; g.fillRect(0, 0, N, N);
  for (let k = 0; k < 26; k++) { const x = r() * N, y = r() * N, rad = 22 + r() * 30; for (let j = 0; j < 12; j++) { g.strokeStyle = `rgba(${j % 2 ? 255 : 0},${j % 2 ? 255 : 0},${j % 2 ? 255 : 0},0.10)`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, rad * (j / 12), rad * (j / 12) * 0.8, r() * 3, 0, 6.3); g.stroke(); } }
  for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(${r() < 0.5 ? 255 : 0},${r() < 0.5 ? 255 : 0},${r() < 0.5 ? 255 : 0},0.08)`; g.lineWidth = 1 + r() * 3; g.beginPath(); const x = r() * N, y = r() * N; g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 80, y + (r() - 0.5) * 80, x + (r() - 0.5) * 120, y + (r() - 0.5) * 120); g.stroke(); }
  if (lines) { for (let y = 0; y < N; y += N / lines) { g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= N; x += 16) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 3); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y + 4); for (let x = 0; x <= N; x += 16) g.lineTo(x, y + 4 + Math.sin(x * 0.05 + y) * 3); g.stroke(); } }
  // height -> normal
  const hgt = g.getImageData(0, 0, N, N).data, out = g.createImageData(N, N), H = (x, y) => hgt[(((y + N) % N) * N + ((x + N) % N)) * 4] / 255;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = (H(x + 1, y) - H(x - 1, y)) * 3, dy = (H(x, y + 1) - H(x, y - 1)) * 3, l = Math.hypot(dx, dy, 1), i = (y * N + x) * 4; out.data[i] = (-dx / l * 0.5 + 0.5) * 255; out.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; out.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[i + 3] = 255; }
  g.putImageData(out, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
let NM, NML;
const mats = new Map();
function CM(hex, o = {}) { const k = hex + JSON.stringify(o); if (mats.has(k)) return mats.get(k);
  const m = new THREE.MeshPhysicalMaterial({ color: C(hex), roughness: o.rough ?? 0.62, sheen: 0.35, sheenRoughness: 0.6, sheenColor: C('#ffffff'), normalMap: o.lines ? NML : NM, normalScale: new THREE.Vector2(o.ns ?? 0.7, o.ns ?? 0.7), clearcoat: o.cc || 0, clearcoatRoughness: 0.25 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uB = U.boil; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uB;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 p = position * 9. + uB * 17.31; float n = fract(sin(dot(floor(p), vec3(12.9898, 78.233, 37.719))) * 43758.5453) - .5; transformed += normal * n * 0.006; }`); };
  m.customProgramCacheKey = () => k; mats.set(k, m); return m; }
// lumpy subdivided rounded box (hand-made: corners rounded, faces dented)
function clayBox(w, h, d, rad = 0.12, lump = 0.03, seed = 1) {
  const seg = (v) => Math.max(3, Math.round(v * 7)); const g = new THREE.BoxGeometry(w, h, d, seg(w), seg(h), seg(d)), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  const hx = w / 2 - rad, hy = h / 2 - rad, hz = d / 2 - rad;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(THREE.MathUtils.clamp(v.x, -hx, hx), THREE.MathUtils.clamp(v.y, -hy, hy), THREE.MathUtils.clamp(v.z, -hz, hz)); const n = v.clone().sub(c).normalize(); v.copy(c).addScaledVector(n, rad);
    const L = (vn(v.x * 2.2 + seed, v.y * 2.2, v.z * 2.2) - 0.5) * lump + (vn(v.x * 7 + seed, v.y * 7, v.z * 7) - 0.5) * lump * 0.35; v.addScaledVector(n, L); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g; }
function lumpy(geo, amt = 0.04, f = 3, seed = 0) { geo = geo.index ? geo : geo; const p = geo.attributes.position, v = new THREE.Vector3(); geo.computeVertexNormals(); const n = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const L = (vn(v.x * f + seed, v.y * f, v.z * f) - 0.5) * amt; p.setXYZ(i, v.x + n.getX(i) * L, v.y + n.getY(i) * L, v.z + n.getZ(i) * L); } geo.computeVertexNormals(); return geo; }
function mesh(geo, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; return o; }
const SPH = lumpy(new THREE.SphereGeometry(1, 40, 28), 0.05, 2.5), CAP = (r, l) => lumpy(new THREE.CapsuleGeometry(r, l, 8, 20), r * 0.12, 6 / r * 0.2);
const ad = (p, o) => (p.add(o), o);

// ---------- clay boy (chunky ~3.6 heads, wide grin, bead eyes, sculpted blond swirl) ----------
const PAL = { skin: '#f0b892', hair: '#f2c04a', hair2: '#d89a2a', jumper: '#3f8fb0', stripe: '#f4e8d0', pants: '#6a5444', shoe: '#8a3e2a', scarf: '#d2483a', lip: '#a8443a' };
function boy() {
  const R = {}; const root = new THREE.Group(); R.root = root;
  const pel = ad(root, new THREE.Group()); pel.position.y = 0.34; R.pel = pel;
  const body = ad(pel, new THREE.Group()); R.body = body;
  // jumper: squashy egg with a knitted stripe
  body.add(mesh(lumpy(new THREE.SphereGeometry(1, 40, 28), 0.06, 2.4, 3), CM(PAL.jumper), 0, 0.2, 0, 0.24, 0.28, 0.2));
  body.add(mesh(lumpy(new THREE.TorusGeometry(1, 0.13, 14, 40), 0.03, 3), CM(PAL.stripe), 0, 0.2, 0, 0.215, 0.215, 0.18));
  body.children[1].rotation.x = Math.PI / 2;
  body.add(mesh(lumpy(new THREE.TorusGeometry(1, 0.2, 14, 40), 0.03, 3), CM(PAL.scarf), 0, 0.4, 0.01, 0.16, 0.16, 0.15)); body.children[2].rotation.x = Math.PI / 2 - 0.1;
  const tail = mesh(CAP(0.045, 0.14), CM(PAL.scarf), 0.13, 0.3, 0.13); tail.rotation.set(-0.4, 0, -0.35); body.add(tail); R.tail = tail;
  // head: wide pear, big nose, grin
  const neck = ad(body, new THREE.Group()); neck.position.y = 0.4; R.neck = neck;
  const hg = new THREE.SphereGeometry(1, 56, 40), hp = hg.attributes.position; for (let i = 0; i < hp.count; i++) { let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i); const k = smooth(-1, 0.4, -y); x *= 1 + 0.12 * k; z *= 1 + 0.05 * k; hp.setXYZ(i, x, y, z); } lumpy(hg, 0.05, 2.2, 7);
  neck.add(mesh(hg, CM(PAL.skin), 0, 0.2, 0, 0.21, 0.22, 0.2));
  neck.add(mesh(SPH, CM('#f2a888'), 0, 0.19, 0.2, 0.06, 0.05, 0.055));
  for (const s of [-1, 1]) { neck.add(mesh(SPH, CM(PAL.skin), s * 0.215, 0.2, -0.01, 0.05, 0.065, 0.035)); // ears
    neck.add(mesh(SPH, CM('#ffffff', { rough: 0.25, cc: 1 }), s * 0.075, 0.27, 0.165, 0.052, 0.058, 0.035)); neck.add(mesh(SPH, CM('#151515', { rough: 0.2, cc: 1 }), s * 0.07, 0.265, 0.198, 0.023));
    const br = mesh(CAP(0.016, 0.07), CM(PAL.hair2), s * 0.08, 0.345, 0.17); br.rotation.z = Math.PI / 2 + s * 0.2; neck.add(br);
    neck.add(mesh(SPH, CM('#f09a8a'), s * 0.13, 0.15, 0.15, 0.04, 0.026, 0.02)); }
  // grin: dark mouth slab + teeth + lip rim
  const mouth = new THREE.Shape(); mouth.moveTo(-0.1, 0); mouth.quadraticCurveTo(0, -0.11, 0.1, 0); mouth.quadraticCurveTo(0, -0.03, -0.1, 0);
  const mg = new THREE.ExtrudeGeometry(mouth, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, curveSegments: 16 }); const m = mesh(mg, CM('#4a1a18'), 0, 0.115, 0.172); m.rotation.x = -0.25; neck.add(m);
  neck.add(mesh(SPH, CM('#fff6ea', { rough: 0.3 }), 0, 0.103, 0.19, 0.06, 0.014, 0.012));
  // hair: sculpted swirl — a dome plus thick rolled snakes with tool lines, one quiff
  const HM = CM(PAL.hair, { lines: true, ns: 0.9, rep: 2 }); neck.add(mesh(SPH, HM, 0, 0.3, -0.03, 0.215, 0.15, 0.2));
  for (let k = 0; k < 7; k++) { const a = -1.4 + k * 0.47; const sn = mesh(CAP(0.045, 0.14), HM, Math.sin(a) * 0.18, 0.36, Math.cos(a) * 0.13 - 0.02); sn.rotation.set(0.9 + Math.cos(a) * 0.2, a, 0.2); neck.add(sn); }
  const quiff = mesh(lumpy(new THREE.TorusGeometry(0.07, 0.035, 12, 24, 4.2), 0.01, 8), HM, 0.02, 0.45, 0.08); quiff.rotation.set(0.2, 0.3, 1.2); neck.add(quiff); R.quiff = quiff;
  // arms + mitten hands
  R.arm = []; for (const s of [-1, 1]) { const sh = ad(body, new THREE.Group()); sh.position.set(s * 0.2, 0.33, 0); sh.add(mesh(CAP(0.05, 0.16), CM(PAL.jumper), 0, -0.1, 0)); sh.add(mesh(SPH, CM(PAL.skin), 0, -0.22, 0.01, 0.055, 0.06, 0.05)); sh.add(mesh(SPH, CM(PAL.skin), s * -0.03, -0.2, 0.035, 0.022)); R.arm.push(sh); }
  // legs + big shoes
  R.leg = []; for (const s of [-1, 1]) { const hip = ad(pel, new THREE.Group()); hip.position.set(s * 0.09, 0.0, 0); hip.add(mesh(CAP(0.065, 0.12), CM(PAL.pants), 0, -0.12, 0)); hip.add(mesh(SPH, CM(PAL.shoe, { rough: 0.4 }), 0, -0.27, 0.05, 0.085, 0.065, 0.135)); R.leg.push(hip); }
  root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return R;
}
function pose(R, tq) { // stop-motion walk, sampled at 12 fps
  const ph = tq * Math.PI * 2 * 0.9, s = Math.sin(ph);
  R.pel.position.y = 0.34 + 0.025 * Math.abs(Math.cos(ph)); R.body.rotation.z = 0.05 * s; R.body.rotation.y = -0.1 * s; R.neck.rotation.z = -0.06 * s; R.neck.rotation.x = 0.03 * Math.cos(ph * 2);
  R.leg.forEach((h, i) => { h.rotation.x = 0.45 * Math.sin(ph + i * Math.PI); }); R.arm.forEach((a, i) => { a.rotation.x = -0.5 * Math.sin(ph + i * Math.PI); a.rotation.z = (i ? 1 : -1) * 0.25; });
  R.tail.rotation.z = -0.35 + 0.15 * Math.sin(ph * 2); R.quiff.rotation.z = 1.2 + 0.1 * Math.sin(ph * 2);
}

// ---------- tabletop village ----------
function village(scene, R) {
  const r = rnd(41);
  scene.add(mesh(clayBox(30, 0.4, 40, 0.1, 0.06, 2), CM('#7fae5a', { rep: 6 }), 0, -0.2, -12));
  scene.add(mesh(clayBox(3.4, 0.4, 40, 0.15, 0.05, 3), CM('#c9a878', { rep: 6 }), 0, -0.17, -12));
  for (let k = 0; k < 260; k++) { const x = (r() - 0.5) * 3.0, z = 5 - r() * 28; scene.add(mesh(SPH, CM(['#b8a088', '#c4ae94', '#a89078', '#d0bca0'][k % 4], { rep: 2 }), x, 0.03, z, 0.13 + r() * 0.08, 0.035, 0.11 + r() * 0.06)); }
  const walls = ['#f2e2c8', '#e8c8a8', '#d8e4c8', '#f0d4b8', '#e4d8f0'], roofs = ['#c8503a', '#4a7ab0', '#d89a3a', '#6a9a4a', '#a84a6a'];
  const house = (x, z, side, i) => { const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = (side > 0 ? -Math.PI / 2 : Math.PI / 2) + (r() - 0.5) * 0.12; scene.add(G);
    const w = 1.7 + r() * 0.6, h = 1.5 + r() * 0.9, d = 1.6, rh = 0.8 + r() * 0.5, sd = i * 13.1;
    const body = mesh(clayBox(w, h, d, 0.12, 0.06, sd), CM(walls[i % 5], { rep: 2 }), 0, h / 2, 0); body.rotation.z = (r() - 0.5) * 0.06; G.add(body);
    for (const sgn of [-1, 1]) { const sl = mesh(clayBox(Math.hypot(w / 2 + 0.2, rh) + 0.1, 0.16, d + 0.35, 0.07, 0.04, sd + sgn), CM(roofs[i % 5], { lines: true, rep: 2, ns: 1.1 }), sgn * (w / 4 + 0.05), h + rh / 2, 0); sl.rotation.z = -sgn * Math.atan2(rh, w / 2 + 0.2); G.add(sl); }
    const gs = new THREE.Shape(); gs.moveTo(-w / 2 + 0.05, 0); gs.lineTo(w / 2 - 0.05, 0); gs.lineTo(0, rh - 0.05); const gg = lumpy(new THREE.ExtrudeGeometry(gs, { depth: d - 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, steps: 4, curveSegments: 4 }), 0.03, 3); gg.translate(0, 0, -(d - 0.1) / 2); G.add(mesh(gg, CM(walls[i % 5], { rep: 2 }), 0, h - 0.02, 0));
    // door, windows with frames + flower blobs, chimney
    const dx = -w * 0.2; G.add(mesh(clayBox(0.42, 0.78, 0.08, 0.08, 0.02, sd + 5), CM('#7a4a2e', { lines: true, rep: 1 }), dx, 0.39, d / 2 + 0.02)); G.add(mesh(SPH, CM('#e8c050', { rough: 0.3 }), dx + 0.13, 0.4, d / 2 + 0.08, 0.025));
    for (const [wx, wy] of [[w * 0.22, 0.75], ...(h > 1.9 ? [[-w * 0.2, h - 0.45], [w * 0.22, h - 0.45]] : [])]) { G.add(mesh(clayBox(0.42, 0.42, 0.08, 0.06, 0.02, sd + wx), CM('#f6f0e4'), wx, wy, d / 2 + 0.02)); G.add(mesh(clayBox(0.3, 0.3, 0.06, 0.04, 0.01, sd + wy), CM('#5a8ab8', { rough: 0.2, cc: 1 }), wx, wy, d / 2 + 0.05));
      G.add(mesh(clayBox(0.48, 0.1, 0.14, 0.04, 0.015, sd), CM('#8a5a3a'), wx, wy - 0.26, d / 2 + 0.08)); for (let k = 0; k < 4; k++) G.add(mesh(SPH, CM(['#e04a4a', '#f4d03a', '#ffffff', '#e86aa0'][k]), wx - 0.15 + k * 0.1, wy - 0.18, d / 2 + 0.1, 0.045)); }
    if (r() < 0.6) G.add(mesh(clayBox(0.26, 0.6, 0.26, 0.06, 0.02, sd + 9), CM('#b07a5a'), w * 0.25, h + rh * 0.7, -0.2)); };
  let zl = 4, zr = 3.2, i = 0; while (zl > -24) { house(-2.75, zl - 1, -1, i++); zl -= 2.6 + r() * 0.5; }
  i = 2; while (zr > -24) { house(2.75, zr - 1, 1, i++); zr -= 2.6 + r() * 0.5; }
  // clay trees, lollipop style
  for (let k = 0; k < 18; k++) { const s = k % 2 ? -1 : 1, x = s * (5 + r() * 4), z = 4 - r() * 26, t = new THREE.Group(); t.position.set(x, 0, z); scene.add(t); t.add(mesh(CAP(0.08, 1.2), CM('#7a5a3a', { lines: true }), 0, 0.7, 0)); for (let j = 0; j < 5; j++) t.add(mesh(SPH, CM(j % 2 ? '#5f9a3e' : '#7ab84a'), (r() - 0.5) * 0.6, 1.6 + r() * 0.5, (r() - 0.5) * 0.6, 0.45 + r() * 0.2)); }
  // painted card backdrop: sky, hills + a clay sun with rays (the sun is out)
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d'); const sk = g.createLinearGradient(0, 0, 0, 512); sk.addColorStop(0, '#6fb2e8'); sk.addColorStop(1, '#dcefff'); g.fillStyle = sk; g.fillRect(0, 0, 1024, 512);
  for (let k = 0; k < 3; k++) { g.fillStyle = ['#a8cfa0', '#8cbf84', '#78b070'][k]; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 1024; x += 8) g.lineTo(x, 330 + k * 40 + 30 * Math.sin(x * 0.008 + k * 2)); g.lineTo(1024, 512); g.fill(); }
  const bt = new THREE.CanvasTexture(cv); bt.colorSpace = THREE.SRGBColorSpace; const bd = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: bt })); bd.position.set(0, 8, -30); scene.add(bd);
  const sun = new THREE.Group(); sun.position.set(2.2, 6.4, -29); scene.add(sun); R.sun = sun; sun.add(mesh(lumpy(new THREE.SphereGeometry(1, 40, 28), 0.08, 2), CM('#ffd23a', { rough: 0.45 }), 0, 0, 0, 2, 2, 0.6));
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, ray = mesh(lumpy(new THREE.ConeGeometry(0.35, 1.3, 16), 0.04, 4), CM('#ffb83a'), Math.cos(a) * 2.8, Math.sin(a) * 2.8, 0); ray.rotation.z = a - Math.PI / 2; sun.add(ray); }
  for (const s of [-1, 1]) sun.add(mesh(SPH, CM('#3a2a1a'), s * 0.6, 0.35, 1.15, 0.18, 0.24, 0.1)); const sm = mesh(lumpy(new THREE.TorusGeometry(0.7, 0.1, 10, 24, Math.PI), 0.02, 4), CM('#c8501a'), 0, -0.2, 1.1); sm.rotation.z = Math.PI; sun.add(sm);
}

// ---------- stage + post ----------
export function build(gl, W, H) {
  NM = clayNormal(3, 0); NML = clayNormal(5, 10); NM.repeat.set(2, 2); NML.repeat.set(2, 2); const R = {};
  const RR = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true }); RR.setPixelRatio(1); RR.setSize(W, H, false);
  RR.shadowMap.enabled = true; RR.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene(); scene.background = C('#bcdcf4'); const cam = new THREE.PerspectiveCamera(32, W / H, 0.1, 120);
  scene.add(new THREE.HemisphereLight(C('#cfe4ff'), C('#8a7a5a'), 0.9));
  const key = new THREE.DirectionalLight(C('#ffe6c0'), 3.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 10; key.shadow.blurSamples = 16; key.shadow.bias = -0.0005;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(C('#b8d0ff'), 0.7); fill.position.set(6, 4, 8); scene.add(fill);
  const rim = new THREE.DirectionalLight(C('#fff2d8'), 1.2); rim.position.set(2, 6, -10); scene.add(rim);
  village(scene, R); const B = boy(); scene.add(B.root);
  const rtC = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }), rtD = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H) }), dm = new THREE.MeshBasicMaterial();
  const post = new THREE.ShaderMaterial({
    uniforms: { tC: { value: rtC.texture }, tD: { value: rtD.depthTexture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, seed: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `#include <packing>
      uniform sampler2D tC, tD; uniform vec2 res; uniform float focus, seed; varying vec2 vUv;
      vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      vec3 tone(vec3 c){ return pow(aces(c * 0.9), vec3(1. / 2.2)); }
      float dep(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tD, uv).x, 0.1, 120.); }
      float coc(float d){ return clamp(abs(d - focus) / focus * 0.85 - 0.08, 0., 1.); }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
      void main(){ vec2 uv = vUv; float d0 = dep(uv), rad = coc(d0) * 11.; vec3 acc = tone(texture2D(tC, uv).rgb); float ws = 1.;
        for (int i = 1; i < 48; i++) { float fi = float(i), a = fi * 2.39996, rr = sqrt(fi / 48.) * rad; vec2 u = uv + vec2(cos(a), sin(a)) * rr / res; float ds = dep(u); float w = ds > d0 ? 1. : clamp(coc(ds) * 11. - rr + 1., 0., 1.); acc += tone(texture2D(tC, u).rgb) * w; ws += w; }
        vec3 c = acc / ws; c = mix(vec3(dot(c, vec3(.3,.59,.11))), c, 1.08) * vec3(1.03, 1., .95);
        c += (hash(floor(uv * res)) - .5) * .05; c *= 1. - .3 * pow(length((uv - .5) * vec2(1., .8)) * 1.3, 2.5);
        gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }` });
  const pq = new THREE.Scene(), pc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); pq.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
  const sunDir = new THREE.Vector3(-0.5, 0.75, 0.45).normalize();
  function frame(t) {
    const D = Math.floor(t * 12), tq = D / 12; U.boil.value = D % 7; post.uniforms.seed.value = D;
    const bz = -1.6 + tq * 0.55; B.root.position.set(-0.25, 0, bz); B.root.rotation.y = 0.1; pose(B, tq); R.sun.rotation.z = tq * 0.15;
    const k = smooth(0, 4, tq), j = (h3(D, 1, 2) - 0.5) * 0.004; // tiny frame-to-frame camera jitter like a real stop-motion rig
    cam.position.set(0.35 + j, 1.05 - 0.2 * k, bz + 4.6 - 1.6 * k); cam.lookAt(-0.25, 0.95 - 0.25 * k, bz - 3 + 1.5 * k); cam.fov = 34 - 4 * k; cam.updateProjectionMatrix();
    post.uniforms.focus.value = cam.position.distanceTo(new THREE.Vector3(-0.25, 0.7, bz));
    key.target.position.set(0, 0, bz - 3); key.position.copy(key.target.position).addScaledVector(sunDir, 25); key.target.updateMatrixWorld();
    RR.setRenderTarget(rtC); RR.render(scene, cam); scene.overrideMaterial = dm; RR.setRenderTarget(rtD); RR.render(scene, cam); scene.overrideMaterial = null; RR.setRenderTarget(null); RR.render(pq, pc);
  }
  return { frame, captions: tag(4, 'Thumbprint Clay (stop-motion)', 'PBR 3D clay · lumped meshes + thumbprints · 12 fps boil · macro DOF') };
}
