// ---- Inventions 2 HUD: few labels, only what the picture can't say. Times come from the words.
const LJ2 = await (await fetch('/aud/inv2/lines.json')).json(), WJ2 = await (await fetch('/aud/inv2/c_words.json')).json(), nw2 = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, ''), Q = (i, p, n = 0) => WJ2.slice(LJ2[i], LJ2[i + 1] ?? WJ2.length).filter(w => nw2(w[2]).startsWith(p))[n][0];
function hud(f) { const te = f / FPS, cut = (a, b) => te > a && te < b, Y = H * 0.105, C = (a, b, w, p, px = 62, y = Y) => { if (cut(a, b)) chip(W * 0.5, y, w, p, px, pop(te, a)); };
  if (te < 2.55) question(te + 0.9, [['Blow out', 0.0], ['this fire', 0.12, 'red'], ['like a candle', 0.24, 'hot']], H * 0.075);
  C(Q(3, 'giant'), Q(3, 'but') - 0.1, 'Try 1: a giant fan', 'ice', 62); C(Q(3, 'melts') - 0.1, Q(4, 'subscribe') - 0.16, 'Fan: melted', 'red', 70);
  C(Q(5, 'fighter'), Q(5, 'now') - 0.1, 'Try 2: a jet engine', 'ice', 62); C(Q(5, 'shoots') + 0.1, Q(6, 'so') - 0.14, 'Brakes: none', 'red', 68);
  C(Q(6, 'truck'), Q(6, 'it', 1) - 0.12, 'Fix: a truck', 'ice', 70); C(Q(6, 'this') + 0.1, Q(7, 'so') - 0.14, 'Too weak', 'red', 76);
  C(Q(7, 'two'), Q(7, 'but') - 0.12, 'Fix: two engines', 'ice', 66); C(Q(7, 'slides') - 0.1, Q(8, 'so') - 0.14, 'Too light', 'red', 76);
  C(Q(8, 'tank') - 0.05, Q(8, 'the') - 0.12, 'Fix: a tank', 'ice', 72); C(Q(8, 'out') - 0.05, Q(9, 'for') - 0.1, 'Fire: out!', 'hot', 78);
  C(Q(9, 'glowing') - 0.05, Q(9, 'and') - 0.12, 'Still red hot', 'red', 70); C(Q(10, 'water') - 0.05, Q(10, 'now') - 0.12, 'Fix: water', 'ice', 74); C(Q(10, 'stays'), Q(11, 'its') - 0.14, 'Fire: out', 'hot', 78);
  C(Q(11, 'real') - 0.05, Q(11, 'it', 1) - 0.1, 'A real machine, 1991', 'hot', 60);
  if (cut(Q(11, 'blew') + 0.05, Q(11, 'they') - 0.14)) { const a = Q(11, 'blew') + 0.05, b = Q(11, 'kuwait'), n = Math.max(1, Math.min(9, 1 + Math.floor((te - a) / (b - a) * 9))); chip(W * 0.5, Y, `Fires out: ${n}`, 'ice', 72, te < a + 0.3 ? pop(te, a) : 1); }
  C(Q(11, 'big') - 0.05, Q(12, 'just') - 0.16, 'Big Wind', 'hot', 92);
}
