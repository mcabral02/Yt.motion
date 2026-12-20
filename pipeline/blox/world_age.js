// World #55 of Curio's Catalogue: "the number over your head isn't your age, it's how old you're acting today" (PREMISES #16, Christmas).
// Grandpa Lou is 80 and his number says 7. On Christmas Eve Mom hides him in the garage because her boss comes to dinner. After
// dessert the garage is empty: his footprints lead across the street to the park, where he builds a giant snow fort with the street's
// kids (every number under ten). "I promised your grandma I'd never grow up." A snowball from Mom's boss: her number? Six. By midnight
// Mom is in the fort too (nine). Engine: world.js + cast.js + locations.js (first episode built on the location library, studio step 3c).
// NEW: floating number badges over every head (2D, pop + count-down when a number changes), night snow park + snow fort, footprints.
import { THREE, tex, makeStage, makeChar, room, rbox, ball, cyl, at, rot, mat, gesture, autoBlink, exprAt, tree, lamp, bench, house, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { castChar } from './cast.js';
import { makeWorld, V } from './world.js';
import { kitUtil, livingRoom } from './locations.js';
import { SENT, WORDS, VDUR } from './age_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;

export function build(gl, W, H, opt = {}) {
  const IN = makeStage(gl, W, H, { ...opt, indoor: true, fov: 40, shadowBox: 14, dof: true }); IN.expo = 0.95;
  const NT = makeStage(gl, W, H, { ...opt, renderer: IN.renderer, night: true, fov: 42, shadowBox: 24, dof: true, sky1: '#0b1534', sky2: '#2a3d72', fog: '#1a2a52' }); NT.expo = 1.15;
  const IS = IN.scene, NS = NT.scene, U = kitUtil(IS), UN = kitUtil(NS);
  const PROPS = []; const prop = (m, sc = IS) => { PROPS.push(m); m.visible = false; sc.add(m); return m; };

  // ---------- living room (x=0): Christmas, dining table with the boss's dinner ----------
  const LR = livingRoom(IS, U, { x: 0, christmas: true, wall: '#e3cfa8', banner: 'MERRY CHRISTMAS' }); LR.couch.position.set(-4.6, 0, 3.4);
  const table = new THREE.Group(); table.add(at(rbox(3.0, 0.12, 1.4, '#6b3a24', 0.03), 0, 1.0, 0)); for (const [x, z] of [[-1.3, -0.55], [1.3, -0.55], [-1.3, 0.55], [1.3, 0.55]]) table.add(at(cyl(0.06, 0.06, 1.0, '#4a2a1a'), x, 0.5, z));
  table.add(at(rbox(3.1, 0.02, 0.5, '#d62828', 0.01, { cast: false }), 0, 1.07, 0)); for (const x of [-0.9, 0, 0.9]) { table.add(at(cyl(0.22, 0.22, 0.03, '#f4f1ea'), x, 1.09, 0.3)); table.add(at(cyl(0.05, 0.05, 0.22, '#f4f1ea', { emissive: '#ffd9a0', ei: 0.4 }), x, 1.18, -0.3)); }
  table.add(at(ball(0.32, '#b8682f'), 0, 1.3, 0)); table.position.set(-1.2, 0, 0.2); IS.add(table);
  const train = new THREE.Group(); train.add(at(rbox(0.5, 0.3, 0.3, '#e63946', 0.06), 0, 0.2, 0)); train.add(at(cyl(0.08, 0.08, 0.22, '#1d1b1f'), 0.15, 0.42, 0)); for (const x of [-0.16, 0.16]) for (const z of [-0.16, 0.16]) train.add(rot(at(cyl(0.08, 0.08, 0.04, '#FFB547'), x, 0.08, z), Math.PI / 2, 0, 0));
  train.add(at(rbox(0.4, 0.26, 0.3, '#3f6fb5', 0.06), -0.55, 0.18, 0)); IS.add(train);
  const trackR = 1.0, TRX = 3.4, TRZ = -1.2; for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283; IS.add(rot(at(rbox(0.06, 0.03, 0.36, '#6b4a2f', 0.01, { cast: false }), TRX + Math.cos(a) * trackR, 0.02, TRZ + Math.sin(a) * trackR), 0, -a, 0)); }
  // ---------- garage (x=-60): grey walls, workbench, stool, back door that opens onto the snow ----------
  const GX = -60; room(IS, { w: 11, d: 9, wall: '#9aa0a8', floor: '#6f747c' }).group.position.x = GX; U.light(GX, 1, '#e8f0ff', 11);
  U.put(rbox(3.4, 0.14, 1.0, '#7a4a2a', 0.03), GX - 2.6, 1.1, -3.9); U.put(rbox(3.2, 1.05, 0.9, '#5a3a22', 0.03), GX - 2.6, 0.52, -3.9); U.put(rbox(3.0, 1.6, 0.05, '#c9b48a', 0.01), GX - 2.6, 2.4, -4.38);
  for (let k = 0; k < 5; k++) U.put(rbox(0.1, 0.5, 0.06, '#3a3d44', 0.02), GX - 3.6 + k * 0.5, 2.5, -4.32); U.logoOn(GX + 1.0, 3.2, -4.36, 0.9);
  const stool = new THREE.Group(); stool.add(at(cyl(0.35, 0.35, 0.08, '#e63946'), 0, 0.7, 0)); for (let k = 0; k < 3; k++) stool.add(at(cyl(0.03, 0.03, 0.7, '#2c3140'), Math.cos(k * 2.1) * 0.25, 0.35, Math.sin(k * 2.1) * 0.25)); stool.position.set(GX + 0.5, 0, -1.6); IS.add(stool);
  U.put(rbox(1.5, 2.6, 0.05, '#cfe6ff', 0.01, { emissive: '#9fc8ff', ei: 0.9, cast: false }), GX + 3.6, 1.3, -4.38); const door = new THREE.Group(); door.add(at(rbox(1.5, 2.6, 0.12, '#5a3a22', 0.03), 0.75, 1.3, 0)); door.position.set(GX + 2.85, 0, -4.3); IS.add(door);
  U.put(rbox(1.4, 0.5, 0.05, '#ffffff', 0.01, { cast: false }), GX + 3.6, 0.25, -4.33);
  // ---------- park across the street (night snow): snow ground, fort, trees, lamps, houses behind ----------
  const snow = mat('#e8eef6', { rough: 0.9, coat: 0, map: tex('speckle', 40, 40) });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), snow); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; NS.add(ground);
  NS.add(at(rbox(60, 0.06, 8, '#3a3f4a', 0.01, { cast: false }), 0, 0.02, 14)); for (let x = -28; x < 30; x += 5) NS.add(at(rbox(2.4, 0.07, 0.2, '#d9b84a', 0.01, { cast: false }), x, 0.03, 14));
  for (let k = 0; k < 4; k++) { const h = house(-16 + k * 11, -26, k + 1, 1); h.rotation.y = -Math.PI / 2; NS.add(h); }
  [[-9, -6, 1.2, 3], [10, -8, 1.3, 5], [-14, 2, 1.0, 7], [14, 1, 1.1, 9], [3, -14, 1.4, 11]].forEach(([x, z, s, sd]) => NS.add(tree(x, z, s, sd, true)));
  NS.add(lamp(-5.5, 6, 1)); NS.add(lamp(6.5, 6, -1)); NS.add(bench(-7, 2, 0.4));
  const pl1 = UN.light(-6.8, 6, '#ffd9a0', 22, 6.1), pl2 = UN.light(5.2, 6, '#ffd9a0', 22, 6.1);
  const FORT = new THREE.Group(); const brick = (x, y, z, ry = 0) => FORT.add(rot(at(rbox(0.9, 0.5, 0.6, '#f4f8fb', 0.12, { rough: 0.85, coat: 0 }), x, y, z), 0, ry, 0));
  for (let r = 0; r < 4; r++) for (let k = -4; k <= 4; k++) { if (r === 3 && k % 2) continue; brick(k * 0.95 + (r % 2) * 0.45, 0.25 + r * 0.5, -2.2); }
  for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) brick(s * 4.3, 0.25 + r * 0.5, -1.2 + k * 0.95, Math.PI / 2);
  for (const s of [-1, 1]) { FORT.add(at(cyl(0.9, 1.0, 2.4, '#f4f8fb', { rough: 0.85, coat: 0 }), s * 4.3, 1.2, -2.2)); FORT.add(at(cyl(0.95, 0.95, 0.3, '#e8eef6'), s * 4.3, 2.5, -2.2)); }
  FORT.add(at(cyl(0.03, 0.03, 1.6, '#6b4a2f'), 4.3, 3.4, -2.2)); FORT.add(at(rbox(0.9, 0.55, 0.03, '#e63946', 0.01), 4.75, 3.9, -2.2)); NS.add(FORT); UN.logoOn(-4.3, 3.2, -1.25, 0.8);
  const SB = [0, 1, 2, 3].map(() => prop(ball(0.16, '#ffffff', { rough: 0.9, coat: 0 }), NS));
  for (let k = 0; k < 6; k++) NS.add(at(ball(0.18, '#ffffff', { rough: 0.9, coat: 0 }), -2 + k * 0.4, 0.15, -1.6 + (k % 2) * 0.2));
  // footprints from the street to the fort
  const STEPS = []; for (let k = 0; k < 22; k++) { const m = at(rot(rbox(0.22, 0.02, 0.4, '#9aa8bf', 0.05, { cast: false }), 0, 0.1 * Math.sin(k), 0), (k % 2 ? 0.25 : -0.25) + Math.sin(k * 0.3) * 0.6, 0.06, 13 - k * 0.6); NS.add(m); STEPS.push(m); }

  // ---------- cast ----------
  const hero = castChar('me'), lou = castChar('lou');
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#6b3a24', hair2: '#8a4a2a', style: 'blkBob', shirt: '#9b2335', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#2b2b33' });
  const boss = makeChar({ name: 'boss', height: 1.02, skin: PAL.skins[0], hair: '#d9c27a', hair2: '#e8d590', style: 'blkLong', shirt: '#2c3140', top: 'jacket', inner: '#ffffff', face: 'blkSharp', lash: true, glasses: '#9a7a2a', pants: '#2c3140', shoe: '#1d1b1f' });
  const KD = [[PAL.skins[3], '#1d1b1f', 'blkBuzz', '#3f6fb5', 'blkWide', 'beanie', '#e63946'], [PAL.skins[4], '#b5451d', 'blkLong', '#2a9d8f', 'blkSoft', null], [PAL.skins[2], '#2b1d14', 'blkSpikes', '#f2c14e', 'blk', 'beanie', '#2f7d38'], [PAL.skins[5], '#1d1b1f', 'blkBob', '#9b5de5', 'blkSoft', null], [PAL.skins[0], '#e0b04a', 'blkMessy', '#e76f51', 'blkWide', 'beanie', '#3f6fb5']]
    .map(([skin, hair, style, shirt, face, hat, hatColor], i) => makeChar({ name: 'k' + i, height: 0.62 + 0.05 * (i % 3), skin, hair, style, shirt, top: 'hoodie', face, pants: '#26262c', hat: hat ?? undefined, hatColor, lash: i % 2 === 1 }));
  const ALL = [hero, lou, mom, boss, ...KD];
  const E = makeWorld({ W, H, num: 55, SENT, WORDS, VDUR, cast: ALL, props: PROPS, stages: [IN, NT],
    hot: ['number', 'age', 'acting', 'thirteen', 'eighty', 'seven', 'christmas', 'problem', 'boss', 'hid', 'garage', 'smiled', 'empty', 'open', 'footprints', 'park', 'fort', 'twelve', 'ten', 'kid', 'promised', 'grandma', 'grow', 'keeping', 'snowball', 'six', 'midnight', 'nine', 'strangest', 'catalogue'] });
  const { S0, S1, D, MID, WT, place, P, close, camLerp, shoot, items, say, sitOn } = E;

  // ---------- number badges over heads: [char, from, to, tChange, tPop] ----------
  let NUMS = [];
  const num = (c, n, t0 = -1, n2, t2) => NUMS.push([c, n, n2, t2, t0]);
  const drawNums = (ctx, t) => { for (const [c, n, n2, t2, t0] of NUMS) { if (!c.root.visible) continue; const q = E.proj(c, 0.62 * (c.height / 2.34)); if (!q) continue;
    const p2 = E.proj(c, -1.6 * (c.height / 2.34)); const px = p2 ? Math.abs(p2[1] - q[1]) : W * 0.2; const r = clamp(px * 0.2, W * 0.045, W * 0.11);
    const ch = n2 !== undefined && t >= t2, k = backOut(clamp((t - (ch ? t2 : t0)) / 0.3)), val = ch ? n2 : n; const y = clamp(q[1] - r * 1.1, H * 0.19, H * 0.55), x = clamp(q[0], r * 1.2, W - r * 1.2);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.05 * Math.sin(t * 2 + q[0])); ctx.shadowColor = '#FFB547'; ctx.shadowBlur = r * 0.6; ctx.fillStyle = val < 10 ? '#4FD6E8' : '#FFB547'; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = r * 0.14;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke(); ctx.fillStyle = '#0b0f1e'; ctx.font = `900 ${r * (val > 9 ? 1.05 : 1.3)}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(val), 0, r * 0.08); ctx.restore(); } };
  const flakes = (ctx, t, a = 1) => { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.globalAlpha = a; for (let k = 0; k < 70; k++) { const x = ((k * 97.3 + Math.sin(t * 0.7 + k) * 30) % W + W) % W, y = ((k * 211.7 + t * (60 + (k % 5) * 18)) % H); ctx.beginPath(); ctx.arc(x, y, W * (0.003 + (k % 3) * 0.0018), 0, 7); ctx.fill(); } ctx.restore(); };
  let SNOW = 0;

  const trainAt = (t) => { const a = t * 1.1; train.position.set(TRX + Math.cos(a) * trackR, 0, TRZ + Math.sin(a) * trackR); train.rotation.y = -a - Math.PI / 2; };
  // Grandpa on the rug by the tree, playing with the train (hook + loop end)
  const louTrain = (t, a, e = 'happy') => { trainAt(t); sitOn(lou, TRX - 1.6, TRZ + 0.6, 1.2, 0.2); P(lou, t, [[a, e]], gesture('point', t, a + 0.4, 2.2), 2, { sit: 1, lean: 0.3 }); };
  const hook = (t, a, b, back) => { louTrain(t, a, back ? 'smug' : 'happy'); num(lou, 7, back ? a : -1);
    E.label = back ? "WHAT'S YOUR NUMBER?" : t < WT(0, 'it', 1, 0.5) ? 'YOUR NUMBER = HOW YOU ACT' : 'NOT YOUR AGE';
    camLerp(IN, t, a, b, V(TRX + 1.4, 2.6, TRZ + 4.6), V(TRX + 1.1, 2.4, TRZ + 3.9), V(2.0, 0.95, -0.7), V(2.0, 1.0, -0.7), 0.02); IN.focus(4.6, 0.0008); items(lou); };
  E.shot(0, IN, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. mine says thirteen. but Grandpa Lou is eighty... and his says seven.
  E.shot(S0(1), IN, (t) => { const b1 = WT(1, 'but', 0, 0.35), b2 = WT(1, 'and', 0, 0.7);
    if (t < b1) { place(hero, 1.6, 2.0, -0.3); P(hero, t, [[S0(1), 'neutral'], [S0(1) + 0.6, 'smug']], gesture('pointUp', t, S0(1) + 0.2, 1.4), 1); num(hero, 13, S0(1) + 0.15); E.label = 'ME: 13'; close(IN, hero, t, S0(1), b1, 3.2, 2.8, 0.3, 0.1); items(hero); }
    else { louTrain(t, b1); num(lou, 80, b1, 7, b2 + 0.2); E.label = t < b2 ? 'GRANDPA LOU: 80' : 'ACTS LIKE: 7'; close(IN, lou, t, b1, S1(1) + 0.3, 3.3, 2.7, -0.5, 0.2); items(lou); } });
  // 2. and on Christmas Eve, that was a problem. Mom invited her boss to dinner.
  E.shot(S0(2), IN, (t) => { const b1 = WT(2, 'mom', 0, 0.55);
    if (t < b1) { louTrain(t, S0(2), 'laugh'); num(lou, 7); place(hero, TRX - 3.4, TRZ + 2.6, 0.9); P(hero, t, [[S0(2), 'nervous']], gesture('facepalm', t, S0(2) + 0.3, 1.6), 1); num(hero, 13);
      E.label = 'CHRISTMAS EVE'; camLerp(IN, t, S0(2), b1, V(6.0, 2.6, 2.6), V(5.6, 2.4, 2.2), V(1.6, 0.9, -0.2), V(1.6, 0.9, -0.2), 0.02); IN.focus(6, 0.0008); items(lou, hero); }
    else { place(mom, -1.7, 1.8, 0.5); P(mom, t, [[b1, 'nervous']], gesture('holdHead', t, b1 + 0.1, 2), 3); num(mom, 41, b1); place(boss, -0.4, 2.5, -0.4); P(boss, t, [[b1, 'neutral']], gesture('hold', t, b1, 3), 4); num(boss, 45, b1 + 0.3);
      E.label = "MOM'S BOSS"; camLerp(IN, t, b1, S1(2) + 0.3, V(-1.0, 2.2, 9.4), V(-1.0, 2.1, 8.6), V(-1.05, 1.5, 2.1), V(-1.05, 1.5, 2.1), 0.02); IN.focus(6, 0.0008); items(mom, boss); } });
  // 3. so she hid Grandpa in the garage. he didn't argue. he just smiled.
  E.shot(S0(3), IN, (t) => { const b1 = WT(3, 'he', 0, 0.45), b2 = WT(3, 'he', 1, 0.75);
    sitOn(lou, GX + 0.5, -1.6, 0.2, 0.74); P(lou, t, [[S0(3), 'neutral'], [b2, 'smile']], t < b2 ? null : gesture('nodYes', t, b2, 1.2), 2, { sit: 1 }); num(lou, 7);
    if (t < b1) { place(mom, GX + 1.8, -0.2, -0.9); P(mom, t, [[S0(3), 'nervous']], gesture('point', t, S0(3) + 0.1, 1.6), 3); num(mom, 41); E.label = 'HIDDEN IN THE GARAGE';
      camLerp(IN, t, S0(3), b1, V(GX + 1.1, 2.6, 5.4), V(GX + 1.0, 2.4, 4.6), V(GX + 1.1, 1.2, -0.9), V(GX + 1.1, 1.2, -0.9), 0.02); IN.focus(5, 0.0008); items(lou, mom); }
    else { E.label = t < b2 ? "HE DIDN'T ARGUE" : 'HE JUST SMILED'; close(IN, lou, t, b1, S1(3) + 0.3, 3.0, 2.4, 0.3, 0.1); items(lou); } });
  // 4. after dessert, I went to check on him. the garage was empty. the back door, wide open.
  E.shot(S0(4), IN, (t) => { const b1 = WT(4, 'the', 0, 0.4), b2 = WT(4, 'the', 1, 0.7); door.rotation.y = -1.6;
    if (t < b1) { const u = seg(t, S0(4), b1); place(hero, GX - 3.6 + 2.2 * u, 2.4, 1.6); P(hero, t, [[S0(4), 'suspicious']], null, 1, { gait: 1 - seg(t, b1 - 0.4, b1), dist: 2.2 * u }); num(hero, 13);
      E.label = 'AFTER DESSERT'; camLerp(IN, t, S0(4), b1, V(GX + 2.0, 1.4, 4.6), V(GX + 1.4, 1.4, 4.2), V(GX - 2.6, 1.2, 2.0), V(GX - 1.6, 1.2, 2.2), 0.02); IN.focus(4, 0.0008); items(hero); }
    else if (t < b2) { place(hero, GX - 1.4, 2.4, 2.6); P(hero, t, [[b1, 'shock']], gesture('armsOut', t, b1, 1.2), 1); num(hero, 13); E.label = 'EMPTY';
      camLerp(IN, t, b1, b2, V(GX - 0.6, 2.8, 4.2), V(GX - 0.6, 2.9, 4.6), V(GX + 0.4, 0.8, -1.6), V(GX + 0.4, 0.8, -1.6), 0.02); IN.focus(5, 0.0008); items(hero); }
    else { E.label = 'BACK DOOR: OPEN'; E.flash(t, b2, 0.35); camLerp(IN, t, b2, S1(4) + 0.3, V(GX + 1.8, 1.7, 1.2), V(GX + 2.3, 1.7, -0.2), V(GX + 3.4, 1.4, -4.3), V(GX + 3.5, 1.3, -4.3), 0.02); IN.focus(4, 0.0008); items(); } });
  // 5. his footprints went across the street, to the park.  (night outside)
  E.shot(S0(5), NT, (t) => { SNOW = 1; const u = seg(t, S0(5), S1(5) + 0.3); place(hero, lerp(-0.4, 0.3, u), 10.5 - 3.5 * u, Math.PI); P(hero, t, [[S0(5), 'suspicious']], null, 1, { gait: 1, dist: 3.5 * u }); num(hero, 13);
    E.label = t < WT(5, 'to', 0, 0.75) ? 'FOOTPRINTS' : 'TO THE PARK'; camLerp(NT, t, S0(5), S1(5) + 0.3, V(0.6, 0.9, 16.5), V(0.4, 1.4, 14.0), V(0, 0.2, 8.0), V(0, 1.0, 0), 0.02); NT.focus(7, 0.0008); items(hero); });
  // 6. Grandpa was building a giant snow fort with twelve kids from our street. every number under ten.
  const kidsFort = (t, a, e = 'happy', throwing = false) => { [[-2.6, -0.6, 0.3], [-1.2, 0.4, -0.2], [0.6, -0.2, 0.2], [2.0, 0.6, -0.4], [3.2, -0.8, -0.6]].forEach(([x, z, y], i) => { place(KD[i], x, z, y);
    P(KD[i], t, [[a, e]], throwing ? gesture(i % 2 ? 'cheer' : 'pointUp', t, a + 0.15 * i, 2.5) : gesture(i % 2 ? 'clap' : 'jump', t, a + 0.2 * i, 2.5), 5 + i); num(KD[i], [6, 8, 5, 9, 7][i]); }); };
  E.shot(S0(6), NT, (t) => { SNOW = 1; const b1 = WT(6, 'every', 0, 0.7); place(lou, 0, -1.4, 0.2); P(lou, t, [[S0(6), 'excited']], gesture('cheer', t, S0(6) + 0.3, 2.5), 2); num(lou, 7); kidsFort(t, S0(6));
    E.label = t < b1 ? 'A GIANT SNOW FORT' : 'EVERY NUMBER UNDER 10'; camLerp(NT, t, S0(6), S1(6) + 0.3, V(0.4, 3.6, 10.5), V(0.2, 2.6, 8.4), V(0, 1.2, -1.0), V(0, 1.0, -1.0), 0.02); NT.focus(9, 0.0006); items(lou, ...KD); });
  // 7. I asked him why he acts like a kid. "I promised your grandma I'd never grow up. I'm keeping it."
  E.shot(S0(7), NT, (t) => { SNOW = 0.6; const b1 = WT(7, 'he', 0, 0.4), b2 = WT(7, "i'm", 0, 0.85);
    place(lou, 0.4, 0.4, -0.5); place(hero, -1.2, 1.4, 2.2);
    if (t < b1) { P(hero, t, [[S0(7), 'confused']], gesture('shrug', t, S0(7) + 0.2, 1.4), 1); P(lou, t, [[S0(7), 'smile']], null, 2); num(hero, 13); num(lou, 7); E.label = 'WHY ACT LIKE A KID?'; camLerp(NT, t, S0(7), b1, V(-3.4, 1.9, 5.0), V(-3.0, 1.8, 4.4), V(-0.4, 1.2, 0.9), V(-0.4, 1.2, 0.9), 0.02); NT.focus(5, 0.0008); items(hero, lou); }
    else { P(lou, t, [[b1, 'sad'], [b2, 'smile']], gesture('hold', t, b1, 4), 2, { talk: t < S1(7) ? 1 : 0 }); num(lou, 7); say(lou, t < b2 ? "I PROMISED YOUR GRANDMA I'D NEVER GROW UP" : "I'M KEEPING IT", t, t < b2 ? b1 : b2, 1e9, '#1d3a78');
      E.label = 'A PROMISE'; close(NT, lou, t, b1, S1(7) + 0.3, 3.2, 2.6, -0.3, 0.1); items(lou); } });
  // 8. then a snowball hit him in the back. from Mom's boss. her number? six.
  E.shot(S0(8), NT, (t) => { SNOW = 1; const hit = WT(8, 'back', 0, 0.3), b1 = WT(8, 'from', 0, 0.45), b2 = WT(8, 'six', 0, 0.85);
    if (t < b1) { place(lou, 0.4, 0.4, 0.4); P(lou, t, [[S0(8), 'smile'], [hit, 'shock']], t > hit ? gesture('flinch', t, hit, 1.0) : null, 2, { hop: t > hit && t < hit + 0.3 ? 0.08 : 0 }); num(lou, 7);
      const s = SB[0]; if (t < hit) { const u = seg(t, hit - 0.55, hit); s.visible = true; s.position.set(lerp(-5.6, 0.2, u), 1.6 + Math.sin(Math.PI * u) * 1.0, lerp(0.8, 0.2, u)); }
      E.flash(t, hit, 0.5); E.label = t < hit ? null : 'SNOWBALL!'; close(NT, lou, t, S0(8), b1, 3.4, 2.8, 0.9, 0.2); items(lou); }
    else { place(boss, -6.0, 0.6, 0.6); P(boss, t, [[b1, 'smug'], [b2, 'laugh']], gesture('cheer', t, b1 + 0.2, 2.5), 4, { joy: 1 }); num(boss, 45, b1, 6, b2);
      E.label = t < b2 ? "MOM'S BOSS" : 'HER NUMBER: 6'; close(NT, boss, t, b1, S1(8) + 0.3, 3.4, 2.8, 0.2, 0.1); items(boss); } });
  // 9. by midnight, Mom was in the fort too. number nine.
  E.shot(S0(9), NT, (t) => { SNOW = 1; const b1 = WT(9, 'number', 0, 0.7); kidsFort(t, S0(9), 'laugh', true); place(lou, 0, -1.2, 0); P(lou, t, [[S0(9), 'laugh']], gesture('cheer', t, S0(9), 3), 2); num(lou, 7);
    place(mom, -3.6, 1.4, 0.6); P(mom, t, [[S0(9), 'excited']], gesture('jump', t, S0(9) + 0.2, 2), 3); num(mom, 41, S0(9), 9, b1); place(boss, 3.8, 1.2, -0.5); P(boss, t, [[S0(9), 'laugh']], gesture('cheer', t, S0(9) + 0.4, 2.5), 4); num(boss, 6);
    place(hero, -1.4, 2.2, 0.2); P(hero, t, [[S0(9), 'happy']], gesture('clap', t, S0(9) + 0.3, 2.5), 1); num(hero, 13, -1, 10, b1 + 0.3);
    SB.forEach((s, i) => { const u = ((t * 0.9 + i * 0.25) % 1); s.visible = true; s.position.set(lerp(-4 + i * 2.5, 4 - i * 2, u), 1.0 + Math.sin(Math.PI * u) * 2.2, lerp(2, -2, u)); });
    E.label = t < b1 ? 'BY MIDNIGHT' : 'MOM: 9'; camLerp(NT, t, S0(9), S1(9) + 0.3, V(0, 2.8, 11.5), V(0, 3.4, 13.0), V(0, 1.3, 0), V(0, 1.6, 0), 0.03); NT.focus(11, 0.0005); items(lou, mom, boss, hero, ...KD); });
  // 10. but that wasn't the strangest world in the catalogue.
  E.shot(S0(10), NT, (t) => { SNOW = 0.8; place(lou, 0.4, 0.4, 0); P(lou, t, [[S0(10), 'suspicious'], [MID(10, 0.6), 'smug']], null, 2); num(lou, 7); E.label = 'NOT THE STRANGEST WORLD'; close(NT, lou, t, S0(10), S1(10), 3.0, 2.5, 0.1, 0.1); items(lou); });
  E.shot(S0(11), IN, (t) => hook(t, S0(11), DURATION, true));

  return E.finish({ reset: () => { NUMS = []; SNOW = 0; door.rotation.y = 0; IN.grade({ sepia: 0 }); }, overlay: (ctx, t) => { if (SNOW) flakes(ctx, t, SNOW); drawNums(ctx, t); } });
}
