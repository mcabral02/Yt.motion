// World #54 of Curio's Catalogue: "whatever you draw comes to life" (standalone sequel of the drawings breakout, 13.9k; Christmas).
// Christmas Eve: Dex steals the crayons, draws a mountain of presents -- every box is empty. I draw Santa himself: wobbly, noodle
// arms, real, with a sack. He grabs every present on our street, we chase him over the rooftops to the last house: Grandpa Lou's,
// no lights, no tree. Santa dumps the sack under his window and waits. Grandpa: "What were you thinking about when you drew him?"
// (Grandpa. Alone. On Christmas.) "Drawings don't do what you draw. They do what you were thinking." The whole street stays;
// Dex had only been thinking about the wrapping. Engine: world.js + cast.js. NEW: crayon-drawn Santa (ink outlines = back-face hull,
// lopsided head, noodle tube arms, hop + wobble), present piles, crayon drawing sheets, dusk snow street + rooftop row.
import { THREE, tex, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, mat, textTex, decal, gesture, mixPose, autoBlink, exprAt, logoTex, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { castChar } from './cast.js';
import { makeWorld, V } from './world.js';
import { SENT, WORDS, VDUR } from './draw_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30, dof: true, sky1: '#3d4f8f', sky2: '#f2a77a', fog: '#c9b5c4', sunI: 1.3, sat: 0.95 });
  const R = DY.renderer;
  const IN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  DY.expo = 0.95; IN.expo = 1.0;
  const DS = DY.scene, IS = IN.scene;
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 110, 110) }).color.set('#e8eef6'); // snow on every lawn
  const town = buildTown(DS, { clear: [-60, 45] });
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const put = (sc, m, x, y, z) => { m.position.set(x, y, z); sc.add(m); return m; };
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); return g; };
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16, y = 4.6) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); sc.add(p); return p; };
  const PROPS = [];
  const prop = (sc, m) => { PROPS.push(m); m.visible = false; sc.add(m); return m; };
  const xtree = (sc, x, z, s = 1) => { const g = new THREE.Group(); g.add(at(cyl(0.12, 0.14, 0.5, '#6b4a2f'), 0, 0.25, 0)); [[1.1, 1.3, 0.9], [0.85, 1.1, 1.75], [0.55, 0.9, 2.45]].forEach(([r, h, y]) => g.add(at(cyl(0.05, r, h, '#2f7d38', { rough: 0.8 }), 0, y, 0)));
    for (let k = 0; k < 14; k++) { const a = k * 2.4, y = 0.75 + (k % 7) * 0.3, r = 1.0 - (y - 0.6) * 0.33; g.add(at(ball(0.08, ['#e63946', '#FFB547', '#4FD6E8'][k % 3], { emissive: ['#e63946', '#FFB547', '#4FD6E8'][k % 3], ei: 0.6 }), Math.cos(a) * r, y, Math.sin(a) * r)); }
    g.add(at(ball(0.16, '#FFD23F', { emissive: '#FFD23F', ei: 1.2 }), 0, 3.0, 0)); g.scale.setScalar(s); g.position.set(x, 0, z); sc.add(g); return g; };
  const COLS = [['#e63946', '#FFD23F'], ['#2f7d38', '#f4f1ea'], ['#3f6fb5', '#FFB547'], ['#9b5de5', '#f4f1ea'], ['#FFB547', '#e63946'], ['#2a9d8f', '#FFD23F']];
  const present = (k, s = 1) => { const [c1, c2] = COLS[((k % COLS.length) + COLS.length) % COLS.length], g = new THREE.Group(); const body = at(rbox(0.6, 0.5, 0.6, c1, 0.04), 0, 0.25, 0); g.add(body);
    const lid = new THREE.Group(); lid.add(at(rbox(0.66, 0.12, 0.66, c1, 0.04), 0, 0, 0)); lid.add(at(rbox(0.68, 0.13, 0.12, c2, 0.02), 0, 0, 0)); lid.add(at(rbox(0.12, 0.13, 0.68, c2, 0.02), 0, 0, 0));
    lid.add(at(ball(0.1, c2), -0.08, 0.12, 0)); lid.add(at(ball(0.1, c2), 0.08, 0.12, 0)); lid.position.y = 0.53; g.add(lid); g.add(at(rbox(0.62, 0.5, 0.12, c2, 0.02), 0, 0.25, 0)); g.add(at(rbox(0.12, 0.5, 0.62, c2, 0.02), 0, 0.25, 0));
    g.userData.lid = lid; g.scale.setScalar(s); return g; };
  const drawing = (kind) => decal(textTex((c, w, h) => { c.fillStyle = '#fbf7ea'; c.fillRect(0, 0, w, h); c.lineCap = 'round'; c.lineJoin = 'round'; const L = (col, wd, pts) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * w, y * h) : c.moveTo(x * w, y * h))); c.stroke(); };
    if (kind === 'santa') { L('#e63946', 14, [[0.38, 0.75], [0.36, 0.45], [0.62, 0.43], [0.64, 0.76], [0.38, 0.75]]); L('#1d1b1f', 8, [[0.36, 0.62], [0.65, 0.62]]); L('#e8b08a', 12, [[0.5, 0.25], [0.6, 0.32], [0.55, 0.42], [0.42, 0.4], [0.42, 0.3], [0.5, 0.25]]);
      L('#aaaaaa', 10, [[0.42, 0.37], [0.5, 0.48], [0.58, 0.37]]); L('#e63946', 12, [[0.42, 0.27], [0.53, 0.1], [0.6, 0.29]]); L('#e63946', 9, [[0.37, 0.5], [0.25, 0.55], [0.3, 0.62], [0.18, 0.68]]); L('#e63946', 9, [[0.63, 0.5], [0.74, 0.44], [0.7, 0.58], [0.84, 0.6]]);
      L('#1d1b1f', 9, [[0.44, 0.76], [0.42, 0.92]]); L('#1d1b1f', 9, [[0.58, 0.76], [0.6, 0.92]]); L('#8a5a33', 12, [[0.66, 0.3], [0.8, 0.22], [0.9, 0.35], [0.78, 0.45], [0.66, 0.3]]); }
    else { for (let k = 0; k < 6; k++) { const x = 0.15 + (k % 3) * 0.27, y = 0.25 + Math.floor(k / 3) * 0.35; L(COLS[k][0], 10, [[x, y], [x + 0.2, y], [x + 0.2, y + 0.22], [x, y + 0.22], [x, y]]); L(COLS[k][1], 6, [[x + 0.1, y], [x + 0.1, y + 0.22]]); } }
  }, 512, 384), 0.9, 0.68);

  // ---------- living room on Christmas Eve (x=0): tree, fireplace, window (Santa's exit) ----------
  room(IS, { w: 14, d: 10, window: 'back', winX: 3.4, wall: '#c9d6e6', floor: '#8a5a33' }); light(IS, 0, 1, '#ffe0b8', 13); const fire = light(IS, -4.4, -3.4, '#ff9a3c', 6, 1.0);
  xtree(IS, -0.6, -3.6, 1.0);
  put(IS, rbox(2.6, 2.2, 0.8, '#a8553a', 0.04, { map: tex('brick', 3, 3), bump: 2, rough: 0.85, coat: 0 }), -4.4, 1.1, -4.55); put(IS, rbox(1.3, 1.0, 0.3, '#1d1b1f', 0.04), -4.4, 0.6, -4.15); put(IS, rbox(0.9, 0.35, 0.2, '#ff8c2a', 0.05, { emissive: '#ff6a00', ei: 1.4 }), -4.4, 0.3, -4.05);
  put(IS, rbox(3.0, 0.16, 0.9, '#6b4a2f', 0.03), -4.4, 2.25, -4.5); for (const [x, c] of [[-5.3, '#d62828'], [-4.4, '#2f7d38'], [-3.5, '#FFB547']]) { put(IS, rbox(0.42, 0.6, 0.16, c, 0.06), x, 1.85, -4.0); put(IS, rbox(0.46, 0.14, 0.18, '#f4f1ea', 0.04), x, 2.12, -4.0); }
  put(IS, sign('CHRISTMAS EVE', '#a3202a', '#FFD23F', 3.0, 0.55, 0.6), 0.2, 4.1, -4.88); logoOn(IS, 5.6, 2.9, -4.86, 0.8);
  for (let k = 0; k < 11; k++) put(IS, ball(0.08, ['#e63946', '#FFB547', '#4FD6E8'][k % 3], { emissive: ['#e63946', '#FFB547', '#4FD6E8'][k % 3], ei: 0.8 }), -6 + k * 1.2, 4.6 + 0.12 * Math.sin(k * 1.7), -4.8);
  const rug = put(IS, cyl(2.2, 2.2, 0.03, '#b23a2f', { rough: 0.9, cast: false }), 1.0, 0.02, 0.6);
  // the mountain of presents (grows in on line 1); lid of the front one flies on line 2
  const PILE = []; { let k = 0; for (let row = 0; row < 4; row++) for (let i = 0; i < 6 - row; i++) { const p = present(k++, 1 - row * 0.08); p.position.set(2.0 + (i - (5 - row) / 2) * 0.66, row * 0.5, -2.6 + row * 0.06 + (i % 2) * 0.12); p.rotation.y = (k * 0.7) % 0.6 - 0.3; PILE.push(prop(IS, p)); } }
  const OPEN = prop(IS, present(0, 1.3)); OPEN.position.set(0.7, 0, 0.9);
  const sheetP = prop(IS, drawing('presents')), sheetS = prop(IS, drawing('santa')); [sheetP, sheetS].forEach((s) => { s.rotation.x = -Math.PI / 2; });
  const crayons = prop(IS, new THREE.Group()); crayons.add(at(rbox(0.5, 0.12, 0.3, '#FFD23F', 0.02), 0, 0.06, 0)); for (let k = 0; k < 6; k++) crayons.add(at(cyl(0.025, 0.025, 0.22, ['#e63946', '#3f6fb5', '#2f7d38', '#FFB547', '#9b5de5', '#1d1b1f'][k]), -0.18 + k * 0.07, 0.2, 0));
  const crayon = prop(IS, rot(cyl(0.03, 0.03, 0.26, '#e63946'), 0.4, 0, 1.2));
  // ---------- Grandpa Lou's living room, alone (x=40, sepia insert) ----------
  room(IS, { w: 10, d: 8, window: 'back', winX: 2.4, wall: '#8a8a7a', floor: '#6b4a2f' }).group.position.x = 40; light(IS, 40, 1, '#d9c8a8', 5);
  const gchair = new THREE.Group(); gchair.add(at(rbox(1.5, 0.5, 1.4, '#5a4a3a', 0.15), 0, 0.45, 0)); gchair.add(at(rbox(1.5, 1.4, 0.35, '#5a4a3a', 0.15), 0, 1.15, -0.55)); for (const s of [-1, 1]) gchair.add(at(rbox(0.3, 0.8, 1.4, '#4a3a2a', 0.12), s * 0.75, 0.75, 0)); gchair.position.set(40, 0, -1.6); IS.add(gchair);
  put(IS, rbox(0.6, 0.7, 0.6, '#3a2f26', 0.03), 41.4, 0.35, -1.6); put(IS, cyl(0.06, 0.08, 0.2, '#f4f1ea'), 41.4, 0.8, -1.6); logoOn(IS, 37.4, 2.8, -3.86, 0.7);

  // ---------- outside: dusk snow street (buildTown, houses at x=11.2 facing -x), presents on every porch ----------
  const PORCH = []; for (const z of [-25, -5, 15, 35]) for (let k = 0; k < 3; k++) { const p = present(k + z, 0.9); p.position.set(5.0 + (k % 2) * 0.5, 0.2, z - 0.6 + k * 0.6); PORCH.push(prop(DS, p)); }
  // rooftop row (x=60): three gabled houses along z, Santa hops ridge to ridge
  const RX = 60; for (let k = 0; k < 4; k++) { const z = -10 + k * 7; put(DS, rbox(6, 4, 6, ['#c98a6a', '#8fa6c4', '#d9c08a', '#a98ac4'][k], 0.05), RX, 2, z); const roof = put(DS, rot(rbox(4.6, 4.6, 6.3, '#7a3a34', 0.06), 0, 0, Math.PI / 4), RX, 4, z); roof.scale.set(1, 1, 1);
    put(DS, rot(rbox(4.7, 0.25, 6.35, '#f4f8fb', 0.08), 0, 0, Math.PI / 4), RX - 0.08, 4.1, z); for (const s of [-1, 1]) put(DS, rbox(0.9, 0.9, 0.1, '#ffd98a', 0.02, { emissive: '#ffb547', ei: 0.9 }), RX + s * 1.6, 2.2, z + 3.02); }
  const ridgeY = 4 + 4.6 * Math.SQRT1_2; // ~7.25
  // Grandpa Lou's house (z=66): brick front, door, icy steps, DARK windows (lit at the end)
  const GZ = 66; put(DS, rbox(12, 6, 1.2, '#a9675a', 0.05, { map: tex('brick', 8, 10), bump: 2, rough: 0.8, coat: 0 }), 2, 3, GZ - 0.6); put(DS, rbox(13, 0.4, 2, '#6b3a34', 0.06), 2, 6.2, GZ - 0.6);
  put(DS, rbox(1.5, 2.6, 0.2, '#2f6b4f', 0.04), 2, 1.2 + 1.3, GZ + 0.05); put(DS, rbox(1.8, 0.2, 1.4, '#e8eef6', 0.04), 2, 1.25, GZ + 0.6);
  for (let k = 0; k < 4; k++) put(DS, rbox(2.4, 0.3, 0.55, '#c9ccd4', 0.04, { map: tex('speckle', 2, 1) }), 2, 0.15 + 0.3 * k, GZ + 2.9 - 0.55 * k);
  put(DS, sign('LOU', '#f4f1ea', '#1d1b1f', 0.9, 0.35, 0.65), 3.4, 2.6, GZ + 0.02); logoOn(DS, 6.4, 4.6, GZ + 0.02, 0.9);
  const WIN = []; for (const x of [-1.6, 5.6]) { put(DS, rbox(1.8, 1.6, 0.14, '#f4f1ea', 0.02), x, 2.6, GZ + 0.04); WIN.push(put(DS, rbox(1.5, 1.3, 0.1, '#22283a', 0.02, { emissive: '#ffb547', ei: 0 }), x, 2.6, GZ + 0.1)); }
  const lou_lights = []; for (let k = 0; k < 14; k++) lou_lights.push(put(DS, ball(0.09, ['#e63946', '#FFB547', '#4FD6E8', '#7bc043'][k % 4], { emissive: ['#e63946', '#FFB547', '#4FD6E8', '#7bc043'][k % 4], ei: 0 }), -4 + k * 0.92, 5.85 + 0.12 * Math.sin(k * 1.3), GZ + 0.05));
  const LPILE = []; for (let k = 0; k < 9; k++) { const p = present(k + 3, 0.85); p.position.set(-1.6 + ((k % 4) - 1.5) * 0.6, Math.floor(k / 4) * 0.45, GZ + 1.0 + (k % 2) * 0.3); p.rotation.y = k * 0.5; LPILE.push(prop(DS, p)); }

  // ---------- the crayon Santa: ink outlines (back-face hull), lopsided head, noodle arms, sack ----------
  const INK = new THREE.MeshBasicMaterial({ color: '#141018', side: THREE.BackSide });
  const ink = (m, s = 1.12) => { const o = new THREE.Mesh(m.geometry, INK); o.scale.setScalar(s); m.add(o); return m; };
  const santa = new THREE.Group(), sBody = new THREE.Group(); santa.add(sBody);
  sBody.add(ink(at(rbox(0.95, 1.0, 0.62, '#e63946', 0.28, { rough: 0.9, coat: 0 }), 0, 1.25, 0), 1.08)); sBody.add(at(rbox(0.99, 0.14, 0.66, '#1d1b1f', 0.04), 0, 1.05, 0)); sBody.add(at(rbox(0.2, 0.16, 0.05, '#FFD23F', 0.02), 0.05, 1.05, 0.34));
  const sHead = new THREE.Group(); sHead.position.set(0.1, 2.05, 0.02); sHead.rotation.z = -0.15; sBody.add(sHead);
  sHead.add(ink(ball(0.36, '#f0b58c', { rough: 0.9, coat: 0 }), 1.07)); { const bd = ink(ball(0.32, '#f4f4f4', { rough: 0.95, coat: 0 }), 1.07); bd.scale.set(1.05, 0.85, 0.7); bd.position.set(0, -0.22, 0.2); sHead.add(bd); }
  sHead.add(at(ball(0.06, '#141018'), -0.13, 0.08, 0.32)); sHead.add(at(ball(0.045, '#141018'), 0.14, 0.11, 0.31)); sHead.add(at(ball(0.07, '#e0605a'), 0.0, -0.02, 0.36));
  { const hat = ink(new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.75, 12), mat('#e63946', { rough: 0.9, coat: 0 })), 1.08); hat.position.set(0.05, 0.5, 0); hat.rotation.z = -0.45; sHead.add(hat); sHead.add(at(ball(0.1, '#f4f4f4'), 0.36, 0.82, 0)); sHead.add(at(rbox(0.72, 0.12, 0.72, '#f4f4f4', 0.06), 0.02, 0.25, 0)); }
  const noodle = (side) => { const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(new THREE.Vector3(side * (0.1 + 0.75 * u), -0.95 * u + 0.12 * Math.sin(u * 9), 0.08 * Math.sin(u * 7))); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.06, 8), mat('#e63946', { rough: 0.9, coat: 0 })); ink(m, 1.0); m.children[0].geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.09, 8); m.children[0].scale.setScalar(1);
    const mit = at(ball(0.11, '#f4f4f4'), pts[8].x, pts[8].y, pts[8].z); m.add(mit); const g = new THREE.Group(); g.position.set(side * 0.45, 1.6, 0); g.add(m); sBody.add(g); return g; };
  const armL = noodle(1), armR = noodle(-1);
  const legs = []; for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.22, 0.78, 0); g.add(ink(at(cyl(0.06, 0.06, 0.62, '#1d1b1f'), 0, -0.31, 0), 1.0)); g.add(at(rbox(0.22, 0.16, 0.34, '#1d1b1f', 0.05), 0, -0.66, 0.06)); santa.add(g); legs.push(g); }
  const sack = ink(ball(0.55, '#8a5a33', { rough: 0.95, coat: 0 }), 1.06); sack.scale.set(1, 1.15, 0.9); sack.position.set(-0.15, 1.55, -0.6); sBody.add(sack);
  prop(DS, santa); // moved between scenes in pose()
  const santaPose = (sc, x, z, yaw, t, o = {}) => { if (santa.parent !== sc) sc.add(santa); santa.visible = true; const hop = o.hop ?? 0, s = o.s ?? 1.05;
    santa.position.set(x, (o.y ?? 0) + hop * Math.abs(Math.sin(t * 7.5)) * 0.45, z); santa.rotation.set(0, yaw, 0); santa.scale.setScalar(s * (o.pop ?? 1));
    sBody.rotation.z = 0.09 * Math.sin(t * 4.3) + (o.lean ?? 0); sBody.position.y = 0.04 * Math.sin(t * 9); sHead.rotation.y = 0.25 * Math.sin(t * 2.1);
    armL.rotation.z = 0.5 * Math.sin(t * 6 + 1) + (o.armsUp ?? 0); armR.rotation.z = -0.5 * Math.sin(t * 6) - (o.armsUp ?? 0); legs.forEach((g, i) => { g.rotation.x = (hop || o.walk ? 0.6 : 0.08) * Math.sin(t * 7.5 + i * Math.PI); }); sack.visible = o.sack ?? true; };

  // ---------- cast ----------
  const hero = castChar('me'), dex = castChar('dex'), gpa = castChar('lou'), mia = castChar('mia');
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkBob', shirt: '#2a9d8f', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c', hat: 'beanie', hatColor: '#e63946' });
  const K2 = makeChar({ name: 'k2', skin: PAL.skins[4], hair: '#b5451d', hair2: '#d05a2a', style: 'blkLong', shirt: '#9b5de5', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const ALL = [hero, dex, gpa, mia, mom, K1, K2];
  const E = makeWorld({ W, H, num: 54, SENT, WORDS, VDUR, cast: ALL, props: PROPS, stages: [IN, DY],
    hot: ['draw', 'life', 'christmas', 'crayons', 'mountain', 'presents', 'empty', 'santa', 'inside', 'wobbly', 'noodle', 'real', 'sack', 'window', 'every', 'rooftops', 'snow', 'last', 'grandpa', 'lights', 'tree', 'waiting', 'thinking', 'alone', 'stayed', 'wrapping', 'strangest', 'catalogue'] });
  const { S0, S1, D, MID, WT, place, P, close, camLerp, shoot, items, say, sitOn } = E;
  const pileIn = (t, a, b) => PILE.forEach((p, i) => { const t0 = lerp(a, b, i / PILE.length), k = backOut(clamp((t - t0) / 0.25)); p.visible = t > t0; p.scale.setScalar(Math.max(0.001, k) * (1 - Math.floor(i / 6) * 0.08)); });
  const pileAll = (lidsOff = false) => PILE.forEach((p) => { p.visible = true; p.scale.setScalar(1); p.userData.lid.visible = !lidsOff; });
  const floorDraw = (c, t, x, z, e, sheet, seed) => { sitOn(c, x, z, 0, 0.05); P(c, t, e, gesture('hold', t, -1, 99), seed, { sit: 1, lean: 0.35, nod: 0.35 }); sheet.visible = true; sheet.position.set(x, 0.04, z + 0.85); };
  const night = (k) => { WIN.forEach((w) => { w.material.emissiveIntensity = 0.9 * k; }); lou_lights.forEach((l) => { l.material.emissiveIntensity = 1.2 * k; }); };

  // 0 + 15. hook: Dex draws a present and it POPS out of the paper (frame 0 = the rule happening), then: he stole the crayons
  const hook = (t, a, b, back) => { const b1 = back ? 1e9 : WT(0, 'so', 0, 0.5);
    if (t < b1) { floorDraw(dex, t, -0.2, 0.0, [[a, 'smug'], [a + 0.5, 'excited']], sheetP, 4); E.inHand(dex, crayon, -0.4, 0.55, 0.6, 0.5); const p = OPEN; p.visible = true; p.userData.lid.visible = true; p.userData.lid.position.y = 0.53;
      const k = backOut(clamp((t - a + 0.12) / 0.35)); p.scale.setScalar(Math.max(0.001, k) * 1.1); p.position.set(0.5, 0.05 + 0.4 * (1 - k), 1.2); E.spark(p, t, a);
      E.label = back ? 'WHAT WOULD YOU DRAW?' : 'DRAWINGS COME TO LIFE'; camLerp(IN, t, a, b, V(3.0, 1.9, 4.4), V(2.7, 1.8, 3.9), V(0.2, 0.8, 0.6), V(0.2, 0.8, 0.6), 0.02); IN.focus(3.2, 0.001); items(dex); }
    else { const u = seg(t, b1, b); place(dex, -3.2 + 2.0 * u, -1.2 + 1.0 * u, 1.0); dex.pose({ t, gait: 1, dist: 2.2 * u, blink: autoBlink(t, 4), ...exprAt(t, [[b1, 'smug']]), ...mixPose(gesture('hold', t, b1 - 0.2, 4)) }); E.inHand(dex, crayons, -0.5, 0.95, 0.45);
      E.label = 'HE STOLE THE CRAYONS'; camLerp(IN, t, b1, b, V(-0.4, 1.8, 3.6), V(-0.8, 1.7, 3.2), V(-2.6, 1.2, -0.8), V(-1.8, 1.2, -0.4), 0.03); IN.focus(4, 0.001); items(dex); } };
  E.shot(0, IN, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. Dex drew a mountain of presents. shiny paper, giant bows.
  E.shot(S0(1), IN, (t) => { pileIn(t, S0(1) + 0.2, MID(1, 0.8)); floorDraw(dex, t, 0.6, 0.3, [[S0(1), 'excited'], [MID(1, 0.5), 'proud']], sheetP, 4); E.inHand(dex, crayon, -0.4, 0.55, 0.6, 0.5);
    E.label = t < WT(1, 'shiny', 0, 0.55) ? 'A MOUNTAIN OF PRESENTS' : 'SHINY PAPER. GIANT BOWS.'; camLerp(IN, t, S0(1), S1(1) + 0.3, V(1.2, 2.2, 5.4), V(1.4, 2.6, 4.4), V(1.6, 1.0, -2.2), V(1.8, 1.2, -2.4), 0.02); IN.focus(5, 0.0008); items(dex); });
  // 2. then we opened one. empty. every single box was empty.
  E.shot(S0(2), IN, (t) => { const b1 = WT(2, 'empty', 0, 0.4), b2 = WT(2, 'every', 0, 0.6); pileAll(t > b2);
    place(hero, 0.0, 0.3, 0.6); P(hero, t, [[S0(2), 'excited'], [b1, 'shock']], gesture(t < b1 ? 'hold' : 'holdHead', t, t < b1 ? S0(2) : b1, 2), 1); place(dex, -0.9, 0.7, 0.5); P(dex, t, [[S0(2), 'excited'], [b1, 'confused']], t > b2 ? gesture('shrug', t, b2, 2) : null, 4);
    OPEN.visible = true; OPEN.scale.setScalar(1.1); OPEN.position.set(0.7, 0, 1.3); const lk = seg(t, MID(2, 0.15), MID(2, 0.15) + 0.35); OPEN.userData.lid.position.set(0.6 * lk, 0.53 + 1.4 * Math.sin(Math.PI * Math.min(lk, 1) * 0.5) - 1.2 * lk * lk, 0); OPEN.userData.lid.rotation.z = -2.2 * lk;
    E.label = t < b1 ? 'WE OPENED ONE' : t < b2 ? 'EMPTY' : 'EVERY. SINGLE. BOX.';
    if (t < b2) camLerp(IN, t, S0(2), b2, V(0.9, 2.6, 2.8), V(0.8, 2.4, 2.3), V(0.7, 0.3, 1.3), V(0.7, 0.2, 1.3), 0.02); else camLerp(IN, t, b2, S1(2) + 0.3, V(1.8, 2.0, 4.8), V(1.6, 2.2, 4.2), V(1.8, 0.8, -2.2), V(1.8, 0.8, -2.2), 0.02);
    IN.focus(t < b2 ? 2.4 : 5, 0.001); items(hero, dex); });
  // 3. so I had a better idea. I'd draw Santa himself. Santa would know what goes inside.
  E.shot(S0(3), IN, (t) => { const b1 = WT(3, 'santa', 0, 0.45); pileAll(true);
    floorDraw(hero, t, 0.4, 0.2, [[S0(3), 'determined'], [b1, 'smug']], sheetS, 1); E.inHand(hero, crayon, -0.4, 0.55, 0.6, 0.5);
    E.label = t < b1 ? 'A BETTER IDEA' : 'DRAW SANTA HIMSELF'; if (t < b1) close(IN, hero, t, S0(3), b1, 3.0, 2.6, 0.4, 0.1); else camLerp(IN, t, b1, S1(3) + 0.3, V(0.5, 1.7, 2.9), V(0.45, 1.5, 2.6), V(0.4, 0.3, 0.9), V(0.4, 0.4, 0.8), 0.01);
    IN.focus(t < b1 ? 3 : 2, 0.0012); items(hero); });
  // 4. I'm bad at drawing. he came out wobbly, with noodle arms. but he was real. and he had a sack.
  E.shot(S0(4), IN, (t) => { const b0 = WT(4, 'he', 0, 0.25), b1 = WT(4, 'noodle', 0, 0.45), b2 = WT(4, 'but', 0, 0.65), b3 = WT(4, 'and', 1, 0.85);
    sheetS.visible = true; sheetS.position.set(0.4, 0.04, 1.05); const pop = backOut(clamp((t - b0) / 0.4));
    place(hero, -1.0, 1.6, 0.5); P(hero, t, [[S0(4), 'embarrassed'], [b0, 'shock'], [b2, 'excited']], gesture(t < b2 ? 'flinch' : 'cheer', t, t < b2 ? b0 : b2, 2), 1);
    if (t > b0) { santaPose(IS, 0.6, 0.6, 0.3, t, { pop: Math.max(0.001, pop), sack: t > b3, armsUp: t > b1 && t < b2 ? 0.8 : 0 }); E.spark(santa, t, b0); E.flash(t, b0, 0.5); }
    E.label = t < b0 ? "I'M BAD AT DRAWING" : t < b1 ? 'WOBBLY' : t < b2 ? 'NOODLE ARMS' : t < b3 ? 'BUT HE WAS REAL' : 'AND A SACK';
    if (t < b0) camLerp(IN, t, S0(4), b0, V(0.6, 2.0, 1.8), V(0.5, 1.8, 1.7), V(0.4, 0.0, 1.0), V(0.4, 0.2, 1.0), 0.01); else camLerp(IN, t, b0, S1(4) + 0.3, V(0.2, 1.9, 5.4), V(0.3, 1.8, 4.6), V(0.4, 1.4, 0.4), V(0.4, 1.5, 0.4), 0.02);
    IN.focus(t < b0 ? 1.5 : 4.4, 0.001); items(hero); });
  // 5. he jumped out the window (indoor) and grabbed every present on our street (outside, presents fly into the sack)
  E.shot(S0(5), IN, (t) => { const b1 = WT(5, 'and', 0, 0.4); const u = seg(t, S0(5), b1);
    if (t < b1) { santaPose(IS, lerp(0.6, 3.4, u), lerp(0.6, -4.2, u), Math.atan2(2.8, -4.8), t, { hop: 1, y: 2.0 * Math.sin(Math.PI * u) }); place(hero, -1.0, 1.6, 0.9); P(hero, t, [[S0(5), 'shock']], gesture('point', t, S0(5) + 0.2, 2), 1); place(dex, 1.6, 1.4, -0.2); P(dex, t, [[S0(5), 'terrified']], gesture('flinch', t, S0(5) + 0.1, 2), 4);
      E.label = 'OUT THE WINDOW'; camLerp(IN, t, S0(5), b1, V(-0.4, 1.9, 5.4), V(-0.6, 2.0, 5.0), V(1.6, 1.8, -2.4), V(2.6, 2.4, -4.0), 0.02); IN.focus(6, 0.0008); items(hero, dex); }
    else { E.stage = DY; } });
  E.shot(WT(5, 'and', 0, 0.4), DY, (t) => { const t0 = WT(5, 'and', 0, 0.4), u = seg(t, t0, S1(5) + 0.3); const z = lerp(40, 8, u); santaPose(DS, 4.0, z, Math.PI, t, { hop: 1, y: 0.2 });
    PORCH.forEach((p) => { const pz = p.position.z; p.visible = pz < z - 0.5 || pz > 40 ? false : true; if (pz > 38) p.visible = false; if (pz < z + 0.2 && pz > z - 2.5) { p.visible = true; } }); PORCH.forEach((p) => { if (p.position.z > z) p.visible = false; else p.visible = true; });
    E.label = 'EVERY PRESENT ON OUR STREET'; camLerp(DY, t, t0, S1(5) + 0.3, V(-2.6, 3.0, z - 9), V(-2.4, 3.0, z - 9), V(4.0, 1.4, z), V(4.0, 1.4, z), 0.02); DY.focus(9, 0.0006); items(); });
  // 6. we chased him over the rooftops, through the snow, all the way to the last house.
  E.shot(S0(6), DY, (t) => { const b1 = WT(6, 'through', 0, 0.4), b2 = WT(6, 'all', 0, 0.7);
    if (t < b1) { const u = seg(t, S0(6), b1); const zz = lerp(-10, 11, u), ridge = ridgeY + 0.05; santaPose(DS, RX, zz, 0, t, { hop: 1, y: ridge - 0.25 + 0.2 * Math.sin(u * Math.PI * 3) });
      E.label = 'OVER THE ROOFTOPS'; shoot(DY, V(RX - 14, 5.5, zz - 6), V(RX, ridge, zz + 1), t, 0.04); DY.focus(15, 0.0005); items(); }
    else if (t < b2) { const u = seg(t, b1, b2); [[hero, -1.0], [dex, 1.0]].forEach(([c, dx], i) => { place(c, -4 + dx, -20 + 10 * u + i * 0.6, 0); c.pose({ t, run: 1, gait: 1, dist: 9 * u + i, blink: autoBlink(t, i + 1), ...exprAt(t, [[b1, i ? 'angry' : 'determined']]) }); });
      E.label = 'THROUGH THE SNOW'; camLerp(DY, t, b1, b2, V(-1.2, 2.2, -8), V(-1.2, 2.3, -2), V(-4, 1.2, -20), V(-4, 1.2, -10), 0.05); DY.focus(7, 0.0008); items(hero, dex); }
    else { night(0); santaPose(DS, 4.2, GZ + 6, Math.PI, t, { walk: 1, y: 0 }); santa.position.z = lerp(GZ + 9, GZ + 5, seg(t, b2, S1(6))); E.label = 'THE LAST HOUSE'; camLerp(DY, t, b2, S1(6) + 0.3, V(1.0, 2.4, GZ + 20), V(1.4, 2.6, GZ + 17), V(2.0, 2.6, GZ), V(2.0, 2.8, GZ), 0.02); DY.focus(15, 0.0005); items(); } });
  // 7. Grandpa Lou's house. no lights. no tree. not one present.
  E.shot(S0(7), DY, (t) => { night(0); const b1 = WT(7, 'no', 0, 0.35); santaPose(DS, 4.6, GZ + 5.2, -0.6, t, {});
    E.label = t < b1 ? "GRANDPA LOU'S HOUSE" : t < WT(7, 'not', 0, 0.75) ? 'NO LIGHTS. NO TREE.' : 'NOT ONE PRESENT';
    camLerp(DY, t, S0(7), S1(7) + 0.3, V(2.0, 2.0, GZ + 13), V(2.0, 2.2, GZ + 10.5), V(2.0, 2.6, GZ), V(2.0, 2.8, GZ), 0.02); DY.focus(10, 0.0006); items(); });
  // 8. Santa dumped the whole sack under Grandpa's window. and just stood there, waiting.
  E.shot(S0(8), DY, (t) => { night(0); const b1 = WT(8, 'and', 0, 0.55); LPILE.forEach((p, i) => { const t0 = S0(8) + 0.3 + i * 0.08, k = backOut(clamp((t - t0) / 0.25)); p.visible = t > t0; p.scale.setScalar(Math.max(0.001, k) * 0.85); });
    santaPose(DS, -0.2, GZ + 2.2, t < S0(8) + 0.6 ? Math.PI * 0.9 : 0.25, t, { sack: t < S0(8) + 0.3, lean: t < b1 ? 0.25 : 0 }); [[hero, 3.6, GZ + 7.5, -0.4 + Math.PI], [dex, 5.0, GZ + 8.2, -0.6 + Math.PI]].forEach(([c, x, z, y], i) => { place(c, x, z, y); P(c, t, [[S0(8), i ? 'confused' : 'surprised']], null, i + 1); });
    E.label = t < b1 ? 'THE WHOLE SACK' : 'WAITING'; if (t < b1) camLerp(DY, t, S0(8), b1, V(2.4, 2.0, GZ + 8.4), V(2.0, 2.0, GZ + 7.4), V(-1.2, 1.2, GZ + 1.2), V(-1.2, 1.2, GZ + 1.2), 0.02); else close(DY, null || { root: santa, head: sHead, height: 2.6 }, t, b1, S1(8) + 0.3, 3.4, 3.0, 0.3, 0.0);
    DY.focus(6, 0.0008); items(hero, dex); });
  // 9. Grandpa opened the door, saw my wobbly Santa, and laughed. "What were you thinking about when you drew him?"
  E.shot(S0(9), DY, (t) => { night(0); const b1 = WT(9, 'laughed', 0, 0.45), b2 = WT(9, 'what', 0, 0.55); LPILE.forEach((p) => { p.visible = true; p.scale.setScalar(0.85); }); santaPose(DS, -0.2, GZ + 2.4, 0.25, t, { sack: false });
    place(gpa, 2.0, GZ + 0.9, 0, 1.2); P(gpa, t, [[S0(9), 'surprised'], [b1, 'laugh'], [b2, 'smile']], t > b1 && t < b2 ? gesture('clap', t, b1, 1.2) : t > b2 ? gesture('point', t, b2, 2) : null, 3); say(gpa, 'WHAT WERE YOU THINKING ABOUT?', t, b2, 1e9);
    place(hero, 2.6, GZ + 5.2, Math.PI - 0.2, 0.0); P(hero, t, [[S0(9), 'nervous']], null, 1);
    E.label = t < b2 ? 'GRANDPA LOU' : null; if (t < b2) camLerp(DY, t, S0(9), b2, V(3.2, 2.6, GZ + 7.0), V(3.0, 2.6, GZ + 6.2), V(1.4, 2.4, GZ + 1.6), V(1.6, 2.6, GZ + 1.2), 0.02); else close(DY, gpa, t, b2, S1(9) + 0.3, 3.4, 3.0, 0.25, 0.1);
    DY.focus(5, 0.0008); items(gpa); });
  // 10. I knew the answer. Grandpa. alone. on Christmas. (sepia insert: Grandpa alone in his armchair)
  E.shot(S0(10), DY, (t) => { night(0); const b1 = WT(10, 'grandpa', 0, 0.4); E.stage = DY;
    if (t < b1) { place(hero, 2.6, GZ + 5.2, Math.PI - 0.2, 0.0); P(hero, t, [[S0(10), 'sad']], null, 1); E.label = 'I KNEW THE ANSWER'; close(DY, hero, t, S0(10), b1, 3.0, 2.6, 0.3, 0.1); DY.focus(3.4, 0.001); items(hero); } });
  E.shot(WT(10, 'grandpa', 0, 0.4), IN, (t) => { const t0 = WT(10, 'grandpa', 0, 0.4); IN.grade({ sepia: 0.55 }); sitOn(gpa, 40, -1.6, 0, 0.55); P(gpa, t, [[t0, 'sad']], gesture('slump', t, t0 - 0.3, 6), 3, { sit: 1 });
    E.label = t < WT(10, 'alone', 0, 0.6) ? 'GRANDPA.' : t < WT(10, 'on', 0, 0.8) ? 'ALONE.' : 'ON CHRISTMAS.'; camLerp(IN, t, t0, S1(10) + 0.3, V(40.6, 2.0, 3.6), V(40.5, 1.9, 2.8), V(40, 1.2, -1.6), V(40, 1.2, -1.6), 0.01); IN.focus(4.4, 0.001); items(); });
  // 11. "drawings don't do what you draw," he said. "they do what you were thinking."
  E.shot(S0(11), DY, (t) => { night(0); const b1 = WT(11, 'they', 0, 0.6); LPILE.forEach((p) => { p.visible = true; p.scale.setScalar(0.85); });
    place(gpa, 2.0, GZ + 0.9, 0, 1.2); P(gpa, t, [[S0(11), 'smile'], [b1, 'happy']], gesture(t < b1 ? 'shakeNo' : 'think', t, t < b1 ? S0(11) : b1, 1.5), 3);
    say(gpa, t < b1 ? "THEY DON'T DO WHAT YOU DRAW" : 'THEY DO WHAT YOU WERE THINKING', t, t < b1 ? S0(11) + 0.1 : b1, 1e9, t < b1 ? '#0E1630' : '#c77d00');
    E.label = t < b1 ? null : 'WHAT YOU WERE THINKING'; close(DY, gpa, t, S0(11), S1(11) + 0.3, 3.2, 2.7, -0.3, 0.1); DY.focus(4, 0.001); items(gpa); });
  // 12. so the whole street came for their presents. and stayed. and Dex's empty boxes?
  E.shot(S0(12), DY, (t) => { const b1 = WT(12, 'stayed', 0, 0.5), b2 = WT(12, 'and', 1, 0.7); night(seg(t, b1 - 0.3, b1 + 0.3)); santaPose(DS, -2.8, GZ + 3.2, 0.5, t, { sack: false, armsUp: t > b1 ? 1.0 : 0 });
    LPILE.forEach((p, i) => { p.visible = i > 3 || t < MID(12, 0.25); p.scale.setScalar(0.85); });
    if (t < b2) { [[gpa, 2.0, GZ + 1.4, 0, 'joy', 'cheer'], [mom, 0.2, GZ + 3.4, 0.6, 'happy', 'wave'], [K1, -1.0, GZ + 4.8, 0.3, 'excited', 'jump'], [mia, 3.6, GZ + 4.0, -0.4, 'happy', 'clap'], [K2, 5.0, GZ + 3.2, -0.6, 'smile', 'wave'], [hero, 2.4, GZ + 5.0, 0.1, 'joy', 'cheer']].forEach(([c, x, z, y, e, g], i) => {
        place(c, x, z, c === gpa ? 0 : Math.PI + y, c === gpa ? 1.2 : 0); P(c, t, [[S0(12), e]], gesture(g, t, b1 + 0.1 * i, 3), i + 2); });
      E.label = t < b1 ? 'THE WHOLE STREET CAME' : 'AND STAYED'; camLerp(DY, t, S0(12), b2, V(2.4, 3.4, GZ + 13), V(2.2, 3.0, GZ + 11), V(1.8, 1.8, GZ + 2), V(1.8, 2.0, GZ + 2), 0.02); DY.focus(10, 0.0006); items(gpa, mom, K1, mia, K2, hero); }
    else { place(dex, 6.4, GZ + 6.0, Math.PI + 0.6); P(dex, t, [[b2, 'embarrassed']], gesture('hold', t, b2 - 0.2, 4), 4); OPEN.visible = true; if (OPEN.parent !== DS) DS.add(OPEN); E.inHand(dex, OPEN, -0.05, 0.75, 0.55); OPEN.scale.setScalar(0.8); OPEN.userData.lid.visible = false;
      E.label = "AND DEX'S EMPTY BOXES?"; close(DY, dex, t, b2, S1(12) + 0.3, 3.2, 2.8, -0.35, 0.1); DY.focus(3.6, 0.001); items(dex); } });
  // 13. he'd only been thinking about the wrapping.
  E.shot(S0(13), DY, (t) => { night(1); place(dex, 6.4, GZ + 6.0, Math.PI + 0.6); P(dex, t, [[S0(13), 'embarrassed'], [MID(13, 0.6), 'smile']], gesture('shrug', t, MID(13, 0.3), 2), 4); if (OPEN.parent !== DS) DS.add(OPEN); OPEN.visible = true; E.inHand(dex, OPEN, -0.05, 0.75, 0.55); OPEN.scale.setScalar(0.8); OPEN.userData.lid.visible = false;
    E.label = 'ONLY THE WRAPPING'; close(DY, dex, t, S0(13), S1(13) + 0.3, 2.9, 2.5, -0.35, 0.1); DY.focus(3.4, 0.001); items(dex); });
  // 14. but that wasn't the strangest world in the catalogue (Santa waves at the lit house)
  E.shot(S0(14), DY, (t) => { night(1); santaPose(DS, 2.0, GZ + 4.0, 0.1, t, { sack: false, armsUp: 0.3 }); E.label = 'NOT THE STRANGEST WORLD';
    camLerp(DY, t, S0(14), S1(14) + 0.3, V(2.0, 2.4, GZ + 11), V(2.0, 2.2, GZ + 9.4), V(2.0, 2.2, GZ + 3), V(2.0, 2.0, GZ + 3), 0.02); DY.focus(6, 0.0008); items(); });
  E.shot(S0(15), IN, (t) => { if (OPEN.parent !== IS) IS.add(OPEN); hook(t, S0(15), DURATION, true); });

  return E.finish({ reset: () => { IN.grade({ sepia: 0 }); night(0); if (OPEN.parent !== IS) IS.add(OPEN); OPEN.userData.lid.visible = true; OPEN.userData.lid.position.set(0, 0.53, 0); OPEN.userData.lid.rotation.set(0, 0, 0); OPEN.scale.setScalar(1);
    PILE.forEach((p) => { p.userData.lid.visible = true; p.scale.setScalar(1); }); town.update(0); } });
}
