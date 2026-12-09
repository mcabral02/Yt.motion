// Village lab 5 — "Wet Paper" (Gris-like watercolor art direction, original designs).
// PROCESS: a simulated-watercolor multiplane. Each layer (sky, mountains, far village, near houses, street, foreground) is painted
// once as watercolor: shapes are laid in 5-7 translucent washes with wandering wet edges, pigment pooling (darker edges), blooms and
// paper granulation, no ink lines. A multiplane camera then slides the layers at different speeds (parallax) and the boy (slender,
// minimal face, long scarf) is re-painted every frame with steady washes and a fluid 30 fps walk; scarf/hair follow through.
import { rnd, smooth, tag, lerp } from './vil_common.js';
export const FPS = 30, DURATION = 4;

export function build(gl, W, H) {
  const ctx = gl.getContext('2d'); gl.width = W; gl.height = H; const S = W / 540;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  // paper grain (granulation) shared by every layer
  const [paper, pg] = mk(W * 3, H); { const r = rnd(3); 
    for (let k = 0; k < 60000; k++) { pg.fillStyle = `rgba(90,70,60,${r() * 0.16})`; pg.fillRect(r() * W * 3, r() * H, S * (0.6 + r() * 1.8), S * (0.6 + r() * 1.8)); }
    for (let k = 0; k < 500; k++) { const x = r() * W * 3, y = r() * H, rad = (20 + r() * 90) * S, gr = pg.createRadialGradient(x, y, 0, x, y, rad); const v = r() < 0.5; gr.addColorStop(0, v ? `rgba(255,252,240,${0.08 + r() * 0.1})` : `rgba(120,90,80,${0.05 + r() * 0.07})`); gr.addColorStop(1, 'rgba(150,130,110,0)'); pg.fillStyle = gr; pg.fillRect(x - rad, y - rad, rad * 2, rad * 2); } }
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const rgba = (c, a, k = 1) => `rgba(${Math.round(c[0] * k)},${Math.round(c[1] * k)},${Math.round(c[2] * k)},${a})`;
  function organic(pts, amp, r) { const out = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / (10 * S))), nx = -(b[1] - a[1]) / (L || 1), ny = (b[0] - a[0]) / (L || 1);
      for (let k = 0; k < n; k++) { const u = k / n, j = (r() - 0.5) * amp * S; out.push([a[0] + (b[0] - a[0]) * u + nx * j, a[1] + (b[1] - a[1]) * u + ny * j]); } } return out; }
  function path(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
  // one watercolor shape: base wash + wandering layers + pooled edge + blooms
  function wash(g, pts, col, o = {}) { const r = o.r || rnd(o.seed || 1), c = hex(col), L = o.layers ?? 6, a = o.alpha ?? 0.2, amp = o.amp ?? 8;
    path(g, organic(pts, amp * 0.5, r)); g.fillStyle = rgba(c, o.base ?? 0.45); g.fill();
    for (let l = 0; l < L; l++) { const p = organic(pts, amp, r), k = 0.92 + r() * 0.16; path(g, p); g.fillStyle = rgba(c, a, k); g.fill(); if (l % 2 === 0) { g.save(); g.filter = `blur(${1.2 * S}px)`; g.lineWidth = 2.6 * S; g.strokeStyle = rgba(c, o.edge ?? 0.5, 0.68); g.stroke(); g.restore(); } }
    if (!o.flat) { const ys = pts.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys); if (y1 - y0 > 30 * S) { g.save(); path(g, organic(pts, amp * 0.5, r)); g.clip(); const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, rgba(c, 0.0)); gr.addColorStop(0.6, rgba(c, 0.08, 0.8)); gr.addColorStop(1, rgba(c, 0.22, 0.7)); g.fillStyle = gr; g.fillRect(-9999, y0, 99999, y1 - y0); g.restore(); } }
    if (o.bloom) { g.save(); path(g, pts); g.clip(); for (let k = 0; k < o.bloom; k++) { const bx = lerp(Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0])), r()), by = lerp(Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1])), r()), rad = (8 + r() * 22) * S;
      const gr = g.createRadialGradient(bx, by, 0, bx, by, rad); gr.addColorStop(0, 'rgba(255,250,240,0.35)'); gr.addColorStop(0.8, 'rgba(255,250,240,0.1)'); gr.addColorStop(1, rgba(c, 0.25, 0.8)); g.fillStyle = gr; g.beginPath(); g.arc(bx, by, rad, 0, 7); g.fill(); } g.restore(); } }
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const ell = (x, y, rx, ry, n = 22) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283) * rx, y + Math.sin(i / n * 6.283) * ry]);

  const GY = H * 0.76; // street line where feet stand
  // ---------- paint the static layers once ----------
  const LW = W * 2.6;
  const layer = (w) => mk(w, H);
  const [sky, sg] = layer(W * 1.3); { const gr = sg.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9cc8e4'); gr.addColorStop(0.55, '#f4e2c8'); gr.addColorStop(1, '#f8ead6'); sg.fillStyle = gr; sg.fillRect(0, 0, W * 1.3, H);
    const r = rnd(2); for (let k = 0; k < 7; k++) { const x = r() * W * 1.3, y = (0.08 + r() * 0.3) * H; wash(sg, ell(x, y, (60 + r() * 70) * S, (14 + r() * 10) * S), '#ffffff', { r, alpha: 0.12, base: 0.2, edge: 0.05, amp: 10 }); }
    // the sun: big soft disc with glow rings
    const sx = W * 0.74, sy = H * 0.24; for (let k = 6; k > 0; k--) { sg.fillStyle = `rgba(255,236,170,${0.06})`; sg.beginPath(); sg.arc(sx, sy, (60 + k * 26) * S, 0, 7); sg.fill(); }
    wash(sg, ell(sx, sy, 58 * S, 58 * S, 40), '#ffd66a', { r, alpha: 0.3, base: 0.6, edge: 0.25, amp: 3, bloom: 3 }); }
  const [mtn, mg] = layer(W * 1.6); { const r = rnd(4); for (const [col, y0, amp, f] of [['#a8b8d8', 0.5, 0.09, 0.006], ['#c8b8d0', 0.56, 0.06, 0.01]]) { const pts = [[0, H]]; for (let x = 0; x <= W * 1.6; x += 20 * S) pts.push([x, H * y0 - Math.abs(Math.sin(x * f / S + y0 * 9)) * H * amp - Math.sin(x * f * 2.7 / S) * H * amp * 0.3]); pts.push([W * 1.6, H]); wash(mg, pts, col, { r, alpha: 0.14, base: 0.35, amp: 6 }); } }
  const [far, fg] = layer(W * 2.0); { const r = rnd(6); let x = -20 * S; while (x < W * 2) { const w = (30 + r() * 40) * S, h = (60 + r() * 90) * S, base = H * 0.66; const col = ['#d8a898', '#c8b0a0', '#b8a8b8', '#d8c0a0'][Math.floor(r() * 4)];
      const roofT = r(); const pts = roofT < 0.5 ? [[x, base], [x, base - h], [x + w / 2, base - h - w * 0.6], [x + w, base - h], [x + w, base]] : [[x, base], [x, base - h], [x + w * 0.1, base - h - w * 0.25], [x + w * 0.9, base - h - w * 0.25], [x + w, base - h], [x + w, base]];
      wash(fg, pts, col, { r, alpha: 0.12, base: 0.4, amp: 4 }); if (r() < 0.4) wash(fg, rect(x + w * 0.35, base - h * 0.6, w * 0.2, h * 0.18), '#8a7a90', { r, alpha: 0.15, base: 0.3, layers: 2 }); x += w + (r() * 12 - 4) * S; }
    wash(fg, [[0, H], [0, H * 0.66], [W * 2, H * 0.66], [W * 2, H]], '#b8c890', { r, alpha: 0.1, base: 0.35 }); }
  // near houses: all different shapes, sunlit from the left, painted shadow on the right planes
  const [near, ng] = layer(LW); { const r = rnd(8); const pals = [['#f2c6a8', '#c8604a'], ['#f4e0b8', '#4a8a9a'], ['#e8b8b8', '#8a5a8a'], ['#f0d8a0', '#c8703a'], ['#d8e0c0', '#6a8a50'], ['#f4d0c0', '#5a7ab0']];
    let x = -30 * S, i = 0; const base = GY - 24 * S;
    while (x < LW) { const [wall, roof] = pals[i % pals.length], kind = i % 5, w = (kind === 1 ? 105 : kind === 3 ? 170 : 135 + r() * 30) * S, h = (kind === 1 ? 300 : 170 + r() * 90) * S;
      // shadowed side plane (to the right) then the facade
      wash(ng, [[x + w, base], [x + w, base - h], [x + w + 22 * S, base - h + 14 * S], [x + w + 22 * S, base + 4 * S]], wall, { r, alpha: 0.18, base: 0.5, k: 0.7 });
      wash(ng, [[x + w, base], [x + w, base - h], [x + w + 22 * S, base - h + 14 * S], [x + w + 22 * S, base + 4 * S]], '#8a7aa0', { r, alpha: 0.12, base: 0.25, layers: 3 });
      wash(ng, rect(x, base - h, w, h), wall, { r, alpha: 0.16, base: 0.55, bloom: 3 });
      // roofs: pointed / tower cone / curved / flat with parapet / double gable
      let rp; if (kind === 0) rp = [[x - 14 * S, base - h + 4 * S], [x + w / 2, base - h - w * 0.62], [x + w + 30 * S, base - h + 10 * S]];
      else if (kind === 1) rp = [[x - 10 * S, base - h + 2 * S], [x + w / 2, base - h - w * 1.05], [x + w + 18 * S, base - h + 6 * S]];
      else if (kind === 2) { rp = [[x - 12 * S, base - h + 6 * S]]; for (let k = 0; k <= 12; k++) { const u = k / 12; rp.push([x - 12 * S + (w + 40 * S) * u, base - h - Math.sin(u * Math.PI) * w * 0.42]); } }
      else if (kind === 3) rp = [[x - 10 * S, base - h + 8 * S], [x + w * 0.25, base - h - 70 * S], [x + w * 0.5, base - h + 2 * S], [x + w * 0.75, base - h - 70 * S], [x + w + 24 * S, base - h + 10 * S]];
      else rp = [[x - 8 * S, base - h + 2 * S], [x - 8 * S, base - h - 22 * S], [x + w + 26 * S, base - h - 22 * S], [x + w + 26 * S, base - h + 6 * S]];
      wash(ng, rp, roof, { r, alpha: 0.2, base: 0.55, bloom: 2 }); wash(ng, rp.map(([a, b]) => [a + 10 * S, b + 4 * S]).slice(0, 2).concat([[rp[rp.length - 1][0], rp[rp.length - 1][1]]]), '#2a2040', { r, alpha: 0.06, base: 0.05, layers: 2, edge: 0.05 });
      // windows (soft teal panes), arched door, flower pots, a little awning on some
      const rows = Math.max(1, Math.floor((h - 110 * S) / (70 * S)) + 1), cols = Math.max(1, Math.round(w / (60 * S)));
      for (let rr = 0; rr < rows; rr++) for (let cc = 0; cc < cols; cc++) { if (rr === 0 && cc === 0) continue; const wx = x + (cc + 0.5) * w / cols - 15 * S, wy = base - 60 * S - rr * 70 * S - 30 * S;
        if (kind === 1) { if (cc) continue; wash(ng, ell(x + w / 2, wy + 20 * S, 15 * S, 20 * S), '#5a8aa0', { r, alpha: 0.2, base: 0.5, layers: 3 }); continue; }
        wash(ng, rect(wx, wy, 30 * S, 40 * S), '#6a9ab0', { r, alpha: 0.2, base: 0.55, layers: 3 }); wash(ng, rect(wx + 3 * S, wy + 3 * S, 9 * S, 14 * S), '#e8f4f8', { r, alpha: 0.2, base: 0.4, layers: 2, edge: 0.05 });
        wash(ng, rect(wx - 4 * S, wy + 40 * S, 38 * S, 7 * S), roof, { r, alpha: 0.2, base: 0.5, layers: 2 }); for (let k = 0; k < 3; k++) wash(ng, ell(wx + 5 * S + k * 10 * S, wy + 37 * S, 6 * S, 6 * S, 10), ['#e05a5a', '#f4c84a', '#ffffff'][(k + rr) % 3], { r, alpha: 0.25, base: 0.6, layers: 2, edge: 0.2 }); }
      const dx = x + 18 * S, dw = 36 * S, dh = 64 * S; const door = [[dx, base], [dx, base - dh + dw / 2]]; for (let k = 0; k <= 10; k++) door.push([dx + dw / 2 - Math.cos(k / 10 * Math.PI) * dw / 2, base - dh + dw / 2 - Math.sin(k / 10 * Math.PI) * dw / 2]); door.push([dx + dw, base]);
      wash(ng, door, '#8a5a40', { r, alpha: 0.2, base: 0.6, layers: 4 });
      if (kind === 3) { const ax = x + 70 * S; for (let k = 0; k < 5; k++) wash(ng, [[ax + k * 18 * S, base - 92 * S], [ax + (k + 1) * 18 * S, base - 92 * S], [ax + (k + 1) * 18 * S + 4 * S, base - 70 * S], [ax + k * 18 * S + 4 * S, base - 70 * S]], k % 2 ? '#fff4e0' : roof, { r, alpha: 0.25, base: 0.6, layers: 2 }); }
      x += w + (34 + r() * 26) * S; i++; }
    // trees between some houses (soft round washes)
    for (let k = 0; k < 7; k++) { const tx = (0.2 + k * 0.38) * W + r() * 30 * S; wash(ng, rect(tx - 5 * S, base - 120 * S, 10 * S, 120 * S), '#8a6a50', { r, alpha: 0.2, base: 0.5, layers: 2 }); for (let j = 0; j < 4; j++) wash(ng, ell(tx + (r() - 0.5) * 50 * S, base - 150 * S - r() * 50 * S, (32 + r() * 20) * S, (28 + r() * 16) * S), j % 2 ? '#8ab868' : '#a8cc78', { r, alpha: 0.14, base: 0.35, bloom: 1 }); } }
  // street + its stones (on the boy's plane), foreground flowers/fence (fastest layer)
  const [street, stg] = layer(LW); { const r = rnd(10); wash(stg, [[0, GY - 26 * S], [LW, GY - 26 * S], [LW, H], [0, H]], '#e4cca8', { r, alpha: 0.12, base: 0.55, amp: 3 });
    for (let k = 0; k < 160; k++) { const x = r() * LW, y = GY - 20 * S + r() * (H - GY) * 0.55; wash(stg, ell(x, y, (10 + r() * 14) * S, (3 + r() * 4) * S, 12), r() < 0.5 ? '#c8a888' : '#d8b898', { r, alpha: 0.14, base: 0.25, layers: 2, edge: 0.15 }); }
    wash(stg, [[0, GY + 44 * S], [LW, GY + 44 * S], [LW, H], [0, H]], '#a8c47a', { r, alpha: 0.1, base: 0.3 }); }
  const [fore, fog] = layer(W * 3.2); { const r = rnd(12); for (let k = 0; k < 26; k++) { const x = r() * W * 3.2, y = H - r() * 60 * S; for (let j = 0; j < 7; j++) wash(fog, ell(x + (r() - 0.5) * 70 * S, y - r() * 90 * S, (6 + r() * 9) * S, (6 + r() * 9) * S, 12), ['#e86a7a', '#f4c84a', '#ffffff', '#9a8ae0'][j % 4], { r, alpha: 0.22, base: 0.4, layers: 2 });
      for (let j = 0; j < 5; j++) { const lx = x + (r() - 0.5) * 60 * S; wash(fog, [[lx, H], [lx + 4 * S, H - (60 + r() * 60) * S], [lx + 9 * S, H]], '#6a9a58', { r, alpha: 0.2, base: 0.4, layers: 2 }); } } }
  for (const [c, g] of [[mtn, mg], [far, fg], [near, ng], [street, stg], [fore, fog]]) { g.globalCompositeOperation = 'source-atop'; g.drawImage(paper, 0, 0); g.globalCompositeOperation = 'source-over'; }

  // ---------- the boy: slender, minimal face, long scarf; painted live ----------
  const P = { skin: '#f6d6bc', hair: '#f2cc6a', hair2: '#e0a848', coat: '#4a8aa8', coat2: '#3a6a8a', pants: '#e8dcc8', boot: '#8a5a40', scarf: '#e0604a' };
  function boy(x, y, t) {
    const ph = t * Math.PI * 2 * 0.95, s = Math.sin(ph), bob = Math.abs(Math.cos(ph)) * 5 * S, sc = 1.0 * S, r = rnd(77);
    const hipY = y - 120 * sc + bob, hip = [x, hipY];
    const leg = (p, col) => { const a = 0.42 * Math.sin(p), kb = 0.55 * Math.max(0, Math.sin(p - 1.1)), L1 = 62 * sc, L2 = 60 * sc; const knee = [hip[0] + Math.sin(a) * L1, hip[1] + Math.cos(a) * L1], foot = [knee[0] + Math.sin(a - kb) * L2, knee[1] + Math.cos(a - kb) * L2];
      const w = 7 * sc; wash(ctx, [[hip[0] - w, hip[1]], [hip[0] + w, hip[1]], [knee[0] + w * 0.8, knee[1]], [foot[0] + w * 0.6, foot[1] - 4 * sc], [foot[0] - w * 0.7, foot[1] - 4 * sc], [knee[0] - w * 0.8, knee[1]]], col, { r, alpha: 0.3, base: 0.9, layers: 2, amp: 1.5 });
      wash(ctx, [[foot[0] - 8 * sc, foot[1] - 10 * sc], [foot[0] + 16 * sc, foot[1] - 7 * sc], [foot[0] + 18 * sc, foot[1]], [foot[0] - 9 * sc, foot[1]]], P.boot, { r, alpha: 0.3, base: 0.75, layers: 2, amp: 1.5 }); };
    const arm = (p, col) => { const a = -0.45 * Math.sin(p), sh = [x + 2 * sc, hipY - 98 * sc], el = [sh[0] + Math.sin(a) * 52 * sc, sh[1] + Math.cos(a) * 52 * sc], hd = [el[0] + Math.sin(a + 0.35) * 46 * sc, el[1] + Math.cos(a + 0.35) * 46 * sc], w = 6 * sc;
      wash(ctx, [[sh[0] - w, sh[1]], [sh[0] + w, sh[1]], [el[0] + w, el[1]], [hd[0] + w * 0.7, hd[1]], [hd[0] - w * 0.7, hd[1]], [el[0] - w, el[1]]], col, { r, alpha: 0.25, base: 0.7, layers: 2, amp: 1.5 }); wash(ctx, ell(hd[0], hd[1] + 4 * sc, 6 * sc, 7 * sc, 10), P.skin, { r, alpha: 0.3, base: 0.7, layers: 2, amp: 1 }); };
    // scarf trails far behind (follow-through wave)
    const sp = [[x - 2 * sc, hipY - 104 * sc]]; for (let k = 1; k <= 12; k++) { const u = k / 12; sp.push([x - 2 * sc - u * 150 * sc, hipY - 104 * sc + u * 30 * sc + Math.sin(t * 7 - u * 5) * 16 * sc * u]); }
    const sp2 = sp.slice().reverse().map(([a, b], i) => [a, b + (4 + 6 * (1 - i / 12)) * sc]); wash(ctx, sp.concat(sp2), P.scarf, { r, alpha: 0.22, base: 0.6, layers: 3, amp: 2 });
    leg(ph + Math.PI, '#cfc2ae'); arm(ph, P.coat2);
    // long coat (tapered, flares with the stride)
    const fl = s * 8 * sc; wash(ctx, [[x - 15 * sc, hipY - 104 * sc], [x + 15 * sc, hipY - 104 * sc], [x + 18 * sc, hipY - 40 * sc], [x + 28 * sc + fl, hipY + 18 * sc], [x - 26 * sc + fl * 0.5, hipY + 18 * sc], [x - 18 * sc, hipY - 40 * sc]], P.coat, { r, alpha: 0.2, base: 0.7, layers: 3, amp: 1.5 });
    wash(ctx, [[x - 15 * sc, hipY - 104 * sc], [x - 6 * sc, hipY - 104 * sc], [x - 12 * sc + fl * 0.5, hipY + 18 * sc], [x - 26 * sc + fl * 0.5, hipY + 18 * sc]], '#2a4a6a', { r, alpha: 0.1, base: 0.15, layers: 2, edge: 0.1 });
    leg(ph, P.pants); arm(ph + Math.PI, P.coat);
    wash(ctx, ell(x, hipY - 106 * sc, 15 * sc, 7 * sc, 14), P.scarf, { r, alpha: 0.3, base: 0.7, layers: 2, amp: 1 });
    // head: small, profile turned to the viewer 3/4; closed-eye line, no mouth (minimal)
    const hx = x + 3 * sc, hy = hipY - 130 * sc + Math.sin(ph * 2) * 1.5 * sc;
    wash(ctx, ell(hx, hy, 17 * sc, 20 * sc, 26), P.skin, { r, alpha: 0.25, base: 0.75, layers: 3, amp: 1 });
    ctx.strokeStyle = 'rgba(70,50,60,0.7)'; ctx.lineWidth = 1.6 * S; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(hx + 7 * sc, hy + 1 * sc, 4 * sc, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = 'rgba(240,140,130,0.35)'; ctx.beginPath(); ctx.ellipse(hx + 6 * sc, hy + 9 * sc, 5 * sc, 3 * sc, 0, 0, 7); ctx.fill();
    // hair: swept blond strands that lag behind the head
    const lag = Math.sin(t * 7 - 1) * 3 * sc; const hair = [[hx - 19 * sc, hy + 6 * sc], [hx - 20 * sc, hy - 12 * sc], [hx - 6 * sc, hy - 24 * sc], [hx + 12 * sc, hy - 21 * sc], [hx + 19 * sc, hy - 8 * sc], [hx + 12 * sc, hy - 12 * sc], [hx + 4 * sc, hy - 8 * sc], [hx - 6 * sc, hy - 10 * sc], [hx - 30 * sc + lag, hy - 4 * sc], [hx - 40 * sc + lag, hy + 2 * sc], [hx - 26 * sc + lag, hy + 4 * sc]];
    wash(ctx, hair, P.hair, { r, alpha: 0.25, base: 0.75, layers: 3, amp: 1.5 }); wash(ctx, [[hx - 14 * sc, hy - 16 * sc], [hx + 4 * sc, hy - 20 * sc], [hx - 2 * sc, hy - 14 * sc]], '#fff2c0', { r, alpha: 0.25, base: 0.4, layers: 2, edge: 0.05 });
  }

  const [tmp, tg] = mk(W, H);
  function frame(t) {
    const Z = 1.18; ctx.setTransform(Z, 0, 0, Z, (1 - Z) * W * 0.32, (1 - Z) * GY); ctx.filter = 'none';
    const camX = t * 120 * S; // camera slide; the boy walks a bit faster than the camera
    ctx.drawImage(sky, -camX * 0.05, 0); ctx.drawImage(mtn, -camX * 0.15 - 20 * S, 0); ctx.drawImage(far, -camX * 0.32 - 40 * S, 0);
    ctx.drawImage(near, -camX * 0.7 - 60 * S, 0); ctx.drawImage(street, -camX - 40 * S, 0);
    const bx = W * 0.3 + t * 32 * S; // shadow wash under the boy, then the boy
    ctx.fillStyle = 'rgba(110,90,130,0.18)'; ctx.beginPath(); ctx.ellipse(bx + 18 * S, GY + 2 * S, 46 * S, 7 * S, 0, 0, 7); ctx.fill();
    boy(bx, GY, t);
    ctx.save(); ctx.filter = `blur(${2.5 * S}px)`; ctx.drawImage(fore, -camX * 1.6 - 80 * S, 26 * S); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, W, H); tg.drawImage(gl, 0, 0); ctx.filter = 'saturate(1.45) contrast(1.12) brightness(0.98)'; ctx.drawImage(tmp, 0, 0); ctx.filter = 'none';
    // soft sunlight wash from the top-right + gentle vignette
    const gr = ctx.createRadialGradient(W * 0.8, H * 0.12, 10, W * 0.8, H * 0.12, H * 0.8); gr.addColorStop(0, 'rgba(255,236,180,0.22)'); gr.addColorStop(1, 'rgba(255,236,180,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.7); vg.addColorStop(0, 'rgba(90,70,90,0)'); vg.addColorStop(1, 'rgba(90,70,90,0.25)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }
  return { frame, captions: tag(5, 'Wet Paper (Gris-like)', 'simulated watercolor washes on a multiplane camera · no outlines') };
}
