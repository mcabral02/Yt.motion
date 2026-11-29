// "ROBLOX STYLE" KIT v7 (2026-11-23, matched to the user's "In This Town" reference recording):
//   block heads with small dot eyes + brows + small mouth, chunky stepped (two-tone) block hair, 22-expression face engine with
//   smooth blending and lip-flap, gesture library + run + idle life, overlap / caption-safe checker, one-word lime captions,
//   interiors (room, poster), sepia flashback + night grades, optional depth of field.
// (Repo copy, 2026-11-29: same as project doc pipeline/blox/kit.js minus unused legacy parts: old rbx/lock hair, bed, stage, noSign, chairRow, drawCaptions.)
// SCALE: 1 unit ≈ 0.75 m. An adult character is 2.35 units tall (door 2.5, house wall 4.6, tree 7–10, lamp 6.5, car 2.0).
// Everything is a pure function of time t (seconds): no physics, no randomness at render time.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { OBB } from 'three/addons/math/OBB.js';
export { THREE };
export const CHAR = 0.45; // rig is authored 5.2 units tall, then scaled to the world

// ---------- math ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const smooth = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); }; // smootherstep
export const seg = (t, a, b) => smooth((t - a) / (b - a));           // eased 0→1 between a and b
export const backOut = (u) => { u = clamp(u); const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
export function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export const shade = (hex, f) => '#' + new THREE.Color(hex).multiplyScalar(f).getHexString();
export function wobble(t, seed = 1, f = 1) { const x = t * f + seed * 17.13, i = Math.floor(x), u = x - i, h = (n) => { const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; }; const k = u * u * (3 - 2 * u); return lerp(h(i), h(i + 1), k); }

// ---------- palette ----------
export const PAL = {
  sky1: '#4a8fd8', sky2: '#cfe0ec', grass: '#5aa846', road: '#474b55', line: '#d9b84a',
  walk: '#cfd2d8', curb: '#aeb2ba', trunk: '#7a5232', leaf: ['#3b8f3c', '#4a9e47', '#2f7d38'],
  house: ['#c9b79c', '#e4dfd3', '#8fa3ad', '#b9a37e', '#a9675a', '#9c9aa8', '#a3ad8e'],
  roof: ['#6b3a34', '#3a4250', '#5a4632', '#40544f', '#4a4450'],
  white: '#ffffff', navy: '#0E1630', cyan: '#4FD6E8', amber: '#FFB547',
  skins: ['#f3d2a8', '#e8b98f', '#c98d62', '#8d5a3b', '#f0c89a', '#5e3b26'],
  hairs: ['#3a2618', '#5a3a22', '#c9a046', '#e0b85a', '#1d1b1f', '#7a3d1d', '#b0b0b8'],
};

// ---------- procedural textures ----------
const TEXDRAW = {
  brick(c, S, r) { c.fillStyle = '#c4c4c4'; c.fillRect(0, 0, S, S); const rows = 8, cols = 4, bh = S / rows, bw = S / cols;
    for (let y = 0; y < rows; y++) for (let x = -1; x < cols; x++) { const v = 208 + r() * 44 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect((x + (y % 2) * 0.5) * bw + 2, y * bh + 2, bw - 4, bh - 4); } },
  siding(c, S) { c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, S, S); for (let i = 0; i < 6; i++) { const y = i * S / 6; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(0, y, S, 4); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, y + S / 6 - 6, S, 6); } },
  shingle(c, S, r) { c.fillStyle = '#bdbdbd'; c.fillRect(0, 0, S, S); const n = 6, w = S / n, h = S / 4;
    for (let i = 0; i < n; i++) { for (let j = -1; j < 4; j++) { const v = 205 + r() * 48 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(i * w + 1, (j + (i % 2) * 0.5) * h + 1, w - 2, h - 2); } c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(i * w + w - 7, 0, 7, S); } },
  speckle(c, S, r) { c.fillStyle = '#e6e6e6'; c.fillRect(0, 0, S, S); for (let i = 0; i < 1600; i++) { const v = r() > 0.5 ? 255 : 150; c.fillStyle = `rgba(${v},${v},${v},${0.08 + r() * 0.14})`; const s = 1 + r() * 2; c.fillRect(r() * S, r() * S, s, s); } },
  grass(c, S, r) { c.fillStyle = '#e2e2e2'; c.fillRect(0, 0, S, S);
    for (let i = 0; i < 90; i++) { const x = r() * S, y = r() * S, R = 14 + r() * 34, v = r() > 0.5 ? 255 : 120;
      for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, R); g.addColorStop(0, `rgba(${v},${v},${v},.22)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = g; c.fillRect(x + dx - R, y + dy - R, 2 * R, 2 * R); } }
    for (let i = 0; i < 1200; i++) { c.fillStyle = `rgba(${r() > 0.5 ? 255 : 90},${r() > 0.5 ? 255 : 110},90,.22)`; c.fillRect(r() * S, r() * S, 1.5, 3 + r() * 4); } },
  leaf(c, S, r) { c.fillStyle = '#dcdcdc'; c.fillRect(0, 0, S, S); for (let i = 0; i < 420; i++) { const v = r() > 0.5 ? 255 : 110; c.fillStyle = `rgba(${v},${v},${v},.2)`; c.save(); c.translate(r() * S, r() * S); c.rotate(r() * 3); c.fillRect(-6, -3, 12 + r() * 8, 6); c.restore(); } },
  wood(c, S, r) { c.fillStyle = '#e8e8e8'; c.fillRect(0, 0, S, S); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.08})`; c.fillRect(r() * S, 0, 1 + r() * 2, S); } },
  planks(c, S, r) { c.fillStyle = '#d8d8d8'; c.fillRect(0, 0, S, S); const n = 6, h = S / n; for (let i = 0; i < n; i++) { const v = 200 + r() * 50 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, i * h + 1, S, h - 2); const cut = r() * S; c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(cut, i * h, 3, h); for (let k = 0; k < 14; k++) { c.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`; c.fillRect(0, i * h + r() * h, S, 1); } } },
  plaster(c, S, r) { c.fillStyle = '#efefef'; c.fillRect(0, 0, S, S); for (let i = 0; i < 900; i++) { const v = r() > 0.5 ? 255 : 200; c.fillStyle = `rgba(${v},${v},${v},${0.1 + r() * 0.1})`; c.fillRect(r() * S, r() * S, 2 + r() * 3, 2 + r() * 3); } },
};
const baseCanvas = new Map(), texCache = new Map();
export function tex(kind, rx = 1, ry = 1) {
  const key = `${kind}|${rx}|${ry}`; if (texCache.has(key)) return texCache.get(key);
  if (!baseCanvas.has(kind)) { const c = document.createElement('canvas'); c.width = c.height = 256; TEXDRAW[kind](c.getContext('2d'), 256, rng(kind.length * 131 + 7)); baseCanvas.set(kind, c); }
  const t = new THREE.CanvasTexture(baseCanvas.get(kind)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  texCache.set(key, t); return t;
}

// ---------- materials & primitives ----------
const matCache = new Map();
export function mat(color, o = {}) {
  const key = [color, o.rough, o.metal, o.coat, o.emissive, o.ei, o.map?.uuid, o.bump].join('|');
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshPhysicalMaterial({
    color, roughness: Math.max(0.3, o.rough ?? 0.5), metalness: o.metal ?? 0, clearcoat: o.coat ?? 0.3, clearcoatRoughness: 0.4,
    emissive: o.emissive ?? '#000000', emissiveIntensity: o.ei ?? 0, map: o.map ?? null, bumpMap: o.bump ? o.map : null, bumpScale: o.bump ?? 1,
  }));
  return matCache.get(key);
}
const geoCache = new Map();
function geo(key, make) { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); }
function shadowed(m, cast = true) { m.castShadow = cast; m.receiveShadow = true; return m; }
export function rbox(w, h, d, color, r = 0.07, o = {}) {
  r = Math.min(r, w / 2, h / 2, d / 2);
  const g = geo(`rb${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, Math.max(w, h, d) < 1.3 && !o.hi ? 2 : 4, r));
  return shadowed(new THREE.Mesh(g, mat(color, o)), o.cast ?? true);
}
export function ball(rad, color, o = {}) { return shadowed(new THREE.Mesh(geo(`sp${rad}`, () => new THREE.SphereGeometry(rad, 22, 15)), mat(color, o)), o.cast ?? true); }
export function cyl(rt, rb, h, color, o = {}) { return shadowed(new THREE.Mesh(geo(`cy${rt},${rb},${h}`, () => new THREE.CylinderGeometry(rt, rb, h, 24)), mat(color, o)), o.cast ?? true); }
export function at(m, x, y, z) { m.position.set(x, y, z); return m; }
export function rot(m, x, y, z) { m.rotation.set(x, y, z); return m; }
export function textTex(draw, w = 512, h = 512) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function decal(tex, w, h, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent: !!o.alpha, alphaTest: o.alpha ? 0.5 : 0, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.receiveShadow = true; m.userData.dyn = true; return m;
}
// ---------- Curio.Create logo ----------
export function drawLogo(c, x, y, size, o = {}) {
  const s = size / 200, sp = [[170, 76], [174.5, 95.5], [194, 100], [174.5, 104.5], [170, 124], [165.5, 104.5], [146, 100], [165.5, 95.5]];
  c.save(); c.translate(x - 100 * s, y - 100 * s); c.scale(s, s); c.globalAlpha = o.alpha ?? 1;
  if (o.bg) { c.fillStyle = o.bg; c.beginPath(); c.arc(100, 100, 118, 0, 7); c.fill(); }
  c.strokeStyle = o.ring ?? '#FFB547'; c.lineWidth = 30; c.lineCap = 'round'; c.beginPath(); c.arc(100, 100, 62, 40 * Math.PI / 180, 320 * Math.PI / 180); c.stroke();
  c.fillStyle = o.core ?? '#4FD6E8'; c.beginPath(); c.arc(100, 100, 19, 0, 7); c.fill();
  c.fillStyle = o.spark ?? '#FFB547'; c.beginPath(); sp.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath(); c.fill();
  c.restore();
}
export function logoTex(o = {}) {
  return textTex((c, w, h) => {
    if (o.fill) { c.fillStyle = o.fill; c.fillRect(0, 0, w, h); }
    drawLogo(c, w / 2, h * (o.word ? 0.4 : 0.5), w * (o.word ? 0.56 : 0.78), { bg: o.bg === undefined ? '#0E1630' : o.bg });
    if (o.word) { c.font = `900 ${w * 0.115}px Inter, Arial, sans-serif`; c.textBaseline = 'middle'; const a = c.measureText('Curio').width, b = c.measureText('.Create').width, x0 = (w - a - b) / 2; c.fillStyle = '#F5F7FC'; c.fillText('Curio', x0, h * 0.82); c.fillStyle = '#FFB547'; c.fillText('.Create', x0 + a, h * 0.82); }
  }, o.w ?? 512, o.h ?? 512);
}
export function drawWatermark(ctx, W, H, alpha = 0.55) { drawLogo(ctx, W * 0.072, H * 0.048, W * 0.06, { alpha }); }
export function bake(root) {
  root.updateMatrixWorld(true); const buckets = new Map(), gone = [];
  root.traverse((m) => {
    if (!m.isMesh) return; for (let p = m; p; p = p.parent) if (p.userData.dyn) return;
    const key = m.material.uuid + (m.castShadow ? 'c' : 'n');
    if (!buckets.has(key)) buckets.set(key, { mat: m.material, cast: m.castShadow, geos: [] });
    const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrixWorld);
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
    buckets.get(key).geos.push(g); gone.push(m);
  });
  gone.forEach((m) => m.parent.remove(m));
  for (const b of buckets.values()) { const mesh = new THREE.Mesh(mergeGeometries(b.geos), b.mat); mesh.castShadow = b.cast; mesh.receiveShadow = true; root.add(mesh); b.geos.forEach((g) => g.dispose()); }
}

