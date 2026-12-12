// In This Town ep.40 "the name of your crush appears on your forehead... except mine" (Premise rule: everyone has it, the narrator is the
// one exception; stakes: love + school bully Brad; twist: Mia's forehead says BRAD, but the hero's real first name is Brad).
// Complete one-part story, open-loop script (LOOPS.md). Kit v7 (template: itt_number.js helpers + bubbles).
// New device: glowing forehead name decals parented to each head (move with the head), school ID card overlay, dance gym with colour lights.
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './crush_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WT = (i, pre, n = 0, f = 0.8) => { const h = WORDS.filter((w) => w.s >= S0(i) - 0.05 && w.s < S1(i) && w.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(pre)); return h[n] ? h[n].s : MID(i, f); };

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

  // ---------- hallway (x=-80) ----------
  room(IS, { w: 16, d: 7, wall: '#d8d2c2', floor: '#8a9096' }).group.position.x = -80; light(IS, -84, 1, '#fff2dc', 10); light(IS, -76, 1, '#fff2dc', 10);
  for (let i = -7; i <= 7; i++) { IS.add(at(rbox(0.95, 2.5, 0.5, ['#3f6fb5', '#2f8f9a'][(i + 8) % 2], 0.03), -80 + i, 1.25, -3.15)); IS.add(at(rbox(0.3, 0.04, 0.02, '#1d1b1f', 0.01, { cast: false }), -80 + i, 2.2, -2.89)); IS.add(at(rbox(0.06, 0.2, 0.04, '#c9ccd4', 0.01, { metal: 0.6, cast: false }), -80 + i + 0.3, 1.3, -2.88)); }
  logoOn(IS, -80, 3.6, -3.4, 0.9); { const s = sign('SCHOOL DANCE FRIDAY', '#e63946', '#ffffff', 3.2, 0.6, 0.55); s.position.set(-84.5, 3.4, -3.38); IS.add(s); }
  // ---------- cafeteria (x=-40) ----------
  room(IS, { w: 14, d: 10, window: 'left', wall: '#e8d9b8', floor: '#9aa3a8' }).group.position.x = -40; light(IS, -42, 1, '#fff2dc', 12); light(IS, -37, 1, '#fff2dc', 9);
  for (const x0 of [-43.2, -36.8]) { IS.add(at(rbox(5.2, 0.1, 1.3, '#d9d2c4', 0.02), x0, 1.25, -2.2)); for (const s of [-1, 1]) IS.add(at(rbox(0.1, 1.2, 1.0, '#5a5f6a', 0.02), x0 + s * 2.3, 0.6, -2.2)); }
  { const s = sign('CAFETERIA', '#0E1630', '#FFB547', 3.6, 0.8, 0.6); s.position.set(-41.2, 3.9, -4.87); IS.add(s); } logoOn(IS, -37.4, 3.9, -4.87, 0.9);
  // ---------- dance gym (x=0): dark walls, stage at the back, colour lights ----------
  room(IS, { w: 18, d: 12, wall: '#3a3354', floor: '#b07a45' }).group.position.x = 0;
  IS.add(at(rbox(8, 0.8, 3, '#2b2540', 0.05), 0, 0.4, -4.4)); IS.add(at(rbox(8.2, 0.1, 0.1, '#FFB547', 0.02, { emissive: '#FFB547', ei: 1.2, cast: false }), 0, 0.82, -2.9));
  { const s = sign('SCHOOL DANCE', '#0E1630', '#ff6fae', 5.0, 1.0, 0.6); s.position.set(-1.2, 3.9, -5.87); IS.add(s); } logoOn(IS, 3.2, 3.9, -5.87, 1.1);
  for (let i = 0; i < 9; i++) IS.add(at(ball(0.16, ['#ff6fae', '#4FD6E8', '#FFB547'][i % 3], { emissive: ['#ff6fae', '#4FD6E8', '#FFB547'][i % 3], ei: 1.4, cast: false }), -8 + i * 2, 4.7, -5.6 + (i % 2) * 0.4));
  const disco = [light(IS, -3, 0, '#ff6fae', 14, 4.5), light(IS, 3, 0, '#4FD6E8', 14, 4.5)];
  const mic = new THREE.Group(); mic.add(at(cyl(0.3, 0.3, 0.05, '#26262c'), 0, 0.03, 0)); mic.add(at(cyl(0.03, 0.03, 1.5, '#9aa0aa', { metal: 0.6 }), 0, 0.78, 0)); mic.add(at(ball(0.09, '#1d1b1f'), 0, 1.58, 0.05)); mic.position.set(0, 0.8, -3.6); IS.add(mic);
  // ---------- school front steps (DY, x=60, far from the street) ----------
  { const g = new THREE.Group(); g.position.set(60, 0, -4); DS.add(g); g.add(at(rbox(16, 7, 0.8, '#b0603f', 0.05, { map: undefined }), 0, 3.5, 0)); g.add(at(rbox(3.2, 3.0, 0.3, '#3d5a80', 0.04), 0, 2.4, 0.5));
    g.add(at(rbox(6.0, 0.35, 2.6, '#c9ccd4', 0.04), 0, 0.175, 0.4 + 1.3)); g.add(at(rbox(6.0, 0.4, 1.6, '#c9ccd4', 0.04), 0, 0.55, 0.4 + 0.8));
    for (const x of [-5.2, 5.2]) g.add(at(rbox(2.4, 2.0, 0.2, '#a9dcff', 0.04, { emissive: '#6fc3ff', ei: 0.25 }), x, 3.6, 0.45));
    const s = sign('TOWN SCHOOL', '#0E1630', '#FFB547', 5.0, 0.9, 0.6); s.position.set(0, 5.6, 0.45); g.add(s); logoOn(g, 3.6, 5.6, 0.46, 0.8); }
  // ---------- props ----------
  const tray = new THREE.Group(); tray.add(rbox(0.8, 0.06, 0.55, '#ffb703', 0.02)); tray.add(at(cyl(0.16, 0.16, 0.08, '#f4f1ea'), -0.15, 0.06, 0)); tray.add(at(rbox(0.18, 0.2, 0.14, '#e63946', 0.03), 0.22, 0.12, 0));
  const pie = new THREE.Group(); pie.add(cyl(0.32, 0.26, 0.12, '#c98a2b')); pie.add(at(cyl(0.3, 0.3, 0.03, '#e0b060'), 0, 0.07, 0));
  const mirror = new THREE.Group(); mirror.add(rbox(0.5, 0.7, 0.06, '#FFB547', 0.04, { metal: 0.5 })); mirror.add(at(rbox(0.4, 0.58, 0.02, '#dfe8f2', 0.02, { metal: 0.9, rough: 0.1 }), 0, 0, 0.035)); mirror.add(at(rbox(0.1, 0.4, 0.06, '#FFB547', 0.03), 0, -0.52, 0));
  [tray, mirror].forEach((o) => IS.add(o)); DS.add(pie); DS.add(mirror.clone());

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#2f8f9a', top: 'hoodie', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const mia = makeChar({ name: 'mia', height: 0.85, skin: PAL.skins[3], hair: '#2b1d14', hair2: '#4a2f1b', style: 'blkLong', shirt: '#ff6fae', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#26262c' });
  const brad = makeChar({ name: 'brad', height: 0.95, skin: PAL.skins[0], hair: '#e0b85a', style: 'blkBuzz', shirt: '#26262c', top: 'jacket', inner: '#e63946', face: 'blkSmug', pants: '#3a3d44' });
  const dad = makeChar({ name: 'dad', skin: PAL.skins[1], hair: '#4a2f1b', style: 'blkBuzz', shirt: '#3d5a80', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', stubble: true, pants: '#3a3d44' });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#b5451d', style: 'blkBob', shirt: '#7bc043', top: 'tee', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const gpa = makeChar({ name: 'gpa', skin: PAL.skins[2], hair: '#e8e4da', style: 'blkBuzz', shirt: '#7a5232', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', moustache: true, glasses: true, pants: '#3a3d44' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c' });
  const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[0], hair: '#c9a046', style: 'blkBuzz', shirt: '#ffb703', face: 'blkWide', lash: true, pants: '#3a3d44' });
  const K3 = makeChar({ name: 'k3', height: 0.85, skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#b98cff', face: 'blkSharp', pants: '#26262c' });
  const ALL = [hero, mia, brad, dad, mom, gpa, K1, K2, K3];
  // forehead names: glowing marker letters on a decal parented to the head (rig units: face front z 0.67, fringe bottom y 0.95)
  const fh = new Map();
  const forehead = (c, txt, col = '#ff3d6e') => { const tx = textTex((x, w, h) => { x.clearRect(0, 0, w, h); let f = h * 0.78; x.font = `900 ${f}px Nunito`; const tw = x.measureText(txt).width; if (tw > w * 0.9) { f *= w * 0.9 / tw; x.font = `900 ${f}px Nunito`; }
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = f * 0.22; x.strokeStyle = '#1a0610'; x.strokeText(txt, w / 2, h * 0.54); x.fillStyle = col; x.fillText(txt, w / 2, h * 0.54); }, 512, 128);
    const d = decal(tx, 1.25, 0.31, { alpha: true }); d.material.emissive = new THREE.Color(col); d.material.emissiveMap = tx; d.material.emissiveIntensity = 0.55; d.position.set(0, 1.07, 0.87); c.head.add(d); fh.set(c, d); return d; };
  forehead(mia, 'BRAD'); forehead(brad, 'BRAD'); forehead(dad, 'MOM'); forehead(mom, 'DAD'); forehead(gpa, 'PIE', '#FFB547'); forehead(K1, 'ZOE'); forehead(K2, 'LEO'); forehead(K3, 'MAX');
  const heroFH = forehead(hero, 'MIA'); heroFH.visible = false;

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = IN, curItems = [], label = null, bubs = [], sparks = [], flashA = 0, allow = [], idcard = null, heroK = 0;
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
  const sparkAt = (c, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([c, t0]); };
  const inHand = (c, obj, dx = 0, dy = 1.05, dz = 0.72, tilt = 0) => { if (obj.parent !== curStage.scene) curStage.scene.add(obj); const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(tilt, c.root.rotation.y, 0); };
  const walkX = (c, t, a, x0, x1, z, dur, e, g, seed = 1, y = 0) => { const k = clamp((t - a) / dur), d = Math.abs(x1 - x0) * k; place(c, lerp(x0, x1, k), z, x1 > x0 ? Math.PI / 2 : -Math.PI / 2, y); c.pose({ t, gait: k < 1 ? 1 : 0, dist: d, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : {}) }); };
  const walkZ = (c, t, a, x, z0, z1, dur, e, g, seed = 1, y = 0.2) => { const k = clamp((t - a) / dur), d = Math.abs(z1 - z0) * k; place(c, x, lerp(z0, z1, k), z1 > z0 ? 0 : Math.PI, y); c.pose({ t, gait: k < 1 ? 1 : 0, dist: d, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : {}) }); };
  const HX = -80, CX = -40, SX = 60;

  // 0 + 17 (loop): street, a name glowing on every forehead
  const street = (t, a, b, lbl) => { const z = -20; place(dad, 1.6, z - 0.4, 0.5, 0.2); P(dad, t, [[0, 'smile']], gesture('wave', t, a + 0.5, 1.6), 6); place(mom, 2.9, z - 1.2, -0.3, 0.2); P(mom, t, [[0, 'smile']], null, 7);
    walkZ(K1, t, a - 1.2, 0.9, z - 7, z + 1, 6, [[0, 'neutral']], null, 3); place(gpa, 3.4, z + 1.6, -0.8, 0.2); P(gpa, t, [[0, 'neutral']], null, 8);
    camLerp(DY, t, a, b, V(0.4, 1.75, z + 8.6), V(0.8, 1.7, z + 6.8), V(2.0, 1.55, z - 1), V(2.0, 1.6, z - 1), 0.02); DY.focus(8, 0.0004); label = lbl; items(dad, mom, K1, gpa); };
  const exc = WT(0, 'except', 0, 0.85);
  shot(0, DY, (t) => street(t, 0, exc, t < WT(0, 'forehead', 0, 0.6) ? 'YOUR CRUSH\'S NAME...' : '...ON YOUR FOREHEAD'));
  shot(exc, DY, (t) => { place(hero, 1.8, -12, 0.15, 0.2); P(hero, t, [[0, 'neutral'], [exc + 0.5, 'sad']], gesture('pointUp', t, exc + 0.1, 1.4), 1); close(DY, hero, t, exc, S1(0) + 0.3, 3.4, 2.7, 0.1, 0.25, 0.02, -0.15); label = 'EXCEPT MINE'; items(hero); });
  // 1. dad's says MOM for twenty years, grandpa's says PIE
  const gp = WT(1, 'my', 1, 0.5);
  shot(S0(1), DY, (t) => { place(dad, 1.6, -20.4, 0.15, 0.2); P(dad, t, [[0, 'proud']], gesture('proud', t, S0(1), 3), 6); place(mom, 3.0, -20.9, -0.4, 0.2); P(mom, t, [[0, 'happy']], null, 7, { look: -0.4 });
    camLerp(DY, t, S0(1), gp, V(2.0, 2.15, -16.6), V(2.1, 2.1, -17.4), V(2.2, 1.95, -20.6), V(2.2, 2.0, -20.6), 0.02); DY.focus(3.8, 0.0008); label = t < WT(1, 'for', 0, 0.3) ? 'DAD: MOM' : '20 YEARS'; items(dad, mom); });
  shot(gp, DY, (t) => { place(gpa, 3.0, -31, -0.4, 0.2); P(gpa, t, [[0, 'neutral'], [WT(1, 'nobody', 0, 0.8), 'confused']], gesture('hold', t, gp - 0.4, 9), 8); inHand(gpa, pie, 0, 1.05, 0.75);
    close(DY, gpa, t, gp, S1(1) + 0.3, 3.2, 2.6, 0.25, 0.2); label = t < WT(1, 'nobody', 0, 0.8) ? 'GRANDPA: PIE' : 'NOBODY KNOWS WHY'; items(gpa); });
  // 2. nobody can keep a crush a secret. nobody except me (hallway)
  const ex2 = WT(2, 'nobody', 1, 0.6);
  shot(S0(2), IN, (t) => { [[K1, 'embarrassed'], [K2, 'smile'], [K3, 'nervous']].forEach(([c, e], i) => { place(c, HX - 2.1 + i * 2.1, -0.6 + (i % 2) * 0.5, 0.2 - 0.15 * i); P(c, t, [[0, 'neutral'], [S0(2) + 0.4 + i * 0.2, e]], i === 0 ? gesture('coverMouth', t, S0(2) + 0.5, 3) : null, i + 3); });
    camLerp(IN, t, S0(2), ex2, V(HX, 1.9, 11.0), V(HX, 1.85, 9.8), V(HX, 1.55, -0.3), V(HX, 1.6, -0.3), 0.02); IN.focus(10, 0.0004); label = 'NO SECRETS'; items(K1, K2, K3); });
  shot(ex2, IN, (t) => { walkX(hero, t, ex2 - 1.2, HX - 6, HX - 2.4, 0.8, 1.6, [[0, 'neutral'], [ex2 + 0.6, 'smug']], null, 1); if (t > ex2 + 0.4) { place(hero, HX - 2.4, 0.8, lerp(Math.PI / 2, 0.15, seg(t, ex2 + 0.4, ex2 + 0.9))); P(hero, t, [[0, 'smug']], gesture('proud', t, ex2 + 0.6, 3), 1); }
    close(IN, hero, t, ex2, S1(2) + 0.3, 3.4, 2.8, 0.1, 0.2, 0.02, -0.15); label = 'EXCEPT ME'; items(hero); });
  // 3. I do have a crush. Mia. she has no idea
  const mi = WT(3, 'her', 0, 0.45);
  shot(S0(3), IN, (t) => { place(hero, HX + 3.6, 1.2, -0.6); P(hero, t, [[0, 'neutral'], [S0(3) + 0.3, 'embarrassed']], gesture('hold', t, S0(3) - 0.3, 9), 1); inHand(hero, tray, 0, 1.0, 0.7);
    close(IN, hero, t, S0(3), mi, 3.2, 2.7, 0.3, 0.2); label = 'I DO HAVE A CRUSH'; items(hero); });
  shot(mi, IN, (t) => { place(mia, HX - 0.6, -1.9, 0.5); P(mia, t, [[0, 'neutral']], gesture('lookAround', t, mi + 0.5, 3), 2);
    close(IN, mia, t, mi, S1(3) + 0.3, 3.6, 3.0, 0.1, 0.15); label = t < WT(3, 'and', 0, 0.7) ? 'MIA' : 'SHE HAS NO IDEA'; sparkAt(mia, t, mi); items(mia); });
  // 4. every morning I checked her forehead, hoping... BRAD
  const bd = WT(4, 'brad', 0, 0.9);
  shot(S0(4), IN, (t) => { place(hero, HX + 2.0, 0.6, -0.4); P(hero, t, [[0, 'nervous'], [MID(4, 0.4), 'smile']], gesture('sneak', t, S0(4), 2.4), 1); place(mia, HX - 0.4, -1.8, 0.0); P(mia, t, [[0, 'neutral']], null, 2);
    close(IN, hero, t, S0(4), bd, 3.0, 2.5, 0.7, 0.15); label = t < MID(4, 0.45) ? 'EVERY MORNING' : 'HOPING...'; items(hero, mia); });
  shot(bd, IN, (t) => { place(mia, HX - 0.4, -1.8, 0.0); P(mia, t, [[0, 'neutral']], null, 2); close(IN, mia, t, bd, S1(4) + 0.3, 2.6, 2.1, 0.0, 0.32, 0.015, 0.0); flashA = 0.6 * (1 - seg(t, bd, bd + 0.3)); label = 'BRAD.'; items(mia); });
  // 5. Brad, who has stolen my lunch every day since second grade (cafeteria)
  const sg = WT(5, 'every', 0, 0.5);
  shot(S0(5), IN, (t) => { const k = seg(t, sg, sg + 0.5); place(hero, CX - 1.2, 0.2, 0.5); P(hero, t, [[0, 'neutral'], [sg + 0.3, 'sad']], gesture('hold', t, S0(5) - 0.3, sg - S0(5) + 0.2), 1);
    place(brad, CX + 1.0, 0.4, -0.9); P(brad, t, [[0, 'smug']], gesture('hold', t, sg, 9), 4); inHand(k < 0.5 ? hero : brad, tray, 0, 1.0, 0.7);
    camLerp(IN, t, S0(5), S1(5) + 0.3, V(CX - 0.2, 1.6, 5.4), V(CX - 0.1, 1.55, 4.6), V(CX - 0.1, 1.35, 0.2), V(CX - 0.1, 1.35, 0.2), 0.02); IN.focus(4.6, 0.0007); label = t < sg ? 'BRAD' : 'MY LUNCH. SINCE 2ND GRADE'; items(hero, brad); });
  // 6. Brad's forehead? it said Brad. he's in love with himself
  const lv = WT(6, "he's", 0, 0.65);
  shot(S0(6), IN, (t) => { place(brad, CX + 1.0, 0.4, 0.2); P(brad, t, [[0, 'smug'], [lv, 'proud']], t > lv ? gesture('proud', t, lv, 3) : null, 4); inHand(brad, tray, 0, 1.0, 0.7);
    close(IN, brad, t, S0(6), S1(6) + 0.3, 2.8, 2.3, 0.15, 0.3, 0.02, -0.05); label = t < lv ? "BRAD'S SAYS..." : 'HE LOVES HIMSELF'; if (t > lv) sparkAt(brad, t, lv); items(brad); });
  // 7. on Friday Brad saw Mia's forehead, and smiled the worst smile
  const ws = WT(7, 'and', 0, 0.55);
  shot(S0(7), IN, (t) => { walkX(mia, t, S0(7) - 0.6, HX - 5, HX + 1.2, -1.2, D(7), [[0, 'neutral']], null, 2); place(brad, HX + 3.4, 0.6, -1.3); P(brad, t, [[0, 'neutral'], [MID(7, 0.35), 'surprised']], gesture('lookAround', t, S0(7), 1.6), 4);
    camLerp(IN, t, S0(7), ws, V(HX + 6.0, 1.7, 3.6), V(HX + 5.6, 1.65, 3.0), V(HX + 0.6, 1.4, -0.8), V(HX + 1.6, 1.4, -0.8), 0.02); IN.focus(5.6, 0.0006); label = 'FRIDAY'; items(mia, brad); });
  shot(ws, IN, (t) => { place(brad, HX + 3.4, 0.6, -1.0); P(brad, t, [[0, 'smug']], gesture('think', t, ws, 3), 4); close(IN, brad, t, ws, S1(7) + 0.3, 2.9, 2.3, 0.2, 0.25, 0.02, -0.1); label = 'THE WORST SMILE'; items(brad); });
  // 8. at the dance he grabbed the microphone: everybody look! Mia loves me!
  const ev = WT(8, 'everybody', 0, 0.55);
  shot(S0(8), IN, (t) => { place(brad, 0.4, -3.6, 0, 0.8); P(brad, t, [[0, 'smug'], [ev, 'excited']], gesture(t < ev ? 'hold' : 'point', t, t < ev ? S0(8) : ev, 4), 4, { talk: t > ev ? 0.9 : 0 }); disco[0].intensity = 12 + 4 * Math.sin(t * 6); disco[1].intensity = 12 + 4 * Math.cos(t * 5);
    [[K1, -3.2, 1.2], [K2, 2.6, 1.6], [K3, -0.6, 2.8]].forEach(([c, x, z], i) => { place(c, x, z, Math.PI + 0.2 * (i - 1)); P(c, t, [[0, 'neutral'], [ev + 0.3, 'surprised']], null, i + 3); });
    bub(brad, 'EVERYBODY LOOK! MIA LOVES ME!', t, ev, { s: 0.8, col: '#d62828' });
    camLerp(IN, t, S0(8), S1(8) + 0.3, V(0.6, 2.2, 6.6), V(0.5, 2.1, 5.2), V(0.4, 1.9, -3.6), V(0.4, 1.95, -3.6), 0.025); IN.focus(5.6, 0.0006); label = t < ev ? 'THE DANCE' : null; items(brad, K1, K2, K3); });
  // 9. Mia turned red, the gym laughed, she ran outside
  const rn = WT(9, 'and', 0, 0.7);
  shot(S0(9), IN, (t) => { if (t < rn) { place(mia, -0.4, 0.6, 0); P(mia, t, [[0, 'embarrassed']], gesture('holdHead', t, S0(9), 9), 2); } else walkX(mia, t, rn, -0.4, -7.5, 0.6, 1.6, [[0, 'crying']], null, 2);
    [[K1, -2.0, -1.8], [K2, 1.3, -1.6], [K3, -0.4, -3.2]].forEach(([c, x, z], i) => { place(c, x, z, 0.3 * (i - 1)); P(c, t, [[0, 'laugh']], gesture(i === 1 ? 'point' : 'clap', t, S0(9) + 0.3 * i, 9), i + 3); });
    camLerp(IN, t, S0(9), S1(9) + 0.3, V(-0.2, 1.6, 5.2), V(-0.8, 1.6, 4.6), V(-0.4, 1.4, 0), V(-1.6, 1.4, 0), 0.02); IN.focus(4.6, 0.0007); label = t < WT(9, 'the', 0, 0.35) ? 'RED' : t < rn ? 'EVERYONE LAUGHED' : 'SHE RAN OUT'; items(mia, K1, K2, K3); });
  // 10. so I did the only thing a kid with a blank forehead can do: I followed her
  const fo = WT(10, 'i', 1, 0.8);
  shot(S0(10), IN, (t) => { if (t < fo) { place(hero, 3.6, 1.6, -0.3); P(hero, t, [[0, 'worried'], [MID(10, 0.4), 'determined']], null, 1); } else walkX(hero, t, fo, 3.6, -6, 1.6, 2.4, [[0, 'determined']], null, 1);
    close(IN, hero, t, S0(10), fo + 0.2, 3.2, 2.6, 0.2, 0.2); if (t > fo + 0.2) shoot(IN, V(hero.root.position.x + 0.8, 1.6, 5.4), V(hero.root.position.x, 1.3, 1.6), t, 0.02); label = t < fo ? 'A BLANK FOREHEAD' : 'I FOLLOWED HER'; items(hero); });
  // 11. crying on the steps. "I'm sorry it's Brad." she looked at me like I was crazy
  const sy = WT(11, 'i', 0, 0.4), lk = WT(11, 'she', 1, 0.75);
  shot(S0(11), DY, (t) => { place(mia, SX - 0.9, -2.3, 0.15, 0.3); P(mia, t, [[0, 'crying'], [lk, 'confused']], gesture('slump', t, 0, lk), 2, { sit: 1, look: t > sy ? 0.5 : 0 }); place(hero, SX + 0.9, -2.3, -0.2, 0.3); P(hero, t, [[0, 'sad']], null, 1, { sit: 1, look: -0.5, talk: t > sy && t < lk ? 0.7 : 0 });
    bub(hero, "I'M SORRY IT'S BRAD.", t, sy, { s: 0.8, end: lk + 0.5 }); camLerp(DY, t, S0(11), S1(11) + 0.3, V(SX, 1.9, 5.4), V(SX, 1.85, 4.4), V(SX, 1.5, -1.5), V(SX, 1.5, -1.5), 0.02); DY.focus(5.4, 0.0006); label = t < sy ? 'ON THE STEPS' : t < lk ? null : 'LIKE I WAS CRAZY'; items(mia, hero); });
  // 12. wait... you don't know? I never said WHICH Brad
  const nv = WT(12, 'i', 0, 0.5);
  shot(S0(12), DY, (t) => { place(mia, SX - 0.9, -2.3, 0.45, 0.3); P(mia, t, [[0, 'confused'], [nv, 'smile']], null, 2, { sit: 1, talk: 0.7 }); bub(mia, t < nv ? "WAIT... YOU DON'T KNOW?" : 'I NEVER SAID WHICH BRAD.', t, S0(12) + 0.05, { s: 0.8 });
    close(DY, mia, t, S0(12), S1(12) + 0.3, 2.9, 2.4, 0.15, 0.25, 0.02, -0.1); label = t < nv ? null : 'WHICH BRAD?'; items(mia); });
  // 13. then I remembered something nobody in this town remembers: my real first name
  const fn = WT(13, 'my', 0, 0.8);
  shot(S0(13), DY, (t) => { place(hero, SX + 0.9, -2.3, -0.3, 0.3); P(hero, t, [[0, 'confused'], [MID(13, 0.5), 'surprised'], [fn, 'shock']], gesture('think', t, S0(13) + 0.2, 2.6), 1, { sit: 1 }); close(DY, hero, t, S0(13), S1(13) + 0.3, 3.0, 2.3, -0.1, 0.25, 0.02, -0.12); label = t < fn ? 'NOBODY REMEMBERS...' : 'MY REAL FIRST NAME'; items(hero); });
  // 14. everybody calls me by my last name. but my first name... is Brad. (school ID card)
  const bt = WT(14, 'but', 0, 0.45), bb = WT(14, 'brad', 0, 0.92);
  shot(S0(14), DY, (t) => { place(hero, SX + 0.9, -2.3, -0.1, 0.3); P(hero, t, [[0, 'shock'], [bb, 'surprised']], gesture('pointUp', t, bb - 0.2, 2), 1, { sit: 1 }); close(DY, hero, t, S0(14), S1(14) + 0.3, 3.3, 2.9, -0.1, 0.25, 0.02, -0.15);
    idcard = { k: backOut(clamp((t - S0(14) - 0.1) / 0.3)), first: t > bb ? backOut(clamp((t - bb) / 0.3)) : 0 }; label = t < bt ? 'EVERYBODY CALLS ME PARKER' : t < bb ? 'BUT MY FIRST NAME...' : 'IS BRAD'; if (t > bb) flashA = 0.5 * (1 - seg(t, bb, bb + 0.3)); items(hero); });
  // 15. my forehead burned and a name appeared: MIA
  const mm = WT(15, 'mia', 0, 0.9), an = WT(15, 'and', 0, 0.4);
  shot(S0(15), DY, (t) => { place(hero, SX + 0.9, -2.3, -0.15, 0.3); P(hero, t, [[0, 'surprised'], [MID(15, 0.2), 'nervous'], [mm, 'happy']], gesture('holdHead', t, S0(15) + 0.1, an - S0(15) + 0.3), 1, { sit: 1 });
    heroK = clamp((t - (mm - 0.2)) / 0.35); if (t > mm) sparkAt(hero, t, mm); close(DY, hero, t, S0(15), S0(16), 2.9, 2.3, -0.05, 0.3, 0.02, -0.05); label = t < an ? 'IT BURNED' : t < mm ? 'FOR THE FIRST TIME' : 'MIA'; items(hero); });
  if (0) shot(mm + 0.6, DY, (t) => { heroK = 1; place(hero, SX + 0.9, -2.3, -0.5, 0.3); P(hero, t, [[0, 'happy']], null, 1, { sit: 1, look: -0.3 }); place(mia, SX - 0.9, -2.3, 0.5, 0.3); P(mia, t, [[0, 'happy']], null, 2, { sit: 1 });
    camLerp(DY, t, mm + 0.6, S1(15) + 0.3, V(SX, 1.7, 3.4), V(SX, 1.7, 3.0), V(SX, 1.6, -1.5), V(SX, 1.6, -1.5), 0.02); DY.focus(4.5, 0.0007); label = 'MIA'; items(hero, mia); });
  // 16. and the other Brad? still says Brad. they're very happy together (mirror)
  const th = WT(16, 'they', 0, 0.6);
  shot(S0(16), IN, (t) => { place(brad, HX + 1.0, -0.4, 0.3); P(brad, t, [[0, 'smug'], [th, 'happy']], gesture('hold', t, S0(16) - 0.3, 9), 4, { look: 0.15 }); inHand(brad, mirror, -0.15, 1.45, 0.75, 0); mirror.rotation.y = brad.root.rotation.y + Math.PI;
    if (t > th) sparkAt(brad, t, th); camLerp(IN, t, S0(16), S1(16) + 0.3, V(HX + 2.2, 1.95, 3.0), V(HX + 2.0, 1.95, 2.5), V(HX + 0.9, 1.75, -0.4), V(HX + 0.9, 1.8, -0.4), 0.02); IN.focus(3.4, 0.0008); label = t < th ? 'THE OTHER BRAD' : 'VERY HAPPY TOGETHER'; items(brad); });
  // 17. whose name would be on YOUR forehead? (loops into the first shot)
  shot(S0(17), DY, (t) => street(t, S0(17), S1(17) + 0.4, 'WHOSE NAME?'));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = headP(o); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const PROPS = [tray, pie, mirror];
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; });
    curItems = []; label = null; bubs = []; sparks = []; flashA = 0; allow = []; idcard = null; heroK = 0; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      reset(); SH[i][2](t);
      heroFH.visible = heroK > 0; heroFH.scale.setScalar(Math.max(0.001, backOut(heroK))); heroFH.material.emissiveIntensity = 0.55 + 1.2 * (1 - clamp((t - S0(15)) / 6)) * (heroK > 0 ? 1 : 0);
      R.toneMappingExposure = curStage.expo;
      if (curStage === DY) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      for (const [o, t0] of sparks) { const q = proj(o, 0.1); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.05 + 0.13 * u); ctx.fillStyle = k % 2 ? '#ff6fae' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.013 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [o, txt, t0, col, sc] of bubs) { const q = proj(o, 0.55); if (!q) continue; const k = backOut(clamp((t - t0) / 0.22)); let fs = W * 0.085 * sc; ctx.save(); ctx.font = `900 ${fs}px Nunito`; const words = txt.split(' '); let lines = [txt]; if (ctx.measureText(txt).width > W * 0.5) { let l = ''; lines = []; for (const w of words) { if (l && ctx.measureText(l + ' ' + w).width > W * 0.42) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l); }
        const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + fs * 0.9, bh = lines.length * fs * 1.05 + fs * 0.55, x = clamp(q[0], bw / 2 + W * 0.03, W * 0.97 - bw / 2), y = clamp(q[1] - bh / 2 - W * 0.05, H * 0.145 + bh / 2, H * 0.52);
        ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.03 * Math.sin(t * 3)); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.009; ctx.lineJoin = 'round'; const tx = clamp(q[0] - x, -bw * 0.3, bw * 0.3);
        ctx.beginPath(); ctx.moveTo(tx - W * 0.03, bh / 2 - 3); ctx.lineTo(tx + (q[0] - x - tx) * 0.5, bh / 2 + W * 0.05); ctx.lineTo(tx + W * 0.03, bh / 2 - 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, fs * 0.45); ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx - W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx + W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx, bh / 2 + W * 0.012); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.05 + fs * 0.05)); ctx.restore(); }
      if (idcard && idcard.k > 0) { const cw = W * 0.62, chh = cw * 0.6; ctx.save(); ctx.translate(W / 2, H * 0.235); ctx.scale(idcard.k * 0.88, idcard.k * 0.88); ctx.rotate(-0.05);
        ctx.fillStyle = '#f4f6fb'; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-cw / 2, -chh / 2, cw, chh, W * 0.03); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0E1630'; ctx.beginPath(); ctx.roundRect(-cw / 2, -chh / 2, cw, chh * 0.24, [W * 0.03, W * 0.03, 0, 0]); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.font = `900 ${W * 0.042}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TOWN SCHOOL ID', W * 0.04, -chh / 2 + chh * 0.12); drawLogo(ctx, -cw / 2 + W * 0.06, -chh / 2 + chh * 0.12, W * 0.06);
        ctx.fillStyle = '#c9ccd4'; ctx.fillRect(-cw / 2 + W * 0.04, -chh * 0.18, cw * 0.26, chh * 0.56); ctx.fillStyle = '#5a3a22'; ctx.fillRect(-cw / 2 + W * 0.04, -chh * 0.18, cw * 0.26, chh * 0.14);
        ctx.textAlign = 'left'; ctx.fillStyle = '#0E1630'; ctx.font = `900 ${W * 0.06}px Nunito`; ctx.fillText('PARKER', -cw / 2 + cw * 0.36, chh * 0.2);
        if (idcard.first > 0) { ctx.save(); ctx.translate(-cw / 2 + cw * 0.36 + W * 0.1, -chh * 0.04); ctx.scale(idcard.first, idcard.first); ctx.fillStyle = '#d62828'; ctx.font = `900 ${W * 0.075}px Nunito`; ctx.textAlign = 'center'; ctx.fillText('BRAD', 0, 0); ctx.restore(); }
        ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,255,255,${flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['crush', 'forehead', 'except', 'mine', 'me', 'mom', 'pie', 'secret', 'mia', 'idea', 'hoping', 'brad', 'lunch', 'himself', 'worst', 'microphone', 'loves', 'red', 'laughing', 'blank', 'followed', 'crying', 'crazy', 'which', 'first', 'name', 'burn', 'together', 'your'] });
      if (t > S1(17) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(17) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62, allow }),
  };
}
