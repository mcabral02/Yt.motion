# Powers episode 2: Flight (the template for every new episode)
Episode 1 is one long `ep.js`. From episode 2 on, an episode is a small set of files on top of the shared kit, so copy THIS folder for the next power.

| File | What it holds |
| --- | --- |
| `flight.js` | The episode: props, poses, one block per shot (`si`), cuts in `CUT` (seconds into the narration) |
| `build.py` | Joins the lab opening of `../ep.js` (reorders the capsules so this power wins) + the set from `../street.js` + `flight.js` into `ep02.js` |
| `hud2.js` + `mktext.py` | On-screen badges and gauges + word colours/effects; writes `text02.js` from `../text.js`. New word effects: launch, dash, drip, fold |
| `epsound02.py` | Sound effects timed to the words, music bed, voice (`FG` = gain of the power's name) |
| `tw.py`, `fix_words.py` | Word times (faster-whisper through ffmpeg), then snapping words to the real pauses |
| `still.sh` | `./still.sh out 270 480 "5.7 16.9 f80"` = a contact sheet in a minute (numbers are narration seconds, f = frame) |
| `ep2full.sh` | Full render, resumable |

Order: copy the kit and this folder into one work folder (`/home/claude/rick`), `npm i three@0.175 puppeteer-core`, `python3 sculpt.py`, voice, `tw.py`, `fix_words.py`, `build.py`, stills, `ep2full.sh` (start with setsid), `mktext.py`, text layer with `render.mjs` (`PAGE=text02.html`), `epsound02.py`, mux.

Reusable from this episode: `makePigeon()`, feathers, tears, frost (`setFrost`), O2 molecules, cloud sea + airliner with the channel name (`HI`), crater + rubble, `place()` (tilts him around the hip), `capeFold()` (cape draped over the seat), eyelid blackout.
Watch out: keep the camera inside x < 6.9 on the far sidewalk (facades start at 7), and subframes multiply the camera shake, so use little or no blur on hits.