// ---------- faces ----------
export const FACES = {
  plain:   { gap: 62, eyeW: 24, eyeH: 33, lid: 0, shine: 0.8, sparkle: false, browW: 9, browTilt: 0, browArch: 6, mouthW: 30, mouth: 0.12, smirk: 0 },
  blk:      { simple: true, zoom: 1.45, gap: 96, eyeW: 28, eyeH: 38, curve: 0.25, mouthW: 52, browW: 12, browY: 0 },
  blkSoft:  { simple: true, zoom: 1.45, gap: 92, eyeW: 29, eyeH: 40, curve: 0.35, mouthW: 43, browW: 11, browTilt: 0.25, blush: true },
  blkSharp: { simple: true, zoom: 1.45, gap: 98, eyeW: 29, eyeH: 28, curve: 0.05, mouthW: 52, browW: 14, browTilt: -0.45 },
  blkTired: { simple: true, zoom: 1.45, gap: 96, eyeW: 29, eyeH: 35, curve: 0, mouthW: 45, browW: 12, lid: 0.4, bags: true },
  blkWide:  { simple: true, zoom: 1.45, gap: 100, eyeW: 31, eyeH: 44, curve: 0.2, mouthW: 38, browW: 12, browY: 0.4 },
  blkSmug:  { simple: true, zoom: 1.45, gap: 96, eyeW: 29, eyeH: 31, curve: 0.3, mouthW: 52, browW: 13, browTilt: -0.2, smirk: 0.8, lid: 0.25 },
  blkBlank: { simple: true, zoom: 1.45, gap: 96, eyeW: 26, eyeH: 36, curve: 0, mouthW: 38, browW: 0, shine: 0 },
};
export const EXPR = {
  neutral:     {},
  smile:       { mc: 0.7, by: 0.1 },
  happy:       { happy: 1, mo: 0.5, mc: 1, blush: 0.35, by: 0.3 },
  laugh:       { happy: 1, mo: 1, mc: 1, mw: 1.3, teeth: 1, tongue: 1, by: 0.4, blush: 0.4 },
  excited:     { es: 1.2, mo: 0.75, mc: 1, by: 0.7, spark: 1, tongue: 1 },
  proud:       { lid: 0.35, mc: 0.8, mw: 1.1, by: 0.2, brow: -0.15, smirk: 0.3 },
  smug:        { lid: 0.45, slant: -0.25, brow: -0.25, mc: 0.55, smirk: 1, mw: 0.9 },
  shock:       { white: 1, es: 1.5, pup: 0.28, by: 1, mo: 0.85, mr: 1, mw: 0.7 },
  surprised:   { es: 1.25, by: 0.8, mo: 0.45, mr: 1, mw: 0.6 },
  scared:      { white: 1, es: 1.3, pup: 0.26, brow: 1, by: 0.6, mo: 0.4, mc: -0.5, wob: 1, sweat: 1, gloom: 0.7 },
  terrified:   { white: 1, es: 1.55, pup: 0.2, brow: 1.1, by: 0.9, mo: 1, mr: 0.45, teeth: 1, mc: -0.8, mw: 1.1, sweat: 1, gloom: 1, tears: 0.35 },
  worried:     { brow: 1, by: 0.25, mc: -0.35, wob: 0.6, sweat: 0.5, mw: 0.85 },
  nervous:     { es: 0.95, brow: 0.8, by: 0.2, mc: -0.3, wob: 1, teeth: 1, mo: 0.3, mw: 1.0, sweat: 1 },
  sad:         { lid: 0.25, slant: -1, brow: 1, mc: -0.7, mw: 0.85, wob: 0.4 },
  crying:      { squeeze: 1, brow: 1.2, by: 0.2, mo: 0.75, mc: -1, mw: 1.15, wob: 1, tears: 1 },
  angry:       { lid: 0.32, slant: 1, brow: -1, bw: 1.5, mc: -0.65, mw: 0.95 },
  furious:     { lid: 0.3, slant: 1, brow: -1.25, bw: 1.8, mo: 0.6, teeth: 1, mc: -0.8, mw: 1.25, vein: 1 },
  determined:  { lid: 0.22, slant: 0.6, brow: -0.7, bw: 1.3, mc: -0.15, mw: 0.85 },
  suspicious:  { lid: 0.55, slant: 0.35, brow: -0.45, asym: 0.6, mc: -0.15, smirk: -0.6, mw: 0.75 },
  confused:    { asym: 1, brow: 0.3, by: 0.3, mc: -0.15, smirk: 0.7, mw: 0.8, wob: 0.3 },
  disgusted:   { lid: 0.3, slant: -0.3, asym: 0.5, brow: -0.4, mc: -0.85, smirk: -1, mw: 0.95, wob: 0.5, tongue: 0 },
  embarrassed: { es: 0.85, brow: 0.7, by: 0.1, mc: 0.25, wob: 0.8, blush: 1, sweat: 0.6, mw: 0.8 },
  sleepy:      { lid: 0.72, brow: 0.15, mw: 0.6, mc: 0 },
  asleep:      { happy: -1, mc: 0.15, mw: 0.6 },
  blank:       { dead: 1, mc: 0, mw: 0.8 },
  // 2026-11-29 (yawn episode): a big yawn = squeezed eyes + tall round open mouth, and a strained hold-it-in face
  yawn:        { squeeze: 1, brow: 0.6, by: 0.5, mo: 1, mr: 1, mw: 1.15, tears: 0.25 },
  holdin:      { lid: 0.35, brow: 0.9, by: 0.3, mc: -0.2, mw: 0.55, wob: 1, blush: 1, sweat: 1, tears: 0.3 },
  joy: null,
};
EXPR.joy = EXPR.happy;
const EXPR_KEYS = ['es', 'ew', 'eh', 'happy', 'squeeze', 'white', 'pup', 'lid', 'slant', 'brow', 'by', 'bw', 'mo', 'mc', 'mw', 'mr', 'teeth', 'tongue', 'wob', 'smirk', 'asym', 'tears', 'sweat', 'blush', 'vein', 'gloom', 'spark', 'dead'];
const EXPR_DEF = { es: 1, ew: 1, eh: 1, pup: 0.3, bw: 1, mw: 1 };
function exprVals(name, st) {
  const base = { lid: st.lid ?? 0, brow: st.browTilt ?? 0, by: st.browY ?? 0, mc: st.curve ?? 0.2, smirk: st.smirk ?? 0, blush: st.blush ? 0.6 : 0, dead: st.shine === 0 ? 1 : 0 };
  const e = (name && EXPR[name]) || {}, o = {};
  for (const k of EXPR_KEYS) o[k] = e[k] ?? (k === 'lid' || k === 'brow' || k === 'by' || k === 'mc' || k === 'smirk' || k === 'blush' || k === 'dead' ? (name && name !== 'neutral' && e[k] === undefined && (k === 'mc') ? base[k] * 0.5 : base[k]) : (EXPR_DEF[k] ?? 0));
  return o;
}
export function exprAt(t, keys, blend = 0.18) {
  let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const cur = keys[i], prev = keys[i - 1];
  if (prev && t < cur[0] + blend) return { expr: prev[1], expr2: cur[1], mix: smooth((t - cur[0]) / blend) };
  return { expr: cur[1] };
}
export function talkAt(t, spans) { let v = 0; for (const [a, b] of spans) v = Math.max(v, seg(t, a - 0.05, a + 0.08) * (1 - seg(t, b - 0.08, b + 0.05))); return v; }

