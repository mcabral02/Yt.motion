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
const NF = 470;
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


// ================================================================ HUMANOID 2D INK CHARACTERS (jointed: shoulders, elbows, hips, knees, hands)
const SKIN = '#f2c3a0', SKIN_S = '#d9987a';
function seg2(g, a, b, c, wa, wb, col, lw = 11) {           // two-bone limb: ink pass, then colour pass (seamless joint)
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [w0, w1, cc] of [[wa + lw * 2, wb + lw * 2, INK], [wa, wb, col]]) {
    g.strokeStyle = cc; g.lineWidth = w0; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
    g.lineWidth = w1; g.beginPath(); g.moveTo(...b); g.lineTo(...c); g.stroke();
  }
}
function fk(S, L1, L2, a1, a2, side) {                       // forward kinematics: angles from straight down, + = outward
  const E = [S[0] + side * L1 * Math.sin(a1), S[1] + L1 * Math.cos(a1)];
  const Hh = [E[0] + side * L2 * Math.sin(a1 + a2), E[1] + L2 * Math.cos(a1 + a2)];
  return [E, Hh];
}
function hand(g, x, y, ang, skin, glowK = 0) {
  if (glowK > 0) { g.save(); g.shadowColor = '#7ff0ff'; g.shadowBlur = 60 * glowK; g.fillStyle = `rgba(127,240,255,${0.35 * glowK})`; g.beginPath(); g.arc(x, y, 34 + 18 * glowK, 0, TAU); g.fill(); g.restore(); }
  g.save(); g.translate(x, y); g.rotate(ang);
  g.beginPath(); g.moveTo(-17, -10); g.quadraticCurveTo(-22, 22, -8, 30); g.lineTo(10, 30); g.quadraticCurveTo(22, 22, 18, -8); g.quadraticCurveTo(0, -18, -17, -10); fillInk(g, skin, 8);
  g.beginPath(); g.moveTo(15, -4); g.quadraticCurveTo(34, 0, 28, 16); fillInk(g, skin, 7);
  for (const fx of [-8, 0, 8]) { g.strokeStyle = 'rgba(22,26,53,0.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(fx, 14); g.lineTo(fx, 28); g.stroke(); }
  g.restore();
}
function shoe(g, x, y, side, col) { g.beginPath(); g.moveTo(x - 30 * side, y - 22); g.quadraticCurveTo(x + 50 * side, y - 30, x + 56 * side, y); g.lineTo(x - 34 * side, y + 4); g.closePath(); fillInk(g, col, 9);
  g.strokeStyle = '#2b3f86'; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 32 * side, y); g.lineTo(x + 54 * side, y); g.stroke(); }

