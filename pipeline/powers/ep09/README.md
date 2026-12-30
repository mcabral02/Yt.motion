# Powers episode 8: Breathing underwater (Dec 30, 2026). Newest template: start here (chain format, short lab opening)
Order: work folder `/home/claude/rick` with the whole kit + `ep02/`, `ep05/` (tighten.py), `ep06/`, `ep07/`, `ep09/`; `python3 sculpt.py`; voice into `aud/ep09/` (a wheel, b power, c narration); word times with `ep02/tw.py`; copy `ep09.html` and `text09.html` to the work folder; `python3 ep09/build.py`; stills `ep09/still.sh`; `ep09/ep9full.sh` (setsid, resumable); `ep09/finish.sh`. The scene is `pool.js`.
The chain: water holds 30x less oxygen -> gills -> the water steals his heat -> fat -> he floats -> tail -> 10x more oxygen, freezing again -> gills closed for good -> breathes air through a hole in his head -> a whale, and whales can't breathe underwater.

New reusable parts:
- **Swimming pool** (`PL` under water, `DK` the hall above): `modeP('above' | 'under')`, water sheet `water(t, under)` with splash waves (`SPLQ`), moving net of light on everything (`CAU`, a spotlight with a drawn map), shafts, `bubs()`, `burst()`, `ambient()`, `splash()`, `spout()`, foam `rings()`.
- `cubes()` (air 30, water 1), `TUB` bathtubs with a water level (`tubW`), `stream()` water from a tub into his mouth, inflatable whale `toy()`.
- His body: `gills(t, out, open, beads, size)`, `warpH(fat)` = fat for the hero suit, `tail(k, fat, bend, swing, phase, fluke)` replaces the legs, `BLW` blowhole, `chill(k)` blue and cold, `cheeks(k)`.

Physics (calculated): water at 79 F holds about 5.7 mL of oxygen per litre, air 210: 30-37 times less. At rest a body uses about 250 mL a minute, so 44 L of water a minute even if every bit is taken out: a 150 L bathtub in 3.4 minutes. Blood through gills reaches the water's temperature: 5 L/min x 3.8 kJ/L/K x 11 K = about 3.5 kW against the 0.1 kW a body makes; from 98.6 to 95 F in about 2.6 minutes. 10 cm of fat gives about 17 kg of lift. Hard swimming takes about 10 times the oxygen of rest. Whales breathe air through a blowhole.
