// Zack D. 3D style: "Why beavers build dams" (Curio.Create, Dec 14 2026).
// Realistic beaver built procedurally in Blender (beaver/build_beaver.py -> beaver.glb, parts), animated here with shell fur.
// Set: a solid river DIORAMA BLOCK on the dark studio backdrop. Front face z = FZ is the cut: solid cross-section of pond, lodge, dam.
// Units: 1 = 10 cm. Beaver ~1 m nose to tail = 10 units. Everything is a pure function of t.
import { THREE, makeStage, rbox, at, rot, mat, textTex, logoTex, drawLogo, seg, smooth, lerp, clamp, rng, backOut } from './kit.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { SENT, WORDS, VDUR } from './bv_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.2) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1];
const FZ = 14;                        // the cut face
const WL = -1, BED = -14, DWL = -7;   // pond water level, pond bed, downstream water level

// ---------- textures ----------
function noiseCanvas(S, draw) { const c = document.createElement('canvas'); c.width = c.height = S; draw(c.getContext('2d'), S); return c; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
const R = rng(42);
const sticksC = noiseCanvas(512, (c, S) => { c.fillStyle = '#4a3522'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 260; i++) { const x = R() * S, y = R() * S, l = 40 + R() * 160, a = (R() - 0.5) * 1.2 + (R() > 0.5 ? 0 : Math.PI / 2) * 0.4, w = 5 + R() * 11;
    const v = 70 + R() * 70 | 0; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = `rgb(${v + 30},${v * 0.75 | 0},${v * 0.45 | 0})`; c.fillRect(-l / 2, -w / 2, l, w);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-l / 2, w / 2 - 2, l, 2); c.fillStyle = 'rgba(255,230,190,.25)'; c.fillRect(-l / 2, -w / 2, l, 1.5);
    if (R() > 0.6) { c.fillStyle = '#d8b98a'; c.beginPath(); c.ellipse(l / 2, 0, 2.5, w / 2, 0, 0, 7); c.fill(); } c.restore(); }
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(40,28,18,${0.2 + R() * 0.3})`; c.fillRect(R() * S, R() * S, 2 + R() * 5, 2 + R() * 5); } });
const mudC = noiseCanvas(256, (c, S) => { c.fillStyle = '#4b3a2a'; c.fillRect(0, 0, S, S); for (let i = 0; i < 2500; i++) { const v = R() > 0.5 ? 255 : 0; c.fillStyle = `rgba(${v},${v * 0.9 | 0},${v * 0.8 | 0},${0.04 + R() * 0.08})`; c.fillRect(R() * S, R() * S, 1 + R() * 4, 1 + R() * 3); } });
const earthC = noiseCanvas(512, (c, S) => { const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#5a4330'); g.addColorStop(0.5, '#4a3626'); g.addColorStop(1, '#3a2c22'); c.fillStyle = g; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 14; i++) { const y = R() * S; c.fillStyle = `rgba(${R() > 0.5 ? '120,95,70' : '30,22,16'},.25)`; c.fillRect(0, y, S, 3 + R() * 10); }
  for (let i = 0; i < 160; i++) { const v = 110 + R() * 70 | 0; c.fillStyle = `rgb(${v},${v},${v - 10})`; c.beginPath(); c.ellipse(R() * S, R() * S, 3 + R() * 9, 2 + R() * 6, R() * 3, 0, 7); c.fill(); }
  for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(200,170,120,.25)'; c.lineWidth = 1.5; c.beginPath(); let x = R() * S, y = R() * S; c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R() - 0.5) * 30; y += R() * 18; c.lineTo(x, y); } c.stroke(); } });
const grassC = noiseCanvas(256, (c, S) => { c.fillStyle = '#4f6b34'; c.fillRect(0, 0, S, S); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${R() > 0.5 ? '150,180,90' : '30,50,20'},.3)`; c.fillRect(R() * S, R() * S, 1.5, 3 + R() * 5); } });
const rippleN = noiseCanvas(256, (c, S) => { c.fillStyle = 'rgb(128,128,255)'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 60; i++) { const x = R() * S, y = R() * S, r = 8 + R() * 40; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const g = c.createRadialGradient(x + dx - r * 0.3, y + dy - r * 0.3, 0, x + dx, y + dy, r); g.addColorStop(0, 'rgba(150,150,255,.35)'); g.addColorStop(1, 'rgba(110,110,255,0)'); c.fillStyle = g; c.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } } });
const scaleC = noiseCanvas(256, (c, S) => { c.fillStyle = '#1c1c20'; c.fillRect(0, 0, S, S); const n = 16, w = S / n;
  for (let j = 0; j < n + 1; j++) for (let i = 0; i < n + 1; i++) { const x = (i + (j % 2) * 0.5) * w, y = j * w * 0.85; const v = 48 + R() * 26 | 0;
    c.fillStyle = `rgb(${v},${v},${v + 6})`; c.beginPath(); c.moveTo(x, y - w * 0.45); c.lineTo(x + w * 0.48, y); c.lineTo(x, y + w * 0.45); c.lineTo(x - w * 0.48, y); c.closePath(); c.fill(); c.strokeStyle = '#0c0c0e'; c.lineWidth = 2; c.stroke(); } });

