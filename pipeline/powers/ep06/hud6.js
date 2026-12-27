// ---- episode 6 HUD
const CYAN = '#45c4f7', GOLD = '#ffc53d', REDC = '#ee4e4a';
function hud(f) { const te = f / FPS - C0, cut = (a, b) => te > a && te < b, Y = H * 0.105, C = (a, b, w, p, px = 62, y = Y) => { if (cut(a, b)) chip(W * 0.5, y, w, p, px, pop(te, a)); };
  if (cut(0.45, 3.5)) question(te, [['What would', 0.56], ['really', 0.82, 'hot'], ['happen?', 1.18]]);
  if (cut(11.45, 14.66)) { const q = clamp((te - 11.45) / 3.2), d = Math.round(1800 * Math.pow(q, 2.2) / 10) * 10; chip(W * 0.5, Y, te < 11.9 ? 'Depth: 50 feet' : `Depth: ${Math.max(10, d).toLocaleString('en-US')} miles`, q > 0.66 ? 'red' : 'hot', 62, pop(te, 11.45)); }
  C(15.1, 16.45, 'About 20 minutes', 'hot', 66); C(16.5, 17.68, '22,000 mph', 'red', 74);
  C(18.5, 20.25, 'Fix 1: a switch', 'ice'); C(20.3, 21.4, 'On for 0.33 seconds', 'hot');
  C(23.7, 24.9, 'Drop: 2 feet', 'red', 66); C(26.45, 28.45, 'Stuck', 'red', 74);
  C(28.75, 30.5, 'Fix 2: run', 'ice'); C(30.9, 31.92, 'Drop: 1 inch', 'hot'); C(33.78, 34.68, 'Shoes: lost', 'red');
  C(35.55, 36.92, 'Fix 3: jump', 'ice'); C(37.6, 39.7, 'Light goes straight through', 'hot', 52);
  if (cut(39.8, 42.28)) { const k = ease((te - 39.8) / 0.28), hh = H * 0.5 * k; g.save(); g.fillStyle = 'rgba(3,5,12,0.94)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, hh); g.quadraticCurveTo(W / 2, hh + H * 0.10 * (1 - k) * 2 + 2, 0, hh); g.fill(); g.beginPath(); g.moveTo(0, H); g.lineTo(W, H); g.lineTo(W, H - hh); g.quadraticCurveTo(W / 2, H - hh - H * 0.10 * (1 - k) * 2 - 2, 0, H - hh); g.fill(); g.restore(); if (te > 40.2) chip(W * 0.5, H * 0.42, 'What you see', 'ice', 70, pop(te, 40.2)); }
  C(42.85, 45.02, 'Out of the wall yet?', 'ice', 58); C(45.12, 45.76, 'Nope', 'red', 84);
  C(46.1, 47.16, 'Head: out', 'ice', 66); C(47.4, 48.34, 'Legs: other side', 'red', 62); C(48.75, 50.46, 'Middle: wall', 'hot', 66);
  C(52.45, 53.1, 'Coat hook', 'hot', 96); C(54.55, 55.6, 'A door', 'hot', 84);
  if (cut(56.98, 58.75)) question(te, [['Would you', 57.02], ['still pick it?', 57.2, 'hot']], H * 0.075);
}
