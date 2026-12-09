// Village lab 1 — "Wild Breath" (Zelda: Breath of the Wild-like art direction, original designs).
// PROCESS: real-time 3D. Soft 2-tone cel shading (wide smooth terminator, cool bright shadows), painterly brush noise baked into every
// surface in world space (shingles, thatch, stone, wood grain), strong rim light on silhouettes, wind-blown instanced grass,
// heavy blue aerial haze, soft bloom, faint outlines only on near objects. Character: slender anime teen (~5.8 heads), big painted eyes,
// chunky toon hair clumps, smooth relaxed walk with hair/scarf follow-through. page.html?ep=vil_botw.js
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rnd, smooth, tag } from './vil_common.js';
export const FPS = 30, DURATION = 4;
const C = (h) => new THREE.Color(h);
const U = { time: { value: 0 } };

// ---------- material: toon + painterly brush + rim ----------
function gradTex() { const n = 256, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const x = i / (n - 1), v = Math.min(1, 0.34 + 0.6 * smooth(0.47, 0.56, x) + 0.06 * smooth(0.7, 1, x)); d.set([v * 255, v * 255, v * 255, 255], i * 4); } const t = new THREE.DataTexture(d, n, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
const GT = gradTex(), cache = new Map();
const NOISE = `
  float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fbm(vec3 p){ return vn(p) * .5 + vn(p * 2.03) * .3 + vn(p * 4.1) * .2; }
  float brush(vec3 p, int pat){
    float b = 0.93 + 0.13 * (fbm(p * 1.7) - .5) * 2. * .5 + 0.07 * (vn(p * vec3(9., 2.5, 9.)) - .5);
    if (pat == 1) { float row = fract(p.y * 5.5); float col = fract((p.x + p.z) * 3.2 + floor(p.y * 5.5) * .5);
      b *= 0.9 + 0.1 * smoothstep(0., .18, row) - 0.08 * smoothstep(.9, 1., col) * smoothstep(.15, .3, row) + 0.06 * (h3(floor(vec3(p.y * 5.5, (p.x + p.z) * 3.2, 0.))) - .5); }
    else if (pat == 2) { b *= 0.88 + 0.16 * vn(p * vec3(26., 1.4, 26.)) + 0.05 * vn(p * 40.); b *= 0.92 + 0.08 * smoothstep(.0, .25, fract(p.y * 2.2)); }
    else if (pat == 3) { vec3 q = p * vec3(2.2, 3.4, 2.2); vec3 i = floor(q + vec3(floor(q.y) * .5, 0., floor(q.y) * .5)); vec3 f = fract(q + vec3(floor(q.y) * .5, 0., floor(q.y) * .5));
      float m = min(min(f.x, 1. - f.x) + min(f.z, 1. - f.z) * 0., min(f.y, 1. - f.y)); float m2 = min(min(f.x, 1. - f.x), min(f.z, 1. - f.z)); float mm = min(m, max(m2, step(0.98, 1.)));
      b *= 0.86 + 0.14 * smoothstep(0.02, 0.09, min(min(f.y, 1. - f.y), max(min(f.x, 1. - f.x), min(f.z, 1. - f.z)))) + 0.08 * (h3(i) - .5); }
    else if (pat == 5) { b *= 0.86 + 0.2 * fbm(p * .45) + 0.06 * (vn(p * 7.) - .5) - 0.07 * smoothstep(.55, .7, vn(p * vec3(1.2, 1., .15) + 3.)); }
    else if (pat == 4) { b *= 0.9 + 0.1 * vn(p * vec3(1.5, 30., 1.5)) + 0.04 * vn(p * 60.); }
    return b; }`;
function TM(hex, o = {}) {
  const key = hex + JSON.stringify(o); if (cache.has(key)) return cache.get(key);
  const m = new THREE.MeshToonMaterial({ color: C(hex), gradientMap: GT, side: o.side || THREE.FrontSide, map: o.map || null, transparent: !!o.transparent, alphaTest: o.alphaTest || 0 });
  const pat = o.pat || 0, rim = o.rim ?? 0.35, wind = !!o.wind, shade = o.shade ?? 1;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uT = U.time;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;\nvarying vec3 vWP;').replace('#include <begin_vertex>', `#include <begin_vertex>
      ${wind ? `{ vec4 ip = vec4(0.,0.,0.,1.);
        #ifdef USE_INSTANCING
        ip = instanceMatrix * ip;
        #endif
        vec3 wp0 = (modelMatrix * ip).xyz; float k = position.y * position.y * 9.; transformed.x += k * (0.35 * sin(uT * 2.3 + wp0.x * .7 + wp0.z * .9) + 0.18 * sin(uT * 4.7 + wp0.z * 1.9)); transformed.z += k * 0.12 * sin(uT * 1.9 + wp0.x * 1.3); }` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 wpp = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
        wpp = instanceMatrix * wpp;
        #endif
        vWP = (modelMatrix * wpp).xyz; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>\n diffuseColor.rgb *= brush(vWP, ${pat});`)
      .replace('#include <opaque_fragment>', `{ float fr = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.); float lit = clamp(dot(normal, directionalLights[0].direction) * .5 + .7, 0., 1.);
          outgoingLight += vec3(1., .96, .86) * pow(fr, 3.2) * ${rim.toFixed(3)} * lit; outgoingLight *= ${shade.toFixed(3)}; }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => key; cache.set(key, m); return m;
}
function mesh(geo, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; return o; }
const ad = (p, o) => (p.add(o), o);
const SPH = new THREE.SphereGeometry(1, 36, 24), CAP = (r, l, s = 20) => new THREE.CapsuleGeometry(r, l, 6, s);
const RB = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r);

