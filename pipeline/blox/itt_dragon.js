// In This Town ep.19 "the eraser" (sequel of "whatever you draw becomes real"): same town, new complete story. Roblox style kit v7.
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, smooth, PAL, tree } from './kit.js';
import { SENT, WORDS, VDUR } from './dragon_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments shared with sound.py (keep the same formulas there)
export const BEATS = { pop: [MID(0, 0.55), MID(2, 0.3), MID(6, 0.35), MID(15, 0.35)], roar: [MID(10, 0.7), MID(16, 0.3)], fire: [MID(12, 0.55), MID(13, 0.55)], erase: MID(18, 0.6), puff: MID(20, 0.62) };

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30 });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  const town = buildTown(day.scene, { clear: [-100, 20] });
  const DS = day.scene, IS = ind.scene;
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); };
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15) => { sc.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), x, y, z - 0.03)); sc.add(at(decal(logoTex(), s, s), x, y, z)); };
  const pop = (o, t, t0, d = 0.35) => { const k = backOut(clamp((t - t0) / d)); o.visible = t >= t0; o.scale.setScalar(Math.max(0.001, k)); };

  // ---------- art class (ind, x=0): tables, easels, 3 fire extinguishers ----------
  room(IS, { w: 14, d: 11, window: 'back', winX: 3, wall: '#f2e6c9', floor: '#9c6a3c' }); light(IS, 0);
  for (let k = 0; k < 3; k++) { const x = -5.6 + k * 0.9; IS.add(at(cyl(0.2, 0.2, 0.8, '#d62828', { coat: 1, rough: 0.25 }), x, 1.6, -5.2)); IS.add(at(cyl(0.06, 0.06, 0.15, '#1d1d22'), x, 2.07, -5.2)); IS.add(at(rbox(0.1, 0.3, 0.06, '#1d1d22', 0.02), x + 0.15, 2.0, -5.15)); }
  const fx = sign('IN CASE OF DRAGON', '#ffffff', '#d62828', 2.6, 0.5, 0.42); fx.position.set(-4.7, 2.5, -5.38); IS.add(fx);
  IS.add(at(rbox(3.2, 0.12, 1.6, '#c9a46a', 0.04), 0.5, 1.0, -1.0)); for (const [x, z] of [[-1.4, -0.6], [1.4, -0.6], [-1.4, 0.6], [1.4, 0.6]]) IS.add(at(rbox(0.12, 1.0, 0.12, '#7a5232', 0.03), 0.5 + x, 0.5, -1.0 + z));
  const easel = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; for (const s of [-1, 1]) g.add(rot(at(rbox(0.1, 2.6, 0.1, '#8a5a33', 0.03), s * 0.5, 1.3, 0), -0.12, 0, s * 0.1)); g.add(at(rbox(1.3, 1.0, 0.05, '#ffffff', 0.01), 0, 1.75, 0.18)); IS.add(g); };
  easel(4.2, -3.6, -0.4); easel(-2.8, -3.8, 0.3);
  logoOn(IS, 3.6, 3.4, -5.38, 1.1);
  // cafeteria corner (ind, x=40)
  room(IS, { w: 12, d: 10, window: 'back', winX: -2.5, wall: '#d9eef0', floor: '#9aa4ad' }).group.position.x = 40; light(IS, 40);
  IS.add(at(rbox(4.0, 0.12, 1.6, '#e8e4da', 0.04), 40, 1.0, -0.8)); for (const [x, z] of [[-1.8, -0.6], [1.8, -0.6], [-1.8, 0.6], [1.8, 0.6]]) IS.add(at(rbox(0.12, 1.0, 0.12, '#5a5f6a', 0.03), 40 + x, 0.5, -0.8 + z));
  const candy = [0, 1, 2, 3, 4, 5].map((k) => { const m = ball(0.17, ['#ff5d8f', '#ffb703', '#3a86ff', '#7bc043', '#9b5de5', '#e63946'][k], { coat: 1, rough: 0.2 }); m.position.set(39.0 + k * 0.4, 1.25, -0.8 + (k % 2) * 0.2); IS.add(m); return m; });
  logoOn(IS, 43.6, 3.0, -4.85, 1.0);
  // Tyler's no-pencil room (ind, x=-40)
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.5, wall: '#c9d6e8', floor: '#8a5a33' }).group.position.x = -40; light(IS, -40);
  IS.add(at(rbox(3.0, 0.12, 1.5, '#7a4a2a', 0.04), -40, 1.0, -1.6)); for (const [x, z] of [[-1.3, -0.6], [1.3, -0.6], [-1.3, 0.6], [1.3, 0.6]]) IS.add(at(rbox(0.12, 1.0, 0.12, '#5a3a22', 0.03), -40 + x, 0.5, -1.6 + z));
  IS.add(at(rbox(0.7, 0.45, 0.6, '#5a3a22', 0.05), -40, 0.225, -0.3));
  const noPen = sign('NO PENCILS UNTIL 30', '#d62828', '#ffffff', 3.4, 0.7, 0.42); noPen.position.set(-40, 3.4, -4.86); IS.add(noPen);
  logoOn(IS, -43.6, 3.0, -4.85, 1.0);

  // ---------- paper + pencil + eraser props ----------
  const paper = (w = 0.9, h = 0.65) => { const g = new THREE.Group(); g.add(rbox(w, 0.02, h, '#ffffff', 0.005)); return g; };
  const sketch = paper(); IS.add(sketch); const sketchD = paper(1.2, 0.85); DS.add(sketchD);
  const pencil = () => { const g = new THREE.Group(); g.add(rot(at(cyl(0.04, 0.04, 0.6, '#ffb703'), 0, 0, 0), Math.PI / 2, 0, 0)); g.add(rot(at(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 12), new THREE.MeshStandardMaterial({ color: '#f2d2a0' })), 0, 0, 0.36), Math.PI / 2, 0, 0)); return g; };
  const penI = pencil(); IS.add(penI); const penD = pencil(); DS.add(penD);
  const eraserG = () => rbox(0.5, 0.22, 0.3, '#ff8fb1', 0.08, { rough: 0.9, coat: 0 });
  const eraI = eraserG(); IS.add(eraI); const eraD = eraserG(); DS.add(eraD);
  const handAt = (c, o, fwd = 0.6, side = -0.35, dy = -0.95) => { const hp = headP(c), yaw = c.root.rotation.y, f = V(Math.sin(yaw), 0, Math.cos(yaw)), s = V(Math.cos(yaw), 0, -Math.sin(yaw)); o.visible = true; o.position.copy(hp).addScaledVector(f, fwd).addScaledVector(s, side).add(V(0, dy * c.height / 2.34, 0)); o.rotation.set(0, yaw, 0); };

  // ---------- drawn things ----------
  const potato = new THREE.Group(); { const b = ball(0.5, '#b08850', { rough: 0.9, coat: 0 }); b.scale.set(1.3, 0.8, 0.9); b.position.y = 0.55; potato.add(b); for (const [x, z] of [[-0.35, 0.25], [0.35, 0.25], [-0.35, -0.25], [0.35, -0.25]]) potato.add(at(rbox(0.12, 0.3, 0.12, '#8a6a3a', 0.04), x, 0.15, z)); for (const s of [-1, 1]) potato.add(at(ball(0.07, '#18181c'), s * 0.18, 0.75, 0.42)); DS.add(potato); }
  const shoebox = new THREE.Group(); { shoebox.add(at(rbox(2.4, 1.6, 2.0, '#d9a066', 0.03), 0, 0.8, 0)); shoebox.add(at(rbox(2.5, 0.2, 2.1, '#c98a4e', 0.03), 0, 1.7, 0)); shoebox.add(at(rbox(0.5, 0.9, 0.05, '#7a4a2a', 0.02), 0, 0.45, 1.01)); DS.add(shoebox); }
  const roundCat = new THREE.Group(); { roundCat.add(ball(0.42, '#f2a541', { rough: 0.8, coat: 0 })); for (const s of [-1, 1]) { roundCat.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 4), new THREE.MeshStandardMaterial({ color: '#f2a541' })), s * 0.2, 0.42, 0)); roundCat.add(at(ball(0.06, '#18181c'), s * 0.14, 0.08, 0.38)); } DS.add(roundCat); }
  // a badly drawn person: flat stick figure that walks
  const stick = new THREE.Group(); { const M = '#1d1d22'; stick.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 6, 20), new THREE.MeshStandardMaterial({ color: M })), 0, 2.15, 0)); stick.add(at(rbox(0.08, 1.0, 0.08, M, 0.02), 0, 1.3, 0)); for (const s of [-1, 1]) { stick.add(at(ball(0.05, M), s * 0.12, 2.22, 0.02)); }
    stick.userData.L = []; for (const [x, y, len] of [[-0.2, 0.8, 0.85], [0.2, 0.8, 0.85], [-0.3, 1.6, 0.7], [0.3, 1.6, 0.7]]) { const g = new THREE.Group(); g.position.set(x * 0.3, y, 0); g.add(at(rbox(0.07, len, 0.07, M, 0.02), 0, -len / 2, 0)); stick.add(g); stick.userData.L.push(g); } DS.add(stick); }
  // big net and steel cage
  const net = new THREE.Group(); { for (let k = -4; k <= 4; k++) { net.add(at(rbox(0.08, 0.08, 9, '#e8e4da', 0.02), k, 0, 0)); net.add(at(rbox(9, 0.08, 0.08, '#e8e4da', 0.02), 0, 0, k)); } DS.add(net); }
  const cage = new THREE.Group(); { for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; cage.add(at(cyl(0.1, 0.1, 7, '#8a8f99', { metal: 0.7, rough: 0.3 }), Math.cos(a) * 4.5, 3.5, Math.sin(a) * 4.5)); } cage.add(at(new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.15, 6, 32), new THREE.MeshStandardMaterial({ color: '#8a8f99', metalness: 0.7 })), 0, 7, 0)); cage.children[cage.children.length - 1].rotation.x = Math.PI / 2; DS.add(cage); }
  const cageMats = []; cage.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); cageMats.push(m.material); } });
  // the bad ladder: crooked rails, rungs at odd spacings
  const ladder = new THREE.Group(); { const Hl = 11; for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const y0 = k * Hl / 6; ladder.add(rot(at(rbox(0.14, Hl / 6 + 0.1, 0.14, '#b9793d', 0.03), s * (0.6 + 0.08 * Math.sin(k * 2.3 + s)), y0 + Hl / 12, 0), 0, 0, 0.06 * Math.sin(k * 1.7 + s * 2))); }
    let y = 0.4; while (y < Hl - 0.3) { ladder.add(rot(at(rbox(1.4, 0.1, 0.12, '#b9793d', 0.03), 0.03 * Math.sin(y * 5), y, 0), 0, 0, 0.12 * Math.sin(y * 3.1))); y += 0.35 + 0.5 * Math.abs(Math.sin(y * 7.3)); } DS.add(ladder); }

  // ---------- the dragon (rigged from blocks; local front = +z) ----------
  const dragon = new THREE.Group(); const DR = {};
  { const G = '#3f8f4a', G2 = '#2f6b38', B = '#e8c95a', body = new THREE.Group(); dragon.add(body); DR.body = body;
    body.add(at(rbox(2.2, 1.9, 3.8, G, 0.5), 0, 2.4, 0)); body.add(at(rbox(1.8, 0.5, 3.0, B, 0.2), 0, 1.5, 0.2));
    for (let k = 0; k < 5; k++) body.add(rot(at(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 4), new THREE.MeshStandardMaterial({ color: '#e63946' })), 0, 3.45, -1.4 + k * 0.7), 0, Math.PI / 4, 0));
    DR.legs = []; for (const [x, z] of [[-0.85, 1.2], [0.85, 1.2], [-0.85, -1.2], [0.85, -1.2]]) { const l = new THREE.Group(); l.position.set(x, 1.8, z); l.add(at(rbox(0.6, 1.8, 0.7, G2, 0.2), 0, -0.9, 0)); l.add(at(rbox(0.7, 0.25, 0.9, G2, 0.1), 0, -1.7, 0.15)); body.add(l); DR.legs.push(l); }
    const neck = new THREE.Group(); neck.position.set(0, 3.0, 1.6); body.add(neck); DR.neck = neck; neck.add(rot(at(rbox(0.9, 2.0, 0.9, G, 0.3), 0, 0.9, 0.35), 0.35, 0, 0));
    const head = new THREE.Group(); head.position.set(0, 1.9, 0.75); neck.add(head); DR.head = head;
    head.add(at(rbox(1.3, 0.9, 1.4, G, 0.3), 0, 0.15, 0.2)); head.add(at(rbox(1.0, 0.45, 1.1, G, 0.2), 0, 0.05, 1.1));
    const jaw = new THREE.Group(); jaw.position.set(0, -0.2, 0.5); head.add(jaw); DR.jaw = jaw; jaw.add(at(rbox(0.95, 0.25, 1.3, B, 0.12), 0, -0.05, 0.55));
    for (const s of [-1, 1]) { head.add(at(rbox(0.36, 0.36, 0.12, '#ffffff', 0.1), s * 0.38, 0.45, 0.88)); head.add(at(rbox(0.18, 0.24, 0.1, '#18181c', 0.05), s * 0.38, 0.43, 0.95)); head.add(rot(at(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.6, 5), new THREE.MeshStandardMaterial({ color: '#f4f1ea' })), s * 0.4, 0.8, -0.3), -0.6, 0, s * 0.2)); head.add(at(rbox(0.1, 0.1, 0.05, '#18181c', 0.02), s * 0.2, 0.2, 1.67)); }
    DR.wings = []; for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 1.0, 3.2, 0); w.add(at(rbox(3.4, 0.12, 2.2, '#5fae6a', 0.06), s * 1.7, 0, -0.2)); for (let k = 0; k < 3; k++) w.add(at(rbox(0.12, 0.16, 2.3, G2, 0.04), s * (0.9 + k * 1.0), 0.04, -0.2)); body.add(w); DR.wings.push(w); }
    DR.tail = []; let par = body, z = -1.9, y = 2.4; for (let k = 0; k < 5; k++) { const seg_ = new THREE.Group(); seg_.position.set(0, k === 0 ? y : 0, k === 0 ? z : -0.9); seg_.add(at(rbox(0.9 - k * 0.14, 0.8 - k * 0.12, 1.0, G, 0.25), 0, 0, -0.45)); par.add(seg_); par = seg_; DR.tail.push(seg_); }
    DS.add(dragon); }
  const fireM = new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const fireCore = new THREE.MeshBasicMaterial({ color: '#fff2a8', transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const fireG = new THREE.ConeGeometry(1.0, 6, 16, 1, true); fireG.translate(0, -3, 0); fireG.rotateX(-Math.PI / 2);   // apex at origin, opens toward +z
  const fire = new THREE.Group(); fire.add(new THREE.Mesh(fireG, fireM)); const fc = new THREE.Mesh(fireG, fireCore); fc.scale.set(0.45, 0.45, 0.8); fire.add(fc); DR.jaw.add(fire); fire.position.set(0, 0.05, 1.2);
  const fireL = new THREE.PointLight('#ff9a3a', 0, 25, 1.4); DS.add(fireL);
  const smoke = [0, 1, 2, 3].map((k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), new THREE.MeshStandardMaterial({ color: '#b8bcc4', transparent: true, opacity: 0.8 })); DS.add(m); return m; });
  const crumbs = [0, 1, 2, 3, 4, 5].map(() => { const m = rbox(0.08, 0.06, 0.06, '#ff8fb1', 0.02); DS.add(m); return m; });
  const kidsRide = [];
  // town hall: buildTown puts it at (-4, 0, -104); roof top ~ y 9.75, front face z = -99.5
  const HALLZ = -104, ROOFY = 9.75, DX = 4.5, LX = 2.0;
  const dragonPose = (t, o = {}) => { const { x = DX, y = ROOFY, z = HALLZ, yaw = 0, fly = 0, flap = 0, mouth = 0, look = 0, walk = 0, s = 1, nod = 0, laugh = 0 } = o;
    dragon.visible = true; dragon.position.set(x, y, z); dragon.rotation.y = yaw; dragon.scale.setScalar(s);
    DR.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.25 + flap * 0.6 * Math.sin(t * 9) + (1 - flap) * 0.1 * Math.sin(t * 1.5)); });
    DR.legs.forEach((l, i) => { l.rotation.x = walk * 0.4 * Math.sin(t * 6 + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) + fly * 0.5; });
    DR.tail.forEach((sg, i) => { sg.rotation.y = 0.18 * Math.sin(t * 2 - i * 0.6); sg.rotation.x = 0.05 + fly * 0.06; });
    DR.neck.rotation.x = -0.1 + nod + laugh * 0.12 * Math.sin(t * 14); DR.neck.rotation.y = look; DR.jaw.rotation.x = 0.55 * Math.max(mouth, laugh * Math.abs(Math.sin(t * 14))); DR.body.position.y = fly * 0.2 * Math.sin(t * 9); };
  const fireOn = (k, len = 1) => { fire.visible = k > 0.02; fire.scale.set(Math.max(k, 0.001), Math.max(k, 0.001), Math.max(k * len, 0.001)); const p = new THREE.Vector3(); fire.getWorldPosition(p); fireL.position.copy(p); fireL.intensity = 40 * k; };

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.8, skin: PAL.skins[1], hair: '#b5451d', hair2: '#d0602a', style: 'blkMessy', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550', freckles: true });
  const tyler = makeChar({ name: 'tyler', height: 0.84, skin: PAL.skins[3], hair: '#1d1b1f', hair2: '#3a2618', style: 'blkSwoop', shirt: '#9b5de5', face: 'blkSmug', pants: '#3a3d44', hat: 'beanie', hatColor: '#e63946' });
  const fireman = makeChar({ name: 'fire', skin: PAL.skins[0], hair: '#5a3a22', style: 'blkBuzz', shirt: '#d62828', top: 'jacket', inner: '#ffb703', face: 'blkSharp', moustache: true, pants: '#2b2b33', hat: 'cap', hatColor: '#d62828' });
  const cop = makeChar({ name: 'cop', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#2b3f7a', face: 'blkTired', pants: '#1d2340', hat: 'cap', hatColor: '#1d2340' });
  const KIDS = [
    makeChar({ name: 'k1', height: 0.8, skin: PAL.skins[0], hair: '#c9a046', style: 'blkBob', shirt: '#ff8fb1', face: 'blkSoft', lash: true }),
    makeChar({ name: 'k2', height: 0.8, skin: PAL.skins[2], hair: '#3a2618', style: 'blkSpikes', shirt: '#7bc043', face: 'blkWide' }),
    makeChar({ name: 'k3', height: 0.75, skin: PAL.skins[5], hair: '#1d1b1f', style: 'blk', shirt: '#ffb703', face: 'blkSmug', hat: 'cap', hatColor: '#3a86ff' }),
  ];
  const CROWD = [
    makeChar({ name: 'c1', skin: PAL.skins[1], hair: '#7a3d1d', style: 'blkLong', shirt: '#3a86ff', face: 'blkSoft', lash: true }),
    makeChar({ name: 'c2', skin: PAL.skins[3], hair: '#d0d0d8', style: 'blkBuzz', shirt: '#8a6a4a', top: 'jacket', inner: '#ffffff', face: 'blkTired', moustache: true }),
    makeChar({ name: 'c3', skin: PAL.skins[2], hair: '#1d1b1f', style: 'blkMessy', shirt: '#2a9d8f', face: 'blkSharp', hat: 'bucket', hatColor: '#ffb703' }),
  ];
  const ALL = [hero, tyler, fireman, cop, ...KIDS, ...CROWD];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.root.scale.setScalar(s); };
  let curStage = ind, curItems = [], sparks = [], flashA = 0;
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, -0.3, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char ? c : { name: c.name, char: c })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const drawing = (c, t, t0, d) => ({ arms: { R: [-1.0 + 0.12 * Math.sin(t * 18) * seg(t, t0, t0 + 0.2) * (1 - seg(t, t0 + d, t0 + d + 0.2)), -0.25], Rw: 1, L: [-0.9, 0.2], Lw: 1 }, nod: 0.3 });
  const sparkAt = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  // hero holding sketchbook and drawing (outdoors / indoors)
  const holdSketch = (c, sk, pen, t, t0, d) => { handAt(c, sk, 0.55, 0, -0.85); sk.rotation.set(-0.5, c.root.rotation.y, 0); handAt(c, pen, 0.6, -0.15 + 0.05 * Math.sin(t * 18) * (t > t0 && t < t0 + d ? 1 : 0), -0.75); pen.rotation.set(0.6, c.root.rotation.y, 0.4); };

  // 0. hook: hero draws on the sidewalk, the drawing pops out real (a red ball bounces off the page); "same town again"
  shot(0, day, (t) => { const tp = BEATS.pop[0]; place(hero, 1.8, 4, 0.3); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[0, 'determined'], [tp, 'surprised'], [tp + 0.8, 'happy']]), ...mixPose(drawing(hero, t, 0, tp)) }); holdSketch(hero, sketchD, penD, t, 0, tp);
    const b = DS.userData.ball ??= (() => { const m = ball(0.25, '#e63946', { coat: 1, rough: 0.2 }); DS.add(m); return m; })(); const hp = headP(hero); const u = clamp((t - tp) / 1.6); b.visible = t > tp; b.position.set(hp.x + 0.6 + u * 1.2, hp.y - 0.6 + 1.4 * Math.abs(Math.sin(u * Math.PI * 2)) * (1 - u) + (1 - u) * 0.0 - u * (hp.y - 0.85), hp.z + 0.5 + u * 0.8); sparkAt(b, t, tp);
    camLerp(day, t, 0, S1(0) + 0.3, V(3.6, 2.1, 7.6), V(3.2, 1.9, 6.6), V(2.0, 1.4, 4.0), V(2.2, 1.3, 4.4), 0.03); day.focus?.(4, 0); items(hero); });
  // 1. art class has three fire extinguishers (pan across the extinguishers + sign)
  shot(S0(1), ind, (t) => { camLerp(ind, t, S0(1), S1(1) + 0.3, V(-6.2, 2.0, -2.2), V(-4.2, 2.0, -2.0), V(-5.6, 1.8, -5.2), V(-4.6, 2.0, -5.2), 0.02); ind.focus(3.2, 0.001); });
  // 2. kids draw candy at lunch, then eat their homework (candy pops onto the table, kid bites the paper)
  shot(S0(2), ind, (t) => { const tp = BEATS.pop[1], te = MID(2, 0.65); place(KIDS[0], 39.4, 0.6, Math.PI, 0); place(KIDS[1], 40.8, 0.6, Math.PI, 0);
    KIDS[0].pose({ t, idle: 2, blink: autoBlink(t, 2), ...exprAt(t, [[S0(2), 'determined'], [tp, 'excited'], [te, 'happy']]), ...mixPose(drawing(KIDS[0], t, S0(2), tp - S0(2))) });
    KIDS[1].pose({ t, idle: 3, blink: autoBlink(t, 3), talk: t > te ? 0.8 : 0, ...exprAt(t, [[S0(2), 'neutral'], [te, 'laugh']]), arms: t > te ? { R: [-2.0, 0.3], Rw: 1 } : undefined, selfOk: 1 });
    candy.forEach((c, k) => pop(c, t, tp + k * 0.08)); if (t > te) { handAt(KIDS[1], sketch, 0.42, -0.05, -0.45); sketch.rotation.set(-1.2, Math.PI, 0); sketch.scale.set(1, 1, 1 - 0.5 * seg(t, te + 0.3, S1(2))); }
    camLerp(ind, t, S0(2), S1(2) + 0.3, V(40.1, 2.7, -4.4), V(40.1, 2.6, -4.0), V(40.1, 2.0, 0.4), V(40.1, 2.0, 0.6), 0.02); ind.focus(3.6, 0.0008); items(...KIDS.slice(0, 2)); });
  // 3. nobody draws people: a bad drawing of a person walks around forever (stick figure strolls, neighbours flinch)
  shot(S0(3), day, (t) => { const u = t - S0(3), z = 2 - 1.2 * u; stick.visible = true; stick.position.set(1.6, 0, z); stick.rotation.y = Math.PI; stick.userData.L.forEach((l, i) => { l.rotation.x = 0.5 * Math.sin(u * 7 + (i % 2) * Math.PI); }); stick.position.y = 0.05 * Math.abs(Math.sin(u * 7));
    place(CROWD[0], 2.9, -3.5, -0.6); CROWD[0].pose({ t, idle: 2, blink: autoBlink(t, 5), ...exprAt(u, [[0, 'neutral'], [0.6, 'scared']]), ...mixPose(gesture('flinch', t, S0(3) + 0.6, D(3))) });
    camLerp(day, t, S0(3), S1(3) + 0.3, V(-0.6, 1.6, -6.0), V(-0.4, 1.7, -7.0), V(1.8, 1.4, 0.5), V(1.9, 1.4, -1.0), 0.03); day.focus?.(6, 0); items(CROWD[0]); });
  // 4. me? I'm the worst artist in this whole town (close, embarrassed)
  shot(S0(4), day, (t) => { const u = t - S0(4); place(hero, 1.8, 4, 0.2); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'neutral'], [0.5, 'embarrassed']]), ...mixPose(gesture('shrug', t, S0(4) + 0.5, D(4))) }); close(day, hero, t, S0(4), S1(4) + 0.3, 3.0, 2.4, -0.25, 0.1); });
  // 5. my dog looks like a potato; my house looks like a shoebox (potato dog waddles in front of the shoebox house)
  shot(S0(5), day, (t) => { const u = t - S0(5), tb = MID(5, 0.45); potato.visible = true; potato.position.set(2.0, 0.05 * Math.abs(Math.sin(u * 8)), 1.0 - 0.6 * u); potato.rotation.y = Math.PI + 0.15 * Math.sin(u * 8); shoebox.visible = true; shoebox.position.set(2.0, 0, -6.0); shoebox.rotation.y = 0; shoebox.scale.setScalar(0.8);
    if (t < tb) shoot(day, V(1.0, 0.9, -2.4), V(2.0, 0.5, 0.6 - 0.6 * u), t, 0.02); else camLerp(day, t, tb, S1(5) + 0.3, V(0.6, 1.6, 0.8), V(0.8, 1.7, 0.2), V(2.0, 0.9, -6.0), V(2.0, 0.9, -6.0), 0.02); day.focus?.(4, 0); });
  // 6. I once drew a cat, and it just rolled away (hero draws, round cat pops out and rolls down the sidewalk)
  shot(S0(6), day, (t) => { const tp = BEATS.pop[2]; place(hero, 1.8, 4, 0.9); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(6), 'determined'], [tp + 0.4, 'blank']]), ...mixPose(drawing(hero, t, S0(6), tp - S0(6))), look: -0.5 * seg(t, tp + 0.4, tp + 0.9) }); holdSketch(hero, sketchD, penD, t, S0(6), tp - S0(6));
    const u = clamp((t - tp) / (S1(6) + 0.3 - tp)); roundCat.visible = t > tp; roundCat.position.set(2.6 - 0.5 * u, 0.42, 4.2 - 7 * u * u); roundCat.rotation.x = -18 * u * u; sparkAt(roundCat, t, tp);
    camLerp(day, t, S0(6), S1(6) + 0.3, V(-1.8, 1.8, 8.6), V(-1.6, 1.7, 7.6), V(2.3, 1.1, 3.4), V(2.2, 0.8, 1.0), 0.03); day.focus?.(4, 0); items(hero); });
  // 7. but I always carry one thing: a giant pink eraser (hero pulls it out, proud)
  shot(S0(7), day, (t) => { const u = t - S0(7), k = seg(t, MID(7, 0.45), MID(7, 0.65)); place(hero, 1.8, 4, 0.2); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'neutral'], [D(7) * 0.55, 'proud']]), arms: { R: [lerp(0, -1.4, k), -0.1], Rw: 1 } });
    handAt(hero, eraD, lerp(0.3, 0.75, k), -0.3, lerp(-1.5, -0.85, k)); eraD.scale.setScalar(1.5); close(day, hero, t, S0(7), S1(7) + 0.3, 2.8, 2.3, 0.2, 0.0); });
  // 8. because whatever you erase disappears too (hero rubs out the potato dog's spare leg... rubs a pebble; a mailbox vanishes)
  shot(S0(8), day, (t) => { const u = t - S0(8), te = MID(8, 0.5); place(hero, 1.8, 2.2, -0.6); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'determined'], [D(8) * 0.6, 'smug']]), ...mixPose(gesture('knock', t, S0(8) + 0.2, D(8) * 0.45)) }); handAt(hero, eraD, 0.7, -0.35, -0.85); eraD.scale.setScalar(1.5);
    const box = DS.userData.cone ??= (() => { const g = new THREE.Group(); g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 16), new THREE.MeshStandardMaterial({ color: '#ff7b1c' })), 0, 0.45, 0)); g.add(at(rbox(0.8, 0.08, 0.8, '#ff7b1c', 0.02), 0, 0.04, 0)); DS.add(g); return g; })();
    box.visible = t < te + 0.3; box.position.set(0.9, 0, 1.4); box.scale.setScalar(1 - seg(t, te - 0.4, te + 0.3)); sparkAt(box, t, te);
    camLerp(day, t, S0(8), S1(8) + 0.3, V(-1.6, 1.9, 5.8), V(-1.2, 1.8, 5.2), V(1.4, 1.0, 1.6), V(1.4, 1.0, 1.6), 0.02); day.focus?.(3.5, 0); items(hero); });
  // 9. then one day, Tyler, the best artist in school, got bored (art class, perfect paintings, Tyler sighs)
  shot(S0(9), ind, (t) => { const u = t - S0(9); place(tyler, 0.5, -2.4, 0.1); tyler.pose({ t, idle: 3, blink: autoBlink(t, 3), ...exprAt(u, [[0, 'proud'], [D(9) * 0.6, 'sleepy']]), ...mixPose(gesture('slump', t, MID(9, 0.6), D(9))) }); close(ind, tyler, t, S0(9), S1(9) + 0.3, 3.4, 2.8, -0.35, 0.15); });
  // 10. and he drew a dragon: perfect, real, fire breathing (drawing close, then the page glows and the dragon bursts out of the classroom window)
  shot(S0(10), ind, (t) => { const tr = BEATS.roar[0]; place(tyler, 0.5, -2.4, Math.PI); tyler.pose({ t, blink: autoBlink(t, 3), ...exprAt(t, [[S0(10), 'smug'], [tr, 'terrified']]), ...mixPose(t < tr ? drawing(tyler, t, S0(10), tr - S0(10)) : gesture('fallBack', t, tr, 2)) });
    sketch.scale.set(1, 1, 1); holdSketch(tyler, sketch, penI, t, S0(10), tr - S0(10));
    if (t < tr) close(ind, tyler, t, S0(10), tr, 2.8, 2.4, Math.PI - 0.6, 0.9); else { flashA = 1 - clamp((t - tr) / 0.4); camLerp(ind, t, tr, S1(10) + 0.3, V(0.5, 1.6, 2.8), V(0.4, 1.8, 3.6), V(0.5, 1.6, -2.4), V(0.5, 1.8, -2.4), 0.08); ind.focus(5, 0.0006); } items(tyler); });
  // 11. it flew right off the page and landed on the town hall roof (dragon flies down the street, lands)
  shot(S0(11), day, (t) => { const k = seg(t, S0(11), MID(11, 0.8)); dragonPose(t, { x: lerp(2, DX, k), y: lerp(16, ROOFY, k), z: lerp(-40, HALLZ, k), yaw: Math.PI * (1 - seg(t, MID(11, 0.7), MID(11, 0.95))), fly: 1 - seg(t, MID(11, 0.7), MID(11, 0.85)), flap: 1 - seg(t, MID(11, 0.7), MID(11, 0.9)) });
    camLerp(day, t, S0(11), S1(11) + 0.3, V(-1, 2.0, -20), V(-2, 3.0, -60), V(0, 10, -45), V(DX, 12, -104), 0.03); });
  // 12. the firemen drew a giant net; it burned (net drops, dragon breathes fire, net blackens and vanishes)
  shot(S0(12), day, (t) => { const tf = BEATS.fire[0]; dragonPose(t, { mouth: seg(t, tf - 0.3, tf), nod: 0.25 * seg(t, tf - 0.3, tf) }); fireOn(seg(t, tf - 0.1, tf + 0.1) * (1 - seg(t, tf + 1.0, tf + 1.3)));
    net.visible = t < tf + 0.8; net.position.set(DX, lerp(18, 13.5, seg(t, S0(12), tf - 0.4)), HALLZ + 0.5); net.scale.setScalar(Math.max(0.001, 1 - seg(t, tf + 0.1, tf + 0.8))); net.traverse((m) => { if (m.isMesh) m.material.color.set(t > tf ? '#2b2b33' : '#e8e4da'); });
    if (t < MID(12, 0.35)) { place(fireman, 0.8, -94, Math.PI); fireman.pose({ t, blink: autoBlink(t, 6), expr: 'determined', ...mixPose(drawing(fireman, t, S0(12), D(12) * 0.3)) }); holdSketch(fireman, sketchD, penD, t, S0(12), D(12) * 0.3); close(day, fireman, t, S0(12), MID(12, 0.35), 3.0, 2.6, 0.3, 0.2); }
    else shoot(day, V(DX + 6, 6.5, -84), V(DX, 12.5, -102), t, 0.05); });
  // 13. the police drew a steel cage; it melted (cage around the dragon glows orange and sags)
  shot(S0(13), day, (t) => { const tf = BEATS.fire[1]; dragonPose(t, { mouth: seg(t, tf - 0.3, tf), look: 0.6 * Math.sin(t * 2) * seg(t, tf, tf + 0.6) }); fireOn(seg(t, tf - 0.1, tf + 0.1) * (1 - seg(t, tf + 1.1, tf + 1.4)), 0.7);
    cage.visible = true; const m = seg(t, tf, tf + 1.0); cage.position.set(DX, ROOFY, HALLZ); cage.scale.set(1 + 0.15 * m, 1 - 0.7 * m, 1 + 0.15 * m); cageMats.forEach((mm) => { mm.emissive = new THREE.Color('#ff6a00'); mm.emissiveIntensity = 1.6 * m; });
    if (t < MID(13, 0.35)) { place(cop, 0.8, -94, Math.PI); cop.pose({ t, blink: autoBlink(t, 7), expr: 'determined', ...mixPose(drawing(cop, t, S0(13), D(13) * 0.3)) }); holdSketch(cop, sketchD, penD, t, S0(13), D(13) * 0.3); close(day, cop, t, S0(13), MID(13, 0.35), 3.0, 2.6, -0.3, 0.2); }
    else shoot(day, V(DX - 8, 6, -86), V(DX, 12.5, -103), t, 0.05); });
  // 14. nobody could get close enough to erase it (crowd at a distance, scared; dragon on the roof)
  shot(S0(14), day, (t) => { const u = t - S0(14); dragonPose(t, { look: 0.4 * Math.sin(t * 1.3) }); [fireman, cop, CROWD[0], CROWD[2]].forEach((c, i) => { place(c, -6 + i * 2.2, -84 + (i % 2) * 0.8, Math.PI); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 4), ...exprAt(u, [[0, 'scared'], [0.5 + i * 0.2, 'worried']]), ...mixPose(gesture(i % 2 ? 'stop' : 'flinch', t, S0(14) + 0.2 * i, D(14))) }); });
    camLerp(day, t, S0(14), S1(14) + 0.3, V(-2, 2.2, -76), V(-2, 2.6, -78), V(DX - 1, 6, -95), V(DX, 9, -100), 0.03); day.focus?.(8, 0); items(fireman, cop, CROWD[0], CROWD[2]); });
  // 15. so I drew a ladder: a really bad, wobbly, crooked ladder (hero draws; the ladder pops up against the town hall)
  shot(S0(15), day, (t) => { const tp = BEATS.pop[3]; place(hero, LX, -92, Math.PI); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(15), 'determined'], [tp + 0.3, 'embarrassed']]), ...mixPose(drawing(hero, t, S0(15), tp - S0(15))) }); holdSketch(hero, sketchD, penD, t, S0(15), tp - S0(15));
    ladder.position.set(LX, 0, -97.4); ladder.rotation.set(-0.18, 0, 0); pop(ladder, t, tp, 0.5); sparkAt(ladder, t, tp); dragonPose(t, {});
    if (t < tp) close(day, hero, t, S0(15), tp, 2.6, 2.2, Math.PI - 0.4, 0.3); else camLerp(day, t, tp, S1(15) + 0.3, V(LX - 4.5, 1.8, -88), V(LX - 4.8, 2.4, -87), V(LX, 5, -97), V(LX - 1, 7, -98), 0.03); items(hero); });
  // 16. the dragon looked at it and laughed; didn't even bother to burn it (dragon head close, laughing)
  shot(S0(16), day, (t) => { const tr = BEATS.roar[1]; dragonPose(t, { nod: 0.35, laugh: seg(t, tr, tr + 0.2) }); ladder.visible = true; ladder.scale.setScalar(1);
    camLerp(day, t, S0(16), S1(16) + 0.3, V(DX + 2.5, 14.8, -94.0), V(DX + 2.2, 14.6, -94.8), V(DX, 14.4, -100.5), V(DX, 14.4, -100.5), 0.04); });
  // 17. so I climbed, all the way up, right behind its head (hero climbs the wobbly ladder)
  shot(S0(17), day, (t) => { const k = seg(t, S0(17), S1(17) + 0.2); dragonPose(t, { nod: 0.3, laugh: 0.6 * (1 - seg(t, S0(17), MID(17, 0.5))) }); ladder.visible = true; ladder.scale.setScalar(1);
    const y = lerp(0.3, 9.4, k), z = -97.4 - 0.18 * y + 0.5; place(hero, LX, z, Math.PI, y); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(17), 'nervous'], [MID(17, 0.6), 'determined']]), arms: { L: [-2.6 + 0.4 * Math.sin(t * 8), 0.2], Lw: 1, R: [-2.6 - 0.4 * Math.sin(t * 8), -0.2], Rw: 1 }, nod: -0.25, shake: 0.4 });
    shoot(day, V(LX - 5.0, y + 1.5, z + 6), V(LX, y + 0.8, z), t, 0.05); items({ name: 'hero', char: hero, air: true }); });
  // 18. then I pulled out my eraser, and rubbed out one tiny thing (on the roof behind its head, rubbing)
  shot(S0(18), day, (t) => { const te = BEATS.erase; dragonPose(t, { nod: 0.2 }); place(hero, DX + 1.8, HALLZ + 1.6, -0.45, ROOFY); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(18), 'determined'], [te, 'smug']]), ...mixPose(gesture('knock', t, MID(18, 0.4), D(18) * 0.6)) });
    handAt(hero, eraD, 0.7, -0.35, -0.85); eraD.scale.setScalar(1.5); crumbs.forEach((c, i) => { const u = (t - MID(18, 0.4) - i * 0.12); c.visible = u > 0 && u < 0.8; c.position.copy(eraD.position).add(V(0.3 * Math.sin(i * 2), -u * 1.6, 0.3 * Math.cos(i * 3))); });
    camLerp(day, t, S0(18), S1(18) + 0.3, V(DX + 3.5, ROOFY + 5.6, HALLZ + 6.8), V(DX + 3.2, ROOFY + 5.3, HALLZ + 6.2), V(DX + 1.0, ROOFY + 3.0, HALLZ + 1.4), V(DX + 1.0, ROOFY + 3.0, HALLZ + 1.4), 0.03); });
  // 19. its fire. nothing else. (extreme close on the dragon's mouth; the glow inside fades out)
  shot(S0(19), day, (t) => { dragonPose(t, { mouth: 0.6 }); fireOn(0.25 * (1 - seg(t, S0(19) + 0.2, MID(19, 0.7))), 0.3); sparkAt(dragon, t, MID(19, 0.6));
    camLerp(day, t, S0(19), S1(19) + 0.3, V(DX + 2.0, 14.8, -95.6), V(DX + 1.6, 14.7, -96.4), V(DX, 14.2, -100.2), V(DX, 14.2, -100.2), 0.02); });
  // 20. it opened its mouth to roar... only a little puff of smoke came out
  shot(S0(20), day, (t) => { const tp = BEATS.puff; dragonPose(t, { mouth: seg(t, S0(20), tp - 0.2) * (1 - 0.6 * seg(t, tp + 0.6, tp + 1.2)), nod: -0.2 * seg(t, S0(20), tp - 0.2) });
    const mp = new THREE.Vector3(); DR.jaw.getWorldPosition(mp); smoke.forEach((s, i) => { const u = t - tp - i * 0.12; s.visible = u > 0 && u < 1.6; s.position.copy(mp).add(V(0.15 * Math.sin(i * 3), 0.4 + u * 0.9, 1.6 + u * 0.4)); s.scale.setScalar(0.4 + u * 0.7); s.material.opacity = 0.8 * (1 - clamp(u / 1.6)); });
    camLerp(day, t, S0(20), S1(20) + 0.3, V(DX + 5.5, 11.8, -91.5), V(DX + 5.0, 12.1, -92.5), V(DX, 13.8, -100), V(DX, 14.2, -100), 0.03); });
  // 21. without its fire, it was just a big, confused lizard (dragon on the street, tilting its head; townsfolk laugh)
  shot(S0(21), day, (t) => { const u = t - S0(21); dragonPose(t, { x: -4, y: 0, z: -40, yaw: 0, look: 0.35 * Math.sin(u * 2), nod: 0.25 + 0.1 * Math.sin(u * 3) });
    [CROWD[0], CROWD[1], fireman].forEach((c, i) => { place(c, -0.6 + i * 1.8, -31.5 - (i % 2) * 0.8, Math.PI + 0.2 * (1 - i)); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 5), ...exprAt(u, [[0, 'surprised'], [0.8 + i * 0.2, 'laugh']]) }); });
    camLerp(day, t, S0(21), S1(21) + 0.3, V(4.8, 2.4, -31), V(4.6, 2.6, -32), V(-3, 3.0, -38), V(-3.2, 3.2, -38), 0.03); day.focus?.(9, 0); items(CROWD[0], CROWD[1], fireman); });
  // 22. now it lives in the park, and gives kids rides to school (kids on its back, walking down the street)
  shot(S0(22), day, (t) => { const u = t - S0(22), z = -6 - 1.6 * u; dragonPose(t, { x: -4, y: 0, z, yaw: Math.PI, walk: 1, look: 0.2 * Math.sin(u * 1.5) });
    KIDS.forEach((k, i) => { const p = new THREE.Vector3(0, 3.55, -0.9 + i * 0.9).applyMatrix4(dragon.matrixWorld); place(k, p.x, p.z, Math.PI, p.y - 0.05); k.pose({ t, sit: 1, blink: autoBlink(t, i + 2), ...exprAt(u, [[0, 'happy'], [0.6 + 0.3 * i, 'laugh']]), ...mixPose(gesture(i === 1 ? 'cheer' : 'wave', t, S0(22) + 0.3 * i, D(22))) }); });
    camLerp(day, t, S0(22), S1(22) + 0.3, V(1.2, 3.6, z - 9), V(0.8, 4.2, z - 8), V(-4, 3.4, z), V(-4, 3.6, z), 0.03); day.focus?.(9, 0); items(...KIDS); });
  // 23. Tyler is not allowed to hold a pencil until he's thirty (Tyler at a desk, sign on the wall, sad)
  shot(S0(23), ind, (t) => { const u = t - S0(23); place(tyler, -40, -0.35, Math.PI, 0); tyler.pose({ t, sit: 1, blink: autoBlink(t, 3), ...exprAt(u, [[0, 'sad'], [D(23) * 0.6, 'crying']]), nod: 0.1 });
    camLerp(ind, t, S0(23), S1(23) + 0.3, V(-40.7, 1.35, -3.7), V(-40.5, 1.35, -3.4), V(-40, 1.25, -0.4), V(-40, 1.25, -0.4), 0.02); ind.focus(3.6, 0.0008); });
  // 24. so tell me... what is the first thing you would draw? (back to the opening: hero on the sidewalk with the sketchbook, offers the pencil to camera)
  shot(S0(24), day, (t) => { const u = t - S0(24); place(hero, 1.8, 4, 0.3); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), talk: u < D(24) ? 0.8 : 0, ...exprAt(u, [[0, 'smug'], [D(24) * 0.6, 'happy']]), arms: { R: [-1.4, -0.1], Rw: seg(u, 0.4, 0.8) } }); handAt(hero, penD, 0.75, -0.35, -0.85); penD.rotation.set(0, 0.3, 0);
    handAt(hero, sketchD, 0.55, 0.3, -1.0); sketchD.rotation.set(-0.5, 0.3, 0);
    camLerp(day, t, S0(24), DURATION, V(3.4, 1.9, 6.4), V(3.6, 2.1, 7.6), V(2.1, 1.3, 4.4), V(2.0, 1.4, 4.0), 0.02); day.focus?.(4, 0); });
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); }); [sketch, sketchD, penI, penD, eraI, eraD, potato, shoebox, roundCat, stick, net, cage, ladder, dragon, fire, ...smoke, ...crumbs, ...candy].forEach((o) => { o.visible = false; });
    sketch.scale.set(1, 1, 1); eraD.scale.setScalar(1); fireL.intensity = 0; if (DS.userData.ball) DS.userData.ball.visible = false; if (DS.userData.cone) DS.userData.cone.visible = false; curItems = []; sparks = []; flashA = 0; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); }); [penI, penD, eraD, sketch, sketchD].forEach(() => {});
      curStage = SH[i][1]; reset(); dragon.updateMatrixWorld(true); SH[i][2](t);
      if (curStage === day) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${0.8 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['draw', 'real', 'same', 'fire', 'extinguishers', 'candy', 'homework', 'people', 'forever', 'worst', 'potato', 'shoebox', 'cat', 'rolled', 'eraser', 'erase', 'disappears', 'tyler', 'bored', 'dragon', 'roof', 'net', 'burned', 'cage', 'melted', 'ladder', 'laughed', 'climbed', 'tiny', 'smoke', 'lizard', 'rides', 'pencil', 'thirty'] });
      if (t > S1(24) - 0.2) drawLogo(ctx, W * 0.5, H * 0.2, W * 0.16 * backOut(clamp((t - S1(24) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
