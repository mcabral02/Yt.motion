// In This Town ep.29 "when you get embarrassed, you turn invisible... except me" (Premise rule: everyone has it, the narrator is the
// exception; the school talent show where every act vanished, saved by the worst dance ever). Complete one-part story. Kit v7 (template: itt_soul.js).
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './poof_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const wordIn = (i, re, fb) => { const h = WORDS.filter((w) => re.test(w.w) && w.s >= S0(i) - 0.05 && w.s < S1(i)).map((w) => w.s); return h.length ? h : fb; };
// moments shared with sound.py (same formulas there)
export const BEATS = { trip: MID(0, 0.5), poof1: wordIn(1, /^poof/i, [MID(1, 0.3), MID(1, 0.9)]), mom: MID(2, 0.45), red: MID(3, 0.5), fall: MID(5, 0.4), sneeze: MID(6, 0.35), show: MID(8, 0.3), poof9: wordIn(9, /^poof/i, [MID(9, 0.75)])[0], guitar: MID(10, 0.1), mic: MID(10, 0.4), leave: MID(11, 0.3), list: MID(12, 0.6), dance: MID(14, 0.6), quiet: S0(16) + 0.1, laugh: MID(16, 0.4), cheer: MID(16, 0.75), back1: MID(18, 0.35), back2: MID(18, 0.55), back3: MID(18, 0.75), win: MID(19, 0.25), ask: MID(20, 0.7), vanish: MID(21, 0.75) };

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30, dof: true });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  day.expo = 1.05; ind.expo = 1.05;
  const town = buildTown(day.scene, { clear: [-60, 45] });
  const DS = day.scene, IS = ind.scene;
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); };
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };

  // ---------- the school (day, past the end of the street), front faces -z ----------
  const SX = -4, SZ = 72, FY = Math.PI;
  DS.add(at(rbox(30, 0.06, 16, '#cfd2d8', 0.02, { cast: false }), SX, 0.03, SZ - 7));
  DS.add(at(rbox(24, 7.5, 9, '#b5654a', 0.06), SX, 3.75, SZ + 4.5)); DS.add(at(rbox(25, 0.6, 10, '#7a3a2c', 0.06), SX, 7.6, SZ + 4.5));
  DS.add(at(rbox(3.4, 3.4, 0.2, '#f4f4f4', 0.03), SX, 1.7, SZ - 0.05)); DS.add(at(rbox(3.0, 3.1, 0.24, '#3d5a80', 0.03), SX, 1.55, SZ - 0.08)); DS.add(at(rbox(6, 0.3, 2.0, '#bfc3cb', 0.04), SX, 0.15, SZ - 1.0));
  for (const x of [-9, -5.5, 5.5, 9]) for (const y of [2.4, 5.4]) { DS.add(at(rbox(2.2, 1.6, 0.12, '#f4f4f4', 0.03), SX + x, y, SZ - 0.04)); DS.add(at(rbox(1.9, 1.3, 0.14, '#a9dcff', 0.02, { emissive: '#6fc3ff', ei: 0.25 }), SX + x, y, SZ - 0.07)); }
  { const s = sign('TOWN SCHOOL', '#0E1630', '#FFB547', 6, 1.0, 0.6); s.position.set(SX, 4.6, SZ - 0.12); s.rotation.y = FY; DS.add(s); }
  { const s = sign('TALENT SHOW TONIGHT', '#e63946', '#ffffff', 5.2, 0.8, 0.5); s.position.set(SX + 7.3, 3.9, SZ - 0.12); s.rotation.y = FY; DS.add(s); }
  logoOn(DS, SX - 7.3, 3.9, SZ - 0.14, 1.2, FY);
  DS.add(at(cyl(0.08, 0.08, 9, '#c9ccd4', { metal: 0.5 }), SX + 11, 4.5, SZ - 4)); { const f = sign('', '#4FD6E8', '#fff', 1.6, 1.0); f.position.set(SX + 11.85, 8.3, SZ - 4); f.material.side = THREE.DoubleSide; DS.add(f); }
  // ---------- indoor: hallway (x=0), classroom (x=-40), auditorium (x=40) ----------
  room(IS, { w: 14, d: 10, wall: '#e8e1cf', floor: '#c9ccd4' }); light(IS, 0); light(IS, -4, 1); light(IS, 4, 1);
  for (let k = 0; k < 14; k++) { const x = -6.3 + k * 0.97; IS.add(at(rbox(0.92, 3.0, 0.6, ['#3a86ff', '#2f6fd0'][k % 2], 0.03), x, 1.5, -4.6)); for (let v = 0; v < 3; v++) IS.add(at(rbox(0.5, 0.05, 0.02, '#1d3a78', 0.01, { cast: false }), x, 2.6 - v * 0.12, -4.29)); }
  logoOn(IS, 4.8, 3.9, -4.88, 0.9);
  room(IS, { w: 12, d: 10, window: 'left', wall: '#d6e4c9', floor: '#a7713f' }).group.position.x = -40; light(IS, -40);
  IS.add(at(rbox(5, 2.2, 0.08, '#2f4f3a', 0.02), -40, 2.6, -4.86)); IS.add(at(rbox(5.3, 2.5, 0.05, '#7a5232', 0.02), -40, 2.6, -4.9));
  { const s = sign('MATH', '#2f4f3a', '#ffffff', 2.0, 0.6, 0.6); s.position.set(-40, 3.3, -4.8); IS.add(s); } logoOn(IS, -36.6, 3.4, -4.86, 0.8);
  const DESKS = [[-41.8, 0.6], [-38.2, 0.6], [-41.8, 2.8], [-38.2, 2.8]]; DESKS.forEach(([x, z]) => { IS.add(at(rbox(1.2, 0.08, 0.8, '#b9793d', 0.02), x, 0.95, z - 0.65)); for (const s of [-1, 1]) IS.add(at(rbox(0.06, 0.92, 0.7, '#5a5f6a', 0.02), x + s * 0.55, 0.46, z - 0.65)); });
  const AX = 40, AZ = 0, ST = 0.8;
  room(IS, { w: 16, d: 14, h: 6.5, wall: '#5a3a5c', floor: '#7a5232' }).group.position.set(AX, 0, AZ);
  IS.add(at(rbox(13, ST, 4.6, '#8a5a33', 0.04), AX, ST / 2, AZ - 4.6)); IS.add(at(rbox(13, 0.12, 0.2, '#ffd23f', 0.04, { emissive: '#ffd23f', ei: 0.8 }), AX, 0.1, AZ - 2.2));
  for (const s of [-1, 1]) IS.add(at(rbox(2.2, 6.4, 0.6, '#b2182b', 0.1), AX + s * 6.2, 3.2, AZ - 4.6)); IS.add(at(rbox(13, 1.0, 0.6, '#b2182b', 0.1), AX, 6.0, AZ - 4.6));
  { const s = sign('TALENT SHOW', '#0E1630', '#FFB547', 5.0, 0.9, 0.6); s.position.set(AX, 4.6, AZ - 6.88); IS.add(s); } logoOn(IS, AX + 3.6, 3.0, AZ - 6.86, 1.0);
  const spot = new THREE.SpotLight('#fff1c8', 60, 20, 0.5, 0.5, 1.2); spot.position.set(AX, 6.2, AZ + 2); spot.target.position.set(AX, ST, AZ - 4); IS.add(spot); IS.add(spot.target);
  const listP = decal(textTex((c, w, h) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#0E1630'; c.font = `900 ${h * 0.1}px Nunito`; c.textAlign = 'center'; c.fillText('ACTS', w / 2, h * 0.14); c.textAlign = 'left'; c.font = `800 ${h * 0.085}px Nunito`;
    ['1. MAX - GUITAR', '2. LILY - SINGING', '3. SAM - MAGIC', '4. ME - ???'].forEach((l, k) => { c.fillStyle = k < 3 ? '#8a8a8a' : '#e63946'; c.fillText(l, w * 0.08, h * (0.32 + k * 0.17)); if (k < 3) { c.strokeStyle = '#e63946'; c.lineWidth = 8; c.beginPath(); c.moveTo(w * 0.06, h * (0.3 + k * 0.17)); c.lineTo(w * 0.94, h * (0.3 + k * 0.17)); c.stroke(); } }); }, 640, 700), 1.6, 1.75);
  listP.position.set(AX - 7.88, 2.2, AZ - 2.2); listP.rotation.y = Math.PI / 2; IS.add(listP);
  const BENCH = [[AZ + 1.4], [AZ + 3.2]]; BENCH.forEach(([z]) => IS.add(at(rbox(8, 0.4, 0.55, '#3a3d44', 0.04), AX, 0.2, z + 0.15)));
  // props: guitar, microphone, trophy
  const guitar = new THREE.Group(); { const b = ball(0.32, '#c0702a', { coat: 1, rough: 0.25 }); b.scale.set(1, 1.2, 0.35); guitar.add(b); guitar.add(at(rbox(0.1, 0.9, 0.06, '#5a3a22', 0.02), 0, 0.75, 0)); guitar.add(at(ball(0.09, '#1d1b1f'), 0, 0.05, 0.1)); } IS.add(guitar);
  const mic = new THREE.Group(); mic.add(at(cyl(0.03, 0.03, 1.5, '#2b2b33', { metal: 0.6 }), 0, 0.75, 0)); mic.add(at(cyl(0.25, 0.25, 0.05, '#2b2b33'), 0, 0.03, 0)); mic.add(at(ball(0.09, '#c9ccd4', { metal: 0.7, rough: 0.3 }), 0, 1.58, 0)); IS.add(mic);
  const handMic = new THREE.Group(); handMic.add(at(cyl(0.035, 0.03, 0.3, '#2b2b33'), 0, 0, 0)); handMic.add(at(ball(0.07, '#c9ccd4', { metal: 0.7, rough: 0.3 }), 0, 0.18, 0)); IS.add(handMic);
  const trophy = new THREE.Group(); trophy.add(at(rbox(0.3, 0.12, 0.3, '#3a3d44', 0.03), 0, 0, 0)); trophy.add(at(cyl(0.05, 0.05, 0.22, '#FFB547', { metal: 0.8, rough: 0.25 }), 0, 0.16, 0)); trophy.add(at(cyl(0.2, 0.08, 0.3, '#FFB547', { metal: 0.8, rough: 0.25 }), 0, 0.42, 0)); IS.add(trophy);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#3a2618', hair2: '#5a3a22', style: 'blkSwoop', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const emma = makeChar({ name: 'emma', height: 0.85, skin: PAL.skins[0], hair: '#e0b85a', hair2: '#c9a046', style: 'blkLong', shirt: '#ff8fb1', face: 'blkWide', lash: true, pants: '#3a3d44' });
  const K = [
    makeChar({ name: 'max', height: 0.85, skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#7bc043', top: 'hoodie', face: 'blkSmug', pants: '#26262c' }),
    makeChar({ name: 'lily', height: 0.85, skin: PAL.skins[4], hair: '#1d1b1f', hair2: '#33241a', style: 'blkBob', shirt: '#ffb703', face: 'blkSoft', lash: true, pants: '#3d5a80' }),
    makeChar({ name: 'sam', height: 0.85, skin: PAL.skins[2], hair: '#b5451d', style: 'blkMessy', shirt: '#9b5de5', face: 'blkSharp', pants: '#26262c', glasses: true }),
    makeChar({ name: 'kid4', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#e63946', face: 'blkTired', pants: '#3a3d44', hat: 'capBack', hatColor: '#3a86ff' }),
  ];
  const teacher = makeChar({ name: 'teacher', skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkLong', shirt: '#2a9d8f', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, glasses: true, pants: '#3d5a80' });
  const principal = makeChar({ name: 'principal', skin: PAL.skins[2], hair: '#9a9a9a', style: 'blkBuzz', shirt: '#3a3d44', top: 'jacket', inner: '#f4f4f4', face: 'blkTired', moustache: true, pants: '#26262c' });
  const A = [makeChar({ name: 'a1', skin: PAL.skins[0], hair: '#c9a046', style: 'blkSwoop', shirt: '#e76f51', face: 'blkSharp', pants: '#3a3d44' }), makeChar({ name: 'a2', skin: PAL.skins[3], hair: '#1d1b1f', hair2: '#33241a', style: 'blkBob', shirt: '#3a86ff', face: 'blkWide', lash: true, pants: '#26262c' })];
  const CROWD = [teacher, principal, A[0], A[1], emma, K[3]];
  const ALL = [hero, emma, ...K, teacher, principal, ...A];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = day, curItems = [], sparks = [], label = null, flashA = 0, puffs = [], spray = null;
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
  // POOF: invisible from tOut (until tIn), with a white puff cloud at each switch
  const poof = (c, t, tOut, tIn = 1e9) => { if (t >= tOut && t < tIn) c.root.visible = false; for (const t0 of [tOut, tIn]) if (t >= t0 && t < t0 + 0.7) puffs.push([c, t0]); };
  const dance = (t) => { const b = 2.4, k = Math.floor(t * b); return { ...mixPose(gesture(['cheer', 'armsOut', 'panic', 'jump', 'shrug', 'cheer'][k % 6], t, k / b, 1 / b)), twist: Math.sin(t * 7.5) * 0.45, sway: Math.sin(t * 5) * 0.12 }; };

  // 0 + 23. hook: in front of the school; a kid trips and POOF, the hero stays visible and red (last shot loops into this)
  const hook = (t, a, b, back) => { const tt = back ? a + 0.8 : BEATS.trip; place(hero, SX + 0.3, SZ - 6.2, Math.PI + 0.15); P(hero, t, [[a, 'neutral'], [tt + 0.4, back ? 'confused' : 'embarrassed']], gesture('shrug', t, tt + 0.5, 1.5), 1);
    const kk = back ? emma : K[0]; place(kk, SX - 1.6, SZ - 4.6, Math.PI + 0.5); P(kk, t, [[a, 'neutral'], [tt - 0.4, 'embarrassed']], back ? gesture('coverMouth', t, tt - 0.5, 1) : gesture('fallBack', t, tt - 0.4, 0.6), 2); poof(kk, t, tt);
    place(K[1], SX + 2.0, SZ - 3.4, Math.PI - 0.4); P(K[1], t, [[a, 'neutral'], [tt + 0.2, 'laugh']], gesture('point', t, tt + 0.2, 1.4), 4);
    camLerp(day, t, a, b, back ? V(SX + 0.6, 1.75, SZ - 11.4) : V(SX + 0.7, 1.8, SZ - 10.6), back ? V(SX + 0.7, 1.8, SZ - 10.6) : V(SX + 0.6, 1.75, SZ - 11.4), V(SX + 0.2, 1.6, SZ - 4.5), V(SX + 0.2, 1.6, SZ - 4.5), 0.02);
    day.focus(6.5, 0.0005); items(hero, kk, K[1]); label = !back && t > MID(0, 0.7) ? 'EXCEPT ME' : null; };
  shot(0, day, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. trip in the hallway? poof. forget your lines? poof.
  shot(S0(1), ind, (t) => { const [p1, p2] = BEATS.poof1, cut = (p1 + (p2 ?? S1(1))) / 2 + 0.1;
    if (t < cut) { const u = clamp((t - S0(1)) / (p1 - S0(1))); place(K[2], -3 + u * 2.2, -2.5, Math.PI / 2); K[2].pose({ t, gait: 1 - seg(t, p1 - 0.5, p1 - 0.2), dist: u * 2.2, blink: autoBlink(t, 3), ...exprAt(t, [[S0(1), 'neutral'], [p1 - 0.45, 'shock'], [p1 - 0.2, 'embarrassed']]), ...mixPose(gesture('fallBack', t, p1 - 0.45, 0.5)) }); poof(K[2], t, p1);
      camLerp(ind, t, S0(1), cut, V(-1.2, 1.7, 3.4), V(-1.0, 1.6, 2.8), V(-1.6, 1.1, -2.5), V(-1.0, 1.1, -2.5), 0.02); label = 'TRIP?'; items(K[2]); }
    else { const tp = p2 ?? MID(1, 0.9); place(K[1], -40, -3.4, 0); P(K[1], t, [[cut, 'nervous'], [tp - 0.4, 'embarrassed']], gesture('hold', t, cut, 2), 4); inHand(K[1], handMic, -0.6, 0.95, 0.5); handMic.visible = t < tp; poof(K[1], t, tp);
      place(teacher, -42.2, -1.4, 0.9); P(teacher, t, [[cut, 'neutral'], [tp, 'surprised']], null, 6); close(ind, K[1], t, cut, S1(1) + 0.3, 3.2, 2.7, -0.3, 0.1); label = 'FORGET YOUR LINES?'; items(K[1], teacher); } });
  // 2. call your teacher "mom" by accident? invisible for an hour (classroom)
  shot(S0(2), ind, (t) => { const tm = BEATS.mom; place(teacher, -40.4, -3.0, 0.2); P(teacher, t, [[S0(2), 'neutral'], [tm, 'surprised']], null, 6); place(K[0], -38.2, 0.6, Math.PI + 0.3, 0); P(K[0], t, [[S0(2), 'neutral'], [tm - 0.3, 'embarrassed']], gesture('pointUp', t, S0(2) + 0.1, tm - S0(2)), 2, { sit: 1, talk: t < tm ? 0.6 : 0 }); poof(K[0], t, tm + 0.15);
    camLerp(ind, t, S0(2), S1(2) + 0.3, V(-36.4, 2.0, 3.4), V(-36.8, 1.9, 2.8), V(-39.2, 1.3, -1.4), V(-39.0, 1.3, -1.0), 0.02); ind.focus(5, 0.0006); label = t > tm + 0.2 ? 'INVISIBLE: 1 HOUR' : '"MOM?"'; items(teacher, K[0]); });
  // 3. but me? I just turn red, and everybody can see me (hero close-up, embarrassed + blush)
  shot(S0(3), day, (t) => { place(hero, SX + 0.3, SZ - 6.2, Math.PI + 0.15); P(hero, t, [[S0(3), 'neutral'], [BEATS.red - 0.3, 'embarrassed']], gesture('shrug', t, MID(3, 0.6), D(3) * 0.5), 1);
    close(day, hero, t, S0(3), S1(3) + 0.3, 3.0, 2.4, 0.3, 0.15); label = t > BEATS.red - 0.3 ? 'I JUST TURN RED' : null; items(hero); });
  // 4. the only kid in town who has to live with every embarrassing moment (hallway, kids pointing)
  shot(S0(4), ind, (t) => { const u = t - S0(4); place(hero, -3.2 + u * 0.7, -1.6, Math.PI / 2); hero.pose({ t, gait: 1, dist: u * 0.7, blink: autoBlink(t, 1), ...exprAt(t, [[S0(4), 'embarrassed']]) });
    [K[0], K[1], K[3]].forEach((c, i) => { place(c, -1.8 + i * 1.8, -3.6, 0.1 * (i - 1)); P(c, t, [[S0(4), 'laugh']], gesture('point', t, S0(4) + 0.2 * i, D(4)), i + 3); });
    camLerp(ind, t, S0(4), S1(4) + 0.3, V(-1.6, 1.8, 4.6), V(0.2, 1.8, 4.6), V(-1.6, 1.2, -2.4), V(0.2, 1.2, -2.4), 0.02); ind.focus(6, 0.0005); items(hero, K[0], K[1], K[3]); });
  // 5. I fell off the stage in second grade. Everybody saw.
  shot(S0(5), ind, (t) => { const tf = BEATS.fall, f = seg(t, tf, tf + 0.35); place(hero, AX + 1.0, AZ - 2.6 + 0.6 * seg(t, S0(5), tf) + 0.8 * f, Math.PI, lerp(ST, 0, f) + 0.25 * Math.sin(Math.PI * f), 0.85); hero.root.rotation.x = -0.6 * f;
    P(hero, t, [[S0(5), 'happy'], [tf - 0.15, 'shock'], [tf + 0.5, 'embarrassed']], gesture('panic', t, tf - 0.1, 1.2), 1); sparkAt(pt(AX + 1.0, 0.3, AZ - 1.2), t, tf + 0.35);
    CROWD.slice(0, 3).forEach((c, i) => { place(c, AX - 1.6 + i * 1.6, AZ + 1.4, Math.PI); P(c, t, [[S0(5), 'neutral'], [tf + 0.3, 'laugh']], null, i + 3, { sit: 1 }); });
    camLerp(ind, t, S0(5), S1(5) + 0.3, V(AX + 4.8, 3.0, AZ + 2.4), V(AX + 4.4, 2.8, AZ + 2.0), V(AX + 0.9, 0.7, AZ - 1.8), V(AX + 0.9, 0.6, AZ - 1.6), 0.03); ind.focus(5.5, 0.0005); label = '2ND GRADE'; items(); });
  // 6. I sneezed on the principal. Everybody saw. (hallway)
  shot(S0(6), ind, (t) => { const ts = BEATS.sneeze; place(hero, 0.9, -1.8, -Math.PI / 2); place(principal, -0.9, -1.8, Math.PI / 2);
    P(hero, t, [[S0(6), 'nervous'], [ts - 0.4, 'holdin'], [ts, 'yawn'], [ts + 0.5, 'embarrassed']], null, 1, { nod: ts - 0.4 < t && t < ts ? -0.25 : t > ts && t < ts + 0.3 ? 0.3 : 0 });
    P(principal, t, [[S0(6), 'neutral'], [ts + 0.1, 'disgusted']], gesture('flinch', t, ts + 0.05, 1.2), 6); spray = t > ts && t < ts + 0.5 ? [hero, principal, ts] : null;
    [K[1], K[3]].forEach((c, i) => { place(c, -2.6 + i * 5.2, -4.0, i ? -0.5 : 0.5); P(c, t, [[S0(6), 'neutral'], [ts + 0.3, 'shock']], gesture('coverMouth', t, ts + 0.3, 1.5), i + 4); });
    camLerp(ind, t, S0(6), S1(6) + 0.3, V(0.1, 1.8, 6.6), V(0.0, 1.7, 5.8), V(0, 1.2, -2), V(0, 1.2, -2), 0.02); ind.focus(5.8, 0.0006); label = t > ts ? 'THE PRINCIPAL' : null; items(hero, principal, K[1], K[3]); });
  // 7. after a while, I just stopped caring (hero strolls calm, kids poof around him)
  shot(S0(7), ind, (t) => { const u = t - S0(7); place(hero, 2.6 - u * 0.8, -1.4, -Math.PI / 2 + 0.4); hero.pose({ t, gait: 1, dist: u * 0.8, blink: autoBlink(t, 1), ...exprAt(t, [[S0(7), 'proud']]), ...mixPose(gesture('shrug', t, MID(7, 0.3), D(7))) });
    [K[0], K[2]].forEach((c, i) => { place(c, -1.6 + i * 3.6, -3.6, 0.2); P(c, t, [[S0(7), 'embarrassed']], null, i + 3); poof(c, t, S0(7) + 0.4 + 0.5 * i); });
    close(ind, hero, t, S0(7), S1(7) + 0.3, 3.4, 2.9, 0.5, 0.15); label = 'STOPPED CARING'; items(hero, K[0], K[2]); });
  // 8. the school talent show, the biggest night of the year (auditorium wide)
  const seats = (t, e, g, stand = false) => CROWD.forEach((c, i) => { place(c, AX - 2.4 + (i % 3) * 2.4, AZ + 1.4 + Math.floor(i / 3) * 1.8, Math.PI + 0.06 * ((i % 3) - 1)); P(c, t, e(i), g ? g(i) : null, i + 3, stand ? { hop: 0.1 * Math.abs(Math.sin(t * 6 + i)) } : { sit: 1 }); });
  shot(S0(8), ind, (t) => { mic.visible = true; mic.position.set(AX, ST, AZ - 3.4); seats(t, () => [[S0(8), 'excited']], (i) => gesture('clap', t, S0(8) + 0.1 * i, D(8))); sparkAt(pt(AX, 4.6, AZ - 6.7), t, BEATS.show);
    camLerp(ind, t, S0(8), S1(8) + 0.3, V(AX + 0.4, 4.6, AZ + 6.6), V(AX + 0.3, 4.2, AZ + 6.0), V(AX, 1.6, AZ - 4.0), V(AX, 1.6, AZ - 4.0), 0.02); ind.focus(9, 0.0003); label = 'TALENT SHOW'; items(...CROWD); });
  // 9. every kid who walked on stage got nervous. Poof. Invisible.
  shot(S0(9), ind, (t) => { const tp = BEATS.poof9; place(K[0], AX, AZ - 3.6, 0, ST); P(K[0], t, [[S0(9), 'nervous'], [tp - 0.4, 'embarrassed']], gesture('hold', t, S0(9), D(9) + 1), 2, { shake: 0.6 }); inHand(K[0], guitar, 0, 0.95, 0.55); guitar.rotation.z = 0.9; poof(K[0], t, tp);
    close(ind, K[0], t, S0(9), S1(9) + 0.3, 3.4, 2.8, 0.25, 0.2); label = t > tp ? 'INVISIBLE' : 'NERVOUS...'; items(K[0]); });
  // 10. a floating guitar, a floating microphone: nobody could see a single act
  shot(S0(10), ind, (t) => { const tm = BEATS.mic; if (t < tm) { guitar.visible = true; guitar.position.set(AX, ST + 1.0 + 0.06 * Math.sin(t * 4), AZ - 3.4); guitar.rotation.set(0, 0, 0.9 + 0.1 * Math.sin(t * 9)); close(ind, { head: guitar, root: { rotation: { y: 0 }, scale: { x: 1 } }, height: 2.34 }, t, S0(10), tm, 3.0, 2.6, 0.2, 0.1, 0.02, 0); label = 'FLOATING GUITAR'; }
    else if (t < MID(10, 0.75)) { mic.visible = true; mic.position.set(AX, ST, AZ - 3.4); handMic.visible = true; handMic.position.set(AX + 0.1, ST + 1.5 + 0.08 * Math.sin(t * 5), AZ - 3.2); handMic.rotation.set(0.3, 0, 0.2 * Math.sin(t * 3)); camLerp(ind, t, tm, MID(10, 0.75), V(AX + 0.6, 1.9, AZ + 0.2), V(AX + 0.5, 1.9, AZ - 0.4), V(AX, 1.8, AZ - 3.4), V(AX, 1.9, AZ - 3.4), 0.02); label = 'FLOATING MIC'; }
    else { mic.visible = true; mic.position.set(AX, ST, AZ - 3.4); seats(t, () => [[MID(10, 0.75), 'confused']], (i) => gesture(i % 2 ? 'shrug' : 'lookAround', t, MID(10, 0.75), D(10))); camLerp(ind, t, MID(10, 0.75), S1(10) + 0.3, V(AX + 0.2, 2.6, AZ - 3.2), V(AX + 0.2, 2.5, AZ - 2.6), V(AX, 1.1, AZ + 2.2), V(AX, 1.1, AZ + 2.2), 0.02); items(...CROWD); }
    ind.focus(3, 0.0008); });
  // 11. the crowd started to leave; the show was ruined
  shot(S0(11), ind, (t) => { const tl = BEATS.leave; CROWD.forEach((c, i) => { const u = Math.max(0, t - tl - 0.15 * i), x = AX - 2.4 + (i % 3) * 2.4, z = AZ + 1.4 + Math.floor(i / 3) * 1.8; place(c, x + (i % 3 - 1) * 0.2, z + u * 1.1 + (t > tl ? 0.5 : 0), t > tl + 0.15 * i ? 0 : Math.PI); c.pose({ t, sit: t > tl + 0.15 * i ? 0 : 1, gait: t > tl + 0.15 * i ? 1 : 0, dist: u * 1.1, blink: autoBlink(t, i + 3), ...exprAt(t, [[S0(11), 'sad'], [tl, 'angry']]) }); });
    mic.visible = true; mic.position.set(AX, ST, AZ - 3.4); camLerp(ind, t, S0(11), S1(11) + 0.3, V(AX - 0.4, 5.0, AZ - 5.6), V(AX - 0.3, 4.7, AZ - 5.2), V(AX, 0.8, AZ + 3), V(AX, 0.8, AZ + 3), 0.02); ind.focus(5, 0.0005); label = 'SHOW RUINED'; items(...CROWD); });
  // 12. and I was the last name on the list (list close-up -> hero backstage)
  shot(S0(12), ind, (t) => { const tl = BEATS.list; if (t < tl) { camLerp(ind, t, S0(12), tl, V(AX - 5.9, 2.25, AZ - 1.9), V(AX - 6.3, 2.2, AZ - 2.0), V(AX - 7.9, 2.2, AZ - 2.2), V(AX - 7.9, 2.1, AZ - 2.2), 0.01); label = null; }
    else { place(hero, AX - 6.4, AZ - 3.6, 0.6); P(hero, t, [[tl, 'nervous']], null, 1, { shake: 0.4 }); close(ind, hero, t, tl, S1(12) + 0.3, 2.8, 2.3, 0.2, 0.1); label = 'LAST ACT: ME'; items(hero); } ind.focus(2, 0.001); });
  // 13. I can't sing. I can't dance. I can't do anything.
  shot(S0(13), ind, (t) => { place(hero, AX - 6.4, AZ - 3.6, 0.6); const a = S0(13), d = D(13) / 3; P(hero, t, [[a, 'worried'], [a + d, 'sad'], [a + 2 * d, 'crying']], [gesture('shakeNo', t, a, d), gesture('shrug', t, a + d, d), gesture('facepalm', t, a + 2 * d, d + 0.3)], 1);
    close(ind, hero, t, a, S1(13) + 0.3, 2.6, 2.0, -0.2, 0.1); label = ["CAN'T SING", "CAN'T DANCE", "CAN'T ANYTHING"][Math.min(2, Math.floor((t - a) / d))]; items(hero); });
  // 14. so I walked out and did the worst dance this town has ever seen
  shot(S0(14), ind, (t) => { const td = BEATS.dance, w = seg(t, S0(14), S0(14) + 1.2); place(hero, AX - 3 + 3 * w, AZ - 3.4, t < S0(14) + 1.2 ? Math.PI / 2 : 0, ST);
    if (t < S0(14) + 1.2) hero.pose({ t, gait: 1 - w, dist: 3 * w, blink: autoBlink(t, 1), ...exprAt(t, [[S0(14), 'determined']]) }); else P(hero, t, [[S0(14), 'determined'], [td, 'laugh']], null, 1, dance(t));
    seats(t, () => [[S0(14), 'neutral'], [td, 'shock']], null); camLerp(ind, t, S0(14), S1(14) + 0.3, V(AX + 0.3, 4.4, AZ + 6.6), V(AX + 0.2, 3.9, AZ + 5.8), V(AX, 1.6, AZ - 3.4), V(AX, 1.7, AZ - 3.4), 0.03); ind.focus(8.5, 0.0004); label = t > td ? 'THE WORST DANCE EVER' : null; items(hero, ...CROWD); });
  // 15. and I didn't disappear. Not even once. (close, still dancing)
  shot(S0(15), ind, (t) => { place(hero, AX, AZ - 3.4, 0.2, ST); P(hero, t, [[S0(15), 'laugh'], [MID(15, 0.6), 'proud']], null, 1, dance(t)); close(ind, hero, t, S0(15), S1(15) + 0.3, 4.2, 3.6, 0.3, 0.3, 0.05, -0.4); label = 'STILL VISIBLE'; items(hero); });
  // 16. the crowd went quiet. then they laughed. then they cheered.
  shot(S0(16), ind, (t) => { seats(t, () => [[S0(16), 'blank'], [BEATS.laugh, 'laugh'], [BEATS.cheer, 'excited']], (i) => [gesture('clap', t, BEATS.laugh + 0.05 * i, BEATS.cheer - BEATS.laugh), gesture('cheer', t, BEATS.cheer + 0.05 * i, D(16))], t > BEATS.cheer);
    camLerp(ind, t, S0(16), S1(16) + 0.3, V(AX + 0.3, 3.0, AZ - 3.4), V(AX + 0.2, 2.8, AZ - 2.9), V(AX, 1.0, AZ + 2.4), V(AX, 1.1, AZ + 2.4), 0.03); ind.focus(5, 0.0005); label = t > BEATS.cheer ? 'CHEERING!' : t > BEATS.laugh ? 'LAUGHING' : 'SILENCE'; items(...CROWD); });
  // 17. when everybody's being silly, nobody's embarrassed (wide: the whole room dances)
  shot(S0(17), ind, (t) => { seats(t, () => [[S0(17), 'laugh']], (i) => dance(t + i * 0.3), true); place(hero, AX, AZ - 3.4, 0, ST); P(hero, t, [[S0(17), 'laugh']], null, 1, dance(t));
    camLerp(ind, t, S0(17), S1(17) + 0.3, V(AX + 6.6, 4.4, AZ + 7.4), V(AX + 6.0, 4.0, AZ + 6.8), V(AX, 1.4, AZ - 0.8), V(AX, 1.4, AZ - 1.0), 0.04); ind.focus(8, 0.0003); label = 'NOBODY EMBARRASSED'; items(hero); });
  // 18. one by one, the invisible kids came back and danced with me
  shot(S0(18), ind, (t) => { place(hero, AX, AZ - 3.4, 0, ST); P(hero, t, [[S0(18), 'laugh']], null, 1, dance(t)); const back = [BEATS.back1, BEATS.back2, BEATS.back3];
    [K[0], K[1], K[2]].forEach((c, i) => { const x = AX + [-2.2, 2.2, -4.2][i]; place(c, x, AZ - 3.6 + (i === 2 ? -0.6 : 0), 0.1 * (i - 1), ST); P(c, t, [[S0(18), 'laugh']], null, i + 2, dance(t + 0.4 * (i + 1))); poof(c, t, -1, back[i]); });
    if (t > BEATS.back1) { inHand(K[0], guitar, 0, 0.95, 0.55); guitar.rotation.z = 0.9; }
    camLerp(ind, t, S0(18), S1(18) + 0.3, V(AX - 0.6, 2.2, AZ + 4.6), V(AX - 0.8, 2.1, AZ + 3.9), V(AX - 0.9, 1.8, AZ - 3.4), V(AX - 0.9, 1.8, AZ - 3.4), 0.03); ind.focus(7.5, 0.0004); label = 'THEY CAME BACK'; items(hero, ...K.slice(0, 3)); });
  // 19. I won first place. For the worst dance in history.
  shot(S0(19), ind, (t) => { const tw = BEATS.win; place(hero, AX, AZ - 3.4, 0.1, ST); P(hero, t, [[S0(19), 'excited'], [MID(19, 0.6), 'proud']], gesture('cheer', t, tw, D(19)), 1); inHand(hero, trophy, -0.62, 2.55, 0.1); for (let k = 0; k < 6; k++) sparkAt(pt(AX - 2.5 + k, 3.4 + (k % 2) * 0.6, AZ - 3), t, tw + 0.08 * k);
    close(ind, hero, t, S0(19), S1(19) + 0.3, 3.6, 3.0, 0.2, 0.4, 0.03, -0.2); label = t > MID(19, 0.5) ? '1ST PLACE: WORST DANCE' : '1ST PLACE'; items(hero); });
  // 20. after the show, I finally asked Emma to the movies (outside the school)
  shot(S0(20), day, (t) => { place(hero, SX + 0.9, SZ - 6.0, -Math.PI / 2 - 0.35); place(emma, SX - 0.6, SZ - 5.8, Math.PI / 2 + 0.35); P(hero, t, [[S0(20), 'nervous'], [BEATS.ask, 'smile']], gesture('point', t, BEATS.ask - 0.3, D(20) * 0.4), 1, { talk: t > MID(20, 0.4) ? 0.7 : 0 });
    P(emma, t, [[S0(20), 'neutral'], [BEATS.ask + 0.2, 'surprised']], null, 2); camLerp(day, t, S0(20), S1(20) + 0.3, V(SX + 0.2, 1.6, SZ - 11.2), V(SX + 0.2, 1.55, SZ - 10.4), V(SX + 0.15, 1.3, SZ - 5.9), V(SX + 0.15, 1.3, SZ - 5.9), 0.02); day.focus(5, 0.0006); label = 'THE MOVIES?'; items(hero, emma); });
  // 21. she got so embarrassed, she disappeared
  shot(S0(21), day, (t) => { const tv = BEATS.vanish; place(emma, SX - 0.6, SZ - 5.8, Math.PI / 2 + 0.35); P(emma, t, [[S0(21), 'surprised'], [MID(21, 0.3), 'embarrassed']], gesture('coverMouth', t, MID(21, 0.4), 1.2), 2); poof(emma, t, tv);
    close(day, emma, t, S0(21), S1(21) + 0.3, 3.0, 2.5, -0.5, 0.1); label = t > tv ? 'POOF' : null; items(emma); });
  // 22. so I still don't know if that was a yes
  shot(S0(22), day, (t) => { place(hero, SX + 0.9, SZ - 6.0, -Math.PI / 2 - 0.35); P(hero, t, [[S0(22), 'shock'], [MID(22, 0.4), 'confused']], gesture('shrug', t, MID(22, 0.35), D(22)), 1); place(emma, SX - 0.6, SZ - 5.8, Math.PI / 2 + 0.35); emma.root.visible = false;
    close(day, hero, t, S0(22), S1(22) + 0.3, 2.9, 2.4, 0.5, 0.1); label = 'WAS THAT A YES?'; items(hero); });
  shot(S0(23), day, (t) => hook(t, S0(23), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const PROPS = [guitar, mic, handMic, trophy];
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; o.rotation.set(0, 0, 0); });
    curItems = []; sparks = []; puffs = []; spray = null; label = null; flashA = 0; };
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
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      // POOF cloud: puffy white circles bursting out of the body, plus a "POOF" word
      for (const [c, t0] of puffs) { const q = proj(c, -0.5 * c.height / 2.34); if (!q) continue; const u = clamp((t - t0) / 0.7), sc = W * 0.11 * (c.height / 2.34) * 2.2 / Math.max(1, curStage.camera.position.distanceTo(headP(c)) / 3);
        ctx.save(); ctx.translate(q[0], q[1]); ctx.globalAlpha = 1 - u * u; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + 0.3, r = sc * (0.3 + 1.1 * backOut(u)); ctx.fillStyle = k % 3 ? '#ffffff' : '#e6ecf5'; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r * 1.3, sc * (0.55 - 0.3 * u), 0, 7); ctx.fill(); }
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, sc * 0.8 * (1 - u), 0, 7); ctx.fill(); ctx.restore(); }
      if (spray) { const [a, b, t0] = spray, qa = proj(a, -0.25), qb = proj(b, -0.2); if (qa && qb) { const u = clamp((t - t0) / 0.4); ctx.save(); ctx.globalAlpha = 1 - u; for (let k = 0; k < 18; k++) { const f = clamp(u * 1.3 - (k % 5) * 0.06), j = Math.sin(k * 12.9) * W * 0.03; ctx.fillStyle = '#d8f1ff'; ctx.beginPath(); ctx.arc(lerp(qa[0], qb[0], f) + j, lerp(qa[1], qb[1], f) + Math.cos(k * 7.1) * W * 0.03, W * 0.008, 0, 7); ctx.fill(); } ctx.restore(); } }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); ctx.font = `900 ${W * 0.062}px Nunito`; const w = ctx.measureText(txt).width + W * 0.1, h = W * 0.115; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${0.8 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['embarrassed', 'invisible', 'except', 'poof', 'mom', 'hour', 'red', 'everybody', 'stage', 'principal', 'caring', 'talent', 'guitar', 'microphone', 'ruined', 'last', 'worst', 'disappear', 'quiet', 'laughed', 'cheered', 'silly', 'back', 'first', 'emma', 'disappeared', 'yes'] });
      if (t > S1(23) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(23) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