function drawExprFace(c, W, H, st, p) {
  const t = p.t ?? 0, A = exprVals(p.expr, st), B = p.expr2 ? exprVals(p.expr2, st) : null, m = p.mix ?? 0, E = {};
  for (const k of EXPR_KEYS) E[k] = B ? lerp(A[k], B[k], m) : A[k];
  const joy = p.joy ?? 0; if (joy) { E.mc += joy * 0.8; if (joy > 0.6) E.mo = Math.max(E.mo, (joy - 0.6) * 1.6); }
  E.brow += p.brow ?? 0;
  const talk = p.talk ?? 0; if (talk) E.mo = Math.max(E.mo, talk * (0.22 + 0.4 * Math.abs(Math.sin(t * 17.5)) * (0.6 + 0.4 * Math.abs(Math.sin(t * 7.3)))));
  const K = '#141317', cx = W / 2, ey = 166, my = 256, blink = p.blink ?? 0, lx = (p.eyeX ?? 0) * 9, ly = (p.eyeY ?? 0) * 6, big = st.eyeW >= 20 && st.gap >= 90;
  const tremble = (E.white > 0.5 ? 1.6 : 0) * Math.sin(t * 41);
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (E.blush > 0.05) for (const s of [-1, 1]) { const g = c.createRadialGradient(cx + s * 98, 218, 0, cx + s * 98, 218, 34); g.addColorStop(0, `rgba(255,95,110,${0.55 * E.blush})`); if (big) { const gg = c.createRadialGradient(cx + s * 140, 232, 0, cx + s * 140, 232, 44); gg.addColorStop(0, `rgba(255,95,110,${0.55 * E.blush})`); gg.addColorStop(1, 'rgba(255,95,110,0)'); c.fillStyle = gg; c.fillRect(cx + s * 140 - 46, 186, 92, 92); continue; }; g.addColorStop(1, 'rgba(255,95,110,0)'); c.fillStyle = g; c.fillRect(cx + s * 98 - 36, 182, 72, 72); }
  if (E.gloom > 0.05) { const g = c.createRadialGradient(cx, 20, 10, cx, 20, 190); g.addColorStop(0, `rgba(70,45,120,${0.5 * E.gloom})`); g.addColorStop(1, 'rgba(70,45,120,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 210);
    c.strokeStyle = `rgba(50,30,95,${0.45 * E.gloom})`; c.lineWidth = 5; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(cx + i * 30, 30); c.lineTo(cx + i * 30, 30 + 34 + (i % 2 ? 0 : 16)); c.stroke(); } }
  for (const s of [-1, 1]) {
    const sc = E.es * (1 + E.asym * 0.16 * s), ex = cx + s * st.gap + lx, w = st.eyeW * sc * E.ew, h0 = st.eyeH * sc * E.eh, h = h0 * (1 - 0.92 * blink), eyY = ey + ly;
    c.strokeStyle = K; c.fillStyle = K;
    if (E.happy > 0.5) { c.lineWidth = big ? 12 : 9; c.beginPath(); c.moveTo(ex - w * 1.2, eyY + h0 * 0.35); c.quadraticCurveTo(ex, eyY - h0 * 0.9, ex + w * 1.2, eyY + h0 * 0.35); c.stroke(); }
    else if (E.happy < -0.5) { c.lineWidth = big ? 11 : 8; c.beginPath(); c.moveTo(ex - w * 1.2, eyY - h0 * 0.1); c.quadraticCurveTo(ex, eyY + h0 * 0.8, ex + w * 1.2, eyY - h0 * 0.1); c.stroke(); }
    else if (E.squeeze > 0.5) { c.lineWidth = big ? 12 : 9; c.beginPath(); c.moveTo(ex + s * w * 1.1, eyY - h0 * 0.6); c.lineTo(ex - s * w * 0.9, eyY); c.lineTo(ex + s * w * 1.1, eyY + h0 * 0.6); c.stroke(); }
    else if (blink > 0.75) { c.lineWidth = big ? 10 : 7; c.beginPath(); c.moveTo(ex - w * 1.1, eyY); c.lineTo(ex + w * 1.1, eyY); c.stroke(); }
    else {
      c.save(); c.beginPath(); c.ellipse(ex, eyY, w + 0.5, h + 0.5, 0, 0, 7); c.clip();
      if (E.white > 0.5) { const ww = w * 1.15, hh = h * 1.05; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(ex, eyY, ww * 2, hh * 2, 0, 0, 7); c.fill(); }
      else { c.fillStyle = K; c.fillRect(ex - w - 2, eyY - h - 2, 2 * w + 4, 2 * h + 4); }
      if (E.white > 0.5) { c.fillStyle = K; c.beginPath(); c.arc(ex + lx * 0.5 + tremble, eyY + 1, Math.max(4, w * E.pup * 1.6), 0, 7); c.fill(); }
      else if (!(E.dead > 0.5)) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex - w * 0.32, eyY - h * 0.38, Math.max(2.5, w * 0.3), 0, 7); c.fill(); if (E.spark > 0.5) { c.beginPath(); c.arc(ex + w * 0.3, eyY + h * 0.3, Math.max(2, w * 0.18), 0, 7); c.fill(); } }
      if (E.lid > 0.02 || Math.abs(E.slant) > 0.05) {
        const yl = eyY - h + 2 * h * clamp(E.lid, 0, 0.95), yIn = yl + E.slant * h * 0.45, yOut = yl - E.slant * h * 0.3, xL = ex - w - 3, xR = ex + w + 3;
        const yLft = s > 0 ? yIn : yOut, yRgt = s > 0 ? yOut : yIn;
        c.fillStyle = st.lidColor; c.beginPath(); c.moveTo(xL, eyY - h - 4); c.lineTo(xR, eyY - h - 4); c.lineTo(xR, yRgt); c.lineTo(xL, yLft); c.closePath(); c.fill();
        c.strokeStyle = K; c.lineWidth = big ? 7 : 5; c.beginPath(); c.moveTo(xL, yLft); c.lineTo(xR, yRgt); c.stroke();
      }
      c.restore();
      if (E.white > 0.5) { c.strokeStyle = K; c.lineWidth = big ? 8 : 6; c.beginPath(); c.ellipse(ex, eyY, w + 0.5, h + 0.5, 0, 0, 7); c.stroke(); }
    }
    const bwid = (st.browW || 6) * E.bw, showBrow = (st.browW ?? 0) > 0 || Math.abs(E.brow) > 0.15 || E.by > 0.2;
    if (showBrow) {
      const by0 = eyY - h0 - (big ? 22 : 20) - E.by * (big ? 20 : 16) - (E.asym * (s < 0 ? 14 : -5)), bl = big ? 32 : 24;
      const xIn = ex - s * bl * 0.9, xOut = ex + s * bl, yIn = by0 - E.brow * (big ? 16 : 12), yOut = by0 + E.brow * (big ? 6 : 4);
      c.strokeStyle = K; c.lineWidth = bwid; c.beginPath(); c.moveTo(xIn, yIn); c.quadraticCurveTo(ex, Math.min(yIn, yOut) - 4, xOut, yOut); c.stroke();
    }
    if (E.tears > 0.05) { const len = 30 + 70 * E.tears, yy = eyY + h0 * 0.8; c.fillStyle = 'rgba(120,200,255,.9)'; c.beginPath(); c.roundRect(ex - 8 + s * 4, yy, 16, len, 8); c.fill();
      for (let k = 0; k < 2; k++) { const u = ((t * 1.4 + k * 0.5 + (s > 0 ? 0.25 : 0)) % 1); c.beginPath(); c.arc(ex + s * 4, yy + len + u * 60, 6 * (1 - u * 0.4), 0, 7); c.fill(); } }
  }
  const mw = st.mouthW * E.mw * (1 - E.mr * 0.35), cv = E.mc;
  if (E.mo > 0.07) {
    const depth = (big ? 12 : 10) + (big ? 48 : 50) * E.mo, mw = Math.max(st.mouthW, 30) * E.mw * (1.35 - E.mr * 0.55);
    c.save(); c.beginPath();
    if (E.mr > 0.5) c.ellipse(cx, my + depth * 0.3, Math.max(8, mw * 0.75), depth * 0.62, 0, 0, 7);
    else if (cv >= -0.2) { const yC = my - cv * 10, lft = yC + E.smirk * 5, rgt = yC - E.smirk * 7;
      c.moveTo(cx - mw, lft); c.quadraticCurveTo(cx, yC + 4, cx + mw, rgt);
      c.quadraticCurveTo(cx + mw * 0.9, my + depth * 1.1, cx, my + depth * 1.25); c.quadraticCurveTo(cx - mw * 0.9, my + depth * 1.1, cx - mw, lft); c.closePath(); }
    else { const f = -cv, yC = my + 8 + 10 * f, lft = yC + E.smirk * 5, rgt = yC - E.smirk * 7, top = yC - (14 + depth * 0.95) * f;
      c.moveTo(cx - mw, lft); c.bezierCurveTo(cx - mw * 0.7, top, cx + mw * 0.7, top, cx + mw, rgt); c.quadraticCurveTo(cx, yC + 8, cx - mw, lft); c.closePath(); }
    c.fillStyle = '#2a0f14'; c.fill(); c.clip();
    if (E.teeth > 0.5) { c.fillStyle = '#ffffff'; if (cv >= -0.2) c.fillRect(cx - mw - 4, my - 30, 2 * mw + 8, 30 + depth * 0.25); else c.fillRect(cx - mw - 4, my - 60, 2 * mw + 8, 60 + 10 * -cv + 8 - depth * 0.35); }
    if (E.tongue > 0.5 && E.mo > 0.35) { c.fillStyle = '#e05a6a'; c.beginPath(); c.ellipse(cx, my + depth * 1.05, mw * 0.55, depth * 0.35, 0, 0, 7); c.fill(); }
    c.restore();
  } else {
    c.strokeStyle = K; c.lineWidth = big ? 11 : 8; c.beginPath();
    const n = 14; for (let i = 0; i <= n; i++) { const u = i / n, x = cx - mw + 2 * mw * u;
      const yy = my + cv * (big ? 16 : 10) * (1 - Math.pow(2 * u - 1, 2)) - cv * (big ? 6 : 4) + (E.wob ? Math.sin(u * Math.PI * 4 + t * 3) * 2.2 * E.wob : 0) + (u < 0.5 ? E.smirk * 6 * (0.5 - u) : -E.smirk * 9 * (u - 0.5));
      i ? c.lineTo(x, yy) : c.moveTo(x, yy); }
    c.stroke();
  }
  if (E.sweat > 0.05) { const sx = cx + 185, sy = 80 + 6 * Math.sin(t * 2); c.globalAlpha = clamp(E.sweat); c.fillStyle = 'rgba(140,210,255,.95)'; c.beginPath(); c.moveTo(sx, sy - 22); c.quadraticCurveTo(sx + 16, sy + 4, sx, sy + 12); c.quadraticCurveTo(sx - 16, sy + 4, sx, sy - 22); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(sx - 4, sy + 2, 3, 0, 7); c.fill(); c.globalAlpha = 1; }
  if (E.vein > 0.05) { c.globalAlpha = clamp(E.vein); c.strokeStyle = '#d62839'; c.lineWidth = 6; const vx = cx + 170, vy = 70;
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.moveTo(vx + a * 6, vy + b * 6); c.quadraticCurveTo(vx + a * 18, vy + b * 4, vx + a * 16, vy + b * 18); c.stroke(); } c.globalAlpha = 1; }
}
export function drawFace(c, W, H, st, p) {
  c.clearRect(0, 0, W, H); const cx = W / 2;
  if (st.skinFill) { c.fillStyle = st.skin; c.fillRect(0, 0, W, H); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (st.freckles) { c.fillStyle = 'rgba(150,80,40,.55)'; for (const s of [-1, 1]) for (const [a, b] of [[88, 214], [102, 222], [116, 212], [96, 232]]) { c.beginPath(); c.arc(cx + s * a, b, 3, 0, 7); c.fill(); } }
  const z = st.zoom ?? 1; c.save(); c.translate(cx, 200); c.scale(z, z); c.translate(-cx, -200);
  if (st.bandit) {   // robber: black eye-band mask with skin-coloured eye holes, so the eyes stay readable
    c.fillStyle = st.bandit; c.beginPath(); c.roundRect(cx - st.gap - 80, 166 - 62, 2 * st.gap + 160, 112, 30); c.fill();
    c.fillStyle = st.skin; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * st.gap, 166, st.eyeW * 1.9, st.eyeH * 1.45, 0, 0, 7); c.fill(); }
  }
  drawExprFace(c, W, H, st, p); c.restore();
  const sm = 244;
  if (st.bags) { c.strokeStyle = 'rgba(90,50,40,.38)'; c.lineWidth = 4; for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + s * st.gap, 172 + st.eyeH * 0.7, st.eyeW * 1.1, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke(); } }
  if (st.stubble) { c.fillStyle = 'rgba(40,30,25,.15)'; c.beginPath(); c.ellipse(cx, sm + 14, 122, 60, 0, 0, 7); c.fill(); }
  if (st.moustache) { c.fillStyle = st.brow; c.beginPath(); c.moveTo(cx, sm - 24); c.quadraticCurveTo(cx + 40, sm - 28, cx + 46, sm - 6); c.quadraticCurveTo(cx + 22, sm - 14, cx, sm - 11); c.quadraticCurveTo(cx - 22, sm - 14, cx - 46, sm - 6); c.quadraticCurveTo(cx - 40, sm - 28, cx, sm - 24); c.fill(); }
  if (st.mole) { c.fillStyle = '#4a2a1c'; c.beginPath(); c.arc(cx + 66, sm - 14, 4.5, 0, 7); c.fill(); }
  if (st.lash) { c.strokeStyle = '#141317'; c.lineWidth = 4; for (const s of [-1, 1]) { const ex = cx + s * st.gap; c.beginPath(); c.moveTo(ex + s * st.eyeW * 0.8, 172 - st.eyeH * 0.7); c.lineTo(ex + s * (st.eyeW + 9), 172 - st.eyeH - 4); c.stroke(); } }
  if (st.glasses) { const ey2 = 172, gw = st.eyeW + 13, gh = st.eyeH + 11; c.strokeStyle = st.glasses === true ? '#22252e' : st.glasses; c.lineWidth = 7;
    for (const s of [-1, 1]) { c.beginPath(); c.roundRect(cx + s * st.gap - gw, ey2 - gh, 2 * gw, 2 * gh, 14); c.stroke(); } c.beginPath(); c.moveTo(cx - st.gap + gw, ey2 - 4); c.lineTo(cx + st.gap - gw, ey2 - 4); c.stroke(); }
}

