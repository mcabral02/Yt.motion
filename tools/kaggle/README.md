# Kaggle GPU jobs (account mateocabral)
Push: `kaggle kernels push -p tools/kaggle` · status: `kaggle kernels status mateocabral/curio-gpu-test` ·
results: `kaggle kernels output mateocabral/curio-gpu-test -p out`. Key: see the nightly task prompt (never commit it).
Test results 2026-12-20 (2x Tesla T4, driver 580.178.04, Blender 5.3.1, 1080x1920 test scene):
- EEVEE: no GPU context (EGL_BAD_MATCH, Vulkan: no ICD) -> software fallback ~125 s/frame. Unusable as is.
- Cycles OptiX on both T4s, 32 samples + denoise: ~21 s/frame. Fine for hero shots, too slow for whole Shorts.
Next: install NVIDIA user-space GL/Vulkan libs matching driver 580.178.04 (libnvidia-gl / ICD json) and retry EEVEE with
`--gpu-backend vulkan`; tune Cycles (720x1280, 8-16 samples, OptiX denoiser, persistent data); test three.js kit in Chrome on GPU.
