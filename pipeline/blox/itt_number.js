// In This Town ep.39 "everybody has a number over their head (how many people like you)... except me" (Premise rule: everyone has it,
// the narrator is the one exception; stakes between people: popular Chloe, Brad's rumor, a falling number, "at zero everyone forgets you";
// twist: the kid with no number has nothing to lose, sits with her, tells the truth; next morning he has a number: 1, Chloe's).
// Complete one-part story, open-loop script (LOOPS.md). Kit v7 (template: itt_theme.js sets + itt_no.js bubbles).
// New device: 2D number tags over every head (gold = popular, red = falling), live counting down/up on the spoken numbers.
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './number_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WT = (i, pre, n = 0, f = 0.8) => { const h = WORDS.filter((w) => w.s >= S0(i) - 0.05 && w.s < S1(i) && w.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(pre)); return h[n] ? h[n].s : MID(i, f); };
// number that changes on spoken words: keys [[t, value], ...], 0.3 s log tween into each new value
const numAt = (t, keys) => { let v = keys[0][1]; for (let k = 1; k < keys.length; k++) { const [tk, vk] = keys[k], u = clamp((t - tk) / 0.3); if (t < tk) break; const a = Math.log(Math.max(1, keys[k - 1][1])), b = Math.log(Math.max(1, vk)); v = Math.round(Math.exp(lerp(a, b, u))); } return v; };

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 26, dof: true });
  const R = DY.renderer;
  const IN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 12, dof: true });
  DY.expo = 1.05; IN.expo = 0.95;
  const town = buildTown(DY.scene, { clear: [-60, 45] });
  const DS = DY.scene, IS = IN.scene;
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16, y = 4.6) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); sc.add(p); return p; };

  // ---------- cafeteria (x=0): benches facing the camera, long table behind ----------
  room(IS, { w: 14, d: 10, window: 'left', wall: '#e8d9b8', floor: '#9aa3a8' }).group.position.x = 0; light(IS, -2, 1, '#fff2dc', 12); light(IS, 3, 1, '#fff2dc', 9);
  for (const x0 of [-3.2, 3.2]) { IS.add(at(rbox(5.2, 0.1, 1.3, '#d9d2c4', 0.02), x0, 1.25, -2.2)); for (const s of [-1, 1]) IS.add(at(rbox(0.1, 1.2, 1.0, '#5a5f6a', 0.02), x0 + s * 2.3, 0.6, -2.2)); IS.add(at(rbox(5.0, 0.12, 0.55, '#3d5a80', 0.03), x0, 0.75, -1.05)); for (const s of [-1, 1]) IS.add(at(rbox(0.1, 0.72, 0.45, '#5a5f6a', 0.02), x0 + s * 2.2, 0.36, -1.05)); }
  for (const [x, c] of [[-4.6, '#e63946'], [-2.0, '#7bc043'], [2.0, '#ffb703'], [4.4, '#4FD6E8']]) { IS.add(at(rbox(0.8, 0.05, 0.55, c, 0.02), x, 1.33, -2.3)); IS.add(at(cyl(0.18, 0.18, 0.1, '#f4f1ea'), x, 1.4, -2.3)); }
  { const s = sign('CAFETERIA', '#0E1630', '#FFB547', 3.6, 0.8, 0.6); s.position.set(-1.2, 3.9, -4.87); IS.add(s); } logoOn(IS, 2.6, 3.9, -4.87, 0.9);
  { const s = sign('PIZZA FRIDAY', '#e63946', '#ffffff', 2.4, 0.55, 0.6); s.position.set(5.0, 3.0, -4.87); IS.add(s); }
  // ---------- hallway (x=-80) ----------
  room(IS, { w: 16, d: 7, wall: '#d8d2c2', floor: '#8a9096' }).group.position.x = -80; light(IS, -84, 1, '#fff2dc', 10); light(IS, -76, 1, '#fff2dc', 10);
  for (let i = -7; i <= 7; i++) { IS.add(at(rbox(0.95, 2.5, 0.5, ['#3f6fb5', '#2f8f9a'][(i + 8) % 2], 0.03), -80 + i, 1.25, -3.15)); IS.add(at(rbox(0.3, 0.04, 0.02, '#1d1b1f', 0.01, { cast: false }), -80 + i, 2.2, -2.89)); IS.add(at(rbox(0.06, 0.2, 0.04, '#c9ccd4', 0.01, { metal: 0.6, cast: false }), -80 + i + 0.3, 1.3, -2.88)); }
  logoOn(IS, -80, 3.6, -3.4, 0.9); { const s = sign('BE KIND', '#7bc043', '#ffffff', 2.0, 0.55, 0.6); s.position.set(-84.5, 3.4, -3.38); IS.add(s); }
  // ---------- doctor's office (x=-120) ----------
  room(IS, { w: 11, d: 9, window: 'left', wall: '#d6e8ea', floor: '#c9ccd4' }).group.position.x = -120; light(IS, -120, 1, '#f4fbff', 14);
  IS.add(at(rbox(2.6, 0.9, 1.1, '#e8eef2', 0.05), -122.2, 0.45, -3.2)); IS.add(at(rbox(2.6, 0.12, 1.1, '#4FD6E8', 0.04), -122.2, 0.96, -3.2));
  { const c = textTex((x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d1b1f'; x.textAlign = 'center'; ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D'].forEach((r, i) => { x.font = `900 ${h * (0.16 - i * 0.025)}px Nunito`; x.fillText(r, w / 2, h * (0.17 + i * 0.17)); }); }, 256, 384); const d = decal(c, 1.0, 1.5); d.position.set(-117.6, 2.6, -4.37); IS.add(d); }
  { const s = sign('DOCTOR', '#3d5a80', '#ffffff', 2.4, 0.6, 0.6); s.position.set(-120.6, 3.8, -4.37); IS.add(s); } logoOn(IS, -116.2, 3.8, -4.37, 0.7);
  // ---------- props ----------
  const pizza = new THREE.Group(); pizza.add(rbox(0.9, 0.12, 0.9, '#f4f1ea', 0.03)); { const s = sign('PIZZA', '#f4f1ea', '#e63946', 0.8, 0.4, 0.6); s.rotation.x = -Math.PI / 2; s.position.set(0, 0.065, 0); pizza.add(s); }
  const glass = new THREE.Group(); glass.add(at(cyl(0.16, 0.16, 0.05, '#c9ccd4', { metal: 0.7 }), 0, 0, 0)); glass.children[0].rotation.x = Math.PI / 2; glass.add(at(cyl(0.13, 0.13, 0.04, '#bfe9ff', { rough: 0.1, coat: 1 }), 0, 0, 0.005)); glass.children[1].rotation.x = Math.PI / 2; glass.add(at(rbox(0.06, 0.35, 0.05, '#7a5232', 0.02), 0, -0.3, 0));
  const tray = new THREE.Group(); tray.add(rbox(0.8, 0.06, 0.55, '#ffb703', 0.02)); tray.add(at(cyl(0.16, 0.16, 0.08, '#f4f1ea'), -0.15, 0.06, 0)); tray.add(at(rbox(0.18, 0.2, 0.14, '#e63946', 0.03), 0.22, 0.12, 0));
  const bowl = new THREE.Group(); bowl.add(ball(0.28, '#bfe9ff', { rough: 0.1, coat: 1 })); bowl.add(at(ball(0.07, '#ff8a2a'), 0.05, 0.02, 0.22));
  const dog = new THREE.Group(), dk = (m, x, y, z) => dog.add(at(m, x, y, z)); dk(rbox(0.5, 0.42, 1.0, '#b5793d', 0.12), 0, 0.55, 0); dk(rbox(0.46, 0.42, 0.46, '#b5793d', 0.12), 0, 0.92, 0.6); dk(rbox(0.26, 0.2, 0.22, '#e8d2b0', 0.06), 0, 0.84, 0.88); dk(ball(0.06, '#1d1b1f'), 0, 0.9, 0.99);
  for (const s of [-1, 1]) { dk(rbox(0.12, 0.26, 0.08, '#7a5232', 0.03), s * 0.2, 1.1, 0.5); dk(ball(0.045, '#1d1b1f'), s * 0.11, 1.0, 0.83); for (const z of [-0.35, 0.35]) dk(rbox(0.14, 0.38, 0.14, '#b5793d', 0.04), s * 0.17, 0.19, z); } dk(rot(at(rbox(0.08, 0.34, 0.08, '#b5793d', 0.03), 0, 0.85, -0.55), -0.6, 0, 0), 0, 0, 0);
  [pizza, glass, tray, bowl].forEach((o) => IS.add(o)); DS.add(dog);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#2f8f9a', top: 'hoodie', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const chloe = makeChar({ name: 'chloe', height: 0.85, skin: PAL.skins[0], hair: '#e0b85a', hair2: '#f2d27a', style: 'blkLong', shirt: '#b98cff', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#26262c' });
  const brad = makeChar({ name: 'brad', height: 0.95, skin: PAL.skins[0], hair: '#2b1d14', style: 'blkBuzz', shirt: '#26262c', top: 'jacket', inner: '#e63946', face: 'blkSharp', pants: '#3a3d44' });
  const leo = makeChar({ name: 'leo', height: 0.85, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSpikes', shirt: '#2f6fe0', top: 'jacket', inner: '#f4f1ea', face: 'blkSmug', pants: '#26262c' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c' });
  const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[3], hair: '#b5451d', style: 'blkBob', shirt: '#ff6fae', face: 'blkWide', lash: true, pants: '#3a3d44' });
  const tea = makeChar({ name: 'tea', skin: PAL.skins[3], hair: '#6b4a2f', style: 'blkBob', shirt: '#3d5a80', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, lash: true, pants: '#3a3d44' });
  const doc = makeChar({ name: 'doc', skin: PAL.skins[4], hair: '#8a8f99', style: 'blkBuzz', shirt: '#f4f6fb', top: 'jacket', inner: '#4FD6E8', face: 'blkSharp', glasses: true, moustache: true, pants: '#3a3d44' });
  const mail = makeChar({ name: 'mail', skin: PAL.skins[3], hair: '#2b1d14', style: 'blkBuzz', shirt: '#3d5a80', top: 'jacket', inner: '#f4f1ea', face: 'blkSharp', moustache: true, pants: '#26262c', hat: 'cap', hatColor: '#3d5a80' });
  const gpa = makeChar({ name: 'gpa', skin: PAL.skins[2], hair: '#e8e4da', style: 'blkBuzz', shirt: '#7a5232', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', moustache: true, glasses: true, pants: '#3a3d44', hat: 'bucket', hatColor: '#5a4632' });
  const nei = makeChar({ name: 'nei', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkBob', shirt: '#e9a23b', top: 'tee', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const bmom = makeChar({ name: 'bmom', skin: PAL.skins[0], hair: '#6b4a2f', hair2: '#8a5f3c', style: 'blkLong', shirt: '#2a9d8f', top: 'tee', face: 'blkTired', lash: true, pants: '#3a3d44' });
  const ALL = [hero, chloe, brad, leo, K1, K2, tea, doc, mail, gpa, nei, bmom];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = IN, curItems = [], label = null, bubs = [], tags = [], sparks = [], flashA = 0, allow = [];
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, ly, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => ({ name: c.name, char: c, floor: c.root.position.y })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  const bub = (c, txt, t, t0, o = {}) => { if (t >= t0 && t < (o.end ?? 1e9)) bubs.push([c, txt, t0, o.col ?? '#0E1630', o.s ?? 1]); };
  const tag = (c, v, t0 = -9, o = {}) => tags.push([c, v, t0, o]);
  const sparkAt = (c, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([c, t0]); };
  const inHand = (c, obj, dx = 0, dy = 1.05, dz = 0.72, tilt = 0) => { if (obj.parent !== curStage.scene) curStage.scene.add(obj); const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(tilt, c.root.rotation.y, 0); };
  const walkX = (c, t, a, x0, x1, z, dur, e, g, seed = 1) => { const k = clamp((t - a) / dur), d = Math.abs(x1 - x0) * k; place(c, lerp(x0, x1, k), z, x1 > x0 ? Math.PI / 2 : -Math.PI / 2); c.pose({ t, gait: k < 1 ? 1 : 0, dist: d, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : {}) }); };
  const walkZ = (c, t, a, x, z0, z1, dur, e, g, seed = 1, y = 0.2) => { const k = clamp((t - a) / dur), d = Math.abs(z1 - z0) * k; place(c, x, lerp(z0, z1, k), z1 > z0 ? 0 : Math.PI, y); c.pose({ t, gait: k < 1 ? 1 : 0, dist: d, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : {}) }); };
  const seat = (c, x, t, e, g, seed, z = -0.95) => { place(c, x, z, 0, 0.3); P(c, t, e, g, seed, { sit: 1 }); };
  const HX = -80, CH = 0.0; // hallway x, Chloe's seat x
  // Chloe's number through the story (same keys used by sound.py ticks)
  const CK = () => [[0, 9000], [WT(8, 'four', 0, 0.55), 4000], [WT(8, 'fifty', 0, 0.85), 50], [WT(9, 'ten', 0, 0.6), 10], [WT(9, 'five', 0, 0.75), 5], [WT(9, 'two', 0, 0.9), 2], [WT(14, 'three', 0, 0.6), 3], [WT(14, 'thousand', 0, 0.9), 1000]];
  const chloeN = (t) => numAt(t, CK());

  // 0 + 18 (loop): street, a number over every head
  const street = (t, a, b, lbl) => { const z = -20; walkZ(mail, t, a - 1.0, 0.8, z - 6, z + 2, 5.5, [[0, 'neutral']], null, 6); place(gpa, 2.6, z - 1.6, -0.5, 0.2); P(gpa, t, [[0, 'smile']], gesture('wave', t, a + 0.8, 1.5), 7); place(nei, 3.4, z + 1.2, -0.7, 0.2); P(nei, t, [[0, 'neutral'], [a + 1.0, 'smug']], null, 8);
    tag(mail, 1204, a + 0.15); tag(gpa, 87, a + 0.45); tag(nei, 3512, a + 0.75);
    camLerp(DY, t, a, b, V(0.6, 1.8, z + 9.6), V(0.8, 1.75, z + 8.2), V(1.9, 1.6, z - 1), V(1.9, 1.6, z - 1), 0.02); DY.focus(9, 0.0004); label = lbl; items(mail, gpa, nei); };
  const c0 = MID(0, 0.6);
  shot(0, DY, (t) => street(t, 0, c0, 'EVERYONE HAS A NUMBER'));
  shot(c0, DY, (t) => { place(nei, 3.4, -18.8, -0.7, 0.2); P(nei, t, [[0, 'smug']], gesture('proud', t, c0, 3), 8); tag(nei, 3512, -9, { s: 1.3 }); close(DY, nei, t, c0, S1(0) + 0.3, 3.4, 2.8, 0.2, 0.2); label = 'HOW MANY PEOPLE LIKE YOU'; items(nei); });
  // 1. everybody has one, everybody except me (hallway line-up)
  const ex = WT(1, 'everybody', 1, 0.55);
  shot(S0(1), IN, (t) => { [[leo, 412], [K1, 1036], [K2, 2250], [tea, 780]].forEach(([c, n], i) => { place(c, HX - 4.5 + i * 3, -0.6 + (i % 2) * 0.6, 0.15 - 0.1 * i); P(c, t, [[0, 'neutral']], null, i + 3); tag(c, n, S0(1) + 0.12 * i); });
    camLerp(IN, t, S0(1), ex, V(HX, 1.9, 8.6), V(HX, 1.9, 7.8), V(HX, 1.6, -0.3), V(HX, 1.6, -0.3), 0.02); IN.focus(8.4, 0.0004); label = 'EVERYBODY'; items(leo, K1, K2, tea); });
  shot(ex, IN, (t) => { place(hero, HX, 0.4, 0); P(hero, t, [[0, 'neutral'], [ex + 0.5, 'sad']], gesture('shrug', t, ex + 0.3, 1.6), 1); tag(hero, null, ex, { s: 1.2 }); close(IN, hero, t, ex, S1(1) + 0.3, 3.4, 2.8, 0.15, 0.2); label = 'EXCEPT ME'; items(hero); });
  // 2. the higher your number, the better your life
  shot(S0(2), IN, (t) => { place(K1, HX - 0.8, -0.4, 0.3); P(K1, t, [[0, "happy"]], gesture("proud", t, S0(2), 3), 3); tag(K1, 4800, S0(2)); sparkAt(K1, t, S0(2) + 0.3); place(leo, HX + 0.9, -0.6, -0.3); P(leo, t, [[0, "sad"]], gesture("slump", t, S0(2), 3), 4); tag(leo, 32, S0(2) + 0.3);
    camLerp(IN, t, S0(2), S1(2) + 0.3, V(HX, 1.7, 6.6), V(HX, 1.7, 5.8), V(HX, 1.45, -0.5), V(HX, 1.45, -0.5), 0.02); IN.focus(6.4, 0.0005); label = 'HIGHER = BETTER'; items(K1, leo); });
  // 3. Chloe has nine thousand: free pizza, front row seats, no homework
  const pz = WT(3, 'free', 0, 0.35), hw = WT(3, 'teachers', 0, 0.7);
  shot(S0(3), IN, (t) => { seat(chloe, CH, t, [[0, 'smug']], gesture('proud', t, S0(3), 9), 2); seat(K2, CH - 1.5, t, [[0, 'happy']], gesture('clap', t, S0(3) + 0.3, 9), 5); tag(chloe, 9000, S0(3), { s: 1.2 }); tag(K2, 2250);
    place(K1, CH + 1.8, -0.1, -0.7); P(K1, t, [[0, 'smile']], gesture('hold', t, pz - 0.6, 9), 3); if (t > pz - 0.6) inHand(K1, pizza, 0, 1.08, 0.75); tag(K1, 1036);
    if (t > hw) { place(tea, CH - 2.8, 0.4, 0.6); P(tea, t, [[0, 'smile']], gesture('shakeNo', t, hw, 1.6), 7); }
    camLerp(IN, t, S0(3), S1(3) + 0.3, V(CH, 1.6, 6.0), V(CH, 1.55, 5.0), V(CH, 1.2, -0.9), V(CH, 1.2, -0.9), 0.02); IN.focus(5.6, 0.0006); label = t < pz ? 'CHLOE: 9,000' : t < hw ? 'FREE PIZZA' : 'NO HOMEWORK'; items(chloe, K2, K1, ...(t > hw ? [tea] : [])); });
  // 4. my number? nothing. not even a zero. the doctor had never seen anything like it
  const dc = WT(4, 'the', 0, 0.7), noth = WT(4, 'nothing', 0, 0.2);
  shot(S0(4), IN, (t) => { place(hero, -120.6, -1.0, 0.25); P(hero, t, [[0, 'neutral'], [noth, 'sad']], gesture('pointUp', t, S0(4) + 0.1, 1.2), 1); tag(hero, null, noth, { s: 1.2 });
    camLerp(IN, t, S0(4), dc, V(-120.2, 1.7, 3.6), V(-120.3, 1.75, 3.0), V(-120.5, 1.75, -1.0), V(-120.5, 1.85, -1.0), 0.02); IN.focus(4.4, 0.0008); label = t < noth ? 'MY NUMBER?' : t < WT(4, 'just', 0, 0.45) ? 'NOTHING' : 'NOT EVEN A ZERO'; items(hero); });
  shot(dc, IN, (t) => { place(hero, -120.6, -1.0, 0.25); P(hero, t, [[0, 'sad']], null, 1); tag(hero, null, -9); place(doc, -118.8, -0.4, -1.2); P(doc, t, [[0, 'confused'], [dc + 0.8, 'shock']], gesture('hold', t, dc - 0.3, 9), 6, { look: 0.15 }); inHand(doc, glass, -0.62, 1.55, 0.55, 0);
    camLerp(IN, t, dc, S1(4) + 0.3, V(-118.4, 1.7, 3.8), V(-118.6, 1.7, 3.1), V(-119.6, 1.6, -0.7), V(-119.6, 1.6, -0.7), 0.02); IN.focus(4.6, 0.0007); label = 'NEVER SEEN IT'; items(hero, doc); });
  // 5. at school nobody even sees me. which turned out to be very useful.
  const us = WT(5, 'which', 0, 0.6);
  shot(S0(5), IN, (t) => { walkX(hero, t, S0(5) - 0.3, HX - 5, HX + 1.0, 0.6, D(5) * 0.8, [[0, 'neutral']], null, 1); tag(hero, null);
    walkX(K1, t, S0(5) - 0.5, HX + 5, HX - 6, -0.8, D(5) * 1.1, [[0, 'happy']], null, 3); walkX(K2, t, S0(5) - 0.2, HX + 6, HX - 5, -1.6, D(5) * 1.1, [[0, 'smile']], null, 5); tag(K1, 1036); tag(K2, 2250);
    const hx = hero.root.position.x; shoot(IN, V(hx + 0.6, 1.6, 6.4), V(hx + 0.4, 1.3, -0.4), t, 0.02); IN.focus(6.2, 0.0005); label = t < us ? 'NOBODY SEES ME' : 'VERY USEFUL'; items(hero, K1, K2); });
  // 6. when nobody sees you, you hear everything. like what Brad said on Monday.
  const bm = WT(6, 'like', 0, 0.65);
  shot(S0(6), IN, (t) => { place(hero, HX + 2.6, -2.2, -0.5); P(hero, t, [[0, 'suspicious']], gesture('lookAround', t, S0(6) + 0.2, 2.0), 1); tag(hero, null);
    place(brad, HX - 0.4, -1.4, 0.9); place(K1, HX + 0.9, -0.9, -1.0); P(brad, t, [[0, 'smug']], gesture('coverMouth', t, S0(6) + 0.3, 9), 4, { talk: 0.6 }); P(K1, t, [[0, 'surprised']], null, 3); tag(brad, 2300); tag(K1, 1036);
    camLerp(IN, t, S0(6), S1(6) + 0.3, V(HX + 4.6, 1.6, 2.8), V(HX + 4.2, 1.55, 2.4), V(HX + 0.6, 1.4, -1.4), V(HX + 0.4, 1.4, -1.4), 0.02); IN.focus(5.2, 0.0006); label = t < bm ? 'I HEAR EVERYTHING' : 'MONDAY'; items(hero, brad, K1); });
  // 7. Brad wanted Chloe's number, so he started a rumor
  const so7 = WT(7, 'so', 0, 0.5);
  shot(S0(7), IN, (t) => { place(brad, HX - 0.4, -1.4, 0.2); P(brad, t, [[0, 'smug'], [so7, 'determined']], gesture(t < so7 ? 'think' : 'point', t, t < so7 ? S0(7) : so7, 2.5), 4, { talk: t > so7 ? 0.8 : 0 }); tag(brad, 2300, -9, { s: 1.1 });
    bub(brad, 'DID YOU HEAR ABOUT CHLOE?', t, so7 + 0.2, { s: 0.75, col: '#d62828' }); close(IN, brad, t, S0(7), S1(7) + 0.3, 3.4, 2.7, 0.3, 0.2); label = t < so7 ? 'HE WANTED HER NUMBER' : 'A RUMOR'; items(brad); });
  // 8. by lunch her number was falling: nine thousand, four thousand, fifty (cafeteria, whispers)
  shot(S0(8), IN, (t) => { seat(chloe, CH, t, [[0, 'neutral'], [WT(8, 'four', 0, 0.55), 'worried'], [WT(8, 'fifty', 0, 0.85), 'scared']], gesture('lookAround', t, S0(8) + 0.5, 3), 2); seat(K2, CH - 1.5, t, [[0, 'suspicious']], null, 5);
    place(leo, CH + 2.2, 0.2, -0.9); place(K1, CH + 3.5, -0.2, -1.2); P(leo, t, [[0, 'smug']], gesture('coverMouth', t, S0(8), 9), 3, { talk: 0.6 }); P(K1, t, [[0, 'surprised']], gesture('point', t, S0(8) + 0.6, 3), 4); tag(leo, 412); tag(K1, 1036); tag(K2, 2250);
    tag(chloe, chloeN(t), -9, { s: 1.25 }); camLerp(IN, t, S0(8), S1(8) + 0.3, V(CH + 0.8, 1.6, 6.4), V(CH + 0.4, 1.4, 4.0), V(CH + 0.6, 1.2, -0.9), V(CH, 1.25, -0.9), 0.02); IN.focus(5, 0.0006); label = 'FALLING'; items(chloe, K2, leo, K1); });
  // 9. her friends changed tables, her number kept dropping: ten, five, two
  shot(S0(9), IN, (t) => { seat(chloe, CH, t, [[0, 'sad'], [WT(9, 'two', 0, 0.9), 'crying']], gesture('slump', t, S0(9) + 0.4, 9), 2); walkX(K2, t, S0(9) + 0.1, CH - 1.5, CH - 6.0, 0.2, 2.2, [[0, 'suspicious']], null, 5); tag(K2, 2250); tag(chloe, chloeN(t), -9, { s: 1.25 });
    camLerp(IN, t, S0(9), S1(9) + 0.3, V(CH - 0.6, 1.7, 6.0), V(CH - 0.2, 1.55, 4.4), V(CH - 0.8, 1.2, -0.9), V(CH, 1.2, -0.9), 0.02); IN.focus(5, 0.0006); label = t < WT(9, 'and', 0, 0.4) ? 'HER FRIENDS LEFT' : 'STILL DROPPING'; items(chloe, K2); });
  // 10. if your number hits zero, everyone forgets you ever existed
  const fg = WT(10, 'everyone', 0, 0.6);
  shot(S0(10), IN, (t) => { seat(chloe, CH, t, [[0, 'crying']], gesture('holdHead', t, S0(10) + 0.2, 9), 2); tag(chloe, 2, -9, { s: 1.4, shake: 1 }); close(IN, chloe, t, S0(10), S1(10) + 0.3, 3.2, 2.5, 0.1, 0.2, 0.03, -0.1); label = t < fg ? 'IF IT HITS ZERO...' : 'EVERYONE FORGETS YOU'; items(chloe); });
  // 11. so I did something nobody with a number would ever risk
  shot(S0(11), IN, (t) => { place(hero, CH + 4.6, 1.6, -0.6); P(hero, t, [[0, 'worried'], [S0(11) + 0.6, 'determined']], gesture('hold', t, S0(11) - 0.4, 9), 1); inHand(hero, tray, 0, 1.08, 0.72); tag(hero, null); close(IN, hero, t, S0(11), S1(11) + 0.3, 3.4, 2.6, 0.3, 0.2); label = 'NOBODY WOULD RISK IT'; items(hero); });
  // 12. I sat down next to her. Chloe looked up. wait... who are you?
  const ck = WT(12, 'chloe', 0, 0.35), wh = WT(12, 'who', 0, 0.8);
  shot(S0(12), IN, (t) => { const k = seg(t, S0(12) + 0.4, S0(12) + 1.0); if (t < S0(12) + 0.4) { walkX(hero, t, S0(12) - 0.8, CH + 4.0, CH + 1.35, -0.4, 1.2, [[0, 'determined']], null, 1); } else { place(hero, CH + 1.35, lerp(-0.4, -0.95, k), lerp(Math.PI * 0.5, 0, k), 0.3 * k); P(hero, t, [[0, 'nervous'], [wh + 0.4, 'smile']], null, 1, { sit: k }); } tag(hero, null);
    seat(chloe, CH, t, [[0, 'sad'], [ck + 0.1, 'surprised'], [wh, 'confused']], gesture('slump', t, 0, ck), 2, -0.95); chloe.pose({ t, sit: 1, blink: autoBlink(t, 2), ...exprAt(t, [[0, 'sad'], [ck + 0.1, 'surprised'], [wh, 'confused']]), look: t > ck ? -0.45 : 0, talk: t > wh && t < S1(12) ? 0.8 : 0 }); tag(chloe, 2, -9, { s: 1.1 });
    bub(chloe, 'WHO ARE YOU?', t, wh, { s: 0.9 }); camLerp(IN, t, S0(12), S1(12) + 0.3, V(CH + 0.7, 1.5, 5.6), V(CH + 0.7, 1.45, 4.6), V(CH + 0.7, 1.15, -0.9), V(CH + 0.7, 1.15, -0.9), 0.02); IN.focus(5, 0.0007); label = 'I SAT NEXT TO HER'; items(chloe); });
  // 13. nobody had ever asked me that. so I told her. then I told everyone the truth about Brad
  const tr = WT(13, 'and', 0, 0.55);
  shot(S0(13), IN, (t) => { seat(hero, CH + 1.35, t, [[0, 'surprised'], [S0(13) + 0.7, 'smile']], null, 1); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[0, 'surprised'], [S0(13) + 0.7, 'smile']]), look: 0.35, talk: t > MID(13, 0.3) ? 0.6 : 0 }); seat(chloe, CH, t, [[0, 'confused'], [S0(13) + 0.9, 'smile']], null, 2); chloe.pose({ t, sit: 1, blink: autoBlink(t, 2), ...exprAt(t, [[0, 'confused'], [S0(13) + 0.9, 'smile']]), look: -0.4 }); tag(hero, null); tag(chloe, 2);
    camLerp(IN, t, S0(13), tr, V(CH + 0.7, 1.45, 3.8), V(CH + 0.7, 1.45, 3.2), V(CH + 0.7, 1.2, -0.95), V(CH + 0.7, 1.2, -0.95), 0.02); IN.focus(4.2, 0.0008); label = 'NOBODY EVER ASKED'; items(hero, chloe); });
  shot(tr, IN, (t) => { place(hero, CH + 2.6, -1.0, 0.2, 0.81); P(hero, t, [[0, 'determined']], gesture('point', t, tr + 0.3, 9), 1, { talk: 0.8 }); seat(chloe, CH, t, [[0, 'surprised']], null, 2); chloe.pose({ t, sit: 1, blink: autoBlink(t, 2), ...exprAt(t, [[0, 'surprised']]), look: -0.6 }); tag(chloe, 2);
    place(brad, CH + 5.2, 1.4, -0.9); P(brad, t, [[0, 'smug'], [tr + 0.9, 'shock']], gesture('flinch', t, tr + 0.9, 3), 4); tag(brad, 2300); place(leo, CH - 2.6, 1.0, 0.6); place(K1, CH - 4.0, 0.6, 0.7); [leo, K1].forEach((c, i) => P(c, t, [[0, 'shock']], gesture('coverMouth', t, tr + 0.5 + 0.1 * i, 4), i + 3));
    bub(hero, 'BRAD MADE IT UP!', t, tr + 0.25, { s: 0.85, col: '#d62828' }); camLerp(IN, t, tr, S1(13) + 0.3, V(CH + 1.0, 2.0, 8.4), V(CH + 1.2, 1.9, 7.4), V(CH + 1.2, 1.5, -0.2), V(CH + 1.4, 1.5, -0.2), 0.03); IN.focus(8, 0.0004); label = 'THE TRUTH'; items(hero, chloe, brad, leo, K1); });
  // 14. her number stopped. two. then three. then a thousand.
  shot(S0(14), IN, (t) => { seat(chloe, CH, t, [[0, 'surprised'], [WT(14, 'three', 0, 0.6), 'smile'], [WT(14, 'thousand', 0, 0.9), 'happy']], t > WT(14, 'thousand', 0, 0.9) ? gesture('cheer', t, WT(14, 'thousand', 0, 0.9), 3) : null, 2); tag(chloe, chloeN(t), -9, { s: 1.35 }); if (t > WT(14, 'thousand', 0, 0.9)) sparkAt(chloe, t, WT(14, 'thousand', 0, 0.9));
    close(IN, chloe, t, S0(14), S1(14) + 0.3, 3.3, 2.6, 0.15, 0.2, 0.03, -0.1); label = t < WT(14, 'two', 0, 0.3) ? 'IT STOPPED' : 'GOING UP'; items(chloe); });
  // 15. that wasn't the weird part. next morning, something was floating over my head (street)
  const sm = WT(15, 'something', 0, 0.7);
  shot(S0(15), DY, (t) => { walkZ(hero, t, S0(15) - 0.3, 1.7, -26, -17, D(15) + 0.6, [[0, 'neutral'], [sm + 0.3, 'surprised']], t > sm ? gesture('pointUp', t, sm + 0.2, 3) : null, 1); if (t > sm) tag(hero, '?', sm, { s: 1.1 });
    const hz = hero.root.position.z; camLerp(DY, t, S0(15), S1(15) + 0.3, V(1.2, 1.6, hz + 6.4), V(1.3, 1.55, hz + 4.8), V(1.7, 1.45, hz), V(1.7, 1.55, hz), 0.02); DY.focus(5.4, 0.0006); label = t < WT(15, 'the', 1, 0.4) ? 'THE WEIRD PART' : 'NEXT MORNING'; items(hero); });
  // 16. a number. one. just one. Chloe's.
  const cs = WT(16, 'chloe', 0, 0.85), one = WT(16, 'one', 0, 0.35);
  shot(S0(16), DY, (t) => { place(hero, 1.7, -17, 0.1, 0.2); P(hero, t, [[0, 'surprised'], [one, 'happy']], gesture('pointUp', t, S0(16), 2), 1); tag(hero, t < one ? '?' : 1, one, { s: 1.4, gold: true }); sparkAt(hero, t, one);
    if (t > cs - 0.3) { walkX(chloe, t, cs - 1.4, -1.6, 0.0, -17.3, 1.2, [[0, 'happy']], t > cs ? gesture('wave', t, cs - 0.1, 2) : null, 2); chloe.root.position.y = 0.2; tag(chloe, 1000); }
    camLerp(DY, t, S0(16), S1(16) + 0.4, V(1.6, 1.5, -12.4), V(1.2, 1.5, -11.8), V(1.4, 1.45, -17), V(1.0, 1.45, -17), 0.02); DY.focus(5, 0.0007); label = t < cs ? 'ONE' : "CHLOE'S"; items(hero, ...(t > cs - 0.3 ? [chloe] : [])); });
  // 17. and Brad? his number dropped to three: his mom, his dog, and his goldfish
  const mm = WT(17, 'his', 1, 0.55);
  shot(S0(17), DY, (t) => { const z = -32; place(brad, 1.6, z, 0.1, 0.2); P(brad, t, [[0, 'sad']], gesture('hold', t, 0, 99), 4); if (bowl.parent !== DS) DS.add(bowl); inHand(brad, bowl, 0, 1.15, 0.75); tag(brad, 3, S0(17) + 0.4, { s: 1.15 });
    place(bmom, 3.1, z - 0.4, -0.4, 0.2); P(bmom, t, [[0, 'smile']], gesture('wave', t, mm + 0.3, 1.6), 9); dog.visible = true; dog.position.set(0.2, 0.2, z + 0.6); dog.rotation.y = 0.5 + 0.15 * Math.sin(t * 2);
    camLerp(DY, t, S0(17), S1(17) + 0.3, V(1.7, 1.6, z + 8.0), V(1.7, 1.55, z + 7.0), V(1.7, 1.2, z), V(1.7, 1.2, z), 0.02); DY.focus(7.2, 0.0005); label = t < mm ? 'BRAD: 3' : 'MOM, DOG, GOLDFISH'; items(brad, bmom); });
  // 18. huge number or no number at all? (loops into the first shot)
  shot(S0(18), DY, (t) => street(t, S0(18), S1(18) + 0.4, 'HUGE NUMBER OR NONE?'));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = headP(o); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const PROPS = [pizza, glass, tray, bowl, dog];
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; });
    curItems = []; label = null; bubs = []; tags = []; sparks = []; flashA = 0; allow = []; };
  const fmt = (n) => n.toLocaleString('en-US');
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      reset(); SH[i][2](t);
      R.toneMappingExposure = curStage.expo;
      if (curStage === DY) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      // number tags over heads
      for (const [o, v, t0, op] of tags) { const q = proj(o, 0.62); if (!q) continue; const k = backOut(clamp((t - t0) / 0.25)); if (k <= 0) continue; const s = op.s ?? 1, fs = W * 0.06 * s;
        const x = clamp(q[0], W * 0.1, W * 0.9) + (op.shake ? Math.sin(t * 40) * W * 0.006 : 0), y = clamp(q[1] - fs * 0.9, H * 0.16, H * 0.55);
        ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.font = `900 ${fs}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (v === null) { const w = fs * 2.6, h = fs * 1.4; ctx.setLineDash([fs * 0.25, fs * 0.2]); ctx.lineWidth = W * 0.006; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.fillStyle = 'rgba(14,22,48,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke(); ctx.restore(); continue; }
        const txt = typeof v === 'number' ? fmt(v) : v, w = Math.max(ctx.measureText(txt).width + fs * 1.1, fs * 2.2), h = fs * 1.4, gold = op.gold || (typeof v === 'number' && v >= 1000), low = typeof v === 'number' && v < 20;
        ctx.fillStyle = low ? '#d62828' : gold ? '#FFB547' : '#f4f6fb'; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.007; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = low ? '#ffffff' : '#0E1630'; ctx.fillText(txt, 0, fs * 0.05); ctx.beginPath(); ctx.moveTo(-fs * 0.2, h / 2); ctx.lineTo(0, h / 2 + fs * 0.25); ctx.lineTo(fs * 0.2, h / 2); ctx.closePath(); ctx.fillStyle = low ? '#d62828' : gold ? '#FFB547' : '#f4f6fb'; ctx.fill(); ctx.restore(); }
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [o, txt, t0, col, sc] of bubs) { const q = proj(o, 0.55); if (!q) continue; const k = backOut(clamp((t - t0) / 0.22)); let fs = W * 0.085 * sc; ctx.save(); ctx.font = `900 ${fs}px Nunito`; const words = txt.split(' '); let lines = [txt]; if (ctx.measureText(txt).width > W * 0.5) { let l = ''; lines = []; for (const w of words) { if (l && ctx.measureText(l + ' ' + w).width > W * 0.42) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l); }
        const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + fs * 0.9, bh = lines.length * fs * 1.05 + fs * 0.55, x = clamp(q[0], bw / 2 + W * 0.03, W * 0.97 - bw / 2), y = clamp(q[1] - bh / 2 - W * 0.05, H * 0.145 + bh / 2, H * 0.52);
        ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.03 * Math.sin(t * 3)); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.009; ctx.lineJoin = 'round'; const tx = clamp(q[0] - x, -bw * 0.3, bw * 0.3);
        ctx.beginPath(); ctx.moveTo(tx - W * 0.03, bh / 2 - 3); ctx.lineTo(tx + (q[0] - x - tx) * 0.5, bh / 2 + W * 0.05); ctx.lineTo(tx + W * 0.03, bh / 2 - 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, fs * 0.45); ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx - W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx + W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx, bh / 2 + W * 0.012); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.05 + fs * 0.05)); ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,255,255,${flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['number', 'like', 'except', 'me', 'better', 'chloe', 'thousand', 'nothing', 'zero', 'air', 'useful', 'everything', 'brad', 'rumor', 'falling', 'fifty', 'two', 'forgets', 'risk', 'who', 'truth', 'stopped', 'weird', 'one', "chloe's", 'three', 'goldfish', 'huge'] });
      if (t > S1(18) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(18) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62, allow }),
  };
}
