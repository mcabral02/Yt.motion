// World #46 of Curio's Catalogue: "laughing out loud is against the law" (standalone sequel of the laughing breakout, 16.9k views):
// the hero makes Principal Hart laugh, Grandpa Lou reveals why Hart banned laughing, and one terrible joke ends the law. Kit v7
// (template: itt_principal.js: cafeteria, office, hallway reused; new: Grandpa's kitchen, sepia school-stage flashback).
import { THREE, tex, makeStage, makeChar, room, rbox, ball, cyl, at, rot, mat, tree, bush, bench, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './laugh_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WT = (i, pre, n = 0, f = 0.8) => { const h = WORDS.filter((w) => w.s >= S0(i) - 0.05 && w.s < S1(i) && w.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(pre)); return h[n] ? h[n].s : MID(i, f); };

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 22, dof: true });
  const R = DY.renderer;
  const IN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 12, dof: true });
  DY.expo = 1.05; IN.expo = 0.95;
  const DS = DY.scene, IS = IN.scene;
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const put = (sc, m, x, y, z) => { m.position.set(x, y, z); sc.add(m); return m; };
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16, y = 4.6) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); sc.add(p); return p; };

  // ---------- outside: the school front with its steps (faces +z) and the lawn ----------
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 50, 50) })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; DS.add(g); }
  put(DS, rbox(34, 9, 8, '#c98a6a', 0.06, { map: tex('brick', 18, 14), bump: 2, rough: 0.85, coat: 0 }), 0, 4.5, -7); put(DS, rbox(35, 0.6, 9, '#3d5a80', 0.06), 0, 9.2, -7);
  for (const x of [-13, -9.5, -6, 6, 9.5, 13]) for (const y of [2.6, 6.4]) { put(DS, rbox(2.2, 2.2, 0.16, '#f4f1ea', 0.03), x, y, -2.98); put(DS, rbox(1.9, 1.9, 0.12, '#a9dcff', 0.02, { rough: 0.2, coat: 0.6, emissive: '#6fc3ff', ei: 0.2 }), x, y, -2.92); put(DS, rbox(0.1, 1.9, 0.14, '#f4f1ea', 0.01), x, y, -2.9); }
  for (const s of [-1, 1]) { put(DS, rbox(1.45, 3.2, 0.2, '#2f6b4f', 0.04), s * 0.78, 2.05, -2.95); put(DS, rbox(1.0, 1.1, 0.12, '#bfe9ff', 0.03, { emissive: '#6fc3ff', ei: 0.2 }), s * 0.78, 2.7, -2.86); put(DS, cyl(0.28, 0.3, 4.6, '#f4f1ea'), s * 2.6, 2.75, -1.2); }
  put(DS, rbox(6.6, 0.5, 2.6, '#f4f1ea', 0.05), 0, 5.2, -1.6); put(DS, sign('TOWN SCHOOL', '#0E1630', '#FFB547', 5.6, 0.9, 0.7), 0, 6.4, -2.88); logoOn(DS, 3.9, 6.4, -2.86, 1.0);
  put(DS, rbox(7.0, 0.46, 3.0, '#cfd2d8', 0.04, { map: tex('speckle', 4, 2) }), 0, 0.23, -1.5); put(DS, rbox(7.8, 0.22, 1.2, '#b9bdc8', 0.04, { map: tex('speckle', 4, 1) }), 0, 0.11, 0.5); // landing (seat height 0.46) and lower step
  put(DS, rbox(5.0, 0.08, 16, '#d9d4c8', 0.02, { cast: false, map: tex('speckle', 3, 8) }), 0, 0.02, 9); for (const [x, z, s, k] of [[-9, 0, 0.9, 3], [9.5, 0.5, 1.0, 5], [-15, 3, 1.1, 7], [15, 4, 1.0, 9]]) DS.add(tree(x, z, s, k, true)); for (const x of [-5.4, -7.2, 5.4, 7.2]) DS.add(bush(x, -1.9, 1.1));
  const bal = ball(0.35, '#e63946'); DS.add(bal);

  // ---------- cafeteria (x=0) ----------
  room(IS, { w: 14, d: 10, window: 'left', wall: '#e3d3ae', floor: '#7d868c' }); light(IS, 0, 1, '#fff2dc', 12);
  put(IS, rbox(7.0, 0.1, 1.3, '#4f9ad6', 0.03), 0, 0.97, -0.6); for (const x of [-3.2, 3.2]) put(IS, rbox(0.14, 0.95, 1.0, '#5a5f6a', 0.02), x, 0.47, -0.6); put(IS, rbox(7.0, 0.1, 0.7, '#2f6fa8', 0.03), 0, 0.42, -1.95); for (const x of [-3, 0, 3]) put(IS, rbox(0.12, 0.4, 0.5, '#5a5f6a', 0.02), x, 0.2, -1.95);
  put(IS, rbox(8, 1.15, 0.9, '#d9dce4', 0.04), 0, 0.57, -4.3); put(IS, sign('CAFETERIA', '#2f6b4f', '#ffffff', 3.0, 0.6, 0.7), -2.2, 3.9, -4.88); logoOn(IS, 4.6, 3.4, -4.86, 0.9);
  const menuA = put(IS, sign('QUIET LUNCH ONLY', '#e63946', '#ffffff', 3.4, 0.7, 0.65), 1.6, 2.9, -4.87), menuB = put(IS, sign('LAUGHING ALLOWED', '#0E1630', '#FFB547', 3.4, 0.7, 0.65), 1.6, 2.9, -4.87);
  const pizzas = new THREE.Group(); IS.add(pizzas); for (const x of [-2.3, -0.1, 2.1]) { const g = new THREE.Group(); g.add(cyl(0.5, 0.5, 0.05, '#d9a05a')); g.add(at(cyl(0.43, 0.43, 0.03, '#f2c14e'), 0, 0.03, 0)); for (let k = 0; k < 6; k++) g.add(at(cyl(0.08, 0.08, 0.02, '#c1272d'), 0.26 * Math.cos(k * 1.05), 0.055, 0.26 * Math.sin(k * 1.05))); g.position.set(x, 1.06, -0.4); pizzas.add(g); }
  // ---------- classroom (x=-40): desks face the camera, posters on the back wall ----------
  room(IS, { w: 12, d: 10, window: 'left', wall: '#d6e4c9', floor: '#a7713f' }).group.position.x = -40; light(IS, -40);
  const DESK = [[-40, -0.9], [-42.1, -3.0], [-37.9, -3.0]]; for (const [x, z] of DESK) { put(IS, rbox(1.3, 0.08, 0.75, '#b9793d', 0.02), x, 0.97, z + 0.95); for (const s of [-1, 1]) put(IS, rbox(0.06, 0.93, 0.65, '#5a5f6a', 0.02), x + s * 0.58, 0.47, z + 0.95); put(IS, rbox(0.8, 0.1, 0.7, '#3f6fb5', 0.03), x, 0.4, z); put(IS, rbox(0.8, 0.8, 0.08, '#3f6fb5', 0.03), x, 1.0, z - 0.5); for (const s of [-1, 1]) put(IS, rbox(0.07, 0.36, 0.5, '#5a5f6a', 0.01), x + s * 0.33, 0.18, z); }
  put(IS, rbox(4.6, 1.9, 0.08, '#2f4f3a', 0.02), -40, 3.4, -4.86); put(IS, sign('RULE 1: NO LAUGHING', '#2f4f3a', '#ffffff', 4.2, 0.6, 0.6), -40, 3.75, -4.8); put(IS, sign('- PRINCIPAL HART', '#2f4f3a', '#FFD23F', 3.0, 0.45, 0.65), -39.6, 3.05, -4.8); logoOn(IS, -36.2, 3.4, -4.86, 0.8);
  const cageT = new THREE.Group(); IS.add(cageT); cageT.add(at(rbox(1.7, 0.95, 1.0, '#b9793d', 0.03), 0, 0.47, 0)); cageT.add(at(rbox(1.4, 0.08, 0.9, '#e8c07a', 0.02), 0, 1.0, 0)); for (let k = 0; k <= 8; k++) for (const z of [-0.42, 0.42]) cageT.add(at(cyl(0.012, 0.012, 0.95, '#dfe3ea', { cast: false }), -0.66 + k * 0.165, 1.5, z)); cageT.add(at(rbox(1.42, 0.06, 0.92, '#e63946', 0.02), 0, 2.0, 0)); cageT.position.set(-40.9, 0, -1.6);
  const ham = new THREE.Group(); { const b = ball(0.26, '#d99a55', { rough: 0.9 }); b.scale.set(1.0, 0.95, 1.1); ham.add(b); const belly = ball(0.18, '#fff3d6', { rough: 0.9 }); ham.add(at(belly, 0, -0.05, 0.15)); for (const s of [-1, 1]) { ham.add(at(ball(0.07, '#c98245'), s * 0.15, 0.24, 0.02)); ham.add(at(ball(0.045, '#111114'), s * 0.1, 0.08, 0.26)); ham.add(at(ball(0.05, '#ffd6c2'), s * 0.14, -0.12, 0.24)); ham.add(rot(at(rbox(0.13, 0.03, 0.03, '#3a2618', 0.01), s * 0.1, 0.16, 0.27), 0, 0, s * 0.5)); } for (const [x, r] of [[-0.08, 0.3], [0, 0], [0.08, -0.3]]) ham.add(rot(at(rbox(0.07, 0.16, 0.07, '#e0b85a', 0.02), x, 0.31, 0.06), 0, 0, r)); ham.add(at(ball(0.025, '#e0607e'), 0, 0.02, 0.29)); } IS.add(ham);
  // ---------- principal's office (x=-80) ----------
  room(IS, { w: 11, d: 9, window: 'left', wall: '#b9c6d6', floor: '#6b4a2f' }).group.position.x = -80; light(IS, -80, 1, '#ffe9c4', 13);
  put(IS, rbox(3.6, 0.12, 1.3, '#6b3a24', 0.03), -80, 1.12, -1.2); put(IS, rbox(3.3, 1.06, 1.0, '#7a4a2a', 0.03), -80, 0.53, -1.2); put(IS, sign('PRINCIPAL HART', '#FFD23F', '#1d1b1f', 1.6, 0.34, 0.7), -80, 0.75, -0.68); put(IS, rbox(1.5, 2.2, 0.3, '#8a1f25', 0.12), -80, 1.5, -3.2); put(IS, rbox(1.3, 0.2, 0.9, '#8a1f25', 0.08), -80, 0.5, -2.7);
  for (let k = 0; k < 2; k++) { put(IS, rbox(2.6, 0.08, 0.5, '#6b4a2f', 0.02), -76.9, 2.2 + k, -4.1); for (let b = 0; b < 8; b++) put(IS, rbox(0.2, 0.6 + 0.1 * (b % 3), 0.35, ['#e63946', '#3f6fb5', '#FFB547', '#2f6b4f'][(b + k) % 4], 0.02), -78.0 + b * 0.28, 2.56 + k, -4.1); } logoOn(IS, -82.2, 3.4, -4.36, 1.0); put(IS, sign('RULES RULES RULES', '#f4f1ea', '#1d1b1f', 2.0, 0.5, 0.6), -79.9, 4.2, -4.37);
  const mic = new THREE.Group(); mic.add(at(cyl(0.2, 0.24, 0.1, '#1d1b1f'), 0, 0.05, 0)); mic.add(at(cyl(0.03, 0.03, 0.6, '#8a8f99', { metal: 0.7 }), 0, 0.38, 0)); mic.add(at(ball(0.13, '#2b2b33'), 0, 0.72, 0)); mic.position.set(-80.75, 1.18, -0.95); IS.add(mic);
  // ---------- hallway (x=-120) ----------
  room(IS, { w: 16, d: 7, wall: '#d8d2c2', floor: '#8a9096' }).group.position.x = -120; light(IS, -124, 1, '#fff2dc', 10); light(IS, -116, 1, '#fff2dc', 10);
  for (let i = -7; i <= 7; i++) { put(IS, rbox(0.95, 2.5, 0.5, ['#e0607e', '#9b5de5'][(i + 8) % 2], 0.03), -120 + i, 1.25, -3.15); put(IS, rbox(0.3, 0.04, 0.02, '#1d1b1f', 0.01, { cast: false }), -120 + i, 2.2, -2.89); put(IS, rbox(0.06, 0.2, 0.04, '#c9ccd4', 0.01, { cast: false }), -119.7 + i, 1.3, -2.88); }
  logoOn(IS, -117.9, 3.7, -3.38, 0.9); put(IS, rbox(1.0, 0.7, 0.3, '#5a5f6a', 0.06), -120.4, 3.8, -3.3); put(IS, rot(cyl(0.26, 0.18, 0.12, '#1d1b1f'), Math.PI / 2, 0, 0), -120.4, 3.8, -3.12); // PA speaker
  put(IS, sign('NO LAUGHING ZONE', '#2a9d8f', '#ffffff', 2.4, 0.6, 0.65), -123.2, 3.6, -3.38);

  // ---------- props in hand ----------
  const hold = (m) => { IS.add(m); return m; };
  const lunch = new THREE.Group(); lunch.add(rbox(0.6, 0.42, 0.3, '#ff8a1e', 0.06)); lunch.add(at(rbox(0.62, 0.06, 0.32, '#c9600a', 0.02), 0, 0.04, 0)); lunch.add(at(rbox(0.3, 0.06, 0.08, '#1d1b1f', 0.02), 0, 0.27, 0)); hold(lunch);
  const pepper = new THREE.Group(); pepper.add(cyl(0.12, 0.14, 0.34, '#f4f1ea')); pepper.add(at(cyl(0.11, 0.12, 0.12, '#8a8f99', { metal: 0.6 }), 0, 0.22, 0)); hold(pepper);
  const mkF = () => { const g = new THREE.Group(); const b = ball(0.13, '#ffffff', { rough: 0.9, emissive: '#ffffff', ei: 0.15 }); b.scale.set(0.5, 2.0, 0.16); g.add(b); g.add(at(cyl(0.01, 0.01, 0.6, '#d9c2a0'), 0, -0.08, 0)); return g; }; const fea = mkF(), fea2 = mkF(); fea2.scale.setScalar(0.62); hold(fea); DS.add(fea2);
  const slip = new THREE.Group(); slip.add(rbox(0.75, 0.5, 0.03, '#ffd6e0', 0.01)); slip.add(at(sign('DETENTION', '#ffd6e0', '#d62828', 0.7, 0.3, 0.6), 0, 0.03, 0.02)); hold(slip);
  const sand = (s) => { const g = new THREE.Group(); g.add(rbox(0.34, 0.07, 0.34, '#e8c07a', 0.03)); g.add(at(rbox(0.37, 0.04, 0.37, '#5aa846', 0.01), 0, 0.05, 0)); g.add(at(rbox(0.34, 0.04, 0.34, '#f2c14e', 0.01), 0, 0.09, 0)); g.add(at(rbox(0.34, 0.07, 0.34, '#e8c07a', 0.03), 0, 0.15, 0)); g.scale.setScalar(s); return hold(g); }; const sA = sand(1), sB = sand(1);
  const carrot = new THREE.Group(); carrot.add(rot(cyl(0.02, 0.1, 0.5, '#ff8a1e'), Math.PI / 2, 0, 0)); carrot.add(at(rbox(0.14, 0.14, 0.14, '#3f9a45', 0.04), 0, 0, -0.3)); hold(carrot);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#1f2f55', top: 'jacket', inner: '#e8e4da', sash: '#FFB547', badge: true, face: 'blk', pants: '#2b3550' });
  const stone = makeChar({ name: 'stone', height: 1.1, skin: PAL.skins[0], hair: '#8a8a92', hair2: '#a5a5ad', style: 'blkSwoop', shirt: '#6b6f78', top: 'jacket', inner: '#f4f1ea', face: 'blkSharp', pants: '#4a4e56', shoe: '#1d1b1f' });
  const dex = makeChar({ name: 'dex', height: 0.95, skin: PAL.skins[1], hair: '#3a2618', style: 'blkBuzz', shirt: '#f4a261', face: 'blkSmug', pants: '#26262c', hat: 'cap', hatColor: '#e63946' });
  const leo = makeChar({ name: 'leo', height: 0.85, skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkMessy', shirt: '#2f6fe0', top: 'jacket', inner: '#f4f1ea', face: 'blk', pants: '#26262c', hat: 'capBack', hatColor: '#FFB547' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c' });
  const mia = makeChar({ name: 'mia', height: 0.84, skin: PAL.skins[3], hair: '#1d1b1f', hair2: '#33241a', style: 'blkMessy', shirt: '#d62828', top: 'hoodie', face: 'blkSoft', lash: true, glasses: true, pants: '#3d5a80' }); const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[4], hair: '#b5451d', hair2: '#d05a2a', style: 'blkLong', shirt: '#9b5de5', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const tea = makeChar({ name: 'tea', skin: PAL.skins[3], hair: '#6b4a2f', style: 'blkBob', shirt: '#b5564a', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, lash: true, pants: '#3a3d44' });
  { const m = new THREE.Group(); for (const s of [-1, 1]) m.add(rot(at(rbox(0.36, 0.13, 0.1, '#8a8a92', 0.05), s * 0.16, 0, 0), 0, 0, s * -0.22)); m.position.set(0, 0.5, 0.71); stone.head.add(m); } // the drawn blk face has no moustache: a real one
  const ALL = [hero, stone, dex, leo, K1, K2, mia, tea];
  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = DY, curItems = [], sparks = [], label = null, bubs = [], tags = [], orbs = null, pop = null, dust = null, flashA = 0, allow = [];
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, ly, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char || c.obj ? c : { name: c.name, char: c, floor: c.root.position.y })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const sparkAt = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  const inHand = (c, obj, dx = -0.62, dy = 0.9, dz = 0.5, tilt = 0, stg = curStage) => { if (obj.parent !== stg.scene) stg.scene.add(obj); const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(tilt, c.root.rotation.y, 0); };
  const bub = (c, txt, t, t0, o = {}) => { if (t >= t0 && t < (o.end ?? 1e9)) bubs.push([c, txt, t0, o.col ?? '#0E1630', o.s ?? 1]); };
  const tag = (c, txt, col = '#FFB547') => tags.push([c, txt, col]);
  const inside = () => { tag(stone, 'ME', '#FFB547'); tag(hero, 'PRINCIPAL', '#4FD6E8'); }; // who is inside which body, after the swap
  const SC = (c) => 0.45 * (c.height / 2.34);
  const sitOn = (c, x, z, yaw, seat = 0.45) => place(c, x, z, yaw, seat - 0.56 * SC(c));
  const sneeze = (c, t, t0, e0 = 'nervous', seed = 1, extra = {}) => { const bk = seg(t, t0 - 0.7, t0 - 0.08) * (1 - seg(t, t0, t0 + 0.08)), fw = seg(t, t0, t0 + 0.08) * (1 - seg(t, t0 + 0.3, t0 + 0.6)); P(c, t, [[0, e0], [t0 - 0.7, 'yawn'], [t0, 'shock']], t < t0 ? gesture('coverMouth', t, t0 - 0.5, 0.3) : null, seed, { nod: -0.35 * bk + 0.4 * fw, lean: -0.12 * bk + 0.22 * fw, ...extra }); if (t >= t0 && t < t0 + 0.9) pop = [c, t0]; };
  const swap = (a, b, t, t0) => { if (t >= t0 && t < t0 + 0.75) orbs = [a, b, t0]; flashA = t >= t0 + 0.6 ? 0.6 * (1 - clamp((t - t0 - 0.6) / 0.25)) : 0; };
  const PROPS = [lunch, pepper, fea, fea2, slip, sA, sB, carrot, bal, cageT, ham, pizzas, menuA, menuB, mic];
  // ---------- World #46 sets: Grandpa's kitchen (x=40), the old school stage for the flashback (x=80) ----------
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.6, wall: '#f2e6c9', floor: '#8a5a33' }).group.position.x = 40; light(IS, 40, 1, '#ffd9a8', 13);
  put(IS, rbox(3.2, 0.12, 1.5, '#7a4a2a', 0.03), 40, 1.0, -0.6); for (const [x, z] of [[-1.4, -0.6], [1.4, -0.6], [-1.4, 0.6], [1.4, 0.6]]) put(IS, rbox(0.12, 1.0, 0.12, '#5a3a22', 0.03), 40 + x, 0.5, -0.6 + z);
  const soup = new THREE.Group(); soup.add(cyl(0.3, 0.22, 0.2, '#f4f4f4')); soup.add(at(cyl(0.27, 0.27, 0.02, '#e07a2f'), 0, 0.09, 0)); IS.add(soup);
  const spoon = put(IS, rot(rbox(0.06, 0.04, 0.5, '#c9ccd4', 0.02, { metal: 0.6 }), 0.4, 0.3, 0), 40.3, 1.18, -0.2);
  put(IS, sign('HOME SWEET HOME', '#2f6b4f', '#ffffff', 2.8, 0.55, 0.6), 37.6, 3.8, -4.88); logoOn(IS, 43.6, 3.2, -4.86, 0.9);
  room(IS, { w: 14, d: 10, wall: '#5a2a3a', floor: '#6b4a2f' }).group.position.x = 80; light(IS, 80, 0, '#ffe9c4', 15); light(IS, 81, 3, '#ffe9c4', 10, 3.2);
  put(IS, rbox(9, 1.0, 4, '#8a5a33', 0.04, { map: tex('wood', 4, 2) }), 80, 0.5, -2.6); for (const s of [-1, 1]) put(IS, rbox(2.2, 5, 0.4, '#a3202a', 0.2), 80 + s * 4.6, 2.5, -2.4);
  put(IS, rbox(9.6, 0.8, 0.4, '#a3202a', 0.15), 80, 4.6, -2.4); put(IS, sign('SCHOOL TALENT SHOW', '#a3202a', '#FFD23F', 4.6, 0.6, 0.6), 80, 4.6, -2.18); logoOn(IS, 85.2, 3.3, -4.86, 0.8);
  // ---------- cast (STORY_WORLD looks) ----------
  const gpa = makeChar({ name: 'gpa', skin: PAL.skins[1], hair: '#ececec', style: 'blkBuzz', shirt: '#2f7d38', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, pants: '#5a4632' });
  { const b = new THREE.Group(); b.add(at(rbox(0.95, 0.42, 0.22, '#ececec', 0.12), 0, 0.2, 0.66)); b.add(at(rbox(0.6, 0.25, 0.2, '#ececec', 0.1), 0, -0.02, 0.62)); gpa.head.add(b); }
  const young = makeChar({ name: 'young', height: 0.85, skin: PAL.skins[2], hair: '#6a5a4a', hair2: '#8a7a6a', style: 'blkSwoop', shirt: '#f4f1ea', top: 'jacket', inner: '#d62828', face: 'blkSharp', pants: '#26304a', tie: true });
  ALL.push(gpa, young); PROPS.push(soup);
  const HC = -120; // hallway
  const say = (c, txt, t, t0, end) => bub(c, txt, t, t0, { end, s: 0.62 });
  const lineup = (t, e, g) => { [[mia, -1.6, 0.35], [hero, 0, 0], [dex, 1.6, -0.35]].forEach(([c, x, y], i) => { place(c, x, 0.9, y); P(c, t, e[i], g ? g[i] : null, [2, 1, 3][i]); }); };
  const caf = (t, a) => { menuA.visible = true; pizzas.visible = true; };

  // 0 + 16. hook: cafeteria, the principal mid-laugh, HA! bubble, every kid frozen (frame 0 = the rule happening)
  const hook = (t, a, b, back) => { caf(t, a); place(stone, 0.2, -2.9, 0); P(stone, t, [[a, 'laugh'], [a + 0.9, 'shock']], gesture(t < a + 0.9 ? 'fallBack' : 'coverMouth', t, a, 1.0), 9, { talk: t < a + 0.8 ? 1 : 0 }); say(stone, 'HA!', t, a, a + 1.1);
    [[K1, -1.5, 0.6, 0.3], [leo, 1.5, 0.6, -0.3]].forEach(([c, x, z, y], i) => { place(c, x, z, y + Math.PI); P(c, t, [[a, 'shock']], gesture('coverMouth', t, a + 0.1 * i, 2), i + 4); });
    label = back ? 'LAUGHING IS ILLEGAL' : t < MID(0, 0.55) ? 'LAUGHING IS ILLEGAL' : 'I MADE HIM LAUGH';
    camLerp(IN, t, a, b, V(0.3, 2.3, 3.6), V(0.3, 2.25, 2.9), V(0.2, 2.2, -2.9), V(0.2, 2.25, -2.9), 0.02); IN.focus(6, 0.001); items(stone, K1, leo); };
  shot(0, IN, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. it came out like a sneeze. "HA!" the whole cafeteria froze
  shot(S0(1), IN, (t) => { caf(t); const b1 = WT(1, 'ha', 0, 0.45);
    if (t < b1 + 0.3) { place(stone, 0.2, -2.9, 0); P(stone, t, [[S0(1), 'neutral'], [b1 - 0.4, 'embarrassed'], [b1, 'laugh']], gesture('fallBack', t, b1, 0.8), 9, { talk: t > b1 ? 1 : 0 }); say(stone, 'HA!', t, b1); close(IN, stone, t, S0(1), b1 + 0.3, 3.9, 3.4, 0.1, 0.1); items(stone); }
    else { [[K1, -2.2, 0.6, 0.4], [leo, 0, 1.0, 0], [K2, 2.2, 0.6, -0.4], [tea, -4.0, -0.4, 0.8]].forEach(([c, x, z, y], i) => { place(c, x, z, y); P(c, t, [[b1, 'shock']], null, i + 4, { idle: 0 }); });
      label = 'FROZEN'; camLerp(IN, t, b1 + 0.3, S1(1) + 0.3, V(0, 2.2, 6.8), V(0, 2.1, 6.0), V(0, 1.4, 0.4), V(0, 1.4, 0.4), 0.01); IN.focus(6, 0.0006); items(K1, leo, K2); } });
  // 2. the punishment: a week of silent detention, and he runs it
  shot(S0(2), IN, (t) => { place(stone, -80, -2.4, 0); P(stone, t, [[S0(2), 'smug']], gesture('proud', t, S0(2), D(2)), 9); inHand(stone, slip, -0.62, 1.1, 0.6);
    label = t < MID(2, 0.6) ? '1 WEEK SILENT DETENTION' : 'HE RUNS IT'; camLerp(IN, t, S0(2), S1(2) + 0.3, V(-79.2, 1.9, 2.6), V(-79.5, 1.95, 1.8), V(-80, 2.0, -2.4), V(-80, 2.05, -2.4), 0.02); IN.focus(4.4, 0.0012); items(stone); });
  // 3. Principal Hart turned purple. Who. Told. That. Joke?
  shot(S0(3), IN, (t) => { caf(t); const b1 = MID(3, 0.35); place(stone, 0.2, -2.9, 0); P(stone, t, [[S0(3), 'angry'], [b1, 'furious']], gesture(t < b1 ? 'hold' : 'point', t, t < b1 ? S0(3) : b1, D(3)), 9, { talk: t > b1 ? 0.8 : 0, shake: 0.2 });
    inHand(stone, mic, -0.62, 1.15, 0.55); mic.visible = true; say(stone, 'WHO. TOLD. THAT. JOKE?', t, b1 + 0.1); label = t < b1 ? 'PRINCIPAL HART' : null; flashA = 0;
    close(IN, stone, t, S0(3), S1(3) + 0.3, 3.4, 2.5, -0.2, 0.15); items(stone); });
  // 4. Mia looked at me. I looked at my shoes. Dex pointed straight at me.
  shot(S0(4), IN, (t) => { caf(t); const b1 = MID(4, 0.33), b2 = MID(4, 0.62);
    lineup(t, [[[S0(4), 'worried']], [[S0(4), 'nervous'], [b1, 'embarrassed']], [[S0(4), 'neutral'], [b2, 'smug']]], [t > S0(4) ? gesture('think', t, S0(4), 1) : null, gesture('slump', t, b1, D(4)), gesture('point', t, b2, D(4))]);
    mia.root.rotation.y = 0.35 - 0.9 * seg(t, S0(4), S0(4) + 0.3); dex.root.rotation.y = -0.35 - 1.0 * seg(t, b2 - 0.2, b2 + 0.1);
    label = t > b2 ? 'DEX' : t < b1 ? 'MIA' : null; camLerp(IN, t, S0(4), S1(4) + 0.3, V(0, 1.8, 9.6), V(0, 1.75, 8.8), V(0, 1.3, 0.9), V(0, 1.3, 0.9), 0.02); IN.focus(8, 0.0006); items(mia, hero, dex); });
  // 5. and the joke? it was about his moustache
  shot(S0(5), IN, (t) => { caf(t); place(stone, 0.2, -2.9, 0); P(stone, t, [[S0(5), 'furious']], null, 9, { shake: 0.3 }); const hp = headP(stone);
    close(IN, stone, t, S0(5), S1(5) + 0.3, 3.0, 2.4, 0, 0.0, 0.015, -0.2);
    label = t > MID(5, 0.5) ? 'HIS MOUSTACHE' : 'THE JOKE?'; sparkAt({ getWorldPosition: (v) => v.copy(hp).add(V(0, -0.35, 0.3)) }, t, MID(5, 0.6)); items(stone); });
  // 6. that night Grandpa Lou almost dropped his soup: "Hart laughed? do you know WHY laughing is banned?"
  shot(S0(6), IN, (t) => { const b1 = MID(6, 0.3); sitOn(gpa, 40.9, -1.85, 0, 0.5); place(hero, 38.6, 0.5, Math.PI / 2 + 0.3); soup.visible = true; soup.position.set(40.9, 1.15 - 0.15 * seg(t, b1 - 0.1, b1 + 0.15) * (1 - seg(t, b1 + 0.4, b1 + 0.8)), -1.0);
    gpa.pose({ t, sit: 1, blink: autoBlink(t, 9), ...exprAt(t, [[S0(6), 'neutral'], [b1, 'shock'], [b1 + 0.8, 'suspicious']]), ...mixPose(gesture(t < b1 + 0.6 ? 'flinch' : 'pointUp', t, t < b1 + 0.6 ? b1 : b1 + 0.6, 1.2)), talk: t > b1 + 0.2 ? 0.5 : 0 });
    P(hero, t, [[S0(6), 'nervous']], null, 1); label = t < b1 ? 'GRANDPA LOU' : null; say(gpa, 'HART LAUGHED?', t, b1 + 0.1, MID(6, 0.6)); say(gpa, 'DO YOU KNOW WHY?', t, MID(6, 0.62));
    camLerp(IN, t, S0(6), S1(6) + 0.3, V(39.6, 1.8, 2.6), V(39.8, 1.75, 1.9), V(40.8, 1.35, -1.6), V(40.8, 1.35, -1.6), 0.02); IN.focus(3.8, 0.0012); items(gpa, hero); });
  // 7-9. flashback, sepia: 40 years ago a boy laughed so hard he fell off the stage; everybody laughed at him; years later the law
  const stageY = 1.0;
  shot(S0(7), IN, (t) => { IN.grade({ sepia: 1 }); const b1 = MID(7, 0.5); const fall = seg(t, b1, b1 + 0.5);
    place(young, 80 + 1.2 * fall, -2.2 + 2.4 * fall, 0, stageY * (1 - fall) + 0.0, 1); young.root.rotation.x = -1.2 * fall; P(young, t, [[S0(7), 'laugh'], [b1, 'shock']], gesture(t < b1 ? 'fallBack' : 'panic', t, t < b1 ? S0(7) + 0.2 : b1, 1.2), 11, { talk: t < b1 ? 1 : 0 });
    label = t < MID(7, 0.3) ? '40 YEARS AGO' : null; camLerp(IN, t, S0(7), S1(7) + 0.3, V(80.4, 2.4, 7.4), V(80.8, 2.2, 6.6), V(80, 1.9, -1.8), V(81.0, 0.8, 0.2), 0.02); IN.focus(7, 0.0006); items(); });
  shot(S0(8), IN, (t) => { IN.grade({ sepia: 1 }); place(young, 81.2, 0.6, 0.2, 0, 1); young.root.rotation.x = -1.25; young.pose({ t, blink: autoBlink(t, 11), ...exprAt(t, [[S0(8), 'crying']]) });
    [[K1, 79.6, 2.4, 2.8], [leo, 80.6, 3.0, 3.0], [K2, 82.2, 3.0, -3.0], [tea, 83.0, 2.2, -2.7]].forEach(([c, x, z, y], i) => { place(c, x, z, y); P(c, t, [[S0(8), 'laugh']], gesture(i % 2 ? 'point' : 'clap', t, S0(8) + 0.1 * i, D(8)), i + 4, { talk: 1 }); });
    label = t > MID(8, 0.55) ? 'HE MADE IT A LAW' : 'EVERYBODY LAUGHED'; camLerp(IN, t, S0(8), S1(8) + 0.3, V(77.9, 2.7, -0.7), V(78.2, 2.6, -0.6), V(81.5, 1.0, 1.8), V(81.5, 1.0, 1.8), 0.02); IN.focus(5, 0.0008); items(K1, leo, K2, tea); });
  // 9. "That boy," Grandpa whispered, "was Hart."
  shot(S0(9), IN, (t) => { const b1 = MID(9, 0.6); sitOn(gpa, 40.9, -1.85, 0, 0.5); soup.visible = true; soup.position.set(40.9, 1.15, -1.0);
    gpa.pose({ t, sit: 1, blink: autoBlink(t, 9), ...exprAt(t, [[S0(9), 'worried'], [b1, 'sad']]), ...mixPose(gesture('coverMouth', t, S0(9), 1.0)), talk: t > MID(9, 0.4) ? 0.4 : 0 });
    say(gpa, 'WAS HART.', t, b1); label = t > b1 ? 'THAT BOY = HART' : null; close(IN, gpa, t, S0(9), S1(9) + 0.3, 2.9, 2.2, 0.2, 0.05); items(gpa); });
  // 10. so the next morning I walked into his office, and I didn't say sorry
  shot(S0(10), IN, (t) => { const b1 = MID(10, 0.55), u = clamp(t - S0(10), 0, 1.4); place(stone, -80, -2.4, 0); P(stone, t, [[S0(10), 'suspicious'], [b1, 'angry']], gesture('stop', t, b1, 1.4), 9);
    place(hero, -80.9, 2.6 - u * 1.3, Math.PI); hero.pose({ t, gait: 1 - seg(t, S0(10) + 1.1, S0(10) + 1.4), dist: u * 1.3, blink: autoBlink(t, 1), ...exprAt(t, [[S0(10), 'determined']]) });
    label = t > b1 ? 'NO SORRY' : 'NEXT MORNING'; camLerp(IN, t, S0(10), S1(10) + 0.3, V(-78.4, 2.3, 4.4), V(-78.6, 2.2, 3.8), V(-80.5, 1.5, -0.4), V(-80.5, 1.5, -0.4), 0.02); IN.focus(4.4, 0.001); items(stone, hero); });
  // 11. I told him a new joke, a terrible one, and I laughed first. Out loud.
  shot(S0(11), IN, (t) => { const b1 = MID(11, 0.55); place(stone, -80, -2.4, 0); place(hero, -80.9, 0.2, Math.PI - 0.35);
    P(hero, t, [[S0(11), 'smug'], [b1, 'laugh']], gesture(t < b1 ? 'armsOut' : 'fallBack', t, t < b1 ? S0(11) : b1, 1.4), 1, { talk: 1 }); P(stone, t, [[S0(11), 'angry'], [b1, 'shock']], null, 9);
    say(hero, t < b1 ? 'WHY DID THE COW...' : 'HA HA HA!', t, S0(11) + 0.1); label = t > b1 ? 'OUT LOUD' : 'A TERRIBLE JOKE'; close(IN, hero, t, S0(11), S1(11) + 0.3, 3.0, 2.4, 0.4, 0.1); items(hero, stone); });
  // 12. then Mia laughed. then Dex. then the whole hallway.
  shot(S0(12), IN, (t) => { const b1 = MID(12, 0.33), b2 = MID(12, 0.6);
    [[mia, HC - 0.9, 0.6, 0.3, S0(12)], [dex, HC + 0.9, 0.6, -0.3, b1], [K1, HC - 2.4, -0.4, 0.5, b2], [leo, HC + 2.4, -0.4, -0.5, b2 + 0.1], [K2, HC - 3.7, -1.2, 0.6, b2 + 0.2], [tea, HC + 3.7, -1.2, -0.6, b2 + 0.3]].forEach(([c, x, z, y, tt], i) => {
      place(c, x, z, y); P(c, t, [[0, 'shock'], [tt, 'laugh']], t > tt ? gesture(i % 2 ? 'clap' : 'cheer', t, tt, 2) : null, i + 2, { talk: t > tt ? 1 : 0 }); if (t > tt && t < tt + 0.6) say(c, 'HA!', t, tt, tt + 0.6); });
    label = t > b2 ? 'THE WHOLE HALLWAY' : null; const k = seg(t, S0(12), S1(12)); camLerp(IN, t, S0(12), S1(12) + 0.3, V(HC, 1.8, 5.6), V(HC, 2.3, 9.6), V(HC, 1.5, 0), V(HC, 1.4, -0.6), 0.02); IN.focus(lerp(4.4, 8.5, k), 0.0006); items(mia, dex, K1, leo); });
  // 13. Principal Hart's moustache shook... then he laughed too. With us, this time.
  shot(S0(13), IN, (t) => { const b1 = MID(13, 0.4); place(stone, HC, -1.6, 0); place(hero, HC - 1.5, 0.6, 0.5); place(mia, HC + 1.5, 0.6, -0.5);
    P(stone, t, [[S0(13), 'embarrassed'], [b1, 'laugh']], gesture(t < b1 ? 'hold' : 'clap', t, t < b1 ? S0(13) : b1, D(13)), 9, { talk: t > b1 ? 1 : 0, shake: t < b1 ? 0.5 : 0 }); P(hero, t, [[S0(13), 'happy'], [b1, 'laugh']], null, 1); P(mia, t, [[S0(13), 'happy'], [b1, 'laugh']], null, 2);
    if (t > b1) say(stone, 'HA HA HA!', t, b1); label = t > MID(13, 0.7) ? 'WITH US' : null; if (t < b1) close(IN, stone, t, S0(13), b1, 2.6, 2.3, 0, 0.0); else camLerp(IN, t, b1, S1(13) + 0.3, V(HC, 2.0, 5.6), V(HC, 1.95, 5.0), V(HC, 1.7, -0.6), V(HC, 1.7, -0.6), 0.02); IN.focus(5, 0.0008); items(stone, hero, mia); });
  // 14. the law lasted forty years; it ended with one bad joke (the NO LAUGHING sign comes down)
  shot(S0(14), IN, (t) => { caf(t); menuA.visible = false; menuB.visible = true; const b1 = MID(14, 0.5); place(stone, 0.2, -2.9, 0); P(stone, t, [[S0(14), 'happy']], gesture('wave', t, S0(14) + 0.2, D(14)), 9);
    lineup(t, [[[S0(14), 'laugh']], [[S0(14), 'happy']], [[S0(14), 'laugh']]], [gesture('cheer', t, S0(14), 2), gesture('proud', t, S0(14), 2), gesture('clap', t, S0(14), 2)]); flashA = t > b1 && t < b1 + 0.25 ? 0.6 * (1 - (t - b1) / 0.25) : 0;
    label = t < b1 ? '40 YEARS' : 'ONE BAD JOKE'; camLerp(IN, t, S0(14), S1(14) + 0.3, V(0.6, 2.4, 8.8), V(0.6, 2.2, 7.8), V(0.6, 1.6, -1.4), V(0.6, 1.6, -1.4), 0.02); IN.focus(7, 0.0005); items(mia, hero, dex, stone); });
  // 15. but that wasn't the strangest world in the catalogue
  shot(S0(15), IN, (t) => { place(hero, HC + 0.4, 0, 0.2); P(hero, t, [[S0(15), 'suspicious'], [MID(15, 0.6), 'nervous']], gesture('lookAround', t, S0(15), D(15)), 1); label = 'NOT THE STRANGEST WORLD';
    close(IN, hero, t, S0(15), S1(15) + 0.3, 3.2, 2.5, -0.3, 0.1); items(hero); });
  shot(S0(16), IN, (t) => hook(t, S0(16), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);


  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; }); IN.grade({ sepia: 0 }); ALL.forEach((c) => { c.root.rotation.x = 0; });
    curItems = []; sparks = []; label = null; bubs = []; tags = []; orbs = null; pop = null; dust = null; flashA = 0; allow = []; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      reset(); SH[i][2](t);
      R.toneMappingExposure = curStage.expo;
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      // sneeze droplets burst
      if (pop) { const q = proj(pop[0], -0.1); if (q) { const u = clamp((t - pop[1]) / 0.7); ctx.save(); for (let k = 0; k < 22; k++) { const a = k * 2.399, r = W * (0.05 + 0.26 * u) * (0.4 + 0.6 * ((k * 37 % 22) / 22)); ctx.globalAlpha = (1 - u) * 0.8; ctx.fillStyle = k % 3 ? '#cdeefb' : '#ffffff'; ctx.beginPath(); ctx.arc(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r * 0.8, W * 0.011 * (1 - 0.5 * u), 0, 7); ctx.fill(); } ctx.restore(); } }
      if (dust) { const q = proj(dust[0], -0.3); if (q) { ctx.save(); ctx.fillStyle = '#3a3230'; for (let k = 0; k < 18; k++) { const p = (t * 1.4 + k / 18) % 1; ctx.globalAlpha = 0.7 * (1 - p); ctx.beginPath(); ctx.arc(q[0] + W * 0.06 * Math.sin(k * 5.1) * p - W * 0.02, q[1] + H * 0.05 * p, W * 0.004, 0, 7); ctx.fill(); } ctx.restore(); } }
      // chest name tags: who is inside
      for (const [o, txt, col] of tags) { const q = proj(o, o.head ? -0.62 * (o.height / 2.34) : -0.42); if (!q) continue; const p2 = proj(o, o.head ? -1.62 * (o.height / 2.34) : -1.42), u = Math.abs(p2[1] - q[1]); ctx.save(); const fs = clamp(u * 0.2, W * 0.038, W * 0.07); ctx.font = `900 ${fs}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(txt).width + fs * 0.9, h = fs * 1.5; q[0] = clamp(q[0], w / 2 + W * 0.02, W * 0.98 - w / 2); if (Math.abs(q[1] - H * 0.62) < H * 0.05) q[1] = q[1] < H * 0.635 ? H * 0.565 : H * 0.685; ctx.fillStyle = col; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.007; ctx.beginPath(); ctx.roundRect(q[0] - w / 2, q[1] - h / 2, w, h, fs * 0.35); ctx.stroke(); ctx.fill(); ctx.fillStyle = '#0b0f1e'; ctx.fillText(txt, q[0], q[1] + fs * 0.05); ctx.restore(); }
      // swap orbs fly between the two heads
      if (orbs) { const [a, b, t0] = orbs, p = proj(a, 0), q = proj(b, 0), k = seg(t, t0, t0 + 0.6); if (p && q) [[p, q, '#FFB547', -1], [q, p, '#4FD6E8', 1]].forEach(([m, n, col, s]) => { for (let j = 5; j >= 0; j--) { const u = clamp(k - j * 0.05), x = lerp(m[0], n[0], u), y = lerp(m[1], n[1], u) + s * Math.sin(Math.PI * u) * W * 0.16, r = W * (0.075 - j * 0.009); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, col); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.save(); ctx.globalAlpha = 1 - j * 0.15; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); } }); }
      // speech bubbles
      for (const [o, txt, t0, col, sc] of bubs) { const q = proj(o, 0.55); if (!q) continue; const k = backOut(clamp((t - t0) / 0.22)); let fs = W * 0.085 * sc; ctx.save(); ctx.font = `900 ${fs}px Nunito`; const words = txt.split(' '); let lines = [txt]; if (ctx.measureText(txt).width > W * 0.5) { let l = ''; lines = []; for (const w of words) { if (l && ctx.measureText(l + ' ' + w).width > W * 0.42) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l); }
        const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + fs * 0.9, bh = lines.length * fs * 1.05 + fs * 0.55, x = clamp(q[0], bw / 2 + W * 0.03, W * 0.97 - bw / 2), y = clamp(q[1] - bh / 2 - W * 0.05, H * 0.145 + bh / 2, H * 0.52);
        ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.03 * Math.sin(t * 3)); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.009; ctx.lineJoin = 'round'; const tx = clamp(q[0] - x, -bw * 0.3, bw * 0.3);
        ctx.beginPath(); ctx.moveTo(tx - W * 0.03, bh / 2 - 3); ctx.lineTo(tx + (q[0] - x - tx) * 0.5, bh / 2 + W * 0.05); ctx.lineTo(tx + W * 0.03, bh / 2 - 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, fs * 0.45); ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx - W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx + W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx, bh / 2 + W * 0.012); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.05 + fs * 0.05)); ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,255,255,${flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['laughing', 'law', 'principal', 'laugh', 'ha', 'froze', 'detention', 'purple', 'joke', 'shoes', 'me', 'moustache', 'soup', 'banned', 'forty', 'stage', 'everyone', 'hart', 'sorry', 'terrible', 'first', 'loud', 'mia', 'dex', 'hallway', 'shook', 'us', 'bad', 'strangest', 'catalogue'] });
      if (t < 0.7) { const a = 1 - seg(t, 0.5, 0.7); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W * 0.04, H * 0.035, W * 0.36, W * 0.1, W * 0.05); ctx.fill(); drawLogo(ctx, W * 0.09, H * 0.035 + W * 0.05, W * 0.075); ctx.font = `900 ${W * 0.048}px Nunito`; ctx.fillStyle = '#FFB547'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD #46', W * 0.14, H * 0.035 + W * 0.053); ctx.restore(); }
      { const te = S1(16) - 0.1; if (t > te) { const u = backOut(clamp((t - te) / 0.45)); ctx.save(); ctx.translate(W / 2, H * 0.27); ctx.rotate(-0.08); ctx.scale(u, u); ctx.fillStyle = '#f4ecd8'; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-W * 0.27, -W * 0.16, W * 0.54, W * 0.32, W * 0.03); ctx.fill(); ctx.stroke(); drawLogo(ctx, -W * 0.15, 0, W * 0.15); ctx.fillStyle = '#0E1630'; ctx.font = `900 ${W * 0.05}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD', W * 0.09, -W * 0.05); ctx.fillStyle = '#e63946'; ctx.font = `900 ${W * 0.075}px Nunito`; ctx.fillText('#46', W * 0.09, W * 0.04); ctx.restore(); } }
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62, allow }),
  };
}