// "Me", the narrator from the cast: brown swoop hair, navy jacket over a white tee, yellow strap bag, jeans, white sneakers
function drawKidH(card, s) {
  const g = card.g; g.clearRect(0, 0, CW, CH);
  const bob = s.bob || 0;
  const hip = [300, 535 + bob];
  // legs
  for (const side of [-1, 1]) {
    const H0 = [hip[0] + side * 40, hip[1]];
    const [Kn, Ft] = fk(H0, 205, 195, side * 0.05 + (s.legOut || 0), -0.03, side);
    seg2(g, H0, Kn, Ft, 58, 50, '#3f5f9e');
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 6; g.beginPath(); g.moveTo(H0[0] - 14 * side, H0[1] + 20); g.lineTo(Kn[0] - 12 * side, Kn[1]); g.stroke();
    shoe(g, Ft[0], 950, side, '#fbf7ee');
  }
  // torso (jacket open over a tee)
  const sh = 262 + bob, lean = s.lean || 0;
  g.save(); g.translate(300, 540 + bob); g.rotate(lean * 0.05); g.translate(-300, -540 - bob);
  g.beginPath(); g.moveTo(214, sh); g.quadraticCurveTo(300, sh - 20, 386, sh); g.quadraticCurveTo(398, 420, 378, 548 + bob); g.lineTo(222, 548 + bob); g.quadraticCurveTo(202, 420, 214, sh); g.closePath(); fillInk(g, '#2b4596', 11);
  g.beginPath(); g.moveTo(268, sh - 8); g.lineTo(332, sh - 8); g.lineTo(326, 548 + bob); g.lineTo(274, 548 + bob); g.closePath(); fillInk(g, '#f6f1e6', 8);
  g.save(); g.beginPath(); g.moveTo(386, sh); g.quadraticCurveTo(398, 420, 378, 548 + bob); g.lineTo(350, 548 + bob); g.quadraticCurveTo(366, 420, 360, sh - 4); g.closePath(); g.fillStyle = '#1b2b66'; g.fill(); g.restore();
  // hood collar + yellow bag strap
  g.beginPath(); g.moveTo(236, sh - 6); g.quadraticCurveTo(300, sh + 30, 364, sh - 6); g.strokeStyle = INK; g.lineWidth = 9; g.stroke();
  g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.moveTo(350, sh + 2); g.lineTo(240, 520 + bob); g.stroke(); g.strokeStyle = '#ffc23a'; g.lineWidth = 16; g.stroke();
  g.beginPath(); g.roundRect(196, 500 + bob, 70, 60, 12); fillInk(g, '#ffc23a', 8);
  g.restore();
  // arms: shoulder -> elbow -> wrist
  const arms = s.arms || {};
  for (const side of [-1, 1]) {
    const S0 = [300 + side * 92, sh + 14];
    const [a1, a2] = arms[side > 0 ? 'R' : 'L'] || [0.12, 0.08];
    const [El, Wr] = fk(S0, 148, 132, a1, a2, side);
    seg2(g, S0, El, Wr, 46, 40, side > 0 ? '#2b4596' : '#24387e');
    hand(g, Wr[0], Wr[1] + 10, -side * (a1 + a2) * 0.9, SKIN, side > 0 ? (s.handGlow || 0) : 0);
  }
  // neck + head
  g.beginPath(); g.roundRect(278, 205 + bob, 44, 64, 16); fillInk(g, SKIN_S, 8);
  const hx = 300 + (s.headX || 0), hy = 138 + bob, tilt = s.tilt || 0;
  g.save(); g.translate(hx, hy); g.rotate(tilt);
  for (const ex of [-88, 88]) { g.beginPath(); g.ellipse(ex, 10, 16, 24, 0, 0, TAU); fillInk(g, SKIN, 8); }
  g.beginPath(); g.moveTo(-84, -30); g.quadraticCurveTo(-90, 70, -40, 98); g.quadraticCurveTo(0, 116, 40, 98); g.quadraticCurveTo(90, 70, 84, -30); g.quadraticCurveTo(0, -120, -84, -30); fillInk(g, SKIN, 11);
  g.save(); g.clip(); g.fillStyle = 'rgba(190,110,90,0.28)'; g.beginPath(); g.ellipse(70, 30, 40, 110, 0, 0, TAU); g.fill(); g.restore();
  // hair: brown swoop
  g.beginPath(); g.moveTo(-92, 0); g.quadraticCurveTo(-100, -96, -10, -112); g.quadraticCurveTo(84, -122, 100, -40); g.quadraticCurveTo(96, -4, 86, 6);
  g.quadraticCurveTo(70, -50, 20, -52); g.quadraticCurveTo(-30, -20, -80, -44); g.quadraticCurveTo(-82, -20, -92, 0); g.closePath(); fillInk(g, '#7a4a2a', 10);
  g.strokeStyle = 'rgba(255,220,180,0.35)'; g.lineWidth = 8; g.beginPath(); g.moveTo(-40, -96); g.quadraticCurveTo(10, -106, 50, -88); g.stroke();
  // face
  const lx = (s.look || 0) * 10, ly = (s.lookY || 0) * 6, wide = s.shock ? 1 : 0;
  for (const ex of [-34, 34]) {
    const cx = ex + lx, cy = 10 + ly;
    if (s.blink) { g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - 16, cy); g.lineTo(cx + 16, cy); g.stroke(); continue; }
    g.beginPath(); g.ellipse(cx, cy, 17 + wide * 5, 21 + wide * 7, 0, 0, TAU); fillInk(g, '#ffffff', 6);
    const pr = wide ? 7 : 10; g.fillStyle = '#2a1e18'; g.beginPath(); g.arc(cx + lx * 0.4, cy + 2, pr, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + lx * 0.4 - 3, cy - 2, 3.5, 0, TAU); g.fill();
    g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); const by = cy - 34 - wide * 10; g.moveTo(cx - 16, by + (s.frown ? (ex < 0 ? -6 : 6) : 0)); g.lineTo(cx + 16, by - (s.frown ? (ex < 0 ? -6 : 6) : 0)); g.stroke();
  }
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(2 + lx, 30); g.quadraticCurveTo(10 + lx, 52, -4 + lx, 54); g.stroke();
  const my = 76 + ly;
  if (s.mouth === 'o') { g.beginPath(); g.ellipse(lx * 0.6, my + 4, 14, 20, 0, 0, TAU); fillInk(g, '#6a2430', 7); }
  else if (s.mouth === 'grit') { g.beginPath(); g.roundRect(-24 + lx * 0.6, my - 8, 48, 18, 6); fillInk(g, '#ffffff', 6); }
  else { g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(-22 + lx * 0.6, my); g.quadraticCurveTo(lx * 0.6, my + 16, 22 + lx * 0.6, my); g.stroke(); }
  g.restore();
  card.tex.needsUpdate = true;
}