// ---------- face texture (painted anime eyes) ----------
function faceTex(skin) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d');
  g.fillStyle = skin; g.fillRect(0, 0, 1024, 512);
  const cx = 256, ey = 268; // front of the sphere is u=0.25
  for (const s of [-1, 1]) {
    const x = cx + s * 46;
    // eye white
    g.fillStyle = '#fbf7f2'; g.beginPath(); g.ellipse(x, ey, 24, 21, 0, 0, Math.PI * 2); g.fill();
    // iris: deep blue-teal gradient, big
    const gr = g.createLinearGradient(x, ey - 22, x, ey + 22); gr.addColorStop(0, '#173a5e'); gr.addColorStop(0.55, '#2f78a8'); gr.addColorStop(1, '#7cc6d8');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x + s * -3, ey + 1, 15, 19, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0c1a2a'; g.beginPath(); g.ellipse(x + s * -3, ey + 1, 7, 10, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x + s * -3 - 5, ey - 7, 5, 6, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(x + s * -3 + 6, ey + 9, 2.4, 0, Math.PI * 2); g.fill();
    // upper lash line: thick dark, flicks outward
    g.strokeStyle = '#2a1c16'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s * 24, ey - 2); g.quadraticCurveTo(x, ey - 27, x + s * 25, ey - 9); g.lineTo(x + s * 30, ey - 14); g.stroke();
    g.lineWidth = 2; g.beginPath(); g.moveTo(x - s * 16, ey + 19); g.quadraticCurveTo(x, ey + 23, x + s * 18, ey + 16); g.stroke();
    // brow (thin, a bit lifted)
    g.strokeStyle = '#b48a3c'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - s * 20, ey - 40); g.quadraticCurveTo(x, ey - 50, x + s * 26, ey - 42); g.stroke();
    // blush
    const bl = g.createRadialGradient(x + s * 14, ey + 42, 2, x + s * 14, ey + 42, 26); bl.addColorStop(0, 'rgba(240,130,110,0.35)'); bl.addColorStop(1, 'rgba(240,130,110,0)'); g.fillStyle = bl; g.fillRect(x - 40, ey + 10, 100, 70);
  }
  // nose hint + mouth
  g.strokeStyle = 'rgba(160,90,60,0.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 3, ey + 30); g.lineTo(cx - 2, ey + 42); g.stroke();
  g.strokeStyle = '#8a3c2c'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(cx - 13, ey + 66); g.quadraticCurveTo(cx + 2, ey + 74, cx + 15, ey + 63); g.stroke();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------- the boy (original design: teal traveler tunic, cream shirt, red scarf, satchel) ----------
