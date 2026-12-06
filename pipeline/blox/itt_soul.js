// In This Town ep.28 "everybody has a soulmate countdown over their head... except me" (Premise rule: everyone has it, the narrator is
// the exception; twist: his and Mia's numbers hit zero when they were four, at the beach). Complete one-part story. Kit v7 (template: itt_pickles.js).
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './soul_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments shared with sound.py (same formulas there)
export const BEATS = { tick: MID(1, 0.6), cal: MID(2, 0.75), ding: MID(4, 0.85), none: MID(5, 0.3), million: MID(6, 0.7), cookie: MID(7, 0.7), mia: MID(9, 0.8), either: MID(10, 0.75), photo: MID(14, 0.3), me: MID(15, 0.7), zero0: MID(17, 0.55), gasp: S0(19) + 0.2, stop: MID(19, 0.7), szero: MID(21, 0.3), cashier: MID(21, 0.85) };

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30, dof: true });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  const fb = makeStage(gl, W, H, { ...opt, renderer: R, fov: 40, shadowBox: 16, dof: true, sky1: '#7fb8e8', sky2: '#f2e6c8' });
  fb.grade({ sepia: 1 }); day.expo = 1.05; ind.expo = 1.05; fb.expo = 1.1;
  const town = buildTown(day.scene, { clear: [-30, 12] });
  const DS = day.scene, IS = ind.scene, FS = fb.scene, HX = 1.9;
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); };
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };

  // ---------- props ----------
  const cookie = () => { const g = new THREE.Group(); g.add(cyl(0.16, 0.16, 0.05, '#c68642')); for (let k = 0; k < 4; k++) g.add(at(ball(0.03, '#4a2a1c'), Math.sin(k * 1.7) * 0.08, 0.03, Math.cos(k * 1.7) * 0.08)); return g; };
  const plate = new THREE.Group(); plate.add(cyl(0.34, 0.3, 0.04, '#f4f4f4')); [[-0.12, 0.05, 0], [0.12, 0.05, 0.05], [0, 0.1, -0.08]].forEach(([x, y, z]) => plate.add(at(cookie(), x, y, z))); DS.add(plate);
  const box = () => { const g = new THREE.Group(); g.add(rbox(0.8, 0.6, 0.6, '#c49a6c', 0.03)); g.add(at(rbox(0.82, 0.06, 0.1, '#d9c39a', 0.01, { cast: false }), 0, 0.3, 0)); return g; };
  const photoBox = box(); DS.add(photoBox);
  // moving truck at the curb in front of the house next door
  const TZ = -9;
  const truck = new THREE.Group(); truck.add(at(rbox(2.4, 3.0, 6, '#f4f4f4', 0.08), 0, 1.95, 0)); truck.add(at(rbox(2.42, 0.4, 6.02, '#3a86ff', 0.02), 0, 1.1, 0)); truck.add(at(rbox(2.3, 2.1, 1.9, '#3a86ff', 0.12), 0, 1.4, 4.0));
  truck.add(at(rbox(2.0, 0.8, 0.1, '#a9dcff', 0.03, { emissive: '#6fc3ff', ei: 0.2 }), 0, 1.9, 4.96)); for (const [x, z] of [[-1.1, -2], [1.1, -2], [-1.1, 3.8], [1.1, 3.8]]) truck.add(at(rot(cyl(0.45, 0.45, 0.35, '#1d1f26'), 0, 0, Math.PI / 2), x, 0.45, z));
  { const s = sign('EASY MOVERS', '#f4f4f4', '#3a86ff', 4.6, 0.9, 0.55); s.position.set(1.22, 2.4, 0); s.rotation.y = Math.PI / 2; truck.add(s); }
  truck.position.set(-1.7, 0, TZ); DS.add(truck);
  [[HX - 0.9, TZ - 2.2], [HX + 1.4, TZ - 2.6], [HX + 1.5, TZ - 1.9]].forEach(([x, z], k) => { const b = box(); b.position.set(x, 0.3 + (k === 2 ? 0.6 : 0), z); DS.add(b); });
  // doctor's office (x=0), Leo's room (x=40), grocery store (x=-40)
  room(IS, { w: 12, d: 10, window: 'left', wall: '#9fc0c8', floor: '#6f7a80' }); light(IS, 0, 1, '#fff2dc', 9);
  IS.add(at(rbox(1.2, 0.9, 3.0, '#f4f4f4', 0.05), 3.4, 0.45, -3.2)); IS.add(at(rbox(1.3, 0.12, 3.1, '#4FD6E8', 0.03), 3.4, 0.95, -3.2));
  const chart = decal(textTex((c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#0E1630'; c.lineWidth = 18; c.strokeRect(0, 0, w, h); c.fillStyle = '#e63946'; c.font = `900 ${h * 0.13}px Nunito`; c.textAlign = 'center'; c.fillText('NO NUMBER?', w / 2, h * 0.24);
    c.fillStyle = '#0E1630'; c.font = `900 ${h * 0.2}px Nunito`; c.fillText('1 IN', w / 2, h * 0.52); c.fillText('1,000,000', w / 2, h * 0.78); }, 640, 640), 2.4, 2.4);
  chart.position.set(-1.2, 2.6, -4.88); IS.add(chart); logoOn(IS, 1.6, 3.2, -4.86, 0.9);
  room(IS, { w: 12, d: 10, window: 'back', winX: -3, wall: '#d6e4c9', floor: '#a7713f' }).group.position.x = 40; light(IS, 40);
  const cal = decal(textTex((c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e63946'; c.fillRect(0, 0, w, h * 0.22); c.fillStyle = '#ffffff'; c.font = `900 ${h * 0.14}px Nunito`; c.textAlign = 'center'; c.fillText('312 DAYS', w / 2, h * 0.16);
    c.strokeStyle = '#bbbbbb'; c.lineWidth = 4; for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { const x = w * (0.06 + k * 0.127), y = h * (0.27 + r * 0.14); c.strokeRect(x, y, w * 0.11, h * 0.12); if (r * 7 + k < 9) { c.strokeStyle = '#e63946'; c.lineWidth = 7; c.beginPath(); c.moveTo(x + 8, y + 8); c.lineTo(x + w * 0.11 - 8, y + h * 0.12 - 8); c.moveTo(x + w * 0.11 - 8, y + 8); c.lineTo(x + 8, y + h * 0.12 - 8); c.stroke(); c.strokeStyle = '#bbbbbb'; c.lineWidth = 4; } } }, 640, 700), 2.6, 2.85);
  cal.position.set(41.2, 2.5, -4.88); IS.add(cal); logoOn(IS, 38.4, 3.2, -4.86, 0.9);
  IS.add(at(rbox(2.2, 0.6, 3.4, '#3d5a80', 0.1), 36.6, 0.3, -3.0)); IS.add(at(rbox(2.2, 0.25, 3.4, '#f4f1ea', 0.1), 36.6, 0.72, -3.0));
  room(IS, { w: 12, d: 10, wall: '#f2e6c9', floor: '#c9ccd4' }).group.position.x = -40; light(IS, -40);
  const GX = -40.1, GZ = -1.6;
  IS.add(at(rbox(0.9, 1.1, 2.4, '#7a5232', 0.04), GX, 0.55, GZ)); IS.add(at(rbox(1.0, 0.08, 2.5, '#3a3d44', 0.02), GX, 1.14, GZ)); IS.add(at(rbox(0.5, 0.35, 0.4, '#2b2b33', 0.04), GX, 1.36, GZ - 0.7));
  for (let s = 0; s < 3; s++) { IS.add(at(rbox(3.2, 0.08, 0.7, '#e8e4da', 0.02), -43 + s * 3.0, 1.0 + 0, -4.5)); for (let y = 0; y < 3; y++) { IS.add(at(rbox(3.2, 0.06, 0.7, '#cfc8b8', 0.02), -43 + s * 3.0, 0.6 + y * 1.0, -4.5));
    for (let k = 0; k < 6; k++) IS.add(at(rbox(0.36, 0.5, 0.36, ['#e63946', '#ffb703', '#2a9d8f', '#3a86ff', '#9b5de5', '#7bc043'][(k + y + s) % 6], 0.04), -44.3 + s * 3.0 + k * 0.52, 0.9 + y * 1.0, -4.45)); } }
  { const s = sign('GROCERY', '#2a9d8f', '#ffffff', 3.2, 0.7, 0.6); s.position.set(-40, 4.3, -4.88); IS.add(s); } logoOn(IS, -36.3, 3.4, -4.86, 0.9);
  // the beach flashback (sepia): sand, sea, umbrella, a sandbox, a shovel
  FS.add(at(rbox(80, 0.2, 60, '#e8d2a0', 0.02, { cast: false }), 0, -0.1, 0)); FS.add(at(rbox(200, 0.1, 80, '#4aa3c7', 0.02, { cast: false, rough: 0.3 }), 0, -0.02, -50));
  const umb = new THREE.Group(); umb.add(at(cyl(0.05, 0.05, 3.0, '#f4f4f4'), 0, 1.5, 0)); const cone = new THREE.Mesh(new THREE.ConeGeometry(1.8, 0.7, 8), new THREE.MeshStandardMaterial({ color: '#e63946', roughness: 0.6 })); cone.position.y = 3.0; cone.castShadow = true; umb.add(cone); umb.position.set(-3.2, 0, -3.5); FS.add(umb);
  FS.add(at(rbox(3.4, 0.15, 3.4, '#f0dcb0', 0.03), 0, 0.08, 0)); for (const [x, z, w, d] of [[0, -1.7, 3.6, 0.2], [0, 1.7, 3.6, 0.2], [-1.7, 0, 0.2, 3.4], [1.7, 0, 0.2, 3.4]]) FS.add(at(rbox(w, 0.35, d, '#b9793d', 0.03), x, 0.18, z));
  const shovel = new THREE.Group(); shovel.add(at(rbox(0.05, 0.6, 0.05, '#ffb703', 0.02), 0, 0.3, 0)); shovel.add(at(rbox(0.24, 0.24, 0.04, '#e63946', 0.03), 0, -0.05, 0)); shovel.position.set(0, 0.62, 0.35); shovel.rotation.z = 0.25; FS.add(shovel);
  FS.add(at(cyl(0.2, 0.16, 0.32, '#3a86ff'), 0.9, 0.32, -0.7)); FS.add(at(rbox(1.6, 0.03, 0.9, '#ff8fb1', 0.01, { cast: false }), -2.6, 0.02, -2.4));
  logoOn(FS, 3.6, 1.0, -2.0, 0.9, -0.4);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#3a2618', hair2: '#5a3a22', style: 'blkSwoop', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const mia = makeChar({ name: 'mia', height: 0.85, skin: PAL.skins[0], hair: '#b5451d', hair2: '#d0622a', style: 'blkLong', shirt: '#9b5de5', face: 'blkWide', lash: true, pants: '#3a3d44' });
  const leo = makeChar({ name: 'leo', height: 0.85, skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#7bc043', top: 'hoodie', face: 'blkSmug', pants: '#26262c', glasses: true });
  const SIS = ['#ff5d8f', '#ffb703', '#4FD6E8'].map((c, k) => makeChar({ name: 'sis' + k, height: 0.95, skin: PAL.skins[1], hair: '#3a2618', hair2: '#5a3a22', style: 'blkBob', shirt: c, top: k === 2 ? 'jacket' : 'tee', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: ['#3d5a80', '#f4f1ea', '#26262c'][k] }));
  const sis = SIS[0];
  const doc = makeChar({ name: 'doc', skin: PAL.skins[4], hair: '#9a9a9a', style: 'blkBuzz', shirt: '#f4f4f4', top: 'jacket', inner: '#3a86ff', face: 'blkTired', glasses: true, moustache: true, pants: '#3a3d44' });
  const cashier = makeChar({ name: 'cashier', skin: PAL.skins[2], hair: '#2b1d14', style: 'blkMessy', shirt: '#2a9d8f', face: 'blkSharp', pants: '#26262c', hat: 'cap', hatColor: '#2a9d8f' });
  const NB = [
    makeChar({ name: 'n1', skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkBob', shirt: '#e76f51', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#3d5a80' }),
    makeChar({ name: 'n2', skin: PAL.skins[4], hair: '#1d1b1f', hair2: '#33241a', style: 'blkLong', shirt: '#ffb703', face: 'blkWide', lash: true, pants: '#3a3d44' }),
    makeChar({ name: 'n3', skin: PAL.skins[5], hair: '#2b1d14', style: 'blkSwoop', shirt: '#3a86ff', top: 'hoodie', face: 'blkSharp', pants: '#26262c' }),
  ];
  const ALL = [hero, mia, leo, ...SIS, doc, cashier, ...NB];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = day, curItems = [], sparks = [], label = null, flashA = 0, counters = [], frame = false;
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, ly, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char || c.obj ? c : { name: c.name, char: c })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const sparkAt = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  const pt = (x, y, z) => ({ getWorldPosition: (v) => v.set(x, y, z) });
  const headSpark = (c, t, t0) => sparkAt({ getWorldPosition: (v) => v.copy(headP(c)).add(V(0, 0.5, 0)) }, t, t0);
  // counter over a head: v = number (or a function of t), 'empty' = dashed empty box, 'zero' = pink glowing 0
  const cnt = (c, v, t, t0 = -1, kind = 'num') => { if (t >= t0) counters.push([c, typeof v === 'function' ? v(t) : v, t0, kind]); };
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  const inHand = (c, obj, dx = -0.62, dy = 0.9, dz = 0.5) => { const sc = c.height / 2.34 * c.root.scale.x; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc / c.root.scale.x, dy * sc / c.root.scale.x, dz * sc / c.root.scale.x))); obj.rotation.set(0, c.root.rotation.y, 0); };
  const NBN = [128, 1, 2190];

  // 0 + 22. hook: hero on his street, everybody's number floating over their head, an EMPTY box over his (last shot loops into this)
  const hook = (t, a, b, back) => { place(hero, HX + 0.4, 2, 0.25); P(hero, t, [[a, 'neutral'], [a + 1.2, back ? 'smile' : 'sad']], gesture('shrug', t, a + 1.3, 1.4), 1);
    NB.forEach((c, i) => { place(c, HX + [-1.2, 1.4, -0.4][i], -4 - i * 2.2, [0.3, -0.4, 0.1][i]); P(c, t, [[a, 'neutral']], gesture(['think', 'wave', 'nodYes'][i], t, a + 0.2 * i, 1.6), i + 3); cnt(c, NBN[i] + (back ? 0 : 0), t, a + 0.3 + 0.25 * i); });
    cnt(hero, 0, t, a + 0.9, 'empty');
    if (back) { place(mia, HX - 1.0, 1.6, 0.35); P(mia, t, [[a, 'smile']], gesture('wave', t, a + 0.4, 1.4), 2); cnt(mia, 0, t, a + 0.9, 'empty'); camLerp(day, t, a, b, V(HX + 0.5, 1.9, 6.6), V(HX + 0.6, 1.8, 7.4), V(HX - 0.1, 1.4, -2), V(HX + 0.1, 1.4, -2), 0.02); }
    else camLerp(day, t, a, b, V(HX + 1.1, 1.8, 7.4), V(HX + 1.2, 1.9, 6.6), V(HX + 0.2, 1.4, -2), V(HX + 0.2, 1.4, -2), 0.02);
    day.focus(5, 0.0006); items(hero, ...NB, ...(back ? [mia] : [])); label = !back && t > MID(0, 0.7) ? 'EXCEPT ME' : null; };
  shot(0, day, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. the number counts down the days until you meet your soulmate (close on a neighbour, 45 -> 44)
  shot(S0(1), day, (t) => { place(NB[0], HX + 0.3, -3, 0.35); P(NB[0], t, [[S0(1), 'neutral'], [BEATS.tick, 'smile']], gesture('pointUp', t, S0(1) + 0.2, D(1) * 0.8), 3); cnt(NB[0], t < BEATS.tick ? 45 : 44, t, S0(1)); headSpark(NB[0], t, BEATS.tick);
    close(day, NB[0], t, S0(1), S1(1) + 0.3, 3.6, 3.0, 0.4, 0.25, 0.02, -0.1); label = 'DAYS TO YOUR SOULMATE'; items(NB[0]); });
  // 2. Leo: 312 days left, he made a calendar (Leo's room)
  shot(S0(2), ind, (t) => { place(leo, 39.6, -3.2, 0.5); P(leo, t, [[S0(2), 'neutral'], [BEATS.cal, 'determined']], gesture('point', t, BEATS.cal - 0.2, D(2) * 0.5), 4, { look: t > BEATS.cal ? 0.9 : 0 }); cnt(leo, 312, t, S0(2) + 0.2);
    camLerp(ind, t, S0(2), S1(2) + 0.3, V(39.0, 2.0, 2.6), V(39.3, 2.0, 1.8), V(40.2, 1.9, -4.0), V(40.4, 1.9, -4.0), 0.02); ind.focus(5.5, 0.0005); label = t > BEATS.cal ? 'LEO: 312 DAYS' : 'LEO'; items(leo); });
  // 3. my big sister had nine days: a new outfit every morning (three quick cuts, 9 -> 8 -> 7)
  shot(S0(3), day, (t) => { const k = Math.min(2, Math.floor((t - S0(3)) / D(3) * 3)), s = SIS[k], a = S0(3) + D(3) * k / 3; place(s, HX + 0.4, -2, 0.3 - 0.25 * k); s.pose({ t, blink: autoBlink(t, 5), ...exprAt(t, [[a, 'excited']]), ...mixPose(gesture(['armsOut', 'proud', 'cheer'][k], t, a, D(3) / 3)), twist: Math.sin((t - a) * 4) * 0.25 });
    cnt(s, 9 - k, t, S0(3)); close(day, s, t, a, a + D(3) / 3, 4.4, 4.0, 0.3, 0.0, 0.02, -0.6); label = 'SISTER: DAY ' + (9 - k); items(s); });
  // 4. when your number hits zero, you just know. Ding. (two neighbours walk into each other, 1 -> 0)
  shot(S0(4), day, (t) => { const td = BEATS.ding, u = clamp((t - S0(4)) / (td - S0(4))), za = lerp(-24, -21.6, u), zb = lerp(-17.6, -20.0, u), g = 1 - seg(t, td - 0.4, td);
    place(NB[1], HX - 0.2, za, t < td ? 0 : 0.2); NB[1].pose({ t, gait: g, dist: (za + 24), blink: autoBlink(t, 4), ...exprAt(t, [[S0(4), 'neutral'], [td, 'surprised'], [td + 0.5, 'happy']]), ...(t > td ? mixPose(gesture('coverMouth', t, td + 0.2, 1.4)) : {}) });
    place(NB[2], HX + 0.3, zb, t < td ? Math.PI : Math.PI - 0.2); NB[2].pose({ t, gait: g, dist: (17.6 + zb) * -1, blink: autoBlink(t, 5), ...exprAt(t, [[S0(4), 'neutral'], [td, 'surprised'], [td + 0.5, 'happy']]) });
    cnt(NB[1], t < td ? 1 : 0, t, S0(4), t < td ? 'num' : 'zero'); cnt(NB[2], t < td ? 1 : 0, t, S0(4), t < td ? 'num' : 'zero'); headSpark(NB[1], t, td); headSpark(NB[2], t, td); flashA = t > td && t < td + 0.25 ? 1 - (t - td) / 0.25 : 0;
    { const mz = (za + zb) / 2, k = seg(t, S0(4), S1(4) + 0.3); shoot(day, V(HX - lerp(11, 9.6, k), 1.8, mz + 0.4), V(HX, 1.3, mz), t, 0.02); day.focus(10, 0.0004); } label = t > td ? 'ZERO = DING' : null; items(NB[1], NB[2]); });
  // 5. but over my head: nothing. No number. Not even a zero. (hero close-up, empty box)
  shot(S0(5), day, (t) => { place(hero, HX + 0.4, -1, 0.3); P(hero, t, [[S0(5), 'neutral'], [BEATS.none, 'sad']], gesture('lookAround', t, S0(5) + 0.1, D(5) * 0.6), 1, { nod: -0.15 }); cnt(hero, 0, t, BEATS.none - 0.3, 'empty');
    close(day, hero, t, S0(5), S1(5) + 0.3, 3.4, 2.8, 0.35, 0.3, 0.02, -0.05); label = t > BEATS.none ? 'NO NUMBER' : null; items(hero); });
  // 6. the doctor said it happens once in a million (doctor's office, chart)
  shot(S0(6), ind, (t) => { place(doc, -0.9, -2.2, 0.5); P(doc, t, [[S0(6), 'neutral'], [BEATS.million, 'worried']], gesture('point', t, S0(6) + 0.3, D(6) * 0.6), 6, { talk: 0.6, look: t < BEATS.million ? 0.8 : 0 });
    place(hero, 1.1, -1.6, -0.6); P(hero, t, [[S0(6), 'worried'], [BEATS.million, 'shock']], null, 1); cnt(hero, 0, t, S0(6), 'empty');
    camLerp(ind, t, S0(6), S1(6) + 0.3, V(0.5, 2.2, 6.4), V(0.4, 2.1, 5.6), V(0.1, 1.5, -2.0), V(0.1, 1.5, -2.0), 0.02); ind.focus(5.5, 0.0005); label = t > BEATS.million ? '1 IN A MILLION' : null; items(doc, hero); });
  // 7. the whole town felt sorry for me, people gave me free cookies
  shot(S0(7), day, (t) => { place(hero, HX + 0.4, -2, 0.2); P(hero, t, [[S0(7), 'confused'], [BEATS.cookie, 'embarrassed']], gesture('hold', t, S0(7), D(7) + 1), 1); inHand(hero, plate, 0, 0.98, 1.05);
    NB.forEach((c, i) => { place(c, HX + [-1.4, 1.7, 0.1][i], -4.6 - (i === 2 ? 1.6 : 0), [0.5, -0.5, 0.1][i]); P(c, t, [[S0(7), 'sad']], gesture(i === 2 ? 'stop' : 'shrug', t, S0(7) + 0.2 * i, D(7)), i + 3); cnt(c, NBN[i], t, -1); });
    cnt(hero, 0, t, -1, 'empty'); camLerp(day, t, S0(7), S1(7) + 0.3, V(HX + 0.6, 1.6, 4.8), V(HX + 0.5, 1.5, 3.9), V(HX + 0.2, 1.2, -3), V(HX + 0.2, 1.2, -3), 0.02); day.focus(5.5, 0.0006); label = t > BEATS.cookie ? 'FREE COOKIES' : null; items(hero, ...NB); });
  // 8. "poor kid", they whispered, "he's going to be alone forever" (whispering behind him)
  shot(S0(8), day, (t) => { place(hero, HX + 1.2, 0.6, 0.15); P(hero, t, [[S0(8), 'neutral'], [MID(8, 0.6), 'sad']], null, 1, { nod: 0.25 * seg(t, MID(8, 0.5), S1(8)) });
    place(NB[0], HX - 0.6, -3.8, 0.9); place(NB[2], HX + 0.9, -4.2, -0.9); P(NB[0], t, [[S0(8), 'sad']], gesture('coverMouth', t, S0(8), D(8)), 3); P(NB[2], t, [[S0(8), 'worried']], gesture('nodYes', t, S0(8) + 0.3, D(8)), 5);
    camLerp(day, t, S0(8), S1(8) + 0.3, V(HX + 1.7, 1.5, 4.0), V(HX + 1.6, 1.45, 3.3), V(HX + 0.6, 1.3, -2.5), V(HX + 0.6, 1.3, -2.5), 0.02); day.focus(3.4, 0.0012); label = t > MID(8, 0.45) ? 'ALONE FOREVER?' : null; items(hero, NB[0], NB[2]); });
  // 9. then a new girl moved in next door: Mia (moving truck)
  shot(S0(9), day, (t) => { const u = t - S0(9); place(mia, HX - 0.2, TZ + 0.4 + Math.min(u, 1.4) * 0.9, 0.35); mia.pose({ t, gait: 1 - seg(t, S0(9) + 1.1, S0(9) + 1.5), dist: Math.min(u, 1.4) * 0.9, blink: autoBlink(t, 2), ...exprAt(t, [[S0(9), 'neutral'], [BEATS.mia, 'smile']]), ...(t > BEATS.mia - 0.2 ? mixPose(gesture('wave', t, BEATS.mia - 0.2, 1.4)) : {}) });
    cnt(mia, 0, t, 1e9, 'empty'); camLerp(day, t, S0(9), S1(9) + 0.3, V(HX + 0.4, 1.8, TZ + 7.6), V(HX + 0.3, 1.7, TZ + 6.4), V(HX - 0.4, 1.4, TZ + 0.6), V(HX - 0.2, 1.3, TZ + 1.4), 0.02); day.focus(7, 0.0005); label = t > BEATS.mia ? 'MIA' : 'NEW NEIGHBOUR'; items(mia); });
  // 10. and over her head, there was nothing either (Mia close-up, then the hero's shocked face)
  shot(S0(10), day, (t) => { const tc = BEATS.either;
    if (t < tc) { place(mia, HX - 0.2, TZ + 1.7, 0.35); P(mia, t, [[S0(10), 'neutral']], null, 2); cnt(mia, 0, t, S0(10) + 0.3, 'empty'); close(day, mia, t, S0(10), tc, 3.4, 2.9, 0.3, 0.3, 0.02, -0.05); items(mia); }
    else { place(hero, HX + 0.4, -4, Math.PI - 0.3); P(hero, t, [[tc, 'shock']], gesture('flinch', t, tc, 1.0), 1); headSpark(hero, t, tc); close(day, hero, t, tc, S1(10) + 0.3, 2.8, 2.3, -0.3, 0.1); items(hero); } label = 'NO NUMBER EITHER'; });
  // 11. the only two people in town without a number (wide: everybody's numbers, two empty boxes)
  shot(S0(11), day, (t) => { place(hero, HX - 0.4, -5, 0.6); place(mia, HX + 1.0, -6.4, -0.3); P(hero, t, [[S0(11), 'surprised']], null, 1); P(mia, t, [[S0(11), 'surprised']], null, 2); cnt(hero, 0, t, -1, 'empty'); cnt(mia, 0, t, -1, 'empty');
    NB.forEach((c, i) => { place(c, HX + [-1.6, 2.4, 0.6][i], -9 - i * 1.4, [0.2, -0.4, 0][i]); P(c, t, [[S0(11), 'neutral']], null, i + 3); cnt(c, NBN[i], t, -1); });
    camLerp(day, t, S0(11), S1(11) + 0.3, V(HX - 2.8, 4.2, 3.4), V(HX - 2.4, 3.6, 2.2), V(HX + 0.4, 1.0, -6.8), V(HX + 0.4, 1.0, -6.8), 0.02); day.focus(8, 0.0004); label = 'THE ONLY TWO'; items(hero, mia, ...NB); });
  // 12. everybody said we should be friends: two broken kids, together (neighbours push them together)
  shot(S0(12), day, (t) => { const k = seg(t, S0(12) + 0.3, S1(12)); place(hero, HX - 0.9 + 0.3 * k, -2.4, 1.0); place(mia, HX + 1.1 - 0.3 * k, -2.4, -1.0); P(hero, t, [[S0(12), 'confused'], [MID(12, 0.6), 'embarrassed']], null, 1); P(mia, t, [[S0(12), 'confused'], [MID(12, 0.6), 'embarrassed']], null, 2);
    place(NB[0], HX - 2.6 + 0.3 * k, -3.6, 0.8); place(NB[1], HX + 2.8 - 0.3 * k, -3.6, -0.8); P(NB[0], t, [[S0(12), 'happy']], gesture('stop', t, S0(12) + 0.2, D(12)), 3); P(NB[1], t, [[S0(12), 'happy']], gesture('stop', t, S0(12) + 0.3, D(12)), 4);
    cnt(hero, 0, t, -1, 'empty'); cnt(mia, 0, t, -1, 'empty'); camLerp(day, t, S0(12), S1(12) + 0.3, V(HX + 0.1, 1.6, 6.2), V(HX + 0.1, 1.5, 5.2), V(HX + 0.1, 1.1, -2.6), V(HX + 0.1, 1.1, -2.6), 0.02); day.focus(7, 0.0005); label = 'TWO BROKEN KIDS?'; items(hero, mia, NB[0], NB[1]); });
  // 13. but then Mia found a box of old photos in her moving truck
  shot(S0(13), day, (t) => { place(mia, HX - 0.3, TZ + 2.0, 0.6); P(mia, t, [[S0(13), 'neutral'], [MID(13, 0.6), 'surprised']], gesture('hold', t, S0(13), D(13) + 1), 2); inHand(mia, photoBox, 0, 1.05, 1.15);
    place(hero, HX + 1.4, TZ + 1.6, -0.8); P(hero, t, [[S0(13), 'neutral'], [MID(13, 0.7), 'surprised']], null, 1);
    camLerp(day, t, S0(13), S1(13) + 0.3, V(HX + 0.9, 1.7, TZ + 8.0), V(HX + 0.8, 1.6, TZ + 7.0), V(HX + 0.6, 1.1, TZ + 1.8), V(HX + 0.6, 1.1, TZ + 1.8), 0.02); day.focus(4.5, 0.0008); label = 'OLD PHOTOS'; items(mia, hero, { name: 'box', obj: photoBox }); });
  // 14-17. the photo -> the beach flashback (sepia): two little kids in a sandbox sharing a shovel; at the end their numbers are already 0
  const beach = (t, a, b, p0, p1, l0, l1, zero) => { place(mia, -0.6, 0.1, 0.8, 0.12, 0.72); place(hero, 0.6, 0.1, -0.8, 0.12, 0.72);
    P(mia, t, [[a, 'happy']], gesture('clap', t, a + 0.5, 1.2), 2); P(hero, t, [[a, 'laugh']], null, 1, { nod: 0.1 * Math.sin(t * 3) });
    if (zero !== undefined) { cnt(mia, 0, t, zero, 'zero'); cnt(hero, 0, t, zero + 0.15, 'zero'); headSpark(mia, t, zero); headSpark(hero, t, zero + 0.15); }
    camLerp(fb, t, a, b, p0, p1, l0, l1, 0.02); fb.focus(p0.distanceTo(l0), 0.0006); items(mia, hero); };
  shot(S0(14), fb, (t) => { beach(t, S0(14), S1(14) + 0.3, V(0, 1.5, 5.6), V(0, 1.3, 4.8), V(0, 0.6, 0), V(0, 0.6, 0)); frame = true; label = 'OLD PHOTO'; });
  shot(S0(15), fb, (t) => { if (t < BEATS.me) { beach(t, S0(15), BEATS.me, V(-1.0, 1.4, 4.6), V(-0.9, 1.35, 4.1), V(-0.6, 0.8, 0.1), V(-0.6, 0.8, 0.1)); label = 'HER...'; }
    else { beach(t, BEATS.me, S1(15) + 0.3, V(1.0, 1.4, 4.6), V(0.9, 1.35, 4.1), V(0.6, 0.8, 0.1), V(0.6, 0.8, 0.1)); label = '...AND ME'; } });
  shot(S0(16), fb, (t) => { beach(t, S0(16), S1(16) + 0.3, V(4.0, 2.6, 7.4), V(3.4, 2.4, 6.4), V(-0.6, 0.6, -0.8), V(-0.4, 0.6, -0.6)); label = 'AGE 4. THE BEACH.'; });
  shot(S0(17), fb, (t) => { beach(t, S0(17), S1(17) + 0.3, V(0, 1.4, 4.4), V(0, 1.3, 3.8), V(0, 0.9, 0), V(0, 0.95, 0), BEATS.zero0); label = t > BEATS.zero0 ? 'ALREADY ZERO' : null; });
  // 18. that's why nobody ever saw them (present: the two of them, two faint pink zeros appear)
  shot(S0(18), day, (t) => { place(hero, HX - 0.2, -1.4, 0.5); place(mia, HX + 1.2, -1.9, -0.3); P(hero, t, [[S0(18), 'surprised'], [MID(18, 0.5), 'smile']], null, 1); P(mia, t, [[S0(18), 'surprised'], [MID(18, 0.5), 'happy']], null, 2, { look: -0.6 });
    cnt(hero, 0, t, MID(18, 0.35), 'zero'); cnt(mia, 0, t, MID(18, 0.4), 'zero'); camLerp(day, t, S0(18), S1(18) + 0.3, V(HX + 0.7, 1.55, 4.6), V(HX + 0.6, 1.5, 3.8), V(HX + 0.5, 1.3, -1.6), V(HX + 0.5, 1.3, -1.6), 0.02); day.focus(5, 0.0007); label = 'MET AT FOUR'; items(hero, mia); });
  // 19. the whole town gasped, and the free cookies stopped (a neighbour takes the plate back)
  shot(S0(19), day, (t) => { const ts = BEATS.stop; place(hero, HX + 0.5, -1.6, 0.2); P(hero, t, [[S0(19), 'smile'], [ts + 0.2, 'shock']], gesture('hold', t, S0(19), ts - S0(19) + 0.1), 1); if (t < ts) inHand(hero, plate, 0, 0.98, 1.05); else inHand(NB[0], plate, 0, 0.98, 1.05);
    NB.forEach((c, i) => { place(c, HX + [-0.9, 2.0, 0.5][i], -3.8 - (i === 2 ? 1.6 : 0), [0.4, -0.5, 0.1][i]); P(c, t, [[S0(19), 'shock'], [ts, i === 0 ? 'smug' : 'surprised']], i === 0 ? gesture('hold', t, ts - 0.1, 2) : gesture('coverMouth', t, BEATS.gasp, D(19)), i + 3); cnt(c, NBN[i], t, -1); });
    cnt(hero, 0, t, -1, 'zero'); camLerp(day, t, S0(19), S1(19) + 0.3, V(HX + 0.8, 1.6, 4.4), V(HX + 0.7, 1.55, 3.6), V(HX + 0.3, 1.2, -2.8), V(HX + 0.3, 1.2, -2.8), 0.03); day.focus(5.5, 0.0006); label = t > ts ? 'NO MORE COOKIES' : 'GASP'; items(hero, ...NB, { name: 'plate', obj: plate }); });
  // 20. Leo still has 300 days left, he's not happy about it
  shot(S0(20), ind, (t) => { place(leo, 40.4, -3.0, 0.2); P(leo, t, [[S0(20), 'sad'], [MID(20, 0.6), 'angry']], gesture('slump', t, MID(20, 0.55), D(20)), 4); cnt(leo, 300, t, S0(20) + 0.1);
    close(ind, leo, t, S0(20), S1(20) + 0.3, 3.6, 3.0, 0.35, 0.3, 0.02, -0.1); label = 'LEO: 300 DAYS'; items(leo); });
  // 21. and my sister? her number finally hit zero. At the grocery store. With the cashier.
  shot(S0(21), ind, (t) => { const tz = BEATS.szero, tc = BEATS.cashier; place(sis, GX + 1.0, GZ + 0.3, -Math.PI / 2 + 0.35); place(cashier, GX - 1.0, GZ + 0.3, Math.PI / 2 - 0.35);
    P(sis, t, [[S0(21), 'neutral'], [tz, 'shock'], [tc, 'embarrassed']], gesture('coverMouth', t, tc, 1.6), 5); P(cashier, t, [[S0(21), 'blank'], [tz, 'shock'], [tc, 'happy']], gesture('wave', t, tc + 0.1, 1.4), 6);
    cnt(sis, t < tz ? 1 : 0, t, S0(21), t < tz ? 'num' : 'zero'); cnt(cashier, t < tz ? 1 : 0, t, S0(21), t < tz ? 'num' : 'zero'); headSpark(sis, t, tz); headSpark(cashier, t, tz); flashA = t > tz && t < tz + 0.25 ? 1 - (t - tz) / 0.25 : 0;
    if (t < tz) close(ind, sis, t, S0(21), tz, 3.6, 3.1, 0.6, 0.3, 0.02, -0.1); else camLerp(ind, t, tz, S1(21) + 0.3, V(GX, 2.0, 7.4), V(GX, 1.9, 6.6), V(GX, 1.3, GZ), V(GX, 1.3, GZ), 0.02);
    ind.focus(5, 0.0005); label = t > tc ? 'THE CASHIER' : t > tz ? 'ZERO!' : null; items(sis, cashier); });
  shot(S0(22), day, (t) => hook(t, S0(22), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy * (o.root ? o.root.scale.x : 1); p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); [plate, photoBox].forEach((o) => { o.visible = false; });
    curItems = []; sparks = []; counters = []; label = null; flashA = 0; frame = false; };
  const heart = (ctx, x, y, s, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + s * 0.4); ctx.bezierCurveTo(x - s * 1.0, y - s * 0.25, x - s * 0.4, y - s * 0.95, x, y - s * 0.4); ctx.bezierCurveTo(x + s * 0.4, y - s * 0.95, x + s * 1.0, y - s * 0.25, x, y + s * 0.4); ctx.fill(); };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); }); [plate, photoBox].forEach((o) => { if (stg === day && o.parent !== DS) DS.add(o); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      R.toneMappingExposure = curStage.expo;
      if (curStage === day) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      if (frame) { ctx.save(); ctx.strokeStyle = '#f7f3ea'; ctx.lineWidth = W * 0.06; ctx.strokeRect(W * 0.03, H * 0.03, W * 0.94, H * 0.94); ctx.fillStyle = '#f7f3ea'; ctx.fillRect(0, H * 0.88, W, H * 0.12); ctx.fillStyle = '#5a4632'; ctx.font = `700 ${W * 0.05}px Nunito`; ctx.textAlign = 'center'; ctx.fillText('summer, age 4', W / 2, H * 0.94); ctx.restore(); }
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#ff4f8b' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      // the soulmate counters: navy pill + pink heart + days; empty = dashed box; zero = pink glowing pill
      for (const [c, v, t0, kind] of counters) { const q = proj(c, 0.95); if (!q) continue; const s = backOut(clamp((t - t0) / 0.3)); if (s <= 0.01) continue;
        ctx.save(); ctx.translate(q[0], Math.max(H * 0.2, Math.min(q[1], H * 0.5))); ctx.scale(s, s); ctx.font = `900 ${W * 0.055}px Nunito`; ctx.textBaseline = 'middle';
        const txt = kind === 'empty' ? '' : v.toLocaleString('en-US'), h = W * 0.1, w = kind === 'empty' ? W * 0.2 : ctx.measureText(txt).width + W * 0.13;
        if (kind === 'empty') { ctx.setLineDash([W * 0.02, W * 0.014]); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = W * 0.008; ctx.fillStyle = 'rgba(14,22,48,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, h / 2); ctx.fill(); ctx.stroke(); }
        else { const z = kind === 'zero'; if (z) { ctx.shadowColor = '#ff4f8b'; ctx.shadowBlur = W * 0.05; } ctx.fillStyle = z ? '#ff4f8b' : 'rgba(14,22,48,0.9)'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = W * 0.006; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, h / 2); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
          heart(ctx, -w / 2 + W * 0.055, -h / 2, W * 0.03, z ? '#ffffff' : '#ff4f8b'); ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.fillText(txt, -w / 2 + W * 0.1, -h / 2 + h * 0.05); }
        ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); ctx.font = `900 ${W * 0.062}px Nunito`; const w = ctx.measureText(txt).width + W * 0.1, h = W * 0.115; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,214,230,${0.75 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['number', 'except', 'soulmate', 'calendar', 'nine', 'zero', 'ding', 'nothing', 'million', 'cookies', 'forever', 'mia', 'either', 'two', 'broken', 'photos', 'sandbox', 'shovel', 'me', 'four', 'beach', 'gasped', 'stopped', 'cashier', 'left' ] });
      if (t > S1(22) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(22) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
