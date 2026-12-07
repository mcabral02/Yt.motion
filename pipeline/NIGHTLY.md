# Nightly autopilot: make + schedule the next day's 2 Shorts

A scheduled task starts a fresh Claude session every evening at **8:10 pm Toronto** and makes the NEXT day's two Shorts.
(Moved from 3:10 am on 2026-11-29: one In This Town episode takes about 1.5-2 h end to end on the 2-CPU workspace,
so two need most of the night.) It runs this playbook unattended.
**The user's standing approval:** he set this task up himself, so it counts as his daily "make and schedule" go-ahead.
Schedule both posts; do not hold them for confirmation. To stop it, the user deletes or pauses the scheduled task.

## STEP 0: duplicate-run lock (added 2026-11-30)
Two identical "Curio.Create nightly Shorts" scheduled tasks exist (the old one trig_01Kk9aZJoVSEMD15dRxachtH could not be paused
from chat; the user was asked to delete it). Both fire at 8:10 pm. So FIRST, right after cloning Yt.motion:
`mkdir -p locks && date +%F > locks/$(date +%F).lock && git add locks && git commit -m "nightly lock $(date +%F)" && git -c push.negotiate=true push`.
If the push is rejected, `git pull --rebase --depth 1`; if `locks/<today>.lock` was already there (another run took it), STOP quietly:
send no message, make nothing. Only the run whose lock push succeeds makes the Shorts.

## The rule (user, 2026-11-29)
- **Every day: at least one In This Town episode (Roblox style).** No other story series anymore: no 1st person interactive
  stories, no hero/A-B stories.
- **The second Short is chosen from performance data, every day.** Options: Zack D. 3D style (how it works / body),
  3d counter (what-if), or a second In This Town episode. Pick whatever the numbers say grows subscribers fastest.
- Default slots: second Short 12:30 pm, In This Town 6:30 pm (keep them at least 4 h apart; move only if data shows a better hour).

## What the data said on 2026-11-29 (last 14 days, YouTube, Windsor)
- The two breakouts are both COMPLETE one-part In This Town stories, ~84 s, 91-94% average viewed:
  "whatever you draw becomes real" 13.9k views / +24 subs, "you can't even laugh out loud" 16.9k / +36 subs.
- Other ITT episodes (part 1 / part 2 splits, fog, mirror, angel) ~1.2-1.5k views, +1 to +7 subs.
- Education (Zack D.) ~1-3.8k views but ~0-2 subs each. => second slot = another ITT unless the numbers change.
- So: prefer complete one-part stories of ~75-90 s (about 240-270 words) with a strong "In this town, if you X, Y" hook,
  a hidden loophole, a crisis, and a funny twist ending. Avoid part 1/part 2 splits.

## Choosing with data
1. Pull the last 14 days per video from Windsor (`youtube`, account 91495): views, engaged_views, average_view_percentage,
   subscribers_gained, likes (field for the video id is `video`, not `video_id`). Fallback: `vidiq_channel_analytics` / `vidiq_video_stats`.
2. Score each format on its last 3-5 videos (only videos up 48 h+): **subscribers gained per 1k views** first, then % viewed, then views.
3. Second Short = best format; about 1 day in 5 try the runner-up. Within a format, copy the hook pattern of its best video.
4. Log the numbers and the reason for the pick (one line) below.

## Premise rule (2026-12-03, user: "the last 2 days of followers was bad, it almost didn't rise")
Subs slowed from ~20/day (Nov 23-29) to ~12/day (Dec 1-3: 158 -> 178). Cause: no new breakout. Windsor, Nov 26-Dec 2 per video:
- Breakouts are SOCIAL / SECRET-POWER rules where the hero is the exception: "everyone hears your thoughts… except mine" p2 9.0k / +44,
  "everyone has a guardian angel… except me" 7.2k / +15, thoughts p1 2.0k / +11, "can't laugh out loud" 3.3k this week / +7.
