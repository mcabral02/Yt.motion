// Curio.Create — "wooden toy diorama" sample: peg-doll kid in front of a painted wooden power wheel
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

await document.fonts.load('40px Cap');
const P = new URLSearchParams(location.search);
const W = +(P.get('w') || 540), H = +(P.get('h') || 960);
const S = H / 1920;
const FPS = 30, NF = 120;
const sec = (s) => Math.round(s * FPS);
const LAND = sec(2.3);            // wheel settles
const REACT = sec(2.42);          // kid snaps to camera
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const backOut = (t, s = 2.2) => { t = clamp(t) - 1; return 1 + (s + 1) * t * t * t + s * t * t; };
const lerp = (a, b, t) => a + (b - a) * t;
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ------------------------------------------------------------ renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const out = document.createElement('canvas'); out.width = W; out.height = H; const octx = out.getContext('2d');

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;
scene.background = new THREE.Color('#6b4a30');

// ------------------------------------------------------------ wood + lacquer materials
function canvasTex(w, h, draw, srgb = true, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t;
}
// grain lines run along canvas x; `vertical` rotates them to run along v (length of a cylinder)
function grain(g, w, h, base, dark, light, n = 220, vertical = false) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  if (vertical) { g.translate(w, 0); g.rotate(Math.PI / 2); [w, h] = [h, w]; }
  for (let i = 0; i < n; i++) {
    const y = rnd() * h, a = 0.05 + rnd() * 0.14; g.strokeStyle = rnd() < 0.62 ? dark : light; g.globalAlpha = a;
    g.lineWidth = 0.8 + rnd() * 2.6; g.beginPath(); g.moveTo(0, y);
    const ph = rnd() * 9, amp = 2 + rnd() * 6;
    for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.006 + ph) * amp + Math.sin(x * 0.031 + ph * 2) * 1.5);
    g.stroke();
  }
  for (let i = 0; i < 4; i++) { // a few knots/flecks
    const x = rnd() * w, y = rnd() * h; g.globalAlpha = 0.12; g.fillStyle = dark;
    g.beginPath(); g.ellipse(x, y, 6 + rnd() * 10, 2 + rnd() * 3, 0, 0, TAU); g.fill();
  }
  g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0);
}
const grainTex = (base, dark, light, vertical, rep = [1, 1]) => canvasTex(512, 512, (g, w, h) => grain(g, w, h, base, dark, light, 220, vertical), true, rep);
const bumpTex = (vertical, rep = [1, 1]) => canvasTex(512, 512, (g, w, h) => grain(g, w, h, '#808080', '#4a4a4a', '#b0b0b0', 260, vertical), false, rep);

// raw wood (birch skin, hands, wheel body)
function woodMat(base, dark, light, { vertical = true, rep = [1, 1], rough = 0.62, bump = 0.6 } = {}) {
  return new THREE.MeshStandardMaterial({ map: grainTex(base, dark, light, vertical, rep), bumpMap: bumpTex(vertical, rep), bumpScale: bump, roughness: rough, metalness: 0 });
}
// painted + lacquered wood: colour on top, grain still faintly visible, glossy clearcoat
function lacquer(color, { vertical = true, rep = [1, 1], cc = 1, ccr = 0.12, rough = 0.42, bump = 0.35 } = {}) {
  const c = new THREE.Color(color), d = c.clone().multiplyScalar(0.82), l = c.clone().lerp(new THREE.Color('#ffffff'), 0.12);
  return new THREE.MeshPhysicalMaterial({ map: grainTex('#' + c.getHexString(), '#' + d.getHexString(), '#' + l.getHexString(), vertical, rep),
    bumpMap: bumpTex(vertical, rep), bumpScale: bump, roughness: rough, metalness: 0, clearcoat: cc, clearcoatRoughness: ccr });
}
const brass = new THREE.MeshPhysicalMaterial({ color: '#d9a441', metalness: 1, roughness: 0.28, clearcoat: 0.5 });

function add(mesh, parent = scene, cast = true, recv = true) { mesh.castShadow = cast; mesh.receiveShadow = recv; parent.add(mesh); return mesh; }

