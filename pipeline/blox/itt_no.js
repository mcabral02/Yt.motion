// In This Town ep.36 "nobody can say no... except me" (Premise rule: everyone is stuck with it, the narrator is the one exception; stakes between
// people: Mister Grimm asks for everybody's house; loophole: Grimm lives in this town now, so HE can't say no either; funny end: the no doesn't
// work on Mom). Complete one-part story. Kit v7 (template: itt_nine.js). New devices: YES / NO speech bubbles on the spoken word, SOLD stamp.
import { THREE, tex, makeStage, makeChar, buildTown, room, car, rbox, ball, cyl, at, rot, mat, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './no_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// start of the n-th word beginning with `pre` inside sentence i (same helper in sound.py)
const WT = (i, pre, n = 0, f = 0.8) => { const h = WORDS.filter((w) => w.s >= S0(i) - 0.05 && w.s < S1(i) && w.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(pre)); return h[n] ? h[n].s : MID(i, f); };

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 26, dof: true });
  const R = DY.renderer;
  const IN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 12, dof: true });
  const NI = makeStage(gl, W, H, { ...opt, renderer: R, night: true, indoor: true, fov: 40, shadowBox: 10, dof: true });
  DY.expo = 1.05; IN.expo = 0.95; NI.expo = 1.3;
  const town = buildTown(DY.scene, { clear: [-70, 45] });
  const DS = DY.scene, IS = IN.scene, XS = NI.scene;
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16, y = 4.6) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); sc.add(p); return p; };

  const fill = new THREE.DirectionalLight('#fff0dc', 0); DS.add(fill); DS.add(fill.target); const setFill = (x, y, z, i) => { fill.position.set(x, y, z); fill.intensity = i; };
  // ---------- street props ----------
  const NZ = -25, OZ = -5; // neighbour's lot, our lot (house front x = 7.7, porch top y = 0.45, garden path along x)
  const sold = new THREE.Group(); DS.add(sold); // Grimm's signs, shown once he owns the street
  const soldSign = (x, z, ry, s = 1) => { const g = new THREE.Group(); g.add(at(cyl(0.07, 0.07, 2.0, '#2c3140'), 0, 1.0, 0)); g.add(at(rbox(2.0, 1.1, 0.1, '#3a1458', 0.03), 0, 2.1, 0)); const d = sign("GRIMM'S", '#5b2a86', '#FFD23F', 1.85, 0.95, 0.5); d.position.set(0, 2.1, 0.06); g.add(d); g.position.set(x, 0.1, z); g.rotation.y = ry; g.scale.setScalar(s); sold.add(g); };
  for (const z of [-45, -33, -18, 9]) soldSign(2.9, z, -0.35); for (const z of [-52, -40, -28, -14, 2]) soldSign(-10.9, z, 0.35); for (const z of [-17.5, -23, -30]) { soldSign(-1.3, z, -0.25); soldSign(-6.7, z - 1.5, 0.25); }
  const rule = new THREE.Group(); // the town's one big rule
  for (const s of [-1, 1]) rule.add(at(rbox(0.16, 3.4, 0.16, '#7a5232', 0.03), s * 1.35, 1.7, -0.08)); rule.add(at(rbox(3.2, 1.9, 0.12, '#f4f1ea', 0.04), 0, 2.6, 0));
  { const a = sign('RULE #1', '#e63946', '#ffffff', 3.0, 0.5, 0.7); a.position.set(0, 3.22, 0.07); rule.add(a); const b = sign('NEVER ASK FOR', '#f4f1ea', '#1d1b1f', 3.0, 0.5, 0.75); b.position.set(0, 2.68, 0.07); rule.add(b); const c2 = sign('TOO MUCH', '#f4f1ea', '#1d1b1f', 3.0, 0.6, 0.85); c2.position.set(0, 2.12, 0.07); rule.add(c2); }
  rule.position.set(1.7, 0.2, -37); DS.add(rule); logoOn(rule, 0, 1.1, 0.0, 0.75);
  // mail truck with an open cab (faces +z)
  const truck = new THREE.Group(), tr = (m, x, y, z) => truck.add(at(m, x, y, z)); DS.add(truck);
  tr(rbox(2.5, 0.35, 5.6, '#2c3140', 0.05), 0, 0.7, 0); tr(rbox(2.5, 2.7, 3.3, '#f4f6fb', 0.08), 0, 2.2, -1.1); tr(rbox(2.54, 0.4, 3.32, '#2a6fd6', 0.04), 0, 1.6, -1.1); tr(rbox(2.5, 1.0, 0.8, '#f4f6fb', 0.12), 0, 1.35, 2.35); tr(rbox(2.54, 0.25, 0.82, '#2a6fd6', 0.04), 0, 1.6, 2.35);
  tr(rbox(2.5, 0.14, 2.3, '#f4f6fb', 0.04), 0, 3.5, 1.6); for (const s of [-1, 1]) { tr(rbox(0.12, 1.75, 0.12, '#f4f6fb', 0.02), s * 1.18, 2.65, 2.6); tr(rbox(0.5, 0.28, 0.08, '#fff7c2', 0.04, { emissive: '#fff2a8', ei: 1 }), s * 0.85, 1.25, 2.77); const d = sign('MAIL', '#f4f6fb', '#2a6fd6', 2.2, 0.9, 0.8); d.position.set(s * 1.28, 2.6, -1.1); d.rotation.y = s * Math.PI / 2; truck.add(d); }
  tr(rot(cyl(0.3, 0.3, 0.05, '#1d1b1f'), 1.1, 0, 0), 0, 2.2, 1.85); { const d = sign('MAIL', '#2a6fd6', '#ffffff', 1.0, 0.3, 0.75); d.position.set(0, 1.0, 2.77); truck.add(d); }
  const tw = []; for (const [x, z] of [[-1.15, 1.7], [1.15, 1.7], [-1.15, -1.7], [1.15, -1.7]]) { const w = new THREE.Group(); w.add(rot(cyl(0.5, 0.5, 0.4, '#1d1f26', { rough: 0.85 }), 0, 0, Math.PI / 2)); w.add(rot(cyl(0.25, 0.25, 0.44, '#dfe3ea', { metal: 0.6 }), 0, 0, Math.PI / 2)); w.position.set(x, 0.5, z); truck.add(w); tw.push(w); }
  const limo = car('#1b1630'); DS.add(limo);
  // the NO stand
  const stand = new THREE.Group(); stand.add(at(rbox(2.6, 1.0, 0.8, '#b9793d', 0.04, { map: tex('wood', 2, 1) }), 0, 0.5, 0)); for (const s of [-1, 1]) stand.add(at(rbox(0.1, 2.9, 0.1, '#7a5232', 0.02), s * 1.2, 1.45, -0.3)); stand.add(at(rbox(2.8, 0.75, 0.1, '#0E1630', 0.03), 0, 2.85, -0.22)); { const d = sign('NEED A NO?', '#0E1630', '#FFB547', 2.6, 0.6, 0.75); d.position.set(0, 2.85, -0.16); stand.add(d); const p = sign('NO: 25 CENTS', '#f4f1ea', '#e63946', 1.7, 0.4, 0.7); p.position.set(-0.3, 0.5, 0.41); stand.add(p); const l = decal(logoTex(), 0.5, 0.5); l.position.set(0.95, 0.5, 0.41); stand.add(l); }
  stand.position.set(1.9, 0.2, -40); DS.add(stand);
  // park bits: pond-side sign
  { const g = new THREE.Group(); for (const s of [-1, 1]) g.add(at(rbox(0.14, 2.2, 0.14, '#7a5232', 0.02), s * 1.3, 1.1, 0)); g.add(at(rbox(3.0, 0.9, 0.1, '#2f6b4f', 0.04), 0, 2.2, 0.02)); const d = sign('TOWN PARK', '#2f6b4f', '#ffffff', 2.8, 0.75, 0.7); d.position.set(0, 2.2, 0.08); g.add(d); g.position.set(2.0, 0.2, -60.4); DS.add(g); }

  // ---------- interiors: kitchen (IN x=0 day, NI x=0 midnight), classroom (x=-40), bakery (x=-80), school office (x=-120), our front hall (x=-160) ----------
  const clockT = (txt) => textTex((c, w, h) => { c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.48, 0, 7); c.fill(); c.strokeStyle = '#1d1b1f'; c.lineWidth = 14; c.stroke(); c.fillStyle = '#1d1b1f'; c.font = `900 ${h * 0.3}px Nunito`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h * 0.53); }, 256, 256);
  const kitchen = (sc, night) => {
    room(sc, { w: 12, d: 9, window: 'left', wall: night ? '#7a8a9a' : '#8fa79a', floor: '#8a5a3a', night });
    sc.add(at(rbox(7.0, 1.05, 1.1, night ? '#f4f1ea' : '#b9a27e', 0.04), -1.2, 0.52, -3.8)); sc.add(at(rbox(7.2, 0.1, 1.2, '#5a5f6a', 0.02), -1.2, 1.1, -3.8)); for (let i = 0; i < 6; i++) sc.add(at(rbox(0.3, 0.05, 0.04, '#8a8f99', 0.01), -4.1 + i * 1.16, 0.85, -3.24));
    sc.add(at(rbox(7.0, 1.1, 0.5, night ? '#f4f1ea' : '#b9a27e', 0.04), -1.2, 3.6, -4.15)); sc.add(at(rbox(1.7, 3.6, 1.2, '#c9d3da', 0.08), 4.0, 1.8, -3.75)); sc.add(at(rbox(0.06, 0.9, 0.08, '#5a5f6a', 0.02), 3.35, 2.4, -3.12));
    sc.add(at(rbox(1.5, 0.12, 0.8, '#aab2ba', 0.03, { metal: 0.5 }), 0.4, 1.13, -3.75)); sc.add(at(cyl(0.05, 0.05, 0.6, '#c9ccd4', { metal: 0.7 }), 0.4, 1.45, -4.1));
    { const d = decal(clockT(night ? '12:00' : '6:30'), 0.8, 0.8); d.position.set(1.4, 2.5, -4.37); sc.add(d); } logoOn(sc, 4.0, 4.3, -4.37, 0.7);
  };
  kitchen(IS, false); light(IS, 0, 1.5, '#fff2dc', 4); kitchen(XS, true); light(XS, 0.5, 0.5, '#ffe2b0', 9, 3.8);
  for (let k = 0; k < 9; k++) IS.add(rot(at(cyl(0.34, 0.26, 0.06, k % 2 ? '#ffffff' : '#9fc8e0'), 1.5 + 0.03 * (k % 3), 1.2 + k * 0.075, -3.6), 0.03 * (k % 2), 0, 0.03 * ((k % 3) - 1))); for (let k = 0; k < 6; k++) IS.add(at(cyl(0.3, 0.24, 0.07, '#f4f1ea'), -0.9, 1.2 + k * 0.075, -3.6));
  for (let k = 0; k < 10; k++) IS.add(at(ball(0.1 + 0.03 * (k % 3), '#ffffff', { cast: false }), -0.1 + (k % 5) * 0.24, 1.22 + 0.06 * (k % 2), -3.8 + 0.12 * (k % 3)));
  room(IS, { w: 12, d: 10, window: 'left', wall: '#d6e4c9', floor: '#a7713f' }).group.position.x = -40; light(IS, -40); IS.add(at(rbox(5.4, 2.4, 0.08, '#2f4f3a', 0.02), -40, 2.7, -4.86)); logoOn(IS, -36.2, 3.4, -4.86, 0.8);
  const bTest = sign('MATH TEST TODAY', '#2f4f3a', '#ffffff', 3.6, 0.85, 0.6), bNo = sign('NO MATH TEST!', '#2f4f3a', '#FFD23F', 3.6, 0.85, 0.65); for (const b of [bTest, bNo]) { b.position.set(-40, 3.1, -4.8); IS.add(b); }
  for (const [x, z] of [[-41.7, 0.2], [-38.3, 0.2]]) { IS.add(at(rbox(1.2, 0.08, 0.8, '#b9793d', 0.02), x, 0.95, z)); for (const s of [-1, 1]) IS.add(at(rbox(0.06, 0.92, 0.7, '#5a5f6a', 0.02), x + s * 0.55, 0.46, z)); }
  room(IS, { w: 12, d: 9, wall: '#f2dcc0', floor: '#7a4a2a' }).group.position.x = -80; light(IS, -80, 1, '#ffe2b8', 8);
  for (let r = 0; r < 2; r++) { IS.add(at(rbox(8, 0.1, 0.8, '#b9793d', 0.02), -80, 2.0 + r * 1.0, -4.0)); for (let k = 0; k < 8; k++) { const b = ball(0.28, ['#d9a05a', '#c98a45', '#e8c07a'][(k + r) % 3], { rough: 0.8 }); b.scale.set(1.2, 0.7, 0.9); IS.add(at(b, -83.4 + k * 0.97, 2.24 + r * 1.0, -4.0)); } }
  { const s = sign('BAKERY', '#0E1630', '#FFB547', 3.2, 0.7, 0.7); s.position.set(-80, 4.3, -4.37); IS.add(s); } logoOn(IS, -77.2, 4.3, -4.37, 0.7);
  room(IS, { w: 12, d: 9, wall: '#c9d6e8', floor: '#8a9096' }).group.position.x = -120; light(IS, -120);
  for (let i = -5; i <= 5; i++) { IS.add(at(rbox(0.95, 2.5, 0.5, ['#3f6fb5', '#2f8f9a'][(i + 6) % 2], 0.03), -120 + i, 1.25, -4.1)); IS.add(at(rbox(0.06, 0.2, 0.04, '#c9ccd4', 0.01, { cast: false }), -119.7 + i, 1.3, -3.83)); } { const s = sign('TOWN SCHOOL', '#3d5a80', '#ffffff', 3.4, 0.7, 0.7); s.position.set(-120, 3.5, -4.37); IS.add(s); } logoOn(IS, -117.2, 3.5, -4.37, 0.7);
  room(IS, { w: 10, d: 9, window: 'left', wall: '#d8cbb4', floor: '#8a5a3a' }).group.position.x = -160; light(IS, -160, 1, '#ffe9c4', 12);
  IS.add(at(rbox(2.0, 3.3, 0.14, '#f4f1ea', 0.03), -160, 1.65, -4.38)); IS.add(at(rbox(1.6, 3.0, 0.14, '#9c2f2f', 0.04), -160, 1.5, -4.3)); IS.add(at(ball(0.09, '#ffd23f', { metal: 0.7 }), -159.4, 1.45, -4.18)); logoOn(IS, -157.4, 3.0, -4.37, 0.9); { const r = rbox(2.6, 0.04, 2.0, '#3d5a80', 0.02, { cast: false }); IS.add(at(r, -160, 0.02, -3.0)); }
  // ---------- props in hand ----------
  const cone = new THREE.Group(); cone.add(rot(at(cyl(0.16, 0.02, 0.45, '#d9a05a'), 0, 0, 0), 0, 0, 0)); cone.add(at(ball(0.2, '#ff9ec4'), 0, 0.3, 0)); cone.add(at(ball(0.16, '#fff3d6'), 0, 0.54, 0));
  const tub = new THREE.Group(); tub.add(cyl(0.3, 0.24, 0.45, '#ff9ec4')); tub.add(at(cyl(0.31, 0.31, 0.06, '#ffffff'), 0, 0.2, 0)); tub.add(at(ball(0.24, '#fff3d6'), 0, 0.26, 0));
  const keys = new THREE.Group(); keys.add(rot(cyl(0.12, 0.12, 0.03, '#FFD23F', { metal: 0.7 }), Math.PI / 2, 0, 0)); keys.add(at(rbox(0.07, 0.36, 0.04, '#FFD23F', 0.01, { metal: 0.7 }), 0, -0.26, 0)); keys.add(at(rbox(0.14, 0.06, 0.04, '#FFD23F', 0.01), 0.07, -0.38, 0)); keys.scale.setScalar(1.3);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#2f8f9a', top: 'hoodie', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const tim = makeChar({ name: 'tim', height: 0.66, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkMessy', shirt: '#ffb703', face: 'blkWide', freckles: true, pants: '#3557c9' });
  const leo = makeChar({ name: 'leo', height: 0.85, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSpikes', shirt: '#2f6fe0', top: 'jacket', inner: '#f4f1ea', face: 'blkSmug', pants: '#26262c' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c' });
  const dad = makeChar({ name: 'dad', skin: PAL.skins[1], hair: '#5a3a22', style: 'blkSwoop', shirt: '#7a8a9a', top: 'tee', face: 'blkTired', stubble: true, pants: '#3a3d44' });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#7a3a1e', hair2: '#95502c', style: 'blkLong', shirt: '#e0607e', top: 'tee', face: 'blkSharp', lash: true, pants: '#2b3550' });
  const mail = makeChar({ name: 'mail', skin: PAL.skins[3], hair: '#2b1d14', style: 'blkBuzz', shirt: '#3d5a80', top: 'jacket', inner: '#f4f1ea', face: 'blkSharp', moustache: true, pants: '#26262c', hat: 'cap', hatColor: '#3d5a80' });
  const tea = makeChar({ name: 'tea', skin: PAL.skins[3], hair: '#6b4a2f', style: 'blkBob', shirt: '#3d5a80', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, lash: true, pants: '#3a3d44' });
  const nei = makeChar({ name: 'nei', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkBob', shirt: '#e9a23b', top: 'tee', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const bak = makeChar({ name: 'bak', skin: PAL.skins[2], hair: '#b5451d', style: 'blkBuzz', shirt: '#f4f4f4', top: 'jacket', inner: '#f4f4f4', face: 'blkSoft', moustache: true, pants: '#5a5f6a', hat: 'bucket', hatColor: '#ffffff' });
  const gpa = makeChar({ name: 'gpa', skin: PAL.skins[2], hair: '#e8e4da', style: 'blkBuzz', shirt: '#7a5232', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', moustache: true, glasses: true, pants: '#3a3d44' });
  const grimm = makeChar({ name: 'grimm', height: 1.06, skin: PAL.skins[0], hair: '#15131a', hair2: '#2a2633', style: 'blkSwoop', shirt: '#5b2a86', top: 'jacket', inner: '#FFD23F', face: 'blkSmug', pants: '#4a2170', shoe: '#1d1b1f' });
  const ALL = [hero, tim, leo, K1, dad, mom, mail, tea, nei, bak, gpa, grimm];
  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = DY, curItems = [], sparks = [], label = null, bubs = [], stamp = null, flashA = 0, redK = 0, confetti = null, allow = [];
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
  // speech bubble on the spoken word: bub(character, text, start, colour, size)
  const bub = (c, txt, t, t0, o = {}) => { if (t >= t0 && t < (o.end ?? 1e9)) bubs.push([c, txt, t0, o.col ?? (txt.startsWith('NO') ? '#e63946' : txt.startsWith('YES') ? '#2a9d4f' : '#0E1630'), o.s ?? 1]); };
  const kneel = (c, k) => { c.root.position.y -= 1.71 * 0.45 * (c.height / 2.34) * k; return { sit: -0.75 * k }; };
  const A = PAL.amber;
  const doorCam = (t, a, b, L, push = 0.4) => { const p0 = V(0.6, 2.0, L - 4.9), l = V(4.81, 1.4, L - 0.63); camLerp(DY, t, a, b, p0, p0.clone().lerp(l, push * 0.16), l, l, 0.02); DY.focus(6.4, 0.0005); setFill(-6, 5, -8, 1.3); };
  const porch = (c, L, x = 6.7, yaw = -Math.PI / 2 - 0.35) => place(c, x, L, yaw, 0.45);
  const path = (c, L, x = 4.4, yaw = Math.PI / 2) => place(c, x, L - 0.05, yaw, 0.08);

  // 0 + 24 (loop). Leo asks K1 for his ice cream, and K1 can't say no
  const ask = (t, a, ty, lbl) => { const z = -14; place(leo, 0.65, z, 0.75); place(K1, 2.7, z, -0.75); const give = seg(t, ty + 0.15, ty + 0.6);
    P(leo, t, [[0, 'smile'], [ty + 0.5, 'excited']], gesture('hold', t, a - 0.5, 60), 3, { talk: t < ty ? 0.7 : 0 }); P(K1, t, [[0, 'worried'], [ty, 'sad']], gesture('hold', t, a - 1, ty + 1.2 - a), 4, { talk: t > ty && t < ty + 0.35 ? 1 : 0 });
    inHand(K1, cone, 0, 1.15, 0.72, 0, DY); const p = cone.position.clone(); inHand(leo, cone, 0, 1.15, 0.72, 0, DY); cone.position.lerpVectors(p, cone.position, give); cone.rotation.set(0, 0, 0);
    bub(leo, 'CAN I HAVE THAT?', t, a, { end: ty - 0.05, s: 0.8 }); bub(K1, 'YES', t, ty, { s: 1.2 }); camLerp(DY, t, a, ty + 2.5, V(1.5, 1.7, z + 8.0), V(1.65, 1.65, z + 7.3), V(1.68, 1.35, z), V(1.68, 1.35, z), 0.02); DY.focus(7.5, 0.0005); label = lbl; };
  const y0 = WT(0, 'yes');
  shot(0, DY, (t) => { ask(t, 0, MID(0, 0.5), 'NOBODY CAN SAY NO'); items(leo, K1); });
  shot(MID(0, 0.66), DY, (t) => { const z = -14; place(K1, 2.6, z, -0.75); P(K1, t, [[0, 'nervous'], [y0, 'sad']], t < y0 ? gesture('coverMouth', t, MID(0, 0.6), y0 - MID(0, 0.6)) : gesture('slump', t, y0 + 0.2, 4), 4, { talk: t > y0 && t < y0 + 0.4 ? 1 : 0 }); bub(K1, 'YES', t, y0, { s: 1.2 });
    close(DY, K1, t, MID(0, 0.6), S1(0) + 0.3, 3.0, 2.5, 0.35, 0.1); label = 'THEY HAVE TO SAY YES'; items(K1); });
  // 1. everybody has to. everybody except me
  shot(S0(1), DY, (t) => { const c = WT(1, 'except'); [[leo, -0.6, -18.5, 0.2], [mail, 1.0, -19.3, 0], [nei, 3.0, -18.8, -0.2]].forEach(([o, x, z, y], i) => { place(o, x, z, y); P(o, t, [[0, 'neutral']], gesture('nodYes', t, S0(1), 2.5), i + 4); });
    place(hero, 1.4, -14, -0.1); P(hero, t, [[0, 'neutral'], [c, 'smug']], gesture('point', t, 0, 0.1), 1); if (t > c) P(hero, t, [[0, 'neutral'], [c, 'smug']], gesture('shakeNo', t, c, 1.6), 1);
    close(DY, hero, t, S0(1), S1(1) + 0.4, 3.6, 2.7, 0.1, 0.1); label = t > c ? 'EXCEPT ME' : 'EVERYBODY'; items(hero, leo, mail, nei); });
  // 2. ask my dad for ice cream at midnight? yes.
  shot(S0(2), NI, (t) => { const y = WT(2, 'yes'); place(tim, -0.6, -1.2, 0.8); P(tim, t, [[0, 'smile'], [y, 'excited']], t < y ? gesture('hold', t, S0(2) - 0.4, 9) : gesture('cheer', t, y + 0.15, 2), 2, { talk: t < y ? 0.7 : 0 });
    place(dad, 1.2, -1.2, -0.75); P(dad, t, [[0, 'sleepy'], [y - 0.1, 'tired' in {} ? 'sad' : 'sad']], gesture('hold', t, S0(2) - 0.4, 9), 6, { talk: t > y && t < y + 0.35 ? 1 : 0 }); inHand(dad, tub, 0, 1.1, 0.72, 0, NI);
    bub(dad, 'YES', t, y, { s: 1.1 }); camLerp(NI, t, S0(2), S1(2) + 0.3, V(0.35, 1.7, 6.6), V(0.32, 1.65, 5.9), V(0.32, 1.35, -1.2), V(0.32, 1.35, -1.2), 0.02); NI.focus(7.3, 0.0005); label = 'MIDNIGHT'; items(tim, dad); });
  // 3. ask my teacher to cancel the math test? yes.
  shot(S0(3), IN, (t) => { const y = WT(3, 'yes'); bTest.visible = t < y + 0.1; bNo.visible = !bTest.visible; place(tea, -39.2, -3.2, -0.35); P(tea, t, [[0, 'suspicious'], [y, 'sad']], t < y ? gesture('shakeNo', t, S0(3) + 0.5, 1.2) : gesture('shrug', t, y, 2), 5, { talk: t > y && t < y + 0.35 ? 1 : 0 });
    place(leo, -41.0, -1.6, Math.PI - 0.55); P(leo, t, [[0, 'smug']], t < y ? gesture('pointUp', t, S0(3) - 0.2, y - S0(3)) : gesture('cheer', t, y + 0.1, 2), 3);
    bub(tea, 'YES', t, y, { s: 1.1 }); camLerp(IN, t, S0(3), S1(3) + 0.3, V(-40.1, 2.0, 7.2), V(-40.05, 2.0, 6.4), V(-40.05, 1.9, -3.4), V(-40.05, 1.9, -3.4), 0.02); IN.focus(9.2, 0.0005); label = t > y ? 'CANCELLED' : 'MATH TEST'; items(tea, leo); });
  // 4. my little brother asked the mailman for his truck. he drives it now.
  const tc = WT(4, 'he', 0, 0.6);
  shot(S0(4), DY, (t) => { const z = -46; rule.visible = false; truck.visible = true; truck.position.set(-2.4, 0.05, z - 1.5); place(tim, 0.2, z + 2.4, 0.8, 0.2); P(tim, t, [[0, 'smile']], gesture('point', t, S0(4) + 0.2, tc - S0(4)), 2, { talk: 0.6 }); place(mail, 2.2, z + 2.4, -0.8, 0.2); P(mail, t, [[0, 'surprised'], [MID(4, 0.45), 'nervous']], gesture('stop', t, MID(4, 0.25), 1.4), 5);
    bub(tim, 'CAN I HAVE THAT?', t, S0(4) + 0.2, { s: 0.75 }); camLerp(DY, t, S0(4), tc + 0.2, V(0.9, 1.9, z + 11.0), V(0.95, 1.8, z + 10.2), V(1.0, 1.5, z + 1), V(1.0, 1.5, z + 1), 0.02); DY.focus(8.3, 0.0005); label = 'THE MAIL TRUCK'; items(tim, mail); });
  shot(tc - 0.05, DY, (t) => { const u = t - tc, z = -46 + 6.5 * u; rule.visible = false; truck.visible = true; truck.position.set(-2.2, 0.05 + 0.03 * Math.sin(t * 21), z); tw.forEach((w) => { w.rotation.x = z / 0.5; }); place(tim, -2.2, z + 1.15, 0, 1.45); P(tim, t, [[0, 'laugh']], gesture('hold', t, 0, 999), 2);
    const d = 5 * u; place(mail, 0.35, -47.5 + d, 0, 0.2); mail.pose({ t, gait: 1, run: 1, dist: d, blink: autoBlink(t, 5), ...exprAt(t, [[0, 'shock']]), ...mixPose(gesture('panic', t, tc - 1, 9)) });
    shoot(DY, V(-0.5, 1.9, z + 10.0 - 0.6 * u), V(-1.35, 1.75, z), t, 0.05); DY.focus(7.5, 0.0004); label = 'HE DRIVES IT NOW'; items(tim); });
  // 5. one big rule: never ask for too much
  shot(S0(5), DY, (t) => { const z = -37; place(gpa, -0.6, z + 0.9, 0.5, 0.06); place(nei, 4.0 - 0.1, z + 1.1, -0.5, 0.1); P(gpa, t, [[0, 'neutral'], [MID(5, 0.5), 'determined']], gesture('nodYes', t, MID(5, 0.45), 1.6), 6); P(nei, t, [[0, 'neutral'], [MID(5, 0.5), 'worried']], gesture('nodYes', t, MID(5, 0.55), 1.6), 7);
    camLerp(DY, t, S0(5), S1(5) + 0.3, V(1.5, 1.4, z + 10.5), V(1.7, 1.7, z + 8.6), V(1.7, 1.9, z), V(1.7, 2.0, z), 0.02); DY.focus(9, 0.0003); label = 'ONE BIG RULE'; items(gpa, nei); });
  // 6. I never told anyone I could say no
  shot(S0(6), DY, (t) => { const c = WT(6, 'i', 2, 0.5); place(hero, 1.8, -14, -0.2); P(hero, t, [[0, 'nervous'], [MID(6, 0.5), 'embarrassed']], t < MID(6, 0.5) ? gesture('lookAround', t, S0(6), D(6) * 0.45) : gesture('coverMouth', t, MID(6, 0.52), 2.2), 1);
    [[leo, 0.2, -19.2, 0.15], [K1, 3.0, -19.5, -0.15]].forEach(([o, x, z, y], i) => { place(o, x, z, y); P(o, t, [[0, 'suspicious']], null, i + 3); }); close(DY, hero, t, S0(6), S1(6) + 0.3, 3.4, 2.5, 0.15, 0.1); label = t > MID(6, 0.5) ? 'SELFISH?' : 'MY SECRET'; items(hero, leo, K1); });
  // 7. then a man in a shiny suit moved in. his name was Mister Grimm
  const nm = WT(7, 'his', 0, 0.55);
  shot(S0(7), DY, (t) => { limo.visible = true; limo.position.set(-2.6, 0.05, -35.5); const w = (t - S0(7)) * 1.1; place(grimm, 0.9, -33 + w, 0, 0.24); grimm.pose({ t, gait: 1, dist: w, blink: autoBlink(t, 9), ...exprAt(t, [[0, 'smug']]) }); [0.4, 1.2].forEach((k) => sparkAt(grimm, t, S0(7) + k));
    const z = -33 + w; camLerp(DY, t, S0(7), nm + 0.2, V(-0.6, 0.7, z + 6.6), V(-0.3, 0.8, z + 5.6), V(0.2, 1.5, z), V(0.35, 1.6, z), 0.02); DY.focus(6, 0.0005); label = 'NEW NEIGHBOR'; items(grimm); });
  shot(nm, DY, (t) => { place(grimm, 0.9, -28, -0.1, 0.24); P(grimm, t, [[0, 'smug']], gesture('proud', t, nm - 0.3, 5), 9); sparkAt(grimm, t, nm + 0.35); close(DY, grimm, t, nm, S1(7) + 0.3, 2.9, 2.4, 0.25, -0.35); label = 'MISTER GRIMM'; items(grimm); });
  // 8. he knocked on our neighbor's door. can I have your house?
  const ch = WT(8, 'can', 0, 0.45);
  shot(S0(8), DY, (t) => { path(grimm, NZ); P(grimm, t, [[0, 'smug']], t < ch ? gesture('knock', t, S0(8), ch - S0(8) - 0.2) : gesture('hold', t, ch, 3), 9, { talk: t > ch ? 0.8 : 0 }); porch(nei, NZ); P(nei, t, [[0, 'smile'], [ch + 0.5, 'shock']], null, 7);
    bub(grimm, 'CAN I HAVE YOUR HOUSE?', t, ch, { s: 0.85 }); doorCam(t, S0(8), S1(8) + 0.4, NZ); label = t < ch ? 'KNOCK KNOCK' : null; items(grimm, nei); });
  // 9. yes, she said. and she started to cry.
  shot(S0(9), DY, (t) => { const c = MID(9, 0.45); porch(nei, NZ); P(nei, t, [[0, 'worried'], [c, 'crying']], null, 7, { talk: t < S0(9) + 0.4 ? 1 : 0, shake: t > c ? 0.5 : 0 }); bub(nei, 'YES', t, S0(9), { s: 1.2 }); close(DY, nei, t, S0(9), S1(9) + 0.3, 3.2, 2.6, 0.25, -0.1); setFill(-10, 4, -5, 1.8); if (t > c + 0.3) stamp = ['SOLD', c + 0.3]; items(nei); });
  // 10. the bakery. the school. the whole park.
  const s2 = WT(10, 'he', 1, 0.3), s3 = WT(10, 'he', 2, 0.6), own = (stg, o, e, t, a, b, yw, k, gy = 0) => { P(o, t, [[0, 'nervous'], [yw, 'sad']], gesture('slump', t, yw, 4), k, { talk: t > yw && t < yw + 0.35 ? 1 : 0 }); P(grimm, t, [[0, 'smug'], [yw, 'laugh']], gesture('point', t, a - 0.2, yw - a), 9, { talk: t < yw ? 0.8 : 0 }); bub(o, 'YES', t, yw, { s: 1.1 }); if (t > yw + 0.35) stamp = ['SOLD', yw + 0.35]; label = e; };
  shot(S0(10), IN, (t) => { place(bak, -78.9, -2.0, -0.6); place(grimm, -80.9, -2.0, 0.6); own(IN, bak, 'THE BAKERY', t, S0(10), s2, WT(10, 'yes', 0, 0.22), 6); camLerp(IN, t, S0(10), s2, V(-79.9, 1.7, 6.0), V(-79.9, 1.7, 5.3), V(-79.9, 1.6, -2), V(-79.9, 1.6, -2), 0.02); IN.focus(7.6, 0.0005); items(bak, grimm); });
  shot(s2, IN, (t) => { place(tea, -118.9, -1.8, -0.6); place(grimm, -120.9, -1.8, 0.6); own(IN, tea, 'THE SCHOOL', t, s2, s3, WT(10, 'yes', 1, 0.5), 5); camLerp(IN, t, s2, s3, V(-120.0, 1.7, 6.2), V(-119.9, 1.7, 5.5), V(-119.9, 1.6, -2), V(-119.9, 1.6, -2), 0.02); IN.focus(7.6, 0.0005); items(tea, grimm); });
  shot(s3, DY, (t) => { const z = -56; place(gpa, 3.0, z, -0.6, 0.2); place(grimm, 0.9, z, 0.6, 0.2); own(DY, gpa, 'THE WHOLE PARK', t, s3, S1(10), WT(10, 'yes', 2, 0.92), 6); camLerp(DY, t, s3, S1(10) + 0.3, V(1.9, 1.7, z + 8.4), V(1.95, 1.7, z + 7.6), V(1.95, 1.75, z), V(1.95, 1.75, z), 0.02); DY.focus(7.8, 0.0005); items(gpa, grimm); });
  // 11. he owned everything on our street, except one house. ours.
  const ex = WT(11, 'except', 0, 0.6);
  shot(S0(11), DY, (t) => { sold.visible = true; place(grimm, -4.0, -13, 0, 0.06); P(grimm, t, [[0, 'laugh']], gesture('armsOut', t, S0(11), 9), 9); camLerp(DY, t, S0(11), ex, V(-3.6, 3.4, 1.5), V(-3.8, 2.6, -4.0), V(-4.0, 1.6, -18), V(-4.0, 1.5, -18), 0.02); DY.focus(11, 0.0002); label = 'HE OWNED IT ALL'; items(grimm); });
  shot(ex, DY, (t) => { porch(hero, OZ, 6.7, -Math.PI / 2); P(hero, t, [[0, 'worried']], null, 1); camLerp(DY, t, ex, S1(11) + 0.4, V(-10.5, 3.0, OZ - 1.0), V(-7.0, 2.4, OZ - 0.6), V(7, 3.1, OZ), V(7, 2.5, OZ), 0.02); DY.focus(15, 0.0002); label = t > WT(11, 'ours', 0, 0.9) - 0.1 ? 'OURS' : 'EXCEPT ONE'; items(hero); });
  // 12. dad was about to open the door, but I got there first (front hall)
  shot(S0(12), IN, (t) => { const c = WT(12, 'but', 0, 0.55), k = clamp((t - c + 0.2) / 0.7); place(dad, -159.0, -2.5, Math.PI + 0.75); P(dad, t, [[0, 'worried'], [c + 0.4, 'surprised']], t < c ? gesture('point', t, S0(12), c - S0(12)) : gesture('stop', t, c + 0.2, 3), 6);
    const x = lerp(-163.4, -160.4, k), z = lerp(0.4, -2.9, k); place(hero, x, z, k < 1 ? Math.atan2(3.0, -3.3) : Math.PI + 0.2 - 2.4 * seg(t, c + 0.5, c + 0.9)); hero.pose({ t, gait: k > 0 && k < 1 ? 1 : 0, run: k > 0 && k < 1 ? 1 : 0, dist: 4.4 * k, blink: autoBlink(t, 1), ...exprAt(t, [[0, 'determined']]), ...(k >= 1 ? mixPose(gesture('stop', t, c + 0.6, 4)) : {}) });
    camLerp(IN, t, S0(12), S1(12) + 0.3, V(-159.9, 1.9, 5.2), V(-159.8, 1.8, 4.4), V(-159.7, 1.5, -3), V(-159.7, 1.45, -3), 0.03); IN.focus(7, 0.0005); label = t > c ? 'WAIT!' : 'KNOCK KNOCK'; items(dad); });
  // 13. he smiled down at me. can I have your house, kid?
  const ck = WT(13, 'can', 0, 0.4);
  shot(S0(13), DY, (t) => { path(grimm, OZ, 5.0, Math.PI / 2); P(grimm, t, [[0, 'smug']], gesture('slump', t, S0(13) - 0.4, 9), 9, { talk: t > ck ? 0.9 : 0, nod: 0 }); const hp = headP(grimm); shoot(DY, V(lerp(8.0, 7.55, seg(t, S0(13), S1(13))), 1.15, OZ - 0.75), hp.clone().add(V(0, -0.25, 0)), t, 0.02); DY.focus(2.8, 0.001); setFill(10, 4, -5, 2.6); label = t > ck ? 'YOUR HOUSE, KID?' : null; items(grimm); });
  // 14. the whole street held its breath
  const CROWD = [[leo, -2.3, -1.7], [nei, -3.6, -0.75], [K1, -2.3, 0.1], [mail, -3.7, 1.0], [tea, -2.5, 1.9]];
  const crowd = (t, e, g) => CROWD.forEach(([c, x, z], i) => { place(c, x, OZ + z, Math.PI / 2, 0.06); P(c, t, e(i), g ? g(i) : null, i + 3); });
  shot(S0(14), DY, (t) => { crowd(t, () => [[0, 'scared']], (i) => gesture(i % 2 ? 'coverMouth' : 'holdHead', t, S0(14) + 0.12 * i, 5)); camLerp(DY, t, S0(14), S1(14) + 0.5, V(5.6, 2.1, OZ + 0.1), V(4.8, 2.0, OZ + 0.1), V(-3, 1.35, OZ + 0.1), V(-3, 1.4, OZ + 0.1), 0.01); DY.focus(8, 0.0004); setFill(10, 5, -2, 2.4); label = '...'; items(leo, nei, K1, mail, tea); });
  // 15. and I said... no.
  const no1 = WT(15, 'no', 0, 0.85);
  shot(S0(15), DY, (t) => { porch(hero, OZ, 6.6, -Math.PI / 2); P(hero, t, [[0, 'nervous'], [no1 - 0.15, 'determined']], t > no1 - 0.1 ? gesture('stop', t, no1 - 0.1, 5) : null, 1, { talk: t > no1 && t < no1 + 0.35 ? 1 : 0 }); bub(hero, 'NO.', t, no1, { s: 1.7 }); flashA = 0.7 * (1 - clamp((t - no1) / 0.25)) * (t >= no1 ? 1 : 0);
    close(DY, hero, t, S0(15), no1, 3.4, 2.9, 0.15, 0.05, t > no1 ? 0.08 : 0.02); label = null; items(hero); });
  // 16. his smile disappeared
  shot(S0(16), DY, (t) => { path(grimm, OZ, 4.6, Math.PI / 2 + 0.2); const c = MID(16, 0.35); P(grimm, t, [[0, 'smug'], [S0(16) + 0.4, 'blank'], [c + 0.3, 'shock']], gesture('flinch', t, c + 0.3, 2.5), 9); close(DY, grimm, t, S0(16), S1(16) + 0.3, 3.0, 2.3, 0.15, -0.1); setFill(10, 4, -4, 2.6); label = t > c ? 'FIRST NO EVER' : null; items(grimm); });
  // 17. he asked nicely. no. he got down on his knees. still no.
  const n1 = WT(17, 'no', 0, 0.3), kd = WT(17, 'he', 1, 0.4), n2 = WT(17, 'no', 1, 0.93);
  shot(S0(17), DY, (t) => { path(grimm, OZ); const k = seg(t, kd + 0.2, kd + 0.7), kn = kneel(grimm, k); P(grimm, t, [[0, 'nervous'], [n1 + 0.2, 'shock'], [kd + 0.3, 'crying']], gesture(t < kd ? 'hold' : 'clap', t, t < kd ? S0(17) - 0.3 : kd + 0.2, 9), 9, { talk: t < n1 || t > kd ? 0.7 : 0, ...kn });
    porch(hero, OZ, 6.7); P(hero, t, [[0, 'neutral'], [n1, 'determined'], [n2, 'smug']], gesture('shakeNo', t, t < kd ? n1 : n2, 1.0), 1); bub(hero, 'NO.', t, n1, { end: kd + 0.2 }); bub(hero, 'STILL NO.', t, n2 - 0.3); bub(grimm, 'PLEEEASE?', t, kd + 0.5, { end: n2 - 0.35, s: 0.8 }); doorCam(t, S0(17), S1(17) + 0.3, OZ); label = null; items(grimm, hero); });
  // 18. then I remembered something: Grimm lives in this town now, too
  const mg = WT(18, 'mister', 0, 0.45);
  shot(S0(18), DY, (t) => { porch(hero, OZ, 6.6, -Math.PI / 2); P(hero, t, [[0, 'neutral'], [mg - 0.2, 'surprised'], [mg + 0.5, 'smug']], t < mg ? gesture('think', t, S0(18), mg - S0(18)) : gesture('pointUp', t, mg, 1.2), 1); sparkAt(hero, t, mg); close(DY, hero, t, S0(18), S1(18) + 0.3, 3.1, 2.3, 0.2, 0.05); label = t > mg ? 'HE LIVES HERE NOW' : 'WAIT...'; items(hero); });
  // 19. can you give everything back?
  const cb = WT(19, 'can', 0, 0.45);
  shot(S0(19), DY, (t) => { path(grimm, OZ); porch(hero, OZ, 6.7); P(hero, t, [[0, 'smug']], t > cb ? gesture('point', t, cb, 3) : null, 1, { talk: t > cb ? 0.9 : 0 }); P(grimm, t, [[0, 'confused'], [S1(19) - 0.5, 'terrified']], gesture('flinch', t, S1(19) - 0.5, 2), 9); bub(hero, 'CAN YOU GIVE EVERYTHING BACK?', t, cb, { s: 0.9 }); doorCam(t, S0(19), S1(19) + 0.3, OZ); label = 'ONE QUESTION'; items(grimm, hero); });
  // 20. his face turned red. he covered his mouth. but he had to say it. yes.
  const yg = WT(20, 'yes', 0, 0.93);
  shot(S0(20), DY, (t) => { path(grimm, OZ, 4.6, Math.PI / 2 + 0.2); const c = WT(20, 'he', 0, 0.3); P(grimm, t, [[0, 'furious'], [c, 'holdin'], [yg - 0.05, 'crying']], t < yg ? gesture('holdHead', t, 0, 0.1) : gesture('armsOut', t, yg, 3), 9, { shake: t < yg ? 0.4 + 1.2 * seg(t, S0(20), yg) : 0, talk: t > yg && t < yg + 0.6 ? 1 : 0 }); if (t > c && t < yg) P(grimm, t, [[0, 'furious'], [c, 'holdin']], { selfOk: 1, arms: { L: [-1.95, -0.6], R: [-1.95, 0.6] } }, 9, { shake: 1.2 * seg(t, S0(20), yg) });
    redK = t < yg ? seg(t, S0(20), S0(20) + 0.8) : 1 - seg(t, yg, yg + 0.5); bub(grimm, 'YES!!!', t, yg, { s: 1.7 }); flashA = 0.6 * (1 - clamp((t - yg) / 0.25)) * (t >= yg ? 1 : 0); close(DY, grimm, t, S0(20), yg, 3.3, 2.8, 0.15, 0); setFill(10, 4, -4, 2.4); label = t < yg ? "DON'T SAY IT..." : null; items(grimm); });
  // 21. the whole street cheered, and our neighbor got her keys back
  shot(S0(21), DY, (t) => { const z = -16, c = WT(21, 'our', 0, 0.5); [[nei, -2.4, z, 0], [hero, -4.2, z + 0.1, 0], [leo, -6.0, z - 0.3, 0.1], [mail, -1.2, z - 2.8, 0], [tea, -3.4, z - 3.0, 0], [K1, -5.2, z - 2.8, 0], [gpa, -7.0, z - 3.2, 0]].forEach(([o, x, zz, y], i) => { place(o, x, zz, y, 0.06); P(o, t, [[0, 'happy'], [c, i ? 'happy' : 'laugh']], o === nei ? (t > c ? gesture('pointUp', t, c, 4) : gesture('clap', t, S0(21), 9)) : o === hero ? gesture('proud', t, S0(21), 9) : gesture(i % 2 ? 'cheer' : 'clap', t, S0(21) + 0.07 * i, 9), i + 2); });
    if (t > c + 0.1) { inHand(nei, keys, -0.5, 2.55, 0.35, 0, DY); } camLerp(DY, t, S0(21), S1(21) + 0.3, V(-4.0, 2.5, z + 11), V(-3.6, 2.1, z + 8.6), V(-4.0, 1.5, z - 1), V(-3.6, 1.5, z - 1), 0.03); DY.focus(9, 0.0003); confetti = S0(21); label = t > c ? 'KEYS BACK!' : 'EVERYTHING BACK!'; items(nei, hero, leo, mail, tea, K1, gpa); });
  // 22. now everybody calls me when they need a no (the NO stand)
  shot(S0(22), DY, (t) => { const z = -40; stand.visible = true; rule.visible = false; place(hero, 1.9, z - 0.95, 0, 0.2); P(hero, t, [[0, 'smug']], gesture('stop', t, MID(22, 0.75), 2), 1, { talk: t > MID(22, 0.75) ? 1 : 0 }); [[nei, 0.0, z + 1.0, 0.95], [tea, 3.9, z + 1.2, -0.95]].forEach(([o, x, zz, y], i) => { place(o, x, zz, y, i ? 0.1 : 0.2); P(o, t, [[0, 'smile'], [MID(22, 0.8), 'happy']], gesture(i ? 'clap' : 'nodYes', t, MID(22, 0.3 + 0.4 * i), 2), i + 5); });
    bub(hero, 'NO!', t, MID(22, 0.8)); camLerp(DY, t, S0(22), S1(22) + 0.3, V(1.9, 1.8, z + 8.6), V(1.9, 1.8, z + 7.4), V(1.95, 1.65, z), V(1.95, 1.65, z), 0.02); DY.focus(8, 0.0004); label = 'OPEN FOR BUSINESS'; items(nei, tea); });
  // 23. except mom (kitchen)
  const ns = WT(23, 'no', 0, 0.6), th = WT(23, 'that', 0, 0.75);
  shot(S0(23), IN, (t) => { place(mom, 1.3, -1.5, -0.7); place(hero, -0.5, -1.5, 0.7); P(mom, t, [[0, 'neutral'], [ns + 0.25, 'furious']], t < ns ? gesture('point', t, 0, 0.1) : gesture('proud', t, ns + 0.2, 4), 7, { talk: t < ns - 0.6 ? 0.8 : 0 }); P(hero, t, [[0, 'neutral'], [ns, 'smug'], [ns + 0.7, 'terrified']], t < ns + 0.6 ? gesture('stop', t, ns - 0.1, 0.7) : gesture('flinch', t, ns + 0.6, 4), 1, { talk: t > ns && t < ns + 0.3 ? 1 : 0 });
    bub(hero, 'NO.', t, ns); camLerp(IN, t, S0(23), th, V(0.4, 1.75, 6.2), V(0.4, 1.7, 5.4), V(0.4, 1.45, -1.5), V(0.4, 1.45, -1.5), 0.02); IN.focus(7.2, 0.0005); label = t > ns ? 'UH OH' : 'EXCEPT MOM'; items(mom, hero); });
  shot(th - 0.05, IN, (t) => { place(hero, 0.4, -2.55, Math.PI - 2.5); P(hero, t, [[0, 'crying']], gesture('hold', t, 0, 999), 1, { look: -0.1 }); place(mom, 2.4, -1.9, -1.0); P(mom, t, [[0, 'smug']], gesture('proud', t, th, 5), 7); close(IN, hero, t, th, S1(23) + 0.4, 4.6, 4.0, -0.35, 0.25); label = "DIDN'T WORK"; items(hero, mom); });
  shot(S0(24), DY, (t) => { ask(t, S0(24), S1(24) + 0.35, 'WHAT WOULD YOU ASK FOR?'); items(leo, K1); });
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const PROPS = [cone, tub, keys, truck, limo, stand, sold];
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; }); rule.visible = true; bTest.visible = true; bNo.visible = false;
    curItems = []; sparks = []; label = null; bubs = []; stamp = null; flashA = 0; redK = 0; confetti = null; allow = []; fill.intensity = 0; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      reset(); SH[i][2](t);
      R.toneMappingExposure = curStage.expo;
      if (curStage === DY) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      if (redK > 0) { const g = ctx.createRadialGradient(W / 2, H * 0.42, W * 0.2, W / 2, H * 0.42, W * 0.95); g.addColorStop(0, `rgba(255,30,30,${0.16 * redK})`); g.addColorStop(1, `rgba(200,0,20,${0.5 * redK})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      if (confetti !== null) for (let k = 0; k < 46; k++) { const h1 = Math.abs(Math.sin(k * 12.9898) * 43758.5) % 1, h2 = Math.abs(Math.sin(k * 78.233) * 12345.6) % 1, u = (t - confetti) * (0.16 + 0.12 * h2) + h1 * 0.5; if (u > 1) continue; ctx.save(); ctx.translate(h2 * W + Math.sin(t * 3 + k) * W * 0.02, (u * 1.1 - 0.25 * (1 - h1)) * H); ctx.rotate(t * 4 + k); ctx.fillStyle = ['#FFB547', '#4FD6E8', '#e63946', '#7bc043', '#ffffff'][k % 5]; ctx.fillRect(-W * 0.011, -W * 0.006, W * 0.022, W * 0.012); ctx.restore(); }
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      // speech bubbles
      for (const [o, txt, t0, col, sc] of bubs) { const q = proj(o, 0.55); if (!q) continue; const k = backOut(clamp((t - t0) / 0.22)); let fs = W * 0.085 * sc; ctx.save(); ctx.font = `900 ${fs}px Nunito`; const words = txt.split(' '); let lines = [txt]; if (ctx.measureText(txt).width > W * 0.5) { let l = ''; lines = []; for (const w of words) { if (l && ctx.measureText(l + ' ' + w).width > W * 0.42) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l); }
        const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + fs * 0.9, bh = lines.length * fs * 1.05 + fs * 0.55, x = clamp(q[0], bw / 2 + W * 0.03, W * 0.97 - bw / 2), y = clamp(q[1] - bh / 2 - W * 0.05, H * 0.145 + bh / 2, H * 0.52);
        ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.03 * Math.sin(t * 3)); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.009; ctx.lineJoin = 'round'; const tx = clamp(q[0] - x, -bw * 0.3, bw * 0.3);
        ctx.beginPath(); ctx.moveTo(tx - W * 0.03, bh / 2 - 3); ctx.lineTo(tx + (q[0] - x - tx) * 0.5, bh / 2 + W * 0.05); ctx.lineTo(tx + W * 0.03, bh / 2 - 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, fs * 0.45); ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx - W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx + W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx, bh / 2 + W * 0.012); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.05 + fs * 0.05)); ctx.restore(); }
      if (stamp) { const u = clamp((t - stamp[1]) / 0.18), s = lerp(2.4, 1, u); ctx.save(); ctx.translate(W * 0.5, H * 0.74); ctx.rotate(-0.2); ctx.scale(s, s); ctx.globalAlpha = u * 0.95; ctx.font = `900 ${W * 0.17}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(stamp[0]).width + W * 0.08; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.strokeStyle = '#d62828'; ctx.lineWidth = W * 0.018; ctx.beginPath(); ctx.roundRect(-w / 2, -W * 0.11, w, W * 0.22, W * 0.03); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d62828'; ctx.fillText(stamp[0], 0, W * 0.01); ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,255,255,${flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['no', 'yes', 'except', 'me', 'midnight', 'truck', 'rule', 'much', 'selfish', 'grimm', 'house', 'cry', 'bakery', 'school', 'park', 'everything', 'ours', 'first', 'kid', 'breath', 'disappeared', 'knees', 'remembered', 'too', 'back', 'red', 'cheered', 'keys', 'mom', 'dishes', 'work'] });
      if (t > S1(24) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(24) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62, allow }),
  };
}
