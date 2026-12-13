# Blender skills for Curio.Create

Source: https://github.com/EL4CTEO/blender-skills (MIT, v2.0.0, 32 skills), copied here on 2026-12-13 at the user's request.
Only `skills/`, `shared/`, LICENSE, README and CHANGELOG were kept (no docs/tests/assets).

## Use in a cloud session
- Start with `skills/blender-core/SKILL.md`, then read only the specialist skill the task needs
  (e.g. `blender-hair-grooming` for fur, `blender-lighting-lookdev`, `blender-rendering`, `blender-sculpting`).
- Headless Blender as a Python module works in the workspace (tested 2026-12-13):
  `python3.13 -m venv ~/bpyenv && ~/bpyenv/bin/pip install bpy==5.3.1` (about 2 min), then `~/bpyenv/bin/python script.py` with `import bpy`.
- The pack's `run_in_blender.py` runner expects a Blender executable. Downloading the Blender app from blender.org was not allowed in the
  2026-12-13 session, so for now run the tool scripts' bpy code through the `bpy` module, or ask the user before fetching the app.
- On the user's MacBook (Claude Code): `/plugin marketplace add EL4CTEO/blender-skills` then `/plugin install blender-agent-skills@blender-agent-skills`.

## Not adopted into the nightly playbook yet
Blender is a new rendering path. Any visible style change goes through the user first (NIGHTLY.md AUTOPILOT rules).
