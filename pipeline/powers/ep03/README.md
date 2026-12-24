# Powers episode 3: Super Speed (the newest template: start here)
Same layout as `ep02/`. The episode is `speed.js`; `build.py` joins it to the lab opening, the street and the shared library half of `ep02/flight.js` (pigeon, feathers, dust, poses, `K()`, `place()`, `arm()`, `legs()`, `faceS()`).

Order: work folder with the whole kit + `ep02/` + `ep03/`; `python3 sculpt.py`; voice into `aud/ep03/`; `tw.py`; copy `c_words.json` to `c_words_raw.json`; `python3 ep03/fix_words.py`; `python3 ep03/build.py`; stills with `still.sh`; `ep3full.sh` (setsid); `python3 ep03/mktext.py`; text layer (`PAGE=text03.html`); `python3 ep03/epsound03.py`; mux. Run every command from the work folder.

Reusable parts that are new here:
- **Treadmill street** (`RUN`): one 31 m block repeated five times that slides past, so he can run for as long as needed. Mode `mode3('run')`.
- **Speed blur** (`zoomBlur`): smears the finished frame outwards and keeps him sharp. Almost free, unlike sub-frames. Set `ZB = [strength, x, y, z]` in a shot.
- `gait(phase, stride, lean, {steady})`: run cycle with the feet on the ground. `smoke()`, `sparkF()`, skid marks, `airF()` + `shell` (air piling up, cold to hot), lamp post, eyelid blink, loose boots, bare wooden feet, `trail`.
- Labels in `hud3.js`: `gbars` (comparison bars), `field` (football field), `loading`.

Outfit: orange and navy with a double chevron. Keep it away from a red suit with a lightning bolt, which belongs to somebody else.

Physics used (checked by calculation): 343 m/s (767 mph); at 1 g of shoe grip that takes 35 s and 6.0 km (3.7 miles); in one 0.15 s blink it is 233 g; drag about 5 tonnes (0.5 x 1.2 x 343² x 0.7 m²); air on the skin about 73 °C (163 °F); 0.25 s of reaction time = 86 m (94 yards); stopping from 60 mph at 1 g = 120 ft in 2.73 s.
