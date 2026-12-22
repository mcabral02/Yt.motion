// Curio.Create — "POWERS series: wooden hero, toy lab, power carousel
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
const FPS = 30, NF = 213;
const sec = (s) => Math.round(s * FPS);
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
scene.background = new THREE.Color('#0d1a30');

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

// ------------------------------------------------------------ wood, shared shader with uniforms + the magic-swap dissolve
// uMode 0 = always, 1 = everyday clothes (vanish below the rising line), 2 = hero suit (appears below it)
const DIS = { uLine: { value: -9 }, uTime: { value: 0 }, uEdge: { value: new THREE.Color('#ffd45e') } };
let woodSeed = 0;
const NOISE = `float h3(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
  float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
function patchMat(m, mode, grain) { // grain: null or {axis, scale, streak, bump}
  const u = { ...DIS, uSeed: { value: grain ? (woodSeed += 7.31) : 0 }, uScale: { value: grain?.scale || 1 }, uStreak: { value: grain?.streak || 0 }, uBump: { value: 0.0022 * (grain?.bump || 0) } };
  const sw = !grain || grain.axis === 'y' ? 'q' : grain.axis === 'x' ? 'q.yxz' : 'q.xzy', byUv = !!grain?.byUv;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj; varying vec3 vWp;' + (byUv ? '\nattribute vec3 rest;' : ''))
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvObj = ${byUv ? 'rest' : 'position'}; vWp = (modelMatrix*vec4(position,1.)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vObj; varying vec3 vWp; uniform float uLine,uTime,uSeed,uScale,uStreak,uBump; uniform vec3 uEdge; ${NOISE}
      float woodG(vec3 q0){ vec3 q = q0*uScale; q = ${sw}; q += uSeed; q.xz += (n3(q*vec3(7.,4.,7.))-.5)*.02;
        return n3(q*vec3(120.,4.5,120.))*.5 + n3(q*vec3(250.,8.,250.))*.38 + n3(q*vec3(40.,2.,40.))*.12; }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      float dEdge = 9.;
      ${mode ? `{ float nn = n3(vWp*vec3(22.,22.,22.)+vec3(0.,-uTime*5.,0.))*.13 + n3(vWp*60.)*.05; dEdge = (vWp.y + nn - .09 - uLine) * ${mode === 1 ? '1.' : '-1.'}; if (dEdge < 0.) discard; }` : ''}
      ${grain ? `float wg = woodG(vObj); float wk = smoothstep(.30,.68,wg); diffuseColor.rgb *= mix(vec3(1.-uStreak)*vec3(1.,.93,.86), vec3(1.10), wk);` : ''}`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      ${grain ? `{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 R1 = cross(sy, normal), R2 = cross(normal, sx); float det = dot(sx, R1);
        vec2 dg = vec2(dFdx(wg), dFdy(wg)) * uBump; vec3 gr = sign(det) * (dg.x*R1 + dg.y*R2); normal = normalize(abs(det)*normal - gr); }` : ''}`)
    .replace('#include <opaque_fragment>', `#include <opaque_fragment>
      ${mode ? 'gl_FragColor.rgb += uEdge * 2.4 * exp(-dEdge*55.) + vec3(1.) * 1.5 * exp(-dEdge*170.);' : ''}`);
  };
  m.customProgramCacheKey = () => `w${mode}${grain ? sw + byUv : 'n'}`; return m;
}
function wood(color, { axis = 'y', scale = 1, streak = 0.45, bump = 1, rough = 0.72, env = 0.4, ao = false, mode = 0, byUv = false, side = THREE.FrontSide } = {}) {
  return patchMat(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, envMapIntensity: env, vertexColors: ao, side }), mode, { axis, scale, streak, bump, byUv });
}

// ------------------------------------------------------------ REAL FABRIC: knit / denim / stretch suit / leather, with soft folds and sheen
// byUv: `rest` = (metres around, metres along) so the weave follows a sleeve; otherwise the angle around the body axis is used
function cloth(color, kind, { mode = 0, byUv = false, side = THREE.FrontSide, fold = 1, sheen = 0.6 } = {}) {
  const c = new THREE.Color(color), m = new THREE.MeshPhysicalMaterial({ color, side, metalness: 0, roughness: { knit: 0.98, rib: 0.98, denim: 0.95, suit: 0.62, silk: 0.6, leather: 0.55, canvas: 0.92 }[kind], envMapIntensity: { suit: 0.5, silk: 0.55, leather: 0.6 }[kind] || 0.22,
    sheen: kind === 'leather' ? 0.1 : sheen, sheenRoughness: kind === 'suit' || kind === 'silk' ? 0.35 : 0.7, sheenColor: c.clone().lerp(new THREE.Color('#ffffff'), 0.35) });
  const H = { knit: 'float k = q.y*760. + abs(fract(q.x*95.)-.5)*5.; h = .5+.5*sin(k); h *= .55+.45*sin(q.x*597.); h = h*.5+.5*h2;', rib: 'h = .5+.5*sin(q.x*620.);', denim: 'h = .5+.5*sin((q.x+q.y*.8)*820.); h = mix(h, n3(vec3(q*vec2(420.,420.),1.)), .35);',
    suit: 'h = (.5+.5*sin((q.x+q.y)*700.))*(.5+.5*sin((q.x-q.y)*700.));', silk: 'h = .5;', leather: 'h = n3(vec3(q*330.,2.));', canvas: 'h = max(sin(q.x*900.),sin(q.y*900.))*.5+.5;' }[kind];
  const amp = { knit: 0.00042, rib: 0.0011, denim: 0.00028, suit: 0.00012, silk: 0, leather: 0.0004, canvas: 0.0003 }[kind], dark = { knit: 0.20, rib: 0.34, denim: 0.24, suit: 0.10, silk: 0, leather: 0.12, canvas: 0.14 }[kind], fo = { knit: 0.0040, denim: 0.0036, suit: 0.0010, silk: 0.0022, leather: 0.001, rib: 0.001, canvas: 0.0012 }[kind] * fold;
  const seed = (woodSeed += 3.7), u = { ...DIS, uCs: { value: seed } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj; varying vec3 vWp;' + (byUv ? '\nattribute vec3 rest;' : '')).replace('#include <begin_vertex>', `#include <begin_vertex>\nvObj = ${byUv ? 'rest' : 'position'}; vWp = (modelMatrix*vec4(position,1.)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vObj; varying vec3 vWp; uniform float uLine,uTime,uCs; uniform vec3 uEdge; ${NOISE}
      vec2 weaveQ(){ return ${byUv ? 'vObj.xy' : 'vec2(atan(vObj.x, vObj.z)*.105, vObj.y)'}; }
      float weave(vec2 q){ float h2 = .5+.5*sin(q.x*597.+1.5); float h; ${H} return h; }
      float folds(vec2 q){ vec2 p = q*vec2(26.,17.)+uCs; p += (n3(vec3(p*.6,1.))-.5)*1.6; float a = n3(vec3(p.x+.75*p.y, p.y-.3*p.x, 3.)); float b = n3(vec3(p*2.1, 7.)); return pow(1.-abs(a*2.-1.), 2.)*.75 + b*.35; }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      float dEdge = 9.; ${mode ? `{ float nn = n3(vWp*vec3(22.)+vec3(0.,-uTime*5.,0.))*.13 + n3(vWp*60.)*.05; dEdge = (vWp.y + nn - .09 - uLine) * ${mode === 1 ? '1.' : '-1.'}; if (dEdge < 0.) discard; }` : ''}
      vec2 cq = weaveQ(); float cw = weave(cq), cf = folds(cq);
      diffuseColor.rgb *= mix(1.-${dark.toFixed(3)}, 1.04, cw) * mix(.90, 1.05, cf);
      ${kind === 'denim' ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72,.82,.93), .30*smoothstep(.45,.95,n3(vec3(cq*vec2(16.,9.),9.))) );' : ''}`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 R1 = cross(sy, normal), R2 = cross(normal, sx); float det = dot(sx, R1);
        float ht = cw*${amp.toFixed(6)} + cf*${fo.toFixed(6)}; vec2 dg = clamp(vec2(dFdx(ht), dFdy(ht)), -.0012, .0012); normal = normalize(abs(det)*normal - sign(det)*(dg.x*R1 + dg.y*R2)); }`)
    .replace('#include <opaque_fragment>', `#include <opaque_fragment>
      ${mode ? 'gl_FragColor.rgb += uEdge * 2.4 * exp(-dEdge*55.) + vec3(1.) * 1.5 * exp(-dEdge*170.);' : ''}`); };
  m.customProgramCacheKey = () => `c${kind}${mode}${byUv}${fold}`; return m;
}
// ------------------------------------------------------------ helpers
const glow = (c, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
const softTex = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
function halo(c, size, op, parent) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: softTex, color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); parent.add(m); return m; }
const satin = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25, ...o });
const steel = new THREE.MeshStandardMaterial({ color: '#9fb0c4', metalness: 0.85, roughness: 0.32 }), darkSteel = new THREE.MeshStandardMaterial({ color: '#27344c', metalness: 0.6, roughness: 0.42 });
const mk = (geo, mat, x = 0, y = 0, z = 0, par = scene, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return add(m, par, cast, true); };
const rbox = (w, h, d, r = 0.02, s = 4) => new RoundedBoxGeometry(w, h, d, s, r);
const cyl = (a, b, h, s = 48) => new THREE.CylinderGeometry(a, b, h, s);

// ------------------------------------------------------------ the set: a toy laboratory
const LABFX = [];
{
  const tiles = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#5d7391'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = rnd() * 14 - 7 + ((i + j) % 2 ? 10 : -6); g.fillStyle = `rgb(${96 + v},${120 + v},${150 + v})`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); }
    g.strokeStyle = '#2b3a55'; g.lineWidth = 5; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, true, [2.6, 2.6]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.3, metalness: 0.1 })); floor.rotation.x = -Math.PI / 2; add(floor, scene, false, true);
  const panels = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#1d3354'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 256, y = j * 256, lg = g.createLinearGradient(x, y, x, y + 256); lg.addColorStop(0, '#36598a'); lg.addColorStop(1, '#25426c'); g.fillStyle = lg; g.beginPath(); g.roundRect(x + 8, y + 8, 240, 240, 22); g.fill();
      g.fillStyle = '#16263f'; for (const [a, b] of [[30, 30], [226, 30], [30, 226], [226, 226]]) { g.beginPath(); g.arc(x + a, y + b, 6, 0, TAU); g.fill(); }
      if ((i + j * 3) % 4 === 1) { g.fillStyle = '#16263f'; for (let k = 0; k < 6; k++) g.fillRect(x + 60, y + 70 + k * 20, 136, 9); } } }, true, [3.2, 2.1]);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshStandardMaterial({ map: panels, roughness: 0.6 })); wall.position.set(0, 4, -3.9); add(wall, scene, false, true);
  for (const x of [-2.1, -0.72, 0.72, 2.1]) mk(rbox(0.07, 5, 0.05), glow('#58e6ff', 1.7), x, 2.6, -3.84, scene, false);
  mk(rbox(14, 0.2, 0.2), satin('#ffb547'), 0, 0.1, -3.75);
  // specimen tanks full of glowing liquid + bubbles
  const tank = (x, z, c, h = 2.5, r = 0.36) => { mk(cyl(r + 0.07, r + 0.1, 0.26), darkSteel, x, 0.13, z); mk(cyl(r + 0.07, r + 0.07, 0.22), darkSteel, x, h + 0.35, z); mk(cyl(r + 0.075, r + 0.075, 0.03), glow(c, 2), x, 0.27, z, scene, false);
    mk(cyl(r - 0.03, r - 0.03, h), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.75, transparent: true, opacity: 0.55, depthWrite: false }), x, h / 2 + 0.25, z, scene, false);
    mk(cyl(r, r, h, 40), new THREE.MeshPhysicalMaterial({ color: '#dff6ff', transparent: true, opacity: 0.14, roughness: 0.04, depthWrite: false }), x, h / 2 + 0.25, z, scene, false);
    const B = []; for (let i = 0; i < 16; i++) B.push([mk(new THREE.SphereGeometry(0.02 + rnd() * 0.045, 14, 10), glow('#ffffff', 0.95), x, 0, z, scene, false), rnd(), rnd() * TAU, 0.25 + rnd() * 0.4]);
    LABFX.push((t) => B.forEach(([m, p, a, v]) => { const u = (p + t * v) % 1; m.position.set(x + Math.sin(a + t * 3) * r * 0.55, 0.3 + u * (h - 0.1), z + Math.cos(a) * r * 0.6); })); };
  tank(-1.62, -2.75, '#2fe6a0'); tank(1.72, -2.75, '#ff4fa8');
  // shelves of flasks high on the wall
  const flask = (x, y, z, c, s = 1) => { const p = [[0, 0], [0.13, 0], [0.15, 0.03], [0.055, 0.22], [0.045, 0.33], [0.062, 0.35]].map(([a, b]) => new THREE.Vector2(a * s, b * s));
    mk(new THREE.LatheGeometry(p, 28), new THREE.MeshPhysicalMaterial({ color: '#e6f7ff', transparent: true, opacity: 0.28, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }), x, y, z, scene, false);
    mk(new THREE.LatheGeometry([[0, 0.01], [0.12, 0.01], [0.135, 0.035], [0.085, 0.13], [0, 0.13]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 28), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9 }), x, y, z, scene, false); };
  for (const [sx, y] of [[-0.95, 3.35], [0.98, 3.35]]) { mk(rbox(1.15, 0.06, 0.34), satin('#e8eef6'), sx, y, -3.6); ['#ffb21f', '#36b6ff', '#ff4fa8'].forEach((c, i) => flask(sx - 0.36 + i * 0.36, y + 0.03, -3.58, c, 0.95 + (i % 2) * 0.25)); }
  // benches with monitors either side
  for (const s of [-1, 1]) { mk(rbox(1.1, 0.08, 0.6, 0.03), satin('#e8eef6'), s * 1.75, 0.82, -1.55); mk(rbox(0.95, 0.76, 0.48, 0.03), satin('#31507e'), s * 1.75, 0.4, -1.55);
    mk(rbox(0.6, 0.42, 0.05, 0.03), darkSteel, s * 1.62, 1.24, -1.55); mk(rbox(0.08, 0.2, 0.06), darkSteel, s * 1.62, 0.95, -1.57);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 176; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const scr = mk(new THREE.PlaneGeometry(0.54, 0.36), new THREE.MeshBasicMaterial({ map: tx }), s * 1.62, 1.24, -1.52, scene, false);
    LABFX.push((t) => { g.fillStyle = '#06182c'; g.fillRect(0, 0, 256, 176); g.strokeStyle = s < 0 ? '#58e6ff' : '#7dffb0'; g.lineWidth = 7; g.beginPath(); for (let x = 0; x <= 256; x += 4) { const p = (x / 256 * 3 + t * 1.6) % 1; g.lineTo(x, 95 - (p < 0.12 ? Math.sin(p / 0.12 * TAU) * 62 : Math.sin(x * 0.2 + t * 9) * 5)); } g.stroke();
      g.fillStyle = '#ffb547'; for (let i = 0; i < 6; i++) g.fillRect(16 + i * 40, 164 - (12 + 10 * Math.sin(t * 5 + i * 1.7)), 24, 60); tx.needsUpdate = true; }); }
}
// transformation pad under him
const pad = new THREE.Group(); pad.position.set(-0.1, 0, 0.8); scene.add(pad);
mk(cyl(0.62, 0.68, 0.05, 72), darkSteel, 0, 0.025, 0, pad);
const padRing = mk(new THREE.TorusGeometry(0.585, 0.017, 12, 96), glow('#58e6ff', 1.5), 0, 0.054, 0, pad, false); padRing.rotation.x = -Math.PI / 2;
const magicTex = canvasTex(1024, 1024, (g) => { g.translate(512, 512); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; for (const [r, w] of [[500, 8], [470, 4], [360, 5], [180, 6]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
  g.font = '78px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; 'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((t, i) => { g.save(); g.rotate(i * TAU / 12); g.translate(0, -415); g.fillText(t, 0, 0); g.restore(); });
  for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * TAU / 60); g.fillRect(-3, -350, 6, i % 5 ? 22 : 50); g.restore(); }
  for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * TAU / 3 * 0.5); g.lineWidth = 5; g.strokeRect(-215, -215, 430, 430); g.restore(); } });
const magic = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: magicTex, color: new THREE.Color('#ffc94a').multiplyScalar(2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); magic.rotation.x = -Math.PI / 2; magic.position.y = 0.062; pad.add(magic);

// ------------------------------------------------------------ the POWER CAROUSEL: 8 glass capsules, each one demonstrates its power
const CR = 1.22, PN = 8, PA = TAU / PN, carRoot = new THREE.Group(); carRoot.position.set(0, 0, -1.55); scene.add(carRoot);
const car = new THREE.Group(); carRoot.add(car);
mk(cyl(CR + 0.44, CR + 0.38, 0.13, 96), satin('#25427a'), 0, 1.5, 0, car); mk(cyl(CR + 0.42, CR + 0.42, 0.11, 96), satin('#25427a'), 0, 2.93, 0, car);
mk(cyl(0.34, 0.34, 1.4, 48), satin('#142543'), 0, 2.2, 0, carRoot); mk(cyl(0.55, 0.72, 1.45, 64), satin('#7f9cc4', { clearcoat: 0.2, roughness: 0.6 }), 0, 0.72, 0, carRoot); for (const [y, r] of [[0.35, 0.69], [0.72, 0.645], [1.09, 0.6]]) { const q = mk(new THREE.TorusGeometry(r, 0.013, 10, 80), glow('#58e6ff', 1.3), 0, y, 0, carRoot, false); q.rotation.x = Math.PI / 2; }
for (const [y, r] of [[1.5, CR + 0.435], [2.93, CR + 0.425]]) { const q = mk(new THREE.TorusGeometry(r, 0.016, 10, 128), glow('#58e6ff', 1.7), 0, y, 0, car, false); q.rotation.x = Math.PI / 2; }
const glassM = new THREE.MeshPhysicalMaterial({ color: '#e9f8ff', transparent: true, opacity: 0.05, roughness: 0.04, envMapIntensity: 1.0, depthWrite: false });
const PODS = [];
function pawn(mat, s = 1) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.085, 0], [0.09, 0.02], [0.062, 0.12], [0.046, 0.19], [0.03, 0.215], [0, 0.22]].map(([a, c]) => new THREE.Vector2(a * s, c * s)), 32), mat); add(b, g);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.068 * s, 28, 20), mat); h.position.y = 0.27 * s; add(h, g); return g; }
const DEMO = [
  ['TIME CONTROL', '#ffb21f', (g, c) => { // clock whose hands race, brake, run backwards; gears orbit
    const k = new THREE.Group(); g.add(k); const f = mk(cyl(0.23, 0.23, 0.055, 64), satin('#fff6df'), 0, 0, 0, k); f.rotation.x = Math.PI / 2; mk(new THREE.TorusGeometry(0.235, 0.03, 16, 64), brass, 0, 0, 0.01, k);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; const q = mk(rbox(0.014, i % 3 ? 0.03 : 0.055, 0.012, 0.004), satin('#2a1a55'), Math.sin(a) * 0.18, Math.cos(a) * 0.18, 0.032, k, false); q.rotation.z = -a; }
    const hand = (l, w, col, z) => { const p = new THREE.Group(); p.position.z = z; k.add(p); mk(rbox(w, l, 0.014, 0.005), satin(col), 0, l / 2 - 0.02, 0, p, false); return p; };
    const h1 = hand(0.12, 0.028, '#2a1a55', 0.04), h2 = hand(0.18, 0.02, '#e8332a', 0.052); mk(new THREE.SphereGeometry(0.022, 16, 12), brass, 0, 0, 0.056, k);
    const gears = [0, 1, 2].map(i => { const q = new THREE.Group(); k.add(q); mk(new THREE.TorusGeometry(0.045, 0.016, 10, 24), brass, 0, 0, 0, q); for (let j = 0; j < 8; j++) { const b = mk(rbox(0.022, 0.022, 0.026, 0.005), brass, Math.cos(j * TAU / 8) * 0.064, Math.sin(j * TAU / 8) * 0.064, 0, q); b.rotation.z = j * TAU / 8; } return q; });
    return (t) => { const a = t * 5 + 3.2 * Math.sin(t * 2.2); h2.rotation.z = -a * 2; h1.rotation.z = -a / 3; gears.forEach((q, i) => { const b = a * 0.35 + i * TAU / 3; q.position.set(Math.cos(b) * 0.315, Math.sin(b) * 0.315, -0.02); q.rotation.z = -a; }); k.scale.setScalar(1 + 0.03 * Math.sin(t * 8)); }; }],
  ['FLIGHT', '#2f9dff', (g) => { // little hero flapping above the clouds
    const p = new THREE.Group(); g.add(p); p.add(pawn(satin('#ffffff'), 0.95)); const W2 = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * 0.045, 0.17, -0.02); p.add(w); [[0.17, 0.05, 0.25], [0.15, 0.0, 0.02], [0.115, -0.045, -0.22]].forEach(([l, y, r], i) => { const f = mk(new THREE.SphereGeometry(1, 24, 14), satin(i ? '#8fd0ff' : '#ffffff'), s * l * 0.85, y + 0.02, 0, w); f.scale.set(l, 0.04, 0.02); f.rotation.z = s * r; }); return w; });
    const cl = [[-0.17, -0.24, 0.08], [0.0, -0.27, 0.1], [0.16, -0.23, 0.07], [-0.07, -0.22, 0.075], [0.09, -0.21, 0.07]].map(([x, y, r]) => mk(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#9fd4ff', emissiveIntensity: 0.25 }), x, y, 0.05, g));
    return (t) => { const f = Math.sin(t * 13); W2.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * (0.15 + 0.6 * f)); p.position.y = -0.08 + 0.05 * Math.sin(t * 13 + 2.4) + 0.05 * Math.sin(t * 3); p.rotation.z = 0.12 * Math.sin(t * 2.4); cl.forEach((c, i) => c.position.x += 0.0); }; }],
  ['INVISIBILITY', '#c9f3ff', (g) => { // the body fades out; the hat and shades stay
    const m = satin('#38d0c8', { transparent: true }), p = pawn(m, 1.35); p.position.y = -0.24; g.add(p); const h = new THREE.Group(); h.position.set(0, 0.2, 0); g.add(h);
    mk(cyl(0.13, 0.13, 0.015, 40), satin('#1d2440'), 0, 0, 0, h); mk(cyl(0.078, 0.085, 0.12, 40), satin('#1d2440'), 0, 0.06, 0, h); mk(cyl(0.087, 0.087, 0.025, 40), satin('#ff3b6b'), 0, 0.02, 0, h);
    for (const s of [-1, 1]) mk(rbox(0.066, 0.042, 0.016, 0.012), satin('#0b0f1f'), s * 0.04, -0.075, 0.09, h); mk(rbox(0.03, 0.012, 0.012, 0.004), satin('#0b0f1f'), 0, -0.068, 0.092, h);
    return (t) => { m.opacity = 0.04 + 0.96 * ease(0.5 + 0.9 * Math.sin(t * 4.2)); m.depthWrite = m.opacity > 0.5; h.position.y = 0.2 + 0.012 * Math.sin(t * 5); h.rotation.y = 0.3 * Math.sin(t * 2); }; }],
  ['SUPER SPEED', '#ff2f2f', (g) => { // runner blurring past with streaks
    const p = new THREE.Group(); g.add(p); const s = new THREE.Shape(); [[0.05, 0.27], [-0.13, -0.03], [-0.02, -0.03], [-0.06, -0.27], [0.14, 0.06], [0.03, 0.06], [0.12, 0.27]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
    const bolt = mk(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 4 }), satin('#ffd21f', { emissive: '#ffae00', emissiveIntensity: 0.55 }), 0, 0, -0.03, p);
    const st = Array.from({ length: 14 }, (_, i) => [mk(rbox(0.2 + rnd() * 0.14, 0.014, 0.014, 0.006), glow(i % 3 ? '#ff5a3c' : '#ffffff', 1.6), 0, (rnd() - 0.5) * 0.56, (rnd() - 0.5) * 0.3, g, false), rnd(), 2.4 + rnd() * 2]);
    return (t) => { p.position.x = 0.05 * Math.sin(t * 31); p.rotation.set(0, 0.35 * Math.sin(t * 6), -0.18); st.forEach(([m, o, v]) => { const u = (o + t * v) % 1; m.position.x = 0.36 - u * 0.72; m.scale.x = Math.sin(u * Math.PI); }); }; }],
  ['TELEPORT', '#1fe08a', (g) => { // falls into one portal, drops out of the other
    const R2 = [-0.25, 0.25].map((y, i) => { const q = new THREE.Group(); q.position.y = y; g.add(q); const a = mk(new THREE.TorusGeometry(0.2, 0.022, 14, 64), glow(i ? '#ff9a2f' : '#28f0a0', 1.8), 0, 0, 0, q, false); a.rotation.x = Math.PI / 2; const d = halo(i ? '#ff9a2f' : '#28f0a0', 0.46, 0.9, q); d.rotation.x = -Math.PI / 2; const d2 = halo(i ? '#ff9a2f' : '#28f0a0', 0.5, 0.35, q); return a; });
    const c = pawn(satin('#ffffff'), 0.72); g.add(c); const tr = [0, 1, 2, 3].map(() => mk(new THREE.TorusGeometry(0.07, 0.006, 8, 32), glow('#aaffdd', 1.4), 0, 0, 0, g, false)); tr.forEach(m => m.rotation.x = Math.PI / 2);
    return (t) => { const u = (t * 1.7) % 1, y = 0.23 - 0.62 * u * u - 0.05 * u; c.position.y = Math.max(y, -0.45); const sq = Math.min(1, u * 9, (1 - u) * 9); c.scale.set(0.4 + 0.6 * sq, 1.25 - 0.25 * sq, 0.4 + 0.6 * sq); c.visible = y > -0.36; tr.forEach((m, i) => { m.position.y = Math.min(0.24, y + 0.1 + i * 0.055); m.scale.setScalar(1 - i * 0.18); }); }; }],
  ['X-RAY VISION', '#3a5bff', (g) => { // a scanner bar sweeps a hand: bones light up behind it
    const sk = new THREE.MeshPhysicalMaterial({ color: '#4f8dff', transparent: true, opacity: 0.3, roughness: 0.2, emissive: '#1b48ff', emissiveIntensity: 0.6, depthWrite: false }), B = [];
    const bone = (x0, y0, x1, y1, r) => { const l = Math.hypot(x1 - x0, y1 - y0), q = new THREE.Group(); q.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); q.rotation.z = -Math.atan2(x1 - x0, y1 - y0); g.add(q); const m = glow('#ffffff', 1.3); mk(cyl(r * 0.55, r * 0.55, l * 0.8, 14), m, 0, 0, 0, q, false); for (const s of [-1, 1]) mk(new THREE.SphereGeometry(r * 0.85, 14, 10), m, 0, s * l * 0.4, 0, q, false); B.push([m, q.position.y]);
      mk(new THREE.CapsuleGeometry(r * 2.2, l, 6, 18), sk, 0, 0, 0, q, false); };
    [[-0.105, 0.035, -0.17, 0.2], [-0.04, 0.06, -0.06, 0.27], [0.03, 0.06, 0.045, 0.285], [0.095, 0.035, 0.145, 0.225]].forEach(([a, b, c, d]) => { bone(a * 0.6, -0.12, a, b, 0.015); const mx = (a + c) / 2, my = (b + d) / 2; bone(a, b + 0.012, mx, my, 0.014); bone(mx, my + 0.01, c, d, 0.012); });
    bone(-0.05, -0.14, -0.16, -0.04, 0.015); bone(-0.17, -0.03, -0.235, 0.05, 0.013); bone(-0.03, -0.29, -0.03, -0.15, 0.018); bone(0.03, -0.29, 0.03, -0.15, 0.018);
    const bar = mk(rbox(0.62, 0.016, 0.03, 0.006), glow('#7fe9ff', 2.6), 0, 0, 0.1, g, false), bh = halo('#58c8ff', 0.7, 0.5, g); bh.scale.y = 0.22; bh.position.z = 0.1;
    return (t) => { const y = 0.3 * Math.sin(t * 3.4); bar.position.y = bh.position.y = y; B.forEach(([m, by]) => m.color.set('#ffffff').multiplyScalar(0.35 + 1.5 * Math.exp(-Math.pow((by - y) * 7, 2)))); g.rotation.y = 0.35 * Math.sin(t * 1.6); }; }],
  ['SUPER STRENGTH', '#ff7a14', (g) => { // tiny pawn presses a giant barbell
    const p = pawn(satin('#ffffff'), 0.9); p.position.y = -0.31; g.add(p); const b = new THREE.Group(); g.add(b); const r = mk(cyl(0.014, 0.014, 0.62, 16), steel, 0, 0, 0, b); r.rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) [[0.2, 0.16, '#e8332a'], [0.255, 0.13, '#1d2440'], [0.3, 0.09, '#ffd21f']].forEach(([x, q, c]) => { const m = mk(cyl(q, q, 0.045, 40), satin(c), s * x, 0, 0, b); m.rotation.z = Math.PI / 2; });
    const arms = [-1, 1].map(s => { const q = new THREE.Group(); q.position.set(s * 0.045, -0.13, 0); g.add(q); const m = mk(cyl(0.017, 0.017, 1, 14), satin('#ffffff'), 0, 0.5, 0, q); return q; });
    return (t) => { const u = 0.5 + 0.5 * Math.sin(t * 5.2), y = lerp(0.02, 0.17, ease(u)); b.position.y = y; b.rotation.z = 0.05 * Math.sin(t * 17); arms.forEach((q, i) => { const s = i ? 1 : -1; q.rotation.z = -s * 0.45 * (1 - u * 0.5); q.scale.y = (y + 0.13) / Math.cos(q.rotation.z); }); p.scale.set(1.06 - 0.06 * u, 0.94 + 0.06 * u, 1); }; }],
  ['SHRINKING', '#c03bff', (g) => { // shrinks in steps next to a ruler, pops back
    const p = pawn(satin('#ffffff'), 1.75); p.position.y = -0.3; g.add(p); const rl = mk(rbox(0.07, 0.6, 0.03, 0.01), satin('#ffd21f'), 0.23, 0, -0.03, g); for (let i = 0; i < 9; i++) mk(rbox(i % 2 ? 0.02 : 0.036, 0.007, 0.01, 0.002), satin('#2a1a55'), 0.215, -0.26 + i * 0.065, -0.012, g, false);
    const rg = [0, 1, 2].map(() => { const m = mk(new THREE.TorusGeometry(0.17, 0.009, 10, 48), glow('#e29bff', 1.7), 0, 0, 0, g, false); m.rotation.x = Math.PI / 2; return m; });
    return (t) => { const u = (t * 1.05) % 1, st = Math.min(3, Math.floor(u * 4.6)), fr = u * 4.6 - st, a = [1, 0.62, 0.36, 0.17], k = u > 0.88 ? lerp(0.17, 1, backOut((u - 0.88) / 0.12)) : lerp(a[Math.max(0, st - 1)], a[st], st ? backOut(fr * 3) : 1); p.scale.setScalar(k); rg.forEach((m, i) => { const v = (t * 1.6 + i / 3) % 1; m.position.y = 0.28 - v * 0.56; m.scale.setScalar(1.15 - 0.8 * v); }); }; }],
];
DEMO.forEach(([name, col, build], i) => {
  const pod = new THREE.Group(), a = i * PA; pod.position.set(Math.sin(a) * CR, 0, Math.cos(a) * CR); pod.rotation.y = a; car.add(pod);
  const inn = new THREE.Group(); inn.position.y = 2.255; pod.add(inn); const demo = new THREE.Group(); inn.add(demo);
  mk(cyl(0.37, 0.4, 0.12, 56), satin(col), 0, 1.79, 0, pod); mk(cyl(0.3, 0.37, 0.12, 56), satin(col), 0, 2.76, 0, pod);
  const r1 = glow(col, 2), r2 = glow(col, 2); for (const [y, m] of [[1.855, r1], [2.695, r2]]) { const q = mk(new THREE.TorusGeometry(0.355, 0.015, 10, 64), m, 0, y, 0, pod, false); q.rotation.x = Math.PI / 2; }
  // coloured backdrop so the demo pops off the lab behind it
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.8, 40, 1, true, Math.PI * 0.52, Math.PI * 0.96), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: canvasTex(256, 256, (g) => { const c = new THREE.Color(col), d = '#' + c.clone().multiplyScalar(0.2).getHexString(), l = '#' + c.clone().multiplyScalar(0.78).getHexString(); const q = g.createRadialGradient(128, 128, 10, 128, 128, 170); q.addColorStop(0, l); q.addColorStop(1, d); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }) })); back.material.side = THREE.DoubleSide; inn.add(back);
  const h = halo(col, 1.25, 0.28, inn); h.position.z = -0.05; h.renderOrder = -1;
  mk(cyl(0.355, 0.355, 0.82, 56), glassM, 0, 0, 0, inn, false); const hl = mk(new THREE.PlaneGeometry(0.035, 0.6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.16, depthWrite: false }), -0.24, 0.04, 0.262, inn, false); hl.rotation.y = -0.74;
  // big name plate
  const dk = ['#ffb21f', '#c9f3ff', '#1fe08a'].includes(col);
  const plate = mk(rbox(0.86, 0.2, 0.05, 0.03), satin(new THREE.Color(col).multiplyScalar(dk ? 1 : 0.72), { envMapIntensity: 0.3, clearcoat: 0.2, roughness: 0.6 }), 0, 1.685, 0.42, pod), dark = ['#ffb21f', '#c9f3ff', '#1fe08a'].includes(col);
  const words = name; const lt = canvasTex(1024, 232, (g) => { g.fillStyle = dark ? '#101a33' : '#ffffff'; let fs = 150; g.font = `${fs}px Cap`; fs = Math.min(fs, fs * 950 / g.measureText(words).width); g.font = `${fs}px Cap`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(words, 512, 122); });
  mk(new THREE.PlaneGeometry(0.84, 0.19), new THREE.MeshBasicMaterial({ map: lt, transparent: true, depthWrite: false }), 0, 1.685, 0.447, pod, false);
  PODS.push({ name, col: new THREE.Color(col), inn, demo, tick: build(demo, col), rings: [r1, r2], h, pod });
});
// fixed selector: neon frame + pointers that take the colour of whatever is inside
const selM = glow('#ffffff', 2), sel = new THREE.Group(); sel.position.set(0, 2.2, -1.55 + CR + 0.46); scene.add(sel);
{ const w = 0.47, h = 0.7, r = 0.12, path = new THREE.CurvePath(), v = (x, y) => new THREE.Vector3(x, y, 0), pts = [];
  for (const [cx, cy, a0] of [[w - r, h - r, 0], [-w + r, h - r, 1], [-w + r, -h + r, 2], [w - r, -h + r, 3]]) for (let i = 0; i <= 10; i++) { const a = (a0 + i / 10) * Math.PI / 2; pts.push(v(cx + r * Math.cos(a), cy + r * Math.sin(a))); }
  add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.1), 260, 0.017, 12, true), selM), sel, false, false);
  for (const s of [1]) { const c = mk(new THREE.ConeGeometry(0.085, 0.13, 4), satin('#ff2f4a', { emissive: '#ff2f4a', emissiveIntensity: 0.5 }), 0, s * 0.8, 0.02, sel); c.rotation.z = s > 0 ? Math.PI : 0; c.scale.z = 0.4; } }
const selHalo = halo('#ffffff', 2.4, 0.25, sel); selHalo.position.z = -0.05;
// spin: fast -> crawls to the very edge of FLIGHT -> tips over onto TIME CONTROL (position in capsules, 0 = TIME CONTROL in front)
const LAND = sec(2.85);
function carPos(f) { const t = f / FPS; if (t < 2.05) return -0.66 - 10.6 * Math.pow(1 - t / 2.05, 2.3); if (t < 2.6) return lerp(-0.66, -0.47, Math.pow((t - 2.05) / 0.55, 0.8)); return lerp(-0.47, 0, backOut((t - 2.6) / 0.42, 2.4)); }
// ------------------------------------------------------------ the guy: same sculpted wooden figure, two outfits
const kid = new THREE.Group(); kid.position.set(-0.1, 0.05, 0.8); kid.scale.setScalar(1.25); scene.add(kid);
const body = new THREE.Group(); kid.add(body);
const CIV = [], HERO = []; const civ = (m, p) => { CIV.push(m); return add(m, p); }, hero = (m, p) => { HERO.push(m); return add(m, p); };
const HS = 0.275, C1 = { mode: 1 }, C2 = { mode: 2 };
const skinH = wood('#dcae82', { scale: HS, streak: 0.19, ao: true, bump: 0.08 }), hairW = wood('#5a3219', { scale: HS, streak: 0.4, ao: true, rough: 0.8, env: 0.25 });
const skin = wood('#dcae82', { streak: 0.2, bump: 0.35 }), ball = wood('#54372a', { streak: 0.16, rough: 0.5, env: 0.6, bump: 0.1 });
// everyday: navy Curio.Create hoodie, denim jeans, amber canvas sneakers — all real fabric
const hoodW = cloth('#2a4a96', 'knit', C1), hoodS = cloth('#2a4a96', 'knit', { ...C1, byUv: true }), hoodD = cloth('#223c7c', 'rib', C1), hoodDu = cloth('#223c7c', 'rib', { ...C1, byUv: true }), jeans = cloth('#4f7fb8', 'denim', C1), jeansU = cloth('#4f7fb8', 'denim', { ...C1, byUv: true }), jeansL = cloth('#a9c4e0', 'denim', { ...C1, byUv: true });
const white1 = cloth('#f6f3ec', 'canvas', { ...C1, fold: 0.3 }), amber1 = cloth('#ffb547', 'canvas', { ...C1, fold: 0.5 });
// hero: stretch suit, gold leather, flowing satin cape
const suit = cloth('#7a35ea', 'suit', C2), suitU = cloth('#7a35ea', 'suit', { ...C2, byUv: true }), suitD = cloth('#3d1c90', 'suit', C2), suitDu = cloth('#3d1c90', 'suit', { ...C2, byUv: true }), gold = cloth('#ffb01a', 'leather', C2);
const capeW = cloth('#ffa812', 'silk', { ...C2, byUv: true, side: THREE.DoubleSide, sheen: 1 });
const goldGlow = patchMat(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe08a').multiplyScalar(1.7) }), 0, null);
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
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const M = new THREE.Mesh(g, mat);
  M.userData.at = (x, y, side = 1) => { let k = 0; while (k < R.length - 2 && R[k + 1][0] < y) k++; const t = clamp((y - R[k][0]) / Math.max(1e-5, R[k + 1][0] - R[k][0])), w = lerp(R[k][1], R[k + 1][1], t), d = lerp(R[k][2], R[k + 1][2], t);
    return side * d * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / w), pw)), 1 / pw) + lerp(R[k][3] || 0, R[k + 1][3] || 0, t); };
  return M;
}


// a raised patch that hugs a lofted surface: shape(u,v)->0..1 thickness
function hug(base, x0, x1, y0, y1, off, mat, { nx = 40, ny = 30, uv = false } = {}) {
  const pos = [], uvs = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, x = lerp(typeof x0 === 'function' ? x0(v) : x0, typeof x1 === 'function' ? x1(v) : x1, u), y = lerp(y0, y1, v); pos.push(x, y, base.userData.at(x, y) + off(u, v)); uvs.push(u, v); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, mat);
}
// a fabric tube that follows a two-bone limb every frame: rounded bend, bunching folds inside the joint, gathers at the cuff
const LIMBS = [], LN = 64, LS = 48;
function clothLimb(mat, get, prof, { bunch = 1, hem = 0 } = {}, reg) {
  const g = new THREE.BufferGeometry(), n = (LN + 1) * (LS + 1), P0 = new Float32Array(n * 3), rest = new Float32Array(n * 3), idx = []; g.setAttribute('position', new THREE.BufferAttribute(P0, 3)); g.setAttribute('rest', new THREE.BufferAttribute(rest, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  for (let i = 0; i < LN; i++) for (let j = 0; j < LS; j++) { const a = i * (LS + 1) + j, b = a + LS + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } g.setIndex(idx);
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; reg(m, body); const ph = rnd() * 9, v = () => new THREE.Vector3(), T = v(), U = v(), Vv = v(), C = v(), D1 = v(), D2 = v(), X1 = v(), X2 = v(), bn = v(), pT = v(), q = new THREE.Quaternion();
  LIMBS.push(() => { if (!m.visible) return; const [A, B, E] = get(), l1 = A.distanceTo(B), l2 = B.distanceTo(E), L = l1 + l2, rd = Math.min(0.06, l1 * 0.45, l2 * 0.45); D1.subVectors(B, A).normalize(); D2.subVectors(E, B).normalize(); const bend = Math.acos(clamp(D1.dot(D2), -1, 1)); bn.subVectors(D2, D1).normalize();   // bn = towards the inside of the bend
    X1.copy(B).addScaledVector(D1, -rd); X2.copy(B).addScaledVector(D2, rd);
    for (let i = 0; i <= LN; i++) { const s = i / LN * L; if (s < l1 - rd) { C.copy(A).addScaledVector(D1, s); T.copy(D1); } else if (s > l1 + rd) { C.copy(B).addScaledVector(D2, s - l1); T.copy(D2); } else { const k = (s - l1 + rd) / (2 * rd); C.set(0, 0, 0).addScaledVector(X1, (1 - k) * (1 - k)).addScaledVector(B, 2 * k * (1 - k)).addScaledVector(X2, k * k); T.copy(D1).lerp(D2, k).normalize(); }
      if (!i) { U.set(0, 0, 1); if (Math.abs(T.z) > 0.9) U.set(0, 1, 0); U.addScaledVector(T, -U.dot(T)).normalize(); pT.copy(T); } else { q.setFromUnitVectors(pT, T); U.applyQuaternion(q).addScaledVector(T, -U.dot(T)).normalize(); pT.copy(T); } Vv.crossVectors(T, U);
      const u = i / LN, near = Math.exp(-Math.pow((s - l1) / 0.045, 2)), cuffG = Math.exp(-Math.pow((u - 0.93) / 0.09, 2));
      for (let j = 0; j <= LS; j++) { const a = j / LS * TAU, cx = Math.cos(a), sx = Math.sin(a), o = (i * (LS + 1) + j) * 3, nx = U.x * cx + Vv.x * sx, ny = U.y * cx + Vv.y * sx, nz = U.z * cx + Vv.z * sx, ins = Math.max(0, nx * bn.x + ny * bn.y + nz * bn.z) * Math.min(1, bend);
        let r = prof(u) * (1 + bunch * (0.10 * near * ins * Math.sin(s * 330 + ph) - 0.10 * near * ins + 0.035 * near * Math.sin(s * 210 + a * 2 + ph) + 0.05 * cuffG * Math.sin(s * 300 + Math.sin(a * 2 + ph) * 1.4) + 0.018 * Math.sin(s * 48 + a * 2 + ph) * Math.sin(a * 3 + s * 20)));
        P0[o] = C.x + nx * r; P0[o + 1] = C.y + ny * r; P0[o + 2] = C.z + nz * r; rest[o] = a * 0.04; rest[o + 1] = s; } }
    g.attributes.position.needsUpdate = g.attributes.rest.needsUpdate = true; g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i <= LN; i++) { const a = i * (LS + 1), b = a + LS, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } });
  return m;
}
const tmpM = new THREE.Matrix4(), inB = (o, x = 0, y = 0, z = 0) => o.localToWorld(new THREE.Vector3(x, y, z)).applyMatrix4(tmpM);   // point in body space
function updateCloth() { kid.updateMatrixWorld(true); tmpM.copy(body.matrixWorld).invert(); LIMBS.forEach(f => f()); }
const capR = (r0, r1, k = 0.09) => (u) => lerp(r0, r1, u) * Math.sqrt(Math.min(1, (u + 0.012) / k));
const pillow = (h, e = 0.12) => (u, v) => -0.004 + (h + 0.004) * ease(Math.min(u, 1 - u, v, 1 - v) / e);
const tube = (pts, r, mat, closed = false, n = 80) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed), n, r, 14, closed), mat);

// ---- legs
const LEGS = [];
for (const s of [-1, 1]) {
  const leg = new THREE.Group(); leg.position.set(s * 0.056, 0.47, 0); body.add(leg);
  
  const knee = new THREE.Group(); knee.position.y = -0.208; leg.add(knee); 
  const gl = (y) => () => [inB(leg, 0, 0.015), inB(knee), inB(knee, 0, y)]; clothLimb(jeansU, gl(-0.172), (u) => lerp(0.056, 0.047, ease(u * 1.3)), {}, civ); clothLimb(suitDu, gl(-0.06), (u) => lerp(0.054, 0.04, u), { bunch: 0.45 }, hero);
  { const cf = loft([[-0.182, 0.03, 0.03], [-0.1815, 0.049, 0.049], [-0.169, 0.052, 0.052], [-0.153, 0.051, 0.051], [-0.1515, 0.04, 0.04]], jeansL, { pw: 2, sub: 3 }); const p = cf.geometry.attributes.position, r = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { r[i * 3] = Math.atan2(p.getX(i), p.getZ(i)) * 0.05; r[i * 3 + 1] = p.getY(i); } cf.geometry.setAttribute('rest', new THREE.BufferAttribute(r, 3)); civ(cf, knee); }
  joint(0.033, knee, -0.198);
  // sneaker: chunky white sole, navy upper, amber stripe, laces
  const sn = new THREE.Group(); sn.position.y = -0.262; knee.add(sn);
  civ(loft([[0, 0, 0, 0.026], [0.001, 0.04, 0.074, 0.028], [0.008, 0.043, 0.077, 0.028], [0.017, 0.042, 0.075, 0.028], [0.02, 0.036, 0.068, 0.028]], white1, { sub: 4 }), sn);
  civ(loft([[0.016, 0.037, 0.068, 0.026], [0.026, 0.038, 0.066, 0.024], [0.04, 0.034, 0.05, 0.01], [0.054, 0.029, 0.034, 0], [0.06, 0.026, 0.03, 0], [0.06, 0, 0, 0]], amber1), sn);
  for (let i = 0; i < 3; i++) civ(tube([[-0.018, 0.043 - i * 0.005, 0.044 + i * 0.012], [0, 0.049 - i * 0.006, 0.047 + i * 0.012], [0.018, 0.043 - i * 0.005, 0.044 + i * 0.012]], 0.0038, white1, false, 16), sn);
  // hero boot: flared gold cuff, violet shaft
  hero(loft([[-0.215, 0.026, 0.028], [-0.19, 0.034, 0.036], [-0.14, 0.04, 0.043], [-0.09, 0.044, 0.046], [-0.05, 0.046, 0.048]], suit, { pw: 2, sub: 5 }), knee);
  hero(loft([[-0.075, 0.03, 0.03], [-0.074, 0.046, 0.046], [-0.06, 0.049, 0.05], [-0.042, 0.055, 0.058], [-0.036, 0.054, 0.057], [-0.036, 0.04, 0.04]], gold, { pw: 2, sub: 4 }), knee);
  hero(loft([[0, 0, 0, 0.026], [0.001, 0.038, 0.068, 0.026], [0.014, 0.041, 0.073, 0.026], [0.03, 0.037, 0.06, 0.018], [0.046, 0.032, 0.042, 0.004], [0.058, 0.027, 0.032, 0], [0.059, 0, 0, 0]], gold), sn);
  LEGS.push({ leg, knee });
}
// ---- torso: hoodie
civ(loft([[0.425, 0, 0], [0.426, 0.078, 0.052], [0.44, 0.103, 0.069], [0.48, 0.109, 0.073], [0.53, 0.1, 0.068], [0.54, 0, 0]], jeans), body);
const HD = civ(loft([[0.478, 0, 0], [0.479, 0.112, 0.082], [0.5, 0.121, 0.09], [0.53, 0.127, 0.095], [0.6, 0.128, 0.095], [0.67, 0.131, 0.094], [0.725, 0.132, 0.09], [0.765, 0.117, 0.077], [0.787, 0.084, 0.06], [0.797, 0.05, 0.045], [0.8, 0, 0]], hoodW), body);
{ const p = HD.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), front = z > 0 && Math.abs(x) < 0.088 && y > 0.5 ? 0 : 1, side = ease((Math.abs(x) - 0.085) / 0.03) * front + (z < 0 ? 0.5 * (1 - ease((Math.abs(x) - 0.085) / 0.03)) : 0), k = 1 + side * 0.035 * Math.sin(y * 130 + a * 3) * ease((0.74 - y) / 0.05) * ease((y - 0.49) / 0.02); p.setX(i, x * k); p.setZ(i, z * k); } HD.geometry.computeVertexNormals(); }
{ const rib = loft([[0.466, 0.1, 0.07], [0.467, 0.113, 0.083], [0.48, 0.117, 0.087], [0.497, 0.116, 0.086], [0.503, 0.11, 0.08]], hoodD, { sub: 5, seg: 240 }), p = rib.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 - 0.02 * Math.pow(Math.abs(Math.sin((i % 240) / 240 * Math.PI * 40)), 2); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } rib.geometry.computeVertexNormals(); civ(rib, body); }
civ(hug(HD, (v) => -0.078 + 0.024 * ease((v - 0.35) / 0.65), (v) => 0.078 - 0.024 * ease((v - 0.35) / 0.65), 0.508, 0.585, pillow(0.0085, 0.09), hoodW), body);   // kangaroo pocket
{ // hood: a thick carved roll, full at the back, open at the throat
  const P2 = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, b = 0.5 - 0.5 * Math.cos(a); P2.push(new THREE.Vector3(Math.sin(a) * (0.066 + 0.014 * b), 0.778 + 0.044 * b, 0.066 * Math.cos(a) - 0.012 * b)); }
  const cv = new THREE.CatmullRomCurve3(P2, true), g = new THREE.TubeGeometry(cv, 140, 1, 20, true), p = g.attributes.position; for (let i = 0; i <= 140; i++) { const c = cv.getPointAt((i % 140) / 140), b = 0.5 - 0.5 * Math.cos((i / 140) * TAU), r = 0.017 + 0.021 * b; for (let j = 0; j <= 20; j++) { const q = i * 21 + j; p.setXYZ(q, c.x + (p.getX(q) - c.x) * r, c.y + (p.getY(q) - c.y) * r * 1.15, c.z + (p.getZ(q) - c.z) * r); } } g.computeVertexNormals(); civ(new THREE.Mesh(g, hoodW), body);
  const dr = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24).scale(0.085, 0.075, 0.042), hoodW); dr.position.set(0, 0.752, -0.088); civ(dr, body);
  for (const s of [-1, 1]) { const z = (y) => HD.userData.at(s * 0.03, y) + 0.004; civ(tube([[s * 0.022, 0.768, 0.074], [s * 0.029, 0.742, z(0.742) + 0.004], [s * 0.031, 0.732, z(0.732)], [s * 0.031, 0.724, z(0.724)]], 0.0042, white1, false, 30), body); const tp = civ(new THREE.Mesh(new THREE.SphereGeometry(0.0072, 16, 12), amber1), body); tp.scale.y = 1.5; tp.position.set(s * 0.031, 0.718, z(0.718)); } }
{ // the print: official mark + wordmark
  const lt = canvasTex(1024, 1024, (g) => { g.save(); g.translate(512, 390); g.scale(3.5, 3.5); g.translate(-100, -100); g.strokeStyle = '#ffb547'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.arc(100, 100, 62, 40 * Math.PI / 180, 320 * Math.PI / 180); g.stroke();
    g.fillStyle = '#4fd6e8'; g.beginPath(); g.arc(100, 100, 19, 0, TAU); g.fill(); g.fillStyle = '#ffb547'; g.beginPath(); [[170, 76], [174.5, 95.5], [194, 100], [174.5, 104.5], [170, 124], [165.5, 104.5], [146, 100], [165.5, 95.5]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); g.restore();
    g.font = '148px Brand'; g.textBaseline = 'middle'; const w1 = g.measureText('Curio').width, w2 = g.measureText('.Create').width, x = 512 - (w1 + w2) / 2; g.fillStyle = '#f5f7fc'; g.fillText('Curio', x, 850); g.fillStyle = '#ffb547'; g.fillText('.Create', x + w1, 850); });
  const m = patchMat(new THREE.MeshStandardMaterial({ map: lt, transparent: true, roughness: 0.8, envMapIntensity: 0.3, depthWrite: false }), 1, null); const q = hug(HD, -0.078, 0.078, 0.592, 0.708, () => 0.0016, m, { nx: 48, ny: 40 }); civ(q, body); q.castShadow = false; }
civ(loft([[0.785, 0.045, 0.042], [0.786, 0.054, 0.05], [0.8, 0.052, 0.048], [0.808, 0.046, 0.042]], white1, { pw: 2, sub: 4 }), body); // white tee
// ---- torso: hero suit, heroic V shape
hero(loft([[0.425, 0, 0], [0.426, 0.075, 0.05], [0.44, 0.1, 0.066], [0.48, 0.105, 0.07], [0.53, 0.098, 0.067], [0.54, 0, 0]], suitD), body);
const SU = hero(loft([[0.5, 0, 0], [0.501, 0.098, 0.07], [0.53, 0.099, 0.07], [0.58, 0.103, 0.073], [0.64, 0.12, 0.086], [0.695, 0.135, 0.095], [0.74, 0.134, 0.087], [0.772, 0.112, 0.07], [0.79, 0.075, 0.055], [0.8, 0.05, 0.045], [0.803, 0, 0]], suit), body);
for (const s of [-1, 1]) hero(hug(SU, (v) => s > 0 ? 0.052 + 0.03 * ease(v) : -0.128 + 0.03 * (1 - v), (v) => s > 0 ? 0.128 - 0.03 * (1 - v) : -0.052 - 0.03 * ease(v), 0.545, 0.66, pillow(0.004, 0.1), suitD), body);
hero(loft([[0.508, 0.09, 0.06], [0.509, 0.106, 0.078], [0.522, 0.109, 0.081], [0.535, 0.106, 0.078], [0.536, 0.09, 0.06]], gold, { sub: 3 }), body);
hero(loft([[0.782, 0.05, 0.046], [0.783, 0.068, 0.061], [0.8, 0.066, 0.058], [0.812, 0.06, 0.053], [0.812, 0.045, 0.04]], gold, { pw: 2.2, sub: 4 }), body);
const EMB = new THREE.Group(); EMB.position.set(0, 0.69, 0.097); EMB.rotation.x = -0.04; body.add(EMB); let eh1, eh2;
{ const d = hero(new THREE.Mesh(cyl(0.043, 0.045, 0.014, 56), gold), EMB); d.rotation.x = Math.PI / 2; const f = hero(new THREE.Mesh(cyl(0.035, 0.035, 0.016, 56), suitD), EMB); f.rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12, q = new THREE.Mesh(rbox(0.004, i % 3 ? 0.006 : 0.01, 0.004, 0.001), goldGlow); q.position.set(Math.sin(a) * 0.028, Math.cos(a) * 0.028, 0.009); q.rotation.z = -a; hero(q, EMB); }
  const hd = (l, w) => { const p = new THREE.Group(); p.position.z = 0.011; EMB.add(p); const q = new THREE.Mesh(rbox(w, l, 0.004, 0.0015), goldGlow); q.position.y = l / 2 - 0.003; hero(q, p); return p; }; eh1 = hd(0.018, 0.0065); eh2 = hd(0.027, 0.0045); }
const embHalo = halo('#ffc94a', 0.26, 0, EMB); embHalo.position.z = 0.03;
{ const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.09, 40), skin); nk.position.set(0, 0.835, -0.006); add(nk, body); }
// ---- cape: grid cloth, animated per frame
const CNX = 44, CNY = 40, capeG = new THREE.PlaneGeometry(1, 1, CNX, CNY); capeG.setAttribute('rest', new THREE.BufferAttribute(Float32Array.from(capeG.attributes.position.array, (v, i) => i % 3 === 0 ? v * 0.4 : v * 0.66), 3)); const cape = hero(new THREE.Mesh(capeG, capeW), body); cape.frustumCulled = false;
function setCape(t, flare, wind) { const p = capeG.attributes.position; for (let j = 0; j <= CNY; j++) for (let i = 0; i <= CNX; i++) { const u = i / CNX * 2 - 1, v = j / CNY, q = j * (CNX + 1) + i;
    const w = lerp(0.118, 0.235 + 0.12 * flare, Math.pow(v, 0.8)), fold = 0.022 * Math.cos(u * 11 + Math.sin(t * 3) * 0.4) * v;
    const len = 0.67, bend = flare * 1.15 * Math.pow(v, 1.1), wave = wind * 0.05 * Math.sin(v * 6 - t * 9 + u * 1.2) * v;
    p.setXYZ(q, u * w + wind * 0.03 * Math.sin(t * 5 + v * 4) * v, 0.787 - 0.03 * u * u - len * v * Math.cos(bend * 0.9), -0.05 - 0.035 * (1 - u * u) - (0.03 + wind * 0.05) * v - len * v * Math.sin(bend * 0.9) * 0.85 + fold + wave); }
  p.needsUpdate = true; capeG.computeVertexNormals(); }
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

// ---- arms
const ARMS = [];
for (const s of [-1, 1]) {
  const sh = new THREE.Group(); sh.position.set(s * 0.158, 0.738, 0); body.add(sh); 
  
  { const c = new THREE.Mesh(new THREE.SphereGeometry(0.05, 32, 16, 0, TAU, 0, 1.25), gold); c.scale.set(1.05, 0.9, 1.05); c.position.set(s * 0.137, 0.75, 0); c.rotation.z = -s * 0.42; hero(c, body); }
  const el = new THREE.Group(); el.position.y = -0.182; sh.add(el); 
  const ga = (y) => () => [inB(body, s * 0.112, 0.742, 0).lerp(inB(sh), 0.25), inB(el), inB(el, 0, y)]; clothLimb(hoodS, ga(-0.13), (u) => capR(0.056, 0.043, 0.16)(u) * (1 + 0.10 * Math.exp(-Math.pow((u - 0.86) / 0.1, 2))), {}, civ); clothLimb(suitU, ga(-0.06), capR(0.05, 0.036, 0.16), { bunch: 0.4 }, hero); civ(loft([[-0.144, 0.02, 0.02], [-0.143, 0.031, 0.031], [-0.134, 0.033, 0.033], [-0.124, 0.034, 0.034], [-0.122, 0.028, 0.028]], hoodD, { pw: 2, sub: 4 }), el);
  hero(loft([[-0.146, 0.018, 0.018], [-0.145, 0.029, 0.029], [-0.12, 0.031, 0.031], [-0.06, 0.038, 0.038], [-0.028, 0.045, 0.045], [-0.023, 0.044, 0.044], [-0.023, 0.03, 0.03]], gold, { pw: 2, sub: 6 }), el);
  { const b = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0055, 10, 40), goldGlow); b.rotation.x = Math.PI / 2; b.position.y = -0.082; hero(b, el); }
  const wr = new THREE.Group(); wr.position.y = -0.165; el.add(wr); joint(0.026, wr);
  ARMS.push({ sh, el, wr, s, hand: makeHand(s, wr) });
}
// ---- head
const SC = await (await fetch('/kidhead.json')).json();
const dec = (b, T) => new T(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer);
function sculpt(d, mat, parent) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(dec(d.p, Float32Array), 3)); g.setAttribute('normal', new THREE.BufferAttribute(dec(d.n, Float32Array), 3));
  const a = dec(d.a, Float32Array), c = new Float32Array(a.length * 3); for (let i = 0; i < a.length; i++) { c[i * 3] = lerp(0.42, 1, a[i]); c[i * 3 + 1] = lerp(0.24, 1, a[i]); c[i * 3 + 2] = lerp(0.16, 1, a[i]); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(new THREE.BufferAttribute(dec(d.i, Uint32Array), 1)); return add(new THREE.Mesh(g, mat), parent);
}

const head = new THREE.Group(); head.position.y = 0.838; body.add(head);
const hs = new THREE.Group(); hs.scale.setScalar(HS); hs.position.z = 0.006; head.add(hs);
const FACE = { smile: sculpt(SC.smile, skinH, hs), half: sculpt(SC.half, skinH, hs), open: sculpt(SC.open, skinH, hs) }; sculpt(SC.hair, hairW, hs);
const maskM = sculpt(SC.mask, cloth('#4a1fa0', 'suit', { ...C2, fold: 0.2 }), hs); HERO.push(maskM);
const cavity = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: '#2a0f0a', roughness: 1, envMapIntensity: 0 })); cavity.scale.set(0.07, 0.085, 0.02); cavity.position.set(0, 0.215, 0.215); add(cavity, hs, false, false);
// real eyeballs behind carved lids: painted iris, pupil that dilates, a painted catch-light, blinking lids
const eyeCv = document.createElement('canvas'); eyeCv.width = 1024; eyeCv.height = 512; const eg = eyeCv.getContext('2d'), eyeT = new THREE.CanvasTexture(eyeCv); eyeT.colorSpace = THREE.SRGBColorSpace; eyeT.anisotropy = 8;
function drawEye(pup, magicK) { const g = eg, cx = 256, cy = 256, R = 94; g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, 1024, 512); const v = g.createRadialGradient(cx, cy, 80, cx, cy, 190); v.addColorStop(0, 'rgba(170,120,90,0)'); v.addColorStop(1, 'rgba(170,110,85,0.5)'); g.fillStyle = v; g.fillRect(0, 0, 512, 512);
  const mix = (a, b) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), magicK).getHexString(); g.fillStyle = mix('#3b1d0c', '#7a4a00'); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
  const q = g.createRadialGradient(cx, cy + 22, 10, cx, cy, R - 8); q.addColorStop(0, mix('#d98b3a', '#fff2a8')); q.addColorStop(0.6, mix('#9a5522', '#ffc93a')); q.addColorStop(1, mix('#5c2d12', '#e08a00')); g.fillStyle = q; g.beginPath(); g.arc(cx, cy, R - 9, 0, TAU); g.fill();
  g.strokeStyle = mix('rgba(255,205,130)', '#fffbe0'); g.globalAlpha = 0.4; g.lineWidth = 2.5; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; g.beginPath(); g.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40); g.lineTo(cx + Math.cos(a) * (64 + (i * 7 % 9)), cy + Math.sin(a) * (64 + (i * 7 % 9))); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = '#120804'; g.beginPath(); g.arc(cx, cy, R * pup, 0, TAU); g.fill(); eyeT.needsUpdate = true; }
const EYES = [], BROWS = [], eyeM = new THREE.MeshStandardMaterial({ map: eyeT, roughness: 0.55, envMapIntensity: 0.35, emissive: '#ffffff', emissiveMap: eyeT, emissiveIntensity: 0.16 });
for (const s of [-1, 1]) {
  const e0 = new THREE.Group(); e0.position.set(s * SC.eye[0], SC.eye[1], SC.eye[2]); hs.add(e0);
  const ballE = add(new THREE.Mesh(new THREE.SphereGeometry(0.087, 48, 32), eyeM), e0, false, true);
  const cl = new THREE.Mesh(new THREE.CircleGeometry(0.0135, 20), new THREE.MeshBasicMaterial({ color: '#ffffff' })); cl.position.set(-0.018, 0.025, 0.0838); cl.rotation.set(-0.28, -0.2, 0); e0.add(cl);
  const lid = add(new THREE.Mesh(new THREE.SphereGeometry(0.0888, 40, 20, 0, TAU, 0, Math.PI / 2), wood('#cf9d70', { scale: HS, streak: 0.15, bump: 0.05, side: THREE.DoubleSide })), e0, false, true); EYES.push({ ballE, lid, cl });
  const pts = SC.brow.map(([x, y, z]) => new THREE.Vector3(s * x, y + 0.014, z + 0.004)), curve = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(curve, 32, 0.021, 10), p = g.attributes.position;
  for (let i = 0; i <= 32; i++) { const c = curve.getPointAt(i / 32), k = Math.sqrt(Math.max(0, Math.sin(Math.PI * (0.06 + 0.94 * Math.pow(i / 32, 0.75))))); for (let j = 0; j <= 10; j++) { const q = i * 11 + j; p.setXYZ(q, c.x + (p.getX(q) - c.x) * k, c.y + (p.getY(q) - c.y) * k, c.z + (p.getZ(q) - c.z) * k * 0.6); } }
  g.computeVertexNormals(); const bg = new THREE.Group(); hs.add(bg); add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#3a2012', roughness: 0.9, envMapIntensity: 0.2 })), bg, false, true); BROWS.push({ bg, s });
}
// ------------------------------------------------------------ lights
scene.add(new THREE.HemisphereLight('#dfeaff', '#2b3a5c', 0.55));
const key = new THREE.DirectionalLight('#fff0da', 2.3); key.position.set(2.2, 4.6, 5.0); key.target.position.set(0, 0.9, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 3, bottom: -1.8, near: 0.5, far: 14 }); scene.add(key, key.target);
const selL = new THREE.PointLight('#ffffff', 3, 5, 1.6); selL.position.set(0.35, 1.75, 0.35); scene.add(selL);      // washes him with the colour of the power passing by
const rimC = new THREE.SpotLight('#58e6ff', 14, 8, 0.7, 0.7); rimC.position.set(-2, 2.2, -0.6); rimC.target = kid; scene.add(rimC);
const magL = new THREE.PointLight('#ffc040', 0, 3.5, 1.5); magL.position.set(-0.1, 0.8, 1.35); scene.add(magL);
// ------------------------------------------------------------ magic FX
const T0 = LAND + 12, T1 = T0 + 14, T2 = T1 + 30, HIT = T2 + 6, FREEZE = sec(5.24);   // charge, spin start, spin end, landing, time stops
const FXC = new THREE.Vector3(-0.1, 0, 0.8);
const SPN = 420, spG = new THREE.BufferGeometry(), spP = new Float32Array(SPN * 3), spC = new Float32Array(SPN * 3); spG.setAttribute('position', new THREE.BufferAttribute(spP, 3)); spG.setAttribute('color', new THREE.BufferAttribute(spC, 3));
const sparks = new THREE.Points(spG, new THREE.PointsMaterial({ size: 0.05, map: softTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sparks.frustumCulled = false; scene.add(sparks);
const SP = Array.from({ length: SPN }, (_, i) => ({ a: rnd() * TAU, r: rnd(), h: rnd(), d: rnd(), k: i % 3 }));
const RINGS = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.011, 10, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd45e').multiplyScalar(2.2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.x = Math.PI / 2; scene.add(m); return m; });
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 2.6, 48, 1, true), new THREE.MeshBasicMaterial({ color: '#ffc94a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, map: canvasTex(64, 256, (g) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = q; g.fillRect(0, 0, 64, 256); }) })); beam.position.set(-0.1, 1.35, 0.8); scene.add(beam);
const shock = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe39a').multiplyScalar(2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); shock.rotation.x = -Math.PI / 2; shock.position.set(-0.1, 0.07, 0.8); scene.add(shock);
const CONF = Array.from({ length: 60 }, (_, i) => { const m = new THREE.Mesh(rbox(0.04, 0.04, 0.009, 0.004, 2), satin(DEMO[i % 8][1])); m.visible = false; add(m, scene, true, false); const a = rnd() * TAU, v = 0.5 + rnd() * 1.2; return { m, v: [Math.cos(a) * v, 1.1 + rnd() * 2.1, 0.5 + rnd() * 1.1], r: [rnd() * 9, rnd() * 9, rnd() * 9] }; });
// ------------------------------------------------------------ camera + post
const camera = new THREE.PerspectiveCamera(39, W / H, 0.05, 40);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 3.6, aperture: 0.0021, maxblur: 0.011 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.17, 0.4, 1.05); composer.addPass(bloom);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uFlash: { value: 0 }, uCool: { value: 0 }, uPulse: { value: -1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uFlash, uCool, uPulse; varying vec2 vUv;
  void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 col = c.rgb; float y = dot(col, vec3(0.2126,0.7152,0.0722));
    col += mix(vec3(-0.012,0.0,0.03), vec3(0.02,0.008,-0.012), smoothstep(0.2,0.8,y));   // warm highs, cool lows
    col = mix(vec3(y), col, 1.12);
    col = mix(col, mix(vec3(y), col, 0.96) * vec3(0.90, 0.99, 1.10), uCool);
    vec2 d = vUv - 0.5; d.x *= 0.62; col *= 1.0 - 0.45 * smoothstep(0.2, 0.64, length(d));
    col += vec3(1.0,0.86,0.6) * uFlash; if (uPulse >= 0. && uPulse < 1.) { vec2 e = vUv - vec2(.40,.52); e.x *= .5625; float r = length(e); col += vec3(.4,.92,1.) * exp(-pow((r - uPulse*.75)*22., 2.)) * .8 * (1.-uPulse); }
    gl_FragColor = vec4(col, c.a); }`,
}); composer.addPass(grade);
composer.addPass(new OutputPass());


