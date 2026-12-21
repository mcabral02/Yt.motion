// World #57 of Curio's Catalogue: "whatever you say in your sleep comes true by morning" (PREMISES #17, Christmas).
// I said "penguin". My brother Dex sits by my bed every night whispering "red car" (I said "bread car"). I only want one thing: Dad home
// for Christmas. I practise the sentence all day... and wake up to forty penguins. Then Dad knocks. Who said it? The recorder has a
// second voice: Dex, asleep in his chair. "I don't want the car. I just want Dad." Engine: world.js + cast.js + locations.js.
// NEW: penguin(), the bread car, lying close-ups with a real blanket, bedside recorder with a sound-wave overlay.
import { THREE, tex, makeStage, makeChar, room, rbox, ball, cyl, at, rot, mat, gesture, tree, house, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { castChar } from './cast.js';
import { makeWorld, V } from './world.js';
import { kitUtil, livingRoom, bedroom } from './locations.js';
import { SENT, WORDS, VDUR } from './sleep_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;

export function penguin(scarf) { // ~0.95 units tall, faces +z, feet on y=0
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); const e = (r, c, x, y, z, sx, sy, sz, o) => { const m = at(ball(r, c, o), x, y, z); m.scale.set(sx, sy, sz); b.add(m); return m; };
  e(0.32, '#22283a', 0, 0.42, 0, 1, 1.25, 0.95); e(0.27, '#f7f7f2', 0, 0.4, 0.14, 0.88, 1.14, 0.8); e(0.23, '#22283a', 0, 0.86, 0, 1, 0.95, 0.95);
  for (const s of [-1, 1]) { e(0.12, '#f7f7f2', s * 0.085, 0.86, 0.13, 0.95, 1.1, 0.8); e(0.042, '#0b0b10', s * 0.085, 0.89, 0.222, 1, 1.15, 0.6); const w = e(0.13, '#1a1f2e', s * 0.33, 0.45, 0, 0.42, 1.9, 0.9); w.rotation.z = s * 0.35; g.userData['w' + (s > 0 ? 'L' : 'R')] = w; e(0.11, '#FFB547', s * 0.13, 0.04, 0.12, 1, 0.4, 1.4); }
  const bk = rot(at(cyl(0.004, 0.06, 0.16, '#FFB547'), 0, 0.81, 0.29), Math.PI / 2, 0, 0); b.add(bk);
  if (scarf) { b.add(at(cyl(0.225, 0.25, 0.1, scarf), 0, 0.68, 0)); b.add(rot(at(rbox(0.12, 0.3, 0.05, scarf, 0.02), 0.1, 0.54, 0.29), -0.25, 0, 0)); }
  g.userData.body = b; return g;
}
const waddle = (p, t, k, amp = 1) => { p.userData.body.rotation.z = 0.12 * amp * Math.sin(t * 6 + k * 1.7); p.userData.body.position.y = 0.04 * amp * Math.abs(Math.sin(t * 6 + k)); p.userData.wL.rotation.z = 0.35 + 0.35 * amp * Math.abs(Math.sin(t * 8 + k)); p.userData.wR.rotation.z = -0.35 - 0.35 * amp * Math.abs(Math.sin(t * 8 + k)); };

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 26, dof: true, sky1: '#7fb2e0', sky2: '#e3ecf4', fog: '#dfe9f2' });
  const IN = makeStage(gl, W, H, { ...opt, renderer: DY.renderer, indoor: true, fov: 40, shadowBox: 14, dof: true }); IN.expo = 0.95;
  DY.expo = 1.12; const DS = DY.scene, IS = IN.scene, U = kitUtil(IS), UD = kitUtil(DS);
  const PROPS = []; const prop = (m, sc = IS) => { PROPS.push(m); m.visible = false; sc.add(m); return m; };
  // ---------- rooms: night bedroom (x=40), the same bedroom in the morning (x=64), living room (x=0), front door (x=-36) ----------
  const NX = 40, MX = 64, EX = -36;
  bedroom(IS, U, { x: NX, night: true, banner: 'MY ROOM' }); bedroom(IS, U, { x: MX, wall: '#cfe0ec', banner: 'MY ROOM' });
  const desk = (X, on) => { U.put(rbox(0.8, 0.9, 0.8, '#6b3a24', 0.04), X - 3.5, 0.45, -3.7); U.put(cyl(0.05, 0.12, 0.4, '#c9ccd4'), X - 3.5, 1.1, -3.7); U.put(cyl(0.16, 0.3, 0.34, '#ffe0a0', { emissive: '#ffc870', ei: on ? 1.1 : 0.1 }), X - 3.5, 1.42, -3.7);
    const ch = U.chair('#7a4a2a'); ch.position.set(X + 0.55, 0, -2.9); ch.rotation.y = Math.PI / 2 + 0.0; IS.add(ch); };
  desk(NX, true); desk(MX, false); U.light(NX - 2.6, -2.2, '#ffc890', 7, 2.6);
  const LR = livingRoom(IS, U, { x: 0, christmas: true, wall: '#dcc6a2', banner: 'MERRY CHRISTMAS' }); LR.couch.position.set(-4.4, 0, 3.4);
  room(IS, { w: 11, d: 9, wall: '#b9cfc0', floor: '#8a5a33' }).group.position.x = EX; U.light(EX, 1.5, '#ffe6c4', 14); U.logoOn(EX - 2.7, 3.2, -4.36, 0.95);
  U.put(rbox(2.0, 3.1, 0.06, '#f4f1ea', 0.02), EX, 1.55, -4.4); U.put(rbox(1.7, 2.9, 0.06, '#dcecff', 0.01, { emissive: '#bcd8ff', ei: 0.8, cast: false }), EX, 1.45, -4.36);
  const door = new THREE.Group(); door.add(at(rbox(1.7, 2.9, 0.12, '#9c2f2f', 0.03), 0.85, 1.45, 0)); door.add(at(ball(0.08, '#FFD23F', { metal: 0.6 }), 1.55, 1.4, 0.12)); door.add(rot(at(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.1, 10, 24), mat('#2f7d38')), 0.85, 2.1, 0.1), 0, 0, 0)); door.position.set(EX - 0.85, 0, -4.26); IS.add(door);
  U.xtree(EX + 3.6, -3.0, 0.9);
  // blanket lump over the sleeper (added on top of the bed)
  const lump = (X) => { const g = new THREE.Group(); g.add(at(rbox(2.0, 0.42, 1.95, '#2f6fb5', 0.2, { hi: 1 }), 0, 1.02, -1.95)); g.add(at(rbox(2.02, 0.16, 0.34, '#f4f1ea', 0.07), 0, 1.2, -2.86)); g.position.x = X - 1.8; return g; };
  const lumpN = prop(lump(NX)), lumpM = prop(lump(MX));
  // recorder
  const rec = new THREE.Group(); rec.add(at(rbox(0.46, 0.16, 0.3, '#8b97ad', 0.04), 0, 0.08, 0)); rec.add(at(rbox(0.2, 0.03, 0.18, '#9aa0a8', 0.01), -0.09, 0.17, 0)); const led = at(ball(0.035, '#ff2020', { emissive: '#ff1010', ei: 2 }), 0.15, 0.17, 0.05); rec.add(led); prop(rec);
  const note = new THREE.Group(); note.add(rbox(0.42, 0.05, 0.56, '#e63946', 0.02)); note.add(at(rbox(0.38, 0.03, 0.52, '#ffffff', 0.01), 0, 0.03, 0)); prop(note);
  const PG = Array.from({ length: 40 }, (_, k) => prop(penguin(k === 0 ? '#e63946' : k % 7 === 3 ? '#4FD6E8' : null))), P0 = PG[0];
  // ---------- driveway (day, snow): house, bread car; far-away snow field with the signpost ----------
  const snow = mat('#e8eef6', { rough: 0.9, coat: 0, map: tex('speckle', 40, 40) }); const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), snow); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; DS.add(gr);
  for (let k = 0; k < 3; k++) { const h = house(-11 + k * 12, -12, k + 1, 1); h.rotation.y = -Math.PI / 2; DS.add(h); }
  DS.add(at(rbox(5.4, 0.06, 11, '#c9ccd4', 0.02, { cast: false, map: tex('speckle', 3, 5) }), 0, 0.02, -1)); [[-7, -4, 1.0, 3], [8, -5, 1.1, 6]].forEach(([x, z, s, sd]) => DS.add(tree(x, z, s, sd, true)));
  UD.logoOn(3.4, 1.2, -2.4, 0.9, -0.3, DS); DS.add(at(cyl(0.05, 0.05, 1.0, '#6b4a2f'), 3.4, 0.4, -2.45));
  const BC = new THREE.Group(), crust = { rough: 0.8, coat: 0.05 }, CR = '#a9652a', CB = '#f5dfb2'; { // the bread car: a sliced loaf (crust slices over a crumb core), toast cabin, bagel wheels, butter headlights
    BC.add(at(rbox(2.16, 1.0, 4.5, CB, 0.2, crust), 0, 0.98, 0)); for (let k = 0; k < 8; k++) { const z = -2.02 + k * 0.575; BC.add(at(rbox(2.3, 1.0, 0.44, CR, 0.14, { ...crust, hi: 1 }), 0, 0.96, z)); BC.add(at(rbox(2.52, 0.46, 0.44, CR, 0.2, { ...crust, hi: 1 }), 0, 1.42, z)); }
    BC.add(at(rbox(2.0, 0.8, 0.1, CB, 0.05, crust), 0, 0.98, 2.22)); BC.add(at(rbox(2.22, 0.36, 0.1, CB, 0.05, crust), 0, 1.4, 2.22));
    for (const z of [-0.95, -0.35, 0.25]) { BC.add(at(rbox(1.9, 1.1, 0.42, CR, 0.14, { ...crust, hi: 1 }), 0, 2.05, z)); BC.add(at(rbox(2.12, 0.42, 0.42, CR, 0.2, { ...crust, hi: 1 }), 0, 2.55, z)); } BC.add(at(rbox(1.6, 1.0, 1.7, CB, 0.1, crust), 0, 2.1, -0.35)); BC.add(at(rbox(1.62, 0.85, 0.08, CB, 0.05, crust), 0, 2.12, 0.46)); BC.add(at(rbox(1.84, 0.3, 0.08, CB, 0.05, crust), 0, 2.53, 0.46));
    for (const s of [-1, 1]) { BC.add(at(rbox(0.42, 0.34, 0.16, '#ffe27a', 0.05, { emissive: '#ffd84a', ei: 0.5 }), s * 0.7, 1.15, 2.3)); for (const z of [-1.35, 1.35]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.18, 12, 26), mat('#b8752f', crust)); w.castShadow = true; w.rotation.y = Math.PI / 2; w.position.set(s * 1.24, 0.52, z); BC.add(w); } }
    BC.add(rot(at(cyl(0.17, 0.17, 2.4, '#d39a4e', crust), 0, 0.58, 2.3), 0, 0, Math.PI / 2)); DS.add(BC); BC.position.set(0.6, 0, -2.4); BC.rotation.y = 0.5; }
  const FX = 80; { const p = new THREE.Group(); p.add(at(cyl(0.08, 0.08, 3.0, '#6b4a2f'), 0, 1.5, 0)); p.add(at(UD.sign('HOME 3,000 KM', '#2f6b4f', '#ffffff', 2.3, 0.62, 0.55), 0, 2.75, 0.12)); p.add(at(rbox(2.4, 0.7, 0.08, '#24553e', 0.02), 0, 2.75, 0.06)); p.position.set(FX + 0.6, 0, -1.4); DS.add(p); }
  for (let k = 0; k < 9; k++) DS.add(at(rbox(5 + (k % 3) * 3, 2 + (k % 4), 4, '#dfe8f2', 0.9, { rough: 0.95, coat: 0 }), FX - 18 + k * 4.6, 0.4, -16 - (k % 3) * 4));

  // ---------- cast ----------
  const hero = castChar('me'), dex = castChar('dex');
  const dad = makeChar({ name: 'dad', height: 1.06, skin: PAL.skins[1], hair: '#3a2618', hair2: '#5a3a22', style: 'blkBuzz', shirt: '#e07a2a', top: 'jacket', inner: '#f4f1ea', face: 'blk', stubble: true, pants: '#2b3550', shoe: '#4a2a1a', hat: 'beanie', hatColor: '#2a6fb5' });
  const flk = new THREE.Group(); for (const [x, y, z, s] of [[-1.5, 2.08, 0, 0.8], [1.5, 2.08, 0, 0.8], [-0.5, 2.08, 0.2, 0.6], [0.45, 2.1, -0.1, 0.7]]) flk.add(at(rbox(s, 0.16, 0.8, '#ffffff', 0.07, { rough: 0.9, coat: 0 }), x, y, z)); dad.torso.add(flk); const cap = new THREE.Group(); { const c = at(ball(0.6, '#ffffff', { rough: 0.9, coat: 0 }), 0, 1.62, 0); c.scale.set(1, 0.4, 1); cap.add(c); for (const [x, y, z, w] of [[-0.55, 1.2, 0.5, 0.35], [0.45, 1.22, 0.58, 0.4], [0.0, 1.18, 0.7, 0.3]]) cap.add(at(rbox(w, 0.14, 0.24, '#ffffff', 0.07, { rough: 0.9, coat: 0 }), x, y, z)); dad.torso.add((() => { const f = new THREE.Group(); for (const [x, y, w] of [[-0.6, 1.55, 0.4], [0.62, 1.1, 0.35], [-0.65, 0.7, 0.3], [0.55, 1.7, 0.3]]) f.add(at(rbox(w, 0.16, 0.1, '#ffffff', 0.06, { rough: 0.9, coat: 0 }), x, y, 0.54)); flk.add(f); return new THREE.Group(); })()); } dad.head.add(cap);
  const E = makeWorld({ W, H, num: 57, SENT, WORDS, VDUR, cast: [hero, dex, dad], props: PROPS, stages: [DY, IN],
    hot: ['sleep', 'true', 'penguin', 'furious', 'whispers', 'red', 'car', 'almost', 'bread', 'dad', 'far', 'christmas', 'practiced', 'tomorrow', 'recorder', 'closed', 'forty', 'ruined', 'knocked', 'snow', 'who', 'recording', 'second', 'voice', 'dex', 'asleep', 'want', 'never', 'strangest', 'catalogue'] });
  const { S0, S1, MID, WT, place, P, close, camLerp, items, say, sitOn, bub } = E;
  const pen = (k, x, z, yaw, t, y = 0, s = 1, amp = 1) => { const p = PG[k]; if (p.parent !== E.stage.scene) E.stage.scene.add(p); p.visible = true; p.position.set(x, y, z); p.rotation.set(0, yaw, 0); p.scale.setScalar(s); waddle(p, t, k, amp); return p; };
  // hero asleep in bed: head on the pillow (-z), face up
  const inBed = (X, t, a, e = 'asleep', extra = {}) => { place(hero, X - 1.8, -1.95, 0, 0.8 + hero.lieY); P(hero, t, [[a, e]], null, 1, { lie: 1, blink: e === 'asleep' ? 0 : undefined, nod: 0.42, idle: false, hop: 0, arms: { L: [0, 0.04], R: [0, -0.04] }, ...extra }); (X === NX ? lumpN : lumpM).visible = true; };
  const sitUp = (t, keys, g, dx = 0) => { sitOn(hero, MX - 1.8 + dx, -2.9, 0, 0.92); P(hero, t, keys, g, 1, { sit: 1 }); };
  const dexChair = (X, t, keys, g, extra = {}) => { sitOn(dex, X + 0.5, -2.9, -Math.PI / 2 + 0.35, 0.55); P(dex, t, keys, g, 2, { sit: 1, ...extra }); };
  const wave = { on: 0 }; let SNOWIN = 0;

  // 0 + 13. hook: I say "penguin" in my sleep, a penguin is already standing on the bed
  const hook = (t, a, b, back) => { inBed(NX, t, a, 'asleep', { talk: (t - a) % 2.2 < 0.7 ? 1 : 0 }); pen(0, NX - 1.05, -2.1, 0.2 - 0.5 * seg(t, a + 0.6, a + 1.4), t, 1.23, 0.6 + 0.55 * backOut(clamp((t - a + 0.12) / 0.4)), 0.7);
    bub(hero, 'PENGUIN...', t, a - 1, { s: 0.95 }); E.label = back ? 'WHAT WOULD YOU SAY?' : 'SLEEP TALK COMES TRUE'; camLerp(IN, t, a, b, V(NX - 0.9, 4.3, 1.2), V(NX - 1.0, 3.9, 0.2), V(NX - 1.5, 1.1, -2.7), V(NX - 1.5, 1.15, -2.8), 0.02); IN.focus(5.0, 0.0006); items(); };
  E.shot(0, IN, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. last night, I said "penguin." So now there's a penguin in my bed... and my brother is furious.
  E.shot(S0(1), IN, (t) => { const b1 = WT(1, 'so', 0, 0.3), b2 = WT(1, 'and', 0, 0.75);
    if (t < b1) { inBed(NX, t, S0(1), 'asleep', { talk: 1 }); bub(hero, 'PENGUIN', t, WT(1, 'penguin', 0, 0.2)); E.label = 'LAST NIGHT'; camLerp(IN, t, S0(1), b1, V(NX - 0.6, 3.1, -1.3), V(NX - 0.8, 2.9, -1.6), V(NX - 1.8, 1.3, -3.5), V(NX - 1.8, 1.3, -3.5), 0.02); IN.focus(2.6, 0.001); items(); }
    else if (t < b2) { sitUp(t, [[b1, 'sleepy'], [b1 + 0.35, 'shock']], gesture('flinch', t, b1 + 0.35, 1.6), -0.45); pen(0, MX - 1.05, -2.5, -1.5 + 1.6 * seg(t, b1 + 0.9, b1 + 1.4), t, 0.9, 1.15); E.label = 'NEXT MORNING'; E.flash(t, b1, 0.5); camLerp(IN, t, b1, b2, V(MX + 0.2, 2.6, 3.6), V(MX - 0.2, 2.4, 2.6), V(MX - 1.6, 1.6, -2.4), V(MX - 1.6, 1.6, -2.4), 0.02); IN.focus(5.6, 0.0008); items(hero); }
    else { place(dex, MX + 1.4, 0.2, -0.3); P(dex, t, [[b2, 'furious']], gesture('holdHead', t, b2 + 0.1, 2.2), 2); E.label = 'MY BROTHER DEX'; close(IN, dex, t, b2, S1(1) + 0.3, 3.2, 2.6, 0.3, 0.1); items(dex); } });
  // 2. every night, Dex sits by my bed and whispers "red car". he wants me to repeat it.
  E.shot(S0(2), IN, (t) => { const b1 = WT(2, 'whisper', 0, 0.45), b2 = WT(2, 'he', 0, 0.7);
    if (t < b2) { inBed(NX, t, S0(2)); dexChair(NX, t, [[S0(2), 'neutral'], [b1, 'smug']], gesture('coverMouth', t, b1 - 0.1, 3), { lean: 0.28 * seg(t, S0(2) + 0.4, b1) }); say(dex, 'RED CAR... RED CAR...', t, WT(2, 'red', 0, 0.55), b2, '#c8202c'); E.label = 'EVERY NIGHT'; camLerp(IN, t, S0(2), b2, V(NX - 0.5, 4.1, 4.9), V(NX - 0.55, 3.9, 4.3), V(NX - 0.62, 1.35, -2.8), V(NX - 0.62, 1.35, -2.8), 0.02); IN.focus(6.4, 0.0006); items(); }
    else { dexChair(NX, t, [[b2, 'smug']], gesture('hold', t, b2 - 0.3, 4)); E.inHand(dex, note, 0, 0.95, 0.62, 0.7); E.label = 'HE WANTS A RED CAR'; close(IN, dex, t, b2, S1(2) + 0.3, 2.9, 2.5, 0.45, 0.2); items(); } });
  // 3. on Monday, I finally did. almost. I said "bread car".
  E.shot(S0(3), IN, (t) => { const b1 = WT(3, 'almost', 0, 0.45); inBed(NX, t, S0(3), 'asleep', { talk: 1 }); bub(hero, '...ED CAR', t, S0(3) + 0.3); dexChair(NX, t, [[S0(3), 'excited']], gesture('cheer', t, S0(3) + 0.5, 2)); E.label = 'MONDAY NIGHT'; camLerp(IN, t, S0(3), b1, V(NX - 0.5, 4.0, 4.9), V(NX - 0.55, 3.8, 4.3), V(NX - 0.62, 1.4, -2.8), V(NX - 0.62, 1.4, -2.8), 0.02); IN.focus(6.4, 0.0006); items(); });
  E.shot(WT(3, 'almost', 0, 0.45), DY, (t) => { const a = WT(3, 'almost', 0, 0.45), b = WT(3, 'bread', 0, 0.8); place(dex, -2.0, 0.9, 0.5); P(dex, t, [[a, 'shock'], [b, 'crying']], gesture(t < b ? 'armsOut' : 'holdHead', t, t < b ? a : b, 2.5), 2); E.label = t < b ? 'ALMOST' : 'A BREAD CAR'; camLerp(DY, t, a, S1(3) + 0.4, V(-0.9, 1.7, 12.4), V(-0.8, 1.9, 11.2), V(-0.35, 1.45, -1.0), V(-0.35, 1.45, -1.0), 0.03); DY.focus(9, 0.0005); items(dex); });
  // 4. but that week I wanted something too. our dad works far away. he wasn't coming home for Christmas.
  E.shot(S0(4), IN, (t) => { place(hero, 2.6, -0.6, 0.25); P(hero, t, [[S0(4), 'neutral'], [S0(4) + 0.8, 'sad']], null, 1); pen(0, 3.9, -0.5, -0.4, t); E.label = 'WHAT I WANTED'; close(IN, hero, t, S0(4), WT(4, 'our', 0, 0.4), 3.3, 2.8, 0.2, 0.1); items(hero); });
  E.shot(WT(4, 'our', 0, 0.4), DY, (t) => { const a = WT(4, 'our', 0, 0.4), b = WT(4, 'and', 0, 0.65); flk.visible = cap.visible = true; place(dad, FX - 0.9, 0.2, 0.25); P(dad, t, [[a, 'neutral'], [b, 'sad']], t > b ? gesture('slump', t, b, 4) : null, 3); E.label = 'DAD: FAR AWAY'; camLerp(DY, t, a, S1(4), V(FX + 0.2, 1.6, 8.6), V(FX - 0.1, 1.7, 7.4), V(FX - 0.1, 1.75, 0), V(FX - 0.2, 1.75, 0), 0.03); DY.focus(7.5, 0.0006); items(dad); });
  E.shot(WT(4, "wasn't", 0, 0.8), IN, (t) => { const a = WT(4, "wasn't", 0, 0.8); place(hero, 1.75, -1.4, 2.45); P(hero, t, [[a, 'sad']], gesture('slump', t, a, 4), 1); pen(0, 3.05, -1.0, 2.6, t); E.label = 'NOT HOME FOR CHRISTMAS'; camLerp(IN, t, a, S1(4) + 0.3, V(2.2, 1.8, 5.4), V(2.2, 1.9, 6.2), V(2.65, 1.35, -2), V(2.65, 1.4, -2), 0.02); IN.focus(6, 0.0002); items(hero); });
  // 5. so all day I practiced four words: "Dad is home tomorrow."
  E.shot(S0(5), IN, (t) => { const b = WT(5, 'dad', 0, 0.5);
    if (t < b) { place(hero, MX + 1.0 + 0.9 * Math.sin((t - S0(5)) * 1.6), -0.4, Math.cos((t - S0(5)) * 1.6) > 0 ? 1.2 : -1.2); P(hero, t, [[S0(5), 'determined']], null, 1, { gait: 1, dist: (t - S0(5)) * 1.3, talk: 1 }); pen(0, MX + 1.0, 1.0, 3.14 + 0.5 * Math.sin((t - S0(5)) * 1.6), t, 0, 1.1); E.label = 'ALL DAY'; camLerp(IN, t, S0(5), b, V(MX + 1.0, 2.2, 6.8), V(MX + 1.0, 2.0, 6.2), V(MX + 1.0, 1.1, -0.4), V(MX + 1.0, 1.1, -0.4), 0.02); IN.focus(7, 0.0007); items(hero); }
    else { place(hero, MX + 0.6, 0.2, 0.5); P(hero, t, [[b, 'determined']], gesture('pointUp', t, b, 2.4), 1, { talk: t < S1(5) ? 1 : 0 }); pen(0, MX + 1.75, 0.7, -0.9, t, 0, 1.1); say(hero, 'DAD IS HOME TOMORROW', t, b, 1e9, '#1d3a78'); E.label = 'FOUR WORDS'; camLerp(IN, t, b, S1(5) + 0.3, V(MX + 1.6, 1.8, 6.4), V(MX + 1.5, 1.8, 5.8), V(MX + 1.05, 1.35, 0.3), V(MX + 1.05, 1.35, 0.3), 0.02); IN.focus(6, 0.0008); items(hero); } });
  // 6. on Christmas Eve I put a recorder next to my pillow, and I closed my eyes. (Dex is already asleep in his chair)
  const recN = () => { rec.visible = true; rec.position.set(NX - 0.98, 0.98, -3.55); rec.rotation.set(0, -0.3, 0); };
  E.shot(S0(6), IN, (t) => { const b = WT(6, 'and', 0, 0.65); inBed(NX, t, S0(6), t < b + 0.4 ? 'nervous' : 'asleep'); recN(); led.scale.setScalar(Math.sin(t * 6) > 0 ? 1.4 : 0.7);
    if (t < b) { E.label = 'CHRISTMAS EVE'; camLerp(IN, t, S0(6), b, V(NX - 0.2, 2.5, -1.7), V(NX - 0.45, 2.1, -2.3), V(NX - 1.2, 1.1, -3.5), V(NX - 1.15, 1.08, -3.55), 0.02); IN.focus(2.4, 0.0012); }
    else { dexChair(NX, t, [[S0(6), 'asleep']], gesture('doze', t, S0(6) - 1, 12)); E.label = 'REC'; camLerp(IN, t, b, S1(6) + 0.3, V(NX - 0.5, 3.9, 4.2), V(NX - 0.5, 4.1, 4.9), V(NX - 0.62, 1.35, -2.8), V(NX - 0.62, 1.35, -2.8), 0.02); IN.focus(6.4, 0.0006); } items(); });
  // 7. I woke up to forty penguins. no dad. I had ruined Christmas.
  const colony = (t, a) => { let k = 0; const spots = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) spots.push([MX - 0.1 + c * 0.82 + (r % 2) * 0.3, -3.6 + r * 0.95]); for (const [x, z] of spots) if (k < 34) { pen(k, x, z, -0.4 + 0.5 * Math.sin(k * 2.3), t, 0, 1.0 + 0.12 * Math.sin(k)); k++; } [[-2.5, -1.3], [-1.6, -1.1], [-3.0, 0.2], [-2.0, 0.4], [-2.8, 1.2], [-1.2, 0.9]].forEach(([x, z], j) => pen(k++, MX + x, z, 0.2 * j - 0.4, t, z < -1 ? 0.9 : 0)); };
  E.shot(S0(7), IN, (t) => { const b1 = WT(7, 'no', 0, 0.5), b2 = WT(7, 'ruined', 0, 0.8);
    colony(t); if (t < b1) { sitUp(t, [[S0(7), 'sleepy'], [WT(7, 'forty', 0, 0.3), 'shock']], gesture('armsOut', t, WT(7, 'forty', 0, 0.3), 2)); E.label = '40 PENGUINS'; E.flash(t, S0(7), 0.5); camLerp(IN, t, S0(7), b1, V(MX + 0.6, 3.3, 4.6), V(MX + 0.8, 4.0, 7.2), V(MX - 1.2, 1.3, -2.8), V(MX - 0.1, 0.9, -1.8), 0.02); IN.focus(7, 0.0005); }
    else { sitUp(t, [[b1, 'sad'], [b2, 'crying']], t > b2 - 0.3 ? gesture('facepalm', t, b2 - 0.2, 3) : null); E.label = t < b2 - 0.3 ? 'NO DAD' : 'CHRISTMAS: RUINED'; close(IN, hero, t, b1, S1(7) + 0.3, 3.6, 2.9, 0.25, 0.35); } items(); });
  // 8. until somebody knocked. it was Dad, covered in snow.
  E.shot(S0(8), IN, (t) => { const b = WT(8, 'it', 0, 0.45), op = seg(t, b - 0.1, b + 0.35); door.rotation.y = -1.75 * op;
    if (t < b) { place(hero, EX + 0.5, 1.4, 2.95 - 2.4 * (1 - seg(t, S0(8) + 0.4, S0(8) + 0.9))); P(hero, t, [[S0(8), 'sad'], [WT(8, 'knock', 0, 0.3), 'surprised']], null, 1); [[-1.3, 1.6], [-0.6, 0.4], [1.7, 0.8], [1.9, 2.2]].forEach(([x, z], k) => pen(k, EX + x, z, 3.1, t)); E.label = 'KNOCK KNOCK'; if (t > WT(8, 'knock', 0, 0.3)) door.position.x = EX - 0.85 + 0.015 * Math.sin(t * 60); camLerp(IN, t, S0(8), b, V(EX + 0.2, 2.5, 7.6), V(EX + 0.1, 2.2, 6.2), V(EX + 0.1, 1.4, -1.5), V(EX, 1.5, -3), 0.02); IN.focus(5, 0.0006); items(hero); }
    else { place(dad, EX, -3.1, 0.08); P(dad, t, [[b, 'happy']], gesture('armsOut', t, b + 0.3, 3), 3); pen(1, EX - 1.35, -1.6, 2.6, t); pen(2, EX + 1.4, -1.4, 3.6, t); SNOWIN = 1; E.flash(t, b, 0.4); E.label = 'DAD!'; camLerp(IN, t, b, S1(8) + 0.3, V(EX + 0.2, 1.7, 4.6), V(EX + 0.1, 1.9, 3.0), V(EX, 1.6, -3.1), V(EX, 1.75, -3.1), 0.02); IN.focus(6.6, 0.0007); items(dad); } });
  // 9. but I only said "penguin". so who said Dad? I played the recording.
  E.shot(S0(9), IN, (t) => { const b1 = WT(9, 'who', 0, 0.45), b2 = WT(9, 'i', 1, 0.7);
    if (t < b2) { place(hero, MX + 1.2, 0.2, 0.2); P(hero, t, [[S0(9), 'neutral'], [b1 - 0.2, 'suspicious']], gesture(t < b1 ? 'shrug' : 'think', t, t < b1 ? S0(9) + 0.2 : b1, t < b1 ? 1.0 : 3), 1); pen(0, MX + 2.4, 0.0, -0.4, t); if (t < b1) bub(hero, 'PENGUIN', t, WT(9, 'penguin', 0, 0.35), { s: 0.8 }); E.label = t < b1 ? 'I SAID: PENGUIN' : 'WHO SAID DAD?'; close(IN, hero, t, S0(9), b2, 3.5, 2.8, 0.25, 0.1); items(hero); }
    else { wave.on = 1; rec.visible = true; rec.position.set(MX - 3.45, 0.92, -3.45); rec.rotation.set(0, 0.5, 0); rec.scale.setScalar(1.25); E.label = 'PLAY'; camLerp(IN, t, b2, S1(9) + 0.3, V(MX - 2.4, 1.9, -1.6), V(MX - 2.7, 1.6, -2.1), V(MX - 3.45, 0.95, -3.45), V(MX - 3.45, 1.0, -3.45), 0.015); IN.focus(1.9, 0.0014); items(); } });
  // 10. there was a second voice on it. Dex, asleep in his chair. "I don't want the car. I just want Dad."
  E.shot(S0(10), IN, (t) => { const b1 = WT(10, 'dex', 0, 0.3), b2 = WT(10, "don't", 0, 0.5), b3 = WT(10, 'just', 0, 0.75); IN.grade({ sepia: 0.25 }); inBed(NX, t, S0(10)); recN();
    dexChair(NX, t, [[S0(10), 'asleep']], gesture('doze', t, S0(10) - 1, 20), { talk: t > b2 && t < S1(10) ? 1 : 0 }); wave.on = 1;
    if (t < b1) { E.label = 'A SECOND VOICE'; camLerp(IN, t, S0(10), b1, V(NX - 0.4, 2.2, -1.75), V(NX - 0.55, 2.05, -2.05), V(NX - 1.0, 1.05, -3.5), V(NX - 0.98, 1.05, -3.52), 0.015); IN.focus(2.5, 0.001); }
    else { say(dex, t < b3 ? "I DON'T WANT THE CAR..." : 'I JUST WANT DAD', t, t < b3 ? b2 : b3, 1e9, '#1d3a78'); E.label = t < b2 ? 'DEX, ASLEEP' : null; camLerp(IN, t, b1, S1(10) + 0.3, V(NX - 1.6, 2.0, 1.4), V(NX - 1.25, 1.8, -0.2), V(NX + 0.35, 1.5, -2.9), V(NX + 0.35, 1.6, -2.9), 0.015); IN.focus(3.8, 0.0009); } items(); });
  // 11. I never told him I know.
  E.shot(S0(11), IN, (t) => { flk.visible = cap.visible = false; place(dad, 2.55, -1.1, 0.1); P(dad, t, [[S0(11), 'happy']], gesture('wave', t, S0(11) + 0.6, 1.2), 3); place(dex, 4.2, -0.5, -0.3); P(dex, t, [[S0(11), 'happy']], gesture('clap', t, S0(11), 2.2), 2); place(hero, 1.35, 1.2, 0.35); P(hero, t, [[S0(11), 'smile']], null, 1); E.label = 'OUR SECRET'; camLerp(IN, t, S0(11), S1(11) + 0.3, V(2.8, 2.0, 9.9), V(2.7, 1.9, 9.3), V(2.72, 1.65, 0.2), V(2.7, 1.65, 0.2), 0.02); IN.focus(6.8, 0.0006); items(dad, dex, hero); });
  // 12. but that wasn't the strangest world in the catalogue.
  E.shot(S0(12), DY, (t) => { place(hero, -1.15, 1.7, 0.4); P(hero, t, [[S0(12), 'suspicious'], [MID(12, 0.6), 'smug']], gesture('think', t, S0(12) + 0.3, 1.4), 1); [[0.15, 1.6], [1.0, 1.1], [0.6, 2.7]].forEach(([x, z], k) => pen(k, x, z, 0.1, t, 0, 1.15)); E.label = 'NOT THE STRANGEST WORLD'; camLerp(DY, t, S0(12), S1(12) + 0.2, V(-0.1, 2.0, 11.0), V(-0.2, 1.9, 10.0), V(-0.2, 1.25, 0.8), V(-0.2, 1.25, 0.8), 0.03); DY.focus(8, 0.0006); items(hero); });
  E.shot(S0(13), IN, (t) => hook(t, S0(13), DURATION, true));

  const flakes = (ctx, t) => { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let k = 0; k < 60; k++) { const x = ((k * 97.3 + Math.sin(t * 0.7 + k) * 30) % W + W) % W, y = ((k * 211.7 + t * (60 + (k % 5) * 18)) % H); ctx.beginPath(); ctx.arc(x, y, W * (0.003 + (k % 3) * 0.0018), 0, 7); ctx.fill(); } ctx.restore(); };
  const soundwave = (ctx, t) => { ctx.save(); ctx.fillStyle = '#4FD6E8'; ctx.shadowColor = '#4FD6E8'; ctx.shadowBlur = W * 0.015; for (let k = 0; k < 23; k++) { const h = W * (0.012 + 0.075 * Math.abs(Math.sin(k * 1.3 + t * 9) * Math.sin(k * 0.6 + t * 4))) * Math.sin(Math.PI * (k + 1) / 24); ctx.beginPath(); ctx.roundRect(W * (0.2 + k * 0.026), H * 0.74 - h, W * 0.014, 2 * h, W * 0.007); ctx.fill(); } ctx.restore(); };
  return E.finish({ reset: () => { wave.on = 0; SNOWIN = 0; door.rotation.y = 0; door.position.x = EX - 0.85; rec.scale.setScalar(1); flk.visible = cap.visible = true; IN.grade({ sepia: 0 }); }, overlay: (ctx, t) => { if (E.stage === DY || SNOWIN) flakes(ctx, t); if (wave.on) soundwave(ctx, t); } });
}
