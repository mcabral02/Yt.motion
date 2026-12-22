# Curio.Create: instructions for Claude

Curio.Create makes animated YouTube Shorts (also TikTok and Instagram), written, voiced, animated and posted by Claude. The owner is not a coder and works from a phone, so explain things in plain words and keep reports short.

**Goal:** YouTube monetization (1,000 subscribers and 8,000 long-form watch hours). Shorts find viewers; long-form earns the hours.

## The two series
| | Worlds | Powers |
| --- | --- | --- |
| Idea | "Curio's Catalogue of Impossible Places": a world where one rule of life is different | A wheel picks a superpower; we show what physics would really do to you |
| Look | Blocky 3D kit, `pipeline/blox/` | Wooden figure in real clothes in a toy lab, `pipeline/powers/` |
| Voice | Free ITT clone, `pipeline/blox/freeclone/` | ElevenLabs "Arthur" |
| Guide | project doc `pipeline/STORY_WORLD.md` | project doc `pipeline/POWERS_SERIES.md` |

The nightly routine, budget, posting and experiments are in the project doc `pipeline/PLAYBOOK.md`. The project docs are the source of truth for decisions; this repo is the source of truth for code.

## Working here
- Copy a finished episode and change it. Rewriting the kits from scratch loses fixes that took weeks.
- This repo is private because it holds music and voice files. The public repo `curio.upload` gets finished mp4s only.
- Keep keys, renders and large generated files out of git.
- `archive/` is history: the first version of the channel and rejected samples. Nothing in it describes how we work today.