// ------------------------------------------------------------ the set: plank floor + board wall
{
  const floorMap = canvasTex(1024, 1024, (g, w, h) => {
    grain(g, w, h, '#c99a68', '#8a5a33', '#e7c090', 420);
    for (let i = 0; i <= 8; i++) { const y = i * h / 8; g.fillStyle = 'rgba(50,25,10,0.55)'; g.fillRect(0, y, w, 4);
      const off = ((i * 0.37) % 1) * w; g.fillRect(off, y, 4, h / 8);
      g.fillStyle = `rgba(${i % 2 ? '255,225,180' : '70,35,12'},0.07)`; g.fillRect(0, y, w, h / 8); }
  }, true, [2, 2]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: floorMap, bumpMap: bumpTex(false, [6, 6]), bumpScale: 0.4, roughness: 0.55 }));
  floor.rotation.x = -Math.PI / 2; add(floor, scene, false, true);

  const wallMap = canvasTex(1024, 1024, (g, w, h) => {
    grain(g, w, h, '#8a4c30', '#5c2e1b', '#a8643f', 380);
    for (let i = 0; i <= 10; i++) { const y = i * h / 10; g.fillStyle = 'rgba(40,20,8,0.6)'; g.fillRect(0, y, w, 5);
      g.fillStyle = `rgba(${i % 3 ? '255,220,170' : '60,30,10'},0.08)`; g.fillRect(0, y, w, h / 10);
      for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(45,25,12,0.7)'; g.beginPath(); g.arc((k + 0.5) * w / 4 + (i % 2) * 40, y + h / 20, 4, 0, TAU); g.fill(); } }
  }, true, [2, 1.3]);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshStandardMaterial({ map: wallMap, bumpMap: bumpTex(false, [5, 4]), bumpScale: 0.5, roughness: 0.7 }));
  wall.position.set(0, 4, -3.2); add(wall, scene, false, true);
  // a chunky skirting board + post, toy-set framing
  { const sk = new THREE.Mesh(new RoundedBoxGeometry(14, 0.22, 0.12, 3, 0.03), lacquer('#7a3f22', { vertical: false, rep: [6, 1] })); sk.position.set(0, 0.11, -3.12); add(sk); }
}