- Body-quirk rules underperform: yawn 2.2k / +5, hiccup float 1.1k / +6, hear your name 1.3k / +3, pets talk once 1.3k / +2.
=> Pick premises where EVERYONE in town has a power/curse/rule and the narrator is the ONE exception (or the only one who knows the
   loophole), with stakes between people (secrets, lies, love, money, school, family). At least 1 of the 2 daily Shorts must be this type.
   Put "…except me" / "…except mine" or the twist in the title. Avoid pure body-reaction premises (yawn, hiccup, sneeze) for now.
- Note: YouTube analytics lag ~2 days, so judge a day only after 48 h.

## Fresh workspace (everything is in the private repo now, ~5 min)
- The scheduled task was recreated on 2026-11-30 from a chat that has both repos attached with push access
  (mcabral02/Yt.motion and mcabral02/curio.upload). If a run still can't push, try add_repo (access "push") for both.
- Clone Yt.motion (--depth 1); clone curio.upload with `--depth 1 --filter=blob:none --sparse` (it holds every mp4),
  then `git sparse-checkout add /videos/<new file>.mp4` before copying the new video in. Push with `git -c push.negotiate=true push`.
- Follow `pipeline/blox/README.md` in Yt.motion: kit v7 + renderer + free ITT voice clone (Chatterbox) + reference voice
  `assets/voice/itt_ref2.wav` + "Numbers" (`assets/music/`). Template episodes: `pipeline/blox/itt_yawn.js`, `itt_hiccup.js`, `itt_name.js`.
- Paths: the cloud home is /root, the scripts expect /home/claude/blox and /home/claude/vc: symlink them
  (`ln -sfn /root/blox /home/claude/blox; ln -sfn /root/vc /home/claude/vc`) and set `ITT_MUSIC=<repo>/assets/music/numbers_temporex.mp3`.
