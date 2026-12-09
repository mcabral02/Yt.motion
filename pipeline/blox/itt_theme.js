// In This Town ep.34 "everyone has a theme song that plays when they walk into a room... except me" (Premise rule: everyone has it, the
// narrator is the one exception; stakes between people: Brad the bully, Mia the crush, a teacher who marks him absent; the school-dance
// blackout where Brad steals the prize money and hears everyone coming, except the silent hero; twist: his song only plays with Mia).
// Complete one-part story. Kit v7 (template: itt_future.js).
import { THREE, tex, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, mat, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './theme_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments shared with sound.py (same formulas there)
export const BEATS = { out: MID(9, 0.55), grab1: MID(11, 0.55), grab: MID(16, 0.6), on: MID(17, 0.15), music: MID(18, 0.6), duet: MID(20, 0.35), tuba: S0(22) + 0.2 };
const COL = { mia: '#ff6fae', brad: '#e63946', coach: '#FFB547', gpa: '#b5793d', leo: '#4f8fff', k1: '#7bc043', k2: '#b98cff', hero: '#4FD6E8' };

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

  // ---------- dance gym (x=0) in IN (lights on) and DK (blackout) ----------
  const gym = (sc, x0, dark) => {
    room(sc, { w: 14, d: 12, wall: '#c9b79c', floor: '#b07a45', night: dark }).group.position.x = x0;
    sc.add(at(rbox(7, 0.6, 2.4, '#5a3a5a', 0.04), x0, 0.3, -4.7)); sc.add(at(rbox(7.2, 4.4, 0.1, '#7a1f3a', 0.02), x0, 2.8, -5.85)); // stage + curtain
    { const s = sign('SCHOOL DANCE', '#0E1630', '#FFB547', 5, 0.9, 0.6); s.position.set(x0, 4.4, -5.75); sc.add(s); }
    logoOn(sc, x0 + 5.2, 3.2, -5.86, 1.0);
    for (let i = 0; i < 13; i++) sc.add(at(ball(0.09, ['#ff6fae', '#FFB547', '#4FD6E8', '#7bc043'][i % 4], { emissive: ['#ff6fae', '#FFB547', '#4FD6E8', '#7bc043'][i % 4], ei: dark ? 0.4 : 1.2, cast: false }), x0 - 6 + i, 4.9 - 0.25 * Math.sin(i / 12 * Math.PI), -5.6));
    sc.add(at(ball(0.45, '#d9dce4', { metal: 0.9, rough: 0.2 }), x0, 4.4, -1.0)); sc.add(at(cyl(0.02, 0.02, 0.8, '#3a3d44'), x0, 4.95, -1.0));
    sc.add(at(rbox(1.8, 1.0, 0.8, '#f4f1ea', 0.04), x0 + 4.4, 0.5, -3.4)); { const s = sign('DANCE CONTEST PRIZE', '#e63946', '#ffffff', 1.7, 0.35, 0.55); s.position.set(x0 + 4.4, 0.7, -2.98); sc.add(s); }
    for (const s of [-1, 1]) sc.add(at(rbox(0.9, 0.5, 0.05, '#2f9a4f', 0.02, { emissive: '#3fd06a', ei: dark ? 1.4 : 0.3, cast: false }), x0 + s * 6.9, 4.2, 1.5));
  };
  gym(IS, 0, false); gym(KS, 0, true); light(IS, 0, 1, '#fff2dc', 14); light(IS, -3, -3, '#ffd6f0', 6); light(IS, 3, -3, '#d6f6ff', 6);
  light(KS, -3, -1, '#6a5aff', 9, 3.5); light(KS, 3, 0, '#3a6aff', 7, 3.5);
  const box = new THREE.Group(); box.add(rbox(0.6, 0.36, 0.4, '#2f6b4f', 0.04)); { const s = sign('$500', '#2f6b4f', '#ffe9a0', 0.5, 0.22, 0.7); s.position.set(0, 0, 0.205); box.add(s); }
  // ---------- coach's gym (x=-40) ----------
  room(IS, { w: 14, d: 12, wall: '#d6d0c4', floor: '#c0884f' }).group.position.x = -40; light(IS, -40);
  IS.add(at(rbox(1.8, 1.2, 0.06, '#f4f4f4', 0.02), -40, 3.6, -5.86)); IS.add(at(cyl(0.45, 0.45, 0.06, '#e85d2a'), -40, 2.9, -5.4)); IS.add(at(rbox(0.06, 0.06, 0.5, '#e85d2a', 0.02), -40, 2.95, -5.65));
  { const s = sign('GO TIGERS', '#e85d2a', '#ffffff', 3.4, 0.6, 0.6); s.position.set(-44.5, 3.8, -5.85); IS.add(s); } logoOn(IS, -35.4, 3.6, -5.86, 1.0);
  for (let i = 0; i < 3; i++) IS.add(at(rbox(12, 0.4, 0.9, '#8a6a4a', 0.04), -40, 0.2 + i * 0.4, -4.8 + i * 0.0 - i * 0.0)); // bleacher steps
  const drums = new THREE.Group(); for (const [x, r] of [[-0.6, 0.35], [0.6, 0.3], [0, 0.45]]) drums.add(at(cyl(r, r, 0.4, '#e63946'), x, 0.6, x === 0 ? 0.3 : 0)); drums.add(at(cyl(0.38, 0.38, 0.02, '#ffcc33', { metal: 0.7 }), 1.1, 1.3, -0.2)); drums.add(at(cyl(0.02, 0.02, 1.2, '#c9ccd4'), 1.1, 0.7, -0.2)); drums.position.set(-37, 0, -3.2); IS.add(drums);
  // ---------- hallway (x=-80) ----------
  room(IS, { w: 16, d: 7, wall: '#d8d2c2', floor: '#8a9096' }).group.position.x = -80; light(IS, -84, 1, '#fff2dc', 10); light(IS, -76, 1, '#fff2dc', 10);
  for (let i = -7; i <= 7; i++) { IS.add(at(rbox(0.95, 2.5, 0.5, ['#3f6fb5', '#2f8f9a'][(i + 8) % 2], 0.03), -80 + i, 1.25, -3.15)); IS.add(at(rbox(0.3, 0.04, 0.02, '#1d1b1f', 0.01, { cast: false }), -80 + i, 2.2, -2.89)); IS.add(at(rbox(0.06, 0.2, 0.04, '#c9ccd4', 0.01, { metal: 0.6, cast: false }), -80 + i + 0.3, 1.3, -2.88)); }
  logoOn(IS, -80, 3.6, -3.4, 0.9); { const s = sign('DANCE FRIDAY!', '#ff6fae', '#ffffff', 2.4, 0.6, 0.6); s.position.set(-84.5, 3.4, -3.38); IS.add(s); }
  // ---------- classroom (x=-120) ----------
  room(IS, { w: 12, d: 10, window: 'left', wall: '#d6e4c9', floor: '#a7713f' }).group.position.x = -120; light(IS, -120);
  IS.add(at(rbox(5, 2.2, 0.08, '#2f4f3a', 0.02), -120, 2.6, -4.86)); { const s = sign('ROLL CALL', '#2f4f3a', '#ffffff', 2.6, 0.7, 0.6); s.position.set(-120, 2.9, -4.8); IS.add(s); } logoOn(IS, -116.4, 3.4, -4.86, 0.8);
  const DESK = [[-121.6, -1.0], [-118.4, -1.0], [-121.6, -3.4], [-118.4, -3.4]];
  for (const [x, z] of DESK) { IS.add(at(rbox(1.2, 0.08, 0.8, '#b9793d', 0.02), x, 0.95, z)); for (const s of [-1, 1]) IS.add(at(rbox(0.06, 0.92, 0.7, '#5a5f6a', 0.02), x + s * 0.55, 0.46, z)); }
  const clip = new THREE.Group(); clip.add(rbox(0.45, 0.6, 0.04, '#8a5a33', 0.02)); { const s = sign('ABSENT', '#f4f1ea', '#e63946', 0.38, 0.2, 0.6); s.position.z = 0.03; clip.add(s); }
  IS.add(clip); IS.add(box);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#2f8f9a', top: 'hoodie', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const mia = makeChar({ name: 'mia', height: 0.85, skin: PAL.skins[4], hair: '#1d1b1f', hair2: '#33241a', style: 'blkLong', shirt: '#ff6fae', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#26262c' });
  const brad = makeChar({ name: 'brad', height: 0.95, skin: PAL.skins[0], hair: '#2b1d14', style: 'blkBuzz', shirt: '#26262c', top: 'jacket', inner: '#e63946', face: 'blkSharp', pants: '#3a3d44' });
  const leo = makeChar({ name: 'leo', height: 0.85, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSpikes', shirt: '#2f6fe0', top: 'jacket', inner: '#f4f1ea', face: 'blkSmug', pants: '#26262c' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c' });
  const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[3], hair: '#b5451d', style: 'blkBob', shirt: '#9b5de5', face: 'blkWide', lash: true, pants: '#3a3d44' });
  const coach = makeChar({ name: 'coach', skin: PAL.skins[2], hair: '#3a2a1a', style: 'blkBuzz', shirt: '#e85d2a', top: 'tee', face: 'blkSharp', stubble: true, pants: '#26262c', hat: 'cap', hatColor: '#e85d2a' });
  const gpa = makeChar({ name: 'gpa', skin: PAL.skins[2], hair: '#e8e4da', style: 'blkBuzz', shirt: '#7a5232', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', moustache: true, glasses: true, pants: '#3a3d44', hat: 'bucket', hatColor: '#5a4632' });
  const tea = makeChar({ name: 'tea', skin: PAL.skins[3], hair: '#6b4a2f', style: 'blkBob', shirt: '#3d5a80', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, lash: true, pants: '#3a3d44' });
  const KIDS = [leo, K1, K2];
  const ALL = [hero, mia, brad, leo, K1, K2, coach, gpa, tea];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = IN, curItems = [], sparks = [], label = null, card = null, notes = [], flashA = 0, allow = [];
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
  const inHand = (c, obj, dx = -0.62, dy = 0.9, dz = 0.5, tilt = 0) => { const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(tilt, c.root.rotation.y, 0); };
  const boxIn = (c, stg) => { if (box.parent !== stg.scene) stg.scene.add(box); inHand(c, box, 0, 1.05, 0.75); };
  // theme song: floating notes over a character + the "now playing" card
  const song = (c, t0, sc = 1) => notes.push([c, COL[c.name], t0, sc]);
  const np = (who, title, t0, col) => { card = [who, title, t0, col]; };
  // walk along x (yaw +-PI/2), feet never slide
  const walkX = (c, t, a, x0, x1, z, dur, e, g, seed = 1) => { const k = clamp((t - a) / dur), d = Math.abs(x1 - x0) * k; place(c, lerp(x0, x1, k), z, x1 > x0 ? Math.PI / 2 : -Math.PI / 2); c.pose({ t, gait: k < 1 ? 1 : 0, dist: d, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : {}) }); };

  const HX = -80;
  // 0 + 23 (loop): Mia walks down the hallway with her pop song, kids smile at her
  const hall = (t, a, b, lbl) => { walkX(mia, t, a, HX - 4.5, HX + 0.5, 0.2, b - a, [[0, 'smile']], null, 2);
    place(K1, HX - 1.5, -2.2, 0.4); P(K1, t, [[a, 'neutral'], [a + 0.8, 'smile']], gesture('wave', t, a + 0.9, 1.2), 3); place(K2, HX + 2.5, -2.2, -0.5); P(K2, t, [[a, 'neutral'], [a + 1.2, 'happy']], null, 4);
    const mx = mia.root.position.x; shoot(IN, V(mx + 1.2, 1.6, 6.8), V(mx + 0.4, 1.35, -0.3), t, 0.02); IN.focus(7, 0.0006); song(mia, a + 0.2); np('MIA', 'Happy Little Pop Song', a + 0.4, COL.mia); label = lbl; items(mia, K1, K2); };
  shot(0, IN, (t) => hall(t, 0, S1(0) + 0.3, 'EVERYONE HAS A THEME SONG'));
  // 1. everybody has one. everybody except me. (hallway line-up: notes over everyone but the hero)
  shot(S0(1), IN, (t) => { [leo, K1, K2, mia].forEach((c, i) => { place(c, HX - 6 + i * 3, -0.6 + (i % 2) * 0.5, 0.15 - 0.1 * i); P(c, t, [[0, 'smile']], null, i + 3); song(c, S0(1) + 0.15 * i, 0.8); });
    place(hero, HX + 6, -0.3, -0.3); P(hero, t, [[S0(1), 'neutral'], [MID(1, 0.5), 'sad']], gesture('shrug', t, MID(1, 0.55), D(1)), 1);
    camLerp(IN, t, S0(1), S1(1) + 0.3, V(HX - 3, 1.7, 8.5), V(HX + 3.5, 1.6, 7.5), V(HX - 2, 1.25, -0.5), V(HX + 5, 1.25, -0.5), 0.02); IN.focus(6, 0.0005); label = t > MID(1, 0.45) ? 'EXCEPT ME' : 'EVERYBODY HAS ONE'; items(hero, mia, ...KIDS); });
  // 2. coach: drum solo into the gym
  shot(S0(2), IN, (t) => { walkX(coach, t, S0(2) - 0.4, -45, -41.5, 0, 1.8, [[0, 'determined'], [S0(2) + 1.5, 'proud']], gesture('cheer', t, S0(2) + 1.5, D(2)), 5);
    camLerp(IN, t, S0(2), S1(2) + 0.3, V(-38.8, 1.6, 6.5), V(-39.4, 1.7, 5.6), V(-42.6, 1.6, 0), V(-41.8, 1.75, 0), 0.03); IN.focus(4.5, 0.0006); song(coach, S0(2), 1.2); np('COACH', 'Epic Drum Solo', S0(2) + 0.1, COL.coach); label = 'DRUM SOLO'; items(coach); });
  // 3. grandpa: a tuba, you always hear him coming (street)
  shot(S0(3), DY, (t) => { const w = (t - S0(3)) * 1.0, z = -30 + w; place(gpa, 1.9, z, 0, 0.2); gpa.pose({ t, gait: 1, dist: w, blink: autoBlink(t, 6), ...exprAt(t, [[0, 'smile']]) });
    place(K2, 3.0, -34.5, 0.2, 0.2); P(K2, t, [[S0(3), 'neutral'], [MID(3, 0.4), 'surprised']], gesture('lookAround', t, MID(3, 0.35), 1.2), 4);
    camLerp(DY, t, S0(3), S1(3) + 0.3, V(0.6, 1.7, z + 6.0), V(0.4, 1.7, z + 5.2), V(1.9, 1.4, z), V(1.9, 1.45, z), 0.02); DY.focus(5, 0.0006); song(gpa, S0(3), 1.3); np('GRANDPA', 'Tuba Oompah', S0(3) + 0.1, COL.gpa); label = 'YOU HEAR HIM COMING'; items(gpa, K2); });
  // 4. Brad: heavy metal, the hallway clears out (kids flatten against the lockers)
  shot(S0(4), IN, (t) => { walkX(brad, t, S0(4) - 0.3, HX - 4, HX + 1.2, 0.4, D(4) + 0.3, [[0, 'smug']], null, 7);
    [[leo, HX - 1.2], [K1, HX + 1.5], [K2, HX + 3.6]].forEach(([c, x], i) => { const back = seg(t, S0(4) + 0.4 + 0.3 * i, S0(4) + 0.9 + 0.3 * i); place(c, x, lerp(-0.6, -2.3, back), 0.2); P(c, t, [[0, 'neutral'], [S0(4) + 0.4 + 0.3 * i, 'scared']], gesture('flinch', t, S0(4) + 0.4 + 0.3 * i, D(4)), i + 3); });
    const bx = brad.root.position.x; shoot(IN, V(bx + 3.2, 1.2, 5.6), V(bx + 0.4, 1.5, -0.6), t, 0.03); IN.focus(4.6, 0.0006); song(brad, S0(4), 1.2); np('BRAD', 'Heavy Metal', S0(4) + 0.1, COL.brad); label = 'THE HALLWAY CLEARS'; items(brad, ...KIDS); });
  // 5. Mia: a happy little pop song that makes everyone smile ... (cut to the hero, blushing)
  shot(S0(5), IN, (t) => { const cut = MID(5, 0.62);
    if (t < cut) { place(mia, HX - 1, 0, 0.3); P(mia, t, [[S0(5), 'smile'], [MID(5, 0.3), 'happy']], gesture('wave', t, MID(5, 0.2), 1.4), 2); place(K1, HX + 1.8, -1.6, -0.3); P(K1, t, [[0, 'smile']], null, 3); close(IN, mia, t, S0(5), cut, 3.4, 2.9, 0.25, 0.1); song(mia, S0(5), 1); np('MIA', 'Happy Little Pop Song', S0(5) + 0.1, COL.mia); label = 'MIA'; items(mia, K1); }
    else { place(hero, HX + 3, 0, -0.4); P(hero, t, [[cut, 'smile'], [cut + 0.4, 'embarrassed']], null, 1); close(IN, hero, t, cut, S1(5) + 0.3, 2.7, 2.3, 0.2, 0.1); label = 'THE GIRL I LIKE'; items(hero); } });
  // 6. me? I walk into a room and... nothing. total silence. (classroom: nobody looks up)
  const CX = -120;
  const seated = (t, e) => { [[leo, 0], [K1, 1], [K2, 2], [mia, 3]].forEach(([c, i]) => { const [x, z] = DESK[i]; place(c, x, z - 0.55, Math.PI * 0 + (i % 2 ? -0.5 : 0.5)); P(c, t, e(i), null, i + 3, { sit: 1, talk: Math.sin(t * 3 + i) > 0.3 ? 0.6 : 0 }); }); };
  shot(S0(6), IN, (t) => { seated(t, () => [[0, 'smile']]); walkX(hero, t, S0(6) - 0.3, CX - 5.2, CX - 2.6, 1.4, 2.2, [[0, 'neutral'], [MID(6, 0.6), 'sad']], null, 1);
    camLerp(IN, t, S0(6), S1(6) + 0.3, V(CX - 1.2, 1.5, 7.5), V(CX - 1.6, 1.5, 7.0), V(CX - 3.5, 1.2, 0.4), V(CX - 2.8, 1.2, 0.4), 0.02); IN.focus(5, 0.0006); np('YOU', '...nothing', MID(6, 0.35), '#8a90a0'); label = t > MID(6, 0.55) ? 'TOTAL SILENCE' : null; items(hero, leo, K1, K2, mia); });
  // 7. nobody even notices I'm there (he waves, nobody looks)
  shot(S0(7), IN, (t) => { seated(t, () => [[0, 'smile']]); place(hero, CX + 0.2, 0.4, -0.3); P(hero, t, [[S0(7), 'neutral'], [MID(7, 0.6), 'sad']], gesture('wave', t, S0(7) + 0.1, D(7) * 0.6), 1);
    camLerp(IN, t, S0(7), S1(7) + 0.3, V(CX + 3.4, 2.2, 5.4), V(CX + 3.0, 2.0, 5.0), V(CX - 0.5, 1.0, -0.8), V(CX - 0.3, 1.0, -0.8), 0.02); IN.focus(5.5, 0.0005); label = 'HELLO?'; items(hero, leo, K1, K2, mia); });
  // 8. my teacher has marked me absent for three years in a row
  shot(S0(8), IN, (t) => { place(tea, CX + 1.6, -3.2, -0.2); P(tea, t, [[S0(8), 'neutral'], [MID(8, 0.6), 'suspicious']], [gesture('hold', t, S0(8) - 0.3, D(8) + 1), gesture('shakeNo', t, MID(8, 0.55), 1)], 8); inHand(tea, clip, -0.55, 1.15, 0.6, -0.4);
    close(IN, tea, t, S0(8), S1(8) + 0.3, 3.4, 2.9, -0.3, 0.1); label = 'ABSENT. 3 YEARS IN A ROW'; items(tea); });
  // 9. the night of the school dance, all the lights went out
  const dancers = (t, dark) => { [[leo, -3.2, 0.6], [K1, 0.2, 1.4], [K2, 3.0, 0.4], [mia, -1.0, -1.6], [brad, 2.6, -2.0]].forEach(([c, x, z], i) => { place(c, x, z, 0.3 - 0.15 * i); P(c, t, [[0, dark ? 'scared' : 'happy']], dark ? gesture('lookAround', t, S0(9), 3) : gesture(['jump', 'cheer', 'clap', 'jump', 'proud'][i], t, Math.floor((t - i * 0.2) / 0.8) * 0.8 + i * 0.2, 0.5), i + 3); }); };
  shot(S0(9), IN, (t) => { dancers(t, false); camLerp(IN, t, S0(9), S1(9) + 0.3, V(0.5, 2.4, 8.4), V(0.2, 2.2, 7.4), V(0, 1.2, -1), V(0, 1.2, -1), 0.03); IN.focus(8, 0.0004); label = 'SCHOOL DANCE'; items(leo, K1, K2, mia, brad); });
  shot(BEATS.out, DK, (t) => { dancers(t, true); camLerp(DK, t, BEATS.out, S1(9) + 0.3, V(0.2, 2.2, 7.4), V(0.1, 2.1, 7.0), V(0, 1.2, -1), V(0, 1.2, -1), 0.04); DK.focus(8, 0.0004); flashA = 0.6 * (1 - seg(t, BEATS.out, BEATS.out + 0.3)); label = 'BLACKOUT'; items(leo, K1, K2, mia, brad); });
  // 10. in the dark, heavy metal sneaking toward the stage (Brad sneaks to the prize table)
  shot(S0(10), DK, (t) => { walkX(brad, t, S0(10), 0.0, 3.0, -2.2, D(10) + 0.3, [[0, 'smug']], gesture('sneak', t, S0(10) - 0.2, D(10) + 1), 7); if (box.parent !== KS) KS.add(box); box.visible = true; box.position.set(4.4, 1.19, -3.4); box.rotation.set(0, 0, 0);
    camLerp(DK, t, S0(10), S1(10) + 0.3, V(-1.6, 1.4, 5.2), V(-0.6, 1.4, 4.8), V(1.0, 1.3, -2.2), V(2.6, 1.3, -2.4), 0.03); DK.focus(5, 0.0006); song(brad, S0(10), 1); np('BRAD', 'Heavy Metal', S0(10) + 0.1, COL.brad); label = 'IN THE DARK'; items(brad); });
  // 11. Brad was stealing the prize money for the dance contest
  shot(S0(11), DK, (t) => { place(brad, 3.2, -2.3, Math.PI / 2 - 0.5); const g = BEATS.grab1; P(brad, t, [[S0(11), 'smug'], [g, 'excited']], gesture('hold', t, g - 0.3, D(11) + 1), 7);
    if (t < g) { if (box.parent !== KS) KS.add(box); box.visible = true; box.position.set(4.4, 1.19, -3.4); box.rotation.set(0, 0, 0); } else boxIn(brad, DK); sparkAt(box, t, g);
    close(DK, brad, t, S0(11), S1(11) + 0.3, 3.4, 2.8, 0.5, 0.15); song(brad, S0(11), 1); label = 'THE PRIZE MONEY'; items(brad); });
  // 12. everybody could hear exactly where he was, but nobody could catch him
  shot(S0(12), DK, (t) => { [[leo, -3, 1.4], [K1, -0.4, 2.2], [K2, 2.4, 1.6]].forEach(([c, x, z], i) => { place(c, x + 0.6 * Math.sin(t * 1.3 + i), z, -0.6 + 0.6 * i + 0.5 * Math.sin(t * 0.9 + i)); P(c, t, [[0, 'worried']], gesture(i % 2 ? 'panic' : 'lookAround', t, S0(12), D(12) + 0.5), i + 3); song(c, S0(12) + 0.2 * i, 0.7); });
    walkX(brad, t, S0(12), 1.5, -2.5, -3.0, D(12) + 0.3, [[0, 'smug']], gesture('sneak', t, S0(12) - 0.2, D(12) + 1), 7); boxIn(brad, DK); song(brad, S0(12), 1);
    camLerp(DK, t, S0(12), S1(12) + 0.3, V(0.5, 3.0, 8.6), V(0.0, 2.8, 8.0), V(0, 1.0, -0.6), V(-0.4, 1.0, -0.8), 0.02); DK.focus(8, 0.0004); label = 'NOBODY COULD CATCH HIM'; items(brad, ...KIDS); });
  // 13. because he could hear every single one of us coming (Brad close, hand to his ear)
  shot(S0(13), DK, (t) => { place(brad, -2.2, -2.6, 0.5); P(brad, t, [[S0(13), 'suspicious'], [MID(13, 0.6), 'smug']], [gesture('think', t, S0(13), D(13) + 0.5), gesture('hold', t, S0(13) - 0.5, D(13) + 1)], 7); boxIn(brad, DK);
    close(DK, brad, t, S0(13), S1(13) + 0.3, 2.9, 2.5, 0.35, 0.1); song(brad, S0(13), 0.9); label = 'HE HEARS US COMING'; items(brad); });
  // 14. everyone, except me (hero in the dark, no notes)
  shot(S0(14), DK, (t) => { place(hero, -1.2, 2.2, 0.3); P(hero, t, [[S0(14), 'worried'], [MID(14, 0.5), 'determined']], gesture('nodYes', t, MID(14, 0.55), 1), 1);
    close(DK, hero, t, S0(14), S1(14) + 0.3, 2.6, 2.2, 0.25, 0.1); label = 'EXCEPT ME'; items(hero); });
  // 15. so I tiptoed across the dark gym, without a single sound
  shot(S0(15), DK, (t) => { walkX(hero, t, S0(15) - 0.2, -4.5, -0.3, -0.6, D(15) + 0.5, [[0, 'determined']], gesture('sneak', t, S0(15) - 0.4, D(15) + 1), 1);
    const hx = hero.root.position.x; shoot(DK, V(hx + 0.6, 1.2, 5.0), V(hx + 0.2, 1.2, -0.6), t, 0.02); DK.focus(4, 0.0006); label = 'NOT A SOUND'; items(hero); });
  // 16. Brad never heard me. I snatched the money right out of his hands.
  shot(S0(16), DK, (t) => { const g = BEATS.grab; place(brad, -0.6, -1.4, -Math.PI / 2 + 0.3); P(brad, t, [[S0(16), 'smug'], [g + 0.1, 'shock']], t < g ? gesture('hold', t, S0(16) - 0.5, g - S0(16) + 0.5) : gesture('flinch', t, g, 1.5), 7, { eyeX: -0.6 });
    walkX(hero, t, S0(16) - 0.2, 2.4, 0.9, -1.2, g - S0(16) + 0.1, [[S0(16), 'determined'], [g, 'happy']], t < g ? gesture('sneak', t, S0(16) - 0.4, g - S0(16) + 0.4) : gesture('hold', t, g, 2), 1);
    if (t < g) boxIn(brad, DK); else boxIn(hero, DK); sparkAt(box, t, g); allow = [['hero', 'brad']];
    camLerp(DK, t, S0(16), S1(16) + 0.3, V(0.4, 1.5, 6.0), V(0.3, 1.5, 5.4), V(0.2, 1.2, -1.3), V(0.2, 1.2, -1.3), 0.03); DK.focus(4.6, 0.0006); song(brad, S0(16), 0.9); label = t > g ? 'SNATCHED!' : 'HE NEVER HEARD ME'; items(hero, brad); });
  // 17. lights back on, the whole gym staring at me
  shot(S0(17), IN, (t) => { flashA = 0.7 * (1 - seg(t, BEATS.on, BEATS.on + 0.35)); place(hero, 0, 0.6, 0); P(hero, t, [[0, 'surprised']], gesture('hold', t, S0(17) - 0.5, D(17) + 1), 1); boxIn(hero, IN);
    place(brad, 1.8, -2.0, -0.4); P(brad, t, [[0, 'shock']], null, 7); [[leo, -3.2, -1.2], [K1, -2.4, 2.4], [K2, 3.4, 1.6], [mia, -0.8, -2.6]].forEach(([c, x, z], i) => { place(c, x, z, Math.atan2(-x, 0.6 - z)); P(c, t, [[0, 'shock']], null, i + 3); });
    camLerp(IN, t, S0(17), S1(17) + 0.3, V(0, 4.2, 8.2), V(0, 3.4, 6.6), V(0, 0.8, 0), V(0, 1.0, 0.4), 0.02); IN.focus(6.5, 0.0004); label = 'LIGHTS ON'; items(hero, brad, leo, K1, K2, mia); });
  // 18. and for the very first time, music started playing (hero close-up)
  shot(S0(18), IN, (t) => { place(hero, 0, 0.6, 0.3); P(hero, t, [[S0(18), 'confused'], [BEATS.music, 'surprised']], gesture('lookAround', t, BEATS.music, 1.2), 1); boxIn(hero, IN);
    close(IN, hero, t, S0(18), S1(18) + 0.3, 2.8, 2.3, 0.2, 0.1); if (t > BEATS.music) song(mia, BEATS.music, 0.8); label = t > BEATS.music ? 'MUSIC?!' : 'FOR THE FIRST TIME'; items(hero); notes = notes.map((n) => (n[0] === mia ? [hero, n[1], n[2], n[3]] : n)); });
  // 19. it wasn't my song. it was Mia's, and she was walking right toward me.
  shot(S0(19), IN, (t) => { place(hero, 1.2, 0.4, -Math.PI / 2 + 0.2); P(hero, t, [[0, 'surprised'], [MID(19, 0.6), 'embarrassed']], null, 1);
    walkX(mia, t, S0(19), -3.6, -0.4, 0.4, D(19), [[0, 'smile']], null, 2); song(mia, S0(19), 1); np('MIA', 'Happy Little Pop Song', S0(19) + 0.2, COL.mia);
    camLerp(IN, t, S0(19), S1(19) + 0.3, V(-1.2, 1.6, 9.5), V(-0.2, 1.6, 8.5), V(-1.2, 1.2, 0.4), V(0.4, 1.2, 0.4), 0.02); IN.focus(4.6, 0.0006); label = "MIA'S SONG"; items(hero, mia); });
  // 20. then a second melody joined hers, and they played together
  shot(S0(20), IN, (t) => { place(hero, 0.9, 0.4, -Math.PI / 2 + 0.15); place(mia, -0.6, 0.4, Math.PI / 2 - 0.15); P(hero, t, [[S0(20), 'embarrassed'], [BEATS.duet, 'happy']], null, 1); P(mia, t, [[0, 'smile'], [BEATS.duet, 'laugh']], null, 2);
    song(mia, S0(20) - 0.5, 1); if (t > BEATS.duet) song(hero, BEATS.duet, 1); np(t > BEATS.duet ? 'MIA + YOU' : 'MIA', t > BEATS.duet ? 'Duet' : 'Happy Little Pop Song', t > BEATS.duet ? BEATS.duet : S0(20), t > BEATS.duet ? COL.hero : COL.mia);
    camLerp(IN, t, S0(20), S1(20) + 0.3, V(0.15, 1.5, 6.0), V(0.15, 1.45, 5.3), V(0.15, 1.2, 0.4), V(0.15, 1.2, 0.4), 0.02); IN.focus(5.5, 0.0008); label = t > BEATS.duet ? 'A SECOND MELODY' : null; items(hero, mia); });
  // 21. turns out, my theme song only plays when I'm with her
  shot(S0(21), IN, (t) => { place(hero, 0.9, 0.4, -Math.PI / 2 + 0.15); place(mia, -0.6, 0.4, Math.PI / 2 - 0.15); P(hero, t, [[0, 'happy']], gesture('proud', t, MID(21, 0.5), 1.2), 1); P(mia, t, [[0, 'smile']], null, 2); song(hero, S0(21) - 0.5, 1); song(mia, S0(21) - 0.3, 0.8);
    close(IN, hero, t, S0(21), S1(21) + 0.3, 2.8, 2.4, 0.9, 0.1); label = 'ONLY WITH HER'; items(hero, mia); });
  // 22. grandpa's tuba is still louder, though (he walks in, everyone covers their ears)
  shot(S0(22), IN, (t) => { walkX(gpa, t, S0(22) - 0.3, -5.0, -2.0, 1.6, 1.8, [[0, 'happy']], null, 6); song(gpa, BEATS.tuba, 2.0); np('GRANDPA', 'TUBA (LOUDER)', BEATS.tuba, COL.gpa);
    place(hero, 0.9, 0.4, -Math.PI / 2 + 0.6); place(mia, 2.6, -0.4, -Math.PI / 2 + 0.3); [hero, mia].forEach((c, i) => P(c, t, [[0, 'happy'], [BEATS.tuba + 0.3, 'shock']], gesture('holdHead', t, BEATS.tuba + 0.3, D(22)), i + 1));
    camLerp(IN, t, S0(22), S1(22) + 0.3, V(-1.0, 2.2, 12.5), V(-1.2, 2.0, 11.5), V(-1.0, 1.2, 0.4), V(-1.2, 1.2, 0.4), 0.03); IN.focus(5.5, 0.0005); label = 'STILL LOUDER'; items(gpa, hero, mia); });
  shot(S0(23), IN, (t) => hall(t, S0(23), DURATION, 'YOUR THEME SONG?'));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const PROPS = [box, clip];
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; });
    curItems = []; sparks = []; label = null; card = null; notes = []; flashA = 0; allow = []; };
  // a drawn music note (no font glyphs needed): head + stem + flag; dbl = two beamed notes
  const note = (ctx, x, y, s, col, dbl) => { ctx.fillStyle = col; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = s * 0.14;
    const one = (nx, ny) => { ctx.beginPath(); ctx.ellipse(nx, ny, s * 0.32, s * 0.24, -0.4, 0, 7); ctx.stroke(); ctx.fill(); ctx.fillRect(nx + s * 0.22, ny - s * 1.05, s * 0.12, s * 1.05); };
    one(x, y); if (dbl) { one(x + s * 0.7, y - s * 0.15); ctx.beginPath(); ctx.moveTo(x + s * 0.22, y - s * 1.05); ctx.lineTo(x + s * 1.04, y - s * 1.2); ctx.lineTo(x + s * 1.04, y - s * 0.98); ctx.lineTo(x + s * 0.22, y - s * 0.83); ctx.closePath(); ctx.stroke(); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(x + s * 0.34, y - s * 1.05); ctx.quadraticCurveTo(x + s * 0.8, y - s * 0.75, x + s * 0.62, y - s * 0.4); ctx.lineWidth = s * 0.14; ctx.strokeStyle = col; ctx.stroke(); } };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); }); [box, clip].forEach((o) => { if (o.parent !== stg.scene) stg.scene.add(o); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      R.toneMappingExposure = curStage.expo;
      if (curStage === DY) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      for (const [o, col, t0, sc] of notes) { if (t < t0) continue; const q = proj(o, 0.35); if (!q) continue; const fin = clamp((t - t0) / 0.3);
        for (let k = 0; k < 6; k++) { const p = ((t - t0) * 0.55 + k / 6) % 1, x = q[0] + Math.sin(k * 2.3 + t * 2.2) * W * 0.07 * (0.6 + p) * sc + (k % 2 ? 1 : -1) * W * 0.05 * p, y = q[1] - p * H * 0.12 * sc - W * 0.02;
          ctx.save(); ctx.globalAlpha = fin * Math.sin(Math.PI * p); ctx.translate(x, y); ctx.rotate(0.25 * Math.sin(t * 3 + k)); note(ctx, 0, 0, W * 0.035 * sc * (0.8 + 0.4 * Math.sin(k)), col, k % 3 === 0); ctx.restore(); } }
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      // "now playing" card (upper third): the channel logo spins as the record
      if (card && t >= card[2]) { const [who, title, t0, col] = card, k = backOut(clamp((t - t0) / 0.3)), x = W * 0.1, y = H * 0.165, w = W * 0.8, h = W * 0.2; ctx.save(); ctx.globalAlpha = clamp((t - t0) / 0.15); ctx.translate(W / 2, y); ctx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); ctx.translate(-W / 2, -y);
        ctx.fillStyle = 'rgba(14,22,48,0.9)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, W * 0.04); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = W * 0.007; ctx.stroke();
        ctx.save(); ctx.translate(x + h / 2, y + h / 2); ctx.rotate((t - t0) * 2.5); ctx.fillStyle = '#111216'; ctx.beginPath(); ctx.arc(0, 0, h * 0.4, 0, 7); ctx.fill(); drawLogo(ctx, 0, 0, h * 0.52); ctx.restore();
        ctx.textBaseline = 'middle'; ctx.fillStyle = '#9aa3b8'; ctx.font = `900 ${W * 0.032}px Nunito`; ctx.fillText('NOW PLAYING  ·  ' + who, x + h * 1.02, y + h * 0.32);
        let fs = W * 0.055; ctx.font = `900 ${fs}px Nunito`; const tw = ctx.measureText(title).width, mw = w - h * 1.15; if (tw > mw) { fs *= mw / tw; ctx.font = `900 ${fs}px Nunito`; } ctx.fillStyle = col; ctx.fillText(title, x + h * 1.02, y + h * 0.66);
        const bars = 10; for (let b = 0; b < bars; b++) { const bh = title.startsWith('...') ? 0.02 : 0.05 + 0.08 * Math.abs(Math.sin(t * 7 + b * 1.7)); ctx.fillStyle = col; ctx.fillRect(x + w - W * 0.16 + b * W * 0.013, y + h * 0.3 - bh * W * 0.5, W * 0.008, bh * W); } ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['theme', 'song', 'except', 'me', 'drum', 'tuba', 'metal', 'pop', 'nothing', 'silence', 'absent', 'dance', 'lights', 'out', 'prize', 'money', 'catch', 'coming', 'tiptoed', 'sound', 'snatched', 'staring', 'music', "mia's", 'melody', 'together', 'her', 'louder'] });
      if (t > S1(23) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(23) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62, allow }),
  };
}
