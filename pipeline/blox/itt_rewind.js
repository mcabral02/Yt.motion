// In This Town ep.31 "everybody can rewind time 10 seconds once a day... except me" (Premise rule: everyone has it, the narrator is the
// exception AND the only one who remembers every rewind; the winter festival star that got the whole town stuck in a 10-second loop).
// Complete one-part story. Kit v7 (template: itt_poof.js / itt_glow.js).
import { THREE, tex, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, mat, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './rewind_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const wordAt = (i, re, f) => { const h = WORDS.filter((w) => re.test(w.w) && w.s >= S0(i) - 0.05 && w.s < S1(i)).map((w) => w.s); return h.length ? h : [MID(i, f)]; };
// moments shared with sound.py (same formulas there): every rewind = a reverse-tape sound
export const BEATS = { trip0: MID(0, 0.3), rw0: MID(0, 0.48), rw1a: wordAt(1, /^rewind/i, 0.35)[0], rw1b: wordAt(1, /^rewind/i, 0.9).slice(-1)[0], rw2: wordAt(2, /^rewind/i, 0.6)[0], fall4: MID(4, 0.12), rw6: MID(6, 0.3), fest: MID(7, 0.6), shake: MID(9, 0.25), fall9: MID(9, 0.55), rw10: MID(10, 0.15), rw11: MID(11, 0.15), rw12: MID(12, 0.3), push: MID(16, 0.7), catch: MID(17, 0.55), lit: MID(18, 0.35), cheer: MID(18, 0.7), like: MID(20, 0.85), rw21: MID(21, 0.45) };

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 26, dof: true });
  const R = DY.renderer;
  const IN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 12, dof: true });
  const NT = makeStage(gl, W, H, { ...opt, renderer: R, night: true, fov: 40, shadowBox: 16, dof: true, exposure: 1.85, hemi: 2.6, sunI: 3.6, env: 0.8 });
  DY.expo = 1.05; IN.expo = 1.05; NT.expo = 1.85;
  const town = buildTown(DY.scene, { clear: [-60, 45] });
  const DS = DY.scene, IS = IN.scene, NS = NT.scene;
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 110, 110) }).color.set('#e8eef6'); // winter: snow
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); };

  // ---------- the festival square with the giant tree (end of the street, built in the day AND the night scene) ----------
  const T = V(-4, 0, 66), TOP = 9.6;
  const bulbM = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffd27a', emissiveIntensity: 0, roughness: 0.4 });
  const BULB_COL = ['#ff5d5d', '#ffd23f', '#4FD6E8', '#7bff8a', '#ff8fd8'];
  const bulbMs = BULB_COL.map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0, roughness: 0.35 }));
  function square(sc, night) {
    sc.add(at(rbox(22, 0.06, 18, '#cfd2d8', 0.02, { cast: false, map: tex('speckle', 4, 4) }), T.x, 0.03, T.z - 2));
    if (night) { const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat('#e8eef6', { rough: 0.95, coat: 0 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; sc.add(g); }
    const tr = new THREE.Group(); tr.position.copy(T); sc.add(tr);
    tr.add(at(rbox(0.9, 1.2, 0.9, PAL.trunk, 0.08), 0, 0.6, 0)); tr.add(at(rbox(2.2, 0.6, 2.2, '#b23a2f', 0.08), 0, 0.3, 0));
    [[5.2, 1.0], [4.3, 2.6], [3.4, 4.1], [2.5, 5.6], [1.6, 7.0], [0.9, 8.2]].forEach(([w, y], k) => { tr.add(at(rbox(w, 1.7, w, ['#2a6b3a', '#2f7d40', '#2a6b3a'][k % 3], 0.25, { map: tex('leaf', 2, 2) }), 0, y + 0.6, 0)); tr.add(at(rbox(w * 0.92, 0.16, w * 0.92, '#f4f7fb', 0.06), 0, y + 1.46, 0));
      for (let i = 0; i < 6 + k; i++) { const a = i / (6 + k) * 6.283 + k, r = w / 2 + 0.05; const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), bulbMs[(i + k) % 5]); b.position.set(Math.sin(a) * r * 0.95, y + 0.3 + (i % 2) * 0.4, Math.cos(a) * r * 0.95); tr.add(b); } });
    // stage sign, lamps, logo
    const s = sign('WINTER FESTIVAL', '#0E1630', '#FFB547', 5.2, 0.9, 0.55); s.position.set(T.x + 7.5, 3.6, T.z + 1); s.rotation.y = -0.3; sc.add(s);
    sc.add(at(rbox(5.4, 1.1, 0.12, '#0E1630', 0.03), T.x + 7.5, 3.6, T.z + 1.05)); for (const d of [-2.4, 2.4]) sc.add(at(cyl(0.08, 0.08, 3.2, '#3a3d44'), T.x + 7.5 + d, 1.6, T.z + 1.2));
    logoOn(sc, T.x - 7.2, 3.0, T.z + 1, 1.2, 0.3); sc.add(at(rbox(0.1, 2.6, 0.1, '#3a3d44', 0.02), T.x - 7.2, 1.3, T.z + 1.1));
    for (const [x, z] of [[-9, -6], [9, -6], [-9, 4], [9, 4]]) { sc.add(at(cyl(0.1, 0.13, 4.6, '#2c3140'), T.x + x, 2.3, T.z + z)); sc.add(at(rbox(0.5, 0.3, 0.5, '#fff3c4', 0.05, { emissive: '#ffe9a0', ei: night ? 1.5 : 0.6 }), T.x + x, 4.7, T.z + z)); }
    if (night) { const p = new THREE.PointLight('#ffd27a', 40, 26, 1.3); p.position.set(T.x, 5, T.z - 4); sc.add(p); for (const [x, z] of [[-9, -6], [9, -6]]) { const q = new THREE.PointLight('#ffe9a0', 14, 14, 1.4); q.position.set(T.x + x, 4.4, T.z + z); sc.add(q); } }
  }
  square(DS, false); square(NS, true);
  const treeGlow = new THREE.PointLight('#ffd27a', 0, 24, 1.3); treeGlow.position.set(T.x, 5, T.z - 4); DS.add(treeGlow);
  // ladder leaning on the tree front-left, the golden star, grandma's chair
  const LAD = V(T.x - 1.8, 0, T.z - 3.4), ladder = new THREE.Group(); ladder.position.copy(LAD); ladder.rotation.x = -0.25;
  for (const s of [-1, 1]) ladder.add(at(rbox(0.1, 6.4, 0.1, '#b9793d', 0.02), s * 0.4, 3.2, 0)); for (let k = 0; k < 12; k++) ladder.add(at(rbox(0.8, 0.07, 0.08, '#b9793d', 0.02), 0, 0.4 + k * 0.5, 0)); DS.add(ladder);
  const starShape = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, r = k % 2 ? 0.24 : 0.6; const x = Math.sin(a) * r, y = Math.cos(a) * r; k ? starShape.lineTo(x, y) : starShape.moveTo(x, y); }
  const starM = new THREE.MeshStandardMaterial({ color: '#ffcc33', emissive: '#ffb000', emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.3 });
  const mkStar = () => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }), starM); m.castShadow = true; const g = new THREE.Group(); m.position.z = -0.07; g.add(m); return g; };
  const star = mkStar(); DS.add(star); const nstar = mkStar(); nstar.position.set(T.x, TOP + 0.6, T.z); NS.add(nstar);
  const CH = V(T.x + 1.2, 0, T.z - 5.2); // grandma's chair spot (faces -z, toward the crowd/camera)
  const chair = new THREE.Group(); chair.add(at(rbox(1.0, 0.12, 0.9, '#7a3a2c', 0.04), 0, 0.62, 0)); chair.add(at(rbox(1.0, 1.0, 0.12, '#7a3a2c', 0.04), 0, 1.15, 0.42)); for (const [x, z] of [[-0.42, -0.36], [0.42, -0.36], [-0.42, 0.36], [0.42, 0.36]]) chair.add(at(rbox(0.08, 0.6, 0.08, '#4a2a1c', 0.02), x, 0.3, z)); DS.add(chair);
  // ---------- indoor: kitchen (x=0) and classroom (x=-40) ----------
  room(IS, { w: 12, d: 10, window: 'left', wall: '#f0e2c8', floor: '#a7713f' }); light(IS, 0); light(IS, 3, 1);
  IS.add(at(rbox(4.0, 1.0, 1.0, '#e8e4da', 0.04), 1.6, 0.5, -4.4)); IS.add(at(rbox(4.0, 0.08, 1.04, '#3a3d44', 0.02), 1.6, 1.04, -4.4)); IS.add(at(rbox(1.2, 0.04, 0.8, '#1d1b1f', 0.02), 1.0, 1.1, -4.4));
  IS.add(at(rbox(2.0, 0.1, 1.2, '#b9793d', 0.03), -2.4, 0.95, -0.8)); for (const [x, z] of [[-3.3, -1.3], [-1.5, -1.3], [-3.3, -0.3], [-1.5, -0.3]]) IS.add(at(rbox(0.08, 0.9, 0.08, '#7a5232', 0.02), x, 0.45, z));
  { const s = sign('KITCHEN', '#e63946', '#ffffff', 1.8, 0.5, 0.6); s.position.set(-2.0, 3.6, -4.88); IS.add(s); } logoOn(IS, 4.4, 3.0, -4.86, 0.8);
  const pan = new THREE.Group(); pan.add(at(cyl(0.3, 0.26, 0.08, '#2b2b33', { metal: 0.5 }), 0, 0, 0)); pan.add(at(rbox(0.5, 0.05, 0.08, '#2b2b33', 0.02), -0.5, 0.02, 0)); IS.add(pan);
  const cake = new THREE.Group(); cake.add(cyl(0.22, 0.22, 0.05, '#e0a458')); IS.add(cake); // the pancake
  room(IS, { w: 12, d: 10, window: 'left', wall: '#d6e4c9', floor: '#a7713f' }).group.position.x = -40; light(IS, -40);
  IS.add(at(rbox(5, 2.2, 0.08, '#2f4f3a', 0.02), -40, 2.6, -4.86)); { const s = sign('7 x 8 = ?', '#2f4f3a', '#ffffff', 2.6, 0.7, 0.6); s.position.set(-40, 2.8, -4.8); IS.add(s); } logoOn(IS, -36.6, 3.4, -4.86, 0.8);
  IS.add(at(rbox(1.2, 0.08, 0.8, '#b9793d', 0.02), -39.0, 0.95, -0.2)); for (const s of [-1, 1]) IS.add(at(rbox(0.06, 0.92, 0.7, '#5a5f6a', 0.02), -39.0 + s * 0.55, 0.46, -0.2));
  const cup = new THREE.Group(); cup.add(at(cyl(0.11, 0.09, 0.26, '#f4f1ea'), 0, 0.13, 0)); cup.add(at(cyl(0.115, 0.115, 0.05, '#7a4a2a'), 0, 0.27, 0)); DS.add(cup);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#2f8f9a', top: 'hoodie', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const sis = makeChar({ name: 'sis', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', style: 'blkBob', shirt: '#ff8fb1', face: 'blkWide', lash: true, pants: '#3a3d44' });
  const zoe = makeChar({ name: 'zoe', height: 0.85, skin: PAL.skins[4], hair: '#1d1b1f', hair2: '#33241a', style: 'blkLong', shirt: '#e63946', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#26262c', hat: 'beanie', hatColor: '#f4f1ea' });
  const mayor = makeChar({ name: 'mayor', skin: PAL.skins[3], hair: '#9a9a9a', style: 'blkBuzz', shirt: '#3a3d44', top: 'jacket', inner: '#f4f4f4', face: 'blkTired', moustache: true, pants: '#26262c', hat: 'beanie', hatColor: '#b23a2f' });
  const gma = makeChar({ name: 'gma', skin: PAL.skins[0], hair: '#e8e4da', style: 'blkBob', shirt: '#9b5de5', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, glasses: true, pants: '#3a3d44' });
  const P1 = makeChar({ name: 'p1', skin: PAL.skins[0], hair: '#c9a046', style: 'blkSwoop', shirt: '#e76f51', top: 'jacket', inner: '#ffffff', face: 'blkSharp', pants: '#3a3d44' });
  const P2 = makeChar({ name: 'p2', skin: PAL.skins[2], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#7bc043', top: 'hoodie', face: 'blkSmug', pants: '#3d5a80', hat: 'capBack', hatColor: '#ffb703' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#3a86ff', face: 'blkSharp', pants: '#26262c' });
  const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[3], hair: '#b5451d', style: 'blkLong', shirt: '#ffb703', face: 'blkWide', lash: true, pants: '#3a3d44' });
  const CROWD = [P1, P2, K1, K2];
  const ALL = [hero, sis, zoe, mayor, gma, ...CROWD];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = DY, curItems = [], sparks = [], label = null, rwA = 0, loopN = 0, flashA = 0, snow = 0;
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
  const pt = (x, y, z) => ({ getWorldPosition: (v) => v.set(x, y, z) });
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  const inHand = (c, obj, dx = -0.62, dy = 0.9, dz = 0.5) => { const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(0, c.root.rotation.y, 0); };
  // REWIND: story time runs forward from a to r, then plays BACKWARD for rd seconds back to a, then forward again (take 2)
  const RD = 0.55;
  const rewind = (t, a, r) => { if (t < r) return { u: t - a, take: 0 }; if (t < r + RD) { rwA = 1; return { u: (r - a) * (1 - (t - r) / RD), take: 0, rev: true }; } return { u: t - r - RD, take: 1 }; };
  // the star's fall from the treetop toward grandma: k 0..1
  const starFall = (k, landY = 1.6) => { star.visible = true; const e = k * k; star.position.set(lerp(T.x, CH.x, k), lerp(TOP + 0.6, landY, e), lerp(T.z, CH.z, k)); star.rotation.set(0, 0, k * 6.0); };
  const starTop = () => { star.visible = true; star.position.set(T.x, TOP + 0.6, T.z); star.rotation.set(0, 0, 0); };
  const grandma = (t, e, g, x = CH.x) => { chair.visible = true; chair.position.set(x, 0, CH.z); chair.rotation.y = 0; place(gma, x, CH.z + 0.05, Math.PI, 0.05); P(gma, t, e, g, 5, { sit: 1 }); };
  const mayorOn = (t, h, e, g) => { ladder.visible = true; place(mayor, LAD.x, LAD.z - 0.55 - h * 0.25, 0, h); P(mayor, t, e, g, 6); };
  // the crowd watching the tree (in front, backs to the tree side, faces the camera side at -z ... they watch +z)
  const watchers = (t, e, g, n = 4) => CROWD.slice(0, n).forEach((c, i) => { place(c, T.x - 5.2 + i * 3.4 + (i > 1 ? 1.8 : 0), T.z - 10.2 - (i % 2) * 1.2, 0.12 * (1.5 - i)); P(c, t, e(i), g ? g(i) : null, i + 3); });

  // 0 + 23. hook: snowy street, a man trips -> REWIND -> steps over; the hero stays the only one standing still (loops at the end)
  const hook = (t, a, b, back) => { const r = rewind(t, a, back ? a + 0.9 : BEATS.rw0), u = r.u, tripAt = 0.75, fell = r.take === 0 ? seg(u, tripAt - 0.15, tripAt + 0.2) : 0;
    place(P1, 1.6, -11.5 + u * 1.6, 0, 0); P1.pose({ t, gait: 1 - fell, dist: u * 1.6, blink: autoBlink(t, 3), ...exprAt(t, r.take ? [[0, 'smug']] : [[a, 'neutral'], [a + tripAt - 0.2, 'shock']]), ...(fell > 0 ? mixPose(gesture('fallBack', u + 10, 10 + tripAt - 0.15, 0.6)) : {}) }); P1.root.rotation.x = 0.9 * fell; P1.root.position.y = 0.35 * fell;
    place(hero, 3.3, -7.2, -Math.PI / 2 - 0.5); P(hero, t, [[a, 'neutral'], [a + 1.4, 'suspicious']], gesture('shrug', t, a + 1.6, 1.3), 1);
    camLerp(DY, t, a, b, V(-8.0, 2.4, -4.6), V(-7.4, 2.3, -4.9), V(2.4, 1.0, -9.0), V(2.5, 1.0, -8.8), 0.02); DY.focus(12, 0.0005); snow = 1; items(P1, hero); label = !back && t > MID(0, 0.7) ? 'EXCEPT ME' : t > a + 0.2 && r.take ? null : null; };
  shot(0, DY, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. spill your coffee? rewind. say something dumb? rewind.
  shot(S0(1), DY, (t) => { const cut = (BEATS.rw1a + BEATS.rw1b) / 2 - 0.15;
    if (t < cut) { const r = rewind(t, S0(1), BEATS.rw1a), k = r.take ? 0 : seg(r.u, 0.25, 0.7); place(P2, 2.2, -14, Math.PI - 0.3); P(P2, t, r.take ? [[0, 'smug']] : [[S0(1), 'neutral'], [S0(1) + 0.4, 'shock']], gesture('hold', t, S0(1) - 0.3, 3), 4);
      inHand(P2, cup, -0.6, 1.0, 0.55); if (k > 0) { cup.position.y = lerp(cup.position.y, 0.08, k); cup.rotation.z = 1.4 * k; } camLerp(DY, t, S0(1), cut, V(-0.4, 1.9, -18.8), V(-0.2, 1.8, -18.4), V(2.1, 1.2, -14), V(2.1, 1.2, -14), 0.02); DY.focus(5.4, 0.0008); label = 'SPILL?'; items(P2); }
    else { const r = rewind(t, cut, BEATS.rw1b), said = r.take === 0 && r.u > 0.15; place(K1, 1.4, -24, -Math.PI / 2 + 0.4); place(K2, 3.0, -24.6, Math.PI / 2 - 0.4);
      P(K1, t, r.take ? [[0, 'smile']] : [[cut, 'excited']], null, 4, { talk: said ? 0.8 : 0 }); P(K2, t, said ? [[0, 'disgusted']] : [[0, 'neutral']], said ? gesture('stop', r.u + 20, 20.15, 1) : null, 5);
      camLerp(DY, t, cut, S1(1) + 0.3, V(-1.0, 1.6, -21.4), V(-0.7, 1.55, -21.8), V(2.2, 1.0, -24.3), V(2.2, 1.0, -24.3), 0.02); DY.focus(4.3, 0.0006); label = 'SAY SOMETHING DUMB?'; items(K1, K2); } snow = 1; });
  // 2. get a test question wrong? rewind, and try again (classroom)
  shot(S0(2), IN, (t) => { const r = rewind(t, S0(2), BEATS.rw2); place(K2, -39.0, 0.5, Math.PI); P(K2, t, r.take ? [[0, 'proud']] : [[S0(2), 'neutral'], [S0(2) + 0.35, 'nervous']], r.take ? gesture('cheer', r.u + 30, 30.2, 1.2) : null, 4, { sit: 1 });
    camLerp(IN, t, S0(2), S1(2) + 0.3, V(-37.4, 1.9, -2.6), V(-37.6, 1.8, -2.2), V(-39.0, 1.1, 0.4), V(-39.0, 1.1, 0.4), 0.02); IN.focus(2.8, 0.001); label = r.take ? '56 ✓' : t > S0(2) + 0.3 ? '54 ✗' : '7 x 8 = ?'; items(K2); });
  // 3. so everybody in this town is perfect; everybody but me (smug line-up, the hero in the middle)
  shot(S0(3), DY, (t) => { [P1, P2, K1, K2].forEach((c, i) => { place(c, 1.4 + (i % 2) * 1.2, -36 + i * 2.6 + (i > 1 ? 2.8 : 0), -Math.PI / 2 + 0.2); P(c, t, [[S0(3), 'smug']], gesture('proud', t, S0(3) + 0.1 * i, D(3)), i + 3); });
    place(hero, 1.9, -31.5, -Math.PI / 2 - 0.2); P(hero, t, [[S0(3), 'neutral'], [MID(3, 0.6), 'embarrassed']], gesture('shrug', t, MID(3, 0.6), D(3) * 0.5), 1);
    camLerp(DY, t, S0(3), S1(3) + 0.3, V(-4.6, 1.8, -31.4), V(-4.0, 1.7, -31.6), V(1.9, 1.1, -31.5), V(1.9, 1.1, -31.5), 0.02); DY.focus(6, 0.0005); snow = 1; label = t > MID(3, 0.55) ? 'BUT ME' : 'PERFECT'; items(hero, ...CROWD); });
  // 4. I trip, I stay tripped. I say something dumb, it stays said.
  shot(S0(4), DY, (t) => { const cut = MID(4, 0.5);
    if (t < cut) { const f = seg(t, BEATS.fall4, BEATS.fall4 + 0.35); place(hero, 1.9, -44 + 1.6 * seg(t, S0(4), BEATS.fall4), 0, 0.3 * f); hero.root.rotation.x = 1.25 * f; P(hero, t, [[S0(4), 'neutral'], [BEATS.fall4, 'shock'], [BEATS.fall4 + 0.6, 'sad']], gesture('panic', t, BEATS.fall4, 1.0), 1);
      camLerp(DY, t, S0(4), cut, V(-0.6, 0.9, -40.6), V(-0.4, 0.8, -40.9), V(1.9, 0.5, -42.6), V(1.9, 0.4, -42.6), 0.02); DY.focus(3.5, 0.0008); label = 'STAYS TRIPPED'; items(); }
    else { place(hero, 1.4, -52, -Math.PI / 2 + 0.4); place(K2, 3.0, -52.6, Math.PI / 2 - 0.4); P(hero, t, [[cut, 'excited'], [MID(4, 0.85), 'embarrassed']], null, 1, { talk: t < MID(4, 0.8) ? 0.8 : 0 }); P(K2, t, [[cut, 'neutral'], [MID(4, 0.7), 'disgusted']], gesture('stop', t, MID(4, 0.7), 1.2), 5);
      camLerp(DY, t, cut, S1(4) + 0.3, V(-1.0, 1.6, -49.4), V(-0.7, 1.55, -49.8), V(2.2, 1.0, -52.3), V(2.2, 1.0, -52.3), 0.02); DY.focus(4.3, 0.0006); label = 'STAYS SAID'; items(hero, K2); } snow = 1; });
  // 5. but I'm also the only one who remembers every rewind (close-up; the street rewinds behind him)
  shot(S0(5), DY, (t) => { place(hero, 1.9, -30, 0.25); P(hero, t, [[S0(5), 'suspicious'], [MID(5, 0.6), 'smug']], gesture('pointUp', t, MID(5, 0.5), D(5) * 0.6), 1); if (t > MID(5, 0.2) && t < MID(5, 0.2) + RD) rwA = 0.6;
    const pw = t < MID(5, 0.2) ? t - S0(5) : t < MID(5, 0.2) + RD ? (MID(5, 0.2) - S0(5)) * (1 - (t - MID(5, 0.2)) / RD) : t - MID(5, 0.2) - RD; place(P1, -2.6, -34 + pw * 2.4, 0); P1.pose({ t, gait: 1, dist: pw * 2.4, blink: autoBlink(t, 3), ...exprAt(t, [[0, 'neutral']]) });
    close(DY, hero, t, S0(5), S1(5) + 0.3, 3.0, 2.5, 0.35, 0.1); snow = 1; label = 'I REMEMBER EVERY REWIND'; items(hero); });
  // 6. my sister dropped the same pancake six times (kitchen, loop counter)
  shot(S0(6), IN, (t) => { const per = D(6) / 3.2, n = Math.floor((t - S0(6)) / per), u = ((t - S0(6)) % per) / per; place(sis, 1.0, -3.4, 0.6); P(sis, t, [[0, n % 2 ? 'surprised' : 'nervous']], gesture('hold', t, S0(6) - 0.3, D(6) + 1), 4); inHand(sis, pan, -0.55, 1.0, 0.6);
    cake.visible = true; const fl = seg(u, 0.1, 0.4), dr = seg(u, 0.45, 0.8); cake.position.set(pan.position.x + 0.2 * dr, pan.position.y + 0.06 + 0.9 * Math.sin(Math.PI * fl) - (pan.position.y - 0.03) * dr, pan.position.z - 0.5 * dr); cake.rotation.x = fl * 3.1; if (u > 0.85) rwA = 0.7;
    place(hero, -2.4, 0.4, Math.PI + 0.2); P(hero, t, [[S0(6), 'neutral'], [MID(6, 0.5), 'blank']], gesture('facepalm', t, MID(6, 0.65), D(6) * 0.4), 1, { sit: 1 });
    camLerp(IN, t, S0(6), S1(6) + 0.3, V(4.2, 2.0, -0.6), V(3.8, 1.95, -1.0), V(0.6, 1.1, -3.4), V(0.6, 1.1, -3.4), 0.02); IN.focus(4.5, 0.0006); label = `PANCAKE x${Math.min(6, n + 1)}`; items(sis, hero); });
  // 7. then came the winter festival and the giant tree lighting (wide, crowd in front of the tree)
  shot(S0(7), DY, (t) => { starTop(); grandma(t, [[S0(7), 'smile']], null); watchers(t, () => [[S0(7), 'excited']], (i) => gesture('pointUp', t, S0(7) + 0.2 * i, D(7)));
    camLerp(DY, t, S0(7), S1(7) + 0.3, V(T.x + 0.4, 3.0, T.z - 22), V(T.x + 0.3, 3.6, T.z - 19), V(T.x, 4.0, T.z), V(T.x, 4.6, T.z), 0.02); DY.focus(16, 0.0002); snow = 1; label = 'WINTER FESTIVAL'; items(...CROWD, gma); });
  // 8. the mayor climbed the ladder with the golden star
  shot(S0(8), DY, (t) => { const h = 3.2 * seg(t, S0(8), S1(8)); mayorOn(t, h, [[S0(8), 'proud']], gesture('pointUp', t, S0(8), D(8) + 1)); inHand(mayor, star, -0.62, 2.5, 0.2); star.rotation.set(0, 0, 0); grandma(t, [[S0(8), 'smile']], null);
    camLerp(DY, t, S0(8), S1(8) + 0.3, V(LAD.x - 3.6, 2.0, LAD.z - 6.6), V(LAD.x - 3.0, 3.4, LAD.z - 6.0), V(LAD.x, 2.0, LAD.z), V(LAD.x, 4.4, LAD.z), 0.02); DY.focus(7, 0.0005); snow = 1; label = 'THE GOLDEN STAR'; items(); });
  // 9. the ladder shook, and the star fell, right toward grandma
  const fallScene = (t, a, tShake, tFall, opts = {}) => { const sh = seg(t, tShake, tShake + 0.2) * (1 - seg(t, tFall + 0.5, tFall + 0.8)); ladder.rotation.z = 0.08 * Math.sin(t * 40) * sh; mayorOn(t, 3.2, [[a, 'proud'], [tShake, 'scared'], [tFall, 'terrified']], gesture('panic', t, tShake, 2)); mayor.root.position.x += 0.05 * Math.sin(t * 40) * sh;
    const k = seg(t, tFall, tFall + 0.9); if (t < tFall) { inHand(mayor, star, -0.62, 2.5, 0.2); star.rotation.set(0, 0, 0); } else starFall(clamp((t - tFall) / 0.9));
    grandma(t, [[a, opts.gmaE ?? 'smile'], [tFall + 0.2, 'terrified']], gesture('holdHead', t, tFall + 0.2, 1.5)); return k; };
  shot(S0(9), DY, (t) => { fallScene(t, S0(9), BEATS.shake, BEATS.fall9); watchers(t, () => [[S0(9), 'excited'], [BEATS.fall9 + 0.1, 'shock']], (i) => gesture('coverMouth', t, BEATS.fall9 + 0.1, 1.5), 2);
    camLerp(DY, t, S0(9), S1(9) + 0.3, V(T.x + 3.6, 2.2, T.z - 14.0), V(T.x + 3.2, 2.6, T.z - 13.0), V(T.x - 0.2, 4.4, T.z - 2), V(T.x + 0.6, 2.4, T.z - 4), 0.03); DY.focus(10, 0.0004); snow = 1; label = t > BEATS.fall9 ? 'GRANDMA!' : null; items(...CROWD.slice(0, 2)); });
  // 10 + 11. so the mayor rewound / grandma rewound: and it fell again (REWIND, then the same fall)
  const again = (i, rw, who) => shot(S0(i), DY, (t) => { const rev = t >= rw && t < rw + RD; if (rev) { rwA = 1; const k = 1 - (t - rw) / RD; starFall(k); mayorOn(t, 3.2, [[0, 'terrified']], null); grandma(t, [[0, 'terrified']], null); }
    else if (t < rw) { starFall(1); mayorOn(t, 3.2, [[0, 'terrified']], null); grandma(t, [[0, 'terrified']], null); }
    else fallScene(t, rw + RD, rw + RD + 0.15, rw + RD + 0.45, { gmaE: 'nervous' });
    const c = who === 'mayor' ? mayor : gma; close(DY, c, t, S0(i), S1(i) + 0.3, 3.6, 3.0, who === 'mayor' ? 0.6 : 0.25, who === 'mayor' ? -0.6 : 0.2, 0.03, who === 'mayor' ? -0.2 : -0.05);
    loopN = 0; snow = 1; label = t < rw + RD ? (who === 'mayor' ? 'MAYOR: REWIND' : 'GRANDMA: REWIND') : 'AGAIN?!'; items(); });
  again(10, BEATS.rw10, 'mayor'); again(11, BEATS.rw11, 'gma');
  // 12. then the whole town rewound at once, and time got stuck in a loop (wide, everyone, LOOP counter)
  const LOOPT = 2.2; // seconds per visible loop in the montage
  const loopFall = (t, a) => { const u = ((t - a) % LOOPT + LOOPT) % LOOPT; if (u > LOOPT - RD) { rwA = 1; starFall(1 - (u - (LOOPT - RD)) / RD); mayorOn(t, 3.2, [[0, 'terrified']], null); grandma(t, [[0, 'terrified']], null); } else { const tt = a + Math.floor((t - a) / LOOPT) * LOOPT; fallScene(t, tt, tt + 0.1, tt + 0.5, { gmaE: 'smile' }); } return Math.floor((t - a) / LOOPT); };
  shot(S0(12), DY, (t) => { if (t < BEATS.rw12) { starFall(1); mayorOn(t, 3.2, [[0, 'terrified']], null); grandma(t, [[0, 'terrified']], null); watchers(t, () => [[0, 'shock']], (i) => gesture('pointUp', t, S0(12), 1.2)); }
    else { const n = loopFall(t, BEATS.rw12); loopN = 1 + n; watchers(t, () => [[0, ((t - BEATS.rw12) % LOOPT) > 0.6 ? 'shock' : 'excited']], null); }
    if (t > BEATS.rw12 && t < BEATS.rw12 + RD) rwA = 1;
    camLerp(DY, t, S0(12), S1(12) + 0.3, V(T.x - 6.0, 6.4, T.z - 20), V(T.x - 5.0, 7.0, T.z - 18), V(T.x, 3.0, T.z - 3), V(T.x, 3.2, T.z - 3), 0.02); DY.focus(14, 0.0002); snow = 1; label = t > BEATS.rw12 ? 'STUCK IN A LOOP' : 'EVERYBODY REWINDS'; items(...CROWD); });
  // 13. the same ten seconds. over. and over. and over. (fast montage, counter jumps)
  shot(S0(13), DY, (t) => { const n = loopFall(t, S0(13) - 0.3), cams = [[V(T.x + 4, 1.4, T.z - 9), V(CH.x, 2.0, CH.z)], [V(T.x - 4.5, 6.5, T.z - 7), V(T.x, 5, T.z)], [V(CH.x + 2.6, 1.3, CH.z - 3.2), V(CH.x, 1.2, CH.z)]], cc = cams[Math.max(0, n) % 3];
    shoot(DY, cc[0], cc[1], t, 0.03); DY.focus(cc[0].distanceTo(cc[1]), 0.0006); loopN = [7, 58, 129, 211][clamp(n + 1, 0, 3)]; snow = 1; label = 'OVER AND OVER'; items(); });
  // 14. nobody else remembered; every time was the first time for them (crowd: same fresh shock every loop)
  shot(S0(14), DY, (t) => { const u = ((t - S0(14)) % LOOPT + LOOPT) % LOOPT; if (u > LOOPT - RD) rwA = 1; starTop();
    watchers(t, () => [[0, u > 0.5 && u < LOOPT - RD ? 'shock' : 'excited']], (i) => u > 0.5 && u < LOOPT - RD ? gesture('coverMouth', u + 50, 50.5, 1.0) : null);
    camLerp(DY, t, S0(14), S1(14) + 0.3, V(T.x - 1.0, 1.9, T.z - 15.6), V(T.x - 0.8, 1.8, T.z - 14.8), V(T.x - 1.0, 1.4, T.z - 10.6), V(T.x - 1.0, 1.4, T.z - 10.6), 0.02); DY.focus(4.6, 0.0006); loopN = 240 + Math.floor((t - S0(14)) / LOOPT); snow = 1; label = 'FIRST TIME. AGAIN.'; items(...CROWD); });
  // 15. by loop three hundred, I knew every single move by heart (hero close-up, bored -> determined)
  shot(S0(15), DY, (t) => { place(hero, T.x + 3.0, T.z - 11.4, Math.PI - 0.1); P(hero, t, [[S0(15), 'sleepy'], [MID(15, 0.55), 'determined']], [gesture('lookAround', t, S0(15), D(15) * 0.5), gesture('nodYes', t, MID(15, 0.6), 1)], 1); starTop();
    close(DY, hero, t, S0(15), S1(15) + 0.3, 3.0, 2.5, 0.3, 0.15); loopN = 300; snow = 1; label = 'EVERY MOVE BY HEART'; items(hero); });
  // 16. so I walked through the crowd and pushed grandma's chair one step to the left
  shot(S0(16), DY, (t) => { const tp = BEATS.push, w = seg(t, S0(16), tp - 0.3), cx = CH.x - 1.4 * seg(t, tp - 0.2, tp + 0.3);
    place(hero, lerp(T.x + 2.4, CH.x + 0.2, w), lerp(T.z - 11.0, CH.z - 0.95, w), 0.0); hero.pose({ t, gait: 1 - w, dist: w * 10, blink: autoBlink(t, 1), ...exprAt(t, [[S0(16), 'determined']]), ...(t > tp - 0.4 ? mixPose(gesture('stop', t, tp - 0.4, 1.2)) : {}) }); hero.root.position.x += cx - CH.x;
    grandma(t, [[S0(16), 'smile'], [tp, 'surprised']], null, cx); watchers(t, () => [[0, 'excited']], null, 2);
    ladder.visible = true; place(mayor, LAD.x, LAD.z - 0.55 - 0.8, 0, 3.2); P(mayor, t, [[0, 'proud']], gesture('pointUp', t, S0(16), D(16) + 1), 6); inHand(mayor, star, -0.62, 2.5, 0.2);
    camLerp(DY, t, S0(16), S1(16) + 0.3, V(T.x + 6.4, 2.0, T.z - 14.0), V(T.x + 5.4, 1.9, T.z - 12.2), V(T.x + 1.6, 1.0, T.z - 8), V(CH.x - 0.6, 1.0, CH.z - 0.6), 0.02); DY.focus(8, 0.0004); loopN = 301; snow = 1; label = 'ONE STEP LEFT'; items(hero, gma, ...CROWD.slice(0, 2)); });
  // 17. then I caught the star with one hand (low hero shot, star drops into his raised hand)
  shot(S0(17), DY, (t) => { const tc = BEATS.catch, k = clamp((t - (tc - 0.9)) / 0.9), hx = CH.x - 0.6; place(hero, hx, CH.z - 1.0, Math.PI - 0.2); P(hero, t, [[S0(17), 'determined'], [tc, 'proud']], gesture('pointUp', t, tc - 0.7, D(17)), 1);
    grandma(t, [[S0(17), 'surprised']], null, CH.x - 1.4); if (t < tc) { star.visible = true; const e = k * k; star.position.set(lerp(T.x, hx - 0.2, k), lerp(TOP + 0.6, 2.45, e), lerp(T.z, CH.z - 1.0, k)); star.rotation.z = k * 6; } else inHand(hero, star, -0.62, 2.55, 0.1);
    sparkAt(pt(hx - 0.2, 2.5, CH.z - 1.0), t, tc); camLerp(DY, t, S0(17), S1(17) + 0.3, V(hx - 1.4, 0.7, CH.z - 4.2), V(hx - 1.2, 0.7, CH.z - 3.8), V(hx, 1.8, CH.z - 1.0), V(hx, 2.0, CH.z - 1.0), 0.02); DY.focus(3.4, 0.0008); loopN = 301; snow = 1; label = t > tc ? 'CAUGHT IT' : null; items(hero, gma); });
  // 18. the loop broke; the tree lit up; the whole town cheered
  let lit = 0;
  shot(S0(18), DY, (t) => { lit = seg(t, BEATS.lit, BEATS.lit + 0.4); starTop(); flashA = 0.5 * seg(t, BEATS.lit, BEATS.lit + 0.1) * (1 - seg(t, BEATS.lit + 0.15, BEATS.lit + 0.6));
    watchers(t, () => [[S0(18), 'shock'], [BEATS.cheer, 'excited']], (i) => gesture('cheer', t, BEATS.cheer + 0.08 * i, D(18))); place(hero, T.x + 0.4, T.z - 7.6, Math.PI); P(hero, t, [[S0(18), 'proud'], [BEATS.cheer, 'laugh']], gesture('cheer', t, BEATS.cheer, D(18)), 1);
    for (let k = 0; k < 6; k++) sparkAt(pt(T.x - 2.5 + k, 3 + (k % 3) * 2, T.z - 2), t, BEATS.lit + 0.07 * k);
    camLerp(DY, t, S0(18), S1(18) + 0.3, V(T.x + 0.6, 2.4, T.z - 21), V(T.x + 0.4, 3.6, T.z - 18), V(T.x, 4.0, T.z), V(T.x, 4.6, T.z), 0.02); DY.focus(14, 0.0002); loopN = t < BEATS.lit ? 301 : 0; snow = 1; label = t > BEATS.lit ? 'LOOP BROKEN' : null; items(hero, ...CROWD); });
  // 19. the mayor let me keep the golden star
  shot(S0(19), DY, (t) => { lit = 1; place(hero, T.x + 0.4, T.z - 7.6, Math.PI - 0.5); place(mayor, T.x - 1.2, T.z - 7.0, Math.PI + 0.6); P(hero, t, [[S0(19), 'happy']], gesture('hold', t, S0(19) - 0.2, D(19) + 1), 1); inHand(hero, star, -0.55, 1.1, 0.6);
    P(mayor, t, [[S0(19), 'smile']], gesture('point', t, S0(19) + 0.1, D(19) * 0.7), 6, { talk: 0.6 }); starTop();
    camLerp(DY, t, S0(19), S1(19) + 0.3, V(T.x + 0.6, 1.7, T.z - 12.2), V(T.x + 0.4, 1.65, T.z - 11.4), V(T.x - 0.3, 1.2, T.z - 7.3), V(T.x - 0.3, 1.2, T.z - 7.3), 0.02); DY.focus(4.4, 0.0006); snow = 1; label = 'MY GOLDEN STAR'; items(hero, mayor); });
  // 20. that night, Zoe walked up and said "I like you" (night, under the lit tree)
  const nightPair = (t, a, zx, zy, ze, he, hg, zg) => { place(hero, T.x + 0.9, T.z - 6.0, -Math.PI / 2 - 0.4); place(zoe, zx, zy, zx < T.x + 0.9 ? Math.PI / 2 + 0.4 : -Math.PI / 2); P(hero, t, he, hg, 1); return zoe; };
  shot(S0(20), NT, (t) => { const w = seg(t, S0(20), S0(20) + 1.2); nightPair(t, S0(20), lerp(T.x - 3.4, T.x - 0.7, w), T.z - 5.8 - 0.2 * (1 - w), null, [[S0(20), 'neutral'], [BEATS.like, 'shock']], null);
    zoe.pose({ t, gait: 1 - w, dist: w * 2.7, blink: autoBlink(t, 2), ...exprAt(t, [[S0(20), 'nervous'], [BEATS.like - 0.2, 'embarrassed']]), talk: t > BEATS.like - 0.4 ? 0.8 : 0 });
    camLerp(NT, t, S0(20), S1(20) + 0.3, V(T.x + 0.1, 1.6, T.z - 11.6), V(T.x + 0.1, 1.55, T.z - 10.6), V(T.x + 0.1, 1.2, T.z - 5.9), V(T.x + 0.1, 1.2, T.z - 5.9), 0.02); NT.focus(5, 0.0006); label = t > BEATS.like ? '"I LIKE YOU"' : 'THAT NIGHT'; items(hero, zoe); });
  // 21. then she panicked, and rewound it (Zoe walks BACKWARD away)
  shot(S0(21), NT, (t) => { const tr = BEATS.rw21, back = seg(t, tr, tr + RD * 1.6); if (t > tr && t < tr + RD * 1.6) rwA = 1;
    nightPair(t, S0(21), lerp(T.x - 0.7, T.x - 3.4, back), T.z - 5.8 - 0.2 * back, null, [[S0(21), 'shock'], [tr, 'confused']], null);
    zoe.pose({ t, gait: back > 0 && back < 1 ? 1 : 0, dist: -back * 2.7, blink: autoBlink(t, 2), ...exprAt(t, [[S0(21), 'embarrassed'], [MID(21, 0.25), 'scared'], [tr + RD * 1.6, 'neutral']]), ...(t < tr ? mixPose(gesture('panic', t, S0(21), tr - S0(21))) : {}) });
    close(NT, zoe, t, S0(21), S1(21) + 0.3, 3.0, 3.4, 0.3, 0.1); label = t > tr ? 'REWOUND' : 'PANIC'; items(hero, zoe); });
  // 22. but I'm the only one who remembers (hero close-up, smug blush, holding the star)
  shot(S0(22), NT, (t) => { nightPair(t, S0(22), T.x - 3.4, T.z - 6.0, null, [[S0(22), 'smug'], [MID(22, 0.5), 'embarrassed']], gesture('hold', t, S0(22) - 0.2, D(22) + 1)); zoe.root.visible = false; inHand(hero, nstar, -0.55, 1.1, 0.6);
    close(NT, hero, t, S0(22), S1(22) + 0.3, 2.9, 2.4, -0.4, 0.1); label = 'I REMEMBER'; items(hero); });
  shot(S0(23), DY, (t) => hook(t, S0(23), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const PROPS = [star, ladder, chair, cup, pan, cake];
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; o.rotation.set(o === ladder ? -0.25 : 0, 0, 0); });
    nstar.position.set(T.x, TOP + 0.6, T.z); nstar.rotation.set(0, 0, 0); curItems = []; sparks = []; label = null; flashA = 0; rwA = 0; loopN = 0; snow = 0; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const L = curStage === NT ? 1 : lit * (i >= 18 ? 1 : 0); bulbMs.forEach((m, k) => { m.emissiveIntensity = 2.2 * L * (0.75 + 0.25 * Math.sin(t * 3 + k)); }); treeGlow.intensity = 30 * L; starM.emissiveIntensity = 0.6 + 1.6 * L;
      R.toneMappingExposure = curStage.expo;
      if (curStage === DY) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      if (snow > 0) { ctx.save(); ctx.fillStyle = '#ffffff'; for (let k = 0; k < 70; k++) { const s1 = Math.abs(Math.sin(k * 12.9898) * 43758.5) % 1, s2 = Math.abs(Math.sin(k * 78.233) * 12345.6) % 1, sp = 0.05 + 0.08 * s2;
        const y = ((s1 * 1.3 + t * sp) % 1.05) * H, x = (s2 * W + Math.sin(t * 0.8 + k) * W * 0.02) % W; ctx.globalAlpha = 0.3 + 0.45 * s2; ctx.beginPath(); ctx.arc(x, y, W * (0.002 + 0.004 * s2), 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      // VHS rewind look: blue tint, scanlines, tearing bands, "<< REWIND"
      if (rwA > 0) { ctx.save(); ctx.fillStyle = `rgba(60,110,255,${0.16 * rwA})`; ctx.fillRect(0, 0, W, H); ctx.fillStyle = `rgba(0,0,0,${0.18 * rwA})`; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
        for (let k = 0; k < 3; k++) { const y = ((t * 1.7 + k * 0.37) % 1) * H; ctx.fillStyle = `rgba(255,255,255,${0.18 * rwA})`; ctx.fillRect(0, y, W, H * 0.012); }
        ctx.globalAlpha = rwA; ctx.font = `900 ${W * 0.075}px Nunito`; ctx.textBaseline = 'middle'; ctx.lineWidth = W * 0.012; ctx.strokeStyle = '#0b0f1e'; const tx = W * 0.08, ty = H * 0.19; ctx.strokeText('◀◀ REWIND', tx, ty); ctx.fillStyle = '#ffffff'; ctx.fillText('◀◀ REWIND', tx, ty); ctx.restore(); }
      if (loopN > 0) { ctx.save(); ctx.font = `900 ${W * 0.06}px Nunito`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; const txt = `LOOP #${loopN}`; const w = ctx.measureText(txt).width + W * 0.06; ctx.fillStyle = 'rgba(178,24,43,0.9)'; ctx.beginPath(); ctx.roundRect(W * 0.94 - w, H * 0.17, w, W * 0.1, W * 0.03); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillText(txt, W * 0.91, H * 0.17 + W * 0.052); ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['rewind', 'rewound', 'except', 'coffee', 'dumb', 'wrong', 'perfect', 'me', 'tripped', 'said', 'remembers', 'pancake', 'six', 'festival', 'tree', 'golden', 'star', 'grandma', 'again', 'loop', 'over', 'first', 'hundred', 'heart', 'left', 'caught', 'broke', 'cheered', 'keep', 'like', 'panicked', 'only'] });
      if (t > S1(23) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(23) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
