# Powers episode 5: Super Strength (newest template: start here). First episode of the CHAIN test
Every fix causes the next problem, and at the end all the fixes together turn out to be something else (a forklift). The episode is `strength.js`.

Order: work folder with the whole kit + `ep02/` + `ep05/`; `python3 sculpt.py`; voice into `aud/ep05/` (a wheel, b power, c narration, d cold open); word times with `ep02/tw.py`; **`ep05/tighten.py`** shortens the pauses and lifts the tempo a little (67.4 s became 58.9 s, still one take); word times again; copy `ep05/ep05.html` and `ep05/text05.html` to the work folder; `python3 ep05/build.py`; stills with `ep05/still.sh`; `ep05/ep5full.sh` (setsid); `ep05/finish.sh` (text, sound, join).

**Check for name clashes first**: the parts are joined into one file. `cp ep05.js x.mjs && node --check x.mjs` finds a name used twice in a second. The renderer now stops at the first page error instead of waiting for ten minutes.

New reusable parts:
- **Park set** (`PK`): lawn with grass tufts, path, hedge, trees, a Curio.Create park sign, bench, a row of quiet buildings. `mode5('st')` shows it and hides the street.
- **Toy car** (`CAR`, front looks to -x, `CK` = size) with a loose bumper (`BMP`). `carGround()` parks it, `carHeld()` puts it on his hands.
- **Gear that adds up**: `gear(n)` shows the first n fixes (steel hands, weight, manhole shoes, frame, wheels). All of it hangs on `kid`, so it leans, sinks and rolls with him. `paintY(k)` paints it yellow.
- `rig(x, z, turn, {pitch, roll, y})` tips him about his toes; `reach(i, [x,y,z])` makes an arm find a point; `earth()` clods, `sparks_5()`, `SPIN` spine drawn on top of the body.
- When he looks to the right of the screen, a NEGATIVE head turn brings his face to the camera.

Physics (calculated): car 1,500 kg = 3,300 lb, 20 times his 75 kg; its front half is about 1,800 lb; the car's middle is about 1.1 m in front of his toes, so about 3 tons (2,700 kg) half a metre behind him balances it; together 4.7 US tons, an Asian elephant is about 4.5; on two shoe soles (about 62 square inches) that is about 150 psi, far more than soft soil carries (about 10-15 psi); two steel discs 2 feet wide bring it down to about 10 psi; a lumbar vertebra of an average adult breaks at roughly 1 ton, and about 4.6 tons rest on his.
