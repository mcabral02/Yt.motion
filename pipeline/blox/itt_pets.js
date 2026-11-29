// In This Town ep.15 "the one sentence": every pet can talk, but only once in its whole life. Complete one-part story (Roblox style kit v7).
import { THREE, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './pets_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// blocky four-legged pet (cat or dog). Faces +z. set(t, o) animates it; o.talk opens the mouth, o.smile squints the eyes.
function makePet(o = {}) {
  const C = o.color ?? '#e8913a', C2 = o.stripe ?? '#c86f24', CR = o.cream ?? '#fff1dc', s = o.scale ?? 1, dog = !!o.dog;
  const g = new THREE.Group(), b = new THREE.Group(); b.scale.setScalar(s); g.add(b);
  const body = at(rbox(0.5, 0.42, dog ? 1.1 : 0.95, C, 0.14), 0, 0.42, 0); b.add(body); b.add(at(rbox(0.36, 0.06, 0.6, C2, 0.02), 0, 0.64, -0.05));
  const head = new THREE.Group(); head.position.set(0, 0.66, dog ? 0.62 : 0.55); b.add(head);
  head.add(rbox(0.5, 0.42, 0.42, C, 0.12)); head.add(at(rbox(dog ? 0.32 : 0.3, 0.18, dog ? 0.22 : 0.1, CR, 0.05), 0, -0.08, dog ? 0.25 : 0.2));
  const eyes = [];
  for (const k of [-1, 1]) {
    if (dog) head.add(rot(at(rbox(0.12, 0.3, 0.1, C2, 0.04), k * 0.27, 0.0, -0.02), 0, 0, k * 0.25)); else head.add(rot(at(rbox(0.14, 0.18, 0.08, C, 0.03), k * 0.17, 0.27, -0.02), 0, 0, k * -0.3));
    const e = new THREE.Group(); e.position.set(k * 0.12, 0.06, 0.215); e.add(rbox(0.1, 0.13, 0.03, '#141317', 0.03)); e.add(at(rbox(0.035, 0.04, 0.02, '#ffffff', 0.01), -0.025, 0.035, 0.017)); head.add(e); eyes.push(e);
  }
  head.add(at(rbox(0.07, 0.05, 0.03, dog ? '#141317' : '#ff8fa3', 0.02), 0, -0.03, dog ? 0.37 : 0.26));
  const mouth = at(rbox(0.16, 0.08, 0.02, '#3a0f18', 0.02), 0, -0.13, dog ? 0.37 : 0.255); head.add(mouth);
  const legs = []; for (const [x, z] of [[-0.16, 0.32], [0.16, 0.32], [-0.16, -0.32], [0.16, -0.32]]) { const l = at(rbox(0.13, 0.3, 0.13, C, 0.05), x, 0.15, z); b.add(l); legs.push(l); }
  const tail = new THREE.Group(); tail.position.set(0, 0.55, -0.48); tail.add(at(rbox(0.09, 0.09, 0.55, C2, 0.04), 0, 0.1, -0.25)); b.add(tail);
  function set(t, p = {}) {
    const cr = p.crouch ?? 0, sit = p.sit ?? 0; body.position.y = 0.42 - 0.12 * cr; body.rotation.x = -0.45 * sit; head.position.y = 0.66 - 0.16 * cr + 0.12 * sit; head.rotation.set(p.nod ?? 0, p.look ?? 0, p.tilt ?? 0);
    const w = p.walk ?? 0; legs.forEach((l, i) => { l.rotation.x = w * 0.5 * Math.sin(t * 9 + (i % 2 ? 0 : Math.PI) + (i > 1 ? Math.PI : 0)); });
    if (sit) { legs[2].rotation.x = legs[3].rotation.x = -1.2 * sit; legs[2].position.y = legs[3].position.y = 0.15 + 0.05 * sit; }
    if (p.scratch) legs[0].rotation.x = -1.4 + 0.5 * Math.sin(t * 18);
    tail.rotation.set(0.4 + 0.15 * Math.sin(t * 2.2), 0.5 * Math.sin(t * (p.wag ? 14 : 2)), 0);
    const talk = p.talk ?? 0; mouth.scale.y = 1 + talk * 1.4 * (0.5 + 0.5 * Math.abs(Math.sin(t * 15))); mouth.position.y = -0.13 - 0.03 * talk;
    const sm = p.smile ?? 0, bl = p.blink ?? 0; eyes.forEach((e) => { e.scale.y = Math.max(0.12, 1 - 0.85 * Math.max(sm, bl)); e.scale.x = 1 + 0.25 * sm + 0.3 * (p.wide ?? 0); e.scale.y *= 1 + 0.4 * (p.wide ?? 0); });
  }
  set(0); return { root: g, head, set, scale: s };
}
function makeParrot() {
  const g = new THREE.Group();
  g.add(at(rbox(0.3, 0.42, 0.3, '#2fa84f', 0.1), 0, 0.3, 0)); const head = new THREE.Group(); head.position.set(0, 0.62, 0.02); g.add(head);
  head.add(rbox(0.28, 0.26, 0.28, '#2fa84f', 0.09)); const beak = at(rbox(0.1, 0.1, 0.14, '#f2c14e', 0.03), 0, -0.02, 0.18); head.add(beak); const low = at(rbox(0.08, 0.05, 0.1, '#d9a63a', 0.02), 0, -0.08, 0.16); head.add(low);
  for (const k of [-1, 1]) { head.add(at(rbox(0.07, 0.08, 0.02, '#141317', 0.02), k * 0.08, 0.04, 0.145)); g.add(rot(at(rbox(0.06, 0.32, 0.22, '#e63946', 0.04), k * 0.17, 0.3, -0.02), 0, 0, k * 0.15)); }
  g.add(rot(at(rbox(0.12, 0.05, 0.4, '#3a86ff', 0.02), 0, 0.12, -0.25), -0.6, 0, 0));
  return { root: g, set(t, p = {}) { const talk = p.talk ?? 0; low.position.y = -0.08 - 0.05 * talk * Math.abs(Math.sin(t * 15)); head.rotation.set(0, (p.look ?? 0) + 0.2 * Math.sin(t * 1.3), 0.1 * Math.sin(t * 2));  } };
}

export function build(gl, W, H, opt = {}) {
  const ind = makeStage(gl, W, H, { ...opt, indoor: true, fov: 40, shadowBox: 12, dof: true });
  const R = ind.renderer;
  const nite = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, night: true, fov: 40, shadowBox: 12, dof: true });
  const day = makeStage(gl, W, H, { ...opt, renderer: R, fov: 40, shadowBox: 24 });
  const town = buildTown(day.scene, { clear: [-20, 20] });
  const light = (sc, x, c = '#fff2dc', i = 16) => { const p = new THREE.PointLight(c, i, 30, 1.4); p.position.set(x, 4.6, 1); sc.add(p); return p; };
  // bedroom (same set in day + night), x = 0
  const bedroom = (sc, night) => {
    room(sc, { w: 12, d: 10, window: 'back', winX: -2.6, wall: night ? '#9aa6c8' : '#cfe0d8', floor: '#a7713f', night });
    const bed = new THREE.Group(); bed.position.set(1.6, 0, -1.6); sc.add(bed);
    bed.add(at(rbox(2.7, 0.5, 5.4, '#e9e6df', 0.1), 0, 0.45, 0)); bed.add(at(rbox(2.9, 2.0, 0.3, '#e9e6df', 0.12), 0, 1.0, -2.75)); bed.add(at(rbox(2.5, 0.35, 5.1, '#f2f2f2', 0.15), 0, 0.85, 0));
    bed.add(at(rbox(1.6, 0.3, 0.8, '#f7f7fb', 0.15), 0, 1.15, -2.1)); bed.add(at(rbox(2.62, 0.22, 3.2, '#2f6f8f', 0.1), 0, 1.06, 0.9));
    const p = decal(logoTex({ fill: '#0E1630', bg: null, word: true }), 1.3, 1.3); p.position.set(3.6, 3.0, -4.88); sc.add(p);
    sc.add(at(rbox(1.0, 1.0, 1.0, '#8a5a33', 0.05), -0.6, 0.5, -3.6)); sc.add(at(cyl(0.18, 0.25, 0.5, '#f2c14e', { emissive: night ? '#ffcf80' : '#000000', ei: night ? 1.2 : 0 }), -0.6, 1.25, -3.6));
    if (night) { const l = new THREE.PointLight('#ffcf80', 3, 6, 1.5); l.position.set(-0.6, 1.8, -3.4); sc.add(l); }
  };
  bedroom(ind.scene, false); light(ind.scene, 0); bedroom(nite.scene, true);
  // kitchen at night, x = 40: counter, stove, cabinets, flames, extinguisher spray
  const NS = nite.scene; const kit = room(NS, { w: 12, d: 10, wall: '#c8b9a6', floor: '#6a6f7a' }); kit.group.position.x = 40;
  NS.add(at(rbox(8, 1.5, 1.4, '#e9e6df', 0.05), 40, 0.75, -4.2)); NS.add(at(rbox(8.1, 0.12, 1.5, '#3a3d44', 0.03), 40, 1.56, -4.2)); NS.add(at(rbox(8, 1.4, 0.8, '#e9e6df', 0.05), 40, 3.6, -4.5));
  NS.add(at(rbox(1.8, 1.55, 1.5, '#c9ccd4', 0.06, { metal: 0.5, rough: 0.3 }), 41.6, 0.78, -4.15)); NS.add(at(rbox(1.6, 0.8, 0.05, '#23262f', 0.03), 41.6, 0.7, -3.38));
  const pan = at(cyl(0.45, 0.4, 0.18, '#2a2a2e', { metal: 0.6 }), 41.3, 1.68, -4.1); NS.add(pan);
  const fireL = new THREE.PointLight('#ff7a2a', 0, 14, 1.3); fireL.position.set(41.6, 2.6, -3.2); NS.add(fireL);
  const flames = new THREE.Group(); flames.position.set(41.5, 1.6, -4.4); NS.add(flames);
  const FL = []; for (let i = 0; i < 14; i++) { const m = rbox(0.3, 0.6, 0.3, i % 3 ? '#ff8a1f' : '#ffd23a', 0.1, { emissive: i % 3 ? '#ff5a10' : '#ffc020', ei: 2.4, cast: false }); m.userData.k = i; flames.add(m); FL.push(m); }
  const setFire = (t, amt) => { fireL.intensity = 40 * amt * (0.8 + 0.2 * Math.sin(t * 23)); flames.visible = amt > 0.02; FL.forEach((m, i) => { const ph = (t * 1.6 + i * 0.37) % 1, a = i * 2.4; m.position.set(Math.cos(a) * 0.5 * (i % 4) / 3, ph * 2.6 * amt + (i > 9 ? 0.6 : 0), Math.sin(a) * 0.3 - (i > 9 ? 0.2 : 0)); const sc = (1 - ph) * amt * (0.7 + 0.4 * Math.sin(t * 9 + i)); m.scale.set(sc, sc * 1.3, sc); }); };
  const ext = new THREE.Group(); ext.add(at(cyl(0.16, 0.16, 0.7, '#d81e2c', { coat: 1 }), 0, 0, 0)); ext.add(at(rbox(0.12, 0.12, 0.3, '#23262f', 0.03), 0, 0.42, 0.1)); NS.add(ext);
  const spray = new THREE.Group(); NS.add(spray); const SP = []; for (let i = 0; i < 26; i++) { const m = rbox(0.18, 0.18, 0.18, '#ffffff', 0.08, { emissive: '#ffffff', ei: 0.6, cast: false }); spray.add(m); SP.push(m); }
  const setSpray = (t, from, to, amt) => { spray.visible = amt > 0.02; SP.forEach((m, i) => { const u = (t * 2.2 + i / SP.length) % 1, p = from.clone().lerp(to, u); p.x += Math.sin(i * 3.1) * 0.35 * u; p.y += Math.cos(i * 1.7) * 0.25 * u; m.position.copy(p); m.scale.setScalar(amt * (0.4 + 1.6 * u)); }); };
  const smoke = new THREE.Group(); NS.add(smoke); for (let i = 0; i < 10; i++) smoke.add(rbox(0.8, 0.8, 0.8, '#8a8a92', 0.3, { cast: false }));
  const setSmoke = (t, amt) => { smoke.visible = amt > 0.02; smoke.children.forEach((m, i) => { const u = (t * 0.25 + i / 10) % 1; m.position.set(41.4 + Math.sin(i * 2) * 0.8, 2.2 + u * 2.5, -3.9 + Math.cos(i) * 0.5); m.scale.setScalar(amt * (0.5 + u)); }); };
  light(NS, 40, '#ffd9b0', 22);
  // bakery (day), x = 80
  const IS = ind.scene; const bak = room(IS, { w: 12, d: 10, window: 'back', winX: 2.5, wall: '#f0d9b5', floor: '#b07a46' }); bak.group.position.x = 80; light(IS, 80, '#ffe6c0', 18);
  IS.add(at(rbox(6, 1.4, 1.2, '#8a5a33', 0.05), 80, 0.7, -2.0)); IS.add(at(rbox(6.1, 0.1, 1.3, '#e9e6df', 0.03), 80, 1.45, -2.0));
  for (let i = 0; i < 5; i++) IS.add(at(rot(rbox(0.7, 0.3, 0.32, '#d9a050', 0.14), 0, 0.3 * i, 0), 77.8 + i * 0.9, 1.65, -2.0));
  IS.add(at(rbox(4.4, 1.2, 0.08, '#6b3a2a', 0.03), 80, 3.9, -4.85)); IS.add(at(decal(textTex((c, w, h) => { c.fillStyle = '#6b3a2a'; c.fillRect(0, 0, w, h); c.font = `900 ${h * 0.55}px Nunito`; c.fillStyle = '#ffe9b0'; c.textAlign = 'center'; c.fillText('BAKERY', w / 2, h * 0.72); }, 512, 140), 4.2, 1.1), 80, 3.9, -4.8));
  const perch = new THREE.Group(); perch.add(at(cyl(0.05, 0.05, 2.2, '#6b4a2f'), 0, 1.1, 0)); perch.add(at(rot(cyl(0.04, 0.04, 0.9, '#6b4a2f'), 0, 0, Math.PI / 2), 0, 2.2, 0)); perch.position.set(83.0, 0, -2.6); IS.add(perch);
  const parrot = makeParrot(); parrot.root.position.set(83.0, 2.24, -2.6); IS.add(parrot.root);
  // newspaper prop
  const paper = new THREE.Group(); paper.add(rbox(1.5, 2.0, 0.02, '#d9d3c4', 0.01, { cast: false }));
  paper.add(at(decal(textTex((c, w, h) => { c.fillStyle = '#d6cfbd'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1b1f'; c.font = `900 ${w * 0.085}px Inter`; c.textAlign = 'center'; c.fillText('THE TOWN TIMES', w / 2, h * 0.08);
    c.fillRect(w * 0.05, h * 0.1, w * 0.9, 4); c.font = `900 ${w * 0.12}px Inter`; c.fillText('CAT SAVES', w / 2, h * 0.21); c.fillText('FAMILY!', w / 2, h * 0.31);
    c.fillStyle = '#e8913a'; c.fillRect(w * 0.2, h * 0.36, w * 0.6, h * 0.34); c.fillStyle = '#141317'; c.fillRect(w * 0.36, h * 0.47, w * 0.07, h * 0.06); c.fillRect(w * 0.57, h * 0.47, w * 0.07, h * 0.06); c.fillStyle = '#fff1dc'; c.fillRect(w * 0.42, h * 0.56, w * 0.16, h * 0.07);
    c.fillStyle = '#1d1b1f'; c.font = `700 ${w * 0.04}px Inter`; c.fillText('"The stove is on fire." Her first words in 14 years.', w / 2, h * 0.76);
    for (let i = 0; i < 6; i++) c.fillRect(w * 0.08, h * (0.8 + i * 0.03), w * (i % 2 ? 0.8 : 0.84), 6); drawLogo(c, w * 0.88, h * 0.93, w * 0.1); }, 600, 800), 1.44, 1.92), 0, 0, 0.015)); IS.add(paper);

  // cast
  const hero = makeChar({ name: 'hero', height: 0.82, skin: PAL.skins[1], hair: '#3a2618', hair2: '#7a3d1d', style: 'blkMessy', shirt: '#2f8f9a', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const heroN = makeChar({ name: 'heroPJ', height: 0.82, skin: PAL.skins[1], hair: '#3a2618', hair2: '#7a3d1d', style: 'blkMessy', shirt: '#6a7fc8', badge: true, face: 'blk', pants: '#6a7fc8' });
  const mom = makeChar({ name: 'mom', skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkLong', shirt: '#c99ad8', face: 'blkSoft', pants: '#c99ad8', lash: true });
  const dad = makeChar({ name: 'dad', skin: PAL.skins[1], hair: '#3a2618', style: 'blk', shirt: '#7ab0c8', face: 'blkTired', stubble: true, pants: '#7ab0c8' });
  const fisher = makeChar({ name: 'fisher', skin: PAL.skins[4], hair: '#d8d8de', style: 'blkBuzz', shirt: '#7a8a5a', top: 'jacket', face: 'blkTired', glasses: true, moustache: true, hat: 'bucket', hatColor: '#5a6a4a', pants: '#4a4a52' });
  const baker = makeChar({ name: 'baker', skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#f4f4f4', face: 'blkWide', moustache: true, pants: '#2b2b33' });
  const FR = [
    makeChar({ name: 'f1', height: 0.8, skin: PAL.skins[0], hair: '#c9a046', hair2: '#e0b85a', style: 'blkSwoop', shirt: '#e63946', face: 'blkSmug' }),
    makeChar({ name: 'f2', height: 0.8, skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkSpikes', shirt: '#2a9d8f', face: 'blkWide' }),
    makeChar({ name: 'f3', height: 0.8, skin: PAL.skins[2], hair: '#7a3d1d', style: 'blkBob', shirt: '#ffb703', face: 'blkSoft', lash: true }),
  ];
  const ALL = [hero, heroN, mom, dad, fisher, baker, ...FR];
  const cat = makePet({ color: '#e8913a', stripe: '#c86f24', scale: 1 }), catN = makePet({ color: '#e8913a', stripe: '#c86f24', scale: 1 });
  const dog = makePet({ dog: true, color: '#a8743f', stripe: '#7a5230', cream: '#f2e2c8', scale: 1.5 });
  ind.scene.add(cat.root); nite.scene.add(catN.root); day.scene.add(dog.root);

  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.root.scale.setScalar(s); };
  const petAt = (p, x, y, z, yaw) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.y = yaw; };
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  const headP = (c) => { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3; return p; };
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03) => { const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), hp.clone().add(V(0, -0.3, 0)), t, hh); stg.focus(d, 0.0015); };
  const petClose = (stg, p, t, a, b, d0, d1, side = 0, dy = 0.05) => { const hp = new THREE.Vector3(); p.head.getWorldPosition(hp); const yaw = p.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), hp, t, 0.008); stg.focus(d, 0.002); };
  let curStage = ind, curItems = [], bubble = null;
  const items = (...cs) => { curItems = cs.map((c) => ({ name: c.name, char: c })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  // hero lying in bed (night), head on the pillow
  const inBed = (c, t, p = {}) => { place(c, 1.6, -1.75, 0, 1.03 + c.lieY, 1); c.pose({ t, lie: 1, blink: 0, ...p }); };

  // 0. hook: street, owners with pets; the dog in front
  shot(0, day, (t) => {
    place(fisher, 1.6, 1.0, 0.4); fisher.pose({ t, idle: 2, blink: autoBlink(t, 5), expr: 'neutral' });
    petAt(dog, 2.6, 0, 1.6, -0.3); dog.set(t, { sit: 1, wag: 1, look: 0.3 * Math.sin(t) });
    FR.forEach((k, i) => { place(k, -0.4 + i * 1.6, -3.5 - i, 0.2); k.pose({ t, idle: i + 3, blink: autoBlink(t, i + 7) }); });
    camLerp(day, t, 0, S1(0) + 0.3, V(4.6, 1.0, 7.4), V(3.8, 1.0, 5.8), V(2.2, 0.9, 1.0), V(2.4, 0.8, 1.4), 0.02);
  });
  // 1. one sentence: close on the dog, head tilt
  shot(S0(1), day, (t) => { petAt(dog, 2.6, 0, 1.6, -0.3); dog.set(t, { sit: 1, tilt: 0.35 * seg(t, S0(1), S0(1) + 0.5), wag: 0 }); petClose(day, dog, t, S0(1), S1(1) + 0.3, 2.0, 1.4, 0.2); });
  // 2. Mr Fisher's dog waited eleven years... squirrel! (bubble), Fisher's face falls
  shot(S0(2), day, (t) => {
    const u = t - S0(2), tw = MID(2, 0.72); place(fisher, 1.6, 1.0, 0.4); fisher.pose({ t, idle: 2, blink: autoBlink(t, 5), ...exprAt(t, [[S0(2), 'excited'], [tw + 0.5, 'shock'], [tw + 1.2, 'sad']]), ...mixPose(gesture('holdHead', t, tw + 1.1, 1.5)) });
    petAt(dog, 2.6, 0, 1.6, -0.3); dog.set(t, { sit: 1, talk: t > tw && t < tw + 0.6 ? 1 : 0, wag: 1, look: t > tw ? 0.6 : 0 });
    if (t > tw - 0.05 && t < S1(2) + 0.4) bubble = { obj: dog.head, text: 'SQUIRREL!' };
    camLerp(day, t, S0(2), S1(2) + 0.3, V(3.6, 1.6, 5.8), V(3.3, 1.5, 5.0), V(2.0, 1.1, 1.2), V(2.0, 1.1, 1.2)); items(fisher);
  });
  // 3. the bakery parrot told the truth about the bread
  shot(S0(3), ind, (t) => {
    const tw = MID(3, 0.25); parrot.set(t, { talk: t > tw && t < MID(3, 0.6) ? 1 : 0 });
    if (t > tw && t < MID(3, 0.68)) bubble = { obj: parrot.root, text: 'THE BREAD IS FROM LAST WEEK.', dy: 0.9 };
    place(baker, 81.0, -3.2, 0.2); baker.pose({ t, idle: 2, blink: autoBlink(t, 6), ...exprAt(t, [[S0(3), 'proud'], [tw + 0.6, 'shock'], [MID(3, 0.7), 'crying']]), ...mixPose(gesture('holdHead', t, tw + 0.8, 2)) });
    place(FR[2], 79.4, 0.2, Math.PI + 0.3); FR[2].pose({ t, idle: 3, blink: autoBlink(t, 3), ...exprAt(t, [[S0(3), 'smile'], [tw + 0.7, 'disgusted']]) });
    camLerp(ind, t, S0(3), S1(3) + 0.3, V(79.0, 2.4, 5.2), V(79.6, 2.3, 4.4), V(81.6, 1.9, -2.4), V(81.8, 1.9, -2.4)); ind.focus(6.0, 0.0008); items(baker, FR[2]);
  });
  // 4. my cat Biscuit, fourteen, never said a word (day bedroom, hero sits on the bed, cat beside him)
  const sitBed = (t, extra = {}) => { place(hero, 0.9, -1.2, 0.2, 0.5); hero.pose({ t, sit: 1, idle: 1, blink: autoBlink(t, 1), ...extra }); };
  shot(S0(4), ind, (t) => { sitBed(t, { expr: 'smile' }); petAt(cat, 2.0, 1.06, -1.0, -0.5); cat.set(t, { sit: 1, blink: autoBlink(t, 4) });
    camLerp(ind, t, S0(4), S1(4) + 0.3, V(0.4, 2.0, 4.6), V(0.8, 1.8, 3.8), V(1.5, 1.4, -1.2), V(1.6, 1.4, -1.1)); ind.focus(4.4, 0.001); });
  // 5. every morning: today? (hero leaning in, hopeful)
  shot(S0(5), ind, (t) => { sitBed(t, { talk: t > MID(5, 0.6) ? 1 : 0, ...exprAt(t, [[S0(5), 'smile'], [MID(5, 0.6), 'excited']]), lean: 0.2, look: 0.5 }); petAt(cat, 2.0, 1.06, -1.0, -0.5); cat.set(t, { sit: 1 });
    close(ind, hero, t, S0(5), S1(5) + 0.3, 2.6, 2.1, 0.7, 0.05); });
  // 6. she just stared (cat close, slow blink)
  shot(S0(6), ind, (t) => { petAt(cat, 2.0, 1.06, -1.0, -0.5); cat.set(t, { sit: 1, blink: Math.max(0, Math.sin(Math.PI * clamp((t - MID(6, 0.5)) / 0.6))) }); petClose(ind, cat, t, S0(6), S1(6) + 0.3, 1.5, 1.1, 0.1); });
  // 7. friends' bets: tuna, food, go away (street, three friends talking, hero shrugs)
  shot(S0(7), day, (t) => {
    const W3 = ['TUNA!', 'FOOD!', 'GO AWAY.']; FR.forEach((k, i) => { const ti = MID(7, 0.5 + i * 0.16); place(k, -1.6 + i * 1.5, -1.2 - (i % 2) * 0.6, 0.3 - i * 0.3); k.pose({ t, idle: i + 3, blink: autoBlink(t, i + 7), talk: t > ti && t < ti + 0.5 ? 1 : 0, expr: i === 2 ? 'smug' : 'excited', ...mixPose(gesture('point', t, ti, 0.5)) }); if (t > ti && t < ti + 0.55) bubble = { obj: k.head, text: W3[i], dy: 1.0 }; });
    place(hero, 0.2, 1.4, Math.PI - 0.1); hero.pose({ t, idle: 1, blink: autoBlink(t, 1), expr: 'confused', ...mixPose(gesture('shrug', t, S0(7) + 0.3, 1.2)) });
    camLerp(day, t, S0(7), S1(7) + 0.3, V(2.4, 1.6, 6.2), V(2.0, 1.5, 5.2), V(0.0, 1.1, -0.6), V(0.0, 1.1, -0.8)); items(...FR, hero);
  });
  // 8-9. night: Biscuit on the bed, scratching; I pushed her off
  shot(S0(8), nite, (t) => {
    inBed(heroN, t, { ...exprAt(t, [[S0(8), 'asleep'], [MID(8, 0.6), 'sleepy']]) }); const k = seg(t, S0(8), S0(8) + 0.5);
    petAt(catN, 0.75, lerp(2.2, 1.03, k) + 0.4 * Math.sin(Math.PI * k), -2.6, Math.PI / 2); catN.set(t, { scratch: t > S0(8) + 0.6 ? 1 : 0, nod: 0.3 });
    camLerp(nite, t, S0(8), S1(8) + 0.3, V(-1.4, 2.8, 1.6), V(-1.0, 2.6, 0.8), V(1.2, 1.2, -2.8), V(1.2, 1.2, -2.9)); nite.focus(3.6, 0.001);
  });
  shot(S0(9), nite, (t) => {
    const k = seg(t, S0(9) + 0.2, S0(9) + 0.7); inBed(heroN, t, { ...exprAt(t, [[S0(9), 'sleepy'], [MID(9, 0.6), 'asleep']]), arms: { R: [-1.6 * (1 - seg(t, S0(9) + 0.8, S0(9) + 1.3)), -0.5], Rw: 1 } });
    petAt(catN, lerp(0.75, -0.8, k), 1.03 * (1 - k) + 0.6 * Math.sin(Math.PI * k), -2.6, Math.PI / 2); catN.set(t, { wide: k > 0.1 && k < 0.9 ? 1 : 0 });
    camLerp(nite, t, S0(9), S1(9) + 0.3, V(-2.2, 3.0, 1.8), V(-2.0, 2.9, 1.4), V(0.6, 1.1, -2.8), V(0.6, 1.1, -2.8)); nite.focus(3.8, 0.001);
  });
  // 10. she jumped back, stared, opened her mouth (cat close, mouth opening)
  shot(S0(10), nite, (t) => { const k = seg(t, S0(10), S0(10) + 0.5); petAt(catN, lerp(-0.8, 0.75, k), 1.03 * k + 0.6 * Math.sin(Math.PI * k), -2.6, Math.PI / 2); catN.set(t, { talk: t > MID(10, 0.75) ? 0.35 : 0, wide: 0.6 });
    if (t < MID(10, 0.4)) camLerp(nite, t, S0(10), MID(10, 0.4), V(-2.0, 2.6, 1.2), V(-1.6, 2.4, 0.6), V(0.4, 1.2, -2.6), V(0.7, 1.2, -2.6)); else petClose(nite, catN, t, MID(10, 0.4), S1(10) + 0.3, 1.4, 1.0, 0.1); });
  // 11. this was it: hero close, wide awake, excited
  shot(S0(11), nite, (t) => { inBed(heroN, t, { ...exprAt(t, [[S0(11), 'shock'], [MID(11, 0.5), 'excited']]), nod: -0.3 }); const hp = headP(heroN); shoot(nite, V(hp.x + 0.6, hp.y + 1.8, hp.z + 1.0), hp, t, 0.01); nite.focus(2.0, 0.0015);
    petAt(catN, 0.75, 1.03, -2.6, Math.PI / 2); catN.set(t, {}); });
  // 12. the stove is on fire (cat talks; bubble)
  shot(S0(12), nite, (t) => { const tw = MID(12, 0.3); petAt(catN, 0.75, 1.03, -2.6, Math.PI / 2); catN.set(t, { talk: t > tw ? 1 : 0, wide: 1 }); if (t > tw) bubble = { obj: catN.head, text: 'THE STOVE IS ON FIRE.', dy: 0.55 };
    petClose(nite, catN, t, S0(12), S1(12) + 0.3, 1.6, 1.2, 0.0); });
  // 13. kitchen: flames climbing the wall, hero runs in
  shot(S0(13), nite, (t) => { const u = t - S0(13), k = seg(u, 0, 1.2); setFire(t, 1); setSmoke(t, 0.7); place(heroN, lerp(36.5, 39.2, k), lerp(2.5, -1.4, k), Math.PI * 0.82); heroN.pose({ t, run: 1 - seg(u, 1.0, 1.3), dist: 5 * k, blink: 0, expr: 'terrified', ...mixPose(gesture('panic', t, S0(13) + 1.2, 3)) });
    camLerp(nite, t, S0(13), S1(13) + 0.3, V(36.2, 1.6, 4.6), V(36.6, 1.8, 3.8), V(41.0, 2.2, -3.8), V(41.0, 2.6, -4.0), 0.04); nite.focus(6, 0.0006); });
  // 14. extinguisher: spray until every flame is gone
  shot(S0(14), nite, (t) => { const u = t - S0(14), out = seg(u, 0.8, D(14)); setFire(t, 1 - out); setSmoke(t, 0.7 + 0.5 * out);
    place(heroN, 39.6, -1.5, Math.PI * 0.8); heroN.pose({ t, blink: 0, ...exprAt(u, [[0, 'determined'], [D(14) - 0.2, 'happy']]), arms: { L: [-1.4, -0.2], Lw: 1, R: [-1.4, 0.2], Rw: 1 } });
    const hp = headP(heroN), f = V(Math.sin(Math.PI * 0.8), 0, Math.cos(Math.PI * 0.8)); ext.position.copy(hp).addScaledVector(f, 0.6).add(V(0, -0.85, 0)); ext.rotation.set(Math.PI / 2 - 0.3, Math.PI * 0.8, 0);
    setSpray(t, ext.position.clone().addScaledVector(f, 0.3), V(41.5, 1.9, -4.2), u > 0.3 && u < D(14) + 0.2 ? 1 : 0);
    camLerp(nite, t, S0(14), S1(14) + 0.3, V(37.4, 2.0, 1.6), V(37.8, 2.0, 1.0), V(40.6, 1.6, -3.0), V(40.6, 1.6, -3.0), 0.03); nite.focus(4.5, 0.0008); });
  // 15. mom and dad run in, everyone safe (family hug-ish, smoke clearing)
  shot(S0(15), nite, (t) => { const u = t - S0(15), k = seg(u, 0, 1.0); setSmoke(t, 1 - 0.6 * seg(u, 0, D(15)));
    place(heroN, 39.6, -1.5, 0.2); heroN.pose({ t, idle: 1, blink: autoBlink(t, 1), expr: 'happy' });
    place(mom, lerp(35.6, 38.2, k), lerp(2.6, -0.4, k), Math.PI * 0.75); mom.pose({ t, run: 1 - seg(u, 0.8, 1.1), dist: 4 * k, blink: autoBlink(t, 4), ...exprAt(u, [[0, 'terrified'], [1.1, 'crying']]), ...mixPose(gesture('hold', t, S0(15) + 1.1, 2)) });
    place(dad, lerp(35.0, 41.0, k), lerp(3.4, 0.6, k), -Math.PI * 0.75 + Math.PI * 0.2 * k); dad.pose({ t, run: 1 - seg(u, 0.8, 1.1), dist: 6 * k, blink: autoBlink(t, 8), ...exprAt(u, [[0, 'shock'], [1.1, 'happy']]), ...mixPose(gesture('cheer', t, S0(15) + 1.2, 1.5)) });
    camLerp(nite, t, S0(15), S1(15) + 0.3, V(39.6, 2.0, 7.2), V(39.6, 1.9, 6.2), V(39.4, 1.4, -0.6), V(39.4, 1.4, -0.6)); nite.focus(6.4, 0.0006); items(heroN, mom, dad); });
  // 16. Biscuit saved our whole family: cat on the counter, family around, hero pets her
  shot(S0(16), nite, (t) => { setSmoke(t, 0.25); petAt(catN, 39.4, 1.62, -3.9, 0.1); catN.set(t, { sit: 1, smile: 0.8 });
    place(heroN, 39.4, -2.3, Math.PI); heroN.pose({ t, idle: 1, blink: autoBlink(t, 1), expr: 'happy', ...mixPose(gesture('hold', t, S0(16) + 0.3, 2)) });
    place(mom, 37.8, -2.0, Math.PI * 0.8); mom.pose({ t, idle: 2, blink: autoBlink(t, 4), expr: 'crying', ...mixPose(gesture('clap', t, S0(16) + 0.2, 2)) }); place(dad, 41.0, -2.0, -Math.PI * 0.8); dad.pose({ t, idle: 3, blink: autoBlink(t, 8), expr: 'laugh' });
    camLerp(nite, t, S0(16), S1(16) + 0.3, V(39.4, 2.4, 2.6), V(39.4, 2.3, 1.8), V(39.4, 1.6, -3.2), V(39.4, 1.7, -3.4)); nite.focus(4.4, 0.001); items(heroN, mom, dad); });
  // 17. the front page of the town newspaper (day bedroom, newspaper close)
  shot(S0(17), ind, (t) => { paper.visible = true; paper.position.set(0.9, 1.75, 0.2); paper.rotation.set(-0.1, 0.15, 0); sitBed(t, { expr: 'proud', arms: { L: [-1.45, -0.3], Lw: 1, R: [-1.45, 0.3], Rw: 1 } });
    camLerp(ind, t, S0(17), S1(17) + 0.3, V(1.5, 1.95, 5.0), V(1.3, 1.85, 4.2), V(0.95, 1.75, 0.2), V(0.95, 1.75, 0.2), 0.01); ind.focus(4.2, 0.0018); });
  // 18. that night, I went to bed (smiling)
  shot(S0(18), nite, (t) => { inBed(heroN, t, { ...exprAt(t, [[S0(18), 'smile'], [MID(18, 0.7), 'sleepy']]) }); const hp = headP(heroN); camLerp(nite, t, S0(18), S1(18) + 0.3, V(hp.x + 1.6, hp.y + 2.6, hp.z + 2.6), V(hp.x + 1.0, hp.y + 2.0, hp.z + 1.8), hp, hp, 0.01); nite.focus(2.8, 0.0015); });
  // 19. Biscuit jumped up, looked me in the eyes
  shot(S0(19), nite, (t) => { inBed(heroN, t, { ...exprAt(t, [[S0(19), 'sleepy'], [MID(19, 0.5), 'surprised']]) }); const k = seg(t, S0(19), S0(19) + 0.5);
    petAt(catN, 0.75, lerp(0, 1.03, k) + 0.6 * Math.sin(Math.PI * k), -2.6, Math.PI / 2); catN.set(t, { nod: 0.4 * seg(t, S0(19) + 0.6, S0(19) + 1.2) });
    camLerp(nite, t, S0(19), S1(19) + 0.3, V(-1.2, 2.6, 1.2), V(-0.9, 2.4, 0.6), V(1.1, 1.3, -3.0), V(1.1, 1.3, -3.0)); nite.focus(3.0, 0.001); });
  // 20. "also, you snore." (cat close, bubble)
  shot(S0(20), nite, (t) => { petAt(catN, 0.75, 1.03, -2.6, Math.PI / 2); catN.set(t, { talk: t > S0(20) + 0.1 && t < S1(20) ? 1 : 0, nod: 0.4, smile: 0.4 }); if (t > S0(20) + 0.05) bubble = { obj: catN.head, text: 'ALSO, YOU SNORE.', dy: 0.55 };
    petClose(nite, catN, t, S0(20), S1(20) + 0.3, 1.5, 1.15, 0.0); });
  // 21. wait... that's two sentences (hero close, confused, sits up a bit)
  shot(S0(21), nite, (t) => { inBed(heroN, t, { ...exprAt(t, [[S0(21), 'confused'], [MID(21, 0.6), 'suspicious']]), nod: -0.35 }); const hp = headP(heroN); shoot(nite, V(hp.x + 0.5, hp.y + 1.6, hp.z + 0.9), hp, t, 0.01); nite.focus(1.9, 0.0015); });
  // 22. she just smiled (cat close, smiles, curls up) + logo
  shot(S0(22), nite, (t) => { petAt(catN, 0.75, 1.03, -2.6, Math.PI / 2); catN.set(t, { smile: seg(t, S0(22), S0(22) + 0.5), crouch: seg(t, MID(22, 0.6), S1(22)), nod: 0.2 }); petClose(nite, catN, t, S0(22), DURATION, 1.4, 1.8, 0.25, 0.25); });
  SH.sort((a, b) => a[0] - b[0]);

  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++;
      curStage = SH[i][1]; ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); curStage.scene.add(c.root); });
      [cat, catN, dog].forEach((p) => { p.root.visible = false; }); paper.visible = false; setFire(t, 0); setSpray(t, V(0, 0, 0), V(0, 0, 0), 0); setSmoke(t, 0); ext.position.set(44, 0.35, -4.2); ext.rotation.set(0, 0, 0);
      curItems = []; bubble = null; SH[i][2](t); bubble = null; SH[i][2](t);
      if (curStage === day) town.update(t);
      const c = curStage.camera, dir = new THREE.Vector3(); c.getWorldDirection(dir); curStage.aim(c.position.clone().addScaledVector(dir, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      if (bubble) drawBubble(ctx, W, H, curStage.camera, bubble);
      drawWordCaptions(ctx, W, H, t, WORDS, { hot: ['once', 'one', 'sentence', 'squirrel', 'parrot', 'week', 'biscuit', 'fourteen', 'today', 'stared', 'tuna', 'scratching', 'mouth', 'fire', 'flames', 'safe', 'saved', 'newspaper', 'snore', 'two', 'smiled'] });
      if (t > S0(22) + 1.0) drawLogo(ctx, W * 0.5, H * 0.2, W * 0.16 * backOut(clamp((t - S0(22) - 1.0) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62 }),
  };
}
// speech bubble above a pet's head (white rounded box, tail, bold black text), kept on screen
function drawBubble(ctx, W, H, cam, b) {
  const p = new THREE.Vector3(); b.obj.getWorldPosition(p); p.y += b.dy ?? 0.6; p.project(cam);
  let x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H; const fs = W * 0.06; ctx.save(); ctx.font = `900 ${fs}px Nunito`;
  const words = b.text.split(' '), lines = []; let cur = ''; for (const w of words) { const tr = cur ? cur + ' ' + w : w; if (ctx.measureText(tr).width > W * 0.62 && cur) { lines.push(cur); cur = w; } else cur = tr; } lines.push(cur);
  const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + fs * 1.2, bh = lines.length * fs * 1.15 + fs * 0.8;
  x = clamp(x, bw / 2 + W * 0.04, W - bw / 2 - W * 0.04); y = clamp(y - bh / 2 - fs * 0.6, bh / 2 + H * 0.12, H * 0.5);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0b0b0f'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, fs * 0.5); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - fs * 0.4, y + bh / 2 - 2); ctx.lineTo(x, y + bh / 2 + fs * 0.7); ctx.lineTo(x + fs * 0.4, y + bh / 2 - 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#141317'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, x, y - bh / 2 + fs * 0.4 + fs * 1.15 * (i + 0.5)));
  ctx.restore();
}