// ---------- gestures ----------
const GEST = {
  point:     (k) => ({ arms: { R: [-1.55, -0.12] }, look: -0.1 * k }),
  pointUp:   (k) => ({ arms: { R: [-2.75, -0.15] }, nod: -0.15 * k }),
  pointDown: (k) => ({ arms: { R: [-0.75, -0.1] }, nod: 0.18 * k }),
  shrug:     (k) => ({ arms: { L: [-0.55, 0.62], R: [-0.55, -0.62] }, tilt: 0.14 * k, hop: 0.05 * k }),
  facepalm:  (k) => ({ selfOk: 1, arms: { R: [-2.2, 0.3] }, nod: 0.2 * k }),
  holdHead:  (k) => ({ selfOk: 1, arms: { L: [-2.75, -0.13], R: [-2.75, 0.13] }, nod: 0.06 * k }),
  think:     (k) => ({ selfOk: 1, arms: { R: [-1.95, 0.32] }, tilt: 0.12 * k, look: 0.12 * k }),
  coverMouth:(k) => ({ selfOk: 1, arms: { R: [-2.1, 0.3] }, lean: -0.06 * k }),
  stop:      (k) => ({ arms: { L: [-1.55, 0.12], R: [-1.55, -0.12] }, lean: -0.05 * k }),
  armsOut:   (k) => ({ arms: { L: [-0.25, 1.25], R: [-0.25, -1.25] } }),
  cheer:     (k, u) => ({ arms: { L: [-0.2, 2.65 + 0.15 * Math.sin(u * 30)], R: [-0.2, -2.65 - 0.15 * Math.sin(u * 30)] }, hop: 0.12 * k * Math.abs(Math.sin(u * 9)) }),
  panic:     (k, u) => ({ arms: { L: [-0.3 + 0.3 * Math.sin(u * 26), 2.4], R: [-0.3 - 0.3 * Math.sin(u * 26), -2.4] }, shake: 0.6 * k }),
  flinch:    (k) => ({ arms: { L: [-1.95, -0.05], R: [-1.95, 0.05] }, lean: -0.2 * k, hop: -0.02 * k }),
  clap:      (k, u) => ({ arms: { L: [-1.35, -0.32 + 0.22 * Math.abs(Math.sin(u * 14))], R: [-1.35, 0.32 - 0.22 * Math.abs(Math.sin(u * 14))] } }),
  knock:     (k, u) => ({ arms: { R: [-1.45 + 0.22 * Math.max(0, Math.sin(u * 15)), -0.05] } }),
  wave:      (k, u) => ({ wave: k, waveT: u }),
  nodYes:    (k, u) => ({ nod: 0.17 * k * Math.sin(u * 12) }),
  shakeNo:   (k, u) => ({ look: 0.32 * k * Math.sin(u * 11) }),
  lookAround:(k, u) => ({ look: 0.55 * k * Math.sin(u * 3.2), eyeX: k * Math.sin(u * 3.2) }),
  slump:     (k) => ({ lean: 0.16 * k, nod: 0.32 * k, arms: { L: [0.05, 0.02], R: [0.05, -0.02] } }),
  proud:     (k) => ({ lean: -0.1 * k, nod: -0.12 * k }),
  sneak:     (k) => ({ lean: 0.22 * k, arms: { L: [-0.9, 0.25], R: [-0.9, -0.25] } }),
  jump:      (k, u, d) => ({ hop: 0.75 * Math.sin(Math.PI * clamp(u / Math.min(d, 0.7))), arms: { L: [-0.3, 1.6], R: [-0.3, -1.6] } }),
  fallBack:  (k) => ({ lean: -0.55 * k, arms: { L: [-1.2, 0.9], R: [-1.2, -0.9] } }),
  hold:      (k) => ({ arms: { L: [-1.45, -0.1], R: [-1.45, 0.1] } }),
  // 2026-11-29: yawn = head back, arms stretch up and out; doze = head drops, body sags
  yawnStretch: (k) => ({ nod: -0.3 * k, lean: -0.08 * k, arms: { L: [-0.4, 2.3], R: [-0.4, -2.3] } }),
  doze:      (k) => ({ nod: 0.55 * k, lean: 0.12 * k, tilt: 0.2 * k, arms: { L: [0.05, 0.05], R: [0.05, -0.05] } }),
};
export const GESTURES = Object.keys(GEST);
export function gesture(name, t, t0, dur = 1.0, o = {}) {
  const inT = o.in ?? 0.22, outT = o.out ?? 0.28, u = t - t0;
  if (u < 0 || u > dur + outT) return {};
  const k = u < inT ? backOut(u / inT) : u > dur ? 1 - smooth((u - dur) / outT) : 1;
  const r = GEST[name](clamp(k, 0, 1.15), u, dur); r.w = clamp(k, 0, 1); return r;
}
export function mixPose(...ps) {
  const o = { arms: {} };
  for (const p of ps) { if (!p) continue; for (const [k, v] of Object.entries(p)) {
    if (k === 'arms') { for (const s of ['L', 'R']) if (v[s]) { const w = p.w ?? 1, prev = o.arms[s]; o.arms[s] = prev ? [lerp(prev[0], v[s][0], w), lerp(prev[1], v[s][1], w)] : v[s]; o.arms[s + 'w'] = Math.max(o.arms[s + 'w'] ?? 0, w); } }
    else if (k === 'w') continue; else if (typeof v === 'number') o[k] = (o[k] ?? 0) + v; else o[k] = v; } }
  return o;
}