const PAL = { skin: '#f3cfae', hair: '#f0c75e', hair2: '#d9a43e', tunic: '#2f7f86', trim: '#e9d9a8', shirt: '#efe6d0', pants: '#5a4a3c', boot: '#7a5134', belt: '#5c3b24', scarf: '#c94a36', bag: '#a77a4a' };
function boy() {
  const R = {}; const root = new THREE.Group(); R.root = root;
  const pel = new THREE.Group(); pel.position.y = 0.8; root.add(pel); R.pel = pel;
  const chest = new THREE.Group(); chest.position.y = 0.06; pel.add(chest); R.chest = chest;
  // tunic (lathe, flattened front-back) with trim band at the hem
  const prof = [[0.0, -0.2], [0.185, -0.2], [0.17, -0.1], [0.138, 0.02], [0.15, 0.18], [0.172, 0.3], [0.165, 0.37], [0.12, 0.43], [0.06, 0.46], [0, 0.465]].map(([r, y]) => new THREE.Vector2(r, y));
  const tun = mesh(new THREE.LatheGeometry(prof, 40), TM(PAL.tunic, { rim: 0.45 }), 0, 0, 0, 1, 1, 0.72); chest.add(tun);
  chest.add(mesh(new THREE.CylinderGeometry(0.177, 0.178, 0.035, 40, 1, true), TM(PAL.trim, { side: THREE.DoubleSide }), 0, -0.185, 0, 1, 1, 0.72));
  ad(chest, mesh(new THREE.TorusGeometry(0.152, 0.022, 10, 40), TM(PAL.belt), 0, 0.02, 0, 1, 0.72, 1)).rotation.x = Math.PI / 2;
  chest.children[chest.children.length - 1].scale.set(1, 0.72, 1);
  chest.add(mesh(RB(0.05, 0.04, 0.02, 0.008), TM('#d6b35a'), 0, 0.02, 0.112));
  // satchel strap + bag
  const strap = mesh(new THREE.TorusGeometry(0.2, 0.013, 8, 48), TM(PAL.belt), 0, 0.2, 0, 1, 1, 0.78); strap.rotation.set(0, 0, 0.75); strap.scale.set(1, 1.15, 0.6); chest.add(strap);
  chest.add(mesh(RB(0.13, 0.11, 0.06, 0.02), TM(PAL.bag, { pat: 4 }), 0.17, -0.1, 0.02));
  // shirt collar + neck
  chest.add(mesh(CAP(0.045, 0.04), TM(PAL.skin, { rim: 0.1 }), 0, 0.47, 0));
  // scarf: ring + two tails (tails animated)
  const sc = mesh(new THREE.TorusGeometry(0.075, 0.035, 12, 32), TM(PAL.scarf, { rim: 0.5 }), 0, 0.45, 0, 1, 1, 1); sc.rotation.x = Math.PI / 2 - 0.15; chest.add(sc);
  R.tails = []; for (const s of [-1, 1]) { const tg = new THREE.Group(); tg.position.set(s * 0.035, 0.43, -0.07); const tl = mesh(CAP(0.03, 0.16), TM(PAL.scarf), 0, -0.1, 0, 1, 1, 0.45); tg.add(tl); chest.add(tg); R.tails.push(tg); }
  // head
  const neck = new THREE.Group(); neck.position.y = 0.465; neck.scale.setScalar(1.14); chest.add(neck); R.neck = neck;
  const hg = new THREE.SphereGeometry(1, 64, 48); const hp = hg.attributes.position;
  for (let i = 0; i < hp.count; i++) { let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i); if (y < 0) { const k = Math.pow(-y, 1.6); x *= 1 - 0.3 * k; z *= 1 - 0.12 * k; y *= 1 + 0.08 * k; } if (z > 0) z *= 1 - 0.08 * smooth(-0.2, 0.6, y); hp.setXYZ(i, x, y, z); }
  hg.computeVertexNormals();
  const head = mesh(hg, TM('#ffffff', { map: faceTex(PAL.skin), rim: 0.12 }), 0, 0.15, 0.005, 0.112, 0.135, 0.118); head.rotation.y = 0; neck.add(head);
  for (const s of [-1, 1]) neck.add(mesh(SPH, TM(PAL.skin), s * 0.108, 0.14, -0.005, 0.02, 0.034, 0.02));
  // hair: a cap tipped back + teardrop clumps that hug the skull and hang down (BotW-like chunky toon hair)
  const HM = TM(PAL.hair, { rim: 0.55 }), HM2 = TM(PAL.hair2, { rim: 0.45 });
  const HR = new THREE.Group(); HR.position.set(0, 0.155, -0.004); HR.scale.set(0.121, 0.143, 0.126); neck.add(HR);
  const cap = mesh(new THREE.SphereGeometry(1.06, 48, 32, 0, Math.PI * 2, 0, 1.78), HM); cap.rotation.x = -0.5; HR.add(cap);
  const TD = new THREE.LatheGeometry([[0, 0.05], [0.33, -0.04], [0.42, -0.24], [0.32, -0.55], [0.13, -0.85], [0, -1]].map(([x, y]) => new THREE.Vector2(x, y)), 18);
  R.bangs = [];
  const petal = (az, el, len, wid, tilt, m = HM, swing = 0) => { const g = new THREE.Group(); g.rotation.order = 'YXZ'; g.rotation.set(-el, az, 0); HR.add(g);
    const p = mesh(TD, m, 0, 0, 1.0, wid, len, wid * 0.42); p.rotation.x = -tilt; g.add(p); if (swing) { p.userData.x0 = p.rotation.x; R.bangs.push(p); } return p; };
  [[-0.42, 0.62, 0.55, 0.42, 0.25], [-0.16, 0.66, 0.62, 0.45, 0.2], [0.12, 0.66, 0.6, 0.44, 0.22], [0.38, 0.62, 0.52, 0.4, 0.28], [-0.02, 0.72, 0.42, 0.36, 0.12]].forEach(([az, el, l, w, t], i) => petal(az, el, l, w, t, i % 2 ? HM2 : HM, 1));
  for (const s of [-1, 1]) { petal(s * 0.95, 0.35, 0.7, 0.45, 0.18, HM, 1); petal(s * 1.3, 0.25, 0.62, 0.42, 0.2, HM2); petal(s * 0.7, 0.5, 0.5, 0.4, 0.3, HM2); }
  for (let k = 0; k < 7; k++) { const az = Math.PI + (k - 3) * 0.32; petal(az, 0.05 + (k % 2) * 0.12, 0.55 + (k % 3) * 0.1, 0.46, 0.35, k % 2 ? HM : HM2); }
  for (let k = 0; k < 6; k++) { const az = (k / 6) * Math.PI * 2 + 0.3; petal(az, 0.9, 0.45, 0.42, 0.55, k % 2 ? HM2 : HM); }
  { const g = new THREE.Group(); g.position.set(0.05, 1.02, 0.15); g.rotation.set(-0.6, 0, -0.4); HR.add(g); g.add(mesh(TD, HM, 0, 0, 0, 0.22, -0.4, 0.12)); }
  // arms: shoulder -> upper (shirt sleeve rolled) -> forearm (skin) -> hand
  R.arm = []; for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.19, 0.38, 0); chest.add(sh);
    sh.add(mesh(SPH, TM(PAL.tunic, { rim: 0.3 }), 0, -0.03, 0, 0.047, 0.052, 0.047)); sh.add(mesh(CAP(0.045, 0.17), TM(PAL.shirt, { rim: 0.4 }), 0, -0.12, 0));
    const el = new THREE.Group(); el.position.y = -0.25; sh.add(el); ad(el, mesh(new THREE.TorusGeometry(0.045, 0.018, 8, 20), TM(PAL.shirt), 0, 0.01, 0)).rotation.x = Math.PI / 2;
    el.add(mesh(CAP(0.037, 0.16), TM(PAL.skin, { rim: 0.15 }), 0, -0.11, 0)); el.add(mesh(CAP(0.038, 0.05), TM(PAL.boot), 0, -0.13, 0, 1.05, 1, 1.05));
    const hand = mesh(SPH, TM(PAL.skin), 0, -0.235, 0.005, 0.04, 0.05, 0.03); el.add(hand); const th = mesh(CAP(0.013, 0.03), TM(PAL.skin), s * -0.025, -0.22, 0.02); th.rotation.z = s * 0.5; el.add(th);
    R.arm.push({ sh, el });
  }
  // legs: hip -> thigh -> knee -> shin -> boot (with wraps)
  R.leg = []; for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * 0.085, -0.02, 0); pel.add(hip);
    hip.add(mesh(CAP(0.062, 0.26), TM(PAL.pants, { rim: 0.4 }), 0, -0.18, 0));
    const kn = new THREE.Group(); kn.position.y = -0.37; hip.add(kn);
    kn.add(mesh(CAP(0.052, 0.14), TM(PAL.pants), 0, -0.07, 0));
    kn.add(mesh(new THREE.CylinderGeometry(0.058, 0.055, 0.22, 20), TM(PAL.boot, { pat: 4, rim: 0.4 }), 0, -0.24, 0));
    for (let w = 0; w < 3; w++) { const r = mesh(new THREE.TorusGeometry(0.058, 0.008, 6, 24), TM('#e3d3ac'), 0, -0.17 - w * 0.05, 0); r.rotation.x = Math.PI / 2 + 0.25; kn.add(r); }
    const ft = mesh(SPH, TM(PAL.boot, { rim: 0.4 }), 0, -0.345, 0.045, 0.062, 0.048, 0.11); kn.add(ft);
    R.leg.push({ hip, kn });
  }
  root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return R;
}
function walk(R, t) {
  const ph = t * Math.PI * 2 * 0.95, sw = Math.sin(ph), cw = Math.cos(ph);
  R.pel.position.y = 0.8 + 0.022 * Math.cos(ph * 2) - 0.012; R.pel.rotation.y = 0.07 * sw; R.pel.rotation.z = 0.025 * Math.cos(ph);
  R.chest.rotation.y = -0.13 * sw; R.chest.rotation.x = 0.06; R.neck.rotation.y = 0.06 * sw + 0.08 * Math.sin(t * 0.9); R.neck.rotation.x = -0.05 + 0.02 * Math.cos(ph * 2);
  R.leg.forEach(({ hip, kn }, i) => { const p = i ? ph + Math.PI : ph; const s = Math.sin(p); hip.rotation.x = -0.42 * s; kn.rotation.x = 0.1 + 0.62 * Math.max(0, Math.sin(p - 1.2)) ** 1.3; });
  R.arm.forEach(({ sh, el }, i) => { const p = i ? ph : ph + Math.PI; sh.rotation.x = -0.34 * Math.sin(p); sh.rotation.z = (i ? 1 : -1) * 0.12; el.rotation.x = -0.25 - 0.22 * Math.max(0, -Math.sin(p)); });
  R.tails.forEach((tg, i) => { tg.rotation.x = 0.55 + 0.15 * Math.sin(ph * 2 - 1 + i) + 0.08 * Math.sin(t * 5.3 + i); tg.rotation.z = (i ? 1 : -1) * 0.15 + 0.1 * sw; });
  R.bangs.forEach((b, i) => { b.rotation.x = b.userData.x0 - 0.06 * Math.sin(ph * 2 - 0.8 + i) - 0.03; });
}

