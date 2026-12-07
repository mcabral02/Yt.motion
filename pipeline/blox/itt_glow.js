// In This Town ep.30 "when you're happy, you glow... everybody except me" (Premise rule: everyone has it, the narrator is the exception;
// the winter blackout where his worst joke lit up Main Street and brought his lost little brother home). Complete one-part story. Kit v7 (template: itt_poof.js).
import { THREE, tex, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, mat, car, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './glow_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const wordAt = (i, re, f) => { const h = WORDS.filter((w) => re.test(w.w) && w.s >= S0(i) - 0.05 && w.s < S1(i)).map((w) => w.s); return h.length ? h[0] : MID(i, f); };
// moments shared with sound.py (same formulas there)
export const BEATS = { glow0: MID(0, 0.35), grade: MID(1, 0.18), love: wordAt(1, /^love/i, 0.6), town: MID(2, 0.5), joke6: MID(6, 0.6), out: wordAt(8, /^power/i, 0.75), scream: MID(11, 0.15), climb: MID(14, 0.3), punch: wordAt(15, /^because/i, 0.62), laugh1: MID(16, 0.08), laugh2: MID(16, 0.4), laugh3: MID(16, 0.72), runway: MID(17, 0.5), hug: MID(19, 0.3), gasp: MID(19, 0.7), first: MID(20, 0.15) };

export function build(gl, W, H, opt = {}) {
  const N = makeStage(gl, W, H, { ...opt, night: true, fov: 42, shadowBox: 24, dof: true, exposure: 1.85, hemi: 2.6, sunI: 3.6, env: 0.8 });
  const R = N.renderer;
  const IN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 12, dof: true });
  N.expo = 1.85; IN.expo = 1.05;
  const town = buildTown(N.scene, { clear: [-40, 45] });
  const NS = N.scene, IS = IN.scene;
  // winter: the kit's cached grass material is the very one the baked town uses -> turn it to snow
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 110, 110) }).color.set('#e8eef6');
  const streetLamp = mat('#fff3c4', { emissive: '#ffe9a0', ei: 0.9 }), porch = mat('#fff3c4', { emissive: '#ffe9a0', ei: 0.8 });
  const winM = mat('#a9dcff', { rough: 0.2, coat: 0.6, emissive: '#6fc3ff', ei: 0.22 }); winM.emissive.set('#ffc46b');
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); };

  // ---------- outdoor: the parked car (hero climbs on it), the park past the end of the street, the power company sign ----------
  const CAR = V(-2.2, 0, 24), ROOF = 2.0;
  const pc = car('#3a86ff'); pc.position.set(CAR.x, 0.02, CAR.z); NS.add(pc);
  const PK = V(-4, 0, 62);
  for (const [x, z, s] of [[-6, -4, 1.1], [5, -2, 1.0], [-9, 6, 1.2], [8, 7, 1.1], [0, 12, 1.3], [-12, -1, 0.9], [11, -6, 1.0]]) { const g = new THREE.Group(); g.position.set(PK.x + x, 0, PK.z + z); g.add(at(rbox(0.6, 2.4, 0.6, PAL.trunk, 0.08), 0, 1.2, 0)); for (let k = 0; k < 3; k++) g.add(at(rbox(3.4 - k * 0.9, 1.4, 3.4 - k * 0.9, k ? '#2f6b3f' : '#2a5e38', 0.2), 0, 2.6 + k * 1.2, 0)); for (let k = 0; k < 3; k++) g.add(at(rbox(3.0 - k * 0.9, 0.18, 3.0 - k * 0.9, '#f4f7fb', 0.08), 0, 3.35 + k * 1.2, 0)); g.scale.setScalar(s); NS.add(g); }
  NS.add(at(rbox(6, 1.6, 4, '#eef3f8', 0.8), PK.x + 2, 0.4, PK.z + 3)); // snow hill
  const sled = new THREE.Group(); sled.add(at(rbox(0.6, 0.08, 1.3, '#d62828', 0.04), 0, 0.22, 0)); for (const s of [-1, 1]) sled.add(at(rbox(0.06, 0.06, 1.4, '#3a3d44', 0.02), s * 0.25, 0.08, 0.05)); NS.add(sled);
  { const s = sign('TOWN PARK', '#2f4f3a', '#f4f1ea', 2.4, 0.6, 0.55); s.position.set(PK.x + 4.2, 1.6, PK.z - 7.9); NS.add(s); NS.add(at(cyl(0.06, 0.06, 1.6, '#3a3d44'), PK.x + 3.2, 0.8, PK.z - 7.95)); NS.add(at(cyl(0.06, 0.06, 1.6, '#3a3d44'), PK.x + 5.2, 0.8, PK.z - 7.95)); }
  logoOn(NS, PK.x + 6.0, 1.6, PK.z - 7.9, 0.6);
  // power company billboard on the left sidewalk near the car
  const PW = new THREE.Group(); PW.position.set(-10.4, 0, CAR.z + 3.5); PW.rotation.y = Math.PI / 2;
  PW.add(at(rbox(4.2, 2.2, 0.15, '#0E1630', 0.04), 0, 3.0, 0)); for (const s of [-1, 1]) PW.add(at(cyl(0.08, 0.08, 2.0, '#3a3d44'), s * 1.6, 1.0, 0));
  { const s = sign('TOWN POWER CO.', '#0E1630', '#FFB547', 3.9, 0.8, 0.55); s.position.set(0, 3.55, 0.09); PW.add(s); } { const s = sign('JOKE NIGHT 8 PM', '#0E1630', '#4FD6E8', 3.9, 0.7, 0.5); s.position.set(0, 2.65, 0.09); PW.add(s); }
  logoOn(PW, 1.7, 2.1, 0.1, 0.5); PW.visible = false; NS.add(PW);

  // ---------- indoor: birthday room (x=0) and classroom (x=-40) ----------
  room(IS, { w: 12, d: 10, window: 'left', wall: '#e8d9c4', floor: '#a7713f' }); light(IS, 0); light(IS, 3, 1);
  IS.add(at(rbox(2.6, 0.12, 1.4, '#b9793d', 0.03), 0, 1.0, -1.6)); for (const [x, z] of [[-1.1, -2.1], [1.1, -2.1], [-1.1, -1.1], [1.1, -1.1]]) IS.add(at(rbox(0.1, 0.95, 0.1, '#7a5232', 0.02), x, 0.48, z));
  const cake = new THREE.Group(); cake.add(at(cyl(0.42, 0.42, 0.34, '#f4d1dc'), 0, 0.17, 0)); cake.add(at(cyl(0.44, 0.44, 0.06, '#ffffff'), 0, 0.35, 0)); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; cake.add(at(cyl(0.025, 0.025, 0.18, '#4FD6E8'), Math.cos(a) * 0.24, 0.47, Math.sin(a) * 0.24)); cake.add(at(ball(0.04, '#ffd23f', { emissive: '#ffb347', ei: 2 }), Math.cos(a) * 0.24, 0.6, Math.sin(a) * 0.24)); }
  cake.position.set(0, 1.06, -1.6); IS.add(cake);
  { const s = sign('HAPPY BIRTHDAY', '#e63946', '#ffffff', 3.6, 0.6, 0.55); s.position.set(0, 3.7, -4.88); IS.add(s); } logoOn(IS, 3.6, 2.8, -4.86, 0.8);
  room(IS, { w: 12, d: 10, window: 'left', wall: '#d6e4c9', floor: '#a7713f' }).group.position.x = -40; light(IS, -40);
  IS.add(at(rbox(5, 2.2, 0.08, '#2f4f3a', 0.02), -40, 2.6, -4.86)); IS.add(at(rbox(5.3, 2.5, 0.05, '#7a5232', 0.02), -40, 2.6, -4.9));
  { const s = sign('TEST DAY', '#2f4f3a', '#ffffff', 2.4, 0.6, 0.6); s.position.set(-40, 3.3, -4.8); IS.add(s); } logoOn(IS, -36.6, 3.4, -4.86, 0.8);
  IS.add(at(rbox(1.2, 0.08, 0.8, '#b9793d', 0.02), -39.0, 0.95, -0.2)); for (const s of [-1, 1]) IS.add(at(rbox(0.06, 0.92, 0.7, '#5a5f6a', 0.02), -39.0 + s * 0.55, 0.46, -0.2));
  // props: test paper, joke book, hand mic
  const paper = decal(textTex((c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9ab'; c.lineWidth = 4; for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(w * 0.1, h * (0.35 + k * 0.08)); c.lineTo(w * 0.9, h * (0.35 + k * 0.08)); c.stroke(); } c.fillStyle = '#e63946'; c.font = `900 ${h * 0.3}px Nunito`; c.textAlign = 'center'; c.fillText('A+', w * 0.7, h * 0.3); }, 360, 460), 0.5, 0.64);
  paper.material.side = THREE.DoubleSide; IS.add(paper);
  const book = new THREE.Group(); book.add(rbox(0.5, 0.66, 0.12, '#e63946', 0.03)); { const s = decal(textTex((c, w, h) => { c.fillStyle = '#e63946'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23f'; c.font = `900 ${h * 0.16}px Nunito`; c.textAlign = 'center'; c.fillText('1001', w / 2, h * 0.35); c.fillText('BAD', w / 2, h * 0.55); c.fillText('JOKES', w / 2, h * 0.75); }, 300, 400), 0.46, 0.6); s.position.z = 0.065; book.add(s); } NS.add(book);
  const handMic = new THREE.Group(); handMic.add(at(cyl(0.035, 0.03, 0.3, '#2b2b33'), 0, 0, 0)); handMic.add(at(ball(0.07, '#c9ccd4', { metal: 0.7, rough: 0.3 }), 0, 0.18, 0)); NS.add(handMic);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[2], hair: '#2b1d14', hair2: '#4a2f1b', style: 'blkMessy', shirt: '#2f8f9a', top: 'hoodie', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550', hat: 'beanie', hatColor: '#e63946' });
  const leo = makeChar({ name: 'leo', height: 0.62, skin: PAL.skins[2], hair: '#2b1d14', style: 'blkSwoop', shirt: '#ffb703', top: 'hoodie', face: 'blkWide', pants: '#3a3d44' });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[2], hair: '#3a2618', hair2: '#5a3a22', style: 'blkBob', shirt: '#9b5de5', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#26262c' });
  const P1 = makeChar({ name: 'p1', skin: PAL.skins[0], hair: '#c9a046', style: 'blkSwoop', shirt: '#e76f51', top: 'jacket', inner: '#ffffff', face: 'blkSharp', pants: '#3a3d44', hat: 'beanie', hatColor: '#3a86ff' });
  const P2 = makeChar({ name: 'p2', skin: PAL.skins[4], hair: '#1d1b1f', hair2: '#33241a', style: 'blkLong', shirt: '#2a9d8f', top: 'hoodie', face: 'blkWide', lash: true, pants: '#26262c' });
  const P3 = makeChar({ name: 'p3', skin: PAL.skins[3], hair: '#9a9a9a', style: 'blkBuzz', shirt: '#6b4a2f', top: 'jacket', inner: '#f4f4f4', face: 'blkTired', moustache: true, pants: '#26262c' });
  const P4 = makeChar({ name: 'p4', skin: PAL.skins[1], hair: '#b5451d', style: 'blkSpikes', shirt: '#7bc043', top: 'hoodie', face: 'blkSmug', pants: '#3d5a80', hat: 'capBack', hatColor: '#ffb703' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#1d1b1f', style: 'blkBob', shirt: '#ff8fb1', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[0], hair: '#e0b85a', style: 'blkSpikes', shirt: '#3a86ff', face: 'blkSharp', pants: '#26262c' });
  const teacher = makeChar({ name: 'teacher', skin: PAL.skins[1], hair: '#5a3a22', style: 'blkLong', shirt: '#2a9d8f', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, glasses: true, pants: '#3d5a80' });
  const CROWD = [P1, P2, P3, P4, K1, K2];
  const ALL = [hero, leo, mom, teacher, ...CROWD];
  const GC = ['#ffd27a', '#ff9ec7', '#8fe3ff', '#ffe37a', '#b7ff8a', '#ffb36b', '#d7a6ff'];

  // ---------- glow: point lights from a fixed pool + a 2D halo ----------
  const POOL = (sc, n) => Array.from({ length: n }, () => { const p = new THREE.PointLight('#ffd27a', 0, 7, 1.6); sc.add(p); return p; });
  const LN = POOL(NS, 10), LI = POOL(IS, 4);
  let glows = [];
  const glow = (c, k, col = '#ffd27a') => { if (k > 0.01 && c.root.visible) glows.push([c, k, col]); };

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = N, curItems = [], sparks = [], label = null, black = 0, snow = 0, flashA = 0, far = null;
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
  // a line of glowing townsfolk on the right sidewalk around z (faces the road)
  const lineUp = (t, z, e, g, k = 1, n = 6) => CROWD.slice(0, n).forEach((c, i) => { place(c, 1.6 + (i % 2) * 1.2, z - 7.5 + i * 3.0, -Math.PI / 2 + 0.25 * ((i % 3) - 1)); P(c, t, e(i), g ? g(i) : null, i + 3); glow(c, typeof k === 'function' ? k(i) : k, GC[i]); });

  // 0 + 23. hook: snowy night street, everybody glows, the hero (no glow) shrugs in the middle (last shot loops into this)
  const hook = (t, a, b, back) => { const tg = back ? a : BEATS.glow0;
    place(hero, 1.9, 5.5, -Math.PI / 2 - 0.3); P(hero, t, [[a, 'neutral'], [tg + 0.6, 'confused']], gesture('shrug', t, tg + 0.7, 1.6), 1);
    [P1, P2, K1].forEach((c, i) => { place(c, [1.4, 2.5, 1.1][i], 5.5 + [-2.4, 2.2, 4.0][i], -Math.PI / 2 + [0.4, -0.3, -0.5][i]); P(c, t, [[a, 'smile'], [tg, ['laugh', 'happy', 'excited'][i]]], i === 0 ? gesture('clap', t, tg, 2) : null, i + 3); glow(c, seg(t, tg - 0.2, tg + 0.3), GC[i]); });
    camLerp(N, t, a, b, back ? V(-8.4, 2.6, 6.4) : V(-7.4, 2.4, 6.2), back ? V(-7.4, 2.4, 6.2) : V(-8.4, 2.6, 6.4), V(1.8, 1.3, 6.2), V(1.8, 1.3, 6.2), 0.02);
    N.focus(9.5, 0.0006); snow = 1; items(hero, P1, P2, K1); label = !back && t > MID(0, 0.65) ? 'EXCEPT ME' : null; };
  shot(0, N, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. good grade? glow. fall in love? glow so bright it's embarrassing
  shot(S0(1), IN, (t) => { const tg = BEATS.grade, cut = (tg + BEATS.love) / 2 + 0.2;
    if (t < cut) { place(K2, -39.0, 0.5, Math.PI, 0); P(K2, t, [[S0(1), 'nervous'], [tg + 0.2, 'excited']], gesture('cheer', t, tg + 0.3, 1.2), 4, { sit: 1 }); inHand(K2, paper, 0, 1.25, 0.6); paper.rotation.y = 0; glow(K2, seg(t, tg + 0.2, tg + 0.5), '#ffe37a');
      place(teacher, -41.0, -1.4, 0.7); P(teacher, t, [[S0(1), 'neutral'], [tg, 'smile']], null, 6);
      camLerp(IN, t, S0(1), cut, V(-37.4, 1.9, -2.6), V(-37.6, 1.8, -2.2), V(-39.0, 1.1, 0.4), V(-39.0, 1.1, 0.4), 0.02); IN.focus(2.6, 0.001); label = 'GOOD GRADE?'; items(K2, teacher); curStage = IN; }
    else { curStage = N; place(P2, 1.6, -18.0, Math.PI); place(P4, 1.6, -20.0, 0); P(P2, t, [[cut, 'smile'], [BEATS.love, 'embarrassed']], null, 4); P(P4, t, [[cut, 'smile'], [BEATS.love, 'happy']], null, 5);
      const k = 0.5 + 1.6 * seg(t, BEATS.love, BEATS.love + 0.4); glow(P2, k, '#ff7fb6'); glow(P4, k, '#ff7fb6');
      place(P3, 3.0, -23.5, -0.5); P(P3, t, [[cut, 'neutral'], [BEATS.love + 0.2, 'disgusted']], gesture('stop', t, BEATS.love + 0.2, 1.5), 6);
      camLerp(N, t, cut, S1(1) + 0.3, V(-2.4, 1.8, -16.2), V(-2.0, 1.7, -16.8), V(1.6, 1.2, -19.6), V(1.6, 1.3, -19.6), 0.02); N.focus(4.6, 0.0006); snow = 1; label = t > BEATS.love + 0.2 ? 'TOO BRIGHT' : 'FALL IN LOVE?'; flashA = 0.35 * seg(t, BEATS.love, BEATS.love + 0.2) * (1 - seg(t, BEATS.love + 0.3, BEATS.love + 0.8)); items(P2, P4, P3); } });
  // 2. at night the whole town lights up like a Christmas tree (high wide over the street)
  shot(S0(2), N, (t) => { lineUp(t, -6, () => [[S0(2), 'happy']], null, (i) => seg(t, S0(2) + 0.15 * i, S0(2) + 0.15 * i + 0.4));
    [mom, P3].forEach((c, i) => { place(c, -9.8, -8 + i * 6, Math.PI / 2); P(c, t, [[S0(2), 'smile']], null, 8 + i); glow(c, seg(t, BEATS.town, BEATS.town + 0.4), GC[5 + i]); });
    camLerp(N, t, S0(2), S1(2) + 0.3, V(-4.0, 9.5, 14.0), V(-4.0, 10.5, 11.5), V(-3.0, 0.5, -6.0), V(-3.0, 0.5, -8.0), 0.03); N.focus(16, 0.0002); snow = 1; label = 'LIKE A CHRISTMAS TREE'; items(...CROWD, mom); });
  // 3. but me? I never glow. not even on my birthday (birthday room)
  shot(S0(3), IN, (t) => { place(hero, 0, 0.4, 0); P(hero, t, [[S0(3), 'neutral'], [MID(3, 0.6), 'blank']], gesture('shrug', t, MID(3, 0.5), D(3) * 0.5), 1);
    [[mom, -1.5, -2.9, 0.3], [leo, 1.5, -2.7, -0.3]].forEach(([c, x, z, y], i) => { place(c, x, z, y); P(c, t, [[S0(3), 'happy']], gesture('clap', t, S0(3) + 0.2 * i, D(3)), 3 + i); glow(c, 1, GC[i]); });
    close(IN, hero, t, S0(3), S1(3) + 0.3, 4.2, 3.4, 0.15, 0.3, 0.02, -0.6); label = t > MID(3, 0.6) ? 'NOT EVEN ON MY BIRTHDAY' : 'NEVER GLOW'; items(hero, mom, leo); });
  // 4. so everybody thinks I'm the saddest kid in town (neighbours whisper and point)
  shot(S0(4), N, (t) => { place(hero, 1.9, -30, 0.2); P(hero, t, [[S0(4), 'neutral']], null, 1);
    place(hero, 2.7, -30, 0.1); [[P3, 0.9, -26.4, Math.PI + 0.25], [P2, 2.2, -25.6, Math.PI - 0.15]].forEach(([c, x, z, y], i) => { place(c, x, z, y); P(c, t, [[S0(4), 'sad'], [MID(4, 0.5), 'worried']], [gesture('coverMouth', t, S0(4) + 0.1, 1.2), gesture('point', t, MID(4, 0.45), D(4))], 5 + i); glow(c, 0.45, GC[i + 2]); });
    camLerp(N, t, S0(4), S1(4) + 0.3, V(0.6, 2.1, -33.6), V(0.8, 2.0, -33.0), V(1.5, 1.2, -26.0), V(1.5, 1.2, -26.0), 0.02); N.focus(7, 0.0005); P(hero, t, [[S0(4), 'neutral']], null, 1); N.focus(7, 0.0005); snow = 1; label = 'SADDEST KID IN TOWN?'; items(hero, P3, P2); });
  // 5. I'm not sad. I just don't light up. (close-up)
  shot(S0(5), N, (t) => { place(hero, 1.9, -30, 0.2); P(hero, t, [[S0(5), 'neutral'], [MID(5, 0.5), 'smile']], gesture('shrug', t, MID(5, 0.4), D(5)), 1);
    close(N, hero, t, S0(5), S1(5) + 0.3, 2.9, 2.4, -0.2, 0.1); snow = 1; label = t > MID(5, 0.45) ? 'NO LIGHT' : 'NOT SAD'; items(hero); });
  // 6. so I got really good at making other people light up instead (joke to grumpy old man on a box seat -> he glows)
  shot(S0(6), N, (t) => { const tj = BEATS.joke6; place(P3, 2.6, -40.0, -2.2); P(P3, t, [[S0(6), 'angry'], [tj, 'laugh']], null, 6, { sit: 1 }); glow(P3, seg(t, tj, tj + 0.4), '#ffd27a');
    N.scene.userData.seat ??= (() => { const s = rbox(1.0, 0.6, 0.8, '#7a5232', 0.05); NS.add(s); return s; })(); N.scene.userData.seat.visible = true; N.scene.userData.seat.position.set(2.6, 0.3, -40.0);
    place(hero, 1.0, -41.6, 0.785); P(hero, t, [[S0(6), 'smile'], [tj, 'happy']], gesture('armsOut', t, S0(6) + 0.2, tj - S0(6)), 1, { talk: t < tj ? 0.7 : 0 });
    camLerp(N, t, S0(6), S1(6) + 0.3, V(1.2, 1.7, -46.6), V(1.4, 1.65, -46.0), V(1.8, 1.0, -40.8), V(1.8, 1.0, -40.8), 0.02); N.focus(4.4, 0.0006); snow = 1; label = t > tj ? 'LIGHT UP!' : null; items(P3, hero); });
  // 7. I know every bad joke in the world (hero with the joke book, kids glowing behind)
  shot(S0(7), N, (t) => { place(hero, 1.9, -30, 0.3); P(hero, t, [[S0(7), 'proud']], gesture('hold', t, S0(7) - 0.2, D(7) + 1), 1); inHand(hero, book, -0.4, 1.25, 0.6);
    [K1, K2].forEach((c, i) => { place(c, 0.5 + i * 3.0, -33.6, 0.2 * (i ? -1 : 1)); P(c, t, [[S0(7), 'laugh']], gesture('clap', t, S0(7) + 0.1 * i, D(7)), 3 + i); glow(c, 0.9, GC[i + 1]); });
    close(N, hero, t, S0(7), S1(7) + 0.3, 3.3, 2.8, 0.3, 0.15, 0.02, -0.45); snow = 1; label = 'EVERY BAD JOKE'; items(hero, K1, K2); });
  // 8. the coldest night of the year, and the power went out (street lit -> blackout)
  shot(S0(8), N, (t) => { const to = BEATS.out; black = seg(t, to, to + 0.15);
    lineUp(t, 4, () => [[S0(8), 'neutral'], [to + 0.1, 'shock']], (i) => gesture('lookAround', t, to + 0.2 + 0.1 * i, 1.4), (i) => 0.25 * (1 - black));
    camLerp(N, t, S0(8), S1(8) + 0.3, V(-6.0, 3.2, 20.0), V(-5.6, 3.0, 18.4), V(1.0, 1.0, 2.0), V(1.0, 1.0, 2.0), 0.02); N.focus(14, 0.0003); snow = 1.6; label = t > to ? 'POWER OUT' : '-30°'; items(...CROWD); });
  // 9. no lights, no heat, and everybody was scared (crowd shivers)
  shot(S0(9), N, (t) => { black = 1; [P1, P2, K1].forEach((c, i) => { place(c, 1.4 + i * 1.1, 2.0 + i * 2.3, -Math.PI / 2 + 0.3 * (i - 1)); P(c, t, [[S0(9), 'worried'], [MID(9, 0.6), 'scared']], gesture('holdHead', t, MID(9, 0.5) + 0.1 * i, D(9)), i + 3, { shake: 0.8 }); });
    camLerp(N, t, S0(9), S1(9) + 0.3, V(-2.2, 1.7, 4.6), V(-1.8, 1.6, 4.2), V(2.4, 1.2, 4.2), V(2.4, 1.2, 4.2), 0.02); N.focus(4.8, 0.0006); snow = 1.6; label = 'NO HEAT'; items(P1, P2, K1); });
  // 10. and scared people don't glow (close-up, the last glow fades)
  shot(S0(10), N, (t) => { black = 1; place(P2, 2.0, 4.6, -Math.PI / 2); P(P2, t, [[S0(10), 'worried'], [MID(10, 0.4), 'scared']], null, 4, { shake: 0.8 }); glow(P2, 0.9 * (1 - seg(t, S0(10), MID(10, 0.7))), GC[1]);
    close(N, P2, t, S0(10), S1(10) + 0.3, 2.7, 2.3, 0.2, 0.1); snow = 1.6; label = 'NO GLOW'; items(P2); });
  // 11. my mom ran out screaming; Leo was missing (mom runs down the path from the house)
  shot(S0(11), N, (t) => { black = 1; const u = seg(t, S0(11), S1(11) - 0.4); place(mom, 6.5 - u * 4.6, 15.0, -Math.PI / 2); mom.pose({ t, gait: 1 - seg(t, S1(11) - 0.6, S1(11) - 0.3), dist: u * 4.6, run: 1, blink: autoBlink(t, 3), ...exprAt(t, [[S0(11), 'terrified']]), ...mixPose(gesture('panic', t, S0(11), D(11))) });
    camLerp(N, t, S0(11), S1(11) + 0.3, V(-1.0, 1.8, 13.4), V(-0.6, 1.7, 13.8), V(4.0, 1.4, 15.0), V(2.2, 1.4, 15.0), 0.03); N.focus(4.5, 0.0006); snow = 1.6; label = t > MID(11, 0.5) ? 'LEO IS MISSING' : null; items(mom); });
  // 12. he went sledding in the park, and couldn't find his way home (dark park, Leo alone)
  shot(S0(12), N, (t) => { black = 1; place(leo, PK.x - 1.0, PK.z - 2.0, Math.PI - 0.3); P(leo, t, [[S0(12), 'scared'], [MID(12, 0.6), 'crying']], gesture('lookAround', t, S0(12) + 0.3, D(12)), 7, { shake: 0.5 }); sled.visible = true; sled.position.set(PK.x - 0.2, 0, PK.z - 1.0); sled.rotation.y = 0.4;
    camLerp(N, t, S0(12), S1(12) + 0.3, V(PK.x - 3.6, 2.8, PK.z - 8.6), V(PK.x - 3.0, 2.4, PK.z - 7.6), V(PK.x - 1.0, 0.6, PK.z - 2.0), V(PK.x - 1.0, 0.6, PK.z - 2.0), 0.03); N.focus(7, 0.0005); snow = 1.6; label = 'THE PARK'; items(leo); });
  // 13. pitch black, and nobody could see a thing (very dark street, people groping around)
  shot(S0(13), N, (t) => { black = 1.35; lineUp(t, 2, () => [[S0(13), 'scared']], (i) => gesture(i % 2 ? 'lookAround' : 'stop', t, S0(13) + 0.1 * i, D(13)), 0, 4);
    camLerp(N, t, S0(13), S1(13) + 0.3, V(-2.6, 1.9, 9.0), V(-2.2, 1.8, 8.0), V(1.8, 1.1, -1.0), V(1.8, 1.1, -1.0), 0.02); N.focus(8, 0.0005); snow = 1.6; label = 'PITCH BLACK'; items(...CROWD.slice(0, 4)); });
  // 14. so I climbed on a car and yelled my worst joke ever (low angle)
  shot(S0(14), N, (t) => { black = 1; const tc = BEATS.climb, u = seg(t, S0(14), tc + 0.3);
    place(hero, CAR.x + 1.6 * (1 - u), lerp(0, ROOF, u) + 0.2 * Math.sin(Math.PI * u), CAR.z - 0.4, -0.3); P(hero, t, [[S0(14), 'determined'], [tc + 0.4, 'excited']], [gesture('jump', t, S0(14), tc - S0(14) + 0.2), gesture('armsOut', t, tc + 0.4, D(14))], 1, { talk: t > MID(14, 0.6) ? 0.8 : 0 });
    hero.root.position.set(CAR.x + 1.6 * (1 - u), lerp(0, ROOF, u) + 0.2 * Math.sin(Math.PI * u), CAR.z - 0.4);
    camLerp(N, t, S0(14), S1(14) + 0.3, V(CAR.x + 1.2, 0.8, CAR.z + 5.6), V(CAR.x + 1.0, 0.7, CAR.z + 5.0), V(CAR.x + 0.4, 2.4, CAR.z - 0.4), V(CAR.x, 3.0, CAR.z - 0.4), 0.03); N.focus(5.4, 0.0006); snow = 1.6; label = 'WORST JOKE EVER'; items({ name: 'hero', char: hero, floor: hero.root.position.y }); });
  // 15. why did the snowman call his dog Frost? because Frost bites. (close on the car roof)
  shot(S0(15), N, (t) => { black = 1; place(hero, CAR.x, CAR.z - 0.4, 0.2, ROOF); P(hero, t, [[S0(15), 'excited'], [BEATS.punch, 'laugh']], [gesture('pointUp', t, S0(15) + 0.1, BEATS.punch - S0(15) - 0.2), gesture('armsOut', t, BEATS.punch, D(15))], 1, { talk: 0.8 });
    close(N, hero, t, S0(15), S1(15) + 0.3, 3.0, 2.6, 0.25, -0.5, 0.02, -0.1); snow = 1.6; label = t < BEATS.punch ? 'SNOWMAN\'S DOG: FROST?' : 'BECAUSE FROST BITES'; items({ name: 'hero', char: hero, floor: ROOF }); });
  // 16. somebody laughed. then another. then the whole street. (glows pop on one by one)
  shot(S0(16), N, (t) => { const L = [BEATS.laugh1, BEATS.laugh2, BEATS.laugh3]; black = 1;
    lineUp(t, 4, (i) => [[S0(16), 'neutral'], [L[Math.min(2, i)], 'laugh']], (i) => gesture('clap', t, L[Math.min(2, i)], D(16)), (i) => seg(t, L[Math.min(2, i)], L[Math.min(2, i)] + 0.3));
    const k = seg(t, L[2] - 0.3, L[2] + 0.2); if (t < L[2] - 0.2) camLerp(N, t, S0(16), L[2], V(-2.4, 1.8, -1.8), V(-2.0, 1.7, -2.6), V(1.6, 1.2, -1.0), V(1.6, 1.2, -1.0), 0.02); else camLerp(N, t, L[2] - 0.2, S1(16) + 0.3, V(-3.6, 3.0, 12.0), V(-4.4, 3.8, 16.0), V(1.6, 1.0, 0.0), V(1.6, 1.0, 2.0), 0.02);
    N.focus(k > 0.5 ? 12 : 4.4, 0.0005); snow = 1.6; label = ['SOMEBODY LAUGHED', 'ANOTHER', 'THE WHOLE STREET'][t < L[1] ? 0 : t < L[2] ? 1 : 2]; items(...CROWD); });
  // 17. one by one they lit up, until Main Street was glowing like a runway (high shot along the street)
  shot(S0(17), N, (t) => { black = 1; lineUp(t, 0, () => [[S0(17), 'laugh']], (i) => gesture(i % 2 ? 'cheer' : 'clap', t, S0(17) + 0.1 * i, D(17)), (i) => 1.4 * seg(t, S0(17) + 0.2 * i, S0(17) + 0.2 * i + 0.4));
    [mom, P3].forEach((c, i) => { place(c, -9.6, -2 + i * 6, Math.PI / 2); P(c, t, [[S0(17), 'laugh']], null, 8 + i); glow(c, 1.4 * seg(t, MID(17, 0.3), MID(17, 0.5)), GC[5 + i]); });
    camLerp(N, t, S0(17), S1(17) + 0.3, V(-4.6, 4.2, -16.0), V(-4.4, 5.0, -13.0), V(0.6, 0.6, 4), V(0.6, 0.6, 8), 0.03); N.focus(16, 0.0002); snow = 1; label = 'LIKE A RUNWAY'; items(...CROWD, mom); });
  // 18. far away in the park, Leo saw the light and followed it home
  shot(S0(18), N, (t) => { black = 1; const cut = MID(18, 0.55);
    if (t < cut) { place(leo, PK.x - 1.0, PK.z - 2.0, Math.PI + 0.3 * seg(t, S0(18), S0(18) + 0.6)); P(leo, t, [[S0(18), 'crying'], [S0(18) + 0.6, 'surprised'], [S0(18) + 1.1, 'happy']], gesture('point', t, S0(18) + 0.8, cut - S0(18)), 7);
      sled.visible = true; sled.position.set(PK.x - 0.2, 0, PK.z - 1.0); sled.rotation.y = 0.4; far = pt(-4, 1.5, 14);
      camLerp(N, t, S0(18), cut, V(PK.x - 1.4, 1.3, PK.z + 1.6), V(PK.x - 1.3, 1.2, PK.z + 1.0), V(PK.x - 1.4, 1.2, PK.z - 12), V(PK.x - 1.4, 1.0, PK.z - 20), 0.02); label = 'THE LIGHT'; items(leo); }
    else { const u = t - cut; place(leo, -2.0, 40 - u * 3.4, Math.PI); leo.pose({ t, gait: 1, run: 1, dist: u * 3.4, blink: autoBlink(t, 7), ...exprAt(t, [[cut, 'happy']]) });
      lineUp(t, 20, () => [[cut, 'laugh']], null, 1.3, 4); camLerp(N, t, cut, S1(18) + 0.3, V(-2.0, 1.4, 32.0), V(-2.0, 1.3, 30.5), V(-2.0, 0.9, 40), V(-2.0, 0.9, 37), 0.04); label = 'FOLLOW THE LIGHT'; items(leo); }
    N.focus(5, 0.0005); snow = 1; });
  // 19. he ran into my arms, and everybody gasped
  shot(S0(19), N, (t) => { black = 1; const th = BEATS.hug, u = seg(t, S0(19), th);
    place(hero, -1.6, 7.6, Math.PI); P(hero, t, [[S0(19), 'worried'], [th, 'crying'], [BEATS.gasp, 'surprised']], gesture('armsOut', t, S0(19) + 0.1, D(19) + 1), 1);
    place(leo, -1.6, 7.6 - 0.95 - 2.4 * (1 - u), 0); leo.pose({ t, gait: 1 - u, dist: 2.4 * u, blink: autoBlink(t, 7), ...exprAt(t, [[S0(19), 'crying'], [th, 'happy']]), ...mixPose(gesture('armsOut', t, th - 0.3, D(19) + 1)) });
    glow(hero, 0.25 * seg(t, BEATS.gasp - 0.3, BEATS.gasp), '#ffd27a');
    [P1, P2].forEach((c, i) => { place(c, -3.6 + i * 4.2, 9.8, Math.PI + 0.5 * (i ? 1 : -1)); P(c, t, [[S0(19), 'laugh'], [BEATS.gasp, 'shock']], gesture('coverMouth', t, BEATS.gasp, 1.4), 3 + i); glow(c, 1.2, GC[i]); });
    camLerp(N, t, S0(19), S1(19) + 0.3, V(0.6, 1.5, 3.0), V(0.4, 1.45, 3.6), V(-1.6, 1.0, 7.2), V(-1.6, 1.0, 7.2), 0.02); N.focus(4.6, 0.0006); snow = 1; label = t > BEATS.gasp ? 'GASP' : null; items(hero, leo, P1, P2); });
  // 20. I was glowing. for the very first time. (close-up, big warm glow)
  shot(S0(20), N, (t) => { black = 1; place(hero, -1.6, 7.6, Math.PI); P(hero, t, [[S0(20), 'shock'], [MID(20, 0.5), 'happy']], gesture('armsOut', t, MID(20, 0.3), D(20)), 1); glow(hero, 0.3 + 1.6 * seg(t, BEATS.first - 0.2, BEATS.first + 0.4), '#ffc46b');
    sparkAt(pt(-1.6, 2.4, 7.6), t, BEATS.first); close(N, hero, t, S0(20), S1(20) + 0.3, 3.2, 2.6, 0.0, 0.15); snow = 1; label = 'FIRST GLOW EVER'; items(hero); });
  // 21. I don't glow when I'm happy; I glow when I make someone else happy (hero, Leo and mom, all glowing)
  shot(S0(21), N, (t) => { black = 1; place(hero, -1.6, 7.6, Math.PI - 0.4); P(hero, t, [[S0(21), 'smile'], [MID(21, 0.5), 'laugh']], null, 1, { talk: 0.5 }); glow(hero, 1.5, '#ffc46b');
    place(leo, -0.3, 6.6, -Math.PI / 2 - 0.4); P(leo, t, [[S0(21), 'laugh']], gesture('cheer', t, MID(21, 0.5), D(21)), 7); glow(leo, 1.2, '#ffe37a');
    place(mom, 1.0, 7.8, -Math.PI / 2 - 0.2); P(mom, t, [[S0(21), 'crying'], [MID(21, 0.4), 'happy']], null, 3); glow(mom, 1.2, '#d7a6ff');
    camLerp(N, t, S0(21), S1(21) + 0.3, V(-0.8, 1.6, 2.2), V(-0.6, 1.55, 2.8), V(-0.3, 1.1, 7.2), V(-0.3, 1.1, 7.2), 0.02); N.focus(5, 0.0006); snow = 1; label = t > MID(21, 0.45) ? 'WHEN I MAKE OTHERS HAPPY' : 'TURNS OUT...'; items(hero, leo, mom); });
  // 22. now the power company pays me to tell jokes (hero on the car with a mic, power co. billboard, glowing crowd, lamps back on)
  shot(S0(22), N, (t) => { black = 0.4; PW.visible = true; place(hero, CAR.x, CAR.z - 0.4, Math.PI / 2 - 0.2, ROOF); P(hero, t, [[S0(22), 'proud']], gesture('hold', t, S0(22) - 0.2, D(22) + 1), 1, { talk: 0.7 }); inHand(hero, handMic, -0.55, 1.05, 0.5); glow(hero, 1.3, '#ffc46b');
    [P1, P2, K1].forEach((c, i) => { place(c, 1.4 + (i % 2) * 1.0, CAR.z - 3.4 + i * 2.6, -Math.PI / 2 - 0.2); P(c, t, [[S0(22), 'laugh']], gesture('clap', t, S0(22) + 0.1 * i, D(22)), 3 + i); glow(c, 1.3, GC[i]); });
    sparkAt(pt(-10.0, 3.4, CAR.z + 3.5), t, S0(22) + 0.3);
    camLerp(N, t, S0(22), S1(22) + 0.3, V(2.4, 1.8, CAR.z + 10.6), V(2.0, 1.9, CAR.z + 9.6), V(-3.0, 2.4, CAR.z + 0.4), V(-3.4, 2.6, CAR.z + 0.8), 0.02); N.focus(10, 0.0004); snow = 1; label = 'PAID IN JOKES'; items({ name: 'hero', char: hero, floor: ROOF }, P1, P2, K1); });
  shot(S0(23), N, (t) => hook(t, S0(23), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const PROPS = [paper, book, handMic, sled];
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; o.rotation.set(0, 0, 0); });
    if (NS.userData.seat) NS.userData.seat.visible = false; PW.visible = false; curItems = []; sparks = []; glows = []; label = null; flashA = 0; black = 0; snow = 0; far = null; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      [paper].forEach((o) => { if (o.parent !== stg.scene) stg.scene.add(o); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      // blackout: street lamps, porches and windows off, moonlight dimmed
      const on = clamp(1 - black); streetLamp.emissiveIntensity = 0.9 * on; porch.emissiveIntensity = 0.8 * on; winM.emissiveIntensity = 0.6 * on;
      N.sun.intensity = 3.6 * lerp(0.32, 1, on) / (black > 1 ? 1.6 : 1); N.expo = lerp(1.25, 1.85, on) / (black > 1 ? 1.15 : 1);
      // glow lights from the pool
      const pool = curStage === N ? LN : LI; LN.concat(LI).forEach((p) => { p.intensity = 0; });
      glows.slice(0, pool.length).forEach(([c, k, col], j) => { const p = pool[j]; c.root.updateMatrixWorld(true); const hp = headP(c); p.position.set(hp.x, hp.y - 0.7 * c.height / 2.34, hp.z); p.color.set(col); p.intensity = (curStage === N ? 6 : 2.5) * Math.min(k, 1.3) * (c.height / 2.34); p.distance = 7 + 4 * Math.min(k, 1.5); });
      R.toneMappingExposure = curStage.expo;
      if (curStage === N) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      // 2D halo around every glowing person
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [c, k, col] of glows) { const q = proj(c, -0.55 * c.height / 2.34); if (!q) continue; const d = Math.max(2.2, curStage.camera.position.distanceTo(headP(c))), r = Math.min(W * 0.32, W * 0.42 * (c.height / 2.34) / d * (1 + 0.25 * Math.min(k, 2)));
        const g = ctx.createRadialGradient(q[0], q[1], r * 0.15, q[0], q[1], r); const cc = new THREE.Color(col); const rgb = `${cc.r * 255 | 0},${cc.g * 255 | 0},${cc.b * 255 | 0}`;
        g.addColorStop(0, `rgba(${rgb},${0.0})`); g.addColorStop(0.45, `rgba(${rgb},${0.36 * Math.min(k, 1.6)})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r); }
      if (far) { const q = proj(far); if (q) { const r = W * 0.55, g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, 'rgba(255,210,122,0.75)'); g.addColorStop(0.3, 'rgba(255,170,90,0.35)'); g.addColorStop(1, 'rgba(255,150,80,0)'); ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r); } }
      ctx.restore();
      if (snow > 0) { ctx.save(); ctx.fillStyle = '#ffffff'; for (let k = 0; k < 90 * snow; k++) { const s1 = Math.abs(Math.sin(k * 12.9898) * 43758.5) % 1, s2 = Math.abs(Math.sin(k * 78.233) * 12345.6) % 1, sp = 0.05 + 0.08 * s2;
        const y = ((s1 * 1.3 + t * sp) % 1.05) * H, x = (s2 * W + Math.sin(t * 0.8 + k) * W * 0.02) % W; ctx.globalAlpha = 0.35 + 0.5 * s2; ctx.beginPath(); ctx.arc(x, y, W * (0.002 + 0.004 * s2), 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,190,220,${flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['happy', 'glow', 'except', 'love', 'bright', 'christmas', 'never', 'birthday', 'saddest', 'sad', 'light', 'joke', 'coldest', 'power', 'scared', 'leo', 'missing', 'park', 'black', 'car', 'worst', 'frost', 'bites', 'laughed', 'street', 'runway', 'home', 'gasped', 'glowing', 'first', 'someone', 'jokes'] });
      if (t > S1(23) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(23) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
