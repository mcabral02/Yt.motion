// Village lab 3 — "Rubber Hose" (Cuphead / 1930s cartoon-like art direction, original designs).
// PROCESS: frame-by-frame 2D drawing in canvas, no 3D renderer. Layout is projected from a simple 3D street so perspective holds,
// then every shape is re-drawn each drawing as hand-inked vector (line boil), painted with watercolor-textured flat fills.
// Animated "on twos" (12 drawings/s). Everything bounces on the beat: houses sway like rubber, the sun has a face, the boy struts
// with noodle limbs, pie-cut eyes and white gloves. Film pass: sepia grade, grain, dust, scratches, flicker, gate weave, vignette.
import { rnd, smooth, tag } from './vil_common.js';
export const FPS = 30, DURATION = 4;
const INK = '#1d1510';

export function build(gl, W, H) {
  const ctx = gl.getContext('2d', { willReadFrequently: true }); gl.width = W; gl.height = H; const S = W / 540;
  // paper / watercolor texture (made once)
  const paper = document.createElement('canvas'); paper.width = W; paper.height = H; { const g = paper.getContext('2d'), r = rnd(9); g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
    for (let k = 0; k < 900; k++) { const x = r() * W, y = r() * H, rad = (10 + r() * 60) * S, gr = g.createRadialGradient(x, y, 0, x, y, rad), v = r() < 0.5 ? 255 : 0; gr.addColorStop(0, `rgba(${v},${v},${v},${0.05 + r() * 0.05})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.1})`; g.fillRect(r() * W, r() * H, S * (1 + r() * 2), S * (1 + r() * 2)); } }
  // camera / projection
  const camZ = 6, camY = 1.7, f = H * 0.95, horizon = H * 0.47;
  const P = (x, y, z) => { const d = camZ - z; return [W / 2 + f * x / d, horizon - f * (y - camY) / d, f / d]; };
  let D = 0, beat = 0; // drawing index, beat phase
  const n2 = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7 + D * 74.7) * 43758.5453; return v - Math.floor(v) - 0.5; };
  const jit = (x, y, k = 1.3) => [x + n2(x, y) * k * S, y + n2(y, x) * k * S];
  // inked polygon with boil + painted fill
  function shape(pts, fill, lw = 2.6, close = true) { ctx.beginPath(); pts.forEach(([x, y], i) => { const [a, b] = jit(x, y); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); if (close) ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw * S; ctx.strokeStyle = INK; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); } }
  function blob(x, y, rx, ry, fill, lw = 2.6, rot = 0) { ctx.beginPath(); const n = 20; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, wob = 1 + n2(i, x) * 0.04; const px = x + Math.cos(a) * rx * wob, py = y + Math.sin(a) * ry * wob; const c = Math.cos(rot), s = Math.sin(rot);
    const qx = x + (px - x) * c - (py - y) * s, qy = y + (px - x) * s + (py - y) * c; i ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy); } ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw * S; ctx.strokeStyle = INK; ctx.stroke(); } }
  function curve(pts, w, col = INK) { ctx.beginPath(); const [a, b] = jit(...pts[0]); ctx.moveTo(a, b); if (pts.length === 3) ctx.quadraticCurveTo(...jit(...pts[1]), ...jit(...pts[2])); else ctx.bezierCurveTo(...jit(...pts[1]), ...jit(...pts[2]), ...jit(...pts[3])); ctx.lineWidth = w * S; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); }

  // ---------- world (projected, rubbery) ----------
  const r0 = rnd(31), houses = [];
  const pals = [['#e9d8b4', '#b8483a'], ['#e6cfa0', '#4f7f8a'], ['#efdcb8', '#c98a3a'], ['#dccaa6', '#6f8a4a'], ['#ead2b8', '#9a4a5a']];
  for (const side of [-1, 1]) { let z = 2.5 - (side > 0 ? 1.2 : 0); let i = side > 0 ? 2 : 0; while (z > -40) { const w = 2.8 + r0() * 1.2, h = 2.8 + r0() * 1.8, d = 3; houses.push({ side, z1: z, z2: z - w, h, d, rh: 1.2 + r0() * 0.9, pal: pals[i++ % 5], ph: r0() * 6, win: r0() < 0.5 }); z -= w + 0.6 + r0() * 0.6; } }
  houses.sort((a, b) => a.z1 - b.z1); // far first
  const sway = (x, y, z, hh, ph) => { const k = Math.pow(Math.max(0, y) / hh, 1.6); return [x + Math.sin(beat * Math.PI * 2 + ph) * 0.38 * k, y * (1 + 0.045 * Math.sin(beat * Math.PI * 4 + ph)), z]; };
  function drawHouse(hs) {
    const { side, z1, z2, h, d, rh, pal, ph } = hs, xi = side * 2.7, xo = side * (2.7 + d), T = (x, y, z) => P(...sway(x, y, z, h + rh, ph));
    // front face (toward camera) at z1: wall + gable
    const xm = (xi + xo) / 2;
    shape([T(xi, 0, z1), T(xo, 0, z1), T(xo, h, z1), T(xm, h + rh, z1), T(xi, h, z1)], pal[0]);
    // street-side wall
    shape([T(xi, 0, z1), T(xi, 0, z2), T(xi, h, z2), T(xi, h, z1)], shade(pal[0], 0.86));
    // roof slope seen from the street
    shape([T(xi - side * 0.25, h - 0.1, z1 + 0.3), T(xi - side * 0.25, h - 0.1, z2 - 0.3), T(xm, h + rh, z2 - 0.3), T(xm, h + rh, z1 + 0.3)], pal[1]);
    for (let k = 1; k < 4; k++) { const u = k / 4; const a = T(xi - side * 0.25 + (xm - xi + side * 0.25) * u, h - 0.1 + (rh + 0.1) * u, z1 + 0.3), b = T(xi - side * 0.25 + (xm - xi + side * 0.25) * u, h - 0.1 + (rh + 0.1) * u, z2 - 0.3); shape([a, b], null, 1.6, false); }
    // door + windows on the street wall
    const L = (zz, y) => T(xi, y, zz), zc = z1 - (z1 - z2) * 0.3, dw = 0.45;
    const door = []; for (let k = 0; k <= 10; k++) { const a = Math.PI * k / 10; door.push(L(zc + Math.cos(a) * dw, 1.3 + Math.sin(a) * dw)); } shape([L(zc - dw, 0), ...door.reverse(), L(zc + dw, 0)], '#7a4a2e');
    const kn = L(zc - dw * 0.6, 0.85); blob(kn[0], kn[1], 3 * kn[2] / 100, 3 * kn[2] / 100, '#e8c050', 1.2);
    const win = (zz, y) => { shape([L(zz - 0.35, y - 0.4), L(zz + 0.35, y - 0.4), L(zz + 0.35, y + 0.4), L(zz - 0.35, y + 0.4)], '#2a3a40'); shape([L(zz, y - 0.4), L(zz, y + 0.4)], null, 2, false); shape([L(zz - 0.35, y), L(zz + 0.35, y)], null, 2, false);
      const g = L(zz - 0.18, y + 0.2); blob(g[0], g[1], g[2] * 0.06, g[2] * 0.08, '#d8e8e0', 0); shape([L(zz - 0.45, y - 0.45), L(zz + 0.45, y - 0.45), L(zz + 0.45, y - 0.6), L(zz - 0.45, y - 0.6)], '#8a5a3a', 1.8);
      for (let k = 0; k < 4; k++) { const fl = L(zz - 0.33 + k * 0.22, y - 0.38); blob(fl[0], fl[1], fl[2] * 0.06, fl[2] * 0.06, ['#e05a4a', '#f2d24a', '#ffffff', '#e05a4a'][k], 1.2); } };
    win(z1 - (z1 - z2) * 0.72, 1.4); if (h > 3.4) { win(z1 - (z1 - z2) * 0.3, h - 0.8); win(z1 - (z1 - z2) * 0.72, h - 0.8); }
    // round window on the gable
    const gw = T(xm, h + rh * 0.4, z1); blob(gw[0], gw[1], gw[2] * 0.22, gw[2] * 0.22, '#2a3a40', 2.2); blob(gw[0] - gw[2] * 0.06, gw[1] - gw[2] * 0.06, gw[2] * 0.05, gw[2] * 0.05, '#d8e8e0', 0);
    // chimney with puffing smoke rings
    const ch = [xm + side * 0.6, h + rh * 0.55, z1 - 0.8]; shape([T(ch[0] - 0.2, ch[1], ch[2]), T(ch[0] + 0.2, ch[1], ch[2]), T(ch[0] + 0.22, ch[1] + 1.0, ch[2]), T(ch[0] - 0.22, ch[1] + 1.0, ch[2])], '#9a5a44');
    for (let k = 0; k < 3; k++) { const u = (beat * 1.0 + k / 3 + ph) % 1; const s = T(ch[0] + Math.sin(u * 6 + ph) * 0.3, ch[1] + 1.2 + u * 2.2, ch[2]); blob(s[0], s[1], s[2] * (0.18 + u * 0.3), s[2] * (0.15 + u * 0.25), '#f4ecdc', 2); }
  }
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k)); return `rgb(${c})`; }

  // ---------- the boy (rubber hose) ----------
  function boy(x, y, sc, t) {
    const ph = beat * Math.PI * 2 * 2, bounce = Math.abs(Math.sin(ph / 2)) * 14 * sc, step = Math.sin(ph / 2);
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    const by = -bounce / sc, sq = 1 + 0.06 * Math.cos(ph); // squash & stretch
    // legs: noodle curves to big shoes
    for (const s of [-1, 1]) { const lift = Math.max(0, s * step) * 26, fx = s * 18 + s * step * -6; const hx = s * 10;
      curve([[hx, by - 70], [hx + s * 10, by - 40], [fx, -lift - 12]], 9); blob(fx + s * 8, -lift - 6, 19, 11, '#7a3e22', 2.6, s * 0.15 - step * 0.2 * s); blob(fx + s * 12, -lift - 10, 6, 3, '#b8784a', 0); }
    // body: pear shirt + shorts
    ctx.save(); ctx.translate(0, by - 72); ctx.scale(1 / sq, sq);
    shape([[-24, -46], [24, -46], [34, 6], [-34, 6]], '#3f8f8a'); shape([[-30, 0], [30, 0], [28, 16], [6, 16], [0, 8], [-6, 16], [-28, 16]], '#6a4a3a');
    blob(0, -20, 4, 4, '#f0e0b0', 1.6); blob(0, -6, 4, 4, '#f0e0b0', 1.6);
    // arms: noodle hoses swinging, white 4-finger gloves
    for (const s of [-1, 1]) { const sw = -s * step; const hx = s * 46 + sw * 6, hy = -6 - sw * 22 * s * s; curve([[s * 22, -38], [s * 44, -40 + sw * 10], [hx, hy]], 9); glove(hx, hy, s, sw); }
    // scarf
    shape([[-20, -50], [20, -50], [18, -40], [-18, -40]], '#c94a36', 2.4); curve([[14, -44], [36 - step * 6, -50 + step * 4], [44 - step * 8, -36]], 9, '#c94a36');
    ctx.restore();
    // head: big round, tilts on the beat
    ctx.save(); ctx.translate(0, by - 165); ctx.rotate(0.08 * Math.sin(ph / 2)); ctx.scale(sq, 1 / sq);
    blob(-48, 6, 12, 15, '#f2c8a4'); blob(48, 6, 12, 15, '#f2c8a4');
    blob(0, 0, 50, 48, '#f2c8a4', 3);
    // hair: blond swoop + back tuft + curl that bounces
    ctx.beginPath(); ctx.moveTo(-50, 2); ctx.bezierCurveTo(-56, -48, 40, -70, 52, -6); ctx.bezierCurveTo(38, -24, 14, -30, 4, -22); ctx.bezierCurveTo(-6, -34, -30, -26, -50, 2); ctx.fillStyle = '#f2c44a'; ctx.fill(); ctx.lineWidth = 3 * S / S; ctx.strokeStyle = INK; ctx.stroke();
    curve([[-10, -50], [-4, -84 - 6 * Math.cos(ph)], [18, -76], [10, -60]], 7, INK); curve([[-10, -50], [-4, -82 - 6 * Math.cos(ph)], [16, -76], [10, -60]], 4, '#f2c44a');
    curve([[-30, -34], [-22, -46], [-14, -40]], 2.2); curve([[12, -40], [24, -50], [32, -38]], 2.2);
    // pie-cut eyes
    for (const s of [-1, 1]) { blob(s * 16, 4, 10, 15, '#ffffff', 2.4); blob(s * 16 + 2, 8, 6.5, 10, INK, 0); ctx.beginPath(); ctx.moveTo(s * 16 + 2, 8); ctx.arc(s * 16 + 2, 8, 7.5, -1.9, -1.1); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); }
    // nose, cheeks, big grin with tongue
    blob(0, 22, 6, 5, '#e88a6a', 2); blob(-30, 26, 8, 5, 'rgba(230,110,90,0.55)', 0); blob(30, 26, 8, 5, 'rgba(230,110,90,0.55)', 0);
    ctx.beginPath(); ctx.moveTo(-20, 30); ctx.quadraticCurveTo(0, 56, 20, 30); ctx.quadraticCurveTo(0, 38, -20, 30); ctx.fillStyle = '#3a1410'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke(); blob(2, 42, 7, 4, '#e0605a', 0);
    ctx.restore(); ctx.restore();
  }
  function glove(x, y, s, sw) { ctx.save(); ctx.translate(x, y); ctx.rotate(s * 0.4 + sw * 0.3); blob(0, 4, 12, 11, '#ffffff', 2.4); for (let k = 0; k < 3; k++) blob(-6 + k * 6, 14, 4.2, 6, '#ffffff', 2); blob(s * -11, 2, 5, 4, '#ffffff', 2); blob(0, -8, 9, 5, '#ffffff', 2.4); ctx.restore(); }

  function sun(x, y, rad) { ctx.save(); ctx.translate(x, y); ctx.rotate(beat * 0.6);
    for (let k = 0; k < 12; k++) { ctx.rotate(Math.PI / 6); shape([[-rad * 0.18, -rad * 1.05], [0, -rad * (1.6 + 0.12 * Math.sin(beat * 12 + k))], [rad * 0.18, -rad * 1.05]], '#f6d04a', 2.4); }
    ctx.restore(); blob(x, y, rad, rad, '#f8d84a', 3);
    for (const s of [-1, 1]) { blob(x + s * rad * 0.32, y - rad * 0.12, rad * 0.13, rad * 0.2, INK, 0); blob(x + s * rad * 0.3, y - rad * 0.22, rad * 0.05, rad * 0.06, '#ffffff', 0); blob(x + s * rad * 0.55, y + rad * 0.25, rad * 0.14, rad * 0.08, 'rgba(240,120,80,0.5)', 0); }
    ctx.beginPath(); ctx.arc(x, y + rad * 0.15, rad * 0.4, 0.3, Math.PI - 0.3); ctx.lineWidth = 3 * S; ctx.strokeStyle = INK; ctx.stroke(); }

  function frame(t) {
    D = Math.floor(t * 12); const tq = D / 12; beat = tq * 1.0; ctx.setTransform(1, 0, 0, 1, 0, 0);
    const weave = [n2(1, 2) * 2 * S, n2(3, 4) * 2 * S]; ctx.translate(weave[0], weave[1]);
    // sky + sun + clouds + hills
    const sk = ctx.createLinearGradient(0, 0, 0, horizon); sk.addColorStop(0, '#9fcfd0'); sk.addColorStop(1, '#f3e6c4'); ctx.fillStyle = sk; ctx.fillRect(-10, -10, W + 20, horizon + 20);
    sun(W * 0.72, H * 0.12, 52 * S);
    for (const [cx, cy, cs] of [[0.18, 0.1, 1], [0.48, 0.2, 0.7], [0.9, 0.27, 0.8]]) { const x = W * cx + Math.sin(beat * 2 + cx * 9) * 6 * S, y = H * cy + Math.sin(beat * 4 + cx * 5) * 3 * S; for (const [dx, dy, rr] of [[-34, 6, 24], [0, -6, 32], [34, 6, 24], [0, 12, 26]]) blob(x + dx * cs * S, y + dy * cs * S, rr * cs * S, rr * 0.8 * cs * S, '#fbf4e4', 2.4); }
    ctx.fillStyle = '#9ab87a'; ctx.beginPath(); ctx.moveTo(0, horizon + 4); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, horizon - 22 * S - 18 * S * Math.sin(x / W * 5 + 1) * Math.sin(x / W * 2.3)); ctx.lineTo(W, horizon + 4); ctx.fill(); ctx.lineWidth = 2.4 * S; ctx.strokeStyle = INK; ctx.stroke();
    // ground: grass verges + cobbled street in perspective
    ctx.fillStyle = '#8fae68'; ctx.fillRect(-10, horizon, W + 20, H);
    shape([P(-2.6, 0, 5.5), P(2.6, 0, 5.5), P(2.6, 0, -60), P(-2.6, 0, -60)], '#dcc49a', 0);
    for (let k = 0; k < 70; k++) { const z = 5 - k * 0.5; for (let j = 0; j < 9; j++) { const x = -2.45 + j * 0.56 + (k % 2) * 0.28 + n2(k, j) * 0.1; if (x > 2.4) continue; const c = P(x, 0, z), e = P(x + 0.4, 0, z - 0.36); blob((c[0] + e[0]) / 2, (c[1] + e[1]) / 2, Math.abs(e[0] - c[0]) * 0.46, Math.abs(e[1] - c[1]) * 0.44 + 0.4, n2(j, k) > 0.2 ? '#cdb084' : '#d8be92', Math.min(1.4, c[2] / 160 + 0.3)); } }
    for (const s of [-1, 1]) shape([P(s * 2.6, 0, 5.5), P(s * 2.6, 0, -60)], null, 2.4, false);
    // houses far -> near, the boy inserted at his depth
    const bz = -2.6 + tq * 0.75; let drawn = false;
    const drawBoy = () => { const [x, y, k] = P(-0.2, 0, bz); boy(x, y, k / 300 * 1.9, tq); };
    for (const hs of houses) { if (!drawn && hs.z2 > bz) { drawBoy(); drawn = true; } if (hs.z2 < camZ - 0.5) drawHouse(hs); }
    if (!drawn) drawBoy();
    // flower tufts near the verges (foreground)
    for (let k = 0; k < 14; k++) { const s = k % 2 ? -1 : 1, z = 4 - Math.floor(k / 2) * 2.3, [x, y, kk] = P(s * 2.55, 0, z); for (let j = 0; j < 3; j++) blob(x + (j - 1) * kk * 0.1, y - kk * 0.06 - Math.abs(Math.sin(beat * 6 + k)) * kk * 0.02, kk * 0.05, kk * 0.05, ['#e05a4a', '#ffffff', '#f2d24a'][j], 1.6); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // film pass: paper texture, sepia grade, flicker, grain, dust, scratches, vignette
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.55; ctx.drawImage(paper, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const img = ctx.getImageData(0, 0, W, H), d = img.data, fl = 1 + n2(9, 9) * 0.06; let sd = (D * 2654435761) >>> 0;
    for (let i = 0; i < d.length; i += 4) { sd = (sd * 1664525 + 1013904223) >>> 0; const g = ((sd >>> 24) - 128) * 0.12; const r = d[i], gg = d[i + 1], b = d[i + 2], l = r * 0.3 + gg * 0.59 + b * 0.11;
      d[i] = (r * 0.78 + l * 0.22 * 1.08) * fl + g + 6; d[i + 1] = (gg * 0.78 + l * 0.22 * 0.98) * fl + g + 2; d[i + 2] = (b * 0.72 + l * 0.2 * 0.82) * fl + g - 6; }
    ctx.putImageData(img, 0, 0);
    const rr = rnd(D * 17 + 3); ctx.fillStyle = 'rgba(20,14,10,0.7)'; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.arc(rr() * W, rr() * H, (0.8 + rr() * 2.2) * S, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(250,240,220,0.35)'; ctx.lineWidth = 1.2 * S; for (let k = 0; k < 2; k++) if (rr() < 0.6) { const x = rr() * W; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (rr() - 0.5) * 8 * S, H); ctx.stroke(); }
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.62); vg.addColorStop(0, 'rgba(30,18,8,0)'); vg.addColorStop(1, 'rgba(30,18,8,0.6)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }
  return { frame, captions: tag(3, 'Rubber Hose (Cuphead-like)', 'frame-by-frame 2D ink drawing on twos · watercolor fills · film') };
}
