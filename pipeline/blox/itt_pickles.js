// In This Town ep.27 "everybody hears everybody's thoughts... except mine" (standalone sequel of the thoughts breakout):
// the first surprise party in town history, hidden behind the word PICKLES. Complete one-part story. Roblox style kit v7 (template: itt_forget.js).
import { THREE, makeStage, makeChar, buildTown, room, tree, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './pickles_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments shared with sound.py (same formulas there)
export const BEATS = { lock: MID(0, 0.75), crush: MID(2, 0.72), wish: MID(3, 0.6), secret: MID(4, 0.6), loud: MID(7, 0.5), cake: MID(8, 0.5), balloons: MID(9, 0.35), almost: MID(10, 0.5), rule: MID(11, 0.7), crazy: MID(14, 0.5), jump: S0(17) + 0.15, scream: S0(18) + 0.1, pickle: MID(20, 0.55), bday: MID(21, 0.6) };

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

  // ---------- props ----------
  const pickle = (len = 0.7, r = 0.16) => { const g = new THREE.Group(), c = '#5a8f2a'; g.add(cyl(r, r, len, c, { rough: 0.6 })); for (const s of [-1, 1]) g.add(at(ball(r, c, { rough: 0.6 }), 0, s * len / 2, 0)); for (let k = 0; k < 10; k++) g.add(at(ball(r * 0.22, '#7fb33a'), Math.sin(k * 2.4) * r, (k / 9 - 0.5) * len * 0.9, Math.cos(k * 2.4) * r)); return g; };
  const balloon = (c) => { const g = new THREE.Group(); const b = ball(0.42, c, { coat: 1, rough: 0.2 }); b.scale.set(1, 1.18, 1); b.position.y = 2.9; g.add(b); g.add(at(rbox(0.015, 1.4, 0.015, '#f4f4f4', 0.005, { cast: false }), 0, 1.9, 0)); return g; };
  const bunch = new THREE.Group(); ['#e63946', '#3a86ff', '#ffb703'].forEach((c, k) => { const b = balloon(c); b.position.set((k - 1) * 0.5, (k % 2) * 0.3, 0); b.rotation.z = (k - 1) * 0.15; bunch.add(b); }); DS.add(bunch);
  const gift = new THREE.Group(); gift.add(at(rbox(0.6, 0.45, 0.45, '#9b5de5', 0.04), 0, 0, 0)); gift.add(at(rbox(0.62, 0.47, 0.1, '#FFB547', 0.02), 0, 0, 0)); gift.add(at(rbox(0.1, 0.47, 0.47, '#FFB547', 0.02), 0, 0, 0)); DS.add(gift);
  const handPick = pickle(0.6, 0.13); DS.add(handPick);
  // town square + bakery (x=-60)
  const FX = -60, FZ = -22;
  DS.add(at(rbox(30, 0.05, 28, '#d9d4c8', 0.02, { cast: false }), FX, 0.03, FZ + 3));
  const bakery = new THREE.Group(); bakery.add(at(rbox(5, 4, 3, '#e8d2a6', 0.05), 0, 2, 0)); bakery.add(at(rbox(5.4, 0.5, 3.4, '#b23a2f', 0.06), 0, 4.2, 0)); { const s = sign('BAKERY', '#b23a2f', '#ffffff', 3, 0.7, 0.6); s.position.set(0, 3.4, 1.52); bakery.add(s); }
  bakery.add(at(rbox(1.2, 2.2, 0.06, '#7a5232', 0.03), -1.4, 1.1, 1.52)); bakery.add(at(rbox(1.8, 1.2, 0.06, '#a9dcff', 0.02, { emissive: '#6fc3ff', ei: 0.2 }), 1.1, 1.7, 1.52)); bakery.position.set(FX, 0, FZ - 4); DS.add(bakery);
  logoOn(DS, FX + 3.2, 2.6, FZ - 2.45, 0.9);
  const crate = at(rbox(1.2, 0.6, 1.0, '#b9793d', 0.04), FX, 0.3, FZ + 3.5); DS.add(crate);
  const ruleSign = new THREE.Group(); ruleSign.add(at(rbox(0.08, 2.2, 0.08, '#7a5232', 0.02), 0, 1.1, 0)); { const s = sign('THINK: PICKLES', '#5a8f2a', '#ffffff', 1.9, 0.75, 0.45); s.position.set(0, 2.2, 0.06); ruleSign.add(s); ruleSign.add(at(rbox(2.0, 0.85, 0.06, '#3f6b1d', 0.02), 0, 2.2, 0.01)); } DS.add(ruleSign);
  // the park (end of the street): trees to hide behind, table, banner, pickle cake
  const PK = V(-4, 0, 64);
  DS.add(at(rbox(18, 0.04, 16, '#6db35a', 0.02, { cast: false }), PK.x, 0.02, PK.z + 3));
  const TREES = [[-4.4, 0], [0, 0.6], [4.4, 0]]; const treeM = TREES.map(([x, z], k) => { const tr = tree(PK.x + x, PK.z + z, 0.85, k + 5); DS.add(tr); return tr; });
  const TB = V(PK.x, 0, PK.z + 5.5); DS.add(at(rbox(3.2, 0.14, 1.4, '#b9793d', 0.04), TB.x, 1.15, TB.z)); for (const s of [-1, 1]) DS.add(at(rbox(0.14, 1.1, 1.2, '#7a5232', 0.03), TB.x + s * 1.4, 0.56, TB.z));
  { const b = sign('SURPRISE, MOM!', '#e63946', '#ffffff', 5.6, 0.9, 0.55); b.position.set(PK.x, 4.6, PK.z + 7.2); DS.add(b); for (const s of [-1, 1]) DS.add(at(cyl(0.07, 0.07, 5.0, '#7a5232'), PK.x + s * 3.0, 2.5, PK.z + 7.25)); }
  logoOn(DS, PK.x + 3.0, 1.6, PK.z + 7.3, 0.9);
  const cakeP = new THREE.Group(); { const p = pickle(1.5, 0.42); p.rotation.z = Math.PI / 2; p.position.y = 0.42; cakeP.add(p); cakeP.add(at(cyl(0.95, 0.95, 0.08, '#f4f4f4'), 0, 0.02, 0)); for (const x of [-0.4, 0, 0.4]) { cakeP.add(at(cyl(0.025, 0.025, 0.3, '#ff8fb1'), x, 0.98, 0)); cakeP.add(at(ball(0.04, '#FFB547', { emissive: '#FFB547', ei: 1.5 }), x, 1.16, 0)); } }
  cakeP.position.set(TB.x, 1.22, TB.z); DS.add(cakeP);
  const parkBal = [-2.2, 2.2].map((x) => { const b = bunch.clone(); b.position.set(TB.x + x, 0, TB.z + 0.6); DS.add(b); return b; });
  // ---------- indoor: kitchen (x=0) and the hero's plan room (x=40) ----------
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.8, wall: '#f2e6c9', floor: '#8a5a33' }); light(IS, 0);
  IS.add(at(rbox(5, 1.1, 1.0, '#f4f1ea', 0.04), -2.5, 0.55, -4.4)); IS.add(at(rbox(5.1, 0.1, 1.1, '#3a3d44', 0.02), -2.5, 1.12, -4.4));
  const KT = V(0, 0, -1.2); IS.add(at(rbox(3.0, 0.14, 1.6, '#7a4a2a', 0.04), KT.x, 1.0, KT.z)); for (const [x, z] of [[-1.3, -0.6], [1.3, -0.6], [-1.3, 0.6], [1.3, 0.6]]) IS.add(at(rbox(0.14, 1.0, 0.14, '#5a3a22', 0.03), KT.x + x, 0.5, KT.z + z));
  for (const x of [-0.9, 0.9]) { IS.add(at(cyl(0.3, 0.26, 0.05, '#f4f4f4'), KT.x + x, 1.1, KT.z)); IS.add(at(cyl(0.14, 0.14, 0.04, '#ffd23f'), KT.x + x, 1.14, KT.z)); }
  logoOn(IS, -4.2, 3.0, -4.88, 1.0);
  room(IS, { w: 12, d: 10, window: 'left', wall: '#cfe3e8', floor: '#a7713f' }).group.position.x = 40; light(IS, 40);
  { const s = sign('TOP SECRET', '#d62828', '#ffffff', 3.4, 0.7, 0.6); s.position.set(40, 3.9, -4.88); IS.add(s); }
  const board = decal(textTex((c, w, h) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a5232'; c.lineWidth = 24; c.strokeRect(0, 0, w, h); c.fillStyle = '#0E1630'; c.font = `900 ${h * 0.1}px Nunito`; c.textAlign = 'center';
    c.fillText('SURPRISE PARTY', w / 2, h * 0.2); c.fillText('FOR MOM', w / 2, h * 0.32); c.font = `800 ${h * 0.075}px Nunito`; c.textAlign = 'left'; ['1. BAKER - CAKE', '2. BALLOONS', '3. THE WHOLE STREET', '4. SATURDAY - PARK'].forEach((l, k) => c.fillText(l, w * 0.1, h * (0.5 + k * 0.12))); }, 768, 640), 3.6, 3.0);
  board.position.set(40, 2.3, -4.88); IS.add(board); logoOn(IS, 43.4, 3.2, -4.85, 0.9);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#3a2618', hair2: '#5a3a22', style: 'blkSwoop', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkLong', shirt: '#e76f51', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#3d5a80' });
  const dad = makeChar({ name: 'dad', skin: PAL.skins[2], hair: '#2b1d14', style: 'blkBuzz', shirt: '#3a86ff', face: 'blkTired', moustache: true, pants: '#3a3d44', glasses: true });
  const baker = makeChar({ name: 'baker', skin: PAL.skins[3], hair: '#c9a046', style: 'blkBuzz', shirt: '#f4f4f4', face: 'blkSharp', pants: '#f4f4f4', hat: 'beanie', hatColor: '#f4f4f4' });
  const NB = [
    makeChar({ name: 'n1', skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkBob', shirt: '#9b5de5', face: 'blkWide', lash: true, pants: '#3a3d44' }),
    makeChar({ name: 'n2', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#2a9d8f', face: 'blkSmug', pants: '#26262c', hat: 'cap', hatColor: '#e63946' }),
    makeChar({ name: 'n3', skin: PAL.skins[5], hair: '#2b1d14', style: 'blkSwoop', shirt: '#ffb703', top: 'hoodie', face: 'blkSharp', pants: '#26262c' }),
  ];
  const KIDS = [
    makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[0], hair: '#d9a441', style: 'blkMessy', shirt: '#7bc043', face: 'blkSmug' }),
    makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[3], hair: '#1d1b1f', hair2: '#33241a', style: 'blkLong', shirt: '#ff8fb1', face: 'blkWide', lash: true }),
  ];
  const TOWN = [...NB, baker, dad, ...KIDS];
  const ALL = [hero, mom, dad, baker, ...NB, ...KIDS];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = day, curItems = [], sparks = [], label = null, flashA = 0, bubbles = [];
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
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

  // 0 + 23. hook: the hero on his street, everybody's thought bubbles pop up, his own is LOCKED (last shot loops into this)
  const hook = (t, a, b, back) => { place(hero, HX + 0.4, 2, 0.25); P(hero, t, [[a, 'neutral'], [a + 1.0, 'smug']], gesture('shrug', t, a + 1.2, 1.4), 1);
    NB.forEach((c, i) => { place(c, HX + [-1.2, 1.4, -0.4][i], -4 - i * 2.2, [0.3, -0.4, 0.1][i]); P(c, t, [[a, 'neutral']], gesture(['think', 'wave', 'nodYes'][i], t, a + 0.2 * i, 1.6), i + 3);
      bubble(c, back ? 'PICKLES' : ['LUNCH?', 'I\'M LATE', 'NICE HAT'][i], t, a + 0.3 + 0.25 * i); });
    bubble(hero, 'LOCKED', t, a + 0.9, 1e9, 'lock');
    if (back) camLerp(day, t, a, b, V(HX + 1.3, 1.9, 6.4), V(HX + 1.1, 1.8, 7.2), V(HX + 0.2, 1.4, -2), V(HX + 0.2, 1.4, -2), 0.02); else camLerp(day, t, a, b, V(HX + 1.1, 1.8, 7.2), V(HX + 1.3, 1.9, 6.4), V(HX + 0.2, 1.4, -2), V(HX + 0.2, 1.4, -2), 0.02);
    day.focus(5, 0.0006); items(hero, ...NB); label = t > BEATS.lock - (back ? 1e9 : 0) && !back ? 'EXCEPT ME' : null; };
  shot(0, day, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. so there has never been a single surprise party (a kid hides a gift, the birthday kid already knows)
  shot(S0(1), day, (t) => { place(KIDS[0], HX - 0.3, -5, Math.PI / 2 - 0.3); place(KIDS[1], HX + 0.9, -5, -Math.PI / 2 + 0.3); inHand(KIDS[0], gift, -0.4, 0.75, -0.55); P(KIDS[0], t, [[S0(1), 'excited'], [MID(1, 0.5), 'sad']], null, 3); P(KIDS[1], t, [[S0(1), 'blank'], [MID(1, 0.45), 'embarrassed']], gesture('shrug', t, MID(1, 0.45), D(1) * 0.5), 4);
    bubble(KIDS[0], 'A YO-YO!', t, S0(1) + 0.3); bubble(KIDS[1], 'I KNOW...', t, MID(1, 0.4)); label = 'NO SURPRISES. EVER.';
    camLerp(day, t, S0(1), S1(1) + 0.3, V(HX + 0.3, 1.3, 0.6), V(HX + 0.3, 1.25, 0.0), V(HX + 0.3, 1.0, -5), V(HX + 0.3, 1.0, -5), 0.02); day.focus(4.5, 0.0008); items(KIDS[0], KIDS[1]); });
  // 2. you can't hide a gift, a cake... or a crush (three quick beats)
  shot(S0(2), day, (t) => { const b1 = MID(2, 0.3), b2 = MID(2, 0.6);
    if (t < b1) { place(dad, HX + 0.5, -10, 0.3); inHand(dad, gift, -0.4, 0.75, -0.6); P(dad, t, [[S0(2), 'nervous']], gesture('sneak', t, S0(2), b1 - S0(2)), 5); bubble(dad, 'GIFT IN MY BACK', t, S0(2) + 0.1); close(day, dad, t, S0(2), b1, 3.2, 2.8, 0.4, 0.1); items(dad); }
    else if (t < b2) { place(baker, FX - 0.8, FZ, 0.4); P(baker, t, [[b1, 'nervous']], gesture('coverMouth', t, b1, b2 - b1), 6); bubble(baker, 'HIDDEN CAKE', t, b1 + 0.1); close(day, baker, t, b1, b2, 3.0, 2.6, 0.3, 0.1); items(baker); }
    else { place(KIDS[0], HX - 0.6, -6, 1.2); place(KIDS[1], HX + 1.4, -6, -1.2); P(KIDS[0], t, [[b2, 'nervous'], [BEATS.crush, 'embarrassed']], gesture('coverMouth', t, BEATS.crush, 1), 3); P(KIDS[1], t, [[b2, 'neutral'], [BEATS.crush + 0.2, 'embarrassed']], null, 4);
      bubble(KIDS[0], 'I LIKE MIA', t, b2 + 0.1); headSpark(KIDS[1], t, BEATS.crush + 0.2); camLerp(day, t, b2, S1(2) + 0.3, V(HX + 0.4, 1.3, -1.2), V(HX + 0.4, 1.25, -1.9), V(HX + 0.4, 1.1, -6), V(HX + 0.4, 1.1, -6), 0.02); day.focus(4.5, 0.0008); items(KIDS[0], KIDS[1]); } });
  // 3. last week, my mom said she wished someone would surprise her, just once (kitchen)
  shot(S0(3), ind, (t) => { place(mom, KT.x - 0.9, KT.z - 1.3, 0, 0.3); mom.pose({ t, sit: 1, blink: autoBlink(t, 2), talk: t < MID(3, 0.8) ? 0.6 : 0, ...exprAt(t, [[S0(3), 'neutral'], [BEATS.wish, 'sad']]), ...mixPose(gesture('think', t, MID(3, 0.3), D(3) * 0.6)) });
    bubble(mom, 'JUST ONCE...', t, BEATS.wish); close(ind, mom, t, S0(3), S1(3) + 0.3, 3.0, 2.5, 0.35, 0.15); items(mom); });
  // 4. and I'm the only person in town who can keep a secret (hero close-up, LOCKED bubble)
  shot(S0(4), ind, (t) => { place(hero, KT.x + 1.6, KT.z + 1.4, -0.6); P(hero, t, [[S0(4), 'neutral'], [BEATS.secret, 'determined']], gesture('proud', t, BEATS.secret, D(4) * 0.5), 1); bubble(hero, 'LOCKED', t, BEATS.secret - 0.2, 1e9, 'lock'); headSpark(hero, t, BEATS.secret);
    close(ind, hero, t, S0(4), S1(4) + 0.3, 2.6, 2.1, 0.3, 0.1); items(hero); });
  // 5. so I made a plan: a surprise party for Mom, the first one ever (plan board)
  shot(S0(5), ind, (t) => { place(hero, 41.2, -3.2, 0.4); P(hero, t, [[S0(5), 'determined'], [MID(5, 0.7), 'excited']], gesture('point', t, S0(5) + 0.3, D(5) * 0.7), 1); label = t > MID(5, 0.65) ? 'FIRST ONE EVER' : null;
    camLerp(ind, t, S0(5), S1(5) + 0.3, V(39.6, 2.2, 3.4), V(39.8, 2.1, 2.4), V(40.2, 2.0, -4.5), V(40.2, 2.0, -4.5), 0.02); ind.focus(6, 0.0005); items(hero); });
  // 6. but I needed help: a baker, balloons, and the whole street (square)
  shot(S0(6), day, (t) => { place(baker, FX - 1.6, FZ + 0.5, 0.3); P(baker, t, [[S0(6), 'neutral'], [MID(6, 0.4), 'happy']], gesture('nodYes', t, MID(6, 0.35), 1), 6); place(NB[0], FX + 1.4, FZ + 0.6, -0.3); P(NB[0], t, [[S0(6), 'happy']], gesture('wave', t, MID(6, 0.55), 1.2), 3);
    bunch.visible = true; bunch.position.copy(NB[0].root.localToWorld(V(-0.3, 0, 0.45))); place(hero, FX, FZ + 4.2, Math.PI); P(hero, t, [[S0(6), 'excited']], gesture('point', t, S0(6) + 0.2, D(6) * 0.6), 1);
    camLerp(day, t, S0(6), S1(6) + 0.3, V(FX - 5.0, 1.9, FZ + 7.0), V(FX - 4.4, 1.8, FZ + 6.2), V(FX + 0.2, 1.3, FZ + 1.6), V(FX + 0.2, 1.4, FZ + 1.6), 0.02); day.focus(8, 0.0004); items(hero, baker, NB[0]); });
  // 7. and everyone I asked started thinking about it, really loudly (bubbles everywhere, hero facepalms)
  shot(S0(7), day, (t) => { const tl = BEATS.loud; [baker, ...NB].forEach((c, i) => { place(c, FX - 3.0 + i * 2.0, FZ + 0.6 + (i % 2) * 1.2, 0.2 * (1.5 - i)); P(c, t, [[S0(7), 'excited']], gesture(['clap', 'cheer', 'armsOut', 'jump'][i], t, S0(7) + 0.15 * i, D(7)), i + 3); bubble(c, ['CAKE!', 'PARTY!', 'SURPRISE!', 'SHHH!'][i], t, S0(7) + 0.25 * i, 1e9, 'loud'); });
    place(hero, FX, FZ + 4.4, Math.PI); P(hero, t, [[S0(7), 'happy'], [tl, 'shock']], gesture('facepalm', t, tl + 0.2, D(7)), 1);
    camLerp(day, t, S0(7), S1(7) + 0.3, V(FX - 6.0, 2.2, FZ + 8.6), V(FX - 5.4, 2.0, FZ + 7.8), V(FX + 0.3, 1.3, FZ + 1.8), V(FX + 0.3, 1.3, FZ + 1.8), 0.04); day.focus(9, 0.0004); label = 'LOUDLY'; items(hero, baker, ...NB); });
  // 8. the baker thought "chocolate cake", right in front of her
  shot(S0(8), day, (t) => { const tc = BEATS.cake; place(baker, FX - 1.0, FZ + 0.6, 1.0); place(mom, FX + 1.2, FZ + 1.0, -1.2); P(baker, t, [[S0(8), 'smile'], [tc + 0.3, 'nervous']], gesture('coverMouth', t, tc + 0.3, D(8)), 6); P(mom, t, [[S0(8), 'neutral'], [tc + 0.2, 'suspicious']], gesture('think', t, tc + 0.2, D(8)), 2);
    bubble(baker, 'CHOCOLATE CAKE', t, tc, 1e9, 'loud'); headSpark(mom, t, tc + 0.2);
    camLerp(day, t, S0(8), S1(8) + 0.3, V(FX + 0.1, 1.8, FZ + 7.4), V(FX + 0.1, 1.7, FZ + 6.4), V(FX + 0.1, 1.4, FZ + 0.9), V(FX + 0.1, 1.4, FZ + 0.9), 0.02); day.focus(6, 0.0006); items(baker, mom); });
  // 9. Dad thought "balloons, balloons, balloons", at breakfast (kitchen table)
  shot(S0(9), ind, (t) => { const tb = BEATS.balloons; place(mom, KT.x - 0.9, KT.z - 1.3, 0, 0.3); place(dad, KT.x + 0.9, KT.z - 1.3, 0, 0.3); mom.pose({ t, sit: 1, blink: autoBlink(t, 2), ...exprAt(t, [[S0(9), 'neutral'], [tb + 0.5, 'suspicious']]), look: t > tb + 0.4 ? -0.5 : 0 });
    dad.pose({ t, sit: 1, blink: autoBlink(t, 5), ...exprAt(t, [[S0(9), 'happy'], [MID(9, 0.8), 'nervous']]) }); ['BALLOONS', 'BALLOONS!', 'BALLOONS!!'].forEach((b, k) => { if (t > tb + k * 0.45 && t < tb + k * 0.45 + 0.5) bubbles.push([dad, b, tb + k * 0.45, 'loud']); }); if (t > tb + 1.35) bubbles.push([dad, 'BALLOONS!!', tb + 1.35, 'loud']);
    place(hero, KT.x + 2.4, KT.z + 0.6, -1.2); P(hero, t, [[S0(9), 'neutral'], [tb + 0.2, 'shock']], gesture('panic', t, tb + 0.3, D(9)), 1);
    camLerp(ind, t, S0(9), S1(9) + 0.3, V(0.6, 2.2, 4.8), V(0.4, 2.0, 4.0), V(0.2, 1.3, -1.8), V(0.2, 1.3, -1.8), 0.02); ind.focus(5.5, 0.0006); items(mom, dad, hero); });
  // 10. Mom almost heard everything (slow push on her narrowing eyes)
  shot(S0(10), ind, (t) => { place(mom, KT.x - 0.9, KT.z - 1.3, 0, 0.3); mom.pose({ t, sit: 1, blink: autoBlink(t, 2), ...exprAt(t, [[S0(10), 'suspicious']]), eyeX: Math.sin(t * 3) * 0.6 }); label = 'ALMOST';
    close(ind, mom, t, S0(10), S1(10) + 0.3, 2.4, 1.8, 0.1, 0.05, 0.02); items(mom); });
  // 11. so I gave the whole town one rule: when she's near you, think about pickles (hero on a crate)
  shot(S0(11), day, (t) => { const tr = BEATS.rule; place(hero, FX, FZ + 3.5, 0, 0.6); hero.pose({ t, blink: autoBlink(t, 1), talk: 0.8, ...exprAt(t, [[S0(11), 'determined'], [tr, 'excited']]), ...mixPose(gesture('pointUp', t, S0(11) + 0.2, MID(11, 0.6) - S0(11)), gesture('hold', t, tr, D(11))) });
    if (t > tr) inHand(hero, handPick, -0.7, 1.75, 0.55); ruleSign.visible = true; ruleSign.position.set(FX + 1.8, 0, FZ + 3.2); sparkAt(pt(FX + 1.8, 2.4, FZ + 3.3), t, tr); label = t > tr ? 'THE RULE' : null;
    TOWN.slice(0, 4).forEach((c, i) => { place(c, FX - 3 + i * 2.0, FZ + 7.6 + (i % 2) * 0.9, Math.PI + 0.2 * (i - 1.5)); P(c, t, [[S0(11), 'neutral'], [tr + 0.1 * i, 'confused']], null, i + 3); });
    if (t < MID(11, 0.6)) close(day, hero, t, S0(11), MID(11, 0.6), 3.0, 2.6, 0.2, 0.0); else camLerp(day, t, MID(11, 0.6), S1(11) + 0.3, V(FX + 1.0, 3.6, FZ - 1.5), V(FX + 1.0, 3.4, FZ - 1.0), V(FX, 1.0, FZ + 6.5), V(FX, 1.0, FZ + 6.5), 0.02);
    items(hero, ...TOWN.slice(0, 4)); });
  // 12. only pickles, nothing else (everyone nods, PICKLES bubbles)
  shot(S0(12), day, (t) => { TOWN.slice(0, 5).forEach((c, i) => { place(c, FX - Math.floor(i / 3) * 1.9, FZ + 6.2 + (i % 3) * 2.2 + Math.floor(i / 3) * 1.1, Math.PI / 2 + 0.15 * (i % 3 - 1)); P(c, t, [[S0(12), 'determined']], gesture('nodYes', t, S0(12) + 0.1 * i, D(12)), i + 3); bubble(c, 'PICKLES', t, S0(12) + 0.12 * i); });
    camLerp(day, t, S0(12), S1(12) + 0.3, V(FX + 11, 2.4, FZ + 8.4), V(FX + 10, 2.2, FZ + 8.4), V(FX - 0.8, 1.4, FZ + 8.4), V(FX - 0.8, 1.4, FZ + 8.4), 0.02); day.focus(6.5, 0.0005); items(...TOWN.slice(0, 5)); });
  // 13. for three days, Mom walked around town hearing one word: pickles, everywhere (walk down the street, DAY 1-2-3)
  shot(S0(13), day, (t) => { const u = t - S0(13), z = -14 + u * 1.3; place(mom, HX, z, 0); mom.pose({ t, gait: 1, dist: u * 1.3, blink: autoBlink(t, 2), ...exprAt(t, [[S0(13), 'neutral'], [MID(13, 0.5), 'confused']]), look: 0.4 * Math.sin(t * 1.5) });
    [NB[0], NB[1], baker, KIDS[0]].forEach((c, i) => { const s = i % 2 ? 1 : -1; place(c, HX + s * 1.3, -6 - i * 2.2, s > 0 ? -1.2 : 1.2); P(c, t, [[S0(13), 'smile']], gesture('wave', t, S0(13) + 0.4 * i, 1.2), i + 3); bubble(c, 'PICKLES', t, S0(13) + 0.35 * i + 0.2); });
    label = ['DAY 1', 'DAY 2', 'DAY 3'][Math.min(2, Math.floor((t - S0(13)) / D(13) * 3))];
    camLerp(day, t, S0(13), S1(13) + 0.3, V(HX + 0.2, 1.8, -1.0), V(HX + 0.2, 1.7, -0.2), V(HX, 1.3, z), V(HX, 1.3, -8), 0.02); day.focus(6, 0.0005); items(mom, NB[0], NB[1], baker, KIDS[0]); });
  // 14. she thought everybody had gone completely crazy
  shot(S0(14), day, (t) => { place(mom, HX, -4, Math.PI - 0.2); P(mom, t, [[S0(14), 'confused'], [BEATS.crazy, 'disgusted']], gesture('holdHead', t, BEATS.crazy - 0.2, D(14)), 2); bubble(mom, 'WHY PICKLES?!', t, MID(14, 0.3)); headSpark(mom, t, BEATS.crazy);
    close(day, mom, t, S0(14), S1(14) + 0.3, 2.8, 2.3, -0.3, 0.1); items(mom); });
  // 15. then on Saturday, I asked her to come to the park
  shot(S0(15), day, (t) => { const u = t - S0(15); place(mom, -3.4, 50 + u * 1.2, 0); place(hero, -4.8, 51.2 + u * 1.2, 0); mom.pose({ t, gait: 1, dist: u * 1.2, blink: autoBlink(t, 2), ...exprAt(t, [[S0(15), 'suspicious']]) }); hero.pose({ t, gait: 1, dist: u * 1.2 + 1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(15), 'smile']]), look: -0.4 });
    label = 'SATURDAY'; camLerp(day, t, S0(15), S1(15) + 0.3, V(-4.0, 1.8, 58 + u * 1.2), V(-4.0, 1.7, 57.5 + u * 1.2), V(-4.1, 1.3, 50), V(-4.1, 1.3, 51), 0.02); day.focus(7, 0.0005); items(mom, hero); });
  // 16. fifty people hiding behind the trees, thinking pickles as hard as they could (crouched, bubbles)
  const hiders = TOWN.slice(0, 6);
  const HP = [[-5.4, 1.3], [-3.6, 1.4], [-0.8, 2.0], [1.0, 1.9], [3.6, 1.3], [5.2, 1.4]];
  shot(S0(16), day, (t) => { hiders.forEach((c, i) => { place(c, PK.x + HP[i][0], PK.z + HP[i][1], Math.PI + 0.15 * (i - 2.5)); P(c, t, [[S0(16), 'nervous'], [MID(16, 0.5) + 0.1 * i, 'determined']], gesture('sneak', t, S0(16), D(16) + 1), i + 3, { shake: 0.3 }); bubble(c, 'PICKLES', t, S0(16) + 0.2 + 0.15 * i); });
    place(mom, PK.x + 0.6, PK.z - 7, 0); place(hero, PK.x - 0.8, PK.z - 6.4, 0); P(mom, t, [[S0(16), 'suspicious']], null, 2); P(hero, t, [[S0(16), 'smug']], null, 1); label = '50 PEOPLE';
    camLerp(day, t, S0(16), S1(16) + 0.3, V(PK.x - 11.5, 2.7, PK.z + 4.8), V(PK.x - 10.8, 2.5, PK.z + 4.2), V(PK.x + 0.5, 0.9, PK.z - 1.5), V(PK.x + 0.5, 0.9, PK.z - 2), 0.02); day.focus(7, 0.0004); items(...hiders); });
  // 17. and then everybody jumped out: SURPRISE!
  const party = (t, e, g, ring = false) => { hiders.forEach((c, i) => { const x = PK.x + HP[i][0] * 0.95, z = PK.z - 1.4 - (i % 2) * 0.8; place(c, x, z, Math.PI + 0.12 * (i - 2.5)); P(c, t, e(i), g(i), i + 3, { hop: 0.12 * Math.abs(Math.sin(t * 6 + i)) }); }); };
  shot(S0(17), day, (t) => { const tj = BEATS.jump; party(t, (i) => [[S0(17), 'excited'], [tj + 0.05 * i, 'laugh']], (i) => gesture(i % 2 ? 'jump' : 'cheer', t, tj + 0.04 * i, D(17) + 0.5)); flashA = t > tj && t < tj + 0.3 ? 1 - (t - tj) / 0.3 : 0;
    for (let k = 0; k < 5; k++) sparkAt(pt(PK.x - 4 + k * 2, 3 + (k % 2), PK.z - 1), t, tj + 0.07 * k); label = 'SURPRISE!';
    camLerp(day, t, S0(17), S1(17) + 0.3, V(PK.x + 0.3, 1.6, PK.z - 9.5), V(PK.x + 0.3, 1.7, PK.z - 10.5), V(PK.x, 1.6, PK.z), V(PK.x, 1.8, PK.z), 0.06); day.focus(8, 0.0003); items(...hiders); });
  // 18. Mom screamed, then she cried, then she laughed
  shot(S0(18), day, (t) => { place(mom, PK.x + 0.6, PK.z - 5.2, Math.PI); mom.pose({ t, blink: autoBlink(t, 2), talk: t < MID(18, 0.3) ? 1 : 0, ...exprAt(t, [[S0(18), 'terrified'], [MID(18, 0.35), 'crying'], [MID(18, 0.7), 'laugh']]), ...mixPose(gesture('flinch', t, S0(18), D(18) * 0.3), gesture('coverMouth', t, MID(18, 0.35), D(18) * 0.3), gesture('clap', t, MID(18, 0.7), D(18) * 0.4)) });
    close(day, mom, t, S0(18), S1(18) + 0.3, 2.8, 2.2, 0.2, 0.1); items(mom); });
  // 19. the first surprise party this town had ever seen (wide, everyone around the table)
  shot(S0(19), day, (t) => { treeM[1].visible = false; hiders.forEach((c, i) => { place(c, TB.x + (i - 2.5) * 1.3, TB.z + 1.0 + (i % 2) * 0.6, Math.PI + 0.1 * (i - 2.5)); P(c, t, [[S0(19), 'laugh']], gesture(i % 2 ? 'cheer' : 'clap', t, S0(19) + 0.1 * i, D(19)), i + 3, { hop: 0.08 * Math.abs(Math.sin(t * 6 + i)) }); });
    place(mom, TB.x - 1.0, TB.z - 1.6, 2.6); place(hero, TB.x + 1.0, TB.z - 1.7, -2.6); P(mom, t, [[S0(19), 'happy']], gesture('armsOut', t, S0(19), D(19)), 2); P(hero, t, [[S0(19), 'proud']], gesture('proud', t, S0(19) + 0.3, D(19)), 1);
    label = 'FIRST SURPRISE EVER'; camLerp(day, t, S0(19), S1(19) + 0.3, V(TB.x - 0.4, 2.2, TB.z - 13), V(TB.x - 0.3, 2.3, TB.z - 11.5), V(TB.x, 1.4, TB.z), V(TB.x, 1.5, TB.z), 0.02); day.focus(10, 0.0002); items(mom, hero, ...hiders); });
  // 20. and the cake? shaped like a pickle, obviously
  shot(S0(20), day, (t) => { const tp = BEATS.pickle; place(mom, TB.x - 1.6, TB.z - 1.2, 0.7); P(mom, t, [[S0(20), 'surprised'], [tp + 0.2, 'laugh']], gesture('coverMouth', t, tp, D(20) * 0.5), 2); sparkAt(pt(TB.x, 1.9, TB.z), t, tp);
    if (t < tp - 0.1) camLerp(day, t, S0(20), tp - 0.1, V(TB.x + 1.0, 2.9, TB.z - 5.0), V(TB.x + 0.8, 2.7, TB.z - 4.3), V(TB.x, 1.5, TB.z), V(TB.x, 1.5, TB.z), 0.02); else camLerp(day, t, tp - 0.1, S1(20) + 0.3, V(TB.x + 3.6, 2.2, TB.z - 2.4), V(TB.x + 3.2, 2.1, TB.z - 2.0), V(TB.x, 1.45, TB.z), V(TB.x, 1.45, TB.z), 0.02);
    label = t > tp ? 'PICKLE CAKE' : null; day.focus(2.6, 0.0012); items(mom); });
  // 21. but next week is my birthday (hero close-up, the smile drops)
  shot(S0(21), day, (t) => { place(hero, TB.x + 1.0, TB.z - 1.7, Math.PI + 0.3); P(hero, t, [[S0(21), 'happy'], [BEATS.bday, 'suspicious']], gesture('think', t, BEATS.bday, D(21)), 1); label = t > BEATS.bday - 0.3 ? 'NEXT WEEK: MY BIRTHDAY' : null;
    close(day, hero, t, S0(21), S1(21) + 0.3, 2.6, 2.0, 0.2, 0.1); items(hero); });
  // 22. and right now, the whole town is thinking about pickles (everyone around him, smiling too much)
  shot(S0(22), day, (t) => { place(hero, HX + 0.4, 2, 0.25); P(hero, t, [[S0(22), 'suspicious'], [MID(22, 0.6), 'shock']], gesture('lookAround', t, S0(22), D(22)), 1);
    [...NB, dad].forEach((c, i) => { place(c, HX + [-1.2, 1.4, -0.4, 1.0][i], -4 - i * 2.0, [0.3, -0.4, 0.1, -0.2][i]); P(c, t, [[S0(22), 'smile']], gesture('wave', t, S0(22) + 0.2 * i, D(22)), i + 3); bubble(c, 'PICKLES', t, S0(22) + 0.2 + 0.2 * i); });
    camLerp(day, t, S0(22), S1(22) + 0.3, V(HX + 0.7, 1.3, 6.0), V(HX + 0.6, 1.25, 5.0), V(HX + 0.3, 1.3, -1.5), V(HX + 0.3, 1.3, -1.5), 0.03); day.focus(10, 0.0003); items(hero, ...NB, dad); });
  shot(S0(23), day, (t) => hook(t, S0(23), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); [bunch, gift, handPick, ruleSign].forEach((o) => { o.visible = false; }); treeM[1].visible = true;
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
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      // thought bubbles: cloud-like pill with two small trailing circles; 'loud' = amber + shake, 'lock' = navy with a padlock, PICKLES = green
      for (const [c, txt, t0, kind] of bubbles) { const q = proj(c, 0.75); if (!q) continue; const s = backOut(clamp((t - t0) / 0.3)); if (s <= 0.01) continue; const shake = kind === 'loud' ? Math.sin(t * 40) * W * 0.004 : 0;
        ctx.save(); ctx.translate(q[0] + shake, Math.max(H * 0.21, Math.min(q[1], H * 0.5))); ctx.scale(s, s); ctx.font = `900 ${W * 0.048}px Nunito`;
        const pk = txt === 'PICKLES', bg = kind === 'lock' ? '#0E1630' : kind === 'loud' ? '#FFB547' : pk ? '#7fb33a' : '#ffffff', fg = kind === 'lock' ? '#4FD6E8' : '#0E1630';
        const w = ctx.measureText(txt).width + W * (kind === 'lock' ? 0.13 : 0.07), h = W * 0.1; ctx.fillStyle = bg; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, h / 2); ctx.fill(); ctx.stroke();
        for (const [dx, dy, r] of [[-0.12, 0.16, 0.016], [-0.18, 0.3, 0.01]]) { ctx.beginPath(); ctx.arc(w * dx, h * dy, W * r, 0, 7); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tx = kind === 'lock' ? W * 0.03 : 0; ctx.fillText(txt, tx, -h / 2 + h * 0.04);
        if (kind === 'lock') { const lx = -w / 2 + W * 0.055, ly = -h / 2; ctx.fillStyle = '#FFB547'; ctx.fillRect(lx - W * 0.018, ly - W * 0.004, W * 0.036, W * 0.028); ctx.strokeStyle = '#FFB547'; ctx.lineWidth = W * 0.007; ctx.beginPath(); ctx.arc(lx, ly - W * 0.006, W * 0.012, Math.PI, 0); ctx.stroke(); }
        ctx.restore(); }
      const pill = (txt) => { const y = H * 0.12; ctx.save(); ctx.font = `900 ${W * 0.065}px Nunito`; const w = ctx.measureText(txt).width + W * 0.1, h = W * 0.12; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${0.8 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['thoughts', 'except', 'surprise', 'gift', 'cake', 'crush', 'once', 'secret', 'plan', 'ever', 'loudly', 'chocolate', 'balloons', 'almost', 'rule', 'pickles', 'pickle', 'crazy', 'park', 'fifty', 'screamed', 'cried', 'laughed', 'birthday', 'obviously'] });
      if (t > S1(23) - 0.2) drawLogo(ctx, W * 0.5, H * 0.22, W * 0.16 * backOut(clamp((t - S1(23) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
