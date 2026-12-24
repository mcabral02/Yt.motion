// World #61 of Curio's Catalogue: "everybody can hear your thoughts" (sequel of the thoughts breakout, Christmas Eve).
// At Christmas Eve dinner everyone hears one thought nobody admits to: "I hope they never find out." Dex panics (he ate the gingerbread
// house), Mom panics (the pie is from a gas station), then the thought comes again, from the front door: Principal Hart, alone in the snow,
// holding my phone. "I have nowhere to go tonight." All five of us think the same thing: "Get him a chair."
// Engine: world.js + cast.js + locations.js (night living room, Lou's stoop). NEW: cloud thought bubbles (white = someone's, dark = the
// mystery one that has no owner), lit front door, pie + half-eaten gingerbread house, night yard with string lights and snowfall.
import { THREE, tex, makeStage, makeChar, buildTown, rbox, ball, cyl, at, rot, mat, gesture, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { castChar } from './cast.js';
import { makeWorld, V } from './world.js';
import { kitUtil, livingRoom, louStoop } from './locations.js';
import { SENT, WORDS, VDUR } from './thoughts_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;

export function build(gl, W, H, opt = {}) {
  const IN = makeStage(gl, W, H, { ...opt, indoor: true, fov: 40, shadowBox: 14, dof: true, sat: 1.06 }); IN.expo = 0.98;
  const NT = makeStage(gl, W, H, { ...opt, renderer: IN.renderer, night: true, fov: 42, shadowBox: 24, dof: true, sky1: '#0b1534', sky2: '#2f4480', fog: '#1d2d58' }); NT.expo = 1.2;
  const IS = IN.scene, NS = NT.scene, U = kitUtil(IS), UN = kitUtil(NS), put = U.put;
  const PROPS = []; const prop = (m, sc = IS) => { PROPS.push(m); m.visible = false; sc.add(m); return m; };
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 110, 110) }).color.set('#dfe8f6'); // snow on every lawn
  // ---------- living room at night: deep green wall, tree, fire, front door, dinner table with six places ----------
  const LR = livingRoom(IS, U, { x: 0, wall: '#4f7a68', floor: '#7a4a2a', christmas: true, night: true, chair: '#a3323c' }); LR.couch.visible = false; LR.armchair.position.set(-6.0, 0, 2.6); LR.armchair.rotation.y = 1.2;
  put(rbox(1.75, 3.0, 0.12, '#f4f1ea', 0.03), 0.7, 1.5, -4.92); put(rbox(1.42, 2.75, 0.14, '#a3202a', 0.04), 0.7, 1.4, -4.86); for (const y of [0.8, 2.0]) put(rbox(1.0, 0.85, 0.05, '#8a1822', 0.03), 0.7, y, -4.78); put(ball(0.08, '#FFD23F', { metal: 0.6 }), 1.25, 1.35, -4.72);
  { const w = new THREE.Group(); for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283; w.add(at(ball(0.11, k % 2 ? '#2f7d38' : '#3f9148', { rough: 0.9 }), Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0)); if (k % 3 === 0) w.add(at(ball(0.06, '#e63946', { emissive: '#e63946', ei: 0.5 }), Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.1)); } put(w, 0.7, 2.05, -4.66); }
  put(rbox(1.9, 0.03, 1.1, '#3d5a80', 0.01), 0.7, 0.02, -4.0);
  U.present(0, 0.9).position.set(0, 0, 0); for (const [k, x, z, s] of [[0, 4.1, -2.5, 1], [2, 5.1, -2.1, 0.8], [4, 5.9, -2.7, 1.1], [3, 4.6, -3.4, 1.3]]) { const g = U.present(k, s); g.position.set(x, 0, z); g.rotation.y = x; IS.add(g); }
  let TK = null; const TCX = -0.8, TCZ = 0.4, table = new THREE.Group(); table.add(at(rbox(3.3, 0.12, 1.5, '#6b3a24', 0.03), 0, 1.0, 0)); for (const [x, z] of [[-1.4, -0.6], [1.4, -0.6], [-1.4, 0.6], [1.4, 0.6]]) table.add(at(cyl(0.06, 0.06, 1.0, '#4a2a1a'), x, 0.5, z));
  table.add(at(rbox(3.35, 0.02, 0.52, '#c1272d', 0.01, { cast: false }), 0, 1.07, 0)); for (const x of [-0.75, 0.75]) for (const z of [0.5, -0.5]) { table.add(at(cyl(0.23, 0.2, 0.04, '#f4f1ea'), x, 1.09, z)); table.add(at(ball(0.1, '#7bc043'), x + 0.08, 1.13, z)); table.add(at(rbox(0.2, 0.07, 0.13, '#b8682f', 0.03), x - 0.06, 1.14, z)); table.add(at(cyl(0.06, 0.05, 0.2, '#4FD6E8'), x + 0.36, 1.17, z)); }
  { const tk = new THREE.Group(); tk.add(at(cyl(0.42, 0.36, 0.05, '#e8e8ee', { metal: 0.4 }), 0, 0, 0)); const b = ball(0.27, '#b5622a', { rough: 0.45 }); b.scale.set(1.15, 0.8, 0.9); tk.add(at(b, 0, 0.2, 0)); for (const s of [-1, 1]) { tk.add(rot(at(cyl(0.05, 0.1, 0.3, '#a85524'), 0.2, 0.22, s * 0.2), 0, 0, -1.0)); tk.add(at(ball(0.05, '#f4f1ea'), 0.36, 0.3, s * 0.2)); } tk.position.set(-0.35, 1.1, 0); tk.scale.setScalar(0.85); table.add(tk); TK = tk; }
  const candle = (x) => { table.add(at(cyl(0.045, 0.05, 0.26, '#f4f1ea', { emissive: '#ffd9a0', ei: 0.35 }), x, 1.2, 0)); table.add(at(ball(0.045, '#ffcf5a', { emissive: '#ffae2a', ei: 2.2 }), x, 1.38, 0)); }; candle(-1.05); candle(0.2);
  const pie = (cut) => { const g = new THREE.Group(); g.add(at(cyl(0.3, 0.24, 0.1, '#b9bfc9', { metal: 0.5 }), 0, 0.05, 0)); g.add(at(cyl(0.29, 0.29, 0.06, '#d9963f'), 0, 0.12, 0)); for (const k of [-0.15, 0, 0.15]) { g.add(at(rbox(0.5, 0.025, 0.05, '#efbf6a', 0.01), 0, 0.16, k)); g.add(at(rbox(0.05, 0.025, 0.5, '#efbf6a', 0.01), k, 0.165, 0)); } if (cut) g.add(at(rbox(0.2, 0.09, 0.2, '#7a2430', 0.01), 0.2, 0.13, 0.2)); return g; };
  const PIE = pie(false); PIE.position.set(0.85, 1.08, 0); table.add(PIE); table.position.set(TCX, 0, TCZ); IS.add(table);
  const ging = prop(new THREE.Group()); ging.add(at(cyl(0.34, 0.34, 0.03, '#f4f1ea'), 0, 0, 0)); ging.add(at(rbox(0.3, 0.2, 0.06, '#a8622c', 0.02), 0, 0.11, -0.12)); ging.add(rot(at(rbox(0.2, 0.05, 0.22, '#8a4a1f', 0.02), -0.06, 0.24, -0.05), 0, 0, 0.6)); for (let k = 0; k < 14; k++) ging.add(at(ball(0.018 + 0.012 * (k % 3), k % 4 ? '#a8622c' : '#ffffff'), Math.cos(k * 2.4) * 0.25, 0.03, Math.sin(k * 2.4) * 0.2)); ging.add(at(ball(0.035, '#e63946'), 0.12, 0.04, 0.08));
  const fork = prop(new THREE.Group()); fork.add(at(rbox(0.03, 0.3, 0.02, '#cfd6e2', 0.008, { metal: 0.6 }), 0, 0, 0)); for (const x of [-0.035, 0, 0.035]) fork.add(at(rbox(0.014, 0.12, 0.014, '#cfd6e2', 0.004, { metal: 0.6 }), x, 0.2, 0));
  const bite = prop(new THREE.Group()); bite.add(at(rbox(0.03, 0.34, 0.02, '#cfd6e2', 0.008, { metal: 0.6 }), 0, 0, 0)); bite.add(at(rbox(0.17, 0.11, 0.14, '#d9963f', 0.03), 0, 0.22, 0)); bite.add(at(rbox(0.175, 0.04, 0.145, '#7a2430', 0.01), 0, 0.2, 0)); bite.scale.setScalar(1.25);
  const slice = prop(new THREE.Group()); slice.add(at(cyl(0.23, 0.2, 0.04, '#f4f1ea'), 0, 0, 0)); slice.add(at(rbox(0.22, 0.1, 0.2, '#d9963f', 0.03), 0, 0.07, 0)); slice.add(at(rbox(0.225, 0.04, 0.205, '#7a2430', 0.01), 0, 0.06, 0));
  const SEATS = { lou: [-3.05, 0.4, Math.PI / 2], me: [-1.7, 1.85, Math.PI], mia: [0.1, 1.85, Math.PI], mom: [-1.7, -1.05, 0], dex: [0.1, -1.05, 0], hart: [1.5, 0.4, -Math.PI / 2] };
  const chairs = {}; for (const [k, [x, z, y]] of Object.entries(SEATS)) { const c = U.chair(k === 'hart' ? '#a3323c' : '#5a3a22'); c.position.set(x, 0, z); c.rotation.y = y + Math.PI; IS.add(c); chairs[k] = c; }
  const warm = U.light(TCX, TCZ, '#ffb765', 1.6, 4.0); void warm;
  // the wall behind the camera side of the table: dark window with snow outside, family pictures, channel logo
  put(rbox(14, 5.4, 0.16, '#4f7a68', 0.02), 0, 2.7, 4.95); put(rbox(14, 0.9, 0.06, '#e9e4d6', 0.02), 0, 0.45, 4.84); put(rbox(2.6, 2.1, 0.1, '#f4f1ea', 0.03), -2.9, 2.55, 4.84); put(rbox(2.3, 1.8, 0.1, '#16264f', 0.02, { emissive: '#16264f', ei: 0.7 }), -2.9, 2.55, 4.80); put(rbox(0.09, 1.8, 0.12, '#f4f1ea', 0.01), -2.9, 2.55, 4.78); put(rbox(2.3, 0.09, 0.12, '#f4f1ea', 0.01), -2.9, 2.55, 4.78); for (let k = 0; k < 16; k++) put(ball(0.035, '#ffffff', { emissive: '#ffffff', ei: 0.6 }), -3.9 + (k * 0.62) % 2.1, 1.8 + (k * 0.47) % 1.6, 4.74);
  U.logoOn(0.55, 3.0, 4.82, 0.9, Math.PI); for (const [x, y, c] of [[2.1, 2.9, '#e76f51'], [3.2, 2.6, '#4FD6E8'], [-0.75, 2.5, '#FFB547']]) { put(rbox(0.75, 0.9, 0.06, '#5a3a22', 0.02), x, y, 4.83); put(rbox(0.58, 0.72, 0.06, c, 0.02), x, y, 4.80); put(ball(0.16, '#f1c9a5'), x, y + 0.05, 4.78); }
  // ---------- outside: Lou's stoop at night, snow, string lights, warm windows, street lamp ----------
  const town = buildTown(NS, { clear: [-60, 45] }); const GZ = 66, ST = louStoop(NS, UN, { z: GZ, x: 2 }); ST.lit(1);
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ color: '#e6edf8', roughness: 0.95 })); g.rotation.x = -Math.PI / 2; g.position.set(2, 0.03, GZ + 14); g.receiveShadow = true; NS.add(g); }
  UN.put(rbox(1.2, 0.02, 9, '#b9c4d8', 0.01, { cast: false }), 2, 0.05, GZ + 7.6);
  const LC = ['#e63946', '#FFB547', '#4FD6E8', '#7bc043'], LN = []; const bulb = (x, y, z) => { const c = LC[LN.length % 4]; const b = ball(0.1, c, { emissive: c, ei: 1.5 }); b.material = b.material.clone(); LN.push(UN.put(b, x, y, z)); };
  for (let k = 0; k < 15; k++) bulb(-4 + k * 0.86, 5.85 + 0.1 * Math.sin(k * 1.3), GZ + 0.08); for (let k = 0; k < 8; k++) bulb(1.1 + (k < 4 ? 0 : 1.8), 1.4 + (k % 4) * 0.75, GZ + 0.2); for (const [x, z] of [[-3.0, GZ + 4], [7.2, GZ + 4.2]]) UN.xtree(x, z, 1.0);
  for (const [x, z, s] of [[-6, GZ + 16, 1.2], [9, GZ + 17, 1.4], [-1.5, GZ + 20, 1.5], [5, GZ + 21, 1.2], [12, GZ + 14, 1.1], [-9, GZ + 12, 1.3]]) UN.xtree(x, z, s);
  const doorOpen = UN.put(rbox(1.42, 2.5, 0.1, '#ffcf8a', 0.02, { emissive: '#ffb860', ei: 0.55, cast: false }), 2, 2.55, GZ + 0.13); const porch = UN.light(2, GZ + 3.2, '#ffb868', 9, 4.8); UN.light(2.5, GZ + 4.5, '#ffbe78', 6, 2.7); UN.light(1.0, GZ + 9.5, '#8fb0ff', 7, 4.2);
  const phone = prop(new THREE.Group(), NS); phone.add(at(rbox(0.3, 0.56, 0.05, '#1d1b1f', 0.03), 0, 0, 0)); phone.add(at(rbox(0.26, 0.5, 0.02, '#4FD6E8', 0.01, { emissive: '#4FD6E8', ei: 0.9 }), 0, 0, 0.03)); phone.add(at(rbox(0.3, 0.1, 0.06, '#FFD23F', 0.01), 0, -0.05, 0.005));
  // ---------- cast ----------
  const hero = castChar('me'), mia = castChar('mia'), lou = castChar('lou'), dex = castChar('dex'), hart = castChar('hart');
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#6b3a24', hair2: '#8a4a2a', style: 'blkBob', shirt: '#9b2335', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#2b2b33' });
  const snowCap = new THREE.Group(); snowCap.add(at(rbox(1.12, 0.16, 1.06, '#ffffff', 0.07, { emissive: '#dfe8ff', ei: 0.25 }), 0, 1.5, 0)); snowCap.add(at(rbox(0.5, 0.12, 0.5, '#ffffff', 0.06, { emissive: '#dfe8ff', ei: 0.25 }), 0.12, 1.62, 0.05)); hart.head.add(snowCap);
  const ALL = [hero, mia, lou, dex, mom, hart];
  const E = makeWorld({ W, H, num: 61, SENT, WORDS, VDUR, cast: ALL, props: PROPS, stages: [IN, NT],
    hot: ['thoughts', 'one', 'nobody', 'never', 'froze', 'what', 'who', 'panicked', 'whole', 'gingerbread', 'gas', 'station', 'fork', 'again', 'door', 'alone', 'principal', 'phone', 'october', 'tonight', 'math', 'seven', 'eight', 'slipped', 'nowhere', 'five', 'chair', 'bite', 'fake', 'best', 'strangest', 'catalogue'] });
  const { S0, S1, MID, WT, place, P, close, camLerp, items, sitOn } = E;
  let TH = [], SNOW = 0;
  const think = (c, txt, t, t0, o = {}) => { if (t >= t0 && t < (o.end ?? 1e9)) TH.push({ c, txt, t0, ...o }); };
  const NEVER = 'I HOPE THEY NEVER FIND OUT';
  const seat = (c, k, t, e, g, seed, extra = {}) => { const [x, z, y] = SEATS[k]; const { turn = 0, ...xx } = extra; sitOn(c, x, z, y + turn, 0.55); P(c, t, e, g, seed, { sit: 1, ...xx }); };
  const lens = (stg, f) => { stg.camera.fov = f; stg.camera.updateProjectionMatrix(); };
  const wide = (t, a, b, k = 0) => { lens(IN, 58); camLerp(IN, t, a, b, V(4.9 - k * 0.6, 2.75, 0.9), V(4.4 - k * 0.6, 2.6, 0.7), V(-1.2, 1.25, 0.4), V(-1.2, 1.25, 0.4), 0.02); IN.focus(5.4, 0.0005); };
  const family = (t, a, e = {}, g = {}) => { seat(hero, 'me', t, [[a, e.me ?? 'neutral']], g.me, 1, { turn: -0.75, ...g.meX }); seat(mia, 'mia', t, [[a, e.mia ?? 'neutral']], g.mia, 2, { turn: -0.75 }); seat(mom, 'mom', t, [[a, e.mom ?? 'neutral']], g.mom, 5, { turn: 0.75 }); seat(dex, 'dex', t, [[a, e.dex ?? 'smug']], g.dex, 4, { turn: 0.75 }); seat(lou, 'lou', t, [[a, e.lou ?? 'smile']], g.lou, 3); };
  chairs.hart.position.x = 9;
  // 0. everybody can hear your thoughts; at Christmas Eve dinner we all heard one nobody would admit to
  const hook = (t, a, b, back) => { const b1 = back ? a : WT(0, 'one', 0, 0.62); const s = t > b1 && !back; family(t, a, s ? { me: 'shock', mia: 'surprised', mom: 'shock', dex: 'surprised', lou: 'suspicious' } : { me: 'smile', mia: 'happy', mom: 'smile', dex: 'smug', lou: 'smile' }); ging.visible = false;
    if (!s) { think(lou, 'MMM, TURKEY', t, a - 1, { y: 0.14 }); think(dex, 'MORE PIE', t, a - 1, { x: 0.76, y: 0.27 }); think(mia, 'SO CUTE', t, a - 1, { x: 0.24, y: 0.275 }); } else think(null, NEVER, t, b1, { dark: 1, x: 0.5, y: 0.225, s: 1.25 });
    E.label = null; wide(t, a, b); items(hero, mia, mom, dex, lou); };
  E.shot(0, IN, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. "I hope they never find out."
  E.shot(S0(1), IN, (t) => { seat(hero, 'me', t, [[S0(1), 'shock']], null, 1, { look: -0.3 }); seat(mia, 'mia', t, [[S0(1), 'scared']], gesture('coverMouth', t, S0(1) + 0.2, 3), 2, { look: 0.3 }); think(null, NEVER, t, S0(1), { dark: 1, x: 0.5, y: 0.24, s: 1.35, shake: 1 });
    TK.visible = false; lens(IN, 60); camLerp(IN, t, S0(1), S1(1) + 0.3, V(-0.8, 2.1, -3.0), V(-0.8, 2.0, -2.5), V(-0.8, 1.75, 1.8), V(-0.8, 1.7, 1.8), 0.03); IN.focus(4.3, 0.0008); items(hero, mia); });
  // 2. the whole table froze. find out what? and who thought it?
  E.shot(S0(2), IN, (t) => { const b1 = WT(2, 'find', 0, 0.45), b2 = WT(2, 'and', 0, 0.7);
    if (t < b1) { family(t, S0(2), { me: 'shock', mia: 'shock', mom: 'shock', dex: 'shock', lou: 'shock' }); E.label = 'NOBODY MOVED'; wide(t, S0(2), b1, 1); items(hero, mia, mom, dex, lou); }
    else if (t < b2) { seat(hero, 'me', t, [[b1, 'suspicious']], gesture('think', t, b1, 2), 1); think(hero, 'FIND OUT WHAT?', t, b1); TK.visible = false; close(IN, hero, t, b1, b2, 2.8, 2.4, 0.3, 0.1); items(hero); }
    else { seat(mom, 'mom', t, [[b2, 'suspicious']], null, 5, { look: lerp(0.7, -0.5, seg(t, b2 + 0.3, b2 + 0.9)) }); seat(dex, 'dex', t, [[b2, 'nervous']], null, 4, { look: -0.6 }); E.label = 'WHO THOUGHT IT?'; TK.visible = false; lens(IN, 60); camLerp(IN, t, b2, S1(2) + 0.3, V(-0.8, 1.95, 3.9), V(-0.8, 1.95, 3.9), V(-0.8, 1.35, -1.0), V(-0.8, 1.35, -1.0), 0.03); IN.focus(4.3, 0.0008); items(mom, dex); } });
  // 3. Mom looked at Dex. Dex panicked, and thought, "I ate the whole gingerbread house."
  E.shot(S0(3), IN, (t) => { const b1 = WT(3, 'dex', 1, 0.3), b2 = WT(3, 'i', 0, 0.55); ging.visible = true; ging.position.set(0.08, 1.09, -0.12);
    if (t < b1) { seat(mom, 'mom', t, [[S0(3), 'suspicious']], null, 5, { look: 0.8 }); seat(dex, 'dex', t, [[S0(3), 'nervous']], null, 4); TK.visible = false; lens(IN, 60); camLerp(IN, t, S0(3), b1, V(-0.8, 1.95, 3.9), V(-0.8, 1.9, 3.5), V(-0.8, 1.35, -1.0), V(-0.8, 1.35, -1.0), 0.02); IN.focus(4.0, 0.001); items(mom, dex); }
    else { seat(dex, 'dex', t, [[b1, 'terrified'], [b2, 'embarrassed']], gesture('panic', t, b1, b2 - b1 + 0.3), 4); think(dex, 'I ATE THE WHOLE GINGERBREAD HOUSE', t, b2, { y: 0.17, s: 1.05 }); TK.visible = false; PIE.visible = false; lens(IN, 46); camLerp(IN, t, b1, S1(3) + 0.3, V(0.35, 2.05, 2.9), V(0.2, 2.0, 2.4), V(0.1, 1.95, -0.9), V(0.1, 1.95, -0.9), 0.03); IN.focus(3.3, 0.001); items(dex); } });
  // 4. bad. but that wasn't it.
  E.shot(S0(4), IN, (t) => { seat(hero, 'me', t, [[S0(4), 'disgusted'], [MID(4, 0.4), 'suspicious']], gesture('shakeNo', t, MID(4, 0.35), 1.2), 1); E.label = 'NOT THE SECRET'; TK.visible = false; close(IN, hero, t, S0(4), S1(4) + 0.3, 2.7, 2.3, -0.3, 0.1); items(hero); });
  // 5. so Dex looked at Mom. and Mom thought, "my homemade pie came from a gas station."
  E.shot(S0(5), IN, (t) => { const b1 = WT(5, 'and', 0, 0.3), b2 = WT(5, 'my', 0, 0.45); ging.visible = true; ging.position.set(0.08, 1.09, -0.12);
    if (t < b1) { seat(mom, 'mom', t, [[S0(5), 'smile'], [S0(5) + 0.6, 'nervous']], null, 5); seat(dex, 'dex', t, [[S0(5), 'angry']], gesture('point', t, S0(5), 2), 4, { look: -0.8 }); TK.visible = false; lens(IN, 60); camLerp(IN, t, S0(5), b1, V(-0.8, 1.95, 3.9), V(-0.8, 1.9, 3.5), V(-0.8, 1.35, -1.0), V(-0.8, 1.35, -1.0), 0.02); IN.focus(4.0, 0.001); items(mom, dex); }
    else { seat(mom, 'mom', t, [[b1, 'nervous'], [b2, 'embarrassed']], gesture('coverMouth', t, b1 + 0.1, 5), 5); think(mom, 'MY HOMEMADE PIE IS FROM A GAS STATION', t, b2, { y: 0.17, s: 1.05 }); TK.visible = false; lens(IN, 46); camLerp(IN, t, b1, S1(5) + 0.3, V(-1.1, 2.05, 2.9), V(-1.3, 2.0, 2.4), V(-1.7, 1.95, -0.9), V(-1.7, 1.95, -0.9), 0.03); IN.focus(3.5, 0.001); items(mom); } });
  // 6. Grandpa Lou dropped his fork. but that wasn't it either.
  E.shot(S0(6), IN, (t) => { const b1 = WT(6, 'dropped', 0, 0.35), b2 = WT(6, 'but', 0, 0.6), fall = Math.max(0, t - b1);
    seat(lou, 'lou', t, [[S0(6), 'shock'], [b2, 'sad']], t < b2 ? gesture('hold', t, S0(6), 2) : gesture('shakeNo', t, b2, 1.4), 3); if (t < b2) { fork.visible = true; fork.position.set(-2.3, Math.max(1.12, 1.75 - 4.9 * fall * fall), 0.55); fork.rotation.set(0.4 + fall * 6 * (fork.position.y > 1.13 ? 1 : 0), Math.PI / 2, fork.position.y > 1.13 ? fall * 4 : 1.57); if (t > b1 + 0.35) E.spark(fork, t, b1 + 0.35); }
    think(lou, 'I HAD THREE SLICES', t, b1 + 0.15, { y: 0.16 }); TK.visible = false; PIE.visible = false; lens(IN, 46); camLerp(IN, t, S0(6), S1(6) + 0.3, V(0.9, 2.0, 0.8), V(0.5, 1.95, 0.7), V(-3.0, 1.9, 0.4), V(-3.0, 1.9, 0.4), 0.03); IN.focus(3.2, 0.001); items(lou); });
  // 7. because then we heard it again. "I hope they never find out."
  E.shot(S0(7), IN, (t) => { const b1 = WT(7, 'i', 0, 0.5); family(t, S0(7), { me: 'scared', mia: 'terrified', mom: 'scared', dex: 'terrified', lou: 'surprised' }, {}); IN.expo = lerp(0.98, 0.72, seg(t, b1 - 0.3, b1 + 0.2)); think(null, NEVER, t, b1, { dark: 1, x: 0.5, y: 0.24, s: 1.5, shake: 1.6 }); E.label = null; wide(t, S0(7), S1(7) + 0.3, 1.2); items(hero, mia, mom, dex, lou); });
  // 8. it wasn't coming from the table. it was coming from the front door.
  E.shot(S0(8), IN, (t) => { const b1 = WT(8, 'it', 1, 0.5); IN.expo = 0.8;
    if (t < b1) { seat(hero, 'me', t, [[S0(8), 'scared']], null, 1, { look: lerp(0, 0.9, seg(t, S0(8) + 0.5, b1)) }); seat(mia, 'mia', t, [[S0(8), 'scared']], null, 2, { look: lerp(0, 0.9, seg(t, S0(8) + 0.6, b1)) }); E.label = 'NOT FROM THE TABLE'; TK.visible = false; lens(IN, 60); camLerp(IN, t, S0(8), b1, V(-0.8, 1.9, -2.9), V(-0.6, 1.85, -2.5), V(-0.8, 1.4, 1.8), V(-0.7, 1.4, 1.8), 0.03); IN.focus(4.0, 0.0008); items(hero, mia); }
    else { think(null, 'NEVER FIND OUT...', t, b1 + 0.2, { dark: 1, x: 0.5, y: 0.2, s: 1.15, shake: 1 }); E.label = null; camLerp(IN, t, b1, S1(8) + 0.3, V(0.4, 1.7, 1.2), V(0.6, 1.55, -1.3), V(0.7, 1.6, -4.8), V(0.7, 1.5, -4.8), 0.03); IN.focus(4.0, 0.0006); items(); } });
  // ---- outside
  const HX = 2, HZ = GZ + 6.6; const hartOut = (t, a, e, g, x = {}) => { place(hart, HX, HZ, Math.PI, 0); P(hart, t, e, g, 9, x); snowCap.visible = true; }; const door = (c, dx, z, y) => place(c, 2 + dx, GZ + z, 0, y);
  const out = (t) => { SNOW = 1; doorOpen.visible = true; town.update(t); };
  // 9. I opened it. and there, alone in the snow, was my principal.
  E.shot(S0(9), NT, (t) => { const b1 = WT(9, 'and', 0, 0.3); out(t);
    if (t < b1) { door(hero, 0, 0.95, 1.35); P(hero, t, [[S0(9), 'nervous'], [S0(9) + 0.4, 'shock']], null, 1); hartOut(t, S0(9), [[S0(9), 'neutral']], null); camLerp(NT, t, S0(9), b1, V(3.15, 2.5, HZ + 3.4), V(3.05, 2.5, HZ + 2.8), V(2.25, 2.35, GZ + 1), V(2.25, 2.35, GZ + 1), 0.02); NT.focus(8, 0.0004); items(hero, hart); }
    else { hartOut(t, b1, [[b1, 'sad']], gesture('hold', t, b1 - 1, 9)); E.inHand(hart, phone, 0, 0.98, 0.55, -0.3); E.label = t > WT(9, 'principal', 0, 0.9) ? 'PRINCIPAL HART' : 'ALONE IN THE SNOW'; camLerp(NT, t, b1, S1(9) + 0.3, V(2.7, 2.2, HZ - 4.7), V(2.5, 2.1, HZ - 4.0), V(2, 1.75, HZ), V(2, 1.8, HZ), 0.02); NT.focus(4.6, 0.0006); items(hart); } });
  // 10. he was holding the phone he took from me in October. but why tonight?
  E.shot(S0(10), NT, (t) => { const b1 = WT(10, 'but', 0, 0.7); out(t);
    if (t < b1) { hartOut(t, S0(10), [[S0(10), 'nervous']], gesture('hold', t, S0(10) - 1, 9)); E.inHand(hart, phone, 0, 1.12, 0.62, -0.25); lens(NT, 46); E.label = 'MY PHONE. SINCE OCTOBER'; camLerp(NT, t, S0(10), b1, V(2.5, 2.1, HZ - 4.2), V(2.3, 2.05, HZ - 3.6), V(2, 1.8, HZ), V(2, 1.8, HZ), 0.02); NT.focus(3.1, 0.0012); items(hart); }
    else { door(hero, 0, 0.95, 1.35); P(hero, t, [[b1, 'suspicious']], gesture('think', t, b1, 2), 1); think(hero, 'WHY TONIGHT?', t, b1); close(NT, hero, t, b1, S1(10) + 0.3, 2.7, 2.3, 0.3, 0.05); items(hero); } });
  // 11. Mister Hart tried to think about math. "seven times eight. seven times eight." but the rest slipped out.
  const hartClose = (t, a, b, d0, d1) => { hart.root.updateMatrixWorld(true); camLerp(NT, t, a, b, V(HX + 0.7, 2.25, HZ - d0), V(HX + 0.4, 2.2, HZ - d1), V(HX, 2.15, HZ), V(HX, 2.2, HZ), 0.02); NT.focus(d1, 0.0012); };
  E.shot(S0(11), NT, (t) => { const b1 = WT(11, 'seven', 0, 0.4), b2 = WT(11, 'seven', 1, 0.6), b3 = WT(11, 'but', 0, 0.8); out(t); hartOut(t, S0(11), [[S0(11), 'nervous'], [b1, 'determined'], [b3, 'worried']], gesture('hold', t, S0(11) - 1, 12), t > b1 && t < b3 ? { shake: 0.25 } : {}); E.inHand(hart, phone, 0, 0.98, 0.55, -0.3);
    think(hart, '7 x 8 = 56', t, b1, { x: 0.3, y: 0.3, end: b3 + 0.3 }); think(hart, '7 x 8 = 56!', t, b2, { x: 0.68, y: 0.19, end: b3 + 0.3 }); if (t > b3 + 0.3) think(hart, 'I HOPE THEY...', t, b3 + 0.3, { dark: 1, y: 0.2 }); hartClose(t, S0(11), S1(11) + 0.3, 3.9, 3.3); items(hart); });
  // 12. "I hope they never find out... I have nowhere to go tonight."
  E.shot(S0(12), NT, (t) => { const b1 = WT(12, 'i', 1, 0.5); out(t); hartOut(t, S0(12), [[S0(12), 'worried'], [b1, 'sad']], gesture('hold', t, S0(12) - 2, 12)); E.inHand(hart, phone, 0, 0.92, 0.55, -0.3);
    if (t < b1) think(hart, NEVER + '...', t, S0(12) - 1, { dark: 1, y: 0.2, s: 1.1 }); else think(hart, 'I HAVE NOWHERE TO GO TONIGHT', t, b1, { dark: 1, y: 0.2, s: 1.25 }); hartClose(t, S0(12), S1(12) + 0.3, 3.8, 3.1); items(hart); });
  // 13. nobody said a word. but he heard all five of us think the same thing.
  const five = (t, a, e, g) => { door(hero, 0, 0.95, 1.35); P(hero, t, [[a, e]], g, 1); place(mom, 0.95, GZ + 4.0, 0.08); P(mom, t, [[a, e]], null, 5); place(lou, 3.05, GZ + 4.0, -0.08); P(lou, t, [[a, e]], null, 3); place(dex, -0.45, GZ + 2.2, 0.15); P(dex, t, [[a, e]], null, 4); place(mia, 4.4, GZ + 2.2, -0.15); P(mia, t, [[a, e]], null, 2); };
  const fiveCam = (t, a, b, k) => { lens(NT, 58); camLerp(NT, t, a, b, V(2.1, 2.5, GZ + 11.6 - k), V(2.0, 2.45, GZ + 10.9 - k), V(2, 1.95, GZ + 2), V(2, 1.95, GZ + 2), 0.03); NT.focus(7.5, 0.0003); items(hero, mom, lou, dex, mia); };
  E.shot(S0(13), NT, (t) => { out(t); const b1 = WT(13, 'but', 0, 0.4);
    if (t < b1) { door(hero, 0, 0.95, 1.35); P(hero, t, [[S0(13), 'sad']], null, 1); close(NT, hero, t, S0(13), b1, 2.7, 2.3, -0.25, 0.05); items(hero); }
    else { five(t, b1, 'sad'); [hero, mom, lou, dex, mia].forEach((c, i) => think(c, '. . .', t, b1 + 0.2 + i * 0.16, { free: 1, s: 0.8 })); fiveCam(t, b1, S1(13) + 0.3, 0); } });
  // 14. "get him a chair."  (what Principal Hart sees)
  E.shot(S0(14), NT, (t) => { out(t); five(t, S0(14), 'smile', gesture('wave', t, S0(14), 2)); think(null, 'GET HIM A CHAIR', t, S0(14), { x: 0.5, y: 0.19, s: 1.6, gold: 1 }); fiveCam(t, S0(14), S1(14) + 0.3, 0.7); });
  // 15. then he took one bite of Mom's pie. and in this world, you can't fake it.
  const six = () => { chairs.hart.position.x = SEATS.hart[0]; snowCap.visible = false; };
  E.shot(S0(15), IN, (t) => { const b1 = WT(15, 'and', 0, 0.55), bt = WT(15, 'bite', 0, 0.3), k = seg(t, bt - 0.3, bt + 0.25); six(); 
    if (t < b1) { IN.expo = 0.8; seat(hart, 'hart', t, [[S0(15), 'nervous'], [bt + 0.3, 'surprised']], gesture('hold', t, S0(15) - 0.6, 4), 9); slice.visible = true; slice.position.set(0.55, 1.1, 0.4); hart.root.updateMatrixWorld(true); bite.visible = t < bt + 0.45; const hp = E.headP(hart); bite.position.set(lerp(0.75, hp.x - 0.62, k), lerp(1.4, hp.y - 0.5, k), 0.34); bite.rotation.set(0, Math.PI / 2, lerp(0, -0.35, k)); E.label = "MOM'S PIE"; TK.visible = false; PIE.visible = false; lens(IN, 46); camLerp(IN, t, S0(15), b1, V(-2.3, 2.1, 0.95), V(-1.9, 2.05, 0.8), V(1.4, 1.85, 0.4), V(1.4, 1.85, 0.4), 0.02); IN.focus(3.1, 0.001); items(hart); }
    else { seat(mom, 'mom', t, [[b1, 'worried']], gesture('coverMouth', t, b1, 4), 5, { look: 0.7 }); seat(dex, 'dex', t, [[b1, 'nervous']], null, 4, { look: 0.7 }); E.label = "YOU CAN'T FAKE IT"; TK.visible = false; lens(IN, 60); camLerp(IN, t, b1, S1(15) + 0.3, V(-0.8, 1.95, 3.9), V(-0.8, 1.9, 3.5), V(-0.8, 1.35, -1.0), V(-0.8, 1.35, -1.0), 0.02); IN.focus(4.0, 0.001); items(mom, dex); } });
  // 16. "best Christmas ever."
  E.shot(S0(16), IN, (t) => { six(); seat(hart, 'hart', t, [[S0(16), 'happy']], null, 9); seat(hero, 'me', t, [[S0(16), 'laugh']], gesture('cheer', t, S0(16) + 0.2, 2), 1, { turn: 0.75 }); seat(mia, 'mia', t, [[S0(16), 'happy']], gesture('clap', t, S0(16) + 0.2, 3), 2, { turn: 0.75 }); seat(mom, 'mom', t, [[S0(16), 'laugh']], null, 5, { turn: -0.75 }); seat(dex, 'dex', t, [[S0(16), 'laugh']], gesture('cheer', t, S0(16) + 0.35, 2), 4, { turn: -0.75 }); slice.visible = true; slice.position.set(0.55, 1.1, 0.4);
    think(hart, 'BEST CHRISTMAS EVER', t, S0(16), { x: 0.5, y: 0.2, s: 1.35, gold: 1 }); lens(IN, 58); camLerp(IN, t, S0(16), S1(16) + 0.35, V(-5.9, 2.75, 0.75), V(-5.4, 2.6, 0.65), V(0.2, 1.4, 0.4), V(0.2, 1.4, 0.4), 0.02); IN.focus(5.6, 0.0005); items(hart, hero, mia, mom, dex); });
  // 17. but that wasn't the strangest world in the catalogue.
  E.shot(S0(17), IN, (t) => { six(); seat(hero, 'me', t, [[S0(17), 'suspicious'], [MID(17, 0.6), 'smug']], null, 1); E.label = 'NOT THE STRANGEST WORLD'; TK.visible = false; close(IN, hero, t, S0(17), S1(17) + 0.3, 2.9, 2.4, -0.3, 0.1); items(hero); });
  // 18. so... which thought would YOU hope nobody hears tonight?
  E.shot(S0(18), IN, (t) => hook(t, S0(18), DURATION, true));

  // ---------- cloud thought bubbles: white = someone at the table, navy = the one without an owner, gold = the good ones ----------
  const cloud = (ctx, t, q) => { const pr = q.c ? E.proj(q.c, 0.5) : null; if (q.c && !pr) return; const k = backOut(clamp((t - q.t0) / 0.25)); if (k <= 0) return; const sc = q.s ?? 1; let fs = W * 0.062 * sc; ctx.save(); ctx.font = `900 ${fs}px Nunito`; const ws = q.txt.split(' '), max = W * 0.66; let L = [], l = '';
    for (const w of ws) { if (l && ctx.measureText(l + ' ' + w).width > max * (q.txt.length > 14 ? 0.72 : 1)) { L.push(l); l = w; } else l = l ? l + ' ' + w : w; } L.push(l);
    const bw = Math.max(...L.map((x) => ctx.measureText(x).width)) + fs * 1.3, bh = L.length * fs * 1.08 + fs * 0.9, sh = (q.shake ?? 0) * W * 0.004; let x = q.x !== undefined ? q.x * W : pr[0] + (q.c && !q.free ? W * 0.05 : 0), y = q.y !== undefined ? q.y * H : pr[1] - bh / 2 - W * 0.09; x = clamp(x, bw / 2 + W * 0.05, W * 0.95 - bw / 2) + Math.sin(t * 47) * sh; y = clamp(y, H * 0.075 + bh / 2, H * 0.5) + Math.cos(t * 41) * sh + Math.sin(t * 2.2) * W * 0.006;
    const [bg, fg, ln] = q.dark ? ['#141c3a', '#FFB547', '#4FD6E8'] : q.gold ? ['#FFD23F', '#0E1630', '#0E1630'] : ['#ffffff', '#0E1630', '#0E1630'], r = Math.min(bh * 0.34, fs * 0.85), P2 = []; const nx = Math.max(2, Math.round(bw / (r * 1.25))), ny = Math.max(1, Math.round(bh / (r * 1.6)));
    for (let i = 0; i <= nx; i++) for (const s of [-1, 1]) P2.push([-bw / 2 + bw * i / nx, s * bh / 2 * 0.82, r * (0.92 + 0.16 * Math.sin(i * 2.7 + s + t * 1.6))]); for (let j = 1; j < ny; j++) for (const s of [-1, 1]) P2.push([s * bw / 2, -bh / 2 + bh * j / ny, r]);
    const dots = []; if (pr) { const tx = clamp(pr[0], W * 0.03, W * 0.97), ty = pr[1] + W * 0.0; for (const [u, rr] of [[0.45, 0.021], [0.72, 0.014], [0.93, 0.009]]) dots.push([lerp(x + clamp(tx - x, -bw * 0.35, bw * 0.35), tx, u), lerp(y + bh / 2, ty, u), W * rr]); }
    const draw = (grow, col) => { ctx.fillStyle = col; for (const [a, b, c] of dots) { ctx.beginPath(); ctx.arc(a, b, c * clamp(k) + grow, 0, 7); ctx.fill(); } ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.roundRect(-bw / 2 - grow, -bh / 2 - grow, bw + 2 * grow, bh + 2 * grow, r); ctx.fill(); for (const [a, b, c] of P2) { ctx.beginPath(); ctx.arc(a, b, c + grow, 0, 7); ctx.fill(); } ctx.restore(); };
    if (q.dark || q.gold) { ctx.shadowColor = q.dark ? '#4FD6E8' : '#FFB547'; ctx.shadowBlur = W * 0.04; } draw(W * 0.0085, ln); ctx.shadowBlur = 0; draw(0, bg);
    ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; L.forEach((s, i) => ctx.fillText(s, 0, (i - (L.length - 1) / 2) * fs * 1.08 + fs * 0.05)); ctx.restore(); };
  const flakes = (ctx, t, a) => { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.globalAlpha = a; for (let k = 0; k < 80; k++) { const x = ((k * 97.3 + Math.sin(t * 0.7 + k) * 30) / 720 * W % W + W) % W, y = ((k * 211.7 + t * (60 + (k % 5) * 18)) / 1280 * H % H); ctx.beginPath(); ctx.arc(x, y, W * (0.003 + (k % 3) * 0.0018), 0, 7); ctx.fill(); } ctx.restore(); };
  return E.finish({ reset: () => { TK.visible = PIE.visible = true; lens(IN, 40); lens(NT, 42); TH = []; SNOW = 0; IN.expo = 0.98; snowCap.visible = false; chairs.hart.position.x = 9; }, overlay: (ctx, t) => { if (SNOW) flakes(ctx, t, SNOW); TH.forEach((q) => cloud(ctx, t, q)); } });
}
