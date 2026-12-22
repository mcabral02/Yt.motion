// Curio.Create — "Card Diorama" sample: flat 2D ink characters acting inside a lit, textured 3D set
// (the RicksClips-type technique), toned to the channel: Curio's Catalogue archive, amber/navy/cyan brand palette.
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
const NF = 90;
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeIO = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const backOut = (t, s = 1.8) => { t = clamp(t) - 1; return 1 + (s + 1) * t * t * t + s * t * t; };
const lerp = (a, b, t) => a + (b - a) * t;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const out = document.createElement('canvas'); out.width = W; out.height = H; const octx = out.getContext('2d');

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
scene.background = new THREE.Color('#1a1830');
scene.fog = new THREE.Fog('#2a2540', 7, 16);

// ---------------------------------------------------------------- procedural textures
function canvasTex(w, h, draw, srgb = true, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t;
}
function woodGrain(g, w, h, base, dark, light, planks = 0) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const y = rnd() * h, a = 0.05 + rnd() * 0.12; g.strokeStyle = rnd() < 0.6 ? dark : light; g.globalAlpha = a;
    g.lineWidth = 1 + rnd() * 3; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 4 + Math.sin(x * 0.043 + i * 2) * 2);
    g.stroke();
  }
  g.globalAlpha = 1;
  if (planks) for (let i = 0; i < planks; i++) {
    const y = (i / planks) * h; g.fillStyle = 'rgba(30,14,6,0.55)'; g.fillRect(0, y, w, 3);
    const off = (i % 2) * w * 0.5 + rnd() * w * 0.2; g.fillRect(off % w, y, 3, h / planks);
    g.fillStyle = `rgba(${rnd() < 0.5 ? '255,220,170' : '60,30,10'},0.06)`; g.fillRect(0, y, w, h / planks);
  }
}
const texWood = canvasTex(512, 512, (g, w, h) => woodGrain(g, w, h, '#7a4526', '#3e1f0e', '#b0703c'));
const texFloor = canvasTex(1024, 1024, (g, w, h) => woodGrain(g, w, h, '#6b3c22', '#2e160a', '#a56638', 10), true, [3, 3]);
const texWall = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#c9b48a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '255,245,220' : '120,90,50'},${0.04 + rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); }
  for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(150,110,60,0.10)'; g.fillRect(x, 0, 24, h); }
}, true, [4, 2]);
const texRug = canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#6a3236'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#a8803e'; g.lineWidth = 16; g.strokeRect(30, 30, w - 60, h - 60);
  g.strokeStyle = '#24305e'; g.lineWidth = 10; g.strokeRect(62, 62, w - 124, h - 124);
  for (let i = 0; i < 7; i++) { const cx = w * (0.18 + i * 0.107); g.strokeStyle = i % 2 ? 'rgba(200,150,80,0.55)' : 'rgba(60,70,130,0.6)'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(cx, h * 0.34); g.lineTo(cx + 32, h * 0.5); g.lineTo(cx, h * 0.66); g.lineTo(cx - 32, h * 0.5); g.closePath(); g.stroke(); }
  for (let i = 0; i < 20000; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.08})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
});
const LABELS = ['MOON', 'BONES', 'SNEEZE', 'TIME', 'SPACE', 'SLEEP', 'OCEAN', 'FIRE', 'SOUND', 'ATOMS', 'DINOS', 'LIGHT', 'BRAIN', 'STORMS',
  'GOLD', 'ICE', 'VOLCANO', 'GHOSTS?', 'MAGNETS', 'DREAMS', 'GRAVITY', 'SPIDERS', 'CLOCKS', 'RAIN', 'MUMMIES', 'SALT', 'STARS', 'BEES', 'HICCUPS',
  'LAVA', 'SHARKS', 'TEETH', 'PLANETS', 'BLOOD', 'WIND', 'COLOR', 'SECRETS', 'MAPS', 'SNOW', 'ROBOTS', 'GLASS', 'CANDY'];
function labelTex(txt) {
  return canvasTex(256, 96, (g, w, h) => {
    g.fillStyle = '#d6c294'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(120,90,40,${rnd() * 0.12})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g.strokeStyle = '#8a6a3a'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#2a2118'; g.font = `${txt.length > 6 ? 34 : 42}px Cap`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, w / 2, h / 2 + 3);
  });
}

// ---------------------------------------------------------------- materials
const mWood = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.62, metalness: 0.0, bumpMap: texWood, bumpScale: 0.6 });
const mWoodD = new THREE.MeshStandardMaterial({ map: texWood, color: '#7d6a62', roughness: 0.7 });
const mFront = new THREE.MeshStandardMaterial({ map: texWood, color: '#e8c9a8', roughness: 0.55, bumpMap: texWood, bumpScale: 0.4 });
const mBrass = new THREE.MeshStandardMaterial({ color: '#d9a441', roughness: 0.28, metalness: 0.9 });
const mFloor = new THREE.MeshStandardMaterial({ map: texFloor, roughness: 0.5, bumpMap: texFloor, bumpScale: 0.5 });
const mWall = new THREE.MeshStandardMaterial({ map: texWall, roughness: 0.95 });
const mNavy = new THREE.MeshStandardMaterial({ color: '#2b3f86', roughness: 0.6 });
const mAmber = new THREE.MeshStandardMaterial({ color: '#ffb547', roughness: 0.45, metalness: 0.2 });

// ---------------------------------------------------------------- the set: Curio's Catalogue archive
const set = new THREE.Group(); scene.add(set);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), mFloor); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; set.add(floor);
const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshStandardMaterial({ map: texRug, roughness: 1 }));
rug.rotation.x = -Math.PI / 2; rug.position.set(0.3, 0.004, -0.55); rug.receiveShadow = true; set.add(rug);
const back = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), mWall); back.position.set(0, 3.5, -2.35); back.receiveShadow = true; set.add(back);
const side = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), mWall); side.rotation.y = -Math.PI / 2; side.position.set(3.1, 3.5, 1); side.receiveShadow = true; set.add(side);
const sideL = side.clone(); sideL.rotation.y = Math.PI / 2; sideL.position.x = -3.4; set.add(sideL);
// skirting boards
for (const [x, z, ry, len] of [[0, -2.33, 0, 16], [3.08, 1, -Math.PI / 2, 10]]) {
  const sk = new THREE.Mesh(new RoundedBoxGeometry(len, 0.16, 0.04, 2, 0.01), mWood); sk.position.set(x, 0.08, z); sk.rotation.y = ry; sk.receiveShadow = true; set.add(sk);
}

