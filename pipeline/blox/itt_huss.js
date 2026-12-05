// In This Town ep.26 "everybody parties every night... except me: every HUSS makes electricity" (our own take on the Huss Huss Huss meme).
// Complete one-part story. Roblox style kit v7 (template: itt_forget.js). Night town + basketball court at the end of the street.
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, mat, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './huss_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const hussIn = (i) => { const h = WORDS.filter((w) => /^huss/i.test(w.w) && w.s >= S0(i) - 0.05 && w.s < S1(i)).map((w) => w.s); return h.length ? h : [MID(i, 0.2), MID(i, 0.5), MID(i, 0.8)]; };
// moments shared with sound.py (same formulas there)
export const BEATS = { huss1: hussIn(1), huss4: hussIn(4)[0], laugh: MID(7, 0.2), midnight: MID(10, 0.55), splat: MID(12, 0.7), glow: MID(13, 0.7), easy: MID(16, 0.55), huss18: hussIn(18), lamp1: MID(19, 0.1), lamp10: MID(19, 0.4), all: MID(19, 0.75), cheer: MID(20, 0.4) };

export function build(gl, W, H, opt = {}) {
  const N = makeStage(gl, W, H, { ...opt, night: true, fov: 42, shadowBox: 24, dof: true, exposure: 1.85, hemi: 2.6, sunI: 3.6, env: 0.8 });
  const R = N.renderer;
  const BN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, night: true, fov: 40, shadowBox: 12, dof: true, exposure: 1.4, hemi: 1.6 });
  N.expo = 1.85; BN.expo = 1.4;
  const town = buildTown(N.scene, { clear: [-60, 45] });
  const NS = N.scene, BS = BN.scene;
  // town lights we can switch off for the blackout (kit materials are cached, so these are the very objects the baked town uses)
  const streetLamp = mat('#fff3c4', { emissive: '#ffe9a0', ei: 0.9 }), porch = mat('#fff3c4', { emissive: '#ffe9a0', ei: 0.8 });
  const winM = mat('#a9dcff', { rough: 0.2, coat: 0.6, emissive: '#6fc3ff', ei: 0.22 }); winM.emissive.set('#ffc46b');
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  const glowMat = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0, roughness: 0.4 });

  // ---------- the court (end of the street, z 53.5..66.5) ----------
  const C = V(-4, 0, 60);
  NS.add(at(rbox(10, 0.12, 14, '#2f6b4f', 0.02, { cast: false }), C.x, 0.04, C.z));
  NS.add(at(rbox(9, 0.13, 13, '#b5562e', 0.02, { cast: false }), C.x, 0.05, C.z));
  for (const [w, d, x, z] of [[9, 0.08, 0, -6.4], [9, 0.08, 0, 6.4], [0.08, 13, -4.4, 0], [0.08, 13, 4.4, 0], [9, 0.08, 0, 0], [3.4, 0.08, 0, -3.2], [0.08, 3.2, -1.7, -4.8], [0.08, 3.2, 1.7, -4.8]]) NS.add(at(rbox(w, 0.02, d, '#f4f1ea', 0.005, { cast: false }), C.x + x, 0.12, C.z + z));
  { const r = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.04, 6, 40), new THREE.MeshStandardMaterial({ color: '#f4f1ea' })); r.rotation.x = Math.PI / 2; r.position.set(C.x, 0.12, C.z); NS.add(r); }
  // hoop on the town side, board facing +z
  NS.add(at(cyl(0.12, 0.14, 3.6, '#2c3140'), C.x, 1.8, C.z - 7.2)); NS.add(at(rbox(0.15, 0.15, 0.9, '#2c3140', 0.03), C.x, 3.5, C.z - 6.8));
  NS.add(at(rbox(2.0, 1.3, 0.1, '#f4f4f4', 0.03), C.x, 3.9, C.z - 6.3)); NS.add(at(rbox(0.8, 0.55, 0.12, '#d62828', 0.02, { cast: false }), C.x, 3.8, C.z - 6.27));
  { const r = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 6, 24), new THREE.MeshStandardMaterial({ color: '#e8742a' })); r.rotation.x = Math.PI / 2; r.position.set(C.x, 3.3, C.z - 5.9); NS.add(r); }
  logoOn(NS, C.x + 0.0, 4.25, C.z - 6.23, 0.55);
  // court lamps (6): heads light up with every huss
  const CL = [], courtLight = new THREE.PointLight('#ffe9b0', 0, 40, 1.2); courtLight.position.set(C.x, 6, C.z); NS.add(courtLight);
  for (const [x, z] of [[-5.4, -5], [5.4, -5], [-5.4, 0], [5.4, 0], [-5.4, 5], [5.4, 5]]) {
    const s = Math.sign(x), m = glowMat('#ffe9a0');
    NS.add(at(cyl(0.08, 0.1, 5.4, '#2c3140'), C.x + x, 2.7, C.z + z)); NS.add(at(rbox(0.9, 0.1, 0.1, '#2c3140', 0.02), C.x + x - s * 0.4, 5.4, C.z + z));
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.18, 0.4), m); head.position.set(C.x + x - s * 0.8, 5.3, C.z + z); NS.add(head); CL.push(m);
  }
  // chain fence on the open sides + a bench
  for (const s of [-1, 1]) { { const f = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.2, 14), new THREE.MeshStandardMaterial({ color: '#9aa3b2', transparent: true, opacity: 0.22, roughness: 0.6 })); f.position.set(C.x + s * 5.0, 1.1, C.z); NS.add(f); } for (let k = -7; k <= 7; k += 2.33) NS.add(at(cyl(0.05, 0.05, 2.3, '#4a505c'), C.x + s * 5.0, 1.15, C.z + k)); }
  NS.add(at(rbox(2.6, 0.12, 0.7, '#b9793d', 0.03), C.x + 3.6, 0.65, C.z + 4.2)); for (const s of [-1, 1]) NS.add(at(rbox(0.12, 0.6, 0.6, '#2c3140', 0.02), C.x + 3.6 + s * 1.1, 0.3, C.z + 4.2));
  { const s = sign('HUSS COURT', '#0E1630', '#FFB547', 2.4, 0.5, 0.6); s.position.set(C.x - 4.93, 1.6, C.z + 2.5); s.rotation.y = Math.PI / 2; NS.add(s); }

  // ---------- the street party (Main Street, z -28..-44) ----------
  const PZ = -36, bulbM = glowMat('#ffd27a'), bulbM2 = glowMat('#ff7ab8');
  for (const z of [-30, -35, -40]) for (let k = 0; k <= 16; k++) { const x = -8 + k * 0.5, y = 4.4 - 0.5 * Math.sin(Math.PI * k / 16); const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), k % 2 ? bulbM : bulbM2); b.position.set(x, y, z); NS.add(b); }
  for (const z of [-30, -35, -40]) for (const x of [-8.3, 0.3]) NS.add(at(cyl(0.06, 0.06, 4.5, '#2c3140'), x, 2.25, z));
  { const b = sign('BIGGEST PARTY OF THE YEAR!', '#9b5de5', '#ffffff', 7.4, 0.9, 0.48); b.position.set(-4, 4.9, -43.4); NS.add(b); for (const x of [-7.8, -0.2]) NS.add(at(cyl(0.07, 0.07, 5.4, '#2c3140'), x, 2.7, -43.5)); }
  // DJ table + speakers, cake table, the generator
  NS.add(at(rbox(3, 1.1, 1, '#1d1d22', 0.04), -4, 0.55, -42.2)); for (const s of [-1, 1]) { NS.add(at(rbox(0.9, 1.8, 0.8, '#26262c', 0.06), -4 + s * 2.3, 0.9, -42.2)); const cone = at(cyl(0.3, 0.3, 0.05, '#55555f'), -4 + s * 2.3, 1.2, -41.78); cone.rotation.x = Math.PI / 2; NS.add(cone); }
  const djGlow = glowMat('#4FD6E8'); { const m = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.06), djGlow); m.position.set(-4, 0.9, -41.68); NS.add(m); }
  logoOn(NS, -4, 1.5, -41.66, 0.7);
  const CK = V(-1.6, 0, -37.5); NS.add(at(rbox(1.8, 0.12, 1.2, '#f4f1ea', 0.03), CK.x, 1.1, CK.z)); for (const s of [-1, 1]) NS.add(at(rbox(0.1, 1.05, 1.0, '#c9c2b4', 0.02), CK.x + s * 0.8, 0.53, CK.z));
  const cake = new THREE.Group(); cake.add(at(cyl(0.6, 0.62, 0.45, '#ffffff'), 0, 0.22, 0)); cake.add(at(cyl(0.45, 0.47, 0.4, '#ff8fb1'), 0, 0.65, 0)); cake.add(at(cyl(0.3, 0.32, 0.35, '#ffffff'), 0, 1.02, 0)); cake.position.set(CK.x, 1.16, CK.z); NS.add(cake);
  const GEN = V(-7.3, 0, -40.6); const gen = new THREE.Group(); gen.add(at(rbox(1.4, 1.0, 0.9, '#f2c14e', 0.08), 0, 0.5, 0)); gen.add(at(rbox(1.0, 0.5, 0.06, '#2c3140', 0.02), 0, 0.55, 0.46)); gen.add(at(cyl(0.08, 0.08, 0.6, '#55555f'), 0.5, 1.25, -0.2));
  { const s = sign('GENERATOR', '#2c3140', '#f2c14e', 0.95, 0.24, 0.6); s.position.set(0, 0.55, 0.5); gen.add(s); } const genLed = glowMat('#7bc043'); { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.05), genLed); m.position.set(-0.45, 0.85, 0.47); gen.add(m); } gen.position.copy(GEN); gen.rotation.y = 0.5; NS.add(gen);
  const smoke = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshStandardMaterial({ color: '#6a6f7a', transparent: true, opacity: 0.7, roughness: 1 })); NS.add(m); return m; });

  // ---------- bedroom at night (x=0) ----------
  room(BS, { w: 12, d: 10, window: 'back', winX: 2.5, night: true, wall: '#8fa3c4', floor: '#6a4a2f' });
  { const p = new THREE.PointLight('#8aa4ee', 10, 30, 1.4); p.position.set(0, 4.6, 1); BS.add(p); }
  const bedG = new THREE.Group(); bedG.position.set(-1.5, 0, -2.2); bedG.add(at(rbox(1.7, 0.5, 3.0, '#7a4a2a', 0.05), 0, 0.3, 0)); bedG.add(at(rbox(1.6, 0.25, 2.9, '#f4f1ea', 0.08), 0, 0.65, 0)); bedG.add(at(rbox(1.2, 0.22, 0.6, '#ffffff', 0.12), 0, 0.85, -1.1)); bedG.add(at(rbox(1.7, 1.1, 0.15, '#7a4a2a', 0.05), 0, 0.8, -1.55)); BS.add(bedG);
  const blanket = at(rbox(1.7, 0.16, 2.0, '#3a86ff', 0.06), -1.5, 1.34, -1.55); BS.add(blanket);
  logoOn(BS, -4.6, 2.9, -4.85, 1.0); BS.add(at(ball(0.25, '#e8742a'), 0.4, 0.25, -3.6));
  { const p = sign('TRAIN. HUSS. REPEAT.', '#0E1630', '#FFB547', 2.4, 0.45, 0.55); p.position.set(-1.5, 3.2, -4.86); BS.add(p); }
  // through the window: the town hussing (warm glow)
  BS.add(at(rbox(2.4, 0.5, 0.05, '#ffcf7a', 0.02, { emissive: '#ffcf7a', ei: 1.2, cast: false }), 2.5, 2.2, -5.0));

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[2], hair: '#1d1b1f', hair2: '#3a2618', style: 'blkSpikes', shirt: '#e76f51', sash: '#f4f1ea', badge: true, face: 'blk', pants: '#1d2340', shorts: true });
  const mayor = makeChar({ name: 'mayor', skin: PAL.skins[1], hair: '#5a3a22', style: 'blkSwoop', shirt: '#1d2340', top: 'jacket', inner: '#ffffff', face: 'blkSoft', moustache: true, pants: '#1d2340', sash: '#FFB547' });
  const baker = makeChar({ name: 'baker', skin: PAL.skins[3], hair: '#c9a046', style: 'blkBuzz', shirt: '#f4f4f4', face: 'blkSharp', pants: '#f4f4f4', hat: 'beanie', hatColor: '#f4f4f4' });
  const ADULTS = [
    makeChar({ name: 'a1', skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkLong', shirt: '#9b5de5', face: 'blkWide', lash: true, pants: '#3a3d44' }),
    makeChar({ name: 'a2', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#2a9d8f', face: 'blkTired', pants: '#26262c', hat: 'cap', hatColor: '#e63946' }),
    makeChar({ name: 'a3', skin: PAL.skins[2], hair: '#7a3d1d', hair2: '#9a4d25', style: 'blkBob', shirt: '#ffb703', face: 'blkSmug', lash: true, glasses: true, pants: '#3d5a80' }),
    makeChar({ name: 'a4', skin: PAL.skins[5], hair: '#2b1d14', style: 'blkSwoop', shirt: '#3a86ff', top: 'hoodie', face: 'blkSharp', pants: '#26262c' }),
  ];
  const KIDS = [
    makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[0], hair: '#d9a441', style: 'blkMessy', shirt: '#7bc043', face: 'blkSmug' }),
    makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[3], hair: '#1d1b1f', hair2: '#33241a', style: 'blkLong', shirt: '#ff8fb1', face: 'blkWide', lash: true }),
    makeChar({ name: 'k3', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', style: 'blkSwoop', shirt: '#4FD6E8', face: 'blkSharp', hat: 'capBack', hatColor: '#2b3f7a' }),
  ];
  const CROWD = [...ADULTS, ...KIDS, baker];
  const ALL = [hero, mayor, baker, ...ADULTS, ...KIDS];
  const balls = ALL.map(() => { const b = ball(0.24, '#e8742a', { rough: 0.6, coat: 0.2 }); NS.add(b); return b; });

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = N, curItems = [], sparks = [], label = null, flashA = 0, bubbles = [], puffs = [], lit = 6, black = 0, party = 1;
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
  const bubble = (c, txt, t, t0, t1 = 1e9) => { if (t >= t0 && t < t1) bubbles.push([c, txt, t0]); };
  const huffAt = (c, t, list) => { for (const h of list) if (t >= h && t < h + 0.9) puffs.push([c, h]); };
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  // dribbling: right arm pumps, the ball bounces in front of the right foot (f = bounces per second)
  const dribble = (c, t, f = 2.2, ph = 0, extra = {}) => {
    const u = (t * f + ph) % 1, b = Math.abs(Math.cos(Math.PI * u)), i = ALL.indexOf(c), bl = balls[i], sc = c.height / 2.34;
    bl.visible = true; bl.position.copy(c.root.localToWorld(V(-0.62 * sc, (0.26 + 0.95 * b) * sc, 0.55 * sc)));
    return { arms: { R: [-0.35 - 0.45 * b, -0.18] }, ...extra };
  };
  const hussTimes = (t0, t1, step = 0.6) => { const o = []; for (let x = t0; x < t1; x += step) o.push(x); return o; };

  // 0 + 23. hook: alone on the glowing court at night, dribbling, the party far behind (the last shot loops into this)
  const hook = (t, a, b, back) => { lit = 6; place(hero, C.x, C.z + 1.2, 0.15); P(hero, t, [[a, 'determined']], null, 1, dribble(hero, t)); huffAt(hero, t, hussTimes(a + 0.3, b, 0.75));
    const d0 = back ? 3.4 : 2.8, d1 = back ? 2.8 : 3.4; close(N, hero, t, a, b, d0, d1, 0.25, 0.15, 0.03, -0.45); N.focus(lerp(d0, d1, seg(t, a, b)), 0.001); items(hero); };
  shot(0, N, (t) => { hook(t, 0, S1(0) + 1.0, false); label = t > MID(0, 0.75) ? 'EXCEPT ME' : null; });
  // 1. huss. huss. huss. (extreme close-up, a breath puff and a lamp flash on every huss)
  shot(S0(1), N, (t) => { lit = 6; place(hero, C.x, C.z + 1.2, 0.15); const pulse = BEATS.huss1.some((h) => t > h && t < h + 0.25);
    P(hero, t, [[S0(1), 'determined']], null, 1, { ...dribble(hero, t, 2.6), talk: pulse ? 0.7 : 0 }); huffAt(hero, t, BEATS.huss1); BEATS.huss1.forEach((h) => sparkAt(pt(C.x - 4.6, 5.3, C.z + 0), t, h));
    close(N, hero, t, S0(1), S1(1) + 0.3, 2.0, 1.7, -0.35, 0.05, 0.05, -0.25); items(hero); });
  // 2. while they dance (street party), I train alone on the court
  const dancers = (t, k = 1) => { CROWD.forEach((c, i) => { const col = i % 4, row = Math.floor(i / 4); place(c, -6.6 + col * 1.75 + row * 0.6, PZ + 2.5 - row * 2.6, Math.PI * 0.0 + 0.3 * Math.sin(i), 0); P(c, t, [[0, ['happy', 'laugh', 'excited'][i % 3]]], gesture(['cheer', 'clap', 'armsOut', 'jump'][i % 4], t, 0, 999), i + 2, { hop: 0.12 * Math.abs(Math.sin(t * 5 + i)) * k }); }); };
  shot(S0(2), N, (t) => { const tc = MID(2, 0.5);
    if (t < tc) { dancers(t); camLerp(N, t, S0(2), tc, V(-3.4, 2.4, PZ + 10.5), V(-3.6, 2.1, PZ + 9), V(-4, 1.4, PZ + 1), V(-4, 1.4, PZ + 1), 0.03); N.focus(9, 0.0004); items(...CROWD); }
    else { lit = 6; place(hero, C.x + 1.2, C.z - 1.0, -0.5); P(hero, t, [[tc, 'determined']], null, 1, dribble(hero, t)); huffAt(hero, t, hussTimes(tc + 0.2, S1(2) + 0.3, 0.7)); camLerp(N, t, tc, S1(2) + 0.3, V(C.x + 0.5, 7.5, C.z + 9), V(C.x + 0.5, 6.5, C.z + 8), V(C.x + 0.6, 0.6, C.z - 1), V(C.x + 0.8, 0.8, C.z - 1), 0.02); N.focus(10, 0.0003); items(hero); } });
  // 3. dribbling, jumping, running laps, every night until midnight (three quick beats)
  shot(S0(3), N, (t) => { lit = 6; const a = S0(3), b1 = MID(3, 0.22), b2 = MID(3, 0.44);
    if (t < b1) { place(hero, C.x - 1.0, C.z + 0.5, 0.4); P(hero, t, [[a, 'determined']], null, 1, dribble(hero, t, 3.2)); close(N, hero, t, a, b1, 2.4, 2.0, -0.6, -0.6, 0.03, -0.9); }
    else if (t < b2) { place(hero, C.x - 1.0, C.z + 0.5, 0.2); P(hero, t, [[b1, 'determined']], gesture('jump', t, b1 + 0.05, b2 - b1), 1); camLerp(N, t, b1, b2, V(C.x - 0.8, 1.2, C.z + 5.2), V(C.x - 0.8, 1.0, C.z + 4.8), V(C.x - 1, 1.3, C.z + 0.5), V(C.x - 1, 1.6, C.z + 0.5), 0.02); }
    else { const u = t - b2, ang = u * 0.9, r = 3.6; place(hero, C.x + Math.sin(ang) * r, C.z + Math.cos(ang) * r, ang + Math.PI / 2); hero.pose({ t, run: 1, dist: u * 4.2, blink: autoBlink(t, 1), ...exprAt(t, [[b2, 'determined']]) }); huffAt(hero, t, hussTimes(b2, S1(3) + 0.3, 0.55));
      camLerp(N, t, b2, S1(3) + 0.3, V(C.x, 3.2, C.z + 10), V(C.x, 3.0, C.z + 9.5), V(C.x, 1, C.z), V(C.x, 1, C.z), 0.02); label = 'UNTIL MIDNIGHT'; }
    N.focus(5, 0.0005); items(hero); });
  // 4. here's the thing nobody knows: every huss makes electricity (puff -> spark -> lamp)
  shot(S0(4), N, (t) => { const th = BEATS.huss4; lit = 6; place(hero, C.x, C.z + 1.2, 0.15); P(hero, t, [[S0(4), 'smug'], [th, 'determined']], gesture('pointUp', t, th + 0.3, D(4) * 0.5), 1, { talk: t > S0(4) && t < th ? 0.5 : 0 }); huffAt(hero, t, [th]); sparkAt(pt(C.x + 4.6, 5.3, C.z), t, th + 0.35);
    label = t > th ? 'HUSS = POWER' : null; close(N, hero, t, S0(4), S1(4) + 0.3, 2.8, 2.3, 0.6, 0.1); items(hero); });
  // 5. every breath lights up one streetlamp (lamps come on one by one, low angle)
  shot(S0(5), N, (t) => { const k = seg(t, S0(5), S1(5) - 0.2); lit = Math.floor(k * 6.99); place(hero, C.x + 0.8, C.z - 2.0, Math.PI - 0.4); P(hero, t, [[S0(5), 'determined']], null, 1, dribble(hero, t, 2.4)); huffAt(hero, t, hussTimes(S0(5), S1(5), D(5) / 6));
    for (let n = 0; n < 6; n++) sparkAt({ getWorldPosition: (v) => { const s = n % 2 ? 1 : -1; return v.set(C.x + s * 4.6, 5.3, C.z - 5 + Math.floor(n / 2) * 5); } }, t, S0(5) + (n + 1) / 6.99 * (D(5) - 0.2));
    camLerp(N, t, S0(5), S1(5) + 0.3, V(C.x - 1.5, 0.5, C.z + 6.5), V(C.x - 1.0, 0.7, C.z + 5.5), V(C.x, 3.6, C.z - 2), V(C.x + 0.3, 3.2, C.z - 2), 0.02); N.focus(7, 0.0003); items(hero); });
  // 6. that's why my court is the brightest place in town (high wide: dark town, bright court)
  shot(S0(6), N, (t) => { lit = 6; place(hero, C.x, C.z, 0); P(hero, t, [[S0(6), 'proud']], null, 1, dribble(hero, t, 2.2)); camLerp(N, t, S0(6), S1(6) + 0.3, V(C.x + 9, 13, C.z + 14), V(C.x + 7, 11, C.z + 11), V(C.x, 0, C.z - 4), V(C.x, 0, C.z - 3), 0.02); N.focus(18, 0.0002); label = 'BRIGHTEST PLACE IN TOWN'; items(hero); });
  // 7. everybody laughs at me, they call me the huss kid (kids at the fence)
  shot(S0(7), N, (t) => { lit = 6; const tl = BEATS.laugh; KIDS.forEach((c, i) => { place(c, C.x + 3.9, C.z - 1.5 + i * 1.5, -Math.PI / 2 + 0.2 * (i - 1)); P(c, t, [[S0(7), 'smug'], [tl + 0.1 * i, 'laugh']], gesture(i === 1 ? 'point' : 'clap', t, tl + 0.15 * i, D(7)), i + 3); });
    bubble(KIDS[1], 'HUSS KID!', t, MID(7, 0.6)); place(hero, C.x + 1.6, C.z - 3.0, Math.PI / 2 - 0.2); P(hero, t, [[S0(7), 'neutral'], [MID(7, 0.5), 'embarrassed']], gesture('slump', t, MID(7, 0.4), D(7) * 0.6), 1);
    if (t < MID(7, 0.55)) camLerp(N, t, S0(7), MID(7, 0.55), V(C.x - 0.4, 1.5, C.z + 3.2), V(C.x - 0.1, 1.4, C.z + 2.7), V(C.x + 3.9, 1.1, C.z), V(C.x + 3.9, 1.1, C.z), 0.02); else close(N, hero, t, MID(7, 0.55), S1(7) + 0.3, 2.6, 2.2, -0.2, 0.1);
    N.focus(7, 0.0004); items(hero, ...KIDS); });
  // 8. then came the biggest party of the year (banner reveal)
  shot(S0(8), N, (t) => { dancers(t); label = 'BIGGEST PARTY'; camLerp(N, t, S0(8), S1(8) + 0.3, V(-4, 1.0, PZ + 14), V(-4, 3.2, PZ + 11), V(-4, 3.4, -43), V(-4, 3.0, -43), 0.02); N.focus(10, 0.0003); items(...CROWD); });
  // 9. the whole town on Main Street: music, lights, a giant cake (mayor proud by the cake)
  shot(S0(9), N, (t) => { place(baker, CK.x + 0.3, CK.z - 1.3, 0.2); P(baker, t, [[S0(9), 'happy']], gesture('clap', t, S0(9) + 0.3, D(9)), 6); place(mayor, CK.x - 1.4, CK.z + 1.4, 0.6); P(mayor, t, [[S0(9), 'proud']], gesture('armsOut', t, MID(9, 0.5), D(9) * 0.6), 5, { talk: 0.4 });
    sparkAt(pt(CK.x, 2.6, CK.z), t, MID(9, 0.8)); camLerp(N, t, S0(9), S1(9) + 0.3, V(CK.x + 1.5, 2.2, CK.z + 6.5), V(CK.x + 0.8, 2.0, CK.z + 5.0), V(CK.x - 0.6, 1.6, CK.z + 0.3), V(CK.x - 0.7, 1.6, CK.z + 0.4), 0.02); N.focus(5.5, 0.0006); items(mayor, baker); });
  // 10. and right at midnight, the generator died (sputter, smoke, the LED goes red)
  shot(S0(10), N, (t) => { const tm = BEATS.midnight; party = t < tm ? 1 : 0; black = seg(t, tm, tm + 0.35); label = t > tm - 0.6 ? 'MIDNIGHT' : null;
    smoke.forEach((s, k) => { const u = clamp((t - tm - k * 0.25) / 1.4); s.visible = t > tm; s.position.set(GEN.x + 0.3, 1.6 + u * 1.6, GEN.z - 0.1 + u * 0.2); s.scale.setScalar(0.5 + u * 1.4); s.material.opacity = 0.7 * (1 - u); });
    gen.position.x = GEN.x + (t > tm - 0.8 && t < tm ? 0.03 * Math.sin(t * 60) : 0); genLed.color.set(t > tm ? '#d62828' : '#7bc043'); genLed.emissive.set(t > tm ? '#d62828' : '#7bc043'); genLed.emissiveIntensity = 2;
    sparkAt(pt(GEN.x + 0.3, 1.5, GEN.z), t, tm); camLerp(N, t, S0(10), S1(10) + 0.3, V(GEN.x + 2.6, 1.4, GEN.z + 4.2), V(GEN.x + 2.2, 1.3, GEN.z + 3.4), V(GEN.x, 0.8, GEN.z), V(GEN.x, 0.9, GEN.z), 0.02); N.focus(4.5, 0.001); items({ name: 'gen', obj: gen }); });
  // 11. total blackout, the music stopped, nobody could see a thing (only the eyes)
  shot(S0(11), N, (t) => { party = 0; black = 1; CROWD.forEach((c, i) => { const col = i % 4, row = Math.floor(i / 4); place(c, -6.6 + col * 1.75 + row * 0.6, PZ + 2.5 - row * 2.6, 0.3 * Math.sin(i)); P(c, t, [[S0(11), 'shock'], [MID(11, 0.5), 'scared']], gesture(i % 2 ? 'lookAround' : 'panic', t, S0(11) + 0.1 * i, D(11)), i + 2); });
    camLerp(N, t, S0(11), S1(11) + 0.3, V(-4, 1.8, PZ + 8.5), V(-4, 1.7, PZ + 7.2), V(-4, 1.3, PZ + 1), V(-4, 1.3, PZ + 1), 0.04); N.focus(7, 0.0004); label = 'BLACKOUT'; items(...CROWD); });
  // 12. people screamed, somebody fell right into the cake
  shot(S0(12), N, (t) => { party = 0; black = 1; const ts = BEATS.splat, k = seg(t, ts - 0.5, ts);
    place(baker, CK.x - 0.2, lerp(CK.z + 1.6, CK.z + 1.0, k), Math.PI); baker.root.rotation.x = -0.9 * k; P(baker, t, [[S0(12), 'scared'], [ts - 0.4, 'terrified'], [ts + 0.2, 'shock']], gesture('panic', t, S0(12), D(12)), 6);
    cake.scale.set(1 + 0.4 * k, 1 - 0.55 * k, 1 + 0.4 * k); sparkAt(pt(CK.x, 1.6, CK.z), t, ts);
    [ADULTS[0], ADULTS[2]].forEach((c, i) => { place(c, CK.x + (i ? 1.7 : -1.9), CK.z + 2.4, (i ? -0.5 : 0.5)); P(c, t, [[S0(12), 'terrified']], gesture('panic', t, S0(12) + 0.2 * i, D(12)), i + 3, { talk: 0.9 }); });
    camLerp(N, t, S0(12), S1(12) + 0.3, V(CK.x + 1.2, 2.3, CK.z + 9.4), V(CK.x + 1.0, 2.1, CK.z + 8.4), V(CK.x, 1.2, CK.z + 1.2), V(CK.x, 1.2, CK.z + 1.0), 0.04); N.focus(6, 0.0005);
    items({ name: 'baker', char: baker, allowAll: true }, ADULTS[0], ADULTS[2]); });
  // 13. but one place in town was still glowing: my court (crowd turns, far glow at the end of the street)
  shot(S0(13), N, (t) => { party = 0; black = 1; lit = 6; const tg = BEATS.glow; CROWD.forEach((c, i) => { const col = i % 4, row = Math.floor(i / 4); place(c, -6.6 + col * 1.75 + row * 0.6, PZ + 2.5 - row * 2.6, lerp(Math.PI, 0, seg(t, S0(13) + 0.1 * i, S0(13) + 0.6 + 0.1 * i)) + Math.PI); P(c, t, [[S0(13), 'scared'], [tg, 'surprised']], gesture('point', t, tg + 0.1 * i, D(13)), i + 2); });
    camLerp(N, t, S0(13), S1(13) + 0.3, V(-4.6, 1.6, PZ - 6), V(-4.6, 1.8, PZ - 7), V(-4, 1.8, 40), V(-4, 2.2, 60), 0.02); N.focus(12, 0.0002); label = t > tg ? 'MY COURT' : null; items(...CROWD); });
  // 14. so the whole town followed the light, all the way to me
  shot(S0(14), N, (t) => { party = 0; black = 1; lit = 6; const u = t - S0(14), z0 = 30 + u * 2.6; CROWD.forEach((c, i) => { const col = i % 4, row = Math.floor(i / 4); place(c, -6.4 + col * 1.6 + row * 0.5, z0 - row * 2.4 - (col % 2) * 0.8, 0); c.pose({ t, dist: u * 2.6 + i, gait: 1, blink: autoBlink(t, i + 2), ...exprAt(t, [[S0(14), 'worried']]) }); });
    camLerp(N, t, S0(14), S1(14) + 0.3, V(-1.0, 5.5, 21), V(-1.0, 5.0, 23 + D(14) * 1.6), V(-4, 1, 48), V(-4, 1, 56), 0.02); N.focus(14, 0.0002); items(...CROWD); });
  // 15. the mayor asked me: how are you doing that?
  shot(S0(15), N, (t) => { lit = 6; black = 1; place(mayor, C.x - 0.4, C.z - 2.2, 0.2); mayor.pose({ t, blink: autoBlink(t, 5), talk: t > MID(15, 0.3) ? 0.8 : 0, ...exprAt(t, [[S0(15), 'confused'], [MID(15, 0.5), 'surprised']]), ...mixPose(gesture('shrug', t, MID(15, 0.4), D(15) * 0.6)) });
    close(N, mayor, t, S0(15), S1(15) + 0.3, 3.2, 2.6, 0.35, 0.1); items(mayor); });
  // 16. I said: it's easy, you just have to huss (smug close-up + one big huss)
  shot(S0(16), N, (t) => { lit = 6; black = 1; place(hero, C.x + 0.2, C.z + 0.8, Math.PI - 0.2); P(hero, t, [[S0(16), 'smug'], [BEATS.easy, 'proud']], gesture('shrug', t, S0(16) + 0.2, 0.9), 1, { talk: t > S0(16) && t < S1(16) ? 0.6 : 0 }); huffAt(hero, t, [S1(16) - 0.45]);
    close(N, hero, t, S0(16), S1(16) + 0.3, 2.6, 2.1, -0.4, 0.1); items(hero); });
  // 17. so I taught them: three hundred people, dribbling in the dark (rows of dribblers)
  const rows = (t, f = 2.2, e = 'determined') => { CROWD.forEach((c, i) => { const col = i % 3, row = Math.floor(i / 3); place(c, C.x - 2.4 + col * 2.4 + (row % 2) * 0.6, C.z - 4.4 - row * 2.2, 0); P(c, t, [[0, e]], null, i + 2, dribble(c, t, f, i * 0.0)); }); place(hero, C.x, C.z - 0.8, Math.PI); };
  shot(S0(17), N, (t) => { lit = 6; black = 1; rows(t, 1.6, 'nervous'); P(hero, t, [[S0(17), 'determined']], gesture('pointUp', t, S0(17) + 0.2, D(17) * 0.5), 1, dribble(hero, t, 1.6)); label = '300 PEOPLE';
    camLerp(N, t, S0(17), S1(17) + 0.3, V(C.x + 2.2, 2.6, C.z + 4.6), V(C.x + 1.4, 2.4, C.z + 3.8), V(C.x, 1.0, C.z - 4.5), V(C.x, 1.0, C.z - 5), 0.02); N.focus(6, 0.0004); items(hero, ...CROWD); });
  // 18. huss. huss. huss. (everyone in rhythm, a puff from every mouth on each huss)
  shot(S0(18), N, (t) => { lit = 6; black = 1; rows(t, 2.6); hero.root.visible = false; CROWD.forEach((c) => huffAt(c, t, BEATS.huss18)); BEATS.huss18.forEach((h, k) => sparkAt(pt(C.x + (k - 1) * 3, 5.0, C.z - 8), t, h));
    camLerp(N, t, S0(18), S1(18) + 0.3, V(C.x, 1.6, C.z + 1.8), V(C.x, 1.7, C.z + 0.8), V(C.x, 1.3, C.z - 7), V(C.x, 1.4, C.z - 7), 0.05); N.focus(6, 0.0004); items(...CROWD); });
  // 19. one lamp came back, then ten, then the whole town lit up (back to Main Street, lights return)
  shot(S0(19), N, (t) => { lit = 6; const t1 = BEATS.lamp1, t10 = BEATS.lamp10, ta = BEATS.all; black = 1 - (t > t1 ? 0.25 : 0) - (t > t10 ? 0.35 : 0) - (t > ta ? 0.4 : 0); party = t > ta ? 1 : 0; flashA = t > ta && t < ta + 0.3 ? 1 - (t - ta) / 0.3 : 0;
    [t1, t10, ta].forEach((x, k) => sparkAt(pt(0.75, 6.2, 20 - k * 20), t, x)); label = t > ta ? 'LIGHTS ON!' : t > t10 ? '10' : t > t1 ? '1' : null;
    camLerp(N, t, S0(19), S1(19) + 0.3, V(-2.5, 9, 52), V(-2.5, 12, 50), V(-4, 2, 0), V(-4, 1, -20), 0.02); N.focus(30, 0.0001); items(); });
  // 20. and the party started again, right there on my court (cheering crowd, cake, DJ glow)
  shot(S0(20), N, (t) => { lit = 6; black = 0; const tc = BEATS.cheer; CROWD.forEach((c, i) => { const ang = Math.PI / 2 + i / (CROWD.length - 1) * Math.PI; place(c, C.x + Math.sin(ang) * 3.4, C.z + 0.6 + Math.cos(ang) * 2.8, ang + Math.PI); P(c, t, [[S0(20), 'happy'], [tc + 0.05 * i, 'laugh']], gesture(i % 2 ? 'cheer' : 'jump', t, tc + 0.07 * i, D(20)), i + 2, { hop: 0.1 * Math.abs(Math.sin(t * 6 + i)) }); });
    place(hero, C.x, C.z + 1, 0.3); P(hero, t, [[S0(20), 'proud'], [tc, 'laugh']], gesture('cheer', t, tc, D(20)), 1); [0, 1, 2].forEach((k) => sparkAt(pt(C.x - 2 + 2 * k, 3.4, C.z), t, tc + 0.2 * k));
    camLerp(N, t, S0(20), S1(20) + 0.3, V(C.x + 2.0, 3.6, C.z + 9.5), V(C.x + 1.0, 3.0, C.z + 8.2), V(C.x, 1.0, C.z + 1), V(C.x, 1.2, C.z + 1), 0.03); N.focus(8, 0.0003); items(hero, ...CROWD); });
  // 21. now everybody trains every single night, everybody except me (joggers on the street; the hero walks the other way with his pillow, yawning)
  shot(S0(21), N, (t) => { lit = 6; black = 0; party = 0; const u = t - S0(21); [...ADULTS, mayor].forEach((c, i) => { place(c, -6.0 + (i % 3) * 2.2, 8 - u * 3.4 - i * 2.4, Math.PI); c.pose({ t, run: 1, dist: u * 3.4 + i, blink: autoBlink(t, i + 2), ...exprAt(t, [[0, 'determined']]) }); huffAt(c, t, hussTimes(S0(21) + 0.1 * i, S1(21) + 0.3, 0.6)); });
    place(hero, 1.6, -2 + u * 1.1, 0); hero.pose({ t, gait: 1, dist: u * 1.1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(21), 'sleepy']]), ...mixPose(gesture('yawnStretch', t, MID(21, 0.45), D(21) * 0.5)) }); label = t > MID(21, 0.55) ? 'EXCEPT ME' : null;
    camLerp(N, t, S0(21), S1(21) + 0.3, V(0.2, 1.7, 6.5 + u * 1.1), V(0.4, 1.6, 6.0 + u * 1.1), V(-1.5, 1.2, -6), V(-1.5, 1.2, -8), 0.02); N.focus(6, 0.0004); items(hero, ...ADULTS, mayor); });
  // 22. because for the first time in my life, I'm going to sleep (bed, Zzz, warm glow outside)
  shot(S0(22), BN, (t) => { place(hero, -1.5, -1.2, 0, 0.75 + hero.lieY); hero.pose({ t, lie: 1, blink: 1, ...exprAt(t, [[S0(22), 'asleep']]) }); bubble(hero, 'Zzz', t, MID(22, 0.5));
    camLerp(BN, t, S0(22), S1(22) + 0.3, V(1.4, 3.6, -1.2), V(1.0, 3.3, -1.8), V(-1.5, 1.0, -3.0), V(-1.5, 1.0, -3.1), 0.02); BN.focus(4, 0.0008); items(); });
  shot(S0(23), N, (t) => { hook(t, S0(23), DURATION, true); });
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); balls.forEach((b) => { b.visible = false; }); smoke.forEach((s) => { s.visible = false; });
    cake.scale.set(1, 1, 1); gen.position.copy(GEN); genLed.color.set('#7bc043'); genLed.emissive.set('#7bc043'); genLed.emissiveIntensity = 2;
    curItems = []; sparks = []; bubbles = []; puffs = []; label = null; flashA = 0; lit = 6; black = 0; party = 1; };
  const applyLights = (t) => {
    CL.forEach((m, k) => { m.emissiveIntensity = k < lit ? 2.6 : 0.03; }); courtLight.intensity = lit * 9;
    const on = 1 - black; streetLamp.emissiveIntensity = 0.9 * on; porch.emissiveIntensity = 0.8 * on; winM.emissiveIntensity = 0.6 * on;
    bulbM.emissiveIntensity = bulbM2.emissiveIntensity = party * (1.6 + 0.6 * Math.sin(t * 7)); djGlow.emissiveIntensity = party * 2.2;
    N.expo = 1.85 - 0.9 * black;
  };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      applyLights(t); R.toneMappingExposure = curStage.expo;
      if (curStage === N) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      // breath puffs: little white clouds from the mouth, drifting forward and up
      for (const [c, t0] of puffs) { const q = proj(c, -0.42 * (c.height / 2.34)); if (!q) continue; const u = clamp((t - t0) / 0.9), dist = c.root.position.distanceTo(curStage.camera.position), s = W * 0.9 / Math.max(1.5, dist);
        ctx.save(); ctx.globalAlpha = 0.75 * (1 - u); ctx.fillStyle = '#eef4ff'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(q[0] + (k - 1) * s * 0.06 + u * s * 0.12, q[1] - u * s * 0.18 - k * s * 0.03, s * (0.05 + 0.06 * u) * (1 - 0.2 * k), 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [c, txt, t0] of bubbles) { const q = proj(c, 0.75); if (!q) continue; const s = backOut(clamp((t - t0) / 0.3)); if (s <= 0.01) continue; ctx.save(); ctx.translate(q[0], Math.max(H * 0.2, Math.min(q[1], H * 0.5))); ctx.scale(s, s); ctx.font = `900 ${W * 0.05}px Nunito`;
        const w = ctx.measureText(txt).width + W * 0.07, h = W * 0.1; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, h / 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(-w * 0.15, h * 0.15, W * 0.014, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#0E1630'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, -h / 2 + h * 0.04); ctx.restore(); }
      const pill = (txt) => { const y = H * 0.12; ctx.save(); ctx.font = `900 ${W * 0.065}px Nunito`; const w = ctx.measureText(txt).width + W * 0.1, h = W * 0.12; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${0.8 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['huss', 'huss.', 'except', 'alone', 'court', 'midnight', 'electricity', 'streetlamp', 'brightest', 'laughs', 'biggest', 'cake', 'generator', 'died', 'blackout', 'screamed', 'glowing', 'light', 'easy', 'three', 'hundred', 'dark', 'lamp', 'ten', 'lit', 'party', 'trains', 'sleep'] });
      if (t > S1(23) - 0.2) drawLogo(ctx, W * 0.5, H * 0.22, W * 0.16 * backOut(clamp((t - S1(23) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems.filter((x) => !x.allowAll), { camera: curStage.camera, capY: 0.62 }),
  };
}
