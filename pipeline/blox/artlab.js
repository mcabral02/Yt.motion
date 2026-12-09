// Art lab: the same little scene (kid on a path, cottage, trees, hills, mountains) built from SMOOTH shapes and shaded in the art
// direction of games famous for their look. page.html?ep=artlab.js&style=N  t=0 wide, t=1 close-up. Nothing blocky.
import * as THREE from 'three';
export const FPS = 30, DURATION = 2;
const q = new URLSearchParams(location.search), SN = +(q.get('style') || 1);
const C = (h) => new THREE.Color(h);

// ---------------- art directions ----------------
const BASE = { steps: [110, 190, 255], line: 0, lineCol: '#1b1d26', lineA: 1, mode: 0, haze: 0.5, hazeCol: '#cfe2f0', hazeNear: 8, hazeFar: 70, grass: false,
  sun: [0.55, 0.75, 0.45], sunCol: '#fff3dc', sunI: 2.8, hemi: ['#a9c8ff', '#7d8a58', 1.0], sat: 1, rim: 0, rimCol: '#ffd08a', grain: 0 };
const STYLES = {
  1: { name: 'Wild Breath (BotW-like)', sky: ['#4f8fe0', '#d6ecf6'], steps: [120, 200, 255], line: 1.0, lineCol: '#2b3242', lineA: 0.45, haze: 0.75, hazeCol: '#cfe3ef', grass: true,
    pal: { grass: '#78a948', grass2: '#a9c95a', path: '#d9c18c', wall: '#efe2c4', roof: '#b4523b', trunk: '#76563a', leaf: '#5a9a3e', leaf2: '#8fc251', skin: '#f2c9a0', hair: '#e5bf62', shirt: '#2f8a8e', pants: '#e6dbbf', shoe: '#6b4a32', scarf: '#c9523e', mount: '#7f96bd', snow: '#ffffff', cloud: '#ffffff', fence: '#9a7a52', flower: ['#ffffff', '#f4d34a', '#e9739a'] } },
  2: { name: 'Sea Toon (Wind Waker-like)', sky: ['#2a78e6', '#a8dcff'], steps: [130, 255], haze: 0.2, hazeCol: '#bfe6ff', sat: 1.25,
    pal: { grass: '#47c247', grass2: '#6fe04f', path: '#f2da8e', wall: '#fff5d6', roof: '#e8473a', trunk: '#8a5a32', leaf: '#28aa38', leaf2: '#6ad84c', skin: '#ffd2a6', hair: '#ffcf3f', shirt: '#2fae55', pants: '#ffffff', shoe: '#7a4a2a', scarf: '#ff8a1f', mount: '#3f9a6a', snow: '#ffffff', cloud: '#ffffff', fence: '#b07a42', flower: ['#ffffff', '#ffd23f', '#ff5f8a'] } },
  3: { name: 'Sumi Ink (Okami-like)', sky: ['#efe6d2', '#f6efdf'], steps: [150, 255], line: 2.6, lineCol: '#141210', mode: 1, haze: 0.55, hazeCol: '#f3ead8', grain: 0.07,
    pal: { grass: '#e9e2cf', grass2: '#ded6c0', path: '#f4eedd', wall: '#f7f2e6', roof: '#c4302a', trunk: '#3a3330', leaf: '#cfc8b4', leaf2: '#e2dccb', skin: '#f7efe2', hair: '#2a2523', shirt: '#f2ece0', pants: '#e3dccb', shoe: '#2a2523', scarf: '#c4302a', mount: '#b9b2a2', snow: '#f7f2e6', cloud: '#f4ecdb', fence: '#3a3330', flower: ['#c4302a', '#c4302a', '#e8e2d2'] } },
  4: { name: 'Desert Line (Sable / Moebius-like)', sky: ['#9fcfdc', '#f6e6c8'], steps: [205, 255], line: 1.3, lineCol: '#14141a', haze: 0.35, hazeCol: '#f3e3c6', grain: 0.03,
    sun: [0.4, 0.9, 0.3], hemi: ['#ffe9cc', '#e8cfa4', 1.3],
    pal: { grass: '#ead3a2', grass2: '#e2c58e', path: '#f6e8c8', wall: '#f5efe0', roof: '#5fa9a0', trunk: '#8a6a4a', leaf: '#9cbc86', leaf2: '#b7cf96', skin: '#f0c9a4', hair: '#2f3a5a', shirt: '#e8774a', pants: '#f4ead2', shoe: '#5a4636', scarf: '#5fa9a0', mount: '#e7b388', snow: '#f8eedc', cloud: '#fbf3e4', fence: '#b08a5e', flower: ['#e8774a', '#5fa9a0', '#f4ead2'] } },
  5: { name: 'Beat Comic (Hi-Fi Rush / Jet Set Radio-like)', sky: ['#ff4f8a', '#ffd24a'], steps: [120, 255], line: 2.4, lineCol: '#101014', mode: 3, haze: 0.15, hazeCol: '#ffd9a0', sat: 1.2,
    pal: { grass: '#33d17a', grass2: '#5ff09a', path: '#ffe9b0', wall: '#ffd23f', roof: '#ff3f6e', trunk: '#7a3fbf', leaf: '#1fc46a', leaf2: '#7af0a0', skin: '#ffc89a', hair: '#1f2a44', shirt: '#2fb7ff', pants: '#2a2a3a', shoe: '#ff3f6e', scarf: '#ffd23f', mount: '#8a5fff', snow: '#ffffff', cloud: '#fff4e0', fence: '#ffffff', flower: ['#ff3f6e', '#2fb7ff', '#ffd23f'] } },
  6: { name: 'Spirit Glow (Ori-like)', sky: ['#081a3a', '#2f8fa8'], steps: [90, 170, 255], mode: 4, haze: 0.9, hazeCol: '#3a9ab0', hazeNear: 3, hazeFar: 40, grass: true,
    sun: [-0.2, 0.35, -0.9], sunCol: '#bff6ff', sunI: 2.2, hemi: ['#3f7fb0', '#0b1a2a', 0.9], rim: 1.6, rimCol: '#9ff0ff',
    pal: { grass: '#1d4a5a', grass2: '#2f7a7a', path: '#3f6a7a', wall: '#2a4a66', roof: '#1a2f4a', trunk: '#152a3a', leaf: '#1f5a6a', leaf2: '#2f8a8a', skin: '#e8d8c8', hair: '#f2f6ff', shirt: '#f2f6ff', pants: '#8aa8c8', shoe: '#2a3a5a', scarf: '#ffcf6a', mount: '#1f4a6a', snow: '#9fd8e8', cloud: '#5fa8c0', fence: '#1a3346', flower: ['#9ff6ff', '#ffe08a', '#c8a8ff'], glow: true } },
  7: { name: '1-bit Dither (Return of the Obra Dinn-like)', sky: ['#9a9a9a', '#e8e8e8'], steps: [90, 170, 255], line: 1.1, lineCol: '#000000', mode: 2, haze: 0.4, hazeCol: '#ffffff',
    pal: { grass: '#9a9a9a', grass2: '#b0b0b0', path: '#d8d8d8', wall: '#e0e0e0', roof: '#5a5a5a', trunk: '#4a4a4a', leaf: '#7a7a7a', leaf2: '#9a9a9a', skin: '#d8d8d8', hair: '#3a3a3a', shirt: '#6a6a6a', pants: '#c8c8c8', shoe: '#2a2a2a', scarf: '#ffffff', mount: '#b8b8b8', snow: '#ffffff', cloud: '#ffffff', fence: '#6a6a6a', flower: ['#ffffff', '#ffffff', '#ffffff'] } },
  8: { name: 'Soft Diorama (Tunic / Journey-like)', sky: ['#f2b8a0', '#fde7c8'], steps: [140, 200, 255], haze: 0.8, hazeCol: '#f8dcc4', hazeNear: 4, hazeFar: 55,
    sun: [0.7, 0.45, 0.4], sunCol: '#ffe2c0', hemi: ['#c8b0e8', '#a8c890', 1.2],
    pal: { grass: '#8fc49a', grass2: '#b5d8a8', path: '#f2d6b8', wall: '#fbeee0', roof: '#8a7ac8', trunk: '#a8806a', leaf: '#6fb89a', leaf2: '#a8dcb0', skin: '#f6d0b6', hair: '#e8875a', shirt: '#f2a65a', pants: '#fbeee0', shoe: '#8a6a5a', scarf: '#6fb89a', mount: '#c8a8c8', snow: '#ffffff', cloud: '#fff4ea', fence: '#c8a088', flower: ['#ffffff', '#f2a65a', '#c8a8ff'] } },
  9: { name: 'Infernal Ink (Hades-like)', sky: ['#160c2a', '#7a2a3a'], steps: [70, 160, 255], line: 2.0, lineCol: '#120808', mode: 5, haze: 0.5, hazeCol: '#5a2034', hazeNear: 6, hazeFar: 45,
    sun: [-0.6, 0.5, -0.6], sunCol: '#ff9a5a', sunI: 2.0, hemi: ['#5a3a8a', '#1a0c14', 0.8], rim: 2.2, rimCol: '#ffb86a', sat: 1.2,
    pal: { grass: '#2f4a3a', grass2: '#4a6a3a', path: '#6a4a3a', wall: '#8a6a5a', roof: '#8a1f2a', trunk: '#2a1a1a', leaf: '#3a5a3a', leaf2: '#5a7a3a', skin: '#e8b090', hair: '#1a1020', shirt: '#b8232f', pants: '#2a1a2a', shoe: '#1a1010', scarf: '#ffcf4a', mount: '#3a2240', snow: '#8a6a8a', cloud: '#5a2a4a', fence: '#2a1a1a', flower: ['#ffcf4a', '#ff6a3a', '#ff9ad0'], glow: true } },
};
const S = { ...BASE, ...STYLES[SN] }; const P = S.pal;

