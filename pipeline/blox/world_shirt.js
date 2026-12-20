// World #56 of Curio's Catalogue: "every morning, your last search gets printed on your T-shirt" (PREMISES #5).
// Dex: "how to grow a moustache by friday". Me: "is cereal a soup". Mia: "how to tell your best friend you're moving away".
// I search "how to stop a family from moving" -> the whole school reads it on my chest. Mia zips her hoodie up. At lunch she
// unzips: "how to tell him it's HIS family that's moving". Boxes at home; Dad takes off his coat: "houses for sale on maple
// street" (Mia's street). We move three houses down from Mia. Engine: world.js + cast.js + locations.js (hallway, bedroom, living room).
// NEW: printed search-bar decals on the torso (swap per day), Mia's zip-up hoodie front, Dad's removable coat, desk + glowing laptop.
import { THREE, tex, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, mat, textTex, decal, gesture, autoBlink, exprAt, seg, lerp, clamp, PAL } from './kit.js';
import { castChar } from './cast.js';
import { makeWorld, V } from './world.js';
import { kitUtil, livingRoom, hallway, bedroom } from './locations.js';
import { SENT, WORDS, VDUR } from './shirt_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30, dof: true, sat: 1.0 });
  const IN = makeStage(gl, W, H, { ...opt, renderer: DY.renderer, indoor: true, fov: 40, shadowBox: 14, dof: true }); IN.expo = 0.95;
  const IS = IN.scene, DS = DY.scene, U = kitUtil(IS), UD = kitUtil(DS);
  const PROPS = []; const prop = (m, sc = IS) => { PROPS.push(m); m.visible = false; sc.add(m); return m; };
  // printed search bar: magnifier + lowercase text on a rounded white bar, on the shirt colour
  const printTex = (txt, bg) => textTex((c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.strokeStyle = '#1d1b1f'; c.lineWidth = 10; c.beginPath(); c.roundRect(18, 18, w - 36, h - 36, 60); c.fill(); c.stroke();
    c.lineWidth = 12; c.beginPath(); c.arc(92, h / 2 - 10, 30, 0, 7); c.stroke(); c.beginPath(); c.moveTo(114, h / 2 + 12); c.lineTo(140, h / 2 + 38); c.stroke();
    const words = txt.split(' '), lines = []; let l = ''; c.font = '900 100px Nunito'; for (const wd of words) { if (l && c.measureText(l + ' ' + wd).width > w - 230) { lines.push(l); l = wd; } else l = l ? l + ' ' + wd : wd; } lines.push(l);
    c.font = '900 100px Nunito'; const mw = Math.max(...lines.map((x) => c.measureText(x).width)); let f = Math.min(150, 100 * (w - 230) / mw, (h - 90) / lines.length / 1.1); c.font = `900 ${f}px Nunito`; c.fillStyle = '#1d1b1f'; c.textBaseline = 'middle'; lines.forEach((ln, i) => c.fillText(ln, 180, h / 2 + (i - (lines.length - 1) / 2) * f * 1.12)); }, 1024, 640);
  const print = (c, txt, bg, y = 1.12, z = 0.515, w = 1.8, h = 1.12) => { const d = decal(printTex(txt, bg), w, h); d.position.set(0, y, z); c.torso.add(d); d.visible = false; return d; };
  const only = (list, d) => list.forEach((x) => { x.visible = x === d; });

  // ---------- school hallway (x=-120) + cafeteria (x=160) ----------
  const HW = hallway(IS, U, { x: -120, banner: 'NO SEARCHING IN CLASS', lockers: ['#e76f51', '#d45f43'] });
  const CX = 160; room(IS, { w: 14, d: 9, wall: '#e8d9b0', floor: '#9a8f7a', window: 'back', winX: 3.5 }).group.position.x = CX; U.light(CX, 1, '#fff2dc', 14);
  const TBL = new THREE.Group(); TBL.add(at(rbox(4.2, 0.12, 1.4, '#c9ccd4', 0.03), 0, 1.0, 0)); for (const x of [-1.8, 1.8]) TBL.add(at(rbox(0.12, 1.0, 1.0, '#6f747c', 0.02), x, 0.5, 0)); for (const z of [-1.15, 1.15]) TBL.add(at(rbox(4.0, 0.1, 0.5, '#3f6fb5', 0.03), 0, 0.5, z));
  TBL.add(at(rbox(0.6, 0.06, 0.45, '#f4a261', 0.02), -0.8, 1.09, 0.3)); TBL.add(at(rbox(0.6, 0.06, 0.45, '#2a9d8f', 0.02), 0.8, 1.09, -0.3)); TBL.add(at(cyl(0.1, 0.1, 0.3, '#e63946'), 1.2, 1.2, 0.3)); TBL.position.set(CX, 0, -0.4); IS.add(TBL);
  U.put(U.sign('LUNCH', '#2a9d8f', '#ffffff', 2.4, 0.6, 0.62), CX - 3.6, 3.7, -4.38); U.logoOn(CX + 5.4, 3.6, -4.38, 0.9);
  // ---------- my bedroom at night (x=40): desk + laptop with the search on screen ----------
  const BR = bedroom(IS, U, { x: 40, night: true, banner: 'MY ROOM' });
  const desk = new THREE.Group(); desk.add(at(rbox(2.2, 0.1, 1.0, '#7a4a2a', 0.03), 0, 1.0, 0)); for (const x of [-1, 1]) desk.add(at(rbox(0.1, 1.0, 0.9, '#5a3a22', 0.02), x, 0.5, 0)); desk.add(at(rbox(1.0, 0.04, 0.7, '#2c3140', 0.02), 0, 1.07, 0.1));
  const scr = new THREE.Group(); scr.add(at(rbox(1.0, 0.66, 0.04, '#2c3140', 0.02), 0, 0.33, 0)); const screen = decal(printTex('how to stop a family from moving', '#2c3140'), 0.92, 0.58); screen.material = new THREE.MeshBasicMaterial({ map: screen.material.map, color: '#c8c8c8', transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }); screen.position.set(0, 0.33, 0.025); scr.add(screen);
  scr.position.set(0, 1.09, -0.25); scr.rotation.x = -0.15; desk.add(scr); desk.position.set(41.5, 0, -3.6); IS.add(desk); const glow = U.light(41.5, -2.6, '#bcd6ff', 0, 1.6);
  const chair = U.chair('#3d5a80'); chair.position.set(41.5, 0, -2.5); chair.rotation.y = Math.PI; IS.add(chair);
  // ---------- living room full of moving boxes (x=0) ----------
  const LR = livingRoom(IS, U, { x: 0, wall: '#cfd9c4', couch: '#7a6a5a' }); LR.couch.position.set(4.6, 0, 3.4);
  const box = (w, h, d) => { const g = new THREE.Group(); g.add(at(rbox(w, h, d, '#c49a6c', 0.03), 0, h / 2, 0)); g.add(at(rbox(w + 0.01, 0.06, 0.2, '#e0c48a', 0.01, { cast: false }), 0, h - 0.02, 0)); return g; };
  [[-3.0, -1.0, 1.0, 0.8, 0.8, 0.2], [-2.0, -1.4, 0.9, 0.7, 0.8, -0.3], [-2.5, -1.2, 0.8, 0.6, 0.7, 0.4, 0.8], [0.4, -2.6, 1.1, 0.9, 0.9, 0.1], [1.4, -2.9, 0.9, 0.7, 0.8, 0.6], [0.9, -2.8, 0.7, 0.5, 0.6, -0.2, 0.9], [4.2, -0.6, 1.0, 0.8, 0.8, 0.3], [5.0, 0.2, 0.8, 0.6, 0.7, -0.4]]
    .forEach(([x, z, w, h, d, ry, y = 0]) => { const b = box(w, h, d); b.position.set(x, y, z); b.rotation.y = ry; IS.add(b); });
  U.put(U.sign('FRAGILE', '#c49a6c', '#a3202a', 0.8, 0.25, 0.6), 0.4, 0.55, -2.14);
  const carry = prop(box(0.8, 0.6, 0.6), DS);
  // ---------- Maple Street (outdoor, day, snow on the lawns): SOLD sign, street sign ----------
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 110, 110) }).color.set('#e8eef6');
  const town = buildTown(DS, { clear: [-60, 20] });
  const sold = new THREE.Group(); sold.add(at(rbox(0.12, 2.0, 0.12, '#f4f1ea', 0.02), 0, 1.0, 0)); sold.add(at(rbox(1.5, 0.08, 0.08, '#f4f1ea', 0.02), 0.6, 1.95, 0)); const sp = UD.sign('SOLD', '#e63946', '#ffffff', 1.3, 0.7, 0.62); sp.material.side = THREE.DoubleSide; sp.position.set(0.7, 1.5, 0); sp.rotation.y = -Math.PI / 2; sold.add(sp);
  sold.position.set(5.0, 0, -2.0); DS.add(sold);
  const ss = new THREE.Group(); ss.add(at(cyl(0.06, 0.06, 3.0, '#2c3140'), 0, 1.5, 0)); const sg = UD.sign('MAPLE ST', '#2f7d38', '#ffffff', 1.6, 0.4, 0.62); sg.material.side = THREE.DoubleSide; sg.position.set(0, 2.9, 0); sg.rotation.y = -Math.PI / 2; ss.add(sg); ss.position.set(0.6, 0, 3.0); DS.add(ss);

  // ---------- cast ----------
  const hero = castChar('me', { top: 'tee', shirt: '#f4f1ea', sash: null, badge: false });
  const mia = castChar('mia'), dex = castChar('dex');
  const dad = makeChar({ name: 'dad', skin: PAL.skins[1], hair: '#5a3a22', hair2: '#6b4a2a', style: 'blkSwoop', shirt: '#8a9096', top: 'hoodie', face: 'blkTired', pants: '#3a3d44', shoe: '#1d1b1f' });
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c' });
  const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[4], hair: '#b5451d', hair2: '#d05a2a', style: 'blkLong', shirt: '#9b5de5', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const K3 = makeChar({ name: 'k3', height: 0.85, skin: PAL.skins[2], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#4FD6E8', face: 'blk', pants: '#26262c', hat: 'beanie', hatColor: '#e63946' });
  const HP = [print(hero, 'is cereal a soup', '#f4f1ea'), print(hero, 'how to stop a family from moving', '#f4f1ea')];
  const MP = [print(mia, "how to tell your best friend you're moving away", '#d62828', 1.06, 0.575, 1.75, 0.95), print(mia, "how to tell him it's HIS family that's moving", '#d62828', 1.06, 0.575, 1.75, 0.95)];
  const zip = new THREE.Group(); zip.add(at(rbox(2.02, 1.75, 0.06, '#b51f1f', 0.04), 0, 1.0, 0.53)); zip.add(at(rbox(0.06, 1.75, 0.04, '#d9d9d9', 0.01, { metal: 0.7 }), 0, 1.0, 0.57)); zip.add(at(rbox(0.12, 0.2, 0.05, '#d9d9d9', 0.01, { metal: 0.7 }), 0, 1.78, 0.59)); mia.torso.add(zip);
  print(dex, 'how to grow a moustache by friday', '#f4a261').visible = true;
  const DP = print(dad, 'houses for sale on maple street', '#8a9096', 1.06, 0.575, 1.75, 0.95); DP.visible = true;
  const coat = new THREE.Group(); coat.add(at(rbox(2.14, 1.95, 1.12, '#6b4a2f', 0.08), 0, 1.0, 0)); coat.add(at(rbox(0.08, 1.9, 0.04, '#3a2618', 0.01), 0, 1.0, 0.57)); for (const y of [0.5, 1.0, 1.5]) coat.add(at(ball(0.07, '#1d1b1f'), 0.12, y, 0.58)); dad.torso.add(coat);
  print(K1, 'why does my cat stare at me', '#7bc043').visible = true; print(K2, 'how to look taller in photos', '#9b5de5').visible = true; print(K3, 'can dogs eat pizza', '#4FD6E8').visible = true;
  const ALL = [hero, mia, dex, dad, K1, K2, K3];
  const E = makeWorld({ W, H, num: 56, SENT, WORDS, VDUR, cast: ALL, props: PROPS, stages: [IN, DY],
    hot: ['search', 'printed', 'moustache', 'cereal', 'soup', 'worse', 'moving', 'away', 'best', 'stop', 'whole', 'chest', 'laugh', 'zipped', 'chin', 'hiding', 'unzipped', 'his', 'mine', 'family', 'boxes', 'coat', 'shirt', 'maple', 'street', 'moved', 'three', 'strangest', 'catalogue'] });
  const { S0, S1, D, MID, WT, place, P, close, camLerp, shoot, items, say, sitOn } = E;
  const HX = HW.x;
  const shirt = (k) => only(HP, HP[k]);
  const miaShirt = (k, zipped) => { only(MP, zipped ? null : MP[k]); zip.visible = !!zipped; };
  // chest shot: camera on the shirt (distance d from the chest)
  const chest = (stg, c, t, a, b, d0 = 2.6, d1 = 2.1, side = 0.15) => { c.root.updateMatrixWorld(true); const p = c.torso.getWorldPosition(new THREE.Vector3()); p.y += 0.45 * (c.height / 2.34); const y = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k) + 0.7;
    E.shoot(stg, V(p.x + Math.sin(y) * d, p.y + 0.1, p.z + Math.cos(y) * d), p.clone().add(V(0, -0.3, 0)), t, 0.015); if (stg.focus) stg.focus(d, 0.0012); };
  const bg = (t, a) => { [[K1, HX - 2.6, -1.4, 0.5], [K2, HX + 2.6, -1.2, -0.5]].forEach(([c, x, z, y], i) => { place(c, x, z, y); P(c, t, [[a, i ? 'laugh' : 'smug']], gesture('point', t, a + 0.3 + 0.2 * i, 2.5), 4 + i); }); };

  // 0 + 11. hook: the hallway, everybody's last search printed on their shirt (frame 0 = the rule happening)
  const hook = (t, a, b, back) => { shirt(0); place(hero, HX, 0.4, 0); P(hero, t, [[a, back ? 'smug' : 'embarrassed']], back ? gesture('pointDown', t, a + 0.3, 3) : gesture('facepalm', t, a + 0.6, 1.8), 1); bg(t, a);
    E.label = back ? 'WHAT WOULD YOURS SAY?' : 'YOUR LAST SEARCH = YOUR SHIRT'; camLerp(IN, t, a, b, V(HX + 0.3, 1.35, 4.6), V(HX + 0.2, 1.3, 3.9), V(HX, 0.75, 0.4), V(HX, 0.8, 0.4), 0.02); IN.focus(3.6, 0.0008); items(hero, K1, K2); };
  E.shot(0, IN, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. my brother's said "how to grow a moustache by friday". mine said "is cereal a soup". but my best friend Mia's was worse.
  E.shot(S0(1), IN, (t) => { const b1 = WT(1, 'mine', 0, 0.45), b2 = WT(1, 'but', 0, 0.75);
    if (t < b1) { place(dex, HX - 1.2, -0.6, 0.3); P(dex, t, [[S0(1), 'smug']], gesture('proud', t, S0(1) + 0.2, 2), 3); E.label = 'MY BROTHER DEX'; chest(IN, dex, t, S0(1), b1, 3.0, 2.5, 0.2); items(dex); }
    else if (t < b2) { shirt(0); place(hero, HX, 0.4, -0.2); P(hero, t, [[b1, 'neutral'], [b1 + 0.5, 'smile']], gesture('shrug', t, b1 + 0.2, 1.3), 1); E.label = 'ME'; chest(IN, hero, t, b1, b2, 2.8, 2.4, -0.2); items(hero); }
    else { miaShirt(0, false); place(mia, HX + 1.5, -0.8, Math.PI + 0.3); P(mia, t, [[b2, 'sad']], null, 2, { gait: 1, dist: 2 * seg(t, b2, S1(1)) }); mia.root.position.z = -0.8 - 1.6 * seg(t, b2, S1(1) + 0.3);
      E.label = "MIA'S WAS WORSE"; camLerp(IN, t, b2, S1(1) + 0.3, V(HX + 0.6, 1.8, 3.6), V(HX + 0.8, 1.8, 3.2), V(HX + 1.5, 1.3, -1.2), V(HX + 1.5, 1.3, -2.0), 0.02); IN.focus(4, 0.0008); items(mia); } });
  // 2. it said "how to tell your best friend you're moving away."
  E.shot(S0(2), IN, (t) => { miaShirt(0, false); place(mia, HX + 1.2, -1.6, -0.2); P(mia, t, [[S0(2), 'sad']], gesture('hold', t, S0(2), 4), 2);
    E.label = 'MOVING AWAY'; chest(IN, mia, t, S0(2), S1(2) + 0.3, 3.0, 2.3, 0.1); items(mia); });
  // 3. I'm her best friend. so that night, I searched "how to stop a family from moving."
  E.shot(S0(3), IN, (t) => { const b1 = WT(3, 'so', 0, 0.35);
    if (t < b1) { shirt(0); place(hero, HX - 0.6, 0.2, 0.2); P(hero, t, [[S0(3), 'shock'], [S0(3) + 0.4, 'worried']], gesture('holdHead', t, S0(3) + 0.1, 1.4), 1); E.label = "I'M HER BEST FRIEND"; close(IN, hero, t, S0(3), b1, 3.0, 2.6, 0.3, 0.1); items(hero); }
    else { shirt(0); glow.intensity = 6; sitOn(hero, 41.5, -2.5, Math.PI, 0.55); P(hero, t, [[b1, 'determined']], gesture('knock', t, b1 + 0.3, 3), 1, { sit: 1 }); E.label = 'THAT NIGHT';
      if (t > WT(3, 'searched', 0, 0.6)) { E.label = 'SEARCH'; camLerp(IN, t, WT(3, 'searched', 0, 0.6), S1(3) + 0.3, V(42.8, 2.1, -1.0), V(42.6, 2.0, -1.4), V(41.5, 1.35, -3.85), V(41.5, 1.35, -3.85), 0.01); IN.focus(2.4, 0.001); items(); }
      else { camLerp(IN, t, b1, WT(3, 'searched', 0, 0.6), V(43.6, 2.0, -1.0), V(43.2, 1.9, -1.4), V(41.5, 1.3, -2.8), V(41.5, 1.3, -2.8), 0.02); IN.focus(2.8, 0.001); items(hero); } } });
  // 4. next morning, the whole school read it on my chest. Mia didn't laugh. she zipped her hoodie up to her chin.
  E.shot(S0(4), IN, (t) => { const b1 = WT(4, 'mia', 0, 0.45), b2 = WT(4, 'she', 0, 0.7);
    if (t < b1) { shirt(1); place(hero, HX, 0.4, 0); P(hero, t, [[S0(4), 'embarrassed']], gesture('slump', t, S0(4) + 0.4, 2), 1); bg(t, S0(4)); place(K3, HX + 4.2, -0.4, -0.8); P(K3, t, [[S0(4), 'shock']], gesture('coverMouth', t, S0(4) + 0.5, 2), 7);
      E.label = 'THE WHOLE SCHOOL READ IT'; camLerp(IN, t, S0(4), b1, V(HX + 0.6, 1.9, 6.0), V(HX + 0.4, 1.7, 4.4), V(HX + 0.6, 1.3, 0), V(HX + 0.2, 1.3, 0.2), 0.02); IN.focus(5, 0.0008); items(hero, K1, K2, K3); }
    else { place(mia, HX + 1.2, -1.2, -0.3); miaShirt(0, t > b2 + 0.3); P(mia, t, [[b1, 'sad']], t > b2 ? gesture('coverMouth', t, b2, 1.2) : null, 2);
      E.label = t < b2 ? "MIA DIDN'T LAUGH" : 'ZIPPED UP'; close(IN, mia, t, b1, S1(4) + 0.3, 3.4, 2.9, 0.2, 0.0, 0.03, -0.6); items(mia); } });
  // 5. at lunch, I asked what she was hiding. she unzipped it. a new search: "how to tell him it's HIS family that's moving."
  E.shot(S0(5), IN, (t) => { const b1 = WT(5, 'she', 1, 0.35), b2 = WT(5, 'a', 0, 0.55); shirt(1);
    sitOn(hero, CX - 0.8, 0.75, Math.PI, 0.55); sitOn(mia, CX + 0.8, -1.55, 0, 0.55);
    if (t < b1) { miaShirt(1, true); P(hero, t, [[S0(5), 'worried']], gesture('point', t, S0(5) + 0.3, 1.3), 1, { sit: 1 }); P(mia, t, [[S0(5), 'sad']], null, 2, { sit: 1 }); E.label = 'AT LUNCH';
      camLerp(IN, t, S0(5), b1, V(CX, 2.6, 4.8), V(CX, 2.4, 4.0), V(CX, 1.1, -0.4), V(CX, 1.1, -0.4), 0.02); IN.focus(4.2, 0.0008); items(hero, mia); }
    else { miaShirt(1, t < b1 + 0.4); P(mia, t, [[b1, 'nervous'], [b2, 'sad']], gesture('hold', t, b1, 3), 2, { sit: 1 }); E.label = t < b2 ? 'SHE UNZIPPED IT' : "HIS FAMILY'S MOVING"; camLerp(IN, t, b1, S1(5) + 0.3, V(CX + 0.8, 2.4, 0.9), V(CX + 0.8, 2.3, 0.5), V(CX + 0.8, 0.9, -1.55), V(CX + 0.8, 0.95, -1.55), 0.015); IN.focus(2.4, 0.001); items(mia); } });
  // 6. mine. my family. I ran home. the living room was full of boxes.
  E.shot(S0(6), IN, (t) => { const b1 = WT(6, 'i', 0, 0.35), b2 = WT(6, 'the', 0, 0.6); shirt(1);
    if (t < b1) { sitOn(hero, CX - 0.8, 0.75, Math.PI, 0.55); P(hero, t, [[S0(6), 'terrified']], gesture('holdHead', t, S0(6) + 0.1, 1.5), 1, { sit: 1, shake: 0.4 }); E.label = 'MY FAMILY?!'; E.flash(t, S0(6), 0.4); close(IN, hero, t, S0(6), b1, 3.0, 2.4, 0.0, 0.1); items(hero); }
    else { const u = seg(t, b1, b2 + 0.4); place(hero, lerp(-5.6, -3.4, u), lerp(4.2, 0.8, u), 2.57); P(hero, t, [[b1, 'scared'], [b2, 'shock']], t > b2 + 0.3 ? gesture('armsOut', t, b2 + 0.3, 2) : null, 1, { run: 1 - u, dist: 4 * u });
      E.label = t < b2 ? 'I RAN HOME' : 'FULL OF BOXES'; camLerp(IN, t, b1, S1(6) + 0.3, V(-0.6, 2.6, 7.4), V(-1.0, 2.4, 6.6), V(-3.2, 1.0, 0.6), V(-2.2, 0.9, -0.8), 0.02); IN.focus(6, 0.0008); items(hero); } });
  // 7. Dad wouldn't look at me. then he took off his coat... and I read his shirt.
  E.shot(S0(7), IN, (t) => { const b1 = WT(7, 'then', 0, 0.45), off = WT(7, 'coat', 0, 0.7) + 0.2; shirt(1); coat.visible = t < off;
    place(dad, -0.6, -0.4, t < b1 ? Math.PI * 0.9 : lerp(Math.PI * 0.9, 0.3, seg(t, b1, b1 + 0.5))); P(dad, t, [[S0(7), 'sad']], t > b1 ? gesture('hold', t, b1 + 0.2, 2) : gesture('slump', t, S0(7), 2), 3);
    place(hero, -2.0, 2.6, 2.7); P(hero, t, [[S0(7), 'worried']], null, 1);
    E.label = t < b1 ? "DAD WOULDN'T LOOK AT ME" : t < off ? 'HIS COAT...' : 'HIS SHIRT'; camLerp(IN, t, S0(7), S1(7) + 0.3, V(1.6, 2.2, 5.6), V(1.4, 2.0, 4.8), V(-0.4, 1.3, -0.4), V(-0.5, 1.25, -0.4), 0.02); IN.focus(4.4, 0.0008); items(dad, hero); });
  // 8. "houses for sale on maple street." Mia's street.
  E.shot(S0(8), IN, (t) => { const b1 = WT(8, "mia's", 0, 0.7); coat.visible = false;
    if (t < b1) { place(dad, -0.6, -0.4, 0.3); P(dad, t, [[S0(8), 'smile']], gesture('hold', t, S0(8), 3), 3); E.label = 'FOR SALE: MAPLE STREET'; chest(IN, dad, t, S0(8), b1, 2.9, 2.3, 0.1); items(dad); }
    else { shirt(1); place(hero, -2.0, 2.6, 2.7); P(hero, t, [[b1, 'shock'], [b1 + 0.5, 'excited']], gesture('cheer', t, b1 + 0.3, 2), 1); E.label = "MIA'S STREET!"; close(IN, hero, t, b1, S1(8) + 0.3, 3.0, 2.6, 0.2, 0.1); items(hero); } });
  // 9. we moved. three houses down from Mia.  (Maple Street, snow, SOLD sign)
  E.shot(S0(9), DY, (t) => { const b1 = WT(9, 'three', 0, 0.4); shirt(0);
    place(hero, 2.0, -1.0, 0.2); P(hero, t, [[S0(9), 'happy']], gesture('hold', t, S0(9), 4), 1); E.inHand(hero, carry, 0, 0.75, 0.55);
    place(mia, 2.2, -22.0, 0.1); miaShirt(0, true); P(mia, t, [[S0(9), 'happy'], [b1, 'laugh']], gesture('wave', t, b1 - 0.1, 3), 2);
    E.label = t < b1 ? 'WE MOVED' : 'THREE HOUSES DOWN'; if (t < b1) camLerp(DY, t, S0(9), b1, V(-0.6, 1.6, 4.6), V(-0.4, 1.7, 3.8), V(2.4, 1.4, -1.6), V(2.6, 1.4, -2.0), 0.02);
    else camLerp(DY, t, b1, S1(9) + 0.3, V(0.4, 1.6, 2.6), V(0.6, 1.6, 1.6), V(2.2, 1.3, -22), V(2.2, 1.3, -22), 0.02); DY.focus(t < b1 ? 5 : 22, 0.0004); town.update(t); items(hero, mia); });
  // 10. but that wasn't the strangest world in the catalogue.
  E.shot(S0(10), DY, (t) => { shirt(0); place(hero, 2.0, -1.0, 0.3); P(hero, t, [[S0(10), 'suspicious'], [MID(10, 0.6), 'smug']], null, 1); E.label = 'NOT THE STRANGEST WORLD'; town.update(t); close(DY, hero, t, S0(10), S1(10), 3.0, 2.5, 0.2, 0.1); items(hero); });
  E.shot(S0(11), IN, (t) => hook(t, S0(11), DURATION, true));

  return E.finish({ reset: () => { glow.intensity = 0; coat.visible = true; zip.visible = false; only(HP, null); only(MP, null); } });
}
