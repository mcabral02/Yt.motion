// In This Town ep.17 "say my name": if anyone says your name, you hear it, no matter how far. Complete one-part story (Roblox style kit v7).
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, smooth, PAL, tree, house, mat, tex } from './kit.js';
import { SENT, WORDS, VDUR } from './name_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments a far-away voice says "max" (shared with sound.py: keep the same formulas there)
export const CALLS = {
  hook: [1.0, 2.2], kitchen: [MID(3, 0.45)], many: [MID(6, 0.15), MID(6, 0.3), MID(6, 0.45), MID(6, 0.6), MID(6, 0.72), MID(6, 0.84), MID(6, 0.93)],
  peas: [MID(7, 0.05)], sit: [MID(7, 0.4)], dog: [MID(7, 0.85)], bed: [MID(9, 0.1), MID(9, 0.22)], whisper: [S0(17) + 0.1], steve: [MID(26, 0.62), MID(26, 0.75), MID(26, 0.88)],
};

export function build(gl, W, H, opt = {}) {
  const ind = makeStage(gl, W, H, { ...opt, indoor: true, fov: 40, shadowBox: 12, dof: true });
  const R = ind.renderer;
  const indN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, night: true, fov: 40, shadowBox: 12, dof: true, exposure: 1.4, hemi: 1.6 });
  const day = makeStage(gl, W, H, { ...opt, renderer: R, fov: 40, shadowBox: 24 });
  const night = makeStage(gl, W, H, { ...opt, renderer: R, night: true, fov: 42, shadowBox: 22, dof: true, exposure: 1.85, hemi: 2.6, sunI: 3.6, env: 0.8 });
  const town = buildTown(day.scene, { clear: [-60, 20] });
  const IS = ind.scene, NS = indN.scene, DS = day.scene, FS = night.scene;
  const light = (sc, x, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, 1); sc.add(p); };
  // party room (x=0)
  room(IS, { w: 14, d: 11, window: 'back', winX: -3, wall: '#e9dcf2', floor: '#9c6a3c' }); light(IS, 0, '#ffe6cc', 18);
  IS.add(at(rbox(4.6, 1.1, 1.4, '#5d7a99', 0.2), 1.0, 0.55, -2.6)); IS.add(at(rbox(4.6, 1.6, 0.4, '#5d7a99', 0.2), 1.0, 1.1, -3.4));
  ['#e63946', '#3a86ff', '#ffb703', '#2a9d8f', '#9b5de5'].forEach((c, k) => { IS.add(at(ball(0.35, c, { coat: 1, rough: 0.2 }), -3.5 + k * 1.6, 4.4 + (k % 2) * 0.3, -5.0)); });
  const banner = decal(textTex((c, w, h) => { c.fillStyle = '#ffb703'; c.fillRect(0, 0, w, h); c.font = `900 ${h * 0.55}px Nunito`; c.fillStyle = '#1d1d22'; c.textAlign = 'center'; c.fillText('SURPRISE!', w / 2, h * 0.72); }, 768, 160), 4.6, 0.95); banner.position.set(0, 3.9, -5.36); IS.add(banner);
  IS.add(at(rbox(1.3, 1.3, 0.04, '#0E1630', 0.02), 4.8, 2.8, -5.38)); IS.add(at(decal(logoTex(), 1.15, 1.15), 4.8, 2.8, -5.35));
  // kitchen (x=40): counter, table with peas
  room(IS, { w: 14, d: 11, window: 'back', winX: 2.5, wall: '#f2e6c9', floor: '#8a5a33' }).group.position.x = 40; light(IS, 40);
  IS.add(at(rbox(6, 1.1, 1.0, '#f4f1ea', 0.04), 39, 0.55, -4.7)); IS.add(at(rbox(6.1, 0.1, 1.1, '#3a3d44', 0.02), 39, 1.12, -4.7));
  IS.add(at(rbox(3.0, 0.14, 1.8, '#7a4a2a', 0.04), 41, 1.0, 0.2)); for (const [x, z] of [[-1.3, -0.7], [1.3, -0.7], [-1.3, 0.9], [1.3, 0.9]]) IS.add(at(rbox(0.14, 1.0, 0.14, '#5a3a22', 0.03), 41 + x, 0.5, 0.2 + z));
  IS.add(at(cyl(0.38, 0.32, 0.06, '#f4f4f4'), 41, 1.1, 0.7)); for (let k = 0; k < 14; k++) IS.add(at(ball(0.055, '#5fae3c'), 41 + Math.sin(k * 2.4) * 0.22, 1.16, 0.7 + Math.cos(k * 2.4) * 0.22));
  IS.add(at(rbox(0.7, 0.55, 0.12, '#3a3d44', 0.03), 41, 0.55, 1.45)); IS.add(at(rbox(0.7, 0.1, 0.7, '#3a3d44', 0.03), 41, 0.55, 1.1));
  IS.add(at(rbox(1.3, 1.3, 0.04, '#0E1630', 0.02), 36.2, 3.0, -5.38)); IS.add(at(decal(logoTex(), 1.15, 1.15), 36.2, 3.0, -5.35));
  // bedroom at night (indN, x=0) and Steve's bedroom (x=40)
  const bed = (sc, x, z, col) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(at(rbox(1.7, 0.5, 3.0, '#7a4a2a', 0.05), 0, 0.3, 0)); g.add(at(rbox(1.6, 0.25, 2.9, '#f4f1ea', 0.08), 0, 0.65, 0));
    g.add(at(rbox(1.2, 0.22, 0.6, '#ffffff', 0.12), 0, 0.85, -1.1)); g.add(at(rbox(1.7, 1.1, 0.15, '#7a4a2a', 0.05), 0, 0.8, -1.55)); sc.add(g); const blanket = at(rbox(1.66, 0.14, 1.9, col, 0.06), x, 1.08, z + 0.45); sc.add(blanket); return g; };
  room(NS, { w: 12, d: 10, window: 'back', winX: 2.5, night: true, wall: '#8fa3c4', floor: '#6a4a2f' }); bed(NS, -1.5, -2.2, '#3a86ff');
  room(NS, { w: 12, d: 10, window: 'back', winX: -2.5, night: true, wall: '#a4b48f', floor: '#6a4a2f' }).group.position.x = 40; bed(NS, 41.5, -2.2, '#e63946');
  for (const x of [3.5, 37]) { NS.add(at(rbox(1.2, 1.2, 0.04, '#0E1630', 0.02), x, 3.0, -4.88)); NS.add(at(decal(logoTex(), 1.05, 1.05), x, 3.0, -4.85)); }
  const lampN = new THREE.PointLight('#ffd9a0', 6, 8, 1.6); lampN.position.set(0.6, 1.6, -3.4); NS.add(lampN);
  // ---------- the woods at night ----------
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat('#2f5a2c', { rough: 0.95, coat: 0, map: tex('grass', 60, 60) })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; FS.add(gnd);
  const TREES = [[-6, -8], [-2.5, -12], [3, -10], [6.5, -14], [-8, -18], [-3.5, -22], [2, -20], [7, -24], [-6.5, -30], [-1.5, -32], [4.5, -31], [-9, -40], [-4.5, -40], [-4.5, -47.5], [6, -41], [-7, -50], [3, -52], [8, -6], [-10, -10], [10, -18], [-11, -26], [11, -34], [9, -48], [-2, -56], [5, -60], [-8, -62]];
  TREES.forEach(([x, z], i) => FS.add(tree(x, z, 0.9 + (i % 3) * 0.15, i + 3, true)));
  const creek = at(rbox(30, 0.06, 2.0, '#2a5c8f', 0.02, { rough: 0.1, coat: 1, emissive: '#1f4f7f', ei: 0.35, cast: false }), 0, 0.02, -26); FS.add(creek);
  const fallen = at(rot(cyl(0.38, 0.42, 6, '#5a3d24', { rough: 0.9, coat: 0 }), 0, 0, Math.PI / 2), 0.2, 0.4, -36); FS.add(fallen);
  const logG = new THREE.Group(); logG.position.set(0.6, 0, -46.5); logG.rotation.y = 0.15; FS.add(logG);
  const lg = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.05, 3.4, 20, 1, true), new THREE.MeshPhysicalMaterial({ color: '#6b4a2c', roughness: 0.9, side: THREE.DoubleSide })); lg.rotation.x = Math.PI / 2; lg.position.y = 0.95; lg.castShadow = true; lg.receiveShadow = true; logG.add(lg);
  const ringM = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.08, 8, 24), mat('#a07850')); ringM.position.set(0, 0.95, 1.7); logG.add(ringM);
  logG.add(at(decal(logoTex({ bg: null }), 0.6, 0.6), 1.04, 1.1, 0.4)); logG.children[logG.children.length - 1].rotation.y = Math.PI / 2;
  [[-14, -70, 0], [0, -74, 1], [14, -70, 2]].forEach(([x, z, i]) => FS.add(house(x, z, i, 1)));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(6, 20, 14), new THREE.MeshBasicMaterial({ color: '#f4f1da', fog: false })); moon.position.set(-60, 90, -260); FS.add(moon);
  const logL = new THREE.PointLight('#cfe0ff', 10, 7, 1.4); logL.position.set(1.6, 1.8, -43.4); FS.add(logL);
  const porchL = new THREE.PointLight('#ffcf8a', 14, 14, 1.4); porchL.position.set(0, 3.2, -66); FS.add(porchL);
  const teddy = new THREE.Group(); teddy.add(at(rbox(0.32, 0.36, 0.24, '#a8744a', 0.1), 0, 0, 0)); teddy.add(at(rbox(0.3, 0.28, 0.24, '#a8744a', 0.1), 0, 0.3, 0)); for (const s of [-1, 1]) teddy.add(at(ball(0.07, '#8a5a33'), s * 0.13, 0.46, 0)); teddy.add(at(ball(0.03, '#111'), 0, 0.29, 0.13)); FS.add(teddy);
  const beamM = new THREE.MeshBasicMaterial({ color: '#fff1b8', transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending });
  const beamG = new THREE.ConeGeometry(1.1, 7, 18, 1, true); beamG.translate(0, -3.5, 0); beamG.rotateX(-Math.PI / 2);   // apex at origin, points -z... rotated below
  const FL = [0, 1, 2, 3, 4].map(() => { const g = new THREE.Group(); g.add(rot(at(cyl(0.07, 0.07, 0.35, '#2b2b33'), 0, 0, 0), Math.PI / 2, 0, 0)); const b = new THREE.Mesh(beamG, beamM); g.add(b); FS.add(g); return g; });
  // ---------- town extras: podium, dogs, flowerbed ----------
  const podium = new THREE.Group(); podium.add(at(rbox(1.4, 1.5, 0.9, '#7a3a2a', 0.05), 0, 0.75, 0)); podium.add(at(decal(logoTex(), 0.8, 0.8), 0, 0.9, 0.46)); podium.position.set(-4, 0, -4); DS.add(podium);
  const dog = (col) => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.scale.setScalar(0.9);
    b.add(at(rbox(0.55, 0.48, 1.0, col, 0.14), 0, 0.68, 0)); const hd = new THREE.Group(); hd.position.set(0, 1.05, 0.5); b.add(hd);
    hd.add(rbox(0.52, 0.48, 0.5, col, 0.14)); hd.add(at(rbox(0.3, 0.24, 0.3, '#f2e6d0', 0.08), 0, -0.08, 0.32)); hd.add(at(ball(0.06, '#18181c'), 0, 0.0, 0.48));
    for (const s of [-1, 1]) { hd.add(at(ball(0.065, '#18181c'), s * 0.13, 0.1, 0.255)); hd.add(at(ball(0.022, '#ffffff', { cast: false }), s * 0.13 - 0.02, 0.13, 0.31)); hd.add(rot(at(rbox(0.14, 0.32, 0.1, '#5a3a22', 0.05), s * 0.27, 0.12, -0.05), 0, 0, s * 0.35)); }
    const legs = []; for (const [x, z] of [[-0.17, 0.33], [0.17, 0.33], [-0.17, -0.33], [0.17, -0.33]]) { const l = new THREE.Group(); l.position.set(x, 0.5, z); l.add(at(rbox(0.16, 0.5, 0.16, col, 0.05), 0, -0.25, 0)); b.add(l); legs.push(l); }
    const tail = new THREE.Group(); tail.position.set(0, 0.85, -0.5); tail.add(at(rbox(0.09, 0.09, 0.4, col, 0.04), 0, 0.1, -0.15)); b.add(tail);
    const collar = at(rbox(0.56, 0.08, 0.5, '#d62828', 0.03), 0, 0.85, 0.45); b.add(collar);
    g.userData.pose = (t, { wag = 1, walk = 0, look = 0, sit = 0 } = {}) => { tail.rotation.y = wag * 0.7 * Math.sin(t * 16); tail.rotation.x = -0.6; hd.rotation.y = look; hd.rotation.x = -0.1 * Math.sin(t * 3) - sit * 0.2;
      legs.forEach((l, i) => { l.rotation.x = walk * 0.5 * Math.sin(t * 10 + (i % 2 ? 0 : Math.PI) + (i > 1 ? Math.PI : 0)); }); b.rotation.x = -sit * 0.45; b.position.y = -sit * 0.12; };
    DS.add(g); return g; };
  const DOGS = ['#c9a046', '#7a4a2a', '#f2e6d0', '#3a3d44', '#b5651d'].map(dog);
  const earmuffs = new THREE.Group(); earmuffs.add(at(rot(new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.07, 8, 24, Math.PI), mat('#3a3d44')), 0, 0, 0), 0, 0.6, 0)); for (const s of [-1, 1]) earmuffs.add(at(rot(cyl(0.32, 0.32, 0.22, '#ff8fb1', { rough: 0.95, coat: 0 }), 0, 0, Math.PI / 2), s * 0.8, 0.6, 0));

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.82, skin: PAL.skins[1], hair: '#7a3d1d', hair2: '#b5651d', style: 'blkMessy', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  earmuffs.scale.setScalar(1); hero.head.add(earmuffs); earmuffs.visible = false;
  const lily = makeChar({ name: 'lily', height: 0.55, skin: PAL.skins[1], hair: '#7a3d1d', style: 'blkBob', shirt: '#ffd23f', face: 'blkWide', pants: '#e63946', lash: true });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#7a3d1d', hair2: '#5a3a22', style: 'blkLong', shirt: '#9b5de5', face: 'blkSoft', pants: '#3a3f55', lash: true });
  const mayor = makeChar({ name: 'mayor', skin: PAL.skins[0], hair: '#b0b0b8', style: 'blkBuzz', shirt: '#3d3d55', top: 'jacket', inner: '#ffffff', face: 'blkTired', moustache: true, hat: 'top', hatColor: '#1d1b1f', pants: '#2b2b33' });
  const steve = makeChar({ name: 'steve', height: 0.8, skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#7bc043', face: 'blkWide', pants: '#3d5a80' });
  const CROWD = [
    makeChar({ name: 'c1', skin: PAL.skins[0], hair: '#c9a046', style: 'blkLong', shirt: '#ff8fb1', face: 'blkSoft', lash: true }),
    makeChar({ name: 'c2', skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#2a9d8f', face: 'blkSharp', stubble: true }),
    makeChar({ name: 'c3', skin: PAL.skins[2], hair: '#5a3a22', style: 'blkSwoop', shirt: '#f4f4f4', face: 'blkWide', hat: 'bucket', hatColor: '#ffb703' }),
    makeChar({ name: 'c4', skin: PAL.skins[1], hair: '#7a3d1d', style: 'blkBob', shirt: '#3a86ff', face: 'blk', glasses: true }),
    makeChar({ name: 'c5', skin: PAL.skins[4], hair: '#3a2618', style: 'blkMessy', shirt: '#e63946', face: 'blkSmug', hat: 'beanie', hatColor: '#2a9d8f' }),
  ];
  const KIDS = [
    makeChar({ name: 'k1', height: 0.8, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSwoop', shirt: '#e63946', face: 'blkSoft', hat: 'cap', hatColor: '#3a86ff' }),
    makeChar({ name: 'k2', height: 0.8, skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#2a9d8f', face: 'blkWide' }),
    makeChar({ name: 'k3', height: 0.8, skin: PAL.skins[2], hair: '#3a2618', style: 'blkBob', shirt: '#ffb703', face: 'blkSoft', lash: true }),
    makeChar({ name: 'k4', height: 0.65, skin: PAL.skins[5], hair: '#1d1b1f', style: 'blk', shirt: '#9b5de5', face: 'blkSmug' }),
  ];
  const ALL = [hero, lily, mom, mayor, steve, ...CROWD, ...KIDS];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.root.scale.setScalar(s); };
  let curStage = ind, curItems = [], bubbles = [], tags = [], arrow = null;
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  const headP = (c) => { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; };
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, -0.3, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char ? c : { name: c.name, char: c })); };
  const hear = (c, times, t, txt = 'max!', side = 1) => { times.forEach((h, k) => { if (t >= h && t < h + 0.9) bubbles.push([c, h, txt, side * (k % 2 ? -1 : 1)]); }); return times.reduce((v, h) => Math.max(v, Math.sin(Math.PI * clamp((t - h) / 0.3))), 0); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const flash = (c, i, t) => { const hp = headP(c), yaw = c.root.rotation.y, f = V(Math.sin(yaw), 0, Math.cos(yaw)), s = V(Math.cos(yaw), 0, -Math.sin(yaw)); const g = FL[i]; g.visible = true;
    g.position.copy(hp).addScaledVector(f, 0.75).addScaledVector(s, -0.32).add(V(0, -0.85 * c.height / 2.34, 0)); g.rotation.set(0.12 + 0.05 * Math.sin(t * 1.7 + i), yaw + 0.25 * Math.sin(t * 0.9 + i * 2), 0); };
  const dogAt = (d, x, z, yaw, t, o) => { d.visible = true; d.position.set(x, 0, z); d.rotation.y = yaw; d.userData.pose(t, o); };

  // 0. hook: hero on the sidewalk; far away someone says his name, he hears it instantly
  shot(0, day, (t) => {
    const u = t; place(hero, 1.8, 4, 0.25); const j = hear(hero, CALLS.hook, t);
    hero.pose({ t, idle: 1, blink: autoBlink(t, 1), look: -0.5 * seg(t, 1.05, 1.4) + 0.9 * seg(t, 2.25, 2.6), ...exprAt(u, [[0, 'neutral'], [1.05, 'surprised'], [2.3, 'shock'], [3.6, 'confused']]), hop: 0.05 * j });
    place(CROWD[2], 1.6, -40, 0.2); CROWD[2].pose({ t, idle: 3, blink: autoBlink(t, 3), talk: (t > 0.9 && t < 1.3) || (t > 2.1 && t < 2.5) ? 1 : 0, ...mixPose(gesture('wave', t, 0.8, 2)) });
    camLerp(day, t, 0, S1(0) + 0.3, V(2.9, 2.0, 7.6), V(2.6, 2.0, 6.6), V(1.6, 1.6, 3.6), V(1.7, 1.7, 3.8), 0.03); day.focus?.(4, 0);
  });
  // 1. so nobody can throw a surprise party (friends pop up, birthday kid walks in already bored)
  shot(S0(1), ind, (t) => {
    const u = t - S0(1), tp = MID(1, 0.35);
    KIDS.slice(0, 3).forEach((k, i) => { place(k, -0.2 + i * 1.6, -1.0 + (i % 2) * 0.3, 0.1 * (1 - i)); k.pose({ t, idle: i + 3, blink: autoBlink(t, i + 20), ...exprAt(t, [[S0(1), 'excited'], [tp + 0.6, 'sad']]), ...mixPose(gesture('cheer', t, tp - 0.3, 0.9), gesture('slump', t, tp + 0.7, 3)) }); });
    place(KIDS[3], 1.4, 3.4, Math.PI); KIDS[3].pose({ t, idle: 2, blink: autoBlink(t, 5), talk: t > tp + 0.1 && t < tp + 0.5 ? 1 : 0, ...exprAt(t, [[S0(1), 'blank'], [tp + 0.2, 'smug']]), ...mixPose(gesture('shrug', t, tp + 0.1, 1)) });
    camLerp(ind, t, S0(1), S1(1) + 0.3, V(4.6, 2.0, 5.6), V(4.0, 1.9, 4.8), V(1.0, 1.3, 0.6), V(1.0, 1.3, 0.8)); ind.focus(5.5, 0.0008);
    items(...KIDS);
  });
  // 2. gossip is basically impossible (two whisper, the subject turns round from far away, arms crossed)
  shot(S0(2), day, (t) => {
    const u = t - S0(2); place(CROWD[0], 1.2, 2.0, 1.2); place(CROWD[3], 2.6, 2.3, -1.6);
    CROWD[0].pose({ t, idle: 1, blink: autoBlink(t, 1), talk: u < D(2) * 0.6 ? 1 : 0, ...exprAt(u, [[0, 'smug'], [D(2) * 0.6, 'shock']]), ...mixPose(gesture('coverMouth', t, S0(2), D(2) * 0.6)) });
    CROWD[3].pose({ t, idle: 2, blink: autoBlink(t, 2), ...exprAt(u, [[0, 'surprised'], [D(2) * 0.6, 'embarrassed']]), look: -0.4 });
    place(CROWD[1], 2.0, -9.0, Math.PI + seg(u, D(2) * 0.4, D(2) * 0.6) * Math.PI); CROWD[1].pose({ t, idle: 3, blink: autoBlink(t, 3), ...exprAt(u, [[0, 'neutral'], [D(2) * 0.55, 'angry']]) });
    camLerp(day, t, S0(2), S1(2) + 0.3, V(-0.6, 1.8, 9.6), V(-0.2, 1.8, 8.8), V(1.9, 1.5, 1.8), V(1.9, 1.5, 0.6), 0.03); day.focus?.(5, 0);
  });
  // 3. mom yells your name from the kitchen; you hear it three streets away
  shot(S0(3), ind, (t) => {
    const u = t - S0(3), tc = CALLS.kitchen[0];
    if (t < tc + 0.5) { place(mom, 39.0, -3.4, 0.2); mom.pose({ t, idle: 2, blink: autoBlink(t, 4), talk: t > tc - 0.2 ? 1 : 0, ...exprAt(t, [[S0(3), 'neutral'], [tc - 0.2, 'angry']]), ...mixPose(gesture('pointUp', t, tc - 0.4, 1.2)) }); close(ind, mom, t, S0(3), tc + 0.5, 3.6, 3.0, 0.3, 0.1); }
    else { curStage = day; place(hero, 1.8, -30, Math.PI * 0.85); const j = hear(hero, [tc + 0.5], t); hero.pose({ t, idle: 1, blink: 0, hop: 0.08 * j, ...exprAt(t, [[tc + 0.5, 'shock'], [tc + 1.3, 'nervous']]), ...mixPose(gesture('flinch', t, tc + 0.5, 0.8)) });
      camLerp(day, t, tc + 0.5, S1(3) + 0.3, V(-1.6, 1.3, -24.0), V(-1.0, 1.5, -25.0), V(1.8, 1.4, -30), V(1.8, 1.4, -30), 0.04); }
  });
  // 4. but my problem was worse (hero close, sad)
  shot(S0(4), day, (t) => { const u = t - S0(4); place(hero, 1.8, 4, 0.2); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'neutral'], [0.4, 'sad']]), ...mixPose(gesture('slump', t, S0(4) + 0.2, D(4) + 0.5)) }); close(day, hero, t, S0(4), S1(4) + 0.3, 3.0, 2.4, -0.3, 0.1); });
  // 5. my name is Max, and there are forty two Maxes in this town (name tags over a whole street of people)
  shot(S0(5), day, (t) => {
    const u = t - S0(5), tm = MID(5, 0.35);
    place(hero, 1.8, 2.0, 0.1); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'proud'], [tm - S0(5) + 0.3, 'blank']]), ...mixPose(gesture('wave', t, S0(5) + 0.1, 0.8)) });
    const P = [[-1.0, -4], [2.6, -7], [0.4, -10], [-2.6, -13], [2.0, -16]]; CROWD.forEach((c, i) => { place(c, P[i][0], P[i][1], 0.2 * Math.sin(i * 3)); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 9), expr: 'neutral', ...mixPose(gesture('wave', t, tm + 0.15 * i, 0.9)) }); if (t > tm + 0.15 * i) tags.push([c, 'MAX', tm + 0.15 * i]); });
    if (t > S0(5) + 0.2) tags.push([hero, 'MAX', S0(5) + 0.2]);
    camLerp(day, t, S0(5), S1(5) + 0.3, V(2.4, 1.8, 6.4), V(2.0, 2.6, 9.0), V(1.6, 1.6, 1.0), V(0.6, 1.6, -6), 0.03); day.focus?.(8, 0);
  });
  // 6. every time someone said Max, I heard it (close, bubbles from every side)
  shot(S0(6), day, (t) => { const u = t - S0(6); place(hero, 1.8, 4, 0.2); const j = hear(hero, CALLS.many, t); hero.pose({ t, blink: autoBlink(t, 1), look: 0.25 * Math.sin(u * 7) * seg(u, 0.3, 0.8), hop: 0.04 * j, ...exprAt(u, [[0, 'surprised'], [1.0, 'nervous'], [D(6) - 0.6, 'furious']]), ...mixPose(gesture('holdHead', t, S0(6) + 1.0, D(6))) }); close(day, hero, t, S0(6), S1(6) + 0.3, 3.0, 2.5, 0.2, 0.1); });
  // 7. "Max, eat your peas. Max, sit down. Good boy, Max!" (three quick shots of OTHER Maxes)
  shot(S0(7), ind, (t) => {
    const ts = MID(7, 0.33), td = MID(7, 0.68);
    if (t < ts) { place(mom, 42.9, -0.2, -1.0); mom.pose({ t, idle: 2, blink: autoBlink(t, 4), talk: 1, expr: 'angry', ...mixPose(gesture('pointDown', t, S0(7), 1.5)) }); place(KIDS[3], 41.0, 1.25, Math.PI, 0.6); KIDS[3].pose({ t, sit: 1, blink: autoBlink(t, 5), expr: 'disgusted', look: 0.3 });
      tags.push([KIDS[3], 'MAX', S0(7)]); camLerp(ind, t, S0(7), ts, V(39.6, 1.9, -3.2), V(39.9, 1.9, -2.8), V(41.4, 1.5, 1.0), V(41.4, 1.5, 1.0)); ind.focus(3.6, 0.0012); }
    else if (t < td) { curStage = day; place(CROWD[1], 2.4, -6.0, -1.2); CROWD[1].pose({ t, idle: 2, blink: autoBlink(t, 2), talk: 1, expr: 'angry', ...mixPose(gesture('pointDown', t, ts, 1.5)) }); place(KIDS[1], 0.9, -6.4, 1.3, 0); KIDS[1].pose({ t, blink: autoBlink(t, 6), ...exprAt(t, [[ts, 'neutral'], [ts + 0.5, 'sad']]), hop: -0.02, sit: seg(t, ts + 0.3, ts + 0.7) * 0.05 });
      tags.push([KIDS[1], 'MAX', ts]); camLerp(day, t, ts, td, V(1.6, 1.4, -1.6), V(1.8, 1.3, -2.2), V(1.6, 1.2, -6.2), V(1.6, 1.2, -6.2)); }
    else { curStage = day; place(CROWD[4], 2.2, -14, -1.0); CROWD[4].pose({ t, idle: 2, blink: autoBlink(t, 2), talk: 1, expr: 'happy', nod: 0.3, ...mixPose(gesture('pointDown', t, td, 1.5)) }); dogAt(DOGS[0], 1.0, -13.8, 1.2, t, { wag: 1, look: 0.3 });
      tags.push([DOGS[0], 'MAX', td]); camLerp(day, t, td, S1(7) + 0.3, V(1.2, 1.0, -9.8), V(1.4, 0.9, -10.6), V(1.5, 0.9, -14), V(1.5, 0.9, -14)); }
  });
  // 8. that last one was a dog (dog close, wagging; hero deadpan)
  shot(S0(8), day, (t) => { const u = t - S0(8); dogAt(DOGS[0], 1.0, -13.8, 0.4, t, { wag: 1, look: 0.2 * Math.sin(t * 2) }); tags.push([DOGS[0], 'MAX', S0(8) - 1]);
    if (u < D(8) * 0.5) shoot(day, V(1.5, 0.9, -11.6), V(1.0, 0.8, -13.8), t, 0.02); else { place(hero, 1.8, 4, 0.2); hero.pose({ t, blink: autoBlink(t, 1), expr: 'blank' }); close(day, hero, t, MID(8, 0.5), S1(8) + 0.3, 2.6, 2.3, 0.1, 0.1); } });
  // 9. couldn't sleep, couldn't think, earmuffs in July
  shot(S0(9), indN, (t) => {
    const u = t - S0(9), te = MID(9, 0.62);
    if (t < te) { place(hero, -1.5, -1.2, 0, 0.75 + hero.lieY); hero.pose({ t, lie: 1, blink: 0, ...exprAt(u, [[0, 'sleepy'], [0.4, 'shock'], [1.2, 'angry']]) }); hear(hero, CALLS.bed, t);
      shoot(indN, V(-1.4, 3.7, -1.2), V(-1.5, 0.9, -2.9), t, 0.02); indN.focus(3, 0.0008); }
    else { curStage = day; earmuffs.visible = true; place(hero, 1.8, 4, 0.2); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(t, [[te, 'proud']]), ...mixPose(gesture('proud', t, te, 2)) }); close(day, hero, t, te, S1(9) + 0.3, 3.0, 2.6, -0.25, 0.1); }
  });
  // 10. but after a while, I learned a trick (close, think)
  shot(S0(10), day, (t) => { const u = t - S0(10); place(hero, 1.8, -20, 0.6); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'suspicious'], [1.0, 'smug']]), ...mixPose(gesture('think', t, S0(10), D(10) + 0.2)) }); close(day, hero, t, S0(10), S1(10) + 0.3, 3.0, 2.4, -0.2, 0.1); });
  // 11. I could tell which way the voice came from, like a compass (eyes closed, head turns, points; arrow overlay)
  shot(S0(11), day, (t) => {
    const u = t - S0(11), tp = MID(11, 0.45); place(hero, 1.8, -20, 0.6 - 1.3 * seg(t, tp, tp + 0.5)); hero.pose({ t, blink: u < D(11) * 0.8 ? 1 : 0, ...exprAt(u, [[0, 'neutral'], [D(11) * 0.8, 'determined']]), ...mixPose(gesture('point', t, tp + 0.4, D(11))) });
    hear(hero, [MID(11, 0.15)], t); if (t > tp + 0.5) arrow = [hero, t - tp - 0.5];
    camLerp(day, t, S0(11), S1(11) + 0.3, V(4.4, 2.2, -15.0), V(3.8, 2.0, -16.0), V(1.8, 1.4, -20), V(1.2, 1.4, -21), 0.03);
  });
  // 12. one night, my little sister Lily went missing in the woods (she wanders into the dark trees)
  shot(S0(12), night, (t) => {
    const u = t - S0(12), z = -8 - 1.3 * u; place(lily, 0.8 + 0.3 * Math.sin(u), z, Math.PI + 0.2 * Math.sin(u * 0.8)); lily.pose({ t, dist: 1.3 * u, gait: 1, blink: autoBlink(t, 2), expr: 'worried' });
    const tb = teddy; tb.visible = true; const hp = headP(lily); tb.position.set(hp.x + 0.35, hp.y - 0.75, hp.z); tb.rotation.y = Math.PI;
    camLerp(night, t, S0(12), S1(12) + 0.3, V(0.4, 1.4, 2.0), V(0.6, 1.8, 0.0), V(0.8, 0.9, -12), V(0.8, 0.9, -16), 0.02); night.focus(9, 0.0004);
  });
  const searchers = (t, z0, fn) => { const P = [[-3.2, 0], [-1.4, -0.8], [0.6, 0.2], [2.4, -0.6], [4.0, 0.4]]; CROWD.forEach((c, i) => { place(c, P[i][0], z0 + P[i][1], Math.PI + (i - 2) * 0.12); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 9), arms: { R: [-1.45, -0.05], Rw: 1 }, ...fn(c, i) }); flash(c, i, t); }); };
  // 13. the whole town went searching with flashlights (line of beams entering the woods)
  shot(S0(13), night, (t) => { const u = t - S0(13); searchers(t, -4 - 1.2 * u, (c, i) => ({ dist: 1.2 * u, gait: 1, expr: 'worried', look: 0.3 * Math.sin(t * 1.3 + i) }));
    camLerp(night, t, S0(13), S1(13) + 0.3, V(1.2, 2.6, -16), V(0.8, 2.2, -15), V(0.4, 1.2, -6), V(0.4, 1.2, -7.5), 0.03); night.focus(9, 0.0003); });
  // 14. everyone was yelling Lily! Lily!
  shot(S0(14), night, (t) => { const u = t - S0(14); searchers(t, -9, (c, i) => ({ talk: Math.abs(Math.sin(u * 4 + i)) > 0.3 ? 1 : 0, ...exprAt(u, [[0, 'worried'], [0.3 + i * 0.1, 'scared']]), nod: -0.15 }));
    camLerp(night, t, S0(14), S1(14) + 0.3, V(-0.2, 1.4, -14.5), V(-0.4, 1.5, -13.8), V(0.4, 1.6, -9), V(0.4, 1.6, -9), 0.04); night.focus(5, 0.0008); });
  const lilyInLog = (t, ex) => { place(lily, 0.75, -45.7, 0.15, 0.2); lily.pose({ t, sit: 1, blink: autoBlink(t, 2), ...ex, arms: { L: [-1.4, -0.35], Lw: 1, R: [-1.4, 0.35], Rw: 1 } }); const hp = headP(lily); teddy.visible = true; teddy.position.set(hp.x + 0.03, hp.y - 0.72, hp.z + 0.32); teddy.rotation.y = 0.15; };
  // 15. but she was too scared to yell back (inside the hollow log)
  shot(S0(15), night, (t) => { const u = t - S0(15); lilyInLog(t, { shake: 0.6, ...exprAt(u, [[0, 'scared'], [0.8, 'crying']]) }); camLerp(night, t, S0(15), S1(15) + 0.3, V(1.1, 1.15, -42.2), V(1.0, 1.05, -42.8), V(0.75, 0.75, -45.7), V(0.75, 0.75, -45.7), 0.02); night.focus(3.0, 0.0012); });
  // 16. in the middle of all that noise, I heard a tiny whisper (hero close among the beams)
  shot(S0(16), night, (t) => { const u = t - S0(16); searchers(t, -6.5, (c, i) => ({ talk: Math.abs(Math.sin(u * 4 + i)) > 0.3 ? 1 : 0, expr: 'worried' })); place(hero, 0.2, -10.5, Math.PI - 0.2); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'worried'], [D(16) * 0.7, 'surprised']]), look: 0.3 * seg(u, D(16) * 0.7, D(16)) });
    close(night, hero, t, S0(16), S1(16) + 0.3, 2.8, 2.2, 0.0, 0.1); });
  // 17. "Max..." (Lily whispering into her teddy, extreme close)
  shot(S0(17), night, (t) => { const u = t - S0(17); lilyInLog(t, { talk: u > 0.05 && u < 0.6 ? 0.6 : 0, ...exprAt(u, [[0, 'crying']]) }); hear(lily, CALLS.whisper, t, 'max...'); close(night, lily, t, S0(17), S1(17) + 0.3, 1.8, 1.5, 0.15, 0.05, 0.01); });
  // 18. only one Max in this town has a little sister named Lily (hero, determined)
  shot(S0(18), night, (t) => { const u = t - S0(18); place(hero, 0.2, -10.5, Math.PI - 0.6 * seg(u, 0, 0.6)); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'surprised'], [0.7, 'determined']]) }); close(night, hero, t, S0(18), S1(18) + 0.3, 2.6, 2.1, 0.3, 0.1); });
  // 19. I closed my eyes and followed the whisper (walking through the trees, eyes shut, hand out)
  shot(S0(19), night, (t) => { const u = t - S0(19), z = -13 - 1.5 * u; place(hero, 0.5, z, Math.PI); hero.pose({ t, dist: 1.5 * u, gait: 1, blink: 1, expr: 'determined', arms: { R: [-1.3, -0.1], Rw: 1 } }); hear(hero, [S0(19) + 0.5], t, 'max...');
    shoot(night, V(1.8, 1.5, z - 3.4), V(0.5, 1.3, z), t, 0.03); night.focus(3.6, 0.0008); });
  // 20. past the creek, over the fallen tree, into the old hollow log (three beats)
  shot(S0(20), night, (t) => {
    const a = MID(20, 0.3), b = MID(20, 0.62);
    if (t < a) { const u = t - S0(20), k = u / (a - S0(20)), z = lerp(-23.5, -28.5, k); place(hero, 0.5, z, Math.PI, 0.9 * Math.sin(Math.PI * seg(k, 0.3, 0.75))); hero.pose({ t, dist: 5 * k, gait: 1, blink: autoBlink(t, 1), expr: 'determined', ...mixPose(gesture('jump', t, S0(20) + (a - S0(20)) * 0.3, 0.6)) }); shoot(night, V(6.0, 2.2, -29.5), V(0.5, 1.4, -26.0), t, 0.03); items({ name: 'hero', char: hero, air: true }); }
    else if (t < b) { const k = seg(t, a, b - 0.1), z = lerp(-34.2, -37.6, k); place(hero, 0.5, z, Math.PI, 0.95 * Math.sin(Math.PI * seg(k, 0.3, 0.7))); hero.pose({ t, dist: 3.4 * k, gait: 1, blink: autoBlink(t, 1), expr: 'determined', arms: { L: [-1.0, 0.4], Lw: 1, R: [-1.0, -0.4], Rw: 1 } }); shoot(night, V(-3.9, 1.7, -33.0), V(0.4, 1.3, -36), t, 0.03); }
    else { const k = seg(t, b, S1(20)), z = lerp(-41, -44.2, k); place(hero, 0.55, z, Math.PI + 0.15); hero.pose({ t, dist: 3.2 * k, gait: 1 - k, blink: autoBlink(t, 1), expr: 'determined' }); lilyInLog(t, { expr: 'scared' }); shoot(night, V(2.6, 1.8, -40.5), V(0.6, 1.0, -46.3), t, 0.03); night.focus(5, 0.0006); }
  });
  // 21. and there she was: cold, scared, holding her teddy bear (hero kneels at the log mouth; she lights up)
  shot(S0(21), night, (t) => { const u = t - S0(21); lilyInLog(t, { ...exprAt(u, [[0, 'scared'], [D(21) * 0.4, 'crying'], [D(21) * 0.8, 'happy']]) }); place(hero, -0.6, -44.0, Math.PI + 0.4); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), sit: 0.3, ...exprAt(u, [[0, 'worried'], [D(21) * 0.5, 'happy']]), arms: { L: [-1.3, -0.1], Lw: seg(u, 0.5, 1), R: [-1.3, 0.1], Rw: seg(u, 0.5, 1) } });
    camLerp(night, t, S0(21), S1(21) + 0.3, V(3.8, 1.7, -40.4), V(3.4, 1.6, -40.9), V(0.2, 0.9, -44.8), V(0.2, 0.9, -44.8), 0.02); night.focus(5, 0.0008); });
  // 22. I carried her home on my back (walking toward the lit houses)
  shot(S0(22), night, (t) => { const u = t - S0(22), z = -52 - 1.2 * u; place(hero, 0.6, z, Math.PI); hero.pose({ t, dist: 1.2 * u, gait: 1, blink: autoBlink(t, 1), expr: 'proud', lean: 0.15, arms: { L: [-0.6, 0.5], Lw: 1, R: [-0.6, -0.5], Rw: 1 } });
    const hp = headP(hero); place(lily, hp.x, hp.z + 0.5, Math.PI, hp.y - 1.25, 1); lily.pose({ t, sit: 1, blink: autoBlink(t, 2), expr: 'sleepy', nod: 0.3, arms: { L: [-1.6, -0.3], Lw: 1, R: [-1.6, 0.3], Rw: 1 } }); teddy.visible = true; teddy.position.set(hp.x + 0.35, hp.y - 0.7, hp.z + 0.55);
    camLerp(night, t, S0(22), S1(22) + 0.3, V(2.8, 1.5, z - 4.0), V(2.5, 1.6, z - 3.4), V(0.6, 1.3, z), V(0.6, 1.3, z), 0.03); night.focus(4.2, 0.0006); });
  // 23. Mom hugged us so hard I couldn't breathe (porch light)
  shot(S0(23), night, (t) => { const u = t - S0(23); place(hero, 0.0, -63.2, Math.PI); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'happy'], [D(23) * 0.6, 'embarrassed']]), arms: { L: [-1.2, 0.2], Lw: 1, R: [-1.2, -0.2], Rw: 1 } });
    place(lily, 0.9, -63.4, Math.PI); lily.pose({ t, blink: autoBlink(t, 2), expr: 'happy' }); teddy.visible = true; const lp = headP(lily); teddy.position.set(lp.x + 0.3, lp.y - 0.7, lp.z - 0.2);
    place(mom, 0.4, -64.4, 0); mom.pose({ t, blink: 0, ...exprAt(u, [[0, 'crying'], [D(23) * 0.5, 'happy']]), arms: { L: [-1.45, -0.55], Lw: 1, R: [-1.45, 0.55], Rw: 1 }, shake: 0.3 });
    camLerp(night, t, S0(23), S1(23) + 0.3, V(-2.6, 1.8, -60.6), V(-2.2, 1.7, -61.2), V(0.4, 1.4, -63.8), V(0.4, 1.4, -63.8), 0.03); night.focus(4, 0.0008); items(hero, { name: 'mom', char: mom, selfOk: true }); });
  // 24. the next day, the mayor made a new rule, just for me (podium, crowd claps)
  shot(S0(24), day, (t) => { const u = t - S0(24); place(mayor, -4, -5.0, 0); mayor.pose({ t, idle: 3, blink: autoBlink(t, 13), talk: 1, ...exprAt(u, [[0, 'proud']]), ...mixPose(gesture('pointUp', t, S0(24) + 0.3, 1.4)) });
    place(hero, -2.2, -4.0, -0.6); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), expr: 'surprised', ...mixPose(gesture('proud', t, S0(24) + 1, 2)) });
    camLerp(day, t, S0(24), S1(24) + 0.3, V(-1.0, 1.6, 2.2), V(-1.4, 1.5, 1.2), V(-3.0, 1.5, -4.4), V(-3.0, 1.5, -4.4)); items(mayor, hero); });
  const dogLine = (t, txt, t0, fn) => { const X = [-6.6, -5.2, -3.8, -2.4, -1.0]; DOGS.forEach((d, i) => { dogAt(d, X[i], 2.0 + (i % 2) * 0.4, 0.1 * (i - 2), t, { wag: 1, sit: 1, look: 0.2 * Math.sin(t * 2 + i), ...(fn ? fn(i) : {}) }); tags.push([d, txt, t0 + i * 0.12]); }); };
  // 25. every dog in town named Max had to get a new name (line of dogs with MAX tags, crossed out)
  shot(S0(25), day, (t) => { const u = t - S0(25); dogLine(t, u < D(25) * 0.55 ? 'MAX' : 'MAX-x', S0(25) + 0.2);
    camLerp(day, t, S0(25), S1(25) + 0.3, V(-1.0, 1.5, 7.6), V(-2.0, 1.4, 6.8), V(-3.0, 0.9, 2.0), V(-3.8, 0.9, 2.0), 0.02); });
  // 26. now they're all called Steve... and a kid named Steve can't sleep (dogs with STEVE tags, then Steve in bed, bubbles)
  shot(S0(26), day, (t) => { const tb = MID(26, 0.5);
    if (t < tb) { dogLine(t, 'STEVE', S0(26), () => ({ wag: 1.4 })); camLerp(day, t, S0(26), tb, V(-3.8, 1.2, 6.2), V(-3.8, 1.1, 5.6), V(-3.8, 0.9, 2.0), V(-3.8, 0.9, 2.0), 0.02); }
    else { curStage = indN; place(steve, 41.5, -1.2, 0, 0.75 + steve.lieY); steve.pose({ t, lie: 1, blink: 0, ...exprAt(t, [[tb, 'sleepy'], [CALLS.steve[0], 'shock'], [CALLS.steve[2] + 0.3, 'furious']]) }); hear(steve, CALLS.steve, t, 'steve!');
      shoot(indN, V(41.6, 3.7, -1.2), V(41.5, 0.9, -2.9), t, 0.02); indN.focus(3, 0.0008); }
  });
  SH.sort((a, b) => a[0] - b[0]);

  const drawTag = (ctx, obj, txt, t0, t) => { const p = new THREE.Vector3(); (obj.head ?? obj).getWorldPosition(p); p.y += obj.head ? 0.95 * obj.root.scale.x * obj.height / 2.34 : 1.6; p.project(curStage.camera); if (p.z > 1 || Math.abs(p.x) > 1.1 || Math.abs(p.y) > 1.1) return;
    const x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H, k = backOut(clamp((t - t0) / 0.2)), cross = txt.endsWith('-x'), s = txt.replace('-x', '');
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.font = `900 ${W * 0.04}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(s).width + W * 0.03, h = W * 0.055;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0b0f'; ctx.lineWidth = W * 0.006; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h * 0.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = s === 'STEVE' ? '#2a9d8f' : '#d62828'; ctx.fillText(s, 0, 2); if (cross) { ctx.strokeStyle = '#d62828'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.moveTo(-w / 2, h / 2); ctx.lineTo(w / 2, -h / 2); ctx.stroke(); } ctx.restore(); };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); }); earmuffs.visible = false; teddy.visible = false; FL.forEach((f) => (f.visible = false)); DOGS.forEach((d) => (d.visible = false)); curItems = []; bubbles = []; tags = []; arrow = null; };
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      if (curStage === day) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      for (const [ch, h, txt, sd] of bubbles) { if (!ch.root.visible) continue; const p = headP(ch); p.y += 0.35; p.project(curStage.camera); if (p.z > 1) continue;
        const u = t - h, x = (p.x + 1) / 2 * W + sd * W * (0.14 + 0.05 * u), y = (1 - p.y) / 2 * H - H * (0.03 + 0.03 * u), k = backOut(clamp(u / 0.15)), a = 1 - seg(t, h + 0.6, h + 0.9), small = txt.endsWith('...');
        ctx.save(); ctx.globalAlpha = a; ctx.translate(clamp(x, W * 0.15, W * 0.85), clamp(y, H * 0.1, H * 0.5)); ctx.rotate(sd * 0.12); ctx.scale(k, k);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = W * 0.005; for (let r = 1; r <= 2; r++) { ctx.beginPath(); ctx.arc(-sd * W * 0.07, 0, W * 0.02 * r, sd > 0 ? -0.8 + Math.PI : -0.8, sd > 0 ? 0.8 + Math.PI : 0.8); ctx.stroke(); }
        ctx.font = `italic 900 ${W * (small ? 0.045 : 0.058)}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = W * 0.011; ctx.strokeStyle = '#0b0b0f'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = small ? '#cfe6ff' : '#ffffff'; ctx.fillText(txt, 0, 0); ctx.restore(); }
      for (const [o, txt, t0] of tags) if ((o.root ?? o).visible !== false) drawTag(ctx, o, txt, t0, t);
      if (arrow) { const [ch, u] = arrow, p = headP(ch); p.y += 0.6; p.project(curStage.camera); const x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H, k = backOut(clamp(u / 0.3));
        ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#ffb703'; ctx.strokeStyle = '#0b0b0f'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.moveTo(-W * 0.12, -W * 0.02); ctx.lineTo(-W * 0.2, 0); ctx.lineTo(-W * 0.12, W * 0.02); ctx.closePath(); ctx.moveTo(-W * 0.12, -W * 0.008); ctx.lineTo(-W * 0.03, -W * 0.008); ctx.lineTo(-W * 0.03, W * 0.008); ctx.lineTo(-W * 0.12, W * 0.008); ctx.stroke(); ctx.fill(); ctx.restore(); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['name', 'hear', 'far', 'surprise', 'gossip', 'impossible', 'yells', 'worse', 'max', 'maxes', 'forty', 'heard', 'peas', 'dog', 'earmuffs', 'july', 'trick', 'compass', 'lily', 'missing', 'woods', 'flashlights', 'scared', 'whisper', 'followed', 'creek', 'log', 'teddy', 'home', 'hugged', 'rule', 'steve', 'sleep'] });
      if (t > S1(26) - 0.2) drawLogo(ctx, W * 0.5, H * 0.2, W * 0.16 * backOut(clamp((t - S1(26) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
