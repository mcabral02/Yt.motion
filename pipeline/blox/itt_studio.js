// In This Town ep.32 "everybody follows the script... except me" (one-time special, user 2026-12-07: OUR take on the "the town is a TV set"
// fourth-wall concept: the sky is a painted panel, the town is the set of OUR channel, control room, STAFF ONLY hallway with doors named after
// our past rules, the writers' room, Take 2). Multi-voice: hero/narrator = ITT clone, director + security = Chatterbox default voice.
// Kit v7 (template: itt_rewind.js). Speakers: SPK[i] = 'N' | 'D' | 'G' (from shorts/48-itt-studio/lines.txt).
import { THREE, tex, makeStage, makeChar, buildTown, room, rbox, ball, cyl, at, rot, mat, textTex, decal, gesture, mixPose, exprAt, autoBlink, overlapCheck, drawWordCaptions, drawLogo, logoTex, handheld, seg, lerp, clamp, backOut, PAL } from './kit.js';
import { SENT, WORDS, VDUR } from './studio_timing.js';
export const FPS = 30, DURATION = Math.ceil((VDUR + 1.6) * 10) / 10;
const S0 = (i) => SENT[i][0], S1 = (i) => SENT[i][1], D = (i) => S1(i) - S0(i), MID = (i, f = 0.5) => S0(i) + D(i) * f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const wordAt = (i, re, f) => { const h = WORDS.filter((w) => re.test(w.w) && w.s >= S0(i) - 0.05 && w.s < S1(i)).map((w) => w.s); return h.length ? h : [MID(i, f)]; };
export const SPK = 'NNNNNDDNNDNNNNNNNNGNDNNN'.split('');
// moments shared with sound.py (same formulas there)
export const BEATS = { fall: MID(1, 0.6), seam: MID(2, 0.62), push: MID(3, 0.3), tip: MID(3, 0.42), cut6: MID(6, 0.55), bang: MID(10, 0.75), write: S0(17) + D(17) * 0.5, action: wordAt(20, /^action/i, 0.85)[0] };

