// Curio's Catalogue LOCATION LIBRARY (studio step 3c, 2026-12-18). WORKSPACE.md rollout: "6 reusable locations, every Short is
// assembled from cast + location + animation clips + camera rig". Worlds #45-54 rebuilt the same rooms by copy-paste (living room,
// principal's office, locker hallway, bedroom, gym stage, Grandpa Lou's stoop). They live here once, each with its anchor points
// (where people stand/sit, where the camera can go) and a per-world colour option so every world still gets its own grade/look
// (STORY_WORLD.md: "each world gets its own colour grade + location").
// usage:
//   import { kitUtil, livingRoom, office, hallway, bedroom, gymStage, louStoop } from './locations.js';
//   const U = kitUtil(IS);                       // sign / put / logoOn / light / xtree / present helpers bound to a scene
//   const LR = livingRoom(IS, U, { x: 0, wall: '#c9d6e6', christmas: true });   // LR.spots.couch, LR.fire, LR.tree ...
// Every location keeps the logo on a wall (channel rule: logo inside every animation).
import { THREE, tex, room, rbox, ball, cyl, at, rot, textTex, decal, logoTex } from './kit.js';

export function kitUtil(sc) {
  const U = {};
  U.sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  U.put = (m, x, y, z, s2 = sc) => { m.position.set(x, y, z); s2.add(m); return m; };
  U.logoOn = (x, y, z, s = 1.15, ry = 0, s2 = sc) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; s2.add(g); return g; };
  U.LIGHTS = [];
  U.light = (x, z = 1, c = '#fff2dc', i = 16, y = 4.6, s2 = sc) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, y, z); p.userData.i0 = i; s2.add(p); U.LIGHTS.push(p); return p; };
  U.dim = (k) => U.LIGHTS.forEach((l) => { l.intensity = l.userData.i0 * k; });
  const ORN = ['#e63946', '#FFB547', '#4FD6E8'];
  U.xtree = (x, z, s = 1, s2 = sc) => { const g = new THREE.Group(); g.add(at(cyl(0.12, 0.14, 0.5, '#6b4a2f'), 0, 0.25, 0)); [[1.1, 1.3, 0.9], [0.85, 1.1, 1.75], [0.55, 0.9, 2.45]].forEach(([r, h, y]) => g.add(at(cyl(0.05, r, h, '#2f7d38', { rough: 0.8 }), 0, y, 0)));
    for (let k = 0; k < 14; k++) { const a = k * 2.4, y = 0.75 + (k % 7) * 0.3, r = 1.0 - (y - 0.6) * 0.33; g.add(at(ball(0.08, ORN[k % 3], { emissive: ORN[k % 3], ei: 0.6 }), Math.cos(a) * r, y, Math.sin(a) * r)); }
    g.add(at(ball(0.16, '#FFD23F', { emissive: '#FFD23F', ei: 1.2 }), 0, 3.0, 0)); g.scale.setScalar(s); g.position.set(x, 0, z); s2.add(g); return g; };
  const COLS = [['#e63946', '#FFD23F'], ['#2f7d38', '#f4f1ea'], ['#3f6fb5', '#FFB547'], ['#9b5de5', '#f4f1ea'], ['#FFB547', '#e63946'], ['#2a9d8f', '#FFD23F']];
  U.present = (k, s = 1) => { const [c1, c2] = COLS[k % COLS.length], g = new THREE.Group(); g.add(at(rbox(0.6, 0.5, 0.6, c1, 0.04), 0, 0.25, 0));
    const lid = new THREE.Group(); lid.add(at(rbox(0.66, 0.12, 0.66, c1, 0.04), 0, 0, 0)); lid.add(at(rbox(0.68, 0.13, 0.12, c2, 0.02), 0, 0, 0)); lid.add(at(rbox(0.12, 0.13, 0.68, c2, 0.02), 0, 0, 0));
    lid.add(at(ball(0.1, c2), -0.08, 0.12, 0)); lid.add(at(ball(0.1, c2), 0.08, 0.12, 0)); lid.position.y = 0.53; g.add(lid); g.add(at(rbox(0.62, 0.5, 0.12, c2, 0.02), 0, 0.25, 0)); g.add(at(rbox(0.12, 0.5, 0.62, c2, 0.02), 0, 0.25, 0));
    g.userData.lid = lid; g.scale.setScalar(s); return g; };
  U.chair = (col = '#3d5a80') => { const c = new THREE.Group(); c.add(at(rbox(0.9, 0.1, 0.9, col, 0.03), 0, 0.5, 0)); c.add(at(rbox(0.9, 0.9, 0.1, col, 0.03), 0, 0.95, 0.42)); for (const [x, z] of [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]]) c.add(at(cyl(0.04, 0.04, 0.5, '#2c3140'), x, 0.25, z)); return c; };
  return U;
}

