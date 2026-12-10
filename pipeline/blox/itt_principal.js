// In This Town ep.37 "if you sneeze you swap bodies... so I became my PRINCIPAL" (standalone sequel of the sneeze swap, 27 subs: same rule, new
// complete story; stakes between people: the principal lives one real school day as the kid nobody sits with; funny end: Brad and the hamster).
// Complete one-part story. Kit v7 (template: itt_no.js). New devices: chest name tags (who is inside the body), 2D swap orbs.
import { THREE, tex, makeStage, makeChar, room, rbox, ball, cyl, at, rot, mat, tree, bush, bench, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './principal_timing.js';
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
  const menuA = put(IS, sign('PIZZA FOR BREAKFAST!', '#e63946', '#ffffff', 3.4, 0.7, 0.65), 1.6, 2.9, -4.87), menuB = put(IS, sign('NOBODY EATS ALONE', '#0E1630', '#FFB547', 3.4, 0.7, 0.65), 1.6, 2.9, -4.87);
  const pizzas = new THREE.Group(); IS.add(pizzas); for (const x of [-2.3, -0.1, 2.1]) { const g = new THREE.Group(); g.add(cyl(0.5, 0.5, 0.05, '#d9a05a')); g.add(at(cyl(0.43, 0.43, 0.03, '#f2c14e'), 0, 0.03, 0)); for (let k = 0; k < 6; k++) g.add(at(cyl(0.08, 0.08, 0.02, '#c1272d'), 0.26 * Math.cos(k * 1.05), 0.055, 0.26 * Math.sin(k * 1.05))); g.position.set(x, 1.06, -0.4); pizzas.add(g); }
  // ---------- classroom (x=-40): desks face the camera, posters on the back wall ----------
  room(IS, { w: 12, d: 10, window: 'left', wall: '#d6e4c9', floor: '#a7713f' }).group.position.x = -40; light(IS, -40);
  const DESK = [[-40, -0.9], [-42.1, -3.0], [-37.9, -3.0]]; for (const [x, z] of DESK) { put(IS, rbox(1.3, 0.08, 0.75, '#b9793d', 0.02), x, 0.97, z + 0.95); for (const s of [-1, 1]) put(IS, rbox(0.06, 0.93, 0.65, '#5a5f6a', 0.02), x + s * 0.58, 0.47, z + 0.95); put(IS, rbox(0.8, 0.1, 0.7, '#3f6fb5', 0.03), x, 0.4, z); put(IS, rbox(0.8, 0.8, 0.08, '#3f6fb5', 0.03), x, 1.0, z - 0.5); for (const s of [-1, 1]) put(IS, rbox(0.07, 0.36, 0.5, '#5a5f6a', 0.01), x + s * 0.33, 0.18, z); }
  put(IS, rbox(4.6, 1.9, 0.08, '#2f4f3a', 0.02), -40, 3.4, -4.86); put(IS, sign('RULE 14: NO TALKING BACK', '#2f4f3a', '#ffffff', 4.2, 0.6, 0.6), -40, 3.75, -4.8); put(IS, sign('- PRINCIPAL STONE', '#2f4f3a', '#FFD23F', 3.0, 0.45, 0.65), -39.6, 3.05, -4.8); logoOn(IS, -36.2, 3.4, -4.86, 0.8);
  const cageT = new THREE.Group(); IS.add(cageT); cageT.add(at(rbox(1.7, 0.95, 1.0, '#b9793d', 0.03), 0, 0.47, 0)); cageT.add(at(rbox(1.4, 0.08, 0.9, '#e8c07a', 0.02), 0, 1.0, 0)); for (let k = 0; k <= 8; k++) for (const z of [-0.42, 0.42]) cageT.add(at(cyl(0.012, 0.012, 0.95, '#dfe3ea', { cast: false }), -0.66 + k * 0.165, 1.5, z)); cageT.add(at(rbox(1.42, 0.06, 0.92, '#e63946', 0.02), 0, 2.0, 0)); cageT.position.set(-40.9, 0, -1.6);
  const ham = new THREE.Group(); { const b = ball(0.26, '#d99a55', { rough: 0.9 }); b.scale.set(1.0, 0.95, 1.1); ham.add(b); const belly = ball(0.18, '#fff3d6', { rough: 0.9 }); ham.add(at(belly, 0, -0.05, 0.15)); for (const s of [-1, 1]) { ham.add(at(ball(0.07, '#c98245'), s * 0.15, 0.24, 0.02)); ham.add(at(ball(0.045, '#111114'), s * 0.1, 0.08, 0.26)); ham.add(at(ball(0.05, '#ffd6c2'), s * 0.14, -0.12, 0.24)); ham.add(rot(at(rbox(0.13, 0.03, 0.03, '#3a2618', 0.01), s * 0.1, 0.16, 0.27), 0, 0, s * 0.5)); } for (const [x, r] of [[-0.08, 0.3], [0, 0], [0.08, -0.3]]) ham.add(rot(at(rbox(0.07, 0.16, 0.07, '#e0b85a', 0.02), x, 0.31, 0.06), 0, 0, r)); ham.add(at(ball(0.025, '#e0607e'), 0, 0.02, 0.29)); } IS.add(ham);
  // ---------- principal's office (x=-80) ----------
  room(IS, { w: 11, d: 9, window: 'left', wall: '#b9c6d6', floor: '#6b4a2f' }).group.position.x = -80; light(IS, -80, 1, '#ffe9c4', 13);
  put(IS, rbox(3.6, 0.12, 1.3, '#6b3a24', 0.03), -80, 1.12, -1.2); put(IS, rbox(3.3, 1.06, 1.0, '#7a4a2a', 0.03), -80, 0.53, -1.2); put(IS, sign('PRINCIPAL STONE', '#FFD23F', '#1d1b1f', 1.6, 0.34, 0.7), -80, 0.75, -0.68); put(IS, rbox(1.5, 2.2, 0.3, '#8a1f25', 0.12), -80, 1.5, -3.2); put(IS, rbox(1.3, 0.2, 0.9, '#8a1f25', 0.08), -80, 0.5, -2.7);
  for (let k = 0; k < 2; k++) { put(IS, rbox(2.6, 0.08, 0.5, '#6b4a2f', 0.02), -76.9, 2.2 + k, -4.1); for (let b = 0; b < 8; b++) put(IS, rbox(0.2, 0.6 + 0.1 * (b % 3), 0.35, ['#e63946', '#3f6fb5', '#FFB547', '#2f6b4f'][(b + k) % 4], 0.02), -78.0 + b * 0.28, 2.56 + k, -4.1); } logoOn(IS, -82.2, 3.4, -4.36, 1.0); put(IS, sign('RULES RULES RULES', '#f4f1ea', '#1d1b1f', 2.0, 0.5, 0.6), -79.9, 4.2, -4.37);
  const mic = new THREE.Group(); mic.add(at(cyl(0.2, 0.24, 0.1, '#1d1b1f'), 0, 0.05, 0)); mic.add(at(cyl(0.03, 0.03, 0.6, '#8a8f99', { metal: 0.7 }), 0, 0.38, 0)); mic.add(at(ball(0.13, '#2b2b33'), 0, 0.72, 0)); mic.position.set(-80.75, 1.18, -0.95); IS.add(mic);
  // ---------- hallway (x=-120) ----------
  room(IS, { w: 16, d: 7, wall: '#d8d2c2', floor: '#8a9096' }).group.position.x = -120; light(IS, -124, 1, '#fff2dc', 10); light(IS, -116, 1, '#fff2dc', 10);
  for (let i = -7; i <= 7; i++) { put(IS, rbox(0.95, 2.5, 0.5, ['#e0607e', '#9b5de5'][(i + 8) % 2], 0.03), -120 + i, 1.25, -3.15); put(IS, rbox(0.3, 0.04, 0.02, '#1d1b1f', 0.01, { cast: false }), -120 + i, 2.2, -2.89); put(IS, rbox(0.06, 0.2, 0.04, '#c9ccd4', 0.01, { cast: false }), -119.7 + i, 1.3, -2.88); }
  logoOn(IS, -117.9, 3.7, -3.38, 0.9); put(IS, rbox(1.0, 0.7, 0.3, '#5a5f6a', 0.06), -120.4, 3.8, -3.3); put(IS, rot(cyl(0.26, 0.18, 0.12, '#1d1b1f'), Math.PI / 2, 0, 0), -120.4, 3.8, -3.12); // PA speaker
  put(IS, sign('COVER YOUR SNEEZE!', '#2a9d8f', '#ffffff', 2.4, 0.6, 0.65), -123.2, 3.6, -3.38);

  // ---------- props in hand ----------
  const hold = (m) => { IS.add(m); return m; };
  const lunch = new THREE.Group(); lunch.add(rbox(0.6, 0.42, 0.3, '#ff8a1e', 0.06)); lunch.add(at(rbox(0.62, 0.06, 0.32, '#c9600a', 0.02), 0, 0.04, 0)); lunch.add(at(rbox(0.3, 0.06, 0.08, '#1d1b1f', 0.02), 0, 0.27, 0)); hold(lunch);
  const pepper = new THREE.Group(); pepper.add(cyl(0.12, 0.14, 0.34, '#f4f1ea')); pepper.add(at(cyl(0.11, 0.12, 0.12, '#8a8f99', { metal: 0.6 }), 0, 0.22, 0)); hold(pepper);
  const mkF = () => { const g = new THREE.Group(); const b = ball(0.13, '#ffffff', { rough: 0.9, emissive: '#ffffff', ei: 0.15 }); b.scale.set(0.5, 2.0, 0.16); g.add(b); g.add(at(cyl(0.01, 0.01, 0.6, '#d9c2a0'), 0, -0.08, 0)); return g; }; const fea = mkF(), fea2 = mkF(); fea2.scale.setScalar(0.62); hold(fea); DS.add(fea2);
  const slip = new THREE.Group(); slip.add(rbox(0.75, 0.5, 0.03, '#ffd6e0', 0.01)); slip.add(at(sign('DETENTION', '#ffd6e0', '#d62828', 0.7, 0.3, 0.6), 0, 0.03, 0.02)); hold(slip);
  const sand = (s) => { const g = new THREE.Group(); g.add(rbox(0.34, 0.07, 0.34, '#e8c07a', 0.03)); g.add(at(rbox(0.37, 0.04, 0.37, '#5aa846', 0.01), 0, 0.05, 0)); g.add(at(rbox(0.34, 0.04, 0.34, '#f2c14e', 0.01), 0, 0.09, 0)); g.add(at(rbox(0.34, 0.07, 0.34, '#e8c07a', 0.03), 0, 0.15, 0)); g.scale.setScalar(s); return hold(g); }; const sA = sand(1), sB = sand(1);
  const carrot = new THREE.Group(); carrot.add(rot(cyl(0.02, 0.1, 0.5, '#ff8a1e'), Math.PI / 2, 0, 0)); carrot.add(at(rbox(0.14, 0.14, 0.14, '#3f9a45', 0.04), 0, 0, -0.3)); hold(carrot);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#2f8f9a', top: 'hoodie', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const stone = makeChar({ name: 'stone', height: 1.1, skin: PAL.skins[2], hair: '#4a4550', hair2: '#6a6570', style: 'blkSwoop', shirt: '#2b3a55', top: 'jacket', inner: '#d62828', face: 'blkSharp', moustache: true, pants: '#26304a', shoe: '#1d1b1f' });
  const brad = makeChar({ name: 'brad', height: 0.93, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSpikes', shirt: '#26262c', top: 'jacket', inner: '#e63946', face: 'blkSmug', pants: '#3a3d44' });
  const leo = makeChar({ name: 'leo', height: 0.85, skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkMessy', shirt: '#2f6fe0', top: 'jacket', inner: '#f4f1ea', face: 'blk', pants: '#26262c', hat: 'capBack', hatColor: '#FFB547' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c' });
  const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[4], hair: '#b5451d', hair2: '#d05a2a', style: 'blkLong', shirt: '#9b5de5', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const tea = makeChar({ name: 'tea', skin: PAL.skins[3], hair: '#6b4a2f', style: 'blkBob', shirt: '#b5564a', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, lash: true, pants: '#3a3d44' });
  { const m = new THREE.Group(); for (const s of [-1, 1]) m.add(rot(at(rbox(0.36, 0.13, 0.1, '#4a4550', 0.05), s * 0.16, 0, 0), 0, 0, s * -0.22)); m.position.set(0, 0.5, 0.71); stone.head.add(m); } // the drawn blk face has no moustache: a real one
  const ALL = [hero, stone, brad, leo, K1, K2, tea];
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
  const HX = -120;

  // 0 + 24 (loop). hallway: Leo sneezes next to Ana and they swap
  const hook = (t, a, b, ts, lbl) => { place(leo, HX - 1.0, -0.6, 0.45); place(K2, HX + 1.0, -0.6, -0.45); const k = t >= ts + 0.6; sneeze(leo, t, ts, 'nervous', 3); P(K2, t, [[0, 'neutral'], [ts - 0.5, 'scared'], [ts + 0.6, 'shock']], gesture(k ? 'holdHead' : 'flinch', t, k ? ts + 0.6 : ts - 0.5, k ? 9 : 1.0), 4);
    if (k) P(leo, t, [[0, 'shock'], [ts + 1.2, 'confused']], gesture('armsOut', t, ts + 0.65, 1.6), 3); swap(leo, K2, t, ts + 0.05); tag(leo, k ? 'ANA' : 'LEO', k ? '#c9a0ff' : '#8fc2ff'); tag(K2, k ? 'LEO' : 'ANA', k ? '#8fc2ff' : '#c9a0ff');
    camLerp(IN, t, a, b, V(HX, 1.75, 7.2), V(HX, 1.7, 6.4), V(HX, 1.4, -0.6), V(HX, 1.4, -0.6), 0.02); IN.focus(7.3, 0.0005); label = lbl; items(leo, K2); };
  shot(0, IN, (t) => hook(t, 0, S1(0) + 0.3, Math.max(0.75, WT(0, 'sneeze', 0, 0.35)), t > WT(0, 'swap', 0, 0.55) ? 'BODY SWAP' : 'ACHOO!'));
  // 1. on Monday morning, I sneezed right next to my principal
  const sn = WT(1, 'sneeze', 0, 0.45);
  shot(S0(1), IN, (t) => { const k = t > sn + 0.65; place(hero, HX - 0.9, -0.6, 0.5); place(stone, HX + 1.0, -0.7, -0.4); sneeze(hero, t, sn, 'neutral', 1); P(stone, t, [[0, 'suspicious'], [sn - 0.1, 'shock']], gesture('stop', t, sn - 0.3, 1.2), 9); swap(hero, stone, t, sn + 0.05); if (k) { P(hero, t, [[0, 'furious']], null, 1); P(stone, t, [[0, 'shock']], gesture('holdHead', t, sn + 0.7, 3), 9); inside(); } else { tag(hero, 'ME', '#FFB547'); tag(stone, 'PRINCIPAL', '#4FD6E8'); }
    camLerp(IN, t, S0(1), S1(1) + 0.3, V(HX + 0.15, 1.8, 7.9), V(HX + 0.15, 1.75, 7.2), V(HX + 0.1, 1.55, -0.6), V(HX + 0.1, 1.55, -0.6), 0.02); IN.focus(7.5, 0.0005); label = 'MONDAY, 8:00 AM'; items(hero, stone); });
  // 2. suddenly I was six feet tall, with a tie and a mustache
  shot(S0(2), IN, (t) => { const c = WT(2, 'tie', 0, 0.6); place(stone, HX + 1.1, -0.7, -0.2); P(stone, t, [[0, 'shock'], [c, 'confused'], [WT(2, 'mus', 0, 0.85), 'excited']], t < c ? gesture('armsOut', t, S0(2), c - S0(2)) : gesture('coverMouth', t, c + 0.3, 3), 9, { nod: t < c ? 0.15 : 0 }); tag(stone, 'ME');
    const hp = headP(stone), k = seg(t, S0(2), S1(2)); shoot(IN, V(hp.x - 0.3, lerp(0.7, 1.9, k), hp.z + lerp(3.6, 2.9, k)), hp.clone().add(V(0, -0.35, 0)), t, 0.02); IN.focus(3.1, 0.001); label = 'SIX FEET TALL'; items(stone); });
  // 3. Principal Stone was stuck in my body, holding my lunchbox
  shot(S0(3), IN, (t) => { place(hero, HX - 0.9, -0.6, 0.15); P(hero, t, [[0, 'shock'], [MID(3, 0.5), 'furious']], gesture('hold', t, S0(3) - 0.4, 99), 1, { shake: 0.4 * seg(t, MID(3), S1(3)) }); inHand(hero, lunch, 0, 1.05, 0.72, 0, IN); tag(hero, 'PRINCIPAL', '#4FD6E8'); close(IN, hero, t, S0(3), S1(3) + 0.3, 3.8, 3.0, 0.15, 0.35, 0.03, -0.45); label = 'STUCK IN MY BODY'; items(hero); });
  // 4. swap us back, he yelled. but the only way back is another sneeze.
  shot(S0(4), IN, (t) => { const c = WT(4, 'but', 0, 0.4); place(hero, HX - 0.9, -0.6, 0.95); place(stone, HX + 1.1, -0.6, -0.95); P(hero, t, [[0, 'furious'], [c, 'angry']], t < c ? gesture('point', t, S0(4) - 0.2, c - S0(4)) : gesture('facepalm', t, c + 0.6, 4), 1, { talk: t < c ? 1 : 0 }); P(stone, t, [[0, 'nervous']], t < c ? gesture('flinch', t, S0(4), c - S0(4)) : gesture('shrug', t, c + 0.2, 1.6), 9, { talk: t > c ? 0.6 : 0 }); inside();
    bub(hero, 'SWAP US BACK!', t, S0(4), { end: c, col: '#e63946' }); camLerp(IN, t, S0(4), S1(4) + 0.3, V(HX + 0.15, 1.8, 7.9), V(HX + 0.15, 1.75, 7.2), V(HX + 0.1, 1.55, -0.6), V(HX + 0.1, 1.55, -0.6), 0.02); IN.focus(7.4, 0.0005); label = t > c ? 'NEED ANOTHER SNEEZE' : null; items(hero, stone); });
  // 5. we tried pepper. we tried feathers. nothing worked. (office)
  shot(S0(5), IN, (t) => { const f = WT(5, 'we', 1, 0.33), n = WT(5, 'nothing', 0, 0.7), z = 0.3; place(hero, -80.9, z, 0.7); place(stone, -79.0, z, -0.7); P(hero, t, [[0, 'holdin'], [n, 'angry']], t < n ? null : gesture('armsOut', t, n, 2), 1, { nod: t < n ? -0.12 : 0 }); P(stone, t, [[0, 'determined'], [n, 'sad']], t < n ? gesture('hold', t, S0(5) - 0.5, n - S0(5) + 0.4) : gesture('slump', t, n, 3), 9); inside();
    if (t < f) { inHand(stone, pepper, 0, 1.2, 0.8, 0, IN); pepper.rotation.z = 2.4 + 0.3 * Math.sin(t * 22); dust = [pepper, 1]; } else if (t < n) { inHand(stone, fea, 0, 1.35, 0.85, 0, IN); fea.rotation.z = 0.6 + 0.5 * Math.sin(t * 16); }
    camLerp(IN, t, S0(5), S1(5) + 0.3, V(-79.95, 1.8, 8.0), V(-79.95, 1.75, 7.2), V(-79.9, 1.5, z), V(-79.95, 1.5, z), 0.02); IN.focus(7.2, 0.0005); label = t < f ? 'PEPPER' : t < n ? 'FEATHERS' : 'NOTHING'; items(hero, stone); });
  // 6. so he had to go to my class. and I had to run the whole school.
  const an = WT(6, 'and', 0, 0.5);
  shot(S0(6), IN, (t) => { const w = (t - S0(6)) * 1.0; place(hero, HX - 1.4 + w, 0.1, Math.PI / 2 - 0.5); hero.pose({ t, gait: 1, dist: w, blink: autoBlink(t, 1), ...exprAt(t, [[0, 'angry']]), ...mixPose(gesture('slump', t, S0(6) - 0.3, 9)) }); hero.root.rotation.y = Math.PI / 2; tag(hero, 'PRINCIPAL', '#4FD6E8'); [[K1, 1.9], [K2, -1.7]].forEach(([c, dx], i) => { place(c, HX + dx, -1.7, i ? 0.5 : -0.5); P(c, t, [[0, 'smug']], gesture('point', t, S0(6) + 0.2 * i, 2), i + 3); });
    camLerp(IN, t, S0(6), an, V(HX + 0.3, 1.7, 8.2), V(HX + 0.3, 1.65, 7.4), V(HX + 0.1, 1.4, -0.5), V(HX + 0.1, 1.4, -0.5), 0.02); IN.focus(8, 0.0005); label = 'HIM: MY CLASS'; items(K1, K2); });
  const desk = (t, e, g, talk) => { place(stone, -80, -2.1, 0); P(stone, t, e, g, 9, { talk }); };
  shot(an, IN, (t) => { desk(t, [[0, 'surprised'], [an + 0.6, 'excited']], gesture('lookAround', t, an, 1.2), 0); tag(stone, 'ME'); camLerp(IN, t, an, S1(6) + 0.3, V(-79.2, 1.9, 4.4), V(-79.4, 1.9, 3.4), V(-80, 1.75, -2), V(-80, 1.75, -2), 0.02); IN.focus(5.6, 0.0005); label = 'ME: THE WHOLE SCHOOL'; items(stone); });
  // 7. my first announcement? recess is now four hours long
  shot(S0(7), IN, (t) => { const c = WT(7, 'recess', 0, 0.45); desk(t, [[0, 'smug'], [c, 'laugh']], t < c ? null : gesture('cheer', t, MID(7, 0.75), 2), t > S0(7) ? 0.9 : 0); tag(stone, 'ME'); close(IN, stone, t, S0(7), S1(7) + 0.3, 3.9, 3.2, 0.1, 0.0); bub(stone, 'RECESS: 4 HOURS!', t, c + 0.3, { col: '#2a9d4f', s: 0.95 }); label = 'ANNOUNCEMENT'; items(stone); });
  // 8. no homework. pizza for breakfast. the whole school was chanting my name. well, his name.
  const TB = [[K1, -2.2], [leo, -0.75], [K2, 0.75], [brad, 2.2]];
  shot(S0(8), IN, (t) => { const c = WT(8, 'the', 0, 0.4), w = WT(8, 'well', 0, 0.8); menuA.visible = true; pizzas.visible = true; TB.forEach(([o, x], i) => { sitOn(o, x, -1.95, 0); P(o, t, [[0, 'excited'], [c, 'laugh']], gesture('cheer', t, (t < c ? S0(8) + 0.5 : c) + 0.08 * i, 9), i + 3, { sit: 1 }); });
    place(stone, 0, -3.3, 0); P(stone, t, [[0, 'proud'], [w, 'nervous']], t < w ? gesture('armsOut', t, c, w - c) : gesture('shrug', t, w, 2), 9); tag(stone, 'ME'); bub(leo, 'STONE! STONE! STONE!', t, c + 0.2, { col: '#e63946', s: 0.9 });
    camLerp(IN, t, S0(8), S1(8) + 0.3, V(0.4, 2.1, 9.0), V(0.0, 2.0, 7.6), V(0, 1.5, -2), V(0, 1.55, -2), 0.03); IN.focus(10, 0.0003); label = t < WT(8, 'pizza', 0, 0.2) ? 'NO HOMEWORK' : t < c ? 'PIZZA FOR BREAKFAST' : 'BEST PRINCIPAL EVER'; items(stone); });
  // 9. but in my classroom, Principal Stone was having the worst day of his life
  const cls = (t, ek) => { [[leo, 1], [K2, 2]].forEach(([c, d], i) => { sitOn(c, DESK[d][0], DESK[d][1], 0); P(c, t, ek, gesture('coverMouth', t, S0(9) + 0.3 * i, 30), i + 3, { sit: 1 }); }); sitOn(hero, DESK[0][0], DESK[0][1], 0); };
  shot(S0(9), IN, (t) => { cls(t, [[0, 'laugh']]); P(hero, t, [[0, 'angry'], [MID(9, 0.6), 'sad']], gesture('holdHead', t, MID(9, 0.55), 4), 1, { sit: 1 }); tag(hero, 'PRINCIPAL', '#4FD6E8'); camLerp(IN, t, S0(9), S1(9) + 0.3, V(-39.5, 1.9, 6.4), V(-39.8, 1.8, 5.2), V(-40, 1.5, -1.5), V(-40, 1.45, -1.2), 0.02); IN.focus(6.6, 0.0005); label = 'WORST DAY EVER'; items(hero); });
  // 10. Brad stole his lunch, and nobody would sit with him
  const nb = WT(10, 'and', 0, 0.45);
  shot(S0(10), IN, (t) => { const g = seg(t, S0(10) + 0.45, S0(10) + 0.85); place(hero, HX - 0.9, -0.6, 0.6); place(brad, HX + 1.0, -0.6, -0.6); P(hero, t, [[0, 'surprised'], [S0(10) + 0.6, 'shock']], gesture('hold', t, S0(10) - 1, 1.7), 1); P(brad, t, [[0, 'smug'], [S0(10) + 0.8, 'laugh']], gesture('hold', t, S0(10) - 0.4, 9), 5); inHand(hero, lunch, 0, 1.1, 0.75, 0, IN); const p = lunch.position.clone(); inHand(brad, lunch, 0, 1.1, 0.75, 0, IN); lunch.position.lerpVectors(p, lunch.position, g);
    tag(hero, 'PRINCIPAL', '#4FD6E8'); camLerp(IN, t, S0(10), nb, V(HX, 1.75, 7.0), V(HX, 1.7, 6.3), V(HX, 1.4, -0.6), V(HX, 1.4, -0.6), 0.02); IN.focus(7.1, 0.0005); label = 'BRAD'; items(hero, brad); });
  shot(nb, IN, (t) => { sitOn(hero, -0.2, -1.95, 0); P(hero, t, [[0, 'sad']], gesture('slump', t, nb - 0.3, 9), 1, { sit: 1 }); tag(hero, 'PRINCIPAL', '#4FD6E8'); camLerp(IN, t, nb, S1(10) + 0.3, V(1.6, 1.9, 4.6), V(1.2, 1.8, 3.6), V(0.1, 1.3, -1.8), V(0, 1.3, -1.8), 0.015); IN.focus(5.6, 0.0005); label = 'ALL ALONE'; items(hero); });
  // 11. then he got detention, for breaking a rule he made up himself
  shot(S0(11), IN, (t) => { const c = MID(11, 0.5); cls(t, [[0, 'surprised']]); P(hero, t, [[0, 'shock'], [c, 'embarrassed']], t > c ? gesture('facepalm', t, c + 0.2, 4) : null, 1, { sit: 1 }); place(tea, -38.15, -0.5, -0.9); P(tea, t, [[0, 'angry']], gesture('hold', t, S0(11) - 0.4, 9), 8, { talk: t < c ? 0.8 : 0 }); inHand(tea, slip, 0, 1.2, 0.7, -0.15, IN); slip.rotation.set(-0.1, -0.25, 0); tag(hero, 'PRINCIPAL', '#4FD6E8');
    camLerp(IN, t, S0(11), S1(11) + 0.3, V(-39.3, 1.9, 6.2), V(-39.3, 2.0, 5.8), V(-39.4, 1.6, -1), V(-39.4, 2.0, -1), 0.02); IN.focus(6.8, 0.0005); label = t > c ? 'HIS OWN RULE' : 'DETENTION'; items(hero, tea); });
  // 12. at three o'clock I found him sitting all alone on the front steps
  const ST = 0.46, HXs = -0.9, SXs = 0.95, SZ = -0.35;
  const steps = (t, eh, es, gh, gs, xh = {}, xs = {}) => { sitOn(hero, HXs, SZ, 0.12, ST); P(hero, t, eh, gh, 1, { sit: 1, ...xh }); if (es) { sitOn(stone, SXs, SZ, -0.12, ST); P(stone, t, es, gs, 9, { sit: 1, ...xs }); } };
  shot(S0(12), DY, (t) => { steps(t, [[0, 'sad']], null, gesture('slump', t, 0, 999)); const w = clamp((t - S0(12)) * 1.1, 0, 3.4); place(stone, 4.6 - w * 0.75, 4.2 - w * 0.75, -Math.PI * 0.75, 0.04); stone.pose({ t, gait: w < 3.4 ? 1 : 0, dist: w, blink: autoBlink(t, 9), ...exprAt(t, [[0, 'surprised']]) }); inside(); camLerp(DY, t, S0(12), S1(12) + 0.3, V(1.2, 2.0, 10.5), V(0.6, 1.9, 8.2), V(0.2, 1.7, 0), V(0.2, 1.3, 0), 0.02); DY.focus(9, 0.0003); label = '3:00 PM'; items(hero); });
  // 13. is it like this for you every day? he asked me
  shot(S0(13), DY, (t) => { steps(t, [[0, 'sad'], [MID(13, 0.5), 'worried']], [[0, 'neutral']], null, null, { look: 0.45, talk: t < MID(13, 0.65) ? 0.6 : 0 }, { look: -0.45 }); tag(hero, 'PRINCIPAL', '#4FD6E8'); close(DY, hero, t, S0(13), S1(13) + 0.3, 3.0, 2.6, 0.15, 0.1); label = null; items(hero); });
  // 14. and I said... yeah. pretty much.
  shot(S0(14), DY, (t) => { const y = WT(14, 'yeah', 0, 0.5); steps(t, [[0, 'worried']], [[0, 'neutral'], [y, 'sad']], null, gesture('shrug', t, y, 1.6), { look: 0.4 }, { look: t < y ? -0.4 : 0, talk: t > y ? 0.6 : 0 }); tag(stone, 'ME'); close(DY, stone, t, S0(14), S1(14) + 0.3, 3.2, 2.7, -0.1, 0.0); label = null; items(stone); });
  // 15. he didn't say anything for a long time
  shot(S0(15), DY, (t) => { steps(t, [[0, 'sad']], [[0, 'sad']], gesture('slump', t, 0, 999), null, {}, { nod: 0.15 }); inside(); camLerp(DY, t, S0(15), S1(15) + 0.5, V(0, 1.8, 8.4), V(0, 1.9, 9.4), V(0, 1.5, 0), V(0, 1.6, 0), 0.01); DY.focus(8.8, 0.0003); label = '...'; items(hero, stone); });
  // 16. a little feather floated down and landed right on his nose
  const ld = WT(16, 'landed', 0, 0.55), ac = WT(17, 'choo', 0, 0.75);
  const nose = () => { const p = V(0, 0.42 * 0.38, 0.95 * 0.38); return hero.head.localToWorld(V(0, 0.56, 0.76)); };
  shot(S0(16), DY, (t) => { steps(t, [[0, 'sad'], [ld, 'surprised'], [ld + 0.6, 'holdin']], [[0, 'sad']], null, null, { eyeY: t < ld ? -0.6 : 0.3, nod: -0.08 }); const k = seg(t, S0(16) - 0.2, ld), n = nose(); fea2.visible = true; fea2.position.set(n.x + 0.5 * Math.sin(t * 3.2) * (1 - k), lerp(n.y + 1.5, n.y, k), n.z + 0.06); fea2.rotation.set(0, 0, 1.2 + 0.7 * Math.sin(t * 3.2 + 1) * (1 - k)); tag(hero, 'PRINCIPAL', '#4FD6E8'); close(DY, hero, t, S0(16), S1(16) + 0.3, 3.2, 2.3, -0.12, 0.1, 0.02, -0.1); label = 'A FEATHER'; items(hero); });
  // 17. ah... ah... choo!
  shot(S0(17), DY, (t) => { steps(t, [[0, 'sad']], [[0, 'neutral'], [S0(17) + 0.3, 'excited'], [ac + 0.6, 'shock']], null, gesture('clap', t, S0(17) + 0.4, ac - S0(17)), {}, { look: -0.4 }); sneeze(hero, t, ac, 'holdin', 1, { sit: 1 }); if (t < ac) { fea2.visible = true; fea2.position.copy(nose()); fea2.rotation.z = 1.2; } swap(hero, stone, t, ac + 0.05); if (t < ac + 0.65) inside(); camLerp(DY, t, S0(17), ac, V(0, 1.7, 7.8), V(0, 1.6, 6.9), V(0, 1.25, 0), V(0, 1.25, 0), 0.03); DY.focus(7.4, 0.0005); label = t > ac ? 'ACHOO!' : 'AH... AH...'; items(hero, stone); });
  // 18. and just like that, I was me again
  shot(S0(18), DY, (t) => { steps(t, [[0, 'surprised'], [S0(18) + 0.7, 'happy']], [[0, 'shock'], [S0(18) + 1, 'smile']], gesture('pointUp', t, S0(18) + 0.7, 3), gesture('nodYes', t, S0(18), 1.2)); tag(hero, 'ME'); close(DY, hero, t, S0(18), S1(18) + 0.3, 3.8, 3.2, 0.1, 0.1); label = 'ME AGAIN'; items(hero, stone); });
  // 19. the next morning there was a new announcement (hallway speaker)
  shot(S0(19), IN, (t) => { [[hero, -1.7, 0.2], [leo, 0.1, 0], [K1, 1.8, -0.2]].forEach(([c, dx, y], i) => { place(c, HX - 0.4 + dx, -1.0 + 0.3 * (i % 2), y); P(c, t, [[0, 'neutral'], [S0(19) + 0.5, 'surprised']], gesture('lookAround', t, S0(19) + 0.3, 1.2), i + 1, { nod: -0.15 * seg(t, S0(19) + 0.3, S0(19) + 0.8) }); }); camLerp(IN, t, S0(19), S1(19) + 0.3, V(HX - 0.4, 1.6, 9.4), V(HX - 0.4, 1.6, 8.4), V(HX - 0.4, 2.0, -1), V(HX - 0.4, 2.2, -1), 0.02); IN.focus(9.6, 0.0003); bub({ getWorldPosition: (v) => v.set(HX - 0.4, 3.1, -3.0) }, 'GOOD MORNING!', t, S0(19) + 0.5, { s: 0.8 }); label = 'THE NEXT MORNING'; items(hero, leo, K1); });
  // 20. nobody eats alone at this school. not anymore. (principal at the mic)
  shot(S0(20), IN, (t) => { desk(t, [[0, 'determined'], [MID(20, 0.65), 'smile']], t > MID(20, 0.6) ? gesture('nodYes', t, MID(20, 0.6), 1.2) : null, 0.8); close(IN, stone, t, S0(20), S1(20) + 0.3, 3.9, 3.0, 0.1, 0.0); label = 'NOBODY EATS ALONE'; items(stone); });
  // 21. he sat down right next to me and gave me half of his sandwich
  shot(S0(21), IN, (t) => { const g = WT(21, 'gave', 0, 0.5), k = seg(t, g, g + 0.6); menuB.visible = true; sitOn(hero, -1.05, -1.95, 0.25); sitOn(stone, 1.05, -1.95, -0.3); P(hero, t, [[0, 'surprised'], [g + 0.3, 'happy']], gesture('hold', t, g, 9), 1, { sit: 1, look: 0.35 }); P(stone, t, [[0, 'smile']], gesture('hold', t, S0(21) - 0.3, 99), 9, { sit: 1, look: -0.3 }); inHand(stone, sA, -0.22, 1.35, 1.0, 0, IN); inHand(stone, sB, 0.28, 1.35, 1.0, 0, IN); const p = sA.position.clone(), q = hero.root.localToWorld(V(0, 1.12, 0.85)); sA.position.lerpVectors(p, q, k);
    camLerp(IN, t, S0(21), S1(21) + 0.3, V(0.15, 1.9, 6.0), V(0.05, 1.85, 5.2), V(0, 1.45, -1.9), V(0, 1.45, -1.9), 0.02); IN.focus(7.4, 0.0005); label = 'HALF A SANDWICH'; items(hero, stone); });
  // 22. he even kept the longer recess. not four hours. but I'll take it.
  shot(S0(22), DY, (t) => { const c = WT(22, 'but', 0, 0.7), z = 5.2; bal.visible = true; const u = (t - S0(22)) * 1.3, k = u % 2 < 1 ? u % 1 : 1 - (u % 1); bal.position.set(lerp(-2.0, 2.0, k), 1.3 + 1.1 * Math.sin(Math.PI * (u % 1)), z - 1.9); [[leo, -2.6, 1.3], [K1, 2.6, -1.3]].forEach(([o, x, y], i) => { place(o, x, z - 1.9, y, 0.04); P(o, t, [[0, 'happy']], gesture('hold', t, 0, 999), i + 3, { hop: 0.12 * Math.abs(Math.sin(t * 5 + i)) }); });
    place(hero, 0.0, z + 1.4, 0, 0.06); P(hero, t, [[0, 'smile'], [c, 'proud']], gesture('shrug', t, c, 1.4), 1, { talk: t > c ? 0.5 : 0 }); camLerp(DY, t, S0(22), S1(22) + 0.3, V(0, 2.3, z + 12.0), V(0, 2.0, z + 10.0), V(0, 1.9, z), V(0, 1.45, z), 0.02); DY.focus(10, 0.0003); label = t > c ? "I'LL TAKE IT" : 'LONGER RECESS'; items(hero, leo, K1); });
  // 23. and Brad? Brad sneezed right next to the class hamster
  shot(S0(23), IN, (t) => { const c = WT(23, 'sneeze', 0, 0.45), k = t > c + 0.65; cageT.visible = true; ham.visible = true; ham.position.set(-40.9, 1.28 + (k ? 0.1 * Math.abs(Math.sin(t * 11)) : 0.02 * Math.sin(t * 8)), -1.45); ham.rotation.y = 0.25 + (k ? 0.5 * Math.sin(t * 9) : 0); place(brad, -38.95, -1.5, -0.35); sneeze(brad, t, c, 'smug', 5); swap(brad, ham, t, c + 0.05);
    if (k) { P(brad, t, [[0, 'blank'], [c + 1.1, 'excited']], gesture('hold', t, c + 0.7, 9), 5, { talk: 0.9, nod: 0.1 * Math.sin(t * 14) }); inHand(brad, carrot, 0, 1.45, 0.85, 0, IN); } tag(brad, k ? 'HAMSTER' : 'BRAD', k ? '#ffd6a0' : '#ff9a9a'); bub(ham, 'HEY!!!', t, c + 0.9, { col: '#e63946' }); tag(ham, k ? 'BRAD' : 'HAMSTER', k ? '#ff9a9a' : '#ffd6a0');
    camLerp(IN, t, S0(23), S1(23) + 0.4, V(-39.9, 1.9, 6.2), V(-39.9, 1.85, 5.3), V(-39.95, 1.5, -1.5), V(-39.95, 1.5, -1.5), 0.02); IN.focus(7, 0.0005); label = k ? 'KARMA' : 'AND BRAD?'; items(brad); });
  shot(S0(24), IN, (t) => hook(t, S0(24), DURATION, WT(24, 'sneeze', 0, 0.7), 'WHO WOULD YOU AVOID?'));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const PROPS = [lunch, pepper, fea, fea2, slip, sA, sB, carrot, bal, cageT, ham, pizzas, menuA, menuB];
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; });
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
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['sneeze', 'swap', 'sneezed', 'principal', 'tall', 'mustache', 'stuck', 'lunchbox', 'yelled', 'pepper', 'feathers', 'nothing', 'whole', 'four', 'hours', 'homework', 'pizza', 'chanting', 'worst', 'stole', 'nobody', 'detention', 'himself', 'alone', 'every', 'yeah', 'feather', 'nose', 'choo', 'me', 'again', 'sandwich', 'recess', 'brad', 'hamster'] });
      if (t > S1(24) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(24) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62, allow }),
  };
}
