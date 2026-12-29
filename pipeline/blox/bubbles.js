// Speech bubbles, counters and labels of the Worlds series (redesigned Dec 29, 2026: the user found the old flat white boxes cheap and plain).
// One soft shape with its tail, the speaker's colour as a gradient, white rim, gloss, soft shadow. It grows out of the speaker's mouth, words pop in one by one,
// the outline breathes, and it shrinks back when it ends. Everything is a function of t, so segments rendered apart still match.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const spring = (u, f = 15, d = 7.5) => (u <= 0 ? 0 : 1 - Math.exp(-d * u) * Math.cos(f * u)); // u in seconds, overshoots about 20% once, then settles
const rgb = (h) => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
export const mix = (a, b, u) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], u)).toString(16).padStart(2, '0')).join(''); };
const font = (fs) => `900 ${fs}px Nunito`;

function wrap(ctx, txt, max) { const L = []; let l = ''; for (const w of txt.split(' ')) { if (l && ctx.measureText(l + ' ' + w).width > max) { L.push(l); l = w; } else l = l ? l + ' ' + w : w; } L.push(l); return L; }
// one closed outline: pillow-shaped box + curved tail to (tx, ty), all relative to the box centre
function outline(ctx, w, h, r, puff, tail) {
  const x = w / 2, y = h / 2; ctx.beginPath(); ctx.moveTo(-x + r, -y); ctx.quadraticCurveTo(0, -y - puff, x - r, -y); ctx.bezierCurveTo(x - r * 0.4, -y, x, -y + r * 0.4, x, -y + r); ctx.quadraticCurveTo(x + puff * 0.6, 0, x, y - r); ctx.bezierCurveTo(x, y - r * 0.4, x - r * 0.4, y, x - r, y);
  if (tail) { const { bx, tx, ty, hw } = tail, dip = y + puff * 0.45; ctx.quadraticCurveTo((x - r + bx + hw) / 2, dip, bx + hw, dip); ctx.bezierCurveTo(bx + hw * 0.55, dip + hw * 0.25, lerp(bx, tx, 0.55) + hw * 0.35, lerp(dip, ty, 0.6), tx, ty); ctx.bezierCurveTo(lerp(bx, tx, 0.25) - hw * 0.1, lerp(dip, ty, 0.6), bx - hw * 0.65, dip + hw * 0.3, bx - hw, dip); ctx.quadraticCurveTo((-x + r + bx - hw) / 2, dip, -x + r, y); } else ctx.quadraticCurveTo(0, y + puff, -x + r, y);
  ctx.bezierCurveTo(-x + r * 0.4, y, -x, y - r * 0.4, -x, y - r); ctx.quadraticCurveTo(-x - puff * 0.6, 0, -x, -y + r); ctx.bezierCurveTo(-x, -y + r * 0.4, -x + r * 0.4, -y, -x + r, -y); ctx.closePath();
}
function paint(ctx, path, h, fs, col, S, rim = 0.12) {
  ctx.save(); ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(8,12,30,0.5)'; ctx.shadowBlur = fs * 0.55 * S; ctx.shadowOffsetY = fs * 0.2 * S; path(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = fs * rim * 2; ctx.stroke(); ctx.shadowColor = 'transparent';
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2 + fs * 0.6); g.addColorStop(0, mix(col, '#ffffff', 0.22)); g.addColorStop(0.5, col); g.addColorStop(1, mix(col, '#0b1026', 0.25)); path(); ctx.fillStyle = g; ctx.fill();
  path(); ctx.clip(); const q = ctx.createLinearGradient(0, -h / 2, 0, 0); q.addColorStop(0, 'rgba(255,255,255,0.34)'); q.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = q; ctx.fillRect(-2000, -h, 4000, h); ctx.restore();
}
// o: { x, y } = point above the speaker's head the tail aims at; txt; t; t0; end; col; s (1 = big); mood 'shout' | 'ask' | 'say' | 'whisper'; top = highest allowed y; taken = boxes already on screen
export function drawBubble(ctx, W, H, o) {
  const { txt, t, t0, end } = o, u = t - t0; if (u < 0 || (end !== undefined && t >= end)) return; const S = Math.abs(ctx.getTransform().a) || 1;
  const mood = o.mood ?? (/!/.test(txt) ? 'shout' : /\?/.test(txt) ? 'ask' : 'say'), out = end !== undefined ? clamp((end - t) / 0.16) : 1;
  const col = o.col ?? '#2a4fb8', fs = W * clamp(0.088 * (o.s ?? 1), 0.064, 0.105) * (mood === 'whisper' ? 0.88 : 1); ctx.save(); ctx.font = font(fs);
  const L = wrap(ctx, txt, W * 0.52), lh = fs * 1.08, bw = Math.max(...L.map((l) => ctx.measureText(l).width)) + fs * 1.35, bh = L.length * lh + fs * 0.75, tl = W * 0.075;
  let x = clamp(o.x, bw / 2 + W * 0.045, W * 0.955 - bw / 2), y = clamp(o.y - bh / 2 - tl, (o.top ?? H * 0.075) + bh / 2, H * 0.5);
  for (const b of o.taken ?? []) if (Math.abs(b.x - x) < (b.w + bw) / 2 && Math.abs(b.y - y) < (b.h + bh) / 2 + W * 0.02) y = Math.max((o.top ?? H * 0.075) + bh / 2, b.y - (b.h + bh) / 2 - W * 0.03);
  o.taken?.push({ x, y, w: bw, h: bh });
  const tx = clamp(o.x - x, -bw * 0.62, bw * 0.62), ty = clamp(o.y - y, bh / 2 + W * 0.035, bh / 2 + W * 0.11), bx = clamp(tx * 0.62, -bw / 2 + fs * 1.15, bw / 2 - fs * 1.15);
  // grows out of the tail tip; wide first, then tall
  const e = out * out * (3 - 2 * out), sx = spring(u + 0.03) * e, sy = spring(u) * e, sway = Math.sin(u * 2.3) * 0.012 + (mood === 'ask' ? -0.035 * Math.min(1, u * 5) : 0), sh = mood === 'shout' ? Math.exp(-u * 6) : 0;
  ctx.translate(x + tx + Math.sin(u * 61) * sh * W * 0.009, y + ty + Math.sin(u * 2.7) * W * 0.004); ctx.scale(Math.max(0.001, sx), Math.max(0.001, sy)); ctx.rotate(sway + Math.sin(u * 40) * sh * 0.05); ctx.translate(-tx, -ty);
  if (mood === 'shout' && u < 0.42) { const a = clamp(u / 0.42), n = 14; ctx.save(); ctx.globalAlpha = 1 - a * a; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.lineWidth = fs * 0.13 * (1 - a * 0.6); for (let i = 0; i < n; i++) { const g = i / n * Math.PI * 2 + 0.2; if (Math.sin(g) > 0.75) continue; const c = Math.cos(g), s = Math.sin(g), r0 = 1.06 + 0.22 * a, r1 = r0 + 0.13 * (i % 2 ? 1 : 1.6) * (1 - a * 0.5); ctx.beginPath(); ctx.moveTo(c * (bw / 2 * r0 + fs * 0.25), s * (bh / 2 * r0 + fs * 0.25)); ctx.lineTo(c * (bw / 2 * r1 + fs * 0.25), s * (bh / 2 * r1 + fs * 0.25)); ctx.stroke(); } ctx.restore(); }
  const puff = fs * (0.15 + 0.045 * Math.sin(u * 3.1)) * (1 + 1.6 * Math.exp(-u * 8)), path = () => outline(ctx, bw, bh, Math.min(bh * 0.48, fs * 0.98), puff, { bx, tx, ty, hw: fs * 0.42 }); if (mood === 'whisper') ctx.globalAlpha = 0.9; paint(ctx, path, bh, fs, col, S);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const sp = ctx.measureText(' ').width; let n = 0;
  L.forEach((l, i) => { const ws = l.split(' '), wd = ws.map((w) => ctx.measureText(w).width); let cx = -(wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1)) / 2; const cy = (i - (L.length - 1) / 2) * lh + fs * 0.05;
    ws.forEach((w, j) => { const k = spring(u - 0.06 - 0.065 * n++, 13, 10); if (k > 0) { ctx.save(); ctx.translate(cx + wd[j] / 2, cy + (1 - Math.min(1, k)) * fs * 0.35); ctx.scale(k, k); ctx.fillStyle = 'rgba(8,12,30,0.35)'; ctx.fillText(w, 0, fs * 0.07); ctx.fillStyle = '#ffffff'; ctx.fillText(w, 0, 0); ctx.restore(); } cx += wd[j] + sp; }); });
  ctx.restore();
}
// a counter or name badge: rolls to the new value at t0. o: { x, y, from, to, u (seconds since the change), fs, pre: '$', col, hit: '#e63946' }
export function drawBadge(ctx, o) {
  const { x, y, fs, from, to, u } = o, S = Math.abs(ctx.getTransform().a) || 1, ch = from !== to && u >= 0, hot = ch ? clamp(1 - (u - 0.62) / 0.12) * clamp(u / 0.05) : 0, pre = o.pre ?? ''; ctx.save(); ctx.translate(x, y);
  const k = ch ? 1 + 0.32 * Math.exp(-u * 6) * Math.cos(u * 19) : 1; ctx.scale(k, 2 - k > 0.4 ? lerp(k, 2 - k, 0.25) : k); if (ch) ctx.rotate(0.09 * Math.sin(u * 30) * Math.exp(-u * 5)); ctx.font = font(fs); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const A = String(from), B = String(to), roll = ch ? clamp(1 - Math.exp(-u * 9) * Math.cos(u * 10), 0, 1.1) : 0, wA = ctx.measureText(A).width, wB = ctx.measureText(B).width, wp = ctx.measureText(pre).width, wv = lerp(wA, wB, clamp(roll)), tw = wp + wv, w = tw + fs * 1.0, h = fs * 1.42, col = mix(o.col ?? '#1f9d5b', o.hit ?? '#e63946', hot);
  paint(ctx, () => outline(ctx, w, h, h * 0.47, fs * 0.05), h, fs, col, S, 0.075); ctx.beginPath(); ctx.rect(-w, -h * 0.47, w * 2, h * 0.94); ctx.clip();
  const T = (s, tx, ty) => { ctx.fillStyle = 'rgba(8,12,30,0.35)'; ctx.fillText(s, tx, ty + fs * 0.06); ctx.fillStyle = '#fff'; ctx.fillText(s, tx, ty); }; T(pre, -tw / 2, fs * 0.05); T(A, -tw / 2 + wp, fs * 0.05 + roll * h); if (ch) T(B, -tw / 2 + wp, fs * 0.05 + (roll - 1) * h); ctx.restore();
}
// "-$1": a coin-like chip that jumps off the badge and falls away
export function drawDelta(ctx, o) { const { x, y, fs, txt, u, dir = 1 } = o; if (u < 0 || u > 1) return; ctx.save(); ctx.globalAlpha = 1 - Math.pow(u, 4); ctx.translate(x + dir * fs * (0.3 + 1.1 * u), y - fs * (2.3 * u - 3.4 * u * u)); ctx.rotate(dir * (0.1 + 0.5 * u)); const k = spring(u * 1.1, 16, 9); ctx.scale(k, k); ctx.font = font(fs); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = fs * 0.26; ctx.strokeText(txt, 0, 0); ctx.fillStyle = '#e63946'; ctx.fillText(txt, 0, 0); ctx.restore(); }
// the label at the top ("MONDAY"): drops in with a spring, letters follow, amber rim
export function drawLabel(ctx, W, H, txt, age, o = {}) {
  const S = Math.abs(ctx.getTransform().a) || 1, k = spring(age, 13, 9); let fs = W * 0.062; ctx.save(); ctx.font = font(fs); let tw = ctx.measureText(txt).width; if (tw > W * 0.76) { fs *= W * 0.76 / tw; ctx.font = font(fs); tw = ctx.measureText(txt).width; }
  const w = (tw + fs * 1.7) * (0.55 + 0.45 * k), h = fs * 1.9, y = lerp(-h, o.y ?? H * 0.1, k); ctx.translate(W / 2, y); const path = () => outline(ctx, w, h, h * 0.49, fs * 0.05);
  ctx.save(); ctx.shadowColor = 'rgba(8,12,30,0.45)'; ctx.shadowBlur = fs * 0.5 * S; ctx.shadowOffsetY = fs * 0.15 * S; const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#24336b'); g.addColorStop(1, '#0E1630'); path(); ctx.fillStyle = g; ctx.fill(); ctx.restore(); path(); ctx.lineWidth = fs * 0.085; ctx.strokeStyle = '#FFB547'; ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; let cx = -tw / 2; [...txt].forEach((c, i) => { const a = spring(age - 0.07 - i * 0.014, 16, 10), cw = ctx.measureText(txt.slice(0, i + 1)).width - ctx.measureText(txt.slice(0, i)).width; if (a > 0) { ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(cx + cw / 2, h * 0.03 + (1 - a) * fs * 0.5); ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(c, 0, 0); ctx.restore(); } cx += cw; }); ctx.restore();
}