export function build(gl, W, H, opt = {}) {
  const DY = makeStage(gl, W, H, { ...opt, fov: 42, shadowBox: 26, dof: true });
  const R = DY.renderer;
  const IN = makeStage(gl, W, H, { ...opt, renderer: R, indoor: true, fov: 42, shadowBox: 30, dof: true, sky1: '#0b0c10', sky2: '#15171d', fog: '#0b0c10', hemi: 0.9, sunI: 1.6 });
  DY.expo = 1.05; IN.expo = 1.2;
  const town = buildTown(DY.scene, { clear: [-20, 40], z1: 34 });
  const DS = DY.scene, IS = IN.scene;
  const sign = (txt, bg, fg, w, h, fs = 0.55) => decal(textTex((c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); let f = ch * fs; c.font = `900 ${f}px Nunito`; const tw = c.measureText(txt).width; if (tw > cw * 0.92) { f *= cw * 0.92 / tw; c.font = `900 ${f}px Nunito`; } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.54); }, 768, Math.round(768 * h / w)), w, h);
  const logoOn = (sc, x, y, z, s = 1.15, ry = 0) => { const g = new THREE.Group(); g.add(at(rbox(s + 0.15, s + 0.15, 0.04, '#0E1630', 0.02), 0, 0, -0.03)); g.add(decal(logoTex(), s, s)); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); };
  const plight = (sc, x, y, z, c = '#fff2dc', i = 16, r = 30) => { const p = new THREE.PointLight(c, i, r, 1.4); p.position.set(x, y, z); sc.add(p); return p; };

  // ---------- the painted sky panel at the end of the street (pivot on its bottom edge) + the dark studio behind it ----------
  const PZ = 34.5, SEAMX = 1.6;
  const skyTex = textTex((c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, PAL.sky1); g.addColorStop(1, PAL.sky2); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.92)'; for (const [x, y, s] of [[0.15, 0.3, 1], [0.42, 0.18, 1.3], [0.7, 0.35, 0.9], [0.88, 0.15, 1.1], [0.3, 0.55, 0.8]]) for (let k = 0; k < 4; k++) { c.beginPath(); c.roundRect((x + k * 0.03 * s) * w, (y - (k % 2) * 0.02) * h, 0.07 * s * w, 0.05 * s * h, 0.02 * w); c.fill(); }
    
    const sx = (SEAMX + 35) / 70 * w; c.strokeStyle = 'rgba(40,55,80,0.9)'; c.lineWidth = 5; c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx, h); c.stroke(); c.strokeStyle = 'rgba(255,250,220,0.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx + 4, 0); c.lineTo(sx + 4, h); c.stroke();
    c.fillStyle = 'rgba(60,70,90,0.7)'; for (let y = 0.05; y < 1; y += 0.12) c.fillRect(sx - 9, y * h, 18, 8); }, 2048, 1170);
  const panel = new THREE.Group(); panel.position.set(0, 0, PZ); DS.add(panel);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(70, 40), new THREE.MeshBasicMaterial({ map: skyTex, fog: false })); m.position.set(0, 20, 0); m.rotation.y = Math.PI; panel.add(m);
    panel.add(at(rbox(70, 40, 0.4, '#8a6a4a', 0.02, { map: tex('wood', 8, 4) }), 0, 20, 0.25)); for (const x of [-30, -15, 0, 15, 30]) panel.add(at(rbox(0.5, 40, 0.5, '#6b4a2f', 0.05), x, 20, 0.7)); }
  DS.add(at(rbox(140, 0.1, 60, '#33363d', 0.02, { cast: false, map: tex('speckle', 10, 4) }), 0, 0.04, PZ + 30));
  DS.add(at(rbox(160, 60, 1, '#1b1d23', 0.05), 0, 30, PZ + 50));
  for (const s of [-1, 1]) DS.add(at(rbox(1, 60, 60, '#1b1d23', 0.05), s * 60, 30, PZ + 25));
  DS.add(at(rbox(160, 1, 60, '#16181d', 0.05), 0, 45, PZ + 25));
  for (let x = -40; x <= 40; x += 10) { DS.add(at(rbox(1.6, 1.0, 1.2, '#fff6d8', 0.1, { emissive: '#fff1c4', ei: 2.0, cast: false }), x, 20, PZ + 30)); DS.add(at(rbox(0.3, 0.3, 50, '#3a3d44', 0.02), x, 21, PZ + 25)); }
  { const s = sign('CURIO.CREATE STUDIOS', '#0E1630', '#FFB547', 20, 3, 0.5); s.position.set(0, 14, PZ + 49.4); s.rotation.y = Math.PI; DS.add(s); }
  // the falling spotlight
  const mkSpot = () => { const g = new THREE.Group(); g.add(rot(at(cyl(0.55, 0.45, 1.4, '#22252c', { metal: 0.6, rough: 0.35 }), 0, 0, 0), Math.PI / 2, 0, 0)); g.add(rot(at(cyl(0.48, 0.48, 0.06, '#fff6d0', { emissive: '#fff1b0', ei: 2.5 }), 0, 0, 0.72), Math.PI / 2, 0, 0));
    g.add(at(rbox(1.4, 0.1, 0.1, '#33363d', 0.02), 0, -0.6, 0)); for (const s of [-1, 1]) g.add(at(rbox(0.1, 0.7, 0.1, '#33363d', 0.02), s * 0.7, -0.3, 0)); return g; };
  const spot = mkSpot(); DS.add(spot); const SPOT = V(0.6, 0.55, 28.6);

  // ---------- indoor sets (one dark scene): soundstage x=0, control room x=-60, hallway x=-120, writers' room x=-180 ----------
  // soundstage: the fallen sky panel at +z, a slice of the town set, crew at -z, cameras, truss, CURIO.CREATE STUDIOS sign, STAFF ONLY door
  IS.add(at(rbox(64, 0.2, 64, '#45484f', 0.02, { cast: false, map: tex('speckle', 8, 8) }), 0, -0.1, 0));
  IS.add(at(rbox(64, 24, 0.5, '#24262c', 0.05), 0, 12, -26)); for (const s of [-1, 1]) IS.add(at(rbox(0.5, 24, 64, '#24262c', 0.05), s * 30, 12, 0));
  const lying = new THREE.Group(); lying.position.set(0, 0.16, 16); IS.add(lying);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 22), new THREE.MeshBasicMaterial({ map: skyTex })); m.rotation.x = -Math.PI / 2; m.position.y = 0.17; lying.add(m); lying.add(rbox(40, 0.3, 22, '#8a6a4a', 0.02)); }
  // slice of the sunny set behind the panel: grass, a house front, a lamp, warm light
  IS.add(at(rbox(40, 0.3, 14, PAL.grass, 0.02, { map: tex('grass', 8, 3) }), 0, 0.05, 34)); { const h = new THREE.Group(); IS.add(h); }
  for (const [x, c] of [[-9, '#c9b79c'], [8, '#8fa3ad']]) { IS.add(at(rbox(7, 4.6, 0.6, c, 0.05, { map: tex('brick', 4, 7), bump: 2 }), x, 2.3, 36)); IS.add(at(rbox(1.4, 2.4, 0.2, '#3d5a80', 0.04), x, 1.2, 35.6)); }
  plight(IS, 0, 9, 30, '#ffe3b3', 120, 40); plight(IS, 0, 6, 14, '#fff2dc', 40, 30);
  for (let x = -18; x <= 18; x += 6) { IS.add(at(rbox(0.25, 0.25, 40, '#3a3d44', 0.02), x, 11, 0)); IS.add(rot(at(cyl(0.45, 0.35, 0.9, '#1d1f25', { metal: 0.5 }), x, 10.4, -2), 0.6, 0, 0)); IS.add(at(rbox(0.5, 0.5, 0.06, '#fff6d8', 0.05, { emissive: '#fff1c4', ei: 2 }), x, 10.1, -1.6)); }
  plight(IS, 0, 8, -8, '#cfd8ff', 70, 34); plight(IS, 8, 5, -18, '#cfd8ff', 40, 20); plight(IS, -6, 5, -4, '#cfd8ff', 40, 20);
  { const s = sign('CURIO.CREATE STUDIOS', '#0E1630', '#FFB547', 14, 2.2, 0.5); s.position.set(0, 9, -25.7); IS.add(s); } logoOn(IS, -10, 9, -25.7, 2.2); logoOn(IS, 10, 9, -25.7, 2.2);
  const mkCam = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; for (const a of [0, 2.1, 4.2]) g.add(rot(at(rbox(0.08, 1.6, 0.08, '#2a2c33', 0.02), Math.sin(a) * 0.35, 0.75, Math.cos(a) * 0.35), Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25));
    g.add(at(rbox(0.8, 0.7, 1.4, '#2b2e36', 0.08), 0, 1.85, 0)); g.add(rot(at(cyl(0.28, 0.32, 0.7, '#111216', { metal: 0.6 }), 0, 1.85, 0.95), Math.PI / 2, 0, 0)); g.add(at(rbox(0.25, 0.25, 0.1, '#e63946', 0.03, { emissive: '#ff2a2a', ei: 1.5 }), 0.3, 2.3, 0.3)); IS.add(g); };
  mkCam(-6, -6, 0.2); mkCam(6.5, -5.5, -0.2); mkCam(-12, -2, 0.5);
  // STAFF ONLY door on the back wall
  const DOOR = V(14, 0, -25.7); IS.add(at(rbox(2.0, 3.0, 0.2, '#9c2f2f', 0.04), DOOR.x, 1.5, DOOR.z)); { const s = sign('STAFF ONLY', '#f4f1ea', '#b2182b', 2.2, 0.5, 0.6); s.position.set(DOOR.x, 3.4, DOOR.z + 0.15); IS.add(s); }
  IS.add(at(rbox(0.4, 0.25, 0.25, '#ff3b3b', 0.05, { emissive: '#ff2020', ei: 2 }), DOOR.x, 4.0, DOOR.z + 0.2)); plight(IS, DOOR.x, 3.6, DOOR.z + 1.5, '#ff4040', 14, 10);

  // control room (x=-60): dark walls, 3x3 monitor wall, console desk, red alarm
  const CX = -60; room(IS, { w: 12, d: 10, wall: '#2b2f3a', floor: '#3a3d44' }).group.position.x = CX;
  const SETS = ['huss', 'rain', 'live', 'glow', 'beach', 'snow', 'thoughts', 'fog', 'shadow'];
  const drawSet = (c, w, h, k, stat = false) => {
    if (stat) { for (let i = 0; i < 2600; i++) { const v = Math.random() * 255 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(Math.random() * w, Math.random() * h, 6, 4); } return; }
    const sky = { huss: ['#7a8aa0', '#c9d3df'], rain: ['#2b3550', '#56627a'], live: [PAL.sky1, PAL.sky2], glow: ['#0a1636', '#223a74'], beach: ['#3f8fe0', '#bfe4ff'], snow: ['#9fb4cc', '#e8eef6'], thoughts: [PAL.sky1, PAL.sky2], fog: ['#a9adb4', '#d6d8dc'], shadow: ['#e0a050', '#f6d7a0'] }[k];
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const ground = { beach: '#e8d29a', snow: '#f4f7fb', huss: '#8a8d94', glow: '#2b2f3a', rain: '#3a3d44' }[k] ?? '#5aa846'; c.fillStyle = ground; c.fillRect(0, h * 0.7, w, h * 0.3);
    if (k === 'beach') { c.fillStyle = '#2f7fc9'; c.fillRect(0, h * 0.58, w, h * 0.14); }
    else for (let i = 0; i < 4; i++) { c.fillStyle = ['#c9b79c', '#a9675a', '#8fa3ad', '#e4dfd3'][i]; c.fillRect(w * (0.05 + i * 0.24), h * 0.42, w * 0.18, h * 0.3); c.fillStyle = ['#6b3a34', '#3a4250', '#5a4632', '#40544f'][i]; c.beginPath(); c.moveTo(w * (0.03 + i * 0.24), h * 0.42); c.lineTo(w * (0.14 + i * 0.24), h * 0.3); c.lineTo(w * (0.25 + i * 0.24), h * 0.42); c.fill(); }
    const fig = (x, col) => { c.fillStyle = col; c.fillRect(x - 10, h * 0.6, 20, 34); c.fillStyle = '#f3d2a8'; c.fillRect(x - 11, h * 0.6 - 22, 22, 22); };
    fig(w * 0.35, '#2f8f9a'); fig(w * 0.62, '#e76f51');
    if (k === 'huss') { c.strokeStyle = '#ffd23f'; c.lineWidth = 8; for (const x of [0.3, 0.6]) { c.beginPath(); c.moveTo(w * x, h * 0.2); c.lineTo(w * (x + 0.05), h * 0.35); c.lineTo(w * (x - 0.02), h * 0.38); c.lineTo(w * (x + 0.04), h * 0.55); c.stroke(); } }
    if (k === 'rain') { c.strokeStyle = 'rgba(200,220,255,0.7)'; c.lineWidth = 3; for (let i = 0; i < 60; i++) { const x = (i * 37 % 100) / 100 * w, y = (i * 53 % 100) / 100 * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 6, y + 22); c.stroke(); } }
    if (k === 'glow') { for (const x of [0.35, 0.62]) { const gg = c.createRadialGradient(w * x, h * 0.6, 0, w * x, h * 0.6, w * 0.16); gg.addColorStop(0, 'rgba(255,220,120,0.9)'); gg.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = gg; c.fillRect(0, 0, w, h); } }
    if (k === 'thoughts') { c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(w * 0.4, h * 0.12, w * 0.4, h * 0.18, 20); c.fill(); c.fillStyle = '#111'; c.font = `900 ${h * 0.09}px Nunito`; c.fillText('...!', w * 0.52, h * 0.25); }
    if (k === 'snow') { c.fillStyle = '#2a6b3a'; c.beginPath(); c.moveTo(w * 0.5, h * 0.1); c.lineTo(w * 0.62, h * 0.7); c.lineTo(w * 0.38, h * 0.7); c.fill(); c.fillStyle = '#ffcc33'; c.beginPath(); c.arc(w * 0.5, h * 0.1, 14, 0, 7); c.fill(); }
    if (k === 'fog') { c.fillStyle = 'rgba(230,232,236,0.7)'; c.fillRect(0, 0, w, h); }
    if (k === 'live') { c.fillStyle = '#e02f2f'; c.beginPath(); c.arc(w * 0.08, h * 0.1, 12, 0, 7); c.fill(); c.font = `900 ${h * 0.1}px Nunito`; c.fillStyle = '#fff'; c.fillText('LIVE', w * 0.12, h * 0.14); }
  };
  const monTex = SETS.map((k) => textTex((c, w, h) => drawSet(c, w, h, k), 512, 300));
  const statTex = textTex((c, w, h) => drawSet(c, w, h, 'x', true), 512, 300);
  const monMats = [];
  SETS.forEach((k, i) => { const col = i % 3, row = Math.floor(i / 3), x = CX - 2.2 + col * 2.2, y = 4.0 - row * 1.3;
    IS.add(at(rbox(2.05, 1.22, 0.15, '#111216', 0.03), x, y, -4.85)); const mm = new THREE.MeshBasicMaterial({ map: monTex[i] }); monMats.push(mm); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.06), mm); p.position.set(x, y, -4.76); IS.add(p); });
  const MON = (i) => V(CX - 2.2 + (i % 3) * 2.2, 4.0 - Math.floor(i / 3) * 1.3, -4.76);
  IS.add(at(rbox(8, 1.0, 1.2, '#2a2c33', 0.05), CX, 0.5, -2.8)); IS.add(at(rbox(8, 0.1, 1.3, '#3d414b', 0.02), CX, 1.05, -2.8));
  for (let i = 0; i < 14; i++) IS.add(at(rbox(0.18, 0.06, 0.18, ['#ff5d5d', '#7bff8a', '#4FD6E8', '#ffd23f'][i % 4], 0.03, { emissive: ['#ff5d5d', '#7bff8a', '#4FD6E8', '#ffd23f'][i % 4], ei: 1.2 }), CX - 3.2 + i * 0.5, 1.13, -2.5));
  plight(IS, CX, 4, 0, '#9fb8ff', 18, 16); const alarm = plight(IS, CX + 4, 4.6, -2, '#ff2020', 0, 14); IS.add(at(rbox(0.4, 0.3, 0.4, '#ff3b3b', 0.05, { emissive: '#ff2020', ei: 1.5 }), CX + 4, 5.0, -2));
  logoOn(IS, CX + 4.6, 3.6, -4.86, 0.9);
  // hallway (x=-120): red-lit corridor along z, doors named after our past rules, WRITERS' ROOM door at the far end
  const HX = -120, RULES = ['EVERY HUSS = ELECTRICITY', 'EVERYONE HEARS YOUR THOUGHTS', 'EVERY LIE = RAIN', 'HAPPY = GLOW', 'REWIND 10 SECONDS', 'EMBARRASSED = INVISIBLE'];
  IS.add(at(rbox(5, 0.2, 34, '#3a2e2e', 0.02, { cast: false, map: tex('speckle', 2, 10) }), HX, -0.08, 0)); IS.add(at(rbox(5, 0.2, 34, '#2a2020', 0.02, { cast: false }), HX, 4.3, 0));
  for (const s of [-1, 1]) IS.add(at(rbox(0.3, 4.4, 34, '#5a2a2a', 0.02, { map: tex('plaster', 6, 2) }), HX + s * 2.5, 2.2, 0));
  IS.add(at(rbox(5, 4.4, 0.3, '#5a2a2a', 0.02), HX, 2.2, -17)); IS.add(at(rbox(1.6, 2.6, 0.2, '#e8e4da', 0.04), HX, 1.3, -16.8)); { const s = sign("WRITERS' ROOM", '#0E1630', '#FFB547', 2.4, 0.5, 0.55); s.position.set(HX, 3.0, -16.7); IS.add(s); }
  const DOORZ = [10, 4, -2, 8, 2, -4];
  RULES.forEach((r, i) => { const s = i < 3 ? -1 : 1, x = HX + s * 2.33, z = DOORZ[i]; IS.add(at(rbox(0.15, 2.5, 1.3, ['#7a3a2c', '#3d5a80', '#2f6b4f'][i % 3], 0.04), x, 1.25, z));
    const d = sign(r, '#f4f1ea', '#1d1b1f', 2.2, 0.45, 0.5); d.position.set(x - s * 0.1, 2.95, z); d.rotation.y = -s * Math.PI / 2; IS.add(d); });
  for (const z of [12, 4, -4, -12]) { plight(IS, HX, 4.0, z, '#ff5050', 10, 9); IS.add(at(rbox(0.6, 0.1, 0.6, '#ff8080', 0.03, { emissive: '#ff4040', ei: 1.5 }), HX, 4.18, z)); }
  logoOn(IS, HX + 2.32, 2.6, 13.5, 0.7, -Math.PI / 2);
  // writers' room (x=-180): whiteboard of rule cards (redrawn while the hero writes), table, logo
  const WX = -180; room(IS, { w: 12, d: 10, wall: '#e9e4d8', floor: '#a7713f' }).group.position.x = WX; plight(IS, WX, 4.6, 1.5, '#fff2dc', 9);
  const bc = document.createElement('canvas'); bc.width = 1280; bc.height = 640; const bctx = bc.getContext('2d'); const btex = new THREE.CanvasTexture(bc); btex.colorSpace = THREE.SRGBColorSpace; let bKey = -1;
  const CARDS = ['IF YOU LIE, IT RAINS', 'HUSS = ELECTRICITY', 'EVERYONE HEARS THOUGHTS', 'HAPPY = GLOW', 'ONE WISH AT 13', 'SNEEZE = SWAP BODIES', '10 WORDS A DAY', 'REWIND 10 SECONDS', 'YAWN = SLEEP', 'ANGRY = HAIR GROWS', 'INVISIBLE WHEN EMBARRASSED', 'NOBODY FORGETS'];
  const MINE = 'THE KID WRITES THE RULES';
  const drawBoard = (n) => { const c = bctx, w = 1280, h = 640; c.fillStyle = '#f7f8fa'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9aa0aa'; c.lineWidth = 14; c.strokeRect(0, 0, w, h);
    CARDS.forEach((txt, i) => { const x = 40 + (i % 4) * 300, y = 40 + Math.floor(i / 4) * 150; c.save(); c.translate(x + 130, y + 55); c.rotate(((i * 37) % 9 - 4) * 0.012); c.fillStyle = ['#ffe58a', '#ffb3c7', '#b8e6ff', '#c8f5b0'][i % 4]; c.fillRect(-130, -55, 260, 110);
      c.fillStyle = '#d81e2c'; c.beginPath(); c.arc(0, -46, 8, 0, 7); c.fill(); c.fillStyle = '#1d1b1f'; c.font = '900 26px Nunito'; c.textAlign = 'center'; c.textBaseline = 'middle'; const ws = txt.split(' '), half = Math.ceil(ws.length / 2); c.fillText(ws.slice(0, half).join(' '), 0, -8); c.fillText(ws.slice(half).join(' '), 0, 26); c.restore(); });
    if (n > 0) { const s = MINE.slice(0, n); c.save(); c.translate(w / 2, 560); c.rotate(-0.02); c.fillStyle = '#d81e2c'; c.font = '900 64px "Comic Sans MS", Nunito'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore(); }
    btex.needsUpdate = true; };
  drawBoard(0);
  IS.add(at(rbox(6.0, 3.1, 0.12, '#c9ccd4', 0.03), WX, 2.6, -4.88)); { const b = new THREE.Mesh(new THREE.PlaneGeometry(5.7, 2.85), new THREE.MeshBasicMaterial({ map: btex, color: '#c8c8c8' })); b.position.set(WX, 2.6, -4.8); IS.add(b); }
  IS.add(at(rbox(3.2, 0.1, 1.6, '#b9793d', 0.03), WX + 2.4, 0.95, 1.6)); for (const [x, z] of [[-1.4, -0.7], [1.4, -0.7], [-1.4, 0.7], [1.4, 0.7]]) IS.add(at(rbox(0.08, 0.9, 0.08, '#7a5232', 0.02), WX + 2.4 + x, 0.45, 1.6 + z));
  logoOn(IS, WX - 4.4, 3.2, -4.86, 0.8); { const s = sign("WRITERS' ROOM", '#0E1630', '#FFB547', 2.6, 0.5, 0.55); s.position.set(WX + 4.2, 4.3, -4.86); IS.add(s); }
  const marker = new THREE.Group(); marker.add(rot(cyl(0.05, 0.05, 0.4, '#d81e2c'), Math.PI / 2, 0, 0)); IS.add(marker);
  const cups = [0, 1, 2].map(() => { const g = new THREE.Group(); g.add(at(cyl(0.11, 0.09, 0.26, '#f4f1ea'), 0, 0.13, 0)); g.add(at(cyl(0.115, 0.115, 0.05, '#7a4a2a'), 0, 0.27, 0)); IS.add(g); return g; });

  // ---------- cast ----------
  const hero = makeChar({ name: 'hero', height: 0.85, skin: PAL.skins[1], hair: '#5a3a22', hair2: '#7a4a2a', style: 'blkSwoop', shirt: '#2f8f9a', top: 'hoodie', sash: '#e8e4da', badge: true, face: 'blk', pants: '#2b3550' });
  const headset = (c) => { const k = '#1d1f25', H2 = c.head; H2.add(at(rbox(1.56, 0.1, 0.22, k, 0.04), 0, 1.34, 0)); for (const s of [-1, 1]) { H2.add(at(rbox(0.1, 0.55, 0.2, k, 0.03), s * 0.76, 1.08, 0)); H2.add(at(rbox(0.16, 0.42, 0.42, k, 0.08), s * 0.76, 0.72, 0)); }
    H2.add(rot(at(rbox(0.06, 0.06, 0.62, k, 0.02), 0.78, 0.55, 0.32), 0, -0.4, 0)); H2.add(at(ball(0.07, '#3a3d44'), 0.62, 0.5, 0.6)); };
  const dir = makeChar({ name: 'dir', skin: PAL.skins[3], hair: '#2b1d14', style: 'blkBuzz', shirt: '#26262c', top: 'jacket', inner: '#e8e4da', face: 'blkSharp', stubble: true, pants: '#3a3d44' }); headset(dir);
  const crew = [['c1', PAL.skins[0], '#c9a046', 'blkSwoop', 'blkWide'], ['c2', PAL.skins[2], '#1d1b1f', 'blkLong', 'blkSoft'], ['c3', PAL.skins[4], '#33241a', 'blkMessy', 'blkTired'], ['c4', PAL.skins[5], '#1d1b1f', 'blkSpikes', 'blkBlank']]
    .map(([n, sk, hc, st, f], i) => { const c = makeChar({ name: n, skin: sk, hair: hc, style: st, shirt: '#26262c', face: f, pants: ['#3a3d44', '#3d5a80', '#26262c', '#5a4632'][i], lash: i === 1 }); headset(c); return c; });
  const secTex = textTex((c, w, h) => { c.fillStyle = '#1d1b1f'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23f'; c.font = `900 ${h * 0.2}px Nunito`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SECURITY', w / 2, h / 2); }, 512, 256);
  const g1 = makeChar({ name: 'g1', skin: PAL.skins[3], hair: '#1d1b1f', style: 'blkBuzz', shirt: '#1d1b1f', face: 'blkSharp', pants: '#26262c', hat: 'cap', hatColor: '#1d1b1f', badge: secTex });
  const g2 = makeChar({ name: 'g2', skin: PAL.skins[1], hair: '#5a3a22', style: 'blkBuzz', shirt: '#1d1b1f', face: 'blkSmug', moustache: true, pants: '#26262c', hat: 'cap', hatColor: '#1d1b1f', badge: secTex });
  const act = [['a1', PAL.skins[2], '#ffb703', 'blkBob', 'blkWide', '#ff8fb1'], ['a2', PAL.skins[0], '#b5451d', 'blkMessy', 'blkSmug', '#7bc043'], ['a3', PAL.skins[4], '#1d1b1f', 'blkLong', 'blkSoft', '#9b5de5']]
    .map(([n, sk, hc, st, f, sh], i) => makeChar({ name: n, height: i === 1 ? 0.85 : 1, skin: sk, hair: hc, style: st, face: f, shirt: sh, top: i === 2 ? 'jacket' : 'hoodie', inner: '#f4f1ea', lash: i !== 1, pants: '#3a3d44' }));
  const nb = [makeChar({ name: 'n1', skin: PAL.skins[0], hair: '#e8e4da', style: 'blkBob', shirt: '#e76f51', top: 'jacket', inner: '#fff', face: 'blkSoft', glasses: true, pants: '#3a3d44' }),
    makeChar({ name: 'n2', skin: PAL.skins[5], hair: '#2b1d14', style: 'blkSpikes', shirt: '#3a86ff', face: 'blkSharp', pants: '#26262c', hat: 'capBack', hatColor: '#ffb703' })];
  const ALL = [hero, dir, ...crew, g1, g2, ...act, ...nb];

  // ---------- helpers ----------
  const place = (c, x, z, yaw, y = 0, s = 1) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(s); };
  let curStage = DY, curItems = [], label = null, flashA = 0, alarmA = 0, poof = null, clap = null, allow = [];
  const shoot = (stg, pos, look, t, hh = 0.03) => { stg.camera.position.copy(pos).add(handheld(t, hh)); stg.camera.lookAt(look); };
  const camLerp = (stg, t, a, b, p0, p1, l0, l1, hh = 0.03) => { const k = seg(t, a, b); shoot(stg, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), t, hh); };
  function headP(c) { const p = new THREE.Vector3(); c.head.getWorldPosition(p); p.y += 0.3 * c.root.scale.x * (c.height / 2.34); return p; }
  const close = (stg, c, t, a, b, d0 = 3.0, d1 = 2.4, side = 0.35, dy = 0.1, hh = 0.03, ly = -0.3) => {
    const hp = headP(c), yaw = c.root.rotation.y + side, k = seg(t, a, b), d = lerp(d0, d1, k);
    const look = hp.clone().add(V(0, ly, 0)); shoot(stg, V(hp.x + Math.sin(yaw) * d, hp.y + dy, hp.z + Math.cos(yaw) * d), look, t, hh); if (stg.focus) stg.focus(d, 0.0015); return look;
  };
  const items = (...cs) => { curItems = cs.map((c) => (c.char || c.obj ? c : { name: c.name, char: c, floor: c.root.position.y })); };
  const SH = []; const shot = (t0, stg, fn) => SH.push([t0, stg, fn]);
  const P = (c, t, e, g, seed = 1, extra = {}) => c.pose({ t, blink: autoBlink(t, seed), ...exprAt(t, e), ...(g ? mixPose(...[].concat(g)) : { idle: seed }), ...extra });
  const inHand = (c, obj, dx = -0.62, dy = 0.9, dz = 0.5) => { const sc = c.height / 2.34; obj.visible = true; obj.position.copy(c.root.localToWorld(V(dx * sc, dy * sc, dz * sc))); obj.rotation.set(0, c.root.rotation.y, 0); };
  const spanOf = (i) => [[S0(i), S1(i)]];
  const yawTo = (stg, x, z) => Math.atan2(stg.camera.position.x - x, stg.camera.position.z - z);

  // 0 + 23 (loop). the sunny street: everybody follows the rules (neighbours wave in perfect sync, the hero walks up the sidewalk)
  const street = (t, a, b, lbl, end = false) => { const w = (t - a) * 1.25, z = 10 + w;
    place(hero, 1.9, z, 0, 0.2); hero.pose({ t, gait: 1, dist: w, blink: autoBlink(t, 1), ...exprAt(t, end ? [[a, 'neutral'], [MID(23, 0.45), 'smile']] : [[a, 'neutral']]) });
    place(nb[0], 5.0, 16.5, -2.2); place(nb[1], 5.2, 20.5, -2.4); nb.forEach((c, i) => P(c, t, [[0, 'smile']], gesture('wave', t, a + 0.3, (b - a) - 0.4), i + 3));
    camLerp(DY, t, a, b, V(0.2, 1.55, z + 5.0), V(0.4, 1.5, z + 4.6), V(2.4, 1.15, z + 0.4), V(2.4, 1.15, z + 0.4), 0.02); DY.focus(4.8, 0.0006); label = lbl; panel.rotation.x = 0; items(hero, ...nb); };
  shot(0, DY, (t) => street(t, 0, S1(0) + 0.3, 'EVERYBODY FOLLOWS THE RULES'));
  // 1. a spotlight fell out of the sky (low wide, hero stops and looks up)
  const spotFall = (t, tf) => { spot.visible = true; const k = clamp((t - (tf - 0.8)) / 0.8); if (t < tf) { spot.position.set(SPOT.x, lerp(26, SPOT.y, k * k), SPOT.z); spot.rotation.set(k * 2.5, 0, k * 0.8); } else { spot.position.copy(SPOT); spot.rotation.set(0.25, 0.6, 1.4); } };
  shot(S0(1), DY, (t) => { const tf = BEATS.fall, stopZ = 25.5, w = Math.min(t - S0(1), 1.2); place(hero, 1.9, lerp(22.6, stopZ, seg(t, S0(1), S0(1) + 1.2)), 0, 0.2);
    hero.pose({ t, gait: 1 - seg(t, S0(1) + 0.8, S0(1) + 1.2), dist: w * 2.4, blink: autoBlink(t, 1), nod: -0.35 * seg(t, tf - 0.7, tf - 0.4), ...exprAt(t, [[S0(1), 'neutral'], [tf - 0.6, 'surprised'], [tf, 'terrified']]), ...(t > tf ? mixPose(gesture('flinch', t, tf, 1.2)) : {}) });
    spotFall(t, tf); if (t > tf && t < tf + 0.7) poof = [spot, tf]; flashA = 0.4 * seg(t, tf, tf + 0.05) * (1 - seg(t, tf + 0.1, tf + 0.5));
    const sh = t > tf ? 0.25 * Math.exp(-(t - tf) * 6) : 0; camLerp(DY, t, S0(1), S1(1) + 0.3, V(0.5, 1.0, 20.4), V(0.6, 1.1, 20.8), V(1.6, 2.4, 26.5), V(1.5, 1.5, 26.5), 0.02 + sh); DY.focus(8, 0.0004); label = t > tf ? 'CRASH!' : null; items(hero); });
  // 2. it smashed right in front of me (close on the hero + broken light) ... and the sky had a seam (tilt up behind the hero)
  shot(S0(2), DY, (t) => { spotFall(t, 0); place(hero, 1.9, 25.5, 0, 0.2); const sm = BEATS.seam;
    if (t < sm) { P(hero, t, [[S0(2), 'terrified'], [S0(2) + 0.8, 'shock']], gesture('holdHead', t, S0(2), sm - S0(2)), 1); close(DY, hero, t, S0(2), sm, 3.9, 3.4, -0.6, 0.1); label = 'SMASHED'; }
    else { P(hero, t, [[0, 'suspicious']], gesture('pointUp', t, sm + 0.1, D(2)), 1, { nod: -0.25 }); camLerp(DY, t, sm, S1(2) + 0.3, V(0.2, 1.0, 21.5), V(0.4, 1.1, 22.0), V(1.6, 4.0, PZ), V(SEAMX, 11, PZ), 0.02); DY.focus(9, 0.0003); label = 'THE SKY HAS A SEAM'; } items(hero); });
  // 3. I pushed it and the whole sky tipped over like a wall
  shot(S0(3), DY, (t) => { spotFall(t, 0); const tp = BEATS.push, k = seg(t, S0(3), tp), tip = clamp((t - BEATS.tip) / 1.5); panel.rotation.x = 1.57 * tip * tip;
    place(hero, SEAMX, lerp(26.5, PZ - 1.15, k), 0, 0.2); hero.pose({ t, gait: 1 - k, dist: k * 7.5, blink: autoBlink(t, 1), ...exprAt(t, [[S0(3), 'determined'], [BEATS.tip + 0.5, 'shock']]), ...mixPose(gesture('stop', t, tp - 0.5, BEATS.tip - tp + 0.9)) });
    camLerp(DY, t, S0(3), S1(3) + 0.3, V(SEAMX + 0.9, 1.5, PZ - 7.0), V(SEAMX + 1.2, 1.8, PZ - 8.5), V(SEAMX, 2.2, PZ), V(SEAMX, 5.0, PZ + 20), 0.02); DY.focus(9, 0.0003); label = tip > 0.3 ? 'TIMBER!' : 'PUSH'; items(hero); });
  // 4. behind it: a giant studio, cameras, lights, a hundred people staring at me (wide reveal, then the crew close)
  const crewLine = (t, e, g, z = -7) => { crew.forEach((c, i) => { place(c, -4.8 + i * 3.2, z - (i % 2) * 1.2, Math.PI * 0 + 0.1 * (1.5 - i)); P(c, t, e(i), g ? g(i) : null, i + 3); }); place(dir, 0.0, z - 3.0, 0); P(dir, t, e(9), null, 8); };
  shot(S0(4), IN, (t) => { const cut = MID(4, 0.5); panel.rotation.x = 1.57; place(hero, 0, 6.2, Math.PI); P(hero, t, [[S0(4), 'shock']], gesture('armsOut', t, S0(4), D(4)), 1);
    if (t < cut) { crewLine(t, () => [[0, 'shock']], null); camLerp(IN, t, S0(4), cut, V(3.5, 7.5, -18), V(2.6, 6.2, -15), V(0, 1.5, 4), V(0, 1.4, 4), 0.02); IN.focus(18, 0.0002); label = 'A GIANT STUDIO'; items(hero, ...crew); }
    else { crewLine(t, (i) => [[0, ['shock', 'surprised', 'scared', 'blank'][i % 4]]], (i) => i === 1 ? gesture('coverMouth', t, cut, 2) : null); camLerp(IN, t, cut, S1(4) + 0.3, V(0, 1.9, 1.5), V(0, 1.8, 0.5), V(0, 1.4, -7), V(0, 1.4, -7), 0.02); IN.focus(7, 0.0006); label = 'EVERYONE STARING'; items(...crew); } });
  // 5. DIRECTOR: "He's off script!" (control room close-up, monitor wall behind him)
  shot(S0(5), IN, (t) => { place(dir, CX + 0.3, -1.6, 0.1); P(dir, t, [[S0(5), 'shock'], [S0(5) + 0.3, 'furious']], gesture('point', t, S0(5), D(5) + 0.5), 8, { talk: t < S1(5) ? 0.9 : 0 });
    close(IN, dir, t, S0(5), S1(5) + 0.3, 3.0, 2.5, 0.25, 0.1); label = '"OFF SCRIPT!"'; items(dir); });
  // 6. DIRECTOR: "Cut the feed!" (crew panics, alarm, monitors go to static)
  const crewDesk = (t, e, g) => { [crew[0], crew[1]].forEach((c, i) => { place(c, CX - 2.2 + i * 4.4, -1.4, Math.PI); P(c, t, e(i), g ? g(i) : null, i + 3, { sit: 0 }); }); };
  shot(S0(6), IN, (t) => { place(dir, CX + 0.2, 0.6, Math.PI + 0.3); P(dir, t, [[S0(6), 'furious']], gesture('panic', t, S0(6), D(6) + 0.6), 8, { talk: t < S1(6) ? 0.9 : 0 }); crewDesk(t, () => [[0, 'scared']], (i) => gesture('panic', t, S0(6) + 0.2 * i, D(6)));
    alarmA = 1; camLerp(IN, t, S0(6), S1(6) + 0.3, V(CX + 4.2, 3.0, 4.4), V(CX + 3.6, 2.8, 4.0), V(CX, 2.0, -2.5), V(CX, 2.2, -3), 0.05); IN.focus(5.5, 0.0005); label = '"CUT THE FEED!"'; items(dir, crew[0], crew[1]); });
  // 7. the screens showed every town I've ever lived in (push in on the monitor wall)
  shot(S0(7), IN, (t) => { crewDesk(t, () => [[0, 'neutral']], null); camLerp(IN, t, S0(7), S1(7) + 0.3, V(CX, 2.6, 3.0), V(CX, 2.7, 0.6), V(CX, 2.7, -4.8), V(CX, 2.75, -4.8), 0.02); IN.focus(6, 0.0004); label = 'EVERY TOWN I EVER LIVED IN'; items(); });
  // 8. the huss court. the rain street. the glowing Main Street. the beach. (one monitor each)
  shot(S0(8), IN, (t) => { const q = clamp(Math.floor((t - S0(8)) / (D(8) / 4)), 0, 3), mi = [0, 1, 3, 4][q], m = MON(mi), a = S0(8) + q * D(8) / 4;
    camLerp(IN, t, a, a + D(8) / 4 + 0.3, V(m.x + 0.3, m.y - 0.1, m.z + 1.9), V(m.x + 0.1, m.y, m.z + 1.5), m, m, 0.01); IN.focus(1.7, 0.001); label = ['THE HUSS COURT', 'THE RAIN STREET', 'GLOWING MAIN STREET', 'THE BEACH'][q]; items(); });
  // 9. DIRECTOR: "Get him back on his mark!" (close, then the two guards start running)
  shot(S0(9), IN, (t) => { const cut = MID(9, 0.6);
    if (t < cut) { place(dir, CX + 0.3, -1.6, -0.2); P(dir, t, [[S0(9), 'furious']], gesture('point', t, S0(9), D(9) + 0.5), 8, { talk: 0.9 }); close(IN, dir, t, S0(9), cut, 2.6, 2.3, -0.3, 0.1); label = '"BACK ON HIS MARK!"'; items(dir); }
    else { const u = t - cut; [g1, g2].forEach((c, i) => { const d = u * 5.5; place(c, 8 + i * 2.4, -14 + d, 0); c.pose({ t, run: 1, dist: d, blink: autoBlink(t, 6 + i), ...exprAt(t, [[0, 'furious']]) }); });
      camLerp(IN, t, cut, S1(9) + 0.3, V(9.2, 1.4, -6), V(9.2, 1.5, -5), V(9.2, 1.4, -14), V(9.2, 1.6, -10), 0.04); IN.focus(6, 0.0005); label = 'SECURITY'; items(g1, g2); } });
  // 10. so I ran, through a red door that said STAFF ONLY
  shot(S0(10), IN, (t) => { const k = seg(t, S0(10), BEATS.bang), x = lerp(3, DOOR.x, k), z = lerp(-8, DOOR.z + 1.0, k); place(hero, x, z, Math.atan2(DOOR.x - 3, DOOR.z + 1 + 8));
    hero.pose({ t, run: 1 - seg(t, BEATS.bang - 0.2, BEATS.bang), dist: k * 22, blink: autoBlink(t, 1), ...exprAt(t, [[S0(10), 'scared'], [BEATS.bang - 0.3, 'determined']]) });
    shoot(IN, V(x - 2.6, 1.7, z + 5.0), V(x + 0.8, 1.1, z - 3.0), t, 0.04); IN.focus(7, 0.0004); alarmA = 0.5; label = 'STAFF ONLY'; items(hero); });
  // 11. the hallway had doors, and every door had a rule on it (hero walks down the red corridor toward the camera)
  shot(S0(11), IN, (t) => { const z = 13 - (t - S0(11)) * 1.5; place(hero, HX, z, Math.PI); hero.pose({ t, gait: 1, dist: (t - S0(11)) * 1.5, blink: autoBlink(t, 1), look: 0.5 * Math.sin((t - S0(11)) * 1.4), ...exprAt(t, [[0, 'confused']]) });
    camLerp(IN, t, S0(11), S1(11) + 0.3, V(HX - 0.4, 1.7, 13 - 5.5), V(HX + 0.3, 1.6, 13 - D(11) * 1.5 - 4.2), V(HX, 1.3, 13), V(HX, 1.3, 13 - D(11) * 1.5), 0.02); IN.focus(5, 0.0006); label = 'EVERY DOOR HAD A RULE'; items(hero); });
  // 12. Every huss makes electricity. Everyone hears your thoughts. Every lie makes it rain. (door signs, one each)
  shot(S0(12), IN, (t) => { const q = clamp(Math.floor((t - S0(12)) / (D(12) / 3)), 0, 2), z = DOORZ[q], a = S0(12) + q * D(12) / 3;
    camLerp(IN, t, a, a + D(12) / 3 + 0.3, V(HX + 1.2, 2.4, z + 1.0), V(HX + 1.0, 2.6, z + 0.5), V(HX - 2.4, 2.6, z), V(HX - 2.4, 2.9, z), 0.02); IN.focus(3.6, 0.0006); label = null; items(); });
  // 13. on their coffee break, the people from those towns just waved at me
  shot(S0(13), IN, (t) => { const zh = 6 - (t - S0(13)) * 1.3; place(hero, HX + 0.6, zh, Math.PI); hero.pose({ t, gait: 1, dist: (t - S0(13)) * 1.3, blink: autoBlink(t, 1), look: -0.6, ...exprAt(t, [[0, 'confused'], [MID(13, 0.6), 'surprised']]) });
    act.forEach((c, i) => { place(c, HX - 1.5, 2.8 - i * 2.4, Math.PI / 2 - 0.3); P(c, t, [[0, ['smile', 'happy', 'smug'][i]]], [gesture('hold', t, S0(13) - 0.5, D(13) + 1), gesture('wave', t, S0(13) + 0.4 + 0.3 * i, D(13))], i + 4); inHand(c, cups[i], 0.6, 1.0, 0.55); });
    camLerp(IN, t, S0(13), S1(13) + 0.3, V(HX + 1.5, 1.8, -6.5), V(HX + 1.3, 1.75, -5.8), V(HX - 0.4, 1.2, 2), V(HX - 0.2, 1.2, 2.6), 0.02); IN.focus(7, 0.0004); label = 'COFFEE BREAK'; items(hero, ...act); });
  // 14. at the very end: the writers' room (hero walks to the door, camera behind him)
  shot(S0(14), IN, (t) => { const k = seg(t, S0(14), S1(14)), z = lerp(-8, -14.8, k); place(hero, HX, z, Math.PI); hero.pose({ t, gait: 1 - seg(t, S1(14) - 0.4, S1(14)), dist: k * 6.8, blink: autoBlink(t, 1), ...exprAt(t, [[0, 'suspicious']]) });
    camLerp(IN, t, S0(14), S1(14) + 0.3, V(HX + 0.8, 1.9, -3.5), V(HX + 0.6, 1.8, -10.5), V(HX, 1.8, -16.8), V(HX, 2.4, -16.8), 0.02); IN.focus(6, 0.0004); label = "WRITERS' ROOM"; items(hero); });
  // 15. a whiteboard, covered in every rule my life ever had
  shot(S0(15), IN, (t) => { drawB(0); place(hero, WX + 0.7, -2.4, Math.PI + 0.2); P(hero, t, [[0, 'shock']], gesture('lookAround', t, S0(15), D(15)), 1);
    camLerp(IN, t, S0(15), S1(15) + 0.3, V(WX + 3.0, 2.0, 2.2), V(WX + 2.2, 2.2, 1.2), V(WX - 0.3, 2.4, -4.8), V(WX - 0.3, 2.5, -4.8), 0.02); IN.focus(5.5, 0.0004); label = 'EVERY RULE OF MY LIFE'; items(hero); });
  // 16. somebody wrote them. somebody wrote me. (close-up, board behind him)
  shot(S0(16), IN, (t) => { drawB(0); place(hero, WX + 0.6, -2.6, 0.15); P(hero, t, [[S0(16), 'shock'], [MID(16, 0.5), 'sad']], gesture('pointDown', t, MID(16, 0.55), D(16) * 0.45), 1);
    close(IN, hero, t, S0(16), S1(16) + 0.3, 2.9, 2.3, 0.2, 0.1); label = t > MID(16, 0.5) ? 'SOMEBODY WROTE ME' : 'SOMEBODY WROTE THEM'; items(hero); });
  // 17. so I grabbed the marker and wrote one rule of my own (side view, the red words appear)
  shot(S0(17), IN, (t) => { const n = Math.floor(MINE.length * 0.55 * seg(t, BEATS.write, S1(17) + 0.4)); drawB(n); place(hero, WX + 0.3, -3.9, Math.PI);
    P(hero, t, [[S0(17), 'determined']], gesture('pointUp', t, BEATS.write - 0.3, D(17) + 1), 1); inHand(hero, marker, -0.62, 2.1, 0.5);
    camLerp(IN, t, S0(17), S1(17) + 0.3, V(WX + 3.9, 2.0, -0.4), V(WX + 3.6, 2.0, -0.9), V(WX, 2.0, -4.8), V(WX + 0.2, 2.0, -4.8), 0.02); IN.focus(4.2, 0.0005); label = 'MY OWN RULE'; items(hero); });
  // 18. SECURITY: "Hey! Step away from the board!"
  shot(S0(18), IN, (t) => { drawB(Math.floor(MINE.length * 0.55)); place(g1, WX + 4.0, -1.2, -Math.PI / 2 - 0.25); P(g1, t, [[S0(18), 'furious']], gesture('point', t, S0(18), D(18) + 0.5), 6, { talk: t < S1(18) ? 0.9 : 0 });
    place(g2, WX + 4.6, 0.8, -Math.PI / 2 - 0.5); P(g2, t, [[0, 'angry']], gesture('stop', t, S0(18) + 0.2, D(18)), 7);
    close(IN, g1, t, S0(18), S1(18) + 0.3, 3.1, 2.6, 0.15, 0.1); label = '"STEP AWAY!"'; items(g1, g2); });
  // 19. security carried me all the way back to my sunny street (soundstage, back toward the set)
  shot(S0(19), IN, (t) => { const u = t - S0(19), z = -6 + u * 1.6; panel.rotation.x = 1.57;
    place(g1, -1.15, z, 0); place(g2, 1.15, z, 0); [g1, g2].forEach((c, i) => c.pose({ t, gait: 1, dist: u * 1.6, blink: autoBlink(t, 6 + i), ...exprAt(t, [[0, i ? 'smug' : 'angry']]), ...mixPose(gesture('hold', t, S0(19) - 0.5, D(19) + 1)) }));
    place(hero, 0, z + 0.2, 0, 0.55); hero.pose({ t, run: 0.6, dist: u * 3, blink: autoBlink(t, 1), ...exprAt(t, [[0, 'embarrassed']]), ...mixPose(gesture('panic', t, S0(19), D(19) + 1)) });
    camLerp(IN, t, S0(19), S1(19) + 0.3, V(0.4, 2.3, z + 6.5), V(0.3, 2.2, z + 6.0), V(0, 1.3, z), V(0, 1.3, z), 0.03); IN.focus(5.6, 0.0005); allow = [['hero', 'g1'], ['hero', 'g2']]; label = 'CARRIED BACK'; items(hero, g1, g2); });
  // 20. DIRECTOR: "Places, everyone. Take two... action!" (back on the sunny street, the clapperboard snaps)
  shot(S0(20), DY, (t) => { panel.rotation.x = 0; spot.visible = false; place(hero, 1.9, 10, 0, 0.2); P(hero, t, [[0, 'neutral'], [BEATS.action + 0.2, 'smug']], null, 1); place(nb[0], 5.0, 16.5, -2.2); place(nb[1], 5.2, 20.5, -2.4); nb.forEach((c, i) => P(c, t, [[0, 'neutral']], null, i + 3));
    camLerp(DY, t, S0(20), S1(20) + 0.3, V(0.2, 1.55, 15.0), V(0.4, 1.5, 14.6), V(2.4, 1.15, 10.4), V(2.4, 1.15, 10.4), 0.02); DY.focus(5.5, 0.0006); clap = [S0(20), BEATS.action]; label = 'TAKE 2'; items(hero, ...nb); });
  // 21. in this town... the kid writes the rules (hero turns to the camera, smug; neighbours now wave at HIM)
  shot(S0(21), DY, (t) => { place(hero, 1.9, 10.4, 0, 0.2); hero.root.rotation.y = lerp(0, -1.2, seg(t, S0(21) + 0.3, MID(21, 0.6)));
    P(hero, t, [[S0(21), 'neutral'], [MID(21, 0.55), 'smug']], gesture('proud', t, MID(21, 0.6), D(21)), 1); close(DY, hero, t, S0(21), S1(21) + 0.3, 3.2, 2.4, 0.0, 0.1); label = 'THE KID WRITES THE RULES'; items(hero); });
  // 22. and nobody ever erased the board (push in on the finished red rule)
  shot(S0(22), IN, (t) => { drawB(MINE.length); camLerp(IN, t, S0(22), S1(22) + 0.3, V(WX, 1.9, 1.5), V(WX, 1.5, -1.4), V(WX, 2.0, -4.8), V(WX, 1.2, -4.8), 0.015); IN.focus(4, 0.0005); label = 'NEVER ERASED'; items(); });
  shot(S0(23), DY, (t) => street(t, S0(23), DURATION, 'WRITE THE NEXT RULE 👇', true));
  SH.sort((a, b) => a[0] - b[0]);
  function drawB(n) { if (n !== bKey) { bKey = n; drawBoard(n); } }

  const proj = (o, dy = 0) => { const p = o.head ? headP(o) : o.getWorldPosition(new THREE.Vector3()); p.y += dy; p.project(curStage.camera); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const PROPS = [spot, marker, ...cups];
  const reset = () => { ALL.forEach((c) => { c.root.visible = false; c.root.scale.setScalar(1); c.root.rotation.set(0, 0, 0); }); PROPS.forEach((o) => { o.visible = false; });
    spot.visible = false; curItems = []; label = null; flashA = 0; alarmA = 0; poof = null; clap = null; allow = []; };
  let si = 0;
  return {
    frame(t) {
      let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++; si = i;
      curStage = SH[i][1]; reset(); SH[i][2](t);
      const stg = curStage; ALL.forEach((c) => { if (c.root.parent !== stg.scene) stg.scene.add(c.root); });
      curStage = SH[i][1]; reset(); SH[i][2](t);
      monMats.forEach((m, k) => { m.map = t > BEATS.cut6 && t < S0(7) ? statTex : monTex[k]; });
      alarm.intensity = 30 * alarmA * (0.5 + 0.5 * Math.sin(t * 12));
      R.toneMappingExposure = curStage.expo;
      if (curStage === DY) town.update(t);
      const c = curStage.camera, d = new THREE.Vector3(); c.getWorldDirection(d); curStage.aim(c.position.clone().addScaledVector(d, 6));
      curStage.render();
    },
    captions: (ctx, t) => {
      if (poof) { const q = proj(poof[0]); if (q) { const u = clamp((t - poof[1]) / 0.7); ctx.save(); ctx.globalAlpha = 1 - u; ctx.fillStyle = '#e8e4da'; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, r = W * (0.05 + 0.2 * u); ctx.beginPath(); ctx.arc(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r * 0.5, W * 0.05 * (1 - 0.4 * u), 0, 7); ctx.fill(); } ctx.restore(); } }
      if (alarmA > 0) { ctx.fillStyle = `rgba(255,30,30,${0.14 * alarmA * (0.5 + 0.5 * Math.sin(t * 12))})`; ctx.fillRect(0, 0, W, H); }
      if (clap) { const [a, b] = clap, k = backOut(clamp((t - a) / 0.3)), out = 1 - seg(t, b + 0.5, b + 0.8); if (out > 0) { const cw = W * 0.5, ch = cw * 0.62, x = W / 2 - cw / 2, y = H * 0.2; ctx.save(); ctx.globalAlpha = out; ctx.translate(0, (1 - k) * -H * 0.3);
        ctx.fillStyle = '#1d1b1f'; ctx.fillRect(x, y, cw, ch); ctx.strokeStyle = '#f4f1ea'; ctx.lineWidth = W * 0.006; ctx.strokeRect(x + W * 0.01, y + W * 0.01, cw - W * 0.02, ch - W * 0.02);
        ctx.fillStyle = '#f4f1ea'; ctx.font = `900 ${W * 0.045}px Nunito`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('CURIO.CREATE', x + W * 0.03, y + ch * 0.25); ctx.fillText('SCENE 1', x + W * 0.03, y + ch * 0.55); ctx.fillStyle = '#FFB547'; ctx.fillText('TAKE 2', x + cw * 0.55, y + ch * 0.55);
        ctx.font = `900 ${W * 0.03}px Nunito`; ctx.fillStyle = '#f4f1ea'; ctx.fillText('IN THIS TOWN', x + W * 0.03, y + ch * 0.82);
        const ang = -0.5 * (1 - seg(t, b - 0.12, b)); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = '#1d1b1f'; ctx.fillRect(0, -ch * 0.2, cw, ch * 0.2); ctx.fillStyle = '#f4f1ea'; for (let s = 0; s < 6; s++) { ctx.beginPath(); ctx.moveTo(s * cw / 6, -ch * 0.2); ctx.lineTo(s * cw / 6 + cw / 12, -ch * 0.2); ctx.lineTo(s * cw / 6 + cw / 12 + cw / 24, 0); ctx.lineTo(s * cw / 6 + cw / 24, 0); ctx.fill(); }
        ctx.restore(); } if (t > b && t < b + 0.25) { ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - (t - b) / 0.25)})`; ctx.fillRect(0, 0, W, H); } }
      const pill = (txt) => { const y = H * 0.1; ctx.save(); let fs = W * 0.062; ctx.font = `900 ${fs}px Nunito`; let w = ctx.measureText(txt).width; if (w > W * 0.82) { fs *= W * 0.82 / w; ctx.font = `900 ${fs}px Nunito`; w = ctx.measureText(txt).width; } w += W * 0.1; const h = fs * 1.85; ctx.fillStyle = 'rgba(14,22,48,0.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#FFB547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + h * 0.04); ctx.restore(); };
      if (label && !clap) pill(label);
      if (flashA > 0) { ctx.fillStyle = `rgba(255,246,220,${flashA})`; ctx.fillRect(0, 0, W, H); }
      let s = 0; while (s + 1 < SENT.length && t >= SENT[s + 1][0] - 0.05) s++; const spk = SPK[s];
      drawWordCaptions(ctx, W, H, t, WORDS, { color: spk === 'G' ? '#ff4a4a' : spk === 'D' ? '#ffffff' : '#e8f23c', hot: ['rules', 'spotlight', 'sky', 'seam', 'studio', 'script!', 'feed!', 'town', 'huss', 'rain', 'glowing', 'beach', 'mark!', 'ran', 'staff', 'rule', 'electricity', 'thoughts', 'waved', "writers'", 'whiteboard', 'me', 'marker', 'own', 'board!', 'security', 'two', 'action!', 'kid', 'erased', 'next'] });
      if (t > S1(23) - 0.2) drawLogo(ctx, W * 0.5, H * 0.24, W * 0.16 * backOut(clamp((t - S1(23) + 0.2) / 0.4)));
    },
    check: (t) => overlapCheck(t, curItems, { camera: curStage.camera, capY: 0.62, allow }),
  };
}
