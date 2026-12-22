# Nightly autopilot: make + schedule the next day's 2 Shorts

A scheduled task starts a fresh Claude session every evening at **8:10 pm Toronto** and makes the NEXT day's two Shorts
(one In This Town episode takes ~1.5-2 h end to end on the 2-CPU workspace). It runs this playbook unattended.
**The user's standing approval:** he set this task up himself, so it counts as his daily "make and schedule" go-ahead.
Schedule both posts; do not hold them for confirmation. To stop it, the user deletes or pauses the scheduled task.

## STEP 0: duplicate-run lock
Only one nightly task exists (the duplicate was deleted 2026-12-01). Keep the lock anyway.
Right after cloning Yt.motion (`git checkout -B main origin/main`: the clone starts on a detached HEAD):
`mkdir -p locks && date +%F > locks/$(date +%F).lock && git add locks && git commit -m "nightly lock $(date +%F)" && git -c push.negotiate=true push`.
If the push is rejected, `git pull --rebase --depth 1`; if `locks/<today>.lock` was already there, STOP quietly (no message, nothing made).

## STEP 1: nightly upgrade (user, 2026-12-08) — decide, then make the Shorts
Every night, BEFORE making the Shorts, decide on ONE upgrade that gets us to 1,000 subscribers sooner, or decide that none is needed
tonight (that's a valid choice; say so in one line). The decision is yours. Options include:
- a better topic/premise/format/posting strategy (from the data pull),
- a useful skill or tool (find it, judge it, list it in the report for the user to add; write our own skills/scripts into the repo),
- asking the user for a new tool, software or account (say exactly what, why, and what it costs; never buy anything),
- a pipeline improvement (faster renders, better voice, better captions/sound),
- the next step of **pipeline/STYLE_EVOLUTION.md** (our own original 2.5D look, not mass-produced, gradual, never cheap).
Limits (BUDGET): the decision step itself <= ~15 min before production; research (<= 5 web searches, a few page reads) and stills prototypes
happen while waiting on RENDERS (never while the voice is generating: OOM), or after both posts are scheduled. Production of the two
Shorts always comes first: an upgrade must never delay or degrade them. Rules from AUTOPILOT still apply (visible style changes, identity,
money, ElevenLabs = ask the user first). Report: one line "Upgrade tonight: …" in the final message (+ any yes/no question at the end).
Log the upgrade in the Log line (and in STYLE_EVOLUTION.md's Log if it was a style step).
Skills checked and rejected so far: graphify (2026-12-08: builds a code knowledge graph to save tokens on big codebases; our runs read
~3 files, and each fresh nightly session would have to reinstall it and rebuild the graph with subagents, costing more tokens than it saves).

## BUDGET: credits and tokens (user, 2026-12-07: "manage your credit and token responsibly")
Every run must spend as little as possible while keeping full quality. Rules:
- **Money:** never buy, upgrade or top up anything. Any paid action that isn't listed as free below needs the user's yes first.
- **vidIQ:** FREE and allowed: `vidiq_video_upload`, `social_post_draft_create/update`, `social_post_publish`, `social_post_status`,
  `social_account_list`. Everything that costs credits (video/image/voice/music generation, thumbnails, titles, keyword research, outliers,
  paid analytics, audits) is OFF for Shorts. Credits renew Dec 14: after that, at most ONE paid analytics call per night and only when
  Windsor failed; at most a few per week in total. Check `vidiq_balance` only before a paid call, never "just to see".
- **ElevenLabs** (Starter $6, 33,314 characters/month, resets the 15th): long-form narration ONLY, never Shorts, never tests.
  Check `account_get_usage` before each chapter; never repeat a generation call to retry (each call is charged); a long video's script
  stays <= 8,000 characters so ~25k remain for retakes. Never `creative_generate_video/image` (costly).
- **Windsor** (free trial, small daily quota): ONE `get_data` pull per night, first thing in the run, last 14 days, only the fields
  `video, video_title, views, engaged_views, average_view_percentage, subscribers_gained`. Call `get_fields` only if a field name fails.
  If the quota is used up, reuse the last numbers in the Log instead of retrying.
- **GitHub:** sparse/--depth 1 clones; videos <100 MB (crf 22); never commit renders, voices or temp files to Yt.motion (sources only).
- **Claude tokens (this session's own usage):**
  - Read only what the run needs: this file, `pipeline/blox/README.md`, and ONE template episode. Don't open other big files "to look".
  - Never print whole files or long logs into the session: use `tail -n 20`, `grep`, `wc`, `ffprobe -v error`. Run renders/voices with
    output sent to a log file and check it with `tail`.
  - Copy proven code (templates, sound.py, run_ep.sh) instead of rewriting it; edit with small targeted edits, not full rewrites.
  - Look at ONE stills sheet per episode (plus one recheck only if something was fixed), not single frames one by one.
  - No subagents, no web searches, no extra skills unless something is broken.
  - Don't poll: wait on long jobs with one sleep/`wait` call sized to the expected time (e.g. a 60 min render = check every ~20-30 min).
  - One final SendUserMessage per run (short). The Log line for a night = 3-4 lines max; lessons only if new.
- **Weekly (Sunday report):** add one line on usage: ElevenLabs characters left, vidIQ credits used, any quota problems.

## AUTOPILOT MODE (user, 2026-12-07: "I don't mind letting you autopilot if it means hitting our goal sooner")
Goal: **1,000 YouTube subscribers as fast as possible** (219 on Dec 7). The nightly run OWNS the Shorts strategy and may change anything
below on its own, as long as the data supports it and every change is logged here with the numbers behind it.
- **Decide alone:** topics, premises, hooks, titles, captions, hashtags, which format fills each slot (ITT, Zack D. 3D, 3d counter),
  posting times (test new slots), sequels of hits, pacing/length, music level, caption style, small style tweaks inside the approved
  styles, and edits to the rules of THIS playbook (Premise rule, slot rule). Write the reason + numbers in the Log.
- **Number of Shorts per day:** default 2. A 3rd daily Short may be TESTED on weekdays only (never Saturday: the long-form video needs
  the 3rd vidIQ YouTube upload that day), only once analytics are readable (after Dec 14), and only if the night can fit it at full quality.
  Keep 3/day only if subscribers per day go up over 5+ test days without subs per 1k views dropping.
- **Experiments:** ONE change at a time, run 3-5 days, judge after 48 h of data, keep or revert. Log "TEST:" then "RESULT:".
- **Still needs the user's explicit yes (ask in the report, don't do it):** spending money or paid credits outside the BUDGET rules;
  deleting or editing posted videos; channel identity (name, logo, Curio, a brand-new series or visual style); the long-form video
  (script, schedule) and any ElevenLabs use; anything irreversible.
- **Weekly report (every Sunday run):** in the final SendUserMessage add a short "Week in review": subscribers start -> end and per day,
  top 3 / bottom 3 Shorts (views, subs gained), what changed and why, what's tested next, usage line (BUDGET), decisions needing his yes.
- A direct instruction from the user in chat beats autopilot.

## The rule (user, 2026-11-29; autopilot may adjust it)
- Every day: at least one In This Town episode (Roblox style). No 1st person stories, no hero/A-B stories.
- The second Short is chosen from performance data: Zack D. 3D, 3d counter, or a second ITT. Pick what grows subscribers fastest.
- Default slots: second Short 12:30 pm, ITT 6:30 pm (>= 4 h apart; move only if data shows a better hour).

## What wins (data so far)
- Complete one-part ITT stories of ~75-90 s (240-270 words), "In this town, if you X, Y" hook, hidden loophole, crisis, funny twist.
  No part 1/part 2 splits. ITT ~4.6 subs per 1k views vs Zack D. ~0.4 (Dec 1); 3d counter: no recent data.
- **Premise rule (Dec 3):** social / secret-power rules where EVERYONE has it and the narrator is the ONE exception, with stakes between
  people (secrets, lies, love, school, family). Best: thoughts p2 9.0k/+44, angel 7.2k/+15, laugh 16.9k/+36, draw 13.9k/+24.
  Body-quirk premises (yawn, hiccup, name, sneeze) underperform (~1-2k, +2 to +6). At least 1 of the 2 daily Shorts must follow the rule;
  put "…except me" or the twist in the title.
- YouTube analytics lag ~2 days: judge a video only after 48 h.

## Choosing with data
1. Windsor pull (see BUDGET). Field for the video id is `video`. Fallback after Dec 14: one `vidiq_channel_analytics` call.
2. Score each format on its last 3-5 videos (48 h+): subscribers per 1k views, then % viewed, then views.
3. Second Short = best format; ~1 day in 5 try the runner-up. Within a format copy the hook pattern of its best video.
4. Log the numbers and the reason (one line). Sunday: use the `video-performance-audit` skill if listed.

## Growth rules
- **OPEN LOOPS (user, 2026-12-10, every format):** write every script as a chain of open/close loops per `pipeline/LOOPS.md`
  (hook opens the biggest loop, every line answers the last question AND opens a stranger one, max ~6 s without an open, no "and then"
  lists). Tag it in `shorts/<ep>/loops.txt` and run `python3 pipeline/loopcheck.py shorts/<ep>/loops.txt` BEFORE the voice; rewrite
  until PASS. TEST from Dec 11: compare % viewed of the next 5 ITT episodes with the 5 before (log "TEST: open loops").
- End every episode with ONE short question to the viewer tied to the rule. Last image loops into the first frame.
- ~1 day in 3: a standalone sequel of a breakout (same rule, new complete story, title says it's the same town). Last sequel: Dec 10 (sneeze swap).
- Trending memes/references: core idea inside our own story; "make it different" = change the premise's POINT OF VIEW, never copy clips,
  lines or characters. Short meme sound effects the user supplies and approves may be mixed in at the narrator's loudness.
- Titles: "In this town, <rule>… <twist hook>", one emoji, #shorts.

## Fresh workspace (~5 min)
- Clone Yt.motion (--depth 1) and curio.upload (`--depth 1 --filter=blob:none --sparse`, then `git sparse-checkout add --no-cone
  /videos/<file>.mp4`). Push with `git -c push.negotiate=true push`. If push fails, add_repo (access "push") for both.
- Follow `pipeline/blox/README.md`: kit v7 + renderer + Chatterbox ITT clone + `assets/voice/itt_ref2.wav` + "Numbers" (`assets/music/`).
  Templates: `pipeline/blox/itt_yawn.js`, `itt_hiccup.js`, `itt_name.js`, `itt_flip.js`, `itt_rewind.js` (multi-stage), `itt_studio.js` (multi-voice),
  `itt_no.js` (best start: word-timed YES/NO speech bubbles, SOLD stamp, fill light for faces turned from the sun, WT() word-time helper).
- Symlink `/root/blox`, `/root/vc`, `/root/ep`, `/root/cb` to `/home/claude/...`; set `ITT_MUSIC=<repo>/assets/music/numbers_temporex.mp3`.
- Venv: start `bash setup` FIRST with CPU torch wheels (`--extra-index-url https://download.pytorch.org/whl/cpu`, ~5 min).
- Page server: `python3 -m http.server 8767 --bind 127.0.0.1` in /root/blox as a background command with the max timeout.

## Production recipe
- Voice: free clone v2 only: `ITT_RAW=182 python freeclone/gen_voice.py` (chunks of <= 3 sentences, constant settings, ONE x1.093 lift;
  never per-line pitch/speed fixes). `LONG_GAP=1.1` for a longer pause after long lines. It may get OOM-killed on the last chunk: takes
  are cached, rerun until voice.wav exists. Verify with `freeclone/verify.py` (whisper; `small.en` if base.en mishears). Align: `align2.py`.
  faster-whisper: pass `soundfile.read(..., dtype='float32')` samples, not a path. Check durations of very short lines.
  If a chunk's best take is still > 1.5 st off, move its `c<NN>_*.wav` takes aside and rerun with `SEED_OFF=37` (only that chunk regenerates).
  If verify shows a short line missing words, the chunk was cut in the wrong place: the words sit at the start of the NEXT s<NN>.wav;
  move them back with ffmpeg atrim, rebuild voice.wav from list.txt, re-align.
- Extra voices (free): `freeclone/gen_crew.py crew.txt dir` (Chatterbox default voice, D = x1.0, G = x0.88) + `freeclone/assemble.py
  lines.txt narrdir crewdir outdir` (lines.txt = `N|D|G|<line>`). Captions tinted per speaker (`SPK` string in the episode .js).
- **Never render while the voice is generating (OOM).** Make the stills sheet with fake timings while the voice runs? NO render at all
  during voice; do it right after. `stills.sh <ep>` = sentence-midpoint sheet at 270x480;
  `sheet.sh <ep> <name> t1 t2 …` = 27 chosen times on one sheet (check the beats the midpoints miss).
- Render 720x1280, `EX='&msaa=2'`, two halves in parallel (START/END), ~3 s/frame per half; overlap episodes (queue ep.2's halves as ep.1's
  finish). Then concat + sound.py (`**ITT_MIX` v2; define `D = lambda i: S1(i) - S0(i)` if used) + mux + lanczos 1080x1920 **crf 22**.
  `pipeline/blox/run_ep.sh`. A background command dies after 2 h: one episode per command (`setsid nohup … & disown` survives);
  salvage a dead half with `ffmpeg -frames:v N -c copy` and render only the missing frames.
- Framing lessons: vertical frame width ~0.4 x camera distance (two people 2 apart => camera ~7-9 away); yaw 0 faces +z; never put a camera
  behind a character in a row, inside a building/tree/truck/car, or behind a wall prop; keep props 15+ units from other shots; town hall
  clock tower at x=-4; set transforms on the mesh (`add()` returns the parent); lying head points -z; seated audiences: shoot from the side.
  Sidewalk top is y=0.2 (place walkers there). Kid close-ups: distance >= 3.5 or heads get cut. A whiteboard/screen under several point
  lights blows out: use MeshBasicMaterial with a grey tint. A crowd shot from behind its middle member hides everyone: shoot from the side/above.
- Render speed: a night town (`night: true` + buildTown) with 4+ PointLights renders ~3-5 s/frame per half (vs ~1.9 indoors/day):
  a night-heavy episode takes ~70 min; keep street PointLights to 2 and reuse one pooled fire/glow light.
- Cheap effects that read well: 2D overlays (counters, POOF clouds, halos, phone text cards, clapperboard), snow via grass material colour,
  glow via a pooled PointLight set, VHS rewind via time-remap + tint,
  speech bubbles on the spoken word, chest name tags + swap orbs (itt_principal.js).

## Posting
- Push the mp4 to curio.upload `videos/`, `vidiq_video_upload` from the raw GitHub URL, one draft for YouTube + TikTok + Instagram.
- TikTok + Instagram: `publishAt` = slot time (-05:00), publish those two publicationIds right away. YouTube (no publishAt, public,
  category 24): `send_later` at the slot time to publish that publicationId (never a timed YouTube upload).
- TikTok: PUBLIC_TO_EVERYONE, comments on, music usage confirmed. vidIQ free plan = 3 YouTube uploads/day (reset 3 am Toronto).
- Saturdays from Dec 19: the long-form video takes the 3rd YouTube upload (11 am); the 12:30 pm Short may be its teaser.
- Commit episode sources to Yt.motion, add posts to `shorts/UPLOAD.md`, one Log line, one short SendUserMessage.

## Log (older detail condensed 2026-12-07; keep each night to 3-4 lines)
- Nov 29-Dec 3: autopilot created; ITT daily + data-picked slot; voice v2 + music +8 dB; growth rules; lock; Premise rule. Episodes 14-25.
- Dec 4: ep.26 huss (rejected as too close to the meme) + ep.27 thoughts sequel. Dec 5: ep.26b "everybody HUSSES… except me" (meme
  flipped, user's real sound) posted by hand. Dec 5 run: ep.28 soulmate countdown, ep.29 embarrassed = invisible. Dec 6 run: ep.30 happy
  = glow, ep.31 rewind 10 s. Every pick: second slot = ITT (ITT 4.6 vs Zack D. 0.4 subs per 1k); Windsor quota often gone by 8:15 pm.
- 2026-12-07 (chat): SPECIAL REQUEST added for Dec 8. AUTOPILOT MODE ON (219 subs). BUDGET rules added (user: manage credits and tokens
  responsibly); the Log was condensed to cut each run's reading. ElevenLabs stays on Starter, long-form only. Long-form: script approved,
  cold open + Mercury animated (pipeline/premium2d/Ch01.tsx), narration Dec 15, first video Sat Dec 19.
- 2026-12-07 run (posts Tue Dec 8): SPECIAL REQUEST done and its section deleted: ep.32 "everybody follows the script… except me" (studio /
  4th-wall, 3 free voices) 6:30 pm. Second slot = ITT again, ep.33 "a text from your future self… except me" 12:30 pm. Windsor (14 d, 48 h+):
  ITT thoughts-sequel 7.0k/+29 (4.2/1k), sneeze 7.6k/+27 (3.6), rain 1.2k/+5 (4.0), wish 2.7k/+8 (2.9) vs Zack D. déjà vu 1.1k/+2 (1.9),
  brain freeze 460/0, neck 130/0, key 102/0 (~1.0); 3d counter no data. Both ~72-76 s (a bit under target: write ~250 words next time).
- 2026-12-08 (chat): STEP 1 nightly upgrade added (user's request) + pipeline/STYLE_EVOLUTION.md (own original 2.5D look, not mass-produced,
  user approves visible steps); style Step A fixed for the Dec 8 run. graphify skill checked and not installed (reason in STEP 1).
- 2026-12-08 run (posts Wed Dec 9): Upgrade tonight: none (style Step A samples were already sent in chat; waiting for the user's pick;
  TONIGHT line deleted). Windsor (14 d, 48 h+): ITT pickles-sequel 9.7k/+30 (3.1/1k), soulmate 1.4k/+5 (3.5), embarrassed 1.4k/+4 (2.9),
  huss 2.0k/+1 vs Zack D. brain freeze 446/0, déjà vu 103/0, key 39/0 => second slot = ITT. ep.34 "everyone has a THEME SONG… except me"
  6:30 pm (77.7 s) + ep.35 "at 9 PM everybody falls asleep… except me" 12:30 pm (80.4 s). New devices: NOW PLAYING card, drawn notes, Zzz.
- 2026-12-09 run (posts Thu Dec 10): Upgrade tonight: word-timed speech bubbles + chest name tags (code in itt_no.js / itt_principal.js) and
  sheet.sh. No style step: round 4 stills still wait for the user's pick. Windsor (14 d, 48 h+, per 1k): thoughts p2 9.1k/+44 (4.9), sneeze 7.6k/+27 (3.6),
  pickles 9.8k/+30 (3.1), soulmate 1.7k/+5 (3.0), rewind 1.1k/+6 (5.3, small) vs Zack D. brain freeze 435/0, déjà vu 70/0 => second slot = ITT.
  ep.36 "nobody can say NO… except me" 6:30 pm (90.5 s) + ep.37 sneeze-swap sequel "I became my PRINCIPAL" 12:30 pm (88.2 s). Drawn moustaches
  don't show on blk faces: add a mesh (see stone in itt_principal.js). Run took ~3.5 h (voices ~65 min, renders ~2 h).
- 2026-12-10 run (posts Fri Dec 11): Upgrade tonight: none; the open-loops TEST starts with these two episodes (one change at a time).
  Windsor (14 d, 48 h+, per 1k): rewind 1.1k/+6 (5.2), soulmate 1.7k/+5 (2.9), embarrassed 1.4k/+4 (2.8), glow 1.2k/+3 (2.4), future text
  1.5k/+3 (2.0), script 1.1k/+2 (1.8) vs Zack D. brain freeze 375/0, deja vu 28/0, neck 23/0 => second slot = ITT. Note: new "except me" eps
  plateau ~1.1-1.7k; breakouts stay secrets/body-swap (thoughts, sneeze). ep.38 "heart beats out loud... except mine" 6:30 pm (93.5 s) +
  ep.39 "a number over your head... except me" 12:30 pm (80.9 s). Python 3.13 breaks chatterbox: make the venv with python3.11. ~3.5 h run.
