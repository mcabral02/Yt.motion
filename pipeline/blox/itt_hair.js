// In This Town ep.23 "anger makes your hair grow" (the Ferris wheel rope): complete one-part story. Roblox style kit v7 (template: itt_wish.js).
import { THREE, makeStage, makeChar, buildTown, room, car, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './hair_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments shared with sound.py (keep the same formulas there)
export const BEATS = { grow0: MID(0, 0.6), boom: MID(6, 0.88), count: [MID(7, 0.62), MID(7, 0.72), MID(7, 0.82)], grow7: MID(7, 0.95), stuck: MID(9, 0.25), wind: S0(11) + 0.2,
  cookie: MID(13, 0.85), stupid: MID(14, 0.85), shoot: [S0(15) + 0.2, MID(15, 0.45), MID(15, 0.62), MID(15, 0.85)], slide: S0(17) + 0.2, land: MID(17, 0.85), snip: MID(19, 0.8), cash: MID(20, 0.7) };

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30 });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  const town = buildTown(day.scene, { clear: [-100, 20] });
  const DS = day.scene, IS = ind.scene, HX = 1.9;
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); };
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };

  // ---------- long hair strands: a box stretched between two points ----------
  const UP = V(0, 1, 0);
  const strandPool = (sc, col, n = 3) => [...Array(n)].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, metalness: 0.05 })); m.castShadow = true; m.visible = false; sc.add(m); return m; });
  const strand = (m, p0, p1, w = 0.5, d = 0.2) => { const dir = p1.clone().sub(p0), L = Math.max(0.001, dir.length()); m.visible = true; m.position.copy(p0).add(p1).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, dir.normalize()); m.scale.set(w, L, d); };
  const HERO_HAIR = '#3a2618', GRAMPS_HAIR = '#d0d0d8';
  const hsD = { hero: strandPool(DS, HERO_HAIR), gramps: strandPool(DS, GRAMPS_HAIR) }, hsI = { hero: strandPool(IS, HERO_HAIR), gramps: strandPool(IS, GRAMPS_HAIR) };
  let curPools = hsD;
  // hair hanging down the back (len in world units), pooling on the floor when longer than the body
  const backHair = (c, key, len, wig = 0) => { const P = curPools[key], hp = headP(c), yaw = c.root.rotation.y, f = V(Math.sin(yaw), 0, Math.cos(yaw)), sc = c.height / 2.34;
    const top = hp.clone().addScaledVector(f, -0.3 * sc).add(V(0, -0.05, 0)), drop = Math.min(len, top.y - c.root.position.y - 0.02), bot = top.clone().add(V(0, -drop, 0)).addScaledVector(f, -0.1 - 0.04 * Math.sin(wig));
    strand(P[0], top, bot, 0.62 * sc, 0.2 * sc); const rest = len - drop; if (rest > 0.05) strand(P[1], bot.clone().add(V(0, 0.06, 0)), bot.clone().add(V(0, 0.06, 0)).addScaledVector(f, -rest), 0.62 * sc, 0.12); };
  const upHair = (c, key, len, to = null) => { const P = curPools[key], hp = headP(c).add(V(0, 0.25 * c.height / 2.34, 0)), end = to ?? hp.clone().add(V(0, len, 0)); strand(P[2], hp, end, 0.45 * c.height / 2.34, 0.3); return end; };

  // ---------- living room (ind, x=-80): sofa, TV, armchair ----------
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.8, wall: '#dfe6c9', floor: '#8a5a33' }).group.position.x = -80; light(IS, -80);
  IS.add(at(rbox(3.2, 0.5, 1.1, '#3d5a80', 0.12), -81, 0.4, 2.2)); IS.add(at(rbox(3.2, 0.9, 0.3, '#3d5a80', 0.12), -81, 0.85, 2.75)); for (const s of [-1, 1]) IS.add(at(rbox(0.3, 0.75, 1.1, '#3d5a80', 0.1), -81 + s * 1.6, 0.55, 2.2));
  IS.add(at(rbox(2.0, 1.2, 0.12, '#18181c', 0.04), -81, 1.6, -4.7)); IS.add(at(rbox(1.8, 1.0, 0.04, '#3a86ff', 0.02, { emissive: '#3a86ff', ei: 0.6 }), -81, 1.6, -4.62)); IS.add(at(rbox(2.4, 0.6, 0.6, '#7a5232', 0.05), -81, 0.3, -4.5));
  IS.add(at(rbox(1.3, 0.5, 1.2, '#9c2f2f', 0.15), -77.0, 0.45, -1.2)); IS.add(at(rbox(1.3, 1.2, 0.3, '#9c2f2f', 0.15), -77.0, 1.0, -1.75)); for (const s of [-1, 1]) IS.add(at(rbox(0.25, 0.7, 1.2, '#9c2f2f', 0.1), -77.0 + s * 0.65, 0.65, -1.2));
  logoOn(IS, -84.0, 3.0, -4.85, 0.9);
  const ctrl = new THREE.Group(); ctrl.add(rbox(0.36, 0.08, 0.2, '#2b2b33', 0.04)); for (const s of [-1, 1]) ctrl.add(at(rbox(0.1, 0.1, 0.16, '#2b2b33', 0.04), s * 0.17, -0.02, -0.06)); IS.add(ctrl);
  const blanket = rbox(1.0, 0.18, 1.5, GRAMPS_HAIR, 0.08, { rough: 0.5 }); IS.add(blanket);
  // barber shop (ind, x=40): chair, mirror, hair piles, boat posters
  room(IS, { w: 12, d: 10, window: 'left', wall: '#cfe3e8', floor: '#e8e4da' }).group.position.x = 40; light(IS, 40);
  IS.add(at(rbox(0.9, 0.6, 0.9, '#b23a2f', 0.12), 40, 0.65, -2.6)); IS.add(at(rbox(0.9, 1.0, 0.2, '#b23a2f', 0.1), 40, 1.3, -3.05)); IS.add(at(cyl(0.12, 0.3, 0.4, '#c9ccd4'), 40, 0.2, -2.6));
  IS.add(at(rbox(2.4, 1.6, 0.06, '#bfe3f0', 0.02, { rough: 0.05, metal: 0.6 }), 40, 2.4, -4.85));
  { const bs = sign('BARBER', '#b23a2f', '#ffffff', 3.0, 0.7, 0.6); bs.position.set(40, 3.9, -4.86); IS.add(bs); }
  for (const [x, z, s] of [[38.2, -1.4, 0.9], [41.6, -1.0, 0.7], [39.4, 0.4, 0.6]]) IS.add(at(rbox(1.2 * s, 0.35 * s, 1.0 * s, '#7a5a3a', 0.2 * s), x, 0.17 * s, z));
  const boatTex = (n) => textTex((c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#9fd0ea'; c.fillRect(10, h * 0.55, w - 20, h * 0.4); for (let k = 0; k < n; k++) { const x = w * (0.14 + k * 0.72 / Math.max(1, n - 1) * (n > 1 ? 1 : 0)) + (n === 1 ? w * 0.36 : 0); c.fillStyle = ['#e63946', '#ffb703', '#2a9d8f', '#9b5de5'][k]; c.beginPath(); c.moveTo(x - 40, h * 0.55); c.lineTo(x + 40, h * 0.55); c.lineTo(x + 28, h * 0.68); c.lineTo(x - 28, h * 0.68); c.fill(); c.fillStyle = '#f4f4f4'; c.beginPath(); c.moveTo(x, h * 0.2); c.lineTo(x + 30, h * 0.52); c.lineTo(x, h * 0.52); c.fill(); }
    c.fillStyle = '#0E1630'; c.font = `900 ${h * 0.12}px Nunito`; c.textAlign = 'center'; c.fillText(`MY ${n} BOATS`, w / 2, h * 0.14); }, 512, 384);
  const boats3 = decal(boatTex(3), 2.0, 1.5), boats4 = decal(boatTex(4), 2.0, 1.5); for (const b of [boats3, boats4]) { b.position.set(43.0, 2.7, -4.86); IS.add(b); }
  IS.add(at(rbox(2.15, 1.65, 0.05, '#7a5232', 0.02), 43.0, 2.7, -4.9)); logoOn(IS, 37.0, 2.9, -4.85, 0.9);
  const scissors = new THREE.Group(); for (const s of [-1, 1]) { scissors.add(rot(at(rbox(0.05, 0.03, 0.45, '#dfe3ea', 0.01, { metal: 0.8, rough: 0.2 }), 0, 0, 0.2), 0, s * 0.18, 0)); scissors.add(at(rot(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 12), new THREE.MeshStandardMaterial({ color: '#e63946' })), Math.PI / 2, 0, 0), s * 0.08, 0, -0.28)); }
  const scD = scissors.clone(); IS.add(scissors); DS.add(scD);

  // ---------- street extras (day): bus in traffic, soccer pitch ----------
  const bus = new THREE.Group(); { const Y = '#ffb703'; bus.add(at(rbox(2.6, 0.3, 9, '#3a3d44', 0.05), 0, 0.6, 0)); bus.add(at(rbox(2.6, 0.3, 9, Y, 0.1), 0, 3.3, 0)); for (const s of [-1, 1]) { bus.add(at(rbox(0.12, 1.2, 9, Y, 0.05), s * 1.25, 1.3, 0)); bus.add(at(rbox(0.1, 1.0, 8.6, '#a9dcff', 0.02, { rough: 0.1, coat: 1 }), s * 1.25, 2.4, 0)); }
    bus.add(at(rbox(2.6, 2.7, 0.15, Y, 0.05), 0, 1.95, -4.45)); bus.add(at(rbox(2.6, 0.9, 0.15, Y, 0.05), 0, 1.15, 4.45)); for (const s of [-1, 1]) bus.add(at(rbox(0.2, 1.4, 0.15, Y, 0.05), s * 1.2, 2.5, 4.45));
    for (const [x, z] of [[-1.25, 3], [1.25, 3], [-1.25, -3], [1.25, -3]]) bus.add(at(rot(cyl(0.55, 0.55, 0.4, '#1d1f26'), 0, 0, Math.PI / 2), x, 0.55, z)); const bsg = sign('SCHOOL BUS', '#ffb703', '#18181c', 2.4, 0.4, 0.6); bsg.position.set(0, 3.1, 4.5); bus.add(bsg); }
  bus.position.set(-2.2, 0, -30); DS.add(bus); DS.add(at(rbox(0.7, 0.42, 0.6, '#3a3d44', 0.05), -2.2, 0.91, -26.4));
  const CARS = ['#e63946', '#f4f4f4', '#3a86ff', '#2a9d8f'].map((c, i) => { const k = car(c); k.position.set(i < 2 ? -2.2 : -5.9, 0.02, [-40, -46, -24, -32][i]); k.rotation.y = i < 2 ? 0 : Math.PI; DS.add(k); return k; });
  const PX = -40, PZ = 30; DS.add(at(rbox(16, 0.04, 22, '#58a44c', 0.01, { cast: false }), PX, 0.03, PZ)); for (const z of [PZ - 10, PZ, PZ + 10]) DS.add(at(rbox(15, 0.05, 0.15, '#ffffff', 0.01, { cast: false }), PX, 0.06, z));
  DS.add(at(rbox(6, 0.15, 0.15, '#ffffff', 0.03), PX, 2.4, PZ - 10.6)); for (const s of [-1, 1]) DS.add(at(rbox(0.15, 2.4, 0.15, '#ffffff', 0.03), PX + s * 3, 1.2, PZ - 10.6));
  const ballM = ball(0.22, '#ffffff'); DS.add(ballM);

  // ---------- town fair (day, around x=-60): Ferris wheel, tents, fire truck ----------
  const FX = -60, FZ = -22, WC = V(FX, 10.5, FZ), WR = 8.5;
  DS.add(at(rbox(36, 0.05, 34, '#c9b48a', 0.02, { cast: false, rough: 0.95, coat: 0 }), FX, 0.03, FZ + 4));
  const wheel = new THREE.Group(); wheel.position.copy(WC); DS.add(wheel);
  for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2; wheel.add(rot(at(rbox(0.3, 1.55, 0.3, '#e8e4da', 0.06), Math.cos(a) * WR, Math.sin(a) * WR, 0), 0, 0, a)); }
  for (let k = 0; k < 8; k++) wheel.add(rot(at(rbox(0.16, WR * 2, 0.16, '#e8e4da', 0.04), 0, 0, 0), 0, 0, k / 8 * Math.PI));
  for (let k = 0; k < 36; k += 3) { const a = k / 36 * Math.PI * 2; wheel.add(at(ball(0.18, ['#ffb703', '#e63946', '#4FD6E8'][k % 3], { emissive: '#ffe9a0', ei: 0.8 }), Math.cos(a) * WR, Math.sin(a) * WR, 0.25)); }
  wheel.add(at(cyl(0.6, 0.6, 1.2, '#b23a2f'), 0, 0, 0)); wheel.children.at(-1).rotation.x = Math.PI / 2; wheel.add(at(decal(logoTex(), 1.0, 1.0), 0, 0, 0.62));
  for (const s of [-1, 1]) for (const zz of [-1, 1]) DS.add(rot(at(rbox(0.45, 11.6, 0.45, '#b23a2f', 0.06), FX + s * 2.6, 5.4, FZ + zz * 1.2), 0, 0, -s * 0.25));
  const GOND = [], gc = ['#e63946', '#3a86ff', '#7bc043', '#ffb703', '#9b5de5', '#2a9d8f', '#ff8fb1', '#f4f4f4'];
  for (let k = 0; k < 8; k++) { const g = new THREE.Group(); g.add(at(rbox(1.5, 0.7, 1.2, gc[k], 0.12), 0, -1.0, 0)); g.add(at(rbox(0.08, 0.9, 0.08, '#c9ccd4', 0.02), 0, -0.45, 0)); DS.add(g); GOND.push(g); }
  function shade(c) { return '#' + new THREE.Color(c).multiplyScalar(0.7).getHexString(); }
  const TOP = 2; // gondola index at the top
  const wheelAt = (rot0, swing = 0) => { wheel.rotation.z = rot0; GOND.forEach((g, k) => { const a = rot0 + k / 8 * Math.PI * 2 + Math.PI / 2 - TOP / 8 * Math.PI * 2; g.position.set(WC.x + Math.cos(a) * WR, WC.y + Math.sin(a) * WR, WC.z + 0.9); g.rotation.z = k === TOP ? swing : 0; }); };
  const topSeat = () => GOND[TOP].position.clone().add(V(0, -1.25, 0));
  for (const [x, z, c] of [[FX - 12, FZ + 8, '#e63946'], [FX + 11, FZ + 6, '#3a86ff'], [FX - 9, FZ - 6, '#ffb703'], [FX + 10, FZ - 7, '#7bc043']]) { DS.add(at(rbox(4, 2.4, 4, '#f4f1ea', 0.06), x, 1.2, z)); const cn = new THREE.Mesh(new THREE.ConeGeometry(3.2, 2.2, 4), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })); cn.rotation.y = Math.PI / 4; cn.position.set(x, 3.5, z); cn.castShadow = true; DS.add(cn); }
  { const fs = sign('TOWN FAIR', '#b23a2f', '#ffffff', 4.2, 1.0, 0.6); fs.position.set(FX + 11, 2.0, FZ + 8.02); DS.add(fs); }
  const truck = new THREE.Group(); { truck.add(at(rbox(2.5, 2.2, 7, '#d62828', 0.12), 0, 1.5, 0)); truck.add(at(rbox(2.4, 1.2, 1.8, '#a9dcff', 0.1, { rough: 0.1, coat: 1 }), 0, 2.2, 3.2)); for (const [x, z] of [[-1.2, 2.4], [1.2, 2.4], [-1.2, -2.4], [1.2, -2.4]]) truck.add(at(rot(cyl(0.55, 0.55, 0.4, '#1d1f26'), 0, 0, Math.PI / 2), x, 0.55, z)); const ts = sign('FIRE DEPT', '#d62828', '#ffffff', 3.0, 0.5, 0.6); ts.position.set(1.27, 1.6, 0); ts.rotation.y = Math.PI / 2; truck.add(ts); }
  truck.position.set(FX + 6.5, 0, FZ + 5); truck.rotation.y = -0.5; DS.add(truck);
  const ladder = new THREE.Group(); for (const s of [-1, 1]) ladder.add(at(rbox(0.12, 9, 0.12, '#c9ccd4', 0.03, { metal: 0.6 }), s * 0.35, 4.5, 0)); for (let k = 0; k < 18; k++) ladder.add(at(rbox(0.7, 0.07, 0.07, '#c9ccd4', 0.02), 0, 0.3 + k * 0.5, 0)); DS.add(ladder);
  const ladderAt = () => { const base = V(FX + 5.4, 2.6, FZ + 4.2), tip = V(FX + 1.6, 11.0, FZ + 1.6), dir = tip.clone().sub(base).normalize(); ladder.position.copy(base); ladder.quaternion.setFromUnitVectors(UP, dir); ladder.visible = true; };
  const RX = FX, RZ = FZ + 8.5; // where Grandpa and the hero stand

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[2], hair: HERO_HAIR, hair2: '#5a3a22', style: 'blkSpikes', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const bro = makeChar({ name: 'bro', height: 0.7, skin: PAL.skins[2], hair: HERO_HAIR, style: 'blkBuzz', shirt: '#ffb703', face: 'blkWide', pants: '#3557c9' });
  const gramps = makeChar({ name: 'gramps', skin: PAL.skins[2], hair: GRAMPS_HAIR, style: 'blkMessy', shirt: '#7a5232', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', moustache: true, glasses: true, pants: '#3a3d44' });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[2], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkBob', shirt: '#e76f51', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const barber = makeChar({ name: 'barber', skin: PAL.skins[0], hair: '#1d1b1f', style: 'blkSwoop', shirt: '#f4f4f4', top: 'jacket', inner: '#b23a2f', face: 'blkSmug', moustache: true, pants: '#1d2340' });
  const driver = makeChar({ name: 'driver', skin: PAL.skins[4], hair: '#3a2618', style: 'blkBuzz', shirt: '#3a86ff', face: 'blkSoft', hat: 'cap', hatColor: '#2b3f7a', pants: '#1d2340' });
  const ref = makeChar({ name: 'ref', skin: PAL.skins[1], hair: '#d0d0d8', style: 'blkBuzz', shirt: '#f4f4f4', sash: '#18181c', face: 'blkTired', pants: '#18181c' });
  const fire = makeChar({ name: 'fire', skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#2b2b33', face: 'blkSharp', hat: 'cap', hatColor: '#d62828', pants: '#2b2b33', stubble: true });
  const CROWD = [
    makeChar({ name: 'c1', skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkLong', shirt: '#2a9d8f', face: 'blkWide', lash: true }),
    makeChar({ name: 'c2', skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#8a6a4a', top: 'jacket', inner: '#ffffff', face: 'blkSharp' }),
    makeChar({ name: 'c3', skin: PAL.skins[5], hair: '#7a3d1d', style: 'blkSwoop', shirt: '#e63946', face: 'blkSoft', hat: 'bucket', hatColor: '#3a86ff' }),
  ];
  const ALL = [hero, bro, gramps, mom, barber, driver, ref, fire, ...CROWD];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.root.scale.setScalar(s); };
  let curStage = ind, curItems = [], sparks = [], label = null, flashA = 0, counting = null;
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
  const grow = (t, beats, step = 0.4, base = 0) => base + beats.reduce((a, b) => a + step * backOut(clamp((t - b) / 0.3)), 0);   // one foot (0.4 units) per angry beat, with a springy pop

  // 0. hook: on the sidewalk, the hero gets angry and his hair pops one foot longer (loops with the last shot)
  const hook = (t, a, b, tg, back) => { place(hero, HX, 3, Math.PI + 0.7); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(t, [[a, 'angry'], [tg - 0.2, 'furious'], [tg + 0.7, 'shock']]), ...mixPose(gesture('stop', t, a + 0.1, tg - a - 0.1)), shake: t > tg - 0.3 && t < tg + 0.3 ? 0.8 : 0 });
    backHair(hero, 'hero', grow(t, [tg], 0.9, 0.5), t * 3); upHair(hero, 'hero', grow(t, [tg], 0.5, 0.15)); headSpark(hero, t, tg);
    const p0 = V(HX - 1.5, 1.6, 1.1), p1 = V(HX - 1.25, 1.55, 1.5), l = V(HX, 1.4, 3); if (back) camLerp(day, t, a, b, p1, p0, l, l, 0.02); else camLerp(day, t, a, b, p0, p1, l, l, 0.02); items(hero); };
  shot(0, day, (t) => hook(t, 0, S1(0) + 0.3, BEATS.grow0, false));
  // 1. so everybody here stays calm (neighbours breathing deeply, slow wave)
  shot(S0(1), day, (t) => { const u = t - S0(1); [CROWD[0], CROWD[1]].forEach((c, i) => { place(c, [1.0, 2.9][i], -8 - i * 1.4, [0.4, -0.3][i]); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 3), ...exprAt(u, [[0, 'smile'], [D(1) * 0.5, 'sleepy']]), ...mixPose(gesture(i ? 'wave' : 'think', t, S0(1) + 0.2, D(1))) }); });
    camLerp(day, t, S0(1), S1(1) + 0.3, V(HX + 0.2, 1.9, -2.5), V(HX + 0.1, 1.8, -3.6), V(HX, 1.6, -9), V(HX, 1.6, -9), 0.02); items(CROWD[0], CROWD[1]); });
  // 2. bus drivers smile in traffic; referees get hugs
  shot(S0(2), day, (t) => { const u = t - S0(2), tr = MID(2, 0.5);
    if (t < tr) { bus.visible = true; CARS.forEach((k) => (k.visible = true)); place(driver, -2.2, -26.3, 0, 0.45); driver.pose({ t, sit: 1, blink: autoBlink(t, 4), ...exprAt(u, [[0, 'smile'], [0.5, 'happy']]), arms: { L: [-1.2, -0.1], R: [-1.2, 0.1] }, ...mixPose(gesture('nodYes', t, S0(2) + 0.3, 0.8)) });
      camLerp(day, t, S0(2), tr, V(-1.6, 2.3, -22.4), V(-1.8, 2.2, -23.2), V(-2.2, 1.8, -26.2), V(-2.2, 1.8, -26.2), 0.02); items(driver); }
    else { ballM.visible = true; ballM.position.set(PX + 1.6, 0.25, PZ + 1.2); place(ref, PX - 0.55, PZ, Math.PI / 2); ref.pose({ t, blink: autoBlink(t, 5), ...exprAt(t, [[tr, 'surprised'], [tr + 0.4, 'happy']]), ...mixPose(gesture('armsOut', t, tr + 0.2, D(2))) });
      place(CROWD[2], PX + 0.55, PZ, -Math.PI / 2); CROWD[2].pose({ t, blink: autoBlink(t, 6), ...exprAt(t, [[tr, 'happy']]), ...mixPose(gesture('armsOut', t, tr, D(2))) });
      camLerp(day, t, tr, S1(2) + 0.3, V(PX + 0.2, 1.8, PZ + 5.8), V(PX + 0.1, 1.7, PZ + 5.0), V(PX, 1.4, PZ), V(PX, 1.4, PZ), 0.02); items(ref, CROWD[2]); } });
  // 3. the barber is the richest man in town: he owns three boats
  shot(S0(3), ind, (t) => { const u = t - S0(3); boats3.visible = true; place(barber, 41.6, -2.4, -0.25); barber.pose({ t, idle: 3, blink: autoBlink(t, 3), ...exprAt(u, [[0, 'proud'], [D(3) * 0.55, 'smug']]), ...mixPose(gesture('proud', t, S0(3), D(3) * 0.5), gesture('point', t, MID(3, 0.55), D(3) * 0.45)) });
    scissors.visible = true; { const hp = headP(barber); scissors.position.set(hp.x - 0.45, hp.y - 0.95, hp.z + 0.35); scissors.rotation.set(0, 0.4 + 0.15 * Math.sin(t * 9), 0); }
    camLerp(ind, t, S0(3), S1(3) + 0.3, V(41.6, 2.1, 3.4), V(42.0, 2.2, 2.6), V(41.8, 1.9, -2.6), V(42.4, 2.2, -3.6), 0.02); ind.focus(5, 0.0007); items(barber); });
  // 4. but my grandpa? he's the grumpiest man alive (street close-up, long hair behind)
  shot(S0(4), day, (t) => { const u = t - S0(4); place(gramps, HX, -1, Math.PI - 0.35); gramps.pose({ t, idle: 2, blink: autoBlink(t, 2), ...exprAt(u, [[0, 'suspicious'], [D(4) * 0.5, 'angry']]), ...mixPose(gesture('shakeNo', t, MID(4, 0.5), D(4) * 0.5)) }); backHair(gramps, 'gramps', 3.2, t * 2);
    close(day, gramps, t, S0(4), S1(4) + 0.3, 3.0, 2.4, 0.35, 0.1); items(gramps); });
  // 5. his hair is so long, he uses it as a blanket (armchair, asleep under his own hair)
  shot(S0(5), ind, (t) => { const u = t - S0(5); place(gramps, -77.0, -1.0, 0, 0.22); gramps.pose({ t, sit: 1, blink: 0, ...exprAt(u, [[0, 'sleepy'], [0.5, 'asleep']]), nod: 0.15 + 0.03 * Math.sin(t * 1.6), arms: { L: [-0.6, 0.05], R: [-0.6, -0.05] } });
    blanket.visible = true; blanket.position.set(-77.0, 0.85, -0.55); blanket.scale.set(1, 1 + 0.03 * Math.sin(t * 1.6), 1); { const P = hsI.gramps, hp = headP(gramps); strand(P[0], hp.clone().add(V(0, 0.1, -0.25)), V(-77.0, 0.95, -0.9), 0.6, 0.2); strand(P[1], V(-77.0, 0.75, 0.1), V(-77.0, 0.08, 1.6), 0.9, 0.14); }
    camLerp(ind, t, S0(5), S1(5) + 0.3, V(-75.4, 2.6, 4.8), V(-75.7, 2.4, 4.0), V(-77.0, 1.6, -0.9), V(-77.0, 1.6, -0.9), 0.02); ind.focus(4, 0.0009); items(gramps); });
  // 6. and me? I'm just like him. my brother takes my controller, and boom
  shot(S0(6), ind, (t) => { const u = t - S0(6), tb = BEATS.boom, tg = MID(6, 0.55), k = seg(t, tg, tg + 0.5); place(hero, -81.6, 1.9, Math.PI, 0.3); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(6), 'happy'], [tg + 0.4, 'angry'], [tb - 0.2, 'furious']]), arms: { L: [-1.2 * (1 - k), -0.1], R: [-1.2 * (1 - k) - 0.6 * k, 0.1 + 0.3 * k] }, shake: t > tb - 0.2 ? 0.8 : 0 });
    place(bro, lerp(-80.1, -79.6, k), lerp(1.0, 0.4, k), -Math.PI / 2 - 0.4); bro.pose({ t, blink: autoBlink(t, 3), ...exprAt(t, [[S0(6), 'smug'], [tb + 0.2, 'shock']]), arms: { R: [-1.3 * (1 - k * 0.3), -0.05] }, ...mixPose(gesture('sneak', t, S0(6) + 0.2, tg - S0(6))) });
    ctrl.visible = true; { const hp = headP(hero), bp = headP(bro); ctrl.position.copy(k < 0.5 ? hp.clone().add(V(0, -0.62, -0.42)) : bp.clone().add(V(-0.4, -0.55, 0.15))); }
    backHair(hero, 'hero', grow(t, [tb], 1.0, 0.5), t * 3); upHair(hero, 'hero', grow(t, [tb], 0.5, 0.15)); headSpark(hero, t, tb); flashA = t > tb ? Math.max(0, 1 - (t - tb) / 0.3) * 0.6 : 0;
    camLerp(ind, t, S0(6), S1(6) + 0.3, V(-81.0, 1.6, -2.6), V(-81.1, 1.5, -1.9), V(-81.0, 1.2, 1.4), V(-81.2, 1.2, 1.6), 0.02); ind.focus(3.6, 0.0008); items(hero, bro); });
  // 7. mom says I should count to ten. I usually get to three. (1.. 2.. 3.. GROW)
  shot(S0(7), ind, (t) => { const u = t - S0(7), C = BEATS.count, tg = BEATS.grow7; place(mom, -79.8, 0.0, -0.76); mom.pose({ t, idle: 4, blink: autoBlink(t, 6), talk: u < D(7) * 0.45 ? 0.8 : 0, ...exprAt(u, [[0, 'determined'], [tg - S0(7) + 0.2, 'shock']]), ...mixPose(gesture('pointUp', t, S0(7) + 0.1, D(7) * 0.5)) });
    place(hero, -81.6, 1.9, Math.PI - 0.75, 0.3); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(7), 'angry'], [C[0], 'determined'], [tg - 0.1, 'furious']]), nod: 0.05 * Math.sin(t * 6), shake: t > tg - 0.2 ? 0.8 : 0 }); backHair(hero, 'hero', grow(t, [tg], 1.0, 1.5), t * 3); upHair(hero, 'hero', grow(t, [tg], 0.5, 0.65)); headSpark(hero, t, tg);
    counting = C.filter((c) => t > c).length; if (t > tg) counting = 0;
    if (t < MID(7, 0.45)) { close(ind, mom, t, S0(7), MID(7, 0.45), 2.8, 2.4, 0.2, 0.1); items(mom); } else { close(ind, hero, t, MID(7, 0.45), S1(7) + 0.3, 3.0, 2.6, 0.35, 0.15); items(hero); } });
  // fair crowd + wheel helpers
  const fairCrowd = (t, u, e, g) => CROWD.forEach((c, i) => { place(c, RX + [-3.8, 0.0, 3.8][i], RZ + [2.6, 3.6, 2.6][i], Math.PI + 0.15 * (i - 1)); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 2), ...exprAt(u, e(i)), ...(g ? mixPose(g(i)) : {}) }); });
  const broTop = (t, e, swing = 0, extra = {}) => { const sp = topSeat(); place(bro, sp.x, sp.z, 0, sp.y); bro.root.rotation.z = swing; bro.pose({ t, sit: 1, blink: autoBlink(t, 3), shake: 0.7, ...exprAt(t, e), arms: { L: [-1.2, -0.2], R: [-1.2, 0.2] }, ...extra }); };
  // 8. then, at the town fair, something terrible happened (wide fair, the wheel jolts)
  shot(S0(8), day, (t) => { const u = t - S0(8), stop = MID(8, 0.6); wheelAt(0.25 * (stop - Math.min(t, stop)) - 0.0 + 0.04 * Math.exp(-5 * Math.max(0, t - stop)) * Math.sin(20 * (t - stop)) * (t > stop ? 1 : 0)); broTop(t, [[S0(8), 'happy'], [stop + 0.1, 'scared']]);
    fairCrowd(t, u, (i) => [[0, 'happy'], [stop - S0(8) + 0.2 + 0.1 * i, 'surprised']]);
    camLerp(day, t, S0(8), S1(8) + 0.3, V(FX + 6, 2.0, FZ + 26), V(FX + 4, 2.4, FZ + 23), V(FX, 7, FZ), V(FX, 9, FZ), 0.03); items(...CROWD); });
  // 9. the Ferris wheel got stuck, with my little brother right at the top
  shot(S0(9), day, (t) => { const u = t - S0(9); wheelAt(0); broTop(t, [[S0(9), 'scared'], [MID(9, 0.6), 'terrified']], 0, mixPose(gesture('panic', t, MID(9, 0.55), D(9))));
    const sp = topSeat(); camLerp(day, t, S0(9), S1(9) + 0.3, V(sp.x + 1.2, sp.y + 1.6, sp.z + 6.5), V(sp.x + 0.8, sp.y + 1.2, sp.z + 4.6), V(sp.x, sp.y + 0.9, sp.z), V(sp.x, sp.y + 0.9, sp.z), 0.03); items({ name: 'bro', char: bro, air: true }); });
  // 10. the fire truck ladder was too short: nobody could reach him
  shot(S0(10), day, (t) => { const u = t - S0(10); wheelAt(0); broTop(t, [[S0(10), 'terrified']]); ladderAt(); truck.visible = true;
    place(fire, FX + 4.2, FZ + 7.4, Math.PI + 0.4); fire.pose({ t, idle: 3, blink: autoBlink(t, 4), ...exprAt(u, [[0, 'determined'], [D(10) * 0.5, 'worried']]), ...mixPose(gesture('pointUp', t, S0(10) + 0.2, D(10) * 0.45), gesture('shrug', t, MID(10, 0.55), D(10) * 0.45)) });
    camLerp(day, t, S0(10), S1(10) + 0.3, V(FX + 9, 1.6, FZ + 16), V(FX + 8, 2.0, FZ + 14), V(FX + 2.5, 8, FZ + 2), V(FX + 1.5, 12, FZ + 1), 0.03); items(fire); });
  // 11. and then the wind started rocking his seat
  shot(S0(11), day, (t) => { const tw = BEATS.wind, sw = 0.3 * Math.sin((t - tw) * 4.2) * seg(t, tw, tw + 1); wheelAt(0, sw); broTop(t, [[S0(11), 'terrified']], sw * 0.9, { tears: 1 });
    const sp = topSeat(); camLerp(day, t, S0(11), S1(11) + 0.3, V(sp.x - 2.4, sp.y + 0.4, sp.z + 4.4), V(sp.x - 1.8, sp.y + 0.6, sp.z + 3.8), V(sp.x, sp.y + 0.6, sp.z), V(sp.x, sp.y + 0.6, sp.z), 0.06); items({ name: 'bro', char: bro, air: true }); });
  // the two of them in front of the wheel, face to face (shots 12-15)
  const duo = (t, eH, eG, gH, gG, yaw = 1) => { place(hero, RX + 1.1, RZ, -Math.PI / 2 * yaw + Math.PI * (1 - yaw)); place(gramps, RX - 1.1, RZ, Math.PI / 2 * yaw + Math.PI * (1 - yaw));
    hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, eH), ...(gH ? mixPose(...gH) : { idle: 1 }) }); gramps.pose({ t, blink: autoBlink(t, 2), ...exprAt(t, eG), ...(gG ? mixPose(...gG) : { idle: 2 }) }); };
  // 12. Grandpa looked at me; I looked at Grandpa; we both nodded
  shot(S0(12), day, (t) => { const u = t - S0(12), a = MID(12, 0.35), b = MID(12, 0.68); wheelAt(0, 0.2 * Math.sin(t * 4.2)); duo(t, [[S0(12), 'worried'], [b, 'determined']], [[S0(12), 'worried'], [a + 0.3, 'determined']], [gesture('nodYes', t, b, 0.9)], [gesture('nodYes', t, b, 0.9)]);
    backHair(hero, 'hero', 1.5, t * 3); backHair(gramps, 'gramps', 3.2, t * 2); upHair(hero, 'hero', 1.15); upHair(gramps, 'gramps', 0.5);
    if (t < a) close(day, gramps, t, S0(12), a, 2.6, 2.3, -0.9, 0.1); else if (t < b) close(day, hero, t, a, b, 2.4, 2.1, 0.9, 0.1); else camLerp(day, t, b, S1(12) + 0.3, V(RX, 1.9, RZ + 8.0), V(RX, 1.8, RZ + 7.2), V(RX, 1.3, RZ), V(RX, 1.3, RZ), 0.02); items(hero, gramps); });
  // 13. Grandpa said: I heard you ate my last cookie (hero gets angry, hair pops)
  shot(S0(13), day, (t) => { const tc = BEATS.cookie; wheelAt(0); duo(t, [[S0(13), 'determined'], [tc - 0.2, 'furious']], [[S0(13), 'smug']], null, [gesture('point', t, S0(13) + 0.2, D(13))]); gramps.pose({ t, blink: autoBlink(t, 2), talk: 0.8, ...exprAt(t, [[S0(13), 'smug']]), ...mixPose(gesture('point', t, S0(13) + 0.2, D(13))) });
    backHair(hero, 'hero', grow(t, [tc], 1.2, 1.5), t * 3); backHair(gramps, 'gramps', 3.2, t * 2); upHair(hero, 'hero', grow(t, [tc], 0.5, 1.15)); upHair(gramps, 'gramps', 0.5); headSpark(hero, t, tc);
    close(day, hero, t, S0(13), S1(13) + 0.3, 3.0, 2.6, 1.05, 0.25); items(hero, gramps); });
  // 14. I said: I heard you called my video games stupid (grandpa furious)
  shot(S0(14), day, (t) => { const ts = BEATS.stupid; wheelAt(0); duo(t, [[S0(14), 'smug']], [[S0(14), 'suspicious'], [ts - 0.2, 'furious']], [gesture('point', t, S0(14) + 0.2, D(14))], null); hero.pose({ t, blink: autoBlink(t, 1), talk: 0.8, ...exprAt(t, [[S0(14), 'smug']]), ...mixPose(gesture('point', t, S0(14) + 0.2, D(14))) });
    backHair(hero, 'hero', 2.7, t * 3); backHair(gramps, 'gramps', grow(t, [ts], 1.2, 3.2), t * 2); upHair(hero, 'hero', 1.65); upHair(gramps, 'gramps', grow(t, [ts], 0.5, 0.5)); headSpark(gramps, t, ts);
    close(day, gramps, t, S0(14), S1(14) + 0.3, 3.0, 2.6, -1.05, 0.25); items(hero, gramps); });
  // 15. our hair shot up into the sky: ten feet, twenty, fifty! (height label)
  shot(S0(15), day, (t) => { const B = BEATS.shoot, L = lerp(0, 4, seg(t, B[0], B[1])) + lerp(0, 4, seg(t, B[1], B[2])) + lerp(0, 10, seg(t, B[2], B[3] + 0.3)); wheelAt(0, 0.2 * Math.sin(t * 4.2));
    duo(t, [[S0(15), 'furious']], [[S0(15), 'furious']], [{ shake: 0.6, arms: { L: [-0.3, 0.5], R: [-0.3, -0.5] } }], [{ shake: 0.6, arms: { L: [-0.3, 0.5], R: [-0.3, -0.5] } }], 0);
    upHair(hero, 'hero', L * 0.95); upHair(gramps, 'gramps', L); label = t > B[3] ? '50 FEET!' : t > B[2] ? '20 FEET' : t > B[1] ? '10 FEET' : null;
    const k = seg(t, S0(15), S1(15)); camLerp(day, t, S0(15), S1(15) + 0.3, V(RX + 2.4, 1.0, RZ + 7), V(RX + 3.5, 1.2, RZ + 13), V(RX, 2.5, RZ), V(RX, 9, RZ - 3), 0.03); items(hero, gramps); });
  // 16. we twisted it together into one giant rope (rope reaches the top gondola)
  const ropeTop = () => topSeat().add(V(0, 0.9, 0.9));
  shot(S0(16), day, (t) => { const k = seg(t, S0(16) + 0.1, MID(16, 0.8)), top = ropeTop(); wheelAt(0, 0.15 * Math.sin(t * 4.2) * (1 - k)); broTop(t, [[S0(16), 'scared'], [MID(16, 0.8), 'surprised']]);
    duo(t, [[S0(16), 'determined']], [[S0(16), 'determined']], [gesture('pointUp', t, S0(16), D(16))], [gesture('pointUp', t, S0(16), D(16))], 0);
    const hh = headP(hero), hg = headP(gramps), mid = hh.clone().lerp(hg, 0.5).add(V(0, 18, 0)), tw = (s) => V(0.3 * Math.sin(t * 6 + s), 0, 0.3 * Math.cos(t * 6 + s));
    upHair(hero, 'hero', 0, mid.clone().lerp(top, k).add(tw(0).multiplyScalar(1 - k * 0.5))); upHair(gramps, 'gramps', 0, mid.clone().lerp(top, k).add(tw(Math.PI).multiplyScalar(1 - k * 0.5)));
    camLerp(day, t, S0(16), S1(16) + 0.3, V(RX + 7, 3, RZ + 14), V(RX + 6, 4, RZ + 12), V(RX, 9, RZ - 3), V(RX, 10, RZ - 5), 0.03); items(hero, gramps); });
  // 17. and my brother slid all the way down, like a slide
  shot(S0(17), day, (t) => { const ts = BEATS.slide, tl = BEATS.land, top = ropeTop(), k = seg(t, ts, tl); wheelAt(0);
    duo(t, [[S0(17), 'determined'], [tl, 'happy']], [[S0(17), 'determined'], [tl, 'happy']], [{ arms: { L: [-0.3, 0.4], R: [-0.3, -0.4] } }], [{ arms: { L: [-0.3, 0.4], R: [-0.3, -0.4] } }], 0);
    const hh = headP(hero), hg = headP(gramps); upHair(hero, 'hero', 0, top.clone().add(V(0.12, 0, 0))); upHair(gramps, 'gramps', 0, top.clone().add(V(-0.12, 0, 0)));
    const bot = hh.clone().lerp(hg, 0.5).add(V(0, 0.4, 0.8)), p = top.clone().lerp(bot, k); if (t < ts) broTop(t, [[S0(17), 'nervous']]);
    else { place(bro, p.x, p.z + 0.25, 0, Math.max(0, p.y - 0.6)); bro.root.rotation.x = k < 1 ? -0.5 : 0; bro.pose({ t, sit: k < 1 ? 1 : 0, blink: 0, ...exprAt(t, [[ts, 'excited'], [tl + 0.2, 'laugh']]), arms: { L: [-0.3, 2.4], R: [-0.3, -2.4] } }); if (k >= 1) place(bro, RX, RZ + 1.2, 0); }
    if (t < MID(17, 0.55)) camLerp(day, t, S0(17), MID(17, 0.55), V(RX + 5, 9, RZ + 6), V(RX + 4.5, 7, RZ + 7), V(RX, 12, RZ - 4), V(RX, 6, RZ - 1), 0.03);
    else camLerp(day, t, MID(17, 0.55), S1(17) + 0.3, V(RX + 3.2, 1.8, RZ + 5.6), V(RX + 2.6, 1.6, RZ + 5.0), V(RX, 1.6, RZ + 0.6), V(RX, 1.3, RZ + 0.8), 0.03); items(hero, gramps); });
  // 18. the whole fair went crazy; everybody cheered
  shot(S0(18), day, (t) => { const u = t - S0(18); wheelAt(0); duo(t, [[S0(18), 'laugh']], [[S0(18), 'proud']], [gesture('cheer', t, S0(18), D(18))], [gesture('proud', t, S0(18), D(18))], 0); backHair(hero, 'hero', 4, t * 3); backHair(gramps, 'gramps', 6, t * 2);
    place(bro, RX, RZ + 0.9, 0); bro.pose({ t, blink: autoBlink(t, 3), ...exprAt(u, [[0, 'laugh']]), ...mixPose(gesture('jump', t, S0(18) + 0.2, 0.7)) });
    fairCrowd(t, u, (i) => [[0, i % 2 ? 'laugh' : 'excited']], (i) => gesture(i % 2 ? 'clap' : 'cheer', t, S0(18) + 0.1 * i, D(18)));
    camLerp(day, t, S0(18), S1(18) + 0.3, V(RX + 1.5, 2.6, RZ - 4.6), V(RX + 1.0, 2.4, RZ - 4.0), V(RX, 1.3, RZ + 1.4), V(RX, 1.3, RZ + 1.4), 0.03); items(hero, gramps, bro, ...CROWD); });
  // 19. then the barber walked over with his scissors, smiling
  shot(S0(19), day, (t) => { const u = t - S0(19), z = lerp(RZ + 7, RZ + 3.4, seg(t, S0(19), MID(19, 0.6))); place(barber, RX + 0.3, z, Math.PI, 0.12); barber.pose({ t, dist: (z - RZ) * -1, gait: 1 - seg(t, MID(19, 0.5), MID(19, 0.65)), blink: autoBlink(t, 3), ...exprAt(u, [[0, 'smile'], [D(19) * 0.55, 'smug']]), arms: { R: [-1.2, 0.1] } });
    scD.visible = true; { const hp = headP(barber), cut = Math.abs(Math.sin(t * 9)) * seg(t, BEATS.snip - 0.3, BEATS.snip); scD.position.set(hp.x - 0.35, hp.y - 0.85, hp.z - 0.6); scD.rotation.set(0, Math.PI + 0.3 * cut, 0); } sparkAt(scD, t, BEATS.snip);
    close(day, barber, t, S0(19), S1(19) + 0.3, 3.0, 2.4, -0.3, 0.1); items(barber); });
  // 20. that day he made enough money for a fourth boat (poster: 3 -> 4 boats, pile of hair)
  shot(S0(20), ind, (t) => { const u = t - S0(20), tc = BEATS.cash; boats3.visible = t < tc; boats4.visible = t >= tc; sparkAt(boats4, t, tc); place(barber, 41.6, -2.4, -0.25); barber.pose({ t, idle: 3, blink: autoBlink(t, 3), ...exprAt(t, [[S0(20), 'smug'], [tc, 'laugh']]), ...mixPose(gesture('cheer', t, tc, D(20))) });
    { const P = hsI.hero; strand(P[0], V(39.0, 0.3, -0.6), V(39.0, 0.3, 1.8), 1.6, 0.6); strand(hsI.gramps[0], V(40.4, 0.3, 0.4), V(38.4, 0.3, 0.8), 1.6, 0.6); }
    camLerp(ind, t, S0(20), S1(20) + 0.3, V(42.2, 2.4, 2.6), V(42.6, 2.6, 1.8), V(42.2, 2.2, -2.6), V(42.8, 2.6, -4.4), 0.02); ind.focus(4, 0.0007); items(barber); });
  // 21. now Grandpa and I are the town's official emergency rope (in front of the fire truck)
  shot(S0(21), day, (t) => { const u = t - S0(21); truck.visible = true; place(hero, FX + 4.4, FZ + 10.8, 0.2); place(gramps, FX + 2.4, FZ + 10.6, 0.0);
    hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'proud']]), ...mixPose(gesture('proud', t, S0(21), D(21))) }); gramps.pose({ t, blink: autoBlink(t, 2), ...exprAt(u, [[0, 'neutral'], [D(21) * 0.6, 'smile']]), ...mixPose(gesture('nodYes', t, MID(21, 0.5), 0.9)) });
    backHair(hero, 'hero', 1.5, t * 3); backHair(gramps, 'gramps', 2.2, t * 2); label = 'EMERGENCY ROPE';
    camLerp(day, t, S0(21), S1(21) + 0.3, V(FX + 3.2, 1.7, FZ + 16.6), V(FX + 3.3, 1.6, FZ + 15.4), V(FX + 3.6, 1.5, FZ + 9.4), V(FX + 3.5, 1.5, FZ + 9.4), 0.02); items(hero, gramps); });
  // 22. we just have to keep arguing, which is honestly very easy
  shot(S0(22), day, (t) => { const u = t - S0(22), beats = [S0(22) + 0.4, MID(22, 0.45), MID(22, 0.8)]; wheelAt(0); duo(t, [[S0(22), 'angry'], [MID(22, 0.6), 'furious']], [[S0(22), 'furious'], [MID(22, 0.7), 'angry']], [gesture('point', t, S0(22) + 0.1, D(22))], [gesture('shakeNo', t, S0(22) + 0.2, D(22))]);
    hero.pose({ t, blink: autoBlink(t, 1), talk: 0.8, ...exprAt(t, [[S0(22), 'angry'], [MID(22, 0.6), 'furious']]), ...mixPose(gesture('point', t, S0(22) + 0.1, D(22))) });
    backHair(hero, 'hero', grow(t, beats, 0.5, 1.2), t * 3); backHair(gramps, 'gramps', grow(t, beats, 0.5, 2.6), t * 2); upHair(hero, 'hero', grow(t, beats, 0.3, 0.2)); upHair(gramps, 'gramps', grow(t, beats, 0.3, 0.3)); beats.forEach((b) => { headSpark(hero, t, b); headSpark(gramps, t, b + 0.15); });
    camLerp(day, t, S0(22), S1(22) + 0.3, V(RX + 0.6, 1.9, RZ + 7.8), V(RX + 0.3, 1.8, RZ + 7.0), V(RX, 1.3, RZ), V(RX, 1.3, RZ), 0.03); items(hero, gramps); });
  // 23. so tell me... what makes you angry the fastest? (back to the opening: loops)
  shot(S0(23), day, (t) => hook(t, S0(23), DURATION, MID(23, 0.7), true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); [ctrl, blanket, boats3, boats4, scissors, scD, bus, ballM, truck, ladder, ...CARS, ...Object.values(hsD).flat(), ...Object.values(hsI).flat()].forEach((o) => { o.visible = false; });
    wheelAt(0); curItems = []; sparks = []; label = null; flashA = 0; counting = null; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; curPools = curStage === day ? hsD : hsI; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      curStage = SH[i][1]; curPools = curStage === day ? hsD : hsI; reset(); SH[i][2](t);
      if (curStage === day) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      const pill = (txt) => { const y = H * 0.12; ctx.save(); ctx.font = `900 ${W * 0.065}px Nunito`; const w = ctx.measureText(txt).width + W * 0.1, h = W * 0.12; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (counting) pill(['1...', '1... 2...', '1... 2... 3...'][counting - 1]);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${0.8 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['angry', 'hair', 'foot', 'calm', 'smile', 'hugs', 'barber', 'richest', 'boats', 'grumpiest', 'blanket', 'boom', 'ten', 'three', 'fair', 'terrible', 'stuck', 'top', 'short', 'wind', 'nodded', 'cookie', 'stupid', 'sky', 'twenty', 'fifty', 'rope', 'slid', 'slide', 'cheered', 'scissors', 'fourth', 'emergency', 'arguing', 'easy', 'fastest'] });
      if (t > S1(23) - 0.2) drawLogo(ctx, W * 0.5, H * 0.22, W * 0.16 * backOut(clamp((t - S1(23) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
