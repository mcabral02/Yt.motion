// In This Town ep.42 "everyone hears your thoughts... so Christmas has no surprises" (standalone Christmas sequel of the thoughts breakout):
// Dad can't stop thinking BIKE, the hero saves Mia's Santa with "don't think about a pink elephant". Roblox style kit v7 (template: itt_pickles.js).
import { THREE, mat, tex, makeStage, makeChar, buildTown, room, tree, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './xt_timing.js';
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
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#3a2618', hair2: '#5a3a22', style: 'blkSwoop', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550', hat: 'beanie', hatColor: '#e63946' });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkLong', shirt: '#e76f51', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#3d5a80' });
  const dad = makeChar({ name: 'dad', skin: PAL.skins[2], hair: '#2b1d14', style: 'blkBuzz', shirt: '#2f7d38', top: 'hoodie', face: 'blkTired', moustache: true, pants: '#3a3d44', glasses: true });
  const mia = makeChar({ name: 'mia', height: 0.72, skin: PAL.skins[1], hair: '#7a4a2a', hair2: '#9a5a34', style: 'blkBob', shirt: '#ff8fb1', face: 'blkWide', lash: true, pants: '#9b5de5' });
  const gpa = makeChar({ name: 'gpa', skin: PAL.skins[2], hair: '#d8d8d8', style: 'blkBuzz', shirt: '#7a4a2a', top: 'jacket', inner: '#f4f1ea', face: 'blkSharp', moustache: true, glasses: true, pants: '#3a3d44' });
  const NB = [
    makeChar({ name: 'n1', skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkBob', shirt: '#9b5de5', face: 'blkWide', lash: true, pants: '#3a3d44', hat: 'beanie', hatColor: '#f4f4f4' }),
    makeChar({ name: 'n2', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#2a9d8f', face: 'blkSmug', pants: '#26262c', hat: 'cap', hatColor: '#e63946' }),
    makeChar({ name: 'n3', skin: PAL.skins[5], hair: '#2b1d14', style: 'blkSwoop', shirt: '#ffb703', top: 'hoodie', face: 'blkSharp', pants: '#26262c' }),
  ];
  const kid = makeChar({ name: 'kid', height: 0.85, skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkMessy', shirt: '#7bc043', face: 'blkSmug' });
  const ALL = [hero, mom, dad, mia, gpa, kid, ...NB];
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

  const SEAT = { mom: [-1.0, -1.25, 0], gpa: [1.0, -1.25, 0], dad: [-1.0, 1.25, Math.PI], mia: [1.0, 1.25, Math.PI] };
  const seat = (c, key, t, e, g, seed, extra = {}) => { const [x, z, yaw] = SEAT[key]; place(c, KT.x + x, KT.z + z, yaw, 0.3); c.pose({ t, sit: 1, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : {}), ...extra }); };
  const sideCam = (t, a, b, d0 = 5.6, d1 = 5.0, hh = 0.02) => { camLerp(ind, t, a, b, V(KT.x + d0, 2.5, KT.z + 0.35), V(KT.x + d1, 2.35, KT.z + 0.3), V(KT.x - 0.6, 1.25, KT.z), V(KT.x - 0.6, 1.3, KT.z), hh); ind.focus(5, 0.0005); };

  // 0 + 18. hook: snowy street, everybody's thought bubbles, the hero's is LOCKED (last shot loops into this)
  const hook = (t, a, b, back) => { place(hero, HX + 0.4, 2, 0.25); P(hero, t, [[a, 'neutral'], [a + 1.0, 'smug']], gesture('shrug', t, a + 1.2, 1.4), 1);
    NB.forEach((c, i) => { place(c, HX + [-1.2, 1.4, -0.4][i], -4 - i * 2.2, [0.3, -0.4, 0.1][i]); P(c, t, [[a, 'neutral']], gesture(['think', 'wave', 'nodYes'][i], t, a + 0.2 * i, 1.6), i + 3);
      bubble(c, ['COCOA?', 'SO COLD', 'NICE HAT'][i], t, a + 0.3 + 0.25 * i); });
    bubble(hero, 'LOCKED', t, a + 0.9, 1e9, 'lock'); wreath.visible = true; wreath.position.set(3.75, 1.45, -0.6);
    if (back) camLerp(day, t, a, b, V(HX + 1.3, 1.9, 6.4), V(HX + 1.1, 1.8, 7.2), V(HX + 0.2, 1.4, -2), V(HX + 0.2, 1.4, -2), 0.02); else camLerp(day, t, a, b, V(HX + 1.1, 1.8, 7.2), V(HX + 1.3, 1.9, 6.4), V(HX + 0.2, 1.4, -2), V(HX + 0.2, 1.4, -2), 0.02);
    day.focus(5, 0.0006); items(hero, ...NB); label = t > BEATS.lock && !back ? 'EXCEPT ME' : null; };
  shot(0, day, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. until Christmas: nobody has ever been surprised by a present (a kid opens a gift by the tree, bored)
  shot(S0(1), ind, (t) => { place(kid, -2.6, -1.2, 0.5); inHand(kid, gift, -0.4, 0.75, 0.55); P(kid, t, [[S0(1), 'blank'], [MID(1, 0.55), 'sad']], gesture('shrug', t, MID(1, 0.6), D(1) * 0.4), 3);
    bubble(kid, 'SOCKS. KNEW IT.', t, MID(1, 0.45)); label = t > MID(1, 0.5) ? 'NO SURPRISES. EVER.' : null; close(ind, kid, t, S0(1), S1(1) + 0.3, 3.2, 2.7, 0.3, 0.15); items(kid); });
  // 2. Mom heard about her necklace in July; Dad heard his own socks being wrapped (two quick beats)
  shot(S0(2), ind, (t) => { const b1 = MID(2, 0.5);
    if (t < b1) { place(mom, 2.6, -3.0, -0.2); P(mom, t, [[S0(2), 'neutral'], [S0(2) + 0.4, 'excited']], gesture('clap', t, S0(2) + 0.4, b1 - S0(2)), 2); bubble(mom, 'A NECKLACE!', t, S0(2) + 0.3, 1e9, 'loud'); label = 'JULY'; close(ind, mom, t, S0(2), b1, 3.0, 2.6, 0.3, 0.1); items(mom); }
    else { place(dad, -1.8, 1.6, 0.4); inHand(dad, gift, -0.4, 0.75, 0.55); P(dad, t, [[b1, 'blank'], [b1 + 0.5, 'sad']], gesture('slump', t, b1 + 0.4, D(2)), 5); bubble(dad, 'MY OWN SOCKS', t, b1 + 0.2); label = 'DECEMBER'; close(ind, dad, t, b1, S1(2) + 0.3, 3.1, 2.7, -0.3, 0.1); items(dad); } });
  // 3. so I'm the only one who can keep a secret: the most important kid on my street
  shot(S0(3), day, (t) => { place(hero, HX + 0.4, 0, -0.3); P(hero, t, [[S0(3), 'neutral'], [MID(3, 0.5), 'proud']], gesture('proud', t, MID(3, 0.5), D(3) * 0.5), 1); bubble(hero, 'LOCKED', t, S0(3) + 0.3, 1e9, 'lock'); headSpark(hero, t, MID(3, 0.5));
    label = t > MID(3, 0.55) ? 'MOST IMPORTANT KID' : null; close(day, hero, t, S0(3), S1(3) + 0.3, 2.9, 2.3, 0.3, 0.1); items(hero); });
  // 4. my little sister Mia still believes in Santa; last chance (at the window)
  shot(S0(4), ind, (t) => { place(mia, 2.8, -3.7, 0.15); P(mia, t, [[S0(4), 'happy'], [MID(4, 0.6), 'excited']], gesture('cheer', t, MID(4, 0.2), D(4) * 0.5), 4); bubble(mia, 'SANTA IS REAL!', t, S0(4) + 0.4);
    label = t > MID(4, 0.6) ? 'LAST CHANCE' : null; close(ind, mia, t, S0(4), S1(4) + 0.3, 3.0, 2.4, 0.2, 0.15); items(mia); });
  // 5. Dad hid the red bike in the garage
  shot(S0(5), ind, (t) => { bikeG.visible = true; bikeG.position.set(41.6, 0, -2.2); bikeG.rotation.y = 1.2; place(dad, 39.2, -0.8, 0.9); P(dad, t, [[S0(5), 'happy'], [MID(5, 0.6), 'nervous']], gesture(t < MID(5, 0.55) ? 'point' : 'lookAround', t, t < MID(5, 0.55) ? S0(5) + 0.2 : MID(5, 0.55), D(5) * 0.45), 5);
    label = t > MID(5, 0.3) ? 'THE GARAGE' : null; camLerp(ind, t, S0(5), S1(5) + 0.3, V(39.9, 2.1, 6.4), V(40.1, 2.0, 5.6), V(40.4, 1.0, -1.5), V(40.4, 1.0, -1.5), 0.02); ind.focus(5.5, 0.0005); items(dad); });
  // 6. not thinking about it was impossible: BIKE, GARAGE, BIKE, BIKE as Mia walks by
  shot(S0(6), ind, (t) => { const tb = MID(6, 0.35); place(dad, -1.6, 2.4, 0.2); P(dad, t, [[S0(6), 'neutral'], [tb, 'nervous']], gesture('coverMouth', t, tb + 0.2, D(6)), 5, { shake: t > tb ? 0.3 : 0 });
    const u = t - S0(6); place(mia, lerp(0.9, -0.9, clamp(u / D(6))), 1.0, -Math.PI / 2); mia.pose({ t, gait: 1, dist: u * 1.0, blink: autoBlink(t, 4), ...exprAt(t, [[S0(6), 'neutral'], [tb + 0.6, 'suspicious']]), look: t > tb + 0.4 ? 0.9 : 0 });
    ['BIKE', 'GARAGE!', 'BIKE!!', 'BIKE!!!'].forEach((b, k) => { const t0 = tb + k * 0.4; if (t > t0 && (t < t0 + 0.42 || k === 3)) bubbles.push([dad, b, t0, 'loud']); });
    camLerp(ind, t, S0(6), S1(6) + 0.3, V(-0.5, 2.4, 8.0), V(-0.6, 2.3, 7.3), V(-0.9, 1.75, 1.6), V(-0.9, 1.75, 1.6), 0.02); ind.focus(5.5, 0.0005); items(dad, mia); });
  // 7. Christmas Eve dinner: Mia listening, eyes narrower and narrower
  shot(S0(7), ind, (t) => { const b1 = MID(7, 0.45);
    if (t < b1) { seat(mom, 'mom', t, [[S0(7), 'smile']], null, 2); seat(gpa, 'gpa', t, [[S0(7), 'neutral']], null, 6); seat(dad, 'dad', t, [[S0(7), 'nervous']], null, 5); seat(mia, 'mia', t, [[S0(7), 'suspicious']], null, 4, { look: -0.4 });
      place(hero, KT.x - 2.7, KT.z, Math.PI / 2, 0.3); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(7), 'neutral']]) }); sideCam(t, S0(7), b1); label = 'CHRISTMAS EVE'; items(mom, gpa, dad, mia, hero); }
    else { seat(mia, 'mia', t, [[b1, 'suspicious']], null, 4, { eyeX: Math.sin(t * 3) * 0.7 }); close(ind, mia, t, b1, S1(7) + 0.3, 2.4, 1.8, 0.15, 0.05, 0.02); items(mia); } });
  // 8. one more thought, and Santa was over (Dad sweating, BI... starting)
  shot(S0(8), ind, (t) => { seat(dad, 'dad', t, [[S0(8), 'nervous'], [MID(8, 0.6), 'scared']], gesture('holdHead', t, MID(8, 0.4), D(8)), 5, { shake: 0.4 }); bubble(dad, 'BI...', t, MID(8, 0.3), 1e9, 'loud');
    label = 'ONE MORE THOUGHT'; close(ind, dad, t, S0(8), S1(8) + 0.4, 2.6, 2.0, 0.25, 0.1); items(dad); });
  // 9. so I did the one thing nobody here can see coming: a plan inside my head
  shot(S0(9), ind, (t) => { place(hero, KT.x - 2.7, KT.z, Math.PI / 2, 0.3); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(9), 'neutral'], [MID(9, 0.5), 'determined']]), ...mixPose(gesture('think', t, S0(9) + 0.2, D(9))) });
    bubble(hero, 'LOCKED', t, S0(9) + 0.2, 1e9, 'lock'); headSpark(hero, t, MID(9, 0.6)); label = t > MID(9, 0.5) ? 'A SECRET PLAN' : null; close(ind, hero, t, S0(9), S1(9) + 0.3, 2.6, 2.1, -0.35, 0.1); items(hero); });
  // 10. I stood up: whatever you do, don't think about a pink elephant
  shot(S0(10), ind, (t) => { const tu = S0(10) + 0.3; place(hero, KT.x - 2.7, KT.z, Math.PI / 2, t < tu ? 0.3 : 0); hero.pose({ t, sit: t < tu ? 1 - seg(t, S0(10), tu) : 0, blink: autoBlink(t, 1), talk: t > tu ? 0.8 : 0, ...exprAt(t, [[S0(10), 'determined'], [MID(10, 0.7), 'smug']]), ...mixPose(gesture('pointUp', t, tu, D(10))) });
    seat(mom, 'mom', t, [[S0(10), 'confused']], null, 2, { look: -0.9 }); seat(gpa, 'gpa', t, [[S0(10), 'suspicious']], null, 6, { look: -1.0 }); seat(dad, 'dad', t, [[S0(10), 'nervous']], null, 5, { look: 0.9 }); seat(mia, 'mia', t, [[S0(10), 'confused']], null, 4, { look: 1.0 });
    sideCam(t, S0(10), S1(10) + 0.3, 5.4, 4.6); label = t > MID(10, 0.6) ? 'PINK ELEPHANT' : null; items(hero, mom, gpa, dad, mia); });
  // 11. because you can't stop a thought (Grandpa tries not to)
  shot(S0(11), ind, (t) => { seat(gpa, 'gpa', t, [[S0(11), 'confused'], [MID(11, 0.6), 'shock']], gesture('holdHead', t, MID(11, 0.5), D(11)), 6); bubble(gpa, 'PINK...', t, MID(11, 0.45), 1e9, 'pink');
    label = "YOU CAN'T STOP IT"; close(ind, gpa, t, S0(11), S1(11) + 0.3, 2.7, 2.2, -0.25, 0.1); items(gpa); });
  // 12. every head exploded: PINK ELEPHANT everywhere
  shot(S0(12), ind, (t) => { const te = S0(12) + 0.15; [['mom', mom, 2, 'coverMouth'], ['gpa', gpa, 6, 'holdHead'], ['dad', dad, 5, 'facepalm'], ['mia', mia, 4, 'clap']].forEach(([k, c, sd, g], i) => { seat(c, k, t, [[S0(12), 'shock'], [te + 0.5 + 0.1 * i, i === 3 ? 'laugh' : 'surprised']], gesture(g, t, te + 0.1 * i, D(12)), sd); bubble(c, ['PINK ELEPHANT', 'PINK ELEPHANT!', 'ELEPHANT!!', 'DANCING ELEPHANT'][i], t, te + 0.25 * i, 1e9, 'pink'); });
    place(hero, KT.x - 2.7, KT.z, Math.PI / 2); P(hero, t, [[S0(12), 'smug']], null, 1); flashA = t > te && t < te + 0.3 ? 1 - (t - te) / 0.3 : 0;
    sideCam(t, S0(12), S1(12) + 0.3, 5.6, 5.2, 0.05); label = 'BOOM'; items(hero, mom, gpa, dad, mia); });
  // 13. Dad sweating, Mom giggling, Grandpa's elephant wearing a tiny hat (three quick beats)
  shot(S0(13), ind, (t) => { const b1 = MID(13, 0.3), b2 = MID(13, 0.55);
    if (t < b1) { seat(dad, 'dad', t, [[S0(13), 'nervous']], gesture('facepalm', t, S0(13), b1 - S0(13) + 0.3), 5, { shake: 0.5 }); bubble(dad, 'PINK ELEPHANT', t, S0(13), 1e9, 'pink'); close(ind, dad, t, S0(13), b1, 2.6, 2.3, 0.3, 0.1); items(dad); }
    else if (t < b2) { seat(mom, 'mom', t, [[b1, 'laugh']], gesture('coverMouth', t, b1, b2 - b1 + 0.3), 2); bubble(mom, 'TINY ELEPHANT!', t, b1 + 0.05, 1e9, 'pink'); close(ind, mom, t, b1, b2, 2.6, 2.3, -0.3, 0.1); items(mom); }
    else { seat(gpa, 'gpa', t, [[b2, 'smug'], [b2 + 0.6, 'proud']], gesture('nodYes', t, b2 + 0.3, 1.2), 6); bubble(gpa, 'ELEPHANT IN A HAT', t, b2 + 0.1, 1e9, 'pink'); close(ind, gpa, t, b2, S1(13) + 0.3, 2.7, 2.3, 0.3, 0.1); label = 'TINY HAT'; items(gpa); } });
  // 14. under all that noise, nobody could hear a single bike (Mia confused, nothing but elephants)
  shot(S0(14), ind, (t) => { seat(mia, 'mia', t, [[S0(14), 'confused'], [MID(14, 0.6), 'blank']], gesture('shrug', t, MID(14, 0.4), D(14) * 0.6), 4, { eyeX: Math.sin(t * 2.4) * 0.6 }); bubble(mia, 'ELEPHANTS???', t, S0(14) + 0.2);
    label = t > MID(14, 0.5) ? 'NOT ONE BIKE' : null; close(ind, mia, t, S0(14), S1(14) + 0.3, 2.5, 2.0, 0.2, 0.1); items(mia); });
  // 15. next morning: Mia runs downstairs, sees the red bike, screams (first real surprise in years)
  shot(S0(15), ind, (t) => { const ts = MID(15, 0.42); bikeG.visible = true; bikeG.position.set(-2.3, 0, 0.6); bikeG.rotation.y = 0.5; const u = clamp((t - S0(15)) / (ts - S0(15)));
    place(mia, lerp(3.0, -0.6, u), lerp(1.4, 0.9, u), -Math.PI / 2 + 0.15); mia.pose({ t, gait: 1 - seg(t, ts - 0.3, ts), dist: (t - S0(15)) * 2.0, blink: autoBlink(t, 4), ...exprAt(t, [[S0(15), 'excited'], [ts, 'shock'], [ts + 0.6, 'laugh']]), ...mixPose(gesture('jump', t, ts + 0.4, D(15) * 0.5)) });
    flashA = t > ts && t < ts + 0.3 ? 1 - (t - ts) / 0.3 : 0; sparkAt({ getWorldPosition: (v) => v.set(-2.3, 1.3, 0.6) }, t, ts);
    label = t > ts ? 'FIRST SURPRISE IN YEARS' : 'CHRISTMAS MORNING'; camLerp(ind, t, S0(15), S1(15) + 0.3, V(-4.9, 1.6, 2.2), V(-4.6, 1.5, 1.9), V(0.4, 1.0, 0.7), V(-0.4, 0.95, 0.8), 0.02); ind.focus(5, 0.0006); items(mia); });
  // 16. thank you Santa... can I have a pink elephant now? (Mia at the window, then the hero facepalms)
  shot(S0(16), ind, (t) => { const b1 = MID(16, 0.62);
    if (t < b1) { place(mia, 2.8, -3.7, 0.15); mia.pose({ t, blink: autoBlink(t, 4), talk: t > MID(16, 0.3) ? 0.7 : 0, ...exprAt(t, [[S0(16), 'happy'], [MID(16, 0.4), 'excited']]), ...mixPose(gesture('pointUp', t, S0(16) + 0.3, D(16))) }); bubble(mia, 'PINK ELEPHANT?', t, MID(16, 0.4), 1e9, 'pink'); close(ind, mia, t, S0(16), b1, 2.9, 2.4, 0.25, 0.15); items(mia); }
    else { place(hero, 0.6, 2.2, 0.3); P(hero, t, [[b1, 'shock']], gesture('facepalm', t, b1 + 0.1, D(16)), 1); close(ind, hero, t, b1, S1(16) + 0.3, 2.7, 2.3, 0.3, 0.1); label = 'OH NO'; items(hero); } });
  // 17. but that wasn't the strangest rule in this town (hero on the snowy street, looks around)
  shot(S0(17), day, (t) => { place(hero, HX + 0.4, -6, 0.2); P(hero, t, [[S0(17), 'suspicious'], [MID(17, 0.6), 'nervous']], gesture('lookAround', t, S0(17), D(17)), 1); label = 'NOT THE STRANGEST RULE';
    close(day, hero, t, S0(17), S1(17) + 0.3, 3.2, 2.5, -0.3, 0.1); items(hero); });
  shot(S0(18), day, (t) => hook(t, S0(18), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); [gift, bikeG, wreath].forEach((o) => { o.visible = false; });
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
        for (const [dx, dy, r] of [[-0.12, 0.16, 0.016], [-0.18, 0.3, 0.01]]) { ctx.beginPath(); ctx.arc(w * dx, h * dy, W * r, 0, 7); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tx = kind === 'lock' ? W * 0.03 : 0; ctx.fillText(txt, tx, -h / 2 + h * 0.04);
        if (kind === 'lock') { const lx = -w / 2 + W * 0.055, ly = -h / 2; ctx.fillStyle = '#FFB547'; ctx.fillRect(lx - W * 0.018, ly - W * 0.004, W * 0.036, W * 0.028); ctx.strokeStyle = '#FFB547'; ctx.lineWidth = W * 0.007; ctx.beginPath(); ctx.arc(lx, ly - W * 0.006, W * 0.012, Math.PI, 0); ctx.stroke(); }
        ctx.restore(); }
      const pill = (txt) => { const y = H * 0.12; ctx.save(); ctx.font = `900 ${W * 0.065}px Nunito`; const w = ctx.measureText(txt).width + W * 0.1, h = W * 0.12; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${0.8 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['thoughts', 'except', 'christmas', 'surprised', 'necklace', 'socks', 'secret', 'important', 'santa', 'bike', 'garage', 'impossible', 'eve', 'narrower', 'forever', 'plan', 'pink', 'elephant', 'exploded', 'sweating', 'giggling', 'hat', 'noise', 'screamed', 'surprise', 'strangest'] });
      if (t > S1(18) - 0.2) drawLogo(ctx, W * 0.5, H * 0.22, W * 0.16 * backOut(clamp((t - S1(18) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
