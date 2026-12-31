// ---- Inventions 1 HUD: few labels, only what the picture can't say
function hud(f) { const te = f / FPS, cut = (a, b) => te > a && te < b, Y = H * 0.105, C = (a, b, w, p, px = 62, y = Y) => { if (cut(a, b)) chip(W * 0.5, y, w, p, px, pop(te, a)); };
  if (te < 2.60) question(te + 0.9, [['Can you hit', 0.0], ['every mine', 0.12, 'red'], ['and survive?', 0.24, 'hot']], H * 0.075);
  C(13.85, 15.0, 'Mines left: 1,000', 'red', 66); C(17.95, 19.2, 'Try 1: a roller', 'ice', 64); C(21.2, 22.0, 'Roller: scrap', 'red', 66); C(22.9, 23.85, 'Try 2: chains', 'ice', 66);
  if (cut(29.1, 30.95)) { const n = Math.max(1, Math.round(43 * clamp((te - 28.88) / 1.61))); chip(W * 0.5, Y, `${n} chain${n > 1 ? 's' : ''}`, 'ice', 72, te < 29.4 ? pop(te, 29.1) : 1); } C(31.0, 32.5, '142 turns a minute', 'hot', 62); C(35.1, 36.2, 'Flying stones', 'red', 68);
  C(37.45, 38.0, 'Fix: a tank', 'ice', 70); C(38.5, 40.1, 'One engine, two jobs', 'ice', 60); C(42.3, 43.1, 'Jammed', 'red', 80); C(44.0, 45.8, 'Fix: wire cutters', 'ice', 64); C(48.0, 48.55, 'Missed', 'red', 78); C(52.2, 53.6, 'Fix: a counterweight', 'ice', 60); C(55.3, 56.2, 'Field: clear', 'hot', 70); C(60.05, 60.7, 'Fix: chalk', 'ice', 70); C(63.95, 66.0, 'A real machine, 1944', 'hot', 60); C(69.3, 69.96, 'Sherman Crab', 'hot', 84);
}