// ---------- village ----------
function gable(w, d, h, over, col, pat) { // two roof slabs + triangular gable walls
  const g = new THREE.Group(), half = w / 2 + over, slope = Math.hypot(half, h), ang = Math.atan2(h, half);
  for (const s of [-1, 1]) { const sl = mesh(RB(slope + 0.05, 0.12, d + over * 2, 0.04), TM(col, { pat, rim: 0.25 }), s * half / 2, h / 2, 0); sl.rotation.z = -s * ang; g.add(sl); }
  ad(g, mesh(new THREE.CylinderGeometry(0.07, 0.07, d + over * 2 + 0.1, 12), TM('#6b4a30', { pat: 4 }), 0, h + 0.05, 0)).rotation.x = Math.PI / 2;
  return g;
}
function triWall(w, h, d, col, pat) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return mesh(g, TM(col, { pat })); }
function archDoor(w, h, col) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0); return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, curveSegments: 20 }); }
function windowAt(G, x, y, z, ry, r, flowers) {
  const w = new THREE.Group(); w.position.set(x, y, z); w.rotation.y = ry; G.add(w);
  w.add(mesh(RB(0.62, 0.72, 0.06, 0.02), TM('#6b4a30', { pat: 4 }), 0, 0, 0)); w.add(mesh(RB(0.5, 0.6, 0.05, 0.015), TM('#2b3a4a', { shade: 0.9 }), 0, 0, 0.02));
  w.add(mesh(RB(0.04, 0.6, 0.06), TM('#6b4a30'), 0, 0, 0.04)); w.add(mesh(RB(0.5, 0.04, 0.06), TM('#6b4a30'), 0, 0.05, 0.04));
  for (const s of [-1, 1]) { const sh = mesh(RB(0.28, 0.66, 0.04, 0.015), TM(r() < 0.5 ? '#3f7aa0' : '#7a9a4a', { pat: 4 }), s * 0.47, 0, 0.05); sh.rotation.y = s * 0.35; w.add(sh); }
  if (flowers) { w.add(mesh(RB(0.7, 0.14, 0.18, 0.03), TM('#8a5a3a', { pat: 4 }), 0, -0.42, 0.1)); for (let k = 0; k < 9; k++) w.add(mesh(SPH, TM(['#ffffff', '#f2c84a', '#e86a8a', '#e8873a'][k % 4]), -0.3 + k * 0.075, -0.31 + r() * 0.04, 0.12 + (r() - 0.5) * 0.08, 0.04)); for (let k = 0; k < 6; k++) w.add(mesh(SPH, TM('#4f8a3a'), -0.28 + k * 0.11, -0.34, 0.08, 0.05)); }
}
function house(scene, x, z, side, kind, r) {
  const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; scene.add(G); // local +z faces the street
  const K = kind;
  const w = K.w, d = K.d, h = K.h;
  G.add(mesh(RB(w + 0.12, 0.55, d + 0.12, 0.06), TM('#9a968c', { pat: 3 }), 0, 0.27, 0)); // stone base
  G.add(mesh(RB(w, h - 0.5, d, 0.05), TM(K.wall, { rim: 0.2 }), 0, 0.5 + (h - 0.5) / 2, 0));
  // timber frame: corner posts, mid band, braces
  const TW = TM('#6b4a30', { pat: 4 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) G.add(mesh(RB(0.14, h - 0.5, 0.14, 0.03), TW, sx * w / 2, 0.5 + (h - 0.5) / 2, sz * d / 2));
  if (K.band) { G.add(mesh(RB(w + 0.06, 0.12, 0.08, 0.02), TW, 0, K.band, d / 2 + 0.02)); for (const sx of [-1, 1]) { const b = mesh(RB(0.1, 1.2, 0.06, 0.02), TW, sx * w * 0.3, K.band + 0.55, d / 2 + 0.02); b.rotation.z = sx * 0.6; G.add(b); } }
  // roof
  if (K.roof === 'thatch') {
    const s = new THREE.Shape(), hw = w / 2 + 0.45, rh = K.rh; s.moveTo(-hw, 0); s.quadraticCurveTo(-hw * 0.7, rh * 1.0, 0, rh); s.quadraticCurveTo(hw * 0.7, rh * 1.0, hw, 0); s.quadraticCurveTo(0, rh * 0.55, -hw, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: d + 0.7, bevelEnabled: true, bevelSize: 0.18, bevelThickness: 0.25, bevelSegments: 6, curveSegments: 24 }); geo.translate(0, 0, -(d + 0.7) / 2);
    ad(G, mesh(geo, TM(K.roofCol, { pat: 2, rim: 0.3 }), 0, h - 0.1, 0)); ad(G, triWall(w, rh * 0.62, d - 0.02, K.wall, 0)).position.y = h;
  } else {
    ad(G, triWall(w, K.rh, d - 0.04, K.wall, 0)).position.y = h; const rf = gable(w, d, K.rh, 0.35, K.roofCol, 1); rf.position.y = h - 0.02; G.add(rf);
    for (const sz of [-1, 1]) { const tb = mesh(RB(0.1, K.rh * 1.2, 0.06, 0.02), TW, 0, h + K.rh * 0.5, sz * (d / 2 - 0.01)); G.add(tb); }
  }
  if (K.chim) G.add(mesh(RB(0.42, 1.4, 0.42, 0.05), TM('#a09a8e', { pat: 3 }), w * 0.28, h + K.rh * 0.6, -d * 0.15));
  // door + windows on the street side
  const dx = K.door ?? -w * 0.22; const dr = mesh(archDoor(0.85, 1.55, '#7a5134'), TM('#7a5134', { pat: 4 }), dx, 0.5, d / 2 - 0.02); G.add(dr);
  G.add(mesh(RB(1.05, 0.12, 0.3, 0.03), TM('#8a8478', { pat: 3 }), dx, 0.47, d / 2 + 0.12));
  G.add(mesh(SPH, TM('#d6b35a'), dx + 0.27, 1.25, d / 2 + 0.07, 0.035));
  windowAt(G, dx + 1.25, 1.55, d / 2 + 0.03, 0, r, true);
  if (h > 3.6) { windowAt(G, -0.6, h - 0.9, d / 2 + 0.03, 0, r, r() < 0.6); windowAt(G, 0.75, h - 0.9, d / 2 + 0.03, 0, r, false); }
  if (K.sign) { const arm = mesh(CAP(0.03, 0.7), TW, dx - 0.4, 2.35, d / 2 + 0.35); arm.rotation.x = Math.PI / 2; G.add(arm); const sg = mesh(RB(0.5, 0.36, 0.05, 0.03), TM(K.sign, { pat: 4 }), dx - 0.4, 2.0, d / 2 + 0.6); sg.rotation.y = Math.PI / 2; G.add(sg); G.userData.sign = sg; }
  if (K.awning) { const aw = new THREE.Group(); aw.position.set(dx + 1.25, 2.3, d / 2 + 0.45); G.add(aw); for (let k = 0; k < 6; k++) { const st = mesh(RB(0.24, 0.04, 0.9, 0.015), TM(k % 2 ? '#f4ecd6' : K.awning), -0.6 + k * 0.24, 0, 0); st.rotation.x = 0.35; aw.add(st); } }
  // props in front
  if (r() < 0.7) { const bx = dx + (r() < 0.5 ? 1.0 : -0.9), bz = d / 2 + 0.6; ad(G, mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.6, 20), TM('#8a5a36', { pat: 4 }), bx, 0.3, bz)); for (const yy of [0.12, 0.48]) ad(G, mesh(new THREE.TorusGeometry(0.24, 0.018, 6, 24), TM('#3a3a40'), bx, yy, bz)).rotation.x = Math.PI / 2; }
  if (r() < 0.6) { const cx = dx - 1.0, cz = d / 2 + 0.5; G.add(mesh(RB(0.45, 0.4, 0.45, 0.03), TM('#a6804e', { pat: 4 }), cx, 0.2, cz)); G.add(mesh(RB(0.35, 0.3, 0.35, 0.03), TM('#b48e5a', { pat: 4 }), cx + 0.08, 0.55, cz, 1)); }
  if (r() < 0.8) for (let k = 0; k < 4; k++) G.add(mesh(SPH, TM(k % 2 ? '#5f9a3e' : '#7db24a'), -w / 2 + 0.3 + k * 0.35, 0.3, d / 2 + 0.25, 0.28, 0.32, 0.24));
  return G;
}
function tree(scene, x, z, s, r, cols) {
  const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); scene.add(t);
  const tr = mesh(new THREE.CylinderGeometry(0.12, 0.24, 2.2, 14), TM('#6e5236', { pat: 4 }), 0, 1.1, 0); tr.rotation.z = (r() - 0.5) * 0.12; t.add(tr);
  for (let k = 0; k < 9; k++) { const a = r() * 6.28, rad = k ? 0.6 + r() * 0.4 : 0; t.add(mesh(SPH, TM(cols[k % cols.length], { rim: 0.5 }), Math.cos(a) * rad, 2.4 + (k ? r() * 0.9 : 0.9), Math.sin(a) * rad, 0.75 + r() * 0.3)); }
}
function village(scene) {
  const r = rnd(11);
  // ground: grass everywhere, a dirt street, flagstones in the middle
  const gr = mesh(new THREE.PlaneGeometry(400, 400), TM('#6f9f44', { rim: 0 }), 0, 0, 0); gr.rotation.x = -Math.PI / 2; gr.castShadow = false; scene.add(gr);
  const st = mesh(new THREE.PlaneGeometry(5.2, 70), TM('#d8bf8e', { rim: 0, pat: 5 }), 0, 0.01, -25); st.rotation.x = -Math.PI / 2; st.castShadow = false; scene.add(st);
  for (let k = 0; k < 120; k++) { const z = 8 - k * 0.45 - r() * 0.2, x = (r() - 0.5) * 3.4; scene.add(mesh(RB(0.36 + r() * 0.2, 0.06, 0.26 + r() * 0.12, 0.03), TM('#d9ccad', { pat: 0, rim: 0 }), x, 0.015, z, 1)); }
  for (const s of [-1, 1]) for (let k = 0; k < 70; k++) { const z = 8 - k; scene.add(mesh(SPH, TM('#a8a296', { rim: 0.1 }), s * (2.65 + r() * 0.1), 0.04, z, 0.32, 0.1, 0.42)); }
  // houses, all different (wall / roof / height / roof shape)
  const kinds = [
    { w: 3.6, d: 3.4, h: 3.2, rh: 1.9, wall: '#f1e8d6', roof: 'gable', roofCol: '#b5523a', chim: true, band: 1.9, sign: '#c4a45a' },
    { w: 3.2, d: 3.6, h: 4.3, rh: 2.2, wall: '#f4ecdc', roof: 'thatch', roofCol: '#d6b25e', band: 2.2, awning: '#3f8a9a' },
    { w: 3.8, d: 3.2, h: 3.0, rh: 1.6, wall: '#e9dcc0', roof: 'gable', roofCol: '#3f6f9a', band: 0, chim: true },
    { w: 3.0, d: 3.4, h: 4.6, rh: 2.4, wall: '#f6efe2', roof: 'gable', roofCol: '#8a4a32', band: 2.4, sign: '#6f9a4a' },
    { w: 3.4, d: 3.3, h: 3.4, rh: 2.0, wall: '#efe3c8', roof: 'thatch', roofCol: '#c9a24e', band: 0, awning: '#c94a36' },
    { w: 3.6, d: 3.5, h: 3.9, rh: 1.8, wall: '#f2eadb', roof: 'gable', roofCol: '#a04a3a', band: 2.0, chim: true },
  ];
  let zl = 3.5, zr = 2.2, i = 0;
  while (zl > -42) { const k = kinds[i++ % kinds.length]; house(scene, -(3.2 + k.d / 2 + r() * 0.3), zl - k.w / 2, -1, k, r); zl -= k.w + 1.6 + r() * 1.2; }
  i = 3; while (zr > -42) { const k = kinds[i++ % kinds.length]; house(scene, 3.2 + k.d / 2 + r() * 0.3, zr - k.w / 2, 1, k, r); zr -= k.w + 1.4 + r() * 1.4; }
  // trees behind/between houses, a big blossom tree, lantern posts, banners
  for (let k = 0; k < 26; k++) { const s = r() < 0.5 ? -1 : 1; tree(scene, s * (9 + r() * 10), 4 - r() * 50, 0.9 + r() * 0.8, r, r() < 0.25 ? ['#f2b6c4', '#f6cdd6', '#e89aac'] : ['#5f9e3c', '#86bf4a', '#4d8a34']); }
  R.banners = [];
  for (let k = 0; k < 5; k++) { const z = 1 - k * 7.5; for (const s of [-1, 1]) { const x = s * 2.95; scene.add(mesh(CAP(0.05, 3.2), TM('#6b4a30', { pat: 4 }), x, 1.7, z)); scene.add(mesh(SPH, TM('#ffe6a0', { shade: 1.4, rim: 0 }), x - s * 0.25, 2.95, z, 0.1, 0.13, 0.1)); const arm = mesh(CAP(0.02, 0.25), TM('#6b4a30'), x - s * 0.13, 3.15, z); arm.rotation.z = Math.PI / 2; scene.add(arm); } }
  // bunting across the street (little triangle flags that flutter)
  const flagG = new THREE.ConeGeometry(0.11, 0.24, 3, 1); flagG.rotateX(Math.PI); flagG.translate(0, -0.12, 0);
  for (let k = 0; k < 4; k++) { const z = -2.5 - k * 7.5; for (let j = 0; j < 13; j++) { const u = j / 12, x = -2.95 + u * 5.9, y = 3.25 - 0.55 * Math.sin(u * Math.PI); const f = mesh(flagG, TM(['#c94a36', '#f0c75e', '#3f8a9a', '#f4ecd6'][j % 4], { rim: 0.2 }), x, y, z, 1, 1, 0.25); f.userData.ph = j * 0.7 + k; R.banners.push(f); scene.add(f); } }
  // grass verges: instanced wind-blown blades + wildflowers
  const bg = new THREE.ConeGeometry(0.02, 0.32, 3, 2); bg.translate(0, 0.16, 0);
  const n = 26000, im = new THREE.InstancedMesh(bg, TM('#ffffff', { wind: true, rim: 0.15 }), n), m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(); let c = 0;
  for (let q = 0; q < n * 4 && c < n; q++) { const s = r() < 0.5 ? -1 : 1, x = s * (2.85 + r() * 1.6), z = 7 - r() * 38; const far = Math.abs(x) > 4.2 ? 0 : 1; if (!far) continue;
    e.set((r() - 0.5) * 0.35, r() * 6, (r() - 0.5) * 0.35); qq.setFromEuler(e); const sc = 0.7 + r() * 0.9; m4.compose(new THREE.Vector3(x, 0, z), qq, new THREE.Vector3(sc, sc * (0.7 + r() * 0.7), sc)); im.setMatrixAt(c, m4); im.setColorAt(c, col.set('#5f9a38').lerp(C('#b6d65a'), r() * r() + 0.15)); c++; }
  im.count = c; im.receiveShadow = true; scene.add(im);
  for (let k = 0; k < 160; k++) { const s = r() < 0.5 ? -1 : 1, x = s * (2.9 + r() * 1.2), z = 6 - r() * 34; scene.add(mesh(SPH, TM(['#ffffff', '#f6d65a', '#7aa8e8', '#f08aa8'][k % 4], { rim: 0.2 }), x, 0.27 + r() * 0.1, z, 0.04)); }
  // hills, far town wall, a windmill silhouette, mountains, clouds
  for (const [x, z, s] of [[-30, -70, 22], [25, -80, 26], [0, -95, 30], [-60, -90, 28], [60, -95, 30]]) scene.add(mesh(SPH, TM('#5f9440', { rim: 0.2 }), x, -s * 0.72, z, s, s, s * 0.8));
  { const wm = new THREE.Group(); wm.position.set(-9, 0, -58); scene.add(wm); wm.add(mesh(new THREE.CylinderGeometry(1.3, 2, 8, 20), TM('#efe6d2'), 0, 4, 0)); wm.add(mesh(new THREE.ConeGeometry(1.8, 2.2, 20), TM('#a04a3a', { pat: 1 }), 0, 9, 0)); const bl = new THREE.Group(); bl.position.set(0, 7.5, 1.6); wm.add(bl); for (let k = 0; k < 4; k++) { const b = mesh(RB(0.6, 4.6, 0.08, 0.04), TM('#f4ecd6'), 0, 2.3, 0); const p = new THREE.Group(); p.rotation.z = k * Math.PI / 2; p.add(b); bl.add(p); } R.blades = bl; }
  for (const [x, z, h, rad] of [[-70, -190, 60, 70], [10, -230, 80, 90], [80, -200, 55, 65], [-140, -210, 50, 70], [150, -230, 60, 80]]) {
    const g = new THREE.LatheGeometry([[0, h], [rad * 0.18, h * 0.86], [rad * 0.55, h * 0.45], [rad, 0], [0, 0]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 40); scene.add(mesh(g, TM('#7a94b8', { rim: 0.1 }), x, 0, z));
    const cg = new THREE.LatheGeometry([[0, h + 0.5], [rad * 0.19, h * 0.85], [rad * 0.27, h * 0.74], [0, h * 0.74]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 40); scene.add(mesh(cg, TM('#ffffff', { rim: 0.1 }), x, 0, z));
  }
  for (const [x, y, z, s] of [[-40, 45, -150, 10], [30, 55, -170, 13], [70, 38, -130, 8], [-90, 60, -190, 14], [5, 70, -200, 12]]) for (let k = 0; k < 7; k++) scene.add(mesh(SPH, TM('#ffffff', { shade: 1.25, rim: 0 }), x + (k - 3) * s * 0.6, y + Math.sin(k * 2.3) * s * 0.25, z, s * (0.5 + 0.3 * Math.sin(k * 1.9 + 1)), s * (0.4 + 0.2 * Math.sin(k * 1.3)), s * 0.5));
}
const R = {};

// ---------- stage + post ----------
export function build(gl, W, H) {
  const RR = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true }); RR.setPixelRatio(1); RR.setSize(W, H, false);
  RR.shadowMap.enabled = true; RR.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, W / H, 0.05, 900);
  const sunDir = new THREE.Vector3(-0.32, 0.86, 0.4).normalize();
  const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { sd: { value: sunDir } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 sd; varying vec3 p; void main(){ vec3 d = normalize(p); float h = clamp(d.y, 0., 1.); vec3 c = mix(vec3(.80,.89,.94), vec3(.22,.5,.86), pow(h, .55)); float s = max(dot(d, sd), 0.); c += vec3(1.,.95,.8) * (pow(s, 600.) * 2. + pow(s, 12.) * .25); gl_FragColor = vec4(c, 1.); }' });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), skyM));
  scene.add(new THREE.HemisphereLight(C('#a9c8ff'), C('#8a9a6a'), 1.45));
  const sun = new THREE.DirectionalLight(C('#fff1d6'), 2.6); sun.castShadow = !new URLSearchParams(location.search).has('ns'); sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 140 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3; scene.add(sun, sun.target);
  village(scene); const B = boy(); scene.add(B.root);
  const rtC = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }), rtN = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H) }), nm = new THREE.MeshNormalMaterial();
  const post = new THREE.ShaderMaterial({
    uniforms: { tC: { value: rtC.texture }, tN: { value: rtN.texture }, tD: { value: rtN.depthTexture }, res: { value: new THREE.Vector2(W, H) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `#include <packing>
      uniform sampler2D tC, tN, tD; uniform vec2 res; varying vec2 vUv;
      vec3 tone(vec3 c){ c = c / (1. + c * 0.12) * 1.06; return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
      float dep(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tD, uv).x, 0.05, 900.); }
      vec3 col(vec2 uv){ vec3 c = tone(texture2D(tC, uv).rgb); float d = dep(uv); float f = smoothstep(10., 140., d) * step(d, 800.);
        c = mix(c, vec3(.74, .84, .93), f * .78); return c; }
      void main(){
        vec2 uv = vUv; vec3 c = col(uv); float d0 = dep(uv); vec3 n0 = texture2D(tN, uv).xyz * 2. - 1.;
        // faint outlines (near only)
        float e = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .785; vec2 u = uv + vec2(cos(a), sin(a)) * 1.3 / res; float d = dep(u);
          e = max(e, smoothstep(.06 * d0 + .05, .12 * d0 + .1, abs(d - d0))); e = max(e, smoothstep(.5, .85, 1. - dot(texture2D(tN, u).xyz * 2. - 1., n0))); }
        e *= smoothstep(16., 4., d0); c = mix(c, c * vec3(.35, .32, .38), e * .55);
        // soft bloom of the bright sky / highlights
        vec3 b = vec3(0.); for (int i = 0; i < 12; i++) { float a = float(i) * .5236; for (int j = 1; j <= 3; j++) { vec3 s = col(uv + vec2(cos(a), sin(a)) * float(j) * 7. / res); b += max(s - .78, 0.); } }
        c += b / 36. * 1.6 * vec3(1., .97, .9);
        // warm grade + vignette
        c = mix(c, c * vec3(1.04, 1.0, .93), .5); c *= 1. - .22 * pow(length((uv - .5) * vec2(1., .75)) * 1.3, 2.4);
        gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }` });
  const pq = new THREE.Scene(), pc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); pq.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
  function frame(t) {
    U.time.value = t;
    const bz = -2.2 + t * 1.05; B.root.position.set(-0.35, 0, bz); B.root.rotation.y = 0.08; walk(B, t);
    R.banners.forEach((f) => { f.rotation.x = 0.25 * Math.sin(t * 6 + f.userData.ph) + 0.15; f.rotation.y = 0.2 * Math.sin(t * 3.7 + f.userData.ph); });
    R.blades.rotation.z = t * 0.6;
    const k = smooth(0, 4, t), dist = 6.2 - 3.4 * k, camY = 1.75 - 0.42 * k;
    cam.position.set(0.25 + 0.15 * k, camY, bz + dist); cam.lookAt(-0.3 - 0.35 * k, 1.5 - 0.22 * k, bz - 5 + 2.5 * k); cam.fov = 44 - 8 * k; cam.updateProjectionMatrix();
    sun.target.position.set(0, 0, bz - 6); sun.position.copy(sun.target.position).addScaledVector(sunDir, 60); sun.target.updateMatrixWorld();
    const dc = new URLSearchParams(location.search).get('cam'); if (dc) { const v = dc.split(',').map(Number); cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); cam.fov = v[6] || 40; cam.updateProjectionMatrix(); }
    RR.setRenderTarget(rtC); RR.render(scene, cam);
    scene.overrideMaterial = nm; RR.setRenderTarget(rtN); RR.setClearColor(0x000000, 0); RR.clear(); const sky = scene.children[0]; sky.visible = false; RR.render(scene, cam); scene.overrideMaterial = null; sky.visible = true;
    RR.setRenderTarget(null); RR.render(pq, pc);
  }
  return { frame, captions: tag(1, 'Wild Breath (BotW-like)', 'real-time 3D · soft cel + painted brush texture + rim light + haze') };
}