// ---------- character ----------
export function makeChar(o = {}) {
  const skin = o.skin ?? '#f3d2a8', shirt = o.shirt ?? '#3f9fae', pants = o.pants ?? '#26262c', hair = o.hair ?? '#5a3a22', hair2 = o.hair2 ?? hair, shoe = o.shoe ?? '#1e1e24', top = o.top ?? 'tee';
  const SC = CHAR * (o.height ?? 1), root = new THREE.Group(), rig = new THREE.Group(); rig.scale.setScalar(SC); root.add(rig);
  const hips = new THREE.Group(); hips.position.y = 2; rig.add(hips);
  const torso = new THREE.Group(); hips.add(torso);
  const soft = [];
  const T = (m, x, y, z) => torso.add(at(m, x, y, z)), white = '#f7f7f7';
  T(rbox(2, 2, 1, shirt, 0.08), 0, 1, 0);
  if (top === 'hoodie') {
    T(rbox(2.05, 0.3, 1.05, shade(shirt, 0.82), 0.08), 0, 0.15, 0);
    T(rbox(1.15, 0.5, 0.08, shade(shirt, 0.88), 0.04), 0, 0.56, 0.52);
    T(rbox(1.5, 0.75, 0.55, shirt, 0.24), 0, 1.86, -0.52);
    T(rbox(1.15, 0.14, 1.02, shade(shirt, 0.82), 0.06), 0, 1.98, 0.02);
    for (const s of [-1, 1]) { T(cyl(0.035, 0.035, 0.36, white, { cast: false }), s * 0.3, 1.76, 0.53); T(rbox(0.1, 0.12, 0.1, white, 0.03), s * 0.3, 1.55, 0.53); }
  } else {
    T(rbox(2.04, 0.2, 1.04, '#2b2b33', 0.05), 0, 0.1, 0); T(rbox(0.32, 0.24, 0.07, '#f2c14e', 0.03, { metal: 0.6, rough: 0.3 }), 0, 0.1, 0.52);
    T(rbox(0.9, 0.12, 0.9, shade(shirt, 0.8), 0.05), 0, 1.99, 0.03);
    if (top === 'jacket') {
      T(rbox(0.5, 1.72, 0.06, o.inner ?? white, 0.02), 0, 1.1, 0.5);
      for (const s of [-1, 1]) { torso.add(rot(at(rbox(0.36, 0.62, 0.07, shade(shirt, 0.85), 0.03), s * 0.38, 1.66, 0.53), 0, 0, s * 0.3)); T(rbox(0.5, 0.08, 0.06, shade(shirt, 0.75), 0.02), s * 0.62, 0.72, 0.52); }
    }
  }
  if (o.sash) { const s1 = rot(at(rbox(0.42, 2.75, 1.08, o.sash, 0.05), 0, 1.02, 0), 0, 0, 0.78); torso.add(s1); }
  if (o.logo) T(decal(o.logo, 0.82, 0.82), 0, top === 'hoodie' ? 1.2 : 1.15, 0.508);
  if (o.badge) { const b = decal(o.badge === true ? (makeChar.badge ??= logoTex()) : o.badge, 0.34, 0.34, { alpha: true }); b.position.set(-0.5, 1.45, o.sash ? 0.552 : 0.508); torso.add(b); }
  if (o.backpack) {
    T(rbox(1.5, 1.6, 0.55, o.backpack, 0.2), 0, 1.05, top === 'hoodie' ? -0.95 : -0.78); T(rbox(1.05, 0.6, 0.2, shade(o.backpack, 0.8), 0.08), 0, 0.7, top === 'hoodie' ? -1.26 : -1.1);
    for (const s of [-1, 1]) { T(rbox(0.18, 1.75, 0.06, shade(o.backpack, 0.75), 0.03), s * 0.76, 1.12, 0.52); T(rbox(0.18, 0.07, 1.1, shade(o.backpack, 0.75), 0.03), s * 0.76, 2.02, 0); }
  }
  const neck = new THREE.Group(); neck.position.y = 2; torso.add(neck);
  const head = new THREE.Group(); neck.add(head);
  const fc = document.createElement('canvas'); fc.width = 512; fc.height = 356; const fctx = fc.getContext('2d');
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 8;
  const HW = 1.34, HH = 1.22;
  head.add(at(rbox(HW, HH, HW, skin, 0.16, { hi: true, coat: 0.25 }), 0, 0.03 + HH / 2, 0));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.08 * 356 / 512), new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2 }));
  face.position.set(0, 0.6, HW / 2 + 0.004); face.receiveShadow = true; head.add(face);
  const fst = { skin, skinFill: true, eye: o.eye ?? '#5b3a1e', brow: shade(hair, 0.7), lidColor: o.mask ? o.mask : skin, ...FACES.plain, ...FACES.blk, ...(FACES[o.face] ?? o.face ?? {}) }; let fkey = '';
  if (o.mask) fst.skin = o.mask;   // robber: the face plate is the mask colour, eyes and mouth stay readable
  for (const k of ['lash', 'blush', 'freckles', 'glasses', 'moustache', 'stubble', 'mole', 'bags', 'bandit']) if (o[k] !== undefined) fst[k] = o[k];
  const style = o.style ?? 'blk', H = (m) => { head.add(m); soft.push(m); return m; };
  if (o.mask) H(at(rbox(HW + 0.04, HH * 0.55, HW + 0.04, o.mask, 0.14), 0, 0.03 + HH * 0.72, -0.02));   // ski-mask top (face plate in front stays visible)
  {
    const G = { coat: 0.35, rough: 0.55 }, hw = HW / 2, top = 0.03 + HH, r2 = rng(hair.length * 31 + style.length * 7 + (o.seed ?? 0));
    const hb = (w, h, d, x, y, z, c = hair, rz = 0, ry = 0) => H(rot(at(rbox(w, h, d, c, 0.05, G), x, y, z), 0, ry, rz));
    const capOn = !o.hat && !o.mask;
    if (style !== 'none' && !o.mask) {
      hb(HW + 0.16, 0.24, HW + 0.16, 0, top + 0.08, 0, hair);
      hb(HW + 0.14, style === 'blkLong' ? 1.5 : 0.95, 0.2, 0, top - (style === 'blkLong' ? 0.72 : 0.42), -hw - 0.08, hair);
      for (const s of [-1, 1]) hb(0.18, style === 'blkLong' ? 1.25 : 0.62, HW * 0.86, s * (hw + 0.08), top - (style === 'blkLong' ? 0.6 : 0.3), -0.1, s > 0 ? hair2 : hair);
    }
    if (style === 'blkBuzz' || style === 'none') { /* cap only */ }
    else if (capOn) {
      const n = style === 'blkMessy' ? 6 : 5, fz = hw + 0.08, fb = 0.95;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, x = -hw + u * HW, c = (i % 2 && hair2 !== hair) || (style === 'blkMessy' && r2() > 0.5) ? hair2 : hair;
        let h = 0.26 + r2() * 0.16; if (style === 'blkSwoop') h = 0.2 + 0.3 * u; if (style === 'blkSpikes') h = 0.22;
        const y = Math.max(fb + h / 2, top - h / 2 + 0.06);
        hb(HW / n + 0.04, h, 0.2, x, y, fz, c, style === 'blkSwoop' ? -0.12 : (r2() - 0.5) * 0.12);
        if (style === 'blkMessy' || style === 'blkSpikes') hb(0.3, 0.26 + r2() * 0.2, 0.3, x * 0.9, top + 0.28 + r2() * 0.1, (r2() - 0.4) * 0.6, c, (r2() - 0.5) * 0.5, r2());
      }
      if (style === 'blkSwoop') hb(0.5, 0.3, HW * 0.9, hw * 0.45, top + 0.3, 0.05, hair2, -0.25);
      if (style === 'blkSpikes') for (let i = 0; i < 4; i++) hb(0.26, 0.42, 0.26, (i - 1.5) * 0.34, top + 0.38, -0.1 + (i % 2) * 0.2, i % 2 ? hair2 : hair, (i - 1.5) * 0.15);
      if (style === 'blkBob') for (const s of [-1, 1]) hb(0.24, 0.9, 0.5, s * (hw + 0.12), top - 0.6, 0.3, hair);
    }
  }
  if (o.hat) {
    const hc = o.hatColor ?? PAL.amber, HM = mat(hc, { coat: 0.5, rough: 0.4 }), HD = mat(shade(hc, 0.8), { coat: 0.4, rough: 0.45 });
    const hs = 1.26, hy = 0.2;
    const dm = (r, sy, y, m) => { const d = shadowed(new THREE.Mesh(geo('hatdome' + r, () => new THREE.SphereGeometry(r, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.5)), m)); d.scale.set(hs, sy * hs, hs); d.position.y = y + hy; H(d); return d; };
    if (o.hat === 'cap' || o.hat === 'capBack') { dm(0.79, 0.78, 0.96, HM); const br = shadowed(new THREE.Mesh(geo('brim', () => new THREE.CylinderGeometry(0.5, 0.5, 0.07, 40)), HM)); br.scale.set(1.15 * hs, 1, hs); const f = o.hat === 'cap' ? 1 : -1; br.position.set(0, 0.98 + hy, f * 0.82 * hs); br.rotation.x = f * 0.22; H(br); }
    if (o.hat === 'beanie') { dm(0.79, 1.08, 0.92, HM); const band = shadowed(new THREE.Mesh(geo('band', () => new THREE.CylinderGeometry(0.8, 0.8, 0.26, 48)), HD)); band.scale.set(hs, 1, hs); band.position.y = 1.0 + hy; H(band); H(at(ball(0.17, '#ffffff', { rough: 0.9, coat: 0 }), 0, 1.78 + hy * 1.6, 0)); }
    if (o.hat === 'bucket') { dm(0.74, 0.8, 1.0, HM); const br = shadowed(new THREE.Mesh(geo('bucketbrim', () => new THREE.CylinderGeometry(0.8, 1.02, 0.18, 48, 1, true)), HD)); br.scale.set(hs, 1, hs); br.position.y = 0.94 + hy; H(br); }
    if (o.hat === 'top') { H(at(cyl(0.62, 0.62, 1.0, hc), 0, 1.75, 0)); H(at(cyl(0.95, 0.95, 0.08, hc), 0, 1.27, 0)); H(at(cyl(0.63, 0.63, 0.16, '#b3262f'), 0, 1.4, 0)); }   // mayor's top hat
  }
  const SL = top === 'tee' ? 0.8 : 1.55;
  const arm = (s) => {
    const g = new THREE.Group(); g.position.set(s * 1.5, 1.75, 0);
    g.add(at(rbox(1, SL, 1, shirt, 0.09), 0, 0.25 - SL / 2, 0));
    g.add(at(rbox(0.93, 2 - SL, 0.93, skin, 0.12), 0, 0.25 - SL - (2 - SL) / 2, 0));
    g.add(at(rbox(1.05, 0.18, 1.05, shade(shirt, 0.82), 0.06), 0, 0.25 - SL + 0.09, 0));
    torso.add(g); return g;
  };
  const PL = o.shorts ? 0.85 : 1.62;
  const leg = (s) => {
    const g = new THREE.Group(); g.position.set(s * 0.5, 0, 0);
    g.add(at(rbox(0.98, PL, 0.98, pants, 0.08), 0, -PL / 2, 0));
    if (o.shorts) g.add(at(rbox(0.9, 1.62 - PL, 0.9, skin, 0.1), 0, -PL - (1.62 - PL) / 2, 0));
    g.add(at(rbox(1.03, 0.14, 1.03, shade(pants, o.shorts ? 0.8 : 1.25), 0.05), 0, -PL + 0.07, 0));
    g.add(at(rbox(1.02, 0.13, 1.24, white, 0.05), 0, -1.935, 0.09)); g.add(at(rbox(1.0, 0.3, 1.16, shoe, 0.1), 0, -1.74, 0.06));
    g.add(at(rbox(0.92, 0.2, 0.3, white, 0.08), 0, -1.79, 0.56));
    hips.add(g); return g;
  };
  const armL = arm(1), armR = arm(-1), legL = leg(1), legR = leg(-1);
  const A = 0.55, STEP = 4 * Math.sin(A) * SC;
  let selfOk = false;
  function pose(p) {
    selfOk = !!p.selfOk;
    const t = p.t ?? 0, run = p.run ?? 0, gait = clamp((p.gait ?? 0) + run), Aw = A * (1 + 0.55 * run), ph = Math.PI * (p.dist ?? 0) / (STEP * (1 + 0.55 * run)), sw = Math.sin(ph) * Aw * gait;
    const id = p.idle !== undefined && p.idle !== false ? (p.idle === true ? 1 : p.idle) : null, still = 1 - gait, sit = p.sit ?? 0, lie = p.lie ?? 0;
    const iSway = id !== null ? 0.035 * wobble(t, id, 0.35) * still : 0, iLook = id !== null ? 0.14 * wobble(t, id + 3, 0.22) * still : 0, iNod = id !== null ? 0.03 * wobble(t, id + 7, 0.3) : 0;
    const shake = (p.shake ?? 0) * 0.025 * Math.sin(t * 47);
    legL.rotation.x = sw - sit * 1.5; legR.rotation.x = -sw - sit * 1.5;
    hips.position.y = 2 * Math.cos(sw) * (1 - sit) + sit * 1.05 + 0.035 * Math.sin(t * 2.2) * still + (p.hop ?? 0) / SC + Math.abs(Math.sin(ph)) * 0.12 * run;
    rig.rotation.x = -lie * Math.PI / 2;
    torso.rotation.x = 0.06 * gait + 0.24 * run + (p.lean ?? 0) + shake; torso.rotation.y = -0.13 * Math.sin(ph) * gait + (p.twist ?? 0); torso.rotation.z = 0.03 * Math.cos(ph) * gait + (p.sway ?? 0) + iSway;
    const w = p.wave ?? 0, wag = Math.sin((p.waveT ?? t) * 10.5);
    const up = p.up ?? 0, rL = p.reachL ?? p.reach ?? 0, rR = p.reach ?? 0, swA = 1.1 * (1 + 0.6 * run);
    let lx = -sw * swA * (1 - rL) - 1.45 * rL - 0.5 * run, lz = 0.05 + 0.04 * still + up * 2.7 + iSway * 0.6;
    let rx = lerp(sw * swA, 0, w) * (1 - rR) - 1.45 * rR - 0.5 * run, rz = -0.05 - 0.04 * still - w * (2.45 + 0.3 * wag) - up * 2.7 - iSway * 0.6;
    const ar = p.arms; if (ar) { if (ar.L) { const k = ar.Lw ?? 1; lx = lerp(lx, ar.L[0], k); lz = lerp(lz, ar.L[1], k); } if (ar.R) { const k = ar.Rw ?? 1; rx = lerp(rx, ar.R[0], k); rz = lerp(rz, ar.R[1], k); } }
    if (sit > 0.5 && !(ar && (ar.L || ar.R))) { lx = lerp(lx, -0.45, sit); rx = lerp(rx, -0.45, sit); }
    armL.rotation.x = lx + shake * 4; armL.rotation.z = lz; armR.rotation.x = rx - shake * 4; armR.rotation.z = rz;
    neck.rotation.y = (p.look ?? 0) + iLook; neck.rotation.x = (p.nod ?? 0) + iNod - 0.04 * gait + 0.02 * Math.sin(ph * 2) * gait + (p.talk ?? 0) * 0.03 * Math.sin(t * 9); neck.rotation.z = w * 0.08 * wag + (p.tilt ?? 0) + shake * 2;
    const k = [p.blink ?? 0, p.joy ?? 0, p.eyeX ?? 0, p.eyeY ?? 0, p.brow ?? 0, p.mix ?? 0, p.talk ? t : 0, p.talk ?? 0].map((v) => (+v).toFixed(2)).join() + (p.expr ?? '') + (p.expr2 ?? '') + (/(scared|terrified|crying|shock|nervous|worried|sweat|yawn|holdin)/.test((p.expr ?? '') + (p.expr2 ?? '')) ? t.toFixed(2) : '');
    if (k !== fkey) { fkey = k; drawFace(fctx, 512, 356, fst, p); ftex.needsUpdate = true; }
  }
  pose({});
  const softSet = new Set(soft), _b = new THREE.Box3(), _m = new THREE.Box3();
  function bodyBox() { root.updateMatrixWorld(true); _b.makeEmpty(); root.traverse((m) => { if (!m.isMesh || softSet.has(m) || m.geometry.type === 'PlaneGeometry') return; _m.setFromObject(m); _b.union(_m); }); return _b.clone(); }
  const solid = (g) => { const out = []; g.children.forEach((m) => { if (m.isMesh && !softSet.has(m) && m.geometry.type !== 'PlaneGeometry') out.push(m); }); return out; };
  const PARTS = { torso: solid(torso), head: solid(head), armL: solid(armL), armR: solid(armR), legL: solid(legL), legR: solid(legR) };
  function parts() { root.updateMatrixWorld(true); const out = {}; for (const [k, ms] of Object.entries(PARTS)) out[k] = ms.map((m) => { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox, ob = new OBB(); ob.center.copy(bb.getCenter(new THREE.Vector3())); bb.getSize(ob.halfSize).multiplyScalar(0.5 * 0.94); ob.applyMatrix4(m.matrixWorld); return ob; }); return out; }
  return { root, pose, STEP, head, torso, height: 5.2 * SC, lieY: 0.5 * SC, bodyBox, parts, get selfOk() { return selfOk; }, name: o.name ?? '' };
}
export function blinkAt(t, times) { let b = 0; for (const k of times) b = Math.max(b, 1 - Math.abs((t - k) / 0.08)); return clamp(b * 1.4); }
export function autoBlink(t, seed = 1) { const r = rng(seed * 101), times = []; for (let x = 0.6 + r() * 2; x < 400; x += 2.5 + r() * 2) times.push(x); return blinkAt(t, times); }

// ---------- overlap / readability check ----------
export function overlapCheck(t, items, o = {}) {
  const out = [], allow = new Set((o.allow ?? []).map(([a, b]) => [a, b].sort().join('|'))), shrink = o.shrink ?? 0.12, boxes = [];
  for (const it of items) {
    if (it.hidden || (it.char && !it.char.root.visible)) continue;
    const b = it.char ? it.char.bodyBox() : new THREE.Box3().setFromObject(it.obj);
    if (it.char) { const s = b.getSize(new THREE.Vector3()); b.expandByVector(new THREE.Vector3(-s.x * shrink, -0.02, -s.z * shrink)); if (!it.air && !it.lying && b.min.y < (it.floor ?? 0) - 0.08) out.push(`${it.name} sinks into the floor`); }
    boxes.push({ it, b });
  }
  const P = new Map(); for (const { it } of boxes) if (it.char) P.set(it, it.char.parts());
  const solidObb = (b) => { const ob = new OBB(); ob.center.copy(b.getCenter(new THREE.Vector3())); b.getSize(ob.halfSize).multiplyScalar(0.5); return ob; };
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const A = boxes[i], B = boxes[j]; if (A.it.solid && B.it.solid) continue;
    if (allow.has([A.it.name, B.it.name].sort().join('|'))) continue;
    if (!A.b.clone().expandByScalar(0.3).intersectsBox(B.b)) continue;
    const pa = A.it.char ? P.get(A.it) : { obj: [solidObb(A.b)] }, pb = B.it.char ? P.get(B.it) : { obj: [solidObb(B.b)] };
    let hit = null;
    for (const [ka, la] of Object.entries(pa)) { for (const [kb, lb] of Object.entries(pb)) { if (la.some((x) => lb.some((y) => x.intersectsOBB(y)))) { hit = `${A.it.name}.${ka} goes through ${B.it.name}.${kb}`; break; } } if (hit) break; }
    if (hit) out.push(hit);
  }
  for (const { it } of boxes) if (it.char && !it.selfOk && !it.char.selfOk) { const p = P.get(it); for (const arm of ['armL', 'armR']) if (p[arm].some((x) => p.head.some((y) => x.intersectsOBB(y)))) out.push(`${it.name}.${arm} goes through own head`); }
  if (o.camera && o.capY !== undefined) {
    const band = o.capBand ?? 0.07;
    for (const { it } of boxes) if (it.char) { const v = new THREE.Vector3(); it.char.head.getWorldPosition(v); v.y += 0.3; v.project(o.camera); const sy = (1 - v.y) / 2, sx = (v.x + 1) / 2;
      if (v.z < 1 && sx > 0.25 && sx < 0.75 && Math.abs(sy - o.capY) < band) out.push(`${it.name}'s face is under the caption`); }
  }
  return out.map((m) => `t=${t.toFixed(2)} ${m}`);
}

