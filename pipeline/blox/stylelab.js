// Style lab: the same In This Town shot in several candidate 2.5D looks (STYLE_EVOLUTION.md, step A).
// page.html?ep=stylelab.js&style=N   t=0 wide street shot, t=1 close-up.
import { THREE, makeStage, makeChar, buildTown, PAL, exprAt } from './kit.js';
export const FPS = 30, DURATION = 2;
const q = new URLSearchParams(location.search), STYLE = +(q.get('style') || 0);

// per style: material mode + post settings
// mat: 'keep' | 'toon2' | 'toon3' | 'flat'; mode = post shader branch
const ST = [
  { mat: 'keep' },                                                        // 0 current look
  { mat: 'toon2', mode: 1, line: 1.2, lineCol: [0.08, 0.06, 0.12], sat: 1.25 },   // 1 anime cel 3D
  { mat: 'toon2', soft: 0.8, mode: 2, line: 2.2, lineCol: [0.05, 0.05, 0.07], noMap: true }, // 2 moebius line
  { mat: 'toon3', mode: 3, line: 1.4, lineCol: [0.22, 0.12, 0.10] },     // 3 painted + ink
  { mat: 'toon2', mode: 4, line: 2.0, lineCol: [0.04, 0.05, 0.10], noMap: true }, // 4 graphic noir duotone (brand palette)
  { mat: 'toon3', mode: 5, line: 1.3, noMap: true },                      // 5 blueprint / chalk
  { mat: 'toon3', mode: 6, line: 1.8, lineCol: [0.06, 0.06, 0.06], noMap: true }, // 6 ink wash + one accent
  { mat: 'toon3', mode: 7, line: 1.8, lineCol: [0.07, 0.06, 0.06], noMap: true }, // 7 linocut / woodcut
  { mat: 'toon3', mode: 8, line: 1.2, noMap: true },                      // 8 risograph 2 inks
  { mat: 'toon2', mode: 9, line: 1.6, noMap: true },                      // 9 neon outline night
][STYLE];