// Curio, humanoid: logo-ring head with a screen face, navy suit, amber joints, white gloves and boots
function drawCurioH(card, s) {
  const g = card.g; g.clearRect(0, 0, CW, CH);
  const bob = s.bob || 0, hip = [300, 560 + bob];
  for (const side of [-1, 1]) {
    const H0 = [hip[0] + side * 42, hip[1]];
    const [Kn, Ft] = fk(H0, 190, 180, side * 0.06, -0.04, side);
    seg2(g, H0, Kn, Ft, 50, 44, '#24387e');
    g.beginPath(); g.arc(Kn[0], Kn[1], 22, 0, TAU); fillInk(g, '#ffb547', 7);
    g.beginPath(); g.moveTo(Ft[0] - 34 * side, 958); g.quadraticCurveTo(Ft[0] - 30 * side, 906, Ft[0] + 6 * side, 906); g.quadraticCurveTo(Ft[0] + 56 * side, 912, Ft[0] + 58 * side, 958); g.closePath(); fillInk(g, '#fbf7ee', 9);
  }
  const sh = 300 + bob;
  g.beginPath(); g.moveTo(206, sh); g.quadraticCurveTo(300, sh - 26, 394, sh); g.quadraticCurveTo(404, 430, 360, 572 + bob); g.lineTo(240, 572 + bob); g.quadraticCurveTo(196, 430, 206, sh); g.closePath(); fillInk(g, '#2b4596', 11);
  g.save(); g.beginPath(); g.moveTo(394, sh); g.quadraticCurveTo(404, 430, 360, 572 + bob); g.lineTo(340, 572 + bob); g.quadraticCurveTo(378, 430, 368, sh - 6); g.closePath(); g.fillStyle = '#1b2b66'; g.fill(); g.restore();
  g.beginPath(); g.moveTo(240, sh + 20); g.quadraticCurveTo(300, sh + 4, 360, sh + 20); g.quadraticCurveTo(356, sh + 120, 300, sh + 132); g.quadraticCurveTo(244, sh + 120, 240, sh + 20); g.closePath(); fillInk(g, '#4865c4', 8);
  const pulse = s.core || 0;
  g.save(); g.shadowColor = '#7ff0ff'; g.shadowBlur = 30 + pulse * 30; g.beginPath(); g.arc(300, sh + 66, 22, 0, TAU); fillInk(g, '#7ff0ff', 7); g.restore();
  g.beginPath(); g.moveTo(232, 520 + bob); g.quadraticCurveTo(300, 540 + bob, 368, 520 + bob); g.lineTo(366, 548 + bob); g.quadraticCurveTo(300, 568 + bob, 234, 548 + bob); g.closePath(); fillInk(g, '#ffb547', 8);
  const arms = s.arms || {};
  for (const side of [-1, 1]) {
    const S0 = [300 + side * 100, sh + 12];
    const [a1, a2] = arms[side > 0 ? 'R' : 'L'] || [0.12, 0.1];
    const [El, Wr] = fk(S0, 150, 138, a1, a2, side);
    seg2(g, S0, El, Wr, 42, 38, '#2b4596');
    g.beginPath(); g.arc(El[0], El[1], 18, 0, TAU); fillInk(g, '#ffb547', 6);
    hand(g, Wr[0], Wr[1] + 10, -side * (a1 + a2) * 0.9, '#fbf7ee');
    g.beginPath(); g.ellipse(S0[0], S0[1] - 4, 36, 26, 0, 0, TAU); fillInk(g, '#ffb547', 8);
  }
  g.beginPath(); g.roundRect(278, 236 + bob, 44, 54, 10); fillInk(g, '#4a5578', 7);
  // head (logo ring + screen face)
  const hx = 300, hy = 140 + bob;
  g.beginPath(); g.arc(hx, hy, 104, 0, TAU); g.save(); g.clip();
  const sg = g.createRadialGradient(hx - 40, hy - 50, 10, hx, hy, 120); sg.addColorStop(0, '#24356e'); sg.addColorStop(1, '#0b1230'); g.fillStyle = sg; g.fillRect(hx - 120, hy - 120, 240, 240);
  const lx = (s.look || 0) * 16, col = '#8ff4ff'; g.shadowColor = '#7ff0ff'; g.shadowBlur = 22;
  for (const ex of [-36, 36]) { const cx = hx + ex + lx, cy = hy - 12;
    if (s.happy) { g.strokeStyle = col; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 20, cy + 8); g.quadraticCurveTo(cx, cy - 18, cx + 20, cy + 8); g.stroke(); }
    else { g.fillStyle = col; g.beginPath(); g.roundRect(cx - 14, cy - 22, 28, 44, 14); g.fill(); } }
  g.strokeStyle = col; g.lineWidth = 10; g.beginPath(); g.moveTo(hx - 28 + lx * 0.6, hy + 38); g.quadraticCurveTo(hx + lx * 0.6, hy + 62 + (s.mouth || 0) * 22, hx + 28 + lx * 0.6, hy + 38); g.stroke();
  g.restore();
  g.beginPath(); g.arc(hx, hy, 104, 0, TAU); g.strokeStyle = INK; g.lineWidth = 10; g.stroke();
  g.beginPath(); g.arc(hx, hy, 138, 0.68, TAU - 0.68); g.arc(hx, hy, 104, TAU - 0.68, 0.68, true); g.closePath();
  const rgr = g.createLinearGradient(hx - 140, hy - 140, hx + 140, hy + 140); rgr.addColorStop(0, '#ffd98a'); rgr.addColorStop(0.5, '#ffb547'); rgr.addColorStop(1, '#c97a22'); fillInk(g, rgr, 11);
  g.save(); g.translate(hx + 160, hy - 4 + Math.sin((s.t || 0) * 0.25) * 5); g.rotate((s.t || 0) * 0.04);
  g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 10 : 30; const an = i / 8 * TAU; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); fillInk(g, '#ffc85a', 7); g.restore();
  card.tex.needsUpdate = true;
}

