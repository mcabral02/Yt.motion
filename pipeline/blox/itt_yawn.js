// In This Town ep.14 "the yawn": if you yawn, everyone around you falls asleep. Complete one-part story (Roblox style kit v7).
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, smooth, PAL, tree } from './kit.js';
import { SENT, WORDS, VDUR } from './yawn_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function build(gl, W, H, opt = {}) {
  // ---------- stages: indoor sets side by side (classroom x=0, dining x=40, bus x=80, living room x=120), and the town ----------
  const ind = makeStage(gl, W, H, { ...opt, indoor: true, fov: 40, shadowBox: 12, dof: true });
  const R = ind.renderer;
  const day = makeStage(gl, W, H, { ...opt, renderer: R, fov: 40, shadowBox: 24 });
  const town = buildTown(day.scene, { clear: [-60, 20] });
  const IS = ind.scene, DS = day.scene;
  const light = (x, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, 1); IS.add(p); };
  // classroom
  const cls = room(IS, { w: 14, d: 11, window: 'back', winX: -3.5, wall: '#d9e2cf', floor: '#9c6a3c' }); light(0);
  const board = new THREE.Group(); board.add(rbox(6, 2.4, 0.1, '#2f4a3a', 0.03)); board.add(at(rbox(6.3, 0.15, 0.3, '#8a6a4a', 0.03), 0, -1.25, 0.1));
  board.add(at(decal(textTex((c, w, h) => { c.fillStyle = '#2f4a3a'; c.fillRect(0, 0, w, h); c.font = `700 ${h * 0.2}px Nunito`; c.fillStyle = '#f2f2ea'; c.fillText('7 x 8 = ?', w * 0.08, h * 0.35); c.fillText('NO YAWNING', w * 0.08, h * 0.75); c.strokeStyle = '#ff6b6b'; c.lineWidth = 8; c.strokeRect(w * 0.05, h * 0.55, w * 0.62, h * 0.32); }, 768, 300), 5.8, 2.2), 0, 0, 0.06)); board.position.set(1.8, 2.9, -5.35); IS.add(board);
  const DESKS = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = -3 + c * 3, z = -1.5 + r * 2.8, g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(at(rbox(1.7, 0.12, 1.1, '#c89a5c', 0.03), 0, 1.0, 0.35)); for (const s of [-1, 1]) g.add(at(rbox(0.1, 1.0, 0.1, '#4a4a52', 0.02), s * 0.75, 0.5, 0.35));
    g.add(at(rbox(1.0, 0.1, 0.9, '#3f6fa8', 0.03), 0, 0.55, -0.55)); g.add(at(rbox(1.0, 0.9, 0.1, '#3f6fa8', 0.03), 0, 1.0, -1.0)); for (const s of [-1, 1]) g.add(at(rbox(0.08, 0.55, 0.08, '#4a4a52', 0.02), s * 0.42, 0.27, -0.55));
    IS.add(g); DESKS.push([x, z]); }
  // dining room (x=40): table, soup bowls
  const din = room(IS, { w: 14, d: 11, window: 'back', winX: 2, wall: '#e6d2b4', floor: '#8a5a33' }); din.group.position.x = 40; light(40, '#ffe2b8', 18);
  IS.add(at(rbox(4.6, 0.16, 2.4, '#7a4a2a', 0.04), 40, 1.05, 0)); for (const [x, z] of [[-2.1, -1], [2.1, -1], [-2.1, 1], [2.1, 1]]) IS.add(at(rbox(0.16, 1.0, 0.16, '#5a3a22', 0.03), 40 + x, 0.5, z));
  const BOWL = [[-1.3, 0.7], [0, 0.75], [1.3, 0.7], [0, -0.75]];
  for (const [x, z] of BOWL) { IS.add(at(cyl(0.32, 0.22, 0.22, '#f2f2ea'), 40 + x, 1.24, z)); IS.add(at(cyl(0.29, 0.29, 0.02, '#e8a33a', { rough: 0.3, coat: 1 }), 40 + x, 1.33, z)); }
  IS.add(at(rbox(1.4, 1.6, 0.04, '#0E1630', 0.02), 43.5, 3.2, -5.38)); IS.add(at(decal(logoTex({ fill: '#0E1630', bg: null, word: true }), 1.3, 1.3), 43.5, 3.25, -5.35));
  // bus cab (x=80): yellow walls, windshield, steering wheel, driver seat
  const bus = new THREE.Group(); bus.position.set(80, 0, 0); IS.add(bus);
  bus.add(at(rbox(8, 0.2, 8, '#3a3d44', 0.02), 0, -0.1, 0)); bus.add(at(rbox(8, 1.4, 0.3, '#f2b705', 0.05), 0, 0.7, 2.6)); bus.add(at(rbox(8, 0.5, 0.3, '#f2b705', 0.05), 0, 4.0, 2.6));
  bus.add(at(rbox(7.6, 2.0, 0.06, '#bfe4ff', 0.02, { emissive: '#bfe4ff', ei: 0.9 }), 0, 2.4, 2.75)); bus.add(at(rbox(2.2, 0.6, 1.4, '#2a2c33', 0.08), 0.6, 1.5, 1.6));
  bus.add(at(rbox(0.3, 4.3, 8, '#f2b705', 0.05), -3.9, 2.1, 0)); bus.add(at(rbox(1.3, 0.25, 1.2, '#6b2a2a', 0.08), 0.6, 0.75, -0.6)); bus.add(at(rbox(1.3, 1.5, 0.25, '#6b2a2a', 0.08), 0.6, 1.5, -1.25));
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 10, 28), new THREE.MeshPhysicalMaterial({ color: '#1d1f24', roughness: 0.5 })); wheel.position.set(80.6, 1.95, 0.7); wheel.rotation.x = -0.9; wheel.castShadow = true; IS.add(wheel);
  IS.add(at(rot(cyl(0.05, 0.05, 0.9, '#1d1f24'), -0.9, 0, 0), 80.6, 1.75, 1.0)); light(80, '#fff6e0', 14);
  // living room (x=120): couch
  const liv = room(IS, { w: 14, d: 11, window: 'back', winX: -2.5, wall: '#cfd9e4', floor: '#a7713f' }); liv.group.position.x = 120; light(120);
  const couch = new THREE.Group(); couch.position.set(121, 0, -2.6); couch.add(at(rbox(5, 0.7, 1.8, '#5d7a99', 0.2), 0, 0.55, 0)); couch.add(at(rbox(5, 1.4, 0.5, '#5d7a99', 0.2), 0, 1.25, -0.75)); for (const s of [-1, 1]) couch.add(at(rbox(0.5, 1.1, 1.8, '#4f6a86', 0.2), s * 2.5, 0.75, 0)); IS.add(couch);
  IS.add(at(rbox(1.6, 1.6, 0.04, '#0E1630', 0.02), 117.5, 3.0, -5.38)); IS.add(at(decal(logoTex(), 1.4, 1.4), 117.5, 3.0, -5.35));
  const cup = new THREE.Group(); cup.add(at(cyl(0.16, 0.12, 0.45, '#e9f4ff', { rough: 0.2, coat: 1 }), 0, 0, 0)); for (let i = 0; i < 4; i++) cup.add(at(rbox(0.1, 0.1, 0.1, '#ffffff', 0.03), Math.sin(i * 2) * 0.06, 0.2 + (i % 2) * 0.06, Math.cos(i * 2) * 0.06)); IS.add(cup);

  // ---------- the fair (on the closed street, x -8..0) ----------
  const fair = new THREE.Group(); DS.add(fair);
  const TENT = ['#e63946', '#2a9d8f', '#ffb703', '#3a86ff', '#9b5de5'];
  for (let i = 0; i < 5; i++) { const z = -6 - i * 7, x = i % 2 ? -0.7 : -7.3, c = TENT[i % 5], g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(at(rbox(3, 1.2, 1.6, '#f4efe4', 0.05), 0, 0.6, 0)); for (const s of [-1, 1]) for (const k of [-1, 1]) g.add(at(rbox(0.12, 2.8, 0.12, '#f4efe4', 0.03), s * 1.4, 1.4, k * 0.75));
    for (let k = 0; k < 6; k++) g.add(at(rbox(0.55, 0.14, 2.0, k % 2 ? '#ffffff' : c, 0.03), -1.38 + k * 0.55, 2.95, 0)); g.add(at(rot(rbox(3.3, 0.12, 1.2, c, 0.03), 0.35, 0, 0), 0, 2.85, 1.05));
    fair.add(g); }
  for (let i = 0; i < 10; i++) { const z = -2 - i * 4.5; fair.add(at(cyl(0.02, 0.02, 0.01, '#888'), 0, 0, 0)); const b = new THREE.Group(); b.position.set(-4, 4.6, z); for (let k = 0; k < 7; k++) b.add(at(rot(rbox(0.3, 0.42, 0.04, TENT[(k + i) % 5], 0.02, { cast: false }), 0, 0, Math.PI), (k - 3) * 1.1, -0.15 * Math.cos((k - 3) / 3 * 1.3), 0)); fair.add(b); }
  // Ferris wheel at the end of the street, with a raised boarding platform (the robber stands on it)
  const fw = new THREE.Group(); fw.position.set(-4, 0, -52); DS.add(fw);
  const FR = 8, FC = 10.5, wheelG = new THREE.Group(); wheelG.position.y = FC; fw.add(wheelG);
  for (const z of [-0.6, 0.6]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(FR, 0.16, 8, 64), new THREE.MeshPhysicalMaterial({ color: '#f4f4f4', roughness: 0.4, clearcoat: 0.5 })); ring.position.z = z; ring.castShadow = true; wheelG.add(ring); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, sp = rbox(0.12, FR, 0.12, '#dcdcdc', 0.03); sp.position.set(Math.cos(a) * FR / 2, Math.sin(a) * FR / 2, 0); sp.rotation.z = a - Math.PI / 2; wheelG.add(sp); }
  const gondolas = []; for (let i = 0; i < 12; i++) { const g = new THREE.Group(); g.add(at(rbox(1.3, 1.0, 1.1, TENT[i % 5], 0.12), 0, -0.9, 0)); g.add(at(rbox(1.4, 0.12, 1.2, '#f4f4f4', 0.04), 0, -0.3, 0)); fw.add(g); gondolas.push(g); }
  for (const s of [-1, 1]) for (const k of [-1, 1]) fw.add(rot(at(rbox(0.3, FC + 1.5, 0.3, '#c9ccd4', 0.05), s * 2.6, FC / 2, k * 1.0), 0, 0, s * 0.24));
  fw.add(at(rbox(6, 1.5, 3.4, '#7a4a2a', 0.05), 0, 0.75, 2.6)); fw.add(at(rbox(1.2, 0.4, 1.0, '#7a4a2a', 0.05), 0, 0.2, 4.7));
  const banner = decal(logoTex({ fill: '#0E1630', bg: null, word: true, w: 512, h: 512 }), 2.2, 2.2); banner.position.set(0, FC, 0.8); wheelG.add(banner);
  const sack = new THREE.Group(); sack.add(at(ball(0.38, '#a97c4a', { rough: 0.9, coat: 0 }), 0, 0, 0)); sack.add(at(cyl(0.12, 0.2, 0.2, '#8a6338'), 0, 0.38, 0)); sack.add(at(decal(textTex((c, w) => { c.font = `900 ${w * 0.7}px Nunito`; c.fillStyle = '#2a2a2a'; c.textAlign = 'center'; c.fillText('$', w / 2, w * 0.75); }, 128, 128), 0.38, 0.38, { alpha: true }), 0, 0, 0.385)); DS.add(sack);
  const medal = new THREE.Group(); medal.add(at(cyl(0.2, 0.2, 0.05, '#ffcf3a', { metal: 0.7, rough: 0.25 }), 0, 0, 0)); medal.children[0].rotation.x = Math.PI / 2; medal.add(at(rbox(0.12, 0.5, 0.02, '#3a86ff', 0.01), 0, 0.3, -0.02)); DS.add(medal);
  const podium = new THREE.Group(); podium.add(at(rbox(1.4, 1.5, 0.9, '#7a3a2a', 0.05), 0, 0.75, 0)); podium.add(at(decal(logoTex(), 0.8, 0.8), 0, 0.9, 0.46)); podium.position.set(-4, 0, -4); DS.add(podium);
  const zzz = (ctx, cam, ch, t, W, H, k = 1) => { const p = new THREE.Vector3(); ch.head.getWorldPosition(p); p.y += 0.8 * ch.root.scale.x; p.project(cam); if (p.z > 1 || Math.abs(p.x) > 1.1 || Math.abs(p.y) > 1.1) return; const x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H;
    ctx.save(); ctx.font = `900 ${W * 0.045 * k}px Nunito`; ctx.textAlign = 'center'; ctx.lineWidth = W * 0.007; ctx.strokeStyle = '#0b0b0f'; ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * Math.PI); const xx = x + u * W * 0.05 * k, yy = y - u * H * 0.05 * k, s = 0.6 + 0.5 * u; ctx.font = `900 ${W * 0.045 * k * s}px Nunito`; ctx.strokeText('z', xx, yy); ctx.fillText('z', xx, yy); }
    ctx.restore(); };

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.82, skin: PAL.skins[1], hair: '#3a2618', hair2: '#7a3d1d', style: 'blkMessy', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const bro = makeChar({ name: 'brother', height: 0.6, skin: PAL.skins[1], hair: '#3a2618', style: 'blkSpikes', shirt: '#ffb703', face: 'blkWide', pants: '#3d5a80' });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkLong', shirt: '#9b5de5', face: 'blkSoft', pants: '#3a3f55', lash: true });
  const robber = makeChar({ name: 'robber', skin: PAL.skins[0], hair: '#1d1b1f', style: 'blkBuzz', hat: 'beanie', hatColor: '#1d1b1f', bandit: '#16151a', stubble: true, shirt: '#2a2a30', pants: '#1d1b1f', face: 'blkSharp', top: 'hoodie' });
  const mayor = makeChar({ name: 'mayor', skin: PAL.skins[0], hair: '#b0b0b8', style: 'blkBuzz', shirt: '#3d3d55', top: 'jacket', inner: '#ffffff', face: 'blkTired', moustache: true, hat: 'top', hatColor: '#1d1b1f', pants: '#2b2b33' });
  const grandpa = makeChar({ name: 'grandpa', skin: PAL.skins[4], hair: '#d8d8de', style: 'blkBuzz', shirt: '#7a8a5a', top: 'jacket', face: 'blkTired', glasses: true, moustache: true, pants: '#4a4a52' });
  const teacher = makeChar({ name: 'teacher', skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkBob', shirt: '#c45a6a', face: 'blkSharp', glasses: true, lash: true, pants: '#2b2b33' });
  const driver = makeChar({ name: 'driver', skin: PAL.skins[2], hair: '#3a2618', style: 'blkBuzz', shirt: '#3f6fa8', face: 'blkTired', stubble: true, hat: 'cap', hatColor: '#3f6fa8' });
  const KIDS = [
    makeChar({ name: 'k1', height: 0.8, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSwoop', shirt: '#e63946', face: 'blkSoft' }),
    makeChar({ name: 'k2', height: 0.8, skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#2a9d8f', face: 'blkWide' }),
    makeChar({ name: 'k3', height: 0.8, skin: PAL.skins[2], hair: '#7a3d1d', style: 'blkBob', shirt: '#ffb703', face: 'blkSoft', lash: true }),
    makeChar({ name: 'k4', height: 0.8, skin: PAL.skins[4], hair: '#3a2618', style: 'blk', shirt: '#3a86ff', face: 'blkSmug', hat: 'capBack', hatColor: '#e63946' }),
    makeChar({ name: 'k5', height: 0.8, skin: PAL.skins[5], hair: '#1d1b1f', style: 'blkMessy', shirt: '#9b5de5', face: 'blk' }),
  ];
  const CROWD = [
    makeChar({ name: 'c1', skin: PAL.skins[0], hair: '#c9a046', style: 'blkLong', shirt: '#ff8fb1', face: 'blkSoft', lash: true }),
    makeChar({ name: 'c2', skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#2a9d8f', face: 'blkSharp', stubble: true }),
    makeChar({ name: 'c3', skin: PAL.skins[2], hair: '#5a3a22', style: 'blkSwoop', shirt: '#f4f4f4', face: 'blkWide', hat: 'bucket', hatColor: '#ffb703' }),
    makeChar({ name: 'c4', skin: PAL.skins[1], hair: '#7a3d1d', style: 'blkBob', shirt: '#3a86ff', face: 'blk', glasses: true }),
    makeChar({ name: 'c5', skin: PAL.skins[4], hair: '#3a2618', style: 'blkMessy', shirt: '#e63946', face: 'blkSmug', hat: 'beanie', hatColor: '#2a9d8f' }),
    makeChar({ name: 'c6', skin: PAL.skins[5], hair: '#1d1b1f', style: 'blk', shirt: '#ffb703', face: 'blkTired' }),
  ];
  const ALL = [hero, bro, mom, robber, mayor, grandpa, teacher, driver, ...KIDS, ...CROWD];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.root.scale.setScalar(s); };
  let curStage = ind, curItems = [], sleepers = [];
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  const headP = (c) => { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; };
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, -0.3, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => ({ name: c.name, char: c })); };
  // standing collapse: falls on the back (lie), dropping z = rig pivot at the feet. Seated collapse: head onto the desk/table.
  const fallBack = (c, t, t0, base = {}) => { const k = seg(t, t0, t0 + 0.55); c.root.position.y += c.lieY * k; sleepers.push([c, t0 + 0.4]);
    return { ...base, lie: k * 0.98, ...(t > t0 ? { expr: 'asleep' } : base.expr ? { expr: base.expr } : {}), arms: k > 0 ? { L: [-0.2, 0.5 * k], R: [-0.2, -0.5 * k], Lw: k, Rw: k } : base.arms }; };
  const slump = (c, t, t0, seated = true) => { const k = seg(t, t0, t0 + 0.35); if (t > t0 + 0.3) sleepers.push([c, t0 + 0.5]);
    return { sit: seated ? 1 : 0, lean: 0.95 * k, nod: 0.5 * k, ...(t > t0 ? { expr: 'asleep' } : {}), arms: { L: [-1.3, 0.3], R: [-1.3, -0.3], Lw: k, Rw: k } }; };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const crowdLine = (t, fn) => { const P = [[-6.2, -15], [-4.6, -14.2], [-2.8, -15.4], [-1.4, -14.4], [-5.4, -17.4], [-2.2, -17.8]]; CROWD.forEach((c, i) => { place(c, P[i][0], P[i][1], Math.PI + (i - 2.5) * 0.08); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 9), ...fn(c, i) }); }); };

  // 0. hook: the street, a man yawns, everyone around him drops
  shot(0, day, (t) => {
    const P = [[-1.2, 3.0], [1.6, 2.2], [-0.2, 0.6], [2.4, 0.2], [0.8, -1.4]];
    CROWD.slice(0, 5).forEach((c, i) => { place(c, P[i][0], P[i][1], 0.3 * Math.sin(i * 2)); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 9), ...(i === 2 ? exprAt(t, [[0, 'sleepy'], [0.6, 'yawn'], [1.6, 'shock']]) : {}), ...(i === 2 ? mixPose(gesture('yawnStretch', t, 0.6, 0.9)) : {}), ...(i !== 2 ? fallBack(c, t, 1.25 + i * 0.07) : {}) }); });
    camLerp(day, t, 0, S1(0) + 0.3, V(0.9, 1.4, 9.5), V(0.7, 1.6, 8.0), V(0.4, 1.0, 1.0), V(0.4, 0.8, 1.0), 0.03); day.focus?.(8, 0);
    items(...CROWD.slice(0, 5));
  });
  // 1. instantly: high angle on the pile of sleepers, zzz
  shot(S0(1), day, (t) => {
    const P = [[-1.2, 3.0], [1.6, 2.2], [-0.2, 0.6], [2.4, 0.2], [0.8, -1.4]];
    CROWD.slice(0, 5).forEach((c, i) => { place(c, P[i][0], P[i][1], 0.3 * Math.sin(i * 2)); c.pose({ t, blink: 0, ...(i === 2 ? { idle: 1, ...exprAt(t - S0(1), [[0, 'shock'], [0.7, 'embarrassed']]), ...mixPose(gesture('coverMouth', t, S0(1) + 0.2, D(1) + 0.5)) } : fallBack(c, t, -5)) }); });
    camLerp(day, t, S0(1), S1(1) + 0.4, V(0.6, 7.5, 6.5), V(0.6, 6.8, 5.6), V(0.6, 0.2, 0.9), V(0.6, 0.2, 0.9), 0.02);
  });
  // 2. teachers banned yawning in class (teacher points at the board)
  shot(S0(2), ind, (t) => {
    const u = t - S0(2); place(teacher, 3.6, -3.6, -0.5); teacher.pose({ t, idle: 2, blink: autoBlink(t, 5), talk: 1, ...exprAt(u, [[0, 'neutral'], [0.4, 'angry']]), ...mixPose(gesture('point', t, S0(2) + 0.2, D(2))) });
    KIDS.forEach((k, i) => { const [x, z] = DESKS[i]; place(k, x, z - 0.55, Math.PI, 0.18); k.pose({ t, sit: 1, idle: i + 3, blink: autoBlink(t, i + 20), expr: i === 1 ? 'nervous' : 'neutral' }); });
    camLerp(ind, t, S0(2), S1(2) + 0.3, V(1.0, 2.2, 4.2), V(1.6, 2.0, 3.0), V(2.6, 2.0, -3.6), V(3.0, 1.9, -3.8)); ind.focus(6.5, 0.0008);
  });
  // 3. bus drivers chew ice all day (driver seated, crunching, cup in hand)
  shot(S0(3), ind, (t) => {
    const u = t - S0(3); place(driver, 80.6, -0.6, 0, 0.32); driver.pose({ t, sit: 1, idle: 4, blink: autoBlink(t, 6), talk: 0.6 * Math.abs(Math.sin(u * 4)), ...exprAt(u, [[0, 'sleepy'], [0.6, 'determined']]), arms: { L: [-1.2, 0.25], R: [-2.0, 0.3], Lw: 1, Rw: 1 } });
    const hp = headP(driver); cup.visible = true; cup.position.copy(hp).add(V(-0.6, -0.8 + 0.06 * Math.sin(u * 4), 0.5));
    camLerp(ind, t, S0(3), S1(3) + 0.3, V(78.7, 2.3, 1.6), V(79.0, 2.2, 1.3), V(80.5, 1.9, -0.5), V(80.5, 1.9, -0.5), 0.02); ind.focus(2.4, 0.0012);
  });
  // 4. grandpa yawns at dinner -> everyone face-first in the soup
  shot(S0(4), ind, (t) => {
    const u = t - S0(4), ty = S0(4) + D(4) * 0.35;
    place(grandpa, 40, -1.35, 0, 0.22); grandpa.pose({ t, sit: 1, idle: 2, blink: autoBlink(t, 7), ...exprAt(t, [[S0(4), 'sleepy'], [ty, 'yawn'], [ty + 0.9, 'confused']]), ...mixPose(gesture('yawnStretch', t, ty, 0.8)) });
    [[mom, -1.3], [bro, 0], [hero, 1.3]].forEach(([c, x], i) => { place(c, 40 + x, 1.35, Math.PI, 0.22); c.pose({ t, idle: i + 3, blink: autoBlink(t, i + 2), ...(u < D(4) * 0.35 + 0.3 ? { sit: 1, expr: 'shock' } : slump(c, t, ty + 0.3 + i * 0.08)) }); });
    camLerp(ind, t, S0(4), S1(4) + 0.3, V(44.8, 3.0, 4.6), V(44.2, 2.7, 4.0), V(40, 1.2, -0.3), V(40, 1.1, -0.3)); ind.focus(6.0, 0.0008);
  });
  // 5. me? the worst yawner in town (hero close, tired, eyes heavy)
  shot(S0(5), day, (t) => {
    const u = t - S0(5); place(hero, 1.8, 4, 0.2); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'neutral'], [0.6, 'sleepy'], [1.5, 'embarrassed']]), ...mixPose(gesture('shrug', t, S0(5) + 0.2, 0.9)) });
    close(day, hero, t, S0(5), S1(5) + 0.3, 3.2, 2.5, 0.25, 0.1);
  });
  // 6. one yawn in math class -> thirty kids hit their desks at once
  shot(S0(6), ind, (t) => {
    const ty = MID(6, 0.3);
    KIDS.forEach((k, i) => { const [x, z] = DESKS[i]; place(k, x, z - 0.55, Math.PI, 0.18); k.pose({ t, idle: i + 3, blink: autoBlink(t, i + 20), ...(t < ty + 0.6 ? { sit: 1, expr: 'neutral' } : slump(k, t, ty + 0.6 + (i % 3) * 0.05)) }); });
    const [hx, hz] = DESKS[5]; place(hero, hx + 3, hz - 0.55, Math.PI, 0.18); hero.pose({ t, sit: 1, idle: 1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(6), 'sleepy'], [ty, 'yawn'], [ty + 1.0, 'shock']]), ...mixPose(gesture('yawnStretch', t, ty, 0.8)) });
    place(teacher, 3.6, -3.6, -0.5); teacher.pose({ t, idle: 2, blink: autoBlink(t, 5), ...(t < ty + 0.6 ? { expr: 'neutral' } : fallBack(teacher, t, ty + 0.65)) });
    camLerp(ind, t, S0(6), S1(6) + 0.3, V(-4.5, 3.8, 5.5), V(-3.6, 3.4, 4.6), V(1.0, 0.8, -0.6), V(1.2, 0.8, -0.8), 0.02); ind.focus(6.5, 0.0006);
  });
  // 7-8. mom's rule: no yawning in public, ever (living room, finger wag)
  shot(S0(7), ind, (t) => {
    const u = t - S0(7); place(mom, 121.6, 0.6, -0.4); place(hero, 119.8, 1.4, 0.9);
    mom.pose({ t, idle: 2, blink: autoBlink(t, 4), talk: 1, ...exprAt(u, [[0, 'determined'], [D(7) + 0.3, 'angry']]), ...mixPose(gesture('pointUp', t, S0(7) + 0.3, D(7) + D(8))) });
    hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'nervous'], [D(7) + 0.4, 'sad']]), ...mixPose(gesture('nodYes', t, S0(8) + 0.2, 0.9)) });
    camLerp(ind, t, S0(7), S1(8) + 0.3, V(117.6, 1.8, 5.2), V(118.4, 1.7, 4.4), V(121.3, 1.6, 0.6), V(121.4, 1.6, 0.6)); ind.focus(4.4, 0.001);
    items(mom, hero);
  });
  shot(S0(8), ind, (t) => {
    place(mom, 121.6, 0.6, -0.4); mom.pose({ t, idle: 2, blink: autoBlink(t, 4), talk: 1, expr: 'angry', ...mixPose(gesture('shakeNo', t, S0(8), D(8) + 0.3), gesture('pointUp', t, S0(8) - 0.3, D(8) + 0.4)) });
    close(ind, mom, t, S0(8), S1(8) + 0.3, 2.9, 2.3, 0.45, 0.1);
  });
  // 9. holding it in: red face, watery eyes, trembling (extreme close)
  shot(S0(9), day, (t) => {
    const u = t - S0(9); place(hero, 1.8, 4, 0.2); hero.pose({ t, blink: 0, shake: seg(u, 0.4, 1.0), ...exprAt(u, [[0, 'sleepy'], [0.5, 'holdin'], [D(9) - 0.4, 'proud']]), ...mixPose(gesture('coverMouth', t, S0(9) + 0.4, D(9) - 1.0)) });
    close(day, hero, t, S0(9), S1(9) + 0.3, 2.6, 1.9, 0.0, 0.05, 0.02);
  });
  // 10-11. the secret: a slow yawn works on just one person (couch: brother drops, mom stays awake, confused)
  shot(S0(10), ind, (t) => {
    const u = t - S0(10), ty = MID(11, 0.25);
    place(bro, 120.0, -2.1, 0, 0.2); place(mom, 122.4, -2.1, -0.15, 0.2);
    bro.pose({ t, sit: 1, idle: 3, blink: autoBlink(t, 2), ...(t < ty + 1.0 ? { expr: 'neutral', look: 0.2 } : { ...slump(bro, t, ty + 1.0), lean: 0.2 * seg(t, ty + 1, ty + 1.4), tilt: 0.4 * seg(t, ty + 1, ty + 1.4), arms: undefined }) });
    mom.pose({ t, sit: 1, idle: 4, blink: autoBlink(t, 4), ...exprAt(t, [[S0(10), 'neutral'], [ty + 1.3, 'confused']]), look: t > ty + 1.3 ? -0.6 : 0 });
    place(hero, 121.0, 1.6, Math.PI - 0.15); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(10), 'suspicious'], [ty, 'yawn'], [ty + 1.6, 'smug']]), ...mixPose(gesture('yawnStretch', t, ty, 1.3)) });
    if (t < S0(11)) close(ind, hero, t, S0(10), S0(11), 2.8, 2.3, 0.5, 0.1); else camLerp(ind, t, S0(11), S1(11) + 0.3, V(125.0, 2.6, 5.4), V(124.4, 2.4, 4.8), V(121.2, 1.1, -1.0), V(121.2, 1.1, -1.2)); if (t >= S0(11)) ind.focus(5.2, 0.0008);
    items(bro, mom, hero);
  });
  // 12-13. the summer fair: wide crane over the stalls and the Ferris wheel, the whole town there
  const fairCrowd = (t) => crowdLine(t, (c, i) => ({ ...exprAt(t, [[0, i % 2 ? 'happy' : 'smile']]), ...mixPose(gesture(i % 3 ? 'wave' : 'clap', t, S0(12) + i * 0.2, 1.4)) }));
  shot(S0(12), day, (t) => {
    fairCrowd(t); place(hero, -3.6, -11, Math.PI); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), expr: 'happy' }); place(bro, -2.4, -11.4, Math.PI); bro.pose({ t, idle: 2, blink: autoBlink(t, 2), expr: 'excited', ...mixPose(gesture('pointUp', t, S0(12) + 0.4, 2)) });
    camLerp(day, t, S0(12), S1(13) + 0.3, V(-2.0, 3.0, 2.0), V(-3.0, 8.0, -2.0), V(-4.0, 3.0, -30), V(-4.0, 6.5, -45), 0.02);
  });
  // 14. a man in a black mask with the money bag (low angle, sack)
  shot(S0(14), day, (t) => {
    const u = t - S0(14); place(robber, -4.2, -20, 0.2); robber.pose({ t, idle: 5, blink: autoBlink(t, 11), ...exprAt(u, [[0, 'suspicious'], [1.2, 'smug']]), arms: { R: [-0.6, -0.15], Rw: 1 }, ...mixPose(gesture('lookAround', t, S0(14), D(14))) });
    const hp = headP(robber); sack.visible = true; sack.position.set(hp.x - 0.45 * Math.cos(0.2), hp.y - 1.6, hp.z + 0.3);
    camLerp(day, t, S0(14), S1(14) + 0.3, V(-3.2, 0.5, -15.8), V(-3.5, 0.6, -16.8), V(-4.2, 1.7, -20), V(-4.2, 1.8, -20), 0.02);
  });
  // 15. grabbed my little brother and ran for the Ferris wheel (tracking run, brother under his arm)
  const carry = (t, x, z, yaw, run, dist) => { place(robber, x, z, yaw); robber.pose({ t, run, dist, blink: autoBlink(t, 11), expr: 'smug', arms: { L: [-1.1, 0.35], Lw: 1, R: [-0.6, -0.15], Rw: 1 } });
    const hp = headP(robber), f = V(Math.sin(yaw), 0, Math.cos(yaw)), sd = V(Math.cos(yaw), 0, -Math.sin(yaw)); place(bro, hp.x + sd.x * 0.75 + f.x * 0.35, hp.z + sd.z * 0.75 + f.z * 0.35, yaw + Math.PI / 2, hp.y - 1.75, 1);
    bro.pose({ t, blink: autoBlink(t, 2), expr: 'terrified', shake: 1, ...mixPose(gesture('panic', t, 0, 999)) }); };
  shot(S0(15), day, (t) => {
    const u = t - S0(15), k = seg(u, 0, D(15) + 0.4), z = lerp(-20, -44, k);
    carry(t, -4.2, z, Math.PI, 1, 24 * k); sack.visible = false;
    place(hero, -3.0, -16.5, Math.PI); hero.pose({ t, blink: autoBlink(t, 1), expr: 'shock', ...mixPose(gesture('stop', t, S0(15) + 0.3, D(15))) });
    shoot(day, V(-3.0, 1.6, z + 6.5), V(-4.2, 1.2, z - 1), t, 0.06);
    items(robber, hero);
  });
  // 16-17. everyone froze; if anyone yawned the crowd would drop, and my brother with them (robber on the platform holding him up)
  const onPlatform = (t) => { const x = -4, z = -48.6, y = 1.5; place(robber, x, z, 0, y); robber.pose({ t, idle: 5, blink: autoBlink(t, 11), ...exprAt(t, [[0, 'smug']]), arms: { L: [-2.3, 0.15], Lw: 1, R: [-2.3, -0.15], Rw: 1 } });
    place(bro, x, z + 0.55, Math.PI * 0.0, y + 2.6, 1); bro.pose({ t, blink: autoBlink(t, 2), expr: 'terrified', shake: 1, ...mixPose(gesture('panic', t, 0, 999)) }); };
  shot(S0(16), day, (t) => {
    const u = t - S0(16);
    crowdLine(t, (c, i) => ({ blink: 0, ...exprAt(u, [[0, 'shock'], [0.4 + i * 0.1, i % 2 ? 'scared' : 'nervous']]), ...mixPose(gesture(i % 2 ? 'coverMouth' : 'holdHead', t, S0(16) + 0.3 + i * 0.08, D(16) + 1)) }));
    camLerp(day, t, S0(16), S1(16) + 0.3, V(-3.6, 1.6, -21.5), V(-3.8, 1.5, -20.5), V(-3.8, 1.5, -15), V(-3.8, 1.5, -15));
  });
  shot(S0(17), day, (t) => {
    onPlatform(t); const L = V(-4, 4.6, -48.4); camLerp(day, t, S0(17), S1(17) + 0.3, V(-2.6, 1.0, -40.8), V(-2.9, 1.4, -42.6), L, L, 0.03);
    items(robber, bro);
  });
  // 18. I walked up, looked the robber right in the eyes (walk, then eye-line close)
  shot(S0(18), day, (t) => {
    const u = t - S0(18), k = seg(u, 0, D(18) * 0.6), z = lerp(-40, -45.4, k);
    if (u < D(18) * 0.55) { onPlatform(t); place(hero, -3.9, z, Math.PI); hero.pose({ t, dist: 5.4 * k, gait: 1 - seg(u, D(18) * 0.5, D(18) * 0.6), blink: autoBlink(t, 1), expr: 'determined' });
      shoot(day, V(-3.0, 1.0, z + 3.2), V(-4, 2.6, -47.5), t, 0.03); }
    else { onPlatform(t); place(hero, -3.9, -45.4, Math.PI); hero.pose({ t, blink: 0, expr: 'determined', nod: -0.35 }); close(day, hero, t, MID(18, 0.55), S1(18) + 0.3, 2.4, 1.9, 0.35, 0.15); }
  });
  // 19. and yawned. very. slowly. (the big slow yawn, extreme close)
  shot(S0(19), day, (t) => {
    const u = t - S0(19); onPlatform(t); place(hero, -3.9, -45.4, Math.PI); hero.pose({ t, blink: 0, nod: -0.35 + 0.25 * seg(u, 0.3, D(19)), ...exprAt(u, [[0, 'determined'], [0.4, 'yawn']], 0.6), ...mixPose(gesture('yawnStretch', t, S0(19) + 0.4, D(19))) });
    close(day, hero, t, S0(19), S1(19) + 0.3, 2.2, 1.6, 0.1, 0.15, 0.01);
  });
  // 20. his eyes rolled back, knees bent, dropped like a sack of potatoes (robber close -> collapse; brother drops)
  const dropT = MID(20, 0.6);
  shot(S0(20), day, (t) => {
    const u = t - S0(20), x = -4, z = -48.6, y = 1.5; place(robber, x, z, 0, y);
    robber.pose({ t, blink: 0, ...exprAt(u, [[0, 'smug'], [0.4, 'blank'], [0.9, 'asleep']]), ...(t < dropT ? { sit: 0.35 * seg(t, MID(20, 0.35), dropT), arms: { L: [-2.3 + 1.6 * seg(u, 0.4, 1.2), 0.15], Lw: 1, R: [-2.3 + 1.6 * seg(u, 0.4, 1.2), -0.15], Rw: 1 } } : fallBack(robber, t, dropT)) });
    const fall = clamp((t - (S0(20) + 1.0)) / 0.7); place(bro, x, z + 0.55 + 1.4 * fall, 0, y + 2.6 - (y + 2.6) * fall * fall * 0.75, 1); bro.pose({ t, blink: 0, expr: 'terrified', ...mixPose(gesture('panic', t, 0, 999)) });
    if (t < dropT - 0.15) close(day, robber, t, S0(20), dropT, 2.6, 2.1, -0.2, 0.15, 0.01);
    else { const L = V(-4, 2.0, -47.6); shoot(day, V(-1.4, 2.4, -41.5), L, t, 0.05); }
  });
  // 21. my brother landed safe in my arms
  shot(S0(21), day, (t) => {
    const u = t - S0(21); place(robber, -4, -48.6, 0, 1.5); robber.pose({ t, blink: 0, ...fallBack(robber, t, -10) });
    place(hero, -3.9, -45.6, Math.PI); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'shock'], [0.7, 'happy']]), arms: { L: [-1.5, -0.1], Lw: 1, R: [-1.5, 0.1], Rw: 1 } });
    const hp = headP(hero), cy = lerp(hp.y + 1.2, hp.y - 1.45, seg(u, 0, 0.35)); place(bro, hp.x, hp.z - 0.6, Math.PI, cy, 0.95); bro.pose({ t, sit: 1, blink: autoBlink(t, 2), arms: { L: [-2.0, -0.3], Lw: 1, R: [-2.0, 0.3], Rw: 1 }, ...exprAt(u, [[0, 'terrified'], [0.6, 'crying'], [1.4, 'happy']]) });
    close(day, hero, t, S0(21), S1(21) + 0.3, 3.4, 2.8, 0.3, -0.3);
  });
  // 22. the crowd cheered so loud it echoed for blocks
  shot(S0(22), day, (t) => {
    const u = t - S0(22); crowdLine(t, (c, i) => ({ ...exprAt(u, [[0, 'excited'], [0.6 + i * 0.1, i % 2 ? 'laugh' : 'happy']]), ...mixPose(gesture(i % 2 ? 'cheer' : 'clap', t, S0(22) + i * 0.08, D(22) + 0.5)) }));
    camLerp(day, t, S0(22), S1(22) + 0.3, V(-3.8, 1.0, -24.5), V(-3.6, 1.8, -25.5), V(-3.8, 1.9, -15), V(-3.8, 2.1, -15), 0.03);
  });
  // 23-24. the mayor gives a medal and a really, really long speech (podium; crowd gets sleepy)
  shot(S0(23), day, (t) => {
    const u = t - S0(23); place(mayor, -4, -5.0, 0); mayor.pose({ t, idle: 3, blink: autoBlink(t, 13), talk: 1, ...exprAt(u, [[0, 'proud']]), ...mixPose(gesture('armsOut', t, S0(23) + 0.2, 1.2)) });
    place(hero, -2.2, -4.0, -0.6); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), expr: 'proud' }); const hp = headP(hero); medal.visible = true; medal.position.set(hp.x - 0.12, hp.y - 1.05, hp.z + 0.4); medal.rotation.y = -0.6;
    camLerp(day, t, S0(23), S1(23) + 0.3, V(-1.0, 1.6, 2.2), V(-1.4, 1.5, 1.2), V(-3.0, 1.5, -4.4), V(-3.0, 1.5, -4.4)); items(mayor, hero);
  });
  shot(S0(24), day, (t) => {
    const u = t - S0(24); place(mayor, -4, -5.0, 0); mayor.pose({ t, idle: 3, blink: autoBlink(t, 13), talk: 1, expr: 'proud', ...mixPose(gesture('pointUp', t, S0(24), 0.8), gesture('armsOut', t, S0(24) + 1.1, 1.0)) });
    const P = [[-6.0, 1.0], [-4.6, 1.6], [-3.0, 0.8], [-1.6, 1.8], [-5.2, 3.4], [-2.4, 3.6]];
    CROWD.forEach((c, i) => { place(c, P[i][0], P[i][1], Math.PI + (i - 2.5) * 0.06); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 9), ...exprAt(u, [[0, 'neutral'], [0.5 + i * 0.15, i % 3 ? 'sleepy' : 'blank']]), ...mixPose(gesture('slump', t, S0(24) + 0.6 + i * 0.1, 3)) }); });
    place(hero, -2.2, -4.0, -0.6); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'proud'], [1.0, 'sleepy']]) }); const hp = headP(hero); medal.visible = true; medal.position.set(hp.x - 0.12, hp.y - 1.05, hp.z + 0.4); medal.rotation.y = -0.6;
    camLerp(day, t, S0(24), S1(24) + 0.3, V(-1.2, 4.6, 7.4), V(-1.5, 4.4, 6.4), V(-3.8, 1.6, -4.0), V(-3.8, 1.7, -4.4));
  });
  // 25. halfway through... the mayor yawned (mayor close yawning; then everyone drops)
  const tYm = MID(25, 0.55);
  shot(S0(25), day, (t) => {
    const u = t - S0(25); place(mayor, -4, -5.0, 0); mayor.pose({ t, blink: 0, ...exprAt(t, [[S0(25), 'proud'], [tYm, 'yawn'], [tYm + 1.2, 'asleep']], 0.3), ...(t < tYm + 1.0 ? mixPose(gesture('yawnStretch', t, tYm, 0.8)) : fallBack(mayor, t, tYm + 1.0)) });
    if (t < tYm + 0.9) close(day, mayor, t, S0(25), tYm + 0.9, 3.0, 2.3, 0.0, 0.15, 0.02);
    else { const P = [[-6.0, 1.0], [-4.6, 1.6], [-3.0, 0.8], [-1.6, 1.8], [-5.2, 3.4], [-2.4, 3.6]];
      CROWD.forEach((c, i) => { place(c, P[i][0], P[i][1], Math.PI); c.pose({ t, blink: 0, ...fallBack(c, t, tYm + 0.95 + i * 0.06, { expr: 'shock' }) }); });
      place(hero, -2.2, -4.0, -0.6); hero.pose({ t, blink: 0, ...fallBack(hero, t, tYm + 1.15, { expr: 'shock' }) });
      camLerp(day, t, tYm + 0.9, S1(25) + 0.3, V(-4.4, 2.6, 8.5), V(-4.4, 4.2, 9.5), V(-4, 0.6, -1.5), V(-4, 0.4, -1.5), 0.02); }
  });
  // 26. we all woke up three hours later, on the grass (sunset, overhead, everyone asleep; hero sits up, deadpan)
  shot(S0(26), day, (t) => {
    const u = t - S0(26); day.grade({ tint: '#ffd9b8', sat: 1.08 });
    const P = [[-6.0, 1.0], [-4.6, 1.6], [-3.0, 0.8], [-1.6, 1.8], [-5.2, 3.4], [-2.4, 3.6]];
    CROWD.forEach((c, i) => { place(c, P[i][0], P[i][1], Math.PI); c.pose({ t, blink: 0, ...fallBack(c, t, -10) }); });
    place(mayor, -4, -5.0, 0); mayor.pose({ t, blink: 0, ...fallBack(mayor, t, -10) });
    const up = seg(u, 1.0, 1.8); place(hero, -2.2, -4.0, -0.6); hero.pose({ t, blink: autoBlink(t, 1), ...fallBack(hero, t, -10), lie: 0.98 * (1 - up), sit: 0, ...exprAt(u, [[0, 'asleep'], [1.0, 'sleepy'], [2.2, 'blank']]) });
    if (up > 0) hero.root.position.y = hero.lieY * 0.98 * (1 - up);
    camLerp(day, t, S0(26), DURATION, V(1.6, 6.2, 8.6), V(1.0, 5.0, 6.6), V(-3.2, 0.2, 0.2), V(-2.8, 0.5, -1.2), 0.01);
  });
  SH.sort((a, b) => a[0] - b[0]);

  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); curStage.scene.add(c.root); });
      cup.visible = false; sack.visible = false; medal.visible = false; curItems = []; day.grade({ tint: '#ffffff', sat: 1.03 });
      sleepers = []; SH[i][2](t); sleepers = []; SH[i][2](t);
      if (curStage === day) { town.update(t); const a = t * 0.12; wheelG.rotation.z = a; gondolas.forEach((g, k) => { const b = a + k / 12 * Math.PI * 2; g.position.set(Math.cos(b) * FR, FC + Math.sin(b) * FR, 0); }); }
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      for (const [ch, t0] of sleepers) if (t > t0 && ch.root.visible) zzz(ctx, curStage.camera, ch, t, W, H, 0.9);
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['yawn', 'yawns', 'yawned', 'asleep', 'instantly', 'ice', 'soup', 'worst', 'thirty', 'rule', 'ever', 'slowly', 'one', 'fair', 'mask', 'brother', 'froze', 'drop', 'eyes', 'potatoes', 'safe', 'medal', 'long', 'mayor', 'grass'] });
      if (t > S0(26) + 2.4) drawLogo(ctx, W * 0.5, H * 0.2, W * 0.16 * backOut(clamp((t - S0(26) - 2.4) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