// ------------------------------------------------------------ the power wheel
const R = 0.86;
const SEG = ['TIME CONTROL', 'FLIGHT', 'INVISIBILITY', 'SUPER SPEED', 'TELEPORT', 'X-RAY VISION', 'SUPER STRENGTH', 'SHRINKING'];
const SEGC = ['#f2a41f', '#5fb3e6', '#efe2c2', '#d9452f', '#27a391', '#26408a', '#6fae4e', '#8f5ac9'];
const INK = ['#2a1606', '#10283c', '#3a2a12', '#ffffff', '#ffffff', '#ffffff', '#16300c', '#ffffff'];
const NS = SEG.length, SA = TAU / NS;
const wheelRoot = new THREE.Group(); wheelRoot.position.set(0.12, 2.02, -1.05); scene.add(wheelRoot);
const wheel = new THREE.Group(); wheelRoot.add(wheel);
let faceCtx, faceTex, sharpCtx, lastGlow = -1;
function drawFace(glow, blur = 0) {
  if (Math.abs(glow - lastGlow) > 0.001) { drawSharp(glow); lastGlow = glow; }
  const N = 2048, c = N / 2; faceCtx.clearRect(0, 0, N, N);
  const n = blur > 0.01 ? Math.min(14, Math.max(2, Math.ceil(blur / 0.025))) : 1;
  for (let k = 0; k < n; k++) { faceCtx.save(); faceCtx.globalAlpha = 1 / (k + 1); faceCtx.translate(c, c); faceCtx.rotate(n > 1 ? (k / (n - 1) - 0.5) * blur : 0); faceCtx.drawImage(sharpCtx.canvas, -c, -c); faceCtx.restore(); }
  faceTex.needsUpdate = true;
}
function drawSharp(glow) {
  const g = sharpCtx, N = 2048, c = N / 2, r = N / 2;
  g.clearRect(0, 0, N, N);
  for (let i = 0; i < NS; i++) {
    const a0 = i * SA, a1 = (i + 1) * SA;
    g.fillStyle = SEGC[i]; g.beginPath(); g.moveTo(c, c); g.arc(c, c, r, -a0, -a1, true); g.closePath(); g.fill();
    if (i === 0 && glow > 0) { g.fillStyle = `rgba(255,236,170,${0.22 * glow})`; g.fill(); }
  }
  // painted-wood grain over the paint
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.35; g.drawImage(woodCanvas, 0, 0, N, N); g.restore();
  // brushed edge shading per wedge
  const rg = g.createRadialGradient(c, c, r * 0.2, c, c, r); rg.addColorStop(0, 'rgba(255,255,255,0.10)'); rg.addColorStop(0.85, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(0,0,0,0.22)');
  g.fillStyle = rg; g.beginPath(); g.arc(c, c, r, 0, TAU); g.fill();
  for (let i = 0; i < NS; i++) { // gold divider lines
    const a = i * SA; g.strokeStyle = '#7a4a12'; g.lineWidth = 14; g.beginPath(); g.moveTo(c, c); g.lineTo(c + r * Math.cos(a), c - r * Math.sin(a)); g.stroke();
    g.strokeStyle = '#f3c666'; g.lineWidth = 6; g.stroke();
  }
  for (let i = 0; i < NS; i++) { // labels along the radius
    const ca = (i + 0.5) * SA; g.save(); g.translate(c, c); g.rotate(-ca);
    const words = SEG[i].split(' '), lines = words.length > 1 ? words : [SEG[i]];
    const maxLen = r * 0.6; let fs = 150;
    g.font = `${fs}px Cap`; const wmax = Math.max(...lines.map(t => g.measureText(t).width)); fs = Math.min(lines.length > 1 ? 104 : 120, fs * maxLen / wmax);
    g.font = `${fs}px Cap`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    lines.forEach((t, k) => { const off = (k - (lines.length - 1) / 2) * fs * 0.98;
      g.lineWidth = fs * 0.16; g.strokeStyle = INK[i] === '#ffffff' ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.35)'; g.strokeText(t, r * 0.6, off);
      g.fillStyle = INK[i]; g.fillText(t, r * 0.6, off); });
    g.restore();
  }
}
const woodCanvas = document.createElement('canvas'); woodCanvas.width = woodCanvas.height = 1024;
grain(woodCanvas.getContext('2d'), 1024, 1024, '#f4ead8', '#a88a62', '#ffffff', 500);
{
  const fc = document.createElement('canvas'); fc.width = fc.height = 2048; faceCtx = fc.getContext('2d');
  const sc2 = document.createElement('canvas'); sc2.width = sc2.height = 2048; sharpCtx = sc2.getContext('2d');
  faceTex = new THREE.CanvasTexture(fc); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 8; drawFace(0);
  const face = new THREE.Mesh(new THREE.CircleGeometry(R, 96), new THREE.MeshPhysicalMaterial({ map: faceTex, bumpMap: bumpTex(false, [2, 2]), bumpScale: 0.25, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.1 }));
  face.position.z = 0.061; add(face, wheel);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.12, 96), woodMat('#b98455', '#7a4c28', '#d9a878', { vertical: false, rep: [6, 1] }));
  body.rotation.x = Math.PI / 2; add(body, wheel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R + 0.015, 0.055, 24, 128), lacquer('#6e2e18', { vertical: false, rep: [12, 1] })); rim.position.z = 0.04; add(rim, wheel);
  for (let i = 0; i < NS; i++) { // brass pegs on the segment lines
    const a = i * SA, p = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 20), brass);
    p.rotation.x = Math.PI / 2; p.position.set((R - 0.05) * Math.cos(a), (R - 0.05) * Math.sin(a), 0.1); add(p, wheel);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), brass); cap.position.copy(p.position); cap.position.z = 0.15; add(cap, wheel);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.08, 48), lacquer('#6e2e18')); hub.rotation.x = Math.PI / 2; hub.position.z = 0.1; add(hub, wheel);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 16, 0, TAU, 0, Math.PI / 2), brass); dome.rotation.x = Math.PI / 2; dome.position.z = 0.14; add(dome, wheel);
}
// bulbs around the rim (fixed to the frame, not spinning) — game-show chase lights
const BULBS = [];
{
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 0.13, 0.075, 24, 128), lacquer('#f0e4c8', { vertical: false, rep: [10, 1] })); ring.position.z = -0.02; add(ring, wheelRoot);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU + 0.157, m = new THREE.MeshStandardMaterial({ color: '#fff0c0', emissive: '#ffb640', emissiveIntensity: 0, roughness: 0.2 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.034, 18, 12), m); b.position.set((R + 0.13) * Math.cos(a), (R + 0.13) * Math.sin(a), 0.06); add(b, wheelRoot, false, false);
    BULBS.push(m);
  }
  // stand: two chunky legs + a base block
  const legM = lacquer('#6e2e18');
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new RoundedBoxGeometry(0.13, 2.2, 0.1, 4, 0.04), legM);
    leg.position.set(s * 0.46, -1.0, -0.14); leg.rotation.z = -s * 0.24; add(leg, wheelRoot); }
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.16, 0.5, 4, 0.05), woodMat('#a06a3c', '#6a4020', '#c8915c', { vertical: false, rep: [2, 1] }));
  base.position.set(0, -1.94, -0.14); add(base, wheelRoot);
}
// pointer flapper at the top
const flapper = new THREE.Group(); flapper.position.set(0, R + 0.2, 0.17); wheelRoot.add(flapper);
{
  const blade = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.3, 0.05, 4, 0.02), lacquer('#d9452f')); blade.position.y = -0.13; add(blade, flapper);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 4), lacquer('#d9452f')); tip.rotation.z = Math.PI; tip.rotation.y = Math.PI / 4; tip.position.y = -0.31; tip.scale.set(1, 1, 0.55); add(tip, flapper);
  const piv = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), brass); add(piv, flapper);
}
// wheel motion: ~3 turns clockwise, quartic ease-out, settles just short of FLIGHT (near miss)
const PTR = Math.PI / 2, END_LOCAL = SA * 0.86 + TAU * 3;
const rotEnd = PTR - END_LOCAL;
function wheelRot(f) {
  const t = clamp(f / LAND), e = 1 - Math.pow(1 - t, 3.6);
  let r = lerp(PTR - SA * 0.5 - 0.15, rotEnd, e);
  if (f > LAND) { const u = (f - LAND) / FPS; r += 0.035 * Math.exp(-u * 7) * Math.sin(u * 26); } // rocks against the peg
  return r;
}
const localAtPtr = (f) => PTR - wheelRot(f);
function flapAngle(f) {
  const fr = ((localAtPtr(f) / SA) % 1 + 1) % 1;              // 0 just after a peg passed
  if (fr > 0.84) return -0.55 * (fr - 0.84) / 0.16;                // being pushed by the next peg
  return -0.55 * Math.exp(-fr * 22) * Math.cos(fr * 55);           // snapped back, wobbling
}

