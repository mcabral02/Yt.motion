// World #52 of Curio's Catalogue: "the person who thinks about you most shows up as your shadow" (winter dance, PREMISES #7).
// For 13 years my shadow was Mom; this morning it has curly hair and round glasses (= Mia, best friend). I hide from every light
// (dark hallways, cloudy recess, lunch under the table) until the winter-dance spotlight hits me on stage. Mia goes red, steps into
// the light: her shadow is ME. Our shadows hold hands before we do. Dex's shadow? Principal Hart. Engine: world.js + cast.js.
// Shadows here are silhouettes of OTHER characters flattened on the wall behind the owner (world.js silhouette); real cast shadows off.
import { THREE, tex, makeStage, makeChar, room, rbox, ball, cyl, at, rot, mat, tree, bush, textTex, decal, gesture, mixPose, autoBlink, exprAt, logoTex, seg, lerp, clamp, PAL } from './kit.js';
import { castChar } from './cast.js';
import { makeWorld, V, silhouette, noCast } from './world.js';
import { SENT, WORDS, VDUR } from './shadow_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 22, dof: true, sky1: '#8e9aa8', sky2: '#d3d9df', fog: '#cfd5db', sunI: 1.6 });
  const R = DY.renderer;
  const IN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 12, dof: true });
  DY.expo = 1.0; IN.expo = 0.95;
  const DS = DY.scene, IS = IN.scene;
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const put = (sc, m, x, y, z) => { m.position.set(x, y, z); sc.add(m); return m; };
  const logoOn = (sc, x, y, z, s = 1.15) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); sc.add(g); };
  const LIGHTS = [];
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16, y = 4.6) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); p.userData.i0 = i; sc.add(p); LIGHTS.push(p); return p; };

  // ---------- outside: cloudy snowy schoolyard (DY) ----------
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 50, 50) }).color.set('#e8eef6');
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 50, 50) })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; DS.add(g); }
  put(DS, rbox(34, 8, 8, '#c98a6a', 0.06, { map: tex('brick', 18, 12), bump: 2, rough: 0.85, coat: 0 }), 0, 4, -9); put(DS, sign('TOWN SCHOOL', '#0E1630', '#FFB547', 5.6, 0.9, 0.7), 0, 6.2, -4.88); logoOn(DS, 3.9, 6.2, -4.86, 1.0);
  for (const x of [-12, -8, 8, 12]) { put(DS, rbox(2.2, 2.2, 0.16, '#f4f1ea', 0.03), x, 3.0, -4.98); put(DS, rbox(1.9, 1.9, 0.12, '#9fb2c6', 0.02, { rough: 0.2, coat: 0.6 }), x, 3.0, -4.92); }
  put(DS, rbox(2.6, 0.12, 0.6, '#7a4a2a', 0.03), 0, 0.62, -1.5); for (const s of [-1, 1]) put(DS, rbox(0.14, 0.6, 0.5, '#2c3140', 0.03), s * 1.1, 0.3, -1.5);
  for (const [x, z, s, k] of [[-9, 2, 0.9, 3], [9.5, 2.5, 1.0, 5], [-15, 6, 1.1, 7], [15, 7, 1.0, 9]]) DS.add(tree(x, z, s, k, true)); for (const x of [-5, -7, 5, 7]) DS.add(bush(x, -3.8, 1.1));

  // ---------- hallway with lockers (x=-120); locker fronts at z=-2.9 = the shadow wall ----------
  room(IS, { w: 16, d: 7, wall: '#d8d2c2', floor: '#8a9096' }).group.position.x = -120; const hl1 = light(IS, -124, 1, '#fff2dc', 10), hl2 = light(IS, -116, 1, '#fff2dc', 10);
  for (let i = -7; i <= 7; i++) { put(IS, rbox(0.95, 2.5, 0.5, ['#5b8fd6', '#4a7cc0'][(i + 8) % 2], 0.03), -120 + i, 1.25, -3.15); put(IS, rbox(0.3, 0.04, 0.02, '#1d1b1f', 0.01, { cast: false }), -120 + i, 2.2, -2.89); }
  put(IS, rbox(16, 2.2, 0.1, '#e9e4d6', 0.02, { cast: false }), -120, 3.6, -3.4); logoOn(IS, -117.9, 3.7, -3.38, 0.9); put(IS, sign('WINTER DANCE FRIDAY', '#2a6fb5', '#ffffff', 3.2, 0.6, 0.6), -123.0, 3.7, -3.36);
  // ---------- my bedroom (x=40): Mom's shadow on the wall ----------
  room(IS, { w: 10, d: 8, window: 'left', wall: '#cfe0d8', floor: '#8a5a33' }).group.position.x = 40; const bl = light(IS, 40, 1, '#ffe9c4', 12);
  put(IS, rbox(2.2, 0.5, 3.4, '#2a6fb5', 0.08), 43.2, 0.3, -2.0); put(IS, rbox(2.2, 0.9, 0.3, '#6b4a2f', 0.05), 43.2, 0.75, -3.7); logoOn(IS, 37.0, 3.0, -3.86, 0.9);
  // ---------- cafeteria (x=0): the table I hide under ----------
  room(IS, { w: 14, d: 10, window: 'left', wall: '#e3d3ae', floor: '#7d868c' }); const cl = light(IS, 0, 1, '#fff2dc', 12);
  put(IS, rbox(4.0, 0.12, 1.6, '#c9ccd4', 0.03, { metal: 0.3 }), 0.5, 1.45, -1.0); for (const s of [-1, 1]) put(IS, rbox(0.12, 1.45, 1.2, '#5a5f6a', 0.02), 0.5 + s * 1.8, 0.72, -1.0);
  put(IS, rbox(4.1, 0.9, 0.04, '#e0607e', 0.01, { cast: false }), 0.5, 1.0, -1.82); put(IS, sign('CAFETERIA', '#2f6b4f', '#ffffff', 3.0, 0.6, 0.7), -2.2, 3.9, -4.88); logoOn(IS, 4.6, 3.4, -4.86, 0.9);
  for (const [x, c] of [[-0.4, '#f2c14e'], [1.4, '#7bc043']]) put(IS, rbox(0.7, 0.1, 0.5, c, 0.03), x, 1.56, -1.0);
  // ---------- winter dance gym stage (x=80); back wall z=-6 = the big shadow wall ----------
  room(IS, { w: 16, d: 12, wall: '#e7e2d6', floor: '#8a5a33', h: 6.5 }).group.position.x = 80; const gl1 = light(IS, 80, 2, '#b9c8ff', 6, 5.5), gl2 = light(IS, 76, 2, '#ff7ad9', 5, 5.0), gl3 = light(IS, 84, 2, '#7ad9ff', 5, 5.0);
  put(IS, rbox(10, 1.0, 4, '#8a5a33', 0.04, { map: tex('wood', 4, 2) }), 80, 0.5, -3.9); put(IS, sign('WINTER DANCE', '#1d3a78', '#ffffff', 5.0, 0.8, 0.6), 80, 5.5, -5.86); logoOn(IS, 85.6, 5.4, -5.86, 0.9);
  for (let k = 0; k < 12; k++) put(IS, rot(rbox(0.36, 0.05, 0.36, '#f4f8fb', 0.02, { emissive: '#ffffff', ei: 0.6, cast: false }), 0, 0, 0.785), 73 + k * 1.3, 4.6 + 0.4 * Math.sin(k * 1.9), -5.86);
  const spot = new THREE.SpotLight('#fff4d6', 0, 26, 0.3, 0.45, 1.0); spot.position.set(80, 5.5, 6); spot.castShadow = false; IS.add(spot); IS.add(spot.target);

  // ---------- cast + their shadow doubles ----------
  const hero = castChar('me'), mia = castChar('mia'), dex = castChar('dex');
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c' });
  const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[4], hair: '#b5451d', hair2: '#d05a2a', style: 'blkLong', shirt: '#9b5de5', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const K3 = makeChar({ name: 'k3', height: 0.85, skin: PAL.skins[2], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#2a9d8f', face: 'blk', pants: '#26262c', hat: 'beanie', hatColor: '#e63946' });
  const sMia = silhouette(castChar('mia', { name: 'sMia' })); { const lens = new THREE.MeshBasicMaterial({ color: '#a9b0bc' }); for (const x of [-0.27, 0.27]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.19, 20), lens); d.position.set(x, 0.62, 0.75); d.renderOrder = 4; sMia.head.add(d); } }
  const sMom = silhouette(makeChar({ name: 'sMom', skin: '#000', hair: '#000', style: 'blkBob', top: 'jacket' }));
  const sMe = silhouette(castChar('me', { name: 'sMe' })), sHart = silhouette(castChar('hart', { name: 'sHart' })), sGran = silhouette(makeChar({ name: 'sGran', style: 'blkBob', top: 'jacket', height: 0.95 }));
  const sDog = silhouette(makeChar({ name: 'sCoach', style: 'blkBuzz', hat: 'cap', height: 1.05 }));
  const ALL = [hero, mia, dex, K1, K2, K3, sMia, sMom, sMe, sHart, sGran, sDog];
  [hero, mia, dex, K1, K2, K3].forEach((c) => noCast(c));
  const E = makeWorld({ W, H, num: 52, SENT, WORDS, VDUR, cast: ALL, stages: [IN, DY],
    hot: ['shadow', 'thinks', 'most', 'changed', 'mom', 'curly', 'glasses', 'mia', 'friend', 'light', 'dark', 'cloudy', 'under', 'spotlight', 'stage', 'gym', 'red', 'swoopy', 'mine', 'hiding', 'hands', "dex's", 'hart', 'strangest', 'catalogue'] });
  const { S0, S1, D, MID, WT, place, P, close, camLerp, shoot, items, say, sitOn } = E;
  // flatten a shadow double on a wall plane (wz) behind its owner, a bit bigger and offset, mirroring the owner's gesture
  const onWall = (sh, owner, wz, t, g, dx = 0.35, s = 1.18, y = null) => { const p = owner.root.position; place(sh, p.x + dx, wz + 0.06, 0, y ?? p.y); sh.root.scale.set(s, s, 0.02);
    sh.pose({ t, ...(g ? mixPose(...[].concat(g)) : { idle: 3 }) }); };
  const dim = (k) => LIGHTS.forEach((l) => { l.intensity = l.userData.i0 * k; });
  const HC = -120, WZ = -2.9;

  // 0 + 12. hook: hallway; kids in front of the lockers, each shadow is someone else (mine: curly hair + round glasses)
  const hook = (t, a, b, back) => { const b1 = back ? 1e9 : WT(0, 'and', 0, 0.6);
    place(hero, HC + 0.2, -1.6, 0.1); P(hero, t, [[a, back ? 'nervous' : 'neutral'], [b1, 'shock']], t > b1 ? gesture('flinch', t, b1, 2) : null, 1, { look: t > b1 ? -0.6 * seg(t, b1, b1 + 0.3) : 0 });
    onWall(t < b1 && !back ? sMom : sMia, hero, WZ, t, t > b1 ? gesture('stop', t, b1, 3) : null, 1.0, 1.5);
    place(K1, HC - 2.1, -1.7, 0.2); P(K1, t, [[a, 'neutral']], null, 4); onWall(sGran, K1, WZ, t, null, 0.7, 1.4);
    E.label = back ? 'YOUR SHADOW = WHO THINKS OF YOU' : t < b1 ? 'YOUR SHADOW = WHO THINKS OF YOU' : 'MINE CHANGED';
    if (t < b1) camLerp(IN, t, a, b1, V(HC - 0.3, 2.3, 6.4), V(HC - 0.3, 2.2, 5.6), V(HC - 0.3, 2.0, -2.0), V(HC - 0.3, 2.0, -2.0), 0.02); else camLerp(IN, t, b1, b, V(HC + 2.6, 1.8, 2.4), V(HC + 2.2, 1.8, 1.8), V(HC + 0.4, 1.9, -2.6), V(HC + 0.4, 1.9, -2.6), 0.02);
    IN.focus(t < b1 ? 7 : 4, 0.0008); items(hero, K1); };
  E.shot(0, IN, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. for thirteen years my shadow was Mom (bedroom); today it had curly hair. And round glasses.
  E.shot(S0(1), IN, (t) => { const b1 = WT(1, 'today', 0, 0.45), b2 = WT(1, 'round', 0, 0.8); place(hero, 39.4, -2.4, 0.2); P(hero, t, [[S0(1), 'neutral'], [b1, 'shock']], gesture(t < b1 ? 'wave' : 'holdHead', t, t < b1 ? S0(1) + 0.2 : b1, 2), 1);
    onWall(t < b1 ? sMom : sMia, hero, -3.9, t, t < b1 ? gesture('wave', t, S0(1) + 0.2, 2) : gesture('holdHead', t, b1, 2), 1.0, 1.5); if (t < b1) IN.grade({ sepia: 0.45 });
    E.label = t < b1 ? '13 YEARS: MOM' : t < b2 ? 'CURLY HAIR' : 'ROUND GLASSES';
    if (t < b1) camLerp(IN, t, S0(1), b1, V(39.6, 2.0, 3.4), V(39.6, 2.0, 2.6), V(39.8, 1.8, -3.6), V(39.8, 1.8, -3.6), 0.02); else camLerp(IN, t, b1, S1(1) + 0.3, V(40.0, 2.3, 1.8), V(40.2, 2.4, 1.0), V(40.3, 2.3, -3.9), V(40.4, 2.6, -3.9), 0.02);
    IN.focus(3.5, 0.001); items(hero); });
  // 2. only one girl at school looks like that. Mia. My best friend.
  E.shot(S0(2), IN, (t) => { const b1 = WT(2, 'mia', 0, 0.5); place(mia, HC - 1.2, -1.9, 0.3); P(mia, t, [[S0(2), 'happy']], gesture('wave', t, b1, 1.6), 2); onWall(sMe, mia, WZ, t, gesture('wave', t, b1, 1.6), 0.3);
    E.label = t < b1 ? 'ONLY ONE GIRL' : 'MIA. BEST FRIEND.'; E.tag(mia, 'BEST FRIEND', '#4FD6E8');
    close(IN, mia, t, S0(2), S1(2) + 0.3, 3.6, 3.0, 0.5, 0.15); items(mia); });
  // 3. if anyone saw it, she'd never talk to me again. so I stayed out of the light.
  E.shot(S0(3), IN, (t) => { const b1 = WT(3, 'so', 0, 0.55);
    if (t < b1) { place(hero, HC + 0.4, -1.5, 0.2); P(hero, t, [[S0(3), 'nervous'], [MID(3, 0.3), 'scared']], gesture('lookAround', t, S0(3), D(3)), 1); onWall(sMia, hero, WZ, t, null, 0.45); E.label = 'IF ANYONE SAW IT...';
      close(IN, hero, t, S0(3), b1, 3.4, 2.8, -0.4, 0.1); }
    else { const u = seg(t, b1, b1 + 0.6); place(hero, HC + 0.4 + 2.4 * u, -1.5 + 0.6 * u, 1.2); hero.pose({ t, sneak: 1, gait: u < 1 ? 1 : 0, dist: 2.6 * u, blink: autoBlink(t, 1), ...exprAt(t, [[b1, 'determined']]), ...mixPose(gesture('sneak', t, b1, 3)) });
      dim(1 - 0.7 * u); E.label = 'OUT OF THE LIGHT'; camLerp(IN, t, b1, S1(3) + 0.3, V(HC + 1.4, 2.0, 4.0), V(HC + 2.2, 2.0, 3.6), V(HC + 1.6, 1.4, -1.6), V(HC + 2.6, 1.4, -1.4), 0.03); }
    IN.focus(3.6, 0.001); items(hero); });
  // 4. dark hallways. cloudy recess. I even ate lunch under the table. (three quick shots)
  E.shot(S0(4), IN, (t) => { dim(0.25); place(hero, HC - 1.0, 0.4, 0.4); hero.pose({ t, gait: 1, dist: 2 * (t - S0(4)), blink: autoBlink(t, 1), ...exprAt(t, [[S0(4), 'suspicious']]), ...mixPose(gesture('sneak', t, S0(4) - 0.2, 3)) });
    hero.root.position.z += 2 * (t - S0(4)) * 0; E.label = 'DARK HALLWAYS'; shoot(IN, V(HC + 1.5, 1.6, 4.2), V(HC - 0.8, 1.2, 0.4), t, 0.03); IN.focus(4.4, 0.001); items(hero); });
  E.shot(WT(4, 'cloudy', 0, 0.3), DY, (t) => { sitOn(hero, 0, -1.4, 0, 0.68); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(4), 'sad']]), ...mixPose(gesture('slump', t, S0(4), 3)) });
    [[K1, -6, 2], [K2, -4.4, 3], [K3, 5.5, 2.5]].forEach(([c, x, z], i) => { place(c, x, z, 0.4 * (i - 1)); P(c, t, [[0, 'happy']], gesture(i ? 'jump' : 'cheer', t, S0(4) + 0.2 * i, 3), i + 4); });
    E.label = 'CLOUDY RECESS'; camLerp(DY, t, S0(4), S1(4), V(1.2, 1.7, 5.2), V(1.0, 1.6, 4.4), V(0, 1.0, -1.4), V(0, 1.0, -1.4), 0.02); DY.focus(5, 0.0008); items(hero); });
  E.shot(WT(4, 'lunch', 0, 0.6), IN, (t) => { sitOn(hero, 0.5, -1.0, 0, 0.02); hero.pose({ t, sit: 1, nod: 0.25, blink: autoBlink(t, 1), ...exprAt(t, [[S0(4), 'embarrassed']]), ...mixPose(gesture('hold', t, S0(4), 3)) });
    E.label = 'UNDER THE TABLE'; shoot(IN, V(1.4, 0.75, 2.2), V(0.5, 0.75, -1.0), t, 0.02); IN.focus(3.3, 0.0012); E.allow = [['hero', 'floor']]; items(); });
  // 5. it worked. until the winter dance, when the spotlight hit me. on stage.
  const gym = (t, sp = 0) => { spot.intensity = sp * 0.25; [[K1, 77, 3.2, 0], [K2, 79, 3.8, 0], [dex, 81.6, 3.4, 0], [K3, 83.5, 3.9, 0]].forEach(([c, x, z, y], i) => { place(c, x, z, Math.PI + 0.15 * (i - 1.5)); P(c, t, [[0, 'neutral']], null, i + 4); }); };
  E.shot(S0(5), IN, (t) => { const b1 = WT(5, 'spotlight', 0, 0.6), b2 = WT(5, 'stage', 0, 0.9); gym(t, t > b1 ? 60 : 0); dim(t > b1 ? 0.35 : 1);
    place(hero, 80.3, -3.4, 0, 1.0); P(hero, t, [[S0(5), 'smug'], [b1, 'terrified']], gesture(t < b1 ? 'proud' : 'flinch', t, t < b1 ? S0(5) : b1, 2), 1); spot.target.position.set(80.3, 1.5, -4); if (t > b1) onWall(sMia, hero, -5.85, t, gesture('flinch', t, b1, 2), 0.5, 1.5, 1.0);
    E.flash(t, b1, 0.6); E.label = t < WT(5, 'until', 0, 0.3) ? 'IT WORKED' : t < b1 ? 'WINTER DANCE' : 'THE SPOTLIGHT';
    if (t < b1) camLerp(IN, t, S0(5), b1, V(80, 2.6, 9.5), V(80, 2.5, 8.2), V(80, 1.8, -2.5), V(80, 1.8, -2.5), 0.02); else close(IN, hero, t, b1, S1(5) + 0.3, 3.4, 2.8, 0.2, 0.15);
    IN.focus(t < b1 ? 9 : 3.4, 0.0007); items(hero); });
  // 6. the whole gym saw the curly hair. the glasses. everyone turned to Mia.
  E.shot(S0(6), IN, (t) => { const b1 = WT(6, 'everyone', 0, 0.65); gym(t, 60); dim(0.35); place(hero, 80.3, -3.4, 0, 1.0); P(hero, t, [[S0(6), 'terrified']], gesture('holdHead', t, S0(6), 3), 1); onWall(sMia, hero, -5.85, t, gesture('holdHead', t, S0(6), 3), 0.5, 1.5, 1.0);
    if (t > b1) { [K1, K2, dex, K3].forEach((c, i) => { c.root.rotation.y = Math.PI + 0.9 * seg(t, b1, b1 + 0.35); }); }
    place(mia, 76.0, 4.6, Math.PI - 0.6); P(mia, t, [[S0(6), 'shock']], null, 2);
    E.label = t < b1 ? 'THE WHOLE GYM SAW' : 'EVERYONE TURNED TO MIA';
    if (t < b1) camLerp(IN, t, S0(6), b1, V(80, 3.4, 10.5), V(80, 3.4, 9.6), V(80, 2.6, -4), V(80, 2.8, -4), 0.01); else camLerp(IN, t, b1, S1(6) + 0.3, V(79.2, 2.0, 7.8), V(78.6, 1.9, 7.6), V(76.0, 1.5, 4.6), V(76.0, 1.5, 4.6), 0.02);
    IN.focus(t < b1 ? 12 : 3.6, 0.0006); items(); });
  // 7. she went red. then she stepped into the light too.
  E.shot(S0(7), IN, (t) => { const b1 = WT(7, 'then', 0, 0.45); gym(t, 60); dim(0.35);
    if (t < b1) { place(mia, 76.0, 4.6, 0.3); P(mia, t, [[S0(7), 'embarrassed']], gesture('coverMouth', t, S0(7), 2), 2); E.label = 'SHE WENT RED'; close(IN, mia, t, S0(7), b1, 3.0, 2.5, 0.2, 0.1); items(mia); }
    else { const u = seg(t, b1, S1(7)); place(mia, lerp(77.8, 79.0, u), -3.2, 0.25, 1.0); mia.pose({ t, gait: u < 1 ? 1 : 0, dist: 1.4 * u, blink: autoBlink(t, 2), ...exprAt(t, [[b1, 'determined']]) }); place(hero, 80.6, -3.4, -0.3, 1.0); P(hero, t, [[b1, 'shock']], null, 1);
      onWall(sMia, hero, -5.85, t, null, 0.5, 1.5, 1.0); E.label = 'INTO THE LIGHT'; camLerp(IN, t, b1, S1(7) + 0.3, V(79.6, 2.6, 4.6), V(79.6, 2.6, 4.0), V(79.8, 2.0, -3.4), V(79.8, 2.0, -3.4), 0.02); items(mia, hero); }
    IN.focus(4, 0.0009); });
  // 8. her shadow had swoopy hair. and a bag strap. mine.
  E.shot(S0(8), IN, (t) => { const b1 = WT(8, 'mine', 0, 0.85); gym(t, 60); dim(0.35); place(mia, 79.0, -3.2, 0.25, 1.0); place(hero, 80.9, -3.4, -0.3, 1.0); P(mia, t, [[S0(8), 'embarrassed']], null, 2); P(hero, t, [[S0(8), 'surprised'], [b1, 'shock']], null, 1);
    onWall(sMe, mia, -5.85, t, null, -0.4, 1.5, 1.0); onWall(sMia, hero, -5.85, t, null, 0.5, 1.5, 1.0); E.label = t < WT(8, 'and', 0, 0.45) ? 'SWOOPY HAIR' : t < b1 ? 'A BAG STRAP' : 'MINE';
    if (t < b1) camLerp(IN, t, S0(8), b1, V(78.6, 3.4, -1.4), V(78.6, 3.5, -1.8), V(78.6, 3.4, -6), V(78.6, 3.5, -6), 0.01); else close(IN, hero, t, b1, S1(8) + 0.3, 3.2, 2.7, -0.3, 0.1); IN.focus(4, 0.001); items(mia, hero); });
  // 9. she'd been hiding in the dark all week too (Mia under a desk in the dark hallway)
  E.shot(S0(9), IN, (t) => { dim(0.25); place(mia, HC - 2.0, 0.2, 0.6); mia.pose({ t, gait: 1, dist: 2 * (t - S0(9)), blink: autoBlink(t, 2), ...exprAt(t, [[S0(9), 'nervous']]), ...mixPose(gesture('sneak', t, S0(9) - 0.2, 3)) });
    IN.grade({ sepia: 0.4 }); E.label = 'ALL WEEK. TOO.'; shoot(IN, V(HC + 1.2, 1.6, 4.2), V(HC - 1.8, 1.2, 0.2), t, 0.03); IN.focus(5, 0.001); items(mia); });
  // 10. our shadows held hands before we did. and Dex's shadow? Principal Hart.
  E.shot(S0(10), IN, (t) => { const b1 = WT(10, "dex's", 0, 0.55), b2 = WT(10, 'principal', 0, 0.8); gym(t, 60); dim(0.35);
    if (t < b1) { place(mia, 79.0, -3.2, 0.25, 1.0); place(hero, 81.3, -3.4, -0.3, 1.0); P(mia, t, [[S0(10), 'embarrassed'], [MID(10, 0.3), 'happy']], null, 2); P(hero, t, [[S0(10), 'nervous'], [MID(10, 0.3), 'happy']], null, 1);
      const r = seg(t, S0(10), S0(10) + 0.8); onWall(sMe, mia, -5.85, t, { arms: { L: [-0.3, 0.75 * r] } }, 0.75, 1.5, 1.0); onWall(sMia, hero, -5.85, t, { arms: { R: [-0.3, -0.75 * r] } }, -0.75, 1.5, 1.0);
      E.label = 'HOLDING HANDS'; camLerp(IN, t, S0(10), b1, V(80.2, 3.0, 2.8), V(80.2, 3.1, 2.0), V(80.2, 2.8, -5), V(80.2, 2.9, -5), 0.01); IN.focus(6, 0.0008); items(mia, hero); }
    else { place(dex, 81.6, 3.4, 0); P(dex, t, [[b1, 'smug'], [b2, 'shock']], t > b2 ? gesture('holdHead', t, b2, 2) : null, 4); place(sHart, 82.9, 2.2, 0, 0); sHart.root.scale.set(1.3, 1.3, 0.02); sHart.pose({ t, ...mixPose(gesture('point', t, b2, 3)) });
      E.label = t < b2 ? "DEX'S SHADOW?" : 'PRINCIPAL HART'; camLerp(IN, t, b1, S1(10) + 0.3, V(80.6, 2.3, 8.8), V(80.8, 2.3, 8.0), V(82.2, 2.0, 2.4), V(82.2, 2.1, 2.4), 0.02); IN.focus(4.6, 0.0009); items(dex); } });
  // 11. but that wasn't the strangest world in the catalogue
  E.shot(S0(11), IN, (t) => { place(hero, HC + 0.4, -1.5, 0.2); P(hero, t, [[S0(11), 'suspicious'], [MID(11, 0.6), 'nervous']], gesture('lookAround', t, S0(11), D(11)), 1); onWall(sMia, hero, WZ, t, null, 0.45);
    E.label = 'NOT THE STRANGEST WORLD'; close(IN, hero, t, S0(11), S1(11) + 0.3, 3.2, 2.5, -0.3, 0.1); items(hero); });
  E.shot(S0(12), IN, (t) => hook(t, S0(12), DURATION, true));

  return E.finish({ reset: () => { dim(1); spot.intensity = 0; IN.grade({ sepia: 0 }); } });
}
