# Powers episode 7: Shrinking (newest template: start here). Third and last counted CHAIN episode, short lab opening
Every fix causes the next problem, and he ends up as a bug. The episode is `shrink.js`.

Order: work folder `/home/claude/rick` with the whole kit + `ep02/` + `ep06/` + `ep07/`; `python3 sculpt.py`; voice into `aud/ep07/` (a wheel, b power, c narration); word times with `ep02/tw.py`; copy `ep07.html` and `text07.html` to the work folder; `python3 ep07/build.py`; stills with `ep07/still.sh`; `ep07/ep7full.sh` (setsid, resumable); `ep07/finish.sh`.
`build.py` takes the shared helpers (sneakers, bare feet, `rig`, `reach`, `crumbs`, cracks) out of `ep06/walls.js`.

New reusable parts:
- **A normal kitchen** (`KN`) and **the same table a hundred times bigger** (`WS`): wood grain, mug with our name, sugar bowl, teaspoon, sugar cubes, a blurred kitchen painted on a cylinder. The scene has no fog.
- `sugar(size, parent)`, `CHK` (full cheeks), `heat()` embers, `BAL` balance with rice, hole with splinters (`HOL`, `SPL`).
- **Water** (`DROP`, `wob()`, `grab()`): glass-like, so frames with it are slower. Beads (`BDQ`) use a cheap material.
- `wax(k)`: turns the whole suit shiny. `SHL`: two amber wing covers. `xleg(i, target)`: four extra legs that find their own knees. `ANT2`: antennae.
- `ant(x, z, turn, t, walk, look)`: a friendly ant with a walk. `SLP`: a giant slipper.

Physics (calculated, scale 1/100): height 1.75 m -> 17.5 mm (0.7 in). Full weight on 1/10,000 of the foot area = 171 MPa, about 5 cars on a quarter; wood gives way near 50-60 MPa. Weight at the same density 0.07 g = 3 grains of rice. Surface against volume is 100 times larger; skin-out cooling from 37 to 28 C in 20 C air takes about 105 s. Keeping warm costs about 51 mW = 0.26 g of sugar a day = 3.7 times his weight. Surface tension along 2-4 cm of contact line 1.4-2.9 mN against a weight of 0.69 mN. Drops on a table stay about 4-5 mm high, so he is swallowed lying down.
