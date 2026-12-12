// In This Town ep.41 "your last search floats over your head... except mine" (Premise rule: everyone has it, the narrator is the one
// exception, plus one cheater: the mayor's giant hat hides his; stakes: the town park; twist: the hero's blank head is a disguise, his
// secret search "how to make a hat fly" + the town leaf blower blow the hat off at the mayor's speech: "how to leave town tonight").
// Complete one-part story, open-loop script (LOOPS.md). Kit v7 (template: itt_number.js helpers + bubbles).
// New device: 2D search bars over heads (magnifier + typed text), hat-top POV, night bedroom stage with a typed search card.
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, tree, bench, bush, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './search_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WT = (i, pre, n = 0, f = 0.8) => { const h = WORDS.filter((w) => w.s >= S0(i) - 0.05 && w.s < S1(i) && w.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(pre)); return h[n] ? h[n].s : MID(i, f); };

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 26, dof: true });
  const R = DY.renderer;
  const IN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 40, shadowBox: 12, dof: true });
  const NT = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, night: true, fov: 40, shadowBox: 10, dof: true });
  DY.expo = 1.05; IN.expo = 0.95; NT.expo = 1.05;
  const town = buildTown(DY.scene, { clear: [-60, 45] });
  const DS = DY.scene, IS = IN.scene, NS = NT.scene;
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); return g; };
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16, y = 4.6) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); sc.add(p); return p; };

  // ---------- hallway (IN x=-80) ----------
  room(IS, { w: 16, d: 7, wall: '#d8d2c2', floor: '#8a9096' }).group.position.x = -80; light(IS, -84, 1, '#fff2dc', 10); light(IS, -76, 1, '#fff2dc', 10);
  for (let i = -7; i <= 7; i++) { IS.add(at(rbox(0.95, 2.5, 0.5, ['#3f6fb5', '#2f8f9a'][(i + 8) % 2], 0.03), -80 + i, 1.25, -3.15)); IS.add(at(rbox(0.3, 0.04, 0.02, '#1d1b1f', 0.01, { cast: false }), -80 + i, 2.2, -2.89)); }
  logoOn(IS, -80, 3.6, -3.4, 0.9);
  // ---------- mayor's office (IN x=-40) ----------
  room(IS, { w: 12, d: 9, window: 'left', wall: '#cfc0a6', floor: '#7a4a2a' }).group.position.x = -40; light(IS, -40, 1, '#fff2dc', 12);
  IS.add(at(rbox(2.0, 1.1, 1.8, '#6b2f3a', 0.2), -40, 0.55, -2.6)); IS.add(at(rbox(2.0, 1.4, 0.5, '#6b2f3a', 0.2), -40, 1.3, -3.3)); for (const s of [-1, 1]) IS.add(at(rbox(0.4, 0.9, 1.8, '#5a2630', 0.15), -40 + s * 1.1, 1.1, -2.6));
  { const s = sign('MAYOR', '#0E1630', '#FFB547', 2.4, 0.6, 0.6); s.position.set(-41.6, 3.8, -4.37); IS.add(s); } logoOn(IS, -37.6, 3.8, -4.37, 0.8);
  // ---------- bedroom at night (NT x=0) ----------
  room(NS, { w: 10, d: 8, window: 'left', night: true, wall: '#8fa3c8', floor: '#7a5a3a' }); light(NS, 2, 1, '#9fb8ff', 5, 4.4);
  NS.add(at(rbox(2.4, 0.1, 1.1, '#9a6a3a', 0.03), 0, 1.15, -2.6)); for (const s of [-1, 1]) NS.add(at(rbox(0.1, 1.1, 1.0, '#7a5232', 0.02), s * 1.1, 0.55, -2.6));
  const lap = new THREE.Group(); lap.add(rbox(0.8, 0.05, 0.55, '#c9ccd4', 0.02, { metal: 0.5 })); lap.add(rot(at(rbox(0.8, 0.52, 0.04, '#26262c', 0.02), 0, 0.27, -0.26), -0.15, 0, 0)); lap.add(rot(at(rbox(0.72, 0.44, 0.01, '#bfe9ff', 0.01, { emissive: '#bfe9ff', ei: 1.4, cast: false }), 0, 0.27, -0.235), -0.15, 0, 0)); lap.position.set(0, 1.23, -2.55); NS.add(lap);
  light(NS, 0, -1.8, '#bfe9ff', 5, 1.9); light(NS, 1.5, 0.5, '#ffd9a0', 6, 2.6); NS.add(at(rbox(0.9, 0.9, 0.9, '#3d5a80', 0.1), 0, 0.45, -1.4));
  logoOn(NS, 2.6, 2.8, -3.87, 0.8);
  // ---------- school front + stage (DY x=60) ----------
  const SX = 60;
  { const g = new THREE.Group(); g.position.set(SX, 0, -4); DS.add(g); g.add(at(rbox(16, 7, 0.8, '#b0603f', 0.05), 0, 3.5, 0)); g.add(at(rbox(16.4, 0.4, 7, '#6b6f78', 0.05), 0, 7.2, -3.0)); g.add(at(rbox(3.2, 3.0, 0.3, '#3d5a80', 0.04), 0, 2.4, 0.5));
    g.add(at(rbox(8.0, 0.6, 3.4, '#c9ccd4', 0.04), 0, 0.3, 2.2)); for (const x of [-5.2, 5.2]) g.add(at(rbox(2.4, 2.0, 0.2, '#a9dcff', 0.04, { emissive: '#6fc3ff', ei: 0.25 }), x, 3.6, 0.45));
    const s = sign('TOWN SCHOOL', '#0E1630', '#FFB547', 5.0, 0.9, 0.6); s.position.set(0, 5.6, 0.45); g.add(s); logoOn(g, 3.6, 5.6, 0.46, 0.8);
    g.add(at(rbox(0.12, 7.4, 0.12, '#c9ccd4', 0.02, { metal: 0.5 }), 6.6, 3.7, 0.55)); for (let k = 0; k < 14; k++) g.add(at(rbox(0.9, 0.06, 0.06, '#c9ccd4', 0.02, { metal: 0.5 }), 7.0, 0.4 + k * 0.5, 0.55)); g.add(at(rbox(0.12, 7.4, 0.12, '#c9ccd4', 0.02, { metal: 0.5 }), 7.4, 3.7, 0.55)); }
  const podium = new THREE.Group(); podium.add(at(rbox(1.0, 1.25, 0.6, '#3d5a80', 0.04), 0, 0.62, 0)); { const s = sign('MAYOR', '#3d5a80', '#FFB547', 0.9, 0.3, 0.6); s.position.set(0, 0.95, 0.31); podium.add(s); } podium.position.set(SX, 0.6, -1.4); DS.add(podium);
  const blower = new THREE.Group(); blower.add(at(rbox(1.8, 1.5, 1.4, '#e9a23b', 0.1), 0, 0.75, 0)); { const n = cyl(0.42, 0.55, 1.6, '#3a3d44'); n.rotation.z = Math.PI / 2; n.position.set(-1.6, 0.95, 0); blower.add(n); }
  { const s = sign('TOWN LEAF BLOWER', '#e9a23b', '#0E1630', 1.6, 0.4, 0.55); s.position.set(0.1, 1.0, 0.71); blower.add(s); } for (const x of [-0.6, 0.6]) blower.add(at(cyl(0.25, 0.25, 0.2, '#1d1b1f'), x, 0.2, 0.75)); blower.position.set(SX + 6.0, 0, 1.0); DS.add(blower);
  // ---------- park (DY x=-60) ----------
  const PX = -60, PZ = -20; DS.add(tree(PX - 2.5, PZ - 3, 1.7, 5)); DS.add(bench(PX + 1.2, PZ - 1.2, 0)); DS.add(bush(PX + 4.5, PZ - 3.5, 1.2)); DS.add(bush(PX - 6, PZ - 2, 1.0));
  { const s = sign('TOWN PARK', '#2f6b4f', '#ffffff', 2.4, 0.6, 0.6); const p = at(rbox(0.12, 1.8, 0.12, '#7a5232', 0.02), PX + 4.0, 0.9, PZ + 0.8); DS.add(p); s.position.set(PX + 4.0, 2.0, PZ + 0.87); DS.add(s); } logoOn(DS, PX + 1.2, 1.7, PZ - 1.65, 0.45);
  // ---------- props ----------
  const ballP = ball(0.25, '#e63946'); DS.add(ballP);
  const phone = new THREE.Group(); phone.add(rbox(0.32, 0.55, 0.05, '#26262c', 0.03)); phone.add(at(rbox(0.28, 0.48, 0.01, '#bfe9ff', 0.01, { emissive: '#bfe9ff', ei: 1, cast: false }), 0, 0, 0.03)); DS.add(phone);

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#2f8f9a', top: 'hoodie', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const mayor = makeChar({ name: 'mayor', skin: PAL.skins[0], hair: '#8a8f99', style: 'none', shirt: '#5b3d8f', top: 'jacket', inner: '#f4f1ea', face: 'blkSmug', moustache: true, pants: '#26262c' });
  const dad = makeChar({ name: 'dad', skin: PAL.skins[1], hair: '#4a2f1b', style: 'blkBuzz', shirt: '#3d5a80', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', stubble: true, pants: '#3a3d44' });
  const tea = makeChar({ name: 'tea', skin: PAL.skins[3], hair: '#6b4a2f', style: 'blkBob', shirt: '#7a5232', top: 'jacket', inner: '#f4f1ea', face: 'blkTired', glasses: true, lash: true, pants: '#3a3d44' });
  const gma = makeChar({ name: 'gma', skin: PAL.skins[2], hair: '#e8e4da', style: 'blkBob', shirt: '#b98cff', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', glasses: true, lash: true, pants: '#3a3d44' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c' });
  const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[0], hair: '#b5451d', style: 'blkBob', shirt: '#ff6fae', face: 'blkWide', lash: true, pants: '#3a3d44' });
  const nei = makeChar({ name: 'nei', skin: PAL.skins[4], hair: '#1d1b1f', style: 'blkLong', shirt: '#e9a23b', top: 'tee', face: 'blkSharp', lash: true, pants: '#3a3d44' });
  const ALL = [hero, mayor, dad, tea, gma, K1, K2, nei];
  // the mayor's giant hat (rig units on the head)
  const hat = new THREE.Group(); hat.add(at(cyl(0.95, 0.95, 0.08, '#1d1b1f'), 0, 0, 0)); hat.add(at(cyl(0.68, 0.72, 2.6, '#1d1b1f'), 0, 1.3, 0)); hat.add(at(cyl(0.73, 0.73, 0.35, '#d62828'), 0, 0.3, 0)); hat.add(at(cyl(0.6, 0.6, 0.02, '#0b0b10', { cast: false }), 0, 2.61, 0));
  hat.position.set(0, 1.28, 0); mayor.head.add(hat);
  const hatTop = new THREE.Object3D(); hatTop.position.set(0, 2.62, 0); hat.add(hatTop);

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = IN, curItems = [], label = null, bubs = [], tags = [], sparks = [], flashA = 0, allow = [], card = null, wind = 0, hatFly = -1;
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, ly, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => ({ name: c.name, char: c, floor: c.root.position.y })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  const bub = (c, txt, t, t0, o = {}) => { if (t >= t0 && t < (o.end ?? 1e9)) bubs.push([c, txt, t0, o.col ?? '#0E1630', o.s ?? 1]); };
  const tag = (c, txt, t0 = -9, o = {}) => tags.push([c, txt, t0, o]);
  const sparkAt = (c, t, t0) => { if (t >= t0 && t < t0 + 0.6) sparks.push([c, t0]); };
  const inHand = (c, obj, dx = 0, dy = 1.05, dz = 0.72, tilt = 0) => { if (obj.parent !== curStage.scene) curStage.scene.add(obj); const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(tilt, c.root.rotation.y, 0); };
  const walkX = (c, t, a, x0, x1, z, dur, e, g, seed = 1, y = 0) => { const k = clamp((t - a) / dur), d = Math.abs(x1 - x0) * k; place(c, lerp(x0, x1, k), z, x1 > x0 ? Math.PI / 2 : -Math.PI / 2, y); c.pose({ t, gait: k < 1 ? 1 : 0, dist: d, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : {}) }); };
  const walkZ = (c, t, a, x, z0, z1, dur, e, g, seed = 1, y = 0.2) => { const k = clamp((t - a) / dur), d = Math.abs(z1 - z0) * k; place(c, x, lerp(z0, z1, k), z1 > z0 ? 0 : Math.PI, y); c.pose({ t, gait: k < 1 ? 1 : 0, dist: d, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : {}) }); };
  const HX = -80, OX = -40;
  const SEARCH = { dad: 'how to be cool for teenagers', tea: 'can teachers quit in the middle of class', nei: 'is my cat secretly evil', gma: 'how to win bingo every time', k1: 'how to get out of math', k2: 'is it normal to talk to my plants' };

  // 0 + 15 (loop): street, a search bar over every head
  const street = (t, a, b, lbl) => { const z = -20; place(dad, 1.6, z - 0.4, 0.4, 0.2); P(dad, t, [[0, 'neutral']], gesture('wave', t, a + 0.6, 1.6), 6); place(nei, 3.0, z - 2.8, -0.3, 0.2); P(nei, t, [[0, 'suspicious']], null, 7);
    walkZ(K1, t, a - 1.0, 0.9, z - 8, z + 1, 6, [[0, 'neutral']], null, 3); tag(dad, SEARCH.dad, a + 0.2, { s: 0.85 }); tag(nei, SEARCH.nei, a + 0.5, { s: 0.8 }); tag(K1, SEARCH.k1, a + 0.8, { s: 0.8 });
    camLerp(DY, t, a, b, V(0.4, 1.8, z + 9.0), V(0.8, 1.75, z + 7.6), V(2.0, 1.7, z - 1.5), V(2.0, 1.7, z - 1.5), 0.02); DY.focus(8.5, 0.0004); label = lbl; items(dad, nei, K1); };
  const exc = WT(0, 'except', 0, 0.85);
  shot(0, DY, (t) => street(t, 0, exc, 'YOUR LAST SEARCH'));
  shot(exc, DY, (t) => { place(hero, 1.8, -12, 0.15, 0.2); P(hero, t, [[0, 'neutral'], [exc + 0.4, 'smug']], gesture('pointUp', t, exc + 0.1, 1.4), 1); tag(hero, null, exc, { s: 1.1 }); close(DY, hero, t, exc, S1(0) + 0.3, 3.6, 2.9, 0.1, 0.25, 0.02, -0.1); label = 'EXCEPT MINE'; items(hero); });
  // 1. dad: how to be cool for teenagers / teacher: can teachers quit in the middle of class
  const tc = WT(1, 'my', 1, 0.5);
  shot(S0(1), DY, (t) => { place(dad, 1.6, -20.4, 0.1, 0.2); P(dad, t, [[0, 'proud']], gesture('proud', t, S0(1) + 0.2, 3), 6); tag(dad, SEARCH.dad, S0(1), { s: 1.05 }); close(DY, dad, t, S0(1), tc, 3.6, 3.0, 0.2, 0.3, 0.02, -0.05); label = 'MY DAD'; items(dad); });
  shot(tc, IN, (t) => { place(tea, HX, -0.6, 0.2); P(tea, t, [[0, 'neutral'], [tc + 0.6, 'sleepy']], gesture('facepalm', t, tc + 0.5, 3), 7); tag(tea, SEARCH.tea, tc, { s: 1.0 }); place(K2, HX + 2.8, 0.6, -0.6); P(K2, t, [[0, 'confused']], null, 5);
    camLerp(IN, t, tc, S1(1) + 0.3, V(HX + 0.8, 1.9, 4.4), V(HX + 0.7, 1.9, 3.8), V(HX + 0.4, 1.75, -0.6), V(HX + 0.4, 1.8, -0.6), 0.02); IN.focus(4.4, 0.0007); label = 'MY TEACHER'; items(tea, K2); });
  // 2. nobody here has secrets. nobody except me... and one other person
  const oo = WT(2, 'and', 0, 0.7);
  shot(S0(2), IN, (t) => { [[K1, 'embarrassed', SEARCH.k1], [K2, 'nervous', SEARCH.k2], [tea, 'sleepy', SEARCH.tea]].forEach(([c, e, s], i) => { place(c, HX - 2.1 + i * 2.1, -0.6 + (i % 2) * 0.6, 0.2 - 0.15 * i); P(c, t, [[0, 'neutral'], [S0(2) + 0.4 + i * 0.2, e]], null, i + 3); tag(c, s, S0(2) + 0.15 * i, { s: 0.72 }); });
    camLerp(IN, t, S0(2), oo, V(HX, 1.9, 11.0), V(HX, 1.85, 9.8), V(HX, 1.7, -0.3), V(HX, 1.75, -0.3), 0.02); IN.focus(7.5, 0.0004); label = 'NO SECRETS'; items(K1, K2, tea); });
  shot(oo, IN, (t) => { place(hero, HX + 1.6, 1.6, 0.1); P(hero, t, [[0, 'smug'], [oo + 0.3, 'suspicious']], gesture('think', t, oo + 0.1, 3), 1); tag(hero, null); close(IN, hero, t, oo, S1(2) + 0.3, 3.4, 2.8, 0.2, 0.2); label = '...AND ONE OTHER PERSON'; items(hero); });
  // 3. the mayor never takes off his giant hat. not even to sleep
  const ns = WT(3, 'not', 0, 0.75);
  shot(S0(3), DY, (t) => { walkZ(mayor, t, S0(3) - 1.0, 1.7, -32, -24, ns - S0(3) + 1.0, [[0, 'smug']], null, 9); camLerp(DY, t, S0(3), ns, V(0.6, 1.4, -18.6), V(0.8, 1.5, -19.6), V(1.7, 2.6, -25), V(1.7, 2.8, -25), 0.02); DY.focus(6, 0.0005); label = 'THE MAYOR'; items(mayor); });
  shot(ns, IN, (t) => { place(mayor, OX, -2.3, 0, 0.65); P(mayor, t, [[0, 'asleep']], null, 9, { sit: 1, nod: 0.15 + 0.05 * Math.sin(t * 2) }); camLerp(IN, t, ns, S1(3) + 0.3, V(OX + 0.6, 2.4, 3.4), V(OX + 0.5, 2.3, 2.8), V(OX, 2.0, -2.4), V(OX, 2.05, -2.4), 0.02); IN.focus(5, 0.0006); label = 'NOT EVEN TO SLEEP'; items(mayor); });
  // 4. nobody wondered why. until Monday: I climbed onto the school roof to get my ball back
  const un = WT(4, 'until', 0, 0.35);
  shot(S0(4), DY, (t) => { [[dad, 1.4], [nei, 3.2]].forEach(([c, x], i) => { place(c, x, -21 - i * 1.6, -0.2 + 0.5 * i, 0.2); P(c, t, [[0, 'neutral']], gesture('shrug', t, S0(4) + 0.2 + 0.2 * i, 1.6), 6 + i); tag(c, i ? SEARCH.nei : SEARCH.dad, -9, { s: 0.8 }); });
    camLerp(DY, t, S0(4), un, V(1.2, 1.8, -14.6), V(1.4, 1.8, -15.4), V(2.2, 1.6, -22), V(2.2, 1.6, -22), 0.02); DY.focus(6.5, 0.0005); label = 'NOBODY WONDERED WHY'; items(dad, nei); });
  shot(un, DY, (t) => { const k = clamp((t - un) / (S1(4) - un)), y = lerp(0.6, 7.4, k); place(hero, SX + 7.2, -2.95, Math.PI, Math.min(y, 7.4)); P(hero, t, [[0, 'determined']], gesture('pointUp', t, un, 9), 1); if (k >= 1) hero.root.position.z = -3.4;
    ballP.visible = true; ballP.position.set(SX + 4, 7.65, -5.5); camLerp(DY, t, un, S1(4) + 0.3, V(SX + 3.4, 2.0, 8.0), V(SX + 3.8, 4.2, 9.0), V(SX + 6.4, 3.2, -3), V(SX + 6.0, 6.0, -3.5), 0.02); DY.focus(11, 0.0003); label = t < WT(4, 'i', 0, 0.55) ? 'UNTIL MONDAY' : 'THE SCHOOL ROOF'; items(hero); });
  // 5. from up there I could see inside his hat: how to sell a park without anyone noticing
  const hs = WT(5, 'and', 0, 0.45);
  shot(S0(5), DY, (t) => { place(hero, SX + 2.8, -4.6, -0.4, 7.4); P(hero, t, [[0, 'surprised'], [hs, 'shock']], gesture('hold', t, S0(5) - 0.3, 9), 1, { nod: 0.4 }); inHand(hero, ballP, 0, 1.05, 0.72);
    walkX(mayor, t, S0(5) - 1.5, SX - 6, SX + 3, 2.2, D(5) + 1.5, [[0, 'smug']], null, 9, 0); tag(mayor, 'how to sell a park without anyone noticing', hs, { s: 1.0, at: hatTop, red: true, type: 1.2 });
    const mp = mayor.root.position; camLerp(DY, t, S0(5), S1(5) + 0.3, V(mp.x - 0.6, 7.0, -0.4), V(mp.x - 0.3, 6.4, 0.6), V(mp.x, 3.4, 2.2), V(mp.x, 3.5, 2.2), 0.015); DY.focus(6.5, 0.0004); label = t < hs ? 'INSIDE HIS HAT' : null; items(mayor); });
  // 6. our park, the only one in town, Grandma's bench and the big old tree
  const wb = WT(6, 'with', 0, 0.6);
  shot(S0(6), DY, (t) => { place(gma, PX + 1.0, PZ - 1.05, 0, 0.23); P(gma, t, [[0, 'smile']], null, 8, { sit: 1 }); tag(gma, SEARCH.gma, -9, { s: 0.75 }); walkX(K2, t, S0(6) - 0.5, PX - 6, PX - 1, PZ + 1.5, 3, [[0, 'happy']], null, 5);
    camLerp(DY, t, S0(6), S1(6) + 0.3, V(PX + 2.0, 2.2, PZ + 10), V(PX + 1.2, 2.0, PZ + 7.6), V(PX, 2.4, PZ - 1.5), V(PX, 2.0, PZ - 1.5), 0.02); DY.focus(8.5, 0.0004); label = t < wb ? 'OUR PARK' : "GRANDMA'S BENCH"; items(gma, K2); });
  // 7. I told everyone. nobody believed a kid with nothing over his head. "what are YOU hiding?"
  const bu = WT(7, 'but', 0, 0.3), wh = WT(7, 'what', 0, 0.7);
  shot(S0(7), DY, (t) => { place(hero, 1.4, -24, 0.6, 0.2); P(hero, t, [[0, 'worried'], [bu, 'nervous']], gesture('armsOut', t, S0(7) + 0.1, 2.0), 1, { talk: t < bu ? 0.8 : 0 }); tag(hero, null);
    [[dad, 3.6, -22.6, -2.0, SEARCH.dad], [nei, 3.4, -25.6, -1.0, SEARCH.nei], [K1, 0.2, -26.2, 0.8, SEARCH.k1]].forEach(([c, x, z, y, s], i) => { place(c, x, z, y, 0.2); P(c, t, [[0, 'neutral'], [bu + 0.2 * i, 'suspicious']], t > wh ? gesture('point', t, wh + 0.1 * i, 3) : null, i + 3, { talk: t > wh ? 0.6 : 0 }); tag(c, s, -9, { s: 0.65 }); });
    bub(nei, 'WHAT ARE YOU HIDING?', t, wh, { s: 0.8, col: '#d62828' }); camLerp(DY, t, S0(7), S1(7) + 0.3, V(-0.6, 1.9, -18.6), V(-0.4, 1.85, -19.4), V(2.0, 1.5, -24), V(2.0, 1.5, -24), 0.02); DY.focus(6, 0.0005); label = t < bu ? 'I TOLD EVERYONE' : t < wh ? 'NOBODY BELIEVED ME' : null; items(hero, dad, nei, K1); });
  // 8. my blank head wasn't a problem, it was a disguise
  const dg = WT(8, 'it', 0, 0.75);
  shot(S0(8), DY, (t) => { place(hero, 1.6, -12, 0.15, 0.2); P(hero, t, [[0, 'sad'], [MID(8, 0.4), 'surprised'], [dg, 'smug']], gesture('think', t, S0(8) + 0.4, 2.4), 1); tag(hero, null); close(DY, hero, t, S0(8), S1(8) + 0.3, 3.2, 2.5, -0.2, 0.2); label = t < dg ? 'NOT A PROBLEM...' : 'A DISGUISE'; items(hero); });
  // 9. nobody could see what I searched that night: how to make a hat fly (night bedroom, typed card)
  const hw = WT(9, 'how', 0, 0.65);
  shot(S0(9), NT, (t) => { place(hero, 0.0, -1.4, Math.PI, 0.45); P(hero, t, [[0, 'determined'], [hw, 'smug']], null, 1, { sit: 1, nod: 0.25 }); card = { txt: 'how to make a hat fly', t0: hw - 0.15, k: backOut(clamp((t - hw + 0.6) / 0.3)) };
    camLerp(NT, t, S0(9), S1(9) + 0.3, V(2.5, 2.1, -3.5), V(2.2, 2.0, -3.3), V(0, 1.55, -1.7), V(0, 1.55, -1.6), 0.015); NT.focus(4.5, 0.0006); label = 'THAT NIGHT'; items(hero); });
  // 10. the answer: the town's giant leaf blower. and the mayor's big speech on Saturday
  const sp = WT(10, 'and', 0, 0.6);
  shot(S0(10), DY, (t) => { place(hero, SX + 7.6, 2.3, -2.6, 0); P(hero, t, [[0, 'smug']], gesture('point', t, S0(10) + 0.4, 2), 1); tag(hero, null);
    camLerp(DY, t, S0(10), sp, V(SX + 4.4, 1.6, 7.4), V(SX + 4.8, 1.7, 6.4), V(SX + 6.8, 1.2, 1.5), V(SX + 6.9, 1.3, 1.5), 0.02); DY.focus(5.5, 0.0005); label = 'THE TOWN LEAF BLOWER'; items(hero); });
  shot(sp, DY, (t) => { place(mayor, SX, -2.1, 0, 0.6); P(mayor, t, [[0, 'proud']], gesture('armsOut', t, sp + 0.2, 2.5), 9, { talk: 0.7 }); [[dad, -3.2, 4.2], [nei, 1.8, 5.4], [K1, 3.6, 4.6], [gma, -5.2, 5.0]].forEach(([c, x, z], i) => { place(c, SX + x, z, Math.PI + 0.1 * (i - 1), 0); P(c, t, [[0, 'neutral']], gesture('clap', t, sp + 0.3 * i, 1.4), i + 3); });
    camLerp(DY, t, sp, S1(10) + 0.3, V(SX - 1.0, 3.0, 12.5), V(SX - 0.8, 2.8, 10.5), V(SX, 2.4, -1.6), V(SX, 2.4, -1.6), 0.02); DY.focus(12, 0.0003); label = 'SATURDAY: THE SPEECH'; items(mayor, dad, nei, K1, gma); });
  // 11. he stood on stage. I flipped the switch. his hat flew into the sky
  const fl = WT(11, 'i', 0, 0.3), hf = WT(11, 'and', 0, 0.6);
  shot(S0(11), DY, (t) => { place(mayor, SX, -2.1, 0, 0.6); P(mayor, t, [[0, 'proud'], [fl + 0.3, 'surprised'], [hf, 'shock']], gesture(t < fl ? 'armsOut' : 'holdHead', t, t < fl ? S0(11) : hf - 0.2, 3), 9, { talk: t < fl ? 0.7 : 0 });
    if (t > fl) wind = clamp((t - fl) / 0.4); if (t > hf) hatFly = t - hf;
    if (t < fl) { place(hero, SX + 8.3, 2.5, -2.3, 0); P(hero, t, [[0, 'determined']], gesture('point', t, S0(11) + 0.3, 2), 1); camLerp(DY, t, S0(11), fl, V(SX + 1.6, 2.4, 5.2), V(SX + 1.4, 2.4, 4.6), V(SX, 2.7, -2.1), V(SX, 2.7, -2.1), 0.02); DY.focus(6.6, 0.0004); label = 'ON STAGE'; items(mayor); }
    else { camLerp(DY, t, fl, S1(11) + 0.3, V(SX + 2.2, 2.0, 6.4), V(SX + 1.8, 1.8, 6.0), V(SX + 0.4, 3.0, -2.1), V(SX, 6.0, -2.1), 0.02); DY.focus(8, 0.0004); label = t < hf ? 'I FLIPPED THE SWITCH' : 'WHOOSH'; items(mayor); } });
  // 12. everybody looked up. over his bald head: how to sell a park... to myself... for one dollar
  const rt = WT(12, 'and', 0, 0.25), hs2 = WT(12, 'how', 0, 0.5);
  shot(S0(12), DY, (t) => { hatFly = 9; [[dad, -3.0, 6.4], [nei, -1.6, 7.3], [K1, -0.2, 6.5], [gma, 1.2, 7.4]].forEach(([c, x, z], i) => { place(c, SX + x, z, Math.PI + 0.2 * (i - 1.5), 0); P(c, t, [[0, 'surprised']], gesture('pointUp', t, S0(12) + 0.15 * i, 9), i + 3, { nod: -0.35 }); });
    camLerp(DY, t, S0(12), rt, V(SX - 0.9, 0.9, -0.4), V(SX - 0.9, 1.0, -0.9), V(SX - 0.9, 2.6, 7), V(SX - 0.9, 3.2, 7), 0.02); DY.focus(5.6, 0.0004); label = 'EVERYBODY LOOKED UP'; items(dad, nei, K1, gma); });
  shot(rt, DY, (t) => { hatFly = 9; place(mayor, SX, -2.1, 0, 0.6); P(mayor, t, [[0, 'shock'], [hs2 + 1.0, 'terrified']], gesture('holdHead', t, rt, 9), 9); tag(mayor, 'how to sell a park... to myself... for one dollar', hs2 - 0.1, { s: 0.85, red: true, type: 1.6 });
    close(DY, mayor, t, rt, S1(12) + 0.3, 4.0, 3.4, 0.0, 0.1, 0.02, 0.15); label = 'HIS BALD HEAD'; items(mayor); });
  // 13. the whole town gasped. a brand new search popped up / 14. how to leave town tonight
  const nw = WT(13, 'and', 0, 0.5);
  shot(S0(13), DY, (t) => { [[dad, -3.0, 6.4], [nei, -1.6, 7.3], [K1, -0.2, 6.5], [gma, 1.2, 7.4]].forEach(([c, x, z], i) => { place(c, SX + x, z, Math.PI + 0.1 * (i - 1), 0); P(c, t, [[0, 'shock']], gesture('coverMouth', t, S0(13) + 0.1 * i, 9), i + 3); });
    camLerp(DY, t, S0(13), nw, V(SX - 0.9, 2.2, -0.3), V(SX - 0.9, 2.1, -0.8), V(SX - 0.9, 1.6, 7), V(SX - 0.9, 1.6, 7), 0.02); DY.focus(5.6, 0.0004); label = 'THE WHOLE TOWN GASPED'; items(dad, nei, K1, gma); });
  shot(nw, DY, (t) => { hatFly = 9; place(mayor, SX, -2.1, 0.1, 0.6); P(mayor, t, [[0, 'nervous'], [S0(14), 'terrified']], gesture(t < S0(14) ? 'lookAround' : 'panic', t, t < S0(14) ? nw : S0(14), 3), 9); tag(mayor, t < S0(14) - 0.15 ? 'how to sell a park... to myself... for one dollar' : 'how to leave town tonight', t < S0(14) - 0.15 ? -9 : S0(14) - 0.15, { s: 0.9, red: t >= S0(14) - 0.15, type: 0.9 });
    close(DY, mayor, t, nw, S1(14) + 0.3, 3.8, 2.9, 0.15, 0.1, 0.03, 0.15); flashA = t > S0(14) - 0.15 ? 0.45 * (1 - seg(t, S0(14) - 0.15, S0(14) + 0.2)) : 0; label = t < S0(14) ? 'A BRAND NEW SEARCH' : null; items(mayor); });
  // 15. what would float over YOUR head right now? (loops into the first shot)
  shot(S0(15), DY, (t) => street(t, S0(15), S1(15) + 0.4, 'WHAT WOULD YOURS SAY?'));
  SH.sort((a, b) => a[0] - b[0]);

  const proj = (o, dy = 0) => { const p = o.isObject3D && !o.pose ? new THREE.Vector3().setFromMatrixPosition(o.matrixWorld) : headP(o); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const PROPS = [ballP, phone];
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; });
    curItems = []; label = null; bubs = []; tags = []; sparks = []; flashA = 0; allow = []; card = null; wind = 0; hatFly = -1; };
  const mag = (x, y, r) => { ctx0.lineWidth = r * 0.45; ctx0.strokeStyle = '#5a6070'; ctx0.beginPath(); ctx0.arc(x, y, r, 0, 7); ctx0.stroke(); ctx0.beginPath(); ctx0.moveTo(x + r * 0.7, y + r * 0.7); ctx0.lineTo(x + r * 1.6, y + r * 1.6); ctx0.stroke(); };
  let ctx0 = null;
  const searchBar = (ctx, x, y, txt, fs, o = {}) => { ctx.font = `800 ${fs}px Nunito`; const maxW = W * 0.72; let lines = [txt]; if (txt && ctx.measureText(txt).width > maxW) { const ws = txt.split(' '); lines = []; let l = ''; for (const w of ws) { if (l && ctx.measureText(l + ' ' + w).width > maxW) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l); }
    const tw = txt === null ? fs * 5 : Math.max(...lines.map((l) => ctx.measureText(l).width)), bw = tw + fs * 2.4, bh = fs * (1.25 * lines.length + 0.6); const X = clamp(x, bw / 2 + W * 0.03, W * 0.97 - bw / 2);
    ctx.save(); ctx.translate(X, y - bh / 2); if (txt === null) { ctx.setLineDash([fs * 0.35, fs * 0.25]); ctx.lineWidth = W * 0.006; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.fillStyle = 'rgba(14,22,48,0.25)'; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2); ctx.fill(); ctx.stroke(); ctx.restore(); return; }
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = o.red ? '#d62828' : '#0b0f1e'; ctx.lineWidth = W * (o.red ? 0.009 : 0.006); ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, Math.min(bh / 2, fs)); ctx.fill(); ctx.stroke();
    ctx0 = ctx; mag(-bw / 2 + fs * 0.85, -bh / 2 + fs * 0.85, fs * 0.32); ctx.fillStyle = o.red ? '#d62828' : '#1d1b1f'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, -bw / 2 + fs * 1.7, -bh / 2 + fs * (0.92 + 1.25 * i))); ctx.restore(); };
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      reset(); SH[i][2](t);
      // hat: on the head, or flying off (local rig units: up + spin + drift)
      if (hatFly < 0) { hat.visible = true; hat.position.set(0, 1.28, 0); hat.rotation.set(0, 0, 0); } else if (hatFly > 5) hat.visible = false; else { const u = hatFly; hat.visible = true; hat.position.set(-u * 3, 1.28 + u * u * 6 + u * 4, -u * 2); hat.rotation.set(u * 2, u * 6, u * 1.5); }
      R.toneMappingExposure = curStage.expo;
      if (curStage === DY) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      for (const [o, txt, t0, op] of tags) { const q = op.at ? proj(op.at, 0) : proj(o, 0.7); if (!q) continue; const k = backOut(clamp((t - t0) / 0.25)); if (k <= 0) continue; const fs = W * 0.052 * (op.s ?? 1);
        const n = txt === null ? 0 : Math.round(txt.length * clamp((t - t0) / (op.type ?? 0.6))), shown = txt === null ? null : txt.slice(0, Math.max(1, n));
        ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(k, k); ctx.translate(-q[0], -q[1]); searchBar(ctx, q[0], clamp(q[1] - fs * 0.4, H * 0.17, H * 0.55), shown, fs, op); ctx.restore(); }
      if (card) { const fs = W * 0.06, k = card.k; if (k > 0) { const n = Math.round(card.txt.length * clamp((t - card.t0) / 0.9)); ctx.save(); ctx.translate(W / 2, H * 0.3); ctx.scale(k, k); ctx.translate(-W / 2, -H * 0.3); searchBar(ctx, W / 2, H * 0.3, card.txt.slice(0, Math.max(1, n)) + (Math.floor(t * 3) % 2 ? '|' : ''), fs); ctx.restore(); } }
      if (wind > 0) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineCap = 'round'; for (let k = 0; k < 9; k++) { const y = H * (0.2 + 0.05 * k), x0 = ((t * 1.8 + k * 0.37) % 1) * W * 1.4 - W * 0.2; ctx.lineWidth = W * 0.008; ctx.globalAlpha = wind * 0.8; ctx.beginPath(); ctx.moveTo(W - x0, y); ctx.lineTo(W - x0 - W * 0.22, y + Math.sin(k) * 8); ctx.stroke(); } ctx.restore(); }
      for (const [o, txt, t0, col, sc] of bubs) { const q = proj(o, 0.55); if (!q) continue; const k = backOut(clamp((t - t0) / 0.22)); let fs = W * 0.085 * sc; ctx.save(); ctx.font = `900 ${fs}px Nunito`; const words = txt.split(' '); let lines = [txt]; if (ctx.measureText(txt).width > W * 0.5) { let l = ''; lines = []; for (const w of words) { if (l && ctx.measureText(l + ' ' + w).width > W * 0.42) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l); }
        const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + fs * 0.9, bh = lines.length * fs * 1.05 + fs * 0.55, x = clamp(q[0], bw / 2 + W * 0.03, W * 0.97 - bw / 2), y = clamp(q[1] - bh / 2 - W * 0.05, H * 0.145 + bh / 2, H * 0.52);
        ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.03 * Math.sin(t * 3)); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0f1e'; ctx.lineWidth = W * 0.009; ctx.lineJoin = 'round'; const tx = clamp(q[0] - x, -bw * 0.3, bw * 0.3);
        ctx.beginPath(); ctx.moveTo(tx - W * 0.03, bh / 2 - 3); ctx.lineTo(tx + (q[0] - x - tx) * 0.5, bh / 2 + W * 0.05); ctx.lineTo(tx + W * 0.03, bh / 2 - 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, fs * 0.45); ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx - W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx + W * 0.026, bh / 2 - W * 0.012); ctx.lineTo(tx, bh / 2 + W * 0.012); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.05 + fs * 0.05)); ctx.restore(); }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,255,255,${flashA})`; ctx.fillRect(0, 0, W, H); }
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['search', 'except', 'mine', 'teenagers', 'quit', 'secrets', 'other', 'mayor', 'hat', 'sleep', 'roof', 'park', 'noticing', 'tree', 'hiding', 'disguise', 'fly', 'blower', 'saturday', 'switch', 'sky', 'myself', 'dollar', 'gasped', 'tonight', 'your'] });
      if (t > S1(15) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(15) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62, allow }),
  };
}