// ---------- shell fur (onBeforeCompile on a standard material: push along normal, discard by strand noise) ----------
function furMat(k, base, tip, len, density, wet = 0) {
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(base).lerp(new THREE.Color(tip), k * k), roughness: 0.85 - 0.3 * wet });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uK = { value: k }; sh.uniforms.uLen = { value: len }; sh.uniforms.uDen = { value: density };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uK; uniform float uLen; varying vec3 vFP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vFP = position; transformed += normal * uK * uLen * (1.0 - 0.3*uK);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uK; uniform float uDen; varying vec3 vFP;
      float h3(vec3 p){ p = fract(p*0.3183099+.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      vec3 cell = floor(vFP*uDen); float n = h3(cell); float clump = h3(floor(vFP*uDen*0.18));
      float thick = mix(0.55, 1.0, clump);
      if (uK > 0.0 && n*thick < uK*0.95) discard;`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(0.85, 1.08, h3(floor(vFP*uDen))) * mix(0.7, 1.05, uK);');
  };
  m.customProgramCacheKey = () => 'fur' + k.toFixed(3) + density + len;
  return m;
}
function addFur(mesh, n, base, tip, len, den) {
  const g = new THREE.Group();
  for (let i = 1; i <= n; i++) { const s = new THREE.Mesh(mesh.geometry, furMat(i / n, base, tip, len, den)); s.castShadow = i < 3; s.receiveShadow = true; g.add(s); }
  mesh.material = furMat(0, base, tip, len, den); mesh.castShadow = true; mesh.receiveShadow = true; mesh.add(g);
}

// ---------- beaver rig (from the Blender GLB) ----------
export function makeBeaver(gltf) {
  const root = new THREE.Group(), rig = new THREE.Group(); root.add(rig); rig.scale.setScalar(10);
  const P = {}; gltf.scene.traverse((o) => { if (o.isMesh) P[o.name.replace(/\.\d+$/, '')] = o; });
  const piv = (name, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); rig.add(g); return g; };
  const neck = piv('neck', 0.25, 0.16, 0), tailP = piv('tail', -0.3, 0.05, 0), fl = piv('fl', -0.05, 0.03, 0.13), fr = piv('fr', -0.05, 0.03, -0.13), pl = piv('pl', 0.2, 0.06, 0.065), pr = piv('pr', 0.2, 0.06, -0.065);
  const attach = (o, g) => { if (!o) return; g.add(o); o.position.sub(g.position); };
  const body = P.body; rig.add(body);
  addFur(body, 14, '#33200f', '#7a4e2c', 0.01, 1300);
  for (const n of ['head', 'earL', 'earR', 'eyeL', 'eyeR', 'nose', 'toothL', 'toothR']) attach(P[n], neck);
  addFur(P.head, 12, '#33200f', '#7a4e2c', 0.006, 1700);
  for (const n of ['earL', 'earR']) addFur(P[n], 8, '#24170e', '#4a3220', 0.004, 400);
  const eye = new THREE.MeshPhysicalMaterial({ color: '#050403', roughness: 0.08, clearcoat: 1 }); P.eyeL.material = eye; P.eyeR.material = eye;
  P.nose.material = new THREE.MeshPhysicalMaterial({ color: '#1a1412', roughness: 0.45, clearcoat: 0.6 });
  const tooth = new THREE.MeshPhysicalMaterial({ color: '#d8762a', roughness: 0.25, clearcoat: 0.8, emissive: '#ff8a2a', emissiveIntensity: 0 }); P.toothL.material = tooth; P.toothR.material = tooth;
  const skin = new THREE.MeshStandardMaterial({ color: '#2a2320', roughness: 0.7 });
  attach(P.footL, fl); attach(P.footR, fr); attach(P.pawL, pl); attach(P.pawR, pr); attach(P.tail, tailP);
  for (const n of ['footL', 'footR', 'pawL', 'pawR']) { P[n].material = skin; P[n].castShadow = true; }
  const st = ctex(scaleC, 3, 2); P.tail.material = new THREE.MeshStandardMaterial({ color: '#ffffff', map: st, bumpMap: st, bumpScale: 2, roughness: 0.55 }); P.tail.castShadow = true;
  // logo-free animal. pose(): walk = waddle phase, gnaw 0..1, swim 0..1, push 0..1 (paws pushing mud), look = head yaw
  function pose(p) {
    const t = p.t ?? 0, w = p.walk ?? 0, sw = p.swim ?? 0, ph = p.phase ?? t * 6;
    rig.position.y = 0.04 * Math.abs(Math.sin(ph)) * w + 0.015 * Math.sin(t * 2.1) * (1 - w);
    rig.rotation.x = 0.06 * Math.sin(ph) * w;                                  // waddle roll
    rig.rotation.z = (p.pitch ?? 0) + 0.02 * Math.sin(t * 1.7) * (1 - w - sw);
    fl.position.x = -0.05 + 0.05 * Math.sin(ph) * w; fr.position.x = -0.05 - 0.05 * Math.sin(ph) * w;
    fl.rotation.z = 0.5 * Math.sin(t * 7) * sw; fr.rotation.z = 0.5 * Math.sin(t * 7 + Math.PI) * sw;   // hind feet paddle
    const push = p.push ?? 0; pl.position.x = 0.2 + 0.05 * Math.sin(ph + 1.5) * w + 0.06 * Math.max(0, Math.sin(t * 5)) * push; pr.position.x = 0.2 - 0.05 * Math.sin(ph + 1.5) * w + 0.06 * Math.max(0, Math.sin(t * 5 + 1.2)) * push;
    pl.position.y = pr.position.y = 0.06 + 0.06 * sw; pl.rotation.z = pr.rotation.z = -0.9 * sw;
    tailP.rotation.z = 0.18 * Math.sin(t * 7) * sw + 0.12 * (1 - sw) + (p.slap ?? 0); tailP.rotation.y = 0.05 * Math.sin(t * 1.3) * (1 - sw);
    const g = p.gnaw ?? 0; neck.rotation.z = -0.25 * g + 0.12 * Math.sin(t * 11) * g + (p.nod ?? 0) + 0.1 * sw; neck.rotation.y = p.look ?? 0;
    tooth.emissiveIntensity = p.glow ?? 0;
  }
  pose({}); return { root, pose, tooth };
}

// ---------- the diorama block ----------
function extrude(shape, z0, z1, mats) { const g = new THREE.ExtrudeGeometry(shape, { depth: z1 - z0, bevelEnabled: false }); g.translate(0, 0, z0); const m = new THREE.Mesh(g, mats); m.castShadow = m.receiveShadow = true; return m; }
function poly(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }
function worldUV(geo, sx, sy) { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * sx + p.getZ(i) * sx * 0.7, p.getY(i) * sy); uv.needsUpdate = true; }

export async function build(canvas, W, H, opt = {}) {
  const st = makeStage(canvas, W, H, { fov: 28, sky1: '#2a3d63', sky2: '#070b16', fog: '#0b1222', sun: [0.45, 0.8, 0.55], sunI: 3.4, hemi: 0.85, rim: 1.3, exposure: 1.3, bloom: 0.22, shadowBox: 55, ...opt });
  st.scene.fog = null; const scene = st.scene;
  const gltf = await new GLTFLoader().loadAsync('./beaver.glb');
  const B = makeBeaver(gltf); scene.add(B.root);
  const B2 = makeBeaver(await new GLTFLoader().loadAsync('./beaver.glb')); scene.add(B2.root);    // second beaver (mate) for wides
  const sticksT = ctex(sticksC, 1, 1), mudT = ctex(mudC, 1, 1), earthT = ctex(earthC, 1, 1), grassT = ctex(grassC, 6, 2);
  const sticksM = new THREE.MeshStandardMaterial({ map: sticksT, roughness: 0.85, bumpMap: sticksT, bumpScale: 3 });
  const mudM = new THREE.MeshStandardMaterial({ map: mudT, roughness: 0.6, color: '#b9a48c' });
  const earthM = new THREE.MeshStandardMaterial({ map: earthT, roughness: 0.9 });
  const grassM = new THREE.MeshStandardMaterial({ map: grassT, roughness: 0.9 });
  const rn = ctex(rippleN, 4, 4); rn.colorSpace = THREE.NoColorSpace;
  const waterM = new THREE.MeshPhysicalMaterial({ color: '#0f4a52', roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, normalMap: rn, normalScale: new THREE.Vector2(0.35, 0.35) });
  const waterFace = new THREE.MeshStandardMaterial({ color: '#103e47', roughness: 0.5, emissive: '#0a2a33', emissiveIntensity: 0.25 });
  const D = new THREE.Group(); scene.add(D);
  // earth base + downstream bed + back bank (grass top)
  const earth = extrude(poly([[-44, -17], [36, -17], [36, -9.5], [21, -9.5], [9, BED], [-44, BED]]), -14, FZ, earthM); worldUV(earth.geometry, 1 / 30, 1 / 12); D.add(earth);
  const bank = extrude(poly([[-44, -17], [36, -17], [36, 1.2], [-44, 1.2]]), -16, -10, earthM); worldUV(bank.geometry, 1 / 30, 1 / 12); D.add(bank);
  D.add(at(rbox(80, 0.5, 6.4, '#5e7d3c', 0.2, { map: grassT, rough: 0.95, coat: 0 }), -4, 1.4, -13));
  // pond water (opaque solid block, front face = flat teal cut) + downstream stream
  const pond = new THREE.Mesh(new THREE.BoxGeometry(56, -BED + WL, 24), [waterFace, waterFace, waterM, waterFace, waterFace, waterFace]); pond.position.set(-16, (BED + WL) / 2, 2); D.add(pond);
  const strm = new THREE.Mesh(new THREE.BoxGeometry(18, 2.5, 24), [waterFace, waterFace, waterM, waterFace, waterFace, waterFace]); strm.position.set(27, -8.25, 2); D.add(strm);
  // DAM: trapezoid cross-section (sticks + stones + mud layers drawn on the cut), extruded across the river
  const dam = new THREE.Group(); D.add(dam);
  const damShape = poly([[8, BED], [22, -9.5], [22, -8.6], [17.4, 0.6], [12.8, 0.6]]);
  const damCut = noiseCanvas(512, (c, S) => { c.drawImage(sticksC, 0, 0); const r = rng(9);
    for (let i = 0; i < 70; i++) { const v = 110 + r() * 60 | 0; c.fillStyle = `rgb(${v},${v - 4},${v - 12})`; c.beginPath(); c.ellipse(r() * S, S * 0.55 + r() * S * 0.45, 8 + r() * 14, 6 + r() * 10, r() * 3, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke(); }
    c.fillStyle = 'rgba(62,46,32,.92)'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= S; x += 16) c.lineTo(x, 70 + 20 * Math.sin(x * 0.05) + r() * 12); c.lineTo(S, 0); c.closePath(); c.fill(); });
  const damT = ctex(damCut, 1, 1);
  const damMesh = extrude(damShape, -10, FZ, [new THREE.MeshStandardMaterial({ map: damT, roughness: 0.85, bumpMap: damT, bumpScale: 2 }), sticksM]);
  { const g = damMesh.geometry, p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - 8) / 14 + p.getZ(i) * 0.03, (p.getY(i) - BED) / 14.6); uv.needsUpdate = true; }
  dam.add(damMesh);
  const r2 = rng(77), stick = (len, rad) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.1, len, 7), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.07 + r2() * 0.03, 0.45, 0.18 + r2() * 0.12), roughness: 0.85 })); m.castShadow = m.receiveShadow = true; return m; };
  for (let i = 0; i < 70; i++) { const s = stick(3 + r2() * 5, 0.12 + r2() * 0.12); const z = -9 + r2() * 22; s.position.set(13 + r2() * 4.6, 0.2 + r2() * 0.9, z); s.rotation.set(r2() * 0.4, r2() * 3, Math.PI / 2 + (r2() - 0.5) * 0.9); dam.add(s); }
  // LODGE: half dome of sticks around a vertical axis on the cut plane; front cap = cross-section with the dry chamber + the underwater tunnel
  const lodge = new THREE.Group(); D.add(lodge); const LX = -16, LR = 13, LT = 5;
  const prof = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI / 2; prof.push(new THREE.Vector2(Math.cos(a) * LR, BED + Math.sin(a) * (LT - BED))); }
  const dome = new THREE.Mesh(new THREE.LatheGeometry(prof, 48, Math.PI / 2, Math.PI), sticksM); dome.position.set(LX, 0, FZ); dome.castShadow = dome.receiveShadow = true;
  { const g = dome.geometry, p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, Math.atan2(p.getZ(i), p.getX(i)) * 1.6, p.getY(i) / 8); uv.needsUpdate = true; } lodge.add(dome);
  for (let i = 0; i < 90; i++) { const a = Math.PI / 2 + r2() * Math.PI, h = r2() * 0.95, rr = LR * Math.cos(h * Math.PI / 2), y = BED + Math.sin(h * Math.PI / 2) * (LT - BED); if (y < WL - 0.5) continue;
    const s = stick(3 + r2() * 4, 0.12 + r2() * 0.1); s.position.set(LX + Math.cos(a) * rr * 1.01, y, FZ - Math.abs(Math.sin(a)) * rr * 1.01); s.lookAt(LX, LT + 6, FZ); s.rotateX(Math.PI / 2 + (r2() - 0.5) * 0.6); s.rotateZ((r2() - 0.5) * 1.2); lodge.add(s); }
  const ex = (a) => [LX + LR * Math.cos(a), BED + (LT - BED) * Math.sin(a)], cx = (a) => [LX + 0.25 + 6.25 * Math.cos(a), -0.5 + 4 * Math.sin(a)];
  const cap = []; for (let i = 0; i <= 40; i++) cap.push(ex(0.266 + i / 40 * (Math.PI - 0.266)));
  cap.push([LX + LR, BED]); for (let i = 0; i <= 4; i++) cap.push(ex(i / 4 * 0.105));
  cap.push([-9.5, -0.5]); for (let i = 0; i <= 24; i++) cap.push(cx(i / 24 * Math.PI)); cap.push([-12, -0.5]);
  const capT = ctex(noiseCanvas(512, (c, S) => { c.drawImage(sticksC, 0, 0); c.fillStyle = 'rgba(70,52,36,.35)'; c.fillRect(0, 0, S, S); }), 1, 1);
  const capMesh = new THREE.Mesh(new THREE.ShapeGeometry(poly(cap)), new THREE.MeshStandardMaterial({ map: capT, roughness: 0.85, bumpMap: capT, bumpScale: 2 }));
  { const g = capMesh.geometry, p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 14, p.getY(i) / 14); uv.needsUpdate = true; }
  capMesh.position.z = FZ + 0.03; capMesh.receiveShadow = true; lodge.add(capMesh);
  const cham = []; for (let i = 0; i <= 24; i++) cham.push(cx(i / 24 * Math.PI)); const chamMesh = new THREE.Mesh(new THREE.ShapeGeometry(poly(cham)), new THREE.MeshStandardMaterial({ color: '#2a1d14', roughness: 0.95 }));
  chamMesh.position.z = FZ + 0.015; lodge.add(chamMesh);
  lodge.add(at(rbox(12, 0.3, 0.6, '#5a4630', 0.1, { map: mudT, rough: 0.9, coat: 0 }), LX + 0.25, -0.5, FZ + 0.2));   // chamber floor (dry ledge)
  // logo carved on a log end on top of the lodge (the in-animation logo)
  const logT = textTex((c, w, h) => { c.fillStyle = '#c9a77a'; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,80,40,.5)'; c.lineWidth = 6; for (let r = 30; r < w / 2; r += 34) { c.beginPath(); c.arc(w / 2, h / 2, r, 0, 7); c.stroke(); }
    drawLogo(c, w / 2, h / 2, w * 0.62, { ring: '#5a3417', core: '#3a2010', spark: '#5a3417' }); }, 256, 256);
  const log = new THREE.Group(); log.position.set(LX + 3.5, LT - 0.4, FZ - 3); log.rotation.set(0, -0.5, 0.2);
  const lc = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 6, 20), new THREE.MeshStandardMaterial({ color: '#5a3c22', roughness: 0.9, map: sticksT })); lc.rotation.z = Math.PI / 2; lc.castShadow = true; log.add(lc);
  const le = new THREE.Mesh(new THREE.CircleGeometry(0.9, 28), new THREE.MeshStandardMaterial({ map: logT, roughness: 0.8 })); le.position.x = 3.01; le.rotation.y = Math.PI / 2; log.add(le); lodge.add(log);
  // underwater food pile: branches stuck in the mud bed, shown on the cut plane
  const food = new THREE.Group(); D.add(food);
  for (let i = 0; i < 9; i++) { const s = stick(6 + r2() * 4, 0.25 + r2() * 0.12); s.position.set(-37 + i * 0.9 + r2(), BED + 3, FZ + 0.4); s.rotation.z = -0.6 + r2() * 0.9; food.add(s);
    const tw = stick(1.8, 0.08); tw.position.set(0, 1.5 + r2() * 2, 0); tw.rotation.z = 0.9; s.add(tw); }
  // winter ice: a white-blue slab on top of the pond
  const iceM = new THREE.MeshStandardMaterial({ color: '#cfe6f2', roughness: 0.35, emissive: '#9cc8dc', emissiveIntensity: 0.15 });
  const ice = new THREE.Mesh(new THREE.BoxGeometry(56, 1.1, 24), iceM); ice.position.set(-16, WL + 0.05, 2); ice.castShadow = ice.receiveShadow = true; D.add(ice);
  // speaker on the far bank (the famous experiment) + sticks piling on it
  const spk = new THREE.Group(); spk.position.set(28, 1.6, -12.5); D.add(spk);
  spk.add(at(rbox(2.6, 3.2, 2.2, '#1d1f26', 0.2), 0, 1.6, 0)); const cone = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), new THREE.MeshStandardMaterial({ color: '#33363f', roughness: 0.4 })); cone.position.set(0, 1.4, 1.12); spk.add(cone);
  const sl = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshStandardMaterial({ map: logoTex(), transparent: true })); sl.position.set(0, 2.75, 1.115); sl.scale.setScalar(0.9); spk.add(sl);
  const pile = []; for (let i = 0; i < 26; i++) { const s = stick(3 + r2() * 2.5, 0.1 + r2() * 0.08); const a = r2() * 6.28, h = r2(); s.position.set(Math.cos(a) * (1.8 - h), 0.3 + h * 3.6, Math.sin(a) * (1.6 - h)); s.rotation.set(r2() * 0.8, a, Math.PI / 2 * (0.6 + r2() * 0.5)); s.userData.k = i / 26; spk.add(s); pile.push(s); }
  // sound rings (cyan graphic)
  const ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#4FD6E8').multiplyScalar(2.2), transparent: true, depthWrite: false });
  const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 64), ringM.clone()); scene.add(m); return m; });
  // big dam (850 m) mini-map set, far away: a flat landscape + long curved dam line
  const MAP = new THREE.Group(); MAP.position.set(0, 0, -900); scene.add(MAP);
  const land = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: ctex(noiseCanvas(512, (c, S) => { c.fillStyle = '#3f5a2c'; c.fillRect(0, 0, S, S); const r = rng(3); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${r() > 0.5 ? '90,120,60' : '25,40,20'},.35)`; c.beginPath(); c.arc(r() * S, r() * S, 4 + r() * 20, 0, 7); c.fill(); } }), 3, 3), roughness: 0.95 }));
  land.rotation.x = -Math.PI / 2; land.receiveShadow = false; MAP.add(land);
  const lake = new THREE.Mesh(new THREE.CircleGeometry(55, 64), new THREE.MeshStandardMaterial({ color: '#123f4a', roughness: 0.3 })); lake.rotation.x = -Math.PI / 2; lake.position.set(-20, 1.5, 20); lake.scale.set(1.8, 1, 0.8); MAP.add(lake);
  const damCurve = new THREE.CatmullRomCurve3([[-160, 0], [-110, 45], [-50, 70], [20, 72], [80, 55], [130, 20]].map(([x, z]) => new THREE.Vector3(x, 1.2, z)));
  const bigDam = new THREE.Mesh(new THREE.TubeGeometry(damCurve, 120, 4.5, 8), new THREE.MeshStandardMaterial({ color: '#b07a48', roughness: 0.9, emissive: '#5a3a1a', emissiveIntensity: 0.4 })); bigDam.castShadow = true; MAP.add(bigDam);
  const P = new THREE.Vector3(), T = new THREE.Vector3(), cam = st.camera;
  const shot = (pos, tgt, fov = 28, far = 900, near = 0.2) => { cam.position.copy(pos); cam.lookAt(tgt); cam.fov = fov; cam.far = far; cam.near = near; cam.updateProjectionMatrix(); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  let LABEL = '';

  function frame(t) {
    rn.offset.set(t * 0.02, t * 0.012); LABEL = ''; MAP.visible = false; D.visible = true;
    ice.visible = false; food.visible = false; spk.visible = false; B2.root.visible = false; rings.forEach((r) => (r.visible = false));
    pile.forEach((s) => (s.visible = true)); B.pose({ t }); B2.pose({ t: t + 3 });
    const sh = (i) => t >= S0(i) - 0.15 && (i === SENT.length - 1 || t < S0(i + 1) - 0.15);
    const k = (i, a = 0, b = 1) => seg(t, lerp(S0(i), S1(i), a), lerp(S0(i), S1(i), b));
    st.aim(V(-6, -4, 2));
    if (t < S0(1) - 0.15) {                          // 0 hook: beaver on the dam crest gnawing a stick... then dives and is gone
      const u = k(0, 0.55, 0.9); B2.root.visible = false;
      B.root.position.set(lerp(15, 9, u), lerp(0.7, WL - 4, u * u), FZ - 3); B.root.rotation.set(0, Math.PI, 0);
      B.pose({ t, gnaw: 1 - seg(t, S0(0) + 1.3, S0(0) + 1.6), pitch: -0.9 * u, swim: u });
      shot(V(lerp(27, 25, k(0)), lerp(5, 4, k(0)), FZ + lerp(14, 11, k(0))), V(12.5, 1.2, FZ - 3), 34); LABEL = '';
    } else if (sh(1)) {                                // 1 wide: the dam holds back a deep pond
      LABEL = 'THE DAM';
      B.root.position.set(15.5, 0.75, FZ - 6); B.root.rotation.set(0, -Math.PI / 2, 0); B.pose({ t, push: 1 });
      shot(V(lerp(70, 58, k(1)), lerp(40, 30, k(1)), FZ + lerp(70, 60, k(1))), V(-6, -5, 0), 34);
    } else if (sh(2)) {                                // 2 cut-away: the door is underwater; beaver swims up the tunnel into the dry chamber
      LABEL = 'UNDERWATER DOOR'; const u = k(2, 0.05, 0.8);
      const path = [[2, -11], [-3.3, -10.5], [-7, -5], [-10.5, -1.5], [-13, 0.2]], f = u * (path.length - 1), i0 = Math.min(path.length - 2, Math.floor(f)), fr = f - i0;
      B.root.position.set(lerp(path[i0][0], path[i0 + 1][0], fr), lerp(path[i0][1], path[i0 + 1][1], fr), FZ + 1.6);
      const ang = Math.atan2(path[i0 + 1][1] - path[i0][1], path[i0 + 1][0] - path[i0][0]); B.root.rotation.set(0, 0, 0); B.root.rotation.y = Math.PI; B.pose({ t, swim: 1 - seg(u, 0.85, 1), pitch: -(ang - Math.PI) * (1 - seg(u, 0.85, 1)) });
      shot(V(lerp(-4, -8, k(2)), lerp(-2, -3, k(2)), FZ + lerp(84, 74, k(2))), V(-9, -5, FZ), 34);
    } else if (sh(3)) {                                // 3 winter: ice forms on top, the water below stays liquid to the bottom
      LABEL = 'NEVER FREEZES SOLID'; ice.visible = true; ice.scale.y = Math.max(0.01, k(3, 0, 0.3)); ice.position.y = WL + 0.05 + 0.55 * (ice.scale.y - 1);
      B.root.position.set(-15, -0.5, FZ + 1.6); B.root.rotation.set(0, 0, 0); B.pose({ t, nod: 0.1 });
      shot(V(lerp(-14, -18, k(3)), lerp(14, 8, k(3)), FZ + lerp(92, 84, k(3))), V(-18, -6, FZ), 34);
    } else if (sh(4)) {                                // 4 food pile under the ice: beaver swims down, takes a branch
      LABEL = 'WINTER FOOD'; ice.visible = true; food.visible = true; const u = k(4, 0.1, 0.9);
      B.root.position.set(lerp(-8, -29, u), lerp(-9, -9.5, u) + 0.6 * Math.sin(t * 2), FZ + 1.8); B.root.rotation.set(0, Math.PI, 0); B.pose({ t, swim: 1, gnaw: seg(u, 0.85, 1) });
      shot(V(lerp(-20, -26, k(4)), lerp(-4, -6, k(4)), FZ + lerp(62, 56, k(4))), V(-26, -7, FZ), 34);
    } else if (sh(5)) {                                // 5 how do they know? close on the beaver listening at the dam (sound rings from a leak)
      LABEL = ''; B.root.position.set(15, 1.1, FZ - 4.5); B.root.rotation.set(0, Math.PI * 0.75, 0); B.pose({ t, look: 0.4 * Math.sin(t * 2), nod: -0.1 });
      rings.forEach((r, i) => { const ph = ((t * 0.8 + i / 3) % 1); r.visible = true; r.position.set(21, 4.5, FZ - 5); r.scale.setScalar(0.6 + ph * 2.6); r.material.opacity = 1 - ph; r.rotation.set(0, 0.9, 0); });
      shot(V(lerp(30, 27, k(5)), lerp(7, 5, k(5)), FZ + lerp(30, 24, k(5))), V(17, 1, FZ - 4), 34);
    } else if (sh(6)) {                                // 6 the speaker experiment: sticks pile up on it
      LABEL = 'THE SPEAKER TEST'; spk.visible = true; const u = k(6, 0.1, 0.95);
      pile.forEach((s) => (s.visible = s.userData.k < u));
      rings.forEach((r, i) => { const ph = ((t * 0.9 + i / 3) % 1); r.visible = u < 0.7; r.position.set(28, 3, -11.3); r.scale.setScalar(1 + ph * 5); r.material.opacity = (1 - ph) * (1 - seg(u, 0.5, 0.7)); r.rotation.set(0, 0, 0); });
      B.root.position.set(24.5, 1.7, -11.2); B.root.rotation.set(0, 0.2, 0); B.pose({ t, push: 1, walk: 0.3, phase: t * 5 });
      shot(V(lerp(14, 16, k(6)), lerp(11, 9, k(6)), lerp(20, 16, k(6))), V(26, 2.6, -12), 34);
    } else if (sh(7)) {                                // 7 build order on the dam cut: sticks, stones, mud packed by paws
      LABEL = ['STICKS', 'STONES', 'MUD'][Math.min(2, Math.floor(k(7, 0, 1) * 3))];
      B.root.position.set(15.2, 0.75, FZ - 1.5); B.root.rotation.set(0, -Math.PI / 2 + 0.3, 0); B.pose({ t, push: 1, nod: 0.25 });
      shot(V(lerp(30, 26, k(7)), lerp(-1, 1, k(7)), FZ + lerp(56, 50, k(7))), V(15, -5, FZ - 1), 34);
    } else if (sh(8)) {                                // 8 teeth close-up: orange = iron
      LABEL = 'IRON = HARDER'; B.root.position.set(0, 1.65, -12.5); B.root.rotation.set(0, -0.35, 0); B.pose({ t, gnaw: 0.3 + 0.3 * Math.sin(t * 3), glow: 0.6 * k(8, 0.1, 0.3) });
      shot(V(lerp(10, 8.5, k(8)), lerp(4.2, 3.9, k(8)), lerp(-4, -5.2, k(8))), V(3.9, 3.2, -11.2), 30);
    } else if (sh(9)) {                                // 9 the biggest dam: pull up over a landscape with an 850 m dam line
      LABEL = '850 METERS'; D.visible = false; B.root.visible = false; MAP.visible = true; const u = k(9);
      shot(V(-10, lerp(520, 900, u), -900 + lerp(160, 90, u)), V(-10, 0, -900 + 30), 34, 2500, 20);
    } else {                                           // 10 question: beaver on top of its lodge, logo log beside
      B.root.position.set(-15, LT - 0.6, FZ - 4); B.root.rotation.set(0, 0.6, 0); B.pose({ t, look: 0.25 * Math.sin(t * 1.5), nod: -0.1 });
      shot(V(lerp(0, -4, seg(t, S0(10), DURATION)), lerp(13, 11, seg(t, S0(10), DURATION)), FZ + 30), V(-13, LT, FZ - 4), 34);
    }
    B.root.visible = !MAP.visible; if (MAP.visible) st.aim(V(0, 0, -900)); else st.aim(V(B.root.position.x, 0, B.root.position.z - 2));
    st.render();
  }
  function captions(ctx, t) {
    if (LABEL) { ctx.save(); ctx.font = `900 ${W * 0.05}px Inter, Arial Black`; const tw = ctx.measureText(LABEL).width, x = W / 2, y = H * 0.12, ph = W * 0.085;
      ctx.fillStyle = '#FFB547'; ctx.beginPath(); ctx.roundRect(x - tw / 2 - W * 0.04, y - ph / 2, tw + W * 0.08, ph, ph / 2); ctx.fill();
      ctx.fillStyle = '#0E1630'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(LABEL, x, y + 2); ctx.restore(); }
    // one-word captions: big bold uppercase, black outline, keyword in amber
    let cur = null; for (let i = 0; i < WORDS.length; i++) { const w = WORDS[i], n = WORDS[i + 1], end = n ? Math.min(n.s, w.e + 0.35) : w.e + 0.4; if (t >= w.s && t < end) { cur = w; break; } }
    if (!cur) return; const word = cur.w.replace(/^[^\w']+|[^\w'!?]+$/g, '').toUpperCase(); if (!word) return;
    const HOT = ['DISAPPEAR', 'UNDERWATER', 'FREEZES', 'DINNER', 'SOUND', 'SPEAKER', 'ORANGE', 'IRON', 'SPACE', 'YOU', 'MUD', 'STONES', 'STICKS'];
    const hot = HOT.includes(word), size = W * (hot ? 0.115 : 0.1), kk = backOut((t - cur.s) / 0.12), s = 0.72 + 0.28 * kk;
    ctx.save(); ctx.translate(W / 2, H * 0.72); ctx.rotate(hot ? -0.04 : 0); ctx.scale(s, s); let sz = size; ctx.font = `900 ${sz}px Inter, Arial Black`; const tw = ctx.measureText(word).width; if (tw > W * 0.88) { sz *= W * 0.88 / tw; ctx.font = `900 ${sz}px Inter, Arial Black`; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = sz * 0.22; ctx.strokeStyle = '#000'; ctx.strokeText(word, 0, 0);
    ctx.fillStyle = hot ? '#FFB547' : '#ffffff'; ctx.fillText(word, 0, 0); ctx.restore();
  }
  return { frame, captions };
}
