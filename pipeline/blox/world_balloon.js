// World #48 of Curio's Catalogue: "every secret you keep grows into a balloon tied to your wrist" (winter dance).
// The hero's secret (he likes Mia) is a car-size balloon that lifts him over the gym; the truth pops it; Mia's hidden balloon has his name. Kit v7 (template: world_nose.js).
import { THREE, mat, tex, makeStage, makeChar, buildTown, room, car, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './balloon_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const BEATS = {};

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30, dof: true });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 42, shadowBox: 16, dof: true, sat: 1.1 });
  day.expo = 1.05; ind.expo = 1.0;
  const town = buildTown(day.scene, { clear: [-10, 45] });
  const DS = day.scene, IS = ind.scene;
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16, y = 4.6) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); sc.add(p); return p; };
  const shade = (hex, f) => '#' + new THREE.Color(hex).multiplyScalar(f).getHexString();
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 110, 110) }).color.set('#e8eef6'); // snow

  // ---------- street: parked car for scale (x=-1.6, z=12) ----------
  const pc = car('#3a86ff'); pc.position.set(-1.8, 0.02, 4.5); DS.add(pc);
  // ---------- school front (x=60) ----------
  { const g = new THREE.Group(); g.position.set(60, 0, -4); DS.add(g); g.add(at(rbox(16, 7, 0.8, '#b0603f', 0.05, { map: tex('brick', 10, 6), bump: 2, rough: 0.8, coat: 0 }), 0, 3.5, 0)); g.add(at(rbox(3.2, 3.0, 0.3, '#3d5a80', 0.04), 0, 2.4, 0.5));
    g.add(at(rbox(6.0, 0.35, 2.6, '#c9ccd4', 0.04), 0, 0.175, 0.4 + 1.3)); for (const x of [-5.2, 5.2]) g.add(at(rbox(2.4, 2.0, 0.2, '#a9dcff', 0.04, { emissive: '#6fc3ff', ei: 0.25 }), x, 3.6, 0.45));
    const s = sign('TOWN SCHOOL', '#0E1630', '#FFB547', 5.0, 0.9, 0.6); s.position.set(0, 5.6, 0.45); g.add(s); logoOn(g, 3.6, 5.6, 0.46, 0.8);
    g.add(at(rbox(40, 0.1, 30, '#e8eef6', 0.02, { cast: false, map: tex('speckle', 8, 6) }), 0, -0.04, 12)); }
  // ---------- winter dance gym (indoor, tall) ----------
  room(IS, { w: 20, d: 14, h: 9, wall: '#3a3354', floor: '#b07a45' });
  IS.add(at(rbox(8, 0.8, 3, '#2b2540', 0.05), 0, 0.4, -5.4)); IS.add(at(rbox(8.2, 0.1, 0.1, '#FFB547', 0.02, { emissive: '#FFB547', ei: 1.2, cast: false }), 0, 0.82, -3.9));
  { const s = sign('WINTER DANCE', '#0E1630', '#7fe3ff', 5.6, 1.1, 0.6); s.position.set(-1.4, 5.0, -6.87); IS.add(s); } logoOn(IS, 3.4, 5.0, -6.87, 1.2);
  for (let i = 0; i < 10; i++) { const c = ['#7fe3ff', '#ffffff', '#FFB547'][i % 3]; IS.add(at(ball(0.16, c, { emissive: c, ei: 1.4, cast: false }), -9 + i * 2, 8.2, -6.6 + (i % 2) * 0.4)); }
  for (let k = 0; k < 6; k++) IS.add(at(rbox(0.5, 0.5, 0.06, '#f4f8ff', 0.02, { emissive: '#cfe8ff', ei: 0.6, cast: false }), -8 + k * 3.2, 6.6 + (k % 2) * 0.6, -6.86)); // paper snowflakes
  const disco = [light(IS, -4, 0, '#7fe3ff', 16, 7.5), light(IS, 4, 0, '#ff9ad0', 14, 7.5), light(IS, 0, 4, '#fff2dc', 14, 6)];
  const chair = (x, z, ry) => { const g = new THREE.Group(); g.add(at(rbox(0.9, 0.08, 0.9, '#c9ccd4', 0.03), 0, 0.9, 0)); g.add(at(rbox(0.9, 0.9, 0.08, '#c9ccd4', 0.03), 0, 1.35, -0.42)); for (const [a, b] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) g.add(at(rbox(0.06, 0.9, 0.06, '#7a7f8a', 0.02), a, 0.45, b)); g.position.set(x, 0, z); g.rotation.y = ry; IS.add(g); };
  for (let k = 0; k < 6; k++) { chair(-8.6, -4 + k * 1.5, Math.PI / 2); chair(8.6, -4 + k * 1.5, -Math.PI / 2); }
  const TB = V(-3.4, 0, 3.6); IS.add(at(rbox(3.2, 0.1, 1.3, '#f4f4f4', 0.03), TB.x, 1.05, TB.z)); IS.add(at(rbox(3.3, 0.9, 0.05, '#e63946', 0.02), TB.x, 0.6, TB.z + 0.66));
  for (const [x, c] of [[-1.0, '#f4a261'], [0, '#9b5de5'], [1.0, '#2a9d8f']]) { IS.add(at(cyl(0.35, 0.25, 0.25, c), TB.x + x, 1.22, TB.z)); IS.add(at(ball(0.2, '#ffd166'), TB.x + x, 1.32, TB.z)); }
  IS.add(at(cyl(0.3, 0.3, 0.6, '#ff6b6b', { rough: 0.2, coat: 1 }), TB.x + 1.6, 1.4, TB.z - 0.3));
  // ---------- balloons ----------
  const strMat = new THREE.MeshBasicMaterial({ color: '#f4f4f4' }); const strGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 6);
  const mkBalloon = (color, r, kind = 'ball') => { const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const m = mat(color, { rough: 0.25, coat: 1 });
    if (kind === 'donut') { const tor = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.42, 14, 28), m); tor.castShadow = true; body.add(tor); const ic = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.43, 14, 28, Math.PI * 1.1), mat('#ff8fc8', { rough: 0.35, coat: 1 })); ic.rotation.z = 0.3; body.add(ic); body.position.y = r * 1.42; }
    else { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), m); s.scale.set(1, 1.15, 1); s.castShadow = true; s.position.y = r * 1.15; body.add(s); body.add(at(cyl(r * 0.08, r * 0.16, r * 0.14, color), 0, 0.02, 0)); }
    const str = new THREE.Mesh(strGeo, strMat); return { g, body, str, r, kind }; };
  const BAL = new Map(); // char -> list of {b, len, phase, scale}
  let live = [];
  // attach: c = character, b = balloon, len = string length, s = size scale, k = 0..1 visible
  const tie = (c, b, len, s = 1, sway = 0.25, ph = 0, side = 1) => { live.push({ c, b, len, s, sway, ph, side }); };
  const hand = (c, side = 1) => { const key = side > 0 ? '_aL' : '_aR'; if (!c[key]) c[key] = c.torso.children.find((g) => g.isGroup && Math.abs(g.position.x - side * 1.5) < 0.01 && Math.abs(g.position.y - 1.75) < 0.01); return c[key].localToWorld(V(0, -1.75, 0)); };
  const layBalloons = (t, sc) => { for (const L of live) { const { b } = L; if (b.g.parent !== sc) { sc.add(b.g); sc.add(b.str); } b.g.visible = b.str.visible = true;
    const h = L.c ? hand(L.c, L.side) : L.at; const top = h.clone().add(V(L.sway * Math.sin(t * 1.3 + L.ph), L.len, L.sway * 0.6 * Math.cos(t * 1.1 + L.ph)));
    b.g.position.copy(top); b.g.scale.setScalar(L.s); b.g.rotation.set(0.1 * Math.sin(t * 1.2 + L.ph), b === miaB ? -0.6 : t * 0.2 + L.ph, 0.08 * Math.cos(t + L.ph));
    const mid = h.clone().add(top).multiplyScalar(0.5), dir = top.clone().sub(h); b.str.position.copy(mid); b.str.scale.set(1, dir.length(), 1); b.str.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize()); } };
  const big = mkBalloon('#e63946', 1.45), dexB = [0, 1, 2].map((k) => mkBalloon(['#4FD6E8', '#FFB547', '#2a9d8f'][k], 0.16)), donut = mkBalloon('#c98a2b', 0.42, 'donut');
  const miaB = mkBalloon('#ff8fc8', 0.32); { const hrt = decal(textTex((c, w, h) => { c.fillStyle = '#ffffff'; c.font = `900 ${w * 0.7}px Nunito`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('♥', w / 2, h * 0.55); }, 256, 256), 0.5, 0.5, { alpha: true }); hrt.position.set(0, 0.37, 0.355); miaB.body.add(hrt); }
  const tiny = mkBalloon('#e63946', 0.1);
  const bigLogo = decal(logoTex({ bg: null }), 0.9, 0.9); bigLogo.position.set(0, 1.67, 1.44); big.body.add(bigLogo);
  const ALLB = [big, ...dexB, donut, miaB, tiny];
  const pack = new THREE.Group(); pack.add(rbox(0.75, 0.85, 0.32, '#3a86ff', 0.12)); pack.add(at(rbox(0.6, 0.35, 0.08, '#2a6fd6', 0.05), 0, -0.15, 0.18)); pack.add(at(rbox(0.7, 0.04, 0.04, '#FFB547', 0.01), 0, 0.3, 0.17)); IS.add(pack);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#1f2f55', top: 'jacket', inner: '#e8e4da', sash: '#FFB547', badge: true, face: 'blk', pants: '#2b3550' });
  const mia = makeChar({ name: 'mia', height: 0.82, skin: PAL.skins[2], hair: '#1d1b1f', hair2: '#2b2830', style: 'blkMessy', shirt: '#d62828', top: 'hoodie', face: 'blkWide', lash: true, glasses: true, pants: '#26304a' });
  const dex = makeChar({ name: 'dex', height: 0.95, skin: PAL.skins[1], hair: '#3a2618', style: 'blkBuzz', shirt: '#f4a261', face: 'blkSmug', pants: '#26262c', hat: 'cap', hatColor: '#e63946' });
  const hart = makeChar({ name: 'hart', height: 1.08, skin: PAL.skins[2], hair: '#6a6570', hair2: '#8a8590', style: 'blkSwoop', shirt: '#6b7280', top: 'jacket', inner: '#f4f1ea', face: 'blkSharp', pants: '#4b5260', shoe: '#1d1b1f' });
  { const m = new THREE.Group(); for (const s of [-1, 1]) m.add(rot(at(rbox(0.36, 0.13, 0.1, '#4a4550', 0.05), s * 0.16, 0, 0), 0, 0, s * -0.22)); m.position.set(0, 0.5, 0.71); hart.head.add(m); }
  const NB = [
    makeChar({ name: 'n1', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#2a9d8f', face: 'blkSmug', pants: '#26262c', height: 0.85 }),
    makeChar({ name: 'n2', skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkLong', shirt: '#9b5de5', top: 'hoodie', face: 'blkWide', lash: true, pants: '#26262c', height: 0.82 }),
    makeChar({ name: 'n3', skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBob', shirt: '#ffb703', face: 'blkSoft', lash: true, pants: '#3a3d44', height: 0.8 }),
    makeChar({ name: 'n4', skin: PAL.skins[3], hair: '#3a2618', style: 'blkMessy', shirt: '#4FD6E8', top: 'hoodie', face: 'blkSharp', pants: '#3a3d44', height: 0.86, hat: 'beanie', hatColor: '#f4f4f4' }),
  ];
  const ALL = [hero, mia, dex, hart, ...NB];
  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = day, curItems = [], sparks = [], label = null, flashA = 0, bubbles = [], pops = [];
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
  const headSpark = (c, t, t0) => sparkAt({ getWorldPosition: (v) => v.copy(headP(c)).add(V(0, 0.3, 0)) }, t, t0);
  const say = (c, txt, t, t0, t1 = 1e9, kind = 'say') => { if (t >= t0 && t < t1) bubbles.push([c, txt, t0, kind]); };
  const popAt = (p, t, t0) => { if (t >= t0 && t < t0 + 0.7) pops.push([p, t0]); };
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  const UP = { arms: { L: [-2.95, 0.12] } }; // balloon arm straight up
  const dangle = (t) => ({ legs: undefined, sway: 0.06 * Math.sin(t * 2.1) });
  // hero with the big balloon: lift = feet height, s = balloon scale, pulled = arm up
  const heroB = (t, x, z, yaw, lift, s, e, g, extra = {}) => { place(hero, x, z, yaw, lift); P(hero, t, e, g, 1, { ...UP, ...(lift > 0.05 ? dangle(t) : {}), ...extra }); tie(hero, big, 1.4 + 0.3 * s, s, 0.18, 0, 1); };
  const HX = 2.0, HZ = 10.5; // street spot next to the parked car

  // 0 + 14. hook: frame 0 = the kid and his car-size secret balloon on a snowy street
  const hook = (t, a, b, back) => { const k1 = back ? 1e9 : MID(0, 0.5);
    if (t < k1) { heroB(t, HX, HZ, -0.5, 0.12 + 0.06 * Math.sin(t * 2), 1, [[a, 'nervous']], gesture('lookAround', t, a + 0.3, 1.4)); label = back ? 'HOW BIG IS YOURS?' : 'SECRET = BALLOON';
      camLerp(day, t, a, back ? b : k1, V(HX - 4.8, 1.7, HZ + 6.4), V(HX - 4.4, 1.8, HZ + 5.8), V(HX, 3.3, HZ), V(HX, 3.5, HZ), 0.02); day.focus(6, 0.0008); items(hero); }
    else { heroB(t, HX, HZ, -0.6, 0.15, 1, [[k1, 'worried']], null); label = 'SIZE OF A CAR'; camLerp(day, t, k1, b, V(-3.4, 1.6, HZ + 10.5), V(-3.1, 1.7, HZ + 9.6), V(HX - 0.6, 3.0, HZ - 1), V(HX - 0.6, 3.2, HZ - 1), 0.02); day.focus(11, 0.0004); items(hero); } };
  shot(0, day, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. growing for a month; today it lifted my feet off the ground
  shot(S0(1), day, (t) => { const b1 = MID(1, 0.45), up = seg(t, b1, S1(1)); heroB(t, HX, HZ, -0.4, 0.1 + 1.1 * up, 1.05, [[S0(1), 'worried'], [b1, 'shock'], [b1 + 0.5, 'scared']], gesture('panic', t, b1 + 0.1, D(1)), { shake: 0.15 * up });
    label = t < b1 ? 'ONE MONTH' : 'LIFT OFF'; camLerp(day, t, S0(1), S1(1) + 0.3, V(HX - 3.6, 0.6, HZ + 3.4), V(HX - 4.4, 1.2, HZ + 4.2), V(HX, 1.3, HZ), V(HX, 2.6, HZ), 0.03); day.focus(4, 0.0012); items(hero); });
  // 2. Dex has three tiny ones. Principal Hart has one shaped like a donut.
  const SX = 60, SZ = 1.5;
  shot(S0(2), day, (t) => { const b1 = MID(2, 0.42);
    if (t < b1) { place(dex, SX - 1.2, SZ, 0.3); P(dex, t, [[S0(2), 'smug']], gesture('proud', t, S0(2), D(2)), 3, UP); dexB.forEach((b, k) => tie(dex, b, 0.75 + k * 0.2, 1, 0.25, k * 2, 1));
      label = '3 TINY SECRETS'; close(day, dex, t, S0(2), b1, 4.4, 4.0, 0.3, 0.8, 0.03, 0.45); items(dex); }
    else { place(hart, SX + 1.6, SZ + 0.2, -0.3); P(hart, t, [[b1, 'neutral'], [MID(2, 0.8), 'embarrassed']], gesture('coverMouth', t, MID(2, 0.75), 1.2), 8, UP); tie(hart, donut, 1.0, 1, 0.15, 1, 1);
      label = t > MID(2, 0.7) ? 'NOBODY ASKED' : 'PRINCIPAL HART'; close(day, hart, t, b1, S1(2) + 0.3, 4.8, 4.3, -0.3, 0.9, 0.03, 0.55); items(hart); } });
  // 3. Mia has none. Most honest person alive.
  shot(S0(3), day, (t) => { place(mia, SX - 0.4, SZ + 2.2, 0.2); P(mia, t, [[S0(3), 'happy']], gesture(t < MID(3, 0.5) ? 'wave' : 'shrug', t, t < MID(3, 0.5) ? S0(3) : MID(3, 0.5), D(3) * 0.5), 2);
    label = t < MID(3, 0.45) ? 'MY BEST FRIEND MIA' : 'ZERO SECRETS'; close(day, mia, t, S0(3), S1(3) + 0.3, 3.4, 2.6, 0.25, 0.25, 0.03, -0.1); items(mia); });
  // 4. which is the problem: my secret is about Mia
  shot(S0(4), day, (t) => { const b1 = MID(4, 0.55); heroB(t, SX - 2.4, SZ + 3.0, 0.6, 0.15, 1 + 0.12 * seg(t, b1, b1 + 0.4), [[S0(4), 'nervous'], [b1, 'embarrassed']], gesture('coverMouth', t, b1, 1.3), {});
    place(mia, SX - 0.4, SZ + 2.2, -1.2); P(mia, t, [[S0(4), 'neutral']], null, 2);
    label = t > b1 ? "IT'S ABOUT MIA" : 'THE PROBLEM'; close(day, hero, t, S0(4), S1(4) + 0.3, 3.0, 2.3, 0.35, 0.15); items(hero, mia); });
  // 5. at the winter dance it grew again: sneakers left the floor, then the chairs
  const GX = 0.0, GZ = 1.0;
  const dancers = (t, look = 0) => { [[-3.0, -2.2], [2.8, -2.6], [-1.2, -3.6], [4.4, -1.0]].forEach(([x, z], k) => { place(NB[k], x, z, 0.3 - k * 0.2 + look * (k % 2 ? 0.2 : -0.2)); P(NB[k], t, [[0, look ? 'shock' : 'happy']], look ? gesture('pointUp', t, S0(7) + k * 0.1, 3) : null, 10 + k, { hop: look ? 0 : 0.06 * Math.max(0, Math.sin(t * 6 + k)), sway: look ? 0 : 0.08 * Math.sin(t * 3 + k) }); }); };
  shot(S0(5), ind, (t) => { const b1 = MID(5, 0.3), b2 = MID(5, 0.62), up = seg(t, b1, b2) * 0.8 + seg(t, b2, S1(5)) * 1.5; dancers(t);
    heroB(t, GX, GZ, 0.2, 0.05 + up, 1.1 + 0.15 * seg(t, S0(5), b1), [[S0(5), 'nervous'], [b1, 'scared'], [b2, 'terrified']], gesture('panic', t, b1, D(5)), { shake: 0.2 });
    label = t < b1 ? 'WINTER DANCE' : t < b2 ? 'SNEAKERS: OFF THE FLOOR' : 'THEN THE CHAIRS';
    if (t < b1) camLerp(ind, t, S0(5), b1, V(1.5, 2.6, 12.5), V(1.4, 2.5, 11.6), V(0, 2.4, -1), V(0, 2.5, -1), 0.02);
    else camLerp(ind, t, b1, S1(5) + 0.3, V(2.8, 0.5, GZ + 3.6), V(3.2, 1.6, GZ + 4.2), V(GX, 0.6, GZ), V(GX, 2.4, GZ), 0.03); ind.focus(5, 0.0008); items(hero, ...NB); });
  // 6. "Pop it!" Mia yelled, grabbing my string. "Just say it!"
  shot(S0(6), ind, (t) => { heroB(t, GX, GZ, 0.4, 2.1, 1.25, [[S0(6), 'terrified']], null, { shake: 0.15 }); place(mia, GX + 0.5, GZ + 1.3, -0.5); P(mia, t, [[S0(6), 'determined'], [MID(6, 0.5), 'angry']], gesture('jump', t, S0(6) + 0.1, 0.8), 2, { arms: { R: [-2.9, -0.1] }, talk: 0.7 });
    say(mia, t < MID(6, 0.5) ? 'POP IT!' : 'JUST SAY IT!', t, S0(6) + 0.1, 1e9, 'loud'); label = null;
    camLerp(ind, t, S0(6), S1(6) + 0.3, V(GX + 3.6, 1.2, GZ + 5.2), V(GX + 3.2, 1.5, GZ + 4.6), V(GX + 0.3, 2.4, GZ + 0.6), V(GX + 0.3, 2.6, GZ + 0.6), 0.03); ind.focus(5.4, 0.001); items(hero, mia); });
  // 7. the only way down is the truth, in front of the whole gym
  shot(S0(7), ind, (t) => { dancers(t, 1); heroB(t, GX, GZ, 0.3, 2.2, 1.25, [[S0(7), 'scared']], null, {}); place(mia, GX + 0.6, GZ + 1.3, -0.4); P(mia, t, [[S0(7), 'worried']], gesture('pointUp', t, S0(7), D(7)), 2);
    label = t < MID(7, 0.5) ? 'ONLY WAY DOWN: THE TRUTH' : 'THE WHOLE GYM'; camLerp(ind, t, S0(7), S1(7) + 0.3, V(1.0, 0.6, 10.5), V(1.0, 0.7, 9.6), V(0.5, 3.2, -1), V(0.5, 3.4, -1), 0.02); ind.focus(8, 0.0004); items(hero, mia, ...NB); });
  // 8. so I said it: "Mia... I like you."
  shot(S0(8), ind, (t) => { const b1 = MID(8, 0.4); heroB(t, GX, GZ, 0.6, 2.2, 1.25, [[S0(8), 'nervous'], [b1, 'embarrassed']], null, { talk: t > b1 ? 0.6 : 0 });
    say(hero, 'MIA... I LIKE YOU.', t, b1, 1e9, 'heart'); label = null; close(ind, hero, t, S0(8), S1(8) + 0.3, 3.0, 2.3, 0.3, -0.3, 0.02, -0.2); items(hero); });
  // 9. Pop! I fell straight into the snack table
  shot(S0(9), ind, (t) => { const b0 = S0(9) + 0.1, b1 = MID(9, 0.55), fall = seg(t, b0 + 0.1, b1);
    if (t < b0 + 0.05) { heroB(t, GX, GZ, 0.6, 2.2, 1.25, [[S0(9), 'shock']], null, {}); }
    else { place(hero, lerp(GX, TB.x + 0.3, fall), lerp(GZ, TB.z - 0.1, fall), 0.4, lerp(2.2, 0.72, fall * fall)); P(hero, t, [[b0, 'shock'], [b1, 'confused']], gesture('fallBack', t, b0, D(9)), 1, { sit: seg(t, b1 - 0.2, b1) }); }
    popAt(V(GX + 0.8, 6.0, GZ), t, b0); flashA = t > b0 && t < b0 + 0.15 ? 1 - (t - b0) / 0.15 : 0; if (t > b1) sparkAt({ getWorldPosition: (v) => v.set(TB.x + 0.3, 1.4, TB.z) }, t, b1);
    label = t > b1 ? 'THE SNACK TABLE' : 'POP!'; camLerp(ind, t, S0(9), S1(9) + 0.3, V(GX + 3.4, 2.4, GZ + 7.2), V(TB.x + 2.4, 1.8, TB.z + 4.6), V(GX - 0.6, 3.2, GZ), V(TB.x, 1.2, TB.z), 0.03); ind.focus(5.5, 0.0008); items(); });
  // 10. the gym went quiet; Mia was unzipping her backpack
  shot(S0(10), ind, (t) => { place(mia, TB.x + 2.6, TB.z + 0.6, -1.2); P(mia, t, [[S0(10), 'nervous'], [MID(10, 0.5), 'embarrassed']], gesture('hold', t, S0(10), D(10)), 2);
    const sc = mia.height / 2.34; pack.visible = true; pack.position.copy(mia.root.localToWorld(V(0, 0.95 * sc, 0.62 * sc))); pack.rotation.set(0, mia.root.rotation.y, 0);
    label = t < MID(10, 0.4) ? 'QUIET' : 'HER BACKPACK'; close(ind, mia, t, S0(10), S1(10) + 0.3, 3.0, 2.4, -0.3, 0.1, 0.02, -0.4); items(mia); });
  // 11. a squished little balloon floated out, with my name on it
  shot(S0(11), ind, (t) => { place(mia, TB.x + 2.6, TB.z + 0.6, -1.2); P(mia, t, [[S0(11), 'embarrassed']], gesture('hold', t, S0(11), D(11)), 2);
    const sc = mia.height / 2.34; pack.visible = true; pack.position.copy(mia.root.localToWorld(V(0, 0.95 * sc, 0.62 * sc))); pack.rotation.set(0, mia.root.rotation.y, 0);
    const rise = seg(t, S0(11) + 0.1, MID(11, 0.7)); live.push({ c: null, at: pack.position.clone().add(V(0, 0.3, 0)), b: miaB, len: 0.2 + 1.2 * rise, s: 0.5 + 0.5 * rise, sway: 0.08, ph: 2 });
    label = t > MID(11, 0.55) ? 'MY NAME ON IT' : 'SQUISHED'; const f = pack.position.clone().add(V(0, 0.6 + 0.6 * rise, 0)); camLerp(ind, t, S0(11), S1(11) + 0.3, f.clone().add(V(-2.4, 0.1, 1.8)), f.clone().add(V(-2.0, 0.3, 1.5)), f, f.clone().add(V(0, 0.2, 0)), 0.02); ind.focus(2.8, 0.002); items(mia); });
  // 12. "Me too," she said. Pop!
  shot(S0(12), ind, (t) => { const b1 = MID(12, 0.6); place(mia, TB.x + 2.6, TB.z + 0.6, -1.0); place(hero, TB.x + 0.6, TB.z - 0.6, 1.1);
    P(mia, t, [[S0(12), 'embarrassed'], [b1, 'happy']], gesture('hold', t, S0(12), b1 - S0(12)), 2, { talk: t < b1 ? 0.5 : 0, arms: t < b1 ? { R: [-2.9, -0.1] } : undefined }); P(hero, t, [[S0(12), 'shock'], [b1, 'laugh']], gesture('cheer', t, b1, D(12)), 1);
    if (t < b1) tie(mia, miaB, 1.2, 1, 0.08, 2, -1); popAt(V(TB.x + 2.4, 3.4, TB.z + 0.6), t, b1); say(mia, 'ME TOO.', t, S0(12) + 0.1, b1, 'heart'); if (t > b1) headSpark(hero, t, b1 + 0.1);
    label = t > b1 ? 'POP!' : null; camLerp(ind, t, S0(12), S1(12) + 0.3, V(TB.x + 1.6, 2.0, TB.z + 7.4), V(TB.x + 1.6, 1.9, TB.z + 6.8), V(TB.x + 1.6, 1.5, TB.z), V(TB.x + 1.6, 1.6, TB.z), 0.02); ind.focus(4.8, 0.001); items(mia, hero); });
  // 13. but that wasn't the strangest world... (a brand-new tiny balloon pops up on his wrist)
  shot(S0(13), ind, (t) => { place(hero, TB.x + 0.6, TB.z - 0.6, 0.6); P(hero, t, [[S0(13), 'suspicious'], [MID(13, 0.6), 'nervous']], gesture('lookAround', t, S0(13), D(13)), 1, UP);
    if (t > MID(13, 0.4)) tie(hero, tiny, 0.5, seg(t, MID(13, 0.4), MID(13, 0.7)), 0.08, 0, 1); label = 'NOT THE STRANGEST WORLD'; close(ind, hero, t, S0(13), S1(13) + 0.3, 3.2, 2.6, -0.3, 0.3, 0.03, 0); items(hero); });
  shot(S0(14), day, (t) => hook(t, S0(14), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : (o.isVector3 ? o.clone() : o.getWorldPosition(new THREE.Vector3())); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); ALLB.forEach((b) => { b.g.visible = false; b.str.visible = false; }); pack.visible = false;
    live = []; curItems = []; sparks = []; bubbles = []; pops = []; label = null; flashA = 0; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      ALL.forEach((c) => c.root.updateMatrixWorld(true)); layBalloons(t, curStage.scene);
      R.toneMappingExposure = curStage.expo;
      if (curStage === day) town.update(t);
      disco[0].intensity = 16 + 6 * Math.sin(t * 3); disco[1].intensity = 14 + 6 * Math.sin(t * 3 + 2);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      if (curStage === day) { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let k = 0; k < 60; k++) { const x = ((k * 137.5) % 100) / 100 * W + Math.sin(t * 0.9 + k) * W * 0.02, y = (((k * 61.8) % 100) / 100 * H + t * H * (0.05 + (k % 5) * 0.012)) % H, r = W * (0.003 + (k % 3) * 0.0022); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [p, t0] of pops) { const q = proj(p, 0); if (!q) continue; const u = clamp((t - t0) / 0.7), s = backOut(clamp(u / 0.35)); ctx.save(); ctx.translate(Math.max(W * 0.25, Math.min(W * 0.75, q[0])), Math.max(H * 0.2, Math.min(H * 0.48, q[1]))); ctx.globalAlpha = 1 - seg(u, 0.7, 1); ctx.scale(s, s); ctx.rotate(-0.12);
        ctx.fillStyle = '#FFB547'; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.01; ctx.beginPath(); for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, r = W * (k % 2 ? 0.13 : 0.21); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e63946'; ctx.font = `900 ${W * 0.1}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('POP!', 0, W * 0.006); ctx.restore(); }
      for (const [c, txt, t0, kind] of bubbles) { const q = proj(c, 0.75); if (!q) continue; const s = backOut(clamp((t - t0) / 0.3)); if (s <= 0.01) continue; const shake = kind === 'loud' ? Math.sin(t * 40) * W * 0.004 : 0;
        ctx.font = `900 ${W * 0.048}px Nunito`; const ww = ctx.measureText(txt).width / 2 + W * 0.07; ctx.save(); ctx.translate(Math.max(ww, Math.min(W - ww, q[0] + shake)), Math.max(H * 0.21, Math.min(q[1], H * 0.5))); ctx.scale(s, s); ctx.font = `900 ${W * 0.048}px Nunito`;
        const bg = kind === 'loud' ? '#FFB547' : kind === 'heart' ? '#ff8fc8' : '#ffffff', fg = '#0E1630';
        const w = ctx.measureText(txt).width + W * 0.07, h = W * 0.1; ctx.fillStyle = bg; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, h / 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, -h / 2 + h * 0.04); ctx.restore(); }
      const pill = (txt) => { const y = H * 0.12; ctx.save(); ctx.font = `900 ${W * 0.065}px Nunito`; const w = ctx.measureText(txt).width + W * 0.1, h = W * 0.12; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,255,255,${0.8 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['secret', 'balloon', 'car', 'month', 'ground', 'tiny', 'donut', 'mia', 'none', 'honest', 'problem', 'dance', 'floor', 'chairs', 'pop', 'truth', 'gym', 'like', 'snack', 'quiet', 'backpack', 'squished', 'name', 'too', 'strangest', 'catalogue'] });
      if (t < 0.7) { const a = 1 - seg(t, 0.5, 0.7); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W * 0.04, H * 0.035, W * 0.36, W * 0.1, W * 0.05); ctx.fill(); drawLogo(ctx, W * 0.09, H * 0.035 + W * 0.05, W * 0.075); ctx.font = `900 ${W * 0.048}px Nunito`; ctx.fillStyle = '#FFB547'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD #48', W * 0.14, H * 0.035 + W * 0.053); ctx.restore(); }
      { const te = S1(14) - 0.1; if (t > te) { const u = backOut(clamp((t - te) / 0.45)); ctx.save(); ctx.translate(W / 2, H * 0.27); ctx.rotate(-0.08); ctx.scale(u, u); ctx.fillStyle = '#f4ecd8'; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-W * 0.27, -W * 0.16, W * 0.54, W * 0.32, W * 0.03); ctx.fill(); ctx.stroke(); drawLogo(ctx, -W * 0.15, 0, W * 0.15); ctx.fillStyle = '#0E1630'; ctx.font = `900 ${W * 0.05}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD', W * 0.09, -W * 0.05); ctx.fillStyle = '#e63946'; ctx.font = `900 ${W * 0.075}px Nunito`; ctx.fillText('#48', W * 0.09, W * 0.04); ctx.restore(); } }
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
