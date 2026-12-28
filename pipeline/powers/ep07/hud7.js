// ---- episode 7 HUD
const CYAN = '#45c4f7', GOLD = '#ffc53d', REDC = '#ee4e4a';
function hud(f) { const te = f / FPS - C0, cut = (a, b) => te > a && te < b, Y = H * 0.105, C = (a, b, w, p, px = 62, y = Y) => { if (cut(a, b)) chip(W * 0.5, y, w, p, px, pop(te, a)); };
  if (cut(0.45, 3.1)) question(te, [['What would', 0.40], ['really', 0.92, 'hot'], ['happen?', 1.24]]);
  if (cut(3.55, 5.2)) { const k = te < 4.05 ? 1 : te < 4.48 ? 0.62 : te < 4.85 ? 0.30 : 0.01; chip(W * 0.5, Y, k === 1 ? 'Height: 5 ft 9' : k === 0.62 ? 'Height: 3 ft 7' : k === 0.30 ? 'Height: 1 ft 9' : 'Height: 0.7 inches', k === 0.01 ? 'hot' : 'ice', 66, pop(te, k === 0.01 ? 4.85 : 3.55)); }
  C(5.35, 6.98, 'Weight: still 154 lb', 'red', 64); C(7.75, 9.55, 'Pressure: 5 cars on a coin', 'red', 50); C(9.68, 10.42, 'Like a nail', 'red', 76);
  C(10.85, 12.42, 'Fix 1: lose the weight', 'ice'); if (cut(13.75, 15.25)) { const n = te < 14.1 ? 1 : te < 14.35 ? 2 : 3; chip(W * 0.5, Y, n === 3 ? '3 grains of rice' : n === 2 ? '2 grains' : '1 grain', 'hot', 66, pop(te, n === 3 ? 14.35 : 13.75)); }
  C(16.45, 18.86, te < 17.3 ? 'Heat loss' : 'Heat loss: ×100', 'red', 66); if (cut(18.95, 21.1)) { const q = clamp((te - 18.95) / 1.5), s = Math.round(120 * (1 - q)), b = Math.round(98.6 - 16.2 * q); chip(W * 0.5, Y, `0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}   Body: ${b}°F`, q > 0.6 ? 'red' : 'ice', 58, pop(te, 18.95)); }
  C(21.75, 23.45, 'Fix 2: burn sugar', 'ice'); if (cut(23.75, 26.55)) { const n = te < 24.05 ? 1 : te < 24.35 ? 2 : te < 24.65 ? 3 : 4; chip(W * 0.5, Y, n === 4 ? '4× your weight, daily' : `${n}× your weight`, n === 4 ? 'red' : 'hot', 60, pop(te, n === 4 ? 24.65 : 23.75)); }
  C(27.85, 28.56, 'Thirsty', 'hot', 72); C(31.5, 32.66, 'Surface tension', 'ice', 64); C(33.4, 35.4, 'Pull: 2× your weight', 'red', 62); C(36.0, 37.0, 'Swallowed', 'red', 76);
  C(37.75, 39.1, 'Fix 3: wax', 'ice', 70); C(40.0, 41.14, 'Waterproof', 'ice', 68); C(41.75, 42.42, 'Grip: zero', 'red', 72);
  if (cut(43.5, 45.75)) { const n = [43.50, 43.92, 44.30, 44.68].filter(d => te > d).length; chip(W * 0.5, Y, n < 4 ? `Fix 4: +${n} leg${n > 1 ? 's' : ''}` : 'Fix 4: +4 legs', 'ice', 66, pop(te, [43.50, 43.92, 44.30, 44.68][n - 1])); } C(46.95, 48.25, 'Unstoppable', 'hot', 70);
  C(50.2, 50.9, 'Shell', 'hot', 76); C(51.15, 51.76, 'Six legs', 'hot', 72); C(52.1, 52.94, 'Sugar diet', 'hot', 70); C(54.8, 55.52, 'A bug', 'red', 96);
  C(57.45, 59.08, 'Incoming: one slipper', 'red', 58);
  if (cut(60.4, 61.32)) question(te, [['Would you', 60.45], ['still pick it?', 60.68, 'hot']], H * 0.075);
}
