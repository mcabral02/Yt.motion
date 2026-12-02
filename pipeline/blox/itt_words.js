// In This Town ep.20 "ten words a day": complete one-part story. Roblox style kit v7 (template: itt_dragon.js).
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './words_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments shared with sound.py (keep the same formulas there)
export const BEATS = { mute: [MID(0, 0.7), MID(14, 0.55)], yell: MID(19, 0.02), boing: MID(21, 0.42), roll: S0(12) + 0.3 };

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30 });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  const nit = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, night: true, fov: 40, shadowBox: 14 });
  const town = buildTown(day.scene, { clear: [-100, 20] });
  const DS = day.scene, IS = ind.scene, NS = nit.scene;
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); };
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const board = (lines, bg, fg, w, h) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const n = lines.length; lines.forEach((l, i) => { c.font = `900 ${ch * 0.6 / n}px Nunito`; c.fillText(l, cw / 2, ch * (i + 0.6) / (n + 0.2)); }); }, 1024, Math.round(1024 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15) => { sc.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), x, y, z - 0.03)); sc.add(at(decal(logoTex(), s, s), x, y, z)); };
  const pop = (o, t, t0, d = 0.35) => { const k = backOut(clamp((t - t0) / d)); o.visible = t >= t0; o.scale.setScalar(Math.max(0.001, k)); };
  const desk = (sc, x, z, w = 1.6, d = 1.0, y = 0.75, c = '#c9a46a') => { sc.add(at(rbox(w, 0.1, d, c, 0.03), x, y, z)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) sc.add(at(rbox(0.1, y, 0.1, '#6a6f7a', 0.02), x + a * (w / 2 - 0.1), y / 2, z + b * (d / 2 - 0.1))); };
  const stool = (sc, x, z, h = 0.42, c = '#3a86ff') => sc.add(at(rbox(0.7, h, 0.6, c, 0.05), x, h / 2, z));

  // ---------- classroom (ind, x=0) ----------
  room(IS, { w: 14, d: 11, window: 'left', wall: '#e9e2cf', floor: '#9c6a3c' }); light(IS, 0);
  IS.add(at(rbox(6.0, 2.4, 0.12, '#2f5a45', 0.03), 0.5, 2.6, -5.3)); IS.add(at(rbox(6.3, 0.15, 0.3, '#b9793d', 0.03), 0.5, 1.35, -5.2));
  const bd = board(['PAGE 42', 'READ IT', 'NO QUESTIONS'], '#2f5a45', '#f4f1ea', 5.6, 2.1); bd.position.set(0.5, 2.6, -5.22); IS.add(bd);
  for (const [x, z] of [[-0.8, -1.0], [1.8, -1.0], [-0.8, 1.6], [1.8, 1.6]]) { desk(IS, x, z, 1.4, 0.8, 0.62); stool(IS, x, z + 0.75, 0.36, '#e76f51'); }
  logoOn(IS, 4.6, 3.6, -5.38, 1.0);
  // diner (ind, x=40)
  room(IS, { w: 12, d: 10, window: 'back', winX: -3, wall: '#f4d7d7', floor: '#d9d9d9' }).group.position.x = 40; light(IS, 40);
  const menu = board(['MENU', 'BURGER  .  FRIES', 'PIE  .  SHAKE'], '#1d1d22', '#ffb703', 4.0, 2.0); menu.position.set(41.5, 3.4, -4.86); IS.add(menu);
  desk(IS, 40, -0.6, 2.0, 1.2, 0.8, '#e8e4da'); stool(IS, 40, 0.3, 0.42, '#d62828');
  IS.add(at(cyl(0.3, 0.3, 0.06, '#ffffff'), 39.6, 0.88, -0.7));
  logoOn(IS, 36.4, 3.2, -4.85, 1.0);
  // kitchen (ind, x=-40)
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.5, wall: '#fff1c9', floor: '#8a5a33' }).group.position.x = -40; light(IS, -40);
  desk(IS, -40, -0.6, 2.0, 1.2, 0.8, '#ffffff'); stool(IS, -40, 0.3, 0.42, '#2a9d8f');
  IS.add(at(cyl(0.28, 0.2, 0.2, '#3a86ff'), -40.3, 0.95, -0.5)); IS.add(at(rbox(0.4, 0.6, 0.2, '#ffb703', 0.03), -39.5, 1.15, -0.8));
  IS.add(at(rbox(1.4, 3.2, 1.0, '#e8e4da', 0.08), -44.8, 1.6, -4.2)); for (let k = 0; k < 3; k++) IS.add(at(rbox(1.4, 1.0, 0.9, '#7bc043', 0.05), -42.6 + k * 1.5, 0.5, -4.4));
  logoOn(IS, -37.6, 3.2, -4.85, 1.0);
  // bathroom (ind, x=-80): tiles, shower head, curtain, water
  room(IS, { w: 10, d: 9, wall: '#bfe3ea', floor: '#e8e4da' }).group.position.x = -80; light(IS, -80);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) IS.add(at(rbox(0.95, 0.75, 0.02, (i + j) % 2 ? '#d8f0f4' : '#a9d8e2', 0.01, { cast: false }), -84.2 + i * 1.05, 0.4 + j * 0.8, -4.38));
  IS.add(at(cyl(0.04, 0.04, 0.6, '#c9ccd4', { metal: 0.6 }), -80, 3.3, -3.8)); IS.add(rot(at(cyl(0.3, 0.12, 0.2, '#c9ccd4', { metal: 0.6 }), -80, 3.1, -3.45), 0.5, 0, 0));
  const curtain = rbox(2.8, 1.3, 0.05, '#ffb547', 0.02); curtain.position.set(-80, 0.65, -1.9); IS.add(curtain);
  IS.add(at(cyl(0.03, 0.03, 3.0, '#c9ccd4'), -80, 2.4, -1.9)); IS.children[IS.children.length - 1].rotation.z = Math.PI / 2;
  const water = [...Array(14)].map((_, k) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: 0.6 })); IS.add(m); return m; });
  logoOn(IS, -83.6, 3.6, -4.36, 0.9);
  // living room (ind, x=80): armchair, lamp, sign alphabet poster
  room(IS, { w: 12, d: 10, window: 'back', winX: -2.5, wall: '#d9c7e8', floor: '#8a5a33' }).group.position.x = 80; light(IS, 80);
  const chair = (sc, x, z, ry, c) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.add(at(rbox(1.5, 0.5, 1.3, c, 0.15), 0, 0.25, 0)); g.add(at(rbox(1.5, 1.4, 0.3, c, 0.15), 0, 0.9, -0.55)); for (const s of [-1, 1]) g.add(at(rbox(0.25, 0.8, 1.3, c, 0.12), s * 0.72, 0.55, 0)); sc.add(g); };
  chair(IS, 80, -1.0, 0.25, '#9c4f6a');
  IS.add(at(cyl(0.05, 0.05, 1.6, '#3a3d44'), 81.6, 0.8, -1.6)); IS.add(at(cyl(0.3, 0.45, 0.5, '#fff1c9', { emissive: '#fff1c9', ei: 0.6 }), 81.6, 1.8, -1.6));
  const abc = board(['A  B  C  D', 'E  F  G  H', 'SIGN IT'], '#ffffff', '#3a86ff', 2.0, 2.2); abc.position.set(77.0, 3.0, -4.86); IS.add(abc);
  logoOn(IS, 83.6, 3.2, -4.85, 1.0);
  // bedroom at night (nit, x=0): window, bed, clock showing 12:00
  room(NS, { w: 12, d: 10, window: 'back', winX: 1.5, wall: '#8fa0c8', floor: '#6a4a33', night: true });
  NS.add(at(rbox(2.2, 0.5, 3.4, '#3a4f8a', 0.1), -2.5, 0.35, -2.8)); NS.add(at(rbox(2.2, 0.35, 0.8, '#f4f1ea', 0.15), -2.5, 0.7, -4.0));
  const clock = board(['12:00'], '#1d1d22', '#ff3b3b', 1.4, 0.6); clock.position.set(-0.2, 3.2, -4.86); NS.add(clock);
  logoOn(NS, 4.2, 3.0, -4.85, 1.0); { const p = new THREE.PointLight('#b8ccff', 22, 20, 1.4); p.position.set(-1.0, 3.5, 0.5); NS.add(p); }

  // ---------- block party on the street (day): tables, pies, banner, truck, bouncy castle ----------
  const TZ = -30, CZ = -16;   // picnic tables / bouncy castle
  const pies = [];
  for (const x of [-6.2, -1.8]) { desk(DS, x, TZ, 3.2, 1.2, 0.8, '#b9793d'); for (const s of [-1, 1]) { DS.add(at(rbox(3.2, 0.1, 0.45, '#b9793d', 0.03), x, 0.45, TZ + s * 0.95)); for (const e of [-1, 1]) DS.add(at(rbox(0.1, 0.45, 0.1, '#6a4a33', 0.02), x + e * 1.4, 0.22, TZ + s * 0.95)); }
    for (let k = 0; k < 3; k++) { const p = new THREE.Group(); p.add(cyl(0.32, 0.26, 0.14, '#d9a066')); p.add(at(cyl(0.29, 0.29, 0.04, '#9b2d5a'), 0, 0.07, 0)); p.position.set(x - 1.0 + k * 1.0, 0.92, TZ + 0.2); DS.add(p); pies.push(p); } }
  for (const x of [-7.6, -0.4]) DS.add(at(cyl(0.08, 0.08, 4.4, '#3a3d44'), x, 2.2, TZ - 3));
  const bannerP = sign('BLOCK PARTY', '#e63946', '#ffffff', 7.0, 1.1, 0.6); bannerP.position.set(-4, 3.8, TZ - 2.95); DS.add(bannerP);
  const bannerB = sign('BLOCK PARTY', '#e63946', '#ffffff', 7.0, 1.1, 0.6); bannerB.position.set(-4, 3.8, TZ - 3.05); bannerB.rotation.y = Math.PI; DS.add(bannerB);
  const pieSign = sign('PIE CONTEST', '#ffb703', '#1d1d22', 2.6, 0.7, 0.5); pieSign.position.set(-6.2, 1.6, TZ + 0.65); DS.add(pieSign);
  logoOn(DS, -4, 2.4, TZ - 2.9, 1.0);
  // ice cream truck (front = +z)
  const truck = new THREE.Group(); { const b = new THREE.Group(); b.scale.setScalar(0.95); truck.add(b);
    b.add(at(rbox(2.6, 2.6, 4.2, '#f4f1ea', 0.2, { coat: 1, rough: 0.25 }), 0, 1.9, -0.6)); b.add(at(rbox(2.5, 1.7, 1.6, '#f4f1ea', 0.2, { coat: 1, rough: 0.25 }), 0, 1.45, 2.3));
    b.add(at(rbox(2.62, 0.4, 4.22, '#ff8fb1', 0.05), 0, 1.4, -0.6)); b.add(at(rbox(2.3, 0.7, 0.1, '#9fd0ea', 0.08, { rough: 0.2, coat: 0.6 }), 0, 2.0, 3.12));
    b.add(at(rbox(0.1, 1.0, 1.8, '#1d1d22', 0.03), 1.32, 2.3, -0.6)); b.add(at(rbox(0.12, 0.12, 2.0, '#ff8fb1', 0.03), 1.35, 1.75, -0.6));
    b.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.2, 16), new THREE.MeshStandardMaterial({ color: '#d9a066' })), 0, 3.95, -0.6)); b.children[b.children.length - 1].rotation.x = Math.PI;
    b.add(at(ball(0.55, '#ff8fb1', { coat: 1, rough: 0.3 }), 0, 4.65, -0.6)); b.add(at(ball(0.2, '#e63946'), 0, 5.2, -0.6));
    const ts = sign('ICE CREAM', '#ff8fb1', '#ffffff', 2.6, 0.6, 0.55); ts.position.set(1.33, 2.95, -0.6); ts.rotation.y = Math.PI / 2; b.add(ts);
    truck.userData.wheels = []; for (const [x, z] of [[-1.15, 1.9], [1.15, 1.9], [-1.15, -1.9], [1.15, -1.9]]) { const w = new THREE.Group(); w.position.set(x, 0.52, z); w.add(rot(cyl(0.52, 0.52, 0.4, '#1d1f26', { rough: 0.85, coat: 0 }), 0, 0, Math.PI / 2)); w.add(rot(cyl(0.26, 0.26, 0.44, '#dfe3ea', { metal: 0.6 }), 0, 0, Math.PI / 2)); w.add(rbox(0.46, 0.1, 0.48, '#aab0bb', 0.03)); b.add(w); truck.userData.wheels.push(w); }
    DS.add(truck); }
  const truckAt = (z, y = 0, pitch = 0, yaw = 0) => { truck.visible = true; truck.position.set(-4, y, z); truck.rotation.set(pitch, yaw, 0); truck.userData.wheels.forEach((w) => { w.rotation.x = z / 0.5; }); };
  // bouncy castle
  const castle = new THREE.Group(); { const C = ['#e63946', '#3a86ff', '#ffb703', '#7bc043']; castle.add(at(rbox(6, 0.8, 5, '#e63946', 0.3), 0, 0.4, 0));
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; const w = rbox(k % 2 ? 0.6 : 6, 1.6, k % 2 ? 5 : 0.6, C[(k + 1) % 4], 0.25); w.position.set(Math.sin(a) * (k % 2 ? 2.7 : 0), 1.6, Math.cos(a) * (k % 2 ? 0 : 2.2)); if (k !== 0) castle.add(w); }
    for (const [x, z] of [[-2.7, -2.2], [2.7, -2.2], [-2.7, 2.2], [2.7, 2.2]]) { castle.add(at(cyl(0.6, 0.6, 3.2, '#ffb703'), x, 1.6, z)); castle.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.0, 12), new THREE.MeshStandardMaterial({ color: '#3a86ff' })), x, 3.7, z)); }
    DS.add(castle); castle.position.set(-4, 0, CZ); }
  const lawnChair = new THREE.Group(); lawnChair.add(at(rbox(1.0, 0.1, 0.9, '#2a9d8f', 0.03), 0, 0.45, 0)); lawnChair.add(rot(at(rbox(1.0, 1.0, 0.1, '#2a9d8f', 0.03), 0, 0.95, -0.45), -0.2, 0, 0)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lawnChair.add(at(rbox(0.06, 0.45, 0.06, '#c9ccd4', 0.02), a * 0.45, 0.22, b * 0.4)); DS.add(lawnChair);
  const GX = 1.9, GZ = -26.5;   // grandma's lawn chair on the sidewalk, facing the road (-x)
  lawnChair.position.set(GX, 0, GZ); lawnChair.rotation.y = -Math.PI / 2;
  const handAt = (c, o, fwd = 0.6, side = -0.35, dy = -0.95) => { const hp = headP(c), yaw = c.root.rotation.y, f = V(Math.sin(yaw), 0, Math.cos(yaw)), s = V(Math.cos(yaw), 0, -Math.sin(yaw)); o.visible = true; o.position.copy(hp).addScaledVector(f, fwd).addScaledVector(s, side).add(V(0, dy * c.height / 2.34, 0)); o.rotation.set(0, yaw, 0); };
  const pieHand = new THREE.Group(); pieHand.add(cyl(0.2, 0.16, 0.08, '#d9a066')); pieHand.add(at(cyl(0.18, 0.18, 0.03, '#9b2d5a'), 0, 0.045, 0)); DS.add(pieHand);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.8, skin: PAL.skins[2], hair: '#3a2618', hair2: '#5a3a22', style: 'blkSpikes', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const gran = makeChar({ name: 'gran', height: 0.92, skin: PAL.skins[1], hair: '#d0d0d8', hair2: '#e8e8ee', style: 'blkBob', shirt: '#9b5de5', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, glasses: true, pants: '#4a4450' });
  const teacher = makeChar({ name: 'teacher', skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#e8e4da', top: 'jacket', inner: '#3a86ff', face: 'blkTired', glasses: true, pants: '#3a3d44' });
  const waiter = makeChar({ name: 'waiter', skin: PAL.skins[0], hair: '#b5451d', style: 'blkSwoop', shirt: '#ffffff', face: 'blkSharp', moustache: true, pants: '#1d1d22', hat: 'cap', hatColor: '#d62828' });
  const KIDS = [
    makeChar({ name: 'k1', height: 0.8, skin: PAL.skins[0], hair: '#c9a046', style: 'blkBob', shirt: '#ff8fb1', face: 'blkSoft', lash: true }),
    makeChar({ name: 'k2', height: 0.8, skin: PAL.skins[4], hair: '#1d1b1f', style: 'blk', shirt: '#ffb703', face: 'blkWide', hat: 'cap', hatColor: '#3a86ff' }),
  ];
  const CROWD = [
    makeChar({ name: 'c1', skin: PAL.skins[1], hair: '#7a3d1d', style: 'blkLong', shirt: '#3a86ff', face: 'blkSoft', lash: true }),
    makeChar({ name: 'c2', skin: PAL.skins[3], hair: '#d0d0d8', style: 'blkBuzz', shirt: '#8a6a4a', top: 'jacket', inner: '#ffffff', face: 'blkTired', moustache: true }),
    makeChar({ name: 'c3', skin: PAL.skins[2], hair: '#1d1b1f', style: 'blkMessy', shirt: '#2a9d8f', face: 'blkSharp', hat: 'bucket', hatColor: '#ffb703' }),
    makeChar({ name: 'c4', skin: PAL.skins[5], hair: '#3a2618', style: 'blkSwoop', shirt: '#e76f51', face: 'blkSmug' }),
  ];
  const ALL = [hero, gran, teacher, waiter, ...KIDS, ...CROWD];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.root.scale.setScalar(s); };
  let curStage = ind, curItems = [], sparks = [], hud = null, bubbles = [], notes = null, yellA = 0, sunset = 0;
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, -0.3, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char ? c : { name: c.name, char: c })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const signing = (t, sp = 1) => ({ selfOk: 1, arms: { L: [-1.25 + 0.35 * Math.sin(t * 9 * sp), 0.35 + 0.3 * Math.sin(t * 6.3 * sp)], R: [-1.3 + 0.35 * Math.cos(t * 8 * sp), -0.35 - 0.3 * Math.sin(t * 7.1 * sp)], Lw: 1, Rw: 1 } });
  const eating = (t, ph = 0) => ({ selfOk: 1, arms: { R: [-1.6 - 0.35 * Math.max(0, Math.sin(t * 3 + ph)), 0.25], Rw: 1 } });
  const words = (n, k = 1) => { hud = { n, k }; };   // HUD: hero's words left

  // 0. hook: hero on the sidewalk talks, the HUD counts down... on the 11th word nothing comes out
  shot(0, day, (t) => { const tm = BEATS.mute[0]; place(hero, 1.8, 4, 0.3); hero.pose({ t, blink: autoBlink(t, 1), talk: t < tm ? 0.9 : 0, ...exprAt(t, [[0, 'neutral'], [tm, 'shock'], [tm + 0.9, 'confused']]), ...mixPose(gesture('shrug', t, 0.3, 1.2), gesture('coverMouth', t, tm + 0.2, 1.0)) });
    words(Math.max(0, 10 - Math.floor(t / (tm / 10)))); camLerp(day, t, 0, S1(0) + 0.3, V(3.6, 2.1, 7.6), V(3.1, 1.9, 6.4), V(2.0, 1.4, 4.0), V(2.0, 1.35, 4.2), 0.03); items(hero); });
  // 1. nobody says good morning (two neighbours pass, wave silently)
  shot(S0(1), day, (t) => { const u = t - S0(1); place(CROWD[0], 1.4, -6 + 1.1 * u, 0); CROWD[0].pose({ t, dist: 1.1 * u, gait: 1, blink: autoBlink(t, 3), ...mixPose(gesture('wave', t, S0(1) + 0.5, 1.2)), expr: 'neutral' });
    place(CROWD[1], 2.9, 0 - 1.1 * u, Math.PI); CROWD[1].pose({ t, dist: 1.1 * u, gait: 1, blink: autoBlink(t, 4), ...mixPose(gesture('nodYes', t, S0(1) + 0.6, 1.0)) });
    camLerp(day, t, S0(1), S1(1) + 0.3, V(-1.0, 1.6, 4.0), V(-0.8, 1.7, 3.2), V(2.2, 1.4, -3.0), V(2.2, 1.4, -3.4), 0.03); items(CROWD[0], CROWD[1]); });
  // 2. teachers write everything on the board, nobody asks a question
  shot(S0(2), ind, (t) => { const u = t - S0(2); place(teacher, -1.7, -4.1, Math.PI - 0.5); teacher.pose({ t, blink: autoBlink(t, 5), ...exprAt(u, [[0, 'neutral'], [D(2) * 0.6, 'suspicious']]), arms: { R: [-2.3 + 0.15 * Math.sin(t * 14), -0.3], Rw: 1 } });
    KIDS.forEach((k, i) => { place(k, [-0.8, 1.8][i], 0.25, Math.PI, 0); k.pose({ t, sit: 1, idle: i + 2, blink: autoBlink(t, i + 2), ...exprAt(u, [[0, 'neutral'], [0.8 + i * 0.3, i ? 'sleepy' : 'confused']]) }); });
    camLerp(ind, t, S0(2), S1(2) + 0.3, V(-0.5, 1.9, 5.4), V(-0.5, 2.0, 4.4), V(-0.6, 1.9, -3.5), V(-0.6, 2.0, -3.5), 0.02); ind.focus(5, 0.0006); items(teacher, ...KIDS); });
  // 3. at restaurants you just point at the menu; waiters hate long orders
  shot(S0(3), ind, (t) => { const u = t - S0(3), tl = MID(3, 0.55); place(CROWD[2], 40, 0.3, Math.PI - 0.2, 0); CROWD[2].pose({ t, sit: 1, blink: autoBlink(t, 6), ...exprAt(u, [[0, 'neutral'], [D(3) * 0.4, 'happy']]), arms: { R: [-2.4 + 0.25 * Math.sin(t * 6) * seg(t, tl, tl + 0.3), -0.2], Rw: 1 } });
    place(waiter, 41.8, -0.2, -1.2); waiter.pose({ t, idle: 4, blink: autoBlink(t, 7), ...exprAt(t, [[S0(3), 'neutral'], [tl + 0.2, 'angry']]), arms: { L: [-1.3, 0.2], Lw: 1, R: [-1.2 + 0.1 * Math.sin(t * 16), -0.2], Rw: 1 } });
    if (t < tl) camLerp(ind, t, S0(3), tl, V(37.6, 2.1, 5.6), V(37.9, 2.0, 4.8), V(40.8, 1.7, -0.6), V(40.8, 1.8, -0.8), 0.02); else close(ind, waiter, t, tl, S1(3) + 0.3, 2.8, 2.3, -0.4, 0.1); ind.focus(4, 0.0008); items(CROWD[2], waiter); });
  // 4. at midnight the whole town yells at once (night bedroom, clock 12:00, hero sits up in bed and yells)
  shot(S0(4), nit, (t) => { const u = t - S0(4), ty = MID(4, 0.35); place(hero, -2.5, -3.0, 0, 0.6); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), talk: t > ty ? 1 : 0, ...exprAt(t, [[S0(4), 'sleepy'], [ty, 'furious']]), ...mixPose(gesture('cheer', t, ty, D(4))) }); yellA = t > ty ? 1 : 0;
    camLerp(nit, t, S0(4), S1(4) + 0.3, V(-0.4, 2.3, 1.6), V(-0.8, 2.0, 0.6), V(-2.2, 1.6, -3.4), V(-2.3, 1.7, -3.2), 0.03); items({ name: 'hero', char: hero, air: true }); });
  // 5. me? I use all ten before breakfast (kitchen, talking nonstop, HUD drains)
  shot(S0(5), ind, (t) => { const u = t - S0(5); place(hero, -40, 0.3, Math.PI - 0.15, 0); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), talk: u < D(5) * 0.75 ? 1 : 0, ...exprAt(u, [[0, 'excited'], [D(5) * 0.8, 'embarrassed']]), ...mixPose(gesture('armsOut', t, S0(5) + 0.2, D(5) * 0.5)) });
    words(Math.max(0, 10 - Math.floor(u / (D(5) * 0.75) * 10))); close(ind, hero, t, S0(5), S1(5) + 0.3, 3.0, 2.4, 0.3, 0.2); items(hero); });
  // 6. I sing in the shower, and singing counts (curtain, water, music notes, HUD hits zero)
  shot(S0(6), ind, (t) => { const u = t - S0(6); place(hero, -80, -2.6, 0.1); hero.pose({ t, blink: 0, talk: 1, ...exprAt(u, [[0, 'happy'], [D(6) * 0.7, 'shock']]), nod: -0.15 }); notes = u < D(6) * 0.7 ? hero : null;
    water.forEach((w, k) => { w.visible = true; const ph = ((t * 2.2 + k * 0.37) % 1); w.position.set(-80 + 0.5 * Math.sin(k * 2.1), 3.0 - ph * 3.0, -3.2 + 0.4 * Math.cos(k * 1.7)); });
    words(u < D(6) * 0.7 ? 3 - Math.floor(u / (D(6) * 0.7) * 3) : 0); camLerp(ind, t, S0(6), S1(6) + 0.3, V(-78.4, 2.0, 1.8), V(-79.0, 1.9, 0.9), V(-80, 1.6, -2.6), V(-80, 1.6, -2.6), 0.02); ind.focus(3.5, 0.0008); });
  // 7. but my grandma never talks (armchair, knitting, calm)
  shot(S0(7), ind, (t) => { const u = t - S0(7); place(gran, 80, -0.95, 0.25, 0.08); gran.pose({ t, sit: 1, blink: autoBlink(t, 8), ...exprAt(u, [[0, 'neutral'], [D(7) * 0.6, 'smile']]), arms: { L: [-1.1 + 0.08 * Math.sin(t * 8), 0.35], Lw: 1, R: [-1.1 - 0.08 * Math.sin(t * 8), -0.35], Rw: 1 } });
    close(ind, gran, t, S0(7), S1(7) + 0.3, 3.4, 2.8, 0.1, 0.2); items(gran); });
  // 8. she taught me sign language instead (both signing)
  shot(S0(8), ind, (t) => { const u = t - S0(8); place(gran, 80, -0.95, 0.6, 0.08); gran.pose({ t, sit: 1, blink: autoBlink(t, 8), ...exprAt(u, [[0, 'smile'], [D(8) * 0.5, 'happy']]), ...signing(t, 0.8) });
    place(hero, 81.8, 0.6, -2.2); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'determined'], [D(8) * 0.6, 'happy']]), ...signing(t + 1.3, 1.1) });
    camLerp(ind, t, S0(8), S1(8) + 0.3, V(80.6, 2.0, 6.8), V(80.8, 1.9, 5.8), V(80.9, 1.3, -0.2), V(80.9, 1.3, -0.2), 0.02); ind.focus(4.5, 0.0008); items(gran, hero); });
  // 9. one Saturday, our street had a giant block party (wide, crowd at tables, banner)
  shot(S0(9), day, (t) => { const u = t - S0(9); party(t, u, true); camLerp(day, t, S0(9), S1(9) + 0.3, V(-3.0, 6.0, -12), V(-3.4, 4.4, -16), V(-4, 1.6, TZ), V(-4, 1.8, TZ - 1), 0.03); });
  // 10. pie contest, everybody cheered and screamed
  shot(S0(10), day, (t) => { const u = t - S0(10); [CROWD[0], CROWD[1], CROWD[3]].forEach((c, i) => { place(c, -6.2 + i * 1.4, TZ + 2.6 + (i % 2) * 0.8, 0.15 * (1 - i)); c.pose({ t, blink: autoBlink(t, i + 3), talk: 1, ...exprAt(u, [[0, 'excited'], [0.6 + 0.2 * i, 'laugh']]), ...mixPose(gesture(i === 1 ? 'clap' : 'cheer', t, S0(10) + 0.15 * i, D(10))) }); });
    camLerp(day, t, S0(10), S1(10) + 0.3, V(-4.6, 1.8, TZ + 10), V(-4.8, 1.7, TZ + 9), V(-4.8, 1.5, TZ + 2.8), V(-4.8, 1.5, TZ + 2.8), 0.04); items(CROWD[0], CROWD[1], CROWD[3]); });
  // 11. by sunset nobody had a single word left (sunset tint, empty "0" bubbles)
  shot(S0(11), day, (t) => { const u = t - S0(11); sunset = seg(t, S0(11), MID(11, 0.5)); party(t, u, false, true); bubbles = [CROWD[0], CROWD[1], CROWD[2], CROWD[3], KIDS[0]].map((c, i) => [c, S0(11) + 0.4 + 0.15 * i]);
    camLerp(day, t, S0(11), S1(11) + 0.3, V(-1.0, 2.6, TZ + 7.5), V(-1.6, 2.4, TZ + 6.5), V(-4, 1.4, TZ), V(-4, 1.4, TZ), 0.03); });
  // 12. and that's when the ice cream truck started rolling down the hill
  shot(S0(12), day, (t) => { sunset = 1; const r = BEATS.roll, z = -70 + 0.6 * Math.max(0, t - r) ** 2; truckAt(z); camLerp(day, t, S0(12), S1(12) + 0.3, V(-1.6, 0.5, -62), V(-1.4, 0.6, -63), V(-4, 1.2, -70), V(-4, 1.6, z), 0.02); });
  // 13. no driver, no brakes, straight toward the picnic tables
  shot(S0(13), day, (t) => { sunset = 1; const z = lerp(-62, -44, seg(t, S0(13), S1(13) + 0.3)); truckAt(z);
    if (t < MID(13, 0.4)) shoot(day, V(-1.4, 2.6, z + 3.2), V(-4, 2.0, z + 2.0), t, 0.04); else { party(t, t - S0(13), false, true); shoot(day, V(-4.6, 1.3, TZ + 6), V(-4, 1.6, z), t, 0.05); } });
  // 14. I saw it first. I opened my mouth, and nothing came out
  shot(S0(14), day, (t) => { sunset = 1; const tm = BEATS.mute[1]; place(hero, -3.2, TZ + 4.2, Math.PI); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(14), 'surprised'], [MID(14, 0.3), 'shock'], [tm + 0.4, 'terrified']]), talk: t > MID(14, 0.45) && t < tm + 0.8 ? 0.5 : 0, ...mixPose(gesture('point', t, S0(14) + 0.3, D(14) * 0.4)) });
    words(0, t > tm ? 1 + Math.sin(t * 20) * 0.3 : 1); truckAt(-40); close(day, hero, t, S0(14), S1(14) + 0.3, 2.8, 2.2, 0.45, 0.15); items(hero); });
  // 15. everyone was eating pie, with their backs turned (from behind, truck far behind)
  shot(S0(15), day, (t) => { sunset = 1; party(t, t - S0(15), false, true); truckAt(lerp(-44, -40, seg(t, S0(15), S1(15))));
    camLerp(day, t, S0(15), S1(15) + 0.3, V(1.0, 3.2, TZ + 3.0), V(0.8, 3.0, TZ + 2.4), V(-4, 1.2, TZ - 8), V(-4, 1.3, TZ - 9), 0.03); });
  // 16. so I looked for the only person who still had all ten words (hero looks around)
  shot(S0(16), day, (t) => { sunset = 1; const u = t - S0(16); place(hero, -0.8, TZ + 3.4, Math.PI / 2); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'worried'], [D(16) * 0.75, 'determined']]), ...mixPose(gesture('lookAround', t, S0(16) + 0.1, D(16) * 0.7)) });
    close(day, hero, t, S0(16), S1(16) + 0.3, 3.0, 2.5, 0.6, 0.2); items(hero); });
  // 17. Grandma. I signed as fast as I could. Truck! Tell them!
  shot(S0(17), day, (t) => { sunset = 1; const u = t - S0(17); grandmaSit(t, u, 'neutral', 'surprised'); place(hero, GX - 2.6, GZ + 0.4, Math.PI / 2 - 0.1); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'scared'], [D(17) * 0.5, 'nervous']]), ...signing(t, 1.8) });
    if (u < D(17) * 0.3) close(day, gran, t, S0(17), S0(17) + D(17) * 0.3, 3.2, 2.8, 0.2, 0.2); else camLerp(day, t, S0(17) + D(17) * 0.3, S1(17) + 0.3, V(GX - 1.3, 1.6, GZ + 9.5), V(GX - 1.3, 1.5, GZ + 8.5), V(GX - 1.3, 1.2, GZ), V(GX - 1.3, 1.2, GZ), 0.04); items(gran, hero); });
  // 18. she stood up, took a deep breath... and yelled (stand, breathe in, lean back)
  shot(S0(18), day, (t) => { sunset = 1; const u = t - S0(18), st = seg(t, S0(18), S0(18) + 0.8), br = seg(t, MID(18, 0.35), MID(18, 0.6)); place(gran, GX - 0.2 * st, GZ, -Math.PI / 2, 0.08 * (1 - st)); gran.pose({ t, sit: 1 - st, blink: autoBlink(t, 8), ...exprAt(u, [[0, 'surprised'], [0.8, 'determined'], [D(18) * 0.8, 'furious']]), lean: -0.25 * br, nod: -0.15 * br, ...mixPose(gesture('armsOut', t, MID(18, 0.35), D(18))) });
    close(day, gran, t, S0(18), S1(18) + 0.3, 4.0, 2.6, 0.05, 0.3 - 0.3 * br, 0.02); items(gran); });
  // 19. EVERYBODY, MOVE! TRUCK! NOW! (extreme close, shake, shockwaves)
  shot(S0(19), day, (t) => { sunset = 1; place(gran, GX - 0.2, GZ, -Math.PI / 2); gran.pose({ t, blink: 0, talk: 1, ...exprAt(t, [[S0(19), 'furious']]), lean: 0.15, ...mixPose(gesture('point', t, S0(19), D(19))) }); yellA = 1;
    close(day, gran, t, S0(19), S1(19) + 0.3, 2.2, 1.7, 0.1, 0.05, 0.12); items(gran); });
  // 20. the whole street jumped out of the way (crowd leaps sideways, the truck rolls through the gap)
  shot(S0(20), day, (t) => { sunset = 1; const u = t - S0(20), j = seg(t, S0(20), S0(20) + 0.6); truckAt(lerp(-44, -24, seg(t, S0(20), S1(20) + 0.3)));
    [CROWD[0], CROWD[2], KIDS[0]].forEach((c, i) => { place(c, -7.0 - 0.5 * j, TZ + 0.5 + i * 1.6, Math.PI / 2); c.pose({ t, blink: autoBlink(t, i), ...exprAt(u, [[0, 'terrified']]), ...mixPose(gesture('jump', t, S0(20) + 0.05 * i, 0.8), gesture('panic', t, S0(20) + 0.6, D(20))) }); });
    [CROWD[1], CROWD[3], KIDS[1]].forEach((c, i) => { place(c, -1.0 + 0.6 * j, TZ + 0.5 + i * 1.6, -Math.PI / 2); c.pose({ t, blink: autoBlink(t, i + 4), ...exprAt(u, [[0, 'shock']]), ...mixPose(gesture('jump', t, S0(20) + 0.08 * i, 0.8), gesture('flinch', t, S0(20) + 0.6, D(20))) }); });
    camLerp(day, t, S0(20), S1(20) + 0.3, V(-4, 2.4, TZ + 9), V(-4, 2.8, TZ + 10), V(-4, 1.3, TZ - 2), V(-4, 1.5, TZ - 3), 0.05); });
  // 21. the truck rolled right into the bouncy castle, and bounced back up the hill
  shot(S0(21), day, (t) => { sunset = 1; const tb = BEATS.boing, sq = Math.exp(-3 * Math.max(0, t - tb)) * Math.sin(Math.max(0, t - tb) * 14) * (t > tb ? 1 : 0);
    let z, y = 0, p = 0; if (t < tb) z = lerp(-28, CZ - 4.6, seg(t, S0(21), tb) ** 0.7); else { const v = t - tb; z = CZ - 4.6 - 9 * v; y = Math.max(0, 6 * v - 4.5 * v * v); p = -0.25 * Math.sin(Math.min(v, 1.3) * 2.4); }
    truckAt(z, y, p); castle.scale.set(1 + 0.15 * sq, 1 - 0.3 * sq, 1 - 0.2 * sq);
    if (t < MID(21, 0.75)) shoot(day, V(2.5, 3.5, CZ + 9), V(-4, 1.6, CZ - 4), t, 0.05); else shoot(day, V(0.5, 4, CZ + 2), V(-4, 3, z), t, 0.04); });
  // 22. grandma sat back down, picked up her pie, and signed: totally worth it
  shot(S0(22), day, (t) => { sunset = 1; const u = t - S0(22); grandmaSit(t, u, 'proud', 'happy'); handAt(gran, pieHand, 0.5, 0.3, -0.85);
    if (u > D(22) * 0.55) gran.pose({ t, sit: 1, blink: autoBlink(t, 8), ...exprAt(u, [[0, 'proud'], [D(22) * 0.6, 'happy']]), ...signing(t, 0.7) });
    close(day, gran, t, S0(22), S1(22) + 0.3, 3.2, 2.7, 0.3, 0.2); items(gran); });
  // 23. the whole town is learning sign language, and it's never quiet again
  shot(S0(23), day, (t) => { sunset = 0; const u = t - S0(23); [CROWD[0], CROWD[1], CROWD[2], CROWD[3]].forEach((c, i) => { place(c, 1.1 + (i % 2) * 1.6, 2 - i * 3.0, -0.25 + (i % 2 ? -0.5 : 0.4)); c.pose({ t, blink: autoBlink(t, i + 2), ...exprAt(u, [[0, 'happy'], [0.8 + 0.3 * i, i % 2 ? 'laugh' : 'excited']]), ...signing(t + i, 1 + 0.2 * i) }); });
    camLerp(day, t, S0(23), S1(23) + 0.3, V(-0.5, 2.1, 10), V(-0.3, 2.0, 9), V(1.9, 1.4, -2.5), V(1.9, 1.4, -3.0), 0.03); items(...CROWD); });
  // 24. so tell me... (back to the opening frame: hero on the sidewalk, HUD full again)
  shot(S0(24), day, (t) => { sunset = 0; const u = t - S0(24); place(hero, 1.8, 4, 0.3); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), talk: u < D(24) ? 0.8 : 0, ...exprAt(u, [[0, 'smug'], [D(24) * 0.6, 'happy']]), ...mixPose(gesture('point', t, S0(24) + 0.6, D(24))) });
    words(10); camLerp(day, t, S0(24), DURATION, V(3.1, 1.9, 6.4), V(3.6, 2.1, 7.6), V(2.0, 1.35, 4.2), V(2.0, 1.4, 4.0), 0.02); items(hero); });
  SH.sort((a, b) => a[0] - b[0]);

  // party crowd: people on the benches facing +z (backs to the truck), eating; kids at the tables
  function party(t, u, cheer = false, eat = false) {
    const seats = [[-7.2, 0], [-5.2, 1], [-2.8, 2], [-0.8, 3]];
    seats.forEach(([x, i]) => { const c = CROWD[i]; place(c, x, TZ - 0.95 + 0.0, 0, 0); c.pose({ t, sit: 1, blink: autoBlink(t, i + 2), idle: i + 1, ...exprAt(u, [[0, cheer ? 'happy' : 'neutral'], [0.6 + 0.2 * i, cheer ? 'laugh' : 'smile']]), ...(eat ? eating(t, i) : cheer ? mixPose(gesture('clap', t, t - u + 0.2 * i, 5)) : {}) }); });
    KIDS.forEach((k, i) => { place(k, -6.2 + 4.4 * i, TZ + 1.0, Math.PI, 0); k.pose({ t, sit: 1, blink: autoBlink(t, i + 7), idle: i + 5, ...exprAt(u, [[0, 'happy']]), ...(eat ? eating(t, i + 2) : {}) }); });
    items(...CROWD, ...KIDS);
  }
  function grandmaSit(t, u, e0, e1) { place(gran, GX, GZ, -Math.PI / 2, 0.08); gran.pose({ t, sit: 1, blink: autoBlink(t, 8), ...exprAt(u, [[0, e0], [0.7, e1]]) }); }

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); }); [truck, pieHand, ...water].forEach((o) => { o.visible = false; }); castle.scale.setScalar(1);
    curItems = []; sparks = []; hud = null; bubbles = []; notes = null; yellA = 0; sunset = 0; };
  const drawHUD = (ctx, n, k) => { const y = H * 0.115, w = W * 0.62, h = W * 0.12; ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k); ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
    ctx.font = `900 ${h * 0.3}px Nunito`; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WORDS LEFT', 0, -h * 0.2);
    for (let i = 0; i < 10; i++) { ctx.fillStyle = i < n ? '#FFB547' : 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(-w * 0.36 + i * w * 0.08, h * 0.2, h * 0.11, 0, 7); ctx.fill(); }
    if (n === 0) { ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = h * 0.08; ctx.beginPath(); ctx.moveTo(w * 0.42 - h * 0.12, h * 0.08); ctx.lineTo(w * 0.42 + h * 0.08, h * 0.32); ctx.moveTo(w * 0.42 + h * 0.08, h * 0.08); ctx.lineTo(w * 0.42 - h * 0.12, h * 0.32); ctx.stroke(); }
    ctx.restore(); };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      if (curStage === day) { town.update(t); day.grade({ tint: sunset > 0 ? '#' + new THREE.Color('#ffffff').lerp(new THREE.Color('#ffe6cc'), sunset).getHexString() : '#ffffff' }); }
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      if (hud) drawHUD(ctx, hud.n, hud.k);
      for (const [c, t0] of bubbles) { const q = proj(c, 0.9); if (!q || t < t0) continue; const k = backOut(clamp((t - t0) / 0.3)), r = W * 0.055 * k; ctx.save(); ctx.translate(q[0], q[1]); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0b0f'; ctx.lineWidth = W * 0.006; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.2, r, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e63946'; ctx.font = `900 ${r * 1.1}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('0', 0, r * 0.06); ctx.restore(); }
      if (notes) { const q = proj(notes, 0.2); if (q) for (let k = 0; k < 4; k++) { const u = (t * 0.8 + k * 0.25) % 1; ctx.save(); ctx.globalAlpha = 1 - u; ctx.fillStyle = k % 2 ? '#FFB547' : '#4FD6E8'; ctx.font = `900 ${W * 0.08}px Nunito`; ctx.fillText(k % 2 ? '♪' : '♫', q[0] + W * (0.08 + 0.05 * Math.sin(k * 2 + u * 4)) * (k % 2 ? 1 : -1), q[1] - u * H * 0.12); ctx.restore(); } }
      if (yellA > 0) { const q = curItems[0] ? proj(curItems[0].char, -0.3) : [W / 2, H * 0.4]; if (q) for (let k = 0; k < 3; k++) { const u = (t * 2.2 + k / 3) % 1; ctx.save(); ctx.globalAlpha = 0.7 * (1 - u); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = W * 0.012; ctx.beginPath(); ctx.arc(q[0], q[1], W * (0.1 + 0.5 * u), 0, 7); ctx.stroke(); ctx.restore(); } }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['ten', 'words', 'eleventh', 'nothing', 'midnight', 'yells', 'breakfast', 'sing', 'counts', 'grandma', 'thirty', 'sign', 'hands', 'party', 'pie', 'single', 'truck', 'driver', 'brakes', 'mouth', 'backs', 'signed', 'yelled', 'move', 'now', 'jumped', 'bouncy', 'bounced', 'worth', 'quiet'] });
      if (t > S1(24) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(24) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