// the great drawer cabinet
const CAB = { cols: 7, rows: 8, w: 0.56, h: 0.3, gap: 0.035, z: -2.0, x0: -1.6, y0: 0.38 };
const cab = new THREE.Group(); set.add(cab);
const cabW = CAB.cols * (CAB.w + CAB.gap) + 0.12, cabH = CAB.rows * (CAB.h + CAB.gap) + 0.22;
const cabCX = CAB.x0 + (CAB.cols * (CAB.w + CAB.gap)) / 2 - (CAB.w + CAB.gap) / 2;
const body = new THREE.Mesh(new RoundedBoxGeometry(cabW, cabH, 0.6, 3, 0.03), mWoodD);
body.position.set(cabCX, CAB.y0 - CAB.h / 2 - 0.08 + cabH / 2, CAB.z - 0.335); body.castShadow = body.receiveShadow = true; cab.add(body);
const crown = new THREE.Mesh(new RoundedBoxGeometry(cabW + 0.18, 0.14, 0.72, 3, 0.03), mWood);
crown.position.set(cabCX, body.position.y + cabH / 2 + 0.06, CAB.z - 0.3); crown.castShadow = crown.receiveShadow = true; cab.add(crown);
const plinth = new THREE.Mesh(new RoundedBoxGeometry(cabW + 0.1, 0.2, 0.68, 3, 0.03), mWood);
plinth.position.set(cabCX, 0.1, CAB.z - 0.31); plinth.castShadow = plinth.receiveShadow = true; cab.add(plinth);
// brass nameplate on the crown with the ring logo
const plate = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.11, 0.02, 2, 0.01), mBrass); plate.position.set(cabCX, crown.position.y, CAB.z + 0.15); cab.add(plate);
const drawers = []; let li = 0;
const frontGeo = new RoundedBoxGeometry(CAB.w, CAB.h, 0.05, 3, 0.012);
const pullGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.11, 10); pullGeo.rotateZ(Math.PI / 2);
const postGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.03, 8); postGeo.rotateX(Math.PI / 2);
const labelGeo = new THREE.PlaneGeometry(0.2, 0.075);
for (let r = 0; r < CAB.rows; r++) for (let c = 0; c < CAB.cols; c++) {
  const g = new THREE.Group();
  g.position.set(CAB.x0 + c * (CAB.w + CAB.gap), CAB.y0 + r * (CAB.h + CAB.gap), CAB.z);
  const f = new THREE.Mesh(frontGeo, mFront); f.castShadow = f.receiveShadow = true; g.add(f);
  const lab = new THREE.Mesh(labelGeo, new THREE.MeshStandardMaterial({ map: labelTex(LABELS[li++ % LABELS.length]), roughness: 0.9 }));
  lab.position.set(0, 0.05, 0.027); lab.receiveShadow = true; g.add(lab);
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.09), mBrass); fr.position.set(0, 0.05, 0.026); g.add(fr);
  const pl = new THREE.Mesh(pullGeo, mBrass); pl.position.set(0, -0.07, 0.055); pl.castShadow = true; g.add(pl);
  for (const px of [-0.05, 0.05]) { const po = new THREE.Mesh(postGeo, mBrass); po.position.set(px, -0.07, 0.04); g.add(po); }
  cab.add(g); drawers.push({ g, r, c, jitter: rnd() });
}
// the hero drawer (row 2, col 4): a long box that slides out, glowing inside
const HERO = drawers.find(d => d.r === 1 && d.c === 4);
const heroBox = new THREE.Group(); HERO.g.add(heroBox);
const boxMat = new THREE.MeshStandardMaterial({ map: texWood, color: '#c79a76', roughness: 0.7 });
for (const [sx, sy, sz, px, py, pz] of [[CAB.w - 0.04, 0.02, 0.55, 0, -CAB.h / 2 + 0.03, -0.28], [0.02, CAB.h - 0.06, 0.55, -CAB.w / 2 + 0.03, 0, -0.28],
  [0.02, CAB.h - 0.06, 0.55, CAB.w / 2 - 0.03, 0, -0.28], [CAB.w - 0.04, CAB.h - 0.06, 0.02, 0, 0, -0.55]]) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), boxMat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; heroBox.add(m);
}
const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#7ff0ff'), toneMapped: false });
const cards = [];
for (let i = 0; i < 9; i++) {   // index cards standing in the drawer, glowing cyan at their tops
  const cd = new THREE.Mesh(new THREE.PlaneGeometry(CAB.w - 0.12, CAB.h - 0.1), new THREE.MeshStandardMaterial({ color: '#f4ecd6', roughness: 0.8, emissive: '#7ff0ff', emissiveIntensity: 0 }));
  cd.position.set((rnd() - 0.5) * 0.02, -0.01, -0.06 - i * 0.055); cd.rotation.x = -0.12 + rnd() * 0.08; cd.receiveShadow = true; heroBox.add(cd); cards.push(cd);
}
const glowCore = new THREE.Mesh(new THREE.PlaneGeometry(CAB.w - 0.1, 0.5), glowMat); glowCore.rotation.x = -Math.PI / 2; glowCore.position.set(0, CAB.h / 2 - 0.02, -0.28);
glowCore.scale.set(1, 1, 1); heroBox.add(glowCore);
const glowLight = new THREE.PointLight('#4fe8ff', 0, 2.2, 1.6); glowLight.position.set(0, 0.28, 0.05); HERO.g.add(glowLight);

// rolling library ladder (left)
const ladder = new THREE.Group(); ladder.position.set(-1.65, 0, -1.55); ladder.rotation.x = -0.2; set.add(ladder);
for (const sx of [-0.22, 0.22]) { const rail = new THREE.Mesh(new RoundedBoxGeometry(0.06, 3.0, 0.06, 2, 0.015), mWood); rail.position.set(sx, 1.5, 0); rail.castShadow = true; ladder.add(rail); }
for (let i = 0; i < 9; i++) { const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 10), mBrass); rung.rotation.z = Math.PI / 2; rung.position.set(0, 0.25 + i * 0.32, 0); rung.castShadow = true; ladder.add(rung); }
const railTop = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 6, 10), mBrass); railTop.rotation.z = Math.PI / 2; railTop.position.set(0.3, 2.95, -1.7); set.add(railTop);

// stacks of books on the floor + a reading table
const bookCols = ['#2b3f86', '#b8432e', '#e0a84a', '#3d6b4a', '#6a3a6e', '#d8cdb0', '#1f2a55'];
function bookStack(x, z, n, ry) {
  let y = 0; const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; set.add(grp);
  for (let i = 0; i < n; i++) {
    const w = 0.28 + rnd() * 0.12, d = 0.2 + rnd() * 0.06, h = 0.04 + rnd() * 0.04;
    const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.008), new THREE.MeshStandardMaterial({ color: bookCols[(rnd() * bookCols.length) | 0], roughness: 0.75 }));
    b.position.set((rnd() - 0.5) * 0.05, y + h / 2, 0); b.rotation.y = (rnd() - 0.5) * 0.4; b.castShadow = b.receiveShadow = true; grp.add(b); y += h;
  }
}
bookStack(1.85, -1.35, 7, 0.3); bookStack(2.15, -1.0, 4, -0.2); bookStack(-1.05, -1.1, 5, 0.6);
const table = new THREE.Group(); table.position.set(2.7, 0, -0.6); set.add(table);
const top = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.06, 0.6, 3, 0.02), mWood); top.position.y = 0.74; top.castShadow = top.receiveShadow = true; table.add(top);
for (const [lx, lz] of [[-0.38, -0.24], [0.38, -0.24], [-0.38, 0.24], [0.38, 0.24]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.72, 10), mWood); leg.position.set(lx, 0.36, lz); leg.castShadow = true; table.add(leg); }
// a little globe on the table: amber stand, navy oceans
const globe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 20), new THREE.MeshStandardMaterial({ color: '#3a5bb0', roughness: 0.5, map: canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#3a5bb0'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d08a';
  for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(rnd() * w, h * 0.2 + rnd() * h * 0.6, 10 + rnd() * 26, 6 + rnd() * 14, rnd() * 3, 0, TAU); g.fill(); }
}) }));
globe.position.set(0.15, 0.98, -0.05); globe.castShadow = true; table.add(globe);
const gstand = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.008, 8, 40, Math.PI * 1.2), mBrass); gstand.position.copy(globe.position); gstand.rotation.y = 0.4; table.add(gstand);
const gfoot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 0.18, 16), mAmber); gfoot.position.set(0.15, 0.85, -0.05); gfoot.castShadow = true; table.add(gfoot);

