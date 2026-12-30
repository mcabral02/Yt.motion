// ---- episode 8 HUD
function hud(f) { const te = f / FPS - C0, cut = (a, b) => te > a && te < b, Y = H * 0.105, C = (a, b, w, p, px = 62, y = Y) => { if (cut(a, b)) chip(W * 0.5, y, w, p, px, pop(te, a)); };
  if (cut(0.38, 3.45)) question(te, [['What would', 0.40], ['really', 0.94, 'hot'], ['happen?', 1.22]]);
  if (cut(6.62, 9.72)) { chip(W * 0.26, H * 0.075, 'Air: 30', 'hot', 60, pop(te, 6.75)); if (te > 7.95) chip(W * 0.74, H * 0.075, 'Water: 1', 'ice', 60, pop(te, 8.05)); }
  C(9.95, 11.30, 'Sitting still', 'ice', 66); if (cut(11.40, 14.10)) { const n = te < 12.84 ? 1 : te < 13.12 ? 2 : te < 13.40 ? 3 : 4; chip(W * 0.5, Y, te < 12.8 ? '1 bathtub' : `${n} tubs in ${n * 3} minutes`, te < 12.8 ? 'hot' : 'red', 62, pop(te, n === 1 ? 11.40 : [0, 0, 12.84, 13.12, 13.40][n])); }
  C(14.40, 15.80, 'Lungs: too small', 'red', 62); C(16.66, 17.38, 'Fix 1: gills', 'ice', 72);
  if (cut(18.60, 20.12)) { chip(W * 0.5, Y, te < 19.4 ? 'Blood goes out warm' : 'and comes back cold', te < 19.4 ? 'red' : 'ice', 56, pop(te, te < 19.4 ? 18.60 : 19.4)); } C(20.70, 21.82, 'Heat loss: 3,500 watts', 'red', 56);
  if (cut(22.0, 25.08)) { const q = clamp((te - 22.1) / 2.3), s = Math.round(180 * q), b = (98.6 - 3.6 * q).toFixed(1); chip(W * 0.5, Y, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}   Body: ${b}°F`, q > 0.6 ? 'red' : 'ice', 60, pop(te, 22.0)); }
  C(26.30, 28.32, 'Fix 2: fat', 'ice', 74); C(28.90, 30.12, 'Fat floats', 'red', 70); C(32.30, 33.05, 'Fix 3: a tail', 'ice', 72); C(33.60, 34.58, 'Going down', 'ice', 66);
  if (cut(35.9, 37.72)) { const q = clamp((te - 35.95) / 0.8); chip(W * 0.5, Y, `Oxygen needed: ×${Math.max(1, Math.round(1 + 9 * q))}`, q > 0.6 ? 'red' : 'hot', 60, pop(te, 35.9)); }
  if (cut(37.95, 39.58)) { const n = clamp(Math.floor((te - 38.0) / 0.125) + 1, 1, 10); chip(W * 0.5, Y, `${n} bathtub${n > 1 ? 's' : ''}`, n === 10 ? 'red' : 'hot', 68, pop(te, n === 10 ? 39.125 : 37.95)); } C(39.90, 40.90, 'Freezing again', 'red', 66);
  C(41.80, 43.28, te < 42.62 ? 'Fix 4: close the gills' : 'Gills: closed', 'ice', 60); C(43.60, 44.32, 'Warm', 'hot', 74); if (cut(44.75, 45.5)) chip(W * 0.5, Y, 'Oxygen: 0%', 'red', 74, pop(te, 44.75) * (1 + 0.04 * Math.sin(te * 22))); C(48.95, 50.2, 'New nose', 'hot', 72);
  C(51.84, 52.18, 'Fat', 'hot', 84); C(52.34, 52.84, 'A tail', 'hot', 80); C(53.12, 53.78, 'A blowhole', 'hot', 74); C(55.60, 55.92, 'A whale', 'red', 92);
  C(57.50, 58.80, 'Breathes: air only', 'red', 62); if (cut(60.02, 61.34)) question(te, [['Would you', 60.05], ['still pick it?', 60.24, 'hot']], H * 0.075);
}
