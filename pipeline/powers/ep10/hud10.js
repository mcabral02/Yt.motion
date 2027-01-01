// ---- episode 9 HUD
function hud(f) { const te = f / FPS - C0, cut = (a, b) => te > a && te < b, Y = H * 0.105, C = (a, b, w, p, px = 62, y = Y, x = W * 0.5) => { if (cut(a, b)) chip(x, y, w, p, px, pop(te, a)); };
  if (cut(0.24, 3.08)) question(te, [['What would', 0.26], ['really', 0.80, 'hot'], ['happen?', 1.12]]);
  C(6.55, 8.68, 'Your street: 790 mph', 'ice', 58, H * 0.080); C(7.60, 8.68, 'The beach: 1,040 mph', 'hot', 58, H * 0.150);
  if (cut(9.36, 12.10)) { const q = clamp((te - 9.36) / 0.9); chip(W * 0.5, Y, `${Math.round(250 * ease(q))} mph`, 'red', 84, pop(te, 9.36)); }
  C(12.95, 14.05, '7 miles up', 'ice', 68); C(14.30, 15.10, 'Fix 1: parachute', 'hot', 62);
  if (cut(16.72, 18.20)) { const q = ease((te - 16.72) / 0.75); chip(W * 0.5, H * 0.085, `${Math.round(lerp(75, -50, q))}°F`, q > 0.4 ? 'ice' : 'hot', 84, pop(te, 16.72)); } C(18.42, 19.62, 'Air: one quarter', 'red', 66, H * 0.085);
  C(22.70, 24.50, 'Fix 2: a warm cabin', 'hot', 60); C(24.90, 25.80, 'Air: 100%', 'ice', 66); C(27.20, 29.28, '1 ton', 'red', 92, H * 0.075); C(31.06, 32.2, 'Fix 3: wings', 'hot', 72);
  if (cut(32.30, 34.10)) { const q = ease((te - 32.35) / 1.2); chip(W * 0.5, Y, `Speed: ${Math.round(lerp(140, 20, q) / 5) * 5} mph`, q > 0.5 ? 'red' : 'ice', 64, pop(te, 32.30)); } C(34.78, 35.95, 'Fix 4: engines', 'hot', 68); C(36.0, 36.70, 'It flies!', 'ice', 76);
  if (cut(37.60, 39.55)) { const q = ease((te - 37.6) / 0.8); chip(W * 0.5, Y, `${Math.round(500 * q / 10) * 10} mph`, 'red', 86, pop(te, 37.6)); } C(42.42, 43.95, 'Fix 5: a runway', 'hot', 66);
  C(45.88, 46.86, 'A warm cabin', 'hot', 70); C(46.98, 47.52, 'Wings', 'hot', 84); C(47.62, 48.18, 'Engines', 'hot', 84); C(48.30, 49.04, 'A runway', 'hot', 78); C(51.30, 52.12, 'An airplane', 'red', 86);
}
