// In This Town ep.44 "every snowman tells the secret of the kid who built it... except mine": the hero builds Mia's snowman so her
// secret stays safe at the Christmas snowman contest; it wins for being the only quiet one. Christmas, complete one-part story.
// Roblox style kit v7 (template: itt_breath.js).
import { THREE, mat, tex, makeStage, makeChar, buildTown, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './sn_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const BEATS = { lock: MID(0, 0.8), derek: MID(11, 0.45), laugh: S0(12), finally: MID(17, 0.55), like: MID(15, 0.6) };

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30, dof: true });
  day.expo = 1.05; const R = day.renderer;
  const town = buildTown(day.scene, { clear: [-60, 45] });
  const DS = day.scene, HX = 1.9;
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (x, y, z, s = 1.0, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; DS.add(g); };
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 110, 110) }).color.set('#e8eef6'); // snow everywhere

  // ---------- snowmen: three balls, coal eyes + mouth, carrot, stick arms, scarf; the head wobbles when it talks ----------
  const snowW = { rough: 0.85, coat: 0.05 };
  function snowman(scarf, o = {}) {
    const g = new THREE.Group(), s = o.s ?? 1; g.scale.setScalar(s);
    g.add(at(ball(0.55, '#f4f7fb', snowW), 0, 0.5, 0)); g.add(at(ball(0.42, '#f4f7fb', snowW), 0, 1.22, 0));
    const head = new THREE.Group(); head.position.y = 1.78; g.add(head); head.add(ball(0.3, '#f4f7fb', snowW));
    for (const x of [-0.11, 0.11]) head.add(at(ball(0.045, '#141414', { rough: 0.6 }), x, 0.08, 0.27));
    const nose = cyl(0.0, 0.06, 0.3, '#f08a24'); nose.rotation.x = Math.PI / 2; nose.position.set(0, 0, 0.38); head.add(nose);
    const mouth = []; for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.32; const p = ball(0.028, '#141414'); p.position.set(Math.sin(a) * 0.16, -0.12 + Math.cos(a) * 0.04 - 0.04, 0.26); head.add(p); mouth.push([p, a]); }
    for (const sd of [-1, 1]) { const a = cyl(0.025, 0.035, 0.9, '#5a3a22'); a.position.set(sd * 0.72, 1.35, 0); a.rotation.z = sd * (Math.PI / 2 - 0.5); g.add(a); }
    const sc = rbox(0.78, 0.14, 0.78, scarf, 0.07); sc.position.y = 1.55; g.add(sc); g.add(at(rbox(0.16, 0.5, 0.06, scarf, 0.04), 0.2, 1.35, 0.4));
    if (o.hat) { g.add(at(cyl(0.34, 0.34, 0.04, '#1b1b22'), 0, 2.05, 0)); g.add(at(cyl(0.22, 0.22, 0.36, '#1b1b22'), 0, 2.24, 0)); g.add(at(cyl(0.225, 0.225, 0.06, o.band ?? '#e63946'), 0, 2.1, 0)); }
    for (const [x, y] of [[0, 1.3], [0, 1.08], [0, 0.75]]) g.add(at(ball(0.04, '#141414'), x, y, 0.5 - (y - 0.75) * 0.12 + (y > 1 ? -0.12 : 0.02)));
    const anc = new THREE.Object3D(); anc.position.y = 1.78; g.add(anc);
    g.userData = { anc, talk(t, k) { head.rotation.z = 0.12 * Math.sin(t * 9) * k; head.rotation.x = -0.08 * k; mouth.forEach(([p, a]) => { p.position.y = -0.16 + Math.cos(a) * 0.04 - k * 0.05 * Math.abs(Math.sin(t * 14)) * (1 - Math.abs(a)); }); } };
    g.visible = false; DS.add(g); return g;
  }
  const SM = { hero: snowman('#2f8f9a', { hat: true, band: '#FFB547' }), leo: snowman('#7bc043'), teach: snowman('#9b5de5', { hat: true }), mia: snowman('#ff8fb1', { hat: true, band: '#ff8fb1' }), derek: snowman('#e63946'),
    a: snowman('#ffb703'), b: snowman('#3a86ff', { hat: true }), c: snowman('#2a9d8f') };
  const ribbon = new THREE.Group(); ribbon.add(at(cyl(0.2, 0.2, 0.05, '#FFB547'), 0, 0, 0)); ribbon.children[0].rotation.x = Math.PI / 2; ribbon.add(at(rbox(0.1, 0.3, 0.02, '#e63946', 0.01), -0.06, -0.24, 0)); ribbon.add(at(rbox(0.1, 0.3, 0.02, '#e63946', 0.01), 0.06, -0.24, 0)); ribbon.add(at(decal(textTex((c, w, h) => { c.fillStyle = '#FFB547'; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 7); c.fill(); c.font = `900 ${w * 0.42}px Nunito`; c.fillStyle = '#0E1630'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1st', w / 2, h / 2); }, 256, 256), 0.38, 0.38), 0, 0, 0.03)); ribbon.visible = false; DS.add(ribbon);
  // the park / contest plaza on the town square (x=-60)
  const FX = -60, FZ = -22;
  DS.add(at(rbox(32, 0.05, 30, '#eef3f9', 0.02, { cast: false }), FX, 0.03, FZ + 3));
  const banner = new THREE.Group(); for (const s of [-1, 1]) banner.add(at(cyl(0.08, 0.08, 4.2, '#5a3a22'), s * 3.4, 2.1, 0));
  { const s = sign('CHRISTMAS SNOWMAN CONTEST', '#e63946', '#ffffff', 6.6, 1.1, 0.3); s.position.set(0, 3.6, 0.02); banner.add(s); banner.add(at(rbox(6.7, 1.2, 0.04, '#7a1f1f', 0.02), 0, 3.6, -0.03)); }
  banner.position.set(FX, 0, FZ - 7); DS.add(banner); logoOn(FX + 4.4, 3.5, FZ - 6.95, 0.9);
  const table = new THREE.Group(); table.add(at(rbox(2.6, 0.12, 1.0, '#7a4a2a', 0.03), 0, 1.0, 0)); for (const [x, z] of [[-1.15, -0.4], [1.15, -0.4], [-1.15, 0.4], [1.15, 0.4]]) table.add(at(rbox(0.1, 1.0, 0.1, '#5a3a22', 0.03), x, 0.5, z));
  table.add(at(rbox(0.5, 0.36, 0.5, '#4FD6E8', 0.05), -0.7, 1.24, 0)); table.position.set(FX + 7, 0, FZ - 4); DS.add(table);
  const clip = new THREE.Group(); clip.add(rbox(0.36, 0.48, 0.04, '#b9793d', 0.02)); clip.add(at(rbox(0.3, 0.38, 0.02, '#f4f4f4', 0.01), 0, -0.02, 0.025)); DS.add(clip); clip.visible = false;
  const ROW = [-6, -3, 0, 3, 6].map((dx) => V(FX + dx, 0, FZ - 2.5));

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#2f8f9a', top: 'hoodie', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550', hat: 'beanie', hatColor: '#FFB547' });
  const mia = makeChar({ name: 'mia', height: 0.84, skin: PAL.skins[2], hair: '#2b1d14', hair2: '#4a2f1b', style: 'blkLong', shirt: '#ff8fb1', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#3d5a80', hat: 'beanie', hatColor: '#f4f4f4' });
  const leo = makeChar({ name: 'leo', height: 0.85, skin: PAL.skins[0], hair: '#d9a441', style: 'blkSpikes', shirt: '#7bc043', top: 'hoodie', face: 'blkWide', pants: '#26262c' });
  const derek = makeChar({ name: 'derek', height: 0.92, skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#e63946', top: 'jacket', inner: '#26262c', face: 'blkSmug', pants: '#26262c', hat: 'cap', hatColor: '#26262c' });
  const teach = makeChar({ name: 'teach', skin: PAL.skins[3], hair: '#1d1b1f', hair2: '#33241a', style: 'blkBob', shirt: '#9b5de5', top: 'jacket', inner: '#f4f1ea', face: 'blkSharp', lash: true, glasses: true, pants: '#3a3d44' });
  const judge = makeChar({ name: 'judge', height: 1.05, skin: PAL.skins[0], hair: '#9a9aa2', style: 'blkSwoop', shirt: '#3a2440', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', moustache: true, pants: '#26262c' });
  const NB = [
    makeChar({ name: 'n1', skin: PAL.skins[2], hair: '#2b1d14', style: 'blkSwoop', shirt: '#2a9d8f', face: 'blkSharp', pants: '#26262c', hat: 'cap', hatColor: '#e63946' }),
    makeChar({ name: 'n2', height: 0.8, skin: PAL.skins[5], hair: '#1d1b1f', hair2: '#33241a', style: 'blkBob', shirt: '#ffb703', face: 'blkWide', lash: true, pants: '#3d5a80' }),
    makeChar({ name: 'n3', skin: PAL.skins[4], hair: '#5a3a22', style: 'blkBuzz', shirt: '#3a86ff', top: 'hoodie', face: 'blkSmug', pants: '#26262c', hat: 'beanie', hatColor: '#f4f4f4' }),
  ];
  const ALL = [hero, mia, leo, derek, teach, judge, ...NB];
  ALL.forEach((c) => DS.add(c.root));
  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  const putSM = (sm, x, z, yaw = 0) => { sm.visible = true; sm.position.set(x, 0.05, z); sm.rotation.set(0, yaw, 0); sm.userData.talk(0, 0); return sm; };
  let curItems = [], sparks = [], label = null, bubbles = [];
  const shoot = (pos, look, t, hh = 0.03) => { day.camera.position.copy(pos).add(handheld(t, hh)); day.camera.lookAt(look); };
  const camLerp = (t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k) + 1.05 * (c.height / 2.34); ly += 0.1;
    const look = hp.clone().add(V(0, ly, 0)); shoot(V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); day.focus(d, 0.0015); return look; };
  const smClose = (sm, t, a, b, d0 = 3.4, d1 = 2.8, side = 0.3) => { const p = sm.userData.anc.getWorldPosition(V(0, 0, 0)), yaw = sm.rotation.y + side, d = lerp(d0, d1, seg(t, a, b));
    shoot(V(p.x + Math.sin(yaw) * d, p.y + 0.1, p.z + Math.cos(yaw) * d), p.clone().add(V(0, -0.25, 0)), t, 0.03); day.focus(d, 0.0015); };
  const items = (...cs) => { curItems = cs.map((c) => (c.char || c.obj ? c : c.isObject3D ? { name: 'snowman', obj: c } : { name: c.name, char: c })); };
  const SH = []; const shot = (t0, fn) => SH.push([t0, fn]);
  const sparkAt = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  const headSpark = (c, t, t0) => sparkAt({ getWorldPosition: (v) => v.copy(headP(c)).add(V(0, 0.3, 0)) }, t, t0);
  const bubble = (c, txt, t, t0, t1 = 1e9, kind = 'say') => { if (t >= t0 && t < t1) bubbles.push([c, txt, t0, kind]); };
  const yell = (sm, txt, t, t0, t1 = 1e9) => { if (t >= t0 && t < t1) { sm.userData.talk(t, 1); bubbles.push([{ getWorldPosition: (v) => sm.userData.anc.getWorldPosition(v).add(V(0, 0.1, 0)) }, txt, t0, 'loud']); } };
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });

  // 0 + 19. hook: kids on the snowy sidewalk beside their snowmen; the snowmen shout secrets, the hero's stays silent (loops)
  const hook = (t, a, b, back) => {
    place(hero, HX + 0.9, 2, 0.3); putSM(SM.hero, HX - 1.0, 2.4, 0.4); P(hero, t, [[a, 'neutral'], [a + 1.4, 'smug']], gesture('shrug', t, a + 1.5, 1.4), 1);
    [[NB[0], SM.a, 'HE CHEATS AT CARDS'], [NB[1], SM.b, 'SHE ATE THE COOKIES'], [NB[2], SM.c, 'HE CAN\'T SWIM']].forEach(([c, sm, s], i) => {
      const z = -5 - i * 3.6; place(c, HX + 1.0, z, [0.3, -0.3, 0.2][i]); putSM(sm, HX - 0.9, z - 0.4, 0.3);
      P(c, t, [[a, 'neutral'], [a + 0.4 + 0.5 * i, 'embarrassed']], gesture(['facepalm', 'coverMouth', 'holdHead'][i], t, a + 0.4 + 0.5 * i, 1.6), i + 3); yell(sm, s, t, a + 0.2 + 0.55 * i, a + 0.2 + 0.55 * i + 0.75); });
    bubble({ getWorldPosition: (v) => SM.hero.userData.anc.getWorldPosition(v) }, '...', t, a + 1.2);
    if (back) camLerp(t, a, b, V(HX + 0.6, 2.1, 9.6), V(HX + 0.4, 2.0, 10.6), V(HX - 0.2, 1.3, -3), V(HX - 0.2, 1.3, -3), 0.02); else camLerp(t, a, b, V(HX + 0.4, 2.0, 10.6), V(HX + 0.6, 2.1, 9.6), V(HX - 0.2, 1.3, -3), V(HX - 0.2, 1.3, -3), 0.02);
    day.focus(6, 0.0006); items(hero, ...NB, SM.hero); label = t > BEATS.lock && !back ? 'EXCEPT MINE' : null; };
  shot(0, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. Leo's snowman shouted: Leo still sleeps with a night light
  shot(S0(1), (t) => { const b1 = MID(1, 0.38);
    place(leo, HX + 0.8, -8, -0.2); putSM(SM.leo, HX - 1.1, -8.3, 0.35);
    P(leo, t, [[S0(1), 'proud'], [b1 + 0.2, 'shock'], [b1 + 0.8, 'embarrassed']], t < b1 ? gesture('proud', t, S0(1), b1 - S0(1) + 0.2) : gesture('facepalm', t, b1 + 0.2, D(1)), 2);
    yell(SM.leo, 'LEO SLEEPS WITH A NIGHT LIGHT!', t, b1);
    label = t < b1 ? 'MY BEST FRIEND LEO' : null; camLerp(t, S0(1), S1(1) + 0.3, V(HX + 1.6, 1.7, -2.6), V(HX + 1.2, 1.7, -3.4), V(HX, 1.4, -8.2), V(HX, 1.4, -8.2), 0.02); day.focus(5, 0.001); items(leo, SM.leo); });
  // 2. my teacher's snowman: she hates Christmas music. She teaches music.
  shot(S0(2), (t) => { const b1 = MID(2, 0.68);
    place(teach, HX + 0.8, -16, -0.25); putSM(SM.teach, HX - 1.3, -16.3, 0.3);
    P(teach, t, [[S0(2), 'neutral'], [S0(2) + 0.5, 'shock'], [b1, 'embarrassed']], gesture(t < b1 ? 'coverMouth' : 'shrug', t, t < b1 ? S0(2) + 0.5 : b1, D(2) * 0.5), 6);
    yell(SM.teach, 'SHE HATES CHRISTMAS MUSIC!', t, S0(2) + 0.3);
    label = t > b1 ? 'SHE TEACHES MUSIC' : 'MY TEACHER'; camLerp(t, S0(2), S1(2) + 0.3, V(HX + 1.8, 1.9, -10.8), V(HX + 1.4, 1.9, -11.6), V(HX, 1.6, -16.2), V(HX, 1.6, -16.2), 0.02); day.focus(5, 0.001); items(teach, SM.teach); });
  // 3. so in December nobody builds snowmen... except on one day: the contest, and every kid has to enter
  shot(S0(3), (t) => { const b1 = MID(3, 0.42);
    if (t < b1) { label = 'NO SNOWMEN'; NB.forEach((c, i) => { place(c, HX + [0.6, -0.8, 1.2][i], -6 - i * 5, Math.PI + 0.1 * i, 0.06); const u = (t - S0(3)) * 0.9; c.root.position.z += u; c.root.rotation.y = 0; c.pose({ t, gait: 1, dist: u, blink: autoBlink(t, i + 3), ...exprAt(t, [[S0(3), 'neutral']]) }); });
      camLerp(t, S0(3), b1, V(HX - 3, 5.5, 14), V(HX - 3, 4.6, 11), V(HX, 0.5, -10), V(HX, 0.6, -10), 0.02); day.focus(14, 0.0003); items(...NB); }
    else { label = t > MID(3, 0.75) ? 'EVERY KID' : 'SNOWMAN CONTEST'; [hero, leo, NB[1], mia].forEach((c, i) => { place(c, FX - 4.5 + i * 3, FZ + 1.5, 0.08 * (i - 1.5)); P(c, t, [[b1, i === 0 ? 'nervous' : 'neutral']], null, i + 2); });
      camLerp(t, b1, S1(3) + 0.3, V(FX, 2.2, FZ + 12.5), V(FX, 2.6, FZ + 10.5), V(FX, 2.4, FZ - 5), V(FX, 2.6, FZ - 5), 0.02); day.focus(9, 0.0004); items(hero, leo, NB[1], mia); } });
  // 4. my snowmen never say a word, so everybody thinks I'm the most boring kid in town
  shot(S0(4), (t) => { const b1 = MID(4, 0.45);
    place(hero, HX + 0.9, 2, 0.3); putSM(SM.hero, HX - 1.0, 2.4, 0.4); bubble({ getWorldPosition: (v) => SM.hero.userData.anc.getWorldPosition(v) }, '...', t, S0(4) + 0.2);
    if (t < b1) { P(hero, t, [[S0(4), 'neutral'], [S0(4) + 0.6, 'blank']], gesture('shrug', t, S0(4) + 0.4, 1.4), 1); smClose(SM.hero, t, S0(4), b1, 3.6, 3.0, 0.5); items(SM.hero); label = 'NOT ONE WORD'; }
    else { P(hero, t, [[b1, 'sad']], gesture('slump', t, b1, D(4)), 1); place(NB[0], HX + 1.6, -1.6, 0.4); P(NB[0], t, [[b1, 'sleepy']], gesture('shrug', t, b1 + 0.2, 1.3), 3); label = 'MOST BORING KID';
      camLerp(t, b1, S1(4) + 0.3, V(HX - 1.6, 1.7, 7.4), V(HX - 1.3, 1.7, 6.6), V(HX + 0.6, 1.2, 0.8), V(HX + 0.6, 1.2, 0.8), 0.02); day.focus(5.5, 0.0008); items(hero, NB[0], SM.hero); } });
  // 5. but this year, Mia came to find me. Mia, who I've liked since second grade.
  shot(S0(5), (t) => { const b1 = MID(5, 0.45);
    if (t < b1) { const u = t - S0(5); place(mia, HX + 0.4, -9 + u * 1.6, 0); mia.pose({ t, gait: 1, dist: u * 1.6, blink: autoBlink(t, 5), ...exprAt(t, [[S0(5), 'neutral']]) }); place(hero, HX + 0.9, 2, Math.PI - 0.2); P(hero, t, [[S0(5), 'surprised']], null, 1);
      camLerp(t, S0(5), b1, V(HX - 0.2, 1.4, 4.6), V(HX - 0.1, 1.4, 4.2), V(HX + 0.4, 1.3, -6), V(HX + 0.4, 1.3, -4), 0.02); day.focus(9, 0.0006); items(mia); label = 'MIA'; }
    else { place(hero, HX + 0.9, 2, 0.2); P(hero, t, [[b1, 'embarrassed']], gesture('think', t, b1, D(5)), 1, { blush: 1 }); headSpark(hero, t, b1 + 0.1); label = 'SINCE 2ND GRADE';
      close(hero, t, b1, S1(5) + 0.3, 2.8, 2.3, 0.3, 0.1); items(hero); } });
  // 6. "I have a secret," she whispered. "If my snowman says it, I can never go back to school."
  shot(S0(6), (t) => { place(mia, HX + 0.3, -1.2, 0.5); place(hero, HX + 2.0, -1.6, -1.2);
    P(mia, t, [[S0(6), 'nervous'], [MID(6, 0.5), 'worried']], gesture('coverMouth', t, S0(6) + 0.1, D(6) * 0.45), 5, { talk: 0.5 }); P(hero, t, [[S0(6), 'surprised'], [MID(6, 0.6), 'worried']], null, 1);
    label = t > MID(6, 0.5) ? 'NEVER BACK TO SCHOOL' : 'A SECRET'; close(mia, t, S0(6), S1(6) + 0.3, 2.9, 2.3, -0.35, 0.05); items(mia, hero); });
  // 7. and right behind her stood Derek, the mayor's son. He'd heard every word.
  shot(S0(7), (t) => { place(mia, HX + 0.3, -1.2, 0.5); place(derek, HX - 0.9, -3.8, 0.35); P(mia, t, [[S0(7), 'worried']], null, 5);
    P(derek, t, [[S0(7), 'suspicious'], [MID(7, 0.55), 'smug']], gesture('sneak', t, S0(7), D(7)), 8);
    label = t > MID(7, 0.5) ? 'HE HEARD EVERY WORD' : 'DEREK, THE MAYOR\'S SON'; camLerp(t, S0(7), S1(7) + 0.3, V(HX + 2.4, 1.7, 3.4), V(HX + 1.8, 1.8, 2.4), V(HX - 0.5, 1.5, -3.6), V(HX - 0.7, 1.6, -3.8), 0.02); day.focus(6.5, 0.0012); items(mia, derek); });
  // 8. "Can't wait to hear it, Mia," he grinned.
  shot(S0(8), (t) => { place(derek, HX - 0.9, -3.8, 0.35); P(derek, t, [[S0(8), 'smug'], [MID(8, 0.6), 'laugh']], gesture('point', t, S0(8) + 0.1, D(8)), 8, { talk: 0.7 });
    close(derek, t, S0(8), S1(8) + 0.3, 2.8, 2.2, -0.3, 0.1); items(derek); });
  // 9. that's when I realized: a snowman tells the secret of the kid who BUILT it... and my snowmen can't talk
  shot(S0(9), (t) => { const b1 = MID(9, 0.7); place(hero, HX + 0.9, 2, 0.3); putSM(SM.hero, HX - 1.0, 2.4, 0.4);
    P(hero, t, [[S0(9), 'neutral'], [MID(9, 0.35), 'suspicious'], [b1, 'determined']], gesture('think', t, S0(9) + 0.2, D(9) * 0.8), 1); headSpark(hero, t, b1);
    label = t > b1 ? 'MINE CAN\'T TALK' : t > MID(9, 0.3) ? 'WHO BUILT IT' : null; close(hero, t, S0(9), S1(9) + 0.3, 3.4, 2.3, 0.45, 0.1); items(hero, SM.hero); });
  // 10. so what if I built hers?
  shot(S0(10), (t) => { place(hero, HX + 0.9, 2, 0.1); place(mia, HX - 0.9, 1.4, 0.4); P(hero, t, [[S0(10), 'smug']], gesture('pointUp', t, S0(10), D(10) + 0.3), 1, { talk: 0.6 }); P(mia, t, [[S0(10), 'confused'], [MID(10, 0.7), 'surprised']], null, 5);
    label = 'I BUILD HERS'; camLerp(t, S0(10), S1(10) + 0.3, V(HX + 0.6, 1.6, 7.4), V(HX + 0.4, 1.6, 6.4), V(HX, 1.4, 1.6), V(HX, 1.4, 1.6), 0.02); day.focus(5, 0.001); items(hero, mia); });
  // 11. contest day: snowmen shouting all over the park; Derek's yells "Derek is scared of snowflakes!"
  const contest = (t) => { [SM.a, SM.b, SM.derek, SM.mia, SM.c].forEach((sm, i) => putSM(sm, ROW[i].x, ROW[i].z, 0)); };
  shot(S0(11), (t) => { contest(t); const b1 = BEATS.derek;
    if (t < b1) { yell(SM.a, 'HE STOLE A SLED', t, S0(11) + 0.1, b1); yell(SM.b, 'SHE CRIED AT BAMBI', t, S0(11) + 0.4, b1); yell(SM.c, 'HE LIKES MIA', t, S0(11) + 0.7, b1); label = 'CONTEST DAY';
      [NB[0], NB[1], NB[2]].forEach((c, i) => { place(c, ROW[[0, 1, 4][i]].x + 0.9, ROW[0].z + 1.4, 0.2); P(c, t, [[S0(11), 'shock'], [S0(11) + 0.6, 'embarrassed']], gesture(['facepalm', 'coverMouth', 'holdHead'][i], t, S0(11) + 0.2 + 0.3 * i, D(11)), i + 3); });
      camLerp(t, S0(11), b1, V(FX - 1, 3.4, FZ + 11), V(FX - 1, 3.0, FZ + 9), V(FX, 1.4, FZ - 2.5), V(FX, 1.4, FZ - 2.5), 0.02); day.focus(10, 0.0003); items(...NB); }
    else { yell(SM.derek, 'DEREK IS SCARED OF SNOWFLAKES!', t, b1); place(derek, ROW[2].x + 1.2, ROW[2].z + 1.2, -0.3); P(derek, t, [[b1, 'smug'], [b1 + 0.3, 'shock']], gesture('flinch', t, b1 + 0.2, D(11)), 8, { shake: 0.4 });
      camLerp(t, b1, S1(11) + 0.3, V(FX + 2.6, 2.0, FZ + 4.2), V(FX + 2.3, 1.9, FZ + 3.6), V(FX + 0.6, 1.5, FZ - 2), V(FX + 0.6, 1.5, FZ - 2), 0.02); day.focus(5, 0.0012); items(derek, SM.derek); } });
  // 12. the whole town laughed. Derek ran home.
  shot(S0(12), (t) => { contest(t); const b1 = MID(12, 0.55);
    if (t < b1) { [NB[0], NB[1], NB[2], leo].forEach((c, i) => { place(c, FX - 2.25 + i * 1.5, FZ + 1.6 + (i % 2) * 0.8, -0.15 * (i - 1.5)); P(c, t, [[S0(12), 'laugh']], gesture(i % 2 ? 'clap' : 'cheer', t, S0(12) + 0.1 * i, D(12)), i + 3); });
      label = 'THE WHOLE TOWN'; camLerp(t, S0(12), b1, V(FX + 0.4, 2.0, FZ + 10.0), V(FX + 0.4, 2.0, FZ + 9.0), V(FX, 1.5, FZ + 1.5), V(FX, 1.5, FZ + 1.5), 0.02); day.focus(6, 0.0006); items(NB[0], NB[1], NB[2], leo); }
    else { const u = t - b1; place(derek, ROW[2].x + 1.2 + u * 3.2, ROW[2].z + 2 + u * 1.6, Math.PI / 2 - 0.45); derek.pose({ t, gait: 1, run: 1, dist: u * 3.6, blink: autoBlink(t, 8), ...exprAt(t, [[b1, 'crying']]) });
      label = 'DEREK RAN HOME'; camLerp(t, b1, S1(12) + 0.3, V(FX + 1, 1.8, FZ + 9), V(FX + 2.5, 1.8, FZ + 9.5), V(FX + 2, 1.2, FZ), V(FX + 5, 1.2, FZ + 2), 0.02); day.focus(8, 0.0006); items(derek); } });
  // 13. then the judges reached Mia's snowman. they waited. nothing. total silence.
  shot(S0(13), (t) => { contest(t); place(judge, ROW[3].x + 1.3, ROW[3].z + 1.6, Math.PI + 0.7); place(teach, ROW[3].x + 2.6, ROW[3].z + 2.6, Math.PI + 0.6);
    P(judge, t, [[S0(13), 'neutral'], [MID(13, 0.4), 'suspicious'], [MID(13, 0.75), 'confused']], gesture('hold', t, S0(13), D(13) + 0.3), 9, { lean: 0.12 }); P(teach, t, [[S0(13), 'neutral'], [MID(13, 0.6), 'surprised']], gesture('think', t, MID(13, 0.3), D(13)), 6);
    clip.visible = true; { const sc = judge.height / 2.34; clip.position.copy(judge.root.localToWorld(V(-0.62 * sc, 1.0 * sc, 0.55 * sc))); } clip.rotation.set(-0.5, judge.root.rotation.y, 0);
    place(mia, ROW[3].x - 2.3, ROW[3].z + 0.8, 0.6); place(hero, ROW[3].x - 3.4, ROW[3].z + 1.6, 0.7); P(mia, t, [[S0(13), 'nervous']], gesture('coverMouth', t, S0(13), D(13)), 5); P(hero, t, [[S0(13), 'nervous']], null, 1);
    label = t > MID(13, 0.55) ? 'TOTAL SILENCE' : t > MID(13, 0.4) ? 'NOTHING' : 'THE JUDGES'; camLerp(t, S0(13), S1(13) + 0.3, V(ROW[3].x - 4.2, 1.9, ROW[3].z + 6.8), V(ROW[3].x - 3.6, 1.8, ROW[3].z + 5.6), V(ROW[3].x, 1.4, ROW[3].z + 0.6), V(ROW[3].x, 1.5, ROW[3].z + 0.6), 0.02); day.focus(6, 0.0008); items(judge, teach, mia, hero, SM.mia); });
  // 14. the only quiet snowman in town, so it won first prize
  shot(S0(14), (t) => { contest(t); const b1 = MID(14, 0.5); ribbon.visible = t > b1; const p = SM.mia.localToWorld(V(0, 1.3 * backOut(clamp((t - b1) / 0.35)), 0.46)); ribbon.position.copy(p);
    if (t < b1) { label = 'THE ONLY QUIET ONE'; yell(SM.a, 'SHE HATES PIZZA', t, S0(14), b1); yell(SM.c, 'HE SNORES', t, S0(14) + 0.3, b1); smClose(SM.mia, t, S0(14), b1, 4.6, 3.8, 0.2); items(SM.mia); }
    else { label = '1ST PRIZE'; sparkAt(ribbon, t, b1 + 0.1); place(mia, ROW[3].x - 1.2, ROW[3].z + 1.0, 0.5); P(mia, t, [[b1, 'surprised'], [b1 + 0.4, 'excited']], gesture('cheer', t, b1 + 0.3, D(14)), 5);
      camLerp(t, b1, S1(14) + 0.3, V(ROW[3].x + 0.9, 1.7, ROW[3].z + 5.6), V(ROW[3].x + 0.7, 1.6, ROW[3].z + 4.8), V(ROW[3].x - 0.4, 1.3, ROW[3].z), V(ROW[3].x - 0.4, 1.3, ROW[3].z), 0.02); day.focus(5, 0.001); items(mia, SM.mia); } });
  // 15. Mia hugged me. Then she told me her secret herself: "It was you. I like you."
  shot(S0(15), (t) => { contest(t); ribbon.visible = true; ribbon.position.copy(SM.mia.localToWorld(V(0, 1.3, 0.46))); const b1 = MID(15, 0.35);
    place(mia, ROW[3].x - 1.6, ROW[3].z + 3.2, Math.PI / 2 - 0.1); place(hero, ROW[3].x - 0.15, ROW[3].z + 3.2, -Math.PI / 2 + 0.1);
    P(mia, t, [[S0(15), 'happy'], [b1, 'embarrassed'], [BEATS.like, 'happy']], gesture(t < b1 ? 'armsOut' : 'coverMouth', t, t < b1 ? S0(15) : b1, t < b1 ? b1 - S0(15) : 1.2), 5, { talk: t > b1 ? 0.5 : 0, blush: t > b1 ? 1 : 0 });
    P(hero, t, [[S0(15), 'surprised'], [BEATS.like, 'shock'], [BEATS.like + 0.6, 'embarrassed']], null, 1, { blush: t > BEATS.like ? 1 : 0 });
    bubble(mia, 'I LIKE YOU', t, BEATS.like - 0.15); headSpark(hero, t, BEATS.like + 0.2); label = t < b1 ? 'SHE HUGGED ME' : null;
    camLerp(t, S0(15), S1(15) + 0.3, V(ROW[3].x - 0.9, 1.6, ROW[3].z + 9.4), V(ROW[3].x - 0.9, 1.5, ROW[3].z + 8.4), V(ROW[3].x - 0.9, 1.2, ROW[3].z + 3.2), V(ROW[3].x - 0.9, 1.2, ROW[3].z + 3.2), 0.02); day.focus(6.2, 0.0012); items(mia, hero); });
  // 16-17. that night, for the first time ever, one of my snowmen talked... it said one word: "Finally."
  shot(S0(16), (t) => { place(hero, HX + 0.9, 2, 0.3); putSM(SM.hero, HX - 1.0, 2.4, 0.4); P(hero, t, [[S0(16), 'neutral'], [MID(16, 0.6), 'shock']], gesture('flinch', t, MID(16, 0.6), 1.2), 1);
    SM.hero.userData.talk(t, seg(t, MID(16, 0.6), MID(16, 0.7)) * 0.4); label = 'FIRST TIME EVER'; smClose(SM.hero, t, S0(16), S1(16) + 0.3, 4.2, 3.0, 0.15); items(SM.hero); });
  shot(S0(17), (t) => { place(hero, HX + 0.9, 2, 0.3); putSM(SM.hero, HX - 1.0, 2.4, 0.4); yell(SM.hero, 'FINALLY.', t, BEATS.finally - 0.1);
    P(hero, t, [[S0(17), 'surprised'], [BEATS.finally + 0.2, 'embarrassed'], [BEATS.finally + 0.9, 'laugh']], gesture('facepalm', t, BEATS.finally + 0.2, 1.4), 1, { blush: 1 });
    camLerp(t, S0(17), S1(17) + 0.3, V(HX + 1.6, 1.6, 6.8), V(HX + 1.4, 1.6, 6.0), V(HX + 0.1, 1.3, 2.2), V(HX + 0.1, 1.3, 2.2), 0.02); day.focus(4.4, 0.001); items(hero, SM.hero); });
  // 18. but that wasn't the strangest rule in this town
  shot(S0(18), (t) => { place(hero, HX + 0.4, -6, 0.2); P(hero, t, [[S0(18), 'suspicious'], [MID(18, 0.6), 'nervous']], gesture('lookAround', t, S0(18), D(18)), 1); label = 'NOT THE STRANGEST RULE';
    close(hero, t, S0(18), S1(18) + 0.3, 3.2, 2.5, -0.3, 0.1); items(hero); });
  shot(S0(19), (t) => hook(t, S0(19), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(day.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); Object.values(SM).forEach((s) => (s.visible = false)); ribbon.visible = false; clip.visible = false;
    curItems = []; sparks = []; bubbles = []; label = null; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      reset(); SH[i][1](t); reset(); SH[i][1](t);
      R.toneMappingExposure = day.expo; town.update(t);
      const c = day.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); day.aim(c.position.clone().addScaledVector(dir, 6));
      day.render();
    },
    captions: (ctx, t) => {
      ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let k = 0; k < 70; k++) { const x = ((k * 137.5) % 100) / 100 * W + Math.sin(t * 0.9 + k) * W * 0.02, y = (((k * 61.8) % 100) / 100 * H + t * H * (0.05 + (k % 5) * 0.012)) % H, r = W * (0.003 + (k % 3) * 0.0022); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.restore();
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [c, txt, t0, kind] of bubbles) { const q = proj(c, c.head ? 0.75 : 0.55); if (!q) continue; const s = backOut(clamp((t - t0) / 0.3)); if (s <= 0.01) continue; const shake = kind === 'loud' ? Math.sin(t * 40) * W * 0.004 : 0;
        const fs = W * (txt.length > 18 ? 0.04 : 0.048); ctx.font = `900 ${fs}px Nunito`; const ww = ctx.measureText(txt).width / 2 + W * 0.05; ctx.save(); ctx.translate(Math.max(ww, Math.min(W - ww, q[0] + shake)), Math.max(H * 0.21, Math.min(q[1], H * 0.5))); ctx.scale(s, s); ctx.font = `900 ${fs}px Nunito`;
        const bg = kind === 'loud' ? '#FFB547' : '#ffffff', fg = '#0E1630';
        const w = ctx.measureText(txt).width + W * 0.07, h = W * 0.1; ctx.fillStyle = bg; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, h / 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-W * 0.02, -W * 0.004); ctx.lineTo(0, W * 0.03); ctx.lineTo(W * 0.02, -W * 0.004); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(-W * 0.018, -W * 0.014, W * 0.036, W * 0.012);
        ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, -h / 2 + h * 0.04); ctx.restore(); }
      if (label) { const y = H * 0.12; ctx.save(); ctx.font = `900 ${W * 0.062}px Nunito`; const w = ctx.measureText(label).width + W * 0.1, h = W * 0.12; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, W / 2, y + h * 0.04); ctx.restore(); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['snowman', 'secret', 'except', 'leo', 'light', 'music', 'contest', 'word', 'boring', 'mia', 'school', 'derek', 'built', 'hers', 'snowflakes', 'laughed', 'nothing', 'silence', 'prize', 'you', 'talked', 'finally', 'strangest'] });
      if (t > S1(19) - 0.2) drawLogo(ctx, W * 0.5, H * 0.22, W * 0.16 * backOut(clamp((t - S1(19) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: day.camera, capY: 0.62 }),
  };
}
