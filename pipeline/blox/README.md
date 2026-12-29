# Worlds series kit (blocky 3D)

What to make is in the project doc `pipeline/STORY_WORLD.md`; the nightly routine is in `pipeline/PLAYBOOK.md`.
Start a new episode from the newest `world_*.js` (it uses `world.js`, `cast.js` and `locations.js`), not from an `itt_*.js` file.

Fresh workspace (about 5 min):
1. `mkdir -p ~/blox && cp -r pipeline/blox/* ~/blox/ && cd ~/blox && npm init -y && npm i three@0.187.0 @fontsource/nunito @fontsource/inter`
2. `python3.11 -m venv ~/cb && . ~/cb/bin/activate && pip install chatterbox-tts "setuptools<81" soundfile faster-whisper scipy`
3. `mkdir -p ~/vc && cp assets/voice/itt_ref2.wav ~/vc/ref2.wav` (clean ITT narrator reference, raw pitch about 182 Hz)
4. `python3 -m http.server 8767 &` in ~/blox

Episode: script.txt (one sentence per line, no audio tags) ->
`ITT_RAW=200 ITT_REF=/root/vc/ref2.wav python freeclone/gen_voice.py script.txt v1 <long-gap line idx>` ->
`python freeclone/align2.py v1 script.txt <ep>_timing.js` -> episode .js (copy the newest world_*.js) ->
stills `python3 render.py ep.js 360 640 /tmp/st t1 t2 ...` -> render (two halves in parallel, START/END, EX='&ao=0&msaa=2', 720x1280) ->
sound.py (itt_music + voicefirst ITT_MIX v2, music ~8 dB louder) -> mux + upscale to 1080x1920.
Music: assets/music/numbers_temporex.mp3 (private repo only).

Voice v2 (2026-11-30): gen_voice.py voices up to 3 sentences per take and applies ONE constant x1.093 lift; never per-line pitch fixes.

## New in World #61 (`world_thoughts.js`)
- `cloud()` thought bubbles: white = someone at the table, navy with a cyan glow = the thought without an owner, gold = the good ones.
- `lens(stage, fov)`: 58-60 for a whole table or five people in a portrait frame, 46 for a close-up with a bubble above it, 40-42 otherwise. Turn seated people about 0.75 towards the camera so their faces show.
- Interiors have no wall behind the camera: add one (window, pictures, logo) when a shot looks back, or the background is plain sky.
- `tsheet.sh <ep> <name>` makes a labelled contact sheet of 80 stills in about 2 minutes on the CPU.
- A full contact sheet next to the voice job can run out of memory. Voice takes are cached, so wrap `gen_voice.py` in a retry loop.

## New in World #62 (`world_present.js`)
- `talker(c1, c2, s)`: a talking present (the lid is the mouth, frog eyes on top); drive it with `box(k, t, x, z, yaw, { open, talk, wide, half, shake, hop, lx, ly })`.
- `makePuppy()` (exported): blocky puppy with walk, wag, tongue, blink; `pup(..., 'box' | 'peek' | 'free')` puts it in a gift box, peeking out, or loose.
- `stamp('YES' | 'NO')`: big answer stamp. `missing()`: dashed outline where something should be.
- `gen_voice.py` now measures pitch with pyin; aim for `ITT_RAW=200`.

## New in World #63 (`world_basement.js`)
- Sets: arrest wall with red and blue police light (`police(t)`), laundry basement with a sliding washing machine and a hidden door, comedy club (stage, curtain, string lights, seat cushions, back door).
- `muffle(c, k)`: a pillow at the chest (0) or pressed on the mouth (1). `crowd(t, mood, k, {...})` poses up to 15 seated people at once. `bag`: paper-bag head on any character.
- A SpotLight in this kit needs an intensity of about 7-10. 40-60 burns the picture white.
- For a crowd from the stage, keep the camera at least 5 units from the first row and above 3, or one head fills the frame.
- Voice: pick `ITT_RAW` AFTER looking at the takes. When most takes land near 185 Hz (the reference narrator is about 182), run the script again with `ITT_RAW=185`: takes are cached, and it picks the ones that match each other.
- `sound.py` ends with a soft limiter (about -16 to -17 LUFS); without it a loud peak left the whole mix 4 dB too quiet.

