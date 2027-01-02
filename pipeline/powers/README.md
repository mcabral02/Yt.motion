# Powers series kit

**Machine videos: start from `inv02/`** (the fire tank, newest template). **Survival episodes: `ep08/`.** **Start a new Powers episode from `ep10/`** (Powers 9, short opening, newest template; its README lists the order and the reusable parts; `ep09/` is Powers 8). Episode 1 (Time Control) is explained below. What to change for a new episode is in the project doc `pipeline/POWERS_SERIES.md`.

## Run it
1. In a work folder: copy this folder, `npm i three@0.175 puppeteer-core`, `pip install scikit-image scipy faster-whisper`.
2. Put the audio in `aud/` (episode 1's is in `aud/ep01/`: a = "Spin the wheel", b = the power's name and promise, c = narration, c_words.json = word times).
3. `python3 sculpt.py` writes `kidhead.json`.
4. Serve the folder on port 8124, then `node proj.mjs` writes `proj.json` (where props sit on screen, for the labels).
5. `bash epfull.sh` renders clean frames into `epfull/`. It resumes after an interruption. Paths inside point to `/home/claude/rick`: edit them.
6. Render `text.html` with `render.mjs` into `final/`. This adds captions and labels and takes about 5 minutes for a whole episode.
7. `python3 epsound.py` writes `ep_mix.wav`. Then mux with ffmpeg (`-crf 19`).

## Speed
About 50 minutes for 1,821 frames on two cloud CPUs. The Kaggle GPU path (`tools/kaggle/`) has not been tried with this kit yet: test it on 10 frames first, and fall back to the CPU if frames come out black.

## The street set (`street.js`)
Approved Dec 21, 2026: a simple, muted city street (brick, concrete, glass) in plain matte materials, no cars, no pedestrians, little street furniture, hero on the sidewalk, as the user asked. Append it to `ep.js` in place of the last line (`window.renderFrame = frame...`), then add `window.READY = true;`. It hides the lab, adds the street, the city from above and the Flight outfit (white and sky blue, wings on the chest).
- Shots: question on the sidewalk, take-off, flight over the rooftops (`setSt`).
- `DIS.uLine` must be 999 outside the lab, or the hero suit dissolves above 9 units of height.
- Render cost at 1080x1920 on 2 CPUs: about 2.7 s a frame; take-off frames cost five times more (motion blur).
- `street_sound.py` makes the sample's sound; `aud/street/` holds the question line.
- The build also changes the grade's saturation in `ep.js` from 1.12 to 1.03: `mix(vec3(y), col, 1.12)`.
- Layout: the hero's sidewalk is y = 0 and x -1.9 to 1.3; the road is y = -0.1 and x 1.35 to 5.35.

## Lettering (changed Dec 23, 2026, user: "less comics like, still captivating but still educative looking")
- Poppins (`font/poppins-800.woff2` captions, `poppins-700.woff2` labels, open licence). Sentence case, no comic outline, no 3D letters, no bursts.
- Plain words are white and slide up. Key words (`FX`) sit on a colour marker that wipes in; colour carries the meaning (gold = idea, blue = air/cold, red = danger, purple = the power).
- Labels are navy plates: `chip`, `panel`, `dial`, `bar`, `thermo`, and `question(te, rows)` for the big opening question, all in `text.js`. An episode's HUD file only calls them. Write label text in sentence case ("Wind speed", not "WIND SPEED!"). No "BONK!" style stickers.

## When a renderer runs out of memory (Dec 27, 2026)
Two Powers workers next to two Worlds workers used up the 8 GB: the browser lost its graphics context and wrote 199 black frames before anyone looked. `render_skip.mjs` now stops a worker at a lost context or at a frame under `MINKB` (40 KB at full size), and the loop in `ep07/ep7full.sh` starts a new one. Copy that loop for the next episode. Render the two videos one after the other: it takes the same total time.