function gradMap(steps) { const d = new Uint8Array(steps.length * 4); steps.forEach((v, i) => d.set([v, v, v, 255], i * 4)); const t = new THREE.DataTexture(d, steps.length, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; }
const GM = gradMap(S.steps), mats = new Map();
const M = (hex, o = {}) => { const k = hex + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshToonMaterial({ color: C(hex), gradientMap: GM, ...o })); return mats.get(k); };
const glowM = (hex) => new THREE.MeshBasicMaterial({ color: C(hex).multiplyScalar(1.6) });
function mesh(geo, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; return o; }
const SPH = new THREE.SphereGeometry(1, 40, 28), CAP = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 24);
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const groundH = (x, z) => { const d = Math.hypot(x, z + 2); const far = Math.max(0, d - 9) / 30; return far * far * 3 * (0.6 + 0.4 * Math.sin(x * 0.15) * Math.cos(z * 0.11)) + 0.08 * Math.sin(x * 0.7) * Math.cos(z * 0.6); };
const pathX = (z) => 0.6 * Math.sin(z * 0.18) + 0.25;

// ---------------- the kid (round, chibi) ----------------
function kid() {
  const g = new THREE.Group(), add = (o) => (g.add(o), o);
  // body: bell-shaped tunic (lathe), legs, shoes
  const tunic = new THREE.LatheGeometry([[0, 0.38], [0.2, 0.4], [0.25, 0.46], [0.22, 0.62], [0.17, 0.74], [0.12, 0.8], [0, 0.82]].map(([r, y]) => new THREE.Vector2(r, y)), 40);
  add(mesh(tunic, M(P.shirt)));
  for (const s of [-1, 1]) { add(mesh(CAP(0.065, 0.2), M(P.pants), s * 0.09, 0.24, 0)); add(mesh(SPH, M(P.shoe), s * 0.095, 0.07, 0.04, 0.085, 0.065, 0.13)); }
  // arms (right waves)
  const arm = (s, up) => { const a = new THREE.Group(); a.position.set(s * 0.2, 0.72, 0); a.add(mesh(CAP(0.055, 0.22), M(P.shirt), 0, -0.15, 0)); a.add(mesh(SPH, M(P.skin), 0, -0.32, 0, 0.07)); a.rotation.z = s * (up ? 2.5 : 0.28); a.rotation.x = up ? 0 : 0.1; g.add(a); };
  arm(-1, false); arm(1, true);
  // scarf
  add(mesh(new THREE.TorusGeometry(0.13, 0.05, 16, 40), M(P.scarf), 0, 0.82, 0, 1, 1, 1)).rotation.x = Math.PI / 2;
  const tail = add(mesh(CAP(0.045, 0.16), M(P.scarf), -0.1, 0.7, -0.12)); tail.rotation.set(0.5, 0, 0.6);
  // head
  const hy = 1.08; add(mesh(SPH, M(P.skin), 0, hy, 0, 0.31, 0.29, 0.29));
  for (const s of [-1, 1]) add(mesh(SPH, M(P.skin), s * 0.3, hy - 0.02, 0, 0.06, 0.08, 0.05));
  // hair: puffy cap + bangs + a cowlick
  add(mesh(SPH, M(P.hair), 0, hy + 0.08, -0.03, 0.33, 0.27, 0.31));
  for (const [x, y, z, r] of [[-0.17, 0.2, 0.17, 0.11], [0, 0.23, 0.2, 0.12], [0.16, 0.2, 0.17, 0.1], [-0.27, 0.04, 0.05, 0.09], [0.27, 0.05, 0.05, 0.09], [0.0, 0.3, -0.05, 0.12]]) add(mesh(SPH, M(P.hair), x, hy + y, z, r));
  const lick = add(mesh(new THREE.ConeGeometry(0.05, 0.2, 16), M(P.hair), 0.05, hy + 0.4, -0.02)); lick.rotation.z = -0.5;
  // face: big glossy eyes, brows, smile, nose, blush
  const black = M('#16161c'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const s of [-1, 1]) {
    add(mesh(SPH, black, s * 0.105, hy - 0.01, 0.255, 0.048, 0.068, 0.03));
    add(mesh(SPH, white, s * 0.105 + 0.015, hy + 0.02, 0.282, 0.016));
    const br = add(mesh(CAP(0.012, 0.06), M(P.hair), s * 0.11, hy + 0.1, 0.262)); br.rotation.z = Math.PI / 2 + s * 0.15;
    add(mesh(SPH, new THREE.MeshBasicMaterial({ color: '#ff8a8a', transparent: true, opacity: 0.45 }), s * 0.18, hy - 0.08, 0.22, 0.045, 0.025, 0.02));
  }
  add(mesh(SPH, M(P.skin), 0, hy - 0.05, 0.29, 0.025));
  const smile = add(mesh(new THREE.TorusGeometry(0.045, 0.011, 8, 24, Math.PI), M('#6a2a2a'), 0, hy - 0.115, 0.262)); smile.rotation.z = Math.PI;
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ---------------- world ----------------
function world(scene) {
  const r = rnd(7);
  // ground with hills
  const gg = new THREE.PlaneGeometry(220, 220, 160, 160); gg.rotateX(-Math.PI / 2); const pos = gg.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, groundH(pos.getX(i), pos.getZ(i))); gg.computeVertexNormals();
  const ground = new THREE.Mesh(gg, M(P.grass)); ground.receiveShadow = true; scene.add(ground);
  // winding path (ribbon)
  const pts = [], idx = []; for (let k = 0; k <= 120; k++) { const z = 8 - k * 0.5, x = pathX(z), w = 0.75 + 0.15 * Math.sin(k * 0.7); pts.push(x - w, groundH(x - w, z) + 0.02, z, x + w, groundH(x + w, z) + 0.02, z); if (k) { const a = (k - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); pg.setIndex(idx); pg.computeVertexNormals();
  const path = new THREE.Mesh(pg, M(P.path)); path.receiveShadow = true; scene.add(path);
  // stepping stones on the path
  for (let k = 0; k < 14; k++) { const z = 2.4 - k * 1.3, x = pathX(z) + (r() - 0.5) * 0.6; scene.add(mesh(SPH, M(P.path === '#f4eedd' ? '#d8d0bc' : new THREE.Color(P.path).multiplyScalar(0.88).getStyle()), x, groundH(x, z) + 0.02, z, 0.22 + r() * 0.1, 0.04, 0.18 + r() * 0.08)); }
  // cottage: round walls, cone roof, arched door, round windows, chimney
  const H = new THREE.Group(); H.position.set(-3.1, groundH(-3.1, -4.5), -4.5); scene.add(H);
  H.add(mesh(new THREE.CylinderGeometry(1.25, 1.35, 1.7, 48), M(P.wall), 0, 0.85, 0));
  const roof = new THREE.LatheGeometry([[0, 1.7], [0.9, 1.0], [1.55, 0.45], [1.75, 0.3], [1.6, 0.25]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 48); H.add(mesh(roof, M(P.roof), 0, 1.55, 0));
  const arch = new THREE.Shape(); arch.moveTo(-0.28, 0); arch.lineTo(-0.28, 0.5); arch.absarc(0, 0.5, 0.28, Math.PI, 0, true); arch.lineTo(0.28, 0); arch.lineTo(-0.28, 0);
  const door = mesh(new THREE.ExtrudeGeometry(arch, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, curveSegments: 24 }), M(P.trunk), 0.55, 0, 1.12); door.rotation.y = 0.45; H.add(door);
  for (const a of [-0.35, 1.2]) { const w = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 32), glowM(P.glow ? '#ffd98a' : '#bfe3ff'), Math.sin(a) * 1.29, 1.05, Math.cos(a) * 1.29); w.rotation.set(Math.PI / 2, 0, -a); w.rotation.order = 'YXZ'; w.rotation.y = a; H.add(w); const fr = mesh(new THREE.TorusGeometry(0.21, 0.035, 12, 32), M(P.trunk), Math.sin(a) * 1.31, 1.05, Math.cos(a) * 1.31); fr.rotation.y = a; H.add(fr); }
  H.add(mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.8, 24), M(P.wall), -0.6, 2.6, -0.3));
  // trees: tapered trunks + puffy canopy clusters
  const tree = (x, z, s, seed) => { const t = new THREE.Group(), rr = rnd(seed), y0 = groundH(x, z); t.position.set(x, y0, z); t.scale.setScalar(s);
    const tr = mesh(new THREE.CylinderGeometry(0.1, 0.2, 1.8, 20), M(P.trunk), 0, 0.9, 0); tr.rotation.z = (rr() - 0.5) * 0.15; t.add(tr);
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, rad = k ? 0.55 : 0; t.add(mesh(SPH, M(k % 2 ? P.leaf : P.leaf2), Math.cos(a) * rad, 2.0 + (k ? rr() * 0.4 : 0.55), Math.sin(a) * rad, 0.55 + rr() * 0.2)); }
    scene.add(t); };
  [[2.6, -2.6, 1.0], [4.4, -8, 1.25], [-6.2, -9, 1.3], [6.5, -15, 1.4], [-2.2, -16, 1.2], [-8, -3, 1.1], [9, -6, 1.5], [-11, -14, 1.6], [3, -22, 1.5], [-6, -24, 1.7]].forEach(([x, z, s], i) => tree(x, z, s, i + 3));
  // bushes + flowers
  for (let k = 0; k < 26; k++) { const x = (r() - 0.5) * 18, z = 3 - r() * 20; if (Math.abs(x - pathX(z)) < 1.3 || Math.hypot(x + 3.1, z + 4.5) < 2) continue; const s = 0.25 + r() * 0.3; for (let j = 0; j < 3; j++) scene.add(mesh(SPH, M(j % 2 ? P.leaf : P.leaf2), x + (j - 1) * s * 0.7, groundH(x, z) + s * 0.6, z + (r() - 0.5) * 0.2, s)); }
  for (let k = 0; k < 120; k++) { const x = (r() - 0.5) * 14, z = 4 - r() * 14; if (Math.abs(x - pathX(z)) < 1.0) continue; const c = P.flower[k % 3]; scene.add(mesh(SPH, P.glow ? glowM(c) : M(c), x, groundH(x, z) + 0.12, z, 0.045)); scene.add(mesh(CAP(0.008, 0.1), M(P.leaf), x, groundH(x, z) + 0.05, z)); }
  // fence of round posts along the path
  for (let k = 0; k < 9; k++) { const z = 3 - k * 1.2, x = pathX(z) + 1.35; scene.add(mesh(CAP(0.05, 0.5), M(P.fence), x, groundH(x, z) + 0.3, z)); if (k) { const z2 = z + 1.2, x2 = pathX(z2) + 1.35, rail = mesh(CAP(0.025, 1.15), M(P.fence), (x + x2) / 2, groundH(x, z) + 0.4, z + 0.6); rail.rotation.x = Math.PI / 2; rail.rotation.z = Math.atan2(x2 - x, 1.2) * -1; scene.add(rail); } }
  // lantern post
  { const x = pathX(-1) - 1.1, z = -1, y = groundH(x, z); scene.add(mesh(CAP(0.035, 1.4), M(P.trunk), x, y + 0.75, z)); const arm = mesh(CAP(0.025, 0.3), M(P.trunk), x + 0.15, y + 1.45, z); arm.rotation.z = Math.PI / 2; scene.add(arm); scene.add(mesh(SPH, glowM('#ffd98a'), x + 0.3, y + 1.3, z, 0.1, 0.13, 0.1)); if (P.glow) { const pl = new THREE.PointLight('#ffcf7a', 6, 8, 1.5); pl.position.set(x + 0.3, y + 1.3, z); scene.add(pl); } }
  // mountains + clouds
  [[-40, -120, 20, 26], [8, -140, 26, 34], [48, -115, 17, 22], [-80, -110, 15, 20], [85, -130, 22, 28]].forEach(([x, z, h, rad]) => { const m = new THREE.LatheGeometry([[0, h], [rad * 0.25, h * 0.85], [rad * 0.6, h * 0.45], [rad, 0], [0, 0]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 40); scene.add(mesh(m, M(P.mount), x, 0, z)); const cap = new THREE.LatheGeometry([[0, h + 0.3], [rad * 0.26, h * 0.84], [rad * 0.3, h * 0.78], [0, h * 0.78]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 40); scene.add(mesh(cap, M(P.snow), x, 0, z)); });
  [[-14, 16, -40, 3], [10, 20, -55, 4], [26, 14, -38, 2.5], [-30, 22, -60, 4.5]].forEach(([x, y, z, s]) => { for (let k = 0; k < 6; k++) scene.add(mesh(SPH, M(P.cloud, { emissive: C(P.cloud), emissiveIntensity: 0.35 }), x + (k - 2.5) * s * 0.7, y + Math.sin(k * 2.1) * s * 0.25, z, s * (0.55 + 0.25 * Math.sin(k * 1.7 + 1)))); });
  // wind-swept grass blades (instanced)
  if (S.grass) {
    const bg = new THREE.ConeGeometry(0.018, 0.2, 3); bg.translate(0, 0.1, 0);
    const n = 14000, im = new THREE.InstancedMesh(bg, new THREE.MeshToonMaterial({ gradientMap: GM }), n), m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(); let k = 0;
    for (let i = 0; i < n * 3 && k < n; i++) { const x = (r() - 0.5) * 24, z = 6 - r() * 22; if (z > 3.2 || Math.abs(x - pathX(z)) < 0.9 || Math.hypot(x + 3.1, z + 4.5) < 1.5) continue; e.set(0.25 + r() * 0.2, r() * 6, 0.15); qq.setFromEuler(e); const s = 0.7 + r() * 0.8; m4.compose(new THREE.Vector3(x, groundH(x, z), z), qq, new THREE.Vector3(s, s * (0.8 + r() * 0.6), s)); im.setMatrixAt(k, m4); im.setColorAt(k, col.set(P.grass).lerp(C(P.grass2), r())); k++; }
    im.count = k; im.receiveShadow = true; scene.add(im);
  }
}

// ---------------- stage + post ----------------
export function build(gl, W, H) {
  const R = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 600);
  const sunDir = new THREE.Vector3(...S.sun).normalize();
  const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: C(S.sky[0]) }, bot: { value: C(S.sky[1]) }, sd: { value: sunDir }, sc: { value: C(S.sunCol) } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top, bot, sc, sd; varying vec3 p; void main(){ vec3 d = normalize(p); float h = clamp(d.y * 2.2 + 0.05, 0., 1.); vec3 c = mix(bot, top, pow(h, 0.8)); float s = max(dot(d, sd), 0.); c += sc * (smoothstep(0.9975, 0.999, s) * 0.8 + pow(s, 24.) * 0.25); gl_FragColor = vec4(c, 1.); }' });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyM); scene.add(sky);
  scene.add(new THREE.HemisphereLight(C(S.hemi[0]), C(S.hemi[1]), S.hemi[2]));
  const sun = new THREE.DirectionalLight(C(S.sunCol), S.sunI); sun.position.copy(sunDir).multiplyScalar(40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 120 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; scene.add(sun); scene.add(sun.target);
  if (S.rim) { const rim = new THREE.DirectionalLight(C(S.rimCol), S.rim); rim.position.set(-sunDir.x * 30, 20, -30); scene.add(rim); }
  world(scene); const K = kid(); const kz = 1.0, kx = pathX(kz); K.position.set(kx, groundH(kx, kz) + 0.02, kz); K.rotation.y = -0.25; K.traverse((o) => { if (o.isMesh) o.receiveShadow = false; }); scene.add(K);
  const rtC = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }), rtN = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H) }), nm = new THREE.MeshNormalMaterial();
  const post = new THREE.ShaderMaterial({
    uniforms: { tC: { value: rtC.texture }, tN: { value: rtN.texture }, tD: { value: rtN.depthTexture }, res: { value: new THREE.Vector2(W, H) }, mode: { value: S.mode }, line: { value: S.line * W / 540 }, lineA: { value: S.lineA },
      lineCol: { value: C(S.lineCol) }, haze: { value: S.haze }, hazeCol: { value: C(S.hazeCol) }, hn: { value: S.hazeNear }, hf: { value: S.hazeFar }, sat: { value: S.sat }, grain: { value: S.grain } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `#include <packing>
      uniform sampler2D tC, tN, tD; uniform vec2 res; uniform int mode; uniform float line, lineA, haze, hn, hf, sat, grain; uniform vec3 lineCol, hazeCol; varying vec2 vUv;
      vec3 srgb(vec3 c){ c = c / (1. + c * 0.15) * 1.1; return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float dep(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tD, uv).x, 0.05, 600.); }
      vec3 nor(vec2 uv){ return texture2D(tN, uv).xyz * 2. - 1.; }
      float edge(vec2 uv, float w){ if (w <= 0.) return 0.; vec2 px = w / res; float d0 = dep(uv); vec3 n0 = nor(uv); float e = 0.;
        for (int i = 0; i < 8; i++) { float a = float(i) * 0.785; vec2 u = uv + vec2(cos(a), sin(a)) * px; float d = dep(u);
          e = max(e, smoothstep(0.04 * d0 + 0.05, 0.08 * d0 + 0.1, abs(d - d0))); e = max(e, smoothstep(0.45, 0.75, 1. - dot(nor(u), n0))); }
        return e * smoothstep(90., 25., d0); }
      vec3 col(vec2 uv){ vec3 c = srgb(texture2D(tC, uv).rgb); float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, sat);
        float d = dep(uv); c = mix(c, hazeCol, haze * smoothstep(hn, hf, d) * step(d, 500.)); return c; }
      float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
      float bayer(vec2 p){ vec2 q = mod(floor(p), 4.); int i = int(q.x + q.y * 4.); float m[16]; m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.;
        float v = 0.; for (int k = 0; k < 16; k++) if (k == i) v = m[k]; return (v + 0.5) / 16.; }
      void main(){
        vec2 uv = vUv, P = uv * res; vec3 c = col(uv); float g = hash(floor(P)), e;
        if (mode == 1) { e = edge(uv, line * (0.6 + 0.9 * hash(floor(P / 14.)))); float l = lum(c); vec3 paper = vec3(.95, .92, .84);
          float wash = smoothstep(0.2, 0.95, l + (hash(floor(P / 3.)) - .5) * 0.08); vec3 o = mix(vec3(.18, .17, .16), paper, wash);
          vec3 raw = srgb(texture2D(tC, uv).rgb); float red = step(0.25, raw.r - max(raw.g, raw.b)); o = mix(o, vec3(.78, .17, .14), red);
          c = mix(o, lineCol, e); }
        else if (mode == 2) { e = edge(uv, line); float l = lum(c); vec2 pp = floor(P / 1.5); c = (l > bayer(pp)) ? vec3(.91, .87, .74) : vec3(.16, .14, .1); c = mix(c, vec3(.16, .14, .1), e); }
        else if (mode == 3) { e = edge(uv, line); float l = lum(c); float hat = step(fract((P.x + P.y) / 6.), 0.4) * step(l, 0.5); c = mix(c, c * 0.35, hat); c = mix(c, lineCol, e); }
        else if (mode == 4) { vec3 b = vec3(0.); for (int i = 0; i < 16; i++) { float a = float(i) * 0.3927; for (int j = 1; j <= 2; j++) { vec3 s = col(uv + vec2(cos(a), sin(a)) * float(j) * 9. / res); b += max(s - 0.55, 0.); } }
          c += b / 32. * 2.2 * vec3(0.8, 1., 1.); c *= 1. - 0.35 * pow(length(uv - .5) * 1.4, 2.); c += (g - .5) * 0.03; }
        else if (mode == 5) { vec3 best = c; float bv = 1e9; for (int qd = 0; qd < 4; qd++) { vec2 dir = vec2(qd == 0 || qd == 2 ? -1. : 1., qd < 2 ? -1. : 1.); vec3 m = vec3(0.), m2 = vec3(0.);
            for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec3 s = col(uv + dir * vec2(i, j) * 1.7 / res); m += s; m2 += s * s; }
            m /= 16.; m2 /= 16.; vec3 v = m2 - m * m; float vv = v.r + v.g + v.b; if (vv < bv) { bv = vv; best = m; } }
          e = edge(uv, line); c = mix(best, lineCol, e); c *= 1. - 0.3 * pow(length(uv - .5) * 1.4, 2.); }
        else { e = edge(uv, line); c = mix(c, lineCol, e * lineA); }
        c += (g - .5) * grain; gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }` });
  const pq = new THREE.Scene(), pc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); pq.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
  const head = K.position.clone().add(new THREE.Vector3(0, 0.95, 0));
  function frame(t) {
    if (t < 1) { cam.fov = 50; cam.position.set(K.position.x + 0.7, K.position.y + 0.75, 4.3); cam.lookAt(K.position.x - 0.5, K.position.y + 1.25, -6); }
    else { cam.fov = 40; cam.position.set(K.position.x + 0.6, head.y - 0.05, K.position.z + 2.5); cam.lookAt(head.x, head.y - 0.28, head.z); }
    cam.updateProjectionMatrix(); sun.target.position.copy(K.position); sun.position.copy(K.position).addScaledVector(sunDir, 40); sun.target.updateMatrixWorld();
    R.setRenderTarget(rtC); R.render(scene, cam);
    sky.visible = false; scene.overrideMaterial = nm; R.setRenderTarget(rtN); R.setClearColor(0x000000, 0); R.clear(); R.render(scene, cam); scene.overrideMaterial = null; sky.visible = true;
    R.setRenderTarget(null); R.render(pq, pc);
  }
  return { frame };
}