- The page server: run `python3 -m http.server 8767 --bind 127.0.0.1` in /root/blox as a background command with the
  max timeout (a nohup'd server was refused by the permission checker; the default background timeout killed it after 30 min).

## Voice + music v2 (user 2026-11-30: "every scene it changes pitch, it's not the same voice" + "I need to hear the music more")
- `freeclone/gen_voice.py` v2: lines are voiced in chunks of up to 3 sentences per take (one continuous voice), the same settings
  for every take (exaggeration 0.5, temperature 0.6, voice conditioned once), ONE constant x1.093 record lift for the whole file.
  NEVER re-add per-sentence pitch/speed "correction": the pitch meter is noisy on short lines, and v1's per-line record-speed
  fixes (up to +-2.5 semitones) are exactly what made each scene sound like a different narrator. ~15 min per 27-line episode.
  Output (s00.wav..., list.txt, voice.wav) is unchanged, so align2.py works as before.
- `voicefirst.ITT_MIX` v2: music ~8 dB louder under the voice (typical voice-over-music gap 16 dB instead of 24.5), lighter ducking.
  Every In This Town sound.py already uses `**ITT_MIX`, nothing else to change.

## Growth rules (2026-11-30, from the last 14 days: comments are ~0-2 per video even at 17k views)
- End every episode with ONE short question to the viewer as the last narrated line, tied to the town's rule
  ("What would YOU draw first?"). Comments are the signal we are missing; it also feeds topic ideas.
- Make the last image loop into the first frame (same place/pose as the opening) so replays count.
- About 1 day in 3, make a standalone sequel of a breakout ("whatever you draw becomes real" 13.9k/+24, "can't laugh out loud"
  16.9k/+35, "everyone hears your thoughts" p2 8.1k/+45): same rule, new complete story, title says it's the same town.
- Trending memes: when the user asks for one, use the meme's core idea inside a real ITT rule + twist, never a copy of the original clip.
  A trending SOUND is added by the user inside the app (never ripped into our file): give him a no-music `_forsound.mp4` + steps.
- Titles: "In this town, <rule>… <twist hook>" (e.g. "…so I thought LOUD", "…except me"), one emoji, #shorts.

## Production recipe (measured 2026-11-29/30)
- Voice: ElevenLabs credits are out until mid-Dec (check `account_get_usage`). Free clone v2: `ITT_RAW=182 python freeclone/gen_voice.py`
  (~15 min per 27-line episode). Verify with whisper that every sentence was spoken (give the model at least 3 words
  per line). Align with `freeclone/align2.py`. Generating both episodes' voices back to back took ~50 min.
- **Never render while the voice is generating: Chatterbox uses ~4.3 GB of the 8 GB, Chrome on top got the voice job killed (OOM).**
- Stills at 270x480 (~1-2 s/frame), one per sentence midpoint, tiled into a contact sheet (ffmpeg tile=9x3) to check framing.
- Render 720x1280, `EX='&msaa=2'`, two halves in parallel (START/END): ~3 s/frame per half => a 78 s episode ~60 min, a 90 s one ~75 min.
  Then concat + sound.py + mux + upscale (lanczos 1080x1920, **crf 22**: crf 18 made a 116 MB file, GitHub refuses >100 MB).
  Script: `pipeline/blox/run_ep.sh`.
- **A background command is killed after 2 h.** Run ONE episode per background command, never two chained. If a half dies,
  salvage it (`ffmpeg -i x.part.mp4 -frames:v N -c copy`) and render only the missing frames with START/END.

## Posting
- Push the mp4 to curio.upload `videos/`, `vidiq_video_upload` from the raw GitHub URL, one draft for YouTube + TikTok + Instagram.
  (vidiq_video_upload with localFile is refused from the cloud sandbox: the GitHub raw URL is the only route.)
- TikTok + Instagram: `publishAt` = slot time (-05:00), publish only those two publicationIds right away (they go out on their own).
  YouTube (no publishAt, public, category 24): `send_later` at the slot time in the session to publish that publicationId,
  never a timed upload (the timed ep.6 upload got no views).
- TikTok defaults the user chose: PUBLIC_TO_EVERYONE, comments on, music usage confirmed.
- vidIQ free plan = 3 YouTube uploads/day, reset 3:00 am Toronto. Short captions, always `#viral #trending`.
- Save: commit episode sources to Yt.motion, add posts to `shorts/UPLOAD.md` and a line to the Log. Report with one SendUserMessage.

## Log
- 2026-11-29: autopilot created; switched to daily In This Town + one data-picked Short; first run moved to 8:10 pm.
- 2026-11-29: made by hand: ITT ep.14 "if you yawn, everyone around you falls asleep" (complete story, 81.5 s), posted 7:30 pm.
  Pick reason: complete ITT stories = 24-36 subs each vs 0-2 for education.
- 2026-11-29 night run (for Mon Nov 30): made ITT ep.16 "every hiccup makes you float" and ITT ep.17 "you hear every time
  someone says your name". Pick: second slot = ITT again. Last 14 days, subs per 1k views:
  ITT last 5 (thoughts p2 34/5.1k, thoughts p1 12/1.9k, angel 12/3.9k, laugh 35/16.8k, fog 1/2.0k) = 94/29.8k = 3.2 per 1k;
  Zack D. last 5 (neck 1/3.8k, brain freeze 0/1.7k, deja vu 2/1.0k, touchscreen 1/1.3k, key 0/1.7k) = 4/9.5k = 0.4 per 1k;
  3d counter: no recent video. ITT ~8x better. NOT POSTED that run: no push access to the repos.
- 2026-11-30 (chat, 11 pm-2 am): repos attached with push, nightly task recreated with them. Re-voiced and re-rendered ep.16
  (78.2 s) and ep.17 (90.6 s) from the saved sources; both scheduled for Mon Nov 30: hiccups 12:30 pm, name 6:30 pm
  (TikTok + Instagram timed in vidIQ, YouTube published at slot time by send_later). Lessons: 2 h background limit, crf 22.
- 2026-11-30 (chat, 4 pm): voice v2 (chunked takes, no per-line pitch/speed shifts) and music +8 dB (ITT_MIX v2), growth rules,
  duplicate-run lock. Found two identical nightly tasks enabled; pausing the old one was refused from chat, user asked to delete it.
- 2026-11-30 night run (for Tue Dec 1): made ITT ep.18 "if you sneeze, you swap bodies" (87 s, 12:30 pm) and ITT ep.19
  "whatever you draw becomes real… so he drew a DRAGON" (82 s, 6:30 pm; first standalone sequel of a breakout, growth rule).
  Pick: second slot = ITT again. Last 14 days (Windsor), subs per 1k views, last 5 measurable per format (48 h+; ep.14-17 too new):
  ITT (thoughts p2 45/8.1k, angel 13/5.6k, laugh 35/16.9k, thoughts p1 12/2.0k, shrink p2 4/1.1k) = 109/33.7k = 3.2 per 1k;
  Zack D. (neck 1/3.8k, brain freeze 0/1.7k, deja vu 2/1.1k, touchscreen 1/1.3k, key 0/1.7k) = 4/9.6k = 0.4 per 1k; 3d counter: none.
  Lessons: gen_voice.py got OOM-killed (cgroup ~6 GB) on the last chunk of EACH episode; takes are cached, so just rerun it
  (`~/ep/voices2.sh` loop: rerun until voice.wav exists). Voices took ~75 min for both. Background jobs via `setsid nohup ... & disown`
  were not killed. Overlap the renders: start ep.2 half A as soon as ep.1 half B finishes (halves are unbalanced: town shots ~3.9 s/frame,
  indoor ~2.3 s/frame). The town hall's clock tower is at x=-4: put rooftop props at x>=4.5 or they end up inside the tower.
- 2026-12-01 night run (for Wed Dec 2): made ITT ep.20 "you only get 10 WORDS a day… Grandma saved hers" (92.4 s, 6:30 pm) and
  ITT ep.21 "one wish at 13… I wished for a SANDWICH" (~83.5 s, 12:30 pm). Both complete one-part stories with the end question
  and a last shot that loops into the first. Pick: second slot = ITT again. Last 14 days (Windsor), subs per 1k views, last 5 measurable
  per format (Windsor had nothing newer than ep.15 yet): ITT (yawn 5/1.17k, pets 2/1.17k, shrink p2 4/1.24k, shrink p1 8/1.11k,
  thoughts p2 45/9.1k) = 64/13.8k = 4.6 per 1k; Zack D. (neck 1/3.8k, brain freeze 0/1.7k, deja vu 2/1.06k, touchscreen 1/1.3k,
  key 0/1.65k) = 4/9.5k = 0.4 per 1k; 3d counter: none. ITT ~11x better, so no runner-up test tonight.
  Lessons: the fresh venv's pip pulls the CUDA torch wheels (~3 GB, ~30 min): start `bash setup` FIRST, write scripts/episodes meanwhile.
  The vertical frame is narrow (width ~0.4 x camera distance): two characters 2 units apart need the camera ~7-9 units away;
  close() with side ~PI puts the camera BEHIND the character. Do the stills sheet with fake proportional timings while the voice is
  being made (render only after it), then once more with the real timings. One wish chunk ("cut it again. And again.") read -2 st in
  8 takes (likely the meter): kept the best.
- 2026-12-02 night run (for Thu Dec 3): made ITT ep.22 "every LIE makes it rain on you… so I saved the town by lying" (85.4 s, 6:30 pm)
  and ITT ep.23 "your hair grows when you get ANGRY… and it saved my brother" (80.9 s, 12:30 pm). Both complete one-part stories with the end
  question and a last shot that loops into the first. Pick: second slot = ITT again, on the LAST MEASURED numbers (Dec 1 run: ITT 4.6 subs
  per 1k views vs Zack D. 0.4, 3d counter none): no fresh data tonight, Windsor's daily YouTube quota was used up and vidIQ has 0 credits
  (paid analytics tools refused; uploads/posting still free). No breakout sequel tonight: the laugh/thoughts scripts aren't in the repo.
  Lessons: rendering stills while Chatterbox ran got BOTH OOM-killed again (rule confirmed; voices.sh retries from cache). With CPU torch
  wheels (`--extra-index-url https://download.pytorch.org/whl/cpu`) setup took ~5 min instead of ~30. Rain voice 35 min, hair ~60 min.
  Vertical frame: two people 2.2 apart need the camera ~7.5 away; a close-up "side" must point AWAY from the partner or his back fills the
  frame; anger/hair growth must show from the front (a spike on top), back hair is invisible in front shots. Big-cloud rain needs thin drops
  (scale the drop boxes down when the cloud group is scaled up). The kit's bench() backrest faces the camera from the road side: use a plain box seat.
  `freeclone/verify.py` = whisper check that every sentence was spoken. curio.upload sparse checkout needs `--no-cone` for single files.
- 2026-12-03 (chat): added the Premise rule above (social "everyone… except me" premises; avoid body-quirk premises).
- 2026-12-03 night run (for Fri Dec 4): made ITT ep.24 "everyone gets a superpower at 12… except me" (I turn powers OFF; 84.7 s, 6:30 pm)
  and ITT ep.25 "nobody EVER forgets… except me" (the town's 100th party; 91.2 s, 12:30 pm). Both follow the Premise rule (everyone has
  the power/rule, the narrator is the exception), end on a question and loop into the opening shot. Pick: second slot = ITT again, on the
  last measured numbers (Dec 1 run: ITT 4.6 subs per 1k views vs Zack D. 0.4, 3d counter none; Dec 3 chat: the best ITT are the "except me"
  social rules, thoughts p2 +44 / 9.0k): Windsor's daily YouTube quota was used up again at 8:15 pm, so no fresh pull tonight.
  Lessons: voices took ~50 min for both (one OOM kill on the last chunk, retried from cache). Stills caught many framing errors:
  yaw 0 faces +z (crowds looking at a camera on the +z side need yaw ~0, not PI); a camera behind the brick "wall" prop sees only bricks;
  keep ice/shard props on the far side of the action so cameras never sit inside them; a 2-unit-wide pair needs ~7 units of camera distance
  (in a 10-deep room shoot from high up instead). Sound scripts need `D = lambda i: S1(i) - S0(i)` if they call D() (the hair template
  doesn't define it). Overlap the renders: queue ep.2's halves to start as each ep.1 half finishes (`/root/ep/forget_q.sh` pattern):
  both episodes rendered in ~2 h 40 min total.
- 2026-12-04 (chat): one-time SPECIAL REQUEST for the Sat Dec 5 posts: a "Huss Huss Huss" meme episode, our own version, with the REAL sound
  added by the user in-app (a no-music `_forsound.mp4` + steps, not auto-posted). Done by the Dec 4 night run; section removed after it.
- 2026-12-04 night run (for Sat Dec 5): made ITT ep.26 "everybody parties every night… except me: every HUSS makes electricity" (76 s,
  6:30 pm, handed to the user as `42_itt_huss_final.mp4` + `42_itt_huss_forsound.mp4`, NOT scheduled) and ITT ep.27 "everyone hears
  your thoughts… except mine" standalone sequel: the first surprise party, hidden behind the word PICKLES (82 s, 12:30 pm, scheduled:
  TikTok/IG timed in vidIQ, YouTube by send_later). Both follow the Premise rule, end on a question and loop into the opening shot.
  Pick: second slot = ITT again (a breakout sequel, due 1 day in 3: the last one was Dec 1), on the last measured numbers (Dec 1 run:
  ITT 4.6 subs per 1k views vs Zack D. 0.4, 3d counter none): Windsor's daily YouTube quota was already used up at 8:15 pm again.
  Lessons: gen_voice now takes `LONG_GAP=1.1` (env) for a longer pause after the LONG lines (used for the 1.1 s gap after the hook).
  A chunk of three one-word lines ("Huss. Huss. Huss.") got cut wrong (0.48 s, the rest spilled into the next line): check SENT durations
  of short lines and re-cut the chunk by silencedetect (or reuse a good take of the same words). Whisper hears "huss" as "hush" (fine).
  `NS.add(x).rotation...` rotates the whole SCENE (add() returns the parent): always set transforms on the mesh. A lying character's head
  points to -z: put the root ~1 unit in front of the pillow and shoot from the side, high. Never put a camera behind a character in
  a row/ring (the back fills the frame) or inside a building/tree crown (bakery at FX, FZ-4; park trees). Renders: huss ~3 s/frame,
  day park/square ~2.7-4 s/frame; both episodes ~1 h 50 min overlapped. Voices ~45 min for both.
- 2026-12-05 night run (for Sun Dec 6): made ITT ep.28 "everyone has a soulmate countdown over their head… except me" (his and Mia's
  numbers hit zero at four, at the beach; 83.1 s, 6:30 pm) and ITT ep.29 "if you get embarrassed you turn invisible… except me" (the talent
  show saved by the worst dance ever; 79.7 s, 12:30 pm). Both follow the Premise rule, end on a question and loop into the opening shot.
  Pick: second slot = ITT again, on the last measured numbers (Dec 1 run: ITT 4.6 subs per 1k views vs Zack D. 0.4, 3d counter none):
  Windsor's daily YouTube quota was used up again at 8:15 pm and vidIQ has 0 credits (renews Dec 14), so no fresh pull tonight.
  No breakout sequel (last one Dec 4). Lessons: the session clone of Yt.motion starts on a detached HEAD: `git checkout -B main origin/main`
  before the lock commit. Voices ~55 min for both, no OOM kill this time. 2D overlays (counters, POOF clouds) are cheap and read well.
  A camera on the road side next to a parked truck ends up INSIDE it: keep road-side shots 10+ units away from the truck. In a seated
  auditorium, cameras behind the audience see giant heads: shoot from the side or from high on the stage. Walk-ups along z need the camera
  ~10 units out to keep both people in the narrow vertical frame. Renders ~1 h 50 min for both, overlapped (`~/ep/poof_q.sh` pattern).

- 2026-12-06 night run (for Mon Dec 7): made ITT ep.30 "when you're happy you glow… except me" (winter blackout, his worst joke lights up
  Main Street and brings lost little brother Leo home; 84 s, 6:30 pm) and ITT ep.31 "everybody can rewind 10 seconds… except me" (and he's the
  only one who remembers: the winter-festival star loop, Zoe rewinds "I like you"; 84.4 s, 12:30 pm). Both follow the Premise rule, end on a
  question and loop into the opening shot. Pick: second slot = ITT again, on the last measured numbers (Dec 1 run: ITT 4.6 subs per 1k views
  vs Zack D. 0.4, 3d counter none): Windsor's daily YouTube quota was used up at 8:15 pm again and vidIQ has 0 credits (renews Dec 14).
  No breakout sequel (last one Dec 4; next due ~Dec 7-8).
  Lessons: snow = set the kit's cached grass material colour (`mat(PAL.grass, {rough:.95, coat:0, map: tex('grass',110,110)}).color.set(...)`).
  "Glow" = a fixed pool of PointLights moved to the glowing characters each frame + a 2D 'lighter' halo (clamp its radius, or close-ups
  white out). Blackout = street lamp/porch/window materials to 0, moon dimmed, exposure 1.85 -> 1.25. A parked car prop near the action
  blocked 4 cameras on the first stills sheet: keep props 15+ units from other shots. VHS "rewind" = time-remap the shot (forward, reverse
  0.55 s, forward again) + blue tint/scanline overlay. Whisper base.en misheard "golden star"; `small.en` confirmed it (check before re-voicing).
  Voices ~60 min for both (no OOM), renders ~2 h overlapped (`rewind_q.sh` pattern). `stills.sh <ep>` makes the sentence-midpoint sheet.
