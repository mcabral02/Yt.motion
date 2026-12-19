// locations.js smoke test: one still per location (render.py loc_test.js 270 480 outdir 0.5 1.5 2.5 3.5 4.5 5.5)
import { makeStage, makeChar, PAL } from './kit.js';
import { castChar } from './cast.js';
import { makeWorld, V } from './world.js';
import { kitUtil, livingRoom, office, hallway, bedroom, gymStage, louStoop } from './locations.js';
const SENT = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]], WORDS = [], VDUR = 6;
export const FPS = 30, DURATION = 6;
export function build(gl, W, H, opt = {}) {
  const IN = makeStage(gl, W, H, { ...opt, indoor: true, fov: 40, shadowBox: 14 });
  const DY = makeStage(gl, W, H, { ...opt, renderer: IN.renderer, fov: 42, shadowBox: 22 });
  const U = kitUtil(IN.scene), UD = kitUtil(DY.scene);
  const L = [livingRoom(IN.scene, U, { x: 0, christmas: true, banner: 'TEST' }), office(IN.scene, U, { x: -80, onAir: true }), hallway(IN.scene, U, { x: -120, banner: 'HALL' }),
    bedroom(IN.scene, U, { x: 40, banner: 'MY ROOM' }), gymStage(IN.scene, U, { x: 80 }), louStoop(DY.scene, UD, { z: 66 })];
  const hero = castChar('me');
  const E = makeWorld({ W, H, num: 0, SENT, WORDS, VDUR, cast: [hero], stages: [IN, DY] });
  L.forEach((loc, i) => E.shot(i, i === 5 ? DY : IN, (t) => { const [p, l] = loc.cams.wide; E.place(hero, i === 5 ? loc.x : loc.x ?? 0, i === 5 ? loc.z + 5 : 0, i === 5 ? Math.PI : 0); E.P(hero, t, [[0, 'happy']], null, 1); E.shoot(E.stage, V(...p), V(...l), t, 0); }));
  return E.finish({});
}
