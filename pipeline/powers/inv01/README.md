# Inventions 1: the Crab (Dec 30, 2026)
`crab.js` = the model (hull, turret with a hatch he stands in, moving track links, wheels, arms, spinning drum, 43 chains of real links), a muddy field with grass, fence and toy-like mines, thrown earth, soft dust clouds (`puff`), a blast (`blast(x, z, age)`), and a 2.3 s sample shot (`setC`). It is appended to the desert kit: `inv01/build.sh` writes `inv01.js` and `inv01.html`; needs `sculpt.py` run first and `aud/` in place. Sound of the sample: `sound_sample.py`.
- `flail(angle, t)` turns the drum, `tracks(distance)` rolls tracks and wheels, `earth(z, t)` throws dirt where the chains hit.
- Woody is 1.3 times bigger than in Powers here, so his face reads next to a big machine.
- Dust and smoke are soft cloud planes. Smooth see-through balls looked cheap.
- Chains need 7 sub-frames (0.45 of a frame). About 12 s a frame at 540x960 with those, so render an episode's fast chain shots at 810x1440 and scale up, and keep other shots at one sub-frame.
- To build it step by step in the episode, put each part in its own group and pop it in; the drum, arms, cutters and chains are already separate meshes.

## Outfit and shading (`look.js`, Dec 30, seen on stills only)
- `OUTFIT(true)`: olive hoodie with the logo, wide-brimmed tin hat with goggles, red scarf. Hats go in `HAT` (inside the head group `hs`); the hair is pressed flat under it. For another outfit, recolour `hoodW/hoodS/hoodD/hoodDu` and swap `HAT` and `SCF`.
- `SHADE(z)`: low warm key light, little fill, cool light from behind, plus `GTAOPass` for dark contact shadows. Dust, fire and glow are hidden from that pass, or they come out as squares. It runs from `composer.render`, so it wins over the light set in `setC`.
- Add `close=1` to the page address for a close-up of him.
- `window.CRAB` gives the machine's functions to an episode file. A script that loads something with `await` must set `window.READY = false` first and `true` at the end.
- **Time per frame on this CPU at 810x1440, one frame at a time:** about 28 s with 7 sub-frames, so about 4 s with one. At 1080x1920 with 7: 53 s. For a whole episode render at 810x1440 and scale up: one sub-frame for calm shots, 3 for spinning chains (7 only for the reveal). Do the sum before starting.

**No eyelashes on Woody (user, Dec 30).** They came with the desert kit (`ep08/desert.js`), where he grew them to become a camel. Call `lashes(0, 0)` in every scene that uses that kit; its default draws the first row.
