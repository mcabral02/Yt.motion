# Powers episode 9: Teleportation (Jan 1, 2027). Newest template: start here (chain format, he stays human, the ask on a parachute)
Order: work folder `/home/claude/rick` with the whole kit; `python3 sculpt.py`; voice into `aud/ep10/` (a wheel, b power, c narration); word times with `ep02/tw.py`; copy `ep10.html` and `text10.html` to the work folder; `python3 ep10/build.py`; stills `ep10/still.sh`; `ep10/ep10full.sh` (setsid, resumable); `ep10/finish.sh` (inside the Python venv, it needs scipy). The scene is `tele.js`.
The chain: teleport to the beach -> the equator moves 250 mph faster, he ploughs through the sand -> arrive seven miles up with a parachute -> cold, thin air -> warm sealed cabin -> too heavy for the parachute -> wings -> too slow -> engines -> 500 mph, too fast for a beach -> runway -> it is an airplane, and he has the middle seat.

New reusable parts:
- `port()` + `squeeze()`: teleport (green ring in, orange ring out, sparks). The spinning Earth with two places and trails (`EG`, `earth()`).
- **Beach** (`BE`): sand, moving sea with foam, palms that bend, parasol, deck chair, sign. Ploughing through sand: `spray()`, furrow, mound.
- **Parachute** `chute()`: letters all around the outside, plain stripes inside, lines that end anywhere. `HARN` harness.
- **Cabin that becomes a plane** `cabin(x, y, z, { wing, eng, pow, gear, roll, pitch, yaw })` with a big window, `seated()` puts him in it.
- **Runway** (`RW`): strip, lights, tower, hangars. **Aircraft cabin** (`INN`): seat rows, bins, two big pigeons with neck pillows. The airliner of `ep02` takes off over the runway.

Physics (calculated): New York (40.7 N) moves east at 465.1 x cos(40.7) = 353 m/s = 790 mph, the equator at 465 m/s = 1,040 mph: the beach is 250 mph faster (268 mph when it lies 6 degrees of longitude further west). Seven miles up (11.3 km) the pressure is about 23% of sea level; the temperature is -50 to -70 F (near the equator about -50 F); at that height you stay conscious for about half a minute. Airliners cruise at 500-575 mph.
