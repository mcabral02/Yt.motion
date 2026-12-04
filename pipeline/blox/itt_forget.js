// In This Town ep.25 "nobody EVER forgets anything... except me" (the town's 100th birthday party): complete one-part story. Roblox style kit v7 (template: itt_hair.js).
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, rng, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './forget_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments shared with sound.py (keep the same formulas there)
export const BEATS = { glare: MID(3, 0.6), yell: MID(4, 0.3), forget: MID(6, 0.7), oops: MID(7, 0.85), hundred: MID(9, 0.5), wall: MID(12, 0.4), refuse: MID(13, 0.35), ask: MID(15, 0.7), laugh: MID(17, 0.75), shake: MID(19, 0.6), sorry: S0(20) + 0.3, judge: MID(21, 0.6) };

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30 });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  const town = buildTown(day.scene, { clear: [-100, 20] });
  const DS = day.scene, IS = ind.scene, HX = 1.9;
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); };
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };

  // ---------- props ----------
  const mower = () => { const g = new THREE.Group(); g.add(at(rbox(1.0, 0.4, 1.2, '#d62828', 0.12), 0, 0.45, 0)); g.add(at(rbox(0.5, 0.3, 0.5, '#2b2b33', 0.08), 0, 0.8, 0)); for (const [x, z] of [[-0.5, 0.45], [0.5, 0.45], [-0.5, -0.45], [0.5, -0.45]]) g.add(at(rot(cyl(0.2, 0.2, 0.12, '#1d1f26'), 0, 0, Math.PI / 2), x, 0.2, z));
    for (const s of [-1, 1]) g.add(rot(at(rbox(0.06, 1.3, 0.06, '#c9ccd4', 0.02), s * 0.35, 1.0, -1.0), -0.6, 0, 0)); g.add(at(rbox(0.8, 0.08, 0.08, '#2b2b33', 0.03), 0, 1.55, -1.38)); return g; };
  const mowD = mower(); DS.add(mowD);
  const letter = rbox(0.5, 0.04, 0.34, '#f4f1ea', 0.01); DS.add(letter);
  // grudge wall + party tables + cake (town square at x=-60, z=-22)
  const FX = -60, FZ = -22;
  DS.add(at(rbox(30, 0.05, 28, '#d9d4c8', 0.02, { cast: false, map: undefined }), FX, 0.03, FZ + 3));
  { const b = new THREE.Group(); b.add(at(rbox(12, 0.15, 0.15, '#7a5232', 0.03), 0, 4.2, 0)); for (const s of [-1, 1]) b.add(at(rbox(0.25, 4.2, 0.25, '#7a5232', 0.04), s * 6, 2.1, 0)); const s1 = sign('HAPPY 100 YEARS!', '#b23a2f', '#ffffff', 10, 1.2, 0.55); s1.position.set(0, 3.5, 0.14); b.add(s1); b.position.set(FX, 0, FZ - 7); DS.add(b); }
  logoOn(DS, FX + 7.5, 2.4, FZ - 6.9, 1.2);
  for (const [x, c] of [[-8, '#e63946'], [-7.2, '#FFB547'], [7.2, '#4FD6E8'], [8, '#7bc043']]) { DS.add(at(ball(0.4, c, { coat: 1, rough: 0.2 }), FX + x, 4.6, FZ - 7)); DS.add(at(rbox(0.02, 4.2, 0.02, '#f4f4f4', 0.01), FX + x, 2.4, FZ - 7)); }
  const table = (x, z, c) => { DS.add(at(rbox(3.6, 0.15, 1.4, c, 0.04), x, 1.2, z)); for (const s of [-1, 1]) DS.add(at(rbox(0.15, 1.15, 1.2, shade(c), 0.03), x + s * 1.6, 0.58, z)); };
  function shade(c) { return '#' + new THREE.Color(c).multiplyScalar(0.75).getHexString(); }
  const TL = V(FX - 2.6, 0, FZ), TR = V(FX + 2.6, 0, FZ); table(TL.x, TL.z, '#f4f1ea'); table(TR.x, TR.z, '#f4f1ea');
  const wall = new THREE.Group(); for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) wall.add(at(rbox(0.9, 0.42, 0.5, ['#a9675a', '#b97a68'][(r + k) % 2], 0.04), 0, 0.22 + r * 0.45, -1.4 + k * 0.95 + (r % 2) * 0.2)); wall.position.set(FX, 0, FZ); DS.add(wall);
  const cake = new THREE.Group(); cake.add(at(cyl(0.7, 0.72, 0.5, '#ffffff'), 0, 0.25, 0)); cake.add(at(cyl(0.5, 0.52, 0.4, '#ff8fb1'), 0, 0.7, 0)); { const s = sign('100', '#FFB547', '#0E1630', 0.6, 0.3, 0.7); s.position.set(0, 0.25, 0.73); cake.add(s); } DS.add(cake);
  const bakery = new THREE.Group(); bakery.add(at(rbox(5, 4, 3, '#e8d2a6', 0.05), 0, 2, 0)); bakery.add(at(rbox(5.4, 0.5, 3.4, '#b23a2f', 0.06), 0, 4.2, 0)); { const s = sign('BAKERY', '#b23a2f', '#ffffff', 3, 0.7, 0.6); s.position.set(0, 3.4, 1.52); bakery.add(s); } bakery.add(at(rbox(1.2, 2.2, 0.06, '#7a5232', 0.03), 0, 1.1, 1.52));
  const noCake = sign('NO CAKE!', '#f4f1ea', '#d62828', 1.6, 0.6, 0.6); noCake.position.set(1.6, 1.4, 1.53); bakery.add(noCake); bakery.position.set(FX + 10, 0, FZ - 2); DS.add(bakery);
  // two front yards on the street: Grandpa (x=2..3, z=-30) and Mr Pike (z=-38) with the mower between them on the sidewalk
  // ---------- indoor: bedroom (x=0) and the hero's "fight desk" office (x=40) ----------
  room(IS, { w: 12, d: 10, window: 'back', winX: 3, wall: '#cfe3e8', floor: '#a7713f' }); light(IS, 0);
  IS.add(at(rbox(2.4, 0.5, 4.0, '#3a86ff', 0.08), -3.6, 0.45, -2.6)); IS.add(at(rbox(2.4, 1.2, 0.3, '#7a5232', 0.05), -3.6, 0.9, -4.6));
  logoOn(IS, -0.5, 3.2, -4.85, 1.0);
  const party = sign('HAPPY BIRTHDAY!', '#9b5de5', '#ffffff', 3.4, 0.6, 0.55); party.position.set(3.2, 3.8, -4.88); IS.add(party);
  IS.add(at(rbox(2.4, 0.12, 1.2, '#f4f1ea', 0.03), 3.2, 1.2, -2.8)); for (const s of [-1, 1]) IS.add(at(rbox(0.12, 1.15, 1.0, '#d8cbb4', 0.03), 3.2 + s * 1.05, 0.58, -2.8));
  IS.add(at(cyl(0.4, 0.42, 0.4, '#ffffff'), 3.2, 1.46, -2.8)); for (const [x, c] of [[1.8, '#e63946'], [4.6, '#FFB547']]) IS.add(at(ball(0.3, c, { coat: 1, rough: 0.2 }), x, 3.0, -4.4));
  room(IS, { w: 12, d: 10, window: 'left', wall: '#f0e2c4', floor: '#8a5a33' }).group.position.x = 40; light(IS, 40);
  IS.add(at(rbox(3.0, 0.15, 1.4, '#7a5232', 0.04), 40, 1.25, -2.2)); for (const s of [-1, 1]) IS.add(at(rbox(0.15, 1.2, 1.3, '#5a3a22', 0.03), 40 + s * 1.35, 0.6, -2.2));
  IS.add(at(rbox(0.9, 0.12, 0.9, '#3d5a80', 0.03), 40, 0.75, -3.4)); IS.add(at(rbox(0.9, 1.3, 0.12, '#3d5a80', 0.03), 40, 1.4, -3.86));
  { const s = sign('FIGHT JUDGE', '#0E1630', '#FFB547', 2.6, 0.5, 0.6); s.position.set(40, 1.0, -1.49); IS.add(s); } logoOn(IS, 42.6, 3.2, -4.85, 1.0);
  const gavel = new THREE.Group(); gavel.add(rot(at(rbox(0.06, 0.06, 0.5, '#7a5232', 0.02), 0, 0, 0.2), 0, 0, 0)); gavel.add(at(rbox(0.18, 0.18, 0.32, '#5a3a22', 0.04), 0, 0, -0.25)); IS.add(gavel);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[3], hair: '#1d1b1f', hair2: '#3a2618', style: 'blkMessy', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const gramps = makeChar({ name: 'gramps', skin: PAL.skins[3], hair: '#d0d0d8', style: 'blkBuzz', shirt: '#7a5232', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', moustache: true, glasses: true, pants: '#3a3d44' });
  const pike = makeChar({ name: 'pike', skin: PAL.skins[0], hair: '#b8b8c0', style: 'blkSwoop', shirt: '#2a9d8f', top: 'jacket', inner: '#ffffff', face: 'blkSharp', pants: '#3a3d44', hat: 'bucket', hatColor: '#8a6a4a' });
  const lee = makeChar({ name: 'lee', skin: PAL.skins[1], hair: '#2b1d14', hair2: '#4a2f1b', style: 'blkBob', shirt: '#e76f51', face: 'blkSmug', lash: true, glasses: true, pants: '#3a3d44' });
  const mail = makeChar({ name: 'mail', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#3d5a80', face: 'blkTired', hat: 'cap', hatColor: '#2b3f7a', pants: '#2b3f7a', backpack: '#8a6a4a' });
  const mayor = makeChar({ name: 'mayor', skin: PAL.skins[2], hair: '#5a3a22', style: 'blkSwoop', shirt: '#1d2340', top: 'jacket', inner: '#ffffff', face: 'blkSoft', moustache: true, pants: '#1d2340', sash: '#FFB547' });
  const baker = makeChar({ name: 'baker', skin: PAL.skins[1], hair: '#c9a046', style: 'blkBuzz', shirt: '#f4f4f4', face: 'blkSharp', pants: '#f4f4f4', hat: 'beanie', hatColor: '#f4f4f4' });
  const KIDS = [
    makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkLong', shirt: '#ff8fb1', face: 'blkWide', lash: true }),
    makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[5], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#7bc043', face: 'blkSharp' }),
    makeChar({ name: 'k3', height: 0.85, skin: PAL.skins[2], hair: '#7a3d1d', style: 'blkSwoop', shirt: '#ffb703', face: 'blkSoft', hat: 'capBack', hatColor: '#e63946' }),
  ];
  const ALL = [hero, gramps, pike, lee, mail, mayor, baker, ...KIDS];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.root.scale.setScalar(s); };
  let curStage = ind, curItems = [], sparks = [], label = null, flashA = 0, bubbles = [];
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, ly, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char || c.obj ? c : { name: c.name, char: c })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const sparkAt = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  const headSpark = (c, t, t0) => sparkAt({ getWorldPosition: (v) => v.copy(headP(c)).add(V(0, 0.3, 0)) }, t, t0);
  const bubble = (c, txt, t, t0, t1 = 1e9) => { if (t >= t0 && t < t1) bubbles.push([c, txt, t0]); };   // thought / speech bubble drawn in 2D above a head
  const P = (c, t, e, g, seed = 1) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }) });

  // 0. hook: the hero on his street, neighbours' memory bubbles everywhere (loops with the last shot)
  const hook = (t, a, b, back) => { place(hero, HX, 3, Math.PI + 0.6); P(hero, t, [[a, 'neutral'], [a + 1.0, 'confused']], gesture('think', t, a + 0.4, 1.6), 1);
    bubble(hero, '?', t, a + 1.0);
    if (back) close(day, hero, t, a, b, 2.5, 3.1, 0.3, 0.1); else close(day, hero, t, a, b, 3.1, 2.5, 0.3, 0.1); items(hero); label = 'NEVER FORGETS'; };
  shot(0, day, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. every birthday, every password, every embarrassing thing you did in first grade (kids with memory bubbles)
  shot(S0(1), day, (t) => { KIDS.forEach((c, i) => { place(c, HX - 0.9 + i * 1.6, -8 - (i % 2) * 1.2, 0.2 * (i - 1)); P(c, t, [[S0(1), ['smile', 'smug', 'laugh'][i]]], gesture(['think', 'point', 'clap'][i], t, S0(1) + 0.35 * i, D(1)), i + 2);
      bubble(c, ['MAY 4', '*****', 'GRADE 1: OOPS'][i], t, S0(1) + D(1) * i / 3); });
    camLerp(day, t, S0(1), S1(1) + 0.3, V(HX + 0.7, 1.6, -0.6), V(HX + 0.7, 1.5, -1.6), V(HX + 0.7, 1.4, -8.5), V(HX + 0.7, 1.4, -8.5), 0.02); items(...KIDS); });
  // 2. which also means that nobody ever forgives anything (two kids turn their backs on each other)
  shot(S0(2), day, (t) => { const k = seg(t, MID(2, 0.4), MID(2, 0.7)); place(KIDS[0], HX - 0.9, -8, lerp(0.3, -1.5, k)); place(KIDS[1], HX + 0.9, -8, lerp(-0.3, 1.5, k));
    P(KIDS[0], t, [[S0(2), 'neutral'], [MID(2, 0.4), 'angry']], gesture('stop', t, MID(2, 0.3), D(2) * 0.4), 2); P(KIDS[1], t, [[S0(2), 'neutral'], [MID(2, 0.45), 'disgusted']], gesture('shakeNo', t, MID(2, 0.5), D(2) * 0.5), 3);
    camLerp(day, t, S0(2), S1(2) + 0.3, V(HX, 1.5, -2.8), V(HX, 1.45, -3.8), V(HX, 1.3, -8), V(HX, 1.3, -8), 0.02); items(KIDS[0], KIDS[1]); });
  // 3. my grandpa and Mister Pike haven't talked in fifty years, because of one lawnmower
  const yards = (t, eG, eP, gG, gP) => { place(gramps, HX + 0.6, -28.5, Math.PI + 0.6); place(pike, HX + 0.2, -32.2, -0.6); P(gramps, t, eG, gG, 2); P(pike, t, eP, gP, 4); mowD.visible = true; mowD.position.set(HX + 0.3, 0.12, -30.35); mowD.rotation.y = Math.PI / 2; };
  shot(S0(3), day, (t) => { const tg = BEATS.glare; yards(t, [[S0(3), 'suspicious'], [tg, 'angry']], [[S0(3), 'suspicious'], [tg + 0.1, 'angry']], gesture('point', t, tg, D(3) * 0.4), gesture('stop', t, tg + 0.2, D(3) * 0.4));
    label = t > tg ? '50 YEARS' : null; sparkAt(mowD, t, tg);
    camLerp(day, t, S0(3), S1(3) + 0.3, V(HX - 9.0, 1.9, -29.6), V(HX - 8.2, 1.7, -30.4), V(HX + 0.3, 1.2, -30.3), V(HX + 0.3, 1.2, -30.3), 0.02); items(gramps, pike, { name: 'mower', obj: mowD }); });
  // 4. Mrs Lee still yells at the mailman about a letter he dropped in 1990
  shot(S0(4), day, (t) => { const ty = BEATS.yell; place(lee, HX + 0.9, -18, Math.PI - 0.9); place(mail, HX - 0.9, -19.4, 0.7);
    lee.pose({ t, blink: autoBlink(t, 3), talk: t > ty ? 0.9 : 0, ...exprAt(t, [[S0(4), 'suspicious'], [ty, 'furious']]), ...mixPose(gesture('point', t, ty, D(4))) }); P(mail, t, [[S0(4), 'neutral'], [ty + 0.2, 'nervous']], gesture('flinch', t, ty + 0.15, D(4) * 0.6), 6);
    bubble(lee, 'MARCH 3, 1990', t, ty); headSpark(lee, t, ty);
    if (t < MID(4, 0.55)) close(day, lee, t, S0(4), MID(4, 0.55), 2.8, 2.4, -0.45, 0.1); else close(day, mail, t, MID(4, 0.55), S1(4) + 0.3, 2.8, 2.4, -0.7, 0.1); items(lee, mail); });
  // 5. everybody here has a grudge. everybody except me. (street: angry neighbours, the hero shrugs, smiling)
  shot(S0(5), day, (t) => { [gramps, lee, KIDS[1]].forEach((c, i) => { place(c, HX + [-1.0, 1.2, 0.2][i], -9 - [0, 1.4, 3.2][i], [0.4, -0.4, 0][i]); P(c, t, [[S0(5), 'angry']], gesture('shakeNo', t, S0(5) + 0.25 * i, D(5) * 0.5), i + 2); });
    place(hero, HX + 0.9, -4.2, Math.PI - 0.3); P(hero, t, [[S0(5), 'neutral'], [MID(5, 0.55), 'happy']], gesture('shrug', t, MID(5, 0.55), D(5) * 0.45), 1);
    if (t < MID(5, 0.5)) camLerp(day, t, S0(5), MID(5, 0.5), V(HX - 1.6, 1.7, -1.0), V(HX - 1.4, 1.6, -1.8), V(HX - 0.2, 1.4, -11), V(HX - 0.2, 1.4, -11), 0.02); else close(day, hero, t, MID(5, 0.5), S1(5) + 0.3, 2.6, 2.2, 0.2, 0.1); items(hero, gramps, lee, KIDS[1]); });
  // 6. because I'm the only person in this town who forgets (bubble pops)
  shot(S0(6), day, (t) => { const tf = BEATS.forget; place(hero, HX + 0.9, -4.2, Math.PI - 0.3); P(hero, t, [[S0(6), 'proud'], [tf, 'blank']], gesture('think', t, S0(6), tf - S0(6)), 1); bubble(hero, 'HOMEWORK', t, S0(6), tf); headSpark(hero, t, tf);
    close(day, hero, t, S0(6), S1(6) + 0.3, 2.4, 2.0, -0.25, 0.1); items(hero); });
  // 7. I forget my homework, my shoes; once I forgot my own birthday party (bedroom, the party waits)
  shot(S0(7), ind, (t) => { const to = BEATS.oops; place(hero, 1.0, -0.6, 0.2); P(hero, t, [[S0(7), 'neutral'], [MID(7, 0.45), 'confused'], [to, 'shock']], [gesture('lookAround', t, S0(7), MID(7, 0.6) - S0(7)), gesture('holdHead', t, to, D(7))], 1);
    KIDS.forEach((c, i) => { place(c, 2.2 + i * 1.2, -1.6 + (i % 2) * 0.4, -0.4); P(c, t, [[S0(7), 'sad']], gesture('slump', t, S0(7), D(7)), i + 2); });
    camLerp(ind, t, S0(7), S1(7) + 0.3, V(1.4, 2.1, 5.2), V(1.6, 2.0, 4.4), V(2.0, 1.4, -1.6), V(1.8, 1.3, -1.2), 0.02); ind.focus(5.4, 0.0006); items(hero, ...KIDS); });
  // 8. people laugh at me, and the next day I don't even remember that they laughed
  shot(S0(8), day, (t) => { const tn = MID(8, 0.5); KIDS.forEach((c, i) => { place(c, HX - 1.2 + i * 1.2, -9 - (i % 2), 0.2 * (1 - i)); P(c, t, t < tn ? [[S0(8), 'laugh']] : [[tn, 'confused']], t < tn ? gesture(i === 1 ? 'point' : 'clap', t, S0(8) + 0.1 * i, tn - S0(8)) : null, i + 2); });
    place(hero, HX, -5.6, Math.PI); P(hero, t, t < tn ? [[S0(8), 'embarrassed']] : [[tn, 'happy']], t < tn ? null : gesture('wave', t, tn + 0.2, D(8) * 0.5), 1);
    label = t > tn ? 'NEXT DAY' : null; flashA = t > tn && t < tn + 0.3 ? (1 - (t - tn) / 0.3) * 0.5 : 0;
    camLerp(day, t, S0(8), S1(8) + 0.3, V(HX - 3.6, 1.6, -3.2), V(HX - 3.3, 1.5, -3.8), V(HX, 1.2, -7.6), V(HX, 1.2, -7.6), 0.02); items(hero, ...KIDS); });
  // town square helpers
  const crowd = (t, e, g) => { [lee, mail, ...KIDS].forEach((c, i) => { place(c, FX + [-6.5, -4.8, 4.6, 6.4, 0.2][i], FZ + [4.2, 5.6, 5.2, 3.8, 6.6][i], Math.PI + [0.6, 0.4, -0.4, -0.6, 0][i] + Math.PI); P(c, t, e(i), g ? g(i) : null, i + 3); }); };
  const sides = (t, eG, eP, gG, gP) => { place(gramps, TL.x + 0.9, TL.z + 1.4, 0.5); place(pike, TR.x - 0.9, TR.z + 1.4, -0.5); P(gramps, t, eG, gG, 2); P(pike, t, eP, gP, 4); };
  // 9. then the town turned one hundred years old (wide square, banner)
  shot(S0(9), day, (t) => { crowd(t, () => [[S0(9), 'happy']], (i) => gesture('cheer', t, BEATS.hundred + 0.1 * i, D(9))); sides(t, [[S0(9), 'neutral']], [[S0(9), 'neutral']]); wall.visible = false; label = t > BEATS.hundred ? '100 YEARS' : null; sparkAt({ getWorldPosition: (v) => v.set(FX, 3.6, FZ - 7) }, t, BEATS.hundred);
    camLerp(day, t, S0(9), S1(9) + 0.3, V(FX + 2, 2.6, FZ + 19), V(FX + 1, 3.4, FZ + 15), V(FX, 2.4, FZ - 4), V(FX, 2.6, FZ - 5), 0.02); items(gramps, pike, lee, mail, ...KIDS); });
  // 10. the mayor wanted one big party, for everybody together
  shot(S0(10), day, (t) => { wall.visible = false; place(mayor, FX, FZ + 2.6, 0); mayor.pose({ t, blink: autoBlink(t, 5), talk: 0.7, ...exprAt(t, [[S0(10), 'happy'], [MID(10, 0.6), 'excited']]), ...mixPose(gesture('armsOut', t, S0(10) + 0.2, D(10))) });
    close(day, mayor, t, S0(10), S1(10) + 0.3, 3.4, 2.7, 0.3, 0.2); items(mayor); });
  // 11. nobody would sit next to anybody: old fights everywhere (crowd turns away, arms crossed)
  shot(S0(11), day, (t) => { wall.visible = false; crowd(t, (i) => [[S0(11), 'angry'], [MID(11, 0.5), i % 2 ? 'disgusted' : 'furious']], (i) => gesture(i % 2 ? 'shakeNo' : 'point', t, S0(11) + 0.15 * i, D(11))); sides(t, [[S0(11), 'angry']], [[S0(11), 'angry']], gesture('stop', t, S0(11), D(11)), gesture('stop', t, S0(11) + 0.2, D(11)));
    camLerp(day, t, S0(11), S1(11) + 0.3, V(FX - 1.5, 2.2, FZ + 13), V(FX + 1.5, 2.0, FZ + 12), V(FX, 1.4, FZ + 3), V(FX, 1.4, FZ + 3), 0.03); items(gramps, pike, lee, mail, ...KIDS); });
  // 12. Grandpa built a wall between his table and Mister Pike's table (bricks pop up)
  shot(S0(12), day, (t) => { const tw = BEATS.wall; wall.visible = true; wall.children.forEach((b, k) => { const r = Math.floor(k / 4), s = backOut(clamp((t - tw - r * 0.18) / 0.25)); b.scale.setScalar(Math.max(0.001, s)); });
    sides(t, [[S0(12), 'determined'], [tw + 1, 'smug']], [[S0(12), 'angry'], [tw + 0.8, 'furious']], gesture('proud', t, tw + 0.9, D(12)), gesture('shakeNo', t, tw + 0.8, D(12)));
    camLerp(day, t, S0(12), S1(12) + 0.3, V(FX, 2.6, FZ + 15), V(FX, 2.4, FZ + 13.5), V(FX, 1.2, FZ + 0.6), V(FX, 1.2, FZ + 0.6), 0.02); items(gramps, pike); });
  // 13. the baker refused to make the cake, because of something the mayor said in 2003
  shot(S0(13), day, (t) => { const tr = BEATS.refuse, bp = bakery.position; place(baker, bp.x - 0.7, bp.z + 2.4, -0.9); place(mayor, bp.x - 2.9, bp.z + 2.8, Math.PI / 2 + 0.4);
    baker.pose({ t, blink: autoBlink(t, 6), talk: t > tr ? 0.8 : 0, ...exprAt(t, [[S0(13), 'suspicious'], [tr, 'angry']]), ...mixPose(gesture('stop', t, tr, D(13))) }); P(mayor, t, [[S0(13), 'smile'], [tr + 0.3, 'nervous']], gesture('shrug', t, MID(13, 0.65), D(13) * 0.35), 5);
    bubble(baker, '2003', t, MID(13, 0.6)); headSpark(baker, t, tr);
    camLerp(day, t, S0(13), S1(13) + 0.3, V(bp.x - 3.2, 1.9, bp.z + 9.0), V(bp.x - 2.9, 1.8, bp.z + 8.0), V(bp.x - 1.2, 1.5, bp.z + 2.5), V(bp.x - 1.0, 1.5, bp.z + 2.4), 0.02); items(baker, mayor); });
  // 14. the party was falling apart; everybody was yelling at everybody
  shot(S0(14), day, (t) => { wall.visible = true; crowd(t, (i) => [[S0(14), 'furious']], (i) => gesture(i % 2 ? 'point' : 'panic', t, S0(14) + 0.1 * i, D(14))); sides(t, [[S0(14), 'furious']], [[S0(14), 'furious']], gesture('point', t, S0(14), D(14)), gesture('point', t, S0(14), D(14)));
    [lee, mail, ...KIDS].forEach((c) => (c.root.position.x += 0)); lee.pose({ t, talk: 0.9, blink: autoBlink(t, 3), ...exprAt(t, [[S0(14), 'furious']]) });
    camLerp(day, t, S0(14), S1(14) + 0.3, V(FX + 4, 1.3, FZ + 11), V(FX - 4, 1.6, FZ + 11), V(FX, 1.4, FZ + 2), V(FX, 1.4, FZ + 2), 0.07); items(gramps, pike, lee, mail, ...KIDS); });
  // 15. so I walked to the middle of the square and asked: what are we even fighting about?
  shot(S0(15), day, (t) => { const ta = BEATS.ask; wall.visible = true; crowd(t, () => [[S0(15), 'angry'], [ta + 0.2, 'surprised']]); sides(t, [[S0(15), 'angry'], [ta + 0.2, 'surprised']], [[S0(15), 'angry'], [ta + 0.3, 'surprised']]);
    const z = lerp(FZ + 8, FZ + 3.2, seg(t, S0(15), ta - 0.4)); place(hero, FX, z, Math.PI); hero.pose({ t, dist: FZ + 8 - z, gait: 1 - seg(t, ta - 0.7, ta - 0.4), blink: autoBlink(t, 1), talk: t > ta - 0.2 ? 0.8 : 0, ...exprAt(t, [[S0(15), 'neutral'], [ta - 0.2, 'confused']]), ...mixPose(gesture('shrug', t, ta - 0.1, D(15))) });
    bubble(hero, '?', t, ta);
    if (t < ta - 0.3) camLerp(day, t, S0(15), ta - 0.3, V(FX + 4.5, 1.7, FZ + 7.5), V(FX + 4.0, 1.6, FZ + 6.5), V(FX, 1.3, z), V(FX, 1.3, FZ + 3.2), 0.02); else close(day, hero, t, ta - 0.3, S1(15) + 0.3, 2.6, 2.2, 0.3, 0.1); items(hero, gramps, pike); });
  // 16. and nobody could explain it, not in a way that made any sense (everyone opens mouth, stops, shrugs)
  shot(S0(16), day, (t) => { wall.visible = true; crowd(t, (i) => [[S0(16), 'confused'], [MID(16, 0.5) + 0.1 * i, 'embarrassed']], (i) => gesture(i % 2 ? 'shrug' : 'think', t, S0(16) + 0.2 * i, D(16))); sides(t, [[S0(16), 'confused']], [[S0(16), 'confused']], gesture('think', t, S0(16), D(16)), gesture('shrug', t, MID(16, 0.4), D(16) * 0.6));
    place(hero, FX, FZ + 3.2, Math.PI); P(hero, t, [[S0(16), 'confused']], null, 1);
    camLerp(day, t, S0(16), S1(16) + 0.3, V(FX + 1.0, 2.4, FZ + 12.5), V(FX + 0.5, 2.2, FZ + 11.5), V(FX, 1.3, FZ + 3.5), V(FX, 1.3, FZ + 3.5), 0.02); items(hero, gramps, pike, lee, mail, ...KIDS); });
  // 17. Grandpa tried. then he stopped. then he started laughing.
  shot(S0(17), day, (t) => { const tl = BEATS.laugh; wall.visible = true; sides(t, [[S0(17), 'determined'], [MID(17, 0.35), 'confused'], [tl, 'laugh']], [[S0(17), 'suspicious']], [gesture('point', t, S0(17), MID(17, 0.3) - S0(17)), gesture('think', t, MID(17, 0.35), tl - MID(17, 0.35)), gesture('clap', t, tl, D(17))], null);
    gramps.pose({ t, blink: autoBlink(t, 2), talk: t < MID(17, 0.3) ? 0.8 : 0, hop: t > tl ? 0.04 * Math.abs(Math.sin(t * 12)) : 0, ...exprAt(t, [[S0(17), 'determined'], [MID(17, 0.35), 'confused'], [tl, 'laugh']]), ...mixPose(gesture('point', t, S0(17), MID(17, 0.3) - S0(17)), gesture('think', t, MID(17, 0.35), tl - MID(17, 0.35)), gesture('clap', t, tl, D(17))) });
    close(day, gramps, t, S0(17), S1(17) + 0.3, 2.8, 2.3, -0.6, 0.1); items(gramps); });
  // 18. fifty years, he said, for a lawnmower that didn't even work (mower coughs smoke)
  shot(S0(18), day, (t) => { wall.visible = true; sides(t, [[S0(18), 'laugh']], [[S0(18), 'surprised'], [MID(18, 0.6), 'smile']], gesture('armsOut', t, S0(18), D(18)), null); gramps.pose({ t, blink: autoBlink(t, 2), talk: 0.8, ...exprAt(t, [[S0(18), 'laugh']]), ...mixPose(gesture('armsOut', t, S0(18), D(18))) });
    mowD.visible = true; mowD.position.set(FX - 3.4, 0.04, FZ + 4.3); mowD.rotation.y = 0.6; label = '50 YEARS'; if (t > MID(18, 0.55)) sparkAt(mowD, t, MID(18, 0.55));
    camLerp(day, t, S0(18), S1(18) + 0.3, V(FX - 4.5, 1.8, FZ + 8.5), V(FX - 4.0, 1.6, FZ + 7.6), V(FX - 2.2, 1.0, FZ + 2.2), V(FX - 2.2, 1.0, FZ + 2.4), 0.02); items(gramps, pike, { name: 'mower', obj: mowD }); });
  // 19. he walked over and shook Mister Pike's hand (around the wall, which is now gone)
  shot(S0(19), day, (t) => { const ts = BEATS.shake, k = seg(t, S0(19), ts - 0.2); wall.visible = false; place(gramps, lerp(TL.x + 0.9, FX - 1.0, k), lerp(TL.z + 1.4, FZ + 2.4, k), lerp(0.5, Math.PI / 2, k)); place(pike, lerp(TR.x - 0.9, FX + 1.0, k * 0.6), lerp(TR.z + 1.4, FZ + 2.4, k * 0.6), lerp(-0.5, -Math.PI / 2, k));
    gramps.pose({ t, dist: k * 4, gait: k > 0 && k < 1 ? 1 : 0, blink: autoBlink(t, 2), ...exprAt(t, [[S0(19), 'smile'], [ts, 'happy']]), arms: t > ts - 0.3 ? { R: [-1.35, 0.1] } : {} }); pike.pose({ t, dist: k * 2.4, gait: k > 0 && k < 1 ? 1 : 0, blink: autoBlink(t, 4), ...exprAt(t, [[S0(19), 'surprised'], [ts + 0.2, 'happy']]), arms: t > ts - 0.3 ? { R: [-1.35 + 0.15 * Math.sin(t * 14) * (t > ts ? 1 : 0), 0.1] } : {} });
    sparkAt({ getWorldPosition: (v) => v.set(FX, 1.2, FZ + 2.6) }, t, ts);
    camLerp(day, t, S0(19), S1(19) + 0.3, V(FX + 0.4, 1.8, FZ + 11), V(FX + 0.3, 1.7, FZ + 9.5), V(FX, 1.3, FZ + 2.4), V(FX, 1.3, FZ + 2.4), 0.02); items(gramps, pike); });
  // 20. then everybody started saying sorry, to everybody (hugs, cheers)
  shot(S0(20), day, (t) => { wall.visible = false; crowd(t, (i) => [[S0(20), 'embarrassed'], [BEATS.sorry + 0.6 + 0.1 * i, i % 2 ? 'happy' : 'laugh']], (i) => gesture(i % 2 ? 'armsOut' : 'wave', t, BEATS.sorry + 0.1 * i, D(20)));
    place(lee, FX - 2.2, FZ + 4.2, Math.PI / 2); place(mail, FX - 0.4, FZ + 4.2, -Math.PI / 2); P(lee, t, [[S0(20), 'embarrassed'], [BEATS.sorry + 0.5, 'happy']], gesture('armsOut', t, BEATS.sorry, D(20)), 3); P(mail, t, [[S0(20), 'surprised'], [BEATS.sorry + 0.6, 'happy']], gesture('armsOut', t, BEATS.sorry + 0.2, D(20)), 6);
    bubble(lee, 'SORRY!', t, BEATS.sorry); bubble(KIDS[1], 'SORRY!', t, BEATS.sorry + 0.5);
    camLerp(day, t, S0(20), S1(20) + 0.3, V(FX - 1.2, 1.8, FZ + 10.5), V(FX - 1.4, 1.7, FZ + 9.2), V(FX - 1.2, 1.3, FZ + 4.4), V(FX - 1.2, 1.3, FZ + 4.4), 0.02); items(lee, mail, ...KIDS); });
  // 21. now I'm the most important kid in town: every fight gets brought to me (fight judge desk)
  shot(S0(21), ind, (t) => { const tj = BEATS.judge; place(hero, 40, -3.3, 0, 0.3); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(21), 'proud'], [tj + 0.2, 'smug']]), ...mixPose(gesture('nodYes', t, MID(21, 0.3), 0.8), gesture('knock', t, tj, 0.6)) });
    gavel.visible = true; { const hp = headP(hero); gavel.position.set(hp.x - 0.45, 1.42 + 0.12 * Math.max(0, Math.sin((t - tj) * 15)) * (t > tj && t < tj + 0.6 ? 1 : 0), hp.z + 0.95); } sparkAt(gavel, t, tj);
    [KIDS[0], KIDS[2]].forEach((c, i) => { place(c, 37.4 + i * 5.2, -0.6, Math.PI + (i ? 0.6 : -0.6)); P(c, t, [[S0(21), 'angry']], gesture('point', t, S0(21) + 0.2 + 0.3 * i, D(21) * 0.5), i + 2); });
    camLerp(ind, t, S0(21), S1(21) + 0.3, V(40.3, 2.0, 4.2), V(40.2, 1.9, 3.4), V(40, 1.3, -2.4), V(40, 1.4, -2.6), 0.02); ind.focus(6, 0.0006); items(hero, KIDS[0], KIDS[2]); });
  // 22. I never remember who started it, and that's exactly why it works (close-up, wink)
  shot(S0(22), ind, (t) => { place(hero, 40, -3.3, 0, 0.3); hero.pose({ t, sit: 1, blink: t > MID(22, 0.7) && t < MID(22, 0.85) ? 1 : autoBlink(t, 1), ...exprAt(t, [[S0(22), 'confused'], [MID(22, 0.5), 'proud'], [MID(22, 0.7), 'smug']]), ...mixPose(gesture('shrug', t, S0(22), D(22) * 0.5)) });
    bubble(hero, '?', t, S0(22), MID(22, 0.5)); close(ind, hero, t, S0(22), S1(22) + 0.3, 2.6, 2.1, 0.25, 0.1); items(hero); });
  // 23. so tell me... what's one thing you wish you could forget? (back to the opening: loops)
  shot(S0(23), day, (t) => hook(t, S0(23), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); [mowD, letter, gavel].forEach((o) => { o.visible = false; });
    wall.visible = false; wall.children.forEach((b) => b.scale.setScalar(1)); curItems = []; sparks = []; bubbles = []; label = null; flashA = 0; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      cake.visible = true; cake.position.set(TR.x, 1.28, TR.z);
      if (curStage === day) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [c, txt, t0] of bubbles) { const q = proj(c, 0.75); if (!q) continue; const s = backOut(clamp((t - t0) / 0.3)); if (s <= 0.01) continue; ctx.save(); ctx.translate(q[0], Math.max(H * 0.2, Math.min(q[1], H * 0.5))); ctx.scale(s, s); ctx.font = `900 ${W * 0.05}px Nunito`;
        const w = ctx.measureText(txt).width + W * 0.07, h = W * 0.1; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, h / 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(-w * 0.15, h * 0.15, W * 0.014, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#0E1630'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, -h / 2 + h * 0.04); ctx.restore(); }
      const pill = (txt) => { const y = H * 0.12; ctx.save(); ctx.font = `900 ${W * 0.065}px Nunito`; const w = ctx.measureText(txt).width + W * 0.1, h = W * 0.12; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${0.8 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['forgets', 'forget', 'forgives', 'grudge', 'fifty', 'lawnmower', 'mailman', 'ninety', 'except', 'homework', 'shoes', 'birthday', 'laugh', 'remember', 'hundred', 'party', 'wall', 'cake', 'yelling', 'fighting', 'explain', 'laughing', 'work', 'hand', 'sorry', 'important', 'started', 'works'] });
      if (t > S1(23) - 0.2) drawLogo(ctx, W * 0.5, H * 0.22, W * 0.16 * backOut(clamp((t - S1(23) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
