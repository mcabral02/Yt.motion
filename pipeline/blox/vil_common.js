// Shared bits for the village-street style labs (vil_*.js): the style tag drawn on top of the frame and a seeded random.
export function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
// tag: "N · Name" pill + one line on how it is made, bottom-left (kept off the subject)
export function tag(n, name, how) {
  return (ctx, t) => {
    const W = ctx.canvas.width, s = W / 540; ctx.save(); ctx.font = `900 ${22 * s}px Nunito`; const txt = `${n} · ${name}`;
    const w = ctx.measureText(txt).width + 28 * s, x = 18 * s, y = ctx.canvas.height - 92 * s;
    ctx.fillStyle = 'rgba(12,14,20,0.72)'; ctx.beginPath(); ctx.roundRect(x, y, w, 40 * s, 20 * s); ctx.fill();
    ctx.fillStyle = '#ffb547'; ctx.fillText(txt, x + 14 * s, y + 28 * s);
    ctx.font = `900 ${14 * s}px Inter`; const w2 = ctx.measureText(how).width + 20 * s;
    ctx.fillStyle = 'rgba(12,14,20,0.6)'; ctx.beginPath(); ctx.roundRect(x, y + 46 * s, w2, 26 * s, 13 * s); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillText(how, x + 10 * s, y + 64 * s); ctx.restore();
  };
}
