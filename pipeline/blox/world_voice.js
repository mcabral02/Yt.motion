// World #49 of Curio's Catalogue: "you can borrow anyone's voice for one sentence a day" (Christmas). The hero borrows Principal Hart's
// voice to cancel homework; the owner goes silent until midnight, and Hart had a ring for Ms. Rosa at tonight's Christmas concert.
// Grandpa Lou: "you can't borrow twice, but you can LEND". Hart proposes in the hero's voice. Kit v7 (template: world_laugh.js sets).
import { THREE, tex, makeStage, makeChar, room, rbox, ball, cyl, at, rot, mat, tree, bush, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './voice_timing.js';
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
  const xtree = (sc, x, z, s = 1) => { const g = new THREE.Group(); g.add(at(cyl(0.12, 0.14, 0.5, '#6b4a2f'), 0, 0.25, 0)); [[1.1, 1.3, 0.9], [0.85, 1.1, 1.75], [0.55, 0.9, 2.45]].forEach(([r, h, y]) => g.add(at(cyl(0.05, r, h, '#2f7d38', { rough: 0.8 }), 0, y, 0)));
    for (let k = 0; k < 14; k++) { const a = k * 2.4, y = 0.75 + (k % 7) * 0.3, r = 1.0 - (y - 0.6) * 0.33; g.add(at(ball(0.08, ['#e63946', '#FFB547', '#4FD6E8'][k % 3], { emissive: ['#e63946', '#FFB547', '#4FD6E8'][k % 3], ei: 0.6 }), Math.cos(a) * r, y, Math.sin(a) * r)); }
    g.add(at(ball(0.16, '#FFD23F', { emissive: '#FFD23F', ei: 1.2 }), 0, 3.0, 0)); g.scale.setScalar(s); g.position.set(x, 0, z); sc.add(g); return g; };

  // ---------- outside: snowy school front (faces +z) ----------
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 50, 50) }).color.set('#e8eef6');
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 50, 50) })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; DS.add(g); }
  put(DS, rbox(34, 9, 8, '#c98a6a', 0.06, { map: tex('brick', 18, 14), bump: 2, rough: 0.85, coat: 0 }), 0, 4.5, -7); put(DS, rbox(35, 0.6, 9, '#f4f6fb', 0.06), 0, 9.2, -7);
  for (const x of [-13, -9.5, -6, 6, 9.5, 13]) for (const y of [2.6, 6.4]) { put(DS, rbox(2.2, 2.2, 0.16, '#f4f1ea', 0.03), x, y, -2.98); put(DS, rbox(1.9, 1.9, 0.12, '#ffe2a8', 0.02, { rough: 0.2, coat: 0.6, emissive: '#ffcf7a', ei: 0.35 }), x, y, -2.92); }
  for (const s of [-1, 1]) { put(DS, rbox(1.45, 3.2, 0.2, '#2f6b4f', 0.04), s * 0.78, 2.05, -2.95); put(DS, cyl(0.28, 0.3, 4.6, '#f4f1ea'), s * 2.6, 2.75, -1.2); }
  put(DS, rbox(6.6, 0.5, 2.6, '#f4f1ea', 0.05), 0, 5.2, -1.6); put(DS, sign('TOWN SCHOOL', '#0E1630', '#FFB547', 5.6, 0.9, 0.7), 0, 6.4, -2.88); logoOn(DS, 3.9, 6.4, -2.86, 1.0);
  put(DS, sign('CHRISTMAS CONCERT TONIGHT', '#a3202a', '#ffffff', 5.0, 0.7, 0.55), -8.5, 4.4, -2.86);
  put(DS, rbox(7.0, 0.46, 3.0, '#cfd2d8', 0.04, { map: tex('speckle', 4, 2) }), 0, 0.23, -1.5); put(DS, rbox(5.0, 0.08, 30, '#b9bdc8', 0.02, { cast: false, map: tex('speckle', 3, 12) }), 0, 0.02, 14);
  for (const [x, z, s, k] of [[-9, 0, 0.9, 3], [9.5, 0.5, 1.0, 5], [-15, 3, 1.1, 7], [15, 4, 1.0, 9], [-8, 16, 1.0, 11], [8, 20, 1.1, 13]]) DS.add(tree(x, z, s, k, true)); for (const x of [-5.4, -7.2, 5.4, 7.2]) DS.add(bush(x, -1.9, 1.1));

  // ---------- cafeteria (x=0): Ms. Rosa's serving counter ----------
  room(IS, { w: 14, d: 10, window: 'left', wall: '#e3d3ae', floor: '#7d868c' }); light(IS, 0, 1, '#fff2dc', 12);
  put(IS, rbox(6, 1.15, 0.9, '#d9dce4', 0.04), 1.5, 0.57, -3.0); put(IS, rbox(6, 0.08, 1.0, '#c9ccd4', 0.02, { metal: 0.4 }), 1.5, 1.18, -3.0);
  for (const x of [-0.6, 0.6, 1.8, 3.0]) put(IS, rbox(0.9, 0.12, 0.6, '#f2c14e', 0.03), x, 1.25, -3.0);
  put(IS, sign('CAFETERIA', '#2f6b4f', '#ffffff', 3.0, 0.6, 0.7), -2.2, 3.9, -4.88); logoOn(IS, 4.6, 3.4, -4.86, 0.9); put(IS, sign('TODAY: TURKEY + PIE', '#0E1630', '#FFB547', 3.4, 0.6, 0.6), 1.5, 2.9, -4.87);
  xtree(IS, -5.4, -3.6, 0.9);
  // ---------- principal's office (x=-80) with the PA mic ----------
  room(IS, { w: 11, d: 9, window: 'left', wall: '#b9c6d6', floor: '#6b4a2f' }).group.position.x = -80; light(IS, -80, 1, '#ffe9c4', 13);
  put(IS, rbox(3.6, 0.12, 1.3, '#6b3a24', 0.03), -80, 1.12, -1.2); put(IS, rbox(3.3, 1.06, 1.0, '#7a4a2a', 0.03), -80, 0.53, -1.2); put(IS, sign('PRINCIPAL HART', '#FFD23F', '#1d1b1f', 1.6, 0.34, 0.7), -80, 0.75, -0.68);
  for (let k = 0; k < 2; k++) { put(IS, rbox(2.6, 0.08, 0.5, '#6b4a2f', 0.02), -76.9, 2.2 + k, -4.1); for (let b = 0; b < 8; b++) put(IS, rbox(0.2, 0.6 + 0.1 * (b % 3), 0.35, ['#e63946', '#3f6fb5', '#FFB547', '#2f6b4f'][(b + k) % 4], 0.02), -78.0 + b * 0.28, 2.56 + k, -4.1); }
  logoOn(IS, -82.2, 3.4, -4.36, 1.0); put(IS, sign('ON AIR', '#e63946', '#ffffff', 1.4, 0.45, 0.65), -80.0, 3.6, -4.37);
  const mic = new THREE.Group(); mic.add(at(cyl(0.2, 0.24, 0.1, '#1d1b1f'), 0, 0.05, 0)); mic.add(at(cyl(0.03, 0.03, 0.6, '#8a8f99', { metal: 0.7 }), 0, 0.38, 0)); mic.add(at(ball(0.13, '#2b2b33'), 0, 0.72, 0)); mic.position.set(-81.35, 1.18, -1.25); IS.add(mic);
  // ---------- hallway (x=-120) ----------
  room(IS, { w: 16, d: 7, wall: '#d8d2c2', floor: '#8a9096' }).group.position.x = -120; light(IS, -124, 1, '#fff2dc', 10); light(IS, -116, 1, '#fff2dc', 10);
  for (let i = -7; i <= 7; i++) { put(IS, rbox(0.95, 2.5, 0.5, ['#e0607e', '#9b5de5'][(i + 8) % 2], 0.03), -120 + i, 1.25, -3.15); put(IS, rbox(0.3, 0.04, 0.02, '#1d1b1f', 0.01, { cast: false }), -120 + i, 2.2, -2.89); }
  logoOn(IS, -117.9, 3.7, -3.38, 0.9); put(IS, rbox(1.0, 0.7, 0.3, '#5a5f6a', 0.06), -120.4, 3.8, -3.3); put(IS, rot(cyl(0.26, 0.18, 0.12, '#1d1b1f'), Math.PI / 2, 0, 0), -120.4, 3.8, -3.12);
  put(IS, sign('NO HOMEWORK?!', '#2a9d8f', '#ffffff', 2.4, 0.6, 0.65), -123.2, 3.6, -3.38); for (let k = 0; k < 9; k++) put(IS, ball(0.09, ['#e63946', '#FFB547', '#4FD6E8'][k % 3], { emissive: ['#e63946', '#FFB547', '#4FD6E8'][k % 3], ei: 0.7 }), -124 + k, 3.05 + 0.12 * Math.sin(k * 1.7), -3.3);
  // ---------- Grandpa's kitchen (x=40) ----------
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.6, wall: '#f2e6c9', floor: '#8a5a33' }).group.position.x = 40; light(IS, 40, 1, '#ffd9a8', 13);
  put(IS, rbox(3.2, 0.12, 1.5, '#7a4a2a', 0.03), 40, 1.0, -0.6); for (const [x, z] of [[-1.4, -0.6], [1.4, -0.6], [-1.4, 0.6], [1.4, 0.6]]) put(IS, rbox(0.12, 1.0, 0.12, '#5a3a22', 0.03), 40 + x, 0.5, -0.6 + z);
  const soup = new THREE.Group(); soup.add(cyl(0.3, 0.22, 0.2, '#f4f4f4')); soup.add(at(cyl(0.27, 0.27, 0.02, '#e07a2f'), 0, 0.09, 0)); soup.position.set(40.9, 1.15, -1.0); IS.add(soup);
  put(IS, sign('HOME SWEET HOME', '#2f6b4f', '#ffffff', 2.8, 0.55, 0.6), 37.6, 3.8, -4.88); logoOn(IS, 43.6, 3.2, -4.86, 0.9); xtree(IS, 44.2, -3.6, 0.8);
  // ---------- Christmas concert stage in the gym (x=80) + audience chairs ----------
  room(IS, { w: 14, d: 12, wall: '#3a2a5a', floor: '#8a5a33' }).group.position.x = 80; light(IS, 80, 0, '#ffe9c4', 15); light(IS, 80, 4, '#ffd9a8', 9, 3.2);
  put(IS, rbox(9, 1.0, 4, '#8a5a33', 0.04, { map: tex('wood', 4, 2) }), 80, 0.5, -3.4); for (const s of [-1, 1]) put(IS, rbox(2.2, 5, 0.4, '#a3202a', 0.2), 80 + s * 4.6, 2.5, -3.2);
  put(IS, rbox(9.6, 0.8, 0.4, '#a3202a', 0.15), 80, 4.6, -3.2); put(IS, sign('CHRISTMAS CONCERT', '#a3202a', '#FFD23F', 4.6, 0.6, 0.6), 80, 4.6, -2.98); logoOn(IS, 85.2, 3.3, -5.86, 0.8);
  xtree(IS, 77.0, -4.2, 0.85); const spot = new THREE.SpotLight('#fff4d6', 0, 20, 0.32, 0.5, 1.2); spot.position.set(80, 6, 3); spot.target.position.set(80, 1, -2.6); IS.add(spot); IS.add(spot.target);
  const SEATS = []; for (const r of [0, 1]) for (let k = -2; k <= 2; k++) { const x = 80 + k * 1.5, z = 1.4 + r * 1.6; put(IS, rbox(1.0, 0.1, 0.9, '#3f6fb5', 0.03), x, 0.45, z); put(IS, rbox(1.0, 0.9, 0.1, '#3f6fb5', 0.03), x, 0.95, z + 0.45); SEATS.push([x, z]); }

  // ---------- props ----------
  const ringBox = new THREE.Group(); ringBox.add(rbox(0.26, 0.16, 0.26, '#a3202a', 0.04)); const lid = new THREE.Group(); lid.position.set(0, 0.08, -0.13); lid.add(at(rbox(0.27, 0.07, 0.27, '#a3202a', 0.03), 0, 0.035, 0.13)); ringBox.add(lid);
  const ringM = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 20), mat('#FFD23F', { metal: 0.9, rough: 0.25, emissive: '#ffb700', ei: 0.4 })); ringM.position.set(0, 0.14, 0); ringBox.add(ringM); ringBox.add(at(ball(0.035, '#dff6ff', { emissive: '#ffffff', ei: 1.5 }), 0, 0.22, 0)); IS.add(ringBox);
  const card = new THREE.Group(); card.add(rbox(0.5, 0.36, 0.02, '#f4f1ea', 0.01)); card.add(at(sign('SPEECH', '#f4f1ea', '#1d1b1f', 0.46, 0.2, 0.6), 0, 0, 0.012)); IS.add(card);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#1f2f55', top: 'jacket', inner: '#e8e4da', sash: '#FFB547', badge: true, face: 'blk', pants: '#2b3550' });
  const hart = makeChar({ name: 'hart', height: 1.1, skin: PAL.skins[0], hair: '#8a8a92', hair2: '#a5a5ad', style: 'blkSwoop', shirt: '#6b6f78', top: 'jacket', inner: '#f4f1ea', face: 'blkSharp', pants: '#4a4e56', shoe: '#1d1b1f' });
  { const m = new THREE.Group(); for (const s of [-1, 1]) m.add(rot(at(rbox(0.36, 0.13, 0.1, '#8a8a92', 0.05), s * 0.16, 0, 0), 0, 0, s * -0.22)); m.position.set(0, 0.5, 0.71); hart.head.add(m); }
  const rosa = makeChar({ name: 'rosa', skin: PAL.skins[2], hair: '#2b1d14', hair2: '#4a2f1b', style: 'blkBob', shirt: '#f4f1ea', top: 'jacket', inner: '#e0607e', face: 'blkSoft', lash: true, pants: '#3a3d44', shoe: '#f4f1ea' });
  const mia = makeChar({ name: 'mia', height: 0.84, skin: PAL.skins[3], hair: '#1d1b1f', hair2: '#33241a', style: 'blkMessy', shirt: '#d62828', top: 'hoodie', face: 'blkSoft', lash: true, glasses: true, pants: '#3d5a80' });
  const dex = makeChar({ name: 'dex', height: 0.95, skin: PAL.skins[1], hair: '#3a2618', style: 'blkBuzz', shirt: '#f4a261', face: 'blkSmug', pants: '#26262c', hat: 'cap', hatColor: '#e63946' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c' });
  const leo = makeChar({ name: 'leo', height: 0.85, skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkMessy', shirt: '#2f6fe0', top: 'jacket', inner: '#f4f1ea', face: 'blk', pants: '#26262c', hat: 'capBack', hatColor: '#FFB547' });
  const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[4], hair: '#b5451d', hair2: '#d05a2a', style: 'blkLong', shirt: '#9b5de5', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const gpa = makeChar({ name: 'gpa', skin: PAL.skins[1], hair: '#ececec', style: 'blkBuzz', shirt: '#2f7d38', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, pants: '#5a4632' });
  { const b = new THREE.Group(); b.add(at(rbox(0.95, 0.42, 0.22, '#ececec', 0.12), 0, 0.2, 0.66)); b.add(at(rbox(0.6, 0.25, 0.2, '#ececec', 0.1), 0, -0.02, 0.62)); gpa.head.add(b); }
  const ALL = [hero, hart, rosa, mia, dex, K1, leo, K2, gpa];
  const PROPS = [ringBox, card];

  // ---------- helpers (same as World #46) ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = DY, curItems = [], sparks = [], label = null, bubs = [], tags = [], streams = [], flashA = 0, allow = [];
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k) + 1.05 * (c.height / 2.34); ly += 0.1;
    const look = hp.clone().add(V(0, ly, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char || c.obj ? c : { name: c.name, char: c, floor: c.root.position.y })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const sparkAt = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  const inHand = (c, obj, dx = -0.62, dy = 0.9, dz = 0.5, tilt = 0) => { c.root.updateMatrixWorld(true); const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(tilt, c.root.rotation.y, 0); };
  const bub = (c, txt, t, t0, o = {}) => { if (t >= t0 && t < (o.end ?? 1e9)) bubs.push([c, txt, t0, o.col ?? '#0E1630', o.s ?? 1]); };
  const say = (c, txt, t, t0, end, col) => bub(c, txt, t, t0, { end, s: 0.62, col });
  const tag = (c, txt, col = '#FFB547') => tags.push([c, txt, col]);
  const voiceFlow = (a, b, t, col = '#FFB547') => streams.push([a, b, col]); // glowing sound waves flowing from a's mouth into b's
  const SC = (c) => 0.45 * (c.height / 2.34);
  const sitOn = (c, x, z, yaw, seat = 0.45) => place(c, x, z, yaw, seat - 0.56 * SC(c));
  const HC = -120;
  const boxOpen = (t, t0) => { lid.rotation.x = -1.9 * seg(t, t0, t0 + 0.35); ringM.visible = true; };
  const silent = (c, t, t0, end) => say(c, '. . .', t, t0, end, '#8a8f99');

  // 0 + 13. hook: the hallway; Principal Hart's voice flows out of his mouth into mine (frame 0 = the rule happening)
  const hook = (t, a, b, back) => { place(hart, HC - 1.1, -0.6, 0.5); place(hero, HC + 0.9, 0.3, -0.6);
    P(hart, t, [[a, 'shock'], [a + 1.2, 'worried']], gesture('holdHead', t, a, 3), 9, { talk: 0.35 }); P(hero, t, [[a, 'smug']], gesture('armsOut', t, a + 0.2, 2.5), 1, { talk: 1 });
    voiceFlow(hart, hero, t); tag(hero, "HART'S VOICE", '#FFB547'); label = back ? 'BORROW ANY VOICE' : t < MID(0, 0.55) ? 'BORROW ANY VOICE' : 'ONE SENTENCE A DAY';
    camLerp(IN, t, a, b, V(HC, 2.0, 8.4), V(HC, 1.95, 7.6), V(HC - 0.1, 1.75, -0.1), V(HC - 0.1, 1.75, -0.1), 0.02); IN.focus(7.8, 0.0007); items(hart, hero); };
  shot(0, IN, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. I grabbed the school mic: "Homework is cancelled. Forever." in his deep voice
  shot(S0(1), IN, (t) => { const b1 = WT(1, 'homework', 0, 0.6); place(hero, -80.9, -2.05, 0.35); mic.visible = true;
    P(hero, t, [[S0(1), 'determined'], [b1, 'smug']], gesture(t < b1 ? 'hold' : 'armsOut', t, t < b1 ? S0(1) + 0.1 : b1, D(1)), 1, { talk: t > b1 ? 1 : 0 });
    tag(hero, "HART'S VOICE"); say(hero, 'HOMEWORK IS CANCELLED. FOREVER.', t, b1 + 0.05); label = t < b1 ? 'THE SCHOOL MIC' : null;
    close(IN, hero, t, S0(1), S1(1) + 0.3, 3.4, 2.6, -0.45, 0.2); items(hero); });
  // 2. the whole school cheered... but the owner can't speak until midnight
  shot(S0(2), IN, (t) => { const b1 = WT(2, 'but', 0, 0.35);
    if (t < b1) { [[mia, HC - 2.2, 0.4, 0.4], [dex, HC, 0.8, 0], [K1, HC + 2.2, 0.4, -0.4], [leo, HC - 3.8, -0.6, 0.6], [K2, HC + 3.8, -0.6, -0.6]].forEach(([c, x, z, y], i) => { place(c, x, z, y); P(c, t, [[S0(2), 'excited']], gesture(i % 2 ? 'cheer' : 'jump', t, S0(2) + 0.08 * i, 1.6), i + 2, { talk: 1 }); });
      label = 'NO HOMEWORK!'; camLerp(IN, t, S0(2), b1, V(HC, 2.2, 11.6), V(HC, 2.1, 10.6), V(HC, 1.3, 0), V(HC, 1.3, 0), 0.02); IN.focus(10.5, 0.0006); items(mia, dex, K1, leo, K2); }
    else { place(hart, HC, -1.2, 0); P(hart, t, [[b1, 'shock'], [b1 + 0.8, 'worried']], gesture('holdHead', t, b1, 2.2), 9, { talk: 0.6 }); silent(hart, t, b1 + 0.2);
      label = t > MID(2, 0.7) ? 'SILENT UNTIL MIDNIGHT' : 'THE CATCH'; close(IN, hart, t, b1, S1(2) + 0.3, 3.4, 2.6, -0.25, 0.1); items(hart); } });
  // 3. and Principal Hart had a tiny box in his pocket. A ring.
  shot(S0(3), IN, (t) => { const b1 = WT(3, 'ring', 0, 0.8); place(hart, -80, -2.3, 0); P(hart, t, [[S0(3), 'nervous'], [b1, 'embarrassed']], gesture('hold', t, S0(3) + 0.2, D(3)), 9);
    inHand(hart, ringBox, 0, 1.15, 0.85); boxOpen(t, b1 - 0.25); sparkAt(ringBox, t, b1); label = t > b1 ? 'A RING' : 'A TINY BOX';
    camLerp(IN, t, S0(3), S1(3) + 0.3, V(-79.4, 2.3, 1.6), V(-79.6, 2.25, 0.9), V(-80, 2.1, -1.9), V(-80, 2.0, -1.9), 0.02); IN.focus(3, 0.0014); items(hart); });
  // 4. tonight, at the Christmas concert, he was going to ask Ms. Rosa to marry him
  shot(S0(4), IN, (t) => { const b1 = WT(4, 'rosa', 0, 0.6); place(rosa, 1.2, -4.0, 0); P(rosa, t, [[S0(4), 'happy']], gesture('wave', t, b1 - 0.2, 1.4), 5, { talk: 0.3 });
    place(hart, -1.7, -1.4, 1.0); P(hart, t, [[S0(4), 'embarrassed']], gesture('sneak', t, S0(4), D(4)), 9); inHand(hart, ringBox, 0.55, 1.0, -0.45); ringM.visible = true; lid.rotation.x = 0;
    label = t < b1 ? 'CHRISTMAS CONCERT' : 'MS. ROSA'; camLerp(IN, t, S0(4), S1(4) + 0.3, V(-0.6, 2.3, 6.4), V(-0.5, 2.2, 5.6), V(-0.6, 1.7, -2.4), V(-0.6, 1.7, -2.4), 0.02); IN.focus(7.4, 0.0007); items(rosa, hart); });
  // 5. now he couldn't say one word. because of me.
  shot(S0(5), IN, (t) => { const b1 = WT(5, 'because', 0, 0.55);
    if (t < b1) { place(hart, -80, -2.3, 0); P(hart, t, [[S0(5), 'sad']], gesture('slump', t, S0(5), D(5)), 9, { talk: 0.5 }); silent(hart, t, S0(5) + 0.15); label = '0 WORDS';
      close(IN, hart, t, S0(5), b1, 3.0, 2.5, 0.2, 0.05); items(hart); }
    else { place(hero, HC + 0.5, 0, -0.2); P(hero, t, [[b1, 'embarrassed']], gesture('facepalm', t, b1, 1.4), 1); label = 'MY FAULT'; close(IN, hero, t, b1, S1(5) + 0.3, 2.9, 2.4, -0.3, 0.1); items(hero); } });
  // 6. I had already used my sentence, so I ran to Grandpa Lou (across the snowy lawn)
  shot(S0(6), DY, (t) => { const u = t - S0(6), z = 0.6 + 3.2 * u; place(hero, 0.4, z, 0); hero.pose({ t, run: 1, gait: 1, dist: 3.2 * u, blink: autoBlink(t, 1), ...exprAt(t, [[S0(6), 'worried'], [MID(6, 0.5), 'determined']]) });
    label = t < MID(6, 0.5) ? 'SENTENCE: USED' : 'GRANDPA LOU'; shoot(DY, V(-1.6, 1.4, z + 5.2), V(0.4, 1.2, z), t, 0.04); DY.focus(5.5, 0.0008); items(hero); });
  // 7. Grandpa just laughed: "You can't borrow twice, kid. But you can lend."
  shot(S0(7), IN, (t) => { const b1 = WT(7, 'you', 0, 0.3), b2 = WT(7, 'but', 0, 0.7); sitOn(gpa, 40.9, -1.85, 0, 0.5); place(hero, 38.6, 0.5, Math.PI / 2 + 0.3); soup.visible = true;
    gpa.pose({ t, sit: 1, blink: autoBlink(t, 9), ...exprAt(t, [[S0(7), 'laugh'], [b1, 'smug'], [b2, 'happy']]), ...mixPose(gesture(t < b2 ? 'shakeNo' : 'pointUp', t, t < b2 ? b1 : b2, 1.2)), talk: t > b1 ? 0.6 : 0.9 });
    P(hero, t, [[S0(7), 'worried'], [b2 + 0.3, 'surprised']], null, 1); say(gpa, "YOU CAN'T BORROW TWICE", t, b1, b2); say(gpa, 'BUT YOU CAN LEND.', t, b2); label = t > b2 ? 'LEND IT' : null;
    if (t < b2) camLerp(IN, t, S0(7), b2, V(39.6, 1.8, 2.6), V(39.8, 1.75, 1.9), V(40.8, 1.35, -1.6), V(40.8, 1.35, -1.6), 0.02); else close(IN, gpa, t, b2, S1(7) + 0.3, 2.9, 2.3, 0.15, 0.05); IN.focus(3.6, 0.0012); items(gpa, hero); });
  // 8. at the concert, Principal Hart got down on one knee, and opened his mouth
  const concert = (t) => { spot.intensity = 10; [[K1, 0], [mia, 1], [hero, 2], [leo, 3], [K2, 4], [dex, 6], [gpa, 8]].forEach(([c, k], i) => { const [x, z] = SEATS[k]; sitOn(c, x, z, Math.PI); c.pose({ t, sit: 1, blink: autoBlink(t, i + 2), ...exprAt(t, [[0, 'neutral']]) }); }); };
  shot(S0(8), IN, (t) => { const b1 = WT(8, 'knee', 0, 0.45), b2 = WT(8, 'opened', 0, 0.8); concert(t); place(rosa, 79.6, -2.4, 0.4, 1.0); place(hart, 81.0, -2.0, -0.9, 1.0 - 0.45 * seg(t, b1 - 0.3, b1));
    P(rosa, t, [[S0(8), 'surprised'], [b1, 'shock']], gesture('coverMouth', t, b1, 2.4), 5); P(hart, t, [[S0(8), 'nervous'], [b2, 'determined']], gesture('hold', t, S0(8) + 0.3, D(8)), 9, { sit: 0.5 * seg(t, b1 - 0.3, b1), talk: t > b2 ? 0.4 : 0 });
    inHand(hart, ringBox, 0, 1.15, 0.85); boxOpen(t, b1); label = t < b1 ? 'CONCERT NIGHT' : 'ONE KNEE'; allow = ['hart:floor'];
    camLerp(IN, t, S0(8), S1(8) + 0.3, V(84.6, 2.9, 4.8), V(84.2, 2.8, 4.0), V(80.3, 2.1, -2.2), V(80.3, 2.0, -2.2), 0.02); IN.focus(7.6, 0.0009); items(rosa); });
  // 9. "Rosa, will you marry me?" ...in MY voice (my voice flows from me into him)
  shot(S0(9), IN, (t) => { const b1 = WT(9, 'in', 0, 0.75); concert(t); place(rosa, 79.6, -2.4, 0.4, 1.0); place(hart, 81.0, -2.0, -0.9, 0.55);
    P(hart, t, [[S0(9), 'determined']], gesture('hold', t, S0(9), D(9)), 9, { sit: 0.5, talk: t < b1 ? 1 : 0 }); P(rosa, t, [[S0(9), 'shock']], gesture('coverMouth', t, S0(9), 3), 5); inHand(hart, ringBox, 0, 1.15, 0.85); boxOpen(t, -1);
    if (t < b1) { say(hart, 'ROSA, WILL YOU MARRY ME?', t, S0(9) + 0.05); close(IN, hart, t, S0(9), b1, 3.2, 2.6, 0.5, 0.15); allow = ['hart:floor']; items(rosa); label = null; }
    else { hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[b1, 'proud']]), talk: 0 }); voiceFlow(hero, hart, t, '#4FD6E8'); tag(hart, 'MY VOICE', '#4FD6E8'); label = 'IN MY VOICE';
      camLerp(IN, t, b1, S1(9) + 0.3, V(86.0, 2.6, 6.2), V(85.4, 2.5, 5.6), V(80.6, 1.3, 0.2), V(80.6, 1.3, 0.2), 0.02); IN.focus(7, 0.0006); allow = ['hart:floor']; items(); } });
  // 10. the whole gym froze. then Ms. Rosa laughed, and said yes.
  shot(S0(10), IN, (t) => { const b1 = WT(10, 'then', 0, 0.4), b2 = WT(10, 'yes', 0, 0.85); place(rosa, 79.6, -2.4, 0.4, 1.0); place(hart, 81.0, -2.0, -0.9, 0.55 + 0.45 * seg(t, b2, b2 + 0.4));
    if (t < b1) { concert(t); [K1, mia, leo, K2, dex, gpa].forEach((c, i) => c.pose({ t, sit: 1, blink: 0, ...exprAt(t, [[S0(10), 'shock']]) })); label = 'FROZEN';
      shoot(IN, V(80, 3.4, -1.3), V(80, 0.9, 2.6), t, 0.01); IN.focus(4.2, 0.0006); items(); }
    else { P(rosa, t, [[b1, 'laugh'], [b2, 'happy']], gesture(t < b2 ? 'fallBack' : 'cheer', t, t < b2 ? b1 : b2, 1.4), 5, { talk: 1 }); P(hart, t, [[b1, 'nervous'], [b2, 'happy']], gesture(t < b2 ? 'hold' : 'cheer', t, t < b2 ? b1 : b2, 1.2), 9, { sit: 0.5 * (1 - seg(t, b2, b2 + 0.4)) });
      if (t > b2) say(rosa, 'YES!', t, b2, undefined, '#e63946'); flashA = t > b2 && t < b2 + 0.25 ? 0.55 * (1 - (t - b2) / 0.25) : 0; label = t > b2 ? 'SHE SAID YES' : null; allow = ['hart:floor'];
      camLerp(IN, t, b1, S1(10) + 0.3, V(80.4, 2.3, 3.6), V(80.4, 2.2, 2.8), V(80.3, 2.1, -2.2), V(80.3, 2.1, -2.2), 0.02); IN.focus(4.8, 0.0009); items(rosa); } });
  // 11. I didn't say a word until midnight; Mia called it the best Christmas ever (snowy school steps after the concert)
  shot(S0(11), DY, (t) => { const b1 = WT(11, 'mia', 0, 0.55); place(hero, 0.95, 0.9, -0.35); place(mia, -1.15, 1.0, 0.45);
    P(hero, t, [[S0(11), 'embarrassed'], [b1, 'smug']], gesture('shrug', t, S0(11) + 0.2, 1.5), 1); P(mia, t, [[S0(11), 'happy'], [b1, 'laugh']], gesture('clap', t, b1, 1.6), 2, { talk: t > b1 ? 0.8 : 0 });
    silent(hero, t, S0(11) + 0.1, b1); if (t > b1) say(mia, 'BEST CHRISTMAS EVER!', t, b1 + 0.05, undefined, '#d62828'); label = t < b1 ? 'UNTIL MIDNIGHT' : null;
    camLerp(DY, t, S0(11), S1(11) + 0.3, V(0, 1.7, 8.2), V(0, 1.65, 7.2), V(0, 1.4, 0.8), V(0, 1.4, 0.8), 0.02); DY.focus(5, 0.0008); items(hero, mia); });
  // 12. but that wasn't the strangest world in the catalogue
  shot(S0(12), IN, (t) => { place(hero, HC + 0.4, 0, 0.2); P(hero, t, [[S0(12), 'suspicious'], [MID(12, 0.6), 'nervous']], gesture('lookAround', t, S0(12), D(12)), 1); label = 'NOT THE STRANGEST WORLD';
    close(IN, hero, t, S0(12), S1(12) + 0.3, 3.2, 2.5, -0.3, 0.1); items(hero); });
  shot(S0(13), IN, (t) => hook(t, S0(13), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; }); mic.visible = true; soup.visible = true; spot.intensity = 0;
    curItems = []; sparks = []; label = null; bubs = []; tags = []; streams = []; flashA = 0; allow = []; };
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
      // borrowed voice: glowing sound rings flowing from the owner's mouth to the borrower's mouth
      for (const [a, b, col] of streams) { const p = proj(a, -0.12 * a.height / 2.34), q = proj(b, -0.12 * b.height / 2.34); if (!p || !q) continue; ctx.save();
        for (let j = 0; j < 9; j++) { const u = (t * 0.9 + j / 9) % 1, x = lerp(p[0], q[0], u), y = lerp(p[1], q[1], u) - Math.sin(Math.PI * u) * W * 0.12, r = W * (0.025 + 0.02 * Math.sin(Math.PI * u));
          ctx.globalAlpha = 0.9 * Math.sin(Math.PI * u); ctx.strokeStyle = col; ctx.lineWidth = W * 0.009; ctx.shadowColor = col; ctx.shadowBlur = W * 0.02; const ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
          ctx.beginPath(); ctx.arc(x, y, r, ang - 0.9, ang + 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(x - Math.cos(ang) * r * 0.6, y - Math.sin(ang) * r * 0.6, r * 0.55, ang - 0.9, ang + 0.9); ctx.stroke(); }
        ctx.restore(); }
      for (const [o, t0] of sparks) { const q = proj(o, 0.1); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.globalAlpha = 1 - u; ctx.fillStyle = '#FFD23F'; for (let k = 0; k < 8; k++) { const a = k * 0.785, r = W * (0.03 + 0.09 * u); ctx.beginPath(); ctx.arc(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, W * 0.012 * (1 - u), 0, 7); ctx.fill(); } ctx.restore(); }
      // chest name tags
      for (const [o, txt, col] of tags) { const q = proj(o, -0.62 * (o.height / 2.34)); if (!q) continue; const p2 = proj(o, -1.62 * (o.height / 2.34)), u = Math.abs(p2[1] - q[1]); ctx.save(); const fs = clamp(u * 0.2, W * 0.038, W * 0.065); ctx.font = `900 ${fs}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(txt).width + fs * 0.9, h = fs * 1.5; q[0] = clamp(q[0], w / 2 + W * 0.02, W * 0.98 - w / 2); if (Math.abs(q[1] - H * 0.62) < H * 0.05) q[1] = q[1] < H * 0.635 ? H * 0.565 : H * 0.685; ctx.fillStyle = col; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.007; ctx.beginPath(); ctx.roundRect(q[0] - w / 2, q[1] - h / 2, w, h, fs * 0.35); ctx.stroke(); ctx.fill(); ctx.fillStyle = '#0b0f1e'; ctx.fillText(txt, q[0], q[1] + fs * 0.05); ctx.restore(); }
      // speech bubbles
      for (const [o, txt, t0, col, sc] of bubs) { const q = proj(o, 0.55); if (!q) continue; const k = backOut(clamp((t - t0) / 0.22)); let fs = W * 0.085 * sc; ctx.save(); ctx.font = `900 ${fs}px Nunito`; const words = txt.split(' '); let lines = [txt]; if (ctx.measureText(txt).width > W * 0.5) { let l = ''; lines = []; for (const w of words) { if (l && ctx.measureText(l + ' ' + w).width > W * 0.42) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l); }
        const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + fs * 0.9, bh = lines.length * fs * 1.05 + fs * 0.55, x = clamp(q[0], bw / 2 + W * 0.03, W * 0.97 - bw / 2), y = clamp(q[1] - bh / 2 - W * 0.05, H * 0.145 + bh / 2, H * 0.52);
        ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.03 * Math.sin(t * 3)); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.009; ctx.lineJoin = 'round'; const tx = clamp(q[0] - x, -bw * 0.3, bw * 0.3);
        ctx.beginPath(); ctx.moveTo(tx - W * 0.03, bh / 2 - 3); ctx.lineTo(tx + (q[0] - x - tx) * 0.5, bh / 2 + W * 0.05); ctx.lineTo(tx + W * 0.03, bh / 2 - 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, fs * 0.45); ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx - W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx + W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx, bh / 2 + W * 0.012); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.05 + fs * 0.05)); ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,255,255,${flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['voice', 'principal', "principal's", 'homework', 'forever', 'cheered', 'catch', 'midnight', 'ring', 'christmas', 'rosa', 'marry', 'word', 'me', 'sentence', 'grandpa', 'laughed', 'lend', 'knee', 'mouth', 'my', 'froze', 'yes', 'best', 'strangest', 'catalogue'] });
      if (t < 0.7) { const a = 1 - seg(t, 0.5, 0.7); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W * 0.04, H * 0.035, W * 0.36, W * 0.1, W * 0.05); ctx.fill(); drawLogo(ctx, W * 0.09, H * 0.035 + W * 0.05, W * 0.075); ctx.font = `900 ${W * 0.048}px Nunito`; ctx.fillStyle = '#FFB547'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD #49', W * 0.14, H * 0.035 + W * 0.053); ctx.restore(); }
      { const te = S1(13) - 0.1; if (t > te) { const u = backOut(clamp((t - te) / 0.45)); ctx.save(); ctx.translate(W / 2, H * 0.27); ctx.rotate(-0.08); ctx.scale(u, u); ctx.fillStyle = '#f4ecd8'; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-W * 0.27, -W * 0.16, W * 0.54, W * 0.32, W * 0.03); ctx.fill(); ctx.stroke(); drawLogo(ctx, -W * 0.15, 0, W * 0.15); ctx.fillStyle = '#0E1630'; ctx.font = `900 ${W * 0.05}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD', W * 0.09, -W * 0.05); ctx.fillStyle = '#e63946'; ctx.font = `900 ${W * 0.075}px Nunito`; ctx.fillText('#49', W * 0.09, W * 0.04); ctx.restore(); } }
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62, allow }),
  };
}
