// In This Town ep.26b "everybody HUSSES... except me" (the Huss Huss Huss meme FLIPPED: the whole town trains, the hero throws the first party, the real huss sound becomes the DJ beat).
// Complete one-part story. Roblox style kit v7 (template: itt_forget.js). Night town + basketball court at the end of the street.
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, mat, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR, HT } from './flip_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const hussIn = (i) => { const h = WORDS.filter((w) => /^huss/i.test(w.w) && w.s >= S0(i) - 0.05 && w.s < S1(i)).map((w) => w.s); return h.length ? h : [MID(i, 0.2), MID(i, 0.5), MID(i, 0.8)]; };
// moments shared with sound.py (same formulas there)
const HH = (k) => [HT[k][0] + 0.04, HT[k][0] + 0.38, HT[k][0] + 0.72];
export const BEATS = { ht: HT };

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


  const dancers = (t, k = 1) => { CROWD.forEach((c, i) => { const col = i % 4, row = Math.floor(i / 4); place(c, -6.6 + col * 1.75 + row * 0.6, PZ + 2.5 - row * 2.6, Math.PI * 0.0 + 0.3 * Math.sin(i), 0); P(c, t, [[0, ['happy', 'laugh', 'excited'][i % 3]]], gesture(['cheer', 'clap', 'armsOut', 'jump'][i % 4], t, 0, 999), i + 2, { hop: 0.12 * Math.abs(Math.sin(t * 5 + i)) * k }); }); };
  const rows = (t, f = 2.2, e = 'determined') => { CROWD.forEach((c, i) => { const col = i % 3, row = Math.floor(i / 3); place(c, C.x - 2.4 + col * 2.4 + (row % 2) * 0.6, C.z - 4.4 - row * 2.2, 0); P(c, t, [[0, e]], null, i + 2, dribble(c, t, f, i * 0.0)); }); place(hero, C.x, C.z - 0.8, Math.PI); };
  const crowdHuss = (t, k) => { CROWD.forEach((c) => huffAt(c, t, HH(k))); };
  // 0. everybody trains every single night (rows dribbling on the court), everybody except me (bored at the side)
  const L0 = (t, a, b) => { lit = 6; rows(t, 2.2); CROWD.forEach((c) => huffAt(c, t, hussTimes(a + 0.2, b, 0.75)));
    place(hero, C.x + 3.4, C.z + 1.6, -0.5); P(hero, t, [[a, 'neutral'], [MID(0, 0.7), 'sad']], gesture('slump', t, MID(0, 0.7), D(0)), 1);
    camLerp(N, t, a, b, V(C.x + 5.2, 1.9, C.z + 6.2), V(C.x + 4.6, 1.8, C.z + 5.4), V(C.x + 1.2, 1.1, C.z - 2.5), V(C.x + 1.5, 1.1, C.z - 2), 0.02); N.focus(5, 0.0005);
    label = t > MID(0, 0.72) ? 'EXCEPT ME' : null; items(hero, ...CROWD); };
  shot(0, N, (t) => L0(t, 0, S1(0)));
  // H1. HUSS HUSS HUSS (the real sound): close on the rows, a puff from every mouth
  shot(HT[0][0], N, (t) => { lit = 6; rows(t, 2.6); hero.root.visible = false; crowdHuss(t, 0); HH(0).forEach((h, k) => sparkAt(pt(C.x + (k - 1) * 3, 5.0, C.z - 8), t, h));
    camLerp(N, t, HT[0][0], HT[0][1], V(C.x, 1.6, C.z + 1.8), V(C.x, 1.7, C.z + 0.8), V(C.x, 1.3, C.z - 7), V(C.x, 1.4, C.z - 7), 0.05); N.focus(6, 0.0004); items(...CROWD); });
  // 1. running, jumping, dribbling (joggers on the street) ... even the mayor jogs at midnight
  shot(S0(1), N, (t) => { lit = 6; const u = t - S0(1), tm = MID(1, 0.5);
    if (t < tm) { ADULTS.forEach((c, i) => { place(c, -6.0 + (i % 3) * 2.2, 8 - u * 3.4 - i * 2.4, Math.PI); c.pose({ t, run: 1, dist: u * 3.4 + i, blink: autoBlink(t, i + 2), ...exprAt(t, [[0, 'determined']]) }); huffAt(c, t, hussTimes(S0(1) + 0.1 * i, tm, 0.6)); });
      shoot(N, V(-3.4, 1.7, -7.5 - u * 3.4), V(-4.2, 1.2, 4 - u * 3.4), t, 0.03); items(...ADULTS); }
    else { const v = t - tm; place(mayor, -2.6, 4 - v * 3.2, Math.PI); mayor.pose({ t, run: 1, dist: v * 3.2, blink: autoBlink(t, 5), ...exprAt(t, [[tm, 'determined']]) }); huffAt(mayor, t, hussTimes(tm, S1(1) + 0.3, 0.55));
      shoot(N, V(-1.4, 1.9, 4 - v * 3.2 - 3.4), V(-2.6, 1.5, 4 - v * 3.2), t, 0.03); label = 'EVEN THE MAYOR'; items(mayor); }
    N.focus(4, 0.0006); });
  // 2. nobody in this town has ever been to a party (sad close-up at the fence, the rows behind)
  shot(S0(2), N, (t) => { lit = 6; rows(t, 2.2); place(hero, C.x + 3.4, C.z + 1.6, -0.3); P(hero, t, [[S0(2), 'sad']], null, 1, { talk: 0 });
    close(N, hero, t, S0(2), S1(2) + 0.3, 2.8, 2.3, 0.3, 0.1); label = t > MID(2, 0.55) ? 'NOT ONE. EVER.' : null; items(hero); });
  // 3. but me? I just want to dance (alone in the bedroom, dancing)
  shot(S0(3), BN, (t) => { place(hero, 0.8, -0.4, 0.2); P(hero, t, [[S0(3), 'happy'], [MID(3, 0.4), 'laugh']], gesture(t < MID(3, 0.5) ? 'armsOut' : 'cheer', t, S0(3) + 0.1, D(3) + 0.4), 1, { hop: 0.18 * Math.abs(Math.sin(t * 6)) });
    camLerp(BN, t, S0(3), S1(3) + 0.3, V(2.2, 1.9, 3.4), V(1.8, 1.7, 2.8), V(0.8, 1.1, -0.4), V(0.8, 1.1, -0.4), 0.02); BN.focus(3.5, 0.0008); items(hero); });
  // 4. so I planned the first party in the history of this town (banner reveal, the hero under it)
  shot(S0(4), N, (t) => { party = 1; place(hero, -4, -41.0, 0); P(hero, t, [[S0(4), 'proud']], gesture('armsOut', t, MID(4, 0.4), D(4)), 1);
    camLerp(N, t, S0(4), S1(4) + 0.3, V(-4, 1.0, PZ + 14), V(-4, 3.2, PZ + 11), V(-4, 3.4, -43), V(-4, 3.0, -43), 0.02); N.focus(10, 0.0003); label = 'FIRST PARTY EVER'; items(hero); });
  // 5. lights, music and a giant cake, right on Main Street
  shot(S0(5), N, (t) => { party = 1; place(hero, CK.x - 1.4, CK.z + 1.4, 0.6); P(hero, t, [[S0(5), 'excited']], gesture('armsOut', t, MID(5, 0.5), D(5) * 0.6), 1);
    sparkAt(pt(CK.x, 2.6, CK.z), t, MID(5, 0.8)); camLerp(N, t, S0(5), S1(5) + 0.3, V(CK.x + 1.5, 2.2, CK.z + 6.5), V(CK.x + 0.8, 2.0, CK.z + 5.0), V(CK.x - 0.6, 1.6, CK.z + 0.3), V(CK.x - 0.7, 1.6, CK.z + 0.4), 0.02); N.focus(5.5, 0.0006); items(hero); });
  // 6. I even printed three hundred invitations
  shot(S0(6), N, (t) => { party = 1; place(hero, CK.x - 1.4, CK.z + 1.4, 0.6); P(hero, t, [[S0(6), 'proud']], gesture('pointUp', t, S0(6) + 0.2, D(6)), 1, { talk: 0 });
    close(N, hero, t, S0(6), S1(6) + 0.3, 2.6, 2.2, 0.4, 0.1); label = '300 INVITATIONS'; items(hero); });
  // 7. and on the big night... nobody came (wide empty party, one tiny hero)
  shot(S0(7), N, (t) => { party = 1; place(hero, -4, PZ + 1, 0); P(hero, t, [[S0(7), 'happy'], [MID(7, 0.6), 'sad']], gesture('lookAround', t, S0(7) + 0.2, D(7)), 1);
    camLerp(N, t, S0(7), S1(7) + 0.3, V(-4, 5.5, PZ + 15), V(-4, 6.5, PZ + 17), V(-4, 0.8, PZ), V(-4, 0.6, PZ), 0.02); N.focus(14, 0.0002); label = t > MID(7, 0.6) ? 'NOBODY CAME' : null; items(hero); });
  // 8. not a single person: just me, the DJ, and the cake
  shot(S0(8), N, (t) => { party = 1; place(baker, -4, -42.9, 0); P(baker, t, [[S0(8), 'embarrassed']], gesture('shrug', t, MID(8, 0.55), 1.0), 6);
    place(hero, CK.x - 0.9, CK.z + 1.1, -0.3); P(hero, t, [[S0(8), 'sad']], gesture('slump', t, S0(8) + 0.1, D(8)), 1);
    camLerp(N, t, S0(8), S1(8) + 0.3, V(CK.x + 0.6, 1.7, CK.z + 5.2), V(CK.x + 0.4, 1.6, CK.z + 4.4), V(CK.x - 1.6, 1.2, CK.z - 1.5), V(CK.x - 1.6, 1.2, CK.z - 1.8), 0.02); N.focus(4.5, 0.0006); items(hero, baker); });
  // 9. from the end of the street, I could still hear them (looking down the street at the bright court)
  shot(S0(9), N, (t) => { party = 1; lit = 6; place(hero, -3.0, PZ + 3.0, 0); P(hero, t, [[S0(9), 'surprised']], null, 1);
    camLerp(N, t, S0(9), S1(9) + 0.3, V(-4.6, 1.6, PZ - 6), V(-4.6, 1.8, PZ - 7), V(-4, 1.8, 40), V(-4, 2.2, 60), 0.02); N.focus(12, 0.0002); items(hero); });
  // H2. the far court, the whole town hussing (high wide)
  shot(HT[1][0], N, (t) => { lit = 6; rows(t, 2.6); place(hero, C.x, C.z - 0.8, Math.PI); hero.root.visible = false; crowdHuss(t, 1);
    camLerp(N, t, HT[1][0], HT[1][1], V(C.x + 9, 13, C.z + 14), V(C.x + 7, 11, C.z + 11), V(C.x, 0, C.z - 4), V(C.x, 0, C.z - 3), 0.02); N.focus(18, 0.0002); label = 'HUSS HUSS HUSS'; items(...CROWD); });
  // 10. so I ran over and recorded the whole town (phone up at the fence)
  shot(S0(10), N, (t) => { lit = 6; rows(t, 2.4); CROWD.forEach((c) => huffAt(c, t, hussTimes(S0(10), S1(10), 0.6))); place(hero, C.x + 3.4, C.z + 1.6, -0.6);
    P(hero, t, [[S0(10), 'excited']], gesture('pointUp', t, S0(10) + 0.2, D(10) + 0.3), 1); close(N, hero, t, S0(10), S1(10) + 0.3, 2.8, 2.4, 0.5, 0.1); label = t > MID(10, 0.5) ? 'REC ●' : null; items(hero); });
  // 11. I gave it to the DJ: make it a beat (DJ table)
  const djShot = (t, a, b, drop = false) => { party = 1; place(baker, -4, -42.9, 0); place(hero, -1.5, -41.4, -1.0);
    P(baker, t, [[a, drop ? 'excited' : 'surprised'], [MID(11, 0.7), 'excited']], gesture(drop ? 'cheer' : 'clap', t, a + 0.3, b - a), 6, { hop: drop ? 0.15 * Math.abs(Math.sin(t * 7)) : 0 });
    P(hero, t, [[a, drop ? 'laugh' : 'determined']], gesture(drop ? 'armsOut' : 'point', t, a + 0.1, b - a), 1, { hop: drop ? 0.15 * Math.abs(Math.sin(t * 7 + 1)) : 0 });
    camLerp(N, t, a, b, V(-1.6, 3.1, -35.2), V(-1.9, 2.9, -35.9), V(-3.4, 1.4, -42.4), V(-3.4, 1.5, -42.5), drop ? 0.06 : 0.02); N.focus(5, 0.0006); items(hero, baker); };
  shot(S0(11), N, (t) => djShot(t, S0(11), S1(11) + 0.3));
  // H3. the drop: the real huss sound becomes the beat (lights flash on every beat)
  shot(HT[2][0], N, (t) => { djShot(t, HT[2][0], HT[2][1], true); const u = (t - HT[2][0]) % 1.2; flashA = u < 0.18 ? 0.6 * (1 - u / 0.18) : 0; label = 'HUSS REMIX';
    [0, 1.2, 2.4].forEach((k) => sparkAt(pt(-4, 2.2, -41.6), t, HT[2][0] + k)); });
  // 12. out on the court, three hundred heads turned
  shot(S0(12), N, (t) => { lit = 6; rows(t, 1.2, 'surprised'); hero.root.visible = false; CROWD.forEach((c, i) => { const yaw = lerp(0, 0.6 * (i % 2 ? 1 : -1), seg(t, S0(12) + 0.08 * i, S0(12) + 0.5 + 0.08 * i)); c.root.rotation.y = yaw; P(c, t, [[S0(12), 'surprised']], gesture('lookAround', t, S0(12) + 0.1 * i, D(12)), i + 2); });
    camLerp(N, t, S0(12), S1(12) + 0.3, V(C.x + 1.0, 1.8, C.z + 1.6), V(C.x + 0.6, 1.7, C.z + 0.6), V(C.x, 1.3, C.z - 6), V(C.x, 1.3, C.z - 6), 0.02); N.focus(6, 0.0004); label = '300 HEADS'; items(...CROWD); });
  // 13. one foot started tapping, then ten, then the whole town
  shot(S0(13), N, (t) => { lit = 6; rows(t, 1.0, 'happy'); hero.root.visible = false; CROWD.forEach((c, i) => { const on = t > S0(13) + (i === 0 ? 0 : i < 4 ? D(13) * 0.35 : D(13) * 0.7); P(c, t, [[S0(13), 'happy'], [MID(13, 0.7), 'laugh']], on ? gesture(i % 2 ? 'cheer' : 'clap', t, S0(13), D(13) + 0.5) : null, i + 2, { hop: on ? 0.14 * Math.abs(Math.sin(t * 6 + i)) : 0 }); });
    camLerp(N, t, S0(13), S1(13) + 0.3, V(C.x + 2.2, 2.6, C.z + 4.6), V(C.x + 1.4, 3.4, C.z + 5.8), V(C.x, 1.0, C.z - 4.5), V(C.x, 1.0, C.z - 5), 0.02); N.focus(7, 0.0004); label = t > MID(13, 0.7) ? 'THE WHOLE TOWN' : t > MID(13, 0.35) ? '10' : '1'; items(...CROWD); });
  // 14. they danced all the way down Main Street, right to my party
  shot(S0(14), N, (t) => { lit = 6; party = 1; const u = t - S0(14), z0 = 30 - u * 2.6; CROWD.forEach((c, i) => { const col = i % 4, row = Math.floor(i / 4); place(c, -6.4 + col * 1.6 + row * 0.5, z0 + row * 2.4 + (col % 2) * 0.8, Math.PI); c.pose({ t, dist: u * 2.6 + i, gait: 1, hop: 0.12 * Math.abs(Math.sin(t * 6 + i)), blink: autoBlink(t, i + 2), ...exprAt(t, [[S0(14), 'laugh']]) }); });
    camLerp(N, t, S0(14), S1(14) + 0.3, V(-1.0, 4.5, z0 - 9), V(-1.0, 4.2, z0 - 9 - D(14) * 0.4), V(-4, 1, z0 + 2), V(-4, 1, z0), 0.02); N.focus(10, 0.0002); items(...CROWD); });
  // 15. now everybody parties every single night... everybody except me (the hero walks off with his ball)
  shot(S0(15), N, (t) => { party = 1; const tc = MID(15, 0.55);
    if (t < tc) { dancers(t); place(hero, -1.8, PZ + 3.5, 0.4); P(hero, t, [[S0(15), 'laugh']], gesture('cheer', t, S0(15), D(15)), 1, { hop: 0.12 * Math.abs(Math.sin(t * 6)) });
      camLerp(N, t, S0(15), tc, V(-3.4, 2.4, PZ + 10.5), V(-3.6, 2.1, PZ + 9), V(-4, 1.4, PZ + 1), V(-4, 1.4, PZ + 1), 0.03); N.focus(9, 0.0004); items(hero, ...CROWD); }
    else { const u = t - tc; place(hero, 1.6, -2 + u * 1.3, 0); hero.pose({ t, gait: 1, dist: u * 1.3, blink: autoBlink(t, 1), ...exprAt(t, [[tc, 'smug']]) }); const bl = balls[0]; bl.visible = true; bl.position.copy(hero.root.localToWorld(V(-0.4, 0.9, 0.3)));
      camLerp(N, t, tc, S1(15) + 0.3, V(1.6, 1.4, 4.5 + u * 1.3), V(1.6, 1.5, 4.0 + u * 1.3), V(1.6, 0.9, -2 + u * 1.3), V(1.6, 0.9, -2 + u * 1.3), 0.02); N.focus(5, 0.0005); label = 'EXCEPT ME'; items(hero); } });
  // 16. because now, I'm the one on the court (alone, dribbling, night)
  const alone = (t, a, b, d0, d1) => { lit = 6; place(hero, C.x, C.z + 1.2, 0.15); P(hero, t, [[a, 'determined']], null, 1, dribble(hero, t)); close(N, hero, t, a, b, d0, d1, 0.25, 0.15, 0.03, -0.45); N.focus(lerp(d0, d1, seg(t, a, b)), 0.001); items(hero); };
  shot(S0(16), N, (t) => alone(t, S0(16), S1(16) + 0.3, 3.4, 2.8));
  // H4. huss huss huss (the real sound, extreme close-up)
  shot(HT[3][0], N, (t) => { lit = 6; place(hero, C.x, C.z + 1.2, 0.15); P(hero, t, [[HT[3][0], 'determined']], null, 1, dribble(hero, t, 2.6)); huffAt(hero, t, HH(3)); HH(3).forEach((h) => sparkAt(pt(C.x - 4.6, 5.3, C.z), t, h));
    close(N, hero, t, HT[3][0], HT[3][1] + 0.2, 2.0, 1.7, -0.35, 0.05, 0.05, -0.25); items(hero); });
  // 17. husser or partier? (looks at you)
  shot(S0(17), N, (t) => { lit = 6; place(hero, C.x, C.z + 1.2, 0.15); P(hero, t, [[S0(17), 'smug']], gesture('shrug', t, MID(17, 0.5), D(17) * 0.5), 1, { talk: t < S1(17) ? 0.5 : 0 }); close(N, hero, t, S0(17), DURATION, 2.6, 2.9, 0.1, 0.1); items(hero); });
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
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['huss', 'except', 'trains', 'party', 'dance', 'first', 'cake', 'nobody', 'came', 'hear', 'recorded', 'beat', 'heads', 'ten', 'whole', 'danced', 'parties', 'court', 'husser', 'partier', 'mayor', 'three', 'hundred'] });
      if (t > S1(17) - 0.2) drawLogo(ctx, W * 0.5, H * 0.22, W * 0.16 * backOut(clamp((t - S1(17) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems.filter((x) => !x.allowAll), { camera: curStage.camera, capY: 0.62 }),
  };
}
