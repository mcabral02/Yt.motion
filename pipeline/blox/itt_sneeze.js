// In This Town ep.18 "the sneeze swap": if you sneeze, you swap bodies with the closest person. Complete one-part story (Roblox style kit v7).
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, smooth, PAL, bench } from './kit.js';
import { SENT, WORDS, VDUR } from './sneeze_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// sneeze moments (shared with sound.py: keep the same formulas there)
export const SNEEZES = { hook: 1.6, grandpa: MID(2, 0.35), big: MID(18, 0.75) };

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 40, shadowBox: 24 });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  const town = buildTown(day.scene, { clear: [-60, 20] });
  const DS = day.scene, IS = ind.scene;
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16, y = 4.6) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); sc.add(p); };
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15) => { sc.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), x, y, z - 0.03)); sc.add(at(decal(logoTex(), s, s), x, y, z)); };

  // ---------- bus stop (day, z=0): bench + shelter sign ----------
  DS.add(bench(2.6, -2.0, -Math.PI / 2));
  const stopSign = new THREE.Group(); stopSign.add(at(cyl(0.07, 0.07, 3.2, '#2c3140'), 0, 1.6, 0)); const ss = sign('BUS', '#2a6fd6', '#ffffff', 0.9, 0.6, 0.6); ss.position.set(0, 3.0, 0.06); stopSign.add(ss); stopSign.position.set(3.0, 0, 0.6); stopSign.rotation.y = -Math.PI / 2 + 0.6; DS.add(stopSign);
  const board = new THREE.Group(); board.add(at(rbox(0.12, 2.2, 3.0, '#f4f1ea', 0.04), 0, 1.6, 0)); board.add(at(rbox(0.1, 1.0, 0.12, '#2c3140', 0.03), 0, 0.5, 0)); board.position.set(3.3, 0, -6.5); DS.add(board);
  // skateboard
  const skate = new THREE.Group(); skate.add(at(rbox(0.5, 0.06, 1.5, '#e63946', 0.03), 0, 0.16, 0)); for (const [x, z] of [[-0.18, 0.5], [0.18, 0.5], [-0.18, -0.5], [0.18, -0.5]]) skate.add(at(rot(cyl(0.07, 0.07, 0.08, '#f4f1ea'), 0, 0, Math.PI / 2), x, 0.07, z)); DS.add(skate);

  // ---------- doctor's office (ind, x=40) and restaurant (ind, x=80) ----------
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.5, wall: '#d9eef0', floor: '#9aa4ad' }).group.position.x = 40; light(IS, 40);
  IS.add(at(rbox(1.6, 0.8, 3.2, '#f4f4f4', 0.08), 37.5, 0.4, -2.6)); IS.add(at(rbox(1.5, 0.12, 3.0, '#9fd3e0', 0.05), 37.5, 0.86, -2.6));
  logoOn(IS, 43.6, 3.0, -4.85, 1.0);
  const plus = sign('+', '#e63946', '#ffffff', 0.9, 0.9, 0.9); plus.position.set(40.6, 3.6, -4.86); IS.add(plus);
  room(IS, { w: 12, d: 10, window: 'back', winX: -2.5, wall: '#f2dcc0', floor: '#7a4a2a' }).group.position.x = 80; light(IS, 80, 1, '#ffe2b8');
  for (const x of [78, 82.4]) { IS.add(at(cyl(0.9, 0.9, 0.1, '#f4f1ea'), x, 1.15, -1.2)); IS.add(at(cyl(0.12, 0.2, 1.1, '#3a3d44'), x, 0.55, -1.2)); IS.add(at(cyl(0.3, 0.3, 0.04, '#ffffff'), x, 1.22, -1.0)); }
  const noP = sign('NO PEPPER', '#d62828', '#ffffff', 2.6, 0.8, 0.5); noP.position.set(80, 3.6, -4.86); IS.add(noP);
  logoOn(IS, 76.2, 3.0, -4.85, 1.0);
  const masks = [0, 1].map(() => { const m = rbox(0.62, 0.36, 0.08, '#dff3f6', 0.06); IS.add(m); return m; });

  // ---------- school hall with the spelling bee stage (ind, x=0) ----------
  room(IS, { w: 18, d: 16, h: 6.4, wall: '#c9d6e8', floor: '#a7713f' }); light(IS, 0, 0, '#fff0d6', 22, 5.8); light(IS, 0, -5, '#ffe9c4', 14, 5.6);
  const SY = 0.7; // stage top
  IS.add(at(rbox(14, SY, 5.4, '#7a4a2a', 0.04), 0, SY / 2, -5.2));
  for (const s of [-1, 1]) { IS.add(at(rbox(2.2, 5.8, 0.4, '#a5262d', 0.15), s * 6.4, 2.9 + SY / 2, -7.4)); for (let k = 0; k < 4; k++) IS.add(at(rbox(0.12, 5.6, 0.5, '#8a1f25', 0.05), s * (5.6 + k * 0.5), 2.9 + SY / 2, -7.2)); }
  const banner = sign('SPELLING BEE FINAL', '#ffb703', '#1d1d22', 7.0, 1.1, 0.5); banner.position.set(0, 5.1, -7.85); IS.add(banner);
  logoOn(IS, -4.2, 3.4, -7.85, 1.3);
  // mic stand
  const mic = new THREE.Group(); mic.add(at(cyl(0.3, 0.3, 0.05, '#2b2b33'), 0, 0.03, 0)); mic.add(at(cyl(0.035, 0.035, 1.75, '#3a3d44'), 0, 0.88, 0)); mic.add(at(ball(0.1, '#1d1d22'), 0, 1.78, 0.02)); mic.position.set(-0.7, SY, -3.0); IS.add(mic);
  // judge's table (stage right) with name plate, papers, trophy
  const JT = V(3.6, SY, -4.6);
  IS.add(at(rbox(2.8, 1.0, 1.0, '#3d5a80', 0.05), JT.x, SY + 0.5, JT.z)); IS.add(at(rbox(3.0, 0.1, 1.2, '#2b3550', 0.03), JT.x, SY + 1.03, JT.z));
  const plate = sign('JUDGE', '#f4f1ea', '#1d1d22', 0.9, 0.3, 0.6); plate.position.set(JT.x - 0.6, SY + 1.2, JT.z + 0.3); plate.rotation.x = -0.4; IS.add(plate);
  IS.add(at(rbox(0.7, 0.05, 0.5, '#ffffff', 0.01), JT.x + 0.6, SY + 1.1, JT.z));
  IS.add(at(rbox(0.7, 0.45, 0.6, '#5a3a22', 0.05), JT.x, SY + 0.225, JT.z - 1.1)); // judge chair seat block
  const trophy = new THREE.Group(); trophy.add(at(rbox(0.36, 0.14, 0.36, '#3a3d44', 0.03), 0, 0.07, 0)); trophy.add(at(cyl(0.05, 0.08, 0.3, '#f2c14e', { metal: 0.8, rough: 0.25 }), 0, 0.3, 0)); trophy.add(at(cyl(0.24, 0.1, 0.36, '#f2c14e', { metal: 0.8, rough: 0.25 }), 0, 0.62, 0)); for (const s of [-1, 1]) trophy.add(at(rot(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 6, 12), new THREE.MeshPhysicalMaterial({ color: '#f2c14e', metalness: 0.8, roughness: 0.25 })), 0, 0, 0), s * 0.27, 0.66, 0)); IS.add(trophy);
  // audience chairs
  for (let r = 0; r < 3; r++) for (let k = -4; k <= 4; k++) { const x = k * 1.6, z = 1.6 + r * 2.0; IS.add(at(rbox(1.0, 0.12, 0.9, '#2f6b8f', 0.04), x, 0.42, z)); IS.add(at(rbox(1.0, 0.9, 0.12, '#2f6b8f', 0.04), x, 1.05, z + 0.45)); IS.add(at(rbox(0.1, 0.4, 0.1, '#2b2b33', 0.02), x, 0.2, z)); }
  // exit door (left wall)
  IS.add(at(rbox(0.2, 3.0, 1.8, '#5d7a99', 0.04), -8.9, 1.5, -1.0)); const ex = sign('EXIT', '#2a9d8f', '#ffffff', 1.1, 0.45, 0.6); ex.position.set(-8.78, 3.4, -1.0); ex.rotation.y = Math.PI / 2; IS.add(ex);
  // pepper shaker
  const pepper = new THREE.Group(); pepper.add(at(cyl(0.09, 0.1, 0.26, '#f4f1ea'), 0, 0, 0)); pepper.add(at(cyl(0.08, 0.09, 0.1, '#8a8f99', { metal: 0.6 }), 0, 0.17, 0)); IS.add(pepper);
  // grading office (ind, x=-40)
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.5, wall: '#e8dcc4', floor: '#8a5a33' }).group.position.x = -40; light(IS, -40);
  IS.add(at(rbox(3.2, 0.12, 1.6, '#7a4a2a', 0.04), -40, 1.05, -1.6)); for (const [x, z] of [[-1.4, -0.6], [1.4, -0.6], [-1.4, 0.6], [1.4, 0.6]]) IS.add(at(rbox(0.12, 1.05, 0.12, '#5a3a22', 0.03), -40 + x, 0.52, -1.6 + z));
  IS.add(at(rbox(0.7, 0.45, 0.6, '#5a3a22', 0.05), -40, 0.225, -0.25));
  for (let k = 0; k < 9; k++) IS.add(at(rbox(0.6, 0.03, 0.45, '#ffffff', 0.005), -40.8 + (k % 2) * 0.05, 1.13 + k * 0.035, -1.6));
  const redM = sign('F  F  F', '#ffffff', '#d62828', 0.7, 0.5, 0.45); redM.position.set(-39.6, 1.13, -1.35); redM.rotation.x = -Math.PI / 2; IS.add(redM);
  logoOn(IS, -43.6, 3.0, -4.85, 1.0);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.8, skin: PAL.skins[2], hair: '#3a2618', hair2: '#5a3a22', style: 'blkSwoop', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', glasses: true, pants: '#2b3550' });
  const brad = makeChar({ name: 'brad', height: 0.84, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSpikes', shirt: '#d62828', face: 'blkSmug', pants: '#3a3d44' });
  const judge = makeChar({ name: 'judge', skin: PAL.skins[1], hair: '#c8c8d0', style: 'blkBuzz', shirt: '#3d3d55', top: 'jacket', inner: '#ffffff', face: 'blkTired', moustache: true, glasses: true, pants: '#2b2b33' });
  const gramps = makeChar({ name: 'gramps', skin: PAL.skins[3], hair: '#d0d0d8', style: 'blkBuzz', shirt: '#8a6a4a', top: 'jacket', inner: '#f4f1ea', face: 'blkSharp', moustache: true, pants: '#4a4a55' });
  const teen = makeChar({ name: 'teen', height: 0.9, skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkMessy', shirt: '#7bc043', face: 'blkWide', hat: 'capBack', hatColor: '#3a86ff', pants: '#2b3550' });
  const doc = makeChar({ name: 'doc', skin: PAL.skins[4], hair: '#3a2618', style: 'blkBob', shirt: '#f4f4f4', top: 'jacket', inner: '#9fd3e0', face: 'blkSoft', lash: true, pants: '#9fd3e0' });
  const man = makeChar({ name: 'man', skin: PAL.skins[1], hair: '#5a3a22', style: 'blk', shirt: '#9b5de5', face: 'blkSharp', stubble: true, pants: '#2b2b33' });
  const lady = makeChar({ name: 'lady', skin: PAL.skins[0], hair: '#b5451d', hair2: '#d0602a', style: 'blkLong', shirt: '#ffb703', face: 'blkSoft', lash: true, pants: '#3d5a80' });
  const CROWD = [
    makeChar({ name: 'c1', skin: PAL.skins[2], hair: '#1d1b1f', style: 'blkBob', shirt: '#ff8fb1', face: 'blkWide', lash: true }),
    makeChar({ name: 'c2', skin: PAL.skins[4], hair: '#3a2618', style: 'blkBuzz', shirt: '#2a9d8f', face: 'blkSharp', stubble: true }),
    makeChar({ name: 'c3', skin: PAL.skins[0], hair: '#c9a046', style: 'blkSwoop', shirt: '#3a86ff', face: 'blk', hat: 'bucket', hatColor: '#ffb703' }),
    makeChar({ name: 'c4', height: 0.8, skin: PAL.skins[1], hair: '#7a3d1d', style: 'blkMessy', shirt: '#e63946', face: 'blkSmug', hat: 'beanie', hatColor: '#2a9d8f' }),
    makeChar({ name: 'c5', skin: PAL.skins[5], hair: '#1d1b1f', style: 'blkLong', shirt: '#f4f4f4', face: 'blkSoft', lash: true }),
  ];
  const ALL = [hero, brad, judge, gramps, teen, doc, man, lady, ...CROWD];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.root.scale.setScalar(s); };
  let curStage = day, curItems = [], tags = [], swaps = [], flashA = 0;
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  const headP = (c) => { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; };
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, -0.3, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char ? c : { name: c.name, char: c })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  // a sneeze: head tilts back (wind-up), then snaps forward; returns pose bits
  const sneezePose = (t, ts) => { const w = seg(t, ts - 0.7, ts - 0.05) * (1 - seg(t, ts - 0.05, ts + 0.05)), s = Math.sin(Math.PI * clamp((t - ts + 0.05) / 0.35));
    return { nod: -0.45 * w + 0.4 * s, lean: -0.12 * w + 0.18 * s, ...(t < ts - 0.05 ? exprAt(t, [[ts - 0.8, 'nervous'], [ts - 0.45, 'yawn']]) : t < ts + 0.3 ? { expr: 'yawn' } : {}) }; };
  const swapAt = (a, b, ts, t) => { if (t >= ts && t < ts + 0.75) swaps.push([a, b, ts]); flashA = Math.max(flashA, 1 - clamp((t - ts) / 0.35)) * (t >= ts ? 1 : 0); };
  const skateUnder = (c, t, z) => { skate.visible = true; skate.position.set(c.root.position.x, 0, z); skate.rotation.y = c.root.rotation.y; };
  const peps = (c, sniff) => { pepper.visible = true; const hp = headP(c), yaw = c.root.rotation.y, f = V(Math.sin(yaw), 0, Math.cos(yaw)), s = V(Math.cos(yaw), 0, -Math.sin(yaw));
    pepper.position.copy(hp).addScaledVector(f, lerp(0.55, 0.42, sniff)).addScaledVector(s, lerp(-0.45, -0.05, sniff)).add(V(0, lerp(-0.95, -0.42, sniff) * c.height / 2.34, 0)); pepper.rotation.set(0, 0, 0); };

  // 0. hook: two strangers at the bus stop; he sneezes, they swap (orbs cross), both stare at their own hands
  shot(0, day, (t) => {
    const ts = SNEEZES.hook; place(man, 1.6, 1.0, 0.5); place(lady, 2.6, 0.0, -0.4);
    man.pose({ t, idle: 1, blink: autoBlink(t, 1), ...(t < ts + 0.4 ? sneezePose(t, ts) : {}), ...(t >= ts + 0.4 ? { ...exprAt(t, [[ts + 0.4, 'shock'], [ts + 1.6, 'confused']]), ...mixPose(gesture('hold', t, ts + 0.5, 3), gesture('lookAround', t, ts + 1.4, 1.5)) } : {}) });
    lady.pose({ t, idle: 2, blink: autoBlink(t, 2), ...exprAt(t, [[0, 'neutral'], [ts - 0.5, 'disgusted'], [ts + 0.4, 'shock'], [ts + 1.8, 'embarrassed']]), ...mixPose(gesture('flinch', t, ts - 0.1, 0.5), gesture('hold', t, ts + 0.6, 3)), look: 0.4 * (1 - seg(t, ts, ts + 0.3)) });
    swapAt(man, lady, ts, t);
    camLerp(day, t, 0, S1(0) + 0.3, V(-1.0, 2.0, 7.6), V(-0.5, 1.9, 6.6), V(2.1, 1.5, 0.4), V(2.1, 1.5, 0.4), 0.03); day.focus?.(5, 0);
    items(man, lady);
  });
  // 1. allergy season: nobody knows who anybody is (street of confused people looking at their hands)
  shot(S0(1), day, (t) => { const u = t - S0(1); const P = [[1.0, -2], [2.6, -5], [0.6, -8.5], [2.8, -11.5], [1.4, -15]];
    CROWD.forEach((c, i) => { place(c, P[i][0], P[i][1], 0.3 * Math.sin(i * 2.1)); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 9), ...exprAt(u, [[0, 'confused'], [0.6 + i * 0.2, i % 2 ? 'shock' : 'confused']]), ...mixPose(gesture(i % 2 ? 'hold' : 'lookAround', t, S0(1) + 0.1 * i, D(1) + 0.4)) }); });
    camLerp(day, t, S0(1), S1(1) + 0.3, V(2.0, 2.4, 5.2), V(1.6, 2.1, 3.2), V(1.6, 1.4, -4), V(1.6, 1.4, -8), 0.03); day.focus?.(8, 0); });
  // 2. grandpa sneezed at the bus stop and spent a week as a teenager
  shot(S0(2), day, (t) => { const ts = SNEEZES.grandpa; place(gramps, 1.7, -3.0, 0.4); place(teen, 2.7, -3.6, -0.5);
    gramps.pose({ t, idle: 1, blink: autoBlink(t, 3), ...(t < ts + 0.4 ? sneezePose(t, ts) : { ...exprAt(t, [[ts + 0.4, 'shock'], [ts + 1.2, 'angry']]), ...mixPose(gesture('hold', t, ts + 0.4, 2)) }) });
    teen.pose({ t, idle: 2, blink: autoBlink(t, 4), ...exprAt(t, [[S0(2), 'neutral'], [ts + 0.4, 'surprised'], [ts + 1.0, 'excited']]), ...mixPose(gesture('cheer', t, ts + 0.9, 1.5)) });
    swapAt(gramps, teen, ts, t); if (t > ts + 0.6) { tags.push([teen, 'GRANDPA', ts + 0.6]); tags.push([gramps, 'TEEN', ts + 0.7]); }
    camLerp(day, t, S0(2), S1(2) + 0.3, V(-0.2, 1.7, 2.6), V(0.3, 1.7, 2.0), V(2.2, 1.4, -3.3), V(2.2, 1.4, -3.3), 0.03); day.focus?.(5, 0); items(gramps, teen); });
  // 3. he loved it; he even learned to skateboard (teen body rides past, GRANDPA tag)
  shot(S0(3), day, (t) => { const u = t - S0(3), z = 2 - 3.2 * u; place(teen, 1.6, z, Math.PI, 0.2); teen.pose({ t, blink: autoBlink(t, 4), ...exprAt(u, [[0, 'laugh']]), ...mixPose(gesture('armsOut', t, S0(3), D(3) + 1)), lean: 0.08, sway: 0.08 * Math.sin(u * 3) }); skateUnder(teen, t, z);
    tags.push([teen, 'GRANDPA', S0(3) - 1]); shoot(day, V(-0.6, 1.3, z - 3.6), V(1.6, 1.2, z), t, 0.04); day.focus?.(4, 0); });
  // 4. doctors wear masks, pepper banned
  shot(S0(4), ind, (t) => { const tb = MID(4, 0.45);
    if (t < tb) { place(doc, 40.2, -1.4, 0.2); doc.pose({ t, idle: 1, blink: autoBlink(t, 5), expr: 'suspicious', ...mixPose(gesture('stop', t, S0(4) + 0.2, 1.2)) }); const hp = headP(doc); masks[0].visible = true; masks[0].position.set(hp.x + 0.05, hp.y - 0.42, hp.z + 0.43); masks[0].rotation.y = 0.2; close(ind, doc, t, S0(4), tb, 3.2, 2.7, 0.2, 0.1); }
    else { place(CROWD[1], 80.4, -3.0, 0.1); CROWD[1].pose({ t, idle: 2, blink: autoBlink(t, 6), ...exprAt(t, [[tb, 'angry']]), ...mixPose(gesture('shakeNo', t, tb + 0.1, 1.4), gesture('point', t, tb + 0.2, 1.4)) });
      camLerp(ind, t, tb, S1(4) + 0.3, V(79.0, 1.9, 2.8), V(79.3, 2.2, 2.0), V(80.0, 2.6, -3.5), V(80.0, 3.0, -4.0), 0.02); ind.focus(6, 0.0006); } });
  // 5. feel a sneeze coming, you run far away from everyone (runner on the sidewalk, crowd scatters)
  shot(S0(5), day, (t) => { const u = t - S0(5), d = 4.2 * u; place(CROWD[2], 1.6, 3 - d, Math.PI); CROWD[2].pose({ t, dist: d, gait: 1, run: 1, blink: autoBlink(t, 3), expr: 'holdin', ...mixPose(gesture('coverMouth', t, S0(5), D(5) + 1)) });
    place(CROWD[0], 2.8, -6 - 0.5 * u, -0.8); CROWD[0].pose({ t, idle: 2, blink: autoBlink(t, 4), ...exprAt(u, [[0, 'scared']]), ...mixPose(gesture('flinch', t, S0(5) + 0.4, 1.5)) });
    shoot(day, V(0.3, 1.6, 3 - d - 5.0), V(1.6, 1.3, 3 - d), t, 0.04); day.focus?.(4, 0); });
  // 6. me? I'm the best speller in my whole school (hero with ribbons, proud)
  shot(S0(6), day, (t) => { const u = t - S0(6); place(hero, 1.8, 4, 0.2); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'neutral'], [0.5, 'proud']]), ...mixPose(gesture('proud', t, S0(6) + 0.4, D(6))) }); close(day, hero, t, S0(6), S1(6) + 0.3, 3.0, 2.4, -0.25, 0.1); });
  // 7. and I noticed something nobody else did (suspicious, think)
  shot(S0(7), day, (t) => { const u = t - S0(7); place(hero, 1.8, 4, 0.5); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'suspicious']]), ...mixPose(gesture('think', t, S0(7), D(7) + 0.2)) }); close(day, hero, t, S0(7), S1(7) + 0.3, 2.8, 2.3, 0.3, 0.1); });
  // 8. right before a sneeze, everybody tilts their head back (three people tilt back in a row)
  shot(S0(8), day, (t) => { const u = t - S0(8); [CROWD[0], CROWD[1], CROWD[4]].forEach((c, i) => { const ts = S0(8) + 0.9 + i * 0.7; place(c, 0.6 + i * 1.6, -2 - i * 0.4, 0.15); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 7), ...(t < ts + 0.4 ? sneezePose(t, ts) : { expr: 'embarrassed' }) }); });
    camLerp(day, t, S0(8), S1(8) + 0.3, V(1.8, 1.8, 5.2), V(1.9, 1.7, 4.3), V(1.9, 1.5, -2.4), V(1.9, 1.5, -2.4), 0.02); day.focus?.(6, 0); items(CROWD[0], CROWD[1], CROWD[4]); });
  // stage positions
  const HERO0 = V(1.8, 0, -3.5), BRAD0 = V(0.7, 0, -3.6), JUDGE0 = V(JT.x, 0, JT.z - 1.0), HERO1 = V(2.3, 0, -6.4);
  const AUD = [[-4.8, 1.6], [-1.6, 1.6], [1.6, 3.6], [4.8, 1.6], [0, 5.6]];
  const audience = (t, ex) => { CROWD.forEach((c, i) => { place(c, AUD[i][0], AUD[i][1] - 0.1, Math.PI, 0); c.pose({ t, sit: 1, idle: i + 2, blink: autoBlink(t, i + 9), ...(ex ? ex(c, i) : { expr: 'neutral' }) }); }); };
  const judgeSit = (t, ex) => { place(judge, JUDGE0.x, JUDGE0.z, 0, SY); judge.pose({ t, sit: 1, blink: autoBlink(t, 13), ...ex }); };
  const trophyOnTable = () => { trophy.visible = true; trophy.position.set(JT.x - 0.8, SY + 1.08, JT.z - 0.1); trophy.scale.setScalar(1); };
  // 9. the town spelling bee final: me against Brad (wide hall, banner)
  shot(S0(9), ind, (t) => { const u = t - S0(9); audience(t); judgeSit(t, { expr: 'sleepy' }); trophyOnTable();
    place(hero, HERO0.x, HERO0.z, 0.2, SY); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'determined']]) });
    place(brad, -1.8, -4.2, 0.3, SY); brad.pose({ t, idle: 3, blink: autoBlink(t, 2), ...exprAt(u, [[0, 'smug']]), ...mixPose(gesture('shrug', t, MID(9, 0.6), 1)) });
    camLerp(ind, t, S0(9), S1(9) + 0.3, V(0, 3.2, 8.5), V(0, 2.6, 5.6), V(0, 2.2, -4.5), V(0.2, 1.9, -4.5), 0.02); ind.focus(9, 0.0003); items(hero, brad); });
  // 10. Brad: meanest kid in school, can't spell anything (close, smug, then a spelling card "KAT")
  shot(S0(10), ind, (t) => { const u = t - S0(10); place(brad, -1.8, -4.2, 0.3, SY); brad.pose({ t, idle: 3, blink: autoBlink(t, 2), ...exprAt(u, [[0, 'smug'], [D(10) * 0.55, 'confused']]), ...mixPose(gesture('think', t, MID(10, 0.55), 1.5)) });
    if (t > MID(10, 0.6)) tags.push([brad, 'C-A-T? K-A-T?', MID(10, 0.6)]); close(ind, brad, t, S0(10), S1(10) + 0.3, 3.0, 2.5, 0.25, 0.1); });
  // 11. Brad had a plan: a pepper shaker in his pocket (low close on his hand, he shows it)
  shot(S0(11), ind, (t) => { const u = t - S0(11), k = seg(t, MID(11, 0.45), MID(11, 0.7)); place(brad, -1.8, -4.2, 0.3, SY); brad.pose({ t, idle: 3, blink: autoBlink(t, 2), ...exprAt(u, [[0, 'suspicious'], [D(11) * 0.6, 'smug']]), arms: { R: [lerp(0, -0.9, k), -0.15], Rw: 1 }, look: -0.3 * k, nod: 0.25 * k });
    peps(brad, 0); pepper.position.y += 0.4 * k; close(ind, brad, t, S0(11), S1(11) + 0.3, 2.5, 2.0, 0.5, -0.4); });
  // 12. he would sniff it, stand right next to me, and sneeze (imagined: ghost demo with a thought frame)
  shot(S0(12), ind, (t) => { const u = t - S0(12); place(brad, 0.9, -3.6, -0.4, SY); place(hero, HERO0.x, HERO0.z, 0.2, SY);
    hero.pose({ t, idle: 1, blink: autoBlink(t, 1), expr: 'neutral' }); brad.pose({ t, blink: autoBlink(t, 2), ...sneezePose(t, MID(12, 0.85)), ...(t < MID(12, 0.5) ? { arms: { R: [-1.9, 0.3], Rw: 1, selfOk: 1 } } : {}) }); if (t < MID(12, 0.5)) peps(brad, 1);
    camLerp(ind, t, S0(12), S1(12) + 0.3, V(1.0, 1.9, 0.6), V(1.2, 1.9, 0.1), V(1.3, 1.6, -3.6), V(1.3, 1.6, -3.6), 0.02); ind.focus(4, 0.0008); items(hero, brad); });
  // 13. then he would be in my body, with my brain, and win the trophy (Brad imagines holding the trophy in hero's body: hero body cheering with BRAD tag)
  shot(S0(13), ind, (t) => { const u = t - S0(13); place(hero, HERO0.x, HERO0.z, 0.2, SY); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'smug'], [D(13) * 0.5, 'laugh']]), ...mixPose(gesture('cheer', t, MID(13, 0.5), D(13))) });
    tags.push([hero, 'BRAD', S0(13) + 0.3]); trophy.visible = true; const hp = headP(hero); trophy.position.set(hp.x, hp.y + 0.55 * seg(t, MID(13, 0.5), MID(13, 0.7)), hp.z + 0.1); trophy.scale.setScalar(seg(t, MID(13, 0.45), MID(13, 0.6)));
    close(ind, hero, t, S0(13), S1(13) + 0.3, 3.4, 2.9, 0.1, 0.4); });
  // 14. Brad walked up right beside me and sniffed the pepper
  shot(S0(14), ind, (t) => { const u = t - S0(14), k = seg(t, S0(14), MID(14, 0.5)); place(brad, lerp(-1.8, BRAD0.x, k), lerp(-4.2, BRAD0.z, k), lerp(0.8, 0.2, k), SY); place(hero, HERO0.x, HERO0.z, -0.2, SY);
    brad.pose({ t, dist: 2.6 * k, gait: 1 - seg(t, MID(14, 0.4), MID(14, 0.55)), blink: autoBlink(t, 2), ...exprAt(u, [[0, 'smug']]), ...(t > MID(14, 0.55) ? { arms: { R: [-1.9, 0.3], Rw: 1 }, selfOk: 1 } : {}) }); if (t > MID(14, 0.55)) peps(brad, 1); else peps(brad, 0);
    hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'neutral'], [D(14) * 0.6, 'nervous']]), look: -0.4 });
    trophyOnTable(); judgeSit(t, { expr: 'sleepy' });
    camLerp(ind, t, S0(14), S1(14) + 0.3, V(1.2, 1.7, 1.2), V(1.3, 1.6, 0.2), V(1.2, 1.4, -3.6), V(1.2, 1.4, -3.6), 0.03); ind.focus(4, 0.0008); items(hero, brad); });
  // 15. and then... he tilted his head back (slow close on Brad: wind-up)
  shot(S0(15), ind, (t) => { const u = t - S0(15); place(brad, BRAD0.x, BRAD0.z, 0.2, SY); const w = seg(t, MID(15, 0.45), S1(15)); brad.pose({ t, blink: 0, nod: -0.45 * w, lean: -0.1 * w, ...exprAt(u, [[0, 'nervous'], [D(15) * 0.5, 'yawn']]) });
    close(ind, brad, t, S0(15), S1(15) + 0.3, 2.4, 1.8, -0.3, 0.05, 0.015); });
  // 16. I took one big step back, right behind the judge's table (hero steps back; overhead)
  shot(S0(16), ind, (t) => { const k = seg(t, S0(16) + 0.2, MID(16, 0.7)); place(hero, lerp(HERO0.x, HERO1.x, k), lerp(HERO0.z, HERO1.z, k), -0.3, SY); hero.pose({ t, dist: 3 * k, gait: Math.sin(Math.PI * k), blink: autoBlink(t, 1), ...exprAt(t, [[S0(16), 'determined'], [MID(16, 0.7), 'smug']]) });
    place(brad, BRAD0.x, BRAD0.z, 0.2, SY); brad.pose({ t, blink: 0, nod: -0.45, lean: -0.1, expr: 'yawn' }); judgeSit(t, { expr: 'sleepy' }); trophyOnTable();
    camLerp(ind, t, S0(16), S1(16) + 0.3, V(2.0, 6.4, 1.6), V(2.0, 6.6, 0.8), V(2.0, 0.8, -4.6), V(2.0, 0.8, -4.8), 0.02); ind.focus(7, 0.0004); items(hero, brad, judge); });
  // 17. now the closest person to Brad was Judge Walter, seventy one (judge close, nodding off, WALTER 71 tag)
  shot(S0(17), ind, (t) => { const u = t - S0(17); judgeSit(t, { ...exprAt(u, [[0, 'sleepy'], [D(17) * 0.7, 'surprised']]), nod: 0.2 * (1 - seg(u, D(17) * 0.65, D(17) * 0.8)) }); trophyOnTable();
    if (t > MID(17, 0.4)) tags.push([judge, 'WALTER, 71', MID(17, 0.4)]); close(ind, judge, t, S0(17), S1(17) + 0.3, 3.0, 2.5, 0.0, 0.25); });
  // 18. ah... ah... choo! (Brad sneezes; swap orbs fly between Brad and the judge, big flash)
  shot(S0(18), ind, (t) => { const ts = SNEEZES.big; place(brad, BRAD0.x, BRAD0.z, 0.2, SY); brad.pose({ t, blink: 0, ...(t < ts + 0.4 ? { ...sneezePose(t, ts), nod: t < ts - 0.05 ? -0.45 - 0.1 * Math.sin(t * 9) : sneezePose(t, ts).nod } : { expr: 'shock' }) });
    judgeSit(t, { expr: t < ts ? 'surprised' : 'shock' }); trophyOnTable(); place(hero, HERO1.x, HERO1.z, -0.3, SY); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), expr: 'smug' });
    swapAt(brad, judge, ts, t);
    if (t < ts) close(ind, brad, t, S0(18), ts, 1.9, 1.6, -0.3, 0.05, 0.015); else camLerp(ind, t, ts, S1(18) + 0.3, V(1.8, 2.6, 2.0), V(1.9, 2.4, 1.4), V(2.0, 1.4, -4.4), V(2.0, 1.4, -4.4), 0.06);
    ind.focus(4, 0.0008); items(hero, brad); });
  // 19. Judge Walter at the microphone, in Brad's body (Brad's body checks its young hands, WALTER tag)
  shot(S0(19), ind, (t) => { const u = t - S0(19); place(brad, BRAD0.x, BRAD0.z, 0.2, SY); brad.pose({ t, blink: autoBlink(t, 2), ...exprAt(u, [[0, 'shock'], [D(19) * 0.55, 'excited']]), ...mixPose(gesture('hold', t, S0(19), D(19) * 0.6), gesture('cheer', t, MID(19, 0.65), 1.2)) });
    tags.push([brad, 'WALTER', S0(19)]); close(ind, brad, t, S0(19), S1(19) + 0.3, 3.0, 2.5, 0.3, 0.2); });
  // 20. and Brad was stuck behind the table, in a seventy one year old body (judge body furious, BRAD tag)
  shot(S0(20), ind, (t) => { const u = t - S0(20); judgeSit(t, { ...exprAt(u, [[0, 'shock'], [D(20) * 0.4, 'furious']]), ...mixPose(gesture('holdHead', t, MID(20, 0.4), D(20))) }); trophyOnTable();
    tags.push([judge, 'BRAD', S0(20)]); close(ind, judge, t, S0(20), S1(20) + 0.3, 3.0, 2.4, -0.25, 0.25); });
  // 21. Judge Walter: young legs, "skateboard time!", runs out the door
  shot(S0(21), ind, (t) => { const tr = MID(21, 0.55);
    if (t < tr) { place(brad, BRAD0.x, BRAD0.z, 0.2, SY); brad.pose({ t, blink: autoBlink(t, 2), talk: t > MID(21, 0.3) ? 1 : 0, ...exprAt(t, [[S0(21), 'surprised'], [MID(21, 0.3), 'laugh']]), ...mixPose(gesture('jump', t, S0(21) + 0.2, 0.6), gesture('cheer', t, MID(21, 0.3), 1.5)) }); tags.push([brad, 'WALTER', S0(21) - 1]);
      close(ind, brad, t, S0(21), tr, 3.4, 3.0, 0.0, 0.3); items({ name: 'brad', char: brad, air: true }); }
    else { const k = (t - tr) / (S1(21) + 0.4 - tr), d = 12 * k; const x = lerp(-0.5, -8.2, k), z = lerp(0.5, -1.0, k); place(brad, x, z, -Math.PI / 2 - 0.2, 0); brad.pose({ t, dist: d, gait: 1, run: 1, blink: autoBlink(t, 2), expr: 'laugh', ...mixPose(gesture('cheer', t, tr, 3)) }); tags.push([brad, 'WALTER', tr - 1]);
      audience(t, (c, i) => ({ ...exprAt(t, [[tr, 'surprised'], [tr + 0.3 + 0.1 * i, 'shock']]), look: -0.6 })); shoot(ind, V(1.0, 2.3, 7.2), V(lerp(-1.0, -6.5, k), 1.2, -0.5), t, 0.04); ind.focus(8, 0.0004); } });
  // 22. Brad's body was gone, so I won the trophy without spelling a single word (hero lifts the trophy, confetti)
  shot(S0(22), ind, (t) => { const u = t - S0(22); place(hero, 0.9, -3.6, 0.15, SY); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'surprised'], [0.8, 'laugh']]), ...mixPose(gesture('cheer', t, S0(22) + 0.7, D(22))) });
    trophy.visible = true; const hp = headP(hero); const k = seg(t, S0(22) + 0.6, S0(22) + 1.0); trophy.position.set(hp.x, lerp(hp.y - 0.9, hp.y + 0.55, k), hp.z + lerp(0.5, 0.1, k)); trophy.scale.setScalar(1);
    audience(t, (c, i) => ({ ...exprAt(t, [[S0(22), 'surprised'], [S0(22) + 0.8 + 0.1 * i, 'happy']]), ...mixPose(gesture('clap', t, S0(22) + 0.9, D(22))) }));
    close(ind, hero, t, S0(22), S1(22) + 0.3, 4.6, 4.0, 0.0, 0.5); confetti = t - S0(22); });
  // 23. Brad spent the whole week as Judge Walter, grading spelling tests (judge body at the desk, sad, BRAD tag)
  shot(S0(23), ind, (t) => { const u = t - S0(23); place(judge, -40, -0.3, Math.PI, 0); judge.pose({ t, sit: 1, blink: autoBlink(t, 13), ...exprAt(u, [[0, 'confused'], [D(23) * 0.5, 'crying']]), ...mixPose(gesture('facepalm', t, MID(23, 0.5), D(23))) });
    tags.push([judge, 'BRAD', S0(23)]); camLerp(ind, t, S0(23), S1(23) + 0.3, V(-40.6, 2.7, -4.0), V(-40.4, 2.5, -3.6), V(-40, 1.3, -0.6), V(-40, 1.3, -0.6), 0.02); ind.focus(3.4, 0.0008); });
  // 24. so tell me... who would you swap bodies with? (back to the opening place: hero at the bus stop, talks to camera; loops into shot 0)
  shot(S0(24), day, (t) => { const u = t - S0(24); place(hero, 2.0, 1.6, 0.35); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), talk: u < D(24) ? 0.8 : 0, ...exprAt(u, [[0, 'smug'], [D(24) * 0.6, 'happy']]), ...mixPose(gesture('point', t, MID(24, 0.55), 1.2)) });
    camLerp(day, t, S0(24), DURATION, V(0.4, 1.8, 4.4), V(-0.2, 1.85, 5.8), V(2.0, 1.4, 1.4), V(2.0, 1.45, 0.6), 0.02); day.focus?.(4, 0); });
  SH.sort((a, b) => a[0] - b[0]);
  let confetti = -1;

  const proj = (o, dy) => { const p = o.head ? headP(o) : o.position.clone(); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const drawTag = (ctx, c, txt, t0, t) => { const q = proj(c, 0.55 * c.root.scale.x * c.height / 2.34); if (!q || q[0] < -W * 0.1 || q[0] > W * 1.1) return; const k = backOut(clamp((t - t0) / 0.2));
    ctx.save(); ctx.translate(clamp(q[0], W * 0.2, W * 0.8), clamp(q[1], H * 0.08, H * 0.5)); ctx.scale(k, k); ctx.font = `900 ${W * 0.045}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(txt).width + W * 0.04, h = W * 0.065;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0b0f'; ctx.lineWidth = W * 0.006; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h * 0.3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d62828'; ctx.fillText(txt, 0, 2); ctx.restore(); };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); }); skate.visible = false; pepper.visible = false; trophy.visible = false; masks.forEach((m) => (m.visible = false)); curItems = []; tags = []; swaps = []; flashA = 0; confetti = -1; };
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      if (curStage === day) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      // swap orbs: amber goes A->B, cyan goes B->A along arcs
      for (const [a, b, ts] of swaps) { const pa = proj(a, 0.1), pb = proj(b, 0.1); if (!pa || !pb) continue; const u = clamp((t - ts) / 0.6), e = smooth(u);
        for (const [p0, p1, col, sg] of [[pa, pb, '#FFB547', 1], [pb, pa, '#4FD6E8', -1]]) { const x = lerp(p0[0], p1[0], e), y = lerp(p0[1], p1[1], e) - sg * Math.sin(Math.PI * e) * H * 0.06, r = W * 0.035 * (1 - 0.3 * u);
          const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, 7); ctx.fill(); } }
      if (flashA > 0) { ctx.fillStyle = `rgba(255,255,255,${0.75 * flashA})`; ctx.fillRect(0, 0, W, H); }
      if (confetti >= 0) { const r = (n) => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); }; for (let k = 0; k < 70; k++) { const x = r(k) * W + Math.sin(confetti * 3 + k) * W * 0.02, y = (r(k + 99) * -0.4 + confetti * (0.25 + 0.2 * r(k + 7))) * H; if (y < 0 || y > H) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(confetti * 5 + k); ctx.fillStyle = ['#ffb703', '#e63946', '#3a86ff', '#2a9d8f', '#ffffff'][k % 5]; ctx.fillRect(-W * 0.008, -W * 0.004, W * 0.016, W * 0.008); ctx.restore(); } }
      for (const [o, txt, t0] of tags) if (o.root.visible) drawTag(ctx, o, txt, t0, t);
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['sneeze', 'sneezed', 'swap', 'closest', 'nobody', 'teenager', 'skateboard', 'masks', 'pepper', 'run', 'speller', 'tilts', 'back', 'brad', 'meanest', 'plan', 'body', 'trophy', 'tilted', 'step', 'walter', 'seventy', 'choo', 'stuck', 'legs', 'won', 'week', 'swap'] });
      if (t > S1(24) - 0.2) drawLogo(ctx, W * 0.5, H * 0.2, W * 0.16 * backOut(clamp((t - S1(24) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