// ================================================================ the physics layer: light from a lamp into the eye
const floorLamp = new THREE.Group(); floorLamp.position.set(2.05, 0, -1.25); scene.add(floorLamp);
const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.55, 10), mBrass); pole.position.y = 0.78; pole.castShadow = true; floorLamp.add(pole);
const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 24), mBrass); base2.position.y = 0.02; floorLamp.add(base2);
const shade2 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.22, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#ffb547', roughness: 0.6, side: THREE.DoubleSide, emissive: '#ff9a30', emissiveIntensity: 0.08 }));
shade2.position.y = 1.62; shade2.rotation.x = Math.PI; shade2.castShadow = true; floorLamp.add(shade2);
const bulb2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe2a8').multiplyScalar(3), toneMapped: false })); bulb2.position.y = 1.55; floorLamp.add(bulb2);
const lampL = new THREE.PointLight('#ffc27a', 2, 4, 1.4); lampL.position.y = 1.5; floorLamp.add(lampL);
const NPH = 150; const phGeo = new THREE.BufferGeometry(); const phPos = new Float32Array(NPH * 3); const phSeed = [];
for (let i = 0; i < NPH; i++) phSeed.push([rnd(), rnd(), rnd()]);
phGeo.setAttribute('position', new THREE.BufferAttribute(phPos, 3));
const phMat = new THREE.PointsMaterial({ map: moteTex, color: '#ffe6a8', size: 0.05, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false });
const photons = new THREE.Points(phGeo, phMat); scene.add(photons);
const trailMat = new THREE.LineDashedMaterial({ color: '#ffe6a8', dashSize: 0.03, gapSize: 0.03, transparent: true, opacity: 0 });
function eyeWorld() {   // point between the kid's eyes, from card space to the world
  kid.mesh.updateMatrixWorld(true);
  const hM = 1.5, w = hM * CW / CH;
  return kid.mesh.localToWorld(new THREE.Vector3((300 / CW - 0.5) * w, 0.965 * hM - (148 / CH) * hM, 0.02));
}
function toScreen(v) { const p = v.clone().project(camera); return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H]; }
function pill(x, y, text, col = '#7ff0ff', size = 40) {
  octx.save(); octx.font = `${Math.round(size * S)}px Cap`; const tw = octx.measureText(text).width; const ph = size * 1.7 * S; x = Math.max(tw / 2 + 40 * S, Math.min(W - tw / 2 - 40 * S, x));
  octx.fillStyle = 'rgba(10,16,44,0.85)'; octx.beginPath(); octx.roundRect(x - tw / 2 - 26 * S, y - ph / 2, tw + 52 * S, ph, ph / 2); octx.fill();
  octx.strokeStyle = col; octx.lineWidth = 4 * S; octx.stroke(); octx.fillStyle = col; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(text, x, y + 2 * S); octx.restore();
}


// ================================================================ v3 additions
floorLamp.visible = false;
// pendant bulb hanging right in front of the kid's face (light travels straight into his eyes, perpendicular to the card)
const pendant = new THREE.Group(); scene.add(pendant);
const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1, 6), new THREE.MeshStandardMaterial({ color: '#1a1410' })); pendant.add(cord);
const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.05, 12), mBrass); pendant.add(cap);
const bulb3 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0c8').multiplyScalar(3), toneMapped: false })); pendant.add(bulb3);
const bulbL = new THREE.PointLight('#ffd49a', 2.2, 3, 1.5); pendant.add(bulbL);
const beamGeo = new THREE.CylinderGeometry(0.035, 0.012, 1, 16, 1, true); beamGeo.rotateX(Math.PI / 2);
const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(beam);
// motion-blur ghosts of the wheel face
const ghosts = [];
for (let k = 1; k <= 3; k++) { const m = new THREE.Mesh(new THREE.CircleGeometry(WR, 96), new THREE.MeshBasicMaterial({ map: texN, transparent: true, opacity: 0.0, depthWrite: false }));
  m.position.z = 0.047 + k * 0.001; wheel.add(m); ghosts.push(m); }
