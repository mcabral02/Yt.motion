# Survival 1: the hottest desert (Dec 29, 2026). No lab, no wheel, no suit: `C0 = 0`, he is in trouble at frame 0
Order: work folder `/home/claude/rick` with the whole kit + `ep02/`, `ep06/`, `ep07/`, `ep08/`; `python3 sculpt.py`; voice in `aud/ep08/c.mp3`; word times with `ep02/tw.py`; copy `ep08.html` and `text08.html` to the work folder; `python3 ep08/build.py`; stills `ep08/still.sh`; `ep08/ep8full.sh` (setsid, resumable, about 65 min); `ep08/finish.sh`.

**His body can grow** (all in `desert.js`), so nothing looks stuck on:
- `build2({ D, A2, pad, pad2, shoe })`: longer legs (D) and arms (A2), wide two-toed pads on feet and hands. `neck(lean, U, F)`: a wooden neck of any length. `quad(...)`: on four legs, with a walk (both legs of one side together, like a camel). `man(...)`: on two.
- `warp(fat, hump)`: the hoodie is moved like clay, all around or into one hump, print and pocket included.
- `lashes(row1, row2)`, `nostril(on, shut)`, `flush(k)` (red skin).
- Desert: dunes, `wall()` (rolling sandstorm), `grains()`, `smoke()`, `embers()`, water hole with palms, a dune that shows a painted shadow (`SHC2`). Heat haze: `uHz` in the grade shader.
Lessons: something fast needs 5-7 sub-frames, two look like a double exposure. Captions sit at 77% of the height, so aim the camera lower when feet matter.

Facts: ground of 80.8 C in the Lut Desert (Zhao et al., BAMS, par.nsf.gov/biblio/10284611; the Sonoran Desert ties). Up to 80 lb of fat in a hump, two rows of lashes, closing nostrils, 30 gallons in 13 minutes (National Geographic, Arabian camel). Fat in one place keeps heat from being trapped, long legs keep the body off the hot ground (San Diego Zoo). Wide feet don't sink (Natural History Museum). Thirsty camels' body temperature swings 3.8 C = 7 F a day (PMC4270234).

**When you reuse this kit: `lashes(0, 0)`.** The user doesn't want eyelashes on Woody (Dec 30); they belong to the camel story only.