// window on the right wall (cool moonlight) with mullions
const win = new THREE.Group(); win.position.set(3.08, 1.75, -0.6); win.rotation.y = -Math.PI / 2; set.add(win);
const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#9fc8ff').multiplyScalar(1.6), toneMapped: false })); win.add(pane);
for (const [w2, h2, x, y] of [[1.22, 0.07, 0, 0.82], [1.22, 0.07, 0, -0.82], [0.07, 1.7, 0.58, 0], [0.07, 1.7, -0.58, 0], [1.1, 0.04, 0, 0], [0.04, 1.6, 0, 0]]) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w2, h2, 0.08, 2, 0.01), mWood); m.position.set(x, y, 0.03); m.castShadow = true; win.add(m);
}

// hanging lamps (warm key)
const lamps = [];
for (const [x, z] of [[-0.55, -0.9], [1.25, -0.9]]) {
  const lg = new THREE.Group(); lg.position.set(x, 2.55, z); set.add(lg);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.6, 6), new THREE.MeshStandardMaterial({ color: '#1a1410' })); cord.position.y = 0.8; lg.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#2b3f86', roughness: 0.5, side: THREE.DoubleSide, metalness: 0.3 }));
  shade.position.y = 0; shade.castShadow = true; lg.add(shade);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.01, 8, 32), mBrass); rim.rotation.x = Math.PI / 2; rim.position.y = -0.1; lg.add(rim);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd08a').multiplyScalar(3), toneMapped: false })); bulb.position.y = -0.08; lg.add(bulb);
  const L = new THREE.SpotLight('#ffbe72', 10, 8, 1.0, 0.7, 1.3); L.position.set(0, -0.06, 0); L.target.position.set(0, -3, 0.25); lg.add(L); lg.add(L.target);
  L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.0004; L.shadow.radius = 4; L.shadow.camera.near = 0.1;
  lamps.push({ lg, L });
}
// cool moon fill through the window + soft hemisphere bounce
const moon = new THREE.DirectionalLight('#8fb4ff', 1.6); moon.position.set(6, 4.0, -0.8); moon.target.position.set(0, 0, -0.9);
moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.camera.left = -4; moon.shadow.camera.right = 4; moon.shadow.camera.top = 4; moon.shadow.camera.bottom = -4;
moon.shadow.bias = -0.0005; moon.shadow.radius = 6; scene.add(moon, moon.target);
scene.add(new THREE.HemisphereLight('#8a96c8', '#6a3a20', 0.6));
const wallWash = new THREE.PointLight('#ffb06a', 2.2, 6, 1.5); wallWash.position.set(0.4, 2.3, -0.6); scene.add(wallWash);

// volumetric window beam (additive gradient planes)
const beamMat = new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(160,195,255,0.0)'); gr.addColorStop(0.15, 'rgba(160,195,255,0.55)'); gr.addColorStop(1, 'rgba(160,195,255,0.0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }),
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.07, fog: false });
for (let i = 0; i < 4; i++) {
  const b = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4.6), beamMat); b.position.set(1.4, 1.0, -0.6 + (i - 1.5) * 0.18);
  b.rotation.set(0, Math.PI / 2 + 0.15 * (i - 1.5), -1.0); set.add(b);
}
// lamp glow cones
const coneMat = new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,200,130,0.5)'); gr.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }),
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.07, fog: false });
for (const { lg } of lamps) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 32, 1, true), coneMat); c.position.y = -1.18; lg.add(c); }

// dust motes drifting in the light
const NM = 260; const moteGeo = new THREE.BufferGeometry(); const mpos = new Float32Array(NM * 3); const mseed = [];
for (let i = 0; i < NM; i++) { mseed.push([rnd() * 4 - 1.3, rnd() * 2.6 + 0.1, rnd() * 3 - 2, rnd() * TAU]); }
moteGeo.setAttribute('position', new THREE.BufferAttribute(mpos, 3));
const moteTex = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,240,210,1)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ map: moteTex, size: 0.012, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.45 }));
set.add(motes);
// cyan sparks out of the drawer
const NS = 90; const sparkGeo = new THREE.BufferGeometry(); const spos = new Float32Array(NS * 3); const sseed = [];
for (let i = 0; i < NS; i++) sseed.push([rnd() - 0.5, rnd(), rnd() - 0.5, rnd()]);
sparkGeo.setAttribute('position', new THREE.BufferAttribute(spos, 3));
const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ map: moteTex, color: '#8ff4ff', size: 0.04, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
set.add(sparks);

// ---------------------------------------------------------------- 2D ink characters (drawn per frame on canvases)
const INK = '#161a35';
const CW = 600, CH = 1000;
function mkCard(hM) {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: false, alphaTest: 0.5, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.3 });
  const geo = new THREE.PlaneGeometry(hM * CW / CH, hM); geo.translate(0, hM / 2 - hM * 0.035, 0);
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = false;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  scene.add(mesh);
  // soft contact shadow blob
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(hM * 0.55, hM * 0.2), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (gg) => { const gr = gg.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(10,6,20,0.55)'); gr.addColorStop(1, 'rgba(10,6,20,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.006; scene.add(blob);
  return { c, g, tex, mesh, blob };
}
function stick(g, pts, w = 16, col = INK) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]);
  if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); }
