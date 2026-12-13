// In This Town ep.43 "when it's cold your breath spells what you really want... except mine": the hero beats Mister Crane's
// breath-reading price hikes because nobody can read his fog. Christmas, complete one-part story. Roblox style kit v7 (template: itt_pickles.js).
import { THREE, mat, tex, makeStage, makeChar, buildTown, room, tree, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './br_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments shared with sound.py (same formulas there)
export const BEATS = { lock: MID(0, 0.8) };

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
  const box = (c, rc, w = 0.6, h = 0.45, d = 0.45) => { const g = new THREE.Group(); g.add(at(rbox(w, h, d, c, 0.04), 0, 0, 0)); g.add(at(rbox(w + 0.02, h + 0.02, 0.1, rc, 0.02), 0, 0, 0)); g.add(at(rbox(0.1, h + 0.02, d + 0.02, rc, 0.02), 0, 0, 0)); return g; };
  const gift = box('#3a86ff', '#FFB547'); DS.add(gift);
  const socks = new THREE.Group(); for (const s of [-1, 1]) { socks.add(at(rbox(0.18, 0.42, 0.14, '#e63946', 0.06), s * 0.12, 0, 0)); socks.add(at(rbox(0.19, 0.08, 0.15, '#f4f4f4', 0.03), s * 0.12, 0.1, 0)); socks.add(at(rbox(0.18, 0.12, 0.26, '#e63946', 0.05), s * 0.12, -0.18, 0.07)); } IS.add(socks);
  const pile = new THREE.Group(); ['#e63946', '#3a86ff', '#ffb703', '#2a9d8f', '#9b5de5', '#ff8fb1', '#7bc043', '#f4f4f4'].forEach((c, k) => { const b = rbox(0.62 - (k % 3) * 0.08, 0.26, 0.4, c, 0.04); b.position.set(((k * 37) % 5 - 2) * 0.03, k * 0.27, 0); b.rotation.y = ((k * 53) % 7 - 3) * 0.06; pile.add(b); }); IS.add(pile);
  // Crane's toy store on the town square (x=-60)
  const FX = -60, FZ = -22;
  DS.add(at(rbox(30, 0.05, 28, '#e8eef6', 0.02, { cast: false }), FX, 0.03, FZ + 3));
  const store = new THREE.Group(); store.add(at(rbox(8, 4.6, 3.4, '#6b3a5a', 0.05), 0, 2.3, 0)); store.add(at(rbox(8.4, 0.5, 3.8, '#3a2440', 0.06), 0, 4.8, 0)); { const s = sign('CRANE TOYS', '#FFB547', '#3a2440', 4.6, 0.8, 0.6); s.position.set(0, 3.9, 1.72); store.add(s); }
  store.add(at(rbox(1.4, 2.5, 0.06, '#3a2440', 0.03), 0, 1.25, 1.72)); store.add(at(rbox(2.2, 1.6, 0.06, '#a9dcff', 0.02, { emissive: '#ffd9a8', ei: 0.35 }), -2.4, 1.9, 1.72)); store.add(at(rbox(2.2, 1.6, 0.06, '#a9dcff', 0.02, { emissive: '#ffd9a8', ei: 0.35 }), 2.4, 1.9, 1.72));
  ['#e63946', '#3a86ff', '#ffb703'].forEach((c, k) => { store.add(at(rbox(0.4, 0.4, 0.3, c, 0.04), -3.0 + k * 0.6, 1.4, 1.62)); store.add(at(rbox(0.4, 0.4, 0.3, c, 0.04), 1.8 + k * 0.6, 1.4, 1.62)); });
  { const s = sign('PRICES: ???', '#f4f4f4', '#e63946', 1.4, 0.5, 0.5); s.position.set(0, 2.85, 1.76); store.add(s); }
  store.position.set(FX, 0, FZ - 4); DS.add(store); logoOn(DS, FX + 4.6, 2.6, FZ - 2.25, 0.9);
  const DOOR = V(FX, 0, FZ - 2.0);
  // ---------- indoor: the hero's room (x=0) and inside the toy store (x=40) ----------
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.8, wall: '#cfe3e8', floor: '#a7713f' }); light(IS, 0);
  const KT = V(-1.2, 0, -2.2); IS.add(at(rbox(3.0, 0.14, 1.4, '#7a4a2a', 0.04), KT.x, 1.0, KT.z)); for (const [x, z] of [[-1.3, -0.5], [1.3, -0.5], [-1.3, 0.5], [1.3, 0.5]]) IS.add(at(rbox(0.14, 1.0, 0.14, '#5a3a22', 0.03), KT.x + x, 0.5, KT.z + z));
  for (let k = 0; k < 7; k++) { const p = ball(0.2, '#ff8fb1', { coat: 1, rough: 0.25 }); p.scale.set(1.2, 1, 1); p.position.set(KT.x - 1.1 + k * 0.36, 1.27, KT.z + ((k % 2) - 0.5) * 0.4); IS.add(p); }
  const wish = decal(textTex((c, w, h) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a5232'; c.lineWidth = 24; c.strokeRect(0, 0, w, h); c.fillStyle = '#0E1630'; c.font = `900 ${h * 0.11}px Nunito`; c.textAlign = 'center'; c.fillText('EVERY WISH', w / 2, h * 0.2);
    c.font = `800 ${h * 0.075}px Nunito`; c.textAlign = 'left'; ['LEO - A DRONE', 'MIA - A DOLL', 'SAM - A SLED', 'ZOE - A ROBOT', '+ 36 MORE'].forEach((l, k) => c.fillText(l, w * 0.1, h * (0.38 + k * 0.12))); }, 768, 640), 3.2, 2.7);
  wish.material = new THREE.MeshBasicMaterial({ map: wish.material.map, color: '#c8c8c8', transparent: true }); wish.position.set(KT.x, 2.9, -4.88); IS.add(wish); logoOn(IS, 3.6, 3.1, -4.88, 1.0);
  room(IS, { w: 12, d: 10, window: 'left', wall: '#efd9e6', floor: '#8a5a33' }).group.position.x = 40; light(IS, 40); light(IS, 43, -2, '#ffe2b8', 10);
  for (const x of [36.2, 40, 43.8]) { IS.add(at(rbox(3.2, 3.2, 0.8, '#7a4a2a', 0.04), x, 1.6, -4.4)); for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) IS.add(at(rbox(0.55, 0.55, 0.5, ['#e63946', '#3a86ff', '#ffb703', '#2a9d8f', '#9b5de5', '#ff8fb1'][(k + r * 2 + Math.round(x)) % 6], 0.05), x - 1.15 + k * 0.76, 0.75 + r * 1.0, -4.2)); }
  { const s = sign('NO REFUNDS', '#e63946', '#ffffff', 2.4, 0.5, 0.6); s.position.set(40, 4.0, -4.88); IS.add(s); } logoOn(IS, 45.2, 3.6, -4.86, 0.8);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[3], hair: '#1d1b1f', hair2: '#33241a', style: 'blkMessy', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550', hat: 'beanie', hatColor: '#FFB547' });
  const crane = makeChar({ name: 'crane', height: 1.08, skin: PAL.skins[0], hair: '#9a9aa2', style: 'blkSwoop', shirt: '#3a2440', top: 'jacket', inner: '#f4f1ea', face: 'blkSmug', moustache: true, pants: '#26262c' });
  const dad = makeChar({ name: 'dad', skin: PAL.skins[3], hair: '#2b1d14', style: 'blkBuzz', shirt: '#3a86ff', top: 'hoodie', face: 'blkTired', pants: '#3a3d44' });
  const teach = makeChar({ name: 'teach', skin: PAL.skins[1], hair: '#c9a046', hair2: '#e0b85a', style: 'blkBob', shirt: '#9b5de5', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, glasses: true, pants: '#3a3d44' });
  const NB = [
    makeChar({ name: 'n1', skin: PAL.skins[2], hair: '#2b1d14', style: 'blkSwoop', shirt: '#2a9d8f', face: 'blkSharp', pants: '#26262c', hat: 'cap', hatColor: '#e63946' }),
    makeChar({ name: 'n2', skin: PAL.skins[4], hair: '#1d1b1f', hair2: '#33241a', style: 'blkLong', shirt: '#e76f51', face: 'blkWide', lash: true, pants: '#3d5a80' }),
    makeChar({ name: 'n3', skin: PAL.skins[5], hair: '#5a3a22', style: 'blkBuzz', shirt: '#ffb703', top: 'hoodie', face: 'blkSmug', pants: '#26262c', hat: 'beanie', hatColor: '#f4f4f4' }),
  ];
  const KIDS = [
    makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[0], hair: '#d9a441', style: 'blkSpikes', shirt: '#7bc043', face: 'blkWide' }),
    makeChar({ name: 'k2', height: 0.8, skin: PAL.skins[2], hair: '#7a4a2a', hair2: '#9a5a34', style: 'blkBob', shirt: '#ff8fb1', face: 'blkSoft', lash: true }),
    makeChar({ name: 'k3', height: 0.85, skin: PAL.skins[5], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#e63946', face: 'blkSmug', hat: 'beanie', hatColor: '#3a86ff' }),
  ];
  const ALL = [hero, crane, dad, teach, ...NB, ...KIDS];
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

  const B = (c, txt, t, t0, t1 = 1e9) => bubble(c, txt, t, t0, t1, 'breath');
  // 0 + 17. hook: snowy street, everybody's breath spells a wish; the hero's is just fog (last shot loops into this)
  const hook = (t, a, b, back) => { place(hero, HX + 0.4, 2, 0.25); P(hero, t, [[a, 'neutral'], [a + 1.2, 'smug']], gesture('shrug', t, a + 1.3, 1.4), 1);
    NB.forEach((c, i) => { place(c, HX + [-1.2, 1.4, -0.4][i], -4 - i * 2.2, [0.3, -0.4, 0.1][i]); P(c, t, [[a, 'neutral']], gesture(['think', 'wave', 'nodYes'][i], t, a + 0.2 * i, 1.6), i + 3); B(c, ['A PONY', 'MORE SLEEP', 'HOT COCOA'][i], t, a + 0.2 + 0.55 * i, a + 0.2 + 0.55 * i + 1.3); });
    B(hero, '', t, a + 1.0);
    if (back) camLerp(day, t, a, b, V(HX + 1.3, 1.9, 6.4), V(HX + 1.1, 1.8, 7.2), V(HX + 0.2, 1.4, -2), V(HX + 0.2, 1.4, -2), 0.02); else camLerp(day, t, a, b, V(HX + 1.1, 1.8, 7.2), V(HX + 1.3, 1.9, 6.4), V(HX + 0.2, 1.4, -2), V(HX + 0.2, 1.4, -2), 0.02);
    day.focus(5, 0.0006); items(hero, ...NB); label = t > BEATS.lock && !back ? 'EXCEPT MINE' : null; };
  shot(0, day, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. Dad breathes "a nap", my teacher "summer", the neighbor "a quieter dog" (three quick close-ups)
  shot(S0(1), day, (t) => { const b1 = MID(1, 0.3), b2 = MID(1, 0.6);
    if (t < b1) { place(dad, HX, -8, 0.3); P(dad, t, [[S0(1), 'sleepy']], gesture('slump', t, S0(1), b1 - S0(1) + 0.3), 5); B(dad, 'A NAP', t, S0(1) + 0.15); close(day, dad, t, S0(1), b1, 3.0, 2.7, 0.35, 0.1); items(dad); }
    else if (t < b2) { place(teach, HX + 0.3, -14, -0.3); P(teach, t, [[b1, 'nervous'], [b1 + 0.4, 'happy']], gesture('think', t, b1, b2 - b1 + 0.3), 6); B(teach, 'SUMMER', t, b1 + 0.1); close(day, teach, t, b1, b2, 3.0, 2.7, -0.3, 0.1); items(teach); }
    else { place(NB[1], HX - 0.2, -20, 0.4); P(NB[1], t, [[b2, 'angry']], gesture('holdHead', t, b2, S1(1) - b2 + 0.3), 4); B(NB[1], 'A QUIETER DOG', t, b2 + 0.1); close(day, NB[1], t, b2, S1(1) + 0.3, 3.0, 2.6, 0.3, 0.1); items(NB[1]); } });
  // 2. so in winter nobody can lie, and gifts are always perfect... for everyone but me
  shot(S0(2), day, (t) => { const b1 = MID(2, 0.72);
    if (t < b1) { place(KIDS[0], HX + 0.2, -6, 0.2); inHand(KIDS[0], gift, -0.4, 0.75, 0.55); P(KIDS[0], t, [[S0(2), 'neutral'], [MID(2, 0.4), 'excited']], gesture('cheer', t, MID(2, 0.45), D(2) * 0.4), 3); B(KIDS[0], 'A SLED', t, S0(2) + 0.2); headSpark(KIDS[0], t, MID(2, 0.45)); label = t > MID(2, 0.4) ? 'ALWAYS PERFECT' : 'NO LIES'; close(day, KIDS[0], t, S0(2), b1, 3.2, 2.7, 0.3, 0.15); items(KIDS[0]); }
    else { place(hero, HX + 0.4, 0, -0.2); P(hero, t, [[b1, 'sad']], gesture('slump', t, b1, 1.4), 1); label = 'EXCEPT ME'; close(day, hero, t, b1, S1(2) + 0.3, 2.8, 2.4, 0.3, 0.1); items(hero); } });
  // 3. my breath is just fog: nobody knows what I want, so every year... socks
  shot(S0(3), ind, (t) => { const ts = MID(3, 0.7); place(hero, 1.4, 0.6, -0.3); P(hero, t, [[S0(3), 'neutral'], [ts, 'blank']], t > ts ? gesture('hold', t, ts, D(3)) : gesture('shrug', t, S0(3) + 0.4, 1.2), 1); B(hero, '', t, S0(3) + 0.2, ts);
    if (t > ts) inHand(hero, socks, -0.55, 1.0, 0.6); label = t > ts ? 'SOCKS. AGAIN.' : null; close(ind, hero, t, S0(3), S1(3) + 0.3, 2.9, 2.4, 0.3, 0.1); items(hero); });
  // 4. but this year, someone used the breath rule against the town: Mister Crane
  shot(S0(4), day, (t) => { const tc = MID(4, 0.7); place(crane, DOOR.x, DOOR.z, 0); P(crane, t, [[S0(4), 'neutral'], [tc, 'smug']], gesture('think', t, tc, D(4)), 7);
    if (t < tc) camLerp(day, t, S0(4), tc, V(FX + 1.5, 3.4, FZ + 12), V(FX + 1.2, 3.0, FZ + 10), V(FX, 2.4, FZ - 3), V(FX, 2.2, FZ - 3), 0.02); else close(day, crane, t, tc, S1(4) + 0.3, 3.0, 2.5, 0.3, 0.05);
    label = t > tc ? 'MISTER CRANE' : null; day.focus(6, 0.0005); items(crane); });
  // 5. he owns the only toy store, and reads your breath at the door before you say hello
  shot(S0(5), day, (t) => { const tr = MID(5, 0.6); place(crane, DOOR.x + 0.9, DOOR.z + 0.2, -0.7); place(KIDS[1], DOOR.x - 1.3, DOOR.z + 2.0, 2.4);
    P(crane, t, [[S0(5), 'neutral'], [tr, 'suspicious']], gesture('sneak', t, tr - 0.2, D(5)), 7, { lean: t > tr ? 0.15 : 0 }); P(KIDS[1], t, [[S0(5), 'happy'], [tr + 0.4, 'nervous']], null, 4); B(KIDS[1], 'A DOLL', t, tr - 0.3);
    camLerp(day, t, S0(5), S1(5) + 0.3, V(FX + 2.6, 2.0, FZ + 8.6), V(FX + 2.3, 1.9, FZ + 7.8), V(FX - 0.2, 1.3, FZ - 0.6), V(FX - 0.2, 1.3, FZ - 0.6), 0.02); day.focus(6, 0.0005); items(crane, KIDS[1]); });
  // 6. you want the drone? price just doubled. the doll? triple
  shot(S0(6), day, (t) => { const t2 = MID(6, 0.55); place(crane, DOOR.x, DOOR.z + 0.2, 0.2); crane.pose({ t, blink: autoBlink(t, 7), talk: 0.7, ...exprAt(t, [[S0(6), 'smug'], [t2, 'laugh']]), ...mixPose(gesture(t < t2 ? 'point' : 'pointUp', t, t < t2 ? S0(6) + 0.1 : t2, D(6) * 0.45)) });
    label = t < t2 ? 'PRICE x2' : 'PRICE x3'; close(day, crane, t, S0(6), S1(6) + 0.3, 2.8, 2.2, -0.3, 0.1); items(crane); });
  // 7. kids walked out crying, parents walked out broke; Christmas was four days away
  shot(S0(7), day, (t) => { const u = t - S0(7); place(KIDS[1], DOOR.x - 0.9, DOOR.z + 2.2 + u * 0.9, 0, 0.06); KIDS[1].pose({ t, gait: 1, dist: u * 0.9, blink: autoBlink(t, 4), ...exprAt(t, [[S0(7), 'crying']]) });
    place(NB[2], DOOR.x + 1.1, DOOR.z + 1.4 + u * 0.9, 0, 0.06); NB[2].pose({ t, gait: 1, dist: u * 0.9, blink: autoBlink(t, 5), ...exprAt(t, [[S0(7), 'sad']]), ...mixPose(gesture('slump', t, S0(7), D(7))) });
    label = t > MID(7, 0.6) ? '4 DAYS LEFT' : 'BROKE'; camLerp(day, t, S0(7), S1(7) + 0.3, V(FX + 0.4, 1.7, FZ + 10.5 + u * 0.9), V(FX + 0.4, 1.6, FZ + 10.2 + u * 0.9), V(FX, 1.2, FZ + 1.5 + u * 0.9), V(FX, 1.2, FZ + 1.5 + u * 0.9), 0.02); day.focus(7, 0.0005); items(KIDS[1], NB[2]); });
  // 8. which is when I realized: he can read every breath in town... except one
  shot(S0(8), day, (t) => { place(hero, HX + 0.4, 0, -0.3); P(hero, t, [[S0(8), 'neutral'], [MID(8, 0.5), 'suspicious'], [MID(8, 0.8), 'determined']], gesture('think', t, S0(8) + 0.3, D(8) * 0.7), 1); B(hero, '', t, MID(8, 0.75));
    label = t > MID(8, 0.75) ? 'EXCEPT ONE' : null; close(day, hero, t, S0(8), S1(8) + 0.3, 2.8, 2.1, 0.3, 0.1); items(hero); });
  // 9. so I collected every kid's piggy bank, wrote down every wish, and walked into his store alone
  shot(S0(9), ind, (t) => { place(hero, KT.x + 1.6, KT.z + 1.8, 0.5); P(hero, t, [[S0(9), 'determined']], gesture('pointUp', t, S0(9) + 0.3, D(9) * 0.6), 1); label = 'EVERY WISH'; camLerp(ind, t, S0(9), MID(9, 0.62), V(KT.x + 2.6, 2.4, KT.z + 6.0), V(KT.x + 2.2, 2.3, KT.z + 5.2), V(KT.x, 1.6, KT.z - 1.5), V(KT.x, 1.6, KT.z - 1.5), 0.02); ind.focus(5.5, 0.0005); items(hero); });
  shot(MID(9, 0.62), day, (t) => { const b1 = MID(9, 0.62); place(hero, DOOR.x - 0.2, DOOR.z + 3.2 + (S1(9) + 0.3 - t) * 0.8, Math.PI); hero.pose({ t, gait: 1, dist: t * 0.8, blink: autoBlink(t, 1), ...exprAt(t, [[b1, 'determined']]) }); label = 'ALONE';
    camLerp(day, t, b1, S1(9) + 0.3, V(FX + 0.6, 1.4, FZ + 9.5), V(FX + 0.6, 1.4, FZ + 8.8), V(FX, 1.6, FZ - 2), V(FX, 1.6, FZ - 2), 0.02); day.focus(6, 0.0005); items(hero); });
  // 10. Mister Crane leaned in, stared at my fog... nothing. He started to sweat
  shot(S0(10), day, (t) => { const ts = MID(10, 0.65); place(crane, DOOR.x + 0.8, DOOR.z + 0.4, -Math.PI / 2 + 0.25); place(hero, DOOR.x - 1.2, DOOR.z + 0.6, Math.PI / 2 - 0.2);
    P(crane, t, [[S0(10), 'suspicious'], [MID(10, 0.4), 'confused'], [ts, 'nervous']], gesture('sneak', t, S0(10), D(10)), 7, { lean: 0.15, shake: t > ts ? 0.4 : 0 }); P(hero, t, [[S0(10), 'blank']], null, 1); B(hero, '', t, S0(10) + 0.2);
    label = t > ts ? 'SWEAT' : t > MID(10, 0.4) ? 'NOTHING' : null; camLerp(day, t, S0(10), S1(10) + 0.3, V(FX - 0.3, 1.9, FZ + 4.4), V(FX - 0.3, 1.85, FZ + 3.8), V(FX - 0.2, 1.6, FZ - 1.6), V(FX - 0.2, 1.6, FZ - 1.6), 0.02); day.focus(4, 0.0008); items(crane, hero); });
  // 11. I picked up a drone, then a doll, then forty other things (store interior, the pile grows)
  shot(S0(11), ind, (t) => { const k = clamp((t - S0(11)) / D(11)); place(hero, 40.2, -1.6, 0.25); P(hero, t, [[S0(11), 'smug'], [MID(11, 0.6), 'determined']], gesture('hold', t, S0(11), D(11) + 0.5), 1);
    pile.visible = true; pile.children.forEach((b, i) => { b.visible = i < 1 + Math.floor(k * 8); }); pile.position.copy(hero.root.localToWorld(V(0, 0.95 * hero.height / 2.34, 0.9 * hero.height / 2.34))); pile.rotation.y = hero.root.rotation.y;
    place(crane, 42.4, -3.0, -0.4); P(crane, t, [[S0(11), 'confused'], [MID(11, 0.7), 'scared']], gesture('holdHead', t, MID(11, 0.6), D(11)), 7);
    label = k < 0.3 ? 'A DRONE' : k < 0.55 ? 'A DOLL' : '+ 40 THINGS'; camLerp(ind, t, S0(11), S1(11) + 0.3, V(39.0, 2.2, 5.0), V(39.2, 2.1, 4.2), V(41.0, 1.5, -2.2), V(41.0, 1.6, -2.2), 0.02); ind.focus(5.5, 0.0005); items(hero, crane, { name: 'pile', obj: pile }); });
  // 12. so he couldn't raise a single price
  shot(S0(12), ind, (t) => { place(crane, 42.4, -3.0, 0.1); P(crane, t, [[S0(12), 'scared'], [MID(12, 0.5), 'sad']], gesture('facepalm', t, S0(12) + 0.1, D(12) + 0.4), 7); label = 'NOT ONE PRICE';
    close(ind, crane, t, S0(12), S1(12) + 0.3, 2.9, 2.4, -0.3, 0.1); items(crane); });
  // 13. by Christmas Eve every kid had exactly what their breath said; Crane at his empty door breathing "a new job"
  shot(S0(13), day, (t) => { const b1 = MID(13, 0.5);
    if (t < b1) { KIDS.forEach((c, i) => { place(c, HX + [-0.8, 0.6, 1.8][i], -4 - i * 1.6, [0.4, 0, -0.4][i]); P(c, t, [[S0(13), 'excited'], [S0(13) + 0.5 + 0.2 * i, 'laugh']], gesture(['cheer', 'jump', 'clap'][i], t, S0(13) + 0.2 * i, D(13)), i + 3); B(c, ['A DRONE!', 'A DOLL!', 'A ROBOT!'][i], t, S0(13) + 0.3 + 0.25 * i); });
      inHand(KIDS[0], gift, -0.4, 0.75, 0.55); label = 'CHRISTMAS EVE'; camLerp(day, t, S0(13), b1, V(HX + 0.4, 1.6, 4.4), V(HX + 0.4, 1.5, 3.6), V(HX + 0.6, 1.0, -5), V(HX + 0.6, 1.0, -5), 0.03); day.focus(6, 0.0005); items(...KIDS); }
    else { place(crane, DOOR.x, DOOR.z + 0.3, 0); P(crane, t, [[b1, 'sad']], gesture('slump', t, b1, D(13)), 7); B(crane, 'A NEW JOB', t, b1 + 0.4); label = 'EMPTY STORE'; close(day, crane, t, b1, S1(13) + 0.3, 3.4, 2.8, 0.25, 0.1); items(crane); } });
  // 14. that night, for the first time, my breath spelled something. just one word
  shot(S0(14), day, (t) => { place(hero, HX + 0.4, -10, 0.3); P(hero, t, [[S0(14), 'neutral'], [MID(14, 0.5), 'surprised']], gesture('pointDown', t, MID(14, 0.4), D(14)), 1); B(hero, '...', t, MID(14, 0.45));
    label = 'FIRST TIME EVER'; close(day, hero, t, S0(14), S1(14) + 0.3, 2.9, 2.2, 0.3, 0.1); items(hero); });
  // 15. socks: give all your money away and your feet get really cold
  shot(S0(15), day, (t) => { place(hero, HX + 0.4, -10, 0.3); P(hero, t, [[S0(15), 'shock'], [MID(15, 0.45), 'embarrassed'], [MID(15, 0.8), 'laugh']], gesture('shrug', t, MID(15, 0.5), D(15) * 0.5), 1, { shake: 0.35 }); B(hero, 'SOCKS', t, S0(15) + 0.05);
    label = 'SOCKS'; close(day, hero, t, S0(15), S1(15) + 0.3, 2.6, 2.9, -0.3, 0.1); items(hero); });
  // 16. but that wasn't the strangest rule in this town
  shot(S0(16), day, (t) => { place(hero, HX + 0.4, -6, 0.2); P(hero, t, [[S0(16), 'suspicious'], [MID(16, 0.6), 'nervous']], gesture('lookAround', t, S0(16), D(16)), 1); label = 'NOT THE STRANGEST RULE';
    close(day, hero, t, S0(16), S1(16) + 0.3, 3.2, 2.5, -0.3, 0.1); items(hero); });
  shot(S0(17), day, (t) => hook(t, S0(17), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); [gift, socks, pile].forEach((o) => { o.visible = false; });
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
      for (const [c, txt, t0, kind] of bubbles) { if (kind !== 'breath') continue; const cr = new THREE.Vector3(1, 0, 0).applyQuaternion(curStage.camera.quaternion), sc = c.height / 2.34; const q = proj({ getWorldPosition: (v) => v.copy(headP(c)).add(V(0, -0.3 * sc, 0)).addScaledVector(cr, 0.62 * sc) }); if (!q) continue; const u = clamp((t - t0) / 0.5), s = backOut(u); if (s <= 0.01) continue;
        const rise = W * 0.05 * Math.min(1, (t - t0) / 1.5); ctx.font = `900 ${W * 0.062}px Nunito`; const hw = Math.max(W * 0.14, ctx.measureText(txt).width + W * 0.09) / 2 + W * 0.02, x = Math.max(hw, Math.min(W - hw, q[0] + hw * 0.7 + Math.sin(t * 1.7) * W * 0.006)), y = Math.max(H * 0.2, Math.min(q[1] - rise, H * 0.56));
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = 0.9; ctx.font = `900 ${W * 0.062}px Nunito`; const w = Math.max(W * 0.16, ctx.measureText(txt).width + W * 0.1), h = W * 0.13;
        ctx.fillStyle = 'rgba(232,242,255,0.92)'; for (const [dx, dy, r] of [[-0.32, 0.05, 0.42], [0, -0.12, 0.5], [0.3, 0.04, 0.44], [-0.12, 0.2, 0.36], [0.16, 0.22, 0.36]]) { ctx.beginPath(); ctx.ellipse(w * dx, h * dy, w * r * 0.62, h * r * 1.05, 0, 0, 7); ctx.fill(); }
        for (const [dx, dy, r] of [[-0.55, 0.55, 0.012], [-0.66, 0.78, 0.008]]) { ctx.beginPath(); ctx.arc(w * dx, h * dy, W * r, 0, 7); ctx.fill(); }
        if (txt) { ctx.globalAlpha = 1; ctx.fillStyle = '#1d3a78'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, h * 0.04); } ctx.restore(); }
      for (const [c, txt, t0, kind] of bubbles) { if (kind === 'breath') continue; const q = proj(c, 0.75); if (!q) continue; const s = backOut(clamp((t - t0) / 0.3)); if (s <= 0.01) continue; const shake = kind === 'loud' ? Math.sin(t * 40) * W * 0.004 : 0;
        ctx.font = `900 ${W * 0.048}px Nunito`; const ww = ctx.measureText(txt).width / 2 + W * 0.07; ctx.save(); ctx.translate(Math.max(ww, Math.min(W - ww, q[0] + shake)), Math.max(H * 0.21, Math.min(q[1], H * 0.5))); ctx.scale(s, s); ctx.font = `900 ${W * 0.048}px Nunito`;
        const bg = kind === 'lock' ? '#0E1630' : kind === 'loud' ? '#FFB547' : '#ffffff', fg = kind === 'lock' ? '#4FD6E8' : '#0E1630';
        const w = ctx.measureText(txt).width + W * (kind === 'lock' ? 0.13 : 0.07), h = W * 0.1; ctx.fillStyle = bg; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, h / 2); ctx.fill(); ctx.stroke();
        for (const [dx, dy, r] of [[-0.12, 0.16, 0.016], [-0.18, 0.3, 0.01]]) { ctx.beginPath(); ctx.arc(w * dx, h * dy, W * r, 0, 7); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tx = kind === 'lock' ? W * 0.03 : 0; ctx.fillText(txt, tx, -h / 2 + h * 0.04);
        if (kind === 'lock') { const lx = -w / 2 + W * 0.055, ly = -h / 2; ctx.fillStyle = '#FFB547'; ctx.fillRect(lx - W * 0.018, ly - W * 0.004, W * 0.036, W * 0.028); ctx.strokeStyle = '#FFB547'; ctx.lineWidth = W * 0.007; ctx.beginPath(); ctx.arc(lx, ly - W * 0.006, W * 0.012, Math.PI, 0); ctx.stroke(); }
        ctx.restore(); }
      const pill = (txt) => { const y = H * 0.12; ctx.save(); ctx.font = `900 ${W * 0.065}px Nunito`; const w = ctx.measureText(txt).width + W * 0.1, h = W * 0.12; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${0.8 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['breath', 'want', 'except', 'nap', 'summer', 'dog', 'lie', 'perfect', 'fog', 'socks', 'crane', 'toy', 'drone', 'doubled', 'triple', 'crying', 'broke', 'four', 'one', 'piggy', 'alone', 'nothing', 'sweat', 'forty', 'price', 'job', 'word', 'cold', 'strangest'] });
      if (t > S1(17) - 0.2) drawLogo(ctx, W * 0.5, H * 0.22, W * 0.16 * backOut(clamp((t - S1(17) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
