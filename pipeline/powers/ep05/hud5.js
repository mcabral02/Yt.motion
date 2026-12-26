// ---- episode 5 HUD
const CYAN = '#45c4f7', GOLD = '#ffc53d', REDC = '#ee4e4a', GREEN = '#3ecb8a';
function gbars(y, k, rows) { if (k <= 0) return; const w = W * 0.74; g.save(); panel(W * 0.5, y, w + 90 * S, (70 + rows.length * 118) * S, k); rows.forEach(([lab, u, col, txt], i) => { const yy = (-(rows.length - 1) / 2 + i) * 118 * S; labText(lab, -w / 2, yy - 26 * S, 44 * S, '#cfd8f0', 'left'); labText(txt, w / 2, yy - 26 * S, 54 * S, '#ffffff', 'right'); for (const [q, c] of [[1, '#2b3a66'], [Math.max(u, 0.012), col]]) { g.fillStyle = c; g.beginPath(); g.roundRect(-w / 2, yy + 12 * S, w * q, 30 * S, 15 * S); g.fill(); } }); g.restore(); }
const FIXES = [['Steel hands', 10.0], ['3-ton weight', 17.62], ['Steel shoes', 25.6], ['Steel frame', 37.5], ['Wheels', 45.42]];
// the running list of fixes: one small dot per fix, bottom of the label area, so viewers feel the chain grow
function chain(te) { const n = FIXES.filter(q => te >= q[1]).length; if (!n) return; }
function hud(f) { const te = f / FPS - C0, cut = (a, b) => te > a && te < b, e = (a, d = 0.7) => ease((te - a) / d);
  if (cut(0.36, 2.92)) question(te, [['What would', 0.40], ['really', 0.82, 'hot'], ['happen?', 1.12]]);
  if (cut(6.2, 9.05)) gbars(H * 0.135, pop(te, 6.25), [['Front half of the car', 0.55 * e(6.4) + 0.4 * e(6.4), REDC, '1,800 lb'], ['Held by', 0.05, GOLD, te > 8.0 ? 'plastic clips' : '...']]);
  if (cut(9.95, 11.12)) chip(W * 0.5, H * 0.12, 'Fix 1: steel hands', 'ice', 60, pop(te, 10.0));
  if (cut(14.6, 16.48)) gbars(H * 0.135, pop(te, 14.65), [['You', 0.05 * e(14.75, 0.4), CYAN, '165 lb'], ['The car', e(15.0, 0.8), REDC, '3,300 lb']]);
  if (cut(17.62, 19.4)) { const b = te > 18.75; chip(W * 0.5, H * 0.12, b ? 'Balanced' : 'Fix 2: 3 tons', b ? 'ice' : 'hot', 64, pop(te, b ? 18.75 : 17.65)); }
  if (cut(19.9, 21.56)) gbars(H * 0.135, pop(te, 19.95), [['You + car + weight', 0.94 * e(20.0), REDC, '4.7 tons'], ['An elephant', 0.90 * e(20.5, 0.6), CYAN, '4.5 tons']]);
  if (cut(21.65, 22.5)) chip(W * 0.5, H * 0.12, '150 pounds per square inch', 'red', 50, pop(te, 21.7));
  if (cut(23.98, 24.56)) chip(W * 0.5, H * 0.12, 'Sinking', 'red', 66, pop(te, 24.0));
  if (cut(25.6, 27.98)) { const b = te > 26.9; chip(W * 0.5, H * 0.12, b ? '2 feet wide' : 'Fix 3: steel shoes', b ? 'hot' : 'ice', 62, pop(te, b ? 26.9 : 25.65)); }
  if (cut(31.95, 35.18)) gbars(H * 0.135, pop(te, 32.0), [['A spine breaks at', 0.215 * e(32.2, 0.5), CYAN, '~1 ton'], ['On your spine', 0.98 * e(33.7, 0.9), REDC, te > 33.7 ? '4.6 tons' : '...']]);
  if (cut(37.5, 39.45)) chip(W * 0.5, H * 0.105, 'Fix 4: steel frame', 'ice', 60, pop(te, 37.55));
  if (cut(42.1, 43.7)) chip(W * 0.5, H * 0.12, '5 tons', 'red', 84, pop(te, 42.12));
  if (cut(45.42, 47.9)) chip(W * 0.5, H * 0.105, 'Fix 5: wheels', 'ice', 62, pop(te, 45.45));
  const P5 = [['Steel hands', 49.74, 50.62], ['A weight on the back', 50.7, 51.7], ['A metal frame', 51.8, 52.7], ['Wheels', 52.85, 53.45]]; P5.forEach(([w, a, b]) => { if (cut(a, b)) chip(W * 0.5, H * 0.12, w, 'hot', 66, pop(te, a)); });
  if (cut(55.28, 56.2)) chip(W * 0.5, H * 0.105, 'Forklift', 'hot', 108, pop(te, 55.3));
  if (cut(57.2, 59.7)) question(te, [['Would you', 57.26], ['still pick it?', 57.7, 'hot']], H * 0.085);
}