// ---------- props ----------
export function tree(x, z, s = 1, seed = 1, still = false) {
  const r = rng(seed * 977), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = r() * 6.28;
  g.add(at(rbox(0.75, 3.8, 0.75, PAL.trunk, 0.1, { rough: 0.85, coat: 0, map: tex('wood', 2, 1) }), 0, 1.9, 0));
  g.add(rot(at(rbox(0.36, 1.3, 0.36, PAL.trunk, 0.08, { rough: 0.85, coat: 0 }), 0.55, 3.0, 0), 0, 0, -0.8));
  const crown = new THREE.Group(); crown.position.y = 3.4; crown.userData.dyn = !still; g.add(crown);
  [[0, 1.6, 0, 3.8, 2.6, 3.8], [1.7, 0.7, 0.4, 2.4, 1.8, 2.6], [-1.6, 0.9, -0.5, 2.6, 2.0, 2.4], [0.2, 0.6, 1.7, 2.4, 1.6, 2.0], [-0.2, 3.3, 0.1, 2.4, 1.6, 2.4], [0.4, 1.3, -1.8, 2.2, 1.8, 2.0], [1.0, 2.6, 0.9, 1.6, 1.2, 1.6]].forEach(([a, b, c, w, h, d], i) => {
    const m = rbox(w, h, d, PAL.leaf[i % 3], 0.22, { rough: 0.75, coat: 0.05, map: tex('leaf', 2, 2) }); m.rotation.y = (r() - 0.5) * 0.5; crown.add(at(m, a, b, c));
  });
  if (!still) g.userData.sway = (t) => { crown.rotation.z = 0.02 * Math.sin(t * 1.3 + seed); crown.rotation.x = 0.016 * Math.sin(t * 1.1 + seed * 2); };
  return g;
}
export function bush(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  [[0, 0.5, 0, 1.3, 1.0, 1.2], [0.75, 0.4, 0.1, 0.9, 0.8, 0.9], [-0.7, 0.38, -0.1, 0.9, 0.76, 0.8]].forEach(([a, b, c, w, h, d], i) => g.add(at(rbox(w * s, h * s, d * s, PAL.leaf[(i + 1) % 3], 0.16, { rough: 0.75, coat: 0.05, map: tex('leaf', 1, 1) }), a * s, b * s, c * s)));
  return g;
}
export function hedge(x, z, len, alongX = true) { return at(rbox(alongX ? len : 0.8, 1.1, alongX ? 0.8 : len, PAL.leaf[2], 0.16, { rough: 0.75, coat: 0.05, map: tex('leaf', Math.max(1, len / 1.5 | 0), 1) }), x, 0.55, z); }
export function flowers(x, z, color, n = 5, seed = 3) {
  const r = rng(seed), g = new THREE.Group(); g.position.set(x, 0, z);
  for (let i = 0; i < n; i++) {
    const fx = (r() - 0.5) * 1.8, fz = (r() - 0.5) * 1.0, h = 0.4 + r() * 0.25;
    g.add(at(cyl(0.03, 0.03, h, '#3a9a3a', { cast: false }), fx, h / 2, fz)); g.add(at(rbox(0.26, 0.1, 0.26, color, 0.05), fx, h + 0.04, fz)); g.add(at(rbox(0.11, 0.1, 0.11, '#ffe36e', 0.04, { cast: false }), fx, h + 0.09, fz));
  }
  return g;
}
export function lamp(x, z, side = 1) {
  const g = new THREE.Group(), c = '#2c3140'; g.position.set(x, 0, z);
  g.add(at(rbox(0.5, 0.5, 0.5, c, 0.08), 0, 0.25, 0)); g.add(at(cyl(0.1, 0.13, 6.2, c), 0, 3.4, 0));
  g.add(at(rbox(1.5, 0.14, 0.14, c, 0.05), -side * 0.65, 6.45, 0)); g.add(at(rbox(0.75, 0.3, 0.5, c, 0.1), -side * 1.3, 6.38, 0));
  g.add(at(rbox(0.55, 0.1, 0.36, '#fff3c4', 0.04, { emissive: '#ffe9a0', ei: 0.9, cast: false }), -side * 1.3, 6.2, 0));
  const b = decal(lamp.tex ??= logoTex({ fill: '#0E1630', bg: null, word: true, w: 384, h: 512 }), 0.96, 1.28); b.material.side = THREE.DoubleSide; b.position.set(side * 0.62, 4.6, 0); g.add(b);
  g.add(at(rbox(1.1, 0.06, 0.06, c, 0.02), side * 0.58, 5.27, 0)); g.add(at(rbox(1.1, 0.06, 0.06, c, 0.02), side * 0.58, 3.93, 0));
  return g;
}
export function mailbox(x, z, color = '#e63946') {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(at(rbox(0.16, 1.2, 0.16, '#f4f4f4', 0.04), 0, 0.6, 0)); g.add(at(rbox(0.44, 0.44, 0.85, color, 0.18), 0, 1.38, 0)); g.add(at(rbox(0.05, 0.34, 0.16, '#ffd23f', 0.02), 0.25, 1.6, 0.18));
  return g;
}
export function hydrant(x, z) {
  const g = new THREE.Group(), c = '#e02f2f'; g.position.set(x, 0, z);
  g.add(at(cyl(0.3, 0.32, 0.14, c), 0, 0.07, 0)); g.add(at(cyl(0.2, 0.22, 0.75, c), 0, 0.5, 0)); g.add(at(cyl(0.26, 0.26, 0.1, c), 0, 0.88, 0)); g.add(at(ball(0.2, c), 0, 0.93, 0)); g.add(at(rbox(0.12, 0.12, 0.12, '#c9ccd4', 0.03, { metal: 0.5 }), 0, 1.15, 0));
  for (const s of [-1, 1]) g.add(at(rbox(0.16, 0.2, 0.2, c, 0.05), s * 0.26, 0.58, 0)); g.add(at(rbox(0.24, 0.24, 0.16, c, 0.05), 0, 0.52, 0.24));
  return g;
}
export function bench(x, z, ry = 0) {
  const g = new THREE.Group(), w = { rough: 0.7, coat: 0.1, map: tex('wood', 1, 1) }; g.position.set(x, 0, z); g.rotation.y = ry;
  for (const k of [-0.22, 0, 0.22]) g.add(at(rbox(2.4, 0.08, 0.2, '#b9793d', 0.03, w), 0, 0.68, k)); for (const k of [0.95, 1.2, 1.45]) g.add(at(rbox(2.4, 0.2, 0.08, '#b9793d', 0.03, w), 0, k, -0.38));
  for (const s of [-1, 1]) { g.add(at(rbox(0.1, 0.68, 0.7, '#2c3140', 0.03), s * 1.0, 0.34, 0)); g.add(at(rbox(0.1, 0.95, 0.1, '#2c3140', 0.03), s * 1.0, 1.1, -0.4)); }
  return g;
}
export function bin(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(at(cyl(0.34, 0.28, 1.0, '#2f7d4f'), 0, 0.5, 0)); g.add(at(cyl(0.38, 0.38, 0.1, '#25633e'), 0, 1.03, 0)); g.add(at(rbox(0.3, 0.06, 0.3, '#1c1c22', 0.02), 0, 1.09, 0)); return g; }
export function fence(x, z0, z1, color = '#ffffff') {
  const g = new THREE.Group(), n = Math.round(Math.abs(z1 - z0) / 0.5), w = { map: tex('wood', 1, 1), rough: 0.6 };
  for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n); g.add(at(rbox(0.1, 1.0, 0.32, color, 0.04, w), x, 0.52, z)); g.add(rot(at(rbox(0.1, 0.23, 0.23, color, 0.03, w), x, 1.02, z), Math.PI / 4, 0, 0)); }
  [0.34, 0.78].forEach((y) => g.add(at(rbox(0.07, 0.12, Math.abs(z1 - z0), color, 0.03), x, y, (z0 + z1) / 2)));
  return g;
}
export function cloud(x, y, z, s = 1, seed = 1) {
  const r = rng(seed * 31), g = new THREE.Group(); g.position.set(x, y, z);
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#eef6ff', emissiveIntensity: 0.72, fog: false, envMapIntensity: 0 });
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(geo('cl', () => new RoundedBoxGeometry(1, 1, 1, 4, 0.3)), m); b.scale.set((5 + r() * 5) * s, (2.2 + r() * 1.6) * s, (4 + r() * 3) * s); b.position.set((i - 2) * 3.2 * s + r() * 2, r() * 1.4 * s, r() * 3 * s); g.add(b); }
  g.userData.x0 = x; return g;
}
export function room(scene, o = {}) {
  const g = new THREE.Group(), w = o.w ?? 12, d = o.d ?? 10, h = o.h ?? 5.2, wc = o.wall ?? '#dcd3c4', T = (m) => { g.add(m); return m; };
  T(at(rbox(w, 0.2, d, o.floor ?? '#a7713f', 0.02, { map: tex('planks', w / 3, d / 1.2), bump: 1.5, rough: 0.55, coat: 0.25, cast: false }), 0, -0.1, 0));
  T(at(rbox(w, h, 0.2, wc, 0.02, { map: tex('plaster', 3, 2), rough: 0.9, coat: 0 }), 0, h / 2, -d / 2));
  for (const s of [-1, 1]) T(at(rbox(0.2, h, d, wc, 0.02, { map: tex('plaster', 3, 2), rough: 0.9, coat: 0 }), s * w / 2, h / 2, 0));
  T(at(rbox(w, 0.2, d, shade(wc, 1.05), 0.02, { cast: false }), 0, h + 0.1, 0));
  T(at(rbox(w, 0.3, 0.06, '#f4f1ea', 0.02, { cast: false }), 0, 0.15, -d / 2 + 0.13)); for (const s of [-1, 1]) T(at(rbox(0.06, 0.3, d, '#f4f1ea', 0.02, { cast: false }), s * (w / 2 - 0.13), 0.15, 0));
  if (o.window) {
    const side = o.window === 'left' ? -1 : 0, wx = side ? side * (w / 2 - 0.08) : (o.winX ?? 1.5), wz = side ? -0.5 : -d / 2 + 0.08, ry = side ? Math.PI / 2 : 0;
    const win = new THREE.Group(); win.position.set(wx, 2.9, wz); win.rotation.y = ry; g.add(win);
    const sky = o.night ? '#1d3a78' : '#a9d6ff'; win.add(at(rbox(2.6, 2.0, 0.08, sky, 0.02, { emissive: sky, ei: o.night ? 0.8 : 1.2, cast: false }), 0, 0, 0.02));
    for (const [x, y, ww, hh] of [[0, 1.05, 2.8, 0.16], [0, -1.05, 2.8, 0.16], [-1.36, 0, 0.16, 2.2], [1.36, 0, 0.16, 2.2], [0, 0, 0.1, 2.0], [0, 0, 2.6, 0.1]]) win.add(at(rbox(ww, hh, 0.22, '#f4f1ea', 0.03), x, y, 0.1));
  }
  scene.add(g); return { group: g, floorY: 0 };
}
export function poster(tex, w = 1.6, h = 2.0, o = {}) {
  const g = new THREE.Group(); g.add(rbox(w, h, 0.04, '#f7f7f2', 0.02, { cast: false }));
  const p = decal(tex, w * 0.86, h * 0.72); p.position.set(0, h * 0.08, 0.026); g.add(p);
  if (o.pin !== false) g.add(at(ball(0.11, '#d81e2c', { coat: 1, rough: 0.2 }), 0, h * 0.42, 0.1));
  return g;
}
export function house(x, z, i = 0, face = -1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = face < 0 ? Math.PI : 0;
  const wall = PAL.house[i % PAL.house.length], roofC = PAL.roof[i % PAL.roof.length], W = 7, H = 4.6, D = 8.5, two = i % 3 === 1, brick = i % 2 === 0, hh = two ? H + 3.4 : H, trim = '#ffffff';
  const wm = brick ? { map: tex('brick', 4, Math.round(hh / 0.62)), bump: 2, rough: 0.8, coat: 0 } : { map: tex('siding', 1, Math.round(hh / 1.5)), bump: 1.5, rough: 0.6, coat: 0.1 };
  g.add(at(rbox(W + 0.2, 0.5, D + 0.2, '#b9bdc8', 0.06, { map: tex('speckle', 3, 1) }), 0, 0.2, 0));
  g.add(at(rbox(W - 0.2, hh, D - 0.2, wall, 0.05, wm), 0, 0.4 + hh / 2, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(rbox(0.3, hh, 0.3, trim, 0.05), sx * (W / 2 - 0.12), 0.4 + hh / 2, sz * (D / 2 - 0.12)));
  if (two) g.add(at(rbox(W - 0.05, 0.22, D - 0.05, trim, 0.05), 0, 0.4 + H, 0));
  const sh = new THREE.Shape(); sh.moveTo(-W / 2 - 0.7, 0); sh.lineTo(W / 2 + 0.7, 0); sh.lineTo(0, 3.2); sh.closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: D + 1.2, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2 });
  const roof = shadowed(new THREE.Mesh(rg, mat(roofC, { rough: 0.75, coat: 0, map: tex('shingle', 0.5, 0.42), bump: 2 }))); roof.position.set(0, 0.4 + hh, -(D + 1.2) / 2); g.add(roof);
  for (const s of [-1, 1]) g.add(at(rbox(0.2, 0.26, D + 1.5, trim, 0.05), s * (W / 2 + 0.72), 0.4 + hh + 0.02, 0));
  g.add(at(rbox(0.95, 2.4, 0.95, '#a8553a', 0.05, { map: tex('brick', 1, 4), bump: 2, rough: 0.85, coat: 0 }), -1.7, hh + 2.3, -1.8)); g.add(at(rbox(1.15, 0.22, 1.15, '#8b8f99', 0.05), -1.7, hh + 3.55, -1.8));
  const fx = W / 2 - 0.08, dc = ['#3d5a80', '#9c2f2f', '#2f6b4f', '#6b4a2f'][i % 4];
  g.add(at(rbox(0.2, 2.8, 1.7, trim, 0.05), fx, 1.8, 0)); g.add(at(rbox(0.24, 2.5, 1.36, dc, 0.05), fx + 0.03, 1.68, 0));
  for (const [py, pz] of [[1.0, -0.33], [1.0, 0.33], [1.95, -0.33], [1.95, 0.33]]) g.add(at(rbox(0.06, 0.7, 0.46, shade(dc, 0.8), 0.03, { cast: false }), fx + 0.14, py, pz));
  g.add(at(rbox(0.06, 0.34, 0.9, '#bfe9ff', 0.03, { rough: 0.1, coat: 1, emissive: '#6fc3ff', ei: 0.2, cast: false }), fx + 0.15, 2.62, 0)); g.add(at(ball(0.08, '#ffd23f', { metal: 0.7, rough: 0.25 }), fx + 0.22, 1.5, 0.5));
  g.add(at(rbox(2.0, 0.3, 3.6, '#d9dce4', 0.06, { map: tex('speckle', 1, 1) }), fx + 1.0, 0.3, 0)); g.add(at(rbox(0.7, 0.16, 2.6, '#c9ccd4', 0.05), fx + 2.2, 0.1, 0)); g.add(at(rbox(0.8, 0.04, 1.2, '#8a5a33', 0.02, { cast: false }), fx + 0.7, 0.47, 0));
  for (const s of [-1, 1]) g.add(at(rbox(0.22, 2.75, 0.22, trim, 0.05), fx + 1.8, 1.82, s * 1.6));
  g.add(at(rbox(2.3, 0.2, 3.9, roofC, 0.06, { rough: 0.75 }), fx + 0.95, 3.3, 0)); g.add(at(rbox(0.14, 0.26, 0.2, '#fff3c4', 0.04, { emissive: '#ffe9a0', ei: 0.8, cast: false }), fx + 0.12, 2.5, 1.15));
  g.add(at(rbox(4.4, 0.1, 1.5, '#e4dccb', 0.04, { cast: false, map: tex('speckle', 2, 1) }), fx + 4.4, 0.03, 0));
  const win = (wz, wy) => {
    g.add(at(rbox(0.2, 1.8, 1.7, trim, 0.05), fx, wy, wz)); g.add(at(rbox(0.22, 1.5, 1.4, '#a9dcff', 0.03, { rough: 0.2, coat: 0.6, emissive: '#6fc3ff', ei: 0.22 }), fx + 0.02, wy, wz));
    g.add(at(rbox(0.25, 1.5, 0.08, trim, 0.02), fx + 0.03, wy, wz)); g.add(at(rbox(0.25, 0.08, 1.4, trim, 0.02), fx + 0.03, wy, wz));
    for (const s of [-1, 1]) g.add(at(rbox(0.1, 1.7, 0.5, dc, 0.03, { map: tex('siding', 1, 5), bump: 1 }), fx + 0.06, wy, wz + s * 1.14));
    g.add(at(rbox(0.46, 0.3, 1.8, '#9a5a34', 0.06, { map: tex('wood', 1, 1) }), fx + 0.24, wy - 1.08, wz));
    [-0.55, -0.18, 0.2, 0.56].forEach((o, k) => g.add(at(rbox(0.26, 0.24, 0.26, ['#3b8f3c', '#c9b458', '#e8e4da', '#4a9e47'][(k + i) % 4], 0.08), fx + 0.26, wy - 0.84, wz + o)));
  };
  win(-2.6, 2.45); win(2.6, 2.45); if (two) { win(-2.6, 6.0); win(2.6, 6.0); win(0, 6.0); }
  if (!brick) {
    const gz = D / 2 + 2.4; g.add(at(rbox(5.6, 3.5, 4.8, wall, 0.05, { map: tex('siding', 1, 2), bump: 1.5, rough: 0.6, coat: 0.1 }), -0.4, 0.4 + 1.75, gz)); g.add(at(rbox(6.0, 0.3, 5.2, roofC, 0.08, { rough: 0.75 }), -0.4, 4.05, gz));
    g.add(at(rbox(0.2, 2.9, 4.0, trim, 0.05), 2.32, 1.85, gz)); g.add(at(rbox(0.24, 2.6, 3.7, '#eef0f4', 0.04, { map: tex('siding', 1, 2), bump: 2 }), 2.36, 1.72, gz));
    g.add(at(rbox(5.3, 0.1, 3.9, '#c9ccd4', 0.04, { cast: false, map: tex('speckle', 2, 2) }), 2.4 + 2.65 + 0.9, 0.03, gz));
  }
  return g;
}
export function car(color = '#ff4d4d', s = 0.88) {
  const g = new THREE.Group(), b = new THREE.Group(); b.scale.setScalar(s); g.add(b);
  const body = { coat: 1, rough: 0.22 }, glass = { rough: 0.2, coat: 0.6 }, dk = '#23262f';
  b.add(at(rbox(2.5, 0.95, 5.2, color, 0.28, body), 0, 0.95, 0)); b.add(at(rbox(2.2, 0.95, 2.7, color, 0.3, body), 0, 1.8, -0.3));
  b.add(at(rbox(2.24, 0.6, 2.2, '#9fd0ea', 0.16, glass), 0, 1.84, -0.3)); b.add(at(rbox(1.9, 0.6, 2.74, '#9fd0ea', 0.16, glass), 0, 1.84, -0.3)); b.add(at(rbox(2.26, 0.66, 0.14, color, 0.05, body), 0, 1.84, -0.3));
  [-1, 1].forEach((k) => { b.add(at(rbox(0.5, 0.26, 0.1, '#fff7c2', 0.05, { emissive: '#fff2a8', ei: 1.2 }), k * 0.8, 1.05, 2.58)); b.add(at(rbox(0.5, 0.22, 0.1, '#ff2a2a', 0.05, { emissive: '#ff0000', ei: 0.6 }), k * 0.8, 1.05, -2.58)); });
  b.add(at(rbox(2.6, 0.26, 0.3, dk, 0.08), 0, 0.6, 2.55)); b.add(at(rbox(2.6, 0.26, 0.3, dk, 0.08), 0, 0.6, -2.55));
  const wheels = [];
  [[-1, 1.6], [1, 1.6], [-1, -1.6], [1, -1.6]].forEach(([k, z]) => {
    const w = new THREE.Group(); w.position.set(k * 1.22, 0.52, z);
    w.add(rot(cyl(0.52, 0.52, 0.42, '#1d1f26', { rough: 0.85, coat: 0 }), 0, 0, Math.PI / 2)); w.add(rot(cyl(0.28, 0.28, 0.46, '#dfe3ea', { metal: 0.6, rough: 0.28 }), 0, 0, Math.PI / 2));
    b.add(w); wheels.push(w);
  });
  g.userData.roll = (dist) => wheels.forEach((w) => { w.rotation.x = dist / (0.52 * s); });
  return g;
}

