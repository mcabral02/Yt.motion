# Kaggle GPU jobs (account mateocabral, private kernels)
Key: see the nightly task prompt (never commit it). `pip install -U kaggle`, `export KAGGLE_API_TOKEN=$(cat ~/.kaggle/access_token)`.

## In production since 2026-12-20: `render/gpu_render.py` = our three.js kit on the free T4
- Stills: `bash gsheet.sh <ep> [<ep2>]` in /root/blox (4 per sentence, 2 sheets per episode, ~2.7 min for both episodes). Works WHILE the voice generates
  (nothing runs here): make fake timings first with `python3 fake_timing.py script.txt <ep>_timing.js`.
- Video: `gpu_render.py ~/ep/fin '{"ep":"world_x.js","w":1080,"h":1920,"name":"x_v"}' '{...second episode...}'` -> native 1080x1920, MSAA 4 + AO on.
  One 59 s Short = 5.4 min, two in one job = 8.3 min (old CPU way: 20-60 min each at 720x1280). Then only mux the sound (`-crf 21`).
- Render only when align2 has FINISHED (the job packs the timing file when it is pushed).
- MAX_MIN = timeout in minutes; `KERNEL=mateocabral/curio-render-b` runs a second job next to the first.
- The worker installs NVIDIA user-space libs matching the driver from us.download.nvidia.com, including the Vulkan ICD json AND the EGL vendor json
  (without the EGL one Chromium silently falls back to SwiftShader), Chromium via playwright==1.63.0.
- The WebGL context is sometimes lost while the page builds (frames with captions on black): the worker tests a frame, reloads until the context holds,
  and re-checks every frame. Check that the log says "GPU ... NVIDIA" and "context ok".
- Fallback if Kaggle fails: `run_ep.sh` on the cloud CPUs, unchanged.

## Test results 2026-12-20 (2x Tesla T4, driver 580.178.04, Blender 5.3.1), `gltest/`
| What | Before | With the NVIDIA libs |
| --- | --- | --- |
| Blender EEVEE, 720x1280, 32 samples, simple scene | ~125 s/frame (software, 1080x1920) | 0.28 s/frame (`--gpu-backend vulkan`), 0.31 (opengl), + 11 s for the first frame |
| three.js benchmark, 1080x1920 | 2736 ms/frame (SwiftShader) | 27 ms/frame (ANGLE Vulkan) |
| Cycles OptiX | ~21 s/frame (32 samples, both GPUs) | denoiser "OPTIX" fails after the lib install: use the default denoiser |
Next: (1) one real scene (cast + room) in Blender EEVEE with the toon look, (2) Chatterbox voice on the T4.
