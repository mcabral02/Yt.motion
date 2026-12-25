// ---- episode 4 HUD
const CYAN = '#45c4f7', GOLD = '#ffc53d', REDC = '#ee4e4a', GREEN = '#3ecb8a';
function gbars(y, k, rows) { if (k <= 0) return; const w = W * 0.74; g.save(); panel(W * 0.5, y, w + 90 * S, (70 + rows.length * 118) * S, k); rows.forEach(([lab, u, col, txt], i) => { const yy = (-(rows.length - 1) / 2 + i) * 118 * S; labText(lab, -w / 2, yy - 26 * S, 44 * S, '#cfd8f0', 'left'); labText(txt, w / 2, yy - 26 * S, 54 * S, '#ffffff', 'right'); for (const [q, c] of [[1, '#2b3a66'], [Math.max(u, 0.012), col]]) { g.fillStyle = c; g.beginPath(); g.roundRect(-w / 2, yy + 12 * S, w * q, 30 * S, 15 * S); g.fill(); } }); g.restore(); }
function hud(f) { const te = f / FPS - C0, cut = (a, b) => te > a && te < b;
  if (cut(0.38, 3.85)) question(te, [['What would', 0.40], ['really', 0.86, 'hot'], ['happen?', 1.24]]);
  if (cut(5.5, 7.9)) { chip(W * 0.5, H * 0.10, 'You: invisible', 'ice', 58, pop(te, 5.55)); chip(W * 0.5, H * 0.168, 'Your suit: not', 'red', 58, pop(te, 7.05)); }
  if (cut(9.1, 9.85)) chip(W * 0.5, H * 0.12, 'Invisible suit', 'ice', 62, pop(te, 9.12));
  if (cut(11.25, 14.25)) { const h = 4 * ease((te - 11.5) / 2.0), m = Math.round(h * 60); gbars(H * 0.125, pop(te, 11.3), [['Your lunch, digesting', h / 4, GOLD, `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`]]); }
  if (cut(16.1, 18.95)) { const b = te > 17.95; chip(W * 0.5, H * 0.12, b ? 'See-through' : 'Invisible? No', b ? 'ice' : 'red', 66, pop(te, b ? 17.95 : 16.4)); }
  if (cut(19.3, 21.05)) gbars(H * 0.12, pop(te, 19.35), [['Water in your body', 0.6 * ease((te - 19.5) / 0.7), CYAN, `${Math.round(60 * ease((te - 19.5) / 0.7))}%`]]);
  if (cut(21.1, 23.7)) chip(W * 0.5, H * 0.12, te > 22.6 ? 'Same trick as the straw' : 'Water bends light', 'hot', te > 22.6 ? 54 : 62, pop(te, te > 22.6 ? 22.6 : 21.15));
  if (cut(25.0, 28.7)) { const b = te > 27.45; chip(W * 0.5, H * 0.12, b ? 'Fire!' : te > 26.0 ? 'All the sunlight in one spot' : 'Your head = a lens', b ? 'red' : 'hot', b ? 84 : te > 26 ? 50 : 60, pop(te, b ? 27.45 : te > 26 ? 26.0 : 25.05)); }
  if (cut(28.95, 31.75)) { const n = lerp(1.33, 1.0, ease((te - 29.3) / 1.4)); gbars(H * 0.125, pop(te, 29.0), [['How much you bend light', (n - 1) / 0.36, CYAN, te > 30.65 ? 'Same as air' : n.toFixed(2)]]); }
  if (cut(35.5, 39.3)) { const b = te > 37.7; chip(W * 0.5, H * 0.105, b ? 'Light goes straight through' : te > 36.36 ? 'Eyes stop the light' : 'Light goes in', b ? 'red' : 'hot', 54, pop(te, b ? 37.7 : te > 36.36 ? 36.36 : 35.55)); if (te > 36.55) chip(W * 0.5, H * 0.17, b ? 'You see nothing' : 'You can see', b ? 'red' : 'ice', 54, pop(te, b ? 38.1 : 36.6)); }
  if (cut(40.45, 41.6)) chip(W * 0.5, H * 0.12, 'Eyes: visible again', 'ice', 58, pop(te, 40.5));
  if (cut(42.55, 44.4)) chip(W * 0.5, H * 0.12, 'You: 99% invisible', 'ice', 60, pop(te, 42.6));
  if (cut(50.95, 52.8)) { chip(W * 0.5, H * 0.105, 'One snowman', 'base', 60, pop(te, 51.0)); chip(W * 0.5, H * 0.172, 'One sandwich', 'hot', 60, pop(te, 51.9)); }
  if (cut(55.6, 57.9)) question(te, [['Would you', 55.68], ['still pick it?', 56.0, 'hot']], H * 0.115);
}
