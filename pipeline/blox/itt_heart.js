// In This Town ep.38 "when you like someone, your heart beats out loud... except mine" (Premise rule: everyone has it, the narrator is
// the one exception; stakes between people: crushes nobody can hide, Mia hates loud hearts, Brad's microphone plan at the school dance;
// twist: in the blackout the one heartbeat is Mia's, for him; he tells her with words, then his heart finally beats, loud enough to set
// off every car alarm). Complete one-part story, open-loop script (LOOPS.md). Kit v7 (template: itt_theme.js sets + itt_no.js bubbles).
// New device: 2D pulsing hearts (lub-dub, THUMP pops) over whoever has a crush; grey silent heart over the hero. Beats shared with sound.py.
import { THREE, makeStage, makeChar, buildTown, room, car, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './heart_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WT = (i, pre, n = 0, f = 0.8) => { const h = WORDS.filter((w) => w.s >= S0(i) - 0.05 && w.s < S1(i) && w.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(pre)); return h[n] ? h[n].s : MID(i, f); };
// heartbeat windows (same table + formulas in sound.py): sentence -> [rate in beats/s, start]
const HT0 = (i) => (i === 12 ? WT(12, 'heartbeat', 0, 0.85) : i === 13 ? WT(13, 'thump', 0, 0.05) : i === 18 ? WT(18, 'beating', 0, 0.8) : S0(i));
export const HW = { 0: 2.0, 1: 2.2, 2: 2.0, 3: 2.6, 8: 2.4, 9: 2.0, 10: 2.0, 12: 2.04, 13: 2.04, 14: 2.4, 15: 1.4, 18: 3.0, 19: 3.0, 20: 2.0 };

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 26, dof: true });
  const R = DY.renderer;
  const IN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 12, dof: true });
  const DK = makeStage(gl, W, H, { ...opt, renderer: R, night: true, indoor: true, fov: 40, shadowBox: 12, dof: true });
  DY.expo = 1.05; IN.expo = 0.95; DK.expo = 1.3;
  const town = buildTown(DY.scene, { clear: [-60, 45] });
  const DS = DY.scene, IS = IN.scene, KS = DK.scene;
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16, y = 4.6) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); sc.add(p); return p; };
  const fill = new THREE.DirectionalLight('#fff0dc', 0); DS.add(fill); DS.add(fill.target); const setFill = (x, y, z, i) => { fill.position.set(x, y, z); fill.intensity = i; };

  // ---------- street: bakery sandwich board + parked cars for the alarms ----------
  const board = new THREE.Group(); for (const s of [-1, 1]) board.add(rot(at(rbox(1.0, 1.3, 0.06, '#2c3140', 0.02), 0, 0.65, s * 0.22), s * 0.18, 0, 0));
  { const d = sign('BAKERY', '#0E1630', '#FFB547', 0.9, 0.5, 0.6); d.position.set(0, 0.85, 0.36); d.rotation.x = -0.18; board.add(d); const l = decal(logoTex(), 0.42, 0.42); l.position.set(0, 0.36, 0.3); l.rotation.x = -0.18; board.add(l); }
  board.position.set(3.0, 0.2, -16.5); DS.add(board);
  const CARS = [[-2.0, -24, '#3a86ff'], [-2.0, -31, '#f4f4f4'], [-6.0, -27, '#e63946'], [-6.0, -20, '#ffb703']].map(([x, z, c]) => { const k = car(c); k.position.set(x, 0.02, z); k.rotation.y = x < -4 ? Math.PI : 0; DS.add(k); return k; });

  // ---------- dance gym (x=0): IN lights on, DK blackout ----------
  const gym = (sc, x0, dark) => {
    room(sc, { w: 14, d: 12, wall: '#c9b79c', floor: '#b07a45', night: dark }).group.position.x = x0;
    sc.add(at(rbox(7, 0.6, 2.4, '#5a3a5a', 0.04), x0, 0.3, -4.7)); sc.add(at(rbox(7.2, 4.4, 0.1, '#7a1f3a', 0.02), x0, 2.8, -5.85));
    { const s = sign('SCHOOL DANCE', '#0E1630', '#FFB547', 5, 0.9, 0.6); s.position.set(x0, 4.4, -5.75); sc.add(s); }
    logoOn(sc, x0 + 5.2, 3.2, -5.86, 1.0);
    for (let i = 0; i < 13; i++) sc.add(at(ball(0.09, ['#ff6fae', '#FFB547', '#4FD6E8', '#7bc043'][i % 4], { emissive: ['#ff6fae', '#FFB547', '#4FD6E8', '#7bc043'][i % 4], ei: dark ? 0.4 : 1.2, cast: false }), x0 - 6 + i, 4.9 - 0.25 * Math.sin(i / 12 * Math.PI), -5.6));
    sc.add(at(ball(0.45, '#d9dce4', { metal: 0.9, rough: 0.2 }), x0, 4.4, -1.0)); sc.add(at(cyl(0.02, 0.02, 0.8, '#3a3d44'), x0, 4.95, -1.0));
    for (const s of [-1, 1]) { sc.add(at(rbox(0.9, 1.4, 0.7, '#1d1b1f', 0.06), x0 + s * 3.0, 1.3, -4.2)); sc.add(at(cyl(0.28, 0.28, 0.05, '#3a3d44'), x0 + s * 3.0, 1.5, -3.84)); sc.add(rot(at(cyl(0.28, 0.28, 0.05, '#3a3d44'), x0 + s * 3.0, 1.5, -3.84), Math.PI / 2, 0, 0)); }
    const mic = new THREE.Group(); mic.add(at(cyl(0.025, 0.025, 1.45, '#2c3140', { metal: 0.6 }), 0, 0.72, 0)); mic.add(at(cyl(0.22, 0.22, 0.04, '#2c3140'), 0, 0.02, 0)); mic.add(rot(at(cyl(0.06, 0.05, 0.22, '#1d1b1f'), 0, 1.5, 0.06), 0.5, 0, 0)); mic.position.set(x0, 0.6, -3.8); sc.add(mic);
  };
  gym(IS, 0, false); gym(KS, 0, true); light(IS, 0, 1, '#fff2dc', 14); light(IS, -3, -3, '#ffd6f0', 6); light(IS, 3, -3, '#d6f6ff', 6);
  light(KS, -3, -1, '#6a5aff', 7, 3.5); light(KS, 3, 0, '#3a6aff', 5, 3.5);
  // ---------- hallway (x=-80) ----------
  room(IS, { w: 16, d: 7, wall: '#d8d2c2', floor: '#8a9096' }).group.position.x = -80; light(IS, -84, 1, '#fff2dc', 10); light(IS, -76, 1, '#fff2dc', 10);
  for (let i = -7; i <= 7; i++) { IS.add(at(rbox(0.95, 2.5, 0.5, ['#3f6fb5', '#2f8f9a'][(i + 8) % 2], 0.03), -80 + i, 1.25, -3.15)); IS.add(at(rbox(0.3, 0.04, 0.02, '#1d1b1f', 0.01, { cast: false }), -80 + i, 2.2, -2.89)); IS.add(at(rbox(0.06, 0.2, 0.04, '#c9ccd4', 0.01, { metal: 0.6, cast: false }), -80 + i + 0.3, 1.3, -2.88)); }
  logoOn(IS, -80, 3.6, -3.4, 0.9); { const s = sign('DANCE FRIDAY!', '#ff6fae', '#ffffff', 2.4, 0.6, 0.6); s.position.set(-84.5, 3.4, -3.38); IS.add(s); }
  // ---------- classroom (x=-120) ----------
  room(IS, { w: 12, d: 10, window: 'left', wall: '#d6e4c9', floor: '#a7713f' }).group.position.x = -120; light(IS, -120);
  IS.add(at(rbox(5, 2.2, 0.08, '#2f4f3a', 0.02), -120, 2.6, -4.86)); { const s = sign('SCIENCE: THE HEART', '#2f4f3a', '#ffffff', 3.6, 0.7, 0.6); s.position.set(-120, 2.9, -4.8); IS.add(s); } logoOn(IS, -116.4, 3.4, -4.86, 0.8);
  IS.add(at(rbox(1.0, 2.6, 0.12, '#8a5a33', 0.02), -124.5, 1.3, -4.9));

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#2f8f9a', top: 'hoodie', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const mia = makeChar({ name: 'mia', height: 0.85, skin: PAL.skins[4], hair: '#1d1b1f', hair2: '#33241a', style: 'blkLong', shirt: '#ff6fae', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#26262c' });
  const brad = makeChar({ name: 'brad', height: 0.95, skin: PAL.skins[0], hair: '#2b1d14', style: 'blkBuzz', shirt: '#26262c', top: 'jacket', inner: '#e63946', face: 'blkSharp', pants: '#3a3d44' });
  const leo = makeChar({ name: 'leo', height: 0.85, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSpikes', shirt: '#2f6fe0', top: 'jacket', inner: '#f4f1ea', face: 'blkSmug', pants: '#26262c' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c' });
  const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[3], hair: '#b5451d', style: 'blkBob', shirt: '#9b5de5', face: 'blkWide', lash: true, pants: '#3a3d44' });
  const coach = makeChar({ name: 'coach', skin: PAL.skins[2], hair: '#3a2a1a', style: 'blkBuzz', shirt: '#e85d2a', top: 'tee', face: 'blkSharp', stubble: true, pants: '#26262c', hat: 'cap', hatColor: '#e85d2a' });
  const gpa = makeChar({ name: 'gpa', skin: PAL.skins[2], hair: '#e8e4da', style: 'blkBuzz', shirt: '#7a5232', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', moustache: true, glasses: true, pants: '#3a3d44', hat: 'bucket', hatColor: '#5a4632' });
  const rose = makeChar({ name: 'rose', skin: PAL.skins[1], hair: '#d8d4cc', hair2: '#eeeae2', style: 'blkBob', shirt: '#9a6ab8', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, glasses: true, pants: '#3a3d44' });
  const tea = makeChar({ name: 'tea', skin: PAL.skins[3], hair: '#6b4a2f', style: 'blkBob', shirt: '#3d5a80', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, lash: true, pants: '#3a3d44' });
  const mail = makeChar({ name: 'mail', skin: PAL.skins[3], hair: '#2b1d14', style: 'blkBuzz', shirt: '#3d5a80', top: 'jacket', inner: '#f4f1ea', face: 'blkSharp', moustache: true, pants: '#26262c', hat: 'cap', hatColor: '#3d5a80' });
  const bak = makeChar({ name: 'bak', skin: PAL.skins[2], hair: '#b5451d', hair2: '#cf5a2c', style: 'blkLong', shirt: '#f4f4f4', top: 'jacket', inner: '#ff9ec4', face: 'blkSoft', lash: true, pants: '#5a5f6a' });
  const ALL = [hero, mia, brad, leo, K1, K2, coach, gpa, rose, tea, mail, bak];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = IN, curItems = [], label = null, bubs = [], hearts = [], flashA = 0, darkA = 0, alarm = false, allow = [];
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
  // hearts: hb(char, sentence, size, side) = pulsing red heart above the head, beating at the sentence's HW rate; grey(char) = silent heart
  const hb = (c, i, sz = 1, side = 1) => hearts.push([c, HT0(i), HW[i], sz, false, side]);
  const grey = (c, sz = 1) => hearts.push([c, 0, 0, sz, true, 1]);
  const walkX = (c, t, a, x0, x1, z, dur, e, g, seed = 1) => { const k = clamp((t - a) / dur), d = Math.abs(x1 - x0) * k; place(c, lerp(x0, x1, k), z, x1 > x0 ? Math.PI / 2 : -Math.PI / 2); c.pose({ t, gait: k < 1 ? 1 : 0, dist: d, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : {}) }); };
  const walkZ = (c, t, a, x, z0, z1, dur, e, g, seed = 1, y = 0.2) => { const k = clamp((t - a) / dur), d = Math.abs(z1 - z0) * k; place(c, x, lerp(z0, z1, k), z1 > z0 ? 0 : Math.PI, y); c.pose({ t, gait: k < 1 ? 1 : 0, dist: d, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : {}) }); };
  const HX = -80;

  // 0 + 20 (loop): the mailman walks past the bakery lady, his heart thumping for the whole street
  const mailWalk = (t, a, b, i, lbl) => { const z = -16.5; place(bak, 2.4, z - 0.6, -0.7, 0.2); P(bak, t, [[0, 'neutral'], [a + 0.9, 'embarrassed']], gesture('coverMouth', t, a + 1.0, 2.5), 5);
    walkZ(mail, t, a - 1.2, 0.9, z - 7.5, z + 1.5, 4.6, [[0, 'nervous']], null, 6); mail.pose({ t, gait: 1, dist: 9 * clamp((t - a + 1.2) / 4.6), blink: autoBlink(t, 6), look: -0.6, ...exprAt(t, [[0, 'embarrassed']]) });
    hb(mail, i, 1.1); const mz = mail.root.position.z; camLerp(DY, t, a, b, V(0.0, 1.55, mz + 6.6), V(0.1, 1.5, mz + 5.6), V(1.5, 1.35, mz - 0.5), V(1.5, 1.35, mz - 0.5), 0.02); DY.focus(6.2, 0.0006); label = lbl; items(mail, bak); };
  shot(0, DY, (t) => mailWalk(t, 0, S1(0) + 0.2, 0, t < MID(0, 0.6) ? 'HEARTS BEAT OUT LOUD' : 'THE WHOLE STREET HEARS'));
  // 1. everybody's heart does it (sidewalk line-up), everybody's except mine
  const ex1 = WT(1, 'everybody', 1, 0.55);
  shot(S0(1), DY, (t) => { const z = -22; [[leo, 0.3, z, 0.15], [tea, 1.9, z - 1.2, 0], [K2, 3.1, z + 0.2, -0.2]].forEach(([c, x, zz, y], i) => { place(c, x, zz, y, 0.2); P(c, t, [[0, 'embarrassed']], null, i + 3); hb(c, 1, 0.8, i % 2 ? -1 : 1); });
    camLerp(DY, t, S0(1), ex1, V(1.6, 1.8, z + 8.4), V(1.6, 1.8, z + 7.6), V(1.6, 1.5, z - 0.5), V(1.6, 1.5, z - 0.5), 0.02); DY.focus(8, 0.0004); label = 'EVERYBODY'; items(leo, tea, K2); });
  shot(ex1, DY, (t) => { place(hero, 1.6, -14, -0.15, 0.2); P(hero, t, [[0, 'neutral'], [ex1 + 0.6, 'sad']], gesture('shakeNo', t, ex1 + 0.3, 1.4), 1); grey(hero, 1.0); close(DY, hero, t, ex1, S1(1) + 0.3, 3.4, 2.7, 0.15, 0.1); label = 'EXCEPT ME'; items(hero); });
  // 2. nobody can hide a crush: the teacher (classroom, the coach at the door), then grandpa
  const gp2 = WT(2, 'grandpa', 0, 0.82), tch = WT(2, 'not', 1, 0.5);
  shot(S0(2), IN, (t) => { place(tea, -120.6, -3.2, 0.45); P(tea, t, [[0, 'neutral'], [S0(2) + 0.5, 'embarrassed']], gesture('coverMouth', t, S0(2) + 0.6, 3), 5); hb(tea, 2, 0.9); place(coach, -119.1, -1.6, -1.2); P(coach, t, [[0, 'smile']], gesture('wave', t, S0(2) + 0.2, 1.6), 7);
    camLerp(IN, t, S0(2), gp2, V(-119.8, 1.8, 6.6), V(-119.8, 1.75, 5.8), V(-119.9, 1.6, -2.4), V(-119.9, 1.6, -2.4), 0.02); IN.focus(7.4, 0.0005); label = t < tch ? 'NO SECRET CRUSHES' : 'NOT THE TEACHERS'; items(tea, coach); });
  shot(gp2, DY, (t) => { place(gpa, 2.9, -30, -0.6, 0.2); P(gpa, t, [[0, 'embarrassed']], gesture('lookAround', t, gp2, 1.5), 6); hb(gpa, 2, 1.2); close(DY, gpa, t, gp2, S1(2) + 0.3, 3.4, 2.8, 0.2, 0.05); label = 'NOT EVEN GRANDPA'; items(gpa); });
  // 3. grandpa thumps every time Mrs. Rose walks by. he's eighty-two.
  const e82 = WT(3, 'eighty', 0, 0.75);
  shot(S0(3), DY, (t) => { place(gpa, 2.9, -30, -0.6, 0.2); P(gpa, t, [[0, 'nervous'], [S0(3) + 0.8, 'embarrassed']], gesture('wave', t, S0(3) + 1.0, 1.4), 6); hb(gpa, 3, 1.1);
    walkZ(rose, t, S0(3) - 0.8, 1.0, -36.5, -27.5, D(3) + 1.6, [[0, 'neutral'], [S0(3) + 1.2, 'smile']], null, 8); rose.pose({ t, gait: 1, dist: 9 * clamp((t - S0(3) + 0.8) / (D(3) + 1.6)), blink: autoBlink(t, 8), look: 0.7 * seg(t, S0(3) + 0.8, S0(3) + 1.3), ...exprAt(t, [[0, 'neutral'], [S0(3) + 1.2, 'smug']]) });
    camLerp(DY, t, S0(3), e82, V(0.2, 1.7, -22.4), V(0.4, 1.7, -23.2), V(2.0, 1.4, -31), V(2.0, 1.4, -31), 0.02); DY.focus(8, 0.0004); label = 'MRS. ROSE'; items(gpa, rose); });
  shot(e82, DY, (t) => { place(gpa, 2.9, -30, -0.6, 0.2); P(gpa, t, [[0, 'happy']], gesture('proud', t, e82, 3), 6); hb(gpa, 3, 1.3); close(DY, gpa, t, e82, S1(3) + 0.4, 3.0, 2.5, 0.25, 0.05); label = "HE'S 82"; items(gpa); });
  // 4. but my heart? silent. so at school they call me the Rock (hallway)
  const rk = WT(4, 'so', 0, 0.55);
  shot(S0(4), IN, (t) => { place(hero, HX, 0.4, 0); P(hero, t, [[0, 'neutral'], [S0(4) + 0.5, 'sad']], gesture('slump', t, S0(4) + 0.3, 3), 1); grey(hero, 1.1); close(IN, hero, t, S0(4), rk, 3.4, 2.8, 0.1, 0.05); label = 'SILENT. ALWAYS.'; items(hero); });
  shot(rk, IN, (t) => { place(hero, HX - 0.5, 0.6, 0.35); P(hero, t, [[0, 'sad']], gesture('slump', t, rk - 0.3, 4), 1); grey(hero, 0.8); place(brad, HX + 1.0, -1.4, -0.7); P(brad, t, [[0, 'laugh']], gesture('point', t, rk, 3), 4, { talk: t > rk + 0.3 && t < S1(4) ? 0.8 : 0 }); place(K1, HX + 2.2, -2.2, -0.8); P(K1, t, [[0, 'laugh']], gesture('clap', t, rk + 0.2, 3), 3);
    bub(brad, 'HEY, ROCK!', t, WT(4, 'rock', 0, 0.9) - 0.1, { s: 0.9 }); camLerp(IN, t, rk, S1(4) + 0.3, V(HX + 0.6, 1.8, 8.0), V(HX + 0.6, 1.75, 7.2), V(HX + 0.6, 1.35, -0.6), V(HX + 0.6, 1.35, -0.6), 0.02); IN.focus(6.6, 0.0006); label = 'THE ROCK'; items(hero, brad, K1); });
  // 5. because they think I've never liked anyone. they're wrong.
  const wr = WT(5, "they're", 0, 0.7);
  shot(S0(5), IN, (t) => { place(hero, HX, 0.4, 0.1); P(hero, t, [[0, 'sad'], [wr - 0.1, 'smug']], t < wr ? null : gesture('shakeNo', t, wr, 1.2), 1); grey(hero, 1.0); close(IN, hero, t, S0(5), S1(5) + 0.3, 3.2, 2.4, 0.25, 0.05); label = t < wr ? 'NEVER LIKED ANYONE?' : "THEY'RE WRONG"; items(hero); });
  // 6. I like Mia, since the second grade, and she has no idea (hallway, Mia at her locker)
  const sg = WT(6, 'second', 0, 0.45), ni = WT(6, 'and', 0, 0.7);
  shot(S0(6), IN, (t) => { place(mia, HX + 1.0, -2.1, -0.3); P(mia, t, [[0, 'neutral']], gesture('knock', t, S0(6) + 0.4, 1.0), 2); place(hero, HX - 0.4, 0.6, 1.9); P(hero, t, [[0, 'neutral'], [S0(6) + 0.4, 'embarrassed']], gesture('coverMouth', t, sg, 2.0), 1, { look: -0.3 });
    camLerp(IN, t, S0(6), S1(6) + 0.3, V(HX + 0.3, 1.6, 6.2), V(HX + 0.3, 1.6, 5.4), V(HX + 0.3, 1.3, -0.8), V(HX + 0.3, 1.3, -0.8), 0.02); IN.focus(7, 0.0005); label = t < sg ? 'MIA' : t < ni ? 'SINCE 2ND GRADE' : 'SHE HAS NO IDEA'; items(mia, hero); });
  // 7. which is a problem, because Mia hates loud hearts
  const ht = WT(7, 'hates', 0, 0.7);
  shot(S0(7), IN, (t) => { place(mia, HX + 2.2, -2.1, 0.2); P(mia, t, [[0, 'neutral'], [ht - 0.1, 'disgusted']], t > ht ? gesture('stop', t, ht, 2) : null, 2); close(IN, mia, t, S0(7), S1(7) + 0.3, 3.2, 2.5, 0.2, 0.05); label = t < ht ? 'A PROBLEM' : 'SHE HATES LOUD HEARTS'; items(mia); });
  // 8. every boy who walks past her goes thump thump thump, and she rolls her eyes
  const ry = WT(8, 'rolls', 0, 0.8);
  shot(S0(8), IN, (t) => { place(mia, HX + 0.3, -2.0, 0.1); P(mia, t, [[0, 'suspicious'], [ry, 'blank']], t > ry ? gesture('facepalm', t, ry, 3) : null, 2); walkX(leo, t, S0(8) - 0.6, HX - 6.0, HX + 6.0, -0.1, D(8) + 1.4, [[0, 'embarrassed']], null, 3); walkX(K1, t, S0(8) + 0.2, HX - 6.0, HX + 6.0, 1.0, D(8) + 1.0, [[0, 'happy']], null, 4); hb(leo, 8, 0.8); hb(K1, 8, 0.8, -1);
    camLerp(IN, t, S0(8), S1(8) + 0.3, V(HX + 0.6, 1.7, 7.0), V(HX + 0.5, 1.7, 6.2), V(HX + 0.3, 1.35, -0.8), V(HX + 0.3, 1.35, -0.8), 0.02); IN.focus(7.4, 0.0005); label = t < ry ? 'THUMP THUMP THUMP' : 'EYE ROLL'; items(mia, leo, K1); });
  // 9. especially Brad. Brad has a plan for the school dance.
  const pl = WT(9, 'plan', 0, 0.7);
  shot(S0(9), IN, (t) => { place(brad, HX + 1.0, -0.2, -0.2); P(brad, t, [[0, 'smug'], [pl, 'determined']], gesture(t < pl ? 'proud' : 'pointUp', t, t < pl ? S0(9) : pl, 2.5), 4); hb(brad, 9, 1.2); close(IN, brad, t, S0(9), S1(9) + 0.3, 3.4, 2.6, 0.3, 0.1); label = t < pl ? 'ESPECIALLY BRAD' : "BRAD'S PLAN"; items(brad); });
  // 10. hold his heart up to the microphone and ask her out in front of everyone (gym, rehearsal)
  const fr = WT(10, 'front', 0, 0.7);
  shot(S0(10), IN, (t) => { place(brad, 0, -4.4, 0, 0.6); P(brad, t, [[0, 'smug'], [fr, 'excited']], t < fr ? gesture('hold', t, S0(10), 9) : gesture('armsOut', t, fr, 3), 4, { talk: 0.5 }); hb(brad, 10, 1.1);
    camLerp(IN, t, S0(10), S1(10) + 0.3, V(0.4, 1.9, 2.4), V(0.3, 2.0, 1.4), V(0, 2.0, -4.4), V(0, 2.1, -4.4), 0.02); IN.focus(5.6, 0.0006); label = t < fr ? 'THE MICROPHONE' : 'IN FRONT OF EVERYONE'; items(brad); });
  // 11. friday night, the gym is packed, Brad grabs the mic... and the power goes out
  const gr = WT(11, 'grabs', 0, 0.55), pw = WT(11, 'power', 0, 0.85);
  const DANCE = [[leo, -3.0, 0.8], [K1, -0.6, 1.6], [K2, 2.0, 0.9], [tea, 3.6, 2.2], [coach, -4.6, 2.6], [mia, 0.9, -0.6], [hero, 2.6, -0.8]];
  const dancers = (t, e, g) => DANCE.forEach(([c, x, z], i) => { place(c, x, z, Math.PI - 0.15 + 0.08 * i); P(c, t, e(i), g ? g(i) : null, i + 2); });
  shot(S0(11), IN, (t) => { dancers(t, () => [[0, 'happy']], (i) => gesture(i % 2 ? 'cheer' : 'clap', t, S0(11) + 0.1 * i, 9)); place(brad, 0, -4.4, 0, 0.6); P(brad, t, [[0, 'smug']], gesture(t < gr ? 'wave' : 'hold', t, t < gr ? S0(11) : gr, 9), 4);
    camLerp(IN, t, S0(11), pw, V(0.6, 2.6, 9.6), V(0.4, 2.3, 7.6), V(0, 1.5, -1.5), V(0, 1.6, -2.5), 0.03); IN.focus(8.5, 0.0004); label = t < gr ? 'FRIDAY NIGHT' : 'BRAD GRABS THE MIC'; items(...DANCE.map((d) => d[0]), brad); });
  shot(pw, DK, (t) => { dancers(t, () => [[0, 'scared']], (i) => gesture('lookAround', t, pw + 0.1 * i, 3)); place(brad, 0, -4.4, 0, 0.6); P(brad, t, [[0, 'shock']], gesture('hold', t, 0, 99), 4);
    shoot(DK, V(0.4, 2.3, 7.6), V(0, 1.6, -2.5), t, 0.04); DK.focus(8.5, 0.0004); flashA = 0.5 * (1 - seg(t, pw, pw + 0.3)); darkA = 0.45 * seg(t, pw, pw + 0.3); label = 'BLACKOUT'; items(...DANCE.map((d) => d[0]), brad); });
  // 12. no music, no lights, total silence. except for one heartbeat.
  const hbt = HT0(12);
  shot(S0(12), DK, (t) => { dancers(t, () => [[0, 'scared']], (i) => gesture(i % 3 ? 'holdHead' : 'lookAround', t, S0(12) + 0.15 * i, 4)); place(brad, 0, -4.4, 0, 0.6); P(brad, t, [[0, 'scared']], null, 4);
    camLerp(DK, t, S0(12), S1(12) + 0.3, V(-0.2, 1.7, 5.6), V(-0.2, 1.65, 4.8), V(0.2, 1.4, 0), V(0.2, 1.4, 0), 0.02); DK.focus(5, 0.0006); darkA = 0.62; if (t > hbt) hearts.push([null, hbt, HW[12], 1.6, false, 1]); label = t < hbt ? 'TOTAL SILENCE' : 'ONE HEARTBEAT'; items(...DANCE.map((d) => d[0])); });
  // 13. thump thump thump. everyone turns to Brad. but it isn't Brad.
  const tb = WT(13, 'everyone', 0, 0.4), bu = WT(13, 'but', 0, 0.72);
  shot(S0(13), DK, (t) => { dancers(t, () => [[0, 'suspicious']], (i) => (t > tb ? gesture('point', t, tb + 0.08 * i, 3) : null)); DANCE.forEach(([c]) => { c.root.rotation.y = lerp(c.root.rotation.y, Math.PI, seg(t, tb, tb + 0.4)); }); place(brad, 0, -4.4, 0, 0.6); P(brad, t, [[0, 'nervous'], [bu, 'confused']], t > bu ? gesture('shakeNo', t, bu, 1.6) : gesture('stop', t, tb + 0.3, 2), 4);
    hearts.push([null, HT0(13), HW[13], 1.3, false, 1]); if (t < bu) camLerp(DK, t, S0(13), bu, V(1.2, 1.8, 3.2), V(0.8, 2.0, 1.6), V(0, 2.2, -4.4), V(0, 2.3, -4.4), 0.02); else close(DK, brad, t, bu, S1(13) + 0.3, 3.0, 2.6, 0, 0.05);
    DK.focus(5, 0.0006); darkA = 0.45; label = t < tb ? 'THUMP. THUMP. THUMP.' : t < bu ? 'BRAD?' : "IT ISN'T BRAD"; items(...DANCE.map((d) => d[0]), brad); });
  // 14. the lights come back on. it's Mia, right next to me, looking at me.
  const im = WT(14, 'mia', 0, 0.45);
  const pair = (t, eM, eH, gM, gH) => { place(mia, -0.75, 0.4, 0.75); place(hero, 0.75, 0.4, -0.75); P(mia, t, eM, gM, 2); P(hero, t, eH, gH, 1); };
  shot(S0(14), IN, (t) => { pair(t, [[0, 'nervous'], [im, 'embarrassed']], [[0, 'neutral'], [im + 0.3, 'shock']], t > im ? gesture('coverMouth', t, im + 0.2, 3) : null, null); if (t > im - 0.2) hb(mia, 14, 1.1); flashA = 0.55 * (1 - seg(t, S0(14), S0(14) + 0.35));
    camLerp(IN, t, S0(14), S1(14) + 0.3, V(0.0, 1.6, 6.0), V(0.0, 1.55, 4.7), V(0, 1.35, 0.4), V(0, 1.35, 0.4), 0.02); IN.focus(4.6, 0.0008); label = t < im ? 'LIGHTS ON' : "IT'S MIA"; items(mia, hero); });
  // 15. her heart was beating for me. but mine was silent, so she thought I didn't like her back.
  const b15 = WT(15, 'but', 0, 0.42);
  shot(S0(15), IN, (t) => { pair(t, [[0, 'embarrassed'], [S0(15) + 0.8, 'sad']], [[0, 'shock']], gesture('slump', t, S0(15) + 0.8, 4), null); hb(mia, 15, 1.2); close(IN, mia, t, S0(15), b15, 3.0, 2.5, 0.35, 0.05); label = 'BEATING FOR ME'; items(mia); });
  shot(b15, IN, (t) => { pair(t, [[0, 'sad']], [[0, 'shock'], [b15 + 0.5, 'worried']], gesture('slump', t, 0, 99), gesture('holdHead', t, b15 + 0.6, 2.5)); grey(hero, 1.2); close(IN, hero, t, b15, S1(15) + 0.3, 3.0, 2.5, 0.55, 0.05); label = 'SHE THOUGHT I DIDNT CARE'; items(hero); });
  // 16. so I did the one thing nobody in this town ever does
  shot(S0(16), IN, (t) => { pair(t, [[0, 'sad']], [[0, 'worried'], [S0(16) + 0.5, 'determined']], gesture('slump', t, 0, 99), gesture('proud', t, S0(16) + 0.5, 3)); close(IN, hero, t, S0(16), S1(16) + 0.3, 3.4, 2.6, 0.6, 0.05); label = 'THE ONE THING'; items(hero, mia); });
  // 17. I told her. with words. "Mia, I like you. I always have."
  const ml = WT(17, 'mia', 0, 0.45);
  shot(S0(17), IN, (t) => { pair(t, [[0, 'sad'], [ml + 0.6, 'surprised']], [[0, 'determined'], [ml, 'embarrassed']], gesture('hold', t, 0, 0.1), t > ml ? gesture('stop', t, ml, 0.1) : null); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[0, 'determined'], [ml, 'embarrassed']]), talk: t > ml ? 0.9 : 0.6, idle: 1 });
    [[K1, -2.8, -2.2], [K2, 2.8, -2.4], [leo, 0, -3.4]].forEach(([c, x, z], i) => { place(c, x, z, 0.4 * Math.sign(-x || 1) * 0.5); P(c, t, [[0, 'shock']], gesture('coverMouth', t, S0(17) + 0.4 + 0.1 * i, 4), i + 3); });
    bub(hero, 'MIA, I LIKE YOU.', t, ml, { s: 0.85, col: '#d62860' }); camLerp(IN, t, S0(17), S1(17) + 0.3, V(0.0, 1.55, 5.4), V(0.0, 1.55, 4.8), V(0, 1.4, -0.6), V(0, 1.4, -0.6), 0.02); IN.focus(4.9, 0.0008); label = 'WITH WORDS'; items(mia, hero, K1, K2, leo); });
  // 18. she smiled. and that's when my heart finally started beating.
  const bt = HT0(18);
  shot(S0(18), IN, (t) => { pair(t, [[0, 'surprised'], [S0(18) + 0.2, 'happy']], [[0, 'embarrassed']], null, null); hb(mia, 14, 1.0); close(IN, mia, t, S0(18), bt - 0.4, 2.9, 2.5, 0.35, 0.05); label = 'SHE SMILED'; items(mia); });
  shot(bt - 0.4, IN, (t) => { pair(t, [[0, 'happy']], [[0, 'surprised'], [bt, 'shock'], [bt + 0.7, 'happy']], null, t > bt ? gesture('holdHead', t, bt, 1.2) : null); if (t > bt) hb(hero, 18, 1.7); flashA = t > bt ? 0.5 * (1 - seg(t, bt, bt + 0.3)) : 0; close(IN, hero, t, bt - 0.4, S1(18) + 0.3, 3.4, 2.6, 0.55, 0.05); label = t > bt ? 'FINALLY!' : null; items(hero); });
  // 19. so loud it set off every car alarm in town. turns out it was just saving up.
  const sv = WT(19, 'turns', 0, 0.55);
  shot(S0(19), DY, (t) => { const z = -27; [[gpa, 2.2, z - 1.0, -0.3], [mail, 3.6, z + 1.2, -0.6], [bak, 0.9, z + 0.4, 0.3]].forEach(([c, x, zz, y], i) => { place(c, x, zz, y, 0.2); P(c, t, [[0, 'shock']], gesture(i === 1 ? 'panic' : 'holdHead', t, S0(19) + 0.1 * i, 9), i + 5); });
    alarm = true; hearts.push([null, HT0(19), HW[19], 2.0, false, 1]); camLerp(DY, t, S0(19), sv, V(0.9, 2.5, z + 9.6), V(1.0, 2.2, z + 8.2), V(2.2, 1.3, z - 1), V(2.2, 1.3, z - 1), 0.05); DY.focus(10, 0.0003); setFill(-6, 5, 4, 1.2); label = 'EVERY CAR ALARM'; items(gpa, mail, bak); });
  shot(sv, DY, (t) => { place(hero, 1.6, -14, -0.15, 0.2); place(mia, 3.2, -14.3, -0.45, 0.2); P(hero, t, [[0, 'happy']], gesture('proud', t, sv, 4), 1); P(mia, t, [[0, 'laugh']], gesture('clap', t, sv + 0.2, 4), 2); hb(hero, 19, 1.2); hb(mia, 19, 0.8, -1); alarm = true;
    camLerp(DY, t, sv, S1(19) + 0.3, V(2.3, 1.75, -6.4), V(2.3, 1.7, -7.4), V(2.3, 1.35, -14.2), V(2.3, 1.35, -14.2), 0.02); DY.focus(7, 0.0005); label = 'IT WAS SAVING UP'; items(hero, mia); });
  // 20. loud or silent? (loops into the opening shot)
  shot(S0(20), DY, (t) => mailWalk(t, S0(20), S1(20) + 0.3, 20, 'LOUD OR SILENT?'));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = headP(o); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const PROPS = [board, ...CARS];
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = true; });
    curItems = []; label = null; bubs = []; hearts = []; flashA = 0; darkA = 0; alarm = false; allow = []; fill.intensity = 0; };
  // heart shape centred on (0,0), size s
  const heartPath = (ctx, s) => { ctx.beginPath(); ctx.moveTo(0, s * 0.42); ctx.bezierCurveTo(-s * 0.08, s * 0.34, -s * 0.62, s * 0.02, -s * 0.5, -s * 0.28); ctx.bezierCurveTo(-s * 0.4, -s * 0.58, -s * 0.06, -s * 0.56, 0, -s * 0.26); ctx.bezierCurveTo(s * 0.06, -s * 0.56, s * 0.4, -s * 0.58, s * 0.5, -s * 0.28); ctx.bezierCurveTo(s * 0.62, s * 0.02, s * 0.08, s * 0.34, 0, s * 0.42); ctx.closePath(); };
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
      if (darkA > 0) { ctx.fillStyle = `rgba(4,6,18,${darkA})`; ctx.fillRect(0, 0, W, H); }
      if (alarm) { const on = Math.floor(t * 4) % 2; const g = ctx.createRadialGradient(W / 2, H / 2, W * 0.45, W / 2, H / 2, W * 1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, on ? 'rgba(255,170,40,0.55)' : 'rgba(255,40,40,0.5)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      // hearts: lub-dub pulse + THUMP pops
      for (const [o, t0, rate, sz, isGrey, side] of hearts) {
        let x = W / 2, y = H * 0.33;
        if (o) { const q = proj(o, 0.75); if (!q) continue; x = clamp(q[0] + side * W * 0.0, W * 0.12, W * 0.88); y = clamp(q[1] - W * 0.08 * sz, H * 0.17, H * 0.5); }
        const s = W * 0.13 * sz; ctx.save(); ctx.translate(x, y);
        if (isGrey) { ctx.globalAlpha = 0.9; heartPath(ctx, s); ctx.fillStyle = '#9aa0aa'; ctx.fill(); ctx.lineWidth = W * 0.008; ctx.strokeStyle = '#0b0f1e'; ctx.stroke(); ctx.fillStyle = '#0b0f1e'; ctx.font = `900 ${s * 0.32}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('...', 0, -s * 0.02); ctx.restore(); continue; }
        const per = 1 / rate, dt = ((t - t0) % per + per) % per, n = Math.floor((t - t0) / per), k = Math.exp(-dt * 16) + (dt > 0.18 ? 0.65 * Math.exp(-(dt - 0.18) * 16) : 0), pop = backOut(clamp((t - t0) / 0.25));
        const sc = pop * (1 + 0.32 * k); ctx.scale(sc, sc); heartPath(ctx, s); const g = ctx.createRadialGradient(-s * 0.15, -s * 0.2, s * 0.05, 0, 0, s * 0.6); g.addColorStop(0, '#ff7a8a'); g.addColorStop(1, '#d6123a'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = W * 0.008; ctx.strokeStyle = '#0b0f1e'; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-s * 0.24, -s * 0.24, s * 0.09, s * 0.05, -0.6, 0, 7); ctx.fill(); ctx.restore();
        if (dt < 0.32 && t >= t0) { const u = dt / 0.32, sd = n % 2 ? 1 : -1; ctx.save(); ctx.translate(x + sd * s * (0.75 + 0.2 * u), y - s * (0.25 + 0.35 * u)); ctx.rotate(sd * 0.2); ctx.globalAlpha = 1 - u; ctx.font = `900 ${s * 0.3}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = W * 0.008; ctx.strokeStyle = '#0b0f1e'; ctx.strokeText('THUMP', 0, 0); ctx.fillStyle = '#ffffff'; ctx.fillText('THUMP', 0, 0); ctx.restore(); }
      }
      for (const [o, txt, t0, col, sc] of bubs) { const q = proj(o, 0.55); if (!q) continue; const k = backOut(clamp((t - t0) / 0.22)); let fs = W * 0.085 * sc; ctx.save(); ctx.font = `900 ${fs}px Nunito`; const words = txt.split(' '); let lines = [txt]; if (ctx.measureText(txt).width > W * 0.5) { let l = ''; lines = []; for (const w of words) { if (l && ctx.measureText(l + ' ' + w).width > W * 0.42) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l); }
        const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + fs * 0.9, bh = lines.length * fs * 1.05 + fs * 0.55, x = clamp(q[0], bw / 2 + W * 0.03, W * 0.97 - bw / 2), y = clamp(q[1] - bh / 2 - W * 0.05, H * 0.145 + bh / 2, H * 0.52);
        ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.03 * Math.sin(t * 3)); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.009; ctx.lineJoin = 'round'; const tx = clamp(q[0] - x, -bw * 0.3, bw * 0.3);
        ctx.beginPath(); ctx.moveTo(tx - W * 0.03, bh / 2 - 3); ctx.lineTo(tx + (q[0] - x - tx) * 0.5, bh / 2 + W * 0.05); ctx.lineTo(tx + W * 0.03, bh / 2 - 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, fs * 0.45); ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx - W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx + W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx, bh / 2 + W * 0.012); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.05 + fs * 0.05)); ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,255,255,${flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['heart', 'loud', 'except', 'mine', 'crush', 'grandpa', 'eighty', 'silent', 'rock', 'wrong', 'mia', 'idea', 'hates', 'thump', 'brad', 'plan', 'microphone', 'power', 'silence', 'heartbeat', "isn't", 'beating', 'words', 'like', 'smiled', 'finally', 'alarm', 'saving'] });
      if (t > S1(20) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(20) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62, allow }),
  };
}