function fillInk(g, fill, lw = 13) { g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
function bean(g, cx, cy, w, h, fill, shade) {
  g.beginPath(); g.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU);
  g.save(); g.clip();
  const lg = g.createLinearGradient(cx - w * 0.5, cy - h * 0.3, cx + w * 0.5, cy + h * 0.2); lg.addColorStop(0, fill); lg.addColorStop(0.5, fill); lg.addColorStop(1, shade);
  g.fillStyle = lg; g.fillRect(cx - w, cy - h, w * 2, h * 2);
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(cx - w * 0.22, cy - h * 0.2, w * 0.12, h * 0.22, -0.3, 0, TAU); g.fill(); g.restore();
  g.beginPath(); g.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU); g.strokeStyle = INK; g.lineWidth = 13; g.stroke();
}
function glove(g, x, y, r = 30) { g.beginPath(); g.arc(x, y, r, 0, TAU); fillInk(g, '#fbf7ee', 9); g.beginPath(); g.arc(x - r * 0.25, y - r * 0.3, r * 0.3, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill(); }

// Curio: the logo ring is his head, a glowing screen face, navy bean body, amber belt, cyan chest core
function drawCurio(card, s) {
  const g = card.g; g.clearRect(0, 0, CW, CH);
  const bob = s.bob || 0, hx = 300, hy = 285 + bob;
  // legs + boots
  stick(g, [[262, 760 + bob * 0.5], [250, 860], [256, 948]], 20); stick(g, [[338, 760 + bob * 0.5], [352, 860], [346, 948]], 20);
  for (const [bx, d] of [[248, -1], [352, 1]]) { g.beginPath(); g.ellipse(bx + d * 12, 952, 46, 24, 0, 0, TAU); fillInk(g, '#fbf7ee', 10); }
  // back arm (left) relaxed
  stick(g, [[200, 560 + bob], [150, 660], [168, 750]], 18); glove(g, 168, 752, 30);
  // body
  bean(g, 300, 640 + bob, 250, 330, '#2b4596', '#1b2b66');
  g.beginPath(); g.moveTo(178, 700 + bob); g.quadraticCurveTo(300, 738 + bob, 422, 700 + bob); g.lineTo(418, 730 + bob); g.quadraticCurveTo(300, 770 + bob, 182, 730 + bob); g.closePath(); fillInk(g, '#ffb547', 9);
  const pulse = s.core || 0;
  g.beginPath(); g.arc(300, 580 + bob, 34 + pulse * 6, 0, TAU); g.fillStyle = `rgba(127,240,255,${0.25 + pulse * 0.35})`; g.fill();
  g.beginPath(); g.arc(300, 580 + bob, 24, 0, TAU); fillInk(g, '#7ff0ff', 8);
  g.beginPath(); g.arc(292, 572 + bob, 7, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
  // front arm (right) — reaches for the drawer
  const a = s.reach || 0;
  const sh = [400, 560 + bob], hand = [lerp(440, 585, a), lerp(752, 470, a)], el = [lerp(470, 520, a), lerp(660, 540, a)];
  stick(g, [sh, el, hand], 18); glove(g, hand[0], hand[1], 30);
  // head: screen
  g.beginPath(); g.arc(hx, hy, 150, 0, TAU); g.save(); g.clip();
  const sg = g.createRadialGradient(hx - 50, hy - 60, 10, hx, hy, 160); sg.addColorStop(0, '#24356e'); sg.addColorStop(1, '#0b1230'); g.fillStyle = sg; g.fillRect(hx - 160, hy - 160, 320, 320);
  g.fillStyle = 'rgba(255,255,255,0.07)'; g.beginPath(); g.moveTo(hx - 150, hy - 40); g.lineTo(hx - 40, hy - 150); g.lineTo(hx - 5, hy - 150); g.lineTo(hx - 150, hy - 5); g.fill();
  // face
  const lx = (s.look || 0) * 22, ly = (s.lookY || 0) * 14; const col = '#8ff4ff';
  g.shadowColor = '#7ff0ff'; g.shadowBlur = 24;
  for (const ex of [-52, 52]) {
    const cx = hx + ex + lx, cy = hy - 18 + ly;
    if (s.happy) { g.strokeStyle = col; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 26, cy + 10); g.quadraticCurveTo(cx, cy - 24, cx + 26, cy + 10); g.stroke(); }
    else { const h = Math.max(8, 62 * (1 - (s.blink || 0))); g.fillStyle = col; g.beginPath(); g.roundRect(cx - 19, cy - h / 2, 38, h, 19); g.fill(); }
  }
  g.strokeStyle = col; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath();
  const mo = s.mouth || 0; g.moveTo(hx - 38 + lx * 0.6, hy + 52 + ly); g.quadraticCurveTo(hx + lx * 0.6, hy + 88 + mo * 30 + ly, hx + 38 + lx * 0.6, hy + 52 + ly); g.stroke();
  g.shadowBlur = 0; g.restore();
  g.beginPath(); g.arc(hx, hy, 150, 0, TAU); g.strokeStyle = INK; g.lineWidth = 12; g.stroke();
  // amber ring (gap on the right) = the channel logo
  const a0 = 0.68, a1 = TAU - 0.68;
  g.beginPath(); g.arc(hx, hy, 196, a0, a1); g.arc(hx, hy, 150, a1, a0, true); g.closePath();
  const rg = g.createLinearGradient(hx - 200, hy - 200, hx + 200, hy + 200); rg.addColorStop(0, '#ffd98a'); rg.addColorStop(0.5, '#ffb547'); rg.addColorStop(1, '#c97a22');
  fillInk(g, rg, 13);
  g.strokeStyle = 'rgba(255,245,215,0.75)'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.arc(hx, hy, 182, 2.6, 4.0); g.stroke();
  // spark antenna in the gap
  const sy = hy - 6 + Math.sin((s.t || 0) * 0.25) * 6;
  g.save(); g.translate(hx + 222, sy); g.rotate((s.t || 0) * 0.04);
  g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 13 : 40; const an = i / 8 * TAU; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); fillInk(g, '#ffc85a', 9); g.restore();
  card.tex.needsUpdate = true;
}

