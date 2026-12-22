# Worlds series kit (blocky 3D)

What to make is in the project doc `pipeline/STORY_WORLD.md`; the nightly routine is in `pipeline/PLAYBOOK.md`.
Start a new episode from the newest `world_*.js` (it uses `world.js`, `cast.js` and `locations.js`), not from an `itt_*.js` file.

Fresh workspace (about 5 min):
1. `mkdir -p ~/blox && cp -r pipeline/blox/* ~/blox/ && cd ~/blox && npm init -y && npm i three@0.187.0 @fontsource/nunito @fontsource/inter`
2. `python3.11 -m venv ~/cb && . ~/cb/bin/activate && pip install chatterbox-tts "setuptools<81" soundfile faster-whisper scipy`
3. `mkdir -p ~/vc && cp assets/voice/itt_ref2.wav ~/vc/ref2.wav` (clean ITT narrator reference, raw pitch about 182 Hz)
4. `python3 -m http.server 8767 &` in ~/blox

Episode: script.txt (one sentence per line, no audio tags) ->
`ITT_RAW=182 python freeclone/gen_voice.py script.txt v1 <long-gap line idx>` ->
`python freeclone/align2.py v1 script.txt <ep>_timing.js` -> episode .js (copy the newest world_*.js) ->
stills `python3 render.py ep.js 360 640 /tmp/st t1 t2 ...` -> render (two halves in parallel, START/END, EX='&ao=0&msaa=2', 720x1280) ->
sound.py (itt_music + voicefirst ITT_MIX v2, music ~8 dB louder) -> mux + upscale to 1080x1920.
Music: assets/music/numbers_temporex.mp3 (private repo only).

Voice v2 (2026-11-30): gen_voice.py voices up to 3 sentences per take and applies ONE constant x1.093 lift; never per-line pitch fixes.