// ---------- town ----------
export function buildTown(scene, o = {}) {
  const z0 = o.z0 ?? -95, z1 = o.z1 ?? 45, L = z1 - z0, zc = (z0 + z1) / 2, sways = [], r = rng(o.seed ?? 7), clear = o.clear ?? [1e9, 1e9];
  const T = new THREE.Group(); scene.add(T);
  const add = (m) => { T.add(m); if (m.userData.sway) sways.push(m.userData.sway); return m; };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), mat(PAL.grass, { rough: 0.95, coat: 0, map: tex('grass', 110, 110) })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; T.add(ground);
  add(at(rbox(8, 0.3, L, PAL.road, 0.02, { rough: 0.9, coat: 0, cast: false, map: tex('speckle', 3, 50) }), -4, -0.1, zc));
  for (let z = z0 + 2; z < z1; z += 5) add(at(rbox(0.2, 0.04, 2.4, PAL.line, 0.01, { cast: false }), -4, 0.06, z));
  for (const cz of [-12, -72]) for (let x = -7.5; x < 0; x += 1) add(at(rbox(0.55, 0.04, 2.8, '#f1f1f1', 0.01, { cast: false }), x, 0.06, cz));
  [1, -1].forEach((side) => {
    const sx = side > 0 ? 0 : -8, X = (d) => sx + side * d;
    add(at(rbox(0.5, 0.42, L, PAL.curb, 0.07, { map: tex('speckle', 1, 60) }), X(0.25), 0.05, zc));
    for (let z = z0; z < z1; z += 3) add(at(rbox(2.86, 0.3, 2.92, PAL.walk, 0.05, { rough: 0.75, coat: 0.05, map: tex('speckle', 2, 2) }), X(1.95), 0.08, z + 1.5));
    for (let k = 0, z = z0 + 10; z < z1 - 8; z += 20, k++) {
      const idx = k + (side > 0 ? 0 : 3), sg = -side, Z = (s) => z + sg * s, garage = idx % 2 === 1, free = (zz) => !(side > 0 && zz > clear[0] && zz < clear[1]);
      add(house(X(11.2), z, idx, -side));
      add(mailbox(X(3.85), Z(-1.5), ['#8f3a3a', '#3f5670', '#6b6f78'][idx % 3]));
      add(fence(X(3.75), Z(-9.6), Z(-2.0))); add(fence(X(3.75), Z(2.0), Z(garage ? 4.4 : 9.6)));
      add(tree(X(6.0), Z(-6.6), 1.05 + r() * 0.3, idx + 3)); if (!garage) add(tree(X(6.4), Z(7.2), 0.9 + r() * 0.25, idx + 31));
      add(bush(X(7.3), Z(-1.5), 1.0)); add(bush(X(7.3), Z(1.5), 0.9)); add(hedge(X(7.2), Z(-10), 6.6));
      add(flowers(X(4.7), Z(-3.4), ['#d98a9a', '#ece8dd', '#d9a441', '#9a86b8'][idx % 4], 4, idx + 11)); if (idx % 2) add(flowers(X(4.9), Z(3.2), ['#d9a441', '#d98a9a', '#ece8dd'][idx % 3], 3, idx + 23));
      if (garage && idx % 4 === 1) { const pc = car(['#3a86ff', '#f4f4f4', '#ffb703', '#2a9d8f'][k % 4]); pc.position.set(X(6.3), 0.05, Z(6.65)); pc.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; add(pc); }
      if (free(Z(-10))) add(lamp(X(0.75), Z(-10), side));
      if (free(Z(9.2))) add(hydrant(X(0.7), Z(9.2)));
      if (k % 2 === 0 && free(Z(-8.2))) { add(bench(X(3.0), Z(-7.6), side > 0 ? -Math.PI / 2 : Math.PI / 2)); add(bin(X(3.0), Z(-9.4))); }
      add(tree(X(19), Z(4), 1.4 + r() * 0.5, idx + 50, true)); add(tree(X(24), Z(-6), 1.3 + r() * 0.6, idx + 70, true));
    }
  });
  const hall = new THREE.Group(), bk = (rx, ry) => ({ map: tex('brick', rx, ry), bump: 2, rough: 0.8, coat: 0 }); hall.position.set(-4, 0, z0 - 9);
  hall.add(at(rbox(26, 9, 9, '#f2dcae', 0.1, bk(14, 14)), 0, 4.5, 0)); hall.add(at(rbox(27, 0.9, 10, '#b23a2f', 0.15), 0, 9.3, 0)); hall.add(at(rbox(6, 9, 6, '#f2dcae', 0.1, bk(4, 14)), 0, 13.5, 0));
  hall.add(rot(at(cyl(1.7, 1.7, 0.3, '#ffffff'), 0, 14.2, 3.05), Math.PI / 2, 0, 0));
  const cone = shadowed(new THREE.Mesh(new THREE.ConeGeometry(4.8, 5, 4), mat('#b23a2f'))); cone.rotation.y = Math.PI / 4; hall.add(at(cone, 0, 20.4, 0));
  hall.add(at(rbox(4, 5.5, 0.4, '#3d5a80', 0.1), 0, 2.75, 4.5));
  for (let i = -2; i <= 2; i++) if (i) hall.add(at(rbox(2.4, 3, 0.3, '#a9dcff', 0.08, { rough: 0.1, coat: 1, emissive: '#6fc3ff', ei: 0.25 }), i * 5, 5, 4.5));
  T.add(hall);
  [[-80, -160, 70], [50, -185, 90], [135, -125, 60], [-150, -95, 55], [10, -240, 120]].forEach(([x, z, s], i) => { for (let k = 0; k < 3; k++) T.add(at(rbox(s * (2 - k * 0.55), s * 0.16, s * (1.6 - k * 0.45), ['#4f9a45', '#478f40', '#58a44c'][(i + k) % 3], 2, { rough: 0.95, coat: 0, cast: false }), x + k * s * 0.1, s * 0.16 * k + s * 0.04, z)); });
  const clouds = [[-40, 46, -120, 1.6], [35, 54, -150, 2], [-8, 60, -190, 2.4], [70, 40, -90, 1.3], [-90, 50, -160, 1.8], [10, 38, -80, 1.0]].map(([x, y, z, s], i) => { const c = cloud(x, y, z, s, i + 1); scene.add(c); return c; });
  bake(T);
  return { update(t) { sways.forEach((f) => f(t)); clouds.forEach((c, i) => { c.position.x = c.userData.x0 + t * (0.8 + i * 0.15); }); } };
}

