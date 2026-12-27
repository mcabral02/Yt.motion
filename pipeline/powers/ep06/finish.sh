#!/bin/bash
# text layer, sound, join. Run after ep6full/ has every frame.
cd /home/claude/rick; python3 ep06/mktext.py; python3 ep06/epsound06.py; (curl -s -o /dev/null localhost:8124/ep06.html) || (setsid python3 -m http.server 8124 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1; sed 's/8123/8124/' render_skip.mjs > r3.mjs
for i in 0 1; do PAGE=text06.html node r3.mjs 1080 1920 final6 $(seq -s, $i 2 1862) > t$i.log 2>&1 & done; wait $(jobs -p | tail -2)
ffmpeg -y -v error -framerate 30 -i final6/f_%04d.jpg -i ep06_mix.wav -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ~/ep/86_powers_walls.mp4; ls -la ~/ep/86_powers_walls.mp4; echo FINISHED
