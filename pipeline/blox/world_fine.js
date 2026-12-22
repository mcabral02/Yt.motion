// World #60 of Curio's Catalogue: "every time you say 'I'm fine', a clone of you appears, showing how you really feel" (PREMISES #31, Christmas).
// I break Grandpa Lou's Christmas star (Grandma made it) ten minutes before Christmas Eve dinner, hide the pieces and dodge the words all
// evening ("I'm great!", "never better", "awesome"). Lou: "are you fine, kid?" -> my clone pops up crying, holding the broken star.
// Lou says "I'm fine" -> his clone pops up LAUGHING with a bottle of glue: forty years ago he broke it too and Grandma glued it back.
// Engine: world.js + cast.js + locations.js (Christmas living room + dinner table). NEW: tinted clone doubles + POP puffs, star + halves, glue.
import { THREE, makeStage, makeChar, rbox, ball, cyl, at, gesture, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { castChar } from './cast.js';
import { makeWorld, V } from './world.js';
import { kitUtil, livingRoom } from './locations.js';
import { SENT, WORDS, VDUR } from './fine_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;

export function build(gl, W, H, opt = {}) {
  const IN = makeStage(gl, W, H, { ...opt, indoor: true, fov: 40, shadowBox: 14, dof: true }); IN.expo = 1.0;
  const IS = IN.scene, U = kitUtil(IS);
  const PROPS = []; const prop = (m) => { PROPS.push(m); m.visible = false; IS.add(m); return m; };
  // ---------- Grandpa Lou's living room: tree (star on top), fireplace, dinner table ----------
  const LR = livingRoom(IS, U, { x: 0, wall: '#cfd9c4', christmas: true, banner: 'MERRY CHRISTMAS', chair: '#2f6b4f' }); LR.couch.position.set(-5.2, 0, 3.8);
  LR.tree.children[LR.tree.children.length - 1].visible = false;   // the tree's own top ball: the star goes there
  const TX = 5.0, TZ = -3.4, TY = 3.15;
  const starShape = (from, to) => { const s = new THREE.Shape(); for (let i = from; i <= to; i++) { const k = i % 10, r = k % 2 ? 0.16 : 0.38, a = Math.PI / 2 + k * Math.PI / 5; const x = Math.cos(a) * r, y = Math.sin(a) * r; i === from ? s.moveTo(x, y) : s.lineTo(x, y); } if (to - from < 10) s.lineTo(0, 0); s.closePath(); return s; };
  const gold = new THREE.MeshPhysicalMaterial({ color: '#FFD23F', emissive: '#ffb000', emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.3 });
  const starMesh = (from, to) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(from, to), { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }), gold); m.castShadow = true; return m; };
  const STAR = prop(new THREE.Group()); STAR.add(at(starMesh(0, 10), 0, 0, -0.04)); STAR.scale.setScalar(0.7);
  const halfA = () => at(starMesh(0, 5), 0, 0, -0.04), halfB = () => at(starMesh(5, 10), 0, 0, -0.04);
  const PIECES = prop(new THREE.Group()); const pa = halfA(), pb = halfB(); pa.position.x = -0.12; pa.rotation.z = 0.25; pb.position.x = 0.12; pb.rotation.z = -0.3; PIECES.add(pa, pb); PIECES.scale.setScalar(0.42);
  const PIECES2 = prop(new THREE.Group()); { const a = halfA(), b = halfB(); a.position.x = -0.1; a.rotation.z = 0.3; b.position.x = 0.1; b.rotation.z = -0.2; PIECES2.add(a, b); PIECES2.scale.setScalar(0.42); }
  const PIECES3 = prop(new THREE.Group()); { const a = halfA(), b = halfB(); a.position.x = -0.1; b.position.x = 0.1; PIECES3.add(a, b); PIECES3.scale.setScalar(0.5); }
  const glue = () => { const g = new THREE.Group(); g.add(at(cyl(0.09, 0.09, 0.32, '#f4f1ea'), 0, 0, 0)); g.add(at(cyl(0.0, 0.06, 0.14, '#f77f00'), 0, 0.23, 0)); g.add(at(rbox(0.13, 0.1, 0.01, '#3a86ff', 0.01, { cast: false }), 0, 0, 0.092)); return g; };
  const GLUE = prop(glue()), GLUE2 = prop(glue());
  const table = new THREE.Group(); table.add(at(rbox(3.0, 0.12, 1.4, '#6b3a24', 0.03), 0, 1.0, 0)); for (const [x, z] of [[-1.3, -0.55], [1.3, -0.55], [-1.3, 0.55], [1.3, 0.55]]) table.add(at(cyl(0.06, 0.06, 1.0, '#4a2a1a'), x, 0.5, z));
  table.add(at(rbox(3.1, 0.02, 0.5, '#d62828', 0.01, { cast: false }), 0, 1.07, 0)); for (const x of [-0.9, 0, 0.9]) { table.add(at(cyl(0.22, 0.22, 0.03, '#f4f1ea'), x, 1.09, 0.35)); table.add(at(cyl(0.22, 0.22, 0.03, '#f4f1ea'), x, 1.09, -0.35)); }
  table.add(at(cyl(0.05, 0.05, 0.22, '#f4f1ea', { emissive: '#ffd9a0', ei: 0.4 }), -0.45, 1.18, 0)); table.add(at(cyl(0.05, 0.05, 0.22, '#f4f1ea', { emissive: '#ffd9a0', ei: 0.4 }), 0.45, 1.18, 0)); table.add(at(ball(0.3, '#b8682f'), 0, 1.3, 0));
  const TCX = -0.8, TCZ = 0.4; table.position.set(TCX, 0, TCZ); IS.add(table);
  const SEATS = { lou: [-2.85, 0.4, Math.PI / 2], me: [-1.4, 1.75, Math.PI], mia: [0.0, 1.75, Math.PI], mom: [-1.4, -0.95, 0], dex: [0.0, -0.95, 0] };
  for (const [x, z, y] of Object.values(SEATS)) { const c = U.chair('#5a3a22'); c.position.set(x, 0, z); c.rotation.y = y + Math.PI; IS.add(c); }
  // ---------- cast (+ two tinted clones, + young Lou and Grandma for the sepia memories) ----------
  const hero = castChar('me'), mia = castChar('mia'), lou = castChar('lou'), dex = castChar('dex');
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#6b3a24', hair2: '#8a4a2a', style: 'blkBob', shirt: '#9b2335', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#2b2b33' });
  const tint = (c, col) => { c.name += 'C'; c.root.traverse((o) => { if (o.isMesh && !o.material.map) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(col); o.material.emissiveIntensity = 0.42; } }); return c; };
  const meC = tint(castChar('me', { name: 'heroC' }), '#4FD6E8'), louC = tint(castChar('lou', { name: 'gpaC' }), '#FFB547');
  const yLou = castChar('lou', { name: 'ylou', hair: '#5a3a22', extra: null, glasses: false, face: 'blk' });
  const gma = makeChar({ name: 'gma', skin: PAL.skins[1], hair: '#b5451d', hair2: '#d05a2a', style: 'blkLong', shirt: '#d62828', top: 'jacket', inner: '#f4f1ea', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const ALL = [hero, mia, lou, dex, mom, meC, louC, yLou, gma];
  const E = makeWorld({ W, H, num: 60, SENT, WORDS, VDUR, cast: ALL, props: PROPS, stages: [IN],
    hot: ['fine', 'clone', 'really', 'broke', 'star', 'grandma', 'touch', 'ten', 'dinner', 'pocket', 'okay', 'great', 'counts', 'never', 'awesome', 'winning', 'empty', 'kid', 'crying', 'silent', 'pop', 'laughing', 'glue', 'forty', 'too', 'crack', 'two', 'strangest', 'catalogue'] });
  const { S0, S1, MID, WT, place, P, close, camLerp, items, say, sitOn } = E;
  let POPS = [];
  const pop = (c, t, t0) => { if (t >= t0 - 0.02 && t < t0 + 0.5) POPS.push([c, t0]); };
  const seat = (c, k, t, e, g, seed, extra = {}) => { const [x, z, y] = SEATS[k]; sitOn(c, x, z, y, 0.55); P(c, t, e, g, seed, { sit: 1, ...extra }); };
  const starOn = (on = true) => { STAR.visible = on; STAR.position.set(TX, TY, TZ + 0.05); STAR.rotation.set(0, 0, 0); STAR.scale.setScalar(0.7); };
  const sepia = (on) => IN.grade({ sepia: on ? 1 : 0 });
  const wide = (t, a, b) => camLerp(IN, t, a, b, V(5.2, 2.8, 0.8), V(4.6, 2.6, 0.6), V(-1.2, 1.0, 0.4), V(-1.2, 1.0, 0.4), 0.02);
  const family = (t, a, e = {}) => { seat(mia, 'mia', t, [[a, e.mia ?? 'neutral']], null, 2); seat(mom, 'mom', t, [[a, e.mom ?? 'neutral']], null, 5); seat(dex, 'dex', t, [[a, e.dex ?? 'smug']], null, 4); seat(lou, 'lou', t, [[a, e.lou ?? 'smile']], null, 3); };

  // 0 + 15. hook: "I'm fine" -> my crying clone pops up next to me (frame 0 = the rule happening)
  const hook = (t, a, b, back) => { starOn(false); place(hero, 2.6, -1.0, -0.35); P(hero, t, [[a, back ? 'smug' : 'nervous']], back ? gesture('shrug', t, a + 0.2, 3) : gesture('hold', t, a, 4), 1); say(hero, "I'M FINE", t, a - 1, a + 1.6);
    place(meC, 4.0, -1.6, -0.55); P(meC, t, [[a, 'crying']], gesture('hold', t, a, 6), 6); E.inHand(meC, PIECES, 0, 0.98, 0.55); pop(meC, t, back ? a : a - 0.3);
    E.label = back ? 'HOW MANY WOULD YOU HAVE?' : '"I\'M FINE" = A CLONE'; camLerp(IN, t, a, b, V(3.2, 1.7, 5.6), V(3.3, 1.7, 4.9), V(3.3, 1.15, -1.3), V(3.3, 1.2, -1.3), 0.02); IN.focus(4.6, 0.0008); items(hero, meC); };
  E.shot(0, IN, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. which is a problem, because I just broke Grandpa Lou's Christmas star.
  E.shot(S0(1), IN, (t) => { place(hero, 3.9, -1.9, 0.5); P(hero, t, [[S0(1), 'shock'], [MID(1, 0.6), 'terrified']], gesture('hold', t, S0(1), 4), 1, { shake: 0.3 }); E.inHand(hero, PIECES, 0, 0.98, 0.55);
    E.flash(t, WT(1, 'broke', 0, 0.6), 0.4); E.label = "GRANDPA LOU'S STAR"; close(IN, hero, t, S0(1), S1(1) + 0.3, 3.0, 2.4, 0.2, 0.1, 0.03, -0.45); items(hero); });
  // 2. Grandma made it, years ago. nobody is allowed to touch it.  (sepia: Grandma puts it on the tree, young Lou watches)
  E.shot(S0(2), IN, (t) => { const b1 = WT(2, 'nobody', 0, 0.5); sepia(true);
    if (t < b1) { place(gma, 4.0, -2.0, -0.6); P(gma, t, [[S0(2), 'happy']], gesture('pointUp', t, S0(2) + 0.2, 3), 7); const k = seg(t, S0(2) + 0.2, b1 - 0.2); STAR.visible = true; STAR.position.set(lerp(4.2, TX, k), lerp(2.0, TY, k), lerp(-2.4, TZ + 0.05, k));
      place(yLou, 1.8, -1.0, 0.8); P(yLou, t, [[S0(2), 'smile']], null, 8); E.label = 'GRANDMA MADE IT';
      camLerp(IN, t, S0(2), b1, V(2.6, 2.0, 3.4), V(2.9, 2.2, 2.6), V(4.2, 2.1, -2.6), V(4.6, 2.5, -3.0), 0.02); IN.focus(4.8, 0.0008); items(gma, yLou); }
    else { sepia(false); starOn(true); E.label = 'NOBODY TOUCHES IT'; camLerp(IN, t, b1, S1(2) + 0.3, V(4.4, 3.0, -0.6), V(4.6, 3.1, -1.4), V(TX, TY, TZ), V(TX, TY, TZ), 0.01); IN.focus(2.2, 0.0012); items(); } });
  // 3. and in ten minutes, the whole family sits down for Christmas Eve dinner.
  E.shot(S0(3), IN, (t) => { place(mom, -0.2, -1.6, 0.2); P(mom, t, [[S0(3), 'happy']], gesture('hold', t, S0(3), 3), 5); place(dex, -2.4, -1.4, 0.6); P(dex, t, [[S0(3), 'smug']], null, 4);
    place(lou, -3.4, 1.6, 1.8); P(lou, t, [[S0(3), 'smile']], gesture('wave', t, MID(3, 0.4), 1.5), 3); E.label = 'DINNER IN 10 MINUTES'; wide(t, S0(3), S1(3) + 0.3); IN.focus(5.6, 0.0006); items(mom, dex, lou); });
  // 4. so I hid the pieces in my pocket. then Mia asked, "are you okay?"
  E.shot(S0(4), IN, (t) => { const b1 = WT(4, 'then', 0, 0.5); place(hero, 2.8, 0.6, -0.4);
    if (t < b1) { P(hero, t, [[S0(4), 'nervous']], gesture('pointDown', t, S0(4) + 0.2, 1.6), 1); if (t < S0(4) + 0.7) E.inHand(hero, PIECES, -0.4, 0.8, 0.45); E.label = 'IN MY POCKET';
      close(IN, hero, t, S0(4), b1, 3.2, 2.7, -0.3, 0.0, 0.03, -0.7); items(hero); }
    else { P(hero, t, [[b1, 'nervous']], null, 1); place(mia, 1.4, 1.2, 1.1); P(mia, t, [[b1, 'worried']], gesture('point', t, b1 + 0.2, 2), 2); say(mia, 'ARE YOU OKAY?', t, WT(4, 'are', 0, 0.7));
      camLerp(IN, t, b1, S1(4) + 0.3, V(2.4, 1.7, 5.4), V(2.3, 1.7, 4.8), V(2.1, 1.15, 0.8), V(2.1, 1.15, 0.8), 0.02); IN.focus(3.6, 0.0008); items(hero, mia); } });
  // 5. "I'm great!" no clone. only "I'm fine" counts.
  E.shot(S0(5), IN, (t) => { const b1 = WT(5, 'no', 0, 0.45); place(hero, 2.8, 0.6, -0.4); P(hero, t, [[S0(5), 'excited'], [b1, 'smug']], gesture('cheer', t, S0(5), 1.2), 1); say(hero, "I'M GREAT!", t, S0(5), b1 + 0.6);
    E.label = t < b1 ? null : 'NO CLONE'; close(IN, hero, t, S0(5), S1(5) + 0.3, 3.0, 2.6, 0.35, 0.1); items(hero); });
  // 6. Mom asked. "never better." Dex asked. "awesome."
  E.shot(S0(6), IN, (t) => { const b1 = WT(6, 'never', 0, 0.25), b2 = WT(6, 'dex', 0, 0.5), b3 = WT(6, 'awesome', 0, 0.75);
    if (t < b1) { place(mom, 1.2, -0.6, 0.6); P(mom, t, [[S0(6), 'worried']], gesture('point', t, S0(6), 1), 5); say(mom, 'YOU OKAY?', t, S0(6)); close(IN, mom, t, S0(6), b1, 3.0, 2.7, 0.3, 0.1); items(mom); }
    else if (t < b2) { place(hero, 2.8, 0.6, -0.6); P(hero, t, [[b1, 'smile']], gesture('proud', t, b1, 1.2), 1); say(hero, 'NEVER BETTER!', t, b1); close(IN, hero, t, b1, b2, 2.9, 2.6, -0.2, 0.1); items(hero); }
    else if (t < b3) { place(dex, 1.6, 1.8, 2.2); P(dex, t, [[b2, 'suspicious']], gesture('point', t, b2, 1), 4); say(dex, 'YOU OK?', t, b2); close(IN, dex, t, b2, b3, 3.0, 2.7, 0.2, 0.1); items(dex); }
    else { place(hero, 2.8, 0.6, -0.6); P(hero, t, [[b3, 'happy']], gesture('cheer', t, b3, 1.5), 1); say(hero, 'AWESOME!', t, b3); E.label = 'NO CLONES'; close(IN, hero, t, b3, S1(6) + 0.3, 2.9, 2.5, 0.25, 0.1); items(hero); } });
  // 7. I was winning. until Grandpa looked at the empty spot on the tree... then at me.
  E.shot(S0(7), IN, (t) => { const b1 = WT(7, 'until', 0, 0.3), b2 = WT(7, 'then', 0, 0.75); starOn(false);
    if (t < b1) { family(t, S0(7)); seat(hero, 'me', t, [[S0(7), 'smug']], gesture('proud', t, S0(7), 2), 1); E.label = 'I WAS WINNING'; wide(t, S0(7), b1); IN.focus(5.6, 0.0006); items(hero, mia, mom, dex, lou); }
    else if (t < b2) { seat(lou, 'lou', t, [[b1, 'neutral'], [b1 + 0.5, 'suspicious']], null, 3, { look: lerp(0, -0.9, seg(t, b1, b1 + 0.6)) }); E.label = 'THE EMPTY SPOT';
      if (t < MID(7, 0.55)) { close(IN, lou, t, b1, MID(7, 0.55), 3.0, 2.6, 0.5, 0.1); items(lou); } else { camLerp(IN, t, MID(7, 0.55), b2, V(4.2, 3.0, -0.8), V(4.5, 3.1, -1.5), V(TX, TY, TZ), V(TX, TY, TZ), 0.01); IN.focus(2.2, 0.0012); items(); } }
    else { seat(lou, 'lou', t, [[b2, 'suspicious']], null, 3, { look: 0.6 }); seat(hero, 'me', t, [[b2, 'scared']], null, 1, { shake: 0.25 }); E.label = '...THEN AT ME';
      camLerp(IN, t, b2, S1(7) + 0.3, V(-3.6, 1.7, 2.6), V(-3.4, 1.6, 2.2), V(-1.4, 1.1, 1.6), V(-1.4, 1.1, 1.7), 0.02); IN.focus(2.6, 0.0012); items(lou, hero); } });
  // 8. "are you fine, kid?"
  E.shot(S0(8), IN, (t) => { starOn(false); seat(lou, 'lou', t, [[S0(8), 'suspicious']], gesture('point', t, S0(8), 2), 3); say(lou, 'ARE YOU FINE, KID?', t, S0(8));
    close(IN, lou, t, S0(8), S1(8) + 0.3, 3.0, 2.5, 0.45, 0.1); items(lou); });
  // 9. I said it. a clone of me popped up, crying, holding the broken star.
  E.shot(S0(9), IN, (t) => { const b1 = WT(9, 'a', 0, 0.3); starOn(false); family(t, S0(9), { mia: t > b1 ? 'shock' : 'neutral', mom: t > b1 ? 'shock' : 'neutral', dex: t > b1 ? 'surprised' : 'smug', lou: 'suspicious' });
    seat(hero, 'me', t, [[S0(9), 'nervous'], [b1, 'embarrassed']], t > b1 ? gesture('facepalm', t, b1 + 0.2, 3) : null, 1); say(hero, "I'M FINE", t, S0(9), b1 + 0.5);
    if (t > b1) { place(meC, -2.5, 2.7, Math.PI - 0.5); P(meC, t, [[b1, 'crying']], gesture('hold', t, b1, 4), 6); E.inHand(meC, PIECES, 0, 0.98, 0.55); pop(meC, t, b1); E.label = 'POP'; }
    camLerp(IN, t, S0(9), S1(9) + 0.3, V(-0.7, 3.3, -2.6), V(-1.0, 3.1, -2.2), V(-1.7, 1.2, 2.0), V(-1.9, 1.3, 2.2), 0.02); IN.focus(4.0, 0.0008); items(hero, meC, mia, mom, dex, lou); });
  // 10. the table went silent. Grandpa Lou stood up... and said, "I'm fine."
  E.shot(S0(10), IN, (t) => { const b1 = WT(10, 'grandpa', 0, 0.35), b2 = WT(10, 'and', 0, 0.7); starOn(false);
    if (t < b1) { family(t, S0(10), { mia: 'worried', mom: 'worried', dex: 'shock', lou: 'neutral' }); seat(hero, 'me', t, [[S0(10), 'sad']], null, 1); place(meC, -2.5, 2.7, Math.PI - 0.5); P(meC, t, [[S0(10), 'crying']], gesture('hold', t, S0(10), 4), 6); E.inHand(meC, PIECES, 0, 0.98, 0.55);
      E.label = 'SILENT'; wide(t, S0(10), b1); IN.focus(5.6, 0.0006); items(hero, meC, mia, mom, dex, lou); }
    else { const up = seg(t, b1, b1 + 0.6); if (up < 1) seat(lou, 'lou', t, [[b1, 'neutral']], null, 3, { sit: 1 - up }); else { place(lou, -3.0, 0.4, Math.PI / 2); P(lou, t, [[b1, 'neutral'], [b2, 'smile']], null, 3); }
      if (up < 1) { lou.root.position.y *= (1 - up); lou.root.position.x = lerp(-2.85, -3.0, up); }
      if (t > b2) say(lou, "I'M FINE", t, b2); close(IN, lou, t, b1, S1(10) + 0.3, 3.4, 2.8, 0.4, 0.1); items(lou); } });
  // 11. pop. his clone appeared. not angry. laughing. holding a bottle of glue.
  E.shot(S0(11), IN, (t) => { const b1 = WT(11, 'laughing', 0, 0.55); starOn(false); place(lou, -3.0, 0.4, Math.PI / 2); P(lou, t, [[S0(11), 'smile']], null, 3);
    place(louC, -3.3, -1.2, 0.9); P(louC, t, [[S0(11), 'neutral'], [b1 - 0.2, 'laugh']], gesture('hold', t, S0(11), 5), 9); E.inHand(louC, GLUE, 0, 0.98, 0.55); pop(louC, t, S0(11));
    E.label = t < b1 ? 'NOT ANGRY' : 'LAUGHING + GLUE'; camLerp(IN, t, S0(11), S1(11) + 0.3, V(0.6, 2.2, 3.0), V(0.3, 2.1, 2.4), V(-3.1, 1.5, -0.4), V(-3.2, 1.5, -0.5), 0.02); IN.focus(3.2, 0.0008); items(lou, louC); });
  // 12. forty years ago, he broke that star too. Grandma glued it back without a word.  (sepia)
  E.shot(S0(12), IN, (t) => { const b1 = WT(12, 'grandma', 0, 0.5); sepia(true);
    if (t < b1) { place(yLou, 3.8, -1.6, 0.4); P(yLou, t, [[S0(12), 'shock'], [MID(12, 0.3), 'embarrassed']], gesture('hold', t, S0(12), 4), 8); E.inHand(yLou, PIECES2, 0, 0.98, 0.55); E.label = '40 YEARS AGO';
      close(IN, yLou, t, S0(12), b1, 3.2, 2.6, 0.3, 0.1, 0.03, -0.45); items(yLou); }
    else { sitOn(gma, -1.4, -0.95, 0, 0.55); P(gma, t, [[b1, 'smile']], gesture('hold', t, b1, 4), 7, { sit: 1 }); PIECES3.visible = true; PIECES3.position.set(-1.4, 1.2, -0.25); PIECES3.rotation.set(-Math.PI / 2 + 0.3, 0, 0); GLUE2.visible = true; GLUE2.position.set(-1.0, 1.26, -0.2);
      place(yLou, 0.3, -1.4, -0.7); P(yLou, t, [[b1, 'nervous'], [MID(12, 0.85), 'smile']], null, 8); E.label = 'WITHOUT A WORD';
      camLerp(IN, t, b1, S1(12) + 0.3, V(0.6, 2.6, 2.4), V(0.4, 2.5, 2.0), V(-1.4, 1.4, -0.7), V(-1.4, 1.4, -0.7), 0.015); IN.focus(2.4, 0.001); items(gma, yLou); } });
  // 13. that's why it always had a crack. now it has two.
  E.shot(S0(13), IN, (t) => { const b1 = WT(13, 'now', 0, 0.5);
    if (t < b1) { seat(lou, 'lou', t, [[S0(13), 'laugh']], null, 3); seat(hero, 'me', t, [[S0(13), 'smile'], [S0(13) + 0.6, 'laugh']], null, 1); PIECES3.visible = true; PIECES3.position.set(-2.1, 1.2, 0.9); PIECES3.rotation.set(-Math.PI / 2 + 0.3, 0, 0.4);
      GLUE.visible = true; GLUE.position.set(-1.7, 1.26, 1.1); E.label = 'ALWAYS HAD A CRACK'; camLerp(IN, t, S0(13), b1, V(-2.4, 2.7, -1.8), V(-2.3, 2.6, -1.4), V(-2.0, 1.25, 1.0), V(-2.0, 1.25, 1.0), 0.02); IN.focus(3.0, 0.001); items(lou, hero); }
    else { starOn(true); STAR.rotation.z = 0.04 * Math.sin(t * 2); E.spark(STAR, t, b1); E.label = 'NOW IT HAS TWO'; camLerp(IN, t, b1, S1(13) + 0.3, V(4.6, 3.0, -0.9), V(4.7, 3.1, -1.6), V(TX, TY, TZ), V(TX, TY, TZ), 0.01); IN.focus(2.2, 0.0012); items(); } });
  // 14. but that wasn't the strangest world in the catalogue.
  E.shot(S0(14), IN, (t) => { starOn(true); place(hero, 3.2, -1.0, -0.2); P(hero, t, [[S0(14), 'suspicious'], [MID(14, 0.6), 'smug']], null, 1); E.label = 'NOT THE STRANGEST WORLD'; close(IN, hero, t, S0(14), S1(14), 3.0, 2.5, -0.3, 0.1); items(hero); });
  E.shot(S0(15), IN, (t) => hook(t, S0(15), DURATION, true));

  const puffs = (ctx, t) => { for (const [c, t0] of POPS) { const q = E.proj(c, -0.5 * c.height / 2.34); if (!q) continue; const u = clamp((t - t0) / 0.5); ctx.save(); ctx.globalAlpha = 1 - u; ctx.fillStyle = '#ffffff';
    for (let k = 0; k < 9; k++) { const a = k * 0.7, r = W * (0.06 + 0.14 * u); ctx.beginPath(); ctx.arc(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r * 1.2, W * (0.07 - 0.04 * u), 0, 7); ctx.fill(); }
    const k2 = backOut(clamp(u / 0.4)); ctx.translate(q[0], q[1] - W * 0.25); ctx.scale(k2, k2); ctx.rotate(-0.12); ctx.font = `900 ${W * 0.11}px Nunito`; ctx.textAlign = 'center'; ctx.lineWidth = W * 0.02; ctx.strokeStyle = '#0b0f1e'; ctx.strokeText('POP!', 0, 0); ctx.fillStyle = '#FFD23F'; ctx.fillText('POP!', 0, 0); ctx.restore(); } };
  return E.finish({ reset: () => { POPS = []; sepia(false); }, overlay: (ctx, t) => puffs(ctx, t) });
}