const grad = (steps) => { const d = new Uint8Array(steps.length * 4); steps.forEach((v, i) => d.set([v, v, v, 255], i * 4)); const t = new THREE.DataTexture(d, steps.length, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };

export function build(gl, W, H, opt = {}) {
  const st = makeStage(gl, W, H, { ...opt, ao: STYLE === 0 ? opt.ao : false, fov: 42, shadowBox: 30 });
  const { renderer: R, scene, camera } = st;
  const town = buildTown(scene, {});
  const kid = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSwoop', shirt: '#2f8f9a', badge: true, face: 'blk', pants: '#2b3550', freckles: true });
  kid.root.position.set(1.9, 0.2, 0); kid.root.rotation.y = 0.35; scene.add(kid.root);
  const pal = new THREE.Color();
  if (ST.mat !== 'keep') {
    const g2 = grad(ST.soft ? [Math.round(255 * ST.soft), 255] : [120, 255]), g3 = grad([95, 175, 255]), cache = new Map();
    scene.traverse((o) => {
      if (!o.isMesh || !o.material || o.material.isShaderMaterial) return;
      const swap = (m) => {
        if (!m || m.isShaderMaterial || !(m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshLambertMaterial)) return m;
        if (!cache.has(m.uuid)) {
          const c = m.color.clone();
          if (ST.mode === 2) { c.offsetHSL(0, -0.12, 0.08); }          // pastel
          cache.set(m.uuid, new THREE.MeshToonMaterial({ color: c, map: (ST.noMap && m.map && (m.map.repeat.x > 1.01 || m.map.repeat.y > 1.01)) ? null : m.map, gradientMap: ST.mat === 'toon3' ? g3 : g2, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, transparent: m.transparent, opacity: m.opacity, side: m.side, alphaTest: m.alphaTest }));
        }
        return cache.get(m.uuid);
      };
      o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
    });
    scene.environment = null;
  }
  // buffers for the post pass
  const rtC = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
  const rtN = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H) });
  const normalMat = new THREE.MeshNormalMaterial();
  const post = new THREE.ShaderMaterial({
    uniforms: { tC: { value: rtC.texture }, tN: { value: rtN.texture }, tD: { value: rtN.depthTexture }, res: { value: new THREE.Vector2(W, H) }, cn: { value: 0.05 }, cf: { value: 900 },
      mode: { value: ST.mode ?? 0 }, line: { value: (ST.line ?? 1.5) * W / 540 }, lineCol: { value: new THREE.Vector3(...(ST.lineCol ?? [0, 0, 0])) }, sat: { value: ST.sat ?? 1.0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `#include <packing>
      uniform sampler2D tC, tN, tD; uniform vec2 res; uniform float cn, cf, line, sat; uniform int mode; uniform vec3 lineCol; varying vec2 vUv;
      vec3 srgb(vec3 c){ c = c * 1.1 / (1. + c * 0.12); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      float dep(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tD, uv).x, cn, cf); }
      vec3 nor(vec2 uv){ return texture2D(tN, uv).xyz * 2. - 1.; }
      float edge(vec2 uv, float w){ vec2 px = w / res; float d0 = dep(uv); vec3 n0 = nor(uv); float e = 0.;
        vec2 o[8]; o[0]=vec2(1,0); o[1]=vec2(-1,0); o[2]=vec2(0,1); o[3]=vec2(0,-1); o[4]=vec2(.7,.7); o[5]=vec2(-.7,.7); o[6]=vec2(.7,-.7); o[7]=vec2(-.7,-.7);
        for (int i = 0; i < 8; i++) { vec2 u = uv + o[i] * px; float d = dep(u); vec3 n = nor(u);
          e = max(e, smoothstep(0.03 * d0 + 0.04, 0.06 * d0 + 0.08, abs(d - d0)));
          e = max(e, smoothstep(0.25, 0.5, 1. - dot(n, n0))); }
        return e * smoothstep(160., 60., d0); }
      vec3 satur(vec3 c, float s){ float l = dot(c, vec3(.299,.587,.114)); return mix(vec3(l), c, s); }
      float lum(vec3 c){ return dot(c, vec3(.299,.587,.114)); }
      vec3 kuwa(vec2 uv){ vec2 px = 1. / res; vec3 best = vec3(0); float bv = 1e9;
        for (int q = 0; q < 4; q++) { vec2 dir = vec2(q == 0 || q == 2 ? -1. : 1., q < 2 ? -1. : 1.); vec3 m = vec3(0), m2 = vec3(0);
          for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec3 c = srgb(texture2D(tC, uv + dir * vec2(i, j) * px * 1.6).rgb); m += c; m2 += c * c; }
          m /= 16.; m2 /= 16.; vec3 v = m2 - m * m; float vv = v.r + v.g + v.b; if (vv < bv) { bv = vv; best = m; } }
        return best; }
      void main(){
        vec2 uv = vUv, P = uv * res; vec3 c = srgb(texture2D(tC, uv).rgb); float g = hash(floor(P)); float sky = step(600., dep(uv));
        vec3 o = c; float e;
        if (mode == 1) { e = edge(uv, line); o = satur(c, sat) * 1.05; o = mix(o, lineCol, e); }
        else if (mode == 2) { e = edge(uv, line); o = mix(satur(c, 0.85) * 0.92 + 0.08, vec3(0.97, 0.93, 0.84), sky * 0.55); o = mix(o, lineCol, e); }
        else if (mode == 3) { vec3 k = kuwa(uv); float br = hash(floor(P / vec2(3., 9.))) * 0.06 - 0.03; e = edge(uv, line);
          o = satur(k, 1.15) * (1. + br); o = mix(o, lineCol, e * 0.85); o *= 0.96 + 0.06 * g; }
        else if (mode == 4) { e = edge(uv, line); float l = lum(c);
          vec3 pal[5]; pal[0]=vec3(.055,.086,.19); pal[1]=vec3(.31,.84,.91); pal[2]=vec3(1.,.71,.28); pal[3]=vec3(.96,.94,.86); pal[4]=vec3(.85,.25,.22);
          vec3 best = pal[0]; float bd = 1e9; for (int i = 1; i < 5; i++) { float d = distance(c, pal[i]); if (d < bd) { bd = d; best = pal[i]; } }
          o = l < 0.30 ? pal[0] : best; if (sky > .5) o = mix(pal[2], pal[3], smoothstep(.3, .9, uv.y)); o = mix(o, lineCol, e); }
        else if (mode == 5) { e = edge(uv, line); float l = lum(c); vec3 bg = vec3(.07, .16, .33);
          float grid = max(step(.96, fract(P.x / 40.)), step(.96, fract(P.y / 40.))) * 0.12;
          float h1 = step(fract((P.x + P.y) / 7.), 0.35) * step(l, 0.45), h2 = step(fract((P.x - P.y) / 7.), 0.35) * step(l, 0.25);
          o = bg + grid * vec3(.6,.8,1.) + vec3(.85,.93,1.) * max(e, max(h1, h2) * 0.55); o += (g - .5) * 0.04; }
        else if (mode == 6) { e = edge(uv, line * (0.7 + 0.6 * hash(floor(P / 9.)))); float l = lum(c); vec3 hsv = c; float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
          float wash = floor(l * 4. + g * 0.3) / 4.; vec3 paper = vec3(.95, .92, .85); o = mix(vec3(.25, .25, .27), paper, wash * 0.9 + 0.1);
          float acc = step(0.45, (mx - mn)) * step(c.g, c.r * 0.7) ; o = mix(o, vec3(.82, .16, .14), acc * 0.9); o = mix(o, lineCol, e); }
        else if (mode == 7) { e = edge(uv, line); float l = lum(c); float wv = sin(P.x * 0.05 + P.y * 0.01) * 2.;
          float hatch = step(fract((P.y + wv) / 6.), 0.75 - l * 0.9); vec3 paper = vec3(.94, .9, .8), ink = vec3(.08, .07, .07);
          o = mix(paper, ink, max(hatch * step(l, 0.75), step(l, 0.12))); if (sky > .5) o = mix(vec3(.95,.62,.28), paper, smoothstep(.55,.95,uv.y)); o = mix(o, ink, e); o *= 0.95 + 0.07 * g; }
        else if (mode == 8) { float l = lum(srgb(texture2D(tC, uv).rgb)), l2 = lum(srgb(texture2D(tC, uv + vec2(3., -2.) / res).rgb)); e = edge(uv + vec2(3., -2.) / res, line);
          float a = smoothstep(0.75, 0.2, l + (g - .5) * .25), b = smoothstep(0.55, 0.1, l2 + (hash(P + 3.) - .5) * .25);
          vec3 paper = vec3(.97, .95, .9), pink = vec3(1., .33, .55), teal = vec3(.0, .55, .62);
          o = paper * mix(vec3(1), pink, a * .85) * mix(vec3(1), teal, max(b, e) * .9); }
        else if (mode == 9) { e = edge(uv, line); float l = lum(c); vec3 base = vec3(.03, .04, .09) + c * 0.12;
          vec3 neon = mix(vec3(.31,.84,.91), vec3(1.,.71,.28), step(0.55, c.r - c.b + 0.4)); float glow = 0.;
          for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) glow += edge(uv + vec2(i, j) * 2.5 / res, line);
          o = base + neon * (e * 1.3 + glow / 25. * 0.6); if (sky > .5) o = mix(vec3(.02,.02,.06), vec3(.10,.05,.22), uv.y); }
        gl_FragColor = vec4(clamp(o, 0., 1.), 1.); }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post), pscene = new THREE.Scene(), pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); pscene.add(quad);
  const shots = [
    () => { camera.fov = 42; camera.position.set(-0.9, 1.45, 7.4); camera.lookAt(2.1, 1.7, -3); },
    () => { camera.fov = 34; camera.position.set(0.6, 1.6, 4.9); camera.lookAt(1.9, 1.55, 0); },
  ];
  function frame(t) {
    const i = Math.min(1, Math.floor(t)); shots[i](); camera.updateProjectionMatrix(); town.update(3);
    kid.pose({ t: 1.2, blink: 0, ...exprAt(0.5, [[0, i ? 'smug' : 'happy']]) });
    st.aim(new THREE.Vector3(1.9, 0, -2));
    if (STYLE === 0) { st.render(); return; }
    R.setRenderTarget(rtC); R.render(scene, camera);
    const skyM = []; scene.traverse((o) => { if (o.isMesh && o.material?.isShaderMaterial) { skyM.push(o); o.visible = false; } });
    scene.overrideMaterial = normalMat; R.setRenderTarget(rtN); R.setClearColor(0x000000, 0); R.clear(); R.render(scene, camera); scene.overrideMaterial = null;
    skyM.forEach((o) => (o.visible = true));
    R.setRenderTarget(null); R.render(pscene, pcam);
  }
  return { frame };
}