// ---------- stage ----------
export function makeStage(canvas, W, H, o = {}) {
  const renderer = o.renderer ?? new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = o.exposure ?? (o.night ? 1.15 : 1.05);
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(o.fog ?? (o.night ? '#0d1a3a' : '#c4e4ff'), o.indoor ? 200 : 70, 560);
  const sky1 = o.sky1 ?? (o.night ? '#0a1636' : PAL.sky1), sky2 = o.sky2 ?? (o.night ? '#223a74' : PAL.sky2);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(sky1) }, bot: { value: new THREE.Color(sky2) } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 p; void main(){ float h = clamp(normalize(p).y*1.6+0.08,0.,1.); gl_FragColor = vec4(mix(bot, top, pow(h,0.7)),1.); }',
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMat); scene.add(sky);
  const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(sky.geometry, skyMat));
  const gnd = new THREE.Mesh(new THREE.CircleGeometry(480, 32), new THREE.MeshBasicMaterial({ color: o.night ? '#1a2440' : '#a9b58f' })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -2; envScene.add(gnd);
  const sunDir = new THREE.Vector3(...(o.sun ?? (o.night ? [-0.5, 0.55, 0.35] : [-0.62, 0.66, 0.52]))).normalize();
  const blob = new THREE.Mesh(new THREE.SphereGeometry(60, 16, 12), new THREE.MeshBasicMaterial({ color: o.night ? new THREE.Color(0.8, 1.0, 1.8) : new THREE.Color(3.2, 2.9, 2.3) })); blob.position.copy(sunDir).multiplyScalar(400); envScene.add(blob);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(envScene, 0.02).texture; scene.environmentIntensity = o.env ?? (o.night ? 0.35 : 0.5);
  scene.add(new THREE.HemisphereLight(o.night ? '#5a78c8' : '#bcd8ff', o.night ? '#1a2040' : '#d9c8a2', o.hemi ?? (o.night ? 1.1 : o.indoor ? 0.75 : 0.5)));
  const rim = new THREE.DirectionalLight(o.night ? '#7fa6ff' : '#a8caff', o.rim ?? 0.7); rim.position.set(0.7, 0.55, -0.8); scene.add(rim);
  const sun = new THREE.DirectionalLight(o.night ? '#b8ccff' : o.indoor ? '#fff0d8' : '#ffe3b3', o.sunI ?? (o.night ? 2.4 : o.indoor ? 2.2 : 3.6)); sun.castShadow = true;
  sun.shadow.mapSize.set(o.shadow ?? 4096, o.shadow ?? 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2.5;
  const sb = o.shadowBox ?? 30, sc = sun.shadow.camera; sc.left = -sb; sc.right = sb; sc.top = sb; sc.bottom = -sb; sc.near = 1; sc.far = 260;
  scene.add(sun); scene.add(sun.target);
  if (o.indoor) { const ceil = new THREE.PointLight(o.night ? '#8aa4ee' : '#fff2dc', o.night ? 14 : 18, 30, 1.4); ceil.position.set(0, 4.6, 1); scene.add(ceil); }
  const camera = new THREE.PerspectiveCamera(o.fov ?? 46, W / H, 0.05, 900);
  const rt = new THREE.WebGLRenderTarget(W, H, { samples: o.msaa ?? 4, type: THREE.HalfFloatType });
  const composer = new EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  if (o.ao !== false) {
    const ao = new GTAOPass(scene, camera, W, H); ao.blendIntensity = 1.0;
    ao.updateGtaoMaterial({ radius: 0.5, distanceExponent: 1.2, thickness: 1.2, scale: 1.45, samples: 12, screenSpaceRadius: false });
    ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
    composer.addPass(ao);
  }
  composer.addPass(new ShaderPass({
    uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); gl_FragColor = vec4(clamp(c.rgb, 0., 2.5), 1.); }',
  }));
  let bokeh = null;
  if (o.dof) { bokeh = new BokehPass(scene, camera, { focus: 6, aperture: 0.0, maxblur: 0.008 }); composer.addPass(bokeh); }
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), o.bloom ?? 0.18, 0.7, 0.9));
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: o.sat ?? 1.03 }, vig: { value: o.vig ?? 0.3 }, sepia: { value: 0 }, tint: { value: new THREE.Color(o.night ? '#dfe6ff' : '#ffffff') } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat; uniform float vig; uniform float sepia; uniform vec3 tint; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(.2126,.7152,.0722)); c.rgb = mix(vec3(l), c.rgb, sat); c.rgb = (c.rgb-.5)*1.07+.5; c.rgb += (l-.5)*vec3(.025,.008,-.03); c.rgb *= tint; vec3 sp = vec3(l*1.07+.06, l*.93+.03, l*.72); c.rgb = mix(c.rgb, sp, sepia); vec2 d = vUv-.5; c.rgb *= 1. - (vig + sepia*.25)*smoothstep(.35,.95,length(d)*1.25); gl_FragColor = c; }',
  });
  composer.addPass(grade);
  function aim(focus) { sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(sunDir, 120); sun.target.updateMatrixWorld(); }
  function focus(dist, aperture = 0.0012, maxblur = 0.008) { if (!bokeh) return; bokeh.uniforms.focus.value = dist; bokeh.uniforms.aperture.value = aperture; bokeh.uniforms.maxblur.value = maxblur; }
  function setGrade(g = {}) { if (g.sepia !== undefined) grade.uniforms.sepia.value = g.sepia; if (g.sat !== undefined) grade.uniforms.sat.value = g.sat; if (g.vig !== undefined) grade.uniforms.vig.value = g.vig; if (g.tint) grade.uniforms.tint.value.set(g.tint); }
  return { renderer, scene, camera, composer, sun, aim, focus, grade: setGrade, render() { composer.render(); } };
}
export function handheld(t, amt = 0.04, seed = 3) { return new THREE.Vector3(wobble(t, seed, 0.5) * amt, wobble(t, seed + 1, 0.45) * amt * 0.7, wobble(t, seed + 2, 0.4) * amt * 0.5); }

// ---------- captions: ONE word at a time, lowercase, Nunito Black, lime-yellow, thick black outline, always at y = 0.62 ----------
export function drawWordCaptions(ctx, W, H, t, words, o = {}) {
  let cur = null; for (let i = 0; i < words.length; i++) { const w = words[i], next = words[i + 1]; const end = next ? Math.min(next.s, w.e + 0.35) : w.e + 0.4; if (t >= w.s && t < end) { cur = w; break; } }
  if (!cur) return;
  const word = (cur.w ?? cur.text).replace(/^[^\w']+|[^\w'!?]+$/g, '').toLowerCase(); if (!word) return;
  const hot = (o.hot ?? []).includes(word), y = (o.y ?? 0.62) * H, base = (o.size ?? 0.1) * W * (hot ? 1.15 : 1);
  const k = backOut((t - cur.s) / 0.12), s = 0.72 + 0.28 * k;
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s);
  let size = base; ctx.font = `900 ${size}px Nunito, "Arial Rounded MT Bold", Arial Black, sans-serif`; const mw = W * 0.86, tw = ctx.measureText(word).width; if (tw > mw) { size *= mw / tw; ctx.font = `900 ${size}px Nunito, Arial Black, sans-serif`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(word, size * 0.03, size * 0.09);
  ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#0b0b0f'; ctx.strokeText(word, 0, 0);
  ctx.fillStyle = hot ? (o.hotColor ?? PAL.amber) : (o.color ?? '#e8f23c'); ctx.fillText(word, 0, 0);
  ctx.restore();
}