// The kid (the viewer stand-in): big off-white head, amber hoodie bean, navy beanie
function drawKid(card, s) {
  const g = card.g; g.clearRect(0, 0, CW, CH);
  const bob = s.bob || 0, hx = 300 + (s.lean || 0) * 20, hy = 290 + bob;
  stick(g, [[268, 790], [262, 870], [262, 948]], 18); stick(g, [[332, 790], [340, 870], [342, 948]], 18);
  for (const [bx, d] of [[256, -1], [346, 1]]) { g.beginPath(); g.ellipse(bx + d * 10, 952, 38, 20, 0, 0, TAU); fillInk(g, '#2b3f86', 10); }
  // arms: hands up in surprise when shocked
  const up = s.shock || 0;
  stick(g, [[205, 600 + bob], [lerp(165, 120, up), lerp(690, 520, up)], [lerp(190, 120, up), lerp(770, 420, up)]], 16);
  stick(g, [[395, 600 + bob], [lerp(435, 480, up), lerp(690, 520, up)], [lerp(410, 480, up), lerp(770, 420, up)]], 16);
  for (const [x, y] of [[lerp(190, 120, up), lerp(772, 418, up)], [lerp(410, 480, up), lerp(772, 418, up)]]) { g.beginPath(); g.arc(x, y, 24, 0, TAU); fillInk(g, '#f6e7d6', 9); }
  bean(g, 300, 670 + bob, 230, 300, '#f39a2e', '#c66a1e');
  // head
  g.beginPath(); g.arc(hx, hy, 168, 0, TAU); g.save(); g.clip();
  const hg = g.createRadialGradient(hx - 60, hy - 70, 20, hx, hy, 190); hg.addColorStop(0, '#fffaf0'); hg.addColorStop(1, '#ead9c0'); g.fillStyle = hg; g.fillRect(hx - 200, hy - 200, 400, 400);
  g.fillStyle = 'rgba(160,120,180,0.18)'; g.beginPath(); g.arc(hx + 90, hy + 40, 150, 0, TAU); g.fill(); g.restore();
  g.beginPath(); g.arc(hx, hy, 168, 0, TAU); g.strokeStyle = INK; g.lineWidth = 13; g.stroke();
  // beanie
  g.beginPath(); g.moveTo(hx - 172, hy - 40); g.quadraticCurveTo(hx - 160, hy - 200, hx, hy - 205); g.quadraticCurveTo(hx + 160, hy - 200, hx + 172, hy - 40);
  g.quadraticCurveTo(hx, hy - 82, hx - 172, hy - 40); g.closePath(); fillInk(g, '#2b3f86', 12);
  g.beginPath(); g.moveTo(hx - 172, hy - 40); g.quadraticCurveTo(hx, hy - 84, hx + 172, hy - 40); g.lineTo(hx + 168, hy - 8); g.quadraticCurveTo(hx, hy - 50, hx - 168, hy - 8); g.closePath(); fillInk(g, '#ffb547', 10);
  g.beginPath(); g.arc(hx + 10, hy - 214, 26, 0, TAU); fillInk(g, '#ffb547', 9);
  // face
  const lx = (s.look || 0) * 26, ly = (s.lookY || 0) * 12;
  for (const ex of [-56, 56]) {
    const cx = hx + ex + lx, cy = hy + 34 + ly;
    if (up > 0.5) { g.beginPath(); g.arc(cx, cy, 30, 0, TAU); fillInk(g, '#ffffff', 9); g.beginPath(); g.arc(cx + lx * 0.2, cy, 10, 0, TAU); g.fillStyle = INK; g.fill(); }
    else { const h = Math.max(6, 34 * (1 - (s.blink || 0))); g.fillStyle = INK; g.beginPath(); g.ellipse(cx, cy, 13, h / 2, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx - 4, cy - h * 0.22, 4, 0, TAU); g.fill(); }
  }
  // brows
  for (const ex of [-56, 56]) { g.strokeStyle = INK; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); const by = hy - 14 - up * 18 + ly; g.moveTo(hx + ex - 22 + lx, by + (ex < 0 ? 4 : -4) * (1 - up)); g.lineTo(hx + ex + 22 + lx, by - (ex < 0 ? 4 : -4) * (1 - up)); g.stroke(); }
  // cheeks
  for (const ex of [-92, 92]) { g.beginPath(); g.ellipse(hx + ex + lx * 0.5, hy + 78, 24, 13, 0, 0, TAU); g.fillStyle = 'rgba(255,130,150,0.35)'; g.fill(); }
  // mouth
  const mx = hx + lx * 0.7, my = hy + 104 + ly;
  if (up > 0.5) { g.beginPath(); g.ellipse(mx, my + 6, 22, 30, 0, 0, TAU); fillInk(g, '#5a1e2a', 9); g.beginPath(); g.ellipse(mx, my + 22, 12, 9, 0, 0, TAU); g.fillStyle = '#ff7f8e'; g.fill(); }
  else { g.strokeStyle = INK; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(mx - 26, my); g.quadraticCurveTo(mx, my + 14, mx + 26, my); g.stroke(); }
  // sweat drop (2D effect)
  if ((s.sweat || 0) > 0) { const k = s.sweat; const dx = hx + 150, dy = hy - 60 + k * 30; g.globalAlpha = clamp(2 - k * 2); g.beginPath(); g.moveTo(dx, dy - 34); g.quadraticCurveTo(dx + 24, dy + 4, dx, dy + 14); g.quadraticCurveTo(dx - 24, dy + 4, dx, dy - 34); fillInk(g, '#9fe8ff', 8); g.globalAlpha = 1; }
  card.tex.needsUpdate = true;
}

const curio = mkCard(1.66); const kid = mkCard(1.5);
const CURIO_POS = new THREE.Vector3(0.22, 0, -0.75), KID_POS = new THREE.Vector3(1.45, 0, -0.85);

// ---------------------------------------------------------------- post: depth of field, bloom, grade
const camera = new THREE.PerspectiveCamera(36, W / H, 0.05, 40);
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 2.6, aperture: 0.0035, maxblur: 0.009 * 1 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.32, 0.35, 0.98); composer.addPass(bloom);

