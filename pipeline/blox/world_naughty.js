// World #47 of Curio's Catalogue: "Santa's naughty list is real, on a live billboard in the town square" (Christmas).
// Dex frames the hero (#1: broke Mrs. Kim's window); nothing gets him off the list until Grandpa Lou: Santa checks it twice.
// At midnight the board re-sorts: DEX #1, "lied about his brother". Kit v7 (template: world_nose.js).
import { THREE, mat, tex, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, lamp, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './naughty_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const BEATS = {};

export function build(gl, W, H, opt = {}) {
  const day = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30, dof: true, sat: 1.06 });
  const R = day.renderer;
  const ind = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 14, dof: true });
  const nt = makeStage(gl, W, H, { ...opt, renderer: R, night: true, fov: 42, shadowBox: 20, dof: true });
  day.expo = 1.05; ind.expo = 1.05; nt.expo = 1.1;
  const town = buildTown(day.scene, { clear: [-60, 45] });
  const DS = day.scene, IS = ind.scene, NS = nt.scene;
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16, y = 4.6) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); sc.add(p); return p; };
  const shade = (hex, f) => '#' + new THREE.Color(hex).multiplyScalar(f).getHexString();
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `900 ${ch * fs}px Nunito`; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };

  // ---------- winter ----------
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 110, 110) }).color.set('#e8eef6');
  const xtree = (s = 1) => { const g = new THREE.Group(); g.add(at(cyl(0.14, 0.16, 0.6, '#6b4a2f'), 0, 0.3, 0));
    [[1.15, 1.3, 0.95], [0.9, 1.1, 1.65], [0.62, 0.9, 2.3]].forEach(([r, h, y]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), mat('#2f7d38', { rough: 0.7 })); m.castShadow = true; m.position.y = y; g.add(m); });
    ['#e63946', '#FFB547', '#4FD6E8', '#f4f4f4', '#e63946', '#FFB547', '#4FD6E8', '#9b5de5'].forEach((c, k) => { const a = k * 2.3, y = 0.9 + (k % 4) * 0.42, r = 1.0 - (k % 4) * 0.2; g.add(at(ball(0.09, c, { coat: 1, rough: 0.2, emissive: c, ei: 0.4 }), Math.sin(a) * r, y, Math.cos(a) * r)); });
    g.add(at(ball(0.16, '#FFB547', { emissive: '#FFB547', ei: 1.4 }), 0, 2.85, 0)); g.scale.setScalar(s); return g; };
  const box = (c, rc, w = 0.6, h = 0.45, d = 0.45) => { const g = new THREE.Group(); g.add(at(rbox(w, h, d, c, 0.04), 0, h / 2, 0)); g.add(at(rbox(w + 0.02, h + 0.02, 0.1, rc, 0.02), 0, h / 2, 0)); g.add(at(rbox(0.1, h + 0.02, d + 0.02, rc, 0.02), 0, h / 2, 0)); return g; };

  // ---------- the LIVE billboard (one canvas, shown in the day square and the night square) ----------
  const BC = document.createElement('canvas'); BC.width = 768; BC.height = 1024; const bx = BC.getContext('2d');
  const BT = new THREE.CanvasTexture(BC); BT.colorSpace = THREE.SRGBColorSpace; BT.anisotropy = 8;
  let ENT = [], flick = 0, bkey = '';
  const drawBoard = (t) => {
    const key = ENT.map((e) => e.name + e.why + e.r.toFixed(3) + (e.hot ? 1 : 0)).join('|') + flick.toFixed(2) + (Math.floor(t * 2) % 2);
    if (key === bkey) return; bkey = key; const c = bx, w = 768, h = 1024;
    c.fillStyle = '#5c0f14'; c.fillRect(0, 0, w, h); c.strokeStyle = '#FFB547'; c.lineWidth = 18; c.strokeRect(14, 14, w - 28, h - 28);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.font = '900 64px Nunito'; c.fillText("SANTA'S", w / 2, 82); c.fillStyle = '#FFB547'; c.font = '900 92px Nunito'; c.fillText('NAUGHTY LIST', w / 2, 166);
    if (Math.floor(t * 2) % 2 === 0) { c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(w / 2 - 92, 236, 14, 0, 7); c.fill(); } c.fillStyle = '#ffffff'; c.font = '900 40px Nunito'; c.fillText('LIVE', w / 2 - 30, 238);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(60, 270, w - 120, 4);
    const slot = (r) => (r <= 4 ? r - 1 : 4 + (r - 4) / 95 * 1.0), Y = (s) => 340 + s * 132;
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.font = '900 60px Nunito'; c.fillText('• • •', w / 2, Y(4) - 10);
    for (const e of ENT) { const y = Y(slot(e.r)); if (y > h - 40) continue; const rank = Math.round(e.r);
      if (e.hot) { c.fillStyle = 'rgba(255,181,71,0.28)'; c.fillRect(40, y - 58, w - 80, 118); }
      c.textAlign = 'left'; c.fillStyle = e.hot ? '#FFB547' : '#ffffff'; c.font = '900 70px Nunito'; c.fillText('#' + rank, 60, y - 16); c.fillText(e.name, 220, y - 16);
      c.fillStyle = e.hot ? '#ffd9a0' : 'rgba(255,255,255,0.7)'; c.font = '800 34px Nunito'; c.fillText(e.why, 222, y + 36); }
    c.textAlign = 'center'; drawLogo(c, w - 90, h - 80, 90);
    if (flick > 0) { for (let k = 0; k < 14; k++) { c.fillStyle = `rgba(${k % 2 ? 255 : 0},${k % 2 ? 255 : 0},${k % 2 ? 255 : 0},${0.25 * flick})`; c.fillRect(0, ((t * 900 + k * 173) % h), w, 6 + (k % 3) * 8); } c.fillStyle = `rgba(0,0,0,${0.5 * flick * (0.5 + 0.5 * Math.sin(t * 60))})`; c.fillRect(0, 0, w, h); }
    BT.needsUpdate = true;
  };
  const BW = 5.4, BH = 7.2, BY = 6.4;
  const billboard = (sc, x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g);
    for (const s of [-1, 1]) g.add(at(rbox(0.35, BY, 0.35, '#2c3140', 0.05), s * 1.8, BY / 2 - 0.2, -0.3));
    g.add(at(rbox(BW + 0.5, BH + 0.5, 0.4, '#2c3140', 0.06), 0, BY, -0.25));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: BT, color: '#e8e8e8', toneMapped: false })); face.position.set(0, BY, -0.03); g.add(face);
    for (let k = 0; k < 10; k++) g.add(at(ball(0.11, ['#e63946', '#FFB547', '#4FD6E8', '#2f7d38'][k % 4], { emissive: ['#e63946', '#FFB547', '#4FD6E8', '#2f7d38'][k % 4], ei: 1.2, cast: false }), -BW / 2 + k * BW / 9, BY + BH / 2 + 0.32, 0)); return g; };
  const BX = -4, BZ = -84, NBZ = -10; billboard(DS, BX, BZ); billboard(NS, 0, NBZ);
  const BF = V(BX, BY, BZ), NBF = V(0, BY, NBZ);
  { const tr = xtree(2.4); tr.position.set(-10.6, 0, -80); DS.add(tr); }
  // night square: snowy ground, lamps (logo banners), tree, bench
  NS.add(at(rbox(80, 0.1, 80, '#cfd8ea', 0.02, { cast: false, map: tex('speckle', 10, 10) }), 0, -0.05, 0));
  NS.add(lamp(-4, -4, 1)); NS.add(lamp(4.5, -2, -1)); { const tr = xtree(2.2); tr.position.set(-6.5, 0, -9); NS.add(tr); }
  light(NS, 0, -6, '#ff8a8a', 10, 3.5); light(NS, 3, 2, '#ffe3b3', 10, 5);
  const benchN = new THREE.Group(); { const w = { rough: 0.7, coat: 0.1, map: tex('wood', 1, 1) }; for (const k of [-0.22, 0, 0.22]) benchN.add(at(rbox(2.4, 0.08, 0.2, '#b9793d', 0.03, w), 0, 0.68, k)); for (const k of [0.95, 1.2]) benchN.add(at(rbox(2.4, 0.2, 0.08, '#b9793d', 0.03, w), 0, k, -0.38)); for (const s of [-1, 1]) benchN.add(at(rbox(0.1, 0.68, 0.7, '#2c3140', 0.03), s * 1.0, 0.34, 0)); }
  benchN.position.set(1.2, 0, 0); NS.add(benchN);
  // Mrs. Kim's broken window (house front at x~7.75, z=-5+2.6)
  const crack = decal(textTex((c, w, h) => { c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.lineCap = 'round'; const cx = w * 0.45, cy = h * 0.45; for (let k = 0; k < 9; k++) { const a = k * 0.7; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * w * (0.3 + (k % 3) * 0.08), cy + Math.sin(a) * h * (0.3 + (k % 2) * 0.1)); c.stroke(); } c.fillStyle = '#1d2433'; c.beginPath(); c.arc(cx, cy, w * 0.09, 0, 7); c.fill(); }, 256, 256), 1.3, 1.4);
  crack.position.set(7.62, 2.45, -2.4); crack.rotation.y = -Math.PI / 2; DS.add(crack);
  // snow piles for the shoveling shot (sidewalk z ~ 24-30)
  for (let k = 0; k < 6; k++) DS.add(at(rbox(1.0, 0.45 + (k % 3) * 0.15, 1.1, '#f1f4f9', 0.25, { rough: 0.9, coat: 0 }), 3.7, 0.22, 20 + k * 1.6));
  // ---------- indoor living room (Mom cancels the presents) ----------
  room(IS, { w: 12, d: 10, window: 'back', winX: 2.8, wall: '#f2e6c9', floor: '#8a5a33' }); light(IS, 0); light(IS, -3, -2, '#ffd9a8', 10);
  { const tr = xtree(1.1); tr.position.set(-4.4, 0, -3.6); IS.add(tr); } logoOn(IS, 4.6, 3.1, -4.88, 1.0);
  const gifts = [['#3a86ff', '#FFB547', -3.6, -2.6], ['#9b5de5', '#f4f4f4', -4.9, -2.5], ['#2a9d8f', '#e63946', -4.2, -2.0]].map(([c, r, x, z]) => { const b = box(c, r); b.position.set(x, 0, z); b.rotation.y = x; IS.add(b); return b; });
  { const s = sign('MERRY CHRISTMAS', '#b23a2f', '#ffffff', 3.6, 0.6, 0.55); s.position.set(-1.2, 4.0, -4.88); IS.add(s); }
  // hand props
  const snowball = ball(0.16, '#f6f8fc', { rough: 0.9, coat: 0 }); DS.add(snowball);
  const coal = rbox(0.3, 0.24, 0.26, '#1d1d22', 0.08, { rough: 0.9, coat: 0 }); DS.add(coal);
  const shovel = new THREE.Group(); shovel.add(at(cyl(0.04, 0.04, 1.6, '#8a5a33'), 0, 0.8, 0)); shovel.add(at(rbox(0.55, 0.06, 0.5, '#e63946', 0.03), 0, 0.02, 0.18)); DS.add(shovel);
  const cookies = new THREE.Group(); cookies.add(cyl(0.34, 0.3, 0.04, '#f4f4f4')); for (let k = 0; k < 5; k++) cookies.add(at(cyl(0.09, 0.09, 0.04, '#c98a2b'), Math.cos(k * 1.26) * 0.17, 0.05, Math.sin(k * 1.26) * 0.17)); DS.add(cookies);
  const mailbag = rbox(0.5, 0.55, 0.25, '#6b4a2f', 0.08); DS.add(mailbag);
  const coal2 = rbox(0.3, 0.24, 0.26, '#1d1d22', 0.08, { rough: 0.9, coat: 0 }); DS.add(coal2);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#1f2f55', top: 'jacket', inner: '#e8e4da', sash: '#FFB547', badge: true, face: 'blk', pants: '#2b3550' });
  const dex = makeChar({ name: 'dex', height: 0.95, skin: PAL.skins[1], hair: '#3a2618', style: 'blkBuzz', shirt: '#f4a261', face: 'blkSmug', pants: '#26262c', hat: 'cap', hatColor: '#e63946' });
  const gpa = makeChar({ name: 'gpa', skin: PAL.skins[1], hair: '#ececec', style: 'blkBuzz', shirt: '#2f7d38', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, pants: '#5a4632' });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkLong', shirt: '#e76f51', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#3d5a80' });
  const kim = makeChar({ name: 'kim', skin: PAL.skins[0], hair: '#1d1b1f', hair2: '#2b2830', style: 'blkBob', shirt: '#9b5de5', top: 'jacket', inner: '#f4f1ea', face: 'blkSharp', lash: true, pants: '#3a3d44', glasses: true });
  const mail = makeChar({ name: 'mail', skin: PAL.skins[3], hair: '#2b1d14', style: 'blkBuzz', shirt: '#3d5a80', face: 'blkTired', moustache: true, pants: '#26314a', hat: 'cap', hatColor: '#3d5a80' });
  const NB = [
    makeChar({ name: 'n1', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#2a9d8f', face: 'blkSmug', pants: '#26262c', hat: 'beanie', hatColor: '#f4f4f4' }),
    makeChar({ name: 'n2', skin: PAL.skins[5], hair: '#2b1d14', style: 'blkLong', shirt: '#ffb703', top: 'hoodie', face: 'blkWide', lash: true, pants: '#26262c' }),
    makeChar({ name: 'n3', skin: PAL.skins[2], hair: '#c9a046', style: 'blkMessy', shirt: '#e63946', top: 'hoodie', face: 'blkSharp', pants: '#3a3d44', height: 0.8 }),
  ];
  { const b = new THREE.Group(); b.add(at(rbox(0.95, 0.42, 0.22, '#ececec', 0.12), 0, 0.2, 0.66)); b.add(at(rbox(0.6, 0.25, 0.2, '#ececec', 0.1), 0, -0.02, 0.62)); gpa.head.add(b); }
  const ALL = [hero, dex, gpa, mom, kim, mail, ...NB];
  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = day, curItems = [], sparks = [], label = null, flashA = 0, bubbles = [], stamp = null;
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k) + 1.05 * (c.height / 2.34); ly += 0.1;
    const look = hp.clone().add(V(0, ly, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char || c.obj ? c : { name: c.name, char: c })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const sparkAt = (obj, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([obj, t0]); };
  const headSpark = (c, t, t0) => sparkAt({ getWorldPosition: (v) => v.copy(headP(c)).add(V(0, 0.3, 0)) }, t, t0);
  const bubble = (c, txt, t, t0, t1 = 1e9, kind = 'say') => { if (t >= t0 && t < t1) bubbles.push([c, txt, t0, kind]); };
  const say = (c, txt, t, t0, t1 = 1e9, kind = 'say') => bubble(c, txt, t, t0, t1, kind);
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  const inHand = (c, obj, dx = -0.62, dy = 0.9, dz = 0.5) => { const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(0, c.root.rotation.y, 0); };
  // billboard entries
  const E = (name, why, r, hot = false) => ({ name, why, r, hot });
  const OTH = (sh = 0) => [E('MR. PIKE', 'STOLE A SLED', 2 + sh), E('THE CAT', 'ATE THE TURKEY', 3 + sh), E('GRANDPA LOU', 'HID THE TV REMOTE', 4 + sh)];
  const boardMe = (r = 1, why = "BROKE MRS. KIM'S WINDOW") => { const sh = r < 1.5 ? 0 : -clamp(4 - r, 0, 1) * 0 ; ENT = [E('ME', why, r, true), ...OTH(r > 3.5 ? -1 : r > 2.5 ? -0.5 : 0).map((e) => ({ ...e, r: Math.min(4, Math.max(1, e.r)) })), E('DEX', 'NOTHING (YET)', 99)]; };
  // simple ranking: ME rises from 4 to 1, others shift down
  const boardRise = (name, why, k) => { const r = lerp(4.6, 1, k); const others = ['MR. PIKE|STOLE A SLED', 'THE CAT|ATE THE TURKEY', 'GRANDPA LOU|HID THE TV REMOTE'].map((s, i) => { const [n, w] = s.split('|'); const base = i + 1; return E(n, w, base + clamp(base + 1 - r, 0, 1)); });
    ENT = [E(name, why, r, true), ...others, E(name === 'ME' ? 'DEX' : 'ME', name === 'ME' ? 'NOTHING (YET)' : 'GOOD AS GOLD', 99)]; };
  const lookBoard = (stg, f, t, d, dy = 0, dx = 0, hh = 0.015) => { shoot(stg, V(f.x + dx, f.y + dy, f.z + d), V(f.x, f.y + dy * 0.6, f.z), t, hh); stg.focus(d, 0.0005); };
  const SQ = V(-3.2, 0, -73); // where the crowd stands in the square

  // 0. hook: frame 0 = the live board, MY name climbing to #1
  const hook = (t, a, b, back) => { const k1 = back ? 1e9 : MID(0, 0.55);
    if (t < k1) { boardRise(back ? 'YOU?' : 'ME', back ? '???' : "BROKE MRS. KIM'S WINDOW", seg(t, a + 0.05, a + 0.9)); lookBoard(day, BF, t, lerp(13.4, 12.6, seg(t, a, b)), 0.3); label = back ? 'YOUR NAME?' : 'SANTA\'S LIST IS LIVE'; items(); }
    else { boardRise('ME', "BROKE MRS. KIM'S WINDOW", 1); place(hero, SQ.x, SQ.z, Math.PI); place(NB[0], SQ.x - 2.6, SQ.z - 1.2, Math.PI + 0.2); place(NB[1], SQ.x + 2.8, SQ.z - 0.8, Math.PI - 0.2);
      P(hero, t, [[k1, 'shock']], gesture('holdHead', t, k1 + 0.1, 1.6), 1); P(NB[0], t, [[k1, 'surprised']], gesture('point', t, k1 + 0.2, 1.2), 4); P(NB[1], t, [[k1, 'suspicious']], null, 5);
      label = 'TOWN SQUARE'; camLerp(day, t, k1, b, V(SQ.x + 1.2, 1.0, SQ.z + 6.5), V(SQ.x + 1.0, 1.1, SQ.z + 5.6), V(SQ.x, 3.6, BZ), V(SQ.x, 3.9, BZ), 0.02); day.focus(6, 0.0006); items(hero, NB[0], NB[1]); } };
  shot(0, day, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. this morning, my name was number one
  shot(S0(1), day, (t) => { boardRise('ME', "BROKE MRS. KIM'S WINDOW", 1); place(hero, SQ.x, SQ.z, Math.PI - 0.15);
    P(hero, t, [[S0(1), 'shock'], [MID(1, 0.6), 'terrified']], gesture('panic', t, S0(1) + 0.2, D(1)), 1, { shake: 0.2 });
    label = '#1: ME'; const hp = headP(hero); shoot(day, V(hp.x - 0.6, hp.y - 0.4, hp.z - 3.2), V(hp.x, hp.y - 0.15, hp.z), t, 0.03); day.focus(3.2, 0.0015); items(hero); });
  // 2. the reason, in big red letters -> Mrs. Kim at her broken window
  shot(S0(2), day, (t) => { const b1 = MID(2, 0.5); boardRise('ME', "BROKE MRS. KIM'S WINDOW", 1);
    if (t < b1) { lookBoard(day, V(BX, BY + 0.6, BZ), t, lerp(12.8, 12.2, seg(t, S0(2), b1)), 0); label = 'THE REASON'; items(); }
    else { place(kim, 2.4, -2.6, -1.4); P(kim, t, [[b1, 'angry'], [b1 + 0.6, 'furious']], gesture('point', t, b1 + 0.1, 1.4), 6, { talk: 0.4 }); sparkAt(crack, t, b1 + 0.1);
      label = 'MRS. KIM'; camLerp(day, t, b1, S1(2) + 0.3, V(-2.6, 1.6, -1.4), V(-2.0, 1.6, -1.8), V(5.0, 2.0, -2.5), V(5.0, 2.0, -2.5), 0.02); day.focus(4.8, 0.001); items(kim); } });
  // 3. I didn't. But Dex had a snowball in his hand and a grin on his face
  shot(S0(3), day, (t) => { const b1 = MID(3, 0.25);
    if (t < b1) { place(hero, SQ.x, SQ.z, Math.PI - 0.15); P(hero, t, [[S0(3), 'angry']], gesture('shakeNo', t, S0(3), 0.9), 1); label = 'I DIDN\'T'; close(day, hero, t, S0(3), b1, 2.9, 2.5, 0.3, 0.1); items(hero); }
    else { place(dex, SQ.x + 3.4, SQ.z + 1.2, -2.6); P(dex, t, [[b1, 'smug'], [MID(3, 0.75), 'laugh']], gesture('hold', t, b1, D(3)), 3); inHand(dex, snowball, -0.62, 1.05, 0.62);
      label = 'MY BROTHER DEX'; close(day, dex, t, b1, S1(3) + 0.3, 2.9, 2.2, -0.35, 0.05); items(dex); } });
  // 4. "The list is never wrong," he said. Loud. So the whole square heard.
  shot(S0(4), day, (t) => { boardRise('ME', "BROKE MRS. KIM'S WINDOW", 1); place(dex, SQ.x + 3.4, SQ.z + 1.2, -2.0); place(hero, SQ.x, SQ.z, 1.2);
    place(NB[0], SQ.x - 2.8, SQ.z - 1.4, 0.9); place(NB[1], SQ.x + 1.4, SQ.z - 3.0, 0.2); place(NB[2], SQ.x - 0.8, SQ.z - 3.4, 0.6); place(kim, SQ.x + 5.6, SQ.z - 1.8, -1.0);
    P(dex, t, [[S0(4), 'smug']], gesture('point', t, S0(4) + 0.1, D(4)), 3, { talk: t < MID(4, 0.45) ? 0.7 : 0 }); P(hero, t, [[S0(4), 'worried'], [MID(4, 0.6), 'embarrassed']], gesture('slump', t, MID(4, 0.5), D(4)), 1);
    [NB[0], NB[1], NB[2], kim].forEach((c, k) => P(c, t, [[S0(4), 'neutral'], [MID(4, 0.55) + k * 0.1, k % 2 ? 'disgusted' : 'suspicious']], gesture(k === 3 ? 'point' : 'think', t, MID(4, 0.5) + k * 0.1, 1.4), 4 + k));
    say(dex, 'THE LIST IS NEVER WRONG!', t, S0(4) + 0.1, MID(4, 0.7), 'loud'); label = t > MID(4, 0.6) ? 'THE WHOLE SQUARE' : null;
    camLerp(day, t, S0(4), S1(4) + 0.3, V(SQ.x + 1.2, 2.6, SQ.z + 10.5), V(SQ.x + 1.0, 2.4, SQ.z + 9.4), V(SQ.x + 1.2, 1.3, SQ.z - 1), V(SQ.x + 1.2, 1.3, SQ.z - 1), 0.02); day.focus(9, 0.0005); items(dex, hero, NB[0], NB[1], NB[2], kim); });
  // 5. nobody believed me. Mom cancelled my presents (living room). Mrs. Kim gave me coal (street).
  shot(S0(5), day, (t) => { const b1 = MID(5, 0.22), b2 = MID(5, 0.7);
    if (t < b1) { place(hero, SQ.x, SQ.z, 0.2); P(hero, t, [[S0(5), 'sad']], gesture('slump', t, S0(5), 1), 1); label = 'NOBODY BELIEVED ME'; close(day, hero, t, S0(5), b1, 2.8, 2.5, 0.2, 0.1); items(hero); }
    else if (t < b2) { curStage = ind; place(mom, -2.6, -1.0, 0.9); place(hero, 0.4, 0.6, -1.3); P(mom, t, [[b1, 'angry']], gesture('shakeNo', t, b1 + 0.1, b2 - b1), 5, { talk: 0.5 }); P(hero, t, [[b1, 'crying']], null, 1);
      gifts.forEach((g, k) => { g.visible = true; g.scale.setScalar(1 - seg(t, b1 + 0.4 + k * 0.15, b1 + 0.7 + k * 0.15)); }); say(mom, 'NO PRESENTS!', t, b1 + 0.1);
      label = 'PRESENTS: CANCELLED'; camLerp(ind, t, b1, b2, V(1.6, 1.8, 4.2), V(1.2, 1.75, 3.6), V(-2.4, 1.4, -1.4), V(-2.6, 1.4, -1.6), 0.02); ind.focus(5.5, 0.001); items(mom, hero); }
    else { place(kim, 2.0, 0.4, -1.9); place(hero, 0.2, 0.0, 1.3); P(kim, t, [[b2, 'smug']], gesture('point', t, b2, 0.8), 6); P(hero, t, [[b2, 'shock'], [b2 + 0.5, 'sad']], gesture('hold', t, b2 + 0.1, D(5)), 1); inHand(hero, coal, 0, 1.05, 0.62);
      label = 'COAL. REAL COAL.'; camLerp(day, t, b2, S1(5) + 0.3, V(-3.4, 1.4, 2.2), V(-3.0, 1.35, 1.8), V(1.1, 1.0, 0.2), V(1.1, 1.0, 0.2), 0.02); day.focus(4.2, 0.001); items(kim, hero); } });
  // 6. I shoveled the whole street. Still number one.
  shot(S0(6), day, (t) => { const b1 = MID(6, 0.6);
    if (t < b1) { const z = 30 - (t - S0(6)) * 1.2; place(hero, 2.2, z, Math.PI); P(hero, t, [[S0(6), 'determined']], gesture('hold', t, S0(6), D(6)), 1, { lean: 0.25 + 0.12 * Math.sin(t * 7), gait: 0.4, dist: (t - S0(6)) * 1.2 });
      shovel.visible = true; shovel.position.copy(hero.root.localToWorld(V(0, 0.05, 0.85))); shovel.rotation.set(0.5 + 0.15 * Math.sin(t * 7), Math.PI, 0);
      label = 'SHOVELED THE STREET'; camLerp(day, t, S0(6), b1, V(-1.8, 1.4, z - 4.6), V(-1.5, 1.5, z - 4.0), V(2.4, 0.9, z), V(2.4, 0.9, z), 0.02); day.focus(4.8, 0.001); items(hero); }
    else { boardRise('ME', "BROKE MRS. KIM'S WINDOW", 1); lookBoard(day, V(BX, BY + 0.6, BZ), t, lerp(12.8, 12.3, seg(t, b1, S1(6))), 0); label = 'STILL #1'; items(); } });
  // 7. I sang carols to the mailman. Still number one.
  shot(S0(7), day, (t) => { const b1 = MID(7, 0.6);
    if (t < b1) { place(hero, 1.6, 36, Math.PI / 2 + 0.7); place(mail, 3.6, 36.4, -Math.PI / 2 - 0.7); P(hero, t, [[S0(7), 'excited']], gesture('armsOut', t, S0(7), D(7)), 1, { talk: 0.6, sway: 0.08 * Math.sin(t * 6) });
      P(mail, t, [[S0(7), 'confused'], [MID(7, 0.35), 'disgusted']], gesture('hold', t, S0(7), D(7)), 8); inHand(mail, mailbag, 0.7, 0.85, 0.1); say(hero, '♪ JINGLE BELLS ♪', t, S0(7) + 0.1, 1e9, 'loud');
      label = 'CAROLS FOR THE MAILMAN'; camLerp(day, t, S0(7), b1, V(2.4, 1.5, 30.6), V(2.5, 1.45, 31.4), V(2.6, 1.3, 36.2), V(2.6, 1.3, 36.2), 0.02); day.focus(4.6, 0.001); items(hero, mail); }
    else { boardRise('ME', "BROKE MRS. KIM'S WINDOW", 1); lookBoard(day, V(BX, BY + 0.6, BZ), t, lerp(12.6, 12.1, seg(t, b1, S1(7))), 0, 0.3); label = 'STILL #1'; items(); } });
  // 8. Grandpa Lou sat down (bench at the square): "Kid, what does Santa do with his list?"
  const BNX = 3.05, BNZ = -77.4;
  const benchPair = (t, eh, eg, gH, gG, tk) => { place(hero, BNX - 0.1, BNZ - 0.92, -Math.PI / 2, 0.36); place(gpa, BNX - 0.1, BNZ + 0.92, -Math.PI / 2, 0.28);
    hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, eh), ...(eg ? mixPose(eg) : {}), talk: tk === 'h' ? 0.6 : 0 }); gpa.pose({ t, sit: 1, blink: autoBlink(t, 9), ...exprAt(t, gH), ...(gG ? mixPose(gG) : {}), talk: tk === 'g' ? 0.6 : 0 }); };
  shot(S0(8), day, (t) => { const b1 = MID(8, 0.3);
    if (t < b1) { const u = seg(t, S0(8), b1); place(hero, BNX - 0.1, BNZ - 0.92, -Math.PI / 2, 0.36); hero.pose({ t, sit: 1, blink: autoBlink(t, 1), ...exprAt(t, [[S0(8), 'sad']]), ...mixPose(gesture('slump', t, S0(8), 2)) });
      place(gpa, BNX - 0.1 - (1 - u) * 0.5, BNZ + 0.92 + (1 - u) * 1.4, -Math.PI / 2 - (1 - u) * 1.2, 0.28 * u); gpa.pose({ t, sit: u, gait: 1 - u, dist: u * 1.8, blink: autoBlink(t, 9), ...exprAt(t, [[S0(8), 'neutral']]) });
      label = 'GRANDPA LOU'; camLerp(day, t, S0(8), b1, V(BNX - 9.0, 1.15, BNZ + 0.6), V(BNX - 8.2, 1.15, BNZ + 0.5), V(BNX, 1.25, BNZ + 0.6), V(BNX, 1.25, BNZ + 0.4), 0.02); day.focus(5, 0.001); items(hero, gpa); }
    else { benchPair(t, [[b1, 'sad'], [MID(8, 0.75), 'confused']], null, [[b1, 'smug']], gesture('think', t, b1, D(8)), 'g'); say(gpa, 'WHAT DOES SANTA DO WITH HIS LIST?', t, b1 + 0.1);
      label = null; close(day, gpa, t, b1, S1(8) + 0.3, 2.9, 2.3, 0.45, 0.1); items(hero, gpa); } });
  // 9. "He makes it." "And then?"
  shot(S0(9), day, (t) => { const b1 = MID(9, 0.5);
    if (t < b1) { benchPair(t, [[S0(9), 'confused']], gesture('shrug', t, S0(9), b1 - S0(9)), [[S0(9), 'smug']], null, 'h'); say(hero, 'HE MAKES IT.', t, S0(9) + 0.05); close(day, hero, t, S0(9), b1, 2.8, 2.5, -0.4, 0.1); }
    else { benchPair(t, [[S0(9), 'confused']], null, [[b1, 'smug']], gesture('pointUp', t, b1, D(9)), 'g'); say(gpa, 'AND THEN?', t, b1 + 0.05); close(day, gpa, t, b1, S1(9) + 0.3, 2.7, 2.3, 0.4, 0.1); }
    label = null; items(hero, gpa); });
  // 10. He checks it twice.
  shot(S0(10), day, (t) => { benchPair(t, [[S0(10), 'confused'], [MID(10, 0.45), 'shock'], [MID(10, 0.8), 'excited']], gesture('pointUp', t, MID(10, 0.5), D(10)), [[S0(10), 'smug']], null, null);
    headSpark(hero, t, MID(10, 0.5)); label = t > MID(10, 0.4) ? 'HE CHECKS IT TWICE' : null; close(day, hero, t, S0(10), S1(10) + 0.3, 2.9, 2.0, -0.45, 0.1); items(hero, gpa); });
  // 11. at midnight, the billboard flickered. My name slid all the way down.
  shot(S0(11), nt, (t) => { const b1 = MID(11, 0.45); flick = t < b1 ? 0.5 + 0.5 * Math.sin(t * 23) * Math.sin(t * 7) : 0.15 * (1 - seg(t, b1, b1 + 0.5));
    const k = seg(t, b1, S1(11)); ENT = [E('ME', "BROKE MRS. KIM'S WINDOW", lerp(1, 99, k), true), E('MR. PIKE', 'STOLE A SLED', 2 - k), E('THE CAT', 'ATE THE TURKEY', 3 - k), E('GRANDPA LOU', 'HID THE TV REMOTE', 4 - k), E('DEX', 'NOTHING (YET)', 99)];
    label = t < b1 ? 'MIDNIGHT' : 'SLIDING DOWN'; lookBoard(nt, NBF, t, lerp(13.6, 12.6, seg(t, S0(11), S1(11))), 0.3, 0.3, 0.02); items(); });
  // 12. and a new name crashed in at number one: "Dex. Lied about his brother."
  shot(S0(12), nt, (t) => { const b1 = MID(12, 0.45), b2 = MID(12, 0.75); flick = 0;
    const k = backOut(seg(t, S0(12) + 0.2, b1)); ENT = [E('DEX', 'LIED ABOUT HIS BROTHER', lerp(99, 1, k), true), E('MR. PIKE', 'STOLE A SLED', 1 + k), E('THE CAT', 'ATE THE TURKEY', 2 + k), E('GRANDPA LOU', 'HID THE TV REMOTE', 3 + k), E('ME', 'GOOD AS GOLD', 99)];
    if (t < b2) { flashA = t > b1 - 0.2 && t < b1 + 0.1 ? 0.6 : 0; label = t > b1 ? '#1: DEX' : null; lookBoard(nt, V(0, BY + 0.6, NBZ), t, lerp(12.8, 11.8, seg(t, S0(12), b2)), 0, -0.3, 0.03); items(); }
    else { place(dex, 0.4, -2.2, 0.1); P(dex, t, [[b2, 'shock'], [b2 + 0.4, 'terrified']], gesture('holdHead', t, b2, D(12)), 3, { shake: 0.3 }); label = 'BUSTED'; close(nt, dex, t, b2, S1(12) + 0.3, 2.8, 2.1, 0.3, 0.1); items(dex); } });
  // 13. He got my coal. I got Mrs. Kim's cookies.
  shot(S0(13), day, (t) => { const b1 = MID(13, 0.45);
    if (t < b1) { place(dex, 2.0, -6, -1.7); place(kim, 0.0, -6.2, 1.5); P(dex, t, [[S0(13), 'sad'], [MID(13, 0.25), 'crying']], gesture('hold', t, S0(13) + 0.1, D(13)), 3); P(kim, t, [[S0(13), 'smug']], gesture('point', t, S0(13), 0.9), 6); inHand(dex, coal2, 0, 1.05, 0.62);
      label = 'COAL FOR DEX'; camLerp(day, t, S0(13), b1, V(-1.0, 1.6, -1.6), V(-0.6, 1.55, -2.2), V(1.0, 1.2, -6.2), V(1.0, 1.2, -6.2), 0.02); day.focus(4.4, 0.001); items(dex, kim); }
    else { place(hero, 1.6, -3.2, -1.2); P(hero, t, [[b1, 'happy'], [b1 + 0.5, 'laugh']], gesture('hold', t, b1, D(13)), 1); inHand(hero, cookies, 0, 1.0, 0.62); headSpark(hero, t, b1 + 0.2);
      label = 'COOKIES FOR ME'; close(day, hero, t, b1, S1(13) + 0.3, 3.0, 2.3, 0.3, 0.1); items(hero); } });
  // 14. but that wasn't the strangest world in the catalogue
  shot(S0(14), day, (t) => { place(hero, 1.6, -3.2, -1.2); P(hero, t, [[S0(14), 'suspicious'], [MID(14, 0.6), 'nervous']], gesture('lookAround', t, S0(14), D(14)), 1); inHand(hero, cookies, 0, 1.0, 0.62);
    label = 'NOT THE STRANGEST WORLD'; close(day, hero, t, S0(14), S1(14) + 0.3, 3.2, 2.5, -0.3, 0.1); items(hero); });
  // 15. question -> back to the hook framing (board with YOUR name climbing)
  shot(S0(15), day, (t) => hook(t, S0(15), DURATION, true));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); [snowball, coal, coal2, shovel, cookies, mailbag].forEach((o) => { o.visible = false; });
    gifts.forEach((g) => { g.visible = true; g.scale.setScalar(1); }); boardMe(); flick = 0; curItems = []; sparks = []; bubbles = []; label = null; flashA = 0; };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      [snowball, coal, coal2, shovel, cookies, mailbag].forEach((o) => { if (o.parent !== stg.scene) stg.scene.add(o); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      drawBoard(t);
      R.toneMappingExposure = curStage.expo;
      if (curStage === day) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      if (curStage !== ind) { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let k = 0; k < 70; k++) { const x = ((k * 137.5) % 100) / 100 * W + Math.sin(t * 0.9 + k) * W * 0.02, y = (((k * 61.8) % 100) / 100 * H + t * H * (0.05 + (k % 5) * 0.012)) % H, r = W * (0.003 + (k % 3) * 0.0022); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [o, t0] of sparks) { const q = proj(o, 0.3); if (!q) continue; const u = clamp((t - t0) / 0.6); ctx.save(); ctx.translate(q[0], q[1]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = W * (0.04 + 0.12 * u); ctx.fillStyle = k % 2 ? '#FFB547' : '#ffffff'; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, W * 0.012 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.restore(); }
      for (const [c, txt, t0, kind] of bubbles) { const q = proj(c, 0.75); if (!q) continue; const s = backOut(clamp((t - t0) / 0.3)); if (s <= 0.01) continue; const shake = kind === 'loud' ? Math.sin(t * 40) * W * 0.004 : 0;
        ctx.font = `900 ${W * 0.048}px Nunito`; const ww = ctx.measureText(txt).width / 2 + W * 0.07; ctx.save(); ctx.translate(Math.max(ww, Math.min(W - ww, q[0] + shake)), Math.max(H * 0.21, Math.min(q[1], H * 0.5))); ctx.scale(s, s); ctx.font = `900 ${W * 0.048}px Nunito`;
        const bg = kind === 'loud' ? '#FFB547' : '#ffffff', fg = '#0E1630';
        const w = ctx.measureText(txt).width + W * 0.07, h = W * 0.1; ctx.fillStyle = bg; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, h / 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, -h / 2 + h * 0.04); ctx.restore(); }
      const pill = (txt) => { const y = H * 0.12; ctx.save(); ctx.font = `900 ${W * 0.065}px Nunito`; const w = ctx.measureText(txt).width + W * 0.1, h = W * 0.12; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,236,190,${0.8 * flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['santa\'s', 'naughty', 'list', 'billboard', 'live', 'one', 'window', 'dex', 'snowball', 'grin', 'wrong', 'loud', 'coal', 'shoveled', 'carols', 'mailman', 'grandpa', 'twice', 'midnight', 'flickered', 'down', 'crashed', 'lied', 'brother', 'cookies', 'strangest', 'catalogue'] });
      if (t < 0.7) { const a = 1 - seg(t, 0.5, 0.7); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W * 0.04, H * 0.035, W * 0.36, W * 0.1, W * 0.05); ctx.fill(); drawLogo(ctx, W * 0.09, H * 0.035 + W * 0.05, W * 0.075); ctx.font = `900 ${W * 0.048}px Nunito`; ctx.fillStyle = '#FFB547'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD #47', W * 0.14, H * 0.035 + W * 0.053); ctx.restore(); }
      { const te = S1(15) - 0.1; if (t > te) { const u = backOut(clamp((t - te) / 0.45)); ctx.save(); ctx.translate(W / 2, H * 0.27); ctx.rotate(-0.08); ctx.scale(u, u); ctx.fillStyle = '#f4ecd8'; ctx.strokeStyle = '#0E1630'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(-W * 0.27, -W * 0.16, W * 0.54, W * 0.32, W * 0.03); ctx.fill(); ctx.stroke(); drawLogo(ctx, -W * 0.15, 0, W * 0.15); ctx.fillStyle = '#0E1630'; ctx.font = `900 ${W * 0.05}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WORLD', W * 0.09, -W * 0.05); ctx.fillStyle = '#e63946'; ctx.font = `900 ${W * 0.075}px Nunito`; ctx.fillText('#47', W * 0.09, W * 0.04); ctx.restore(); } }
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