// ------------------------------------------------------------ the kid: sculpted wooden figure (head/hair from sculpt.py)
const kid = new THREE.Group(); kid.position.set(-0.14, 0, 0.75); kid.scale.setScalar(1.3); scene.add(kid);
const body = new THREE.Group(); kid.add(body);
// SOLID wood: the grain is computed in 3D through the piece, so it flows over every carved surface with no seams
let woodSeed = 0;
function wood(color, { axis = 'y', scale = 1, streak = 0.45, bump = 1, rough = 0.72, env = 0.4, ao = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, envMapIntensity: env, vertexColors: ao });
  const sd = (woodSeed += 7.31), sw = axis === 'y' ? 'q' : axis === 'x' ? 'q.yxz' : 'q.xzy';
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vObj;
      float h3(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
      float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float woodG(vec3 q0){ vec3 q = q0*${scale.toFixed(4)}; q = ${sw}; q += ${sd.toFixed(2)};
        q.xz += (n3(q*vec3(7.,4.,7.))-.5)*.02;                       // the grain wanders
        float a = n3(q*vec3(120.,4.5,120.)), b = n3(q*vec3(250.,8.,250.)), c = n3(q*vec3(40.,2.,40.));
        return a*.5 + b*.38 + c*.12; }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      float wg = woodG(vObj); float wk = smoothstep(.30,.68,wg);
      diffuseColor.rgb *= mix(vec3(1.-${streak.toFixed(3)})*vec3(1.,.93,.86), vec3(1.10), wk);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 R1 = cross(sy, normal), R2 = cross(normal, sx); float det = dot(sx, R1);
        vec2 dg = vec2(dFdx(wg), dFdy(wg)) * ${(0.0022 * bump).toFixed(6)};
        vec3 gr = sign(det) * (dg.x*R1 + dg.y*R2); normal = normalize(abs(det)*normal - gr); }`);
  };
  m.customProgramCacheKey = () => 'wood' + sd; return m;
}
const HS = 0.275;                                                     // head height
const skinH = wood('#dcae82', { scale: HS, streak: 0.19, ao: true, bump: 0.08 }), hairW = wood('#4a2a17', { scale: HS, streak: 0.4, ao: true, rough: 0.8, env: 0.25 });
const skin = wood('#dcae82', { streak: 0.2, bump: 0.35 }), jacketW = wood('#27457f', { streak: 0.27, bump: 0.45 }), sleeve = wood('#29488a', { streak: 0.42, bump: 0.7 });
const pantsW = wood('#4b4540', { streak: 0.55 }), amberW = wood('#e0901f', { streak: 0.22, bump: 0.4 }), shoeW = wood('#5b3018', { axis: 'z', streak: 0.45 }), beltW = wood('#4a2614', { axis: 'x', streak: 0.4 });
const ball = wood('#54372a', { streak: 0.16, rough: 0.5, env: 0.6, bump: 0.1 });         // dark walnut ball joints
const shirtW = wood('#e9dfcb', { streak: 0.16 }), paint = new THREE.MeshStandardMaterial({ color: '#20130c', roughness: 0.95, envMapIntensity: 0.1 });

// whittled dowel: chamfered ends + soft knife facets; hangs from y=0 down to -len
function dowel(r0, r1, len, facets = 9, seg = 72) {
  const ch = 0.011, prof = [[0, 0], [r0 - ch, 0], [r0 - ch * 0.35, -ch * 0.35], [r0, -ch]];
  for (let i = 1; i < 10; i++) prof.push([lerp(r0, r1, i / 10) * (1 + 0.035 * Math.sin(i / 10 * Math.PI)), -lerp(ch, len - ch, i / 10)]);
  prof.push([r1, -len + ch], [r1 - ch * 0.35, -len + ch * 0.35], [r1 - ch, -len], [0, -len]);
  const g = new THREE.LatheGeometry(prof.reverse().map(([r, y]) => new THREE.Vector2(r, y)), seg), p = g.attributes.position, ph = rnd() * TAU;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x);
    const k = 1 - 0.035 * Math.pow(Math.abs(Math.sin((a * facets + ph) / 2)), 3) + 0.012 * Math.sin(a * 2 + p.getY(i) * 30 + ph); p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals(); return g;
}
const joint = (r, parent, y = 0) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), ball); m.position.y = y; return add(m, parent); };
// smooth lofted block with rounded-square cross-sections: rows of [y, halfWidth, halfDepth, zShift]
function loft(rows, mat, { pw = 2.7, seg = 96, sub = 8 } = {}) {
  const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const R = []; for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < sub; k++) { const q = [rows[Math.max(0, i - 1)], rows[i], rows[i + 1], rows[Math.min(rows.length - 1, i + 2)]];
    R.push([0, 1, 2, 3].map(j => cr(...q.map(r => r[j] || 0), k / sub))); }
  R.push(rows[rows.length - 1].concat(0).slice(0, 4));
  const pos = [], idx = [];
  for (const [y, w, d, zs] of R) for (let j = 0; j < seg; j++) { const a = j / seg * TAU, c = Math.cos(a), n = Math.sin(a);
    pos.push(Math.sign(c) * Math.pow(Math.abs(c), 2 / pw) * Math.max(w, 0), y, Math.sign(n) * Math.pow(Math.abs(n), 2 / pw) * Math.max(d, 0) + (zs || 0)); }
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg, c = a + seg, d = b + seg; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, mat);
}

// legs: hip -> thigh dowel -> knee BALL -> shin dowel -> ankle BALL -> carved shoe
const LEGS = [];
for (const s of [-1, 1]) {
  const leg = new THREE.Group(); leg.position.set(s * 0.056, 0.47, 0); body.add(leg);
  add(new THREE.Mesh(dowel(0.05, 0.043, 0.178), pantsW), leg);
  const knee = new THREE.Group(); knee.position.y = -0.208; leg.add(knee); joint(0.041, knee);
  const shin = add(new THREE.Mesh(dowel(0.043, 0.037, 0.142), pantsW), knee); shin.position.y = -0.03;
  joint(0.033, knee, -0.198);
  const shoe = add(loft([[0, 0.0, 0.0, 0.026], [0.001, 0.036, 0.066, 0.026], [0.012, 0.04, 0.071, 0.026], [0.026, 0.037, 0.062, 0.02], [0.04, 0.03, 0.042, 0.006], [0.049, 0.022, 0.028, 0], [0.051, 0, 0, 0]], shoeW), knee); shoe.position.y = -0.262;
  LEGS.push({ leg, knee });
}
// pelvis block, carved jacket, belt, collar
add(loft([[0.425, 0, 0], [0.426, 0.075, 0.05], [0.44, 0.1, 0.066], [0.48, 0.107, 0.071], [0.53, 0.1, 0.068], [0.54, 0, 0]], pantsW), body);
const JK = [[0.492, 0, 0], [0.493, 0.116, 0.08], [0.503, 0.12, 0.084], [0.545, 0.106, 0.074], [0.6, 0.107, 0.075], [0.67, 0.12, 0.083], [0.725, 0.126, 0.083], [0.765, 0.112, 0.072], [0.787, 0.08, 0.056], [0.797, 0.05, 0.045], [0.8, 0, 0]];
add(loft(JK, jacketW), body);
add(loft([[0.532, 0.1, 0.07], [0.533, 0.111, 0.079], [0.545, 0.113, 0.081], [0.557, 0.111, 0.079], [0.558, 0.1, 0.07]], beltW, { sub: 3 }), body);
{ const bk = new THREE.Mesh(new RoundedBoxGeometry(0.036, 0.03, 0.012, 4, 0.005), amberW); bk.position.set(0, 0.545, 0.083); add(bk, body); }
add(loft([[0.782, 0.05, 0.046], [0.783, 0.067, 0.06], [0.8, 0.066, 0.058], [0.816, 0.061, 0.054], [0.822, 0.055, 0.048], [0.818, 0.045, 0.04]], amberW, { pw: 2.2, sub: 4 }), body);
{ // raised placket following the chest, with turned wooden buttons
  const z = (y) => { for (let i = 0; i < JK.length - 1; i++) if (y >= JK[i][0] && y <= JK[i + 1][0]) return lerp(JK[i][2], JK[i + 1][2], ease((y - JK[i][0]) / (JK[i + 1][0] - JK[i][0]))); return 0.08; };
  [0.592, 0.648, 0.704].forEach(y => { const bt = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 24, 16), amberW); bt.scale.z = 0.5; bt.position.set(0, y, z(y) + 0.001); add(bt, body); });
}
{ const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.09, 40), skin); nk.position.set(0, 0.835, -0.006); add(nk, body); }

// a carved hand with four jointed fingers + thumb. Local: wrist at 0, fingers point down, palm faces +z
function makeHand(s, parent) {
  const g = new THREE.Group(); parent.add(g); const F = [];
  add(loft([[-0.078, 0, 0], [-0.077, 0.024, 0.008], [-0.071, 0.03, 0.0145], [-0.045, 0.031, 0.0165], [-0.026, 0.026, 0.0155], [-0.017, 0.02, 0.012], [-0.016, 0, 0]], skin, { pw: 3.4, sub: 5 }), g);
  const seg = (w, l, par) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, l + w * 0.5, w * 1.08, 5, w * 0.36), skin); m.position.y = -l / 2; return add(m, par); };
  [-1.5, -0.5, 0.5, 1.5].forEach((k, i) => { const L = [0.026, 0.031, 0.029, 0.022][s > 0 ? 3 - i : i];
    const b0 = new THREE.Group(); b0.position.set(k * 0.0152, -0.074, 0); g.add(b0); seg(0.0142, L, b0);
    const b1 = new THREE.Group(); b1.position.y = -L; b0.add(b1); seg(0.0132, L * 0.86, b1); F.push({ b0, b1, k }); });
  const t0 = new THREE.Group(); t0.position.set(s * 0.027, -0.036, 0.004); g.add(t0); seg(0.0165, 0.026, t0);
  const t1 = new THREE.Group(); t1.position.y = -0.026; t0.add(t1); seg(0.0148, 0.02, t1);
  return (c, sp) => { // c: curl 0..1, sp: finger spread
    F.forEach(({ b0, b1, k }) => { b0.rotation.set(-1.45 * c - 0.08, 0, k * 0.13 * sp); b1.rotation.x = -1.65 * c - 0.1; });
    t0.rotation.set(-0.75 * c, 0, s * lerp(0.75, 0.25, c)); t1.rotation.set(-0.5 * c, 0, -s * lerp(0.25, 0.9, c)); };
}
// arms: shoulder BALL -> dowel -> elbow BALL -> dowel -> wrist BALL -> hand
const ARMS = [];
for (const s of [-1, 1]) {
  const sh = new THREE.Group(); sh.position.set(s * 0.15, 0.742, 0); body.add(sh); joint(0.037, sh);
  add(new THREE.Mesh(dowel(0.036, 0.033, 0.13), sleeve), sh).position.y = -0.028;
  const el = new THREE.Group(); el.position.y = -0.182; sh.add(el); joint(0.0335, el);
  add(new THREE.Mesh(dowel(0.034, 0.029, 0.12), sleeve), el).position.y = -0.024;
  const wr = new THREE.Group(); wr.position.y = -0.165; el.add(wr); joint(0.026, wr);
  ARMS.push({ sh, el, wr, s, hand: makeHand(s, wr) });
}
// head: one solid sculpted piece per mouth shape
const SC = await (await fetch('/kidhead.json')).json();
const dec = (b, T) => new T(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer);
function sculpt(d, mat, parent) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(dec(d.p, Float32Array), 3)); g.setAttribute('normal', new THREE.BufferAttribute(dec(d.n, Float32Array), 3));
  const a = dec(d.a, Float32Array), c = new Float32Array(a.length * 3); for (let i = 0; i < a.length; i++) { c[i * 3] = lerp(0.42, 1, a[i]); c[i * 3 + 1] = lerp(0.24, 1, a[i]); c[i * 3 + 2] = lerp(0.16, 1, a[i]); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(new THREE.BufferAttribute(dec(d.i, Uint32Array), 1)); return add(new THREE.Mesh(g, mat), parent);
}
const head = new THREE.Group(); head.position.y = 0.838; body.add(head);
const hs = new THREE.Group(); hs.scale.setScalar(HS); hs.position.z = 0.006; head.add(hs);
const FACE = { smile: sculpt(SC.smile, skinH, hs), half: sculpt(SC.half, skinH, hs), open: sculpt(SC.open, skinH, hs) };
sculpt(SC.hair, hairW, hs);
const cavity = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: '#2a0f0a', roughness: 1, envMapIntensity: 0 })); cavity.scale.set(0.07, 0.085, 0.02); cavity.position.set(0, 0.215, 0.215); add(cavity, hs, false, false);
const EYES = [], BROWS = [];
for (const s of [-1, 1]) {
  const eg = new THREE.Group(); eg.position.set(s * 0.133, 0.533, SC.eyeZ - 0.004); eg.rotation.y = s * 0.3; hs.add(eg);
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.046, 32, 20), paint); e.scale.set(0.92, 1.12, 0.42); add(e, eg, false, true); EYES.push(eg);
  const pts = SC.brow.map(([x, y, z]) => new THREE.Vector3(s * x, y, z + 0.004)), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.019, 10), p = g.attributes.position, curve = new THREE.CatmullRomCurve3(pts);
  for (let i = 0; i <= 32; i++) { const c = curve.getPointAt(i / 32), k = Math.sqrt(Math.max(0, Math.sin(Math.PI * (0.06 + 0.94 * Math.pow(i / 32, 0.75))))) ; for (let j = 0; j <= 10; j++) { const q = i * 11 + j; p.setXYZ(q, c.x + (p.getX(q) - c.x) * k, c.y + (p.getY(q) - c.y) * k, c.z + (p.getZ(q) - c.z) * k * 0.6); } }
  g.computeVertexNormals(); const bg = new THREE.Group(); hs.add(bg); add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#3a2012', roughness: 0.9, envMapIntensity: 0.2 })), bg, false, true); BROWS.push({ bg, s });
}
// contact shadow under the doll
{
  const cs = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (g) => { const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(30,12,4,0.55)'); rg.addColorStop(1, 'rgba(30,12,4,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false }));
  cs.rotation.x = -Math.PI / 2; cs.position.y = 0.002; kid.add(cs);
}

// ------------------------------------------------------------ lights
scene.add(new THREE.HemisphereLight('#ffe9cc', '#5a3820', 0.55));
const key = new THREE.DirectionalLight('#ffdcae', 2.6); key.position.set(2.6, 4.6, 3.2); key.target.position.set(0, 0.8, -0.4);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3.5, bottom: -1.5, near: 0.5, far: 14 }); scene.add(key, key.target);
const rimL = new THREE.SpotLight('#9fc6ff', 9, 8, 0.6, 0.6); rimL.position.set(-2.2, 2.6, -1.6); rimL.target = kid; scene.add(rimL);
const fill = new THREE.PointLight('#ffb978', 1.6, 6); fill.position.set(-1.8, 1.2, 2.2); scene.add(fill);
const wheelGlow = new THREE.PointLight('#ffb640', 0, 1.6); wheelGlow.position.set(0.12, 2.75, -0.55); scene.add(wheelGlow);

// floating dust in the key light (the "miniature in a studio" feel)
const DUST = 160, dpos = new Float32Array(DUST * 3), dseed = [];
for (let i = 0; i < DUST; i++) dseed.push([rnd() * 3 - 1.5, rnd() * 2.6 + 0.1, rnd() * 2.6 - 1.4, rnd() * TAU]);
const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.014, map: canvasTex(64, 64, (g) => { const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, 'rgba(255,240,210,1)'); rg.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); }),
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 }));
scene.add(dust);
// confetti burst on the landing (painted wooden chips)
const CONF = [];
const confCols = SEGC.slice(0, 7);
for (let i = 0; i < 46; i++) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(0.035, 0.035, 0.008, 2, 0.004), lacquer(confCols[i % confCols.length]));
  m.visible = false; add(m, scene, true, false);
  const a = rnd() * TAU, sp = 1.4 + rnd() * 1.6;
  CONF.push({ m, v: new THREE.Vector3(Math.cos(a) * sp * 0.6, 1.2 + rnd() * 2.2, Math.abs(Math.sin(a)) * sp * 0.5 + 0.3), r: new THREE.Vector3(rnd() * 9, rnd() * 9, rnd() * 9) });
}

// ------------------------------------------------------------ camera + post
const camera = new THREE.PerspectiveCamera(39, W / H, 0.05, 40);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 3.6, aperture: 0.0042, maxblur: 0.016 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.14, 0.4, 1.0); composer.addPass(bloom);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uFlash: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uFlash; varying vec2 vUv;
  void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 col = c.rgb; float y = dot(col, vec3(0.2126,0.7152,0.0722));
    col += mix(vec3(-0.01,0.0,0.03), vec3(0.035,0.014,-0.02), smoothstep(0.2,0.8,y));   // warm highs, cool lows
    col = mix(vec3(y), col, 1.12);
    vec2 d = vUv - 0.5; d.x *= 0.62; col *= 1.0 - 0.55 * smoothstep(0.18, 0.62, length(d));
    col += vec3(1.0,0.86,0.6) * uFlash;
    gl_FragColor = vec4(col, c.a); }`,
}); composer.addPass(grade);
composer.addPass(new OutputPass());

