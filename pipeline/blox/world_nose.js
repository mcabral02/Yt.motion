// World #45 of Curio's Catalogue: "when someone lies to you, their nose glows red" (Christmas). Dad says "no presents this year";
// the hero's yes/no game finds out the present is Mom coming home and covers his own first lie with a tree ornament. Kit v7 (template: itt_xmas.js).
import { THREE, mat, tex, makeStage, makeChar, buildTown, room, tree, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './nose_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments shared with sound.py (same formulas there)
export const BEATS = { lock: MID(0, 0.75) };

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30, dof: true });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  day.expo = 1.05; ind.expo = 1.05;
  const town = buildTown(day.scene, { clear: [-60, 45] });
  const DS = day.scene, IS = ind.scene, HX = 1.9;
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); };
  const shade = (hex, f) => '#' + new THREE.Color(hex).multiplyScalar(f).getHexString();
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };

  // ---------- winter ----------
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 110, 110) }).color.set('#e8eef6'); // snow on every lawn
  // ---------- props ----------
  const xtree = (s = 1) => { const g = new THREE.Group(); g.add(at(cyl(0.14, 0.16, 0.6, '#6b4a2f'), 0, 0.3, 0));
    [[1.15, 1.3, 0.95], [0.9, 1.1, 1.65], [0.62, 0.9, 2.3]].forEach(([r, h, y]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), mat('#2f7d38', { rough: 0.7 })); m.castShadow = true; m.position.y = y; g.add(m); });
    ['#e63946', '#FFB547', '#4FD6E8', '#f4f4f4', '#e63946', '#FFB547', '#4FD6E8', '#9b5de5'].forEach((c, k) => { const a = k * 2.3, y = 0.9 + (k % 4) * 0.42, r = 1.0 - (k % 4) * 0.2; g.add(at(ball(0.09, c, { coat: 1, rough: 0.2, emissive: c, ei: 0.25 }), Math.sin(a) * r, y, Math.cos(a) * r)); });
    g.add(at(ball(0.16, '#FFB547', { emissive: '#FFB547', ei: 1.4 }), 0, 2.85, 0)); g.scale.setScalar(s); return g; };
  const box = (c, rc, w = 0.6, h = 0.45, d = 0.45) => { const g = new THREE.Group(); g.add(at(rbox(w, h, d, c, 0.04), 0, h / 2, 0)); g.add(at(rbox(w + 0.02, h + 0.02, 0.1, rc, 0.02), 0, h / 2, 0)); g.add(at(rbox(0.1, h + 0.02, d + 0.02, rc, 0.02), 0, h / 2, 0)); return g; };
  const bike = () => { const g = new THREE.Group(), red = '#e63946', dk = '#22252e';
    for (const z of [-0.62, 0.62]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.06, 8, 24), mat(dk, { rough: 0.8 })); w.rotation.y = Math.PI / 2; w.position.set(0, 0.42, z); w.castShadow = true; g.add(w); g.add(rot(at(cyl(0.05, 0.05, 0.1, '#c9ccd4'), 0, 0.42, z), 0, 0, Math.PI / 2)); }
    g.add(rot(at(rbox(0.09, 0.09, 1.0, red, 0.03), 0, 0.74, 0.02), 0.3, 0, 0)); g.add(rot(at(rbox(0.09, 0.6, 0.09, red, 0.03), 0, 0.68, -0.2), -0.25, 0, 0)); g.add(rot(at(rbox(0.09, 0.55, 0.09, red, 0.03), 0, 0.7, 0.55), 0.35, 0, 0));
    g.add(at(rbox(0.22, 0.07, 0.34, dk, 0.03), 0, 1.0, -0.28)); g.add(at(rbox(0.7, 0.06, 0.06, dk, 0.02), 0, 1.02, 0.66));
    g.add(at(ball(0.13, '#FFB547'), 0, 1.12, 0.66)); g.add(rot(at(rbox(0.32, 0.12, 0.05, '#FFB547', 0.02), 0, 1.14, 0.66), 0, 0, 0.5)); return g; };
  const bikeG = bike(); IS.add(bikeG);
  const gift = box('#9b5de5', '#FFB547'); gift.children.forEach((m) => { m.position.y -= 0.22; }); IS.add(gift);
  // ---------- indoor: living room + dinner table (x=0) and the garage (x=40) ----------
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.8, wall: '#f2e6c9', floor: '#8a5a33' }); light(IS, 0); light(IS, -3, -2, '#ffd9a8', 10);
  const TR = xtree(1.1); TR.position.set(-4.4, 0, -3.6); IS.add(TR);
  [['#3a86ff', '#FFB547', -3.6, -2.6], ['#9b5de5', '#f4f4f4', -4.9, -2.5], ['#2a9d8f', '#e63946', -4.2, -2.0]].forEach(([c, r, x, z]) => { const b = box(c, r); b.position.set(x, 0, z); b.rotation.y = x; IS.add(b); });
  const KT = V(0.4, 0, -0.4); IS.add(at(rbox(4.0, 0.14, 1.6, '#7a4a2a', 0.04), KT.x, 1.0, KT.z)); for (const [x, z] of [[-1.8, -0.6], [1.8, -0.6], [-1.8, 0.6], [1.8, 0.6]]) IS.add(at(rbox(0.14, 1.0, 0.14, '#5a3a22', 0.03), KT.x + x, 0.5, KT.z + z));
  for (const x of [-1.0, 1.0]) for (const z of [-0.5, 0.5]) IS.add(at(cyl(0.28, 0.24, 0.05, '#f4f4f4'), KT.x + x, 1.1, KT.z + z));
  IS.add(at(cyl(0.45, 0.4, 0.1, '#f4f4f4'), KT.x, 1.12, KT.z)); IS.add(at(ball(0.32, '#c9792f', { rough: 0.5 }), KT.x, 1.3, KT.z)); // the roast
  for (const x of [-0.55, 0.55]) { IS.add(at(cyl(0.04, 0.04, 0.4, '#f4f1ea'), KT.x + x, 1.27, KT.z)); IS.add(at(ball(0.05, '#FFB547', { emissive: '#FFB547', ei: 1.6 }), KT.x + x, 1.5, KT.z)); }
  logoOn(IS, 4.6, 3.1, -4.88, 1.0);
  { const s = sign('MERRY CHRISTMAS', '#b23a2f', '#ffffff', 3.6, 0.6, 0.55); s.position.set(-1.2, 4.0, -4.88); IS.add(s); }
  room(IS, { w: 12, d: 10, window: 'left', wall: '#b9bdc8', floor: '#8b8f99' }).group.position.x = 40; light(IS, 40);
  IS.add(at(rbox(4, 0.12, 1.2, '#7a5232', 0.03), 42.6, 2.2, -4.3)); for (const x of [41.2, 42.2, 43.4]) IS.add(at(rbox(0.6, 0.5, 0.6, '#c9a046', 0.03), x, 2.52, -4.3));
  { const s = sign('GARAGE', '#3a3d44', '#ffffff', 2.4, 0.55, 0.6); s.position.set(38.2, 3.9, -4.88); IS.add(s); } logoOn(IS, 36.6, 2.4, -4.86, 0.8);
  // street: a wreath sign and a lamp-post banner come with the town (logo on every lamp)
  const wreath = new THREE.Group(); { const w = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.16, 8, 20), mat('#2f7d38', { rough: 0.7 })); wreath.add(w); wreath.add(at(ball(0.13, '#e63946'), 0, -0.48, 0.1)); } DS.add(wreath);

  // ---------- cast (same hero as the thoughts episodes) ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#1f2f55', top: 'jacket', inner: '#e8e4da', sash: '#FFB547', badge: true, face: 'blk', pants: '#2b3550' });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkLong', shirt: '#e76f51', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#3d5a80' });
  const dad = makeChar({ name: 'dad', skin: PAL.skins[2], hair: '#2b1d14', style: 'blkBuzz', shirt: '#2f7d38', top: 'hoodie', face: 'blkTired', moustache: true, pants: '#3a3d44', glasses: true });
  const mia = makeChar({ name: 'mia', height: 0.72, skin: PAL.skins[1], hair: '#7a4a2a', hair2: '#9a5a34', style: 'blkBob', shirt: '#ff8fb1', face: 'blkWide', lash: true, pants: '#9b5de5' });
  const gpa = makeChar({ name: 'gpa', skin: PAL.skins[1], hair: '#ececec', style: 'blkBuzz', shirt: '#2f7d38', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, pants: '#5a4632' });
  const NB = [
    makeChar({ name: 'n1', skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkBob', shirt: '#9b5de5', face: 'blkWide', lash: true, pants: '#3a3d44', hat: 'beanie', hatColor: '#f4f4f4' }),
    makeChar({ name: 'n2', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#2a9d8f', face: 'blkSmug', pants: '#26262c', hat: 'cap', hatColor: '#e63946' }),
    makeChar({ name: 'n3', skin: PAL.skins[5], hair: '#2b1d14', style: 'blkSwoop', shirt: '#ffb703', top: 'hoodie', face: 'blkSharp', pants: '#26262c' }),
  ];
  const dex = makeChar({ name: 'dex', height: 0.95, skin: PAL.skins[1], hair: '#3a2618', style: 'blkBuzz', shirt: '#f4a261', face: 'blkSmug', pants: '#26262c', hat: 'cap', hatColor: '#e63946' });
  const ALL = [hero, mom, dad, mia, gpa, dex, ...NB];
  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = day, curItems = [], sparks = [], label = null, flashA = 0, bubbles = [];
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k) + 1.05 * (c.height / 2.34); ly += 0.1;
    const look = hp.clone().add(V(0, ly, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char || c.obj ? c : { name: c.name, char: c })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const sparkAt = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  const pt = (x, y, z) => ({ getWorldPosition: (v) => v.set(x, y, z) });
  const headSpark = (c, t, t0) => sparkAt({ getWorldPosition: (v) => v.copy(headP(c)).add(V(0, 0.3, 0)) }, t, t0);
  const bubble = (c, txt, t, t0, t1 = 1e9, kind = 'think') => { if (t >= t0 && t < t1) bubbles.push([c, txt, t0, kind]); };
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  const inHand = (c, obj, dx = -0.62, dy = 0.9, dz = 0.5) => { const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(0, c.root.rotation.y, 0); };

  // ---------- World #45 props: glowing noses, armchair + newspaper, front door, Mom's photo, ornament nose ----------
  const NOSES = new Map(); let glows = [];
  const noseOf = (c) => { if (!NOSES.has(c)) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshStandardMaterial({ color: '#ff2a2a', emissive: '#ff1a1a', emissiveIntensity: 0, roughness: 0.35 })); m.position.set(0, 0.54, 0.8); c.head.add(m); NOSES.set(c, m); } return NOSES.get(c); };
  const redL = new THREE.PointLight('#ff3030', 0, 6, 1.6); IS.add(redL);
  // k 0..1 = glow strength (0 = normal skin nose, hidden); fake = the ornament (red but no glow)
  const glow = (c, k, t, fake = false) => { const m = noseOf(c); m.visible = k > 0.01 || fake; if (!m.visible) return; const p = 1 + 0.12 * Math.sin(t * 9);
    m.material.emissiveIntensity = fake ? 0.15 : 2.6 * k * p; m.scale.setScalar(fake ? 1.15 : 0.85 + 0.3 * k); m.material.color.set(fake ? '#d61f2c' : '#ff2a2a');
    if (!fake) { glows.push([c, k * p]); const w = m.getWorldPosition(V(0, 0, 0)); redL.position.copy(w).add(V(0, -0.2, 0.9)); redL.intensity = Math.max(redL.intensity, 1.2 * k * p); } };
  const chair = new THREE.Group(); { const cc = '#7a2f2f'; chair.add(at(rbox(1.7, 0.55, 1.5, cc, 0.12), 0, 0.42, 0)); chair.add(at(rbox(1.7, 1.7, 0.35, cc, 0.14), 0, 1.0, -0.62)); for (const s of [-1, 1]) chair.add(at(rbox(0.3, 0.9, 1.5, shade(cc, 0.85), 0.1), s * 0.85, 0.65, 0)); }
  const GX = 4.2, GZ = -2.2, GY = -0.75; chair.position.set(GX, 0, GZ); chair.rotation.y = GY; IS.add(chair);
  const paper = new THREE.Group(); paper.add(rbox(1.1, 0.75, 0.03, '#ece6d6', 0.01)); paper.add(at(sign('DAILY NEWS', '#ece6d6', '#26262c', 1.0, 0.2, 0.7), 0, 0.24, 0.02)); for (let k = 0; k < 4; k++) paper.add(at(rbox(0.42, 0.05, 0.005, '#9a9aa2', 0.002), k % 2 ? 0.25 : -0.25, 0.02 - 0.12 * (k >> 1), 0.02)); IS.add(paper);
  const door = new THREE.Group(); door.add(at(rbox(1.6, 2.75, 0.2, '#f4f1ea', 0.04), 0, 1.38, 0)); const leaf = new THREE.Group(); leaf.position.set(-0.65, 0, 0.12); leaf.add(at(rbox(1.3, 2.5, 0.1, '#7a1f1f', 0.03), 0.65, 1.27, 0)); leaf.add(at(ball(0.07, '#FFB547', { metal: 0.6 }), 1.15, 1.2, 0.08));
  { const w = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.1, 8, 18), mat('#2f7d38', { rough: 0.7 })); w.position.set(0.65, 1.9, 0.08); leaf.add(w); } door.add(leaf); door.position.set(-1.4, 0, -4.86); IS.add(door);
  const photo = new THREE.Group(); photo.add(rbox(1.0, 1.2, 0.06, '#c9a046', 0.03)); photo.add(at(decal(textTex((c, w, h) => { c.fillStyle = '#bfe3f2'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a3a22'; c.beginPath(); c.arc(w / 2, h * 0.42, w * 0.22, 0, 7); c.fill(); c.fillStyle = '#f2c79a'; c.beginPath(); c.arc(w / 2, h * 0.45, w * 0.16, 0, 7); c.fill(); c.fillStyle = '#e76f51'; c.fillRect(w * 0.25, h * 0.62, w * 0.5, h * 0.4); c.font = `900 ${w * 0.16}px Nunito`; c.fillStyle = '#0E1630'; c.textAlign = 'center'; c.fillText('MOM', w / 2, h * 0.18); c.fillStyle = '#e63946'; c.fillText('♥', w * 0.82, h * 0.9); }, 256, 320), 0.84, 1.04), 0, 0, 0.04));
  photo.position.set(4.6, 2.6, -4.86); IS.add(photo);
  const orn = ball(0.11, '#d61f2c', { coat: 1, rough: 0.2 }); IS.add(orn); orn.visible = false; const ORN = V(-3.65, 1.75, -2.75);
  { const b = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 6, 14), mat('#3a3d44', { metal: 0.5 })); b.position.set(0, 0, 0); } // (spare)
  // Grandpa Lou's white beard (the drawn face has none) + Dex's and Hart-style meshes
  { const b = new THREE.Group(); b.add(at(rbox(0.95, 0.42, 0.22, '#ececec', 0.12), 0, 0.2, 0.66)); b.add(at(rbox(0.6, 0.25, 0.2, '#ececec', 0.1), 0, -0.02, 0.62)); gpa.head.add(b); }
  IS.add(at(rbox(40, 0.1, 30, '#8a5a33', 0.02, { cast: false, map: tex('wood', 8, 6) }), 0, -0.045, 18)); const HX2 = 0; // living room: family stands in front of the dinner table at z ~ 2
  const POS = { dad: [-1.3, 2.1, 0.35], hero: [1.0, 2.3, -0.35], dex: [2.6, 1.6, -0.6] };
  const stand = (c, key, yaw) => { const [x, z, y0] = POS[key]; place(c, x, z, yaw ?? y0); };
  const say = (c, txt, t, t0, t1 = 1e9) => bubble(c, txt, t, t0, t1, 'say');

  // 0 + 16. hook: Dad's nose blazing red under the tree lights (frame 0 = the rule happening)
  const hook = (t, a, b, back) => { stand(dad, 'dad', 0.15); glow(dad, 1, t); P(dad, t, [[a, 'nervous']], gesture('shrug', t, a + 0.3, 1.6), 7, { talk: back ? 0 : 0.2 });
    const k1 = back ? 0 : MID(0, 0.62);
    if (back || t < k1) { close(ind, dad, t, a, back ? b : k1, 2.9, 2.2, 0.25, 0.05); label = 'LIES MAKE NOSES GLOW'; items(dad); }
    else { stand(hero, 'hero'); stand(dex, 'dex'); P(hero, t, [[k1, 'suspicious']], null, 1); P(dex, t, [[k1, 'smug']], null, 3); label = 'CHRISTMAS EVE';
      camLerp(ind, t, k1, b, V(0.8, 2.4, 12.4), V(0.8, 2.2, 11.4), V(0.8, 1.4, 1.2), V(0.8, 1.4, 1.2), 0.02); ind.focus(7.5, 0.0005); items(dad, hero, dex); } };
  shot(0, ind, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. "No presents this year, boys."
  shot(S0(1), ind, (t) => { stand(dad, 'dad'); stand(hero, 'hero'); stand(dex, 'dex'); glow(dad, 0.5 + 0.5 * seg(t, MID(1, 0.3), MID(1, 0.6)), t);
    P(dad, t, [[S0(1), 'neutral'], [MID(1, 0.5), 'nervous']], gesture('shakeNo', t, S0(1) + 0.1, D(1)), 7, { talk: 0.7 }); P(hero, t, [[S0(1), 'shock']], null, 1); P(dex, t, [[S0(1), 'suspicious']], gesture('think', t, S0(1), D(1)), 3);
    say(dad, 'NO PRESENTS THIS YEAR', t, S0(1) + 0.15); camLerp(ind, t, S0(1), S1(1) + 0.3, V(2.2, 1.9, 6.6), V(1.8, 1.9, 5.8), V(-1.1, 1.5, 2.0), V(-1.2, 1.55, 2.0), 0.02); ind.focus(5.2, 0.0012); items(dad, hero, dex); });
  // 2. Dex: "Liar. It's in the garage. And it's mine."
  shot(S0(2), ind, (t) => { stand(dex, 'dex'); P(dex, t, [[S0(2), 'smug'], [MID(2, 0.7), 'laugh']], gesture(t < MID(2, 0.5) ? 'point' : 'proud', t, t < MID(2, 0.5) ? S0(2) + 0.2 : MID(2, 0.5), D(2) * 0.5), 3, { talk: 0.6 });
    label = t < MID(2, 0.35) ? 'MY BROTHER DEX' : null; say(dex, 'IT\'S MINE', t, MID(2, 0.72)); close(ind, dex, t, S0(2), S1(2) + 0.3, 2.9, 2.3, -0.3, 0.1); items(dex); });
  // 3. but I wanted the truth first, so I started asking Dad questions
  shot(S0(3), ind, (t) => { stand(hero, 'hero'); P(hero, t, [[S0(3), 'suspicious'], [MID(3, 0.55), 'determined']], gesture('think', t, S0(3) + 0.1, D(3)), 1); headSpark(hero, t, MID(3, 0.55));
    label = 'THE TRUTH FIRST'; close(ind, hero, t, S0(3), S1(3) + 0.3, 3.0, 2.3, 0.35, 0.1); items(hero); });
  // 4-6. the question game: two-shot, hero asks, Dad answers, the nose decides
  const qa = (i, q, ans, k, lab, e) => shot(S0(i), ind, (t) => { const b1 = MID(i, 0.5); place(hero, 0.6, 2.4, -0.5); place(dad, -1.6, 2.2, 0.5);
    P(hero, t, [[S0(i), 'suspicious'], [b1 + 0.2, e]], gesture(t < b1 ? 'point' : 'think', t, t < b1 ? S0(i) : b1, D(i) * 0.5), 1, { talk: t < b1 ? 0.6 : 0 });
    P(dad, t, [[S0(i), 'nervous'], [b1, k > 0.5 ? 'scared' : 'neutral']], gesture(k > 0.5 ? 'coverMouth' : 'shrug', t, b1, D(i) * 0.6), 7, { talk: t > b1 && t < b1 + 0.5 ? 0.7 : 0 });
    say(hero, q, t, S0(i) + 0.05, b1); say(dad, ans, t, b1); glow(dad, k * seg(t, b1 + 0.05, b1 + 0.3), t); if (k > 0.8) headSpark(dad, t, b1 + 0.2);
    label = t > b1 + 0.3 ? lab : null; const sd = i % 2 ? 1 : -1;
    if (t < b1) close(ind, hero, t, S0(i), b1, 2.9, 2.5, 0.3, 0.1); else close(ind, dad, t, b1, S1(i) + 0.3, 2.9, 2.3, -0.3, 0.05); items(hero, dad); });
  qa(4, 'IN THE GARAGE?', 'NO.', 0, 'DARK = TRUE', 'confused');
  qa(5, 'IS IT A THING?', 'YES.', 0.6, 'RED = LIE', 'surprised');
  shot(S0(6), ind, (t) => { const b1 = MID(6, 0.45); place(dad, -1.6, 2.2, 1.2);
    if (t < b1) { place(hero, 0.6, 2.4, -1.25); P(hero, t, [[S0(6), 'suspicious']], gesture('pointUp', t, S0(6), D(6) * 0.5), 1, { talk: 0.5 }); P(dad, t, [[S0(6), 'nervous']], null, 7); say(hero, 'A... PERSON?', t, S0(6) + 0.1);
      close(ind, hero, t, S0(6), b1, 2.8, 2.4, 0.3, 0.1); items(hero); }
    else { P(dad, t, [[b1, 'scared'], [b1 + 0.4, 'terrified']], gesture('panic', t, b1 + 0.15, D(6)), 7, { talk: t < b1 + 0.4 ? 0.7 : 0, shake: 0.3 }); say(dad, 'NO!', t, b1); glow(dad, 1.4 * seg(t, b1 + 0.1, b1 + 0.35), t); headSpark(dad, t, b1 + 0.3);
      label = 'TRAFFIC LIGHT'; close(ind, dad, t, b1, S1(6) + 0.3, 2.9, 2.0, 0.4, 0.05); items(dad); } });
  // 7. Grandpa Lou lowers his newspaper: "Kid, who hasn't been home in a whole year?"
  shot(S0(7), ind, (t) => { const b1 = MID(7, 0.35); place(gpa, GX, GZ + 0.15, GY, 0.3); gpa.pose({ t, sit: 1, blink: autoBlink(t, 9), ...exprAt(t, [[S0(7), 'neutral'], [b1, 'smug']]), talk: t > b1 ? 0.5 : 0 });
    const sc = gpa.height / 2.34, up = 1 - seg(t, b1 - 0.3, b1 + 0.1); paper.visible = t < b1 + 0.05; paper.position.copy(gpa.root.localToWorld(V(0, lerp(0.95, 1.85, up) * sc, lerp(0.75, 0.95, up) * sc))); paper.rotation.set(-1.2 * (1 - up), gpa.root.rotation.y, 0);
    label = t < b1 ? 'GRANDPA LOU' : null; say(gpa, 'WHO HASN\'T BEEN HOME?', t, MID(7, 0.55));
    camLerp(ind, t, S0(7), S1(7) + 0.3, V(GX - 4.4, 1.9, GZ + 4.4), V(GX - 3.8, 1.85, GZ + 3.8), V(GX, 1.45, GZ), V(GX, 1.45, GZ), 0.02); ind.focus(5.8, 0.0012); items(gpa); });
  // 8. Mom (photo on the wall), her plane lands tonight... and Dex was about to ruin the surprise
  shot(S0(8), ind, (t) => { const b1 = MID(8, 0.2), b2 = MID(8, 0.62);
    if (t < b1) { label = 'MOM'; camLerp(ind, t, S0(8), b1, V(4.6, 2.6, -1.6), V(4.6, 2.6, -2.2), V(4.6, 2.6, -4.86), V(4.6, 2.6, -4.86), 0.01); ind.focus(3, 0.002); sparkAt(photo, t, S0(8) + 0.1); items(); }
    else if (t < b2) { place(hero, 2.2, 0.6, -0.3); P(hero, t, [[b1, 'shock'], [b1 + 0.5, 'happy']], gesture('coverMouth', t, b1, 1.3), 1); label = 'LANDING TONIGHT'; close(ind, hero, t, b1, b2, 2.7, 2.3, -0.2, 0.1); items(hero); }
    else { const u = t - b2; place(dex, 37.5 + u * 1.5, 1.5, Math.PI / 2); dex.pose({ t, gait: 1, dist: u * 1.5, blink: autoBlink(t, 3), ...exprAt(t, [[b2, 'smug']]), ...mixPose(gesture('sneak', t, b2, D(8))) });
      label = 'THE SURPRISE'; camLerp(ind, t, b2, S1(8) + 0.3, V(41.5, 1.9, 6.4), V(41.3, 1.8, 5.8), V(39.4, 1.3, 1.4), V(40, 1.3, 1.4), 0.02); ind.focus(5.5, 0.0008); items(dex); } });
  // 9. "I'll find it," he said. "Whatever it is."
  shot(S0(9), ind, (t) => { place(dex, 41.4, -2.2, 0.4); P(dex, t, [[S0(9), 'determined'], [MID(9, 0.6), 'smug']], gesture(t < MID(9, 0.5) ? 'lookAround' : 'point', t, t < MID(9, 0.5) ? S0(9) : MID(9, 0.5), D(9) * 0.6), 3, { talk: 0.6 });
    say(dex, 'I\'LL FIND IT', t, S0(9) + 0.1); label = t > MID(9, 0.55) ? 'WHATEVER IT IS' : null; close(ind, dex, t, S0(9), S1(9) + 0.3, 3.0, 2.4, -0.4, 0.1); items(dex); });
  // 10. so I lied: "There's nothing. I checked." -> my own nose glows
  shot(S0(10), ind, (t) => { const b1 = MID(10, 0.4), b2 = MID(10, 0.75); place(hero, 39.6, -0.4, 0.5); place(dex, 41.4, -2.0, -2.4);
    P(hero, t, [[S0(10), 'nervous'], [b1, 'smug'], [b2 + 0.2, 'shock']], gesture(t < b2 ? 'shrug' : 'coverMouth', t, t < b2 ? b1 : b2 + 0.1, 1.2), 1, { talk: t > b1 && t < b2 + 0.3 ? 0.6 : 0 }); P(dex, t, [[S0(10), 'suspicious']], null, 3);
    say(hero, 'THERE\'S NOTHING.', t, b1, b2 + 0.4); glow(hero, seg(t, b2, b2 + 0.25), t); label = t < b1 ? 'I NEVER LIE' : t > b2 ? 'UH OH' : null;
    close(ind, hero, t, S0(10), S1(10) + 0.3, 2.9, 2.2, 0.3, 0.1); items(hero, dex); });
  // 11. my nose went red, so I grabbed a red ball off the tree and stuck it on my nose
  shot(S0(11), ind, (t) => { const b1 = MID(11, 0.35), b2 = MID(11, 0.78); place(hero, -2.7, -1.5, 0.6);
    P(hero, t, [[S0(11), 'nervous'], [b1, 'determined'], [b2 + 0.2, 'smug']], gesture(t < b2 ? 'hold' : 'proud', t, t < b2 ? b1 : b2 + 0.1, t < b2 ? b2 - b1 : 1.4), 1);
    const sc = hero.height / 2.34; if (t < b2) { glow(hero, 1, t); orn.visible = true; const hand = hero.root.localToWorld(V(-0.62 * sc, 1.0 * sc, 0.6 * sc)); orn.position.copy(ORN.clone().lerp(hand, seg(t, b1, b1 + 0.4))); } else { glow(hero, 0, t, true); headSpark(hero, t, b2); }
    label = t > b2 ? 'NOTHING TO SEE' : t > b1 ? 'THE TREE' : null;
    camLerp(ind, t, S0(11), S1(11) + 0.3, V(-1.0, 1.7, 2.4), V(-1.3, 1.7, 1.7), V(-3.0, 1.45, -1.9), V(-2.9, 1.5, -1.7), 0.02); ind.focus(4, 0.0012); items(hero); });
  // 12. Dex bought it. Barely.
  shot(S0(12), ind, (t) => { const b1 = MID(12, 0.5); place(dex, 41.4, -2.0, -2.4); place(hero, 39.6, -0.4, 0.9); glow(hero, 0, t, true);
    P(dex, t, [[S0(12), 'suspicious'], [b1, 'confused'], [b1 + 0.5, 'neutral']], gesture(t < b1 ? 'think' : 'shrug', t, t < b1 ? S0(12) : b1, 1.2), 3, { lean: 0.15 * (1 - seg(t, b1, b1 + 0.4)) }); P(hero, t, [[S0(12), 'nervous'], [b1 + 0.3, 'smug']], null, 1);
    label = t > b1 ? 'BARELY' : 'HE BOUGHT IT'; camLerp(ind, t, S0(12), S1(12) + 0.3, V(38.0, 1.7, 4.4), V(38.3, 1.7, 3.8), V(40.5, 1.4, -1.2), V(40.5, 1.4, -1.2), 0.02); ind.focus(5, 0.001); items(dex, hero); });
  // 13. midnight: the door opens, Mom: "I missed you so much." Her nose stays dark.
  shot(S0(13), ind, (t) => { const b1 = MID(13, 0.18), b2 = MID(13, 0.78); leaf.rotation.y = -1.4 * seg(t, S0(13), b1 + 0.2);
    const u = clamp(t - b1, 0, 1.3); place(mom, -0.9, -4.4 + u * 1.8, 0.3); mom.pose({ t, gait: 1 - seg(t, b1 + 1.0, b1 + 1.3), dist: u * 1.6, blink: autoBlink(t, 5), ...exprAt(t, [[b1, 'happy'], [b2 - 0.8, 'crying'], [b2 + 0.3, 'happy']]), ...mixPose(gesture('armsOut', t, b1 + 1.2, D(13))), talk: t > MID(13, 0.45) && t < b2 ? 0.6 : 0 });
    place(hero, -1.9, 0.6, Math.PI - 0.6); glow(hero, 0, t, true); P(hero, t, [[S0(13), 'surprised'], [b1 + 0.3, 'excited']], gesture('jump', t, b1 + 0.4, 0.8), 1);
    place(dex, -0.2, 0.9, Math.PI + 0.3); P(dex, t, [[S0(13), 'shock'], [b1 + 0.6, 'happy']], null, 3);
    say(mom, 'I MISSED YOU SO MUCH', t, MID(13, 0.45)); label = t < MID(13, 0.45) ? 'MIDNIGHT' : t > b2 ? 'NOSE: DARK' : null;
    camLerp(ind, t, S0(13), S1(13) + 0.3, V(-5.0, 1.8, 1.4), V(-4.6, 1.75, 0.9), V(-0.9, 1.5, -2.0), V(-1.0, 1.5, -1.6), 0.02); ind.focus(6, 0.0008); items(mom, hero, dex); });
  // 14. best present ever (family together, Grandpa in his chair, Dad's nose finally dark)
  shot(S0(14), ind, (t) => { leaf.rotation.y = -1.4; place(mom, 0.3, 1.2, 0.1); place(hero, 1.7, 1.6, -0.15); place(dex, -1.1, 1.5, 0.25); place(dad, 3.0, 0.9, -0.35); place(gpa, GX, GZ + 0.15, GY, 0.3);
    P(mom, t, [[S0(14), 'happy']], gesture('wave', t, S0(14), D(14) + 0.3), 5); P(hero, t, [[S0(14), 'laugh']], gesture('cheer', t, S0(14) + 0.1, D(14)), 1); P(dex, t, [[S0(14), 'happy']], gesture('clap', t, S0(14), D(14)), 3);
    P(dad, t, [[S0(14), 'proud']], null, 7); glow(hero, 0, t, true); gpa.pose({ t, sit: 1, blink: autoBlink(t, 9), ...exprAt(t, [[S0(14), 'happy']]) }); flashA = t < S0(14) + 0.25 ? 1 - (t - S0(14)) / 0.25 : 0;
    label = 'BEST PRESENT EVER'; camLerp(ind, t, S0(14), S1(14) + 0.3, V(0.9, 2.4, 12.6), V(0.9, 2.2, 11.6), V(0.9, 1.3, 0.6), V(0.9, 1.35, 0.6), 0.02); ind.focus(7.5, 0.0005); items(mom, hero, dex, dad); });
  // 15. but that wasn't the strangest world in the catalogue
  shot(S0(15), ind, (t) => { place(hero, 2.2, 0.6, -0.2); glow(hero, 0, t, true); P(hero, t, [[S0(15), 'suspicious'], [MID(15, 0.6), 'nervous']], gesture('lookAround', t, S0(15), D(15)), 1); label = 'NOT THE STRANGEST WORLD';
    close(ind, hero, t, S0(15), S1(15) + 0.3, 3.2, 2.5, -0.3, 0.1); items(hero); });
  shot(S0(16), ind, (t) => hook(t, S0(16), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);



  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); [gift, bikeG, wreath, paper, orn].forEach((o) => { o.visible = false; }); NOSES.forEach((m) => { m.visible = false; }); redL.intensity = 0; glows = []; leaf.rotation.y = 0;
    curItems = []; sparks = []; bubbles = []; label = null; flashA = 0; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      R.toneMappingExposure = curStage.expo;
      if (curStage === day) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      if (curStage === day) { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let k = 0; k < 70; k++) { const x = ((k * 137.5) % 100) / 100 * W + Math.sin(t * 0.9 + k) * W * 0.02, y = (((k * 61.8) % 100) / 100 * H + t * H * (0.05 + (k % 5) * 0.012)) % H, r = W * (0.003 + (k % 3) * 0.0022); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      // thought bubbles: cloud-like pill with two small trailing circles; 'loud' = amber + shake, 'lock' = navy with a padlock, PICKLES = green
      for (const [c, txt, t0, kind] of bubbles) { const q = proj(c, 0.75); if (!q) continue; const s = backOut(clamp((t - t0) / 0.3)); if (s <= 0.01) continue; const shake = kind === 'loud' || kind === 'pink' ? Math.sin(t * 40) * W * 0.004 : 0;
        ctx.font = `900 ${W * 0.048}px Nunito`; const ww = ctx.measureText(txt).width / 2 + W * 0.07; ctx.save(); ctx.translate(Math.max(ww, Math.min(W - ww, q[0] + shake)), Math.max(H * 0.21, Math.min(q[1], H * 0.5))); ctx.scale(s, s); ctx.font = `900 ${W * 0.048}px Nunito`;
        const bg = kind === 'lock' ? '#0E1630' : kind === 'loud' ? '#FFB547' : kind === 'pink' ? '#ff8fc8' : '#ffffff', fg = kind === 'lock' ? '#4FD6E8' : '#0E1630';
        const w = ctx.measureText(txt).width + W * (kind === 'lock' ? 0.13 : 0.07), h = W * 0.1; ctx.fillStyle = bg; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, h / 2); ctx.fill(); ctx.stroke();
        if (kind !== 'say') for (const [dx, dy, r] of [[-0.12, 0.16, 0.016], [-0.18, 0.3, 0.01]]) { ctx.beginPath(); ctx.arc(w * dx, h * dy, W * r, 0, 7); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tx = kind === 'lock' ? W * 0.03 : 0; ctx.fillText(txt, tx, -h / 2 + h * 0.04);
        if (kind === 'lock') { const lx = -w / 2 + W * 0.055, ly = -h / 2; ctx.fillStyle = '#FFB547'; ctx.fillRect(lx - W * 0.018, ly - W * 0.004, W * 0.036, W * 0.028); ctx.strokeStyle = '#FFB547'; ctx.lineWidth = W * 0.007; ctx.beginPath(); ctx.arc(lx, ly - W * 0.006, W * 0.012, Math.PI, 0); ctx.stroke(); }
        ctx.restore(); }
      const pill = (txt) => { const y = H * 0.12; ctx.save(); ctx.font = `900 ${W * 0.065}px Nunito`; const w = ctx.measureText(txt).width + W * 0.1, h = W * 0.12; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${0.8 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['nose', 'glows', 'red', 'blazing', 'presents', 'liar', 'mine', 'truth', 'dark', 'true', 'lie', 'person', 'traffic', 'year', 'mom', 'tonight', 'surprise', 'lied', 'nothing', 'tree', 'barely', 'midnight', 'missed', 'best', 'strangest', 'catalogue'] });
      for (const [c, k] of glows) { const q = proj({ getWorldPosition: (v) => NOSES.get(c).getWorldPosition(v) }, 0); if (!q) continue; const r = W * 0.09 * (0.6 + 0.6 * k); const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, `rgba(255,60,60,${0.55 * Math.min(1, k)})`); g.addColorStop(1, 'rgba(255,60,60,0)'); ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r); }
      if (t < 0.7) { const a = 1 - seg(t, 0.5, 0.7); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W * 0.04, H * 0.035, W * 0.36, W * 0.1, W * 0.05); ctx.fill(); drawLogo(ctx, W * 0.09, H * 0.035 + W * 0.05, W * 0.075); ctx.font = `900 ${W * 0.048}px Nunito`; ctx.fillStyle = '#FFB547'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD #45', W * 0.14, H * 0.035 + W * 0.053); ctx.restore(); }
      { const te = S1(16) - 0.1; if (t > te) { const u = backOut(clamp((t - te) / 0.45)); ctx.save(); ctx.translate(W / 2, H * 0.27); ctx.rotate(-0.08); ctx.scale(u, u); ctx.fillStyle = '#f4ecd8'; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-W * 0.27, -W * 0.16, W * 0.54, W * 0.32, W * 0.03); ctx.fill(); ctx.stroke(); drawLogo(ctx, -W * 0.15, 0, W * 0.15); ctx.fillStyle = '#0E1630'; ctx.font = `900 ${W * 0.05}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD', W * 0.09, -W * 0.05); ctx.fillStyle = '#e63946'; ctx.font = `900 ${W * 0.075}px Nunito`; ctx.fillText('#45', W * 0.09, W * 0.04); ctx.restore(); } }
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
