// In This Town ep.33 "on your 13th birthday you get one text from your future self... except me" (Premise rule: everyone has it, the
// narrator is the one exception; stakes between people: Leo mocks him, Mia's text warns her about him; the ice festival where every text
// says "never walk on the thin ice", the mayor's puppy, the hero is the only one with no rule; twist: future him sent nothing on purpose).
// Complete one-part story. Kit v7 (template: itt_rewind.js).
import { THREE, tex, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, mat, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './future_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const wordAt = (i, re, f) => { const h = WORDS.filter((w) => re.test(w.w) && w.s >= S0(i) - 0.05 && w.s < S1(i)).map((w) => w.s); return h.length ? h : [MID(i, f)]; };
// moments shared with sound.py (same formulas there)
export const BEATS = { buzz0: MID(0, 0.75), mid: MID(5, 0.7), run: MID(13, 0.2), crack: MID(14, 0.1), slip: MID(14, 0.4), slide: MID(16, 0.45), grab: MID(17, 0.55), cheer: MID(18, 0.15), hug: MID(18, 0.6), buzz: MID(19, 0.7), fish: MID(22, 0.6) };

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 26, dof: true });
  const R = DY.renderer;
  const IN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 12, dof: true });
  const NT = makeStage(gl, W, H, { ...opt, renderer: R, night: true, indoor: true, fov: 40, shadowBox: 10, dof: true });
  DY.expo = 1.05; IN.expo = 0.92; NT.expo = 1.25;
  const town = buildTown(DY.scene, { clear: [-60, 45] });
  const DS = DY.scene, IS = IN.scene, NS = NT.scene;
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 110, 110) }).color.set('#e8eef6'); // winter: snow
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); };

  // ---------- the frozen lake at the end of the street (ice festival) ----------
  const L = V(-4, 0, 74);
  DS.add(at(rbox(60, 0.3, 40, '#f4f7fb', 0.05, { cast: false, map: tex('speckle', 6, 4) }), L.x, 0.0, L.z - 4));
  DS.add(at(rbox(40, 0.12, 26, '#bfe3f2', 0.04, { rough: 0.3, coat: 1, cast: false, map: tex('speckle', 4, 3) }), L.x, 0.17, L.z + 4));
  const cc = document.createElement('canvas'); cc.width = cc.height = 1024; const cctx = cc.getContext('2d'); const ctex = new THREE.CanvasTexture(cc); ctex.colorSpace = THREE.SRGBColorSpace; let cKey = -1;
  const crackM = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ map: ctex, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -3 })); crackM.rotation.x = -Math.PI / 2; crackM.position.set(L.x + 1, 0.245, L.z + 2); DS.add(crackM);
  const drawCracks = (k) => { const q = Math.round(k * 20); if (q === cKey) return; cKey = q; const c = cctx; c.clearRect(0, 0, 1024, 1024); if (q === 0) { ctex.needsUpdate = true; return; }
    let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647); c.strokeStyle = 'rgba(40,70,100,0.85)'; c.lineCap = 'round';
    for (let a = 0; a < 9; a++) { let x = 512, y = 512, ang = a / 9 * 6.283 + rnd() * 0.4; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); const n = Math.round(12 * q / 20); for (let s = 0; s < n; s++) { ang += (rnd() - 0.5) * 0.7; x += Math.cos(ang) * 38; y += Math.sin(ang) * 38; c.lineTo(x, y); } c.stroke(); }
    c.fillStyle = 'rgba(30,60,90,0.5)'; c.beginPath(); c.arc(512, 512, 40 * q / 20, 0, 7); c.fill(); ctex.needsUpdate = true; };
  drawCracks(0);
  { const s = sign('ICE FESTIVAL', '#0E1630', '#4FD6E8', 6, 1.0, 0.55); s.position.set(L.x - 6, 3.6, L.z - 9.4); DS.add(s); DS.add(at(rbox(6.2, 1.2, 0.12, '#0E1630', 0.03), L.x - 6, 3.6, L.z - 9.5)); for (const d of [-2.8, 2.8]) DS.add(at(cyl(0.08, 0.08, 3.4, '#3a3d44'), L.x - 6 + d, 1.7, L.z - 9.6)); }
  { const s = sign('THIN ICE!', '#e63946', '#ffffff', 1.6, 0.8, 0.5); s.position.set(L.x + 4.5, 1.5, L.z - 7.9); DS.add(s); DS.add(at(rbox(0.1, 1.6, 0.1, '#7a5232', 0.02), L.x + 4.5, 0.8, L.z - 8.0)); }
  logoOn(DS, L.x + 8, 2.8, L.z - 9.4, 1.2); DS.add(at(rbox(0.1, 2.4, 0.1, '#3a3d44', 0.02), L.x + 8, 1.2, L.z - 9.5));
  for (const x of [-14, -2, 10]) { DS.add(at(cyl(0.1, 0.13, 4.6, '#2c3140'), L.x + x, 2.3, L.z - 10)); DS.add(at(rbox(0.5, 0.3, 0.5, '#fff3c4', 0.05, { emissive: '#ffe9a0', ei: 0.6 }), L.x + x, 4.7, L.z - 10)); }
  for (let i = 0; i < 7; i++) DS.add(at(rbox(1.6, 0.2, 1.6, ['#ff5d5d', '#ffd23f', '#4FD6E8', '#7bc043'][i % 4], 0.08), L.x - 15 + i * 5, 4.4 + (i % 2) * 0.3, L.z - 10.2)); // bunting flags

  // ---------- indoor day: cafeteria (x=0) and classroom (x=-40) ----------
  room(IS, { w: 12, d: 10, window: 'left', wall: '#b9a882', floor: '#7d868c' }); light(IS, 0, 1, '#fff2dc', 10);
  IS.add(at(rbox(6, 0.1, 1.4, '#c9ccd4', 0.03), 0.5, 0.95, -1.0)); for (const x of [-2.2, 3.2]) for (const z of [-1.5, -0.5]) IS.add(at(rbox(0.1, 0.9, 0.1, '#5a5f6a', 0.02), x, 0.45, z));
  { const s = sign('CAFETERIA', '#2f6b4f', '#ffffff', 2.4, 0.5, 0.6); s.position.set(-1.5, 3.6, -4.88); IS.add(s); } logoOn(IS, 3.6, 3.2, -4.86, 0.8);
  IS.add(at(rbox(6, 1.1, 1.0, '#d9dce4', 0.04), 0, 0.55, -4.3)); { const s = sign("TODAY: FISH", '#f4f1ea', '#1d1b1f', 1.8, 0.45, 0.6); s.position.set(1.8, 2.2, -4.88); IS.add(s); }
  const mkTray = () => { const g = new THREE.Group(); g.add(rbox(0.8, 0.05, 0.55, '#e0a458', 0.02)); const f = ball(0.16, '#9fb0b8'); f.scale.set(1.6, 0.6, 0.9); g.add(at(f, 0, 0.08, 0)); const tl = rbox(0.12, 0.16, 0.04, '#8a9aa2', 0.02); g.add(rot(at(tl, 0.3, 0.08, 0), 0, 0, 0.4)); g.add(at(ball(0.025, '#111'), -0.18, 0.12, 0.1)); return g; };
  const tray1 = mkTray(); IS.add(tray1); const tray2 = mkTray(); IS.add(tray2);
  room(IS, { w: 12, d: 10, window: 'left', wall: '#d6e4c9', floor: '#a7713f' }).group.position.x = -40; light(IS, -40);
  IS.add(at(rbox(5, 2.2, 0.08, '#2f4f3a', 0.02), -40, 2.6, -4.86)); { const s = sign('HAPPY 13th?', '#2f4f3a', '#ffffff', 2.6, 0.7, 0.6); s.position.set(-40, 2.8, -4.8); IS.add(s); } logoOn(IS, -36.6, 3.4, -4.86, 0.8);
  for (const [x, z] of [[-41.6, -0.4], [-38.4, -0.4], [-41.6, 2.2], [-38.4, 2.2]]) { IS.add(at(rbox(1.2, 0.08, 0.8, '#b9793d', 0.02), x, 0.95, z)); for (const s of [-1, 1]) IS.add(at(rbox(0.06, 0.92, 0.7, '#5a5f6a', 0.02), x + s * 0.55, 0.46, z)); }
  // ---------- night bedroom (NT) ----------
  room(NS, { w: 10, d: 9, window: 'left', wall: '#5a6a8a', floor: '#6b4a2f', night: true }); light(NS, 0, 1, '#8aa4ee', 6);
  NS.add(at(rbox(2.4, 0.5, 4.0, '#7a5232', 0.04), 2.6, 0.25, -2.4)); NS.add(at(rbox(2.3, 0.25, 3.9, '#f4f1ea', 0.08), 2.6, 0.6, -2.4)); NS.add(at(rbox(2.32, 0.2, 2.6, '#3d5a80', 0.06), 2.6, 0.78, -1.8)); NS.add(at(rbox(1.4, 0.25, 0.7, '#ffffff', 0.1), 2.6, 0.84, -3.9)); NS.add(at(rbox(2.4, 1.2, 0.2, '#7a5232', 0.04), 2.6, 1.0, -4.45));
  { const p = decal(logoTex(), 0.9, 0.9); p.position.set(-1.0, 2.6, -4.38); NS.add(p); }
  const clk = textTex((c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3b3b'; c.font = `900 ${h * 0.6}px Nunito`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('12:00', w / 2, h * 0.55); }, 256, 128);
  NS.add(at(rbox(0.7, 0.5, 0.4, '#1d1b1f', 0.05), 4.2, 0.95, -4.0)); { const d = decal(clk, 0.6, 0.3); d.position.set(4.2, 1.0, -3.79); NS.add(d); } NS.add(at(rbox(0.8, 0.7, 0.6, '#7a5232', 0.04), 4.2, 0.35, -4.0));
  const phoneGlow = new THREE.PointLight('#9fd0ff', 0, 4, 1.5); NS.add(phoneGlow);

  // ---------- props: phones, blue bike, trophy, puppy ----------
  const scrOff = new THREE.MeshStandardMaterial({ color: '#111216', roughness: 0.3 }), scrOn = new THREE.MeshStandardMaterial({ color: '#bfe4ff', emissive: '#8fd0ff', emissiveIntensity: 1.6 });
  const mkPhone = () => { const g = new THREE.Group(); g.add(rbox(0.26, 0.48, 0.05, '#2b2e36', 0.03)); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.42), scrOff); s.position.z = 0.03; g.add(s); g.userData.scr = s; return g; };
  const phones = [0, 1, 2, 3, 4].map(() => { const p = mkPhone(); return p; });
  const bike = new THREE.Group(); for (const z of [-0.75, 0.75]) { bike.add(rot(at(cyl(0.48, 0.48, 0.1, '#1d1f26'), 0, 0.48, z), 0, 0, Math.PI / 2)); bike.add(rot(at(cyl(0.2, 0.2, 0.12, '#c9ccd4', { metal: 0.6 }), 0, 0.48, z), 0, 0, Math.PI / 2)); }
  bike.add(rot(at(rbox(0.1, 0.1, 1.6, '#2f6fe0', 0.03, { coat: 1 }), 0, 0.85, 0), 0.25, 0, 0)); bike.add(at(rbox(0.1, 0.6, 0.1, '#2f6fe0', 0.03), 0, 0.75, -0.3)); bike.add(at(rbox(0.25, 0.08, 0.4, '#1d1b1f', 0.03), 0, 1.08, -0.3)); bike.add(at(rbox(0.7, 0.06, 0.06, '#1d1b1f', 0.02), 0, 1.25, 0.75)); bike.add(at(rbox(0.06, 0.5, 0.06, '#2f6fe0', 0.02), 0, 1.0, 0.72));
  const trophy = new THREE.Group(); trophy.add(at(rbox(0.3, 0.1, 0.3, '#5a4632', 0.02), 0, 0.05, 0)); trophy.add(at(cyl(0.05, 0.05, 0.2, '#ffcc33', { metal: 0.7, rough: 0.3 }), 0, 0.2, 0)); trophy.add(at(cyl(0.2, 0.08, 0.3, '#ffcc33', { metal: 0.7, rough: 0.3 }), 0, 0.45, 0));
  const pup = new THREE.Group(), pupLegs = []; { const C = '#c98a4b'; pup.add(at(rbox(0.42, 0.34, 0.75, C, 0.1), 0, 0.42, 0)); const hd = new THREE.Group(); hd.position.set(0, 0.72, 0.42); pup.add(hd); hd.add(rbox(0.38, 0.34, 0.36, C, 0.1)); hd.add(at(rbox(0.2, 0.14, 0.18, '#e8c79a', 0.05), 0, -0.06, 0.22)); hd.add(at(ball(0.04, '#111'), 0, -0.01, 0.32));
    for (const s of [-1, 1]) { hd.add(at(ball(0.045, '#111'), s * 0.1, 0.06, 0.18)); hd.add(rot(at(rbox(0.1, 0.22, 0.08, '#8a5a33', 0.04), s * 0.2, 0.08, -0.02), 0, 0, s * 0.3)); }
    for (const [x, z] of [[-0.13, 0.25], [0.13, 0.25], [-0.13, -0.25], [0.13, -0.25]]) { const l = new THREE.Group(); l.position.set(x, 0.3, z); l.add(at(rbox(0.12, 0.3, 0.12, C, 0.04), 0, -0.15, 0)); pup.add(l); pupLegs.push(l); }
    pup.add(rot(at(rbox(0.07, 0.07, 0.3, C, 0.03), 0, 0.6, -0.45), -0.6, 0, 0)); pup.add(at(rbox(0.44, 0.06, 0.08, '#e63946', 0.02), 0, 0.62, 0.32)); DS.add(pup); }
  const pupPose = (x, y, z, yaw, run, t, tilt = 0) => { pup.visible = true; pup.position.set(x, y, z); pup.rotation.set(0, yaw, tilt); pupLegs.forEach((l, i) => { l.rotation.x = run * 0.7 * Math.sin(t * 18 + (i % 2 ? 0 : Math.PI) + (i > 1 ? Math.PI : 0)); }); };

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#2f8f9a', top: 'hoodie', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const sis = makeChar({ name: 'sis', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', style: 'blkBob', shirt: '#ff8fb1', face: 'blkWide', lash: true, pants: '#3a3d44' });
  const leo = makeChar({ name: 'leo', height: 0.85, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSpikes', shirt: '#2f6fe0', top: 'jacket', inner: '#f4f1ea', face: 'blkSmug', pants: '#26262c' });
  const mia = makeChar({ name: 'mia', height: 0.85, skin: PAL.skins[4], hair: '#1d1b1f', hair2: '#33241a', style: 'blkLong', shirt: '#e63946', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#26262c', hat: 'beanie', hatColor: '#f4f1ea' });
  const gpa = makeChar({ name: 'gpa', skin: PAL.skins[2], hair: '#e8e4da', style: 'blkBuzz', shirt: '#7a5232', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', moustache: true, glasses: true, pants: '#3a3d44', hat: 'bucket', hatColor: '#5a4632' });
  const rosa = makeChar({ name: 'rosa', skin: PAL.skins[2], hair: '#cfcfcf', style: 'blkBob', shirt: '#9b5de5', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const mayor = makeChar({ name: 'mayor', skin: PAL.skins[3], hair: '#9a9a9a', style: 'blkBuzz', shirt: '#3a3d44', top: 'jacket', inner: '#f4f4f4', face: 'blkTired', moustache: true, pants: '#26262c', hat: 'beanie', hatColor: '#b23a2f' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkSharp', pants: '#26262c' });
  const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[3], hair: '#b5451d', style: 'blkBob', shirt: '#ffb703', face: 'blkWide', lash: true, pants: '#3a3d44', hat: 'beanie', hatColor: '#3a86ff' });
  const P1 = makeChar({ name: 'p1', skin: PAL.skins[0], hair: '#c9a046', style: 'blkSwoop', shirt: '#e76f51', top: 'jacket', inner: '#ffffff', face: 'blkSharp', pants: '#3a3d44' });
  const KIDS = [leo, K1, K2, mia];
  const ALL = [hero, sis, leo, mia, gpa, rosa, mayor, K1, K2, P1];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = DY, curItems = [], sparks = [], label = null, msg = null, flashA = 0, snow = 0, allow = [], cracks = 0;
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, ly, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char || c.obj ? c : { name: c.name, char: c, floor: c.root.position.y })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const sparkAt = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  const pt = (x, y, z) => ({ getWorldPosition: (v) => v.set(x, y, z) });
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  const inHand = (c, obj, dx = -0.62, dy = 0.9, dz = 0.5, tilt = 0) => { const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(tilt, c.root.rotation.y, 0); };
  const phoneIn = (k, c, on, stg) => { const p = phones[k]; if (p.parent !== stg.scene) stg.scene.add(p); inHand(c, p, -0.5, 1.15, 0.62, -0.5); p.userData.scr.material = on ? scrOn : scrOff; };
  const holdPhone = (c, t, t0, d) => gesture('hold', t, t0, d);
  // the 2D text bubble: [sender, text, t0]
  const say = (from, txt, t0) => { msg = [from, txt, t0]; };

  // 0 + 24 (loop). the snowy street: kids' phones buzz with texts from their future selves; the hero walks past with a dark phone
  const street = (t, a, b, lbl, end = false) => { const w = (t - a) * 1.2, z = -30 + w; place(hero, 1.9, z, 0); hero.pose({ t, gait: 1, dist: w, blink: autoBlink(t, 1), ...exprAt(t, [[a, 'neutral'], [a + 1.6, 'sad']]), ...mixPose(holdPhone(hero, t, a - 0.5, b - a + 1)) }); phoneIn(0, hero, false, DY);
    [K1, K2].forEach((c, i) => { place(c, 1.5 + i * 2.2, -22.5 - i * 0.6, Math.PI + (i ? 0.5 : -0.5)); P(c, t, [[a, 'neutral'], [a + 0.9 + 0.3 * i, 'excited']], [holdPhone(c, t, a - 0.5, b - a + 1), gesture('jump', t, a + 1.0 + 0.3 * i, 0.7)], i + 3); phoneIn(1 + i, c, t > a + 0.8 + 0.3 * i, DY); });
    camLerp(DY, t, a, b, V(-0.6, 1.5, z - 5.6), V(-0.4, 1.45, z - 5.0), V(2.4, 1.1, z + 2.5), V(2.4, 1.1, z + 2.0), 0.02); DY.focus(5.5, 0.0006); snow = 1; label = lbl; items(hero, K1, K2);
    if (!end && t > BEATS.buzz0) say('FUTURE YOU', 'Hey! It\'s me. From 20 years from now 👋', BEATS.buzz0); };
  shot(0, DY, (t) => street(t, 0, S1(0) + 0.3, '13th BIRTHDAY = 1 TEXT'));
  // 1. everybody gets one. everybody except me. (line-up of glowing phones, the hero's stays dark)
  shot(S0(1), DY, (t) => { [leo, K1, K2, mia].forEach((c, i) => { place(c, 1.0 + (i % 2) * 1.6, -40 + i * 2.6, -Math.PI / 2 + 0.25); P(c, t, [[0, 'smile']], holdPhone(c, t, S0(1) - 0.5, D(1) + 1), i + 3); phoneIn(1 + i, c, true, DY); });
    place(hero, 1.8, -29.4, -Math.PI / 2 - 0.25); P(hero, t, [[S0(1), 'neutral'], [MID(1, 0.5), 'sad']], holdPhone(hero, t, S0(1) - 0.5, D(1) + 1), 1); phoneIn(0, hero, false, DY);
    camLerp(DY, t, S0(1), S1(1) + 0.3, V(0.0, 1.5, -25.2), V(0.2, 1.5, -25.8), V(1.6, 1.1, -34), V(1.6, 1.1, -34), 0.02); DY.focus(7, 0.0005); snow = 1; label = t > MID(1, 0.45) ? 'EXCEPT ME' : 'EVERYBODY GETS ONE'; items(hero, ...KIDS); });
  // 2. my sister's said: don't eat the cafeteria fish (cafeteria, she pushes the tray away)
  shot(S0(2), IN, (t) => { place(sis, 0.2, -1.9, 0); P(sis, t, [[S0(2), 'suspicious'], [MID(2, 0.6), 'disgusted']], gesture('stop', t, MID(2, 0.55), D(2)), 4, { sit: 0 }); tray1.visible = true; tray1.position.set(0.2 - 0.3 * seg(t, MID(2, 0.55), MID(2, 0.8)), 1.02, -1.0 + 0.0);
    close(IN, sis, t, S0(2), S1(2) + 0.3, 3.8, 3.2, 0.3, 0.2, 0.03, -0.4); say("SIS'S FUTURE SELF", "Don't eat the cafeteria fish. 🐟", S0(2) + 0.2); label = 'NO FISH'; items(sis); });
  // 3. grandpa's said: marry Rosa. fifty years. (bench in the snow, holding hands)
  shot(S0(3), DY, (t) => { place(gpa, 2.6, -48.3, -Math.PI / 2 + 0.2); place(rosa, 2.6, -46.4, -Math.PI / 2 - 0.2); P(gpa, t, [[S0(3), 'smile'], [MID(3, 0.55), 'happy']], gesture('nodYes', t, MID(3, 0.6), 1.2), 6); P(rosa, t, [[0, 'smile'], [MID(3, 0.6), 'laugh']], null, 7);
    camLerp(DY, t, S0(3), S1(3) + 0.3, V(-5.4, 1.7, -47.6), V(-4.8, 1.65, -47.4), V(2.6, 1.2, -47.35), V(2.6, 1.2, -47.35), 0.02); DY.focus(5, 0.0006); snow = 1; say("GRANDPA'S FUTURE SELF", 'Marry Rosa. ❤️', S0(3) + 0.2); label = t > MID(3, 0.5) ? '50 YEARS LATER' : null; allow = [['gpa', 'rosa']]; items(gpa, rosa); });
  // 4. Leo's said: buy the blue bike. he won every race. (Leo with the bike and the trophy)
  shot(S0(4), DY, (t) => { place(leo, 1.6, -58, -Math.PI / 2 + 0.3); bike.visible = true; if (bike.parent !== DS) DS.add(bike); bike.position.set(2.2, 0.05, -56.4); bike.rotation.y = 0.4;
    P(leo, t, [[S0(4), 'smug'], [MID(4, 0.55), 'proud']], gesture('hold', t, MID(4, 0.5), D(4)), 4); if (t > MID(4, 0.5)) { inHand(leo, trophy, -0.6, 1.0, 0.55); sparkAt(pt(trophy.position.x, trophy.position.y + 0.4, trophy.position.z), t, MID(4, 0.55)); }
    camLerp(DY, t, S0(4), S1(4) + 0.3, V(-4.6, 1.4, -55.4), V(-4.2, 1.45, -55.8), V(1.8, 1.0, -57.0), V(1.8, 1.0, -57.2), 0.02); DY.focus(4.6, 0.0006); snow = 1; say("LEO'S FUTURE SELF", 'Buy the BLUE bike. 🚲', S0(4) + 0.2); label = t > MID(4, 0.5) ? 'WON EVERY RACE' : null; items(leo); });
  // 5. at midnight on my birthday I stared at my phone (night bedroom, sitting on the bed)
  const bedHero = (t, e, g, on) => { place(hero, 2.0, -1.2, -0.25, 0); P(hero, t, e, g ?? holdPhone(hero, t, t - 1, 3), 1, { sit: 1 }); phoneIn(0, hero, on, NT); phoneGlow.position.copy(phones[0].position).add(V(0, 0.2, 0.4)); phoneGlow.intensity = on ? 3 : 0; };
  shot(S0(5), NT, (t) => { bedHero(t, [[S0(5), 'nervous']], holdPhone(hero, t, S0(5) - 0.5, D(5) + 1), false);
    camLerp(NT, t, S0(5), S1(5) + 0.3, V(-1.6, 2.2, 2.4), V(-1.0, 1.9, 1.4), V(2.0, 1.1, -1.4), V(2.0, 1.1, -1.4), 0.02); NT.focus(4.6, 0.0006); label = t > BEATS.mid ? '12:00' : '11:59'; items(hero); });
  // 6. nothing. not one buzz. (close-up)
  shot(S0(6), NT, (t) => { bedHero(t, [[S0(6), 'blank'], [MID(6, 0.6), 'sad']], null, false); close(NT, hero, t, S0(6), S1(6) + 0.3, 2.6, 2.2, 0.3, 0.1); label = '0 NEW MESSAGES'; items(hero); });
  // 7. at school, everybody had a theory (classroom whispering)
  const classKids = (t, e, g) => { [[leo, -41.6, -0.4], [K1, -38.4, -0.4], [K2, -41.6, 2.2], [mia, -38.4, 2.2]].forEach(([c, x, z], i) => { place(c, x, z + 0.55, Math.PI); P(c, t, e(i), g ? g(i) : null, i + 3, { sit: 1 }); }); };
  shot(S0(7), IN, (t) => { classKids(t, (i) => [[0, ['smug', 'suspicious', 'confused', 'neutral'][i]]], (i) => i < 3 ? gesture('think', t, S0(7) + 0.2 * i, D(7)) : null);
    camLerp(IN, t, S0(7), S1(7) + 0.3, V(-36.0, 2.6, -3.6), V(-36.6, 2.4, -3.2), V(-40, 1.0, 1.0), V(-40, 1.0, 1.2), 0.02); IN.focus(5, 0.0005); label = 'THEORIES'; items(...KIDS); });
  // 8. "maybe you don't have a future," Leo said
  shot(S0(8), IN, (t) => { place(leo, -39.2, -2.2, 0.3); P(leo, t, [[S0(8), 'smug']], gesture('point', t, S0(8), D(8) + 0.5), 4, { talk: t < MID(8, 0.7) ? 0.8 : 0 });
    close(IN, leo, t, S0(8), S1(8) + 0.3, 2.8, 2.3, 0.2, 0.1); label = 'NO FUTURE?'; items(leo); });
  // 9 + 10. even Mia got a text: careful who you trust ... and she looked right at me
  shot(S0(9), IN, (t) => { place(mia, -40.6, -2.4, 0.25); P(mia, t, [[S0(9), 'neutral'], [MID(9, 0.6), 'worried']], holdPhone(mia, t, S0(9) - 0.5, D(9) + 1), 2); phoneIn(1, mia, true, IN);
    close(IN, mia, t, S0(9), S1(9) + 0.3, 2.9, 2.5, -0.3, 0.1); say("MIA'S FUTURE SELF", 'Careful who you trust. 👀', MID(9, 0.45)); label = 'MIA'; items(mia); });
  shot(S0(10), IN, (t) => { const cut = MID(10, 0.45);
    if (t < cut) { place(mia, -40.6, -2.4, 0.25); P(mia, t, [[0, 'suspicious']], null, 2, { eyeX: 0.8 }); close(IN, mia, t, S0(10), cut, 2.3, 2.1, -0.1, 0.1); }
    else { place(hero, -39.2, -1.4, 0.0); P(hero, t, [[cut, 'shock'], [cut + 0.5, 'embarrassed']], gesture('slump', t, cut + 0.3, D(10)), 1); close(IN, hero, t, cut, S1(10) + 0.3, 2.6, 2.2, 0.2, 0.1); }
    label = t < cut ? '...' : 'ME?!'; items(); });
  // 11. then came the ice festival, out on the frozen lake (wide)
  const shore = (t, e, g, n = 5) => { [leo, K1, K2, P1, mia].slice(0, n).forEach((c, i) => { place(c, L.x - 7 + i * 3.0, L.z - 8.6 - (i % 2) * 1.1, Math.PI * 0 + 0.15 * (2 - i)); P(c, t, e(i), g ? g(i) : null, i + 3); }); place(mayor, L.x + 5.2, L.z - 8.4, -0.3); P(mayor, t, e(9), null, 6); };
  shot(S0(11), DY, (t) => { shore(t, () => [[0, 'smile']], (i) => i % 2 ? gesture('clap', t, S0(11) + 0.2 * i, D(11)) : null); drawCracks(0);
    camLerp(DY, t, S0(11), S1(11) + 0.3, V(L.x + 2.5, 3.6, L.z - 18.5), V(L.x + 2.2, 3.3, L.z - 16.5), V(L.x, 1.0, L.z - 6), V(L.x, 1.2, L.z - 3), 0.02); DY.focus(18, 0.0002); snow = 1; label = 'ICE FESTIVAL'; items(leo, K1, K2, P1, mia, mayor); });
  // 12. everybody's text: never walk on the thin ice (phones up)
  shot(S0(12), DY, (t) => { shore(t, () => [[0, 'neutral'], [MID(12, 0.5), 'worried']], (i) => holdPhone(null, t, S0(12) - 0.4, D(12) + 1)); [leo, K1, K2, P1, mia].forEach((c, i) => phoneIn(i % 5, c, true, DY));
    camLerp(DY, t, S0(12), S1(12) + 0.3, V(L.x - 0.5, 1.7, L.z - 2.5), V(L.x - 0.5, 1.7, L.z - 3.2), V(L.x - 1, 1.3, L.z - 9.2), V(L.x - 1, 1.3, L.z - 9.2), 0.02); DY.focus(6.5, 0.0005); snow = 1; say('EVERYBODY\'S FUTURE SELF', 'NEVER walk on the thin ice. ⚠️', S0(12) + 0.3); label = null; items(leo, K1, K2, P1, mia); });
  // 13. the mayor's puppy ran out onto it, and nobody moved
  shot(S0(13), DY, (t) => { const u = clamp((t - BEATS.run) / 2.0); shore(t, (i) => [[0, i === 9 ? 'shock' : 'shock']], (i) => gesture('coverMouth', t, BEATS.run + 0.2, D(13)));
    pupPose(lerp(L.x + 4, L.x + 1, u), 0.2, lerp(L.z - 8, L.z + 1.5, u), Math.atan2(-3, 9.5), u < 1 ? 1 : 0, t);
    camLerp(DY, t, S0(13), S1(13) + 0.3, V(L.x - 1.5, 3.4, L.z - 16), V(L.x - 1.0, 3.3, L.z - 15), V(L.x + 3, 0.6, L.z - 6), V(L.x + 1, 0.5, L.z + 1), 0.02); DY.focus(10, 0.0003); snow = 1; label = t > MID(13, 0.6) ? 'NOBODY MOVED' : 'THE PUPPY!'; items(mayor); });
  // 14. the ice cracked, the puppy slipped, and the whole town just froze
  shot(S0(14), DY, (t) => { cracks = seg(t, BEATS.crack, BEATS.crack + 0.8); drawCracks(cracks); const sl = seg(t, BEATS.slip, BEATS.slip + 0.4); pupPose(L.x + 1, 0.2 - 0.12 * sl, L.z + 1.5, 0.3, 0.6 * (1 - sl) + Math.sin(t * 9) * 0.3, t, 0.5 * sl);
    const cut = MID(14, 0.62);
    if (t < cut) { camLerp(DY, t, S0(14), cut, V(L.x + 2.6, 1.0, L.z - 1.2), V(L.x + 2.4, 1.2, L.z - 0.8), V(L.x + 1, 0.3, L.z + 1.6), V(L.x + 1, 0.3, L.z + 1.6), 0.03); DY.focus(3, 0.0008); label = t > BEATS.slip ? 'SLIP!' : 'CRACK!'; items(); }
    else { shore(t, () => [[0, 'terrified']], () => gesture('holdHead', t, cut - 0.2, 2)); camLerp(DY, t, cut, S1(14) + 0.3, V(L.x - 1, 1.6, L.z - 13.5), V(L.x - 1, 1.7, L.z - 14.5), V(L.x - 1, 1.3, L.z - 8.8), V(L.x - 1, 1.3, L.z - 8.8), 0.005); DY.focus(5.5, 0.0005); label = 'EVERYBODY FROZE'; items(leo, K1, K2, P1, mia); } snow = 1; });
  // 15. everybody had a rule. I didn't. (hero close, steps out of the crowd)
  shot(S0(15), DY, (t) => { drawCracks(1); place(hero, L.x + 1.6, L.z - 9.6, Math.PI * 0 - 0.15); P(hero, t, [[S0(15), 'worried'], [MID(15, 0.55), 'determined']], gesture('nodYes', t, MID(15, 0.6), 1), 1); place(K1, L.x - 0.6, L.z - 10.6, 0.2); P(K1, t, [[0, 'terrified']], null, 4);
    close(DY, hero, t, S0(15), S1(15) + 0.3, 2.8, 2.3, 0.3, 0.1); snow = 1; label = t > MID(15, 0.5) ? 'I DIDN\'T' : 'EVERYBODY HAD A RULE'; items(hero, K1); });
  // 16. so I lay down flat and slid out across the ice
  const lieHero = (x, z, yaw, t, e, g) => { place(hero, x, z, yaw, 0.2 + hero.lieY); P(hero, t, e, g, 1, { lie: 1 }); };
  shot(S0(16), DY, (t) => { drawCracks(1); pupPose(L.x + 1, 0.08, L.z + 1.5, 0.3, Math.sin(t * 9) * 0.4, t, 0.5); const k = seg(t, BEATS.slide - 0.3, S1(16) + 0.3), z = lerp(L.z - 6.5, L.z - 1.0, k);
    lieHero(L.x + 1, z, Math.PI, t, [[0, 'determined']], gesture('pointUp', t, S0(16), D(16) + 1));
    shoot(DY, V(L.x + 5.6, 1.5, z + 1.0), V(L.x + 1, 0.35, z + 1.2), t, 0.02); DY.focus(4.5, 0.0006); snow = 1; label = 'FLAT ON THE ICE'; items(); });
  // 17. crack by crack, I reached the puppy, and I pulled him back
  shot(S0(17), DY, (t) => { drawCracks(1); const g = BEATS.grab, back = seg(t, g + 0.3, S1(17) + 0.3), z = lerp(L.z + 0.1, L.z - 3.5, back); lieHero(L.x + 1, z, Math.PI, t, [[S0(17), 'determined'], [g, 'happy']], gesture('pointUp', t, S0(17), D(17) + 1));
    if (t < g) pupPose(L.x + 1, 0.08, L.z + 1.5, 0.3, Math.sin(t * 9) * 0.4, t, 0.5); else pupPose(L.x + 1, 0.22, z + 1.15, Math.PI, 0, t); sparkAt(pt(L.x + 1, 0.6, L.z + 1.4), t, g);
    shoot(DY, V(L.x + 5.2, 1.5, z + 1.2), V(L.x + 1, 0.35, z + 1.2), t, 0.02); DY.focus(3.6, 0.0008); snow = 1; label = t > g ? 'GOT HIM!' : 'CRACK BY CRACK'; items(); });
  // 18. the whole lake cheered, and Mia ran over and hugged me
  shot(S0(18), DY, (t) => { drawCracks(1); const cut = BEATS.hug - 0.6;
    if (t < cut) { shore(t, () => [[0, 'excited']], (i) => gesture('cheer', t, BEATS.cheer + 0.08 * i, D(18))); camLerp(DY, t, S0(18), cut, V(L.x - 1, 2.0, L.z - 17), V(L.x - 1, 2.2, L.z - 16), V(L.x - 1, 1.3, L.z - 8.8), V(L.x - 1, 1.5, L.z - 8.8), 0.03); DY.focus(8, 0.0004); label = 'HERO!'; items(leo, K1, K2, P1, mia); }
    else { const hk = seg(t, cut, BEATS.hug); place(hero, L.x + 1.6, L.z - 9.0, -Math.PI / 2 - 0.6); place(mia, lerp(L.x - 1.6, L.x + 0.75, hk), L.z - 8.6 + 0.0, Math.PI / 2 + 0.6); mia.pose({ t, gait: 1 - hk, dist: hk * 2.4, blink: autoBlink(t, 2), ...exprAt(t, [[0, 'happy']]), ...mixPose(gesture('hold', t, BEATS.hug - 0.3, 3)) });
      P(hero, t, [[cut, 'surprised'], [BEATS.hug, 'embarrassed']], gesture('hold', t, BEATS.hug - 0.1, 3), 1); pupPose(L.x + 2.4, 0.2, L.z - 9.4, -1.0, 0, t);
      camLerp(DY, t, cut, S1(18) + 0.3, V(L.x + 0.9, 1.5, L.z - 13.6), V(L.x + 1.0, 1.45, L.z - 13.0), V(L.x + 1.2, 1.1, L.z - 8.8), V(L.x + 1.2, 1.1, L.z - 8.8), 0.02); DY.focus(4.4, 0.0007); allow = [['hero', 'mia']]; label = 'HUG'; items(hero, mia); } snow = 1; });
  // 19. that night, at midnight, my phone finally buzzed
  shot(S0(19), NT, (t) => { const on = t > BEATS.buzz; bedHero(t, [[S0(19), 'sleepy'], [BEATS.buzz, 'shock']], holdPhone(hero, t, S0(19) - 0.5, D(19) + 1), on); if (on) phones[0].position.x += 0.02 * Math.sin(t * 60) * (t < BEATS.buzz + 0.8 ? 1 : 0);
    camLerp(NT, t, S0(19), S1(19) + 0.3, V(-1.2, 2.0, 1.8), V(-0.4, 1.7, 0.8), V(2.0, 1.1, -1.3), V(2.0, 1.1, -1.3), 0.02); NT.focus(3.6, 0.0007); label = on ? 'BZZZ' : '12:00'; items(hero); });
  // 20. it was me. from the future.
  shot(S0(20), NT, (t) => { bedHero(t, [[S0(20), 'shock'], [MID(20, 0.6), 'surprised']], null, true); close(NT, hero, t, S0(20), S1(20) + 0.3, 2.4, 2.0, 0.25, 0.05); say('FUTURE ME 🫵', 'Hi. It\'s me.', S0(20) + 0.2); label = null; items(hero); });
  // 21. "I sent you nothing on purpose. Best advice I ever gave."
  shot(S0(21), NT, (t) => { bedHero(t, [[S0(21), 'surprised'], [MID(21, 0.6), 'happy']], null, true); close(NT, hero, t, S0(21), S1(21) + 0.3, 2.9, 2.5, -0.35, 0.15); say('FUTURE ME 🫵', 'I sent you nothing on purpose. Best advice I ever gave.', S0(21) + 0.1); label = null; items(hero); });
  // 22. also... don't eat the cafeteria fish. (next day: the hero, fork in hand, over the fish)
  shot(S0(22), IN, (t) => { place(hero, 0.8, -1.9, 0); P(hero, t, [[S0(22), 'happy'], [BEATS.fish, 'shock']], gesture('hold', t, S0(22) - 0.3, D(22) + 1), 1); tray2.visible = true; tray2.position.set(0.8, 1.02, -1.0);
    place(sis, -1.2, -1.9, 0.5); P(sis, t, [[0, 'smug']], null, 4); close(IN, hero, t, S0(22), S1(22) + 0.3, 3.8, 3.2, 0.2, 0.2, 0.03, -0.4); say('FUTURE ME 🫵', 'Also... don\'t eat the cafeteria fish. 🐟', S0(22) + 0.1); label = t > BEATS.fish ? 'TOO LATE?' : null; items(hero, sis); });
  shot(S0(23), DY, (t) => street(t, S0(23), DURATION, 'YOUR FUTURE SELF\'S TEXT? 👇', true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const PROPS = [bike, trophy, pup, tray1, tray2, ...phones];
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; });
    curItems = []; sparks = []; label = null; msg = null; flashA = 0; snow = 0; allow = []; phoneGlow.intensity = 0; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); }); [pup, trophy].forEach((o) => { if (o.parent !== stg.scene) stg.scene.add(o); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      R.toneMappingExposure = curStage.expo;
      if (curStage === DY) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      if (snow > 0) { ctx.save(); ctx.fillStyle = '#ffffff'; for (let k = 0; k < 70; k++) { const s1 = Math.abs(Math.sin(k * 12.9898) * 43758.5) % 1, s2 = Math.abs(Math.sin(k * 78.233) * 12345.6) % 1, sp = 0.05 + 0.08 * s2;
        const y = ((s1 * 1.3 + t * sp) % 1.05) * H, x = (s2 * W + Math.sin(t * 0.8 + k) * W * 0.02) % W; ctx.globalAlpha = 0.3 + 0.45 * s2; ctx.beginPath(); ctx.arc(x, y, W * (0.002 + 0.004 * s2), 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      // text bubble from the future (phone notification card, upper third, pops in)
      if (msg && t >= msg[2]) { const [from, txt, t0] = msg, k = backOut(clamp((t - t0) / 0.3)), x = W * 0.08, y = H * 0.17, w = W * 0.84; ctx.save(); ctx.globalAlpha = clamp((t - t0) / 0.15); ctx.translate(W / 2, y); ctx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); ctx.translate(-W / 2, -y);
        ctx.font = `900 ${W * 0.05}px Nunito`; const words = txt.split(' '), lines = []; let cur = ''; for (const wd of words) { const tt = cur ? cur + ' ' + wd : wd; if (ctx.measureText(tt).width > w - W * 0.1) { lines.push(cur); cur = wd; } else cur = tt; } lines.push(cur);
        const h = W * 0.11 + lines.length * W * 0.065; ctx.fillStyle = 'rgba(245,247,252,0.96)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, W * 0.04); ctx.fill(); ctx.strokeStyle = '#4FD6E8'; ctx.lineWidth = W * 0.006; ctx.stroke();
        drawLogo(ctx, x + W * 0.055, y + W * 0.055, W * 0.05); ctx.fillStyle = '#5a6070'; ctx.font = `900 ${W * 0.034}px Nunito`; ctx.textBaseline = 'middle'; ctx.fillText(from + ' · now', x + W * 0.1, y + W * 0.055);
        ctx.fillStyle = '#111216'; ctx.font = `900 ${W * 0.05}px Nunito`; lines.forEach((l, j) => ctx.fillText(l, x + W * 0.05, y + W * 0.125 + j * W * 0.065)); ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['text', 'future', 'except', 'me', 'fish', 'rosa', 'fifty', 'blue', 'race', 'midnight', 'nothing', 'buzz', 'theory', 'trust', 'ice', 'thin', 'puppy', 'moved', 'cracked', 'froze', "didn't", 'flat', 'pulled', 'cheered', 'hugged', 'buzzed', 'purpose', 'advice', 'self'] });
      if (t > S1(23) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(23) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62, allow }),
  };
}