// living room (14 x 10, back window): fireplace left, couch, armchair, optional Christmas tree + stockings + lights
export function livingRoom(sc, U, o = {}) {
  const X = o.x ?? 0; room(sc, { w: 14, d: 10, window: 'back', winX: 3.4, wall: o.wall ?? '#d9c8a8', floor: o.floor ?? '#8a5a33', night: o.night }).group.position.x = X;
  U.light(X, 1, '#ffe0b8', 13); const fire = U.light(X - 4.4, -3.4, '#ff9a3c', 6, 1.0);
  U.put(rbox(2.6, 2.2, 0.8, '#a8553a', 0.04, { map: tex('brick', 3, 3), bump: 2, rough: 0.85, coat: 0 }), X - 4.4, 1.1, -4.55); U.put(rbox(1.3, 1.0, 0.3, '#1d1b1f', 0.04), X - 4.4, 0.6, -4.15); U.put(rbox(0.9, 0.35, 0.2, '#ff8c2a', 0.05, { emissive: '#ff6a00', ei: 1.4 }), X - 4.4, 0.3, -4.05);
  U.put(rbox(3.0, 0.16, 0.9, '#6b4a2f', 0.03), X - 4.4, 2.25, -4.5);
  const arm = new THREE.Group(); arm.add(at(rbox(1.5, 0.5, 1.4, o.chair ?? '#7a2f3a', 0.15), 0, 0.45, 0)); arm.add(at(rbox(1.5, 1.4, 0.35, o.chair ?? '#7a2f3a', 0.15), 0, 1.15, -0.55)); for (const s of [-1, 1]) arm.add(at(rbox(0.3, 0.8, 1.4, o.chair ?? '#7a2f3a', 0.12), s * 0.75, 0.75, 0)); arm.position.set(X - 1.6, 0, -2.4); arm.rotation.y = 0.35; sc.add(arm);
  const couch = new THREE.Group(); couch.add(at(rbox(3.6, 0.5, 1.3, o.couch ?? '#3f6b8a', 0.15), 0, 0.45, 0)); couch.add(at(rbox(3.6, 1.1, 0.35, o.couch ?? '#3f6b8a', 0.15), 0, 1.0, -0.5)); for (const s of [-1, 1]) couch.add(at(rbox(0.35, 0.8, 1.3, o.couch ?? '#3f6b8a', 0.12), s * 1.8, 0.7, 0)); couch.position.set(X + 2.2, 0, 1.6); couch.rotation.y = Math.PI; sc.add(couch);
  U.logoOn(X + 5.6, 2.9, -4.86, 0.8);
  let tree = null;
  if (o.christmas) { tree = U.xtree(X + 5.0, -3.4, 1.0); for (const [x, c] of [[-5.3, '#d62828'], [-4.4, '#2f7d38'], [-3.5, '#FFB547']]) { U.put(rbox(0.42, 0.6, 0.16, c, 0.06), X + x, 1.85, -4.0); U.put(rbox(0.46, 0.14, 0.18, '#f4f1ea', 0.04), X + x, 2.12, -4.0); }
    for (let k = 0; k < 11; k++) U.put(ball(0.08, ['#e63946', '#FFB547', '#4FD6E8'][k % 3], { emissive: ['#e63946', '#FFB547', '#4FD6E8'][k % 3], ei: 0.8 }), X - 6 + k * 1.2, 4.6 + 0.12 * Math.sin(k * 1.7), -4.8); }
  if (o.banner) U.put(U.sign(o.banner, '#a3202a', '#FFD23F', 3.0, 0.55, 0.6), X + 0.2, 4.1, -4.88);
  return { x: X, fire, tree, couch, armchair: arm, spots: { couch: [X + 2.2, 1.6, Math.PI], armchair: [X - 1.6, -2.4, 0.35], rug: [X + 1.0, 0.6], fireplace: [X - 4.4, -3.0] },
    cams: { wide: [[X + 1.2, 2.4, 6.0], [X + 0.6, 1.2, -2.0]] } };
}

