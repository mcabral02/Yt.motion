// In This Town ep.21 "one wish at thirteen" (the endless sandwich): complete one-part story. Roblox style kit v7 (template: itt_dragon.js).
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './wish_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments shared with sound.py (keep the same formulas there)
export const BEATS = { blow: [MID(0, 0.45), MID(6, 0.55)], poof: MID(7, 0.85), bonk: MID(1, 0.7), coins: S0(2) + 0.2, rocks: MID(11, 0.45), cuts: [MID(16, 0.6), MID(17, 0.2), MID(17, 0.55), MID(17, 0.8)] };

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30 });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  const town = buildTown(day.scene, { clear: [-100, 20] });
  const DS = day.scene, IS = ind.scene;
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); };
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15) => { sc.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), x, y, z - 0.03)); sc.add(at(decal(logoTex(), s, s), x, y, z)); };
  const pop = (o, t, t0, d = 0.35, s = 1) => { const k = backOut(clamp((t - t0) / d)); o.visible = t >= t0; o.scale.setScalar(Math.max(0.001, k * s)); };
  const desk = (sc, x, z, w = 1.6, d = 1.0, y = 0.75, c = '#c9a46a') => { sc.add(at(rbox(w, 0.1, d, c, 0.03), x, y, z)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) sc.add(at(rbox(0.1, y, 0.1, '#6a6f7a', 0.02), x + a * (w / 2 - 0.1), y / 2, z + b * (d / 2 - 0.1))); };
  const stool = (sc, x, z, h = 0.42, c = '#3a86ff') => sc.add(at(rbox(0.7, h, 0.6, c, 0.05), x, h / 2, z));
  // sandwich: bread, lettuce, tuna, bread (front = +z)
  const sandwich = (s = 1) => { const g = new THREE.Group(), b = new THREE.Group(); b.scale.setScalar(s); g.add(b); b.add(at(rbox(0.6, 0.12, 0.6, '#e8c07a', 0.05), 0, 0.06, 0)); b.add(at(rbox(0.66, 0.05, 0.66, '#7bc043', 0.02), 0, 0.14, 0)); b.add(at(rbox(0.58, 0.1, 0.58, '#f2e2c4', 0.04), 0, 0.21, 0)); b.add(at(rbox(0.6, 0.13, 0.6, '#e8c07a', 0.05), 0, 0.31, 0)); return g; };

  // ---------- birthday kitchen (ind, x=-80): table, cake with 13 candles, balloons, banner ----------
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.5, wall: '#fff1c9', floor: '#8a5a33' }).group.position.x = -80; light(IS, -80);
  desk(IS, -80, -0.9, 2.2, 1.3, 0.8, '#ffffff');
  const cake = new THREE.Group(); cake.add(at(cyl(0.5, 0.5, 0.45, '#ff8fb1'), 0, 0.22, 0)); cake.add(at(cyl(0.52, 0.52, 0.06, '#ffffff'), 0, 0.46, 0));
  const flames = []; for (let k = 0; k < 13; k++) { const a = k / 13 * Math.PI * 2, r = k ? 0.34 : 0; const x = Math.cos(a) * r, z = Math.sin(a) * r; cake.add(at(cyl(0.025, 0.025, 0.22, ['#3a86ff', '#ffb703', '#7bc043'][k % 3]), x, 0.6, z)); const f = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffcf4a' })); f.scale.y = 1.6; f.position.set(x, 0.75, z); cake.add(f); flames.push(f); }
  cake.position.set(-80, 0.85, -0.9); IS.add(cake);
  const bdSign = sign('HAPPY 13TH!', '#3a86ff', '#ffffff', 3.4, 0.7, 0.5); bdSign.position.set(-80, 3.6, -4.86); IS.add(bdSign);
  for (const [x, c] of [[-84.4, '#e63946'], [-83.6, '#ffb703'], [-76.4, '#7bc043'], [-75.7, '#9b5de5']]) { IS.add(at(ball(0.4, c, { coat: 1, rough: 0.2 }), x, 3.4, -4.4)); IS.add(at(cyl(0.01, 0.01, 1.6, '#ffffff'), x, 2.4, -4.4)); }
  logoOn(IS, -77.0, 3.0, -4.85, 0.9);
  const plateS = sandwich(1.1); plateS.position.set(-79.3, 0.86, -0.7); IS.add(plateS);
  // Mr Hill's hallway (ind, x=-40): a door frame he can't fit through
  room(IS, { w: 12, d: 10, wall: '#c9d6e8', floor: '#9c6a3c' }).group.position.x = -40; light(IS, -40);
  IS.add(at(rbox(0.3, 2.6, 0.3, '#f4f1ea', 0.03), -41.0, 1.3, -1.5)); IS.add(at(rbox(0.3, 2.6, 0.3, '#f4f1ea', 0.03), -39.0, 1.3, -1.5)); IS.add(at(rbox(2.3, 0.3, 0.3, '#f4f1ea', 0.03), -40, 2.65, -1.5));
  for (const s of [-1, 1]) IS.add(at(rbox(4.6, 5.2, 0.2, '#c9d6e8', 0.02), -40 + s * 3.45, 2.6, -1.5)); IS.add(at(rbox(2.3, 2.4, 0.2, '#c9d6e8', 0.02), -40, 4.0, -1.5));
  logoOn(IS, -43.6, 3.6, -1.38, 0.9);
  // Mrs Lee's living room full of coins (ind, x=40)
  room(IS, { w: 12, d: 10, window: 'back', winX: -2.5, wall: '#d9c7e8', floor: '#8a5a33' }).group.position.x = 40; light(IS, 40);
  const coinG = new THREE.CylinderGeometry(0.16, 0.16, 0.04, 16), coinM = new THREE.MeshStandardMaterial({ color: '#f2c14e', metalness: 0.8, roughness: 0.3 });
  const coins = new THREE.InstancedMesh(coinG, coinM, 900); { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0; const r = (n) => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); };
    for (let i = 0; i < 900; i++) { const x = (r(i) - 0.5) * 9, z = (r(i + 7) - 0.5) * 7, hgt = 1.4 * Math.max(0, 1 - (x * x / 25 + z * z / 16)); e.set(r(i + 3) * 1.2, r(i + 5) * 6, r(i + 9) * 1.2); q.setFromEuler(e); m.compose(V(40 + x, r(i + 11) * hgt + 0.03, z - 0.5), q, V(1, 1, 1)); coins.setMatrixAt(k++, m); } }
  coins.castShadow = true; coins.receiveShadow = true; IS.add(coins);
  logoOn(IS, 43.6, 3.2, -4.85, 1.0);
  // classroom (ind, x=0): wish notebooks
  room(IS, { w: 14, d: 11, window: 'left', wall: '#e9e2cf', floor: '#9c6a3c' }); light(IS, 0);
  IS.add(at(rbox(6.0, 2.4, 0.12, '#2f5a45', 0.03), 0.5, 2.6, -5.3)); for (const [x, z] of [[-0.8, -1.0], [1.8, -1.0], [-0.8, 1.6], [1.8, 1.6]]) { desk(IS, x, z, 1.4, 0.8, 0.62); stool(IS, x, z + 0.75, 0.36, '#e76f51'); }
  const notebook = new THREE.Group(); notebook.add(rbox(0.7, 0.05, 0.5, '#9b5de5', 0.02)); { const p = sign('MY WISH', '#ffffff', '#9b5de5', 0.6, 0.4, 0.3); p.rotation.x = -Math.PI / 2; p.position.y = 0.03; notebook.add(p); } IS.add(notebook);
  const lunchI = new THREE.Group(); lunchI.add(at(rbox(0.8, 0.4, 0.55, '#e63946', 0.06), 0, 0.2, 0)); IS.add(lunchI); const deskS = sandwich(1); IS.add(deskS);
  logoOn(IS, 4.6, 3.6, -5.38, 1.0);
  // grocery store (ind, x=80): empty shelves
  room(IS, { w: 12, d: 10, wall: '#e8e4da', floor: '#c9ccd4' }).group.position.x = 80; light(IS, 80);
  for (const x of [77.6, 82.4]) { IS.add(at(rbox(0.8, 3.2, 3.6, '#8a8f99', 0.03), x, 1.6, -1.5)); } for (const x of [77.6, 82.4]) for (const y of [0.6, 1.4, 2.2, 3.0]) for (const s of [-1, 1]) IS.add(at(rbox(0.6, 0.06, 3.5, '#c9ccd4', 0.02), x + s * 0.65, y, -1.5));
  IS.add(at(cyl(0.12, 0.12, 0.28, '#e63946'), 81.75, 1.6, -0.8));
  const gro = sign('GROCERY', '#2a9d8f', '#ffffff', 3.2, 0.7, 0.55); gro.position.set(80, 3.9, -4.86); IS.add(gro); logoOn(IS, 83.4, 3.6, -4.85, 0.8);

  // ---------- street (day): rockslide, stalled truck, sandwich table, statue ----------
  const rocks = []; for (let k = 0; k < 16; k++) { const s = 0.8 + (k % 4) * 0.45, m = rbox(s * 1.3, s, s * 1.1, ['#8a8f99', '#6a6f7a', '#9c9aa8'][k % 3], 0.25); m.userData.home = V(-4 + ((k * 37) % 9) - 4.0, s / 2 + (k % 3) * 0.8, -78 + ((k * 13) % 5)); m.rotation.set(k, k * 2, 0); DS.add(m); rocks.push(m); }
  const van = new THREE.Group(); { van.add(at(rbox(2.4, 2.4, 4.6, '#f4f4f4', 0.15), 0, 1.6, -0.4)); van.add(at(rbox(2.3, 1.6, 1.4, '#3a86ff', 0.15), 0, 1.2, 2.4)); const vs = sign('FOOD', '#3a86ff', '#ffffff', 2.0, 0.6, 0.6); vs.position.set(1.22, 2.0, -0.4); vs.rotation.y = Math.PI / 2; van.add(vs);
    for (const [x, z] of [[-1.1, 1.8], [1.1, 1.8], [-1.1, -1.8], [1.1, -1.8]]) van.add(at(rot(cyl(0.5, 0.5, 0.4, '#1d1f26'), 0, 0, Math.PI / 2), x, 0.5, z)); DS.add(van); }
  const TX = 1.9, TZ = -20;  // sandwich table on the sidewalk
  desk(DS, TX, TZ, 1.0, 2.6, 0.85, '#b9793d');
  const bigS = sandwich(1.2); DS.add(bigS); const halfA = sandwich(1.2), halfB = sandwich(1.2); DS.add(halfA); DS.add(halfB);
  const pile = [...Array(10)].map(() => { const s = sandwich(0.9); DS.add(s); return s; });
  const knife = new THREE.Group(); knife.add(at(rbox(0.06, 0.04, 0.7, '#dfe3ea', 0.01, { metal: 0.8, rough: 0.2 }), 0, 0, 0.35)); knife.add(at(rbox(0.1, 0.1, 0.35, '#3a2618', 0.03), 0, 0, -0.15)); DS.add(knife);
  const statue = new THREE.Group(); { statue.add(at(rbox(3.0, 1.6, 3.0, '#d9d9d9', 0.08), 0, 0.8, 0)); const gs = sandwich(4.4); gs.traverse((m) => { if (m.isMesh) m.material = new THREE.MeshStandardMaterial({ color: '#f2c14e', metalness: 0.75, roughness: 0.3 }); }); gs.position.y = 1.6; statue.add(gs);
    const pl = sign('OUR HERO', '#3a2618', '#f2c14e', 2.2, 0.5, 0.55); pl.position.set(0, 0.9, 1.52); statue.add(pl); DS.add(statue); statue.position.set(-4, 0, -40); }
  const lunchD = new THREE.Group(); lunchD.add(at(rbox(0.8, 0.4, 0.55, '#e63946', 0.06), 0, 0.2, 0)); DS.add(lunchD);
  const handS = sandwich(1); DS.add(handS); const handSI = sandwich(1); IS.add(handSI);
  const handAt = (c, o, fwd = 0.6, side = -0.35, dy = -0.95) => { const hp = headP(c), yaw = c.root.rotation.y, f = V(Math.sin(yaw), 0, Math.cos(yaw)), s = V(Math.cos(yaw), 0, -Math.sin(yaw)); o.visible = true; o.position.copy(hp).addScaledVector(f, fwd).addScaledVector(s, side).add(V(0, dy * c.height / 2.34, 0)); o.rotation.set(0, yaw, 0); };

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSwoop', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550', freckles: true });
  const hill = makeChar({ name: 'hill', skin: PAL.skins[3], hair: '#3a2618', style: 'blkBuzz', shirt: '#7a5232', top: 'jacket', inner: '#ffffff', face: 'blkTired', moustache: true, pants: '#2b2b33' });
  const lee = makeChar({ name: 'lee', skin: PAL.skins[0], hair: '#1d1b1f', hair2: '#3a2618', style: 'blkBob', shirt: '#e63946', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const coach = makeChar({ name: 'coach', skin: PAL.skins[2], hair: '#5a3a22', style: 'blkBuzz', shirt: '#ffb703', face: 'blkSharp', pants: '#1d2340', hat: 'cap', hatColor: '#d62828', stubble: true });
  const mayor = makeChar({ name: 'mayor', skin: PAL.skins[4], hair: '#ffcf4a', hair2: '#ff8fb1', style: 'blkMessy', shirt: '#2b3f7a', top: 'jacket', inner: '#ffffff', face: 'blkSmug', pants: '#1d2340' });
  const KIDS = [
    makeChar({ name: 'k1', height: 0.8, skin: PAL.skins[0], hair: '#7a3d1d', style: 'blkLong', shirt: '#ff8fb1', face: 'blkSoft', lash: true }),
    makeChar({ name: 'k2', height: 0.8, skin: PAL.skins[5], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#7bc043', face: 'blkWide', hat: 'cap', hatColor: '#3a86ff' }),
  ];
  const CROWD = [
    makeChar({ name: 'c1', skin: PAL.skins[1], hair: '#7a3d1d', style: 'blkLong', shirt: '#3a86ff', face: 'blkSoft', lash: true }),
    makeChar({ name: 'c2', skin: PAL.skins[3], hair: '#d0d0d8', style: 'blkBuzz', shirt: '#8a6a4a', top: 'jacket', inner: '#ffffff', face: 'blkTired', moustache: true }),
    makeChar({ name: 'c3', skin: PAL.skins[2], hair: '#1d1b1f', style: 'blkMessy', shirt: '#2a9d8f', face: 'blkSharp', hat: 'bucket', hatColor: '#ffb703' }),
  ];
  const ALL = [hero, hill, lee, coach, mayor, ...KIDS, ...CROWD];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.root.scale.setScalar(s); };
  let curStage = ind, curItems = [], sparks = [], thoughts = null, dayN = 0, flashA = 0;
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, -0.3, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char ? c : { name: c.name, char: c })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const sparkAt = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  const candles = (t, tb) => flames.forEach((f, k) => { f.visible = t < tb + k * 0.02; f.scale.set(1 + 0.15 * Math.sin(t * 20 + k), 1.6 + 0.3 * Math.sin(t * 17 + k), 1); });
  const blowing = (t, tb) => ({ lean: 0.25 * seg(t, tb - 0.5, tb - 0.1) * (1 - seg(t, tb + 0.4, tb + 0.8)), nod: 0.15 * seg(t, tb - 0.5, tb - 0.1) });
  const atCake = (t, tb, e) => { place(hero, -80, 0.35, Math.PI); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, e), ...blowing(t, tb) }); candles(t, tb); };

  // 0. hook: hero blows out 13 candles (loops with the last shot)
  shot(0, ind, (t) => { const tb = BEATS.blow[0]; atCake(t, tb, [[0, 'excited'], [tb - 0.5, 'determined'], [tb + 0.4, 'happy']]); sparkAt(cake, t, tb + 0.1);
    camLerp(ind, t, 0, S1(0) + 0.3, V(-81.0, 2.3, -3.6), V(-80.9, 2.2, -3.0), V(-80, 1.65, 0.3), V(-80, 1.65, 0.3), 0.02); ind.focus(3.0, 0.001); items(hero); });
  // 1. Mister Hill wished to be taller; now he can't fit through any door (bonk)
  shot(S0(1), ind, (t) => { const tb = BEATS.bonk, k = seg(t, S0(1), tb); place(hill, -40, -1.9 + 0.5 * k, 0, 0, 1.5); hill.pose({ t, blink: autoBlink(t, 3), lean: 0.85 + 0.05 * Math.sin(t * 7), nod: -0.5 + (t > tb ? 0.15 * Math.exp(-6 * (t - tb)) : 0), ...exprAt(t, [[S0(1), 'determined'], [tb, 'shock'], [tb + 0.6, 'sad']]), arms: { L: [-0.3, 1.0 + 0.1 * Math.sin(t * 9)], R: [-0.3, -1.0 - 0.1 * Math.sin(t * 9)], Lw: 1, Rw: 1 }, shake: t > tb ? 0.5 : 0 });
    sparkAt({ getWorldPosition: (v) => v.copy(headP(hill)) }, t, tb); camLerp(ind, t, S0(1), S1(1) + 0.3, V(-39.0, 2.0, 6.2), V(-39.3, 2.0, 5.2), V(-40, 1.9, -0.8), V(-40, 2.0, -0.8), 0.02); ind.focus(4.5, 0.0006); items({ name: 'hill', char: hill, air: true }); });
  // 2. Mrs Lee wished for a million dollars: a million coins, in her living room
  shot(S0(2), ind, (t) => { const u = t - S0(2); coins.visible = true; place(lee, 40.2, 0.2, 0, 1.0); lee.pose({ t, sit: 1, blink: autoBlink(t, 4), ...exprAt(u, [[0, 'shock'], [D(2) * 0.55, 'confused']]), ...mixPose(gesture('armsOut', t, S0(2) + 0.3, D(2))) });
    camLerp(ind, t, S0(2), S1(2) + 0.3, V(41.5, 3.2, 6.4), V(41.0, 2.6, 5.0), V(40.2, 1.4, -0.5), V(40.2, 1.6, 0), 0.02); ind.focus(5, 0.0006); items({ name: 'lee', char: lee, air: true }); });
  // 3. Coach Dan wished he could fly; he's afraid of heights (hugging a lamp post high up)
  shot(S0(3), day, (t) => { const u = t - S0(3), y = 4.2 + 0.15 * Math.sin(t * 2); place(coach, 0.35, -9.6, -0.6, y); coach.pose({ t, blink: autoBlink(t, 5), shake: 0.7, ...exprAt(u, [[0, 'happy'], [D(3) * 0.45, 'terrified']]), arms: { L: [-1.6, -0.2], R: [-1.6, 0.2], Lw: 1, Rw: 1 } });
    camLerp(day, t, S0(3), S1(3) + 0.3, V(-2.4, 1.6, -2.0), V(-2.0, 2.4, -3.6), V(0.4, 4.6, -9.6), V(0.4, 5.0, -9.6), 0.03); items({ name: 'coach', char: coach, air: true }); });
  // 4. you plan your wish for years: kids keep secret wish notebooks
  shot(S0(4), ind, (t) => { const u = t - S0(4); place(KIDS[0], -0.8, -0.25, Math.PI, 0); KIDS[0].pose({ t, sit: 1, blink: autoBlink(t, 6), ...exprAt(u, [[0, 'determined'], [D(4) * 0.6, 'smug']]), nod: 0.25, arms: { R: [-0.9 + 0.08 * Math.sin(t * 16), -0.2], Rw: 1, L: [-0.8, 0.2], Lw: 1 } });
    notebook.visible = true; notebook.position.set(-0.8, 0.68, -0.95); close(ind, KIDS[0], t, S0(4), S1(4) + 0.3, 2.6, 2.1, 0.35, 0.5); items(KIDS[0]); });
  // 5. me? I had a whole list (thought bubbles: superpowers, robot, castle)
  shot(S0(5), ind, (t) => { const u = t - S0(5); place(hero, 1.8, -0.25, Math.PI + 0.3, 0); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'excited'], [D(5) * 0.5, 'proud']]), ...mixPose(gesture('think', t, S0(5) + 0.1, D(5))) }); thoughts = [hero, [MID(5, 0.35), MID(5, 0.6), MID(5, 0.82)]];
    close(ind, hero, t, S0(5), S1(5) + 0.3, 3.2, 2.7, 0.2, 0.2); items(hero); });
  // 6. but when I blew out the candles, I panicked
  shot(S0(6), ind, (t) => { const tb = BEATS.blow[1]; atCake(t, tb, [[S0(6), 'determined'], [tb + 0.2, 'nervous']]); close(ind, hero, t, S0(6), S1(6) + 0.3, 2.4, 2.0, -0.4, 0.1); items(hero); });
  // 7. I said the first thing in my head... a sandwich that never runs out (poof)
  shot(S0(7), ind, (t) => { const tp = BEATS.poof; atCake(t, 0, [[S0(7), 'nervous'], [tp + 0.2, 'shock']]); hero.pose({ t, blink: autoBlink(t, 1), talk: t < tp - 0.2 ? 0.8 : 0, ...exprAt(t, [[S0(7), 'nervous'], [tp + 0.2, 'shock']]) }); pop(plateS, t, tp, 0.35, 1.1); sparkAt(plateS, t, tp); flashA = t > tp ? 1 - clamp((t - tp) / 0.35) : 0;
    if (t < tp) close(ind, hero, t, S0(7), tp, 2.3, 2.0, 0.2, 0.1); else camLerp(ind, t, tp, S1(7) + 0.3, V(-78.6, 1.6, 0.6), V(-78.8, 1.5, 0.3), V(-79.3, 0.95, -0.7), V(-79.3, 0.95, -0.7), 0.02); items(hero); });
  // 8. everyone laughed: a tuna sandwich, forever (party guests laugh, hero embarrassed)
  shot(S0(8), ind, (t) => { const u = t - S0(8); plateS.visible = true; candles(t, 0); place(hero, -80, 0.35, Math.PI); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'embarrassed']]), ...mixPose(gesture('facepalm', t, S0(8) + 0.6, D(8))) });
    [KIDS[0], KIDS[1], CROWD[0]].forEach((c, i) => { place(c, [-81.7, -78.3, -79.0][i], [0.6, 0.6, 2.0][i], [Math.PI - 0.4, Math.PI + 0.4, Math.PI][i]); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 4), talk: 0.7, ...exprAt(u, [[0, 'surprised'], [0.4 + 0.2 * i, 'laugh']]), ...mixPose(gesture(i === 1 ? 'point' : 'clap', t, S0(8) + 0.3 + 0.2 * i, D(8))) }); });
    camLerp(ind, t, S0(8), S1(8) + 0.3, V(-80.0, 2.5, -4.7), V(-80.0, 2.4, -4.4), V(-80, 1.5, 0.6), V(-80, 1.5, 0.6), 0.02); ind.focus(4, 0.0006); items(hero, KIDS[0], KIDS[1], CROWD[0]); });
  // 9. it lives in my lunchbox, and every bite grows back
  shot(S0(9), ind, (t) => { const u = t - S0(9), tb = MID(9, 0.55); place(hero, 1.8, -0.25, Math.PI, 0); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'neutral'], [D(9) * 0.5, 'happy'], [D(9) * 0.8, 'smug']]), arms: { R: [-1.2 - 0.5 * seg(t, tb - 0.4, tb) * (1 - seg(t, tb + 0.2, tb + 0.5)), 0.1], Rw: 1 }, selfOk: 1 });
    lunchI.visible = true; lunchI.position.set(1.4, 0.68, -1.0); deskS.visible = true; deskS.position.set(2.0, 0.68, -0.95); const g = t < tb ? 1 : seg(t, tb + 0.3, tb + 0.7) * 0.3 + 0.7; deskS.scale.set(1, 1, g); sparkAt(deskS, t, tb + 0.5);
    camLerp(ind, t, S0(9), S1(9) + 0.3, V(2.8, 1.8, -3.0), V(2.6, 1.7, -2.6), V(1.8, 0.9, -0.8), V(1.8, 1.0, -0.6), 0.02); ind.focus(2.6, 0.0012); items(hero); });
  // 10. for a whole year, everybody called me Sandwich Boy (kids point and laugh on the sidewalk)
  shot(S0(10), day, (t) => { const u = t - S0(10); place(hero, 1.8, 2.0, Math.PI); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'sad']]) }); handAt(hero, lunchD, 0.35, -0.5, -1.3);
    KIDS.forEach((c, i) => { place(c, [0.9, 2.8][i], 4.6 + i * 0.6, Math.PI + [0.3, -0.3][i]); c.pose({ t, blink: autoBlink(t, i + 2), talk: 0.7, ...exprAt(u, [[0, 'smug'], [0.5 + 0.3 * i, 'laugh']]), ...mixPose(gesture('point', t, S0(10) + 0.2 + 0.3 * i, D(10))) }); });
    camLerp(day, t, S0(10), S1(10) + 0.3, V(2.0, 1.7, -3.4), V(2.0, 1.6, -2.6), V(1.9, 1.3, 3.0), V(1.9, 1.3, 3.0), 0.03); items(hero, ...KIDS); });
  // 11. a giant rockslide fell on the only road into town
  shot(S0(11), day, (t) => { const tr = BEATS.rocks; rocks.forEach((m, k) => { const h = m.userData.home, f = clamp((t - tr + 0.6 - k * 0.04) / 0.6); m.visible = true; m.position.set(h.x, h.y + 14 * (1 - f * f) * (f < 1 ? 1 : 0), h.z); });
    camLerp(day, t, S0(11), S1(11) + 0.3, V(-1.0, 3.0, -58), V(-1.4, 2.6, -62), V(-4, 3, -78), V(-4, 2.0, -78), 0.03 + 0.1 * Math.exp(-4 * Math.max(0, t - tr)) * (t > tr ? 1 : 0)); });
  // 12. no trucks could get in; no food, for weeks (food van stuck behind the rocks, driver shrugs)
  shot(S0(12), day, (t) => { const u = t - S0(12); rocks.forEach((m) => { m.visible = true; m.position.copy(m.userData.home); }); van.visible = true; van.position.set(-4, 0, -86); van.rotation.y = 0;
    place(CROWD[1], -0.6, -82.5, 0.3); CROWD[1].pose({ t, blink: autoBlink(t, 3), ...exprAt(u, [[0, 'worried'], [D(12) * 0.5, 'sad']]), ...mixPose(gesture('shrug', t, S0(12) + 0.4, D(12))) });
    camLerp(day, t, S0(12), S1(12) + 0.3, V(2.5, 7.0, -64), V(2.0, 6.5, -66), V(-3, 1.5, -82), V(-3, 1.5, -83), 0.03); items(CROWD[1]); });
  // 13. by day five, the store shelves were completely empty
  shot(S0(13), ind, (t) => { const u = t - S0(13); dayN = 5; place(CROWD[0], 80, 1.0, 0.1); CROWD[0].pose({ t, idle: 2, blink: autoBlink(t, 4), ...exprAt(u, [[0, 'worried'], [D(13) * 0.5, 'crying']]), ...mixPose(gesture('lookAround', t, S0(13) + 0.2, D(13))) });
    camLerp(ind, t, S0(13), S1(13) + 0.3, V(80, 1.8, 6.0), V(80, 1.8, 5.0), V(80, 1.4, -2.0), V(80, 1.4, -2.0), 0.02); ind.focus(5, 0.0005); items(CROWD[0]); });
  // 14. and the mayor couldn't help: he had wished for better hair
  shot(S0(14), day, (t) => { const u = t - S0(14); place(mayor, -4, -36.5, 0); mayor.pose({ t, idle: 3, blink: autoBlink(t, 5), ...exprAt(u, [[0, 'nervous'], [D(14) * 0.55, 'proud']]), ...mixPose(gesture('shrug', t, S0(14) + 0.2, D(14) * 0.5), gesture('proud', t, MID(14, 0.55), D(14))) });
    sparkAt({ getWorldPosition: (v) => v.copy(headP(mayor)) }, t, MID(14, 0.6)); close(day, mayor, t, S0(14), S1(14) + 0.3, 3.0, 2.5, 0.2, 0.25); items(mayor); });
  // 15. then the whole town turned around, and looked at my lunchbox
  shot(S0(15), day, (t) => { const u = t - S0(15), k = seg(t, S0(15) + 0.2, MID(15, 0.6)); place(hero, TX, TZ + 3.0, Math.PI); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'neutral'], [D(15) * 0.5, 'nervous']]) }); handAt(hero, lunchD, 0.45, -0.45, -1.3);
    [CROWD[0], CROWD[1], CROWD[2], mayor].forEach((c, i) => { const x = [0.8, 2.9, 1.0, 2.7][i], z = TZ - 1.5 - i * 1.4; place(c, x, z, lerp(Math.PI, 0.1 * (TX - x), k)); c.pose({ t, blink: autoBlink(t, i + 2), ...exprAt(u, [[0, 'sad'], [D(15) * 0.6, 'suspicious']]) }); });
    camLerp(day, t, S0(15), S1(15) + 0.3, V(TX + 2.0, 2.6, TZ + 7.5), V(TX + 1.8, 2.4, TZ + 6.6), V(TX, 1.2, TZ - 3), V(TX, 1.2, TZ - 3), 0.03); items(hero, CROWD[0], CROWD[1], CROWD[2], mayor); });
  // 16. I took out my sandwich, and I cut it in half (table close-up)
  shot(S0(16), day, (t) => { const tc = BEATS.cuts[0]; place(hero, TX - 0.9, TZ, Math.PI / 2); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(16), 'determined'], [tc + 0.3, 'surprised']]), arms: { R: [-1.1, 0.05], Rw: 1, L: [-1.0, -0.1], Lw: 1 } });
    if (t < tc) { bigS.visible = true; bigS.position.set(TX, 0.9, TZ); } else { const s = seg(t, tc, tc + 0.3) * 0.25; halfA.visible = halfB.visible = true; halfA.position.set(TX, 0.9, TZ - s); halfB.position.set(TX, 0.9, TZ + s); halfA.scale.set(1, 1, 0.5); halfB.scale.set(1, 1, 0.5); }
    knife.visible = true; knife.position.set(TX, 1.35 - 0.35 * seg(t, tc - 0.3, tc), TZ); knife.rotation.set(0, Math.PI / 2, 0);
    camLerp(day, t, S0(16), S1(16) + 0.3, V(TX + 1.8, 1.9, TZ + 1.2), V(TX + 1.5, 1.7, TZ + 0.9), V(TX, 1.0, TZ), V(TX, 1.0, TZ), 0.02); items(hero); });
  // 17. it grew right back. so I cut it again. and again. (halves regrow, the pile grows)
  shot(S0(17), day, (t) => { const C = BEATS.cuts.slice(1); place(hero, TX - 0.9, TZ, Math.PI / 2); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(t, [[S0(17), 'surprised'], [C[0] + 0.3, 'excited'], [C[2], 'laugh']]), arms: { R: [-1.1 - 0.25 * Math.max(0, Math.sin(t * 9)), 0.05], Rw: 1, L: [-1.0, -0.1], Lw: 1 } });
    const n = C.filter((c) => t > c).length; halfA.visible = halfB.visible = true; const g = clamp((t - S0(17)) / 0.4); halfA.position.set(TX, 0.9, TZ - 0.25); halfB.position.set(TX, 0.9, TZ + 0.25); halfA.scale.set(1, 1, 0.5 + 0.5 * g); halfB.scale.set(1, 1, 0.5); sparkAt(halfA, t, S0(17) + 0.3);
    pile.forEach((p, k) => { p.visible = k < n * 2; p.position.set(TX + 0.15 * ((k % 2) - 0.5), 0.9 + 0.36 * Math.floor(k / 2), TZ + 0.9); p.rotation.y = k * 0.4; }); C.forEach((c) => sparkAt(halfA, t, c));
    knife.visible = true; knife.position.set(TX, 1.35 - 0.35 * Math.abs(Math.sin(t * 6)), TZ); knife.rotation.set(0, Math.PI / 2, 0);
    camLerp(day, t, S0(17), S1(17) + 0.3, V(TX + 3.2, 2.0, TZ + 2.2), V(TX + 2.8, 1.9, TZ + 1.8), V(TX, 1.1, TZ + 0.3), V(TX, 1.2, TZ + 0.3), 0.03); items(hero); });
  // 18. I fed the whole town, three meals a day, for three weeks (line of people, day counter)
  shot(S0(18), day, (t) => { const u = t - S0(18); dayN = 5 + Math.floor(16 * clamp(u / D(18))); place(hero, TX - 0.9, TZ, Math.PI / 2); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'happy']]), arms: { R: [-1.45 - 0.2 * Math.sin(t * 5), 0.1], Rw: 1 } }); handAt(hero, handS, 0.6, -0.35, -0.95);
    pile.forEach((p, k) => { p.visible = true; p.position.set(TX + 0.15 * ((k % 2) - 0.5), 0.9 + 0.36 * Math.floor(k / 2), TZ + 0.9); p.rotation.y = k * 0.4; });
    [CROWD[0], CROWD[1], CROWD[2], KIDS[0]].forEach((c, i) => { const z = TZ - 0.2 - i * 1.9; place(c, TX + 1.3 + 0.0, z - 0.5, -Math.PI / 2 + 0.3); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 2), ...exprAt(u, [[0, 'happy'], [0.5 + 0.3 * i, i % 2 ? 'laugh' : 'excited']]), ...mixPose(gesture(i ? 'cheer' : 'stop', t, S0(18) + 0.3 * i, D(18))) }); });
    camLerp(day, t, S0(18), S1(18) + 0.3, V(TX - 3.4, 2.4, TZ + 5.4), V(TX - 3.0, 2.2, TZ + 4.4), V(TX + 0.6, 1.3, TZ - 1.6), V(TX + 0.6, 1.3, TZ - 2.0), 0.03); items(hero, CROWD[0], CROWD[1], CROWD[2], KIDS[0]); });
  // 19. even Coach Dan flew down to get a slice
  shot(S0(19), day, (t) => { const u = t - S0(19), y = lerp(5, 0.3, seg(t, S0(19), MID(19, 0.75))); place(coach, TX + 1.4, TZ, -Math.PI / 2, y); coach.pose({ t, blink: autoBlink(t, 5), shake: y > 0.4 ? 0.6 : 0, ...exprAt(u, [[0, 'terrified'], [D(19) * 0.8, 'happy']]), arms: { L: [-1.4, 0.2], Lw: 1, R: [-1.4 - 0.2 * seg(t, MID(19, 0.7), S1(19)), -0.1], Rw: 1 } });
    place(hero, TX - 0.9, TZ, Math.PI / 2); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'surprised'], [D(19) * 0.6, 'happy']]), arms: { R: [-1.45, 0.1], Rw: 1 } }); handAt(hero, handS, 0.6, -0.35, -0.95);
    camLerp(day, t, S0(19), S1(19) + 0.3, V(TX - 1.4, 1.4, TZ + 6.5), V(TX - 1.2, 1.6, TZ + 5.5), V(TX + 0.5, 3.6, TZ), V(TX + 0.4, 1.6, TZ), 0.03); items({ name: 'coach', char: coach, air: true }, hero); });
  // 20. when the road opened, they built a statue: of the sandwich
  shot(S0(20), day, (t) => { const u = t - S0(20); statue.visible = true; [CROWD[0], KIDS[1], CROWD[2]].forEach((c, i) => { place(c, -6.6 + i * 2.6, -34.5 - (i % 2) * 0.8, Math.PI); c.pose({ t, idle: i + 3, blink: autoBlink(t, i + 3), ...mixPose(gesture(i === 1 ? 'cheer' : 'clap', t, S0(20) + 0.2 * i, D(20))) }); });
    camLerp(day, t, S0(20), S1(20) + 0.3, V(0.5, 3.0, -26.5), V(0, 3.4, -27.5), V(-4, 3.5, -40), V(-4, 3.2, -40), 0.03); items(CROWD[0], KIDS[1], CROWD[2]); });
  // 21. nobody calls me Sandwich Boy: they call me Mayor Sandwich (hero with the mayor's sash, crowd cheers)
  shot(S0(21), day, (t) => { const u = t - S0(21); statue.visible = true; place(hero, -4, -36.4, 0); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'neutral'], [D(21) * 0.5, 'proud']]), ...mixPose(gesture('wave', t, MID(21, 0.5), D(21))) });
    place(mayor, -6.4, -36.0, 0.5); mayor.pose({ t, idle: 3, blink: autoBlink(t, 5), ...exprAt(u, [[0, 'smile'], [0.8, 'happy']]), ...mixPose(gesture('clap', t, S0(21) + 0.3, D(21))) });
    if (t < MID(21, 0.45)) close(day, hero, t, S0(21), MID(21, 0.45), 3.0, 2.6, 0.2, 0.2); else camLerp(day, t, MID(21, 0.45), S1(21) + 0.3, V(-4.8, 1.4, -30.5), V(-4.8, 1.6, -31.5), V(-4.6, 2.4, -38), V(-4.6, 2.6, -38), 0.03); items(hero, mayor); });
  // 22. but honestly? I really miss other food. It's always tuna.
  shot(S0(22), day, (t) => { const u = t - S0(22); place(hero, 1.8, 4, 0.3); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'neutral'], [D(22) * 0.3, 'sad'], [D(22) * 0.7, 'disgusted']]), arms: { R: [-1.7 - 0.3 * Math.max(0, Math.sin(t * 3)), 0.25], Rw: 1 }, selfOk: 1 }); handAt(hero, handS, 0.5, -0.25, -0.75);
    close(day, hero, t, S0(22), S1(22) + 0.3, 2.8, 2.3, 0.1, 0.1); items(hero); });
  // 23. so tell me... what would you wish for? (back to the cake: candles lit again, loops into the opening)
  shot(S0(23), ind, (t) => { const u = t - S0(23); place(hero, -80, 0.35, Math.PI); hero.pose({ t, blink: autoBlink(t, 1), talk: u < D(23) ? 0.8 : 0, ...exprAt(u, [[0, 'smug'], [D(23) * 0.6, 'excited']]) }); candles(t, 1e9); plateS.visible = false;
    camLerp(ind, t, S0(23), DURATION, V(-80.9, 2.2, -3.0), V(-81.0, 2.3, -3.6), V(-80, 1.65, 0.3), V(-80, 1.65, 0.3), 0.02); ind.focus(3.0, 0.001); items(hero); });
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); }); [plateS, notebook, lunchI, deskS, van, bigS, halfA, halfB, knife, statue, lunchD, handS, handSI, coins, ...pile, ...rocks].forEach((o) => { o.visible = false; });
    [halfA, halfB, deskS].forEach((o) => o.scale.set(1, 1, 1)); plateS.scale.setScalar(1.1); candles(0, -1); curItems = []; sparks = []; thoughts = null; dayN = 0; flashA = 0; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      if (curStage === day) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      if (thoughts) { const [c, ts] = thoughts, q = proj(c, 0.4); if (q) ['SUPERPOWERS', 'A ROBOT', 'A CASTLE'].forEach((txt, k) => { if (t < ts[k]) return; const s = backOut(clamp((t - ts[k]) / 0.3)), x = W * [0.28, 0.72, 0.5][k], y = H * [0.2, 0.27, 0.12][k]; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = `900 ${W * 0.055}px Nunito`; const w = ctx.measureText(txt).width + W * 0.06; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0b0f'; ctx.lineWidth = W * 0.006; ctx.beginPath(); ctx.roundRect(-w / 2, -W * 0.05, w, W * 0.1, W * 0.05); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3a86ff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, W * 0.004); ctx.restore(); }); }
      if (dayN) { const y = H * 0.12, w = W * 0.4, h = W * 0.11; ctx.save(); ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.font = `900 ${h * 0.55}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`DAY ${dayN}`, W / 2, y + h * 0.04); ctx.restore(); }
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${0.8 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['thirteenth', 'wish', 'one', 'taller', 'door', 'million', 'coins', 'fly', 'heights', 'notebooks', 'list', 'panicked', 'sandwich', 'laughed', 'tuna', 'forever', 'grows', 'rockslide', 'food', 'empty', 'hair', 'lunchbox', 'half', 'again', 'town', 'slice', 'statue', 'mayor', 'always'] });
      if (t > S1(23) - 0.2) drawLogo(ctx, W * 0.5, H * 0.22, W * 0.16 * backOut(clamp((t - S1(23) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