const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uVig: { value: 0.38 }, uSat: { value: 1.12 }, uDark: { value: 0 }, uCool: { value: 0 }, uPulse: { value: -1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uVig, uSat, uDark, uCool, uPulse; varying vec2 vUv;
  void main(){ vec4 c = texture2D(tDiffuse, vUv); float y = dot(c.rgb, vec3(0.2126,0.7152,0.0722));
    vec3 col = c.rgb; col += mix(vec3(-0.012,0.0,0.035), vec3(0.03,0.012,-0.02), smoothstep(0.15,0.75,y));
    col = mix(vec3(y), col, uSat);
    col = mix(col, vec3(y) * vec3(0.78, 0.9, 1.08), uCool);              // time-freeze: drained, cold
    vec2 d = (vUv - 0.5) * vec2(1.0, 0.75); float r = length(d);
    if (uPulse >= 0.0) { float ring = exp(-pow((r - uPulse) * 18.0, 2.0)); col += vec3(0.45, 0.95, 1.0) * ring * 0.9 * (1.0 - uPulse); }
    col *= 1.0 - uVig * smoothstep(0.25, 0.75, r);
    col *= 1.0 - uDark * smoothstep(0.05 * (1.0 - uDark), 0.5 * (1.0 - uDark) + 0.02, r * (0.4 + uDark));   // light stops reaching the eye
    col *= 1.0 - uDark * 0.97;
    gl_FragColor = vec4(col, c.a); }`,
});
composer.addPass(grade);
composer.addPass(new OutputPass());

// ---------------------------------------------------------------- THE POWER ROULETTE (Curio's game-show wheel)
const POWERS = [['FLIGHT', '#ffb547'], ['TIME CONTROL', '#3fd6ea'], ['INVISIBILITY', '#2b4596'], ['SUPER SPEED', '#e8553e'],
  ['X-RAY EYES', '#f4ecd6'], ['TELEPORT', '#7b4fc9'], ['SUPER STRENGTH', '#3d8a55'], ['MIND READING', '#ff8fa8']];
const NSEG = POWERS.length, SEG = TAU / NSEG, TARGET = 1;
function icon(g, name, x, y, s) {   // simple inked pictograms
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = INK; g.fillStyle = '#ffffff'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  if (name === 'FLIGHT') { g.beginPath(); g.moveTo(-40, 10); g.quadraticCurveTo(-10, -40, 0, -5); g.quadraticCurveTo(10, -40, 40, 10); g.quadraticCurveTo(0, -8, -40, 10); g.fill(); g.stroke(); }
  else if (name === 'TIME CONTROL') { g.beginPath(); g.arc(0, 0, 34, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -22); g.moveTo(0, 0); g.lineTo(16, 8); g.stroke(); g.beginPath(); g.rect(-8, -50, 16, 10); g.fill(); g.stroke(); }
  else if (name === 'INVISIBILITY') { g.setLineDash([10, 8]); g.beginPath(); g.arc(0, -16, 16, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(-26, 34); g.quadraticCurveTo(0, -6, 26, 34); g.stroke(); g.setLineDash([]); }
  else if (name === 'SUPER SPEED') { g.beginPath(); g.moveTo(8, -40); g.lineTo(-14, 4); g.lineTo(4, 4); g.lineTo(-8, 40); g.lineTo(20, -10); g.lineTo(2, -10); g.closePath(); g.fillStyle = '#ffd34a'; g.fill(); g.stroke(); }
  else if (name === 'X-RAY EYES') { g.beginPath(); g.ellipse(0, 0, 38, 22, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fillStyle = INK; g.fill(); }
  else if (name === 'TELEPORT') { for (const r of [12, 26, 40]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } }
  else if (name === 'SUPER STRENGTH') { g.beginPath(); g.rect(-40, -8, 80, 16); g.fill(); g.stroke(); for (const sx of [-40, 40]) { g.beginPath(); g.rect(sx - 10, -24, 20, 48); g.fill(); g.stroke(); } }
  else if (name === 'MIND READING') { g.beginPath(); g.arc(0, 0, 32, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-14, -4); g.quadraticCurveTo(0, -24, 14, -4); g.moveTo(-14, 10); g.quadraticCurveTo(0, -10, 14, 10); g.stroke(); }
  g.restore();
}
function wheelTex(hi) {
  return canvasTex(1024, 1024, (g, w, h) => {
    const cx = 512, cy = 512, R = 500;
    for (let i = 0; i < NSEG; i++) {
      const th = -Math.PI / 2 + i * SEG;
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, th - SEG / 2, th + SEG / 2); g.closePath();
      g.fillStyle = POWERS[i][1]; g.fill();
      if (hi >= 0 && i !== hi) { g.fillStyle = 'rgba(10,12,30,0.45)'; g.fill(); }
      g.strokeStyle = INK; g.lineWidth = 12; g.stroke();
      // inner shade band
      g.beginPath(); g.arc(cx, cy, R * 0.96, th - SEG / 2, th + SEG / 2); g.arc(cx, cy, R * 0.88, th + SEG / 2, th - SEG / 2, true); g.closePath(); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fill();
      g.save(); g.translate(cx, cy); g.rotate(th + Math.PI / 2);
      const dark = ['#2b4596', '#7b4fc9', '#3d8a55', '#e8553e'].includes(POWERS[i][1]);
      icon(g, POWERS[i][0], 0, -R * 0.74, 1.0);
      g.fillStyle = dark ? '#ffffff' : INK; g.font = `${POWERS[i][0].length > 10 ? 34 : 46}px Cap`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const words = POWERS[i][0].split(' ');
      words.forEach((wd, k) => g.fillText(wd, 0, -R * 0.5 + k * 50 - (words.length - 1) * 25));
      g.restore();
    }
    // hub: the Curio ring logo
    g.beginPath(); g.arc(cx, cy, 118, 0, TAU); g.fillStyle = '#0d1533'; g.fill(); g.strokeStyle = INK; g.lineWidth = 12; g.stroke();
    g.beginPath(); g.arc(cx, cy, 84, 0.68, TAU - 0.68); g.strokeStyle = '#ffb547'; g.lineWidth = 34; g.lineCap = 'round'; g.stroke();
    g.beginPath(); g.arc(cx, cy, 28, 0, TAU); g.fillStyle = '#7ff0ff'; g.fill();
  });
}
const wheel = new THREE.Group(); wheel.position.set(0.55, 1.42, -1.45); scene.add(wheel);
const WR = 0.78;
const texN = wheelTex(-1), texH = wheelTex(TARGET);
const faceMat = new THREE.MeshStandardMaterial({ map: texN, roughness: 0.45, emissive: '#ffffff', emissiveMap: texN, emissiveIntensity: 0.18 });
const spinner = new THREE.Group(); wheel.add(spinner);
const face = new THREE.Mesh(new THREE.CircleGeometry(WR, 96), faceMat); face.position.z = 0.045; face.receiveShadow = true; spinner.add(face);
const disc = new THREE.Mesh(new THREE.CylinderGeometry(WR, WR, 0.08, 96), new THREE.MeshStandardMaterial({ color: '#2b3f86', roughness: 0.5, metalness: 0.3 }));
disc.rotation.x = Math.PI / 2; disc.castShadow = true; spinner.add(disc);
const rimW = new THREE.Mesh(new THREE.TorusGeometry(WR, 0.035, 12, 96), mBrass); rimW.position.z = 0.05; spinner.add(rimW);
const NPEG = 16;
for (let i = 0; i < NPEG; i++) { const a = i / NPEG * TAU + SEG / 2; const p = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), mBrass); p.position.set(Math.cos(a) * (WR - 0.01), Math.sin(a) * (WR - 0.01), 0.09); spinner.add(p); }
// marquee bulbs around the wheel (game show)
const bulbs = [];
for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd08a'), toneMapped: false }));
  b.position.set(Math.cos(a) * (WR + 0.1), Math.sin(a) * (WR + 0.1), 0.02); wheel.add(b); bulbs.push(b); }
const outer = new THREE.Mesh(new THREE.TorusGeometry(WR + 0.1, 0.05, 12, 96), mWood); outer.castShadow = true; wheel.add(outer);
const stand = new THREE.Mesh(new RoundedBoxGeometry(0.16, 1.4, 0.12, 2, 0.02), mWood); stand.position.set(0, -0.72, -0.08); stand.castShadow = true; wheel.add(stand);
const foot = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.08, 0.5, 2, 0.02), mWood); foot.position.set(0, -1.38, -0.08); foot.castShadow = true; wheel.add(foot);
// pointer (flapper) at the top
const pointer = new THREE.Group(); pointer.position.set(0, WR + 0.12, 0.12); wheel.add(pointer);
const flap = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 3), new THREE.MeshStandardMaterial({ color: '#e8553e', roughness: 0.4 }));
flap.rotation.z = Math.PI; flap.position.y = -0.06; flap.castShadow = true; pointer.add(flap);
const wheelLight = new THREE.PointLight('#7ff0ff', 0, 3, 1.5); wheelLight.position.set(0, 0, 0.6); wheel.add(wheelLight);
const keyOnWheel = new THREE.SpotLight('#ffe2b0', 2.5, 6, 0.5, 0.6, 1.2); keyOnWheel.position.set(0.9, 2.6, 0.4); keyOnWheel.target = wheel; scene.add(keyOnWheel);



// ================================================================ CURIO v3: one silhouette, tapered curved limbs, clean layering
const C3 = { ink: '#141836', navy: '#2d4aa8', navyS: '#1b2c6e', navyL: '#5b7be0', amb: '#ffb547', ambS: '#d9852a', ambL: '#ffe0a0',
  scr: '#0b1234', cyan: '#8ff4ff', white: '#fdfaf2', whiteS: '#d6d2c6' };
const LW = 9;
function qpt(p0, p1, p2, t) { const u = 1 - t; return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; }
function taper(g, p0, p1, p2, w0, w1, fill, shade) {           // a limb as ONE smooth tapered shape (no stick + joints)
  const L = [], R = [], N = 24;
  for (let i = 0; i <= N; i++) { const t = i / N, p = qpt(p0, p1, p2, t), q = qpt(p0, p1, p2, Math.min(1, t + 0.01)), r = qpt(p0, p1, p2, Math.max(0, t - 0.01));
    let dx = q[0] - r[0], dy = q[1] - r[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const w = (w0 + (w1 - w0) * t) / 2;
    L.push([p[0] - dy * w, p[1] + dx * w]); R.push([p[0] + dy * w, p[1] - dx * w]); }
  const path = new Path2D(); path.moveTo(...L[0]); for (const p of L) path.lineTo(...p);
  const e = qpt(p0, p1, p2, 1); path.arc(e[0], e[1], w1 / 2, Math.atan2(L[N][1] - e[1], L[N][0] - e[0]), Math.atan2(R[N][1] - e[1], R[N][0] - e[0]), false);
  for (let i = N; i >= 0; i--) path.lineTo(...R[i]); path.closePath();
  g.fillStyle = fill; g.fill(path);
  g.save(); g.clip(path); g.strokeStyle = shade; g.lineWidth = (w0 + w1) * 0.28; g.beginPath(); g.moveTo(...R[0].map((v, k) => v)); for (const p of R) g.lineTo(...p); g.stroke(); g.restore();
  g.strokeStyle = C3.ink; g.lineWidth = LW; g.lineJoin = 'round'; g.stroke(path);
}
function mitt(g, x, y, ang, s = 1, wave = 0) {                // a cartoon glove: one outline, thumb + 3 fingers + cuff
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  const p = new Path2D('M -24 -6 C -30 18 -26 40 -14 48 C -10 58 -2 60 2 52 C 6 62 16 62 18 50 C 24 58 34 54 32 42 C 38 30 36 10 30 -4 C 40 -12 48 -2 44 10 C 52 -6 46 -24 30 -22 C 18 -30 -14 -28 -24 -6 Z');
  g.fillStyle = C3.white; g.fill(p);
  g.save(); g.clip(p); g.fillStyle = C3.whiteS; g.beginPath(); g.ellipse(26, 30, 22, 34, 0, 0, TAU); g.fill(); g.restore();
  g.strokeStyle = C3.ink; g.lineWidth = LW * 0.85; g.lineJoin = 'round'; g.stroke(p);
  g.strokeStyle = 'rgba(20,24,54,0.55)'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(2, 34); g.lineTo(2, 50); g.moveTo(18, 34); g.lineTo(18, 48); g.stroke();
  const cuff = new Path2D('M -28 -10 C -16 -22 18 -26 34 -14 L 30 -30 C 14 -40 -16 -38 -30 -26 Z');
  g.fillStyle = C3.amb; g.fill(cuff); g.strokeStyle = C3.ink; g.lineWidth = LW * 0.8; g.stroke(cuff);
  g.restore();
}
function star4(g, x, y, r, rot, glowK) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.shadowColor = '#ffc85a'; g.shadowBlur = 30 * glowK;
  const p = new Path2D(); p.moveTo(0, -r); p.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0); p.quadraticCurveTo(r * 0.16, r * 0.16, 0, r); p.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0); p.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r); p.closePath();
  g.fillStyle = '#ffcf63'; g.fill(p); g.shadowBlur = 0; g.strokeStyle = C3.ink; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke(p);
  g.fillStyle = 'rgba(255,248,220,0.9)'; g.beginPath(); g.ellipse(-r * 0.12, -r * 0.3, r * 0.08, r * 0.22, -0.3, 0, TAU); g.fill();
  g.restore();
}
function drawCurio3(card, s) {
  const g = card.g; g.clearRect(0, 0, CW, CH);
  const sq = s.squash || 0, bob = s.bob || 0, lean = s.lean || 0;
  // whole-body squash & stretch around the feet
  g.save(); g.translate(300, 960); g.scale(1 + sq * 0.06, 1 - sq * 0.06); g.rotate(lean * 0.06); g.translate(-300, -960 + bob);
  // ---- legs (short, tapered, slightly bowed) + boots
  for (const side of [-1, 1]) {
    taper(g, [300 + side * 46, 720], [300 + side * 60, 800], [300 + side * 58, 880], 58, 46, C3.navy, C3.navyS);
    const bx = 300 + side * 62, boot = new Path2D();
    boot.moveTo(bx - 34 * side, 940); boot.bezierCurveTo(bx - 40 * side, 890, bx - 4 * side, 870, bx + 18 * side, 880);
    boot.bezierCurveTo(bx + 58 * side, 892, bx + 70 * side, 918, bx + 62 * side, 940); boot.closePath();
    g.fillStyle = C3.white; g.fill(boot); g.save(); g.clip(boot); g.fillStyle = C3.whiteS; g.fillRect(bx - 80, 922, 160, 30); g.restore();
    g.strokeStyle = C3.ink; g.lineWidth = LW; g.lineJoin = 'round'; g.stroke(boot);
  }
  // ---- back arm (behind the body)
  const A = s.armL, B = s.armR;
  taper(g, [236, 490], A.e, A.h, 46, 36, C3.navyS, '#14225a');
  mitt(g, A.h[0], A.h[1], A.ang, 0.95);
  // ---- body: ONE smooth bean, belt and core clipped inside it
  const body = new Path2D('M 300 430 C 236 430 206 470 202 540 C 196 630 214 700 252 732 C 280 754 320 754 348 732 C 386 700 404 630 398 540 C 394 470 364 430 300 430 Z');
  g.fillStyle = C3.navy; g.fill(body);
  g.save(); g.clip(body);
  g.fillStyle = C3.navyS; g.beginPath(); g.ellipse(392, 610, 70, 190, 0.05, 0, TAU); g.fill();          // shadow side (light from upper left)
  g.fillStyle = 'rgba(120,150,255,0.35)'; g.beginPath(); g.ellipse(236, 520, 18, 60, 0.2, 0, TAU); g.fill();  // soft highlight
  g.fillStyle = C3.amb; g.beginPath(); g.moveTo(180, 672); g.quadraticCurveTo(300, 712, 420, 672); g.lineTo(420, 706); g.quadraticCurveTo(300, 746, 180, 706); g.closePath(); g.fill();
  g.strokeStyle = C3.ink; g.lineWidth = 6; g.stroke();
  g.fillStyle = C3.ambL; g.fillRect(180, 676, 240, 5);
  g.restore();
  g.strokeStyle = C3.ink; g.lineWidth = LW + 1; g.lineJoin = 'round'; g.stroke(body);
  // chest core
  const pulse = 0.5 + 0.5 * Math.sin((s.t || 0) * 0.3);
  g.save(); g.shadowColor = '#7ff0ff'; g.shadowBlur = 26 + pulse * 14; g.fillStyle = C3.cyan; g.beginPath(); g.arc(300, 570, 20, 0, TAU); g.fill(); g.restore();
  g.strokeStyle = C3.ink; g.lineWidth = 6; g.beginPath(); g.arc(300, 570, 20, 0, TAU); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(293, 563, 6, 0, TAU); g.fill();
  // ---- head: the logo. Screen disc + ONE thick rounded ring stroke (rounded ends come free), drawn last so nothing pokes through
  const hx = 300 + (s.headX || 0), hy = 288 + (s.headY || 0), tilt = s.tilt || 0;
  g.save(); g.translate(hx, hy); g.rotate(tilt);
  g.beginPath(); g.arc(0, 0, 122, 0, TAU); g.fillStyle = C3.ink; g.fill();
  const sg = g.createRadialGradient(-40, -46, 8, 0, 0, 118); sg.addColorStop(0, '#26397a'); sg.addColorStop(0.7, '#0f1840'); sg.addColorStop(1, '#080d26');
  g.beginPath(); g.arc(0, 0, 114, 0, TAU); g.fillStyle = sg; g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, 114, 0, TAU); g.clip();
  g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.ellipse(-40, -58, 70, 30, -0.5, 0, TAU); g.fill();       // glass reflection
  // face (soft glow, expressive)
  const lx = (s.look || 0) * 14, ly = (s.lookY || 0) * 8;
  g.shadowColor = '#7ff0ff'; g.shadowBlur = 24; g.fillStyle = C3.cyan; g.strokeStyle = C3.cyan; g.lineCap = 'round';
  for (const ex of [-38, 38]) { const cx = ex + lx, cy = -14 + ly;
    const wink = s.wink && ex > 0;
    if (s.happy || wink) { g.lineWidth = 13; g.beginPath(); g.moveTo(cx - 20, cy + 8); g.quadraticCurveTo(cx, cy - 18, cx + 20, cy + 8); g.stroke(); }
    else { const h = Math.max(8, 52 * (1 - (s.blink || 0))); g.beginPath(); g.ellipse(cx, cy, 15, h / 2, 0, 0, TAU); g.fill();
      g.shadowBlur = 0; g.fillStyle = '#e9feff'; g.beginPath(); g.arc(cx - 4, cy - h * 0.22, 4.5, 0, TAU); g.fill(); g.shadowBlur = 24; g.fillStyle = C3.cyan; } }
  g.lineWidth = 11; const mo = s.mouth || 0; g.beginPath(); g.moveTo(-30 + lx * 0.6, 40 + ly); g.quadraticCurveTo(lx * 0.6, 66 + mo * 26 + ly, 30 + lx * 0.6, 40 + ly);
  if (mo > 0.5) { g.closePath(); g.fill(); } else g.stroke();
  g.shadowBlur = 0;
  g.fillStyle = 'rgba(255,140,170,0.35)'; for (const ex of [-70, 70]) { g.beginPath(); g.ellipse(ex + lx * 0.5, 30, 18, 10, 0, 0, TAU); g.fill(); }
  g.restore();
  // the amber ring helmet: ink stroke, amber stroke, shade + highlight strokes; same arc = no seams
  const a0 = 0.72, a1 = TAU - 0.72, Rr = 140;
  for (const [w, c] of [[50 + LW * 2, C3.ink], [50, C3.amb]]) { g.lineCap = 'round'; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, Rr, a0, a1); g.stroke(); }
  g.save(); g.beginPath(); g.arc(0, 0, Rr, a0, a1); g.lineWidth = 50; g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,0)'; g.stroke();
  g.strokeStyle = C3.ambS; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, Rr - 14, 0.95, 2.6); g.stroke();      // shade (lower inner)
  g.strokeStyle = C3.ambL; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, Rr + 13, 3.3, 4.7); g.stroke();                            // highlight (upper outer)
  g.restore();
  // spark antenna floating in the gap
  star4(g, 182, -6 + Math.sin((s.t || 0) * 0.22) * 6, 32 + (s.spark || 0) * 10, (s.t || 0) * 0.035, 1 + (s.spark || 0));
  g.restore();
  // ---- front arm (over the body)
  taper(g, [372, 500], B.e, B.h, 46, 36, C3.navy, C3.navyS);
  g.save(); g.clip(body); g.fillStyle = C3.navy; g.beginPath(); g.arc(372, 500, 30, 0, TAU); g.fill(); g.restore();          // hide the limb root inside the body
  g.save(); g.beginPath(); g.arc(372, 500, 34, 0, TAU); g.clip(); g.strokeStyle = C3.ink; g.lineWidth = LW + 1; g.stroke(body); g.restore();
  mitt(g, B.h[0], B.h[1], B.ang, 1);
  g.restore();
  card.tex.needsUpdate = true;
}

// ================================================================ the 3 s shot: Curio says hi
kid.mesh.visible = false; kid.blob.visible = false;
const POS = new THREE.Vector3(0.12, 0, -0.6);
function frame(f) {
  const t = f / 30;
  const k = easeIO(f / 89);
  const cp = new THREE.Vector3(lerp(0.55, 0.38, k), lerp(1.2, 1.12, k), lerp(1.75, 1.25, k)), ct = new THREE.Vector3(0.14, lerp(0.9, 0.95, k), -0.6);
  camera.position.copy(cp); camera.lookAt(ct); camera.updateMatrixWorld(true);
  curio.mesh.position.copy(POS); curio.mesh.rotation.set(0, Math.atan2(cp.x - POS.x, cp.z - POS.z), 0); curio.blob.position.set(POS.x, 0.006, POS.z + 0.02);
  spinner.rotation.z = t * 0.25;
  for (let i = 0; i < bulbs.length; i++) bulbs[i].material.color.set('#ffd08a').multiplyScalar(((i + Math.floor(f / 4)) % 3 === 0) ? 2.2 : 0.4);
  // acting, on ones (smooth): anticipation dip -> pop up into a wave -> lean in + wink -> settle
  const pop = ease((f - 8) / 8), dip = Math.sin(clamp((f - 2) / 8) * Math.PI) * (1 - pop);
  const waveK = ease((f - 12) / 8) * (1 - ease((f - 62) / 10));
  const wv = Math.sin((f - 12) * 0.45) * waveK;
  const lean = ease((f - 50) / 10) * (1 - ease((f - 76) / 12));
  const squash = dip * 1.0 - pop * (1 - ease((f - 16) / 8)) * 0.8 + lean * 0.3;
  const hand = [lerp(430, 470, waveK) + wv * 28, lerp(650, 330, waveK) - Math.abs(wv) * 10];
  const elbow = [lerp(410, 470, waveK), lerp(580, 470, waveK)];
  drawCurio3(curio, {
    t: f, squash, bob: -pop * (1 - ease((f - 18) / 10)) * 30, lean: lean * 0.9 - dip * 0.3,
    armR: { e: elbow, h: hand, ang: lerp(-0.1, -0.5, waveK) + wv * 0.35 },
    armL: { e: [190, 600], h: [lerp(200, 186, lean), lerp(670, 640, lean)], ang: 0.3 },
    look: lerp(0, -0.25, lean), lookY: lerp(0.1, 0.3, lean), happy: waveK > 0.5 && f < 54, wink: f >= 58 && f < 74,
    mouth: f < 10 ? 0.2 : (waveK > 0.5 ? 1 : 0.4), blink: (f > 80 && f < 84) ? 1 : 0, tilt: lerp(0, 0.12, lean) + wv * 0.03,
    headY: -pop * (1 - ease((f - 20) / 10)) * 10 + Math.sin(f * 0.2) * 2, spark: Math.max(0, pop - ease((f - 22) / 10)) });
  for (let i = 0; i < NM; i++) { const s = mseed[i]; mpos[i * 3] = s[0] + Math.sin(t * 0.4 + s[3]) * 0.12 + t * 0.03; mpos[i * 3 + 1] = s[1] + Math.sin(t * 0.3 + s[3] * 2) * 0.08; mpos[i * 3 + 2] = s[2] + Math.cos(t * 0.35 + s[3]) * 0.1; }
  moteGeo.attributes.position.needsUpdate = true;
  for (const { lg } of lamps) lg.rotation.z = Math.sin(t * 1.1 + lg.position.x) * 0.025;
  grade.uniforms.uPulse.value = -1; grade.uniforms.uCool.value = 0; grade.uniforms.uDark.value = 0;
  bokeh.uniforms.focus.value = cp.distanceTo(POS.clone().setY(1.0));
  composer.render(); octx.drawImage(renderer.domElement, 0, 0);
  return out.toDataURL('image/jpeg', 0.93);
}
window.renderFrame = frame; window.NF = NF; window.READY = true;