## New in the future-kid episode (`world_kid.js`, Dec 27)
- `makeWorld({ num: null })`: no WORLD stamp and no end card.
- `ghost(c)` (exported): clean see-through characters. `c.fade({ all, body, arms, legs })` with 0..1 fades the whole body or one part.
- `glasses3d()`: round glasses as a mesh, on a head or floating. `entry(x, wall, banner, doorColour, balloons)`: front hall with a door that opens. Kitchen, night living room, Mia's porch in the night town, a cat, clocks with `set(hour)`.
- `lens()` in this file widens every angle by 19%: two people side by side need it.
- **`run_seg.sh <ep.js> <folder> <frames>`**: renders in 5-second pieces and skips finished ones. A restart or a small fix costs one piece instead of the whole video. Use this instead of `run_ep.sh`.
- `ksheet.sh`: labelled stills per sentence, about 1 second each.
- Voice: chunks that stay too low after `SEED_OFF=37` can be regenerated one sentence at a time (`freeclone/patch_voice.py`). A sentence that starts with a quoted shout ("Nobody!") comes out in a deep voice; write it with a comma for the voice.

## New in the one-dollar-lies episode (`world_lies.js`, Dec 28)
- `money(c, from, to, t0, t, size)`: a live dollar counter over a head. It turns red, shakes and drops a "-$1" at `t0`. Speech bubbles move up by themselves when a counter is there.
- Sets: our kitchen with a dinner table for three (`dinner(t, [from, to, when], moods, options)`), plates with pasta (`fill(0..1)`), soup pot, pizza boxes, cake; classroom; **a house front with a real window you can look through** and the houses across the street.
- Seated people: `legsOf(c, false)` hides the legs under a table, because the blocky legs stick through the tabletop. Turn the body 0.6 further than the face and give the difference to `look`.
- Hold something in both hands: `root.localToWorld(V(0, 1.02, 0.86))` times height / 2.34.
- `freeclone/align3.py` replaces `align2.py`: numbers are heard as words and every word is matched, so captions and hits land on the word.
- Check a cut between two sentences when `verify.py` flags one: the splitter can cut in the middle of a sentence.

## New in the walking-house episode (`world_house.js`, Dec 29)
- `walker({ wall, roof, door, feet: 'sneaker' | 'slipper' })`: a house on two legs. `setH(house, x, z, turn, dist, up, { shut, open, glow })` drives it: `dist` moves the feet without sliding, `up` 0..1 makes it stand up, `shut` closes the blinds (sleeping eyes). `zzz(house, t)` makes the chimney snore.
- `strip()`: two rows of lots, two roads and a park, built in the day and the night stage. Lots at `PX`, `MX`, `LX`; `lotB()` is the row across the road, which the sun doesn't reach, so it switches a fill light on.
- `slip(c, colour)`: slippers on any character. `porch()`: chair, blanket and giant mug. A town map on the kitchen wall with a route that draws itself (`drawMap(k)`).
- Three stages (night, day, indoor) use a lot of memory: do stills only after the voice has finished, or the voice job is killed.
- Too long by a few seconds? Align first, then speed the finished voice up by one constant (`atempo=1.045`) and divide every time in the timing file by it.
- `tsh.sh`: stills at any list of times.

## Bubbles and camera, redesigned Dec 29 (user: the text bubbles looked cheap and plain; more camera movement instead of cuts)
- **`bubbles.js`** draws every speech bubble, counter and label. `E.bub`, `E.say` and `E.label` use it by themselves, so older episode code gets the new look. The bubble grows out of the speaker, the words pop in one by one, the outline breathes, and it shrinks back when `end` is given: **always pass `end`**, or it vanishes on the cut.
- `E.bub(c, 'TEXT', t, t0, { end, col, s, mood })`. `col` = the speaker's own colour, the same all episode (me: default blue, Mom #1f7f74, Dex #e8622a, Mia #d8402f, Lou #3f8a45, Hart #5a6270). `mood` is found from the text (! = shout, ? = ask); 'whisper' and 'say' can be set. Keep it under about 5 words.
- Counters: `drawBadge(ctx, { x, y, fs, pre: '$', from, to, u })` rolls to the new number, `drawDelta` throws the "-$1". Don't draw flat pills by hand in an episode any more; add new shapes to `bubbles.js`. `cloud()` in `world_thoughts.js` still has the old look: restyle it with `bubbles.js` before using it again.
- Text is drawn at 1080x1920 even when the 3D is 720x1280 (`os` in `page.html`), so it is sharp.
- **`E.path(stage, t, keys)`**: one continuous take. `keys = [[time, camera, look, fov], ...]`; it flows through every key and returns the focus distance. Write the beats of one place as ONE shot, with the acting on the same clock. Model: `world_lies_onetake.js`, sentences 12-14 (three old shots in one move of 12 s).
- **`E.glide(t0, stage, fn, 0.7)`** instead of `E.shot`: the camera travels from where the last shot ended. Same stage, and people and props must already stand where they stood, or they jump.
- Cut only for a new place, a jump in time, or a hit that needs the shock. In between: follow a person, move from a face to what they look at, push in on a reaction, pull back for a reveal. Keep moving all the time and arrive on the word. Check a path with stills at every key and halfway between them (nothing blocked, camera not through a wall or a person).
