# Inventions 1: the Crab (Dec 30, 2026)
`crab.js` = the model (hull, turret with a hatch he stands in, moving track links, wheels, arms, spinning drum, 43 chains of real links), a muddy field with grass, fence and toy-like mines, thrown earth, soft dust clouds (`puff`), a blast (`blast(x, z, age)`), and a 2.3 s sample shot (`setC`). It is appended to the desert kit: `inv01/build.sh` writes `inv01.js` and `inv01.html`; needs `sculpt.py` run first and `aud/` in place. Sound of the sample: `sound_sample.py`.
- `flail(angle, t)` turns the drum, `tracks(distance)` rolls tracks and wheels, `earth(z, t)` throws dirt where the chains hit.
- Woody is 1.3 times bigger than in Powers here, so his face reads next to a big machine.
- Dust and smoke are soft cloud planes. Smooth see-through balls looked cheap.
- Chains need 7 sub-frames (0.45 of a frame). About 12 s a frame at 540x960 with those, so render an episode's fast chain shots at 810x1440 and scale up, and keep other shots at one sub-frame.
- To build it step by step in the episode, put each part in its own group and pop it in; the drum, arms, cutters and chains are already separate meshes.
