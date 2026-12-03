// In This Town ep.22 "every lie makes it rain on you" (Puddle saves the farm): complete one-part story. Roblox style kit v7 (template: itt_wish.js).
import { THREE, makeStage, makeChar, buildTown, room, bench, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './rain_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// moments shared with sound.py (keep the same formulas there)
export const BEATS = { lie0: MID(0, 0.55), drizzle: MID(1, 0.15), storm: MID(1, 0.6), meat: MID(3, 0.55), thunder: MID(4, 0.75), terrible: MID(5, 0.3), good: MID(5, 0.8),
  brocc: MID(15, 0.6), cloud: S0(16) + 0.2, homework: MID(16, 0.75), lightning: S0(17) + 0.1, cats: MID(17, 0.8), pour: S0(18) + 0.3 };

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30 });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  const town = buildTown(day.scene, { clear: [-100, 20] });
  const DS = day.scene, IS = ind.scene, HX = 1.9;  // HX = sidewalk lane
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); };
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  const desk = (sc, x, z, w = 1.6, d = 1.0, y = 0.75, c = '#c9a46a') => { sc.add(at(rbox(w, 0.1, d, c, 0.03), x, y, z)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) sc.add(at(rbox(0.1, y, 0.1, '#6a6f7a', 0.02), x + a * (w / 2 - 0.1), y / 2, z + b * (d / 2 - 0.1))); };
  const stool = (sc, x, z, h = 0.42, c = '#3a86ff') => sc.add(at(rbox(0.7, h, 0.6, c, 0.05), x, h / 2, z));

  // ---------- personal rain cloud: puffs + falling streaks (own materials so it can darken) ----------
  const makeRain = (sc, n = 36, big = false) => {
    const g = new THREE.Group(), cm = new THREE.MeshStandardMaterial({ color: '#f4f6fa', roughness: 1, emissive: '#dfe8f5', emissiveIntensity: 0.35 });
    const pg = new THREE.SphereGeometry(1, 16, 12);
    for (const [x, y, z, s] of [[0, 0, 0, 0.42], [-0.38, -0.08, 0.05, 0.3], [0.38, -0.06, -0.02, 0.32], [0.12, 0.16, -0.1, 0.3], [-0.15, 0.1, 0.18, 0.26]]) { const m = new THREE.Mesh(pg, cm); m.position.set(x, y, z); m.scale.set(s * 1.3, s, s); m.castShadow = true; g.add(m); }
    const dm = new THREE.MeshStandardMaterial({ color: '#8fc8ff', emissive: '#5aa8ff', emissiveIntensity: 0.4, transparent: true, opacity: 0.85 });
    const dg = new THREE.BoxGeometry(0.025, 0.28, 0.025), drops = []; const r = (k) => { const s = Math.sin(k * 78.233) * 43758.5; return s - Math.floor(s); };
    for (let k = 0; k < n; k++) { const m = new THREE.Mesh(dg, dm); m.userData.p = [(r(k) - 0.5) * 1.1, (r(k + 50) - 0.5) * 0.7, r(k + 99)]; g.add(m); drops.push(m); }
    sc.add(g); g.visible = false;
    return { g, set(pos, t, o = {}) { const s = o.s ?? 1, dark = o.dark ?? 0, rain = o.rain ?? 1, fall = (o.fall ?? 2.6) / s, sp = o.speed ?? 7;
      g.visible = true; g.position.copy(pos); g.scale.setScalar(s * (o.pop ?? 1)); cm.color.set('#f4f6fa').lerp(new THREE.Color('#4a5060'), dark); cm.emissiveIntensity = 0.35 * (1 - dark * 0.8);
      g.rotation.y = 0.2 * Math.sin(t * 0.7); const dw = o.dw ?? 1, dl = o.dl ?? 1; drops.forEach((m, k) => { const [x, z, ph] = m.userData.p, u = ((t * sp / fall + ph) % 1); m.visible = k < n * rain; m.scale.set(dw, dl, dw); m.position.set(x * (o.spread ?? 1), -0.25 - u * fall, z * (o.spread ?? 1)); }); } };
  };
  const rainD = [makeRain(DS), makeRain(DS), makeRain(DS)], rainI = [makeRain(IS), makeRain(IS)];
  // big farm cloud: many puffs + rain over the whole field
  const farmCloud = makeRain(DS, 420);
  const umbrella = (sc) => { const g = new THREE.Group(); g.add(at(cyl(0.03, 0.03, 1.4, '#3a2618'), 0, 0.7, 0)); const cn = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.45, 8), new THREE.MeshStandardMaterial({ color: '#d62828', roughness: 0.5 })); cn.position.y = 1.5; cn.castShadow = true; g.add(cn); sc.add(g); return g; };
  const umb = umbrella(DS);
  DS.add(at(rbox(0.9, 0.42, 2.6, '#b9793d', 0.06, { map: undefined }), HX + 0.45, 0.21, 9.3));

  // ---------- dog (from itt_name.js) ----------
  const dog = (col, sc) => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.scale.setScalar(0.9);
    b.add(at(rbox(0.55, 0.48, 1.0, col, 0.14), 0, 0.68, 0)); const hd = new THREE.Group(); hd.position.set(0, 1.05, 0.5); b.add(hd);
    hd.add(rbox(0.52, 0.48, 0.5, col, 0.14)); hd.add(at(rbox(0.3, 0.24, 0.3, '#f2e6d0', 0.08), 0, -0.08, 0.32)); hd.add(at(ball(0.06, '#18181c'), 0, 0.0, 0.48));
    for (const s of [-1, 1]) { hd.add(at(ball(0.065, '#18181c'), s * 0.13, 0.1, 0.255)); hd.add(at(ball(0.022, '#ffffff', { cast: false }), s * 0.13 - 0.02, 0.13, 0.31)); hd.add(rot(at(rbox(0.14, 0.32, 0.1, '#5a3a22', 0.05), s * 0.27, 0.12, -0.05), 0, 0, s * 0.35)); }
    const legs = []; for (const [x, z] of [[-0.17, 0.33], [0.17, 0.33], [-0.17, -0.33], [0.17, -0.33]]) { const l = new THREE.Group(); l.position.set(x, 0.5, z); l.add(at(rbox(0.16, 0.5, 0.16, col, 0.05), 0, -0.25, 0)); b.add(l); legs.push(l); }
    const tail = new THREE.Group(); tail.position.set(0, 0.85, -0.5); tail.add(at(rbox(0.09, 0.09, 0.4, col, 0.04), 0, 0.1, -0.15)); b.add(tail);
    b.add(at(rbox(0.56, 0.08, 0.5, '#d62828', 0.03), 0, 0.85, 0.45));
    g.userData.pose = (t, { wag = 1, walk = 0, look = 0, sit = 0 } = {}) => { tail.rotation.y = wag * 0.7 * Math.sin(t * 16); tail.rotation.x = -0.6; hd.rotation.y = look; hd.rotation.x = -0.1 * Math.sin(t * 3) - sit * 0.2;
      legs.forEach((l, i) => { l.rotation.x = walk * 0.5 * Math.sin(t * 10 + (i % 2 ? 0 : Math.PI) + (i > 1 ? Math.PI : 0)); }); b.rotation.x = -sit * 0.45; b.position.y = -sit * 0.12; };
    sc.add(g); return g; };
  const rex = dog('#c9a046', DS);
  const dogAt = (d, x, z, yaw, t, o) => { d.visible = true; d.position.set(x, o?.y ?? 0, z); d.rotation.y = yaw; d.userData.pose(t, o); };

  // ---------- kitchen (ind, x=-80): table, meatloaf ----------
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.5, wall: '#f3e1c0', floor: '#8a5a33' }).group.position.x = -80; light(IS, -80);
  desk(IS, -80, -0.6, 2.4, 1.3, 0.8, '#ffffff');
  const meat = new THREE.Group(); meat.add(at(cyl(0.4, 0.4, 0.04, '#f4f4f4'), 0, 0.02, 0)); meat.add(at(rbox(0.5, 0.22, 0.3, '#7a4a2a', 0.08), 0, 0.15, 0)); meat.add(at(rbox(0.46, 0.04, 0.26, '#b23a2f', 0.03), 0, 0.27, 0)); meat.position.set(-80, 0.86, -0.4); IS.add(meat);
  logoOn(IS, -77.0, 3.0, -4.85, 0.9); stool(IS, -80.6, -1.75);
  IS.add(at(rbox(2.6, 0.9, 0.7, '#b9793d', 0.04), -83.4, 0.45, -4.4)); IS.add(at(rbox(2.6, 0.06, 0.74, '#e8e4da', 0.02), -83.4, 0.93, -4.4));
  // classroom (ind, x=0)
  room(IS, { w: 14, d: 11, window: 'left', wall: '#e9e2cf', floor: '#9c6a3c' }); light(IS, 0);
  IS.add(at(rbox(6.0, 2.4, 0.12, '#2f5a45', 0.03), 0.5, 2.6, -5.3)); { const tb = sign('TEST TODAY', '#2f5a45', '#ffffff', 3.6, 0.8, 0.55); tb.position.set(0.5, 3.0, -5.22); IS.add(tb); }
  for (const [x, z] of [[-0.8, -0.4], [1.8, -0.4], [-0.8, 2.0], [1.8, 2.0]]) { desk(IS, x, z, 1.4, 0.8, 0.62); stool(IS, x, z + 0.75, 0.36, '#e76f51'); }
  logoOn(IS, 4.6, 3.6, -5.38, 1.0);
  // town hall meeting room (ind, x=40): podium, rows of seats
  room(IS, { w: 14, d: 12, wall: '#d9cbb0', floor: '#7a4a2a' }).group.position.x = 40; light(IS, 40, 0); light(IS, 40, 4);
  IS.add(at(rbox(1.4, 1.5, 0.9, '#7a3a2a', 0.05), 40, 0.75, -3.6)); IS.add(at(decal(logoTex(), 0.8, 0.8), 40, 0.9, -3.14));
  { const ms = sign('EMERGENCY MEETING', '#b23a2f', '#ffffff', 5.0, 0.8, 0.5); ms.position.set(40, 3.9, -5.88); IS.add(ms); }
  const SEATS = []; for (const z of [-0.4, 1.4, 3.2]) for (const x of [36.6, 38.8, 41.2, 43.4]) { stool(IS, x, z, 0.42, '#3a3d44'); SEATS.push([x, z]); }

  // ---------- farm (day, around x=-60): dirt, corn rows, hay bale, lake ----------
  const FX = -60, FZ = -22;
  DS.add(at(rbox(26, 0.06, 26, '#8a6a46', 0.01, { cast: false, rough: 0.95, coat: 0 }), FX, 0.03, FZ));
  const stalkM = new THREE.MeshStandardMaterial({ color: '#4a9e47', roughness: 0.8 }), cobM = new THREE.MeshStandardMaterial({ color: '#f2c14e', roughness: 0.6 });
  const GREEN = new THREE.Color('#4a9e47'), BROWN = new THREE.Color('#9c7a4a'), sg = new THREE.BoxGeometry(0.16, 2.2, 0.16), lg = new THREE.BoxGeometry(0.7, 0.07, 0.2), cg = new THREE.BoxGeometry(0.16, 0.4, 0.16);
  const CORN = []; for (let i = 0; i < 12; i++) for (let j = 0; j < 11; j++) { const x = FX - 10 + i * 1.8 + (j % 2) * 0.4, z = FZ - 10 + j * 1.9; if (Math.hypot(x - FX, z - FZ) < 3.7 || (z > FZ + 4 && Math.abs(x - FX) < 1.6)) continue;
    const s = new THREE.Group(); s.position.set(x, 0, z); const st = new THREE.Mesh(sg, stalkM); st.position.y = 1.1; st.castShadow = true; s.add(st);
    for (const [y, a] of [[0.9, 0.5], [1.4, -0.6], [1.9, 2.2]]) { const l = new THREE.Mesh(lg, stalkM); l.position.set(Math.cos(a) * 0.3, y, Math.sin(a) * 0.3); l.rotation.set(0, -a, -0.35); s.add(l); }
    const cb = new THREE.Mesh(cg, cobM); cb.position.set(0.12, 1.35, 0); s.add(cb); s.rotation.y = i * 1.7 + j; DS.add(s); CORN.push(s); }
  const cornState = (green, h = 1, droop = 0) => { stalkM.color.copy(BROWN).lerp(GREEN, green); cobM.color.set('#c9a046').lerp(new THREE.Color('#f2c14e'), green); CORN.forEach((s, k) => { s.scale.y = h; s.rotation.z = droop * (0.25 + 0.1 * Math.sin(k)); }); };
  const lake = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 0.08, 40), new THREE.MeshStandardMaterial({ color: '#3a86c8', roughness: 0.15, metalness: 0.1 })); lake.position.set(-42.5, 0.06, FZ); DS.add(lake);
  DS.add(at(rbox(11, 0.04, 11, '#9c845a', 0.5, { cast: false }), -42.5, 0.03, FZ));
  const bale = rbox(1.9, 1.15, 1.3, '#e0b84a', 0.15, { rough: 0.9, coat: 0 }); bale.position.set(FX, 0.575, FZ); DS.add(bale);
  const jobSign = new THREE.Group(); { jobSign.add(at(rbox(0.12, 2.4, 0.12, '#7a5232', 0.03), 0, 1.2, 0)); const s = sign('LIES: TUESDAYS 12:00', '#ffffff', '#b23a2f', 2.4, 0.7, 0.34); s.position.set(0, 2.1, 0.08); jobSign.add(s); jobSign.add(at(rbox(2.5, 0.8, 0.06, '#7a5232', 0.02), 0, 2.1, 0.01)); }
  jobSign.position.set(FX + 2.2, 0, FZ + 0.6); jobSign.rotation.y = -0.3; DS.add(jobSign);
  const barn = new THREE.Group(); barn.add(at(rbox(6, 4.5, 5, '#a9342c', 0.08), 0, 2.25, 0)); barn.add(at(rbox(2.2, 3, 0.1, '#f4f1ea', 0.04), 0, 1.5, 2.52)); barn.position.set(FX - 4, 0, FZ - 15); DS.add(barn); logoOn(DS, FX - 4, 3.6, FZ - 12.44, 1.3);
  const basket = new THREE.Group(); basket.add(at(rbox(0.7, 0.4, 0.5, '#b9793d', 0.05), 0, 0.2, 0)); for (let k = 0; k < 5; k++) basket.add(rot(at(rbox(0.14, 0.42, 0.14, '#f2c14e', 0.05), -0.2 + k * 0.1, 0.45, (k % 2) * 0.1 - 0.05), 0, 0, 1.4)); DS.add(basket);
  const puddles = [...Array(6)].map(() => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.02, 20), new THREE.MeshStandardMaterial({ color: '#7fb6e8', roughness: 0.1, metalness: 0.2 })); DS.add(p); return p; });

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#3a2618', hair2: '#5a3a22', style: 'blkMessy', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const dad = makeChar({ name: 'dad', skin: PAL.skins[1], hair: '#3a2618', style: 'blkBuzz', shirt: '#3a86ff', top: 'jacket', inner: '#ffffff', face: 'blkTired', stubble: true, pants: '#2b2b33' });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#7a3d1d', hair2: '#9a4d25', style: 'blkLong', shirt: '#e76f51', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const teach = makeChar({ name: 'teach', skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkBob', shirt: '#9b5de5', face: 'blkSmug', lash: true, glasses: true, pants: '#2b2b33' });
  const farmer = makeChar({ name: 'farmer', skin: PAL.skins[2], hair: '#d0d0d8', style: 'blkBuzz', shirt: '#c94f3a', top: 'jacket', inner: '#3a86ff', face: 'blkTired', moustache: true, pants: '#3557c9', hat: 'bucket', hatColor: '#e0b84a' });
  const mayor = makeChar({ name: 'mayor', skin: PAL.skins[4], hair: '#5a5a62', style: 'blkSwoop', shirt: '#2b3f7a', top: 'jacket', inner: '#ffffff', face: 'blkSharp', pants: '#1d2340' });
  const KIDS = [
    makeChar({ name: 'k1', height: 0.8, skin: PAL.skins[0], hair: '#c9a046', style: 'blkLong', shirt: '#ff8fb1', face: 'blkSmug', lash: true }),
    makeChar({ name: 'k2', height: 0.8, skin: PAL.skins[5], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#7bc043', face: 'blkWide', hat: 'cap', hatColor: '#3a86ff' }),
  ];
  const CROWD = [
    makeChar({ name: 'c1', skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSwoop', shirt: '#2a9d8f', face: 'blkWide' }),
    makeChar({ name: 'c2', skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#8a6a4a', top: 'jacket', inner: '#ffffff', face: 'blkSharp', moustache: true }),
    makeChar({ name: 'c3', skin: PAL.skins[2], hair: '#7a3d1d', style: 'blkBob', shirt: '#ffb703', face: 'blkSoft', lash: true, hat: 'bucket', hatColor: '#3a86ff' }),
  ];
  const ALL = [hero, dad, mom, teach, farmer, mayor, ...KIDS, ...CROWD];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.root.scale.setScalar(s); };
  let curStage = ind, curItems = [], sparks = [], counter = null, flashA = 0, bolts = [];
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, ly, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  // framing that keeps the cloud above the head in shot
  const cloudClose = (stg, c, t, a, b, d0 = 4.2, d1 = 3.6, side = 0.3) => close(stg, c, t, a, b, d0 + 0.6, d1 + 0.6, side, 0.25, 0.03, 0.05);
  const cloudOn = (rc, c, t, o = {}) => rc.set(headP(c).add(V(0, 0.75 * (c.height / 2.34) + 0.25, 0)), t, o);
  const items = (...cs) => { curItems = cs.map((c) => (c.char ? c : { name: c.name, char: c })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const sparkAt = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  const boltAt = (pos, t, t0, len = 2) => { if (t >= t0 && t < t0 + 0.35) { bolts.push([pos.clone(), len, t0]); flashA = Math.max(flashA, 1 - (t - t0) / 0.35); } };
  const popK = (t, t0, d = 0.35) => (t < t0 ? 0 : Math.max(0.001, backOut(clamp((t - t0) / d))));

  // 0. hook: Puddle on the sidewalk tells a lie, a cloud pops up and drizzles (loops with the last shot)
  const hook = (t, a, b, tl, back) => { place(hero, HX, 3, Math.PI + 0.25); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), talk: t < tl ? 0.8 : 0, ...exprAt(t, [[a, 'smug'], [tl + 0.3, 'surprised'], [tl + 0.9, 'embarrassed']]), ...mixPose(gesture('shrug', t, a + 0.2, Math.max(0.3, tl - a - 0.2))) });
    cloudOn(rainD[0], hero, t, { pop: popK(t, tl), rain: t > tl + 0.3 ? 1 : 0, dark: 0.15 }); sparkAt({ getWorldPosition: (v) => v.copy(headP(hero)).add(V(0, 0.8, 0)) }, t, tl);
    const p0 = V(HX - 1.2, 1.9, -0.6), p1 = V(HX - 1.0, 1.8, -0.1), l = V(HX, 1.75, 3); if (back) camLerp(day, t, a, b, p1, p0, l, l, 0.02); else camLerp(day, t, a, b, p0, p1, l, l, 0.02); items(hero); };
  shot(0, day, (t) => hook(t, 0, S1(0) + 0.3, BEATS.lie0, false));
  // 1. a small lie gets you a drizzle; a big lie gets you a storm (two neighbours)
  shot(S0(1), day, (t) => { const u = t - S0(1), ts = MID(1, 0.5);
    if (t < ts) { place(CROWD[0], HX, -6, Math.PI - 0.2); CROWD[0].pose({ t, idle: 2, blink: autoBlink(t, 2), ...exprAt(u, [[0, 'nervous']]), ...mixPose(gesture('shrug', t, S0(1), D(1) * 0.5)) }); cloudOn(rainD[1], CROWD[0], t, { pop: popK(t, BEATS.drizzle), rain: 0.4 });
      cloudClose(day, CROWD[0], t, S0(1), ts, 4.0, 3.6, 0.3); items(CROWD[0]); }
    else { place(CROWD[1], HX, -12, Math.PI + 0.2); CROWD[1].pose({ t, blink: autoBlink(t, 3), shake: 0.6, ...exprAt(t, [[ts, 'nervous'], [BEATS.storm + 0.1, 'terrified']]), ...mixPose(gesture('flinch', t, BEATS.storm, D(1))) }); const cp = headP(CROWD[1]).add(V(0, 1.1, 0));
      rainD[1].set(cp, t, { s: 1.6, pop: popK(t, BEATS.storm - 0.2), dark: 0.85, rain: 1, speed: 11, fall: 2.6 }); boltAt(cp, t, BEATS.storm, 1.4); boltAt(cp, t, BEATS.storm + 0.5, 1.4);
      cloudClose(day, CROWD[1], t, ts, S1(1) + 0.3, 5.2, 4.6, -0.3); items(CROWD[1]); } });
  // 2. so nobody lies here; carrying an umbrella is basically a confession
  shot(S0(2), day, (t) => { const u = t - S0(2), tu = MID(2, 0.5); place(CROWD[2], HX, -20, Math.PI); CROWD[2].pose({ t, gait: 0, blink: autoBlink(t, 4), ...exprAt(t, [[S0(2), 'neutral'], [tu + 0.2, 'embarrassed']]), arms: { R: [-1.4, -0.1], Rw: 1 } });
    { const hp = headP(CROWD[2]); umb.visible = true; umb.position.set(hp.x + 0.25, 1.0, hp.z - 0.3); umb.rotation.set(0, 0, 0.08); }
    KIDS.forEach((c, i) => { place(c, [0.6, 3.2][i], -16.6 + i * 0.4, Math.PI + [0.35, -0.35][i]); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 5), ...exprAt(t, [[S0(2), 'neutral'], [tu + 0.1 * i, 'suspicious']]), ...mixPose(gesture('point', t, tu + 0.15 * i, D(2))) }); });
    camLerp(day, t, S0(2), S1(2) + 0.3, V(HX + 0.3, 2.0, -11.2), V(HX + 0.2, 1.9, -12.4), V(HX, 1.5, -20), V(HX, 1.6, -20), 0.03); items(CROWD[2], ...KIDS); });
  // 3. dad told mom he loved her meatloaf: soaked for a week (indoor storm over dad)
  shot(S0(3), ind, (t) => { const u = t - S0(3), tm = BEATS.meat; place(dad, -80.6, -1.75, 0, 0); dad.pose({ t, sit: 1, blink: autoBlink(t, 3), talk: t < tm ? 0.7 : 0, ...exprAt(t, [[S0(3), 'smile'], [tm + 0.4, 'nervous'], [MID(3, 0.8), 'sad']]), ...mixPose(gesture('nodYes', t, S0(3) + 0.2, tm - S0(3) - 0.2)), arms: { R: [-1.2, 0.05], Rw: 1, L: [-1.1, -0.05], Lw: 1 } });
    place(mom, -78.2, -0.9, -Math.PI / 2 - 0.3); mom.pose({ t, idle: 4, blink: autoBlink(t, 6), ...exprAt(t, [[S0(3), 'happy'], [tm + 0.4, 'suspicious']]), arms: { L: [-1.3, 0.1], Lw: 1 } });
    const cp = headP(dad).add(V(0, 0.95, 0)); rainI[0].set(cp, t, { s: 1.35, pop: popK(t, tm), dark: 0.75, rain: t > tm + 0.2 ? 1 : 0, speed: 9 }); boltAt(cp, t, tm + 0.25, 1.0);
    camLerp(ind, t, S0(3), S1(3) + 0.3, V(-80.1, 2.3, 4.6), V(-80.2, 2.2, 3.8), V(-80.0, 1.7, -0.2), V(-80.1, 1.8, -0.1), 0.02); ind.focus(4.2, 0.0008); items(dad, mom); });
  // 4. my teacher said the test would be easy. Thunder.
  shot(S0(4), ind, (t) => { const u = t - S0(4), tt = BEATS.thunder; place(teach, 0.5, -3.8, 0); teach.pose({ t, idle: 2, blink: autoBlink(t, 5), talk: t < tt - 0.3 ? 0.8 : 0, ...exprAt(t, [[S0(4), 'smug'], [tt + 0.1, 'shock']]), ...mixPose(gesture('point', t, S0(4) + 0.1, D(4) * 0.5)) });
    const cp = headP(teach).add(V(0, 1.1, 0)); rainI[0].set(cp, t, { s: 1.6, pop: popK(t, tt - 0.25), dark: 0.9, rain: t > tt ? 1 : 0, speed: 11, fall: 2.6 }); boltAt(cp, t, tt, 1.3);
    camLerp(ind, t, S0(4), S1(4) + 0.3, V(0.9, 2.1, 1.8), V(0.8, 2.1, 0.8), V(0.5, 2.0, -3.8), V(0.5, 2.2, -3.8), 0.02); ind.focus(4.6, 0.0008); items(teach); });
  // 5. me? I'm a terrible liar (cloud!). I mean... a really good one (cloud gone)
  shot(S0(5), day, (t) => { const ta = BEATS.terrible, tg = BEATS.good; place(hero, HX, -1, Math.PI - 0.2); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), talk: 0.7, ...exprAt(t, [[S0(5), 'proud'], [ta + 0.3, 'embarrassed'], [tg, 'smug']]), ...mixPose(gesture('proud', t, S0(5), ta - S0(5)), gesture('shrug', t, ta + 0.4, 0.7)) });
    const gone = 1 - seg(t, tg, tg + 0.35); if (gone > 0.01) cloudOn(rainD[0], hero, t, { pop: popK(t, ta) * gone, rain: t > ta + 0.3 ? 0.6 : 0 }); sparkAt({ getWorldPosition: (v) => v.copy(headP(hero)).add(V(0, 0.8, 0)) }, t, tg);
    cloudClose(day, hero, t, S0(5), S1(5) + 0.3, 3.9, 3.3, 0.25); items(hero); });
  // 6. I lied about homework, I lied about brushing my teeth (classroom: empty hands; cloud drizzles)
  shot(S0(6), ind, (t) => { const u = t - S0(6); place(hero, 3.4, 0.8, -2.63, 0); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), talk: 0.7, ...exprAt(u, [[0, 'nervous'], [D(6) * 0.5, 'smug']]), ...mixPose(gesture('shrug', t, S0(6) + 0.1, D(6) * 0.45), gesture('stop', t, MID(6, 0.55), D(6) * 0.4)) });
    place(teach, 1.6, -2.4, 0.51); teach.pose({ t, idle: 2, blink: autoBlink(t, 5), ...exprAt(u, [[0, 'suspicious']]), arms: { L: [-0.3, -0.6], R: [-0.3, 0.6], Lw: 1, Rw: 1 } });
    cloudOn(rainI[1], hero, t, { rain: 0.7, dark: 0.2 }); cloudClose(ind, hero, t, S0(6), S1(6) + 0.3, 3.8, 3.3, 0.5); items(hero, teach); });
  // 7. I was wet every single day; my shoes squeaked everywhere (walking, puddle trail)
  shot(S0(7), day, (t) => { const u = t - S0(7), z = -4 + 1.5 * u; place(hero, HX, z, 0, 0.05); hero.pose({ t, dist: 1.5 * u, gait: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'sad']]) }); cloudOn(rainD[0], hero, t, { rain: 1, dark: 0.3 });
    puddles.forEach((p, k) => { const pz = z - 0.6 - k * 0.9; p.visible = pz > -4.2; p.position.set(HX + 0.1 * Math.sin(k * 2), 0.24, pz); p.scale.setScalar(0.7 + 0.1 * k); });
    camLerp(day, t, S0(7), S1(7) + 0.3, V(HX - 0.8, 1.2, z + 5.2), V(HX - 0.9, 1.3, z + 4.6), V(HX, 0.9, z), V(HX, 1.1, z), 0.03); items(hero); });
  // 8. kids called me Puddle; even my dog wouldn't sit next to me (bench)
  shot(S0(8), day, (t) => { const u = t - S0(8), td = MID(8, 0.45);
    if (t < td) { place(hero, HX, 4, Math.PI); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'sad'], [0.6, 'embarrassed']]) }); cloudOn(rainD[0], hero, t, { rain: 1, dark: 0.3 });
      KIDS.forEach((c, i) => { place(c, [0.8, 3.0][i], 0.6 + i * 0.5, [0.35, -0.35][i]); c.pose({ t, blink: autoBlink(t, i + 2), talk: 0.7, ...exprAt(u, [[0, 'smug'], [0.3 + 0.3 * i, 'laugh']]), ...mixPose(gesture('point', t, S0(8) + 0.15 + 0.3 * i, D(8))) }); });
      camLerp(day, t, S0(8), td, V(HX + 0.2, 1.8, -2.6), V(HX + 0.2, 1.7, -1.8), V(HX, 1.4, 3.6), V(HX, 1.5, 3.6), 0.03); items(hero, ...KIDS); }
    else { const k = seg(t, td + 0.2, td + 1.2); place(hero, HX + 0.45, 9.9, Math.PI * 1.5, 0.05); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[td, 'neutral'], [td + 0.8, 'sad']]) }); cloudOn(rainD[0], hero, t, { rain: 1, dark: 0.3 });
      dogAt(rex, HX - 0.7, lerp(8.6, 6.0, k), Math.PI, t, { wag: 0.2, walk: k > 0 && k < 1 ? 1 : 0, look: 0.5 * Math.sin(t * 2) });
      camLerp(day, t, td, S1(8) + 0.3, V(HX - 4.6, 1.6, 8.0), V(HX - 4.4, 1.5, 7.8), V(HX + 0.2, 1.0, 9.0), V(HX + 0.2, 1.0, 8.2), 0.03); items(hero); } });
  // 9. then one summer, it stopped raining: not one drop, for two whole months (sunny farm, day counter)
  shot(S0(9), day, (t) => { const u = t - S0(9); counter = ['NO RAIN: DAY', 1 + Math.floor(59 * clamp(u / D(9)))]; cornState(1 - 0.5 * clamp(u / D(9)), 1, 0.3 * clamp(u / D(9))); lake.scale.set(1, 1, 1);
    camLerp(day, t, S0(9), S1(9) + 0.3, V(FX + 6, 3.0, FZ + 16), V(FX + 4, 5.5, FZ + 15), V(FX, 2.5, FZ - 4), V(FX, 7.0, FZ - 8), 0.02); });
  // 10. the fields turned brown, the corn dried up, the lake shrank to a puddle
  shot(S0(10), day, (t) => { const u = t - S0(10), k = clamp(u / D(10)); counter = ['NO RAIN: DAY', 60]; cornState(0.5 - 0.5 * seg(t, S0(10), MID(10, 0.4)), 1 - 0.2 * k, 0.3 + 0.7 * seg(t, MID(10, 0.3), MID(10, 0.65)));
    const ls = lerp(1, 0.18, seg(t, MID(10, 0.62), S1(10))); lake.scale.set(ls, 1, ls);
    if (t < MID(10, 0.62)) camLerp(day, t, S0(10), MID(10, 0.62), V(FX + 3, 1.6, FZ + 9), V(FX + 2, 1.5, FZ + 7.5), V(FX - 2, 1.3, FZ), V(FX - 2, 1.0, FZ), 0.02);
    else camLerp(day, t, MID(10, 0.62), S1(10) + 0.3, V(-42.5, 9, FZ + 10), V(-42.5, 10, FZ + 8), V(-42.5, 0, FZ), V(-42.5, 0, FZ), 0.02); });
  // 11. Farmer Joe tried to cry, but even his tears dried up
  shot(S0(11), day, (t) => { const u = t - S0(11); cornState(0, 0.8, 1); place(farmer, FX + 1.2, FZ + 5.5, 0.2); farmer.pose({ t, idle: 3, blink: autoBlink(t, 3), ...exprAt(u, [[0, 'sad'], [D(11) * 0.25, 'crying'], [D(11) * 0.7, 'confused']]), ...mixPose(gesture('holdHead', t, S0(11) + 0.2, D(11) * 0.5)) });
    close(day, farmer, t, S0(11), S1(11) + 0.3, 3.2, 2.7, 0.25, 0.15, 0.03, -0.5); items(farmer); });
  // 12. the mayor called an emergency meeting; nobody had a single idea
  const seated = (t, u, e, turn = 0) => { [CROWD[0], CROWD[1], CROWD[2], farmer, KIDS[0]].forEach((c, i) => { const [x, z] = SEATS[[1, 2, 4, 6, 7][i]]; place(c, x, z, Math.PI - (Math.PI - 0.15 * (40 - x) / 3) * turn);
    c.pose({ t, sit: 1, idle: i + 2, blink: autoBlink(t, i + 2), ...exprAt(u, e(i)), ...(turn ? {} : mixPose(gesture(i % 2 ? 'shrug' : 'think', t, S0(12) + 0.4 + 0.25 * i, 1.4))) }); }); };
  shot(S0(12), ind, (t) => { const u = t - S0(12); place(mayor, 40, -4.3, 0); mayor.pose({ t, idle: 2, blink: autoBlink(t, 5), talk: u < D(12) * 0.5 ? 0.8 : 0, ...exprAt(u, [[0, 'worried'], [D(12) * 0.55, 'sad']]), ...mixPose(gesture('armsOut', t, S0(12) + 0.2, D(12) * 0.5), gesture('shrug', t, MID(12, 0.6), D(12) * 0.4)) });
    seated(t, u, (i) => [[0, 'worried'], [D(12) * 0.5 + 0.1 * i, 'confused']]);
    camLerp(ind, t, S0(12), S1(12) + 0.3, V(40.6, 2.4, 6.4), V(40.4, 2.3, 5.6), V(40, 1.5, -2.6), V(40, 1.6, -2.8), 0.02); ind.focus(7, 0.0004); items(mayor, CROWD[0], CROWD[1], CROWD[2], farmer, KIDS[0]); });
  // 13. then the whole town turned around, and looked at me (hero in the back row)
  shot(S0(13), ind, (t) => { const u = t - S0(13), k = seg(t, S0(13) + 0.3, MID(13, 0.7)); place(hero, 41.2, 4.9, Math.PI); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'neutral'], [D(13) * 0.6, 'nervous']]) });
    seated(t, u, (i) => [[0, 'sad'], [D(13) * 0.5, 'suspicious']], k); place(mayor, 40, -4.3, 0); mayor.pose({ t, idle: 2, blink: autoBlink(t, 5), ...exprAt(u, [[0, 'sad'], [D(13) * 0.6, 'suspicious']]), ...mixPose(gesture('point', t, MID(13, 0.6), D(13))) });
    camLerp(ind, t, S0(13), S1(13) + 0.3, V(40.4, 3.5, -1.8), V(40.7, 3.3, -1.2), V(41.0, 1.3, 4.9), V(41.1, 1.3, 4.9), 0.02); ind.focus(6, 0.0006); items(hero, CROWD[0], CROWD[1], CROWD[2], farmer, KIDS[0], mayor); });
  // 14. so I climbed onto a hay bale in the middle of the cornfield (crowd at the field edge)
  const edge = (t, u, e, g) => { [CROWD[0], CROWD[1], CROWD[2], farmer, mayor].forEach((c, i) => { place(c, FX - 5.0 + i * 2.5, FZ + 10.4 + (i % 2) * 0.8, Math.PI + 0.12 * (i - 2)); c.pose({ t, idle: i + 2, blink: autoBlink(t, i + 2), ...exprAt(u, e(i)), ...(g ? mixPose(g(i)) : {}) }); }); };
  shot(S0(14), day, (t) => { const u = t - S0(14), k = seg(t, S0(14) + 0.2, MID(14, 0.7)); cornState(0, 0.8, 1); place(hero, FX, FZ + lerp(1.4, 0, k), lerp(Math.PI, 0, seg(t, MID(14, 0.72), S1(14))), lerp(0, 1.15, seg(t, MID(14, 0.35), MID(14, 0.7)))); hero.pose({ t, dist: u * 1.2, gait: 1 - k, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'nervous'], [D(14) * 0.75, 'determined']]), ...mixPose(gesture('jump', t, MID(14, 0.35), 0.5)) });
    edge(t, u, () => [[0, 'worried']]);
    camLerp(day, t, S0(14), S1(14) + 0.3, V(FX + 3.0, 3.8, FZ + 16), V(FX + 2.0, 3.2, FZ + 14), V(FX, 1.4, FZ), V(FX, 1.9, FZ), 0.03); items({ name: 'hero', char: hero, air: true }, CROWD[0], CROWD[1], CROWD[2], farmer, mayor); });
  // hero standing on the bale (shots 15-17, 20)
  const onBale = (t, e, g, talk = 0.8) => { place(hero, FX, FZ, 0, 1.15); hero.pose({ t, blink: autoBlink(t, 1), talk, ...exprAt(t, e), ...(g ? mixPose(...g) : {}) }); };
  // 15. and I said it loud: I love broccoli (small cloud pops)
  shot(S0(15), day, (t) => { const tb = BEATS.brocc; cornState(0, 0.8, 1); onBale(t, [[S0(15), 'determined'], [tb - 0.3, 'smug']], [gesture('armsOut', t, tb - 0.4, 0.9)]); cloudOn(rainD[0], hero, t, { pop: popK(t, tb + 0.2), rain: 0, dark: 0.2 }); sparkAt({ getWorldPosition: (v) => v.copy(headP(hero)).add(V(0, 0.8, 0)) }, t, tb + 0.2);
    cloudClose(day, hero, t, S0(15), S1(15) + 0.3, 4.4, 3.8, 0.0); items({ name: 'hero', char: hero, air: true }); });
  // 16. a cloud appeared (big, over the field). then I said, I love doing homework (darker, bigger)
  const bigCloud = (t, s, dark, rain = 0, pop = 1) => farmCloud.set(V(FX, 9, FZ), t, { s, dark, rain, pop, fall: 9, speed: 14, dw: 0.13, dl: 0.35, spread: 1.6 });
  shot(S0(16), day, (t) => { const tc = BEATS.cloud, th = BEATS.homework; cornState(0, 0.8, 1); onBale(t, [[S0(16), 'surprised'], [MID(16, 0.45), 'determined'], [th + 0.2, 'smug']], [gesture('pointUp', t, S0(16) + 0.1, D(16) * 0.4)], t > MID(16, 0.45) ? 0.8 : 0);
    const s = lerp(3.5, 6.5, seg(t, th, th + 0.6)); bigCloud(t, s, lerp(0.2, 0.6, seg(t, th, th + 0.6)), 0, popK(t, tc, 0.5)); edge(t, t - S0(16), (i) => [[0, 'worried'], [0.3 + 0.1 * i, 'surprised']], (i) => gesture('pointUp', t, S0(16) + 0.4 + 0.15 * i, D(16)));
    camLerp(day, t, S0(16), S1(16) + 0.3, V(FX + 1.25, 3.6, FZ + 17), V(FX + 1.25, 3.5, FZ + 16), V(FX, 3.1, FZ), V(FX, 3.4, FZ), 0.03); items({ name: 'hero', char: hero, air: true }, CROWD[0], CROWD[1], CROWD[2], farmer, mayor); });
  // 17. lightning! then my biggest lie ever: cats are better than dogs (dog reacts)
  shot(S0(17), day, (t) => { const tl = BEATS.lightning, tc = BEATS.cats, td = MID(17, 0.45); cornState(0, 0.8, 1); bigCloud(t, lerp(6.5, 9, seg(t, tc, tc + 0.5)), lerp(0.6, 0.95, seg(t, tc, tc + 0.5)));
    boltAt(V(FX + 3, 8, FZ - 2), t, tl, 7); boltAt(V(FX - 4, 8, FZ - 4), t, tc + 0.1, 7); boltAt(V(FX + 1, 8, FZ - 6), t, tc + 0.5, 7);
    if (t < td) { onBale(t, [[S0(17), 'shock'], [tl + 0.6, 'determined']], [gesture('flinch', t, tl, 0.6)], 0); camLerp(day, t, S0(17), td, V(FX + 0.4, 3.0, FZ + 3.0), V(FX + 0.3, 2.9, FZ + 2.6), V(FX, 2.7, FZ), V(FX, 2.8, FZ), 0.04); items({ name: 'hero', char: hero, air: true }); }
    else { onBale(t, [[td, 'determined'], [tc, 'smug']], [gesture('armsOut', t, tc - 0.3, 1.0)]); dogAt(rex, FX + 1.2, FZ + 9.6, Math.PI + 0.3, t, { wag: 0, look: 0.2 }); edge(t, t - S0(17), (i) => [[0, 'surprised'], [tc - td + 0.1 * i, 'shock']]);
      camLerp(day, t, td, S1(17) + 0.3, V(FX + 2.4, 3.2, FZ + 16), V(FX + 2.0, 3.0, FZ + 15.2), V(FX + 0.6, 1.4, FZ + 2), V(FX + 0.4, 1.8, FZ), 0.03); items({ name: 'hero', char: hero, air: true }, CROWD[0], CROWD[1], CROWD[2], farmer, mayor); } });
  // 18. the sky opened up: it rained on the whole farm for three days (counter)
  shot(S0(18), day, (t) => { const u = t - S0(18); counter = ['RAIN: DAY', 1 + Math.floor(3 * clamp(u / D(18) * 0.999))]; cornState(seg(t, MID(18, 0.4), S1(18)) * 0.4, 0.8, 1 - 0.5 * seg(t, MID(18, 0.4), S1(18))); bigCloud(t, 9, 0.85, 1);
    boltAt(V(FX - 2, 8, FZ - 5), t, MID(18, 0.3), 7); camLerp(day, t, S0(18), S1(18) + 0.3, V(FX + 9, 3.0, FZ + 14), V(FX + 7, 2.4, FZ + 12), V(FX, 3, FZ - 2), V(FX, 2.2, FZ - 2), 0.03); });
  // 19. the corn grew back, the lake filled up, everybody danced in the rain
  shot(S0(19), day, (t) => { const u = t - S0(19), ta = MID(19, 0.35), tb2 = MID(19, 0.62); cornState(0.4 + 0.6 * seg(t, S0(19), ta), lerp(0.8, 1.1, seg(t, S0(19), ta)), 0.5 * (1 - seg(t, S0(19), ta))); bigCloud(t, 9, 0.6, 1);
    const ls = lerp(0.18, 1, seg(t, ta, tb2)); lake.scale.set(ls, 1, ls);
    if (t < ta) camLerp(day, t, S0(19), ta, V(FX + 3, 1.6, FZ + 9), V(FX + 2.5, 1.8, FZ + 8), V(FX - 2, 1.4, FZ), V(FX - 2, 1.8, FZ), 0.02);
    else if (t < tb2) camLerp(day, t, ta, tb2, V(-42.5, 9, FZ + 10), V(-42.5, 8, FZ + 9), V(-42.5, 0, FZ), V(-42.5, 0, FZ), 0.02);
    else { [CROWD[0], CROWD[1], CROWD[2], farmer, mayor].forEach((c, i) => { place(c, FX - 5.0 + i * 2.5, FZ + 10.4 + (i % 2) * 0.8, Math.PI + 0.12 * (i - 2)); c.pose({ t, blink: autoBlink(t, i + 2), ...exprAt(t, [[tb2, i % 2 ? 'laugh' : 'happy']]), ...mixPose(gesture(i % 2 ? 'cheer' : 'jump', t, tb2 + 0.1 * i, D(19))) }); });
      dogAt(rex, FX - 3.3, FZ + 9.6, Math.PI, t, { wag: 1.5 }); camLerp(day, t, tb2, S1(19) + 0.3, V(FX, 1.8, FZ + 3.0), V(FX, 1.9, FZ + 3.6), V(FX, 1.4, FZ + 10.6), V(FX, 1.5, FZ + 10.6), 0.03); items(CROWD[0], CROWD[1], CROWD[2], farmer, mayor); } });
  // 20. now I have a real job: every Tuesday at noon, I stand in that field and lie (sign)
  shot(S0(20), day, (t) => { const u = t - S0(20); cornState(1, 1.1, 0); onBale(t, [[S0(20), 'proud'], [D(20) * 0.6 + S0(20), 'smug']], [gesture('proud', t, S0(20), D(20) * 0.5), gesture('pointDown', t, MID(20, 0.55), D(20) * 0.4)], 0.7); cloudOn(rainD[0], hero, t, { rain: 0.5, dark: 0.3 });
    camLerp(day, t, S0(20), S1(20) + 0.3, V(FX + 3.6, 2.2, FZ + 6.4), V(FX + 3.0, 2.3, FZ + 5.6), V(FX + 1.2, 2.0, FZ + 0.2), V(FX + 1.0, 2.2, FZ + 0.2), 0.02); items({ name: 'hero', char: hero, air: true }); });
  // 21. Farmer Joe pays me in corn; and my dog still won't sit next to me
  shot(S0(21), day, (t) => { const u = t - S0(21), td = MID(21, 0.5); cornState(1, 1.1, 0);
    if (t < td) { place(hero, FX + 0.9, FZ + 2.4, -Math.PI / 2); hero.pose({ t, blink: autoBlink(t, 1), ...exprAt(u, [[0, 'happy']]), arms: { L: [-1.3, -0.15], R: [-1.3, 0.15] } }); cloudOn(rainD[0], hero, t, { rain: 0.5, dark: 0.3 });
      place(farmer, FX - 0.9, FZ + 2.4, Math.PI / 2); farmer.pose({ t, idle: 3, blink: autoBlink(t, 3), ...exprAt(u, [[0, 'happy']]), ...mixPose(gesture('nodYes', t, S0(21) + 0.3, 1.0)) });
      basket.visible = true; basket.position.set(FX, 0.75, FZ + 2.4); basket.rotation.y = 0;
      camLerp(day, t, S0(21), td, V(FX + 0.1, 1.9, FZ + 7.6), V(FX, 1.8, FZ + 7.0), V(FX, 1.3, FZ + 2.4), V(FX, 1.3, FZ + 2.4), 0.02); items(hero, farmer); }
    else { place(hero, HX + 0.45, 9.9, Math.PI * 1.5, 0.05); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[td, 'neutral'], [td + 0.7, 'sad']]) }); cloudOn(rainD[0], hero, t, { rain: 1, dark: 0.3 });
      dogAt(rex, HX - 0.7, 6.4, Math.PI, t, { wag: 0.2, sit: 1, look: 0.6 + 0.2 * Math.sin(t) }); camLerp(day, t, td, S1(21) + 0.3, V(HX - 4.4, 1.5, 7.8), V(HX - 4.6, 1.6, 8.0), V(HX + 0.2, 1.0, 8.2), V(HX + 0.2, 1.0, 9.0), 0.03); items(hero); } });
  // 22. so tell me... what lie would you tell to make it rain? (back to the opening: loops)
  shot(S0(22), day, (t) => hook(t, S0(22), DURATION, MID(22, 0.6), true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition ? o.getWorldPosition(new THREE.Vector3()) : o.clone(); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); }); [umb, rex, basket, ...puddles, ...rainD.map((r) => r.g), ...rainI.map((r) => r.g), farmCloud.g].forEach((o) => { o.visible = false; });
    lake.scale.set(1, 1, 1); cornState(1, 1, 0); curItems = []; sparks = []; counter = null; flashA = 0; bolts = []; };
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
      for (const [p, len, t0] of bolts) { const a = proj(p), b = proj(p.clone().add(V(0, -len, 0))); if (!a || !b) continue; const u = (t - t0) / 0.35; ctx.save(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#fff6b0'; ctx.shadowColor = '#ffe14a'; ctx.shadowBlur = W * 0.03; ctx.lineWidth = W * 0.012; ctx.lineJoin = 'miter';
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); for (let k = 1; k <= 5; k++) { const f = k / 5; ctx.lineTo(lerp(a[0], b[0], f) + (k < 5 ? (k % 2 ? 1 : -1) * W * 0.03 : 0), lerp(a[1], b[1], f)); } ctx.stroke(); ctx.restore(); }
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      if (counter) { const y = H * 0.12, txt = `${counter[0]} ${counter[1]}`; ctx.save(); ctx.font = `900 ${W * 0.06}px Nunito`; const w = ctx.measureText(txt).width + W * 0.1, h = W * 0.11; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); }
      if (flashA > 0) { ctx.fillStyle = `rgba(235,240,255,${0.55 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['lie', 'cloud', 'drizzle', 'storm', 'nobody', 'umbrella', 'confession', 'meatloaf', 'soaked', 'easy', 'thunder', 'terrible', 'good', 'homework', 'teeth', 'wet', 'squeaked', 'puddle', 'dog', 'stopped', 'months', 'brown', 'corn', 'lake', 'tears', 'emergency', 'idea', 'me', 'hay', 'broccoli', 'appeared', 'lightning', 'biggest', 'cats', 'sky', 'three', 'danced', 'job', 'tuesday', 'pays', 'rain'] });
      if (t > S1(22) - 0.2) drawLogo(ctx, W * 0.5, H * 0.22, W * 0.16 * backOut(clamp((t - S1(22) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
