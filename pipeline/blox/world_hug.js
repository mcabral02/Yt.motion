// World #51 of Curio's Catalogue: "when someone hugs you, you get their strongest memory" (Christmas, PREMISES #19).
// Nobody hugs Grandpa Lou (40 years, no hugs). Christmas Eve the hero hugs him by surprise and gets HALF a memory: a frozen lake,
// a girl in a red scarf, Grandpa falling through the ice. Mia finds the scarf in Mom's album: the girl was Grandma (Mom was two
// when she died). Grandpa was saving it for Mom: on Christmas night he hugs her and she sees her mother pull him out of the ice.
// First episode on the studio engine (world.js) + cast.js.
import { THREE, tex, makeStage, makeChar, room, rbox, ball, cyl, at, rot, mat, textTex, decal, gesture, autoBlink, exprAt, logoTex, seg, lerp, clamp, PAL } from './kit.js';
import { castChar } from './cast.js';
import { makeWorld, V } from './world.js';
import { SENT, WORDS, VDUR } from './hug_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;

// polaroid memory card drawn in 2D: 'lake' = ice, hole, a falling figure, girl with red scarf; 'cake' = birthday cake
function memoryCard(c, x, y, s, kind, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -0.06); c.globalAlpha = o.alpha ?? 1; const w = s, h = s * 1.15;
  if (o.torn) { c.beginPath(); c.moveTo(-w / 2 - 9, -h / 2 - 9); c.lineTo(w * 0.05, -h / 2 - 9); for (let k = 0; k <= 10; k++) c.lineTo(w * (0.05 + ((k % 2) ? 0.06 : -0.04)), -h / 2 + h * k / 10); c.lineTo(-w / 2 - 9, h / 2 + 9); c.closePath(); c.clip(); }
  c.fillStyle = '#fbf7ee'; c.strokeStyle = '#0b0f1e'; c.lineWidth = s * 0.02; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, s * 0.03); c.fill(); c.stroke();
  const iw = w * 0.86, ih = w * 0.8, ix = -iw / 2, iy = -h / 2 + w * 0.07; c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip();
  if (kind === 'lake') {
    const g = c.createLinearGradient(0, iy, 0, iy + ih); g.addColorStop(0, '#9fb8cf'); g.addColorStop(0.45, '#dfe9f2'); g.addColorStop(1, '#b9d3e6'); c.fillStyle = g; c.fillRect(ix, iy, iw, ih);
    c.fillStyle = '#4a6a5a'; for (let k = 0; k < 7; k++) { const px = ix + iw * (0.05 + k * 0.15), py = iy + ih * 0.42; c.beginPath(); c.moveTo(px, py - ih * 0.22); c.lineTo(px - iw * 0.06, py); c.lineTo(px + iw * 0.06, py); c.fill(); }
    c.fillStyle = '#1d2a3a'; c.beginPath(); c.ellipse(ix + iw * 0.58, iy + ih * 0.72, iw * 0.15, ih * 0.06, 0, 0, 7); c.fill();
    c.fillStyle = '#5a3a22'; c.fillRect(ix + iw * 0.55, iy + ih * 0.6, iw * 0.06, ih * 0.1); c.fillStyle = '#e8b98f'; c.fillRect(ix + iw * 0.555, iy + ih * 0.55, iw * 0.05, ih * 0.05);
    if (o.girl !== false) { c.fillStyle = '#3d5a80'; c.fillRect(ix + iw * 0.2, iy + ih * 0.56, iw * 0.07, ih * 0.18); c.fillStyle = '#d62828'; c.fillRect(ix + iw * 0.19, iy + ih * 0.55, iw * 0.09, ih * 0.035); c.fillRect(ix + iw * 0.25, iy + ih * 0.56, iw * 0.025, ih * 0.08); c.fillStyle = '#f3d2a8'; c.fillRect(ix + iw * 0.205, iy + ih * 0.5, iw * 0.06, ih * 0.05); c.fillStyle = '#2b1d14'; c.fillRect(ix + iw * 0.2, iy + ih * 0.48, iw * 0.07, ih * 0.025); }
  } else { c.fillStyle = '#f2c48a'; c.fillRect(ix, iy, iw, ih); c.fillStyle = '#f4f1ea'; c.fillRect(ix + iw * 0.25, iy + ih * 0.5, iw * 0.5, ih * 0.3); c.fillStyle = '#e0607e'; c.fillRect(ix + iw * 0.25, iy + ih * 0.5, iw * 0.5, ih * 0.06); for (let k = 0; k < 5; k++) { c.fillStyle = '#4FD6E8'; c.fillRect(ix + iw * (0.3 + k * 0.1), iy + ih * 0.38, iw * 0.025, ih * 0.12); c.fillStyle = '#FFB547'; c.beginPath(); c.arc(ix + iw * (0.3125 + k * 0.1), iy + ih * 0.36, iw * 0.018, 0, 7); c.fill(); } }
  c.restore();
  if (o.text) { c.fillStyle = '#0b0f1e'; c.font = `900 ${s * 0.09}px Nunito`; c.textAlign = 'center'; c.fillText(o.text, o.torn ? -w * 0.22 : 0, h / 2 - s * 0.07); }
  c.restore();
}

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 22, dof: true, sky1: '#9fb2c6', sky2: '#e6edf3', fog: '#dfe7ee' });
  const R = DY.renderer;
  const IN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 12, dof: true });
  DY.expo = 1.05; IN.expo = 0.95;
  const DS = DY.scene, IS = IN.scene;
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const put = (sc, m, x, y, z) => { m.position.set(x, y, z); sc.add(m); return m; };
  const logoOn = (sc, x, y, z, s = 1.15) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); sc.add(g); };
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16, y = 4.6) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); sc.add(p); return p; };
  const xtree = (sc, x, z, s = 1) => { const g = new THREE.Group(); g.add(at(cyl(0.12, 0.14, 0.5, '#6b4a2f'), 0, 0.25, 0)); [[1.1, 1.3, 0.9], [0.85, 1.1, 1.75], [0.55, 0.9, 2.45]].forEach(([r, h, y]) => g.add(at(cyl(0.05, r, h, '#2f7d38', { rough: 0.8 }), 0, y, 0)));
    for (let k = 0; k < 14; k++) { const a = k * 2.4, y = 0.75 + (k % 7) * 0.3, r = 1.0 - (y - 0.6) * 0.33; g.add(at(ball(0.08, ['#e63946', '#FFB547', '#4FD6E8'][k % 3], { emissive: ['#e63946', '#FFB547', '#4FD6E8'][k % 3], ei: 0.6 }), Math.cos(a) * r, y, Math.sin(a) * r)); }
    g.add(at(ball(0.16, '#FFD23F', { emissive: '#FFD23F', ei: 1.2 }), 0, 3.0, 0)); g.scale.setScalar(s); g.position.set(x, 0, z); sc.add(g); return g; };

  // ---------- frozen lake (DY, memory flashback; graded sepia-blue) ----------
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat('#eef2f6', { rough: 0.95, coat: 0 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; DS.add(g); }
  put(DS, cyl(14, 14, 0.06, '#bcd8ea', { rough: 0.15, coat: 1 }), 0, 0.03, -4);
  for (let k = 0; k < 7; k++) put(DS, rot(rbox(0.04, 0.02, 1.2 + k * 0.3, '#f4f8fb', 0.01, { cast: false }), 0, k * 0.9, 0), 0.6 + Math.cos(k) * 1.6, 0.07, -1 + Math.sin(k) * 1.3);
  const hole = put(DS, cyl(1.05, 1.05, 0.08, '#16222e', { rough: 0.1, coat: 1 }), 0.6, 0.05, -1.0);
  for (let k = 0; k < 9; k++) put(DS, rot(rbox(0.5, 0.12, 0.35, '#e6f1f8', 0.04), 0, k * 0.7, 0.1), 0.6 + Math.cos(k * 0.7) * 1.15, 0.08, -1.0 + Math.sin(k * 0.7) * 1.15);
  for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, r = 17 + (k % 3) * 2.5, x = Math.cos(a) * r, z = -4 + Math.sin(a) * r; if (z > 6) continue; const pg = new THREE.Group(); pg.add(at(cyl(0.2, 0.25, 1.2, '#5a3a22'), 0, 0.6, 0)); [[2.2, 2.4, 2.0], [1.7, 2.0, 3.4], [1.1, 1.8, 4.7]].forEach(([r2, h, y]) => pg.add(at(cyl(0.05, r2, h, '#3f6b54', { rough: 0.85 }), 0, y, 0))); pg.add(at(cyl(0.05, 1.0, 0.5, '#f4f8fb'), 0, 5.4, 0)); pg.scale.setScalar(1 + (k % 4) * 0.2); pg.position.set(x, 0, z); DS.add(pg); }
  put(DS, rbox(2.6, 0.2, 0.6, '#7a4a2a', 0.05), -5.5, 0.6, 4); for (const s of [-1, 1]) put(DS, rbox(0.15, 0.6, 0.15, '#5a3a22', 0.03), -5.5 + s * 1.1, 0.3, 4);
  logoOn(DS, -5.5, 1.6, 4.0, 0.8);

  // ---------- living room at Christmas (x=0) ----------
  room(IS, { w: 14, d: 10, window: 'back', winX: 3.4, wall: '#d9c8a8', floor: '#8a5a33' }); light(IS, 0, 1, '#ffe0b8', 13); const fire = light(IS, -4.4, -3.4, '#ff9a3c', 6, 1.0);
  xtree(IS, 5.0, -3.4, 1.0);
  put(IS, rbox(2.6, 2.2, 0.8, '#a8553a', 0.04, { map: tex('brick', 3, 3), bump: 2, rough: 0.85, coat: 0 }), -4.4, 1.1, -4.55); put(IS, rbox(1.3, 1.0, 0.3, '#1d1b1f', 0.04), -4.4, 0.6, -4.15); put(IS, rbox(0.9, 0.35, 0.2, '#ff8c2a', 0.05, { emissive: '#ff6a00', ei: 1.4 }), -4.4, 0.3, -4.05);
  put(IS, rbox(3.0, 0.16, 0.9, '#6b4a2f', 0.03), -4.4, 2.25, -4.5); for (const [x, c] of [[-5.3, '#d62828'], [-4.4, '#2f7d38'], [-3.5, '#FFB547']]) { put(IS, rbox(0.42, 0.6, 0.16, c, 0.06), x, 1.85, -4.0); put(IS, rbox(0.46, 0.14, 0.18, '#f4f1ea', 0.04), x, 2.12, -4.0); }
  const chair = new THREE.Group(); chair.add(at(rbox(1.5, 0.5, 1.4, '#7a2f3a', 0.15), 0, 0.45, 0)); chair.add(at(rbox(1.5, 1.4, 0.35, '#7a2f3a', 0.15), 0, 1.15, -0.55)); for (const s of [-1, 1]) chair.add(at(rbox(0.3, 0.8, 1.4, '#6a2632', 0.12), s * 0.75, 0.75, 0)); chair.position.set(-1.6, 0, -2.4); chair.rotation.y = 0.35; IS.add(chair);
  const couch = new THREE.Group(); couch.add(at(rbox(3.6, 0.5, 1.3, '#3f6b8a', 0.15), 0, 0.45, 0)); couch.add(at(rbox(3.6, 1.1, 0.35, '#3f6b8a', 0.15), 0, 1.0, -0.5)); for (const s of [-1, 1]) couch.add(at(rbox(0.35, 0.8, 1.3, '#355b76', 0.12), s * 1.8, 0.7, 0)); couch.position.set(2.2, 0, 1.2); couch.rotation.y = Math.PI; IS.add(couch);
  put(IS, sign('MERRY CHRISTMAS', '#a3202a', '#FFD23F', 3.2, 0.55, 0.6), -0.6, 3.9, -4.88); logoOn(IS, 1.4, 2.8, -4.86, 0.8);
  for (let k = 0; k < 11; k++) put(IS, ball(0.08, ['#e63946', '#FFB547', '#4FD6E8'][k % 3], { emissive: ['#e63946', '#FFB547', '#4FD6E8'][k % 3], ei: 0.8 }), -6 + k * 1.2, 4.6 + 0.12 * Math.sin(k * 1.7), -4.8);
  for (const [x, z, c] of [[4.3, -2.6, '#e63946'], [5.6, -2.4, '#4FD6E8'], [4.9, -2.1, '#FFB547']]) { put(IS, rbox(0.5, 0.4, 0.5, c, 0.04), x, 0.2, z); put(IS, rbox(0.52, 0.06, 0.12, '#f4f1ea', 0.02), x, 0.42, z); }
  // photo album (open book; right page = the red scarf photo)
  const album = new THREE.Group(); album.add(at(rbox(1.2, 0.06, 0.8, '#6b2a2a', 0.02), 0, 0, 0)); album.add(at(rbox(0.56, 0.02, 0.74, '#f4ecd8', 0.01), -0.29, 0.04, 0)); album.add(at(rbox(0.56, 0.02, 0.74, '#f4ecd8', 0.01), 0.29, 0.04, 0));
  const ph = decal(textTex((c, w, h) => memoryCard(c, w / 2, h / 2, w * 0.82, 'lake', { rot: 0, text: '1984' }), 256, 300), 0.42, 0.5); ph.rotation.x = -Math.PI / 2; ph.position.set(0.29, 0.06, 0); album.add(ph);
  const ph2 = decal(textTex((c, w, h) => { c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9b48a'; c.fillRect(w * 0.08, h * 0.06, w * 0.84, h * 0.7); c.fillStyle = '#d62828'; c.fillRect(w * 0.3, h * 0.42, w * 0.4, h * 0.08); c.fillStyle = '#f3d2a8'; c.beginPath(); c.arc(w * 0.5, h * 0.3, w * 0.14, 0, 7); c.fill(); c.fillStyle = '#2b1d14'; c.fillRect(w * 0.34, h * 0.13, w * 0.32, h * 0.08); }, 256, 300), 0.42, 0.5);
  ph2.rotation.x = -Math.PI / 2; ph2.position.set(-0.29, 0.06, 0); album.add(ph2); IS.add(album);
  const scarf = new THREE.Group(); scarf.add(rbox(0.9, 0.12, 0.3, '#d62828', 0.05)); for (let k = 0; k < 4; k++) scarf.add(at(rbox(0.05, 0.12, 0.08, '#f4f1ea', 0.01), -0.4 + k * 0.27, 0, 0.18)); IS.add(scarf);

  // ---------- cast ----------
  const hero = castChar('me'), mia = castChar('mia'), gpa = castChar('lou'), dex = castChar('dex');
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#6b3f22', hair2: '#8a5a33', style: 'blkBob', shirt: '#9b5de5', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const young = makeChar({ name: 'young', skin: PAL.skins[1], hair: '#5a3a22', hair2: '#6b4a2f', style: 'blkSwoop', shirt: '#2f7d38', top: 'jacket', inner: '#f4f1ea', face: 'blkWide', pants: '#5a4632' });
  const girl = makeChar({ name: 'girl', skin: PAL.skins[0], hair: '#2b1d14', hair2: '#4a2f1b', style: 'blkLong', shirt: '#3d5a80', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#2b2b33' });
  { girl.torso.add(at(rbox(1.5, 0.42, 1.25, '#d62828', 0.14), 0, 2.02, 0.02)); girl.torso.add(rot(at(rbox(0.42, 1.1, 0.14, '#d62828', 0.06), 0.42, 1.45, 0.6), 0, 0, 0.12)); }
  const ALL = [hero, mia, gpa, dex, mom, young, girl];
  const E = makeWorld({ W, H, num: 51, SENT, WORDS, VDUR, cast: ALL, props: [album, scarf], stages: [IN, DY],
    hot: ['hugs', 'memory', 'grandpa', 'forty', 'hiding', 'christmas', 'hugged', 'lake', 'scarf', 'ice', 'yours', 'half', 'girl', 'album', 'grandma', 'two', 'saving', 'mom', 'mother', 'cried', 'strangest', 'catalogue'] });
  const { S0, S1, D, MID, WT, place, P, close, camLerp, shoot, items, say, tag, flow, sitOn } = E;
  let card = null; // [kind, alpha, opts]
  const lakeGrade = (on) => DY.grade({ sepia: on ? 0.5 : 0, tint: on ? '#dfe8ff' : '#ffffff', vig: on ? 0.45 : 0.3 });
  const hug = (a, b, x, z, yaw, t, t0, ea, eb, sa = 1, sb = 2) => { // a faces +yaw, b faces back; arms wrap (hold)
    const d = 0.32 * (a.height + b.height) / 2.34; place(a, x - Math.sin(yaw) * d, z - Math.cos(yaw) * d, yaw); place(b, x + Math.sin(yaw) * d, z + Math.cos(yaw) * d, yaw + Math.PI);
    P(a, t, ea, gesture('hold', t, t0, 30), sa, { lean: 0.1 }); P(b, t, eb, gesture('hold', t, t0, 30), sb, { lean: 0.1 }); E.allow = [[a.name, b.name]]; };

  // 0 + 12. hook: Mia hugs me -> glowing orbs + her memory polaroid; then: nobody hugs Grandpa Lou (alone in his armchair)
  const hook = (t, a, b, back) => { const b1 = back ? 1e9 : WT(0, "that's", 0, 0.55);
    if (t < b1) { hug(mia, hero, -2.4, 1.6, 1.3, t, a - 1, [[a, 'happy']], [[a, 'surprised'], [a + 0.9, 'happy']], 2, 1); flow(mia, hero, '#FFB547', 'orbs'); card = ['cake', 1, { text: "MIA'S 7TH BIRTHDAY" }];
      E.label = back ? 'ONE HUG = ONE MEMORY' : t < MID(0, 0.25) ? 'ONE HUG = ONE MEMORY' : 'THEIR STRONGEST ONE';
      camLerp(IN, t, a, back ? b : b1, V(-2.0, 2.1, 6.0), V(-2.1, 2.0, 5.2), V(-2.4, 1.6, 1.6), V(-2.4, 1.6, 1.6), 0.02); IN.focus(3.8, 0.0009); items(mia, hero); }
    else { sitOn(gpa, -1.6, -2.4, 0.35, 0.7); gpa.pose({ t, sit: 1, blink: autoBlink(t, 9), ...exprAt(t, [[b1, 'neutral'], [b1 + 0.8, 'sad']]) });
      place(dex, 3.0, -0.6, -0.9); place(mom, 4.2, -1.4, -0.7); P(dex, t, [[b1, 'nervous']], null, 4); P(mom, t, [[b1, 'worried']], null, 5);
      E.label = 'NOBODY HUGS GRANDPA LOU'; camLerp(IN, t, b1, b, V(-0.2, 2.2, 3.8), V(-0.5, 2.0, 2.8), V(-1.5, 1.2, -2.3), V(-1.5, 1.2, -2.3), 0.02); IN.focus(5.2, 0.001); items(dex, mom); } };
  E.shot(0, IN, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. he hasn't hugged anyone in forty years (Dex walks in arms out, Grandpa: stop) ... everyone thinks he's hiding something
  E.shot(S0(1), IN, (t) => { const b1 = WT(1, 'everyone', 0, 0.55);
    if (t < b1) { place(gpa, -1.0, -1.6, 0.4); place(dex, 0.9, 0.2, -2.3); P(gpa, t, [[S0(1), 'suspicious']], gesture('stop', t, S0(1) + 0.4, D(1)), 9); P(dex, t, [[S0(1), 'happy'], [S0(1) + 0.7, 'embarrassed']], gesture(t < S0(1) + 0.8 ? 'armsOut' : 'shrug', t, S0(1), 1.6), 4);
      E.label = '40 YEARS. 0 HUGS.'; camLerp(IN, t, S0(1), b1, V(0.2, 2.2, 4.4), V(0.2, 2.1, 3.8), V(-0.4, 1.45, -1.0), V(-0.4, 1.45, -1.0), 0.02); IN.focus(4.2, 0.001); items(gpa, dex); }
    else { place(mom, 3.6, 0.2, -0.5); place(dex, 2.4, 0.6, 0.6); P(mom, t, [[b1, 'suspicious']], gesture('coverMouth', t, b1, 1.6), 5, { talk: 0.6 }); P(dex, t, [[b1, 'suspicious']], gesture('think', t, b1 + 0.1, 1.6), 4);
      E.label = 'HIDING SOMETHING?'; close(IN, mom, t, b1, S1(1) + 0.3, 4.2, 3.6, -0.55, 0.1); items(mom, dex); } });
  // 2. so on Christmas Eve, I hugged him before he could step back
  E.shot(S0(2), IN, (t) => { const b1 = WT(2, 'hugged', 0, 0.55);
    if (t < b1) { const u = clamp((t - S0(2)) / (b1 - S0(2))); place(gpa, -1.0, -1.6, 0.4); P(gpa, t, [[S0(2), 'neutral']], null, 9);
      place(hero, lerp(3.2, -0.45, u), lerp(1.4, -0.9, u), -2.2); hero.pose({ t, run: 1, gait: 1, dist: 4.4 * u, blink: autoBlink(t, 1), ...exprAt(t, [[S0(2), 'determined']]) });
      E.label = 'CHRISTMAS EVE'; shoot(IN, V(1.8, 1.7, 3.6), V(0.2, 1.2, -0.6), t, 0.04); IN.focus(4.2, 0.001); items(gpa); }
    else { hug(hero, gpa, -0.7, -1.25, -2.2, t, b1 - 0.2, [[b1, 'happy']], [[b1, 'shock']], 1, 9); E.flash(t, b1); flow(gpa, hero, '#4FD6E8', 'orbs'); E.label = 'GOTCHA';
      close(IN, gpa, t, b1, S1(2) + 0.3, 3.4, 2.8, 1.1, 0.4); items(gpa, hero); } });
  // 3. the memory: a frozen lake, a girl in a red scarf, Grandpa falling through the ice (DY, graded)
  E.shot(S0(3), DY, (t) => { lakeGrade(true); const b1 = WT(3, 'frozen', 0, 0.3), b2 = WT(3, 'girl', 0, 0.55), b3 = WT(3, 'grandpa', 0, 0.75), b4 = WT(3, 'falling', 0, 0.85);
    place(young, 0.6, -1.0, 0.6, -2.0 * seg(t, b4, b4 + 0.5)); P(young, t, [[S0(3), 'happy'], [b4 - 0.1, 'terrified']], gesture('panic', t, b4 - 0.1, 3), 3); place(girl, -2.6, 1.0, 0.9); P(girl, t, [[S0(3), 'happy'], [b4, 'shock']], gesture(t < b4 ? 'wave' : 'stop', t, t < b4 ? b2 : b4, 2), 6);
    E.label = t < b2 ? "GRANDPA'S MEMORY" : t < b3 ? 'A RED SCARF' : 'THE ICE';
    if (t < b2) camLerp(DY, t, S0(3), b2, V(-2, 5.5, 14), V(-1.6, 4.6, 11.5), V(0, 0.5, -2), V(0, 0.8, -1.5), 0.01);
    else if (t < b3) close(DY, girl, t, b2, b3, 3.2, 2.6, 0.3, 0.1); else camLerp(DY, t, b3, S1(3) + 0.3, V(2.8, 2.6, 3.8), V(2.4, 2.0, 3.0), V(0.6, 1.0, -1.0), V(0.6, 0.2, -1.0), 0.02);
    DY.focus(5, 0.0008); items(young, girl); E.allow = [['young', 'floor']]; });
  // 4. then he pushed me away: "Not you, kid. That one isn't yours."
  E.shot(S0(4), IN, (t) => { const b1 = WT(4, 'not', 0, 0.4); place(gpa, -1.0, -1.6, 0.4); place(hero, -0.2 - 0.8 * seg(t, S0(4), S0(4) + 0.4), -0.4 + 0.6 * seg(t, S0(4), S0(4) + 0.4), -2.6);
    P(gpa, t, [[S0(4), 'angry'], [b1, 'sad']], gesture(t < b1 ? 'stop' : 'shakeNo', t, t < b1 ? S0(4) : b1, 1.6), 9, { talk: t > b1 ? 0.7 : 0 }); P(hero, t, [[S0(4), 'shock']], gesture('fallBack', t, S0(4), 0.9), 1);
    if (t > b1) say(gpa, "NOT YOU, KID. THAT ONE ISN'T YOURS.", t, b1); E.label = null;
    if (t < b1) camLerp(IN, t, S0(4), b1, V(2.4, 1.9, 2.2), V(2.2, 1.85, 2.0), V(-0.6, 1.4, -1.0), V(-0.6, 1.4, -1.0), 0.03); else close(IN, gpa, t, b1, S1(4) + 0.3, 3.0, 2.5, 0.5, 0.1); IN.focus(3.6, 0.0012); items(gpa, hero); });
  // 5. I only got half. Did he make it out? And who was the girl? (torn memory card over my head)
  E.shot(S0(5), IN, (t) => { const b1 = WT(5, 'who', 0, 0.6); place(hero, 3.0, 2.2, -0.4); P(hero, t, [[S0(5), 'confused'], [b1, 'suspicious']], gesture('think', t, S0(5) + 0.2, D(5)), 1);
    card = ['lake', 1, { torn: true, text: '???', girl: t > b1 }]; E.label = t < b1 ? 'HALF A MEMORY' : 'WHO WAS SHE?'; close(IN, hero, t, S0(5), S1(5) + 0.3, 3.4, 2.8, -0.4, 0.15); items(hero); });
  // 6. Mia found the answer in Mom's old photo album. The same red scarf.
  E.shot(S0(6), IN, (t) => { const b1 = WT(6, 'same', 0, 0.6); sitOn(mia, 1.5, 1.35, Math.PI, 0.7); sitOn(hero, 2.9, 1.35, Math.PI, 0.7); album.visible = true; album.position.set(2.2, 0.98, 0.7); album.rotation.set(0, Math.PI, 0);
    mia.pose({ t, sit: 1, blink: autoBlink(t, 2), ...exprAt(t, [[S0(6), 'determined'], [b1, 'excited']]), ...(t > b1 ? gesture('pointDown', t, b1, 2) : {}) }); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(6), 'neutral'], [b1, 'shock']]) });
    E.label = t < b1 ? "MOM'S OLD ALBUM" : 'THE SAME SCARF';
    if (t < b1) camLerp(IN, t, S0(6), b1, V(2.2, 2.6, -3.2), V(2.2, 2.5, -2.6), V(2.2, 1.3, 1.0), V(2.2, 1.3, 1.0), 0.02); else { shoot(IN, V(2.2, 2.6, -0.2), V(2.2, 0.98, 0.75), t, 0.01); E.spark(ph, t, b1 + 0.1); }
    IN.focus(t < b1 ? 3.4 : 1.6, 0.0012); items(mia, hero); E.allow = [['mia', 'hero']]; });
  // 7. the girl was Grandma. Mom was only two when she died. She doesn't remember her at all.
  E.shot(S0(7), IN, (t) => { const b1 = WT(7, 'mom', 0, 0.4);
    if (t < b1) { album.visible = true; album.position.set(2.2, 0.98, 0.7); album.rotation.set(0, Math.PI, 0); E.label = 'GRANDMA'; shoot(IN, V(2.49, 1.75, 0.95), V(2.49, 0.98, 0.7), t, 0.006); IN.focus(0.8, 0.0015); E.spark(ph2, t, S0(7) + 0.2); items(); }
    else { place(mom, -3.2, -2.6, 0.5); P(mom, t, [[b1, 'sad']], gesture('hold', t, b1, D(7)), 5); E.inHand(mom, album, 0, 1.0, 0.75); E.label = t < MID(7, 0.72) ? 'MOM WAS TWO' : 'NO MEMORIES OF HER';
      close(IN, mom, t, b1, S1(7) + 0.3, 3.4, 2.8, 0.4, 0.2); items(mom); } });
  // 8. Grandpa wasn't hiding a secret. He was saving one. For forty years. (alone by the window with the red scarf)
  E.shot(S0(8), IN, (t) => { const b1 = WT(8, 'saving', 0, 0.5); place(gpa, 3.0, -3.3, 0.3); P(gpa, t, [[S0(8), 'sad'], [b1, 'neutral']], gesture('hold', t, S0(8), D(8) + 1), 9); E.inHand(gpa, scarf, 0, 1.05, 0.62);
    E.label = t < b1 ? 'NOT HIDING' : 'SAVING'; if (t < b1) camLerp(IN, t, S0(8), b1, V(0.6, 2.3, 1.4), V(1.1, 2.2, 0.8), V(3.0, 1.5, -3.3), V(3.0, 1.5, -3.3), 0.02); else close(IN, gpa, t, b1, S1(8) + 0.3, 3.2, 2.6, -0.4, 0.15); IN.focus(3, 0.0012); items(gpa); });
  // 9. on Christmas night, he finally hugged Mom. A long one.
  E.shot(S0(9), IN, (t) => { const b1 = WT(9, 'hugged', 0, 0.45); fire.intensity = 9;
    if (t < b1) { place(gpa, -0.6, -1.0, 0.9); place(mom, 1.0, -0.2, -2.2); P(gpa, t, [[S0(9), 'nervous']], gesture('armsOut', t, S0(9) + 0.3, 1.5), 9); P(mom, t, [[S0(9), 'surprised']], null, 5); E.label = 'CHRISTMAS NIGHT';
      camLerp(IN, t, S0(9), b1, V(-0.6, 2.0, 4.6), V(-0.4, 1.95, 4.0), V(0.2, 1.4, -0.6), V(0.2, 1.4, -0.6), 0.02); items(gpa, mom); }
    else { hug(gpa, mom, 0.2, -0.6, 1.2, t, b1 - 0.2, [[b1, 'sad']], [[b1, 'shock'], [b1 + 1.0, 'crying']], 9, 5); flow(gpa, mom, '#FFB547', 'orbs'); E.label = 'A LONG ONE';
      close(IN, mom, t, b1, S1(9) + 0.3, 3.2, 2.6, -1.0, 0.3); items(gpa, mom); } IN.focus(3.4, 0.001); });
  // 10. she saw her mother pulling Grandpa out of the ice (lake, graded) ... Mom cried. So did Dex.
  E.shot(S0(10), DY, (t) => { const b1 = WT(10, 'mom', 0, 0.62), b2 = WT(10, 'so', 0, 0.82);
    if (t < b1) { lakeGrade(true); const up = seg(t, S0(10) + 0.3, b1 - 0.2); place(young, 0.6 - 0.9 * up, -1.0 + 0.4 * up, -1.15, -1.6 * (1 - up)); place(girl, -1.2, -0.2, 1.99);
      P(young, t, [[S0(10), 'scared'], [b1 - 0.4, 'surprised']], gesture('hold', t, S0(10), 3), 3); P(girl, t, [[S0(10), 'determined']], gesture('hold', t, S0(10), 3), 6, { lean: 0.25 });
      card = null; E.label = 'HER MOTHER'; camLerp(DY, t, S0(10), b1, V(2.8, 2.1, 2.8), V(2.4, 1.9, 2.3), V(-0.3, 1.0, -0.6), V(-0.3, 1.1, -0.6), 0.02); DY.focus(4.2, 0.001); items(girl, young); E.allow = [['young', 'floor'], ['young', 'girl']]; }
    else { lakeGrade(false); E.stage = IN; } });
  E.shot(WT(10, 'mom', 0, 0.62), IN, (t) => { const b2 = WT(10, 'so', 0, 0.82);
    if (t < b2) { hug(gpa, mom, 0.2, -0.6, 1.2, t, -5, [[0, 'sad']], [[0, 'crying']], 9, 5); E.label = 'MOM CRIED'; close(IN, mom, t, S0(10), b2, 3.0, 2.6, -1.0, 0.3); items(gpa, mom); }
    else { place(dex, 2.6, 0.6, -0.5); P(dex, t, [[b2, 'crying']], gesture('facepalm', t, b2 + 0.3, 1.5), 4); E.label = 'SO DID DEX'; close(IN, dex, t, b2, S1(10) + 0.3, 3.0, 2.5, 0.3, 0.1); items(dex); } IN.focus(3.2, 0.001); });
  // 11. but that wasn't the strangest world in the catalogue
  E.shot(S0(11), IN, (t) => { place(hero, 3.0, 2.2, 0.3); P(hero, t, [[S0(11), 'suspicious'], [MID(11, 0.6), 'nervous']], gesture('lookAround', t, S0(11), D(11)), 1); E.label = 'NOT THE STRANGEST WORLD';
    close(IN, hero, t, S0(11), S1(11) + 0.3, 3.2, 2.5, -0.3, 0.1); items(hero); });
  E.shot(S0(12), IN, (t) => hook(t, S0(12), DURATION, true));

  return E.finish({
    reset: () => { card = null; lakeGrade(false); fire.intensity = 6; },
    overlay: (ctx, t) => { if (!card) return; const [kind, a, o] = card; const tgt = kind === 'cake' ? E.proj(mia, 0.9) : E.proj(hero, 1.1); if (!tgt) return;
      const x = clamp(tgt[0], W * 0.25, W * 0.75), y = clamp(tgt[1] - W * 0.18, H * 0.27, H * 0.42), s = W * 0.34 * (0.94 + 0.06 * Math.sin(t * 2.2));
      ctx.save(); ctx.shadowColor = '#FFB547'; ctx.shadowBlur = W * 0.05; memoryCard(ctx, x, y, s, kind, { ...o, alpha: a, rot: -0.06 + 0.03 * Math.sin(t * 1.7) }); ctx.restore(); },
  });
}
