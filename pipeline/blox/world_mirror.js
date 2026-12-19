// World #53 of Curio's Catalogue: "your reflection says what you're really thinking, out loud" (PREMISES #12, school).
// Mirrors are banned at school except the one in Principal Hart's office. Every locker got glued shut and I was the kid holding
// the glue (found it on the floor). My reflection says "I just wanted to give it back"; Hart: "reflections can be wrong" -- but he
// never looks at his own mirror. I tilt it while he writes my detention slip: his reflection says "I glued them myself. I just
// wanted one quiet day." The school mic was ON: every hallway heard it... applause. Engine: world.js + cast.js.
// NEW: a REAL mirror (three.js Reflector: renders the scene from the mirrored camera), reflection speech bubbles anchored at the
// mirrored head position (planar mirror: the virtual point projects exactly where the reflection shows).
import { THREE, tex, makeStage, makeChar, room, rbox, ball, cyl, at, rot, mat, textTex, decal, gesture, mixPose, autoBlink, exprAt, logoTex, seg, lerp, clamp, PAL } from './kit.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { castChar } from './cast.js';
import { makeWorld, V } from './world.js';
import { SENT, WORDS, VDUR } from './mirror_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;

export function build(gl, W, H, opt = {}) {
  const IN = makeStage(gl, W, H, { ...opt, indoor: true, fov: 40, shadowBox: 12, dof: true });
  IN.expo = 0.95; const IS = IN.scene;
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const put = (sc, m, x, y, z) => { m.position.set(x, y, z); sc.add(m); return m; };
  const logoOn = (sc, x, y, z, s = 1.15) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); sc.add(g); };
  const light = (sc, x, z = 1, c = '#fff2dc', i = 16, y = 4.6) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); sc.add(p); return p; };
  const PROPS = [];
  const prop = (m) => { PROPS.push(m); m.visible = false; IS.add(m); return m; };

  // ---------- principal's office (x=-80): desk, PA mic with a red ON light, the one mirror (cheval stand) ----------
  const OX = -80;
  room(IS, { w: 11, d: 9, window: 'left', wall: '#9fc4c0', floor: '#6b4a2f' }).group.position.x = OX; light(IS, OX, 1, '#ffe9c4', 13); light(IS, OX + 3, 3, '#dff4ff', 5);
  put(IS, rbox(3.6, 0.12, 1.3, '#6b3a24', 0.03), OX, 1.12, -1.6); put(IS, rbox(3.3, 1.06, 1.0, '#7a4a2a', 0.03), OX, 0.53, -1.6); put(IS, sign('PRINCIPAL HART', '#FFD23F', '#1d1b1f', 1.6, 0.34, 0.7), OX, 0.75, -1.08);
  for (let k = 0; k < 2; k++) { put(IS, rbox(2.6, 0.08, 0.5, '#6b4a2f', 0.02), OX + 3.1, 2.2 + k, -4.1); for (let b = 0; b < 8; b++) put(IS, rbox(0.2, 0.6 + 0.1 * (b % 3), 0.35, ['#e63946', '#3f6fb5', '#FFB547', '#2f6b4f'][(b + k) % 4], 0.02), OX + 2.0 + b * 0.28, 2.56 + k, -4.1); }
  logoOn(IS, OX - 2.4, 3.4, -4.36, 1.0); const onAir = put(IS, sign('ON AIR', '#5a1a20', '#c98a8f', 1.4, 0.45, 0.65), OX + 0.4, 3.6, -4.37);
  const onAirLit = put(IS, sign('ON AIR', '#e63946', '#ffffff', 1.4, 0.45, 0.65), OX + 0.4, 3.6, -4.36); onAirLit.visible = false;
  put(IS, sign('QUIET IS GOLDEN', '#2f6b4f', '#FFD23F', 2.2, 0.45, 0.6), OX + 3.1, 3.9, -4.37);
  const mic = new THREE.Group(); mic.add(at(cyl(0.2, 0.24, 0.1, '#1d1b1f'), 0, 0.05, 0)); mic.add(at(cyl(0.03, 0.03, 0.6, '#8a8f99', { metal: 0.7 }), 0, 0.38, 0)); mic.add(at(ball(0.13, '#2b2b33'), 0, 0.72, 0));
  const micLed = at(ball(0.05, '#e63946', { emissive: '#ff2020', ei: 0 }), 0.15, 0.12, 0.12); mic.add(micLed); mic.position.set(OX - 1.25, 1.18, -1.65); IS.add(mic);
  const slip = put(IS, rot(rbox(0.5, 0.01, 0.34, '#fff6d8', 0.004, { cast: false }), 0, 0.2, 0), OX + 0.35, 1.19, -1.35); put(IS, rot(rbox(0.6, 0.01, 0.3, '#f4f1ea', 0.004, { cast: false }), 0, -0.3, 0), OX + 1.2, 1.19, -1.7);
  const chair = new THREE.Group(); chair.add(at(rbox(0.9, 0.1, 0.9, '#3d5a80', 0.03), 0, 0.5, 0)); chair.add(at(rbox(0.9, 0.9, 0.1, '#3d5a80', 0.03), 0, 0.95, 0.42)); for (const [x, z] of [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]]) chair.add(at(cyl(0.04, 0.04, 0.5, '#2c3140'), x, 0.25, z)); chair.position.set(OX, 0, 1.3); IS.add(chair);
  // the mirror: a cheval stand whose frame + Reflector turn together (yaw = direction the glass faces)
  const MIR = new THREE.Group(); const MW = 1.1, MH = 1.9;
  const refl = new Reflector(new THREE.PlaneGeometry(MW, MH), { textureWidth: Math.round(W * 0.75), textureHeight: Math.round(W * 0.75 * MH / MW), color: 0xd9e4ea, clipBias: 0.003 });
  refl.position.y = 1.45; MIR.add(refl);
  MIR.add(at(rbox(MW + 0.2, 0.12, 0.1, '#b8862f', 0.04, { metal: 0.6, rough: 0.35 }), 0, 1.45 + MH / 2 + 0.04, -0.06)); MIR.add(at(rbox(MW + 0.2, 0.12, 0.1, '#b8862f', 0.04, { metal: 0.6, rough: 0.35 }), 0, 1.45 - MH / 2 - 0.04, -0.06));
  for (const s of [-1, 1]) { MIR.add(at(rbox(0.12, MH + 0.2, 0.1, '#b8862f', 0.04, { metal: 0.6, rough: 0.35 }), s * (MW / 2 + 0.04), 1.45, -0.06)); MIR.add(at(rbox(0.1, 0.5, 0.1, '#7a4a2a', 0.03), s * 0.45, 0.25, -0.1)); }
  MIR.add(at(rbox(MW + 0.1, MH + 0.1, 0.04, '#4a3a2a', 0.01), 0, 1.45, -0.11)); MIR.add(at(rbox(1.2, 0.08, 0.6, '#7a4a2a', 0.02), 0, 0.04, -0.1));
  MIR.position.set(OX - 2.3, 0, -0.1); IS.add(MIR);
  const YAW_HERO = Math.atan2(OX - MIR.position.x, 1.3 - MIR.position.z), YAW_HART = Math.atan2(OX - MIR.position.x, -2.6 - MIR.position.z);
  const mirrorAnchor = (c) => { c.root.updateMatrixWorld(true); MIR.updateMatrixWorld(true); const h = new THREE.Vector3(); c.head.getWorldPosition(h); h.y += 0.3 * c.root.scale.x * (c.height / 2.34);
    const p = new THREE.Vector3(); refl.getWorldPosition(p); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(refl.getWorldQuaternion(new THREE.Quaternion())); const d = h.clone().sub(p).dot(n); return h.addScaledVector(n, -2 * d); };
  const ghost = new THREE.Object3D(); IS.add(ghost); // reflection-bubble anchor
  // ---------- hallway (x=-120): lockers glued shut, NO MIRRORS sign, covered mirror, PA speaker ----------
  const HX = -120;
  room(IS, { w: 16, d: 7, wall: '#d6dce4', floor: '#8a9096' }).group.position.x = HX; light(IS, HX - 4, 1, '#fff2dc', 10); light(IS, HX + 4, 1, '#fff2dc', 10);
  for (let i = -7; i <= 7; i++) { put(IS, rbox(0.95, 2.5, 0.5, ['#2a9d8f', '#23867a'][(i + 8) % 2], 0.03), HX + i, 1.25, -3.15); put(IS, rbox(0.3, 0.04, 0.02, '#1d1b1f', 0.01, { cast: false }), HX + i, 2.2, -2.89); }
  const GLUE = []; for (let i = -7; i <= 7; i++) { const g = new THREE.Group(); g.add(at(rbox(0.12, 0.9, 0.05, '#f6f1d0', 0.03, { coat: 1, rough: 0.15, cast: false }), 0.44, 1.35, 0)); g.add(at(ball(0.07, '#f6f1d0', { coat: 1, rough: 0.15 }), 0.44, 0.88, 0.0)); g.add(at(rbox(0.5, 0.1, 0.05, '#f6f1d0', 0.03, { coat: 1, rough: 0.15, cast: false }), 0.25, 2.2, 0)); g.position.set(HX + i, 0, -2.87); GLUE.push(prop(g)); }
  const speaker = put(IS, rbox(1.0, 0.7, 0.3, '#5a5f6a', 0.06), HX - 0.4, 3.8, -3.3); put(IS, rot(cyl(0.26, 0.18, 0.12, '#1d1b1f'), Math.PI / 2, 0, 0), HX - 0.4, 3.8, -3.12);
  logoOn(IS, HX + 2.6, 3.7, -3.38, 0.9); put(IS, sign('NO MIRRORS', '#e63946', '#ffffff', 2.4, 0.6, 0.62), HX - 3.6, 3.65, -3.38);
  { const cov = new THREE.Group(); cov.add(at(rbox(1.2, 1.9, 0.12, '#b8862f', 0.04), 0, 1.5, 0)); cov.add(at(rbox(1.34, 1.7, 0.2, '#e9e4d6', 0.12), 0, 1.4, 0.06)); cov.add(at(rbox(1.4, 0.1, 0.25, '#d1cbbb', 0.05), 0, 0.6, 0.08)); cov.position.set(HX + 7.4, 0, -2.6); cov.rotation.y = -0.4; IS.add(cov); }
  // ---------- props ----------
  const glue = prop(new THREE.Group()); glue.add(at(cyl(0.09, 0.1, 0.32, '#f4f1ea'), 0, 0.16, 0)); glue.add(at(cyl(0.05, 0.08, 0.12, '#ff8a1e'), 0, 0.38, 0)); glue.add(at(decal(textTex((c, w, h) => { c.fillStyle = '#ff8a1e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `900 ${h * 0.6}px Nunito`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GLUE', w / 2, h * 0.55); }, 256, 128), 0.16, 0.08), 0, 0.17, 0.101));
  const pen = prop(rot(cyl(0.02, 0.02, 0.3, '#1d3a78'), 0, 0, 1.2));

  // ---------- cast ----------
  const hero = castChar('me'), hart = castChar('hart'), dex = castChar('dex'), mia = castChar('mia');
  const K1 = makeChar({ name: 'k1', height: 0.85, skin: PAL.skins[5], hair: '#2b1d14', style: 'blkBuzz', shirt: '#7bc043', face: 'blkWide', pants: '#26262c' });
  const K2 = makeChar({ name: 'k2', height: 0.85, skin: PAL.skins[4], hair: '#b5451d', hair2: '#d05a2a', style: 'blkLong', shirt: '#9b5de5', face: 'blkSoft', lash: true, pants: '#3a3d44' });
  const K3 = makeChar({ name: 'k3', height: 0.85, skin: PAL.skins[2], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#f2c14e', face: 'blk', pants: '#26262c', hat: 'beanie', hatColor: '#3f6fb5' });
  const ALL = [hero, hart, dex, mia, K1, K2, K3];
  const E = makeWorld({ W, H, num: 53, SENT, WORDS, VDUR, cast: ALL, props: PROPS, stages: [IN],
    hot: ['reflection', 'thinking', 'loud', 'banned', 'one', 'hart', 'glued', 'shut', 'glue', 'floor', 'believes', 'mirror', 'back', 'wrong', "can't", 'never', 'tilted', 'myself', 'quiet', 'froze', 'red', 'microphone', 'on', 'hallway', 'applause', 'strangest', 'catalogue'] });
  const { S0, S1, D, MID, WT, place, P, close, camLerp, shoot, items, say, sitOn } = E; const reset0 = () => { chair.rotation.y = 0; };
  const yawMir = (y) => { MIR.rotation.y = y; };
  const YAW_SEAT = Math.atan2(MIR.position.x - OX, MIR.position.z - 1.3);
  const seatHero = (t, e, g, face = true) => { const y = face ? YAW_SEAT : Math.PI; chair.rotation.y = y - Math.PI; sitOn(hero, OX, 1.3, y, 0.55); P(hero, t, e, g, 1, { sit: 1 }); };
  const hartDesk = (t, e, g, extra = {}) => { place(hart, OX, -2.6, 0); P(hart, t, e, g, 3, extra); };
  // over-the-shoulder at the mirror: camera behind c's head, looking at the glass (shows c's reflected face)
  const ots = (c, t, k = 0, side = 0.5) => { c.root.updateMatrixWorld(true); const h = E.headP(c); const m = new THREE.Vector3(); refl.getWorldPosition(m); const dir = m.clone().sub(h).normalize();
    const side3 = new THREE.Vector3(-dir.z, 0, dir.x); const pos = h.clone().addScaledVector(dir, -(1.0 - 0.2 * k)).addScaledVector(side3, side * 1.8).add(V(0, 0.2, 0)); E.shoot(IN, pos, m.clone().add(V(0, 0.05, 0)), t, 0.015); IN.focus(pos.distanceTo(m) * 0.95, 0.0006); };
  const rsay = (c, txt, t, t0, end, col = '#1d3a78') => { ghost.position.copy(mirrorAnchor(c)); if (t >= t0 && t < end) E.bub(ghost, txt, t, t0, { end, s: 0.6, col }); };

  // 0 + 12. hook: in front of the office mirror; my reflection says what I'm really thinking (frame 0 = the rule happening)
  const hook = (t, a, b, back) => { yawMir(YAW_HERO); seatHero(t, [[a, back ? 'nervous' : 'smile']], gesture('hold', t, a - 0.2, 9)); hartDesk(t, [[a, 'suspicious']], null);
    E.label = back ? 'YOUR REFLECTION SAYS IT' : t < WT(0, 'out', 0, 0.8) ? 'YOUR REFLECTION SAYS IT' : 'OUT LOUD';
    rsay(hero, back ? 'WHAT WOULD YOURS SAY?' : "I'M SO DEAD", t, a - 0.3, 1e9, '#e63946'); ots(hero, t, seg(t, a, b), 0.45); items(); };
  E.shot(0, IN, (t) => hook(t, 0, S1(0) + 0.3, false));
  // 1. that's why mirrors are banned at my school. all except one, in Principal Hart's office.
  E.shot(S0(1), IN, (t) => { const b1 = WT(1, 'all', 0, 0.55);
    if (t < b1) { [[K1, HX - 4.2, -1.2, 0.3, 'happy'], [K2, HX - 2.6, -0.6, -0.4, 'smile'], [K3, HX - 5.4, -0.2, 0.6, 'neutral']].forEach(([c, x, z, y, e], i) => { place(c, x, z, y); P(c, t, [[S0(1), e]], i === 1 ? gesture('point', t, S0(1) + 0.3, 2) : null, 4 + i); });
      E.label = 'NO MIRRORS AT SCHOOL'; camLerp(IN, t, S0(1), b1, V(HX - 3.0, 2.4, 5.6), V(HX - 3.6, 2.6, 4.6), V(HX - 3.6, 2.4, -2.8), V(HX - 3.6, 3.0, -3.3), 0.02); IN.focus(7, 0.0008); items(K1, K2, K3); }
    else { yawMir(YAW_HERO + 0.3); hartDesk(t, [[b1, 'neutral']], gesture('hold', t, b1, 3)); E.label = t < WT(1, 'principal', 0, 0.8) ? 'EXCEPT ONE' : "PRINCIPAL HART'S OFFICE";
      camLerp(IN, t, b1, S1(1) + 0.3, V(OX + 2.0, 2.6, 4.6), V(OX + 1.4, 2.5, 3.8), V(OX - 1.0, 1.6, -1.6), V(OX - 1.2, 1.6, -1.6), 0.02); IN.focus(5, 0.0008); items(hart); } });
  // 2. and this morning, I was sitting in front of it.
  E.shot(S0(2), IN, (t) => { yawMir(YAW_HERO); seatHero(t, [[S0(2), 'nervous']], gesture('hold', t, S0(2) - 0.2, 4), false); hartDesk(t, [[S0(2), 'suspicious']], null);
    E.label = 'THIS MORNING'; camLerp(IN, t, S0(2), S1(2) + 0.3, V(OX + 4.0, 2.7, 5.2), V(OX + 3.4, 2.6, 4.6), V(OX - 0.6, 1.4, -1.0), V(OX - 0.7, 1.4, -1.0), 0.02); IN.focus(4.6, 0.0008); items(); });
  // 3. somebody glued every locker in the school shut. and I was the kid holding the glue.
  E.shot(S0(3), IN, (t) => { const b1 = WT(3, 'and', 0, 0.55); GLUE.forEach((g) => { g.visible = true; });
    if (t < b1) { [[K1, HX - 1.0, -2.2, Math.PI * 0, 'angry'], [K2, HX + 1.0, -2.2, 0, 'shock'], [K3, HX + 3.0, -2.2, 0, 'confused']].forEach(([c, x, z, y, e], i) => { place(c, x, z, y + Math.PI); P(c, t, [[S0(3), e]], gesture(i === 0 ? 'knock' : i === 1 ? 'holdHead' : 'shrug', t, S0(3) + 0.2 * i, 2.5), 4 + i); c.root.rotation.y = Math.PI; });
      E.label = 'EVERY LOCKER: GLUED'; camLerp(IN, t, S0(3), b1, V(HX + 4.4, 2.4, 4.6), V(HX + 3.8, 2.3, 4.0), V(HX + 0.4, 1.4, -2.8), V(HX + 0.2, 1.4, -2.8), 0.02); IN.focus(5, 0.0008); items(K1, K2, K3); }
    else { place(hero, HX + 0.8, -0.8, 0.2); P(hero, t, [[b1, 'shock']], gesture('hold', t, b1, 3), 1); E.inHand(hero, glue, -0.5, 0.95, 0.45); place(hart, HX - 1.6, 0.6, 1.2); P(hart, t, [[b1, 'angry']], gesture('point', t, b1 + 0.15, 3), 3);
      E.label = 'HOLDING THE GLUE'; E.flash(t, b1, 0.45); close(IN, hero, t, b1, S1(3) + 0.3, 3.4, 2.9, 0.4, 0.1); items(hero, hart); } });
  // 4. I'd only found it on the floor (sepia flashback). but who believes the kid holding the glue?
  E.shot(S0(4), IN, (t) => { const b1 = WT(4, 'but', 0, 0.5); GLUE.forEach((g) => { g.visible = true; });
    if (t < b1) { IN.grade({ sepia: 0.5 }); const u = seg(t, S0(4), b1 - 0.2); place(hero, HX + 0.6, -0.6, 0.0); hero.pose({ t, reach: 1 - u, lean: 0.6 * (1 - u), blink: autoBlink(t, 1), ...exprAt(t, [[S0(4), 'confused']]) });
      if (u > 0.5) E.inHand(hero, glue, -0.5, 0.95, 0.45); else { glue.visible = true; glue.position.set(HX + 0.6, 0, 0.1); glue.rotation.set(0, 0, Math.PI / 2); }
      E.label = 'FOUND IT ON THE FLOOR'; camLerp(IN, t, S0(4), b1, V(HX + 2.4, 1.2, 2.6), V(HX + 2.0, 1.4, 2.2), V(HX + 0.6, 0.4, -0.2), V(HX + 0.6, 0.9, -0.4), 0.02); IN.focus(3, 0.001); items(hero); }
    else { yawMir(YAW_HERO); seatHero(t, [[b1, 'worried']], gesture('hold', t, b1 - 0.2, 4), false); E.inHand(hero, glue, -0.45, 0.62, 0.45); E.label = 'WHO BELIEVES THAT?'; close(IN, hero, t, b1, S1(4) + 0.3, 3.0, 2.5, 0.3, 0.1); items(); } });
  // 5. Principal Hart turned the mirror to my face. my reflection said "I just wanted to give it back."
  E.shot(S0(5), IN, (t) => { const b1 = WT(5, 'my', 0, 0.45);
    if (t < b1) { yawMir(lerp(YAW_HERO + 0.7, YAW_HERO, seg(t, S0(5) + 0.2, b1 - 0.1))); place(hart, OX - 2.9, -1.0, 1.3); P(hart, t, [[S0(5), 'determined']], gesture('point', t, S0(5), 1.5), 3); seatHero(t, [[S0(5), 'nervous']], null);
      E.label = 'FACE THE MIRROR'; camLerp(IN, t, S0(5), b1, V(OX + 1.0, 2.4, 3.6), V(OX + 0.6, 2.3, 3.0), V(OX - 2.0, 1.4, -0.4), V(OX - 2.0, 1.4, -0.4), 0.02); IN.focus(4.4, 0.0008); items(hart); }
    else { yawMir(YAW_HERO); place(hart, OX - 2.9, -1.0, 1.3); P(hart, t, [[b1, 'suspicious']], null, 3); seatHero(t, [[b1, 'worried']], null); rsay(hero, 'I JUST WANTED TO GIVE IT BACK', t, WT(5, 'i', 0, 0.6), 1e9);
      E.label = 'MY REFLECTION'; ots(hero, t, seg(t, b1, S1(5)), -0.45); items(); } });
  // 6. "reflections can be wrong," he said. they can't. so why did he never look at his own mirror?
  E.shot(S0(6), IN, (t) => { const b1 = WT(6, 'they', 0, 0.4), b2 = WT(6, 'so', 0, 0.6); yawMir(YAW_HERO);
    hartDesk(t, [[S0(6), 'smug'], [b2, 'nervous']], t < b2 ? gesture('shakeNo', t, S0(6) + 0.1, 1.2) : null, { look: t > b2 ? 0.7 * seg(t, b2, b2 + 0.4) : 0 }); say(hart, 'REFLECTIONS CAN BE WRONG', t, S0(6), b1 + 0.2);
    E.label = t < b1 ? null : t < b2 ? "THEY CAN'T" : 'NEVER LOOKS AT IT'; close(IN, hart, t, S0(6), S1(6) + 0.3, 3.6, 3.0, -0.25, 0.1); items(hart); });
  // 7. when he bent down to write my detention slip, I tilted it. just a little.
  E.shot(S0(7), IN, (t) => { const b1 = WT(7, 'i', 1, 0.6); const k = seg(t, b1, b1 + 0.6); yawMir(lerp(YAW_HERO, YAW_HART, k));
    hartDesk(t, [[S0(7), 'neutral']], null, { lean: 0.45, nod: 0.5 }); E.inHand(hart, pen, -0.55, 0.9, 0.55, 0.3); place(hero, OX - 1.6, 0.6, -2.3); P(hero, t, [[S0(7), 'suspicious'], [b1, 'smug']], gesture('point', t, b1 - 0.1, 1.0), 1);
    E.label = t < b1 ? 'DETENTION SLIP' : 'TILT'; camLerp(IN, t, S0(7), S1(7) + 0.3, V(OX + 2.6, 2.6, 3.4), V(OX + 2.2, 2.5, 3.0), V(OX - 0.9, 1.4, -1.6), V(OX - 1.0, 1.4, -1.6), 0.02); IN.focus(4.2, 0.0008); items(hart, hero); });
  // 8. his reflection cleared its throat. "I glued them myself. I just wanted one quiet day."
  E.shot(S0(8), IN, (t) => { const b1 = WT(8, 'i', 0, 0.35), b2 = WT(8, 'i', 1, 0.7); yawMir(YAW_HART);
    hartDesk(t, [[S0(8), 'neutral'], [b1 + 0.3, 'shock']], null, { lean: 0.45 * (1 - seg(t, b1, b1 + 0.4)), nod: 0.5 * (1 - seg(t, b1, b1 + 0.4)) });
    rsay(hart, t < b1 ? 'AHEM.' : t < b2 ? 'I GLUED THEM MYSELF' : 'I JUST WANTED ONE QUIET DAY', t, t < b1 ? S0(8) : t < b2 ? b1 : b2, 1e9, '#e63946');
    E.label = 'HIS REFLECTION'; ots(hart, t, seg(t, S0(8), S1(8)), 0.5); items(); });
  // 9. he froze. I froze. then I saw the little red light on his desk. the school microphone was on.
  E.shot(S0(9), IN, (t) => { const a1 = WT(9, 'i', 0, 0.2), b1 = WT(9, 'then', 0, 0.35), b2 = WT(9, 'the', 1, 0.7); yawMir(YAW_HART);
    const lit = t > b1; micLed.material.emissiveIntensity = lit ? 2.5 + 1.5 * Math.sin(t * 12) : 0; onAirLit.visible = t > b2;
    if (t < a1) { hartDesk(t, [[S0(9), 'terrified']], null); E.label = 'HE FROZE'; close(IN, hart, t, S0(9), a1, 3.0, 2.8, 0.2, 0.1); items(hart); }
    else if (t < b1) { place(hero, OX - 1.6, 0.6, -2.3); P(hero, t, [[a1, 'terrified']], null, 1); E.label = 'I FROZE'; close(IN, hero, t, a1, b1, 2.9, 2.6, -0.3, 0.1); items(hero); }
    else if (t < b2) { E.label = 'A LITTLE RED LIGHT'; camLerp(IN, t, b1, b2, V(OX - 1.0, 1.75, -0.6), V(OX - 1.1, 1.6, -0.9), V(OX - 1.25, 1.4, -1.6), V(OX - 1.25, 1.35, -1.6), 0.01); IN.focus(0.9, 0.002); items(); }
    else { hartDesk(t, [[b2, 'terrified']], gesture('holdHead', t, b2, 2)); E.label = 'THE MIC WAS ON'; E.flash(t, b2, 0.5); camLerp(IN, t, b2, S1(9) + 0.3, V(OX + 0.4, 2.0, 2.6), V(OX + 0.4, 2.2, 2.0), V(OX + 0.3, 2.4, -3.0), V(OX + 0.4, 3.0, -4.2), 0.02); IN.focus(5, 0.0008); items(hart); } });
  // 10. every hallway heard it. and from every classroom... applause.
  E.shot(S0(10), IN, (t) => { const b1 = WT(10, 'and', 0, 0.45); GLUE.forEach((g) => { g.visible = true; });
    [[K1, HX - 2.4, -0.8, 0.2], [K2, HX - 0.6, -0.4, -0.1], [dex, HX + 1.2, -0.7, -0.3], [mia, HX + 2.8, -0.2, -0.5], [K3, HX - 4.0, 0.0, 0.4]].forEach(([c, x, z, y], i) => { place(c, x, z, y); P(c, t, [[S0(10), 'shock'], [b1, i === 2 ? 'laugh' : 'joy']], t < b1 ? gesture('pointUp', t, S0(10) + 0.1 * i, 2) : gesture(i % 2 ? 'clap' : 'cheer', t, b1 + 0.08 * i, 3), 4 + i); });
    E.label = t < b1 ? 'EVERY HALLWAY HEARD IT' : 'APPLAUSE'; if (t < b1) camLerp(IN, t, S0(10), b1, V(HX, 1.0, 4.0), V(HX, 1.1, 3.4), V(HX - 0.4, 3.6, -3.0), V(HX - 0.4, 3.4, -3.0), 0.02); else camLerp(IN, t, b1, S1(10) + 0.3, V(HX + 0.2, 2.0, 5.4), V(HX + 0.2, 2.1, 4.4), V(HX + 0.2, 1.5, -1.0), V(HX + 0.2, 1.6, -1.0), 0.03);
    IN.focus(5, 0.0008); items(K1, K2, dex, mia, K3); });
  // 11. but that wasn't the strangest world in the catalogue (my reflection grins)
  E.shot(S0(11), IN, (t) => { yawMir(YAW_HERO); seatHero(t, [[S0(11), 'suspicious'], [MID(11, 0.6), 'smug']], null); rsay(hero, 'NOT THE STRANGEST', t, MID(11, 0.3), 1e9, '#1d3a78');
    E.label = 'NOT THE STRANGEST WORLD'; ots(hero, t, seg(t, S0(11), S1(11)), 0.45); items(); });
  E.shot(S0(12), IN, (t) => hook(t, S0(12), DURATION, true));

  return E.finish({ reset: () => { IN.grade({ sepia: 0 }); micLed.material.emissiveIntensity = 0; onAirLit.visible = false; } });
}
