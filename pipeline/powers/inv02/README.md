# Machine 2: the jet-engine fire tank, Big Wind (Jan 2, 2027). Newest template for a machine video
**Order of work** (work folder `/home/claude/rick` = a copy of `pipeline/powers/`, with `npm i three@0.175 puppeteer-core`):
1. `python3 sculpt.py`; one Arthur take into `aud/inv2/raw.mp3`; `ep02/tw.py` (word times); `inv01/tighten.py` (shorter pauses, tempo 1.04) writes `aud/inv2/c.mp3`; `ep02/tw.py` again; `inv02/words.py`.
2. `python3 inv02/build2.py` joins desert kit + tank model + the shared half of `inv01/mine.js` + `parts.js` (models, effects) + `big.js` (every shot) + the outfit. Stills: `inv02/still.sh out w h "seconds ..." columns` (about 2 s each).
3. `node info2.mjs` (copy of `info.mjs`, must sit in the work folder) writes `NF` and `cuts.json`. Then `mktext.py` (captions, labels from `hud2.js`) and `epsound2.py`.
4. `inv02/full2.sh w h` renders (setsid, resumable). `inv02/finish2.sh` adds text and sound.

**Reusable:** `makeFire()` = a burning well of any size as ONE shader plane (k strength, lift, lean; looks far better than puffs and costs nothing), `SKY` (black smoke lid that clears with `out` 0..1), `makeJet()` (jet blast, `wet` = storm of mist), `engine2()` jet engine, trolley, giant fan that melts, flatbed truck, well head that glows (`hotK`), cradle with cabin and water pipes on the tank, control box with cable, candle, fire helmet.
**Lessons:** film the blast from the side, from behind the machine hides it. A tank must face us when the gun matters. The effects were 10 dB too loud at first: run `clar.py mix voice words.json` (speech band, per word) and aim for a median of 15 dB or more.
**Render workers draw blocks of 60 frames each, so a part moved in one shot stays there in the next one a worker draws** (the cradle floated above the tank in 400 frames; stills in order never showed it). Everything that moves has to be put back in `reset()` (`build2.py` adds the list). Test with stills that jump back: first a drop shot, then later ones. Look at a contact sheet of the FINISHED frames before posting.
**Layout:** he stands near z = 0 and faces the camera; the fire is at (0.55, -8.5), so it towers behind him.

## Facts (checked Jan 1, 2027)
| In the video | Sources |
| --- | --- |
| A burning well can burn for months, black sky | Kuwait 1991: fires from January to November (Wikipedia, "Kuwaiti oil fires") |
| One jet engine on a truck came first and wasn't always enough for big fires | MiGFlug; Car and Driver via Gizmodo; IFLScience; Kuti et al. 2024 (real.mtak.hu/207608) |
| The truck slides with two engines | Our calculation: two R-11F engines give about 77 kN dry thrust; a 10-ton truck with locked wheels on sand holds about 50 kN, a 38-ton tank about 200 kN. Car and Driver also calls the tank "the more stable chassis". Nobody reports that it happened with a truck, so the video shows it as his own attempt and doesn't claim history |
| The gun comes off, two MiG-21 engines go on | MiGFlug, Hackaday, Daily News Hungary, IFLScience |
| Hot metal lights the oil again, so water cools it | MiGFlug ("the glowing metal would simply relight the oil"), Hackaday (20 minutes of spraying against re-ignition) |
| Like a candle | MiGFlug, We Are The Mighty |
| Nine wells in Kuwait in 1991, "Big Wind" | MiGFlug (nine by the builders, ten by another count), Hackaday, Car and Driver |
| A man outside with a control box on a cable (shown, not said) | MiGFlug, Hackaday, Gizmodo |
Left out: weight, litres of water, engine model, exhaust speed (sources disagree), and "the steam blinds the driver" (no source).