// ------------------------------------------------------------ captions
const VA = 0.10, VB = LAND / FPS + 0.05, VC = 4.75;
const WORDS = [[VA, 'SPIN'], [VA + 0.36, 'THE'], [VA + 0.6, 'WHEEL'], [VA + 0.92, 'OF'], [VA + 1.16, 'POWERS!', 1], [2.0, null], [VB, 'TIME CONTROL!', 1], [VB + 1.0, null], [VC + 0.08, 'YOU CAN'], [VC + 0.46, 'FREEZE', 2], [VC + 0.82, 'THE WHOLE'], [VC + 1.42, 'WORLD!', 1]];
function caption(f) {
  const t = f / FPS; let w = null; for (const q of WORDS) if (t >= q[0]) w = q; if (!w || !w[1]) return; const text = w[1], pop = (t - w[0]) * FPS;
  const fs = (text.length > 9 ? 106 : 134) * S * (0.8 + 0.2 * backOut(pop / 5)); octx.save(); octx.translate(W / 2, H * 0.785); octx.font = `${fs}px Cap`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round';
  octx.shadowColor = 'rgba(0,0,0,0.45)'; octx.shadowBlur = 18 * S; octx.shadowOffsetY = 8 * S; octx.lineWidth = fs * 0.2; octx.strokeStyle = '#0b1226'; octx.strokeText(text, 0, 0); octx.shadowColor = 'transparent'; octx.fillStyle = w[2] === 2 ? '#7ff0ff' : w[2] ? '#ffb547' : '#ffffff'; octx.fillText(text, 0, 0); octx.restore();
}
// ------------------------------------------------------------ acting: pose = [shoulder x, z*s, elbow x, z*s, wrist x, wrist y, curl]
const POSE = { watch: [[-0.85, -0.3, -1.45, 0, -0.15, 0, 0.92], [-0.85, -0.3, -1.45, 0, -0.15, 0, 0.92]], shock: [[-0.35, 0.62, -1.9, 0.25, 0.1, 0, 0.08], [-0.35, 0.62, -1.9, 0.25, 0.1, 0, 0.08]],
  look: [[-0.55, 0.3, -1.25, -0.1, -0.2, 0, 0.12], [-0.55, 0.3, -1.25, -0.1, -0.2, 0, 0.12]], rise: [[0.1, 1.3, -0.15, 0.15, 0, 0, 0.12], [0.1, 1.3, -0.15, 0.15, 0, 0, 0.12]],
  land: [[-0.5, 0.35, -0.9, 0, 0, 0, 1], [0.6, 0.8, -0.5, 0, 0, 0, 1]], hero: [[-0.5, 0.62, -0.35, 0, 0, 0, 1], [0.32, 0.86, 0, -1.75, 0, 0, 1]], stop: [[-1.42, 0.36, -0.12, 0, -1.35, Math.PI, 0.0], [0.32, 0.86, 0, -1.75, 0, 0, 1]] };