// ------------------------------------------------------------ captions (1-2 words, white, key word amber)
const WORDS = [[0.10, 'SPIN'], [0.46, 'THE'], [0.70, 'WHEEL'], [1.02, 'OF'], [1.26, 'POWERS!', true]];
const VOICE_B = 2.45; // "Time control!" starts here
function caption(f) {
  const t = f / FPS; let text = null, hot = false, pop = 0;
  if (t >= VOICE_B) { text = 'TIME CONTROL!'; hot = true; pop = (t - VOICE_B) * FPS; }
  else if (t < 2.05) for (let i = WORDS.length - 1; i >= 0; i--) if (t >= WORDS[i][0]) { text = WORDS[i][1]; hot = !!WORDS[i][2]; pop = (t - WORDS[i][0]) * FPS; break; }
  if (!text) return;
  const sc = 0.82 + 0.18 * backOut(pop / 5), fs = (hot && text.length > 8 ? 118 : 132) * S * sc;
  octx.save(); octx.translate(W / 2, H * 0.77); octx.font = `${fs}px Cap`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round';
  octx.shadowColor = 'rgba(0,0,0,0.45)'; octx.shadowBlur = 18 * S; octx.shadowOffsetY = 8 * S;
  octx.lineWidth = fs * 0.2; octx.strokeStyle = '#1a0e06'; octx.strokeText(text, 0, 0); octx.shadowColor = 'transparent';
  octx.fillStyle = hot ? '#ffad1f' : '#ffffff'; octx.fillText(text, 0, 0); octx.restore();
}