// principal's office (11 x 9): desk at z=-1.6, PA mic with a red ON light, ON AIR sign, bookshelf, visitor chair
export function office(sc, U, o = {}) {
  const X = o.x ?? -80; room(sc, { w: 11, d: 9, window: 'left', wall: o.wall ?? '#b9c6d6', floor: o.floor ?? '#6b4a2f' }).group.position.x = X; U.light(X, 1, '#ffe9c4', 13);
  U.put(rbox(3.6, 0.12, 1.3, '#6b3a24', 0.03), X, 1.12, -1.6); U.put(rbox(3.3, 1.06, 1.0, '#7a4a2a', 0.03), X, 0.53, -1.6); U.put(U.sign(o.name ?? 'PRINCIPAL HART', '#FFD23F', '#1d1b1f', 1.6, 0.34, 0.7), X, 0.75, -1.08);
  for (let k = 0; k < 2; k++) { U.put(rbox(2.6, 0.08, 0.5, '#6b4a2f', 0.02), X + 3.1, 2.2 + k, -4.1); for (let b = 0; b < 8; b++) U.put(rbox(0.2, 0.6 + 0.1 * (b % 3), 0.35, ['#e63946', '#3f6fb5', '#FFB547', '#2f6b4f'][(b + k) % 4], 0.02), X + 2.0 + b * 0.28, 2.56 + k, -4.1); }
  U.logoOn(X - 2.4, 3.4, -4.36, 1.0); const onAir = U.put(U.sign('ON AIR', '#e63946', '#ffffff', 1.4, 0.45, 0.65), X + 0.4, 3.6, -4.36); onAir.visible = !!o.onAir;
  const mic = new THREE.Group(); mic.add(at(cyl(0.2, 0.24, 0.1, '#1d1b1f'), 0, 0.05, 0)); mic.add(at(cyl(0.03, 0.03, 0.6, '#8a8f99', { metal: 0.7 }), 0, 0.38, 0)); mic.add(at(ball(0.13, '#2b2b33'), 0, 0.72, 0));
  const led = at(ball(0.05, '#e63946', { emissive: '#ff2020', ei: 0 }), 0.15, 0.12, 0.12); mic.add(led); mic.position.set(X - 1.25, 1.18, -1.65); sc.add(mic);
  const chair = U.chair(); chair.position.set(X, 0, 1.3); sc.add(chair);
  return { x: X, mic, led, onAir, chair, spots: { principal: [X, -2.6, 0], visitor: [X, 1.3, Math.PI] }, cams: { wide: [[X + 1.6, 2.6, 4.2], [X - 1.0, 1.4, -1.0]] } };
}

// locker hallway (16 x 7): 15 lockers on the back wall (fronts at z=-2.9 = a wall for shadows/glue), PA speaker, banner
export function hallway(sc, U, o = {}) {
  const X = o.x ?? -120, A = o.lockers ?? ['#5b8fd6', '#4a7cc0']; room(sc, { w: 16, d: 7, wall: o.wall ?? '#d8d2c2', floor: o.floor ?? '#8a9096' }).group.position.x = X; U.light(X - 4, 1, '#fff2dc', 10); U.light(X + 4, 1, '#fff2dc', 10);
  for (let i = -7; i <= 7; i++) { U.put(rbox(0.95, 2.5, 0.5, A[(i + 8) % 2], 0.03), X + i, 1.25, -3.15); U.put(rbox(0.3, 0.04, 0.02, '#1d1b1f', 0.01, { cast: false }), X + i, 2.2, -2.89); }
  U.logoOn(X + 2.1, 3.7, -3.38, 0.9); const speaker = U.put(rbox(1.0, 0.7, 0.3, '#5a5f6a', 0.06), X - 0.4, 3.8, -3.3); U.put(rot(cyl(0.26, 0.18, 0.12, '#1d1b1f'), Math.PI / 2, 0, 0), X - 0.4, 3.8, -3.12);
  if (o.banner) U.put(U.sign(o.banner, '#2a6fb5', '#ffffff', 3.2, 0.6, 0.6), X - 3.6, 3.65, -3.36);
  return { x: X, speaker, lockerZ: -2.9, spots: { row: (i) => [X + i, -1.6] }, cams: { wide: [[X, 2.2, 5.0], [X, 1.4, -2.8]] } };
}

// kid bedroom (11 x 9, back window): bed under the window, logo + name sign; night = blue light
export function bedroom(sc, U, o = {}) {
  const X = o.x ?? 40, night = !!o.night; room(sc, { w: 11, d: 9, window: 'back', winX: 1.8, wall: o.wall ?? (night ? '#4a5a8a' : '#cfe0ec'), floor: '#8a5a33', night }).group.position.x = X;
  const L = U.light(X, 1, night ? '#8fb0ff' : '#fff2dc', night ? 5 : 14);
  U.put(rbox(2.2, 0.5, 3.2, '#7a4a2a', 0.05), X - 1.8, 0.25, -2.6); U.put(rbox(2.05, 0.3, 3.05, '#f4f1ea', 0.1), X - 1.8, 0.65, -2.6); U.put(rbox(2.1, 0.12, 2.0, o.blanket ?? '#2f6fb5', 0.05), X - 1.8, 0.85, -2.0);
  U.put(rbox(1.3, 0.28, 0.7, '#ffffff', 0.12), X - 1.8, 0.92, -3.75); U.put(rbox(2.2, 1.4, 0.15, '#5a3a22', 0.04), X - 1.8, 0.9, -4.25);
  U.logoOn(X + 3.6, 2.9, -4.38, 0.8); if (o.banner) U.put(U.sign(o.banner, '#0E1630', '#FFB547', 1.8, 0.45, 0.6), X + 3.6, 3.9, -4.38);
  return { x: X, light: L, spots: { bed: [X - 1.8, -2.6], floor: [X + 1.0, -0.5] }, cams: { wide: [[X + 1.0, 2.2, 4.2], [X - 0.6, 1.0, -2.4]] } };
}