// confetti burst on landing
const CONF = []; const confCols = ['#ffb547', '#7ff0ff', '#ff8fa8', '#ffffff', '#4865c4', '#ffd34a'];
for (let i = 0; i < 160; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.05), new THREE.MeshBasicMaterial({ color: confCols[i % confCols.length], side: THREE.DoubleSide, toneMapped: false }));
  m.visible = false; scene.add(m); const a = rnd() * TAU, up = 1.4 + rnd() * 2.2, out = 0.6 + rnd() * 1.4;
  CONF.push({ m, v: new THREE.Vector3(Math.cos(a) * out, up, 0.4 + rnd() * 1.2), sp: new THREE.Vector3(rnd() * 12, rnd() * 12, rnd() * 12), d: rnd() * 0.1 }); }
// sparks shooting from the pointer on landing
const NSP = 60; const spkGeo = new THREE.BufferGeometry(); const spkPos = new Float32Array(NSP * 3); const spkSeed = [];
for (let i = 0; i < NSP; i++) spkSeed.push([rnd() * TAU, 0.8 + rnd() * 2.4, rnd()]);
spkGeo.setAttribute('position', new THREE.BufferAttribute(spkPos, 3));
const spkMat = new THREE.PointsMaterial({ map: moteTex, color: '#fff2c8', size: 0.06, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false });
scene.add(new THREE.Points(spkGeo, spkMat));

// ================================================================ narration timing (two ElevenLabs takes, Arthur voice)
const VB = 84;                                   // voice B starts at the landing
const SEGS = [ // [startSec in take B, endSec, text]
  [0.0, 3.25, 'TIME CONTROL! You can freeze the whole world.'], [3.64, 4.87, "But here's the catch."],
  [5.17, 7.59, 'You only see because light hits your eyes.'], [7.88, 8.93, 'So you stop time...'], [9.23, 10.41, 'and light stops too.'],
  [11.11, 12.59, "You're completely blind."]];
const WORDS = [['Spin', 2], ['the', 10], ['wheel', 14], ['of', 22], ['powers!', 26]];
for (const [a, b, txt] of SEGS) { const ws = txt.split(' '); const tot = ws.reduce((n, w) => n + w.length + 1, 0); let acc = 0;
  for (const w of ws) { WORDS.push([w, Math.round(VB + (a + (b - a) * acc / tot) * 30)]); acc += w.length + 1; } }
const sec = (t) => Math.round(VB + t * 30);
const FREEZE = sec(8.25), DARK0 = sec(10.6), CUT = 120;
const HOT = new Set(['STOP', 'stop', 'time...', 'stops', 'blind.', 'light']);
function caption(f) {
  let w = null; for (const [t, s] of WORDS) if (f >= s) w = t; if (!w) return;
  if (f >= 44 && f < VB) return;                                  // silence during the near-miss
  if (f >= VB && f < VB + 24) return;                             // the title slam says it
  const hot = HOT.has(w);
  octx.save(); octx.font = `${Math.round((hot ? 104 : 90) * S)}px Cap`; octx.textAlign = 'center'; octx.textBaseline = 'middle';
  const x = W / 2, y = H * 0.72;
  octx.shadowColor = 'rgba(0,0,0,0.45)'; octx.shadowBlur = 14 * S; octx.shadowOffsetY = 5 * S;
  octx.lineWidth = 12 * S; octx.strokeStyle = '#141833'; octx.lineJoin = 'round'; octx.strokeText(w.toUpperCase() === 'TIME' ? w : w, x, y);
  octx.shadowColor = 'transparent'; octx.fillStyle = hot ? '#7ff0ff' : '#ffffff'; octx.fillText(w, x, y); octx.restore();
}
function titleSlam(f) {
  const k = (f - VB) / 6; if (k < 0 || f > CUT) return;
  const sc = k < 1 ? lerp(2.4, 1, backOut(k, 2.2)) : 1 + 0.015 * Math.sin(f * 0.6);
  const al = clamp(k * 2) * (1 - clamp((f - CUT + 6) / 6));
  octx.save(); octx.globalAlpha = al; octx.translate(W / 2, H * 0.16); octx.scale(sc, sc); octx.rotate(-0.04);
  octx.font = `${Math.round(120 * S)}px Cap`; octx.textAlign = 'center'; octx.textBaseline = 'middle';
  octx.lineWidth = 22 * S; octx.strokeStyle = '#0d1533'; octx.lineJoin = 'round'; octx.strokeText('TIME CONTROL', 0, 0);
  octx.shadowColor = '#7ff0ff'; octx.shadowBlur = 40 * S; octx.fillStyle = '#bff8ff'; octx.fillText('TIME CONTROL', 0, 0); octx.restore();
}

// ================================================================ the spin: fast from frame 0, near-miss on FLIGHT, tips over onto TIME CONTROL
const N4 = TAU * 5;
const PHI_B = N4 + SEG / 2;                 // the FLIGHT | TIME CONTROL boundary
const PHI1 = PHI_B - 0.05, PHI_C = N4 + SEG;
function spinAt(f) {
  if (f <= 58) { const k = f / 58; return PHI1 * (1 - Math.pow(1 - k, 2.4)); }
  if (f <= 78) return PHI1 + 0.04 * ease((f - 58) / 20);            // the crawl: it nearly stops on FLIGHT
  const k = (f - 78) / 10; return lerp(PHI1 + 0.04, PHI_C, backOut(k, 1.6));
}
const LAND = 80;
const pegAt = (phi) => ((phi - SEG / 2) / (TAU / 16));

