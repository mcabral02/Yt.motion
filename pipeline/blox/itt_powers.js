// In This Town ep.24 "everybody gets a superpower at 12... except me" (I turn powers OFF): complete one-part story. Roblox style kit v7 (template: itt_hair.js).
import { THREE, makeStage, makeChar, buildTown, room, car, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, rng, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './powers_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments shared with sound.py (keep the same formulas there)
export const BEATS = { lift: MID(1, 0.25), fly: MID(1, 0.75), zoom: MID(2, 0.35), stretch: MID(3, 0.4), nothing: MID(5, 0.7), hop: MID(6, 0.15), land: MID(6, 0.15) + 0.7,
  freezeCan: MID(7, 0.6), drop: MID(9, 0.6), sneeze: MID(12, 0.75), burst: S0(13) + 0.2, dadIce: MID(15, 0.25), momIce: MID(15, 0.8), touch: MID(18, 0.85), melt: S0(19) + 0.3, off: MID(20, 0.75), splat: MID(22, 0.85) };

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30 });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  const town = buildTown(day.scene, { clear: [-100, 20] });
  const DS = day.scene, IS = ind.scene, HX = 1.9;
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); };
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  const UP = V(0, 1, 0);
  const iceMat = new THREE.MeshStandardMaterial({ color: '#cdeeff', transparent: true, opacity: 0.62, roughness: 0.12, metalness: 0.05, emissive: '#7fd3ff', emissiveIntensity: 0.18 });
  const icePool = (sc, n) => [...Array(n)].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), iceMat); m.castShadow = true; m.visible = false; sc.add(m); return m; });
  const iceD = icePool(DS, 26), iceI = icePool(IS, 4);
  const stick = (m, p0, p1, w, d) => { const dir = p1.clone().sub(p0), L = Math.max(0.001, dir.length()); m.visible = true; m.position.copy(p0).add(p1).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, dir.normalize()); m.scale.set(w, L, d); };

  // ---------- backyard (day, x=-50, z=25): fence, house back wall, bushes ----------
  const BX = -50, BZ = 25;
  DS.add(at(rbox(14, 0.04, 12, '#5fae4b', 0.01, { cast: false }), BX, 0.03, BZ));
  DS.add(at(rbox(14, 5, 0.4, '#c9b79c', 0.04), BX, 2.5, BZ - 6)); for (const x of [-4, 3]) DS.add(at(rbox(1.6, 1.4, 0.1, '#a9dcff', 0.02, { emissive: '#6fc3ff', ei: 0.2 }), BX + x, 2.6, BZ - 5.75));
  DS.add(at(rbox(1.2, 2.4, 0.1, '#3d5a80', 0.03), BX - 0.4, 1.2, BZ - 5.75)); logoOn(DS, BX + 5.2, 2.8, BZ - 5.72, 0.9);
  for (let x = -7; x <= 7; x += 0.5) DS.add(at(rbox(0.1, 1.2, 0.3, '#f4f1ea', 0.03), BX + x, 0.6, BZ + 6));
  const BUSH = []; for (const [x, z] of [[4.2, -3.6], [-5.5, -3.8], [5.6, 2]]) { const g = new THREE.Group(); g.position.set(BX + x, 0, BZ + z); [[0, 0.6, 0, 1.6, 1.2, 1.4], [0.9, 0.45, 0.2, 1.1, 0.9, 1.0], [-0.85, 0.45, -0.1, 1.1, 0.9, 1.0]].forEach(([a, b, c, w, h, d], i) => g.add(at(rbox(w, h, d, PAL.leaf[i % 3], 0.2), a, b, c))); DS.add(g); BUSH.push(g); }
  const cake12 = new THREE.Group(); cake12.add(at(rbox(1.6, 0.8, 0.9, '#f4f1ea', 0.04), 0, 0.4, 0)); cake12.add(at(cyl(0.4, 0.42, 0.35, '#ffffff'), 0, 0.98, 0)); cake12.add(at(cyl(0.38, 0.4, 0.06, '#ff8fb1'), 0, 1.17, 0));
  const balloon = (x, c) => { cake12.add(at(ball(0.3, c, { coat: 1, rough: 0.2 }), x, 2.6, -0.2)); cake12.add(at(rbox(0.02, 1.5, 0.02, '#f4f4f4', 0.01), x, 1.7, -0.2)); }; balloon(-0.6, '#e63946'); balloon(0.6, '#4FD6E8');
  { const s = sign('HAPPY 12TH', '#FFB547', '#0E1630', 1.5, 0.35, 0.6); s.position.set(0, 0.45, 0.46); cake12.add(s); } cake12.position.set(BX + 2.6, 0, BZ - 1.5); DS.add(cake12);

  // ---------- school hallway (ind, x=40): lockers, water fountain ----------
  room(IS, { w: 12, d: 10, wall: '#cfe3e8', floor: '#d9d4c8' }).group.position.x = 40; light(IS, 40);
  for (let k = 0; k < 9; k++) { IS.add(at(rbox(0.9, 2.6, 0.6, ['#3a86ff', '#2f6bd1'][k % 2], 0.04), 36.2 + k * 0.95, 1.3, -4.6)); IS.add(at(rbox(0.3, 0.06, 0.02, '#1d2340', 0.01), 36.2 + k * 0.95, 2.2, -4.29)); }
  { const s = sign('SCHOOL', '#0E1630', '#FFB547', 3.0, 0.6, 0.6); s.position.set(40, 3.6, -4.88); IS.add(s); } logoOn(IS, 44.6, 3.6, -4.85, 0.8);
  const can = cyl(0.12, 0.12, 0.34, '#e63946'); IS.add(can);

  // ---------- kitchen (ind, x=-80): table, chairs, sandwich ----------
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.8, wall: '#f0e2c4', floor: '#8a5a33' }).group.position.x = -80; light(IS, -80);
  IS.add(at(rbox(3.4, 0.15, 1.6, '#b9793d', 0.04), -80, 1.25, -1.0)); for (const [x, z] of [[-1.5, -0.3], [1.5, -0.3], [-1.5, -1.7], [1.5, -1.7]]) IS.add(at(rbox(0.15, 1.2, 0.15, '#8a5a33', 0.03), -80 + x, 0.6, -1.0 + z + 0.0));
  for (const x of [-80.7, -79.3]) { IS.add(at(rbox(0.9, 0.12, 0.9, '#7a5232', 0.03), x, 0.75, 0.4)); IS.add(at(rbox(0.9, 1.1, 0.12, '#7a5232', 0.03), x, 1.3, 0.86)); }
  logoOn(IS, -83.5, 3.0, -4.85, 0.9);
  const sandwich = new THREE.Group(); sandwich.add(at(rbox(0.5, 0.08, 0.4, '#e3b46a', 0.03), 0, 0, 0)); sandwich.add(at(rbox(0.52, 0.06, 0.42, '#7bc043', 0.02), 0, 0.06, 0)); sandwich.add(at(rbox(0.5, 0.08, 0.4, '#e3b46a', 0.03), 0, 0.12, 0)); IS.add(sandwich);

  // ---------- party room (ind, x=0): cake table ----------
  room(IS, { w: 12, d: 10, wall: '#f6d4e0', floor: '#a7713f' }); light(IS, 0);
  IS.add(at(rbox(3.0, 0.15, 1.4, '#f4f1ea', 0.04), 0, 1.25, -1.5)); for (const x of [-1.3, 1.3]) IS.add(at(rbox(0.15, 1.2, 1.2, '#d8cbb4', 0.03), x, 0.6, -1.5));
  const bigCake = new THREE.Group(); bigCake.add(at(cyl(0.75, 0.78, 0.5, '#ffffff'), 0, 0.25, 0)); bigCake.add(at(cyl(0.55, 0.58, 0.4, '#ff8fb1'), 0, 0.7, 0)); for (let k = 0; k < 5; k++) bigCake.add(at(cyl(0.03, 0.03, 0.25, '#FFB547'), -0.3 + k * 0.15, 1.0, 0)); bigCake.position.set(0, 1.33, -1.5); IS.add(bigCake);
  const splat = new THREE.Group(); const sr = rng(5); for (let k = 0; k < 14; k++) splat.add(at(ball(0.08 + sr() * 0.1, k % 2 ? '#ffffff' : '#ff8fb1'), (sr() - 0.5) * 2.4, 1.4 + sr() * 0.3, -1.5 + (sr() - 0.5) * 1.2)); IS.add(splat);
  { const s = sign('PARTY!', '#9b5de5', '#ffffff', 2.4, 0.6, 0.6); s.position.set(-3.0, 3.6, -4.88); IS.add(s); } logoOn(IS, 3.0, 3.4, -4.85, 0.9);
  for (const [x, c] of [[-4.5, '#e63946'], [-3.8, '#FFB547'], [4.2, '#4FD6E8'], [4.9, '#7bc043']]) { IS.add(at(ball(0.32, c, { coat: 1, rough: 0.2 }), x, 4.4, -4.4)); }

  // ---------- winter fair (day, x=-60, z=-22): snow, fountain, tents, parked cars ----------
  const FX = -60, FZ = -22;
  DS.add(at(rbox(36, 0.05, 34, '#eef3f8', 0.02, { cast: false, rough: 0.9, coat: 0 }), FX, 0.03, FZ + 4));
  const fount = new THREE.Group(); fount.add(at(cyl(2.2, 2.4, 0.7, '#c9ccd4'), 0, 0.35, 0)); fount.add(at(cyl(1.95, 1.95, 0.1, '#5fb8e8', { emissive: '#3a86ff', ei: 0.2 }), 0, 0.66, 0)); fount.add(at(cyl(0.3, 0.4, 1.6, '#c9ccd4'), 0, 1.3, 0)); fount.add(at(cyl(0.9, 0.9, 0.2, '#c9ccd4'), 0, 2.1, 0));
  fount.position.set(FX - 5, 0, FZ - 2); DS.add(fount);
  const water = []; for (let k = 0; k < 8; k++) { const m = ball(0.12, '#7fd3ff', { emissive: '#7fd3ff', ei: 0.4, cast: false }); m.userData.m = m.material; DS.add(m); water.push(m); }
  for (const [x, z, c] of [[FX - 12, FZ + 8, '#e63946'], [FX + 11, FZ + 6, '#3a86ff'], [FX - 9, FZ - 8, '#ffb703'], [FX + 9, FZ - 8, '#7bc043']]) { DS.add(at(rbox(4, 2.4, 4, '#f4f1ea', 0.06), x, 1.2, z)); const cn = new THREE.Mesh(new THREE.ConeGeometry(3.2, 2.2, 4), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })); cn.rotation.y = Math.PI / 4; cn.position.set(x, 3.5, z); cn.castShadow = true; DS.add(cn); }
  { const fs = sign('WINTER FAIR', '#0E1630', '#4FD6E8', 4.2, 1.0, 0.55); fs.position.set(FX + 11, 2.0, FZ + 8.02); DS.add(fs); } logoOn(DS, FX - 12, 2.0, FZ + 10.03, 1.2);
  const FCARS = ['#e63946', '#f4f4f4'].map((c, i) => { const k = car(c); k.position.set(FX + 6 + i * 3.4, 0.02, FZ - 5); k.rotation.y = 0.1; DS.add(k); return k; });
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.06, 40), iceMat); ground.visible = false; DS.add(ground);
  const BRX = FX + 1, BRZ = FZ + 1;   // where Brad stands
  const SIS = V(FX + 1, 0, FZ + 9.5); // where the sister stands (toward the camera side)

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#3a2618', hair2: '#5a3a22', style: 'blkSwoop', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const dad = makeChar({ name: 'dad', skin: PAL.skins[1], hair: '#2b1d14', style: 'blkBuzz', shirt: '#b23a2f', top: 'jacket', inner: '#f4f1ea', face: 'blkSharp', stubble: true, pants: '#3a3d44' });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#7a3d1d', hair2: '#9a5a2d', style: 'blkLong', shirt: '#9b5de5', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const sis = makeChar({ name: 'sis', height: 0.68, skin: PAL.skins[1], hair: '#3a2618', style: 'blkBob', shirt: '#ffb703', face: 'blkWide', lash: true, pants: '#3557c9' });
  const brad = makeChar({ name: 'brad', height: 0.9, skin: PAL.skins[0], hair: '#e0c068', hair2: '#c9a046', style: 'blkSpikes', shirt: '#4FD6E8', top: 'jacket', inner: '#ffffff', face: 'blkSmug', pants: '#1d2340' });
  const mail = makeChar({ name: 'mail', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#3d5a80', face: 'blkTired', hat: 'cap', hatColor: '#2b3f7a', moustache: true, pants: '#2b3f7a', backpack: '#8a6a4a' });
  const KIDS = [
    makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide' }),
    makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkLong', shirt: '#ff8fb1', face: 'blkSoft', lash: true }),
    makeChar({ name: 'k3', height: 0.85, skin: PAL.skins[5], hair: '#7a3d1d', style: 'blkMessy', shirt: '#e63946', face: 'blkSharp', hat: 'beanie', hatColor: '#3a86ff' }),
  ];
  const ALL = [hero, dad, mom, sis, brad, mail, ...KIDS];
  const liftCar = car('#3a86ff', 0.62); DS.add(liftCar);
  const mbox = new THREE.Group(); mbox.add(at(rbox(0.16, 1.2, 0.16, '#f4f4f4', 0.04), 0, 0.6, 0)); mbox.add(at(rbox(0.44, 0.44, 0.85, '#8f3a3a', 0.18), 0, 1.38, 0)); DS.add(mbox);
  const longArm = [rbox(1, 1, 1, PAL.skins[4], 0.05), rbox(1, 1, 1, '#3d5a80', 0.05)]; longArm.forEach((m) => DS.add(m));
  const letter = rbox(0.4, 0.04, 0.28, '#f4f1ea', 0.01); DS.add(letter);
  const packs = [rbox(0.55, 0.65, 0.3, '#c98a2b', 0.12), rbox(0.55, 0.65, 0.3, '#2a9d8f', 0.12)]; packs.forEach((m) => DS.add(m));

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.root.scale.setScalar(s); };
  let curStage = ind, curItems = [], sparks = [], label = null, flashA = 0, flashC = '255,236,190', streaks = 0;
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, ly, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char ? c : { name: c.name, char: c })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const sparkAt = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  const headSpark = (c, t, t0) => sparkAt({ getWorldPosition: (v) => v.copy(headP(c)).add(V(0, 0.3, 0)) }, t, t0);
  const flash = (t, t0, c = '255,236,190', a = 0.6) => { if (t > t0 && t < t0 + 0.35) { flashA = (1 - (t - t0) / 0.35) * a; flashC = c; } };
  let icePi = 0; const ice = (P, x, y, z, w, h, d, ry = 0) => { const m = P[icePi++]; if (!m) return; m.visible = true; m.position.set(x, y + h / 2, z); m.scale.set(Math.max(0.001, w), Math.max(0.001, h), Math.max(0.001, d)); m.rotation.set(0, ry, 0); };
  const encase = (P, c, k) => { const p = c.root.position; ice(P, p.x, p.y, p.z, 1.3 * k + 0.001, (c.height + 0.3) * k + 0.001, 1.1 * k + 0.001, 0.2); };
  const flyPose = (c, t, e, seed = 4, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), lean: 0.35, arms: { L: [-2.9, 0.15], R: [-2.9, -0.15] }, ...extra });

  // 0. hook: the hero on his street, the town's powers flash past behind him (loops with the last shot)
  const hook = (t, a, b, back) => { place(hero, HX, 3, Math.PI + 0.6); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(t, [[a, 'neutral'], [a + 0.9, 'suspicious']]), ...mixPose(gesture('lookAround', t, a + 0.3, 1.4)) });
    const u = t - a; place(mom, lerp(-5, 6, clamp(u / 2.2)), -6, Math.PI / 2, 5.0); flyPose(mom, t, [[a, 'happy']]);
    const p0 = V(HX - 1.6, 1.5, 1.0), p1 = V(HX - 1.3, 1.45, 1.4), l = V(HX, 1.55, 3); if (back) camLerp(day, t, a, b, p1, p0, l, l, 0.02); else camLerp(day, t, a, b, p0, p1, l, l, 0.02); items(hero, { name: 'mom', char: mom, air: true }); label = 'POWERS AT 12'; };
  shot(0, day, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. my dad can lift a car with one hand; my mom can fly
  shot(S0(1), day, (t) => { const u = t - S0(1), tl = BEATS.lift, tf = MID(1, 0.55);
    if (t < tf) { const k = seg(t, tl - 0.3, tl + 0.4); place(dad, HX + 0.4, -10, 0.45); dad.pose({ t, blink: autoBlink(t, 2), ...exprAt(t, [[S0(1), 'determined'], [tl + 0.4, 'proud']]), arms: { R: [lerp(-0.4, -2.95, k), -0.05], L: [0.05, 0.1] } });
      const hp = headP(dad); liftCar.visible = true; liftCar.position.set(hp.x - 0.3, lerp(0.02, hp.y + 0.95, k), hp.z - 0.9); liftCar.rotation.set(0, 0.6, 0.05 * Math.sin(t * 5));
      camLerp(day, t, S0(1), tf, V(HX - 2.0, 1.6, -1.6), V(HX - 1.8, 1.5, -2.6), V(HX + 0.2, 2.4, -10), V(HX + 0.2, 2.6, -10), 0.02); items(dad); }
    else { const k = seg(t, tf, S1(1)); place(mom, HX - 1, -8 + k * 2, 0.2, lerp(0.0, 3.4, seg(t, tf, BEATS.fly + 0.3))); flyPose(mom, t, [[tf, 'smile'], [BEATS.fly, 'happy']], 4, mixPose(gesture('wave', t, BEATS.fly + 0.2, 0.9)));
      camLerp(day, t, tf, S1(1) + 0.3, V(HX - 2.6, 1.6, 1.0), V(HX - 3.0, 1.8, 2.0), V(HX - 1, 2.0, -7.5), V(HX - 1, 4.4, -6.5), 0.03); items({ name: 'mom', char: mom, air: true }); } });
  // 2. my little sister runs so fast, she is never late for anything (zips past, dust)
  shot(S0(2), day, (t) => { const tz = BEATS.zoom, k = clamp((t - tz + 0.4) / 0.8), z = lerp(-24, 0, k), dd = (z + 24); place(sis, HX, z, 0); sis.pose({ t, dist: dd * 0.5, gait: k > 0 && k < 1 ? 1 : 0, lean: 0.25, blink: autoBlink(t, 5), ...exprAt(t, [[S0(2), 'excited']]) });
    streaks = k > 0 && k < 1 ? 1 : 0; if (k >= 1) { place(sis, HX, 0, 0.3); sis.pose({ t, blink: autoBlink(t, 5), ...exprAt(t, [[S0(2), 'proud']]), ...mixPose(gesture('proud', t, tz + 0.5, 1)) }); }
    camLerp(day, t, S0(2), S1(2) + 0.3, V(HX - 1.6, 0.9, 5.4), V(HX - 1.4, 0.9, 5.0), V(HX, 0.8, -6), V(HX, 0.8, 0), 0.04); items(sis); });
  // 3. even the mailman can stretch his arms all the way down the street
  shot(S0(3), day, (t) => { const ts = BEATS.stretch, k = seg(t, ts - 0.3, ts + 0.8); place(mail, HX - 0.2, 0, Math.PI + 0.35); mail.pose({ t, blink: autoBlink(t, 6), ...exprAt(t, [[S0(3), 'neutral'], [ts, 'smug']]), arms: { R: [-1.55, -0.05] } });
    mbox.visible = true; mbox.position.set(HX + 1.9, 0, -16); const hp = headP(mail), sh = hp.clone().add(V(-0.42, -0.75, -0.2)), tgt = V(HX + 1.9, 1.75, -15.4), end = sh.clone().lerp(tgt, k);
    stick(longArm[1], sh, sh.clone().lerp(end, 0.04), 0.42, 0.42); stick(longArm[0], sh.clone().lerp(end, 0.04), end, 0.34, 0.34); letter.visible = true; letter.position.copy(end).add(V(0, 0.08, 0.1));
    camLerp(day, t, S0(3), S1(3) + 0.3, V(HX - 2.0, 2.5, 4.8), V(HX - 2.2, 2.9, 6.0), V(HX + 0.1, 1.3, -4), V(HX + 0.8, 1.3, -12), 0.02); items(mail); });
  // backyard helpers
  const fam = (t, eD, eM, eS, gD, gM, gS) => { place(dad, BX - 2.6, BZ - 1.0, 0.5); place(mom, BX - 4.5, BZ - 2.0, 0.6); place(sis, BX - 0.9, BZ - 2.6, 0.2);
    dad.pose({ t, blink: autoBlink(t, 2), ...exprAt(t, eD), ...(gD ? mixPose(gD) : { idle: 2 }) }); mom.pose({ t, blink: autoBlink(t, 4), ...exprAt(t, eM), ...(gM ? mixPose(gM) : { idle: 4 }) }); sis.pose({ t, blink: autoBlink(t, 5), ...exprAt(t, eS), ...(gS ? mixPose(gS) : { idle: 5 }) }); };
  const yardHero = (t, e, g, x = BX + 0.2, z = BZ + 2.0, yaw = 0.15) => { place(hero, x, z, yaw); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: 1 }) }); };
  // 4. on my twelfth birthday I stood in the backyard and waited (family watching, cake)
  shot(S0(4), day, (t) => { cake12.visible = true; const u = t - S0(4); yardHero(t, [[S0(4), 'excited'], [MID(4, 0.6), 'determined']], gesture('armsOut', t, MID(4, 0.55), D(4)));
    fam(t, [[S0(4), 'smile']], [[S0(4), 'happy']], [[S0(4), 'excited']], null, gesture('clap', t, S0(4) + 0.3, D(4) * 0.6), null);
    camLerp(day, t, S0(4), S1(4) + 0.3, V(BX - 0.4, 2.4, BZ + 12), V(BX - 0.2, 2.1, BZ + 10.5), V(BX - 1.0, 1.2, BZ), V(BX - 0.8, 1.2, BZ), 0.02); items(hero, dad, mom, sis); });
  // 5. and waited. and nothing happened. (close-up, strained face, then blank)
  shot(S0(5), day, (t) => { cake12.visible = true; yardHero(t, [[S0(5), 'holdin'], [BEATS.nothing, 'blank']], { shake: t < BEATS.nothing ? 0.5 : 0, arms: { L: [-0.25, 1.1], R: [-0.25, -1.1] } });
    close(day, hero, t, S0(5), S1(5) + 0.3, 2.7, 2.2, 0.25, 0.1); items(hero); });
  // 6. not a spark, not a float, nothing at all (jump, falls flat)
  shot(S0(6), day, (t) => { cake12.visible = true; yardHero(t, [[S0(6), 'determined'], [BEATS.land, 'sad']], [gesture('jump', t, BEATS.hop, 0.7), gesture('slump', t, BEATS.land + 0.1, D(6))]);
    fam(t, [[S0(6), 'worried']], [[S0(6), 'worried']], [[S0(6), 'confused']], gesture('shrug', t, BEATS.land, 1.0), null, gesture('think', t, S0(6), D(6)));
    label = t > BEATS.land ? 'POWER: NONE' : null;
    camLerp(day, t, S0(6), S1(6) + 0.3, V(BX - 0.6, 1.7, BZ + 10.5), V(BX - 0.5, 1.5, BZ + 9.5), V(BX - 0.9, 1.1, BZ), V(BX - 0.9, 1.0, BZ), 0.02); items(hero, dad, mom, sis); });
  // 7. Brad, who can freeze anything he touches, called me Mister Normal (school hallway)
  shot(S0(7), ind, (t) => { const u = t - S0(7), tc = BEATS.freezeCan, tn = MID(7, 0.72); place(brad, 39.0, -2.0, 0.45); place(hero, 41.4, -1.4, -0.9);
    brad.pose({ t, blink: autoBlink(t, 7), ...exprAt(t, [[S0(7), 'smug'], [tn, 'laugh']]), talk: t > tn ? 0.8 : 0, ...mixPose(gesture('hold', t, S0(7), tc - S0(7) + 0.3), gesture('point', t, tn, D(7))) });
    hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(7), 'neutral'], [tn + 0.2, 'embarrassed']]), ...mixPose(gesture('slump', t, tn + 0.3, D(7))) });
    if (t < tn) { const hp = headP(brad); can.visible = true; can.position.set(hp.x + 0.25, hp.y - 0.95, hp.z + 0.55); icePi = 0; const k = seg(t, tc, tc + 0.25); if (k > 0) ice(iceI, can.position.x, can.position.y - 0.25, can.position.z, 0.45 * k, 0.5 * k, 0.45 * k); sparkAt(can, t, tc); }
    label = t > tn ? 'MISTER NORMAL' : null;
    if (t < tn) camLerp(ind, t, S0(7), tn, V(39.9, 1.9, 1.4), V(39.7, 1.8, 0.8), V(39.3, 1.4, -2), V(39.3, 1.4, -2), 0.02); else close(ind, brad, t, tn, S1(7) + 0.3, 2.8, 2.4, 0.4, 0.1); ind.focus(3, 0.001); items(brad, hero); });
  // 8. and weird things kept happening around me (hero walks the street, looking around)
  shot(S0(8), day, (t) => { const z = lerp(-6, -3, seg(t, S0(8), S1(8))); place(hero, HX, z, 0); hero.pose({ t, dist: z + 6, gait: 0.8, blink: autoBlink(t, 1), ...exprAt(t, [[S0(8), 'confused'], [MID(8, 0.6), 'worried']]), ...mixPose(gesture('lookAround', t, S0(8), D(8))) });
    camLerp(day, t, S0(8), S1(8) + 0.3, V(HX - 0.6, 1.5, 0.6), V(HX - 0.6, 1.45, 2.4), V(HX, 1.3, -4), V(HX, 1.3, -1.5), 0.03); items(hero); });
  // 9. when I hugged my mom, she dropped out of the sky, right into the bushes
  shot(S0(9), day, (t) => { const td = BEATS.drop, B = BUSH[0].position, hx = B.x - 2.0, k = seg(t, td, td + 0.35);
    place(hero, hx, B.z + 0.2, Math.PI / 2 - 0.2); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(9), 'happy'], [td + 0.1, 'shock']]), ...mixPose(gesture('armsOut', t, S0(9), td - S0(9)), gesture('coverMouth', t, td + 0.2, D(9))) });
    if (t < td) { place(mom, hx + 1.1, B.z + 0.2, -Math.PI / 2 + 0.1, 1.4 + 0.1 * Math.sin(t * 3)); flyPose(mom, t, [[S0(9), 'happy']], 4, { arms: { L: [-1.2, 0.9], R: [-1.2, -0.9] }, lean: 0 }); }
    else { place(mom, lerp(hx + 1.1, B.x, k), B.z, -Math.PI / 2, lerp(1.4, 0.3, k)); mom.root.rotation.z = -0.6 * k; mom.pose({ t, blink: 0, ...exprAt(t, [[td, 'shock'], [td + 0.5, 'confused']]), arms: { L: [-2.6, 0.4], R: [-2.6, -0.4] } }); }
    flash(t, td, '255,255,255', 0.3);
    camLerp(day, t, S0(9), S1(9) + 0.3, V(B.x - 1.0, 2.0, B.z + 9.5), V(B.x - 0.8, 1.8, B.z + 8.6), V(hx + 1.0, 1.9, B.z), V(hx + 1.2, 1.2, B.z), 0.03); items(hero, { name: 'mom', char: mom, air: true }); });
  // 10. when I sat next to my dad, he couldn't even lift his own sandwich (kitchen)
  shot(S0(10), ind, (t) => { const u = t - S0(10); place(dad, -79.3, 0.45, Math.PI, 0.18); place(hero, -80.7, 0.45, Math.PI, 0.18);
    dad.pose({ t, sit: 1, blink: autoBlink(t, 2), ...exprAt(t, [[S0(10), 'determined'], [MID(10, 0.5), 'holdin']]), shake: t > MID(10, 0.4) ? 0.7 : 0, arms: { R: [-1.3, 0.05], L: [-1.3, -0.05] } });
    hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(10), 'neutral'], [MID(10, 0.55), 'nervous']]), arms: { L: [-1.2, -0.05], R: [-1.2, 0.05] } });
    sandwich.visible = true; sandwich.position.set(-79.3, 1.36 + 0.03 * Math.abs(Math.sin(t * 18)) * seg(t, MID(10, 0.4), MID(10, 0.5)), -0.55);
    camLerp(ind, t, S0(10), S1(10) + 0.3, V(-80, 3.3, -4.5), V(-80, 3.0, -4.2), V(-80, 1.3, 0.3), V(-79.8, 1.3, 0.3), 0.02); ind.focus(3.6, 0.0009); items(dad, hero); });
  // 11. I thought I was cursed, so I stayed away from everybody (alone on the curb, kids far away)
  shot(S0(11), day, (t) => { place(hero, 0.7, -2, Math.PI / 2 - 0.3, 0.22); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(11), 'sad'], [MID(11, 0.6), 'crying']]), nod: 0.2, arms: { L: [-0.9, 0.2], R: [-0.9, -0.2] } });
    KIDS.forEach((c, i) => { place(c, 2.2 + i * 0.6, -14 - i * 1.5, Math.PI + 0.3 * (i - 1)); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 3), ...exprAt(t, [[S0(11), i === 1 ? 'laugh' : 'happy']]), ...mixPose(gesture(i === 1 ? 'clap' : 'wave', t, S0(11) + 0.2 * i, D(11))) }); });
    camLerp(day, t, S0(11), S1(11) + 0.3, V(-1.4, 1.3, 2.6), V(-1.6, 1.4, 3.4), V(1.5, 0.8, -2.5), V(1.8, 0.9, -4), 0.02); items(hero, ...KIDS); });
  // fair helpers
  const fairBg = (t, e, g) => KIDS.forEach((c, i) => { place(c, FX + [-4.5, 5.5, 7.5][i], FZ + [5.5, 6.5, 3.0][i], [0.6, -0.8, -1.2][i]); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 2), ...exprAt(t, e(i)), ...(g ? mixPose(g(i)) : {}) }); });
  const bradAt = (t, e, extra = {}) => { place(brad, BRX, BRZ, 0.2); brad.pose({ t, blink: autoBlink(t, 7), ...exprAt(t, e), ...extra }); };
  const fountainWater = (t, frozen) => water.forEach((m, k) => { const p = fount.position, a = k / 8 * Math.PI * 2, u = frozen ? 0.45 : (t * 0.9 + k / 8) % 1; m.visible = true; m.position.set(p.x + Math.cos(a) * 1.2 * u, 2.3 + 1.2 * Math.sin(Math.PI * u), p.z + Math.sin(a) * 1.2 * u); m.material = frozen ? iceMat : m.userData.m; });
  const R0 = rng(77), SHARDS = [...Array(12)].map(() => ({ a: Math.PI * (1.05 + R0() * 0.9), r: 1.5 + R0() * 4.5, s: 0.5 + R0() * 0.9, h: 0.8 + R0() * 1.8, d: R0() * 0.5 }));
  const burst = (P, t, t0, kOut = 1) => { const k = seg(t, t0, t0 + 1.0) * kOut; ground.visible = k > 0; ground.position.set(BRX, 0.04, BRZ); ground.scale.set(Math.max(0.01, 7.5 * k), 1, Math.max(0.01, 7.5 * k));
    for (const s of SHARDS) { const kk = seg(t, t0 + s.d * 0.6, t0 + s.d * 0.6 + 0.6) * kOut; if (kk <= 0) continue; ice(P, BRX + Math.cos(s.a) * s.r * kk, 0, BRZ + Math.sin(s.a) * s.r * kk, s.s * kk, s.h * kk, s.s * kk, s.a); } };
  const sisAt = (t, e, g) => { place(sis, SIS.x, SIS.z, Math.PI); sis.pose({ t, blink: autoBlink(t, 5), ...exprAt(t, e), ...(g ? mixPose(g) : { idle: 5 }) }); };
  // 12. then, at the winter fair, Brad sneezed
  shot(S0(12), day, (t) => { const ts = BEATS.sneeze; fountainWater(t, false); bradAt(t, [[S0(12), 'smug'], [ts - 0.6, 'yawn'], [ts + 0.05, 'shock']], { nod: t > ts - 0.6 && t < ts ? -0.25 : t < ts + 0.25 && t > ts ? 0.35 : 0 });
    fairBg(t, () => [[S0(12), 'happy']], (i) => gesture('wave', t, S0(12) + 0.3 * i, 1.0));
    if (t < MID(12, 0.45)) camLerp(day, t, S0(12), MID(12, 0.45), V(FX + 3, 3.6, FZ + 20), V(FX + 2, 3.0, FZ + 17), V(FX, 1.6, FZ), V(FX, 1.5, FZ), 0.03);
    else close(day, brad, t, MID(12, 0.45), S1(12) + 0.3, 2.8, 2.3, 0.2, 0.1); items(brad, ...KIDS); });
  // 13. and his power went completely out of control (ice bursts out)
  shot(S0(13), day, (t) => { const tb = BEATS.burst; fountainWater(t, false); icePi = 0; bradAt(t, [[S0(13), 'shock'], [tb + 0.3, 'terrified']], mixPose(gesture('panic', t, tb, D(13))));
    burst(iceD, t, tb); flash(t, tb, '200,240,255', 0.7); fairBg(t, () => [[S0(13), 'shock']], (i) => gesture('flinch', t, tb + 0.1 * i, D(13)));
    camLerp(day, t, S0(13), S1(13) + 0.3, V(BRX + 1.5, 2.2, BRZ + 9), V(BRX + 2.5, 3.0, BRZ + 11), V(BRX, 1.2, BRZ), V(BRX, 1.0, BRZ), 0.06); items(brad); });
  // 14. ice in every direction: the fountain froze, the cars froze
  shot(S0(14), day, (t) => { const tf = MID(14, 0.45), tc = MID(14, 0.75); icePi = 0; burst(iceD, t, -10); bradAt(t, [[S0(14), 'terrified']], mixPose(gesture('panic', t, S0(14), D(14))));
    fountainWater(t, t > tf); { const k = seg(t, tf - 0.2, tf + 0.2); if (k > 0) ice(iceD, fount.position.x, 0, fount.position.z, 4.6 * k, 3.0 * k, 4.6 * k); }
    FCARS.forEach((c, i) => { const k = seg(t, tc - 0.1 + i * 0.15, tc + 0.2 + i * 0.15); if (k > 0) ice(iceD, c.position.x, 0, c.position.z, 2.6 * k, 2.2 * k, 5 * k, 0.1); });
    flash(t, tf, '200,240,255', 0.4); flash(t, tc, '200,240,255', 0.4);
    if (t < MID(14, 0.6)) camLerp(day, t, S0(14), MID(14, 0.6), V(fount.position.x + 2, 2.4, fount.position.z + 8), V(fount.position.x + 1.5, 2.6, fount.position.z + 7), fount.position.clone().add(V(0, 1.2, 0)), fount.position.clone().add(V(0, 1.3, 0)), 0.04);
    else camLerp(day, t, MID(14, 0.6), S1(14) + 0.3, V(FX + 7.5, 2.4, FZ + 4), V(FX + 7.2, 2.2, FZ + 3), V(FX + 7.8, 1.0, FZ - 5), V(FX + 7.8, 1.0, FZ - 5), 0.04); items(brad); });
  // 15. my dad ran to stop him. dad froze. my mom flew down. mom froze.
  shot(S0(15), day, (t) => { const td = BEATS.dadIce, tm = BEATS.momIce; icePi = 0; burst(iceD, t, -10); bradAt(t, [[S0(15), 'terrified']], mixPose(gesture('panic', t, S0(15), D(15))));
    const dz = lerp(BRZ + 7, BRZ + 3.4, seg(t, S0(15), td)); place(dad, BRX - 1.6, dz, Math.PI - 0.3); const tt = Math.min(t, td); dad.pose({ t: tt, dist: (BRZ + 7 - dz), gait: t < td ? 1 : 0.6, blink: 0, ...exprAt(tt, [[S0(15), 'determined'], [td - 0.2, 'shock']]), arms: { L: [-1.5, 0.1], R: [-1.5, -0.1] } }); encase(iceD, dad, seg(t, td, td + 0.25));
    const my = lerp(5, 0.9, seg(t, MID(15, 0.5), tm)); place(mom, BRX + 1.8, BRZ + 3.0, Math.PI + 0.4, my); const tm2 = Math.min(t, tm); flyPose(mom, tm2, [[S0(15), 'worried'], [tm - 0.2, 'shock']], 4, { lean: 0.1 }); encase(iceD, mom, seg(t, tm, tm + 0.25));
    flash(t, td, '200,240,255', 0.45); flash(t, tm, '200,240,255', 0.45);
    camLerp(day, t, S0(15), S1(15) + 0.3, V(BRX - 0.5, 2.0, BRZ + 12.5), V(BRX, 2.4, BRZ + 11), V(BRX, 1.3, BRZ + 2.5), V(BRX, 1.4, BRZ + 2.5), 0.03); items({ name: 'mom', char: mom, air: true }); });
  // 16. and the ice was heading straight for my little sister
  shot(S0(16), day, (t) => { icePi = 0; burst(iceD, t, -10); encase(iceD, dad, 1); place(dad, BRX - 1.6, BRZ + 3.4, Math.PI - 0.3); dad.pose({ t: BEATS.dadIce, blink: 0, ...exprAt(0, [[0, 'shock']]), arms: { L: [-1.5, 0.1], R: [-1.5, -0.1] } });
    const k = seg(t, S0(16), S1(16) + 0.3), front = lerp(BRZ + 4.5, SIS.z - 1.6, k); for (let j = 0; j < 4; j++) ice(iceD, SIS.x - 1.5 + j, 0, front - (j % 2) * 0.5, 0.8, 0.5 + 0.3 * (j % 3), 0.8, j);
    ground.scale.set(7.5, 1, 7.5); { const m = iceD[icePi++]; m.visible = true; m.rotation.set(0, 0, 0); m.position.set(SIS.x, 0.04, (BRZ + 4 + front) / 2); m.scale.set(3.6, 0.06, Math.max(0.01, front - BRZ - 4)); }
    sisAt(t, [[S0(16), 'scared'], [MID(16, 0.6), 'terrified']], gesture('flinch', t, MID(16, 0.5), D(16)));
    if (t < MID(16, 0.55)) camLerp(day, t, S0(16), MID(16, 0.55), V(SIS.x + 2.2, 2.4, front - 3.5), V(SIS.x + 1.8, 2.2, front - 2.5), V(SIS.x, 0.4, front), V(SIS.x, 0.9, SIS.z), 0.04);
    else close(day, sis, t, MID(16, 0.55), S1(16) + 0.3, 2.4, 2.0, 0.3, 0.05); items(sis); });
  // 17. nobody could get close to him. nobody except me. (hero close-up, determined)
  shot(S0(17), day, (t) => { icePi = 0; burst(iceD, t, -10); bradAt(t, [[S0(17), 'terrified']], mixPose(gesture('panic', t, S0(17), D(17))));
    place(hero, BRX + 0.8, BRZ + 8.0, Math.PI - 0.1); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(17), 'worried'], [MID(17, 0.55), 'determined']]), ...mixPose(gesture('nodYes', t, MID(17, 0.6), 0.8)) });
    if (t < MID(17, 0.5)) camLerp(day, t, S0(17), MID(17, 0.5), V(BRX + 4, 1.4, BRZ + 6.5), V(BRX + 3.5, 1.5, BRZ + 6), V(BRX, 1.3, BRZ), V(BRX, 1.3, BRZ), 0.06);
    else close(day, hero, t, MID(17, 0.5), S1(17) + 0.3, 2.6, 2.1, 0.5, 0.1); items(hero, brad); });
  // 18. I walked right through the ice and put my hand on Brad's shoulder
  shot(S0(18), day, (t) => { const th = BEATS.touch; icePi = 0; burst(iceD, t, -10); bradAt(t, [[S0(18), 'terrified'], [th + 0.1, 'surprised']], t < th ? mixPose(gesture('panic', t, S0(18), th - S0(18))) : { idle: 7 });
    const z = lerp(BRZ + 6, BRZ + 1.15, seg(t, S0(18), th - 0.3)); place(hero, BRX + 0.75, z, Math.PI - 0.1); hero.pose({ t, dist: BRZ + 6 - z, gait: 1 - seg(t, th - 0.6, th - 0.3), blink: autoBlink(t, 1), ...exprAt(t, [[S0(18), 'determined']]), arms: { L: [lerp(0, -1.3, seg(t, th - 0.4, th)), 0.15] } });
    sparkAt({ getWorldPosition: (v) => v.copy(headP(brad)).add(V(0.4, -0.5, 0)) }, t, th);
    camLerp(day, t, S0(18), S1(18) + 0.3, V(BRX + 3.6, 1.3, BRZ + 6.5), V(BRX + 2.6, 1.4, BRZ + 3.8), V(BRX + 0.6, 1.2, BRZ + 3), V(BRX + 0.4, 1.4, BRZ + 0.8), 0.03); items(hero, brad); });
  // 19. and just like that, the ice stopped. then it melted. (everything shrinks, family unfreezes)
  shot(S0(19), day, (t) => { const tm = BEATS.melt, out = 1 - seg(t, tm, tm + 1.6); icePi = 0; burst(iceD, t, -10, out); encase(iceD, dad, out); encase(iceD, mom, out);
    bradAt(t, [[S0(19), 'surprised'], [tm + 0.8, 'shock']]); place(hero, BRX + 0.75, BRZ + 1.15, Math.PI - 0.1); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(19), 'determined'], [tm + 0.6, 'surprised']]), arms: { L: [-1.3, 0.15] } });
    place(dad, BRX - 1.6, BRZ + 3.4, Math.PI - 0.3); dad.pose({ t: out > 0.05 ? BEATS.dadIce : t, blink: autoBlink(t, 2), ...exprAt(t, [[S0(19), 'shock'], [tm + 1.6, 'confused']]), arms: out > 0.05 ? { L: [-1.5, 0.1], R: [-1.5, -0.1] } : {} });
    place(mom, BRX + 1.8, BRZ + 3.0, Math.PI + 0.4, 0.9 * Math.max(0, out)); mom.pose({ t, blink: autoBlink(t, 4), ...exprAt(t, [[S0(19), 'shock'], [tm + 1.6, 'confused']]) });
    camLerp(day, t, S0(19), S1(19) + 0.3, V(BRX + 0.5, 2.6, BRZ + 12), V(BRX + 0.3, 2.3, BRZ + 10.5), V(BRX, 1.2, BRZ + 1.5), V(BRX, 1.2, BRZ + 1.5), 0.02); items(hero, brad, dad, { name: 'mom', char: mom, air: true }); });
  // 20. I don't have a power. I turn powers off. (close-up, label)
  shot(S0(20), day, (t) => { const to = BEATS.off; place(hero, BRX + 0.75, BRZ + 1.15, Math.PI - 0.1); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(20), 'confused'], [MID(20, 0.4), 'surprised'], [to, 'smug']]), ...mixPose(gesture('think', t, S0(20), MID(20, 0.5) - S0(20)), gesture('proud', t, to, D(20))) });
    label = t > to ? 'POWER: OFF' : null; headSpark(hero, t, to); close(day, hero, t, S0(20), S1(20) + 0.3, 2.8, 2.2, 0.55, 0.1); items(hero); });
  // 21. now Brad carries my backpack to school every single day
  shot(S0(21), day, (t) => { const z = lerp(-10, -5, seg(t, S0(21), S1(21) + 0.3)); place(hero, HX + 0.6, z, 0); place(brad, HX - 0.9, z - 1.6, 0);
    hero.pose({ t, dist: z + 10, gait: 0.8, blink: autoBlink(t, 1), ...exprAt(t, [[S0(21), 'proud']]) }); brad.pose({ t, dist: z + 10, gait: 0.8, blink: autoBlink(t, 7), ...exprAt(t, [[S0(21), 'nervous']]), arms: { L: [-1.2, 0.1], R: [-1.2, -0.1] }, lean: 0.12 });
    const hp = headP(brad); packs.forEach((p, i) => { p.visible = true; p.position.set(hp.x - 0.3 + i * 0.6, hp.y - 1.05, hp.z + 0.6); });
    camLerp(day, t, S0(21), S1(21) + 0.3, V(HX - 1.6, 1.3, z + 5.5), V(HX - 1.4, 1.3, z + 4.6), V(HX, 1.1, z - 0.8), V(HX, 1.1, z - 0.8), 0.03); items(hero, brad); });
  // 22. nobody invites me to parties: when I walk in, the flying kids fall into the cake
  shot(S0(22), ind, (t) => { const ts = BEATS.splat, te = MID(22, 0.55), k = seg(t, te + 0.15, ts);
    const k1 = KIDS[0], k2 = KIDS[1]; place(k1, -0.5, -1.3, 0.2, lerp(2.2 + 0.15 * Math.sin(t * 3), 1.6, k)); place(k2, 1.8, -0.4, -0.4, lerp(1.9 + 0.15 * Math.sin(t * 3 + 1), 0, seg(t, te + 0.1, te + 0.5)));
    flyPose(k1, t, [[S0(22), 'happy'], [te + 0.2, 'shock'], [ts + 0.2, 'embarrassed']], 8, k > 0 ? { arms: { L: [-2.6, 0.5], R: [-2.6, -0.5] }, lean: 0.5 } : {}); k2.pose({ t, blink: autoBlink(t, 9), ...exprAt(t, [[S0(22), 'laugh'], [te + 0.2, 'shock']]), ...(t < te ? { lean: 0.35, arms: { L: [-2.9, 0.15], R: [-2.9, -0.15] } } : mixPose(gesture('flinch', t, te + 0.4, D(22)))) });
    bigCake.visible = t < ts; splat.visible = t >= ts; sparkAt(bigCake, t, ts); flash(t, ts, '255,255,255', 0.4);
    place(hero, lerp(-3.2, -2.3, seg(t, te - 0.5, te)), 1.4, 0.7); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(22), 'neutral'], [ts + 0.2, 'embarrassed']]), ...mixPose(gesture('wave', t, te - 0.3, 0.8), gesture('shrug', t, ts + 0.2, D(22))) });
    camLerp(ind, t, S0(22), S1(22) + 0.3, V(0.6, 2.4, 7.5), V(0.3, 2.2, 6.6), V(-0.6, 2.0, -0.5), V(-0.6, 1.8, -0.5), 0.03); ind.focus(5, 0.0006); items(hero, { name: 'k1', char: k1, air: true }, { name: 'k2', char: k2, air: true }); });
  // 23. so tell me... what power would you want on your twelfth birthday? (back to the opening: loops)
  shot(S0(23), day, (t) => hook(t, S0(23), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); [can, sandwich, splat, liftCar, mbox, letter, ground, ...longArm, ...packs, ...iceD, ...iceI, ...water].forEach((o) => { o.visible = false; });
    bigCake.visible = true; cake12.visible = false; icePi = 0; curItems = []; sparks = []; label = null; flashA = 0; streaks = 0; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      if (curStage === day) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      if (streaks) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineCap = 'round'; for (let k = 0; k < 7; k++) { const y = H * (0.3 + k * 0.06), x = ((t * 3.1 + k * 0.37) % 1) * W; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - W * 0.25, y); ctx.stroke(); } ctx.restore(); }
      const pill = (txt) => { const y = H * 0.12; ctx.save(); ctx.font = `900 ${W * 0.065}px Nunito`; const w = ctx.measureText(txt).width + W * 0.1, h = W * 0.12; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(${flashC},${0.8 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['superpower', 'twelfth', 'car', 'fly', 'fast', 'stretch', 'waited', 'nothing', 'spark', 'float', 'freeze', 'normal', 'weird', 'bushes', 'sandwich', 'cursed', 'sneezed', 'control', 'ice', 'froze', 'sister', 'except', 'shoulder', 'stopped', 'melted', 'off', 'backpack', 'cake', 'power'] });
      if (t > S1(23) - 0.2) drawLogo(ctx, W * 0.5, H * 0.22, W * 0.16 * backOut(clamp((t - S1(23) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
