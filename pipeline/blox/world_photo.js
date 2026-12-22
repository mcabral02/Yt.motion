// World #59 of Curio's Catalogue: "every morning, your phone shows one photo of you... from tomorrow" (PREMISES #33, Christmas).
// My photo: me crying in the snow on Christmas Eve, Grandpa Lou's house behind me with a SOLD sign. Mia's photo: her carrying a box
// out of his house. Lou's rule: "a photo is true, it just never shows the whole picture". We cover his house in Christmas lights all
// night. Christmas Eve: I'm crying exactly like the photo, but behind me stands Lou holding a box: he sold the house to move in with us.
// Tomorrow's photo: me beating him at video games. Engine: world.js + cast.js + locations.js (bedroom, living room) + Lou's house street.
// NEW: phone-photo frame mode (bezel + TOMORROW status bar over a frozen-grade 3D shot), string lights that switch on one by one.
import { THREE, tex, makeStage, buildTown, rbox, ball, cyl, at, mat, textTex, decal, gesture, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { castChar } from './cast.js';
import { makeWorld, V } from './world.js';
import { kitUtil, livingRoom, bedroom } from './locations.js';
import { SENT, WORDS, VDUR } from './photo_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 30, dof: true, sky1: '#3d4f8f', sky2: '#f2a77a', fog: '#c9b5c4', sunI: 1.4, sat: 0.95 });
  const IN = makeStage(gl, W, H, { ...opt, renderer: DY.renderer, indoor: true, fov: 40, shadowBox: 14, dof: true });
  DY.expo = 0.95; IN.expo = 1.0;
  const DS = DY.scene, IS = IN.scene, U = kitUtil(IS), UD = kitUtil(DS);
  const PROPS = []; const prop = (m, sc = IS) => { PROPS.push(m); m.visible = false; sc.add(m); return m; };
  mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 110, 110) }).color.set('#e8eef6'); // snow on every lawn
  const town = buildTown(DS, { clear: [-60, 45] });
  // ---------- Grandpa Lou's house (z=66): brick front, green door, steps, windows, SOLD sign, string lights ----------
  const GZ = 66, put = UD.put;
  put(rbox(12, 6, 1.2, '#a9675a', 0.05, { map: tex('brick', 8, 10), bump: 2, rough: 0.8, coat: 0 }), 2, 3, GZ - 0.6); put(rbox(13, 0.4, 2, '#6b3a34', 0.06), 2, 6.2, GZ - 0.6);
  put(rbox(1.5, 2.6, 0.2, '#2f6b4f', 0.04), 2, 2.5, GZ + 0.05); put(rbox(1.8, 0.2, 1.4, '#e8eef6', 0.04), 2, 1.25, GZ + 0.6);
  for (let k = 0; k < 4; k++) put(rbox(2.4, 0.3, 0.55, '#c9ccd4', 0.04, { map: tex('speckle', 2, 1) }), 2, 0.15 + 0.3 * k, GZ + 2.9 - 0.55 * k);
  put(UD.sign('LOU', '#f4f1ea', '#1d1b1f', 0.9, 0.35, 0.65), 3.4, 2.6, GZ + 0.02); UD.logoOn(6.6, 4.6, GZ + 0.02, 0.9);
  const WIN = []; for (const x of [-1.6, 5.6]) { put(rbox(1.8, 1.6, 0.14, '#f4f1ea', 0.02), x, 2.6, GZ + 0.04); WIN.push(put(rbox(1.5, 1.3, 0.1, '#22283a', 0.02, { emissive: '#ffb547', ei: 0.5 }), x, 2.6, GZ + 0.1)); }
  const LC = ['#e63946', '#FFB547', '#4FD6E8', '#7bc043'], BULBS = [];
  const bulb = (x, y, z) => BULBS.push(put(ball(0.1, LC[BULBS.length % 4], { emissive: LC[BULBS.length % 4], ei: 0 }), x, y, z));
  for (let k = 0; k < 15; k++) bulb(-4 + k * 0.86, 5.85 + 0.1 * Math.sin(k * 1.3), GZ + 0.08);                       // roof edge
  for (const x of [-1.6, 5.6]) for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; bulb(x + Math.cos(a) * 1.05, 2.6 + Math.sin(a) * 0.95, GZ + 0.14); } // window rings
  for (let k = 0; k < 7; k++) bulb(1.1 + (k < 4 ? 0 : 1.8), 1.4 + (k % 4) * 0.75, GZ + 0.2);                          // door frame
  for (const [x, z] of [[-3.2, GZ + 5], [7.4, GZ + 5.5]]) { const tr = UD.xtree(x, z, 0.9); tr.traverse((m) => { if (m.isMesh && m.material.emissiveIntensity > 0.5) BULBS.push(m); }); }
  const lights = (k) => BULBS.forEach((b, i) => { b.material = b.material.clone ? b.material : b.material; b.visible = true; const on = k * BULBS.length > i; b.material.emissiveIntensity = on ? 1.3 : 0; });
  BULBS.forEach((b) => { b.material = b.material.clone(); });
  const sold = new THREE.Group(); sold.add(at(rbox(0.12, 2.0, 0.12, '#f4f1ea', 0.02), 0, 1.0, 0)); 
  const sp = UD.sign('SOLD', '#e63946', '#ffffff', 1.4, 0.75, 0.62); sp.material.side = THREE.DoubleSide; sp.position.set(0, 1.6, 0.08); sold.add(sp); sold.position.set(2.6, 0, GZ + 5.0); prop(sold, DS);
  const glowL = UD.light(2, GZ + 6, '#ffb070', 0, 3.5);
  // ---------- my bedroom, morning (x=40) + our living room with a TV (x=0) ----------
  bedroom(IS, U, { x: 40, banner: 'MY ROOM', blanket: '#2f6fb5' });
  const LR = livingRoom(IS, U, { x: 0, wall: '#d9c8a8', christmas: true });
  const tv = new THREE.Group(); tv.add(at(rbox(2.6, 1.5, 0.12, '#1d1b1f', 0.04), 0, 0, 0)); const tvs = decal(textTex((c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#3a86ff'); g.addColorStop(1, '#9b5de5'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#FFD23F'; c.font = '900 120px Nunito'; c.textAlign = 'center'; c.fillText('YOU WIN!', w / 2, h * 0.6); }, 768, 432), 2.4, 1.35);
  tvs.material = new THREE.MeshBasicMaterial({ map: tvs.material.map, color: '#bbbbbb', polygonOffset: true, polygonOffsetFactor: -2 }); tvs.position.z = 0.07; tv.add(tvs); tv.position.set(2.2, 1.7, -4.75); IS.add(tv);
  U.put(rbox(3.0, 0.6, 0.6, '#5a3a22', 0.04), 2.2, 0.3, -4.5);
  // ---------- props ----------
  const phone = () => { const g = new THREE.Group(); g.add(at(rbox(0.3, 0.56, 0.05, '#1d1b1f', 0.03), 0, 0, 0)); g.add(at(rbox(0.26, 0.5, 0.02, '#9fd0ff', 0.01, { emissive: '#9fd0ff', ei: 1.0 }), 0, 0, 0.03)); return g; };
  const ph1 = prop(phone()), ph2 = prop(phone(), DS);
  const box = () => { const g = new THREE.Group(); g.add(at(rbox(0.8, 0.6, 0.6, '#c49a6c', 0.03), 0, 0.3, 0)); g.add(at(rbox(0.81, 0.06, 0.2, '#e0c48a', 0.01, { cast: false }), 0, 0.58, 0)); return g; };
  const boxM = prop(box(), DS), boxL = prop(box(), DS), boxL2 = prop(box(), IS);
  const pad = () => at(rbox(0.36, 0.08, 0.22, '#2c3140', 0.03), 0, 0, 0); const padA = prop(pad()), padB = prop(pad());

  // ---------- cast ----------
  const hero = castChar('me'), mia = castChar('mia'), lou = castChar('lou');
  const ALL = [hero, mia, lou];
  const E = makeWorld({ W, H, num: 59, SENT, WORDS, VDUR, cast: ALL, props: PROPS, stages: [DY, IN],
    hot: ['photo', 'tomorrow', 'christmas', 'crying', 'sold', 'leaving', 'box', 'true', 'never', 'whole', 'picture', 'last', 'lights', 'exactly', 'behind', 'holding', 'move', 'us', 'alone', 'video', 'games', 'strangest', 'catalogue'] });
  const { S0, S1, D, MID, WT, place, P, close, camLerp, shoot, items, say, sitOn } = E;
  let PH = null, SNOW = 0;   // PH = phone-photo frame text, SNOW = snow overlay strength
  const outside = (t) => { town.update(t); };
  // the crying shot: me in the snow, Lou's house + SOLD sign behind (frame 0, line 2, line 9, last line)
  const crying = (t, a, b, o = {}) => { lights(1); sold.visible = true; SNOW = 1; place(hero, 1.2, GZ + 7.6, 0.15); P(hero, t, [[a, o.expr ?? 'crying']], o.g ?? gesture('slump', t, a, 6), 1);
    if (o.lou) { place(lou, 2, GZ + 1.8, 0, 0.9); P(lou, t, [[a, 'smile']], gesture('hold', t, a, 6), 3); E.inHand(lou, boxL, 0, 0.75, 0.55); }
    const p0 = o.p0 ?? V(1.5, 1.5, GZ + 12.8), p1 = o.p1 ?? V(1.4, 1.45, GZ + 11.8); camLerp(DY, t, a, b, p0, p1, o.l0 ?? V(1.6, 1.9, GZ + 4), o.l1 ?? V(1.4, 1.75, GZ + 5), 0.015); DY.focus(3.4, 0.0006); outside(t); items(hero); };

  // 0 + 14. hook: the photo from tomorrow (frame 0 = the rule happening: a phone frame around me crying on Christmas Eve)
  E.shot(0, DY, (t) => { PH = 'TOMORROW · DEC 24'; crying(t, 0, S1(0) + 0.3, { p0: V(1.5, 1.5, GZ + 12.6), p1: V(1.6, 1.6, GZ + 13.4), l0: V(1.7, 1.55, GZ + 6.2), l1: V(1.8, 1.7, GZ + 5.5) }); });
  // 1. this morning, mine showed me on Christmas Eve, crying in the snow.
  E.shot(S0(1), IN, (t) => { const b1 = WT(1, 'on', 0, 0.45);
    if (t < b1) { sitOn(hero, 40.6, -2.2, 0.2, 0.92); P(hero, t, [[S0(1), 'sleepy'], [S0(1) + 0.6, 'surprised']], gesture('hold', t, S0(1), 3), 1, { sit: 1 }); E.inHand(hero, ph1, 0, 0.98, 0.5, -0.5);
      E.label = 'THIS MORNING'; close(IN, hero, t, S0(1), b1, 3.2, 2.7, 0.35, 0.15); items(hero); }
    else { PH = 'TOMORROW · DEC 24'; E.flash(t, b1, 0.6); lights(1); sold.visible = true; SNOW = 1; place(hero, 0.9, GZ + 7.6, 0.15); P(hero, t, [[b1, 'crying']], gesture('slump', t, b1, 4), 1); E.stage = DY;
      close(DY, hero, t, b1, S1(1) + 0.3, 2.6, 2.1, 0.1, 0.05); outside(t); items(hero); } });
  // 2. behind me was Grandpa Lou's house, with a big red SOLD sign.
  E.shot(S0(2), DY, (t) => { PH = 'TOMORROW · DEC 24'; crying(t, S0(2), S1(2) + 0.3, { p0: V(0.4, 1.6, GZ + 10.4), p1: V(-0.2, 2.2, GZ + 14.5), l0: V(1.0, 1.6, GZ + 7), l1: V(2.4, 2.4, GZ + 3) }); });
  // 3. he's lived next door my whole life. nobody told me he was leaving.
  E.shot(S0(3), DY, (t) => { const b1 = WT(3, 'nobody', 0, 0.5); lights(0); outside(t);
    if (t < b1) { place(lou, 2, GZ + 0.9, 0, 1.35); P(lou, t, [[S0(3), 'smile']], gesture('wave', t, S0(3) + 0.2, 2.5), 3); E.label = 'GRANDPA LOU · NEXT DOOR';
      camLerp(DY, t, S0(3), b1, V(1.0, 2.2, GZ + 9.5), V(1.4, 2.3, GZ + 8.2), V(2, 2.6, GZ + 0.9), V(2, 2.6, GZ + 0.9), 0.02); DY.focus(8, 0.0006); items(lou); }
    else { place(hero, 0.9, GZ + 7.0, 0.4); P(hero, t, [[b1, 'sad'], [b1 + 0.6, 'worried']], gesture('slump', t, b1 + 0.2, 2), 1); E.label = 'NOBODY TOLD ME'; close(DY, hero, t, b1, S1(3) + 0.3, 3.0, 2.5, 0.3, 0.1); items(hero); } });
  // 4. then Mia showed me her photo. her, carrying a box out of his house.
  E.shot(S0(4), DY, (t) => { const b1 = WT(4, 'her', 1, 0.45); outside(t);
    if (t < b1) { lights(0); place(mia, 2.6, GZ + 7.4, -0.9); P(mia, t, [[S0(4), 'worried']], gesture('hold', t, S0(4), 3), 2); E.inHand(mia, ph2, 0, 0.98, 0.5, -0.3); ph2.rotation.y += Math.PI * 0.85;
      place(hero, 0.8, GZ + 7.8, 0.9); P(hero, t, [[S0(4), 'worried']], null, 1); E.label = "MIA'S PHOTO";
      camLerp(DY, t, S0(4), b1, V(1.4, 1.5, GZ + 11.5), V(1.6, 1.45, GZ + 10.6), V(1.7, 1.25, GZ + 7.5), V(1.8, 1.25, GZ + 7.5), 0.02); DY.focus(3.4, 0.0008); items(mia, hero); }
    else { PH = "MIA · TOMORROW"; E.flash(t, b1, 0.6); lights(1); SNOW = 1; place(mia, 2.0, lerp(GZ + 1.2, GZ + 3.0, seg(t, b1, S1(4) + 0.3)), 0, lerp(1.2, 0.6, seg(t, b1, S1(4)))); P(mia, t, [[b1, 'sad']], gesture('hold', t, b1, 4), 2); E.inHand(mia, boxM, 0, 0.75, 0.55);
      camLerp(DY, t, b1, S1(4) + 0.3, V(2.6, 2.0, GZ + 8.5), V(2.4, 1.9, GZ + 7.6), V(2, 1.8, GZ + 2), V(2, 1.7, GZ + 2.6), 0.015); DY.focus(5.5, 0.0006); items(mia); } });
  // 5. so it was true. photos from tomorrow are never wrong.
  E.shot(S0(5), DY, (t) => { lights(0); outside(t); place(hero, 0.8, GZ + 7.8, 0.6); P(hero, t, [[S0(5), 'sad'], [MID(5, 0.5), 'crying']], gesture('holdHead', t, MID(5, 0.3), 2), 1); E.label = 'NEVER WRONG';
    close(DY, hero, t, S0(5), S1(5) + 0.3, 2.8, 2.2, -0.3, 0.1); items(hero); });
  // 6. but Grandpa always says, "a photo is true... it just never shows the whole picture."  (sepia memory, living room)
  E.shot(S0(6), IN, (t) => { const b1 = WT(6, 'a', 0, 0.35); IN.grade({ sepia: 1 }); place(lou, -2.4, -2.2, 0.5); P(lou, t, [[S0(6), 'smile']], gesture('pointUp', t, b1, 2.5), 3, { talk: t > b1 ? 1 : 0 });
    say(lou, 'A PHOTO NEVER SHOWS THE WHOLE PICTURE', t, b1 + 0.2);
    E.label = 'GRANDPA ALWAYS SAYS'; close(IN, lou, t, S0(6), S1(6) + 0.3, 3.4, 2.8, 0.3, 0.1, 0.03, -0.4); items(lou); });
  // 7. so if he was leaving, he was getting one last Christmas first.
  E.shot(S0(7), DY, (t) => { lights(0); outside(t); place(hero, 0.8, GZ + 7.8, 0.4); P(hero, t, [[S0(7), 'sad'], [MID(7, 0.45), 'determined']], gesture('proud', t, MID(7, 0.45), 2), 1); E.label = 'ONE LAST CHRISTMAS';
    close(DY, hero, t, S0(7), S1(7) + 0.3, 3.0, 2.3, 0.25, 0.0, 0.03, -0.15); items(hero); });
  // 8. all night, Mia and I covered his house in Christmas lights.
  E.shot(S0(8), DY, (t) => { const k = seg(t, S0(8) + 0.2, S1(8)); lights(k); DY.expo = 0.62; glowL.intensity = 4 * k; outside(t);
    place(hero, 0.9, GZ + 1.6, Math.PI); P(hero, t, [[S0(8), 'determined']], gesture('pointUp', t, S0(8), 4), 1); place(mia, 3.2, GZ + 1.6, Math.PI); P(mia, t, [[S0(8), 'happy']], gesture('cheer', t, S0(8) + 0.3, 4), 2);
    E.label = 'ALL NIGHT'; camLerp(DY, t, S0(8), S1(8) + 0.3, V(2.0, 1.9, GZ + 9.5), V(2.0, 2.4, GZ + 11.5), V(2, 2.4, GZ + 1), V(2, 2.9, GZ), 0.02); DY.focus(13, 0.0004); items(hero, mia); });
  // 9. Christmas Eve came. and there I was, crying in the snow, exactly like the photo.
  E.shot(S0(9), DY, (t) => { const b1 = WT(9, 'exactly', 0, 0.75); E.label = t < b1 ? 'CHRISTMAS EVE' : null; if (t > b1) { PH = 'TOMORROW · DEC 24'; E.flash(t, b1, 0.5); }
    crying(t, S0(9), S1(9) + 0.3, { p0: V(0.6, 1.5, GZ + 12.6), p1: V(1.2, 1.4, GZ + 10.6) }); });
  // 10. but the photo didn't show who was behind me. Grandpa Lou, holding a box.
  E.shot(S0(10), DY, (t) => { const b1 = WT(10, 'grandpa', 0, 0.55);
    crying(t, S0(10), S1(10) + 0.3, { lou: true, expr: t < b1 ? 'crying' : 'surprised', p0: V(1.2, 1.4, GZ + 10.6), p1: V(-1.8, 2.0, GZ + 12.8), l0: V(1.3, 1.6, GZ + 6), l1: V(1.6, 1.8, GZ + 3.5) });
    place(mia, 4.0, GZ + 2.6, -0.3); P(mia, t, [[S0(10), 'smile']], gesture('hold', t, S0(10), 5), 2); E.inHand(mia, boxM, 0, 0.75, 0.55);
    E.label = t < b1 ? 'WHO WAS BEHIND ME' : 'GRANDPA LOU + A BOX'; items(hero, lou, mia); });
  // 11. he sold his house... to move in with us. no more Christmases alone.
  E.shot(S0(11), DY, (t) => { const b1 = WT(11, 'no', 0, 0.6); lights(1); sold.visible = true; SNOW = 1; outside(t);
    if (t < b1) { place(lou, 1.6, GZ + 5.6, 0.2); P(lou, t, [[S0(11), 'happy']], gesture('hold', t, S0(11), 4), 3, { talk: 0 }); E.inHand(lou, boxL, 0, 0.75, 0.55); E.label = 'MOVING IN WITH US';
      close(DY, lou, t, S0(11), b1, 3.4, 2.8, 0.25, 0.1, 0.03, -0.45); items(lou); }
    else { place(hero, 0.9, GZ + 7.6, 0.2); P(hero, t, [[b1, 'excited'], [b1 + 0.4, 'laugh']], gesture('cheer', t, b1 + 0.1, 2), 1); E.label = 'NO MORE CHRISTMAS ALONE'; close(DY, hero, t, b1, S1(11) + 0.3, 3.0, 2.5, 0.2, 0.1); items(hero); } });
  // 12. and tomorrow's photo? me, beating him at video games.
  E.shot(S0(12), IN, (t) => { const b1 = WT(12, 'me', 0, 0.45); if (t > b1) { PH = 'TOMORROW · DEC 25'; E.flash(t, b1, 0.6); }
    sitOn(hero, 1.75, 1.6, Math.PI, 0.72); sitOn(lou, 2.75, 1.6, Math.PI, 0.72); E.inHand(hero, padA, 0, 0.95, 0.5); E.inHand(lou, padB, 0, 0.95, 0.5); boxL2.visible = true; boxL2.position.set(4.4, 0, 2.6);
    P(hero, t, [[S0(12), 'determined'], [b1, 'excited']], t > b1 ? gesture('cheer', t, b1 + 0.1, 2) : null, 1, { sit: 1 });
    P(lou, t, [[S0(12), 'determined'], [b1, 'shock']], t > b1 ? gesture('facepalm', t, b1 + 0.2, 2) : null, 3, { sit: 1 });
    E.label = t < b1 ? "TOMORROW'S PHOTO?" : null; camLerp(IN, t, S0(12), S1(12) + 0.3, V(2.2, 2.2, -4.0), V(2.2, 2.1, -3.5), V(2.25, 1.25, 1.6), V(2.25, 1.25, 1.6), 0.015); IN.focus(4.2, 0.0006); items(hero, lou); });
  // 13. but that wasn't the strangest world in the catalogue.
  E.shot(S0(13), DY, (t) => { lights(1); sold.visible = true; SNOW = 0.6; DY.expo = 0.8; glowL.intensity = 4; outside(t); place(hero, 0.9, GZ + 7.6, 0.3); P(hero, t, [[S0(13), 'suspicious'], [MID(13, 0.6), 'smug']], null, 1); E.label = 'NOT THE STRANGEST WORLD';
    close(DY, hero, t, S0(13), S1(13), 3.0, 2.5, 0.25, 0.1); items(hero); });
  E.shot(S0(14), DY, (t) => { PH = 'WHAT WOULD YOURS SHOW?'; crying(t, S0(14), DURATION, { p0: V(1.6, 1.6, GZ + 13.4), p1: V(1.5, 1.5, GZ + 12.6), l0: V(1.8, 1.7, GZ + 5.5), l1: V(1.7, 1.55, GZ + 6.2) }); });

  // ---------- overlays: snow + the phone frame ----------
  const flakes = (ctx, t, a) => { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.globalAlpha = a; for (let k = 0; k < 60; k++) { const x = ((k * 97.3 + Math.sin(t * 0.7 + k) * 30) % W + W) % W, y = ((k * 211.7 + t * (60 + (k % 5) * 18)) % H); ctx.beginPath(); ctx.arc(x, y, W * (0.003 + (k % 3) * 0.0018), 0, 7); ctx.fill(); } ctx.restore(); };
  const phoneFrame = (ctx, txt) => { const m = W * 0.045, top = H * 0.055, bot = H * 0.035, r = W * 0.07; ctx.save();
    ctx.fillStyle = 'rgba(200,220,255,0.06)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#121419'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.roundRect(m, top, W - 2 * m, H - top - bot, r); ctx.fill('evenodd');
    ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = W * 0.006; ctx.beginPath(); ctx.roundRect(m, top, W - 2 * m, H - top - bot, r); ctx.stroke();
    ctx.fillStyle = '#121419'; ctx.beginPath(); ctx.roundRect(W / 2 - W * 0.12, top - 1, W * 0.24, W * 0.055, W * 0.03); ctx.fill();
    let fs = W * 0.05; ctx.font = `900 ${fs}px Nunito`; const tw = ctx.measureText(txt).width + W * 0.09, y = top + W * 0.12; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2, y - fs * 0.85, tw, fs * 1.7, fs * 0.85); ctx.fill();
    ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + fs * 0.05);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.roundRect(W / 2 - W * 0.15, H - bot - W * 0.035, W * 0.3, W * 0.012, W * 0.006); ctx.fill(); ctx.restore(); };
  return E.finish({ reset: () => { PH = null; SNOW = 0; lights(0); DY.expo = 0.95; glowL.intensity = 0; IN.grade({ sepia: 0 }); }, overlay: (ctx, t) => { if (SNOW) flakes(ctx, t, SNOW); }, overlayTop: (ctx, t) => { if (PH) phoneFrame(ctx, PH); } });
}
