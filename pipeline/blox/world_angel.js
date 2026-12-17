// World #50 of Curio's Catalogue: "everyone has a guardian angel" (standalone sequel of the guardian-angel breakout, 8.4k views; Christmas).
// On Christmas Eve the hero's tiny angel quits ("I QUIT" note); everything goes wrong; the angel now guards Grandpa Lou, whose own angel
// retired after 80 years. The hero lets it go; that night Grandpa's grumpy retired angel (beard + cane) shows up at his window. Kit v7
// (template: world_nose.js town + living room; new: bedroom day/night, Grandpa's stoop with icy steps, flagpole, snowplow, tiny angels).
import { THREE, mat, tex, makeStage, makeChar, buildTown, room, car, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './angel_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WT = (i, pre, n = 0, f = 0.8) => { const h = WORDS.filter((w) => w.s >= S0(i) - 0.05 && w.s < S1(i) && w.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(pre)); return h[n] ? h[n].s : MID(i, f); };

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30, dof: true, sat: 0.95 });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  day.expo = 1.0; ind.expo = 1.05;
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 110, 110) }).color.set('#e8eef6'); // snow on every lawn
  const town = buildTown(day.scene, { clear: [-60, 45] });
  const DS = day.scene, IS = ind.scene;
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, z); sc.add(p); return p; };
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  const put = (sc, m, x, y, z) => { m.position.set(x, y, z); sc.add(m); return m; };
  const xtree = (s = 1) => { const g = new THREE.Group(); g.add(at(cyl(0.14, 0.16, 0.6, '#6b4a2f'), 0, 0.3, 0));
    [[1.15, 1.3, 0.95], [0.9, 1.1, 1.65], [0.62, 0.9, 2.3]].forEach(([r, h, y]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), mat('#2f7d38', { rough: 0.7 })); m.castShadow = true; m.position.y = y; g.add(m); });
    ['#e63946', '#FFB547', '#4FD6E8', '#f4f4f4', '#e63946', '#FFB547', '#4FD6E8', '#9b5de5'].forEach((c, k) => { const a = k * 2.3, y = 0.9 + (k % 4) * 0.42, r = 1.0 - (k % 4) * 0.2; g.add(at(ball(0.09, c, { coat: 1, rough: 0.2, emissive: c, ei: 0.25 }), Math.sin(a) * r, y, Math.cos(a) * r)); });
    g.add(at(ball(0.16, '#FFB547', { emissive: '#FFB547', ei: 1.4 }), 0, 2.85, 0)); g.scale.setScalar(s); return g; };

  // ---------- living room (x=0) ----------
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.8, wall: '#7a3a34', floor: '#8a5a33' }); light(IS, 0); light(IS, -3, -2, '#ffd9a8', 10);
  { const T = xtree(1.1); T.position.set(-4.4, 0, -3.6); IS.add(T); } logoOn(IS, 4.6, 3.1, -4.88, 1.0); put(IS, sign('MERRY CHRISTMAS', '#b23a2f', '#ffffff', 3.6, 0.6, 0.55), -1.2, 4.0, -4.88);
  put(IS, rbox(3.2, 0.6, 1.2, '#3d5a80', 0.15), 1.2, 0.45, -3.6); put(IS, rbox(3.2, 1.0, 0.35, '#3d5a80', 0.15), 1.2, 1.0, -4.1);
  // ---------- bedroom by day (x=40) and by night (x=80): bed + pillow under the window ----------
  const bedroom = (x, night) => { room(IS, { w: 11, d: 9, window: 'back', winX: 1.8, wall: night ? '#4a5a8a' : '#cfe0ec', floor: '#8a5a33', night }).group.position.x = x; const L = light(IS, x, 1, night ? '#8fb0ff' : '#fff2dc', night ? 5 : 14);
    put(IS, rbox(2.2, 0.5, 3.2, '#7a4a2a', 0.05), x - 1.8, 0.25, -2.6); put(IS, rbox(2.05, 0.3, 3.05, '#f4f1ea', 0.1), x - 1.8, 0.65, -2.6); put(IS, rbox(2.1, 0.12, 2.0, '#2f6fb5', 0.05), x - 1.8, 0.85, -2.0);
    put(IS, rbox(1.3, 0.28, 0.7, '#ffffff', 0.12), x - 1.8, 0.92, -3.75); put(IS, rbox(2.2, 1.4, 0.15, '#5a3a22', 0.04), x - 1.8, 0.9, -4.25);
    logoOn(IS, x + 3.6, 2.9, -4.38, 0.8); put(IS, sign(night ? 'GOOD NIGHT' : 'MY ROOM', '#0E1630', '#FFB547', 1.8, 0.45, 0.6), x + 3.6, 3.9, -4.38); return L; };
  bedroom(40, false); bedroom(80, true);
  const note = put(IS, sign('I QUIT.', '#fffbe6', '#e63946', 0.7, 0.5, 0.6), 38.2, 1.075, -3.72); note.rotation.x = -Math.PI / 2 + 0.15; note.rotation.z = 0.2;

  // ---------- outside: snowy street (buildTown) + Grandpa Lou's stoop (z=70), flagpole (z=-40), sled (z=-20) ----------
  const GZ = 66; put(DS, rbox(12, 6, 1.2, '#a9675a', 0.05, { map: tex('brick', 8, 10), bump: 2, rough: 0.8, coat: 0 }), 2, 3, GZ - 0.6); put(DS, rbox(13, 0.4, 2, '#6b3a34', 0.06), 2, 6.2, GZ - 0.6);
  put(DS, rbox(1.5, 2.6, 0.2, '#2f6b4f', 0.04), 2, 1.2 + 1.3, GZ + 0.05); put(DS, rbox(1.8, 0.2, 1.4, '#e8eef6', 0.04), 2, 1.25, GZ + 0.6); // door + top landing (y 1.2)
  for (let k = 0; k < 4; k++) put(DS, rbox(2.4, 0.3, 0.55, '#c9ccd4', 0.04, { map: tex('speckle', 2, 1) }), 2, 0.15 + 0.3 * k, GZ + 2.9 - 0.55 * k); // steps: top of step k = 0.3 (k+1), centre z = GZ+2.9-0.55k
  for (let k = 0; k < 4; k++) put(DS, rbox(2.3, 0.04, 0.5, '#d9f1ff', 0.02, { rough: 0.1, coat: 1, cast: false }), 2, 0.3 * (k + 1) + 0.02, GZ + 2.9 - 0.55 * k); // ice glaze
  for (const s of [-1, 1]) put(DS, rbox(0.12, 1.2, 2.6, '#2c3140', 0.03), 2 + s * 1.3, 1.0, GZ + 2.0);
  put(DS, sign('LOU', '#f4f1ea', '#1d1b1f', 0.9, 0.35, 0.65), 3.4, 2.6, GZ + 0.02); logoOn(DS, 6.2, 3.2, GZ + 0.02, 1.0);
  const stepY = (k) => 0.3 * (k + 1), stepZ = (k) => GZ + 2.9 - 0.55 * k;
  const pole = new THREE.Group(); pole.add(at(cyl(0.08, 0.1, 7, '#c9ccd4', { metal: 0.7, rough: 0.3 }), 0, 3.5, 0)); { const f = decal(logoTex({ fill: '#0E1630', bg: null, word: true, w: 512, h: 340 }), 1.8, 1.2); f.material.side = THREE.DoubleSide; f.position.set(0.95, 6.2, 0); pole.add(f); } pole.position.set(2.2, 0, -40); DS.add(pole);
  const sled = new THREE.Group(); sled.add(rbox(0.7, 0.08, 1.4, '#e63946', 0.04)); sled.add(rot(at(rbox(0.7, 0.08, 0.4, '#e63946', 0.04), 0, 0.12, 0.8), -0.6, 0, 0)); DS.add(sled);
  const plow = car('#ff8a1e', 1.0); plow.add(at(rbox(3.2, 1.0, 0.3, '#ffd23f', 0.05), 0, 0.6, 2.9)); plow.add(rot(at(rbox(0.5, 0.2, 0.5, '#ff3b1f', 0.05, { emissive: '#ff3b1f', ei: 1.4 }), 0, 2.4, -0.3), 0, 0, 0)); DS.add(plow);
  const treeC = xtree(0.42); DS.add(treeC); // the Christmas tree Grandpa carries

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#1f2f55', top: 'jacket', inner: '#e8e4da', sash: '#FFB547', badge: true, face: 'blk', pants: '#2b3550' });
  const dex = makeChar({ name: 'dex', height: 0.95, skin: PAL.skins[1], hair: '#3a2618', style: 'blkBuzz', shirt: '#f4a261', face: 'blkSmug', pants: '#26262c', hat: 'cap', hatColor: '#e63946' });
  const gpa = makeChar({ name: 'gpa', skin: PAL.skins[1], hair: '#ececec', style: 'blkBuzz', shirt: '#2f7d38', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, pants: '#5a4632' });
  const beard = (c, s = 1) => { const b = new THREE.Group(); b.add(at(rbox(0.95, 0.42, 0.22, '#ececec', 0.12), 0, 0.2, 0.66)); b.add(at(rbox(0.6, 0.25, 0.2, '#ececec', 0.1), 0, -0.02, 0.62)); b.scale.setScalar(s); c.head.add(b); };
  beard(gpa);
  // tiny guardian angels: white robe, wings on the back, glowing halo; `old` = Grandpa's retired one (beard, cane, grumpy)
  const angel = (old) => { const a = makeChar({ name: old ? 'old' : 'angel', height: old ? 0.3 : 0.32, skin: PAL.skins[old ? 0 : 1], hair: old ? '#ececec' : '#f2c14e', hair2: old ? '#d8d8d8' : '#e0b040', style: old ? 'blkBuzz' : 'blkSwoop', shirt: '#fff0c2', top: 'hoodie', pants: '#fff0c2', shoe: '#fff0c2', face: old ? 'blkTired' : 'blkSoft', glasses: old || undefined });
    const wings = []; for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.5, 1.6, -0.55); const p = rbox(1.7, 1.2, 0.12, '#cfefff', 0.4, { emissive: '#bfe8ff', ei: 0.45 }); p.position.set(s * 0.8, 0.2, 0); w.add(p); a.torso.add(w); wings.push([w, s]); }
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 8, 28), mat('#FFD23F', { emissive: '#FFC21F', ei: 2.2 })); halo.rotation.x = Math.PI / 2; halo.position.set(0, 1.75, 0); a.head.add(halo);
    if (old) { beard(a); const cane = new THREE.Group(); cane.add(at(cyl(0.09, 0.09, 3.2, '#6b4a2f'), 0, -1.6, 0)); cane.add(rot(at(cyl(0.09, 0.09, 0.6, '#6b4a2f'), 0.25, 0, 0), 0, 0, Math.PI / 2)); cane.position.set(-1.6, 1.6, 0.6); a.torso.add(cane); }
    a.flap = (t) => wings.forEach(([w, s]) => { w.rotation.y = s * (0.35 + 0.35 * Math.sin(t * 14)); }); return a; };
  const ang = angel(false), dang = angel(false), old = angel(true);
  const quit = new THREE.Group(); quit.add(rbox(0.5, 0.32, 0.03, '#fffbe6', 0.02)); quit.add(at(sign('I QUIT', '#fffbe6', '#e63946', 0.46, 0.26, 0.65), 0, 0, 0.02)); DS.add(quit);
  const ALL = [hero, dex, gpa, ang, dang, old]; const PROPS = [quit, sled, plow, treeC];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = day, curItems = [], sparks = [], label = null, bubs = [], flashA = 0, glowA = [];
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k) + 1.05 * (c.height / 2.34); ly += 0.1;
    const look = hp.clone().add(V(0, ly, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char || c.obj ? c : { name: c.name, char: c, floor: c.root.position.y })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const sparkAt = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  const inHand = (c, obj, dx = -0.62, dy = 0.9, dz = 0.5, tilt = 0, stg = curStage) => { if (obj.parent !== stg.scene) stg.scene.add(obj); c.root.updateMatrixWorld(true); const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(tilt, c.root.rotation.y, 0); };
  const bub = (c, txt, t, t0, o = {}) => { if (t >= t0 && t < (o.end ?? 1e9)) bubs.push([c, txt, t0, o.col ?? '#0E1630', o.s ?? 1]); };
  const say = (c, txt, t, t0, end, col) => bub(c, txt, t, t0, { end, s: 0.62, col });
  // a guardian angel hovering over someone's shoulder (side +1 = their left), bobbing and flapping; `fly` 0..1 lifts it away
  const hover = (a, host, t, side = 1, fly = 0, e = [[0, 'neutral']], g = null, seed = 5) => { host.root.updateMatrixWorld(true); const h = host.height, o = host.root.localToWorld(V(side * 0.62 * h / 2, h * 0.98 + 0.12 * Math.sin(t * 2.6 + seed), 0.05 + 0.1 * Math.sin(t * 1.7)));
    o.y += 6 * fly * fly; place(a, o.x, o.z, host.root.rotation.y - side * 0.35, o.y); a.flap(t); P(a, t, e, g, seed); glowA.push(a); };
  const atPos = (a, x, y, z, yaw, t, e, g, seed = 5) => { place(a, x, z, yaw, y + 0.08 * Math.sin(t * 2.6 + seed)); a.flap(t); P(a, t, e, g, seed); glowA.push(a); };

  // 0 + 13. hook: living room, Christmas Eve: Dex and his angel; MY angel holds up an I QUIT sign and flies off (frame 0 = the rule happening)
  const hook = (t, a, b, back) => { place(hero, 0.9, 1.6, -0.3); place(dex, -1.0, 1.1, 0.4); const b1 = back ? 1e9 : MID(0, 0.6);
    P(hero, t, [[a, 'neutral'], [b1, 'shock']], t > b1 ? gesture('holdHead', t, b1, 2) : null, 1); P(dex, t, [[a, 'smug']], null, 3);
    hover(dang, dex, t, 1, 0, [[0, 'happy']], null, 7); hover(ang, hero, t, -1, back ? 0 : seg(t, b1 + 0.4, b + 0.2), [[a, 'angry']], gesture('hold', t, a, 9), 5); inHand(ang, quit, 0, 1.2, 0.9);
    label = back ? 'EVERYONE HAS AN ANGEL' : t < b1 ? 'EVERYONE HAS AN ANGEL' : 'MINE QUIT';
    camLerp(ind, t, a, b, V(-0.1, 2.2, 8.6), V(-0.1, 2.15, 7.8), V(-0.1, 1.75, 1.3), V(-0.1, 1.75, 1.3), 0.02); ind.focus(6.6, 0.0008); items(hero, dex); };
  shot(0, ind, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. it left a note on my pillow. two words. "I QUIT."
  shot(S0(1), ind, (t) => { const b1 = MID(1, 0.45); place(hero, 39.4, -1.6, -0.6); P(hero, t, [[S0(1), 'confused'], [b1, 'shock']], gesture('pointDown', t, S0(1) + 0.2, 1.6), 1);
    label = t < b1 ? 'ON MY PILLOW' : 'TWO WORDS'; if (t < b1) camLerp(ind, t, S0(1), b1, V(41.6, 2.6, 0.6), V(41.2, 2.5, 0.2), V(38.6, 1.0, -3.2), V(38.6, 1.0, -3.4), 0.02);
    else shoot(ind, V(38.5, 2.1, -2.6), V(38.2, 1.05, -3.7), t, 0.01); ind.focus(t < b1 ? 4 : 1.3, 0.002); items(hero); });
  // 2. I'm not easy to protect: sledding off the roof / licking the flagpole
  shot(S0(2), day, (t) => { const b1 = WT(2, 'sledding', 0, 0.35), b2 = WT(2, 'licking', 0, 0.7);
    if (t < b1) { place(hero, 1.9, -30, 0); P(hero, t, [[S0(2), 'smug']], gesture('shrug', t, S0(2), 1.5), 1); label = 'NOT EASY TO PROTECT'; close(day, hero, t, S0(2), b1, 3.0, 2.6, 0.4, 0.1); items(hero); }
    else if (t < b2) { const u = seg(t, b1, b2), y = 3.6 * (1 - u * u), z = -16 + 3 * u; sled.visible = true; sled.position.set(2.0, y + 0.05, z); sled.rotation.set(-0.3, 0, 0); place(hero, 2.0, z, 0, y + 0.1);
      P(hero, t, [[b1, 'excited'], [lerp(b1, b2, 0.6), 'terrified']], gesture('panic', t, b1, 2), 1, { sit: 1 }); label = 'SLEDDING OFF THE ROOF';
      shoot(day, V(-2.6, 2.4, z + 6.4), V(2.0, y * 0.7 + 1.0, z), t, 0.03); day.focus(7, 0.0006); items(); }
    else { place(hero, 1.62, -40, Math.PI / 2); P(hero, t, [[b2, 'determined'], [lerp(b2, S1(2), 0.6), 'shock']], gesture('hold', t, b2, 2), 1, { lean: 0.15, shake: t > lerp(b2, S1(2), 0.6) ? 0.4 : 0 });
      label = 'LICKING THE FLAGPOLE'; shoot(day, V(3.7, 1.7, -37.4), V(1.8, 1.5, -40), t, 0.02); day.focus(3.0, 0.0012); items(hero); } });
  // 3. without it: I slipped, I fell, a snowplow almost got me
  shot(S0(3), day, (t) => { const b1 = WT(3, 'slipped', 0, 0.4), b2 = WT(3, 'snowplow', 0, 0.75);
    if (t < b2 - 0.2) { const fall = seg(t, b1, b1 + 0.35); place(hero, 1.6, -12 + 1.2 * clamp(t - S0(3), 0, 1.5), 0.2); hero.root.rotation.x = -1.2 * fall; hero.root.position.y = 0.2 + 0.25 * fall;
      P(hero, t, [[S0(3), 'worried'], [b1, 'shock']], gesture('fallBack', t, b1, 1.2), 1, { gait: 1 - seg(t, b1 - 0.2, b1), dist: 1.2 * clamp(t - S0(3), 0, 1.5) }); label = t < b1 ? 'NO ANGEL' : 'SLIPPED. FELL.';
      camLerp(day, t, S0(3), b2, V(-0.8, 1.2, -6.6), V(-0.6, 1.0, -7.4), V(1.6, 0.9, -11), V(1.6, 0.6, -10.6), 0.03); day.focus(4.5, 0.001); items(); }
    else { const pz = -26 + 18 * (t - b2); plow.visible = true; plow.position.set(-1.6, 0.02, pz); plow.userData.roll(pz); place(hero, 1.6, -10.6, -Math.PI / 2, 0.45); hero.root.rotation.x = -1.2; P(hero, t, [[b2, 'terrified']], gesture('panic', t, b2 - 0.2, 2), 1);
      label = 'SNOWPLOW!'; shoot(day, V(2.8, 1.0, -7.6), V(-1.6, 1.0, -16), t, 0.06); day.focus(5, 0.001); items(); } });
  // 4. then I saw my angel, floating over somebody else
  shot(S0(4), day, (t) => { const b1 = WT(4, 'floating', 0, 0.45); place(hero, 1.8, 58, 0); P(hero, t, [[S0(4), 'confused'], [b1, 'shock']], gesture('point', t, b1 - 0.1, 1.6), 1);
    label = t < b1 ? 'MY ANGEL?' : 'OVER SOMEBODY ELSE'; close(day, hero, t, S0(4), S1(4) + 0.3, 3.2, 2.6, -0.4, 0.1); items(hero); });
  // 5. Grandpa Lou. His own angel had retired that morning, after eighty years.
  shot(S0(5), day, (t) => { const b1 = WT(5, 'his', 0, 0.35); place(gpa, 1.6, stepZ(-1) + 1.2, 0.2); P(gpa, t, [[S0(5), 'neutral'], [b1, 'sad']], gesture('shrug', t, b1, 1.6), 9, { talk: t > b1 ? 0.3 : 0 });
    hover(ang, gpa, t, 1, 0, [[S0(5), 'proud']], null, 5); label = t < b1 ? 'GRANDPA LOU' : t < MID(5, 0.75) ? 'HIS ANGEL RETIRED' : 'AFTER 80 YEARS';
    close(day, gpa, t, S0(5), S1(5) + 0.3, 3.4, 2.8, 0.3, 0.2, 0.03, -0.15); items(gpa); });
  // 6. Grandpa carrying the Christmas tree up the icy stairs. Alone.
  shot(S0(6), day, (t) => { const u = clamp((t - S0(6)) / D(6)), k = u * 1.6, kk = Math.floor(k); place(gpa, 2, stepZ(kk) + 0.05, Math.PI, stepY(kk)); P(gpa, t, [[S0(6), 'determined']], gesture('hold', t, S0(6), D(6)), 9, { shake: 0.15 });
    inHand(gpa, treeC, 0.7, 1.3, 0.6, Math.PI / 2 - 0.1); hover(ang, gpa, t, 1, 0, [[S0(6), 'worried']], null, 5); label = t < MID(6, 0.7) ? 'ICY STAIRS' : 'ALONE';
    camLerp(day, t, S0(6), S1(6) + 0.3, V(-4.2, 2.6, GZ + 6.8), V(-3.8, 2.8, GZ + 6.2), V(2, 2.0, GZ + 2.4), V(2, 2.3, GZ + 2.0), 0.02); day.focus(6, 0.0008); items(gpa); });
  // 7. He slipped. My angel caught him. Then caught him again.
  shot(S0(7), day, (t) => { const c1 = WT(7, 'caught', 0, 0.35), c2 = WT(7, 'caught', 1, 0.75); const slipK = Math.max(seg(t, c1 - 0.45, c1 - 0.1) * (1 - seg(t, c1, c1 + 0.3)), seg(t, c2 - 0.4, c2 - 0.1) * (1 - seg(t, c2, c2 + 0.3)));
    place(gpa, 2, stepZ(1) + 0.05, Math.PI, stepY(1)); P(gpa, t, [[S0(7), 'shock'], [c1 + 0.3, 'surprised'], [c2 + 0.3, 'happy']], gesture('panic', t, S0(7), D(7)), 9, { lean: -0.35 * slipK });
    inHand(gpa, treeC, 0.7, 1.3, 0.6, Math.PI / 2 - 0.1); gpa.root.updateMatrixWorld(true); const o = gpa.root.localToWorld(V(-1.0, 1.75, 0)); atPos(ang, o.x, o.y, o.z, 0, t, [[S0(7), 'determined']], gesture('stop', t, S0(7), D(7)), 5);
    flashA = [c1, c2].reduce((m, c) => (t > c && t < c + 0.2 ? Math.max(m, 0.5 * (1 - (t - c) / 0.2)) : m), 0); label = t < c1 ? 'HE SLIPPED' : t < c2 ? 'CAUGHT' : 'CAUGHT AGAIN';
    shoot(day, V(6.2, 2.9, GZ + 6.6), V(2, 2.4, GZ + 2.2), t, 0.04); day.focus(4.4, 0.001); items(gpa); });
  // 8. I could have begged for it back. I didn't. Grandpa needs it more.
  shot(S0(8), day, (t) => { const b1 = WT(8, 'i', 1, 0.45); place(hero, 1.8, 58, 0); P(hero, t, [[S0(8), 'sad'], [b1, 'determined'], [MID(8, 0.8), 'proud']], gesture(t < b1 ? 'slump' : 'nodYes', t, t < b1 ? S0(8) : b1, 1.6), 1);
    label = t < b1 ? 'BEG FOR IT BACK?' : 'GRANDPA NEEDS IT MORE'; close(day, hero, t, S0(8), S1(8) + 0.3, 2.9, 2.3, 0.3, 0.05); items(hero); });
  // 9. that night, something tapped on my window: a tiny old angel with a beard and a cane
  shot(S0(9), ind, (t) => { const b1 = WT(9, 'a', 0, 0.5); ind.expo = 0.85; place(hero, 80.2, -1.2, Math.PI - 0.35); P(hero, t, [[S0(9), 'scared'], [b1, 'surprised']], gesture(t < b1 ? 'flinch' : 'hold', t, t < b1 ? S0(9) + 0.3 : b1, 1.2), 1);
    atPos(old, 81.8, 1.8, -4.3, 0.3, t, [[S0(9), 'angry']], gesture('knock', t, S0(9), 1.4), 6); label = t < b1 ? 'TAP. TAP.' : 'A TINY OLD ANGEL';
    camLerp(ind, t, S0(9), S1(9) + 0.3, V(77.6, 2.1, 0.4), V(77.9, 2.0, -0.2), V(81.2, 1.8, -3.4), V(81.6, 1.9, -4.1), 0.02); ind.focus(t < b1 ? 3.5 : 5.4, 0.0012); items(hero); });
  // 10. Grandpa's retired angel: "Eighty years with your grandpa," he grumbled. "You can't be worse."
  shot(S0(10), ind, (t) => { const b1 = WT(10, 'eighty', 0, 0.3), b2 = WT(10, 'you', 1, 0.75); ind.expo = 0.85; atPos(old, 81.8, 1.8, -4.3, 0.3, t, [[S0(10), 'suspicious'], [b2, 'smug']], gesture(t < b2 ? 'think' : 'shrug', t, t < b2 ? b1 : b2, 1.4), 6, { talk: t > b1 ? 0.7 : 0 });
    say(old, '80 YEARS WITH YOUR GRANDPA...', t, b1, b2); say(old, "YOU CAN'T BE WORSE.", t, b2); label = t < b1 ? "GRANDPA'S RETIRED ANGEL" : null;
    shoot(ind, V(81.2, 2.0, -2.6), V(81.8, 2.05, -4.3), t, 0.015); ind.focus(1.8, 0.002); items(); });
  // 11. then I slipped on the stairs. he caught me. and sighed.
  shot(S0(11), day, (t) => { const b1 = WT(11, 'he', 0, 0.45), b2 = WT(11, 'sighed', 0, 0.8); const sl = seg(t, S0(11) + 0.2, b1) * (1 - seg(t, b1, b1 + 0.3));
    place(hero, 2, stepZ(1) + 0.05, Math.PI, stepY(1)); P(hero, t, [[S0(11), 'shock'], [b1 + 0.2, 'embarrassed']], gesture('panic', t, S0(11), 1.4), 1, { lean: -0.35 * sl });
    hero.root.updateMatrixWorld(true); const o = hero.root.localToWorld(V(-0.95, 1.55, 0)); atPos(old, o.x, o.y, o.z, 0, t, [[S0(11), 'angry'], [b2, 'sleepy']], gesture('stop', t, S0(11), D(11)), 6);
    flashA = t > b1 && t < b1 + 0.2 ? 0.5 * (1 - (t - b1) / 0.2) : 0; if (t > b2 - 0.1) say(old, '*SIGH*', t, b2 - 0.1, undefined, '#3f6fb5'); label = t < b1 ? 'ICY STAIRS (AGAIN)' : 'CAUGHT';
    shoot(day, V(5.8, 2.7, GZ + 6.6), V(2, 2.2, GZ + 2.4), t, 0.03); day.focus(4.4, 0.001); items(hero); });
  // 12. but that wasn't the strangest world in the catalogue
  shot(S0(12), ind, (t) => { ind.expo = 1.05; place(hero, 1.0, 1.6, -0.3); P(hero, t, [[S0(12), 'suspicious'], [MID(12, 0.6), 'nervous']], gesture('lookAround', t, S0(12), D(12)), 1);
    hover(old, hero, t, 1, 0, [[S0(12), 'sleepy']], null, 6); label = 'NOT THE STRANGEST WORLD'; close(ind, hero, t, S0(12), S1(12) + 0.3, 3.4, 2.8, -0.3, 0.2, 0.03, -0.1); items(hero); });
  shot(S0(13), ind, (t) => hook(t, S0(13), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; }); ind.expo = 1.05;
    curItems = []; sparks = []; label = null; bubs = []; flashA = 0; glowA = []; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; [...ALL, ...PROPS].forEach((c) => { const r = c.root ?? c; if (r.parent !== stg.scene) stg.scene.add(r); });
      reset(); SH[i][2](t);
      R.toneMappingExposure = curStage.expo; town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      // soft glow around every angel on screen
      for (const a of glowA) { const q = proj(a, -0.05); if (!q) continue; const r = W * 0.11; const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, 'rgba(255,236,170,0.35)'); g.addColorStop(1, 'rgba(255,236,170,0)'); ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r); }
      for (const [o, t0] of sparks) { const q = proj(o, 0.1); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.globalAlpha = 1 - u; ctx.fillStyle = '#FFD23F'; for (let k = 0; k < 8; k++) { const a = k * 0.785, r = W * (0.03 + 0.09 * u); ctx.beginPath(); ctx.arc(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, W * 0.012 * (1 - u), 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [o, txt, t0, col, sc] of bubs) { const q = proj(o, 0.25); if (!q) continue; const k = backOut(clamp((t - t0) / 0.22)); let fs = W * 0.085 * sc; ctx.save(); ctx.font = `900 ${fs}px Nunito`; const words = txt.split(' '); let lines = [txt]; if (ctx.measureText(txt).width > W * 0.5) { let l = ''; lines = []; for (const w of words) { if (l && ctx.measureText(l + ' ' + w).width > W * 0.42) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l); }
        const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + fs * 0.9, bh = lines.length * fs * 1.05 + fs * 0.55, x = clamp(q[0], bw / 2 + W * 0.03, W * 0.97 - bw / 2), y = clamp(q[1] - bh / 2 - W * 0.05, H * 0.145 + bh / 2, H * 0.52);
        ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.03 * Math.sin(t * 3)); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.009; ctx.lineJoin = 'round'; const tx = clamp(q[0] - x, -bw * 0.3, bw * 0.3);
        ctx.beginPath(); ctx.moveTo(tx - W * 0.03, bh / 2 - 3); ctx.lineTo(tx + (q[0] - x - tx) * 0.5, bh / 2 + W * 0.05); ctx.lineTo(tx + W * 0.03, bh / 2 - 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, fs * 0.45); ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx - W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx + W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx, bh / 2 + W * 0.012); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.05 + fs * 0.05)); ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,248,220,${flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['angel', 'quit', 'pillow', 'protect', 'roof', 'flagpole', 'wrong', 'snowplow', 'somebody', 'grandpa', 'retired', 'eighty', 'tree', 'alone', 'caught', 'again', 'begged', 'more', 'window', 'beard', 'cane', 'worse', 'sighed', 'strangest', 'catalogue'] });
      if (t < 0.7) { const a = 1 - seg(t, 0.5, 0.7); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W * 0.04, H * 0.035, W * 0.36, W * 0.1, W * 0.05); ctx.fill(); drawLogo(ctx, W * 0.09, H * 0.035 + W * 0.05, W * 0.075); ctx.font = `900 ${W * 0.048}px Nunito`; ctx.fillStyle = '#FFB547'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD #50', W * 0.14, H * 0.035 + W * 0.053); ctx.restore(); }
      { const te = S1(13) - 0.1; if (t > te) { const u = backOut(clamp((t - te) / 0.45)); ctx.save(); ctx.translate(W / 2, H * 0.27); ctx.rotate(-0.08); ctx.scale(u, u); ctx.fillStyle = '#f4ecd8'; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-W * 0.27, -W * 0.16, W * 0.54, W * 0.32, W * 0.03); ctx.fill(); ctx.stroke(); drawLogo(ctx, -W * 0.15, 0, W * 0.15); ctx.fillStyle = '#0E1630'; ctx.font = `900 ${W * 0.05}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD', W * 0.09, -W * 0.05); ctx.fillStyle = '#e63946'; ctx.font = `900 ${W * 0.075}px Nunito`; ctx.fillText('#50', W * 0.09, W * 0.04); ctx.restore(); } }
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
