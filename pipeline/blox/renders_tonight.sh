cd ~/blox
bash run_ep.sh world_mirror.js mirror /home/claude/yt.motion/shorts/70-world-mirror /home/claude/ep/mirror/v1 mirror_timing.js 70_world_mirror.mp4 > /home/claude/ep/run_mirror.log 2>&1
bash run_ep.sh world_draw.js draw /home/claude/yt.motion/shorts/71-world-draw /home/claude/ep/draw/v1 draw_timing.js 71_world_draw.mp4 > /home/claude/ep/run_draw.log 2>&1
echo ALL_DONE > /home/claude/ep/renders.done