// ================================================================ timeline
function frame(f) {
  const t = f / 30, tWorld = Math.min(f, FREEZE) / 30;
  const ang = spinAt(f), speed = Math.max(0, spinAt(f + 1) - ang);
  let cp, ct;
  if (f < CUT) {
    // shot 1: frame 0 is tight on the pointer with the wheel blurring past, pull back to reveal Curio, push in on the hang, punch on the landing
    const top = new THREE.Vector3(0.55, 1.42 + WR * 0.55, -1.45);
    const wide = { p: new THREE.Vector3(0.68, 1.48, 2.6), t: new THREE.Vector3(0.52, 1.25, -1.4) };
    const close = { p: new THREE.Vector3(0.62, 1.95, 0.25), t: top };
    let k;
    if (f < 50) k = easeIO(f / 50) * 0.85;                                  // close -> nearly wide
    else if (f < LAND) k = lerp(0.85, 0.35, easeIO((f - 50) / (LAND - 50)));   // slow push in during the crawl
    else k = lerp(0.2, 0.62, easeIO((f - LAND) / (CUT - LAND)));           // punch in, then ease back for the celebration
    cp = close.p.clone().lerp(wide.p, k); ct = close.t.clone().lerp(wide.t, k);
    if (f >= 60 && f < LAND) { const hb = [62, 70, 77].some(b => f >= b && f < b + 3) ? 0.03 : 0; cp.lerp(ct, hb); }   // heartbeat zoom pulses
    if (f >= LAND && f < LAND + 10) { const sh = (1 - (f - LAND) / 10) * 0.04; cp.x += Math.sin(f * 9) * sh; cp.y += Math.cos(f * 13) * sh; ct.x += Math.sin(f * 7) * sh * 0.5; }
    camera.up.set(Math.sin(f < 50 ? lerp(-0.12, 0, easeIO(f / 50)) : 0), 1, 0).normalize();
  } else {
    camera.up.set(0, 1, 0);
  }
  // characters
  curio.mesh.position.copy(CURIO_POS); kid.mesh.position.copy(KID_POS);
  curio.blob.position.set(CURIO_POS.x, 0.006, CURIO_POS.z + 0.02); kid.blob.position.set(KID_POS.x, 0.006, KID_POS.z + 0.02);
  const E = eyeWorld();
  kid.mesh.rotation.set(0, 0, 0); kid.mesh.updateMatrixWorld(true);
  const E0 = eyeWorld();                                               // eye with the card facing +z (shot 2)
  const BULB = E0.clone().add(new THREE.Vector3(0.0, 0.06, 0.72));
  pendant.position.copy(BULB); cord.scale.y = 3.2 - BULB.y; cord.position.y = (3.2 - BULB.y) / 2 + 0.03; cap.position.y = 0.05;
  pendant.visible = f >= CUT;
  if (f >= CUT) {
    // shot 2: orbit around the kid; the light hits him head-on, the camera sits off to the side so rays AND face read; keeps orbiting when time stops
    const th = -(f < FREEZE ? lerp(0.32, 0.62, easeIO((f - CUT) / (FREEZE - CUT))) : lerp(0.62, 0.92, easeIO((f - FREEZE) / (NF - FREEZE))));
    const R = f < FREEZE ? lerp(2.35, 2.05, easeIO((f - CUT) / (FREEZE - CUT))) : lerp(2.05, 1.85, easeIO((f - FREEZE) / (NF - FREEZE)));
    const T = E0.clone().lerp(BULB, 0.47).add(new THREE.Vector3(0, -0.3, 0));
    cp = T.clone().add(new THREE.Vector3(Math.sin(th) * R, 0.1, Math.cos(th) * R)); ct = T;
  }
  cp.x += Math.sin(t * 1.3) * 0.006; cp.y += Math.sin(t * 1.7) * 0.004;
  camera.position.copy(cp); camera.lookAt(ct); camera.updateMatrixWorld(true);
  curio.mesh.rotation.set(0, Math.atan2(cp.x - CURIO_POS.x, cp.z - CURIO_POS.z), 0);
  if (f < CUT) kid.mesh.rotation.set(0, Math.atan2(cp.x - KID_POS.x, cp.z - KID_POS.z), 0);
  // wheel
  spinner.rotation.z = ang;
  const q = pegAt(ang) % 1;
  pointer.rotation.z = -(q > 0.7 ? Math.pow((q - 0.7) / 0.3, 1.5) * 0.55 : 0) * (speed < 0.3 ? 1 : 0.4);
  const landed = f >= LAND;
  for (let k = 0; k < 3; k++) { ghosts[k].rotation.z = ang - speed * (k + 1) * 0.45; ghosts[k].material.opacity = clamp(speed * 1.2) * (0.32 - k * 0.08); ghosts[k].material.map = texN; }
  faceMat.map = landed ? texH : texN; faceMat.emissiveMap = faceMat.map; faceMat.emissiveIntensity = landed ? 0.2 : 0.14;
  const crawl = f >= 58 && f < LAND;
  for (let i = 0; i < bulbs.length; i++) {
    let on; if (landed) on = (Math.floor(f / 2) % 2) === 0; else if (crawl) on = i === 7 || i === 6 || i === 8; else on = ((i + Math.floor(f * (0.6 + speed))) % 3) === 0;
    bulbs[i].material.color.set(crawl && on ? '#ff5a4a' : '#ffd08a').multiplyScalar(on ? 2.4 : 0.25); }
  for (const { L } of lamps) L.intensity = crawl ? lerp(10, 3, ease((f - 58) / 8)) : (landed && f < LAND + 4 ? 26 : 10);
  wheelLight.intensity = landed && f < CUT ? 3.5 * Math.exp(-(f - LAND) * 0.05) + 0.6 : 0;
  // confetti + sparks
  const wt = new THREE.Vector3(0.55, 1.42 + WR + 0.12, -1.33);
  for (const c of CONF) { const u = (f - LAND) / 30 - c.d; c.m.visible = f >= LAND && f < CUT && u > 0;
    if (c.m.visible) { const p = wt.clone().add(c.v.clone().multiplyScalar(u)); p.y -= 4.0 * u * u; p.x += Math.sin(u * 6 + c.sp.x) * 0.04 * u;
      c.m.position.copy(p); c.m.rotation.set(c.sp.x * u, c.sp.y * u, c.sp.z * u); } }
  spkMat.opacity = f >= LAND && f < LAND + 24 ? 1 - (f - LAND) / 24 : 0;
  for (let i = 0; i < NSP; i++) { const [a, sp, r] = spkSeed[i]; const u = clamp((f - LAND) / 24) * (0.5 + r * 0.5);
    spkPos[i * 3] = wt.x + Math.cos(a) * sp * u * 0.5; spkPos[i * 3 + 1] = wt.y + Math.sin(a) * sp * u * 0.5 - u * u * 0.4; spkPos[i * 3 + 2] = wt.z + 0.1; }
  spkGeo.attributes.position.needsUpdate = true;
  // acting (on twos)
  const fa = f - (f % 2), frozen = f >= FREEZE;
  const cheer = landed ? ease((fa - LAND) / 6) : 0;
  drawCurioH(curio, { t: Math.min(fa, FREEZE), bob: frozen ? 0 : Math.sin(fa * (landed ? 0.5 : 0.18)) * (landed ? 8 : 3),
    arms: landed ? { R: [lerp(1.6, 2.7, cheer), 0.2], L: [lerp(0.15, 2.7, cheer), 0.2] } : { R: [crawl ? 1.2 : 1.7, 0.4], L: [crawl ? 0.9 : 0.15, crawl ? 1.6 : 0.1] },
    look: landed ? 0 : 0.5, happy: landed, mouth: landed ? 1 : (crawl ? 0 : 0.3), core: landed ? 1 : 0.2 });
  const raise = ease((fa - (FREEZE - 12)) / 10);
  const shock = fa >= FREEZE + 16;
  drawKidH(kid, { bob: frozen ? 0 : Math.sin(fa * 0.15 + 1) * 2,
    arms: { R: [lerp(0.12, 0.7, raise), lerp(0.08, 2.0, raise)], L: shock ? [0.9, 1.6] : [0.12, 0.08] },
    look: 0, lookY: f < CUT ? 0 : -0.1, shock, mouth: shock ? 'o' : (raise > 0.5 && !frozen ? 'grit' : 'smile'),
    frown: raise > 0.5 && !shock, handGlow: raise * (frozen ? 1 : 0.6), blink: !frozen && fa % 70 > 66 });
  // world clock
  for (const { lg } of lamps) lg.rotation.z = Math.sin(tWorld * 1.1 + lg.position.x) * 0.025;
  for (let i = 0; i < NM; i++) { const s = mseed[i]; mpos[i * 3] = s[0] + Math.sin(tWorld * 0.4 + s[3]) * 0.12 + tWorld * 0.03; mpos[i * 3 + 1] = s[1] + Math.sin(tWorld * 0.3 + s[3] * 2) * 0.08; mpos[i * 3 + 2] = s[2] + Math.cos(tWorld * 0.35 + s[3]) * 0.1; }
  moteGeo.attributes.position.needsUpdate = true;
  // photons: most fly out in every direction, a stream goes straight into the eyes
  const show = f >= sec(5.0) ? ease((f - sec(5.0)) / 12) : 0;
  phMat.opacity = show * (f >= DARK0 + 10 ? 0 : 1); phMat.color.set(frozen ? '#9ff6ff' : '#ffe6a8'); phMat.size = frozen ? 0.075 : 0.06;
  for (let i = 0; i < NPH; i++) { const [lane, ph, sp] = phSeed[i]; const u = (tWorld * (0.55 + sp * 0.35) + ph) % 1; let p;
    if (i < 120) { const off = new THREE.Vector3((lane - 0.5) * 0.06, (sp - 0.5) * 0.05, 0); p = BULB.clone().lerp(E0.clone().add(off), u); }
    else { const a = lane * TAU, b = (sp - 0.5) * 2.4; const dir = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); p = BULB.clone().add(dir.multiplyScalar(u * 0.9)); }
    phPos[i * 3] = p.x; phPos[i * 3 + 1] = p.y; phPos[i * 3 + 2] = p.z; }
  phGeo.attributes.position.needsUpdate = true;
  bulbL.intensity = 2.2;
  beam.visible = show > 0 && f < DARK0 + 10; beam.position.copy(BULB.clone().lerp(E0, 0.5)); beam.lookAt(E0); beam.scale.set(1, 1, BULB.distanceTo(E0));
  beam.material.opacity = 0.22 * show; beam.material.color.set(frozen ? '#7ff0ff' : '#ffd890');
  // grade
  const pf = (f - FREEZE) / 14; grade.uniforms.uPulse.value = pf >= 0 && pf <= 1 ? pf * 0.95 : -1;
  grade.uniforms.uCool.value = ease((f - FREEZE) / 8) * 0.8;
  grade.uniforms.uDark.value = ease((f - DARK0) / 22);
  grade.uniforms.uSat.value = crawl ? 1.25 : 1.12;
  bokeh.uniforms.focus.value = f < CUT ? cp.distanceTo(f < 50 ? new THREE.Vector3(0.55, 2.0, -1.4) : wheel.position) : cp.distanceTo(E0);
  composer.render();
  octx.drawImage(renderer.domElement, 0, 0);
  if (f >= LAND && f < LAND + 4) { octx.fillStyle = `rgba(255,255,255,${0.85 * (1 - (f - LAND) / 4)})`; octx.fillRect(0, 0, W, H); }
  titleSlam(f);
  // physics annotations
  if (f >= sec(5.3) && f < DARK0 + 6) {
    const [ex, ey] = toScreen(E0), [bx, by] = toScreen(BULB);
    const a1 = ease((f - sec(5.3)) / 8) * (1 - ease((f - DARK0) / 6));
    octx.save(); octx.globalAlpha = a1;
    pill(bx + 40 * S, by - 120 * S, frozen ? 'LIGHT: FROZEN' : 'LIGHT', frozen ? '#7ff0ff' : '#ffd08a', 38);
    octx.setLineDash([12 * S, 10 * S]); octx.strokeStyle = frozen ? '#7ff0ff' : '#ffffff'; octx.lineWidth = 4 * S;
    octx.beginPath(); octx.moveTo(ex - 30 * S, ey - 40 * S); octx.lineTo(ex - 90 * S, ey - 170 * S); octx.stroke(); octx.setLineDash([]);
    pill(ex - 110 * S, ey - 205 * S, frozen ? '0 PHOTONS IN' : 'YOUR EYES', frozen ? '#7ff0ff' : '#ffffff', 36);
    octx.restore();
  }
  if (frozen && f < DARK0 + 6) { const a2 = ease((f - FREEZE) / 8) * (1 - ease((f - DARK0) / 6)); octx.save(); octx.globalAlpha = a2;
    const cx = W * 0.17, cy = H * 0.09, r = 64 * S; octx.fillStyle = 'rgba(10,16,44,0.85)'; octx.beginPath(); octx.arc(cx, cy, r, 0, TAU); octx.fill();
    octx.strokeStyle = '#7ff0ff'; octx.lineWidth = 6 * S; octx.beginPath(); octx.arc(cx, cy, r * 0.72, 0, TAU); octx.stroke(); octx.lineCap = 'round';
    octx.beginPath(); octx.moveTo(cx, cy); octx.lineTo(cx, cy - r * 0.5); octx.moveTo(cx, cy); octx.lineTo(cx + r * 0.35, cy + r * 0.15); octx.stroke();
    octx.fillStyle = '#7ff0ff'; octx.font = `${Math.round(28 * S)}px Cap`; octx.textAlign = 'center'; octx.fillText('0.000 s', cx, cy + r + 34 * S); octx.restore(); }
  caption(f);
  return out.toDataURL('image/jpeg', 0.93);
}
// for the sound mix: per-frame wheel angle + key times
window.SOUNDCUES = () => ({ fps: 30, nf: NF, land: LAND, vb: VB, freeze: FREEZE, dark: DARK0, cut: CUT, phi: Array.from({ length: NF + 1 }, (_, f) => pegAt(spinAt(f))) });
window.renderFrame = frame; window.NF = NF; window.READY = true;