const KEYS = [[0, 'watch', 1], [LAND + 1, 'shock', 6], [T0, 'look', 9], [T1 - 2, 'rise', 12], [T2 - 2, 'land', 8], [HIT + 3, 'hero', 10], [FREEZE - 5, 'stop', 6]];
function pose(f, i) { let cur = POSE.watch[i]; for (const [k, n, d] of KEYS) if (f >= k) { const u = f < k + d ? backOut((f - k) / d, 1.4) : 1; cur = cur.map((v, j) => lerp(v, POSE[n][i][j], u)); } return cur; }
const BLINK = [22, LAND - 12, LAND + 9, T0 + 9, HIT + 7, FREEZE + 16, NF - 14];
const blink = (f) => Math.max(0, ...BLINK.map(b => { const d = f - b; return d < 0 || d > 6 ? 0 : d < 2 ? d / 2 : d < 3 ? 1 : 1 - (d - 3) / 3; }));
const tmp = new THREE.Vector3(), tc = new THREE.Color();
let lastDemo = null;
function setScene(f) {
  const t = f / FPS, wt = Math.min(t, FREEZE / FPS), landed = f >= LAND, lt = (f - LAND) / FPS, fz = f >= FREEZE ? ease((f - FREEZE) / 7) : 0;
  DIS.uTime.value = t;
  // ---- carousel
  const pos = carPos(f), fi = -pos; car.rotation.y = pos * PA; const near = Math.round(fi), foc = 1 - Math.min(1, Math.abs(fi - near) * 2), cur = PODS[((near % PN) + PN) % PN];
  const spd = Math.abs(carPos(f + 0.5) - carPos(f - 0.5));
  PODS.forEach((p, i) => { let d = ((fi - i) % PN + PN) % PN; if (d > PN / 2) d = PN - d; const k = Math.pow(clamp(1 - d), 0.8), win = landed && i === 0; p.demo.scale.setScalar(1 + 0.16 * k + (win ? 0.1 * Math.exp(-lt * 5) * Math.sin(lt * 30) : 0)); p.tick(wt * (1 + 0.0) + i * 0.37);
    const b = 0.8 + 0.9 * k + (win ? 1.2 * (0.5 + 0.5 * Math.sin(Math.min(lt, FREEZE / FPS - LAND / FPS) * 22)) : 0); p.rings.forEach(m => m.color.copy(p.col).multiplyScalar(landed && !win ? 0.7 : b)); p.h.material.opacity = 0.05 + 0.16 * k; });
  selM.color.copy(cur.col).multiplyScalar(1.0 + 0.7 * foc + (landed ? 1.0 * Math.exp(-lt * 4) : 0)); selHalo.material.color.copy(cur.col); selHalo.material.opacity = 0.05 + 0.08 * foc + (landed ? 0.35 * Math.exp(-lt * 5) : 0);
  sel.scale.setScalar(1 + (spd < 0.3 ? 0.03 * foc : 0) + (landed ? 0.1 * Math.exp(-lt * 7) * Math.cos(lt * 28) : 0)); selL.color.copy(cur.col); selL.intensity = 0.9 + 1.7 * foc + (landed ? 4 * Math.exp(-lt * 4) : 0);
  LABFX.forEach(fn => fn(wt));
  // ---- transformation
  const ch = clamp((f - T0) / (T1 - T0)), sp = clamp((f - T1) / (T2 - T1)), inS = f >= T1 && f < HIT, ht = (f - HIT) / FPS;
  const lift = f < T0 ? 0 : f < T2 ? 0.17 * ease((f - T0 - 4) / 18) : f < HIT ? 0.17 * (1 - Math.pow((f - T2) / (HIT - T2), 2)) : 0;
  const spin = TAU * 2 * (sp < 1 ? ease(ease(sp) * 0.5 + sp * 0.5) : 1);
  DIS.uLine.value = f < T1 ? -9 : f >= HIT ? 9 : lerp(-0.05, 1.75, ease(sp * 1.02)); CIV.forEach(m => m.visible = f < HIT); HERO.forEach(m => m.visible = f >= T1);
  const nerv = landed ? 0 : 0.05, dip = f >= T0 ? 0 : landed ? Math.sin(clamp(lt / 0.3) * Math.PI) * 0.06 : 0;
  const crouch = f >= HIT ? Math.exp(-ht * 7) : 0; body.position.y = lift / 1.25 + dip + (landed ? 0 : Math.abs(Math.sin(t * 9)) * 0.006) - 0.05 * crouch; const sq = 1 - 0.05 * crouch; body.scale.set(2 - sq, sq, 2 - sq);
  const breathe = 0.006 * Math.sin(t * 3.2);
  kid.rotation.y = lerp(0.3, 0.08, landed ? ease(lt / 0.2) : 0) + spin; 
  // gaze: head follows the wheel; eyes lock onto a capsule, ride with it, then flick to the next one
  const up = landed ? 1 - ease(lt / 0.18) : 1, look = f >= T0 && f < T1 ? ease((f - T0) / 6) * (1 - ease((f - T1 + 4) / 4)) : 0, sway = ((fi % 1) + 1) % 1;
  head.rotation.set(-0.3 * up + 0.34 * look - 0.16 * (inS ? 1 : 0) + (f >= HIT ? 0.3 * crouch : 0) + breathe, 0.3 * up + (landed ? 0 : 0.05 * Math.sin(t * 2.2)), 0.07 * up - (f >= FREEZE ? 0.07 * ease((f - FREEZE) / 8) : 0) + 0.02 * Math.sin(t * 1.7));
  const gx = up * (0.02 + 0.3 * (sway - 0.5) * (spd < 0.34 ? 1 : 0.7)) + (landed ? 0.05 * Math.sin(Math.floor(t * 2.3) * 2.1) * (f < T0 || f > HIT ? 1 : 0) : 0), gy = -0.17 * up + 0.3 * look - 0.1 * (inS ? 1 : 0);
  const shockE = landed ? clamp(backOut(lt / 0.16)) * (1 - 0.55 * ease((f - HIT) / 8)) : spd < 0.12 ? 0.45 : 0.25, bl = blink(f), mk2 = f >= T1 ? ease((f - T1) / 12) * (1 - 0.0 * ht) : 0;
  drawEye(0.46 + (landed ? 0.1 * Math.sin(clamp(lt / 0.25) * Math.PI) : 0.04 * Math.sin(t * 5)) - 0.06 * mk2, 0.4 * mk2); eyeM.emissiveIntensity = 0.16 + 0.35 * mk2 * (f >= FREEZE ? 0.4 + 0.6 * Math.exp(-(f - FREEZE) / 8) : 1);
  EYES.forEach(({ ballE, lid, cl }) => { ballE.rotation.set(gy, gx, 0); lid.rotation.x = lerp(-0.42 - 0.5 * shockE + gy * 0.35, 0.62, bl); cl.visible = bl < 0.6; });
  const det = f >= FREEZE - 5 ? ease((f - FREEZE + 5) / 6) : 0; BROWS.forEach(({ bg, s }) => { bg.position.y = 0.012 + 0.04 * (landed && f < HIT ? clamp(backOut(lt / 0.16)) : 0) + (landed ? 0 : 0.012 * Math.sin(t * 4)) - 0.012 * det; bg.rotation.z = s * 0.07 * det; });
  const mo = !landed ? (spd < 0.1 ? 'half' : 'smile') : f < LAND + 3 ? 'half' : f < T0 + 5 ? 'open' : f < T1 ? 'half' : f < HIT ? 'open' : f >= FREEZE - 4 && f < FREEZE + 8 ? 'half' : 'smile'; for (const k in FACE) FACE[k].visible = k === mo; cavity.visible = mo !== 'smile';
  ARMS.forEach(({ sh, el, wr, s, hand }, i) => { const [a, b, c, d, e, g, q] = pose(f, i); sh.rotation.set(a + nerv * Math.sin(t * 14 + i) + breathe, 0, b * s); el.rotation.set(c, 0, d * s); wr.rotation.set(e, g, 0); hand(clamp(q + (landed ? 0 : 0.06 * Math.sin(t * 7 + i))), clamp(1 - q)); });
  LEGS.forEach(({ leg, knee }, i) => { const s = i ? 1 : -1, fl = lift / 0.17, st = f >= HIT ? ease((f - HIT) / 6) : 0; leg.rotation.set(-0.5 * fl * (i ? 1 : 0.25) - 0.25 * crouch, 0, s * 0.13 * st); knee.rotation.x = 0.95 * fl * (i ? 1 : 0.35) + 0.5 * crouch; });
  setCape(t, clamp((inS ? 0.95 * Math.sin(clamp(sp * 1.15) * Math.PI * 0.75 + 0.3) : 0) + (f >= HIT ? 0.75 * Math.exp(-ht * 2.6) + 0.17 : 0)), f >= HIT ? 0.55 + 0.6 * Math.exp(-ht * 2) : 1);
  eh2.rotation.z = -t * 6; eh1.rotation.z = -t * 0.8; embHalo.material.opacity = f >= T1 ? 0.35 + 0.35 * (f >= FREEZE ? Math.exp(-(f - FREEZE) / 10) : 0) : 0;
  updateCloth();
  // ---- FX
  const mg = f >= T0 ? ease((f - T0) / 8) * (1 - 0.6 * ease((f - HIT) / 12)) : 0; magic.material.opacity = 0.75 * mg; magic.rotation.z = -wt * 1.6; magic.scale.setScalar(0.6 + 0.4 * backOut((f - T0) / 12));
  tc.set('#58e6ff').lerp(new THREE.Color('#ffc94a'), mg); padRing.material.color.copy(tc).multiplyScalar(1.4 + 1.2 * mg); magL.intensity = 2.2 * mg + (f >= HIT ? 8 * Math.exp(-ht * 8) : 0); beam.material.opacity = 0.2 * (inS || ch > 0.5 ? Math.sin(clamp((f - T0 - 6) / (HIT - T0 - 6)) * Math.PI) : 0);
  RINGS.forEach((m, i) => { const u = (f - T1 + 4) / 26 - i * 0.2; m.visible = u > 0 && u < 1; m.position.set(-0.1, 0.08 + 1.75 * u, 0.8); m.scale.setScalar(1.15 - 0.45 * Math.sin(u * Math.PI)); m.material.opacity = Math.sin(clamp(u) * Math.PI); });
  shock.visible = f >= HIT; shock.scale.setScalar(0.2 + 2.4 * (1 - Math.pow(1 - clamp(ht / 0.5), 3))); shock.material.opacity = 0.9 * clamp(1 - ht / 0.5);
  // sparks: k0 stream from the capsule to him, k1 swirl around him, k2 burst on landing which then hangs frozen
  const wf = wt * FPS; SP.forEach((q, i) => { let x = 0, y = -5, z = 0, b = 0; const c = q.k === 1 ? [1, 0.75, 0.25] : q.d > 0.6 ? [0.45, 0.9, 1] : [1, 0.8, 0.35];
    if (q.k === 0) { const u = (wf - T0 + 2 - q.d * 18) / 13; if (u > 0 && u < 1) { const e = u * u, s2 = (1 - e) * 0.22 * (1 + q.r); x = lerp(0, FXC.x, e) + Math.cos(q.a + u * 9) * s2; y = lerp(2.25, 0.95, e) + Math.sin(u * Math.PI) * 0.25 + Math.sin(q.a + u * 9) * s2; z = lerp(-0.1, 0.8, e) + 0.35 * Math.sin(u * Math.PI); b = 2.6 * Math.sin(u * Math.PI); } }
    else if (q.k === 1) { const v = (q.h + (wf - T0) / 40) % 1, on = ease((wf - T0) / 10) * (1 - ease((wf - HIT) / 6)); const a = q.a + wf * 0.22 + v * 5; x = FXC.x + Math.cos(a) * (0.38 + 0.22 * q.r); y = 0.05 + v * 1.8; z = FXC.z + Math.sin(a) * (0.38 + 0.22 * q.r); b = 1.9 * on * Math.sin(v * Math.PI); }
    else { const u = (wf - HIT) / FPS; if (u > 0) { const v = 0.6 + 2.0 * q.r, dr = (1 - Math.exp(-u * 3.2)) / 3.2; x = FXC.x + Math.cos(q.a) * v * dr * 1.5; z = FXC.z + Math.sin(q.a) * v * dr * 1.3; y = 0.15 + q.h * 1.2 + (0.6 + 1.8 * q.h) * dr - 0.55 * u * u; if (y < 0.03) y = 0.03; b = 1.7 + (fz ? 0.5 : 0); if (fz) { c[0] = lerp(c[0], 0.45, fz); c[1] = lerp(c[1], 0.92, fz); c[2] = 1; } } }
    spP.set([x, y, z], i * 3); spC.set(c.map(v => v * b), i * 3); }); spG.attributes.position.needsUpdate = spG.attributes.color.needsUpdate = true;
  CONF.forEach(({ m, v, r }, i) => { const ct = wt - LAND / FPS - (i % 6) * 0.012; m.visible = ct > 0; if (m.visible) { const d = (1 - Math.exp(-ct * 1.1)) / 1.1; m.position.set(v[0] * d, Math.max(0.01, 2.25 + v[1] * d - 1.55 * ct * ct), -0.05 + v[2] * d); m.rotation.set(r[0] * ct, r[1] * ct, r[2] * ct); } });
  // ---- camera
  const inT = ease((f - T0 + 2) / 16), orb = f >= HIT ? 0.32 * ease((f - HIT) / (NF - HIT + 20)) : 0, sh2 = (landed ? 0.022 * Math.exp(-lt * 8) : 0) + (f >= HIT ? 0.03 * Math.exp(-ht * 8) : 0), shx = sh2 * Math.sin(f * 2.4), shy = sh2 * Math.cos(f * 3.1);
  const cr = clamp((t - 2.0) / 0.7) * (landed ? 1 - ease(lt / 0.4) : 1), dist = lerp(lerp(5.35, 5.05, ease(t / 2)) - 0.35 * ease(cr), 4.55, inT), ang = lerp(0.03, orb - 0.05, inT);
  const tx = lerp(-0.02, -0.08, inT), ty = lerp(1.5, 1.22, inT); camera.position.set(tx + Math.sin(ang) * dist + shx, lerp(1.56, 1.12, inT) + shy, Math.cos(ang) * dist - lerp(0, 0.0, inT)); camera.lookAt(tx, ty, 0.1); camera.updateProjectionMatrix();
  bokeh.uniforms.focus.value = camera.position.distanceTo(tmp.set(-0.1, 1.2, lerp(0.35, 0.85, inT)));
  grade.uniforms.uFlash.value = (landed ? 0.2 * Math.exp(-lt * 10) : 0) + (f >= HIT ? 0.3 * Math.exp(-ht * 11) : 0); grade.uniforms.uCool.value = fz; grade.uniforms.uPulse.value = f >= FREEZE ? (f - FREEZE) / 14 : -1;
}
// true motion blur: several sub-frames averaged while things move fast
function frame(f) {
  const v = Math.abs(carPos(f + 0.5) - carPos(f - 0.5)), n = v > 0.2 ? 5 : v > 0.09 ? 3 : (f >= T1 + 3 && f < T2 - 1) ? 3 : 1;
  for (let k = 0; k < n; k++) { setScene(n > 1 ? f + (k / n - 0.5 + 0.5 / n) * 0.7 : f); composer.render(); octx.globalAlpha = 1 / (k + 1); octx.drawImage(renderer.domElement, 0, 0); } octx.globalAlpha = 1;
  caption(f); return out.toDataURL('image/jpeg', 0.93);
}
window.SOUNDCUES = () => ({ LAND, T0, T1, T2, HIT, FREEZE, NF, VA, VB, VC, pos: Array.from({ length: (LAND + 10) * 20 }, (_, i) => -carPos(i / 20)) });
window.renderFrame = frame; window.NF = NF; window.READY = true;
