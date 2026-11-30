// In This Town ep.16 "the hiccups": every hiccup makes you float up, only a scare brings you down. Complete one-part story (Roblox style kit v7).
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, smooth, PAL, poster } from './kit.js';
import { SENT, WORDS, VDUR } from './hiccup_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// hiccup times (shared with sound.py: keep the same formulas there)
export const HIC = {
  hook: [0.9, 2.0, 2.9], gran: [MID(3, 0.5)], belt: [MID(4, 0.55)], me: [MID(5, 0.3), MID(5, 0.75)], gym: [S0(6) + 0.35],
  chug: [MID(10, 0.62), MID(10, 0.72), MID(10, 0.8), MID(10, 0.88), MID(10, 0.95)],
  count: [MID(17, 0.05), MID(17, 0.3), MID(17, 0.55), MID(17, 0.68), MID(17, 0.78), MID(17, 0.86), MID(17, 0.93)], stuck: [MID(21, 0.5)],
};

export function build(gl, W, H, opt = {}) {
  const ind = makeStage(gl, W, H, { ...opt, indoor: true, fov: 40, shadowBox: 12, dof: true });
  const R = ind.renderer;
  const day = makeStage(gl, W, H, { ...opt, renderer: R, fov: 40, shadowBox: 26 });
  const town = buildTown(day.scene, { clear: [-100, 20] });
  const IS = ind.scene, DS = day.scene;
  const light = (x, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, 1); IS.add(p); };
  const sign = (txt, col = '#c0392b', w = 2.2, h = 1.1) => decal(textTex((c, cw, ch) => { c.fillStyle = '#f7f4ea'; c.fillRect(0, 0, cw, ch); c.strokeStyle = col; c.lineWidth = 18; c.strokeRect(9, 9, cw - 18, ch - 18); c.font = `900 ${ch * 0.34}px Nunito`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch / 2); }, 512, 256), w, h);
  // gym (x=0): tall room, hoop on the back wall
  room(IS, { w: 14, d: 11, h: 7, window: 'back', winX: -4, wall: '#d6dce6', floor: '#c48a4a' }); light(0, '#fff6e6', 20);
  IS.add(at(rbox(2.6, 1.6, 0.1, '#f4f4f4', 0.03), 0, 5.6, -5.3)); IS.add(at(decal(logoTex({ bg: null }), 0.9, 0.9), 0, 5.6, -5.22));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.05, 10, 32), new THREE.MeshPhysicalMaterial({ color: '#e8641e', roughness: 0.4 })); rim.rotation.x = Math.PI / 2; rim.position.set(0, 4.85, -4.6); rim.castShadow = true; IS.add(rim);
  IS.add(at(rbox(0.1, 0.1, 0.6, '#c9ccd4', 0.02), 0, 4.85, -5.0));
  // cafeteria (x=40): table, bench, NO SODA poster, BUCKLE UP sign
  room(IS, { w: 14, d: 11, window: 'back', winX: 3.5, wall: '#e8dfc8', floor: '#8f9aa6' }).group.position.x = 40; light(40);
  IS.add(at(rbox(7, 0.14, 1.6, '#d9d2c2', 0.04), 40, 1.0, 0.4)); for (const x of [-3.2, 3.2]) IS.add(at(rbox(0.16, 1.0, 1.2, '#6b6f78', 0.03), 40 + x, 0.5, 0.4));
  IS.add(at(rbox(7, 0.12, 0.8, '#3f6fa8', 0.03), 40, 0.55, -0.85)); for (const x of [-3, 3]) IS.add(at(rbox(0.12, 0.55, 0.6, '#4a4a52', 0.02), 40 + x, 0.27, -0.85));
  const noSoda = textTex((c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d62828'; c.fillRect(w * 0.36, h * 0.18, w * 0.28, h * 0.5); c.fillStyle = '#fff'; c.fillRect(w * 0.36, h * 0.36, w * 0.28, h * 0.08);
    c.strokeStyle = '#c0392b'; c.lineWidth = 26; c.beginPath(); c.arc(w / 2, h * 0.43, w * 0.3, 0, 7); c.stroke(); c.beginPath(); c.moveTo(w * 0.29, h * 0.22); c.lineTo(w * 0.71, h * 0.64); c.stroke();
    c.font = `900 ${h * 0.13}px Nunito`; c.fillStyle = '#1d1d22'; c.textAlign = 'center'; c.fillText('NO SODA', w / 2, h * 0.92); }, 512, 512);
  const P1 = poster(noSoda, 1.8, 2.2); P1.position.set(37.2, 3.0, -5.35); IS.add(P1);
  const s1 = sign('BUCKLE UP!', '#2a6fdb', 2.6, 1.0); s1.position.set(43.5, 3.3, -5.36); IS.add(s1);
  IS.add(at(rbox(1.3, 1.3, 0.04, '#0E1630', 0.02), 40.3, 3.6, -5.38)); IS.add(at(decal(logoTex(), 1.15, 1.15), 40.3, 3.6, -5.35));
  // party room (x=80): cake table, balloons
  room(IS, { w: 14, d: 11, window: 'back', winX: -3, wall: '#f0d6dc', floor: '#9c6a3c' }).group.position.x = 80; light(80, '#ffe6cc', 18);
  IS.add(at(rbox(2.4, 0.14, 1.4, '#f4f1ea', 0.04), 82, 1.0, -2.6)); for (const x of [-1, 1]) IS.add(at(rbox(0.12, 1.0, 1.0, '#a07850', 0.03), 82 + x, 0.5, -2.6));
  IS.add(at(cyl(0.45, 0.45, 0.5, '#ff8fb1'), 82, 1.32, -2.6)); IS.add(at(cyl(0.47, 0.47, 0.08, '#ffffff'), 82, 1.6, -2.6)); for (let k = 0; k < 4; k++) IS.add(at(cyl(0.025, 0.025, 0.25, '#ffd23f', { emissive: '#ffd23f', ei: 0.6 }), 82 - 0.2 + k * 0.13, 1.76, -2.6));
  ['#e63946', '#3a86ff', '#ffb703', '#2a9d8f'].forEach((c, k) => { IS.add(at(ball(0.35, c, { coat: 1, rough: 0.2 }), 76.2 + k * 0.6, 4.2 + (k % 2) * 0.4, -4.6)); IS.add(at(cyl(0.01, 0.01, 2, '#eeeeee', { cast: false }), 76.2 + k * 0.6, 3.1 + (k % 2) * 0.4, -4.6)); });
  IS.add(at(rbox(1.3, 1.3, 0.04, '#0E1630', 0.02), 85.5, 3.2, -5.38)); IS.add(at(decal(logoTex(), 1.15, 1.15), 85.5, 3.2, -5.35));
  const wts = [0, 1].map(() => { const g = new THREE.Group(); g.add(rbox(0.36, 0.26, 0.4, '#2b2b33', 0.06)); g.add(at(decal(textTex((c, w, h) => { c.fillStyle = '#2b2b33'; c.fillRect(0, 0, w, h); c.font = `900 ${h * 0.6}px Nunito`; c.fillStyle = '#ffb703'; c.textAlign = 'center'; c.fillText('10kg', w / 2, h * 0.72); }, 256, 128), 0.34, 0.17), 0, 0, 0.205)); IS.add(g); return g; });

  // ---------- town props: town hall roof is y 9.75 at z -99.5..-108.5; clock face z -100.95 y 14.2 ----------
  const truck = new THREE.Group(); truck.position.set(-5.2, 0, -93.5); DS.add(truck);
  truck.add(at(rbox(2.6, 1.7, 6.0, '#c8102e', 0.15, { coat: 1, rough: 0.25 }), 0, 1.35, 0)); truck.add(at(rbox(2.6, 1.9, 1.9, '#c8102e', 0.2, { coat: 1, rough: 0.25 }), 0, 1.45, 3.7));
  truck.add(at(rbox(2.4, 0.8, 0.1, '#bfe4ff', 0.04, { emissive: '#bfe4ff', ei: 0.4 }), 0, 2.0, 4.66)); truck.add(at(rbox(2.7, 0.18, 6.1, '#f4f4f4', 0.04), 0, 1.0, 0));
  for (const [x, z] of [[-1.25, -2], [1.25, -2], [-1.25, 3.6], [1.25, 3.6]]) truck.add(at(rot(cyl(0.55, 0.55, 0.4, '#1d1f26', { rough: 0.85, coat: 0 }), 0, 0, Math.PI / 2), x, 0.55, z));
  truck.add(at(rbox(0.5, 0.2, 0.3, '#3a86ff', 0.05, { emissive: '#3a86ff', ei: 1 }), -0.5, 2.5, 3.9)); truck.add(at(rbox(0.5, 0.2, 0.3, '#ff2a2a', 0.05, { emissive: '#ff2a2a', ei: 1 }), 0.5, 2.5, 3.9));
  truck.add(at(decal(logoTex({ bg: '#c8102e' }), 1.1, 1.1), 1.31, 1.5, -0.5)); truck.children[truck.children.length - 1].rotation.y = Math.PI / 2;
  const ladder = new THREE.Group(); ladder.position.set(0, 2.25, -2.4); truck.add(ladder); ladder.rotation.x = 1.0;   // rises toward the hall (-z)
  for (const s of [-1, 1]) ladder.add(at(rbox(0.1, 0.1, 7.0, '#d9dce4', 0.02, { metal: 0.5, rough: 0.3 }), s * 0.4, 0, -3.5)); for (let k = 0; k < 14; k++) ladder.add(at(rbox(0.8, 0.06, 0.06, '#d9dce4', 0.01), 0, 0, -0.25 - k * 0.5));
  const shelf = new THREE.Group(); shelf.position.set(1.34, 1.5, 1.4); shelf.rotation.y = Math.PI / 2; truck.add(shelf);
  shelf.add(at(rbox(1.8, 1.3, 0.06, '#e8e8ec', 0.03, { metal: 0.4 }), 0, 0, 0)); shelf.add(at(rbox(1.8, 0.06, 0.4, '#a0a4ac', 0.02), 0, -0.4, 0.2));
  const sodaMesh = () => { const g = new THREE.Group(); g.add(cyl(0.11, 0.11, 0.32, '#d62828', { coat: 1, rough: 0.25 })); g.add(at(cyl(0.112, 0.112, 0.07, '#ffffff', { cast: false }), 0, 0.02, 0)); g.add(at(cyl(0.09, 0.09, 0.02, '#c9ccd4', { metal: 0.7 }), 0, 0.17, 0)); return g; };
  const shelfCan = sodaMesh(); shelfCan.position.set(-0.45, -0.2, 0.2); shelf.add(shelfCan);
  const card = () => { const g = new THREE.Group(); g.add(rbox(0.6, 0.8, 0.02, '#f4f2ea', 0.01)); g.add(at(decal(textTex((c, w, h) => { c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, w, h); c.font = `900 ${h * 0.09}px Nunito`; c.fillStyle = '#1d1d22'; c.textAlign = 'center'; c.fillText('REPORT CARD', w / 2, h * 0.14); c.font = `900 ${h * 0.5}px Nunito`; c.fillStyle = '#d62828'; c.fillText('F', w / 2, h * 0.75); }, 256, 340), 0.56, 0.75), 0, 0, 0.015)); return g; };
  const shelfCard = card(); shelfCard.position.set(0.35, 0.05, 0.05); shelf.add(shelfCard);
  const tramp = new THREE.Group(); tramp.position.set(-2.4, 0, -98.0); DS.add(tramp);
  tramp.add(at(cyl(1.7, 1.7, 0.08, '#1d1f24', { rough: 0.8, coat: 0 }), 0, 0.95, 0)); const tr = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.14, 10, 40), new THREE.MeshPhysicalMaterial({ color: '#d62828', roughness: 0.4 })); tr.rotation.x = Math.PI / 2; tr.position.y = 0.97; tr.castShadow = true; tramp.add(tr);
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; tramp.add(at(cyl(0.06, 0.06, 0.95, '#888c96'), Math.cos(a) * 1.6, 0.47, Math.sin(a) * 1.6)); }
  const stand = new THREE.Group(); stand.position.set(-1.2, 0, -84); DS.add(stand);
  stand.add(at(rbox(3, 1.2, 1.4, '#f4efe4', 0.05), 0, 0.6, 0)); for (const s of [-1, 1]) for (const k of [-1, 1]) stand.add(at(rbox(0.12, 2.8, 0.12, '#f4efe4', 0.03), s * 1.4, 1.4, k * 0.65));
  for (let k = 0; k < 6; k++) stand.add(at(rbox(0.55, 0.14, 1.8, k % 2 ? '#ffffff' : '#2a9d8f', 0.03), -1.38 + k * 0.55, 2.95, 0));
  for (let k = 0; k < 5; k++) { const c = sodaMesh(); c.position.set(-0.9 + k * 0.42, 1.37, 0.35); stand.add(c); }
  const st2 = sign('SNACKS', '#2a9d8f', 1.8, 0.7); st2.position.set(0, 2.5, 0.72); stand.add(st2);
  const can = sodaMesh(); DS.add(can); const can2 = sodaMesh(); IS.add(can2);
  const kite = new THREE.Group(); DS.add(kite); kite.add(rot(rbox(1.2, 1.2, 0.05, '#ffb703', 0.02), 0, 0, Math.PI / 4)); kite.add(at(rot(rbox(0.05, 1.7, 0.06, '#7a4a2a', 0.01), 0, 0, 0), 0, 0, 0.04)); kite.add(at(rot(rbox(1.7, 0.05, 0.06, '#7a4a2a', 0.01), 0, 0, 0), 0, 0, 0.04));
  for (let k = 0; k < 4; k++) kite.add(at(rot(rbox(0.2, 0.12, 0.03, '#e63946', 0.01), 0, 0, 0.6), 0.1 * Math.sin(k), -1.0 - k * 0.35, 0));
  const spider = new THREE.Group(); IS.add(spider); spider.add(ball(0.18, '#18181c')); spider.add(at(ball(0.11, '#18181c'), 0, 0.02, 0.22)); for (let k = 0; k < 8; k++) { const s = k < 4 ? -1 : 1, a = (k % 4 - 1.5) * 0.45; spider.add(rot(at(rbox(0.45, 0.035, 0.035, '#18181c', 0.01), s * 0.3, -0.05, a * 0.4), 0, -s * a, s * 0.5)); }
  const ropeMat = new THREE.MeshStandardMaterial({ color: '#efe7d2', roughness: 0.8 });
  const mkRope = (sc) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), ropeMat); m.castShadow = true; sc.add(m); return m; };
  const rope = mkRope(DS), kstring = mkRope(DS);
  const span = (m, a, b) => { m.visible = true; const d = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.82, skin: PAL.skins[2], hair: '#2b1d14', hair2: '#5a3a22', style: 'blkSwoop', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550', backpack: '#c98a2b' });
  const sis = makeChar({ name: 'sister', height: 0.6, skin: PAL.skins[2], hair: '#2b1d14', style: 'blkBob', shirt: '#ff8fb1', face: 'blkWide', pants: '#3d5a80', lash: true });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[2], hair: '#2b1d14', hair2: '#5a3a22', style: 'blkLong', shirt: '#9b5de5', face: 'blkSoft', pants: '#3a3f55', lash: true });
  const gran = makeChar({ name: 'grandma', skin: PAL.skins[1], hair: '#dcdce2', style: 'blkBob', shirt: '#c45a6a', top: 'jacket', inner: '#ffffff', face: 'blkTired', glasses: true, pants: '#4a4a52', lash: true });
  const teacher = makeChar({ name: 'teacher', skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#3f6fa8', top: 'jacket', face: 'blkSharp', glasses: true, moustache: true, pants: '#2b2b33' });
  const fire = makeChar({ name: 'fireman', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#2b2b33', top: 'jacket', inner: '#ffd23f', hat: 'cap', hatColor: '#c8102e', face: 'blkTired', stubble: true, pants: '#2b2b33' });
  const kid = makeChar({ name: 'kitekid', height: 0.55, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSpikes', shirt: '#ffb703', face: 'blkWide', pants: '#3a86ff' });
  const KIDS = [
    makeChar({ name: 'k1', height: 0.8, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSwoop', shirt: '#e63946', face: 'blkSoft', sash: '#5a5a62' }),
    makeChar({ name: 'k2', height: 0.8, skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#2a9d8f', face: 'blkWide', sash: '#5a5a62' }),
    makeChar({ name: 'k3', height: 0.8, skin: PAL.skins[1], hair: '#7a3d1d', style: 'blkBob', shirt: '#ffb703', face: 'blkSoft', lash: true, sash: '#5a5a62' }),
    makeChar({ name: 'k4', height: 0.8, skin: PAL.skins[4], hair: '#3a2618', style: 'blk', shirt: '#3a86ff', face: 'blkSmug', hat: 'capBack', hatColor: '#e63946', sash: '#5a5a62' }),
  ];
  const CROWD = [
    makeChar({ name: 'c1', skin: PAL.skins[0], hair: '#c9a046', style: 'blkLong', shirt: '#ff8fb1', face: 'blkSoft', lash: true }),
    makeChar({ name: 'c2', skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#2a9d8f', face: 'blkSharp', stubble: true }),
    makeChar({ name: 'c3', skin: PAL.skins[2], hair: '#5a3a22', style: 'blkSwoop', shirt: '#f4f4f4', face: 'blkWide', hat: 'bucket', hatColor: '#ffb703' }),
    makeChar({ name: 'c4', skin: PAL.skins[1], hair: '#7a3d1d', style: 'blkBob', shirt: '#3a86ff', face: 'blk', glasses: true }),
    makeChar({ name: 'c5', skin: PAL.skins[4], hair: '#3a2618', style: 'blkMessy', shirt: '#e63946', face: 'blkSmug', hat: 'beanie', hatColor: '#2a9d8f' }),
  ];
  const ALL = [hero, sis, mom, gran, teacher, fire, kid, ...KIDS, ...CROWD];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.root.scale.setScalar(s); };
  let curStage = ind, curItems = [], pops = [];
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  const headP = (c) => { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; };
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, -0.3, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char ? c : { name: c.name, char: c })); };
  // float height from hiccups: each hiccup = a jolt up by `step`, eased with an overshoot
  const lift = (t, times, step) => times.reduce((y, h) => y + step * backOut(clamp((t - h) / 0.3)), 0);
  const hicJolt = (t, times) => times.reduce((v, h) => Math.max(v, Math.sin(Math.PI * clamp((t - h) / 0.22))), 0);
  const hic = (c, times, t) => { for (const h of times) if (t >= h && t < h + 0.7) pops.push([c, h]); return { hop: 0.06 * hicJolt(t, times), nod: -0.12 * hicJolt(t, times) }; };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const kidsTable = (t, fn) => KIDS.forEach((k, i) => { place(k, 40 - 2.4 + i * 1.6, -0.85, 0, 0.18); k.pose({ t, sit: 1, idle: i + 3, blink: autoBlink(t, i + 20), ...fn(k, i) }); });
  const crowd = (t, fn, z0 = -86) => { const P = [[-6.6, 0], [-5.0, 0.8], [-3.3, -0.2], [-1.7, 0.9], [-0.4, -0.3]]; CROWD.forEach((c, i) => { place(c, P[i][0], z0 + P[i][1], Math.PI + (i - 2) * 0.1); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 9), ...fn(c, i) }); }); };
  const HALL = V(-4, 9.75, -100.2);

  // 0. hook: a man on the street hiccups and floats up, people stare
  shot(0, day, (t) => {
    const P = [[-1.4, 2.6], [2.2, 2.0], [2.6, -1.2], [-1.2, -1.4]];
    CROWD.slice(1, 5).forEach((c, i) => { place(c, P[i][0], P[i][1], Math.atan2(0.6 - P[i][0], 0.6 - P[i][1])); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 9), nod: -0.35 * seg(t, 1.1, 1.8), ...exprAt(t, [[0, 'neutral'], [1.0 + i * 0.15, i % 2 ? 'surprised' : 'shock']]) }); });
    const y = lift(t, HIC.hook, 0.7); place(CROWD[0], 0.6, 0.6, 0.2, y); CROWD[0].pose({ t, idle: 1, blink: autoBlink(t, 3), ...hic(CROWD[0], HIC.hook, t), ...exprAt(t, [[0, 'neutral'], [0.9, 'surprised'], [2.0, 'embarrassed']]), ...mixPose(gesture('armsOut', t, 1.0, 3)) });
    camLerp(day, t, 0, S1(0) + 0.3, V(1.4, 0.8, 9.0), V(1.0, 1.0, 7.6), V(0.5, 1.8, 0.6), V(0.5, 3.2, 0.6), 0.03);
    items({ name: 'c1', char: CROWD[0], air: true }, ...CROWD.slice(1, 5));
  });
  // 1. only a scare brings you down: friend jumps out yelling, floater drops
  shot(S0(1), day, (t) => {
    const u = t - S0(1), tb = MID(1, 0.45), drop = seg(t, tb + 0.15, tb + 0.45);
    place(CROWD[0], 0.6, 0.6, 0.2, lerp(2.1, 0, drop * drop)); CROWD[0].pose({ t, idle: 1, blink: autoBlink(t, 3), ...exprAt(t, [[S0(1), 'embarrassed'], [tb + 0.05, 'terrified'], [tb + 0.8, 'confused']]), ...mixPose(gesture('armsOut', t, S0(1) - 1, tb - S0(1) + 1.2), gesture('flinch', t, tb + 0.05, 0.6)) });
    place(CROWD[3], -1.4, 1.2, 2.2); CROWD[3].pose({ t, idle: 4, blink: autoBlink(t, 12), ...exprAt(t, [[S0(1), 'smug'], [tb, 'furious'], [tb + 0.8, 'laugh']]), talk: seg(t, tb, tb + 0.1) * (1 - seg(t, tb + 0.6, tb + 0.7)), ...mixPose(gesture('jump', t, tb - 0.1, 0.6), gesture('armsOut', t, tb, 0.7)) });
    camLerp(day, t, S0(1), S1(1) + 0.3, V(4.2, 1.9, 8.0), V(3.6, 1.6, 7.0), V(-0.1, 2.6, 0.8), V(-0.1, 1.5, 0.8), 0.04);
    items({ name: 'c1', char: CROWD[0], air: true }, CROWD[3]);
  });
  // 2. soda is banned at school (teacher points at the NO SODA poster)
  shot(S0(2), ind, (t) => {
    const u = t - S0(2); place(teacher, 38.8, -3.4, -0.6); teacher.pose({ t, idle: 2, blink: autoBlink(t, 5), talk: 1, ...exprAt(u, [[0, 'neutral'], [0.4, 'angry']]), ...mixPose(gesture('point', t, S0(2) + 0.1, D(2) + 0.3)) });
    kidsTable(t, (k, i) => ({ expr: i === 1 ? 'sad' : 'neutral', look: -0.4 }));
    camLerp(ind, t, S0(2), S1(2) + 0.3, V(41.5, 2.4, 4.2), V(41.0, 2.5, 3.4), V(38.0, 2.6, -4.2), V(37.6, 2.8, -4.6)); ind.focus(7, 0.0006);
  });
  // 3. grandma wears ankle weights to every birthday party (hiccups, barely lifts, smug)
  shot(S0(3), ind, (t) => {
    const u = t - S0(3); place(gran, 79.4, -1.0, 0.35, 0.06 * hicJolt(t, HIC.gran)); gran.pose({ t, idle: 2, blink: autoBlink(t, 7), ...hic(gran, HIC.gran, t), ...exprAt(t, [[S0(3), 'neutral'], [HIC.gran[0] + 0.3, 'smug']]), ...mixPose(gesture('proud', t, HIC.gran[0] + 0.3, 1.5)) });
    const p = gran.root.position; wts[0].position.set(p.x - 0.2, 0.15, p.z + 0.05); wts[1].position.set(p.x + 0.2, 0.15, p.z + 0.05); wts.forEach((w) => { w.visible = true; w.rotation.y = 0.35; });
    if (u < D(3) * 0.4) camLerp(ind, t, S0(3), S0(3) + D(3) * 0.4, V(80.2, 0.75, 2.2), V(80.0, 0.7, 1.9), V(79.4, 0.0, -1.0), V(79.4, 0.05, -1.0), 0.02);
    else close(ind, gran, t, S0(3) + D(3) * 0.4, S1(3) + 0.3, 3.2, 2.6, 0.35, 0.1);
    ind.focus(u < D(3) * 0.4 ? 3 : 2.8, 0.0012);
  });
  // 4. seatbelts in the cafeteria are not a joke (one kid hiccups, the belt holds him)
  shot(S0(4), ind, (t) => {
    kidsTable(t, (k, i) => i === 2 ? { ...hic(k, HIC.belt, t), hop: 0.18 * hicJolt(t, HIC.belt), ...exprAt(t, [[S0(4), 'neutral'], [HIC.belt[0], 'surprised'], [HIC.belt[0] + 0.6, 'happy']]) } : { expr: i % 2 ? 'neutral' : 'smile', look: i < 2 ? 0.3 : -0.3 });
    camLerp(ind, t, S0(4), S1(4) + 0.3, V(39.4, 2.1, 4.8), V(39.7, 2.0, 4.2), V(40.0, 1.5, -0.8), V(40.2, 1.5, -0.8)); ind.focus(4.8, 0.0008);
  });
  // 5. me? I get the hiccups all the time (hero close on the sidewalk, hiccup jolts)
  shot(S0(5), day, (t) => {
    const u = t - S0(5); place(hero, 1.8, 4, 0.2, lift(t, HIC.me, 0.12)); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...hic(hero, HIC.me, t), ...exprAt(u, [[0, 'neutral'], [HIC.me[0] - S0(5), 'surprised'], [HIC.me[1] - S0(5) + 0.2, 'embarrassed']]), ...mixPose(gesture('shrug', t, S0(5) + 0.1, 0.8)) });
    close(day, hero, t, S0(5), S1(5) + 0.3, 3.4, 2.7, 0.25, 0.1);
  });
  // 6. stuck on the basketball hoop for an hour (gym; hero hangs from the rim, kids laugh below)
  shot(S0(6), ind, (t) => {
    const u = t - S0(6), y = lerp(0, 2.62, backOut(clamp((t - HIC.gym[0]) / 0.9)));
    place(hero, 0, -4.15, 0, y); hero.pose({ t, blink: autoBlink(t, 1), ...hic(hero, HIC.gym, t), ...exprAt(u, [[0, 'surprised'], [1.2, 'embarrassed'], [D(6) - 0.8, 'sleepy']]), arms: { L: [-2.85, -0.05], Lw: seg(u, 0.3, 0.9), R: [-2.85, 0.05], Rw: seg(u, 0.3, 0.9) } });
    KIDS.forEach((k, i) => { place(k, -3.6 + i * 2.4, -1.6 + (i % 2) * 0.6, Math.PI + (i - 1.5) * 0.2); k.pose({ t, idle: i + 3, blink: autoBlink(t, i + 20), nod: -0.4, ...exprAt(u, [[0, 'surprised'], [0.8 + i * 0.15, 'laugh']]), ...mixPose(gesture(i % 2 ? 'pointUp' : 'clap', t, S0(6) + 0.9 + i * 0.1, D(6))) }); });
    camLerp(ind, t, S0(6), S1(6) + 0.3, V(1.8, 2.9, 2.6), V(1.3, 3.2, 1.4), V(0, 3.5, -3.8), V(0, 3.9, -4.0), 0.02); ind.focus(5.5, 0.0005);
    items({ name: 'hero', char: hero, air: true }, ...KIDS);
  });
  // 7. my little sister scared me down with a rubber spider
  shot(S0(7), ind, (t) => {
    const u = t - S0(7), ts = MID(7, 0.6), drop = seg(t, ts + 0.1, ts + 0.45);
    place(hero, 0, -4.15, 0, lerp(2.62, 0, drop * drop)); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(7), 'sleepy'], [ts, 'terrified'], [ts + 0.9, 'angry']]), arms: { L: [-2.85, -0.05], Lw: 1 - drop, R: [-2.85, 0.05], Rw: 1 - drop } });
    place(sis, 0.9, -2.6, -0.4); sis.pose({ t, idle: 2, blink: autoBlink(t, 2), ...exprAt(t, [[S0(7), 'smug'], [ts + 0.5, 'laugh']]), arms: { R: [-2.6, -0.1], Rw: seg(u, 0.1, 0.5) } });
    const hp = headP(sis); spider.visible = true; spider.scale.setScalar(0.6); spider.position.set(hp.x - 0.3, hp.y + 0.7, hp.z + 0.1); spider.rotation.set(0.3, 0.4 + 0.2 * Math.sin(t * 9), 0);
    if (t < ts) camLerp(ind, t, S0(7), ts, V(3.4, 2.4, 1.6), V(3.0, 2.4, 1.0), V(0.4, 2.0, -3.2), V(0.3, 2.4, -3.5), 0.03);
    else camLerp(ind, t, ts, S1(7) + 0.3, V(2.4, 2.0, 1.2), V(2.2, 1.8, 0.8), V(0.3, 1.6, -3.6), V(0.3, 1.1, -3.6), 0.05);
    ind.focus(4, 0.0008); items({ name: 'hero', char: hero, air: true }, sis);
  });
  // 8. mom tied a rope to my backpack, like a balloon (walking down the street, hero floating on a leash)
  shot(S0(8), day, (t) => {
    const u = t - S0(8), z = 6 - 1.4 * u;
    place(mom, 1.4, z, Math.PI); mom.pose({ t, dist: 1.4 * u, gait: 1, blink: autoBlink(t, 4), expr: 'determined', arms: { R: [-1.0, -0.1], Rw: 1 } });
    const bob = 0.15 * Math.sin(t * 2.1); place(hero, 2.6, z + 0.9, Math.PI + 0.3 * Math.sin(t * 0.9), 2.4 + bob); hero.pose({ t, blink: autoBlink(t, 1), sway: 0.08 * Math.sin(t * 1.3), ...exprAt(u, [[0, 'sad'], [1.6, 'embarrassed']]), arms: { L: [-0.3, 0.4], Lw: 1, R: [-0.3, -0.4], Rw: 1 } });
    const a = V(1.4 - 0.62, 1.25, z + 0.35), hp = headP(hero), b = V(hp.x, hp.y - 1.0, hp.z + 0.35); span(rope, a, b);
    camLerp(day, t, S0(8), S1(8) + 0.3, V(-3.4, 2.0, z + 12.0), V(-3.0, 2.2, z + 10.5), V(2.0, 2.4, z), V(2.0, 2.6, z), 0.03);
    items(mom, { name: 'hero', char: hero, air: true });
  });
  // 9. but I knew something nobody else knew (hero close, smug)
  shot(S0(9), day, (t) => {
    const u = t - S0(9); place(hero, 1.8, -6, -0.3); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'suspicious'], [0.9, 'smug']]), ...mixPose(gesture('think', t, S0(9) + 0.1, D(9) + 0.2)) });
    close(day, hero, t, S0(9), S1(9) + 0.3, 2.9, 2.3, -0.3, 0.12);
  });
  // 10. drink a whole soda fast -> thirty hiccups in a row (backyard test: chug, then jolts up)
  shot(S0(10), day, (t) => {
    const u = t - S0(10), tc = MID(10, 0.15), te = MID(10, 0.55), y = lift(t, HIC.chug, 0.55);
    place(hero, 1.8, -6, -0.3, y); const drink = seg(t, tc, tc + 0.3) * (1 - seg(t, te, te + 0.3));
    hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...hic(hero, HIC.chug, t), nod: -0.5 * drink, ...exprAt(t, [[S0(10), 'determined'], [tc + 0.2, 'happy'], [HIC.chug[0], 'surprised'], [HIC.chug[3], 'excited']]), arms: { R: [-2.4, 0.35], Rw: drink } });
    const hp = headP(hero), yaw = -0.3; can.visible = drink > 0.05; can.position.set(hp.x + Math.sin(yaw) * 0.5 - 0.05, hp.y - 0.22, hp.z + Math.cos(yaw) * 0.5); can.rotation.set(-1.9 * drink, 0, 0.2);
    if (t < te) close(day, hero, t, S0(10), te, 3.4, 2.9, -0.2, 0.0);
    else camLerp(day, t, te, S1(10) + 0.3, V(-0.8, 0.9, 1.0), V(-1.0, 1.2, 0.6), V(1.8, 2.0, -6), V(1.8, 3.6, -6), 0.03);
    items({ name: 'hero', char: hero, air: true });
  });
  // 11. then came the windy day (crane over the street, kites in the sky, town hall at the end)
  shot(S0(11), day, (t) => {
    crowd(t, (c, i) => ({ sway: 0.06 * Math.sin(t * 3 + i), ...exprAt(t, [[0, 'neutral']]), nod: -0.2 }), -84);
    kite.visible = true; kite.position.set(-3.2 + 0.6 * Math.sin(t * 1.3), 7 + 0.5 * Math.sin(t * 2.1), -90); kite.rotation.set(0.2, 0.3, 0.3 * Math.sin(t * 2.5));
    camLerp(day, t, S0(11), S1(11) + 0.3, V(-1.0, 2.5, -68), V(-1.6, 5.0, -72), V(-4, 4.0, -100), V(-4, 7.5, -100), 0.02);
  });
  // 12. a kid's kite pulled him all the way up onto the roof of the town hall
  shot(S0(12), day, (t) => {
    const u = t - S0(12), k = seg(u, 0.2, D(12) - 0.3), x = lerp(-2.2, -3.4, k), z = lerp(-94, -100.2, k), y = lerp(0, 9.75, k) + 0.4 * Math.sin(Math.PI * k);
    place(kid, x, z, Math.PI, y); kid.pose({ t, blink: autoBlink(t, 6), ...exprAt(u, [[0, 'happy'], [0.6, 'shock'], [1.6, 'terrified']]), ...(k < 1 ? { arms: { L: [-2.9, -0.05], Lw: 1, R: [-2.9, 0.05], Rw: 1 }, shake: 0.5 } : mixPose(gesture('panic', t, 0, 999))) });
    const hp = headP(kid); kite.visible = true; kite.position.set(hp.x + 0.4 * Math.sin(t * 2), hp.y + 3.0, hp.z - 1.0); kite.rotation.set(0.3, 0, 0.3 * Math.sin(t * 2.5)); span(kstring, V(hp.x, hp.y + 0.55, hp.z), kite.position.clone());
    camLerp(day, t, S0(12), S1(12) + 0.3, V(2.4, 2.0, -82), V(2.2, 5.0, -84.5), V(-3, 4, -97), V(-3.4, 9.5, -100), 0.03);
    items({ name: 'kitekid', char: kid, air: true });
  });
  const kidOnRoof = (t) => { place(kid, -3.4, -100.2, 0.1, 9.75); kid.pose({ t, blink: autoBlink(t, 6), expr: 'terrified', ...mixPose(gesture('panic', t, 0, 999)) }); const hp = headP(kid); kite.visible = true; kite.position.set(hp.x + 1.4 + 0.3 * Math.sin(t * 2), hp.y + 2.4, hp.z - 1.5); kite.rotation.set(0.3, 0, 0.3 * Math.sin(t * 2.5)); span(kstring, V(hp.x + 0.25, hp.y - 0.3, hp.z + 0.1), kite.position.clone()); };
  // 13. the fire truck ladder was too short
  shot(S0(13), day, (t) => {
    const u = t - S0(13); ladder.rotation.x = lerp(0.5, 1.0, seg(u, 0, 1.0)); kidOnRoof(t);
    place(fire, -1.8, -91.0, 0.9); fire.pose({ t, idle: 2, blink: autoBlink(t, 8), ...exprAt(u, [[0, 'determined'], [1.0, 'worried']]), nod: -0.45, ...mixPose(gesture('shrug', t, S0(13) + 1.0, 1.2)) });
    camLerp(day, t, S0(13), S1(13) + 0.3, V(5.0, 1.4, -86.0), V(4.4, 2.0, -86.8), V(-3.2, 4.2, -95.5), V(-3.6, 6.6, -98.0), 0.03);
    items(fire);
  });
  // 14. everyone screaming, nobody could reach him
  shot(S0(14), day, (t) => {
    const u = t - S0(14); crowd(t, (c, i) => ({ blink: 0, nod: -0.35, ...exprAt(u, [[0, 'shock'], [0.3 + i * 0.1, i % 2 ? 'terrified' : 'scared']]), ...mixPose(gesture(i % 2 ? 'holdHead' : 'panic', t, S0(14) + i * 0.08, D(14) + 1)) }), -84.5);
    camLerp(day, t, S0(14), S1(14) + 0.3, V(-3.0, 1.7, -92.0), V(-3.2, 1.6, -91.2), V(-3.4, 1.6, -84.5), V(-3.4, 1.6, -84.5), 0.05);
  });
  // 15. so I grabbed a soda from the snack stand
  shot(S0(15), day, (t) => {
    const u = t - S0(15), k = seg(u, 0, D(15) * 0.55); place(hero, lerp(1.6, -0.4, k), -82.4, -Math.PI / 2 - 0.4 * k); hero.pose({ t, dist: 1.6 * k, gait: 1 - seg(u, D(15) * 0.45, D(15) * 0.55), blink: autoBlink(t, 1), expr: 'determined', arms: { R: [-1.4 + 0.9 * seg(u, D(15) * 0.6, D(15) * 0.85), -0.1], Rw: seg(u, D(15) * 0.4, D(15) * 0.6) } });
    if (u > D(15) * 0.6) { const hp = headP(hero); can.visible = true; can.position.set(hp.x - 0.15, hp.y - 1.0 + 0.2 * seg(u, D(15) * 0.6, D(15) * 0.85), hp.z - 0.5); can.rotation.set(0, 0, 0); stand.children[stand.children.length - 2].visible = false; }
    camLerp(day, t, S0(15), S1(15) + 0.3, V(-3.6, 1.5, -79.6), V(-3.2, 1.5, -79.9), V(0.0, 1.3, -82.6), V(-0.4, 1.4, -82.8), 0.03);
  });
  // 16. and chugged the whole thing (extreme close, can tipped up)
  shot(S0(16), day, (t) => {
    const u = t - S0(16), drink = seg(u, 0, 0.3); place(hero, -0.6, -82.4, 2.4); hero.pose({ t, blink: 0, nod: -0.55 * drink, expr: u < D(16) * 0.8 ? 'determined' : 'surprised', arms: { R: [-2.4, 0.35], Rw: drink } });
    const hp = headP(hero), yaw = 2.4; can.visible = true; can.position.set(hp.x + Math.sin(yaw) * 0.5, hp.y - 0.22 + 0.04 * Math.sin(u * 14), hp.z + Math.cos(yaw) * 0.5); can.rotation.set(0, yaw, 0); can.rotateX(-2.0 * drink);
    stand.children[stand.children.length - 2].visible = false;
    close(day, hero, t, S0(16), S1(16) + 0.3, 2.6, 2.0, 0.25, 0.05, 0.015);
  });
  // 17. one hiccup. two. ten. thirty. (low angle, rising in jolts)
  shot(S0(17), day, (t) => {
    const u = t - S0(17), y = lift(t, HIC.count, 0.42); place(hero, -0.6, -82.4, Math.PI * 0.75, y); hero.pose({ t, blink: autoBlink(t, 1), ...hic(hero, HIC.count, t), ...exprAt(u, [[0, 'surprised'], [0.8, 'determined'], [D(17) - 0.5, 'excited']]), ...mixPose(gesture('armsOut', t, S0(17) + 0.3, D(17))) });
    shoot(day, V(1.6, 0.5, -77.6), V(-0.6, 1.2 + y * 0.9, -82.4), t, 0.04); items({ name: 'hero', char: hero, air: true });
  });
  // 18. floated past the houses, past the trees, all the way up to the clock (crane rises with him)
  shot(S0(18), day, (t) => {
    const u = t - S0(18), k = seg(u, 0, D(18) + 0.2), y = lerp(3.0, 9.5, k), z = lerp(-82.4, -97.6, k), x = lerp(-0.6, -3.2, k);
    place(hero, x, z, Math.PI + 0.1 * Math.sin(t), y); hero.pose({ t, blink: autoBlink(t, 1), sway: 0.05 * Math.sin(t * 2), ...exprAt(u, [[0, 'excited'], [D(18) * 0.6, 'determined']]), ...mixPose(gesture('armsOut', t, S0(18) - 1, D(18) + 2)) });
    kidOnRoof(t);
    shoot(day, V(x + 3.4, y + 1.2, z + 7.0), V(x - 0.3, y + 1.3, z - 3), t, 0.03); items({ name: 'hero', char: hero, air: true });
  });
  const heroHug = (t, y, ex) => { place(hero, -3.4, -99.3, Math.PI, y); hero.pose({ t, blink: autoBlink(t, 1), ...ex, arms: { L: [-1.5, -0.1], Lw: 1, R: [-1.5, 0.1], Rw: 1 } }); const hp = headP(hero); place(kid, hp.x, hp.z - 0.55, Math.PI, hp.y - 1.45, 0.95); kid.pose({ t, sit: 1, blink: autoBlink(t, 6), arms: { L: [-2.0, -0.3], Lw: 1, R: [-2.0, 0.3], Rw: 1 }, ...(ex.kexpr ?? { expr: 'scared' }) }); };
  // 19. I grabbed the kid and held on tight
  shot(S0(19), day, (t) => {
    const u = t - S0(19); if (u < 0.6) { kidOnRoof(t); place(hero, -3.4, -99.3, Math.PI, 9.6); hero.pose({ t, blink: autoBlink(t, 1), expr: 'determined', arms: { L: [-1.6, -0.1], Lw: 1, R: [-1.6, 0.1], Rw: 1 } }); }
    else { heroHug(t, 9.6 + 0.08 * Math.sin(t * 2), { ...exprAt(u, [[0.6, 'determined'], [1.2, 'happy']]), kexpr: exprAt(u, [[0.6, 'crying'], [1.4, 'happy']]) }); kite.visible = false; kstring.visible = false; }
    { const L = close(day, hero, t, S0(19), S1(19) + 0.3, 3.8, 3.2, 0.5, 0.2, 0.03); day.camera.lookAt(L.clone().add(V(0, -0.5, 0))); } items({ name: 'hero', char: hero, air: true }, { name: 'kitekid', char: kid, air: true });
  });
  // 20. but there was one problem (close, worried)
  shot(S0(20), day, (t) => { heroHug(t, 9.6 + 0.08 * Math.sin(t * 2), { ...exprAt(t - S0(20), [[0, 'happy'], [0.4, 'worried']]), kexpr: { expr: 'neutral' } }); close(day, hero, t, S0(20), S1(20) + 0.3, 2.8, 2.4, -0.3, 0.1); });
  // 21. now I couldn't get down (wide from the street: two tiny figures at the clock, one more hiccup lifts them higher)
  shot(S0(21), day, (t) => {
    const y = 9.6 + lift(t, HIC.stuck, 1.0); heroHug(t, y, { ...hic(hero, HIC.stuck, t), ...exprAt(t, [[S0(21), 'worried'], [HIC.stuck[0], 'scared']]), kexpr: { expr: 'worried' } });
    crowd(t, (c, i) => ({ nod: -0.5, expr: i % 2 ? 'worried' : 'shock' }), -84.5);
    camLerp(day, t, S0(21), S1(21) + 0.3, V(1.6, 0.7, -88.5), V(1.2, 0.9, -89.5), V(-3.6, 8.6, -99), V(-3.6, 9.6, -99), 0.03);
  });
  // 22. tried to get scared: spiders, ghosts, math tests. nothing worked (close, faces, deadpan)
  shot(S0(22), day, (t) => {
    const u = t - S0(22), a = MID(22, 0.3), b = MID(22, 0.48), c = MID(22, 0.66), d = MID(22, 0.85);
    heroHug(t, 10.6 + 0.08 * Math.sin(t * 2), { ...exprAt(t, [[S0(22), 'determined'], [a, 'scared'], [b, 'terrified'], [c, 'shock'], [d, 'blank']], 0.12), shake: (t > a && t < d) ? 0.4 : 0, kexpr: { expr: 'confused' } });
    close(day, hero, t, S0(22), S1(22) + 0.3, 2.6, 2.2, 0.15, 0.1, 0.02);
  });
  // 23. my sister yelled up from the street (low angle, hands round her mouth)
  shot(S0(23), day, (t) => {
    const u = t - S0(23); place(sis, 1.0, -95.0, Math.PI - 0.3); sis.pose({ t, idle: 2, blink: autoBlink(t, 2), nod: -0.5, talk: seg(u, 0.3, 0.4), ...exprAt(u, [[0, 'neutral'], [0.6, 'smug']]), ...mixPose(gesture('pointUp', t, S0(23) + 0.3, D(23) + 1.5)) });
    camLerp(day, t, S0(23), S1(23) + 0.3, V(2.9, 0.3, -99.2), V(2.7, 0.3, -98.8), V(1.0, 0.95, -95), V(1.0, 1.0, -95), 0.03); items(sis);
  });
  // 24. "Mom just found your report card!" (hero's face goes white)
  shot(S0(24), day, (t) => {
    const u = t - S0(24); heroHug(t, 10.6, { blink: 0, ...exprAt(u, [[0, 'confused'], [D(24) * 0.6, 'terrified']], 0.1), shake: seg(u, D(24) * 0.6, D(24) * 0.7), kexpr: { expr: 'shock' } });
    close(day, hero, t, S0(24), S1(24) + 0.3, 2.4, 1.8, 0.0, 0.1, 0.01);
  });
  // 25. we dropped like rocks, right onto the firemen's trampoline (fall + bounce)
  shot(S0(25), day, (t) => {
    const u = t - S0(25), k = clamp(u / 0.8), y0 = 10.6, y1 = 1.0, bounce = u > 0.8 ? 1.1 * Math.abs(Math.sin(Math.PI * clamp((u - 0.8) / 0.6))) * Math.exp(-(u - 0.8) * 1.5) : 0;
    const y = u < 0.8 ? lerp(y0, y1, k * k) : y1 + bounce;
    place(hero, -2.4, -98.0, Math.PI, y); hero.pose({ t, blink: 0, expr: u < 1.4 ? 'terrified' : 'blank', arms: { L: [-1.5, -0.1], Lw: 1, R: [-1.5, 0.1], Rw: 1 } }); const hp = headP(hero); place(kid, hp.x, hp.z - 0.55, Math.PI, hp.y - 1.45, 0.95); kid.pose({ t, sit: 1, blink: 0, expr: u < 1.4 ? 'terrified' : 'excited', arms: { L: [-2.0, -0.3], Lw: 1, R: [-2.0, 0.3], Rw: 1 } });
    place(fire, 0.4, -96.6, -1.2); fire.pose({ t, idle: 2, blink: autoBlink(t, 8), ...exprAt(u, [[0, 'shock'], [1.4, 'happy']]), ...mixPose(gesture('cheer', t, S0(25) + 1.4, 2)) });
    camLerp(day, t, S0(25), S1(25) + 0.3, V(2.8, 3.0, -87.5), V(2.4, 2.0, -88.8), V(-2.4, 6.0, -98), V(-2.4, 1.8, -98), 0.04);
  });
  // 26. now the fire truck carries two things: a soda, and my report card (shelf on the truck; hero, embarrassed)
  shot(S0(26), day, (t) => {
    const u = t - S0(26); place(hero, 0.0, -93.0, -0.9); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'neutral'], [D(26) * 0.55, 'embarrassed']]), ...mixPose(gesture('facepalm', t, MID(26, 0.6), 2.5)) });
    place(fire, 1.2, -94.0, -1.2); fire.pose({ t, idle: 2, blink: autoBlink(t, 8), expr: 'proud', ...mixPose(gesture('point', t, S0(26) + 0.3, D(26))) });
    if (u < D(26) * 0.55) camLerp(day, t, S0(26), MID(26, 0.55), V(-1.2, 1.7, -91.5), V(-1.3, 1.6, -92.2), V(-3.86, 1.5, -92.1), V(-3.86, 1.4, -92.1), 0.02);
    else camLerp(day, t, MID(26, 0.55), DURATION, V(3.6, 1.8, -88.4), V(3.2, 1.7, -89.0), V(0.2, 1.4, -93.2), V(0.0, 1.4, -93.2), 0.02);
    items(hero, fire);
  });
  SH.sort((a, b) => a[0] - b[0]);

  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); curStage.scene.add(c.root); });
      for (const m of [can, can2, kite, spider, rope, kstring, ...wts]) m.visible = false; stand.children[stand.children.length - 2].visible = true;
      curItems = []; ladder.rotation.x = 1.0;
      pops = []; SH[i][2](t); pops = []; SH[i][2](t);
      if (curStage === day) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      for (const [ch, h] of pops) { if (!ch.root.visible) continue; const p = headP(ch); p.y += 0.5; p.project(curStage.camera); if (p.z > 1 || Math.abs(p.x) > 1.1 || Math.abs(p.y) > 1.1) continue;
        const x = (p.x + 1) / 2 * W + W * 0.06, y = (1 - p.y) / 2 * H - H * 0.02 - (t - h) * H * 0.05, k = backOut(clamp((t - h) / 0.15)), a = 1 - seg(t, h + 0.45, h + 0.7);
        ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(-0.15); ctx.scale(k, k); ctx.font = `900 ${W * 0.06}px Nunito`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = W * 0.012; ctx.strokeStyle = '#0b0b0f'; ctx.strokeText('hic!', 0, 0); ctx.fillStyle = '#ffffff'; ctx.fillText('hic!', 0, 0); ctx.restore(); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['hiccup', 'hiccups', 'float', 'floated', 'scared', 'soda', 'banned', 'weights', 'seatbelts', 'hoop', 'spider', 'balloon', 'thirty', 'windy', 'kite', 'roof', 'short', 'chugged', 'two', 'ten', 'clock', 'tight', 'problem', 'down', 'nothing', 'report', 'card', 'rocks', 'trampoline'] });
      if (t > S0(26) + D(26) * 0.8) drawLogo(ctx, W * 0.5, H * 0.2, W * 0.16 * backOut(clamp((t - S0(26) - D(26) * 0.8) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
