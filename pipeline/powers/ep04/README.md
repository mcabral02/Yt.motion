# Powers episode 4: Invisibility (the newest template: start here)
First episode of the "payoff first + a question worth arguing about" test. Same layout as `ep03/`; the episode is `invis.js`.

Order: work folder with the whole kit + `ep02/`, `ep03/`, `ep04/`; `python3 sculpt.py`; voice into `aud/ep04/` (a wheel, b power, c narration, **d cold open**); word times with `ep02/tw.py`; `python3 ep04/build.py`; stills with `ep04/still.sh`; `ep04/ep4full.sh` (setsid); `python3 ep04/mktext.py`; text layer twice (`PAGE=text04.html`, and once more with `?cold=1`); `python3 ep04/epsound04.py`; `ep04/finish.sh` joins it all.

**Cold open:** nothing extra is rendered. The text page with `cold=1` shows the clean frames from narration second 41.70 with the cold-open words on top; those 82 frames and their own sound go in front of the episode. The last shot ends on the same framing, so the loop is seamless. There is no return to the wheel at the end.

Reusable parts that are new here:
- `look(mode, {k, eyes})` repaints his whole body without new models: `normal`, `suit` (head and hands gone), `glass` (real refraction), `ghost` (faint outline), `snow` (crust that grows with `cov`, with a hole for the belly). `eyes` floats the two eyeballs at any size.
- `rays(polylines, t)`: light rays with moving beads that can bend. `snowF`, `weather(k)`: snowfall and a street that turns white. `flame`, `BRDG` poster board, `CUP` glass of water with a straw, `SAND` sandwich in four bite stages, `lunch()` pieces in the stomach, `crumbs`.
- `DARK`: closes the picture to black (his own eyes going blind).

Physics used: water bends light with an index of 1.33 against 1.00 for air; a ball of water focuses parallel light one radius behind its surface, which is why a head-sized one can scorch paper; adults are about 60% water; a solid meal has mostly left the stomach after about 4 hours; an eye that lets all light through forms no image.
