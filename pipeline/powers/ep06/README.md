# Powers episode 6: Walking Through Walls (newest template: start here). Second CHAIN episode, first with the short lab opening
Every fix causes the next problem, and he ends up as a coat hook next to a door. The episode is `walls.js`.

**New opening, no cold open:** `C0 = 3.35`, `OPEN = 113`. `warp()` in `walls.js` squeezes the old lab (spin 2.25 s, swap 1.26 s) and shows it until 3.6 s; `epsound06.py` has the same warp. Change both together.

Order: work folder `/home/claude/rick` with the whole kit + `ep02/` + `ep04/` + `ep06/`; `python3 sculpt.py`; voice into `aud/ep06/` (a wheel, b power, c narration); word times with `ep02/tw.py`, then match them to the script (a small fix in the word list: "20" -> "twenty", "mid -air" -> "mid-air"); copy `ep06.html` and `text06.html` to the work folder; `python3 ep06/build.py`; stills with `ep06/still.sh`; `ep06/ep6full.sh` (setsid, resumable); `ep06/finish.sh`.

New reusable parts:
- **See-through hero** (`GH` 0..1): the renderer draws the picture without him and with him and blends the two. No inner parts ever show. It doubles the render time of those frames (about 5 s each on two CPUs).
- **Wall set** (`WS`): sidewalk, brick wall (`bBox` = bricks at world scale) with a door that swings, trees, buildings on three sides. `WL.position.z = -0.78` moves the wall back so he stays visible from the side.
- **Falling through the ground** (`LY`, `layers(u)`), **the Earth with a slice cut out** (`EG`), `ripples()`, wrist switch (`swOn`), ruler, cracks, brick crumbs, coat and hat, bare feet (`FEET`), shoes that stay behind (`SHC`).
- `fly(x, y, b)` flying pose, `run6()` run cycle, `walk()`.
- A new capsule for the wheel is added in `build.py` (`blk['WALLS']`).

Physics (calculated): wall 0.20 m + body 0.30 m = 0.5 m. Walking 1.4 m/s: 0.36 s inside, fall 0.6 m = 2 feet. Running 6.7 m/s (15 mph): 0.075 s, fall 2.7 cm = 1 inch. Free fall to the centre of the Earth without friction: about 19 minutes with the real density (21 with an even one), about 9.9 km/s = 22,000 mph there. Light passes through his eyes, so he can't see.
