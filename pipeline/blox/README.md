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

## On-screen information and camera (user, Dec 29: bubbles, even the glossy ones, look cheap)
**Text only when the picture and the narrator can't say it, and then as a real object in the scene, made for that situation, so it is clear what it is and who or what it belongs to.**
1. The narrator says the line? No bubble and no label. The face, the mouth and the camera on the speaker are enough.
2. Something the rule shows (money, a countdown, a secret)? Build the thing itself in 3D, attached to its owner, and let the change HAPPEN to it. Model: `makeMoney()` in `sceneprops.js`, one bill per dollar floating over his own head; a lie burns the front bill.
3. A day, a time, a place? An object in the set: `makeCalendar()` tears off a page; also a clock, a street sign, a phone, a note on the fridge, a TV.
4. A character says something the narrator does not? Rare. Put it on something physical first (a sign held up, a phone, breath on a window). A drawn bubble (`bubbles.js`) is the last resort.
- `sceneprops.js`: call `money.userData.set(point, camera, t, from, to, t0, size)` and `cal.userData.days(...)`, `cal.userData.flip(t - t0)`. Bills are dimmed on purpose, because they float close to the ceiling lamps; check brightness in stills when the light is different. Keep the owner's face above the caption line.
- Text is drawn at 1080x1920 even when the 3D is 720x1280 (`os` in `page.html`).
- **`E.path(stage, t, keys)`**: one continuous take. `keys = [[time, camera, look, fov], ...]`; it flows through every key and returns the focus distance. Write the beats of one place as ONE shot, with the acting on the same clock. Model: `world_lies_onetake.js`, sentence 12 (calendar, table, face, burning bill in one move).
- **`E.glide(t0, stage, fn, 0.7)`** instead of `E.shot`: the camera travels from where the last shot ended. Same stage, and people and props must already stand where they stood, or they jump.
- Cut only for a new place, a jump in time, or a hit that needs the shock. In between: follow a person, move from a face to what they look at, push in on a reaction, pull back for a reveal. Keep moving all the time and arrive on the word. Check a path with stills at every key and halfway between them (nothing blocked, camera not through a wall or a person).

## New in World #64 (`world_bandage.js`, Dec 30): the first one with one take per place and no bubbles
- 12 camera takes for 82 s. Each `E.shot` is one `cam(stage, t, keys)` path (it widens every angle by 1.2, which two people side by side need). The acting runs on the same clock.
- Twin bedroom with a **window you can fly through** (`bedroom(x, night)`), couch, front hall, a night street strip (bakery, house, school, gym) with **roofs you can stand on**.
- `angel()`: `band(n)` = how many bandages, `flap`, `halo`; `A(t, point, yaw, face, gesture, {...})` puts her anywhere and draws her glow. Skateboard, sticky notes, cap bed, armour for Dex (`armour(helmet, knees, mattress)`).
- Three.js sprites come out as black squares in this kit (the shading pass sees them as solid): draw glows in `overlay` instead.
- Orange or peach clothes look like bare skin at night: Dex wears a stronger orange hoodie there.
- `bsheet.sh out "sentence:fraction,... or seconds" columns w h`: labelled stills at about a third of a second each. Do one every 0.6 s before the final render; it shows where the camera passes through something.
- `freeclone/patch_voice.py`: set the folder and script at the top. Measure each sentence first: a whole chunk can look fine while one sentence is 3 semitones low.

## New in World #66 (`world_word.js`, Jan 1, 2027)
- **`wordTag(c, 'HELP', { w, y, z })`**: a word as gold letter tiles on a chain around the neck. `tag.at(t, t0, big)` makes the tiles fly out of the mouth and click into place, `tag.on(t, hop)` shows it (hop 0..1 makes it jump), `tag.empty()` is the bare chain. Any spoken word can be a real object this way; the mailman's SUBSCRIBE is the ask.
- Sets: snowy street by day with three houses (sun from the front: `sun: [-0.42, 0.66, 0.62]`, `expo 1.32`, or the fronts are dark), Lou's back yard with icy steps (`louStoop` + ice), Lou's room with Rose's picture and ten name plates, pizza place with a booth (`BOOTH` is hidden for the counter shot), classroom, kitchen with a cake, living room at midnight.
- Both hands over the mouth: `MUTE` = arms `R: [-1.80, 0.78], L: [-1.80, -0.78]` with `selfOk`. Seated people show their soles to the camera: they are brown now, and a blanket covers Lou's legs.
- Falling snow: keep it at least 2 units in front of the camera, or one flake fills the frame.
- `wbs.sh out columns w h "times | sentence:fraction,... | every0.6"`: labelled stills of this episode (change the two file names at the top for the next one).
- Render scripts need the system Python (`/usr/local/bin/python3`, it has Playwright); voice and sound need the venv in `~/cb`.
- `freeclone/patch_voice.py`: a take can come back without a pitch (nan). Treat it as a bad take, or it is never replaced.

## New in World #67 (`world_string.js`, Jan 2, 2027)
- **`string(i, A, B, t, { sag, buzz, wav, floor })`**: a red string between two wrists as a real object: it hangs, lies slack on the floor, or goes tight and trembles. `loose(i, c, side, T, t)`: a string that falls from a wrist and trails on the floor with a frayed end. `wr(c, 'L' | 'R')` = the front of a wrist, `band(c, side)` = bracelet with a knot. Use it for leads, ropes, cables, balloons.
- Sets: cafeteria with long tables and a lunch counter, school front with a giant sign that falls (`signAt(q)`; the ask), school bus, fire truck, snowy field with a collapsed bike shed whose last wall falls (`wall(t)`), bathroom stall with a door.
- People at a table: `atTable()` hides the legs. Keep tabletops darker than #b0bfb9, or the lamps blow them out. A bright window behind a pale face washes the face out: move the window.
- Props with a memory (the calendar page) need their state set in `reset` and in each shot, because every 5-second piece starts fresh.
- Running people: give the camera path one key per half second of the run, or the camera gets ahead of the runner.
- Voice: a sentence that starts with a quoted word ("Subscribe, said the sign") comes out 4-6 semitones low. "Subscribe was painted on the sign" works. `patch_voice.py` with 4 takes, alone in memory: about 20 s a take.
