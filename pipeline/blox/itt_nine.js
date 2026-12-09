// In This Town ep.35 "at exactly nine o'clock every night everybody falls asleep... except me" (Premise rule: everyone has it, the narrator
// is the one exception; stakes between people: nobody believes him (Leo, the teacher), Mrs. Patel and her baby asleep above the burning
// bakery; twist: Mia was awake every night too and pretended to sleep; funny end: Dad still sleeps in his mashed potatoes).
// Complete one-part story. Kit v7 (template: itt_future.js).
import { THREE, tex, makeStage, makeChar, buildTown, room, car, rbox, ball, cyl, at, rot, mat, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './nine_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments shared with sound.py (same formulas there)
export const BEATS = { nine: MID(0, 0.62), plop: MID(2, 0.55), stop: MID(4, 0.5), smoke: MID(9, 0.5), knock: MID(12, 0.4), run: S0(13) + 0.3, spray: S0(14), mia: MID(15, 0.3), out: MID(18, 0.75), cheer: S0(20) + 0.2, nine2: S0(22) + 0.3 };

export function build(gl, W, H, opt = {}) {
  const NT = makeStage(gl, W, H, { ...opt, night: true, fov: 42, shadowBox: 26, dof: true });
  const R = NT.renderer;
  const DY = makeStage(gl, W, H, { ...opt, renderer: R, fov: 42, shadowBox: 26, dof: true });
  const IN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 12, dof: true });
  const NI = makeStage(gl, W, H, { ...opt, renderer: R, night: true, indoor: true, fov: 40, shadowBox: 10, dof: true });
  NT.expo = 1.35; DY.expo = 1.05; IN.expo = 0.95; NI.expo = 1.25;
  const townN = buildTown(NT.scene, { z1: 20, seed: 7 }), townD = buildTown(DY.scene, { z1: 20, seed: 7, clear: [-40, 20] });
  const NS = NT.scene, DS = DY.scene, IS = IN.scene, XS = NI.scene;
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16, y = 4.6) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); sc.add(p); return p; };

  // ---------- the bakery closing the near end of the street (faces -z), plaza in front; night = fire, day = burned ----------
  const BZ = 26; // front wall
  const bakery = (sc, burnt) => {
    sc.add(at(rbox(24, 0.24, 16, '#b9bdc8', 0.04, { cast: false, map: tex('speckle', 6, 4) }), -4, -0.1, 28));
    sc.add(at(rbox(9, 7.6, 6, burnt ? '#6b5a52' : '#c98a6a', 0.05, { map: tex('brick', 6, 10), bump: 2, rough: 0.85, coat: 0 }), -4, 3.8, BZ + 3));
    sc.add(at(rbox(9.6, 0.4, 6.6, '#3a2a2a', 0.05), -4, 7.7, BZ + 3));
    const win = (x, y, w, h, c) => { sc.add(at(rbox(w + 0.3, h + 0.3, 0.12, '#f4f1ea', 0.03), x, y, BZ - 0.02)); sc.add(at(rbox(w, h, 0.1, c, 0.02, { emissive: c, ei: burnt ? 0 : 0.9, cast: false }), x, y, BZ - 0.06)); };
    win(-6.0, 1.7, 3.0, 1.8, burnt ? '#1d1b1f' : '#ffb35a'); win(-6, 5.4, 1.6, 1.4, burnt ? '#1d1b1f' : '#ffd27a'); win(-2, 5.4, 1.6, 1.4, burnt ? '#1d1b1f' : '#ffd27a');
    sc.add(at(rbox(1.5, 2.6, 0.14, '#6b3a34', 0.03), -2.2, 1.3, BZ - 0.04));
    for (let i = 0; i < 8; i++) sc.add(rot(at(rbox(1.1, 0.1, 1.1, i % 2 ? '#f4f1ea' : '#e63946', 0.02), -8.0 + i * 1.12 + 0.5, 3.05, BZ - 0.5), -0.4, 0, 0)); // awning
    { const s = sign('BAKERY', '#0E1630', '#FFB547', 3.6, 0.8, 0.6); s.position.set(-4.6, 3.9, BZ - 0.07); sc.add(s); } logoOn(sc, -0.6, 3.9, BZ - 0.08, 0.8);
    if (burnt) for (const [x, y, w, h] of [[-6, 2.9, 3.6, 1.6], [-6, 6.6, 2.4, 1.4], [-2, 6.6, 2.4, 1.2]]) sc.add(at(rbox(w, h, 0.04, '#1d1b1f', 0.02, { cast: false }), x, y, BZ - 0.1));
    sc.add(at(rbox(1.2, 0.8, 0.6, '#2f7d4f', 0.05), 4.4, 0.4, 9.0)); sc.add(rot(at(cyl(0.45, 0.45, 0.3, '#3a9a3a'), 4.4, 1.0, 9.0), Math.PI / 2, 0, 0)); // hose reel
  };
  bakery(NS, false); bakery(DS, true);
  // fire: emissive flame blocks + a flickering light (night town only)
  const fire = new THREE.Group(); NS.add(fire); const flames = [];
  for (let i = 0; i < 14; i++) { const big = i < 6, f = cyl(0, big ? 0.6 : 0.4, big ? 1.8 : 1.2, i % 3 ? '#ff8a1e' : '#ffd23f', { emissive: i % 3 ? '#ff6a00' : '#ffcc33', ei: 1.1, cast: false }); const x = -8 + (i % 7) * 1.3, y = i < 7 ? 1.9 : 6.0; f.position.set(x, y, BZ - 0.3); fire.add(f); flames.push([f, x, y, i]); }
  const fireL = new THREE.PointLight('#ff7a1e', 0, 40, 1.3); fireL.position.set(-5, 3.5, BZ - 3); NS.add(fireL);
  let fireK = 0; const setFire = (k, t) => { fireK = k; fire.visible = k > 0.01; flames.forEach(([f, x, y, i]) => { const s = k * (0.75 + 0.35 * Math.sin(t * 13 + i * 1.7)); f.scale.set(s, s * (1 + 0.3 * Math.sin(t * 9 + i)), s); f.position.y = y + 0.4 * s; }); fireL.intensity = 40 * k * (0.85 + 0.15 * Math.sin(t * 17)); };
  // street lights near the action (lamps carry no real light)
  for (const z of [-28, -8, 12]) light(NS, 1.4, z, '#ffd9a0', 10, 5.5);
  const taxi = car('#ffcc33'); NS.add(taxi); { const s = sign('TAXI', '#1d1b1f', '#ffcc33', 0.9, 0.3, 0.7); s.position.set(0, 2.25, -0.3); s.rotation.x = -Math.PI / 2 * 0; taxi.add(s); }
  // water and extinguisher puffs
  const drops = []; for (let i = 0; i < 22; i++) { const b = ball(0.09, '#8fd0ff', { emissive: '#5ab0ff', ei: 0.6, cast: false }); NS.add(b); drops.push(b); }
  const puffs = []; for (let i = 0; i < 14; i++) { const b = ball(0.35, '#f4f6fb', { emissive: '#ffffff', ei: 0.3, cast: false }); NS.add(b); puffs.push(b); }
  const arc = (arr, from, to, t, rate, k, sz = 1) => arr.forEach((b, i) => { const u = (t * rate + i / arr.length) % 1; b.visible = k > 0; b.position.copy(from).lerp(to, u); b.position.y += Math.sin(u * Math.PI) * 1.2 * (arr === drops ? 1 : 0.3); b.scale.setScalar(sz * (arr === puffs ? 0.4 + 1.6 * u : 1)); });
  // ---------- night interiors: dinner (x=0), Mrs. Patel's bedroom (x=-40), Mia's bedroom (x=-80) ----------
  room(XS, { w: 12, d: 9, window: 'left', wall: '#7a8a6a', floor: '#6b4a2f', night: true }); light(XS, 0, 0.5, '#ffe2b0', 9, 3.8);
  XS.add(at(rbox(3.2, 0.1, 1.6, '#8a5a33', 0.03), 0, 1.0, -1.4)); for (const [x, z] of [[-1.4, -2.0], [1.4, -2.0], [-1.4, -0.8], [1.4, -0.8]]) XS.add(at(rbox(0.1, 1.0, 0.1, '#5a3a22', 0.02), x, 0.5, z));
  const plate = (x, z) => { XS.add(at(cyl(0.3, 0.26, 0.05, '#f4f4f4'), x, 1.08, z)); const m = ball(0.16, '#f2e6b8', { rough: 0.9 }); m.scale.set(1.3, 0.6, 1.1); XS.add(at(m, x, 1.14, z)); XS.add(at(ball(0.05, '#ffd23f'), x, 1.22, z)); };
  plate(0.2, -0.85); plate(-0.9, -1.9);
  const clockT = (txt) => textTex((c, w, h) => { c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.48, 0, 7); c.fill(); c.strokeStyle = '#1d1b1f'; c.lineWidth = 14; c.stroke(); c.fillStyle = '#1d1b1f'; c.font = `900 ${h * 0.3}px Nunito`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h * 0.53); }, 256, 256);
  { const d = decal(clockT('9:00'), 0.9, 0.9); d.position.set(2.6, 3.2, -4.38); XS.add(d); } logoOn(XS, -2.6, 3.0, -4.38, 0.8);
  const bed = (x0, col) => { XS.add(at(rbox(2.4, 0.5, 4.0, '#7a5232', 0.04), x0, 0.25, -2.4)); XS.add(at(rbox(2.3, 0.25, 3.9, '#f4f1ea', 0.08), x0, 0.6, -2.4)); XS.add(at(rbox(2.32, 0.2, 2.6, col, 0.06), x0, 0.78, -1.8)); XS.add(at(rbox(1.4, 0.25, 0.7, '#ffffff', 0.1), x0, 0.84, -3.9)); XS.add(at(rbox(2.4, 1.2, 0.2, '#7a5232', 0.04), x0, 1.0, -4.45)); };
  room(XS, { w: 10, d: 9, window: 'left', wall: '#6a5a7a', floor: '#6b4a2f', night: true }).group.position.x = -40; bed(-38.4, '#9b5de5'); light(XS, -40, 1, '#8aa4ee', 5);
  XS.add(at(rbox(1.2, 0.9, 0.8, '#d9c2a0', 0.04), -40.8, 0.45, -3.4)); const baby = new THREE.Group(); baby.add(rbox(0.5, 0.25, 0.3, '#ffd6e8', 0.12)); baby.add(at(ball(0.15, PAL.skins[3]), 0.3, 0.06, 0)); baby.position.set(-40.8, 1.05, -3.4); XS.add(baby);
  const glowP = new THREE.PointLight('#ff7a1e', 0, 14, 1.3); glowP.position.set(-44, 2.6, -0.5); XS.add(glowP); logoOn(XS, -38.4, 3.0, -4.38, 0.7);
  room(XS, { w: 10, d: 9, window: 'left', wall: '#5a6a8a', floor: '#6b4a2f', night: true }).group.position.x = -80; bed(-78.4, '#ff6fae'); light(XS, -80, 1, '#8aa4ee', 6);
  { const d = decal(clockT('3:12'), 0.6, 0.6); d.position.set(-81.4, 3.0, -4.38); XS.add(d); } logoOn(XS, -79.0, 3.1, -4.38, 0.7);
  // ---------- day classroom (IN x=0) ----------
  room(IS, { w: 12, d: 10, window: 'left', wall: '#d6e4c9', floor: '#a7713f' }); light(IS, 0);
  IS.add(at(rbox(5, 2.2, 0.08, '#2f4f3a', 0.02), 0, 2.6, -4.86)); { const s = sign('9 PM = SLEEP', '#2f4f3a', '#ffffff', 2.6, 0.7, 0.6); s.position.set(0, 2.9, -4.8); IS.add(s); } logoOn(IS, 3.6, 3.4, -4.86, 0.8);
  // ---------- props in hand ----------
  const nozzle = new THREE.Group(); nozzle.add(rot(cyl(0.06, 0.09, 0.4, '#3a9a3a'), Math.PI / 2, 0, 0)); nozzle.add(rot(at(cyl(0.3, 0.3, 0.12, '#3a9a3a'), 0, -0.2, -0.1), 0, 0, Math.PI / 2));
  const ext = new THREE.Group(); ext.add(cyl(0.16, 0.16, 0.7, '#e63946')); ext.add(at(cyl(0.05, 0.05, 0.15, '#1d1b1f'), 0, 0.42, 0)); ext.add(rot(at(cyl(0.03, 0.05, 0.4, '#1d1b1f'), 0, 0.4, 0.2), Math.PI / 2.5, 0, 0));
  const bag = rbox(0.5, 0.5, 0.2, '#6b4a2f', 0.06);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#2f8f9a', top: 'hoodie', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const mia = makeChar({ name: 'mia', height: 0.85, skin: PAL.skins[4], hair: '#1d1b1f', hair2: '#33241a', style: 'blkLong', shirt: '#ff6fae', top: 'hoodie', face: 'blkSoft', lash: true, pants: '#26262c' });
  const leo = makeChar({ name: 'leo', height: 0.85, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSpikes', shirt: '#2f6fe0', top: 'jacket', inner: '#f4f1ea', face: 'blkSmug', pants: '#26262c' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c' });
  const dad = makeChar({ name: 'dad', skin: PAL.skins[1], hair: '#5a3a22', style: 'blkSwoop', shirt: '#7a8a9a', top: 'tee', face: 'blkTired', stubble: true, pants: '#3a3d44' });
  const mail = makeChar({ name: 'mail', skin: PAL.skins[3], hair: '#2b1d14', style: 'blkBuzz', shirt: '#3d5a80', top: 'jacket', inner: '#f4f1ea', face: 'blkSharp', moustache: true, pants: '#26262c', hat: 'cap', hatColor: '#3d5a80' });
  const tea = makeChar({ name: 'tea', skin: PAL.skins[3], hair: '#6b4a2f', style: 'blkBob', shirt: '#3d5a80', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, lash: true, pants: '#3a3d44' });
  const patel = makeChar({ name: 'patel', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkLong', shirt: '#e9a23b', top: 'tee', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const ALL = [hero, mia, leo, K1, dad, mail, tea, patel];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = NT, curItems = [], sparks = [], label = null, zz = [], smoke = 0, flashA = 0, allow = [], stars = 0;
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
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  const inHand = (c, obj, dx = -0.62, dy = 0.9, dz = 0.5, tilt = 0, stg = curStage) => { if (obj.parent !== stg.scene) stg.scene.add(obj); const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(tilt, c.root.rotation.y, 0); };
  const sleep = (c, t, t0, seed, extra = {}) => { P(c, t, [[0, 'neutral'], [t0, 'sleepy'], [t0 + 0.4, 'asleep']], gesture('doze', t, t0, 30), seed, extra); if (t > t0 + 0.4) zz.push([c, t0 + 0.4]); };
  const walkZ = (c, t, a, z0, z1, x, dur, e, g, seed = 1, run = 0) => { const k = clamp((t - a) / dur), d = Math.abs(z1 - z0) * k; place(c, x, lerp(z0, z1, k), z1 > z0 ? 0 : Math.PI); c.pose({ t, gait: k < 1 ? 1 : 0, run, dist: d, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : {}) }); };
  const hideFx = () => { drops.forEach((b) => (b.visible = false)); puffs.forEach((b) => (b.visible = false)); };

  // 0 + 23 (loop). 8:59 -> 9:00: the people on the street fall asleep where they stand (the hero doesn't)
  const nine = (t, a, b, nineT, lbl) => { const z = -14;
    [[K1, 0.9, z - 3.5, -0.4], [mail, 2.9, z - 2.5, -0.5], [leo, 3.2, z - 5.5, -0.2]].forEach(([c, x, zz0, yaw], i) => { place(c, x, zz0, yaw); sleep(c, t, nineT + 0.12 * i, i + 3); });
    place(hero, 1.6, z, -0.6); P(hero, t, [[a, 'neutral'], [nineT + 0.5, 'surprised']], gesture('lookAround', t, nineT + 0.4, 1.4), 1);
    camLerp(NT, t, a, b, V(-1.2, 1.5, z + 3.6), V(-0.9, 1.5, z + 3.0), V(1.6, 1.2, z - 0.8), V(1.6, 1.2, z - 0.8), 0.02); NT.focus(5.5, 0.0005); stars = 1; label = lbl ?? (t < nineT ? '8:59 PM' : '9:00 PM'); items(hero, K1, mail, leo); };
  shot(0, NT, (t) => nine(t, 0, S1(0) + 0.3, BEATS.nine));
  // 1. wherever they are, whatever they're doing. everybody except me. (hero close among the sleepers)
  shot(S0(1), NT, (t) => { const z = -14; [[K1, 0.9, z - 3.5, -0.4], [mail, 2.9, z - 2.5, -0.5]].forEach(([c, x, zz0, yaw], i) => { place(c, x, zz0, yaw); sleep(c, t, -5, i + 3); });
    place(hero, 1.6, z, -0.6); P(hero, t, [[S0(1), 'confused'], [MID(1, 0.6), 'sad']], gesture('shrug', t, MID(1, 0.6), 1.4), 1);
    close(NT, hero, t, S0(1), S1(1) + 0.3, 3.2, 2.6, 0.4, 0.1); stars = 1; label = t > MID(1, 0.55) ? 'EXCEPT ME' : 'EVERYBODY'; items(hero, K1, mail); });
  // 2. dad falls asleep mid-sentence, face first in his mashed potatoes
  const dinner = (t, t0, talk) => { place(dad, 0.2, -0.25, Math.PI, 0); const k = seg(t, t0, t0 + 0.35); P(dad, t, [[0, 'neutral'], [t0 - 0.1, 'sleepy'], [t0 + 0.2, 'asleep']], gesture('doze', t, t0 - 0.1, 30), 6, { sit: 1, talk: t < t0 && talk ? 0.7 : 0, nod: 1.1 * k, lean: 0.55 * k });
    if (t > t0 + 0.3) zz.push([dad, t0 + 0.3]); place(K1, -0.9, -2.55, 0, 0); P(K1, t, [[0, 'neutral'], [t0 + 0.3, 'shock']], null, 3, { sit: 1 }); };
  shot(S0(2), NI, (t) => { dinner(t, BEATS.plop, true); camLerp(NI, t, S0(2), S1(2) + 0.3, V(3.0, 1.6, -1.3), V(2.7, 1.55, -1.25), V(0.2, 1.25, -0.6), V(0.2, 1.2, -0.65), 0.02); NI.focus(3.8, 0.0007); label = t > BEATS.plop ? 'SPLAT' : '9:00 PM'; items(K1); });
  // 3. the mailman sleeps standing up, right on the corner
  shot(S0(3), NT, (t) => { place(mail, 1.6, -11.5, -0.6); sleep(mail, t, S0(3) - 0.2, 5); inHand(mail, bag, 0.62, 0.95, 0.1, 0, NT);
    camLerp(NT, t, S0(3), S1(3) + 0.3, V(-1.4, 1.5, -6.0), V(-1.0, 1.5, -6.8), V(1.6, 1.5, -11.5), V(1.6, 1.55, -11.5), 0.02); NT.focus(4.5, 0.0006); stars = 1; label = 'SLEEPING STANDING UP'; items(mail); });
  // 4. the taxi driver just stops in the middle of the road and starts snoring
  shot(S0(4), NT, (t) => { const st = BEATS.stop, u = clamp((t - S0(4)) / (st - S0(4) + 0.6)), z = -36 + 14 * (u - u * u / 2) * 2 * 0.5 * 1.6; taxi.visible = true; taxi.position.set(-2.1, 0.02, z); taxi.userData.roll(z); if (t > st + 0.3) zz.push([{ getWorldPosition: (v) => v.set(-2.1, 2.4, z) }, st + 0.3]);
    camLerp(NT, t, S0(4), S1(4) + 0.3, V(1.8, 1.0, -16.5), V(1.4, 1.1, -17.5), V(-2.1, 0.9, -24), V(-2.1, 1.0, z), 0.02); NT.focus(7, 0.0004); stars = 1; label = t > st ? 'ZZZ...' : 'TAXI'; items(); });
  // 5. every night, I'm the only person awake in the whole town (high wide)
  shot(S0(5), NT, (t) => { const w = (t - S0(5)) * 0.9; place(hero, 1.9, -20 + w, 0); hero.pose({ t, gait: 1, dist: w, blink: autoBlink(t, 1), ...exprAt(t, [[0, 'neutral']]) }); place(mail, 1.6, -11.5, -0.6); sleep(mail, t, -5, 5);
    camLerp(NT, t, S0(5), S1(5) + 0.3, V(-6, 12, -30), V(-5, 10, -27), V(0, 0, -14), V(0, 0, -12), 0.01); NT.focus(16, 0.0002); stars = 1; label = 'THE ONLY ONE AWAKE'; items(hero, mail); });
  // 6. I tried telling people, but nobody believes me (day street, Leo and K1 laugh)
  shot(S0(6), DY, (t) => { place(hero, 1.4, -28.4, 0.9); P(hero, t, [[0, 'worried']], gesture('armsOut', t, S0(6), D(6)), 1, { talk: t < MID(6, 0.6) ? 0.8 : 0 });
    place(leo, 3.4, -29.4, -Math.PI / 2 - 0.3); place(K1, 3.6, -27.4, -Math.PI / 2 + 0.3); [leo, K1].forEach((c, i) => P(c, t, [[0, 'suspicious'], [MID(6, 0.55), 'laugh']], gesture(i ? 'shakeNo' : 'point', t, MID(6, 0.5), 1.4), i + 3));
    camLerp(DY, t, S0(6), S1(6) + 0.3, V(-1.4, 1.6, -22.6), V(-1.2, 1.6, -23.0), V(2.3, 1.2, -28.4), V(2.3, 1.2, -28.4), 0.02); DY.focus(5, 0.0005); label = 'NOBODY BELIEVES ME'; items(hero, leo, K1); });
  // 7. Leo thinks I make it up. my teacher thinks I need more sleep. (classroom, cut halfway)
  shot(S0(7), IN, (t) => { const cut = MID(7, 0.45);
    if (t < cut) { place(leo, -1.0, -1.4, 0.3); P(leo, t, [[0, 'smug']], gesture('point', t, S0(7), cut - S0(7)), 4, { talk: 0.6 }); close(IN, leo, t, S0(7), cut, 2.8, 2.4, 0.3, 0.1); label = 'MADE IT UP?'; items(leo); }
    else { place(tea, 1.2, -2.6, -0.2); P(tea, t, [[cut, 'neutral'], [cut + 0.4, 'suspicious']], gesture('shakeNo', t, cut + 0.2, 1.4), 8); close(IN, tea, t, cut, S1(7) + 0.3, 3.2, 2.8, -0.3, 0.1); label = 'NEEDS MORE SLEEP'; items(tea); } });
  // 8. so every night I walk the empty streets, all alone
  shot(S0(8), NT, (t) => { const w = (t - S0(8)) * 1.0, z = -6 + w; place(hero, 1.9, z, 0); hero.pose({ t, gait: 1, dist: w, blink: autoBlink(t, 1), ...exprAt(t, [[0, 'sad']]), ...mixPose(gesture('slump', t, S0(8) - 0.3, D(8) + 1)) });
    camLerp(NT, t, S0(8), S1(8) + 0.3, V(-0.6, 1.1, z + 5.2), V(-0.4, 1.2, z + 4.6), V(1.9, 1.4, z - 0.5), V(1.9, 1.4, z - 0.5), 0.02); NT.focus(4.5, 0.0006); stars = 1; label = 'ALL ALONE'; items(hero); });
  // 9. until one night, I smelled smoke
  shot(S0(9), NT, (t) => { place(hero, 1.9, 6, -0.4); P(hero, t, [[S0(9), 'neutral'], [BEATS.smoke, 'suspicious']], gesture('lookAround', t, BEATS.smoke, 1.4), 1); setFire(0.25, t); smoke = seg(t, BEATS.smoke - 0.3, BEATS.smoke + 0.6) * 0.6;
    close(NT, hero, t, S0(9), S1(9) + 0.3, 2.8, 2.3, 0.6, 0.1); stars = 1; label = t > BEATS.smoke ? 'SMOKE?' : null; items(hero); });
  // 10. the bakery was on fire (wide)
  shot(S0(10), NT, (t) => { setFire(lerp(0.4, 0.8, seg(t, S0(10), S1(10))), t); smoke = 1;
    camLerp(NT, t, S0(10), S1(10) + 0.3, V(-2.4, 1.6, 12), V(-3.0, 2.0, 14.5), V(-4, 3.2, BZ), V(-4, 3.6, BZ), 0.02); NT.focus(14, 0.0003); stars = 1; label = 'FIRE!'; items(); });
  // 11. right above it, Mrs. Patel and her baby were fast asleep (bedroom, orange glow)
  shot(S0(11), NI, (t) => { place(patel, -38.4, -2.1, 0, 0.86 + patel.lieY); P(patel, t, [[0, 'asleep']], null, 7, { lie: 1 }); zz.push([patel, S0(11)]); zz.push([baby, S0(11) + 0.4]); glowP.intensity = 8 + 3 * Math.sin(t * 13);
    camLerp(NI, t, S0(11), S1(11) + 0.3, V(-38.6, 4.4, 1.6), V(-38.6, 4.2, 1.0), V(-38.6, 0.9, -3.1), V(-38.6, 0.9, -3.2), 0.02); NI.focus(4, 0.0006); label = 'FAST ASLEEP'; items(); });
  // 12. I screamed. I banged on every door. nobody woke up.
  shot(S0(12), NT, (t) => { place(hero, -2.2, BZ - 0.9, Math.PI); const cut = MID(12, 0.3); P(hero, t, [[0, 'terrified']], t < cut ? gesture('panic', t, S0(12), cut - S0(12) + 0.2) : gesture('knock', t, cut, D(12)), 1, { talk: t < cut ? 1 : 0 }); setFire(0.85, t); smoke = 1;
    camLerp(NT, t, S0(12), S1(12) + 0.3, V(0.6, 1.3, BZ - 3.6), V(0.2, 1.3, BZ - 3.2), V(-2.2, 1.4, BZ - 0.4), V(-2.2, 1.4, BZ - 0.4), 0.04); NT.focus(3.6, 0.0007); flashA = 0; label = t > cut ? 'BANG BANG BANG' : 'HELP!'; items(hero); });
  // 13. so I grabbed the garden hose from across the street, and I ran
  shot(S0(13), NT, (t) => { const a = BEATS.run, k = clamp((t - a) / (D(13) + 0.3)), x = lerp(4.0, 0.0, k), z = lerp(9.6, 20.5, k), d = Math.hypot(4, 10.9) * k; place(hero, x, z, Math.atan2(-4, 10.9)); hero.pose({ t, gait: k < 1 ? 1 : 0, run: 1, dist: d, blink: autoBlink(t, 1), ...exprAt(t, [[0, 'determined']]), ...mixPose(gesture('hold', t, a - 0.3, 3)) }); inHand(hero, nozzle, 0, 1.05, 0.7, 0, NT);
    setFire(0.9, t); smoke = 1; shoot(NT, V(x + 4.2, 1.2, z - 3.6), V(x, 1.0, z + 1.2), t, 0.04); NT.focus(5.5, 0.0005); stars = 1; label = 'THE GARDEN HOSE'; items(hero); });
  // 14. I sprayed until my arms were shaking, but the fire kept growing
  const sprayer = (c, t, x, seed, prop, arr, k) => { place(c, x, 20.8, Math.atan2(-5.5 - x, BZ - 20.8) * 0.8); P(c, t, [[0, 'determined']], gesture('hold', t, -1, 99), seed, { shake: seed === 1 ? 0.6 : 0 }); inHand(c, prop, 0, 1.1, 0.75, -0.3, NT); arc(arr, prop.position.clone(), V(-5.8, 1.8, BZ - 0.2), t, arr === drops ? 1.6 : 1.1, k); };
  shot(S0(14), NT, (t) => { sprayer(hero, t, -0.6, 1, nozzle, drops, 1); setFire(lerp(0.9, 1.15, seg(t, S0(14), S1(14))), t); smoke = 1;
    camLerp(NT, t, S0(14), S1(14) + 0.3, V(2.6, 1.5, 16.6), V(2.2, 1.6, 17.2), V(-2.6, 1.8, 23.4), V(-3.0, 2.0, 24.0), 0.04); NT.focus(5, 0.0005); stars = 1; label = 'IT KEPT GROWING'; items(hero); });
  // 15. then someone ran up beside me with a fire extinguisher
  shot(S0(15), NT, (t) => { sprayer(hero, t, -0.6, 1, nozzle, drops, 1); const k = clamp((t - S0(15) + 0.4) / 1.6), mx = lerp(5.0, 1.4, k), mz = lerp(16.5, 20.8, k); place(mia, mx, mz, k < 1 ? Math.atan2(-3.6, 4.3) : Math.PI - 0.2);
    mia.pose({ t, gait: k < 1 ? 1 : 0, run: 1, dist: 5.6 * k, blink: autoBlink(t, 2), ...exprAt(t, [[0, 'determined']]), ...mixPose(gesture('hold', t, S0(15) - 1, 4)) }); inHand(mia, ext, 0, 1.1, 0.7, -0.3, NT);
    hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[0, 'determined'], [BEATS.mia + 0.4, 'shock']]), ...mixPose(gesture('hold', t, -1, 99)) }); setFire(1.1, t); smoke = 1;
    camLerp(NT, t, S0(15), S1(15) + 0.3, V(-0.5, 1.5, 13.5), V(-0.3, 1.5, 14.0), V(0.6, 1.2, 20.5), V(0.5, 1.2, 20.6), 0.03); NT.focus(5, 0.0005); stars = 1; label = 'SOMEONE ELSE?!'; items(hero, mia); });
  // 16. it was Mia, from my class (close)
  shot(S0(16), NT, (t) => { place(mia, 1.4, 20.8, Math.PI - 0.6); P(mia, t, [[0, 'determined'], [MID(16, 0.6), 'smile']], gesture('hold', t, -1, 99), 2); inHand(mia, ext, 0, 1.1, 0.7, -0.3, NT); setFire(1.1, t);
    close(NT, mia, t, S0(16), S1(16) + 0.3, 2.8, 2.4, 0.5, 0.1); stars = 1; label = 'MIA'; items(mia); });
  // 17. she'd been awake every night too, she just pretended to sleep (flashback: her bed, eyes open)
  shot(S0(17), NT, (t) => { place(mia, 1.4, 20.8, Math.PI - 0.6); P(mia, t, [[0, 'embarrassed']], gesture('shrug', t, S0(17) + 0.2, 1.4), 2); setFire(1.1, t); close(NT, mia, t, S0(17), MID(17, 0.4), 2.6, 2.3, 0.4, 0.1); stars = 1; label = 'AWAKE EVERY NIGHT'; items(mia); });
  shot(MID(17, 0.4), NI, (t) => { const a = MID(17, 0.4); place(mia, -78.4, -2.1, 0, 0.86 + mia.lieY); P(mia, t, [[a, 'asleep'], [MID(17, 0.7), 'nervous']], null, 2, { lie: 1, eyeX: t > MID(17, 0.75) ? 0.8 : 0 });
    camLerp(NI, t, a, S1(17) + 0.3, V(-76.4, 2.6, -0.2), V(-76.8, 2.4, -0.6), V(-78.4, 0.9, -3.2), V(-78.4, 0.9, -3.4), 0.02); NI.focus(3.2, 0.0008); label = 'PRETENDING'; items(); });
  // 18. together, we put the fire out
  shot(S0(18), NT, (t) => { sprayer(hero, t, -0.6, 1, nozzle, drops, 1); sprayer(mia, t, 1.4, 2, ext, puffs, 1); const k = 1 - seg(t, S0(18), BEATS.out); setFire(1.1 * k, t); smoke = 0.4 + 0.6 * k; if (t > BEATS.out) { hideFx(); sparkAt({ getWorldPosition: (v) => v.set(-5, 2, BZ) }, t, BEATS.out); }
    camLerp(NT, t, S0(18), S1(18) + 0.3, V(3.4, 1.7, 15.6), V(3.0, 1.8, 16.2), V(-2.0, 1.6, 23.0), V(-2.6, 1.9, 23.6), 0.03); NT.focus(7, 0.0004); stars = 1; label = t > BEATS.out ? 'FIRE OUT' : 'TOGETHER'; allow = []; items(hero, mia); });
  // 19. the next morning, the whole town saw the burned bakery, the hose, and the two of us
  const crowd = (t, e, g) => { [[dad, -6.5, 16.5], [leo, -4.2, 15.4], [tea, -1.6, 15.2], [mail, 1.0, 15.8], [K1, 3.2, 16.6]].forEach(([c, x, z], i) => { place(c, x, z, Math.PI - 0.12 * (x)); P(c, t, e(i), g ? g(i) : null, i + 3); }); };
  shot(S0(19), DY, (t) => { crowd(t, () => [[0, 'shock']]); place(hero, -3.4, 21.6, 0); place(mia, -1.2, 21.6, 0); [hero, mia].forEach((c, i) => P(c, t, [[0, 'nervous']], null, i + 1));
    camLerp(DY, t, S0(19), S1(19) + 0.3, V(-2.4, 2.4, 7.4), V(-2.4, 2.1, 9.4), V(-2.4, 2.0, 22), V(-2.4, 1.6, 21), 0.02); DY.focus(11, 0.0003); label = 'THE NEXT MORNING'; items(dad, leo, tea, mail, K1, hero, mia); });
  // 20. and this time, everyone believed us
  shot(S0(20), DY, (t) => { crowd(t, (i) => [[0, 'surprised'], [BEATS.cheer + 0.1 * i, 'happy']], (i) => gesture(i % 2 ? 'clap' : 'cheer', t, BEATS.cheer + 0.1 * i, D(20))); place(hero, -3.4, 21.6, Math.PI); place(mia, -1.2, 21.6, Math.PI); [hero, mia].forEach((c, i) => P(c, t, [[0, 'surprised'], [BEATS.cheer + 0.3, 'happy']], null, i + 1));
    camLerp(DY, t, S0(20), S1(20) + 0.3, V(-2.2, 1.7, 25.0), V(-2.2, 1.8, 25.0), V(-2.4, 1.3, 16), V(-2.4, 1.3, 16), 0.02); DY.focus(8, 0.0004); label = 'THEY BELIEVED US'; items(dad, leo, tea, mail, K1, hero, mia); });
  // 21. now Mia and I take night walks together
  shot(S0(21), NT, (t) => { const w = (t - S0(21)) * 0.9; [[hero, 1.2], [mia, 2.9]].forEach(([c, x], i) => { place(c, x, -24 + w, 0); c.pose({ t, gait: 1, dist: w, blink: autoBlink(t, i + 1), ...exprAt(t, [[0, 'smile']]) }); }); setFire(0, t);
    camLerp(NT, t, S0(21), S1(21) + 0.3, V(2.0, 1.4, -24 + w + 6.0), V(2.0, 1.5, -24 + w + 5.4), V(2.0, 1.1, -24 + w), V(2.0, 1.1, -24 + w), 0.02); NT.focus(5.6, 0.0005); stars = 1; label = 'NIGHT WALKS'; items(hero, mia); });
  // 22. dad still sleeps in his mashed potatoes, though
  shot(S0(22), NI, (t) => { dinner(t, BEATS.nine2, false); camLerp(NI, t, S0(22), S1(22) + 0.3, V(3.0, 1.6, -1.3), V(2.7, 1.55, -1.25), V(0.2, 1.25, -0.6), V(0.2, 1.2, -0.65), 0.02); NI.focus(3.4, 0.0007); label = 'EVERY. NIGHT.'; items(K1); });
  shot(S0(23), NT, (t) => { setFire(0, t); nine(t, S0(23), DURATION, S0(23) + 0.6, 'ONLY ONE AWAKE?'); });
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const PROPS = [taxi, nozzle, ext, bag];
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; }); hideFx(); setFire(0, 0);
    curItems = []; sparks = []; label = null; zz = []; smoke = 0; flashA = 0; allow = []; stars = 0; glowP.intensity = 0; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      R.toneMappingExposure = curStage.expo;
      if (curStage === NT) townN.update(t); if (curStage === DY) townD.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      if (stars > 0) { ctx.save(); ctx.fillStyle = '#ffffff'; for (let k = 0; k < 40; k++) { const s1 = Math.abs(Math.sin(k * 12.9898) * 43758.5) % 1, s2 = Math.abs(Math.sin(k * 78.233) * 12345.6) % 1; ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t * 1.5 + k)); ctx.beginPath(); ctx.arc(s2 * W, s1 * H * 0.22, W * 0.003, 0, 7); ctx.fill(); } ctx.restore(); }
      if (smoke > 0) { const q = proj({ getWorldPosition: (v) => v.set(-4, 6.5, BZ) }); if (q) { ctx.save(); for (let k = 0; k < 14; k++) { const p = (t * 0.18 + k / 14) % 1, x = q[0] + Math.sin(k * 1.9 + t * 0.7) * W * 0.12 * p + W * 0.05 * (k % 3 - 1), y = q[1] - p * H * 0.35, r = W * (0.05 + 0.14 * p);
        ctx.globalAlpha = smoke * 0.32 * Math.sin(Math.PI * p); ctx.fillStyle = k % 2 ? '#4a4a52' : '#6a6a72'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.restore(); } }
      for (const [o, t0] of zz) { const q = proj(o, 0.35); if (!q) continue; for (let k = 0; k < 3; k++) { const p = ((t - t0) * 0.5 + k / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p) * clamp((t - t0) / 0.3); ctx.font = `900 ${W * (0.04 + 0.03 * p)}px Nunito`; ctx.lineWidth = W * 0.008; ctx.strokeStyle = '#0b0f1e'; ctx.fillStyle = '#cfe3ff';
        const x = q[0] + W * (0.03 + 0.06 * p), y = q[1] - H * 0.06 * p - W * 0.02; ctx.strokeText('Z', x, y); ctx.fillText('Z', x, y); ctx.restore(); } }
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['nine', 'asleep', 'except', 'me', 'potatoes', 'standing', 'snoring', 'awake', 'believes', 'sleep', 'alone', 'smoke', 'fire', 'baby', 'screamed', 'woke', 'hose', 'ran', 'shaking', 'growing', 'extinguisher', 'mia', 'pretended', 'weird', 'out', 'burned', 'believed', 'together', 'though'] });
      if (t > S1(23) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(23) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62, allow }),
  };
}