// ------------------------------------------------------------ animation
const tmp = new THREE.Vector3();
function frame(f) {
  const t = f / FPS;
  // wheel
  wheel.rotation.z = wheelRot(f); flapper.rotation.z = flapAngle(f);
  const landed = f >= LAND, lt = (f - LAND) / FPS;
  const flashes = landed ? (Math.sin(lt * 30) > 0 ? 1 : 0.15) * (lt < 0.9 ? 1 : 0.55) : 0;
  BULBS.forEach((m, i) => { m.emissiveIntensity = landed ? 0.3 + 2.6 * flashes : ((i + Math.floor(f / 2)) % 3 === 0 ? 2.4 : 0.25); });
  drawFace(landed ? 0.5 + 0.5 * Math.sin(lt * 18) : 0, Math.abs(wheelRot(f + 0.25) - wheelRot(f - 0.25)));
  wheelGlow.intensity = landed ? 0.7 * ease(lt / 0.15) : 0;

  // kid: watching the wheel with crossed-fingers hands, then snaps round to camera, arms up, hop
  const rt = (f - REACT) / FPS, r = clamp(rt / 0.2), rb = rt > 0 ? backOut(rt / 0.2, 2.6) : 0;
  const tickBob = Math.abs(Math.sin(t * 9)) * 0.006 * (1 - clamp(t / 2.3));
  const hop = rt > 0.05 ? Math.max(0, Math.sin(clamp((rt - 0.05) / 0.34) * Math.PI)) * 0.085 : 0;
  const squash = rt > 0 && rt < 0.08 ? 1 - 0.06 * Math.sin(rt / 0.08 * Math.PI) : (rt > 0.39 && rt < 0.5 ? 1 - 0.05 * Math.sin((rt - 0.39) / 0.11 * Math.PI) : 1);
  body.position.y = tickBob + hop; body.scale.set(2 - squash, squash, 2 - squash);
  kid.rotation.y = lerp(0.34, 0.08, ease(r));
  head.rotation.y = lerp(0.62 + 0.04 * Math.sin(t * 2), -0.08, rb * 1 > 1 ? rb : rb);  // overshoot allowed
  head.rotation.x = lerp(-0.42, 0.06, rb);
  head.rotation.z = lerp(0.08, -0.1 * Math.sin(clamp(rt / 0.6) * Math.PI) - 0.04, ease(r));
  ARMS.forEach(({ sh, el, wr, s, hand }, i) => {
    // before: hands together in front of chest (nervous); after: both arms flung up, palms out
    const zA = lerp(-s * 0.3, s * 2.55, rb), xA = lerp(-0.85, -0.15, ease(r)), eA = lerp(-1.45, -0.35, ease(r));
    const nerv = (1 - ease(r)) * 0.05 * Math.sin(t * 14 + i);
    sh.rotation.set(xA + nerv, 0, zA); el.rotation.set(eA, 0, s * lerp(0.0, 0.25, ease(r)));
    hand(lerp(0.92 + 0.06 * Math.sin(t * 7 + i), 0.02, clamp(rb)), clamp(rb)); wr.rotation.set(lerp(-0.15, 0.12, ease(r)), 0, 0);
  });
  LEGS.forEach(({ leg, knee }, i) => { const u = rt > 0.05 && rt < 0.4 ? Math.sin(clamp((rt - 0.05) / 0.35) * Math.PI) : 0; leg.rotation.x = -0.28 * u * (i ? 1 : 0.45); knee.rotation.x = 0.6 * u * (i ? 1 : 0.5); });
  // face: the carved mouth swaps smile -> half -> open; eyes widen, brows jump
  const m = rt <= 0.02 ? 'smile' : rt < 0.1 ? 'half' : 'open'; for (const k in FACE) FACE[k].visible = k === m; cavity.visible = m !== 'smile';
  EYES.forEach(e => e.scale.set(1 + 0.12 * rb, 1 + 0.28 * rb, 1));
  BROWS.forEach(({ bg }) => { bg.position.y = 0.035 * rb; });

  // confetti
  CONF.forEach(({ m, v, r: rr }, i) => {
    const ct = (f - LAND) / FPS - (i % 6) * 0.015; m.visible = ct > 0;
    if (ct > 0) { m.position.set(0.12 + v.x * ct, 2.0 + v.y * ct - 4.2 * ct * ct, -0.7 + v.z * ct); m.rotation.set(rr.x * ct, rr.y * ct, rr.z * ct);
      if (m.position.y < 0.01) m.position.y = 0.01; }
  });
  // dust
  for (let i = 0; i < DUST; i++) { const [x, y, z, ph] = dseed[i];
    dpos[i * 3] = x + Math.sin(t * 0.6 + ph) * 0.06; dpos[i * 3 + 1] = y + Math.sin(t * 0.4 + ph * 1.3) * 0.05 + t * 0.02; dpos[i * 3 + 2] = z + Math.cos(t * 0.5 + ph) * 0.05; }
  dustGeo.attributes.position.needsUpdate = true;

  // camera: slow push-in + drift, small kick on landing
  const p = ease(t / (NF / FPS));
  const kick = landed ? 0.02 * Math.exp(-lt * 8) * Math.sin(lt * 60) : 0;
  camera.position.set(lerp(0.3, 0.12, p) + kick, lerp(1.42, 1.34, p) + kick * 0.6, lerp(4.75, 4.45, p));
  camera.lookAt(lerp(0.06, 0.02, p), lerp(1.32, 1.24, p), -0.3);
  camera.updateProjectionMatrix();
  bokeh.uniforms.focus.value = camera.position.distanceTo(tmp.set(-0.14, 1.1, 0.75));
  grade.uniforms.uFlash.value = landed ? 0.22 * Math.exp(-lt * 9) : 0;

  composer.render();
  octx.drawImage(renderer.domElement, 0, 0);
  caption(f);
  return out.toDataURL('image/jpeg', 0.93);
}
window.SOUNDCUES = () => ({ fps: FPS, nf: NF, land: LAND, react: REACT, voiceB: VOICE_B, seg: SA, local: Array.from({ length: NF + 1 }, (_, f) => localAtPtr(f)) });
window.renderFrame = frame; window.NF = NF; window.READY = true;