// gym stage (16 x 12, 6.5 high): wooden stage, banner, snowflakes, coloured lights, a spotlight (off until used)
export function gymStage(sc, U, o = {}) {
  const X = o.x ?? 80; room(sc, { w: 16, d: 12, wall: o.wall ?? '#e7e2d6', floor: '#8a5a33', h: 6.5 }).group.position.x = X;
  U.light(X, 2, '#b9c8ff', 6, 5.5); U.light(X - 4, 2, '#ff7ad9', 5, 5.0); U.light(X + 4, 2, '#7ad9ff', 5, 5.0);
  U.put(rbox(10, 1.0, 4, '#8a5a33', 0.04, { map: tex('wood', 4, 2) }), X, 0.5, -3.9); U.put(U.sign(o.banner ?? 'WINTER DANCE', '#1d3a78', '#ffffff', 5.0, 0.8, 0.6), X, 5.5, -5.86); U.logoOn(X + 5.6, 5.4, -5.86, 0.9);
  for (let k = 0; k < 12; k++) U.put(rot(rbox(0.36, 0.05, 0.36, '#f4f8fb', 0.02, { emissive: '#ffffff', ei: 0.6, cast: false }), 0, 0, 0.785), X - 7 + k * 1.3, 4.6 + 0.4 * Math.sin(k * 1.9), -5.86);
  const spot = new THREE.SpotLight('#fff4d6', 0, 26, 0.3, 0.45, 1.0); spot.position.set(X, 5.5, 6); spot.castShadow = false; sc.add(spot); sc.add(spot.target);
  return { x: X, spot, stageY: 1.0, spots: { stage: [X, -3.4], crowd: (i) => [X - 3 + i * 2, 3.4] }, cams: { wide: [[X, 2.6, 9.5], [X, 1.8, -2.5]] } };
}

// Grandpa Lou's house front (outdoor, z=GZ): brick wall, green door, 4 icy steps, LOU sign, two windows that can light up
export function louStoop(sc, U, o = {}) {
  const GZ = o.z ?? 66, X = o.x ?? 2;
  U.put(rbox(12, 6, 1.2, '#a9675a', 0.05, { map: tex('brick', 8, 10), bump: 2, rough: 0.8, coat: 0 }), X, 3, GZ - 0.6); U.put(rbox(13, 0.4, 2, '#6b3a34', 0.06), X, 6.2, GZ - 0.6);
  U.put(rbox(1.5, 2.6, 0.2, '#2f6b4f', 0.04), X, 2.5, GZ + 0.05); U.put(rbox(1.8, 0.2, 1.4, '#e8eef6', 0.04), X, 1.25, GZ + 0.6);
  for (let k = 0; k < 4; k++) U.put(rbox(2.4, 0.3, 0.55, '#c9ccd4', 0.04, { map: tex('speckle', 2, 1) }), X, 0.15 + 0.3 * k, GZ + 2.9 - 0.55 * k);
  U.put(U.sign('LOU', '#f4f1ea', '#1d1b1f', 0.9, 0.35, 0.65), X + 1.4, 2.6, GZ + 0.02); U.logoOn(X + 4.4, 4.6, GZ + 0.02, 0.9);
  const win = []; for (const dx of [-3.6, 3.6]) { U.put(rbox(1.8, 1.6, 0.14, '#f4f1ea', 0.02), X + dx, 2.6, GZ + 0.04); win.push(U.put(rbox(1.5, 1.3, 0.1, '#22283a', 0.02, { emissive: '#ffb547', ei: 0 }), X + dx, 2.6, GZ + 0.1)); }
  const lit = (k) => win.forEach((w) => { w.material.emissiveIntensity = 0.9 * k; });
  return { z: GZ, x: X, lit, stepY: (k) => 0.3 * (k + 1), stepZ: (k) => GZ + 2.9 - 0.55 * k, spots: { door: [X, GZ + 0.9, 0, 1.2], yard: [X, GZ + 5.2] }, cams: { wide: [[X, 2.2, GZ + 12], [X, 2.6, GZ]] } };
}
